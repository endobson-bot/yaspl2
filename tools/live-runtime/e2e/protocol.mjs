import http from 'node:http';
import net from 'node:net';
import vm from 'node:vm';
import { spawn } from 'node:child_process';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function toUtf8Bytes(value, fieldName) {
  if (value instanceof Uint8Array) {
    return value;
  }
  if (typeof value === 'string') {
    return textEncoder.encode(value);
  }
  throw new TypeError(`Expected string or Uint8Array for ${fieldName}`);
}

/**
 * Encodes a compiler request according to PROJECT.md (M1 <-> M2):
 *   u32_be num_libs
 *   repeated num_libs times: u32_be path_len, path_bytes, u32_be src_len, src_bytes
 *   u32_be user_src_len, user_src_bytes
 *
 * @param {Array<{name?: string, path?: string, source: string | Uint8Array}>} libs
 * @param {string | Uint8Array} userSource
 * @returns {Uint8Array}
 */
export function encodeCompilerRequest(libs, userSource) {
  if (!Array.isArray(libs)) {
    throw new TypeError('libs must be an array');
  }

  const encodedLibs = libs.map((lib, idx) => {
    if (!lib || typeof lib !== 'object') {
      throw new TypeError(`libs[${idx}] must be an object`);
    }
    const libName = lib.name !== undefined ? lib.name : lib.path;
    if (typeof libName !== 'string') {
      throw new TypeError(`libs[${idx}] must have a string name or path`);
    }
    const nameBytes = toUtf8Bytes(libName, `libs[${idx}].name`);
    const srcBytes = toUtf8Bytes(lib.source, `libs[${idx}].source`);
    return { nameBytes, srcBytes };
  });

  const userBytes = toUtf8Bytes(userSource, 'userSource');

  let totalLength = 4; // num_libs
  for (const { nameBytes, srcBytes } of encodedLibs) {
    totalLength += 4 + nameBytes.length + 4 + srcBytes.length;
  }
  totalLength += 4 + userBytes.length;

  const out = new Uint8Array(totalLength);
  const view = new DataView(out.buffer);
  let offset = 0;

  view.setUint32(offset, encodedLibs.length, false);
  offset += 4;

  for (const { nameBytes, srcBytes } of encodedLibs) {
    view.setUint32(offset, nameBytes.length, false);
    offset += 4;
    out.set(nameBytes, offset);
    offset += nameBytes.length;

    view.setUint32(offset, srcBytes.length, false);
    offset += 4;
    out.set(srcBytes, offset);
    offset += srcBytes.length;
  }

  view.setUint32(offset, userBytes.length, false);
  offset += 4;
  out.set(userBytes, offset);
  offset += userBytes.length;

  return out;
}

/**
 * Decodes a compiler response according to PROJECT.md (M1 <-> M2):
 *   u8 ok (1 = compile succeeded, 0 = failed)
 *   u32_be module_name_len, module_name_bytes
 *   u32_be imports_len, imports_bytes
 *   u32_be exports_len, exports_bytes
 *   u32_be ir_len, ir_bytes
 *   u32_be error_len, error_bytes
 *   u32_be wasm_len, wasm_bytes
 *
 * @param {Uint8Array | Buffer} rawBytes
 * @returns {{ ok: boolean, okByte: number, moduleName: string, imports: string, exports: string, ir: string, error: string, wasm: Uint8Array }}
 */
export function decodeCompilerResponse(rawBytes) {
  if (!(rawBytes instanceof Uint8Array)) {
    throw new TypeError('decodeCompilerResponse expects a Uint8Array or Buffer');
  }
  if (rawBytes.byteLength < 1) {
    throw new Error('Truncated compiler response: missing ok byte');
  }

  const view = new DataView(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);
  let offset = 0;

  const okByte = rawBytes[offset];
  offset += 1;
  if (okByte !== 0 && okByte !== 1) {
    throw new Error(`Invalid compiler response ok byte: ${okByte}`);
  }

  function readChunk(fieldName) {
    if (offset + 4 > rawBytes.byteLength) {
      throw new Error(`Truncated compiler response: missing length for ${fieldName} at offset ${offset}`);
    }
    const len = view.getUint32(offset, false);
    offset += 4;
    if (offset + len > rawBytes.byteLength) {
      throw new Error(
        `Truncated compiler response: ${fieldName} declares ${len} bytes at offset ${offset}, but only ${rawBytes.byteLength - offset} bytes remain`
      );
    }
    const slice = rawBytes.subarray(offset, offset + len);
    offset += len;
    return slice;
  }

  const moduleName = textDecoder.decode(readChunk('moduleName'));
  const imports = textDecoder.decode(readChunk('imports'));
  const exportsText = textDecoder.decode(readChunk('exports'));
  const ir = textDecoder.decode(readChunk('ir'));
  const error = textDecoder.decode(readChunk('error'));
  const wasm = new Uint8Array(readChunk('wasm'));

  if (offset !== rawBytes.byteLength) {
    throw new Error(
      `Trailing garbage in compiler response: consumed ${offset} bytes, total ${rawBytes.byteLength} bytes`
    );
  }

  return {
    ok: okByte === 1,
    okByte,
    moduleName,
    imports,
    exports: exportsText,
    ir,
    error,
    wasm,
  };
}

/**
 * Normalizes /stdlib.json (array of {name, source} or object {[name]: source})
 * into Array<{name: string, source: string}>.
 *
 * @param {string} jsonText
 * @returns {Array<{name: string, source: string}>}
 */
export function parseStdlibJson(jsonText) {
  if (typeof jsonText !== 'string') {
    throw new TypeError('parseStdlibJson expects a JSON string');
  }
  const parsed = JSON.parse(jsonText);

  if (Array.isArray(parsed)) {
    return parsed.map((entry, idx) => {
      if (!entry || typeof entry !== 'object') {
        throw new Error(`Invalid stdlib entry at index ${idx}: expected object`);
      }
      const name = entry.name !== undefined ? entry.name : entry.path;
      if (typeof name !== 'string' || typeof entry.source !== 'string') {
        throw new Error(`Invalid stdlib entry at index ${idx}: expected string name and source`);
      }
      return { name, source: entry.source };
    });
  }

  if (parsed && typeof parsed === 'object') {
    return Object.entries(parsed).map(([name, source]) => {
      if (typeof source !== 'string') {
        throw new Error(`Invalid stdlib entry for "${name}": expected string source`);
      }
      return { name, source };
    });
  }

  throw new Error('Invalid stdlib.json: expected JSON array or object');
}

/**
 * Performs an HTTP/1.1 GET request against 127.0.0.1:<port><path>.
 *
 * @param {number} port
 * @param {string} reqPath
 * @returns {Promise<{ statusCode: number, headers: Record<string, string | string[] | undefined>, body: Buffer }>}
 */
export function httpGet(port, reqPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method: 'GET',
        agent: false,
        headers: {
          Connection: 'close',
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      }
    );
    req.setTimeout(5000, () => {
      req.destroy(new Error(`HTTP GET timeout for ${reqPath}`));
    });
    req.on('error', reject);
    req.end();
  });
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Spawns live-runtime-server on a free ephemeral port on 127.0.0.1,
 * waits until GET / responds, and returns { port, stop() }.
 *
 * @param {string} serverBin
 * @returns {Promise<{ port: number, stop: () => Promise<void> }>}
 */
export async function startServer(serverBin) {
  const port = await getFreePort();
  const child = spawn(serverBin, ['127.0.0.1', String(port)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdout = '';
  let stderr = '';
  child.stdout?.on('data', (d) => { stdout += d.toString('utf8'); });
  child.stderr?.on('data', (d) => { stderr += d.toString('utf8'); });

  let exited = false;
  let exitInfo = null;
  let spawnErr = null;
  let resolveExit;
  const exitPromise = new Promise((resolve) => {
    resolveExit = resolve;
  });
  child.on('error', (err) => {
    spawnErr = err;
    exited = true;
    resolveExit({ code: null, signal: null, error: err });
  });
  child.on('exit', (code, signal) => {
    exited = true;
    exitInfo = { code, signal };
    resolveExit(exitInfo);
  });

  const stop = async () => {
    if (exited) {
      return;
    }
    child.kill('SIGTERM');
    const timer = setTimeout(() => {
      if (!exited) {
        child.kill('SIGKILL');
      }
    }, 2000);
    try {
      await exitPromise;
    } finally {
      clearTimeout(timer);
    }
  };

  const deadline = Date.now() + 10000;
  let lastErr = null;
  while (Date.now() < deadline) {
    if (spawnErr) {
      throw new Error(`Failed to spawn server "${serverBin}": ${spawnErr.message}`, { cause: spawnErr });
    }
    if (exited) {
      throw new Error(
        `Server exited prematurely (code=${exitInfo?.code}, signal=${exitInfo?.signal})\nstdout: ${stdout}\nstderr: ${stderr}`
      );
    }
    try {
      const res = await httpGet(port, '/');
      if (res.statusCode > 0) {
        return { port, stop };
      }
    } catch (err) {
      lastErr = err;
    }
    if (spawnErr) {
      throw new Error(`Failed to spawn server "${serverBin}": ${spawnErr.message}`, { cause: spawnErr });
    }
    await sleep(25);
  }

  await stop();
  throw new Error(`Timed out waiting for server on 127.0.0.1:${port}: ${lastErr?.message ?? 'unknown error'}`);
}

/**
 * Loads /wasi.js without DOM globals.
 * Supports ESM modules (via data:text/javascript;base64,... dynamic import)
 * and falls back to a clean node:vm classic-script sandbox if not ESM.
 *
 * @param {string} wasiJsSource
 * @returns {Promise<Record<string, any>>}
 */
export async function loadWasiModule(wasiJsSource) {
  if (typeof wasiJsSource !== 'string' || wasiJsSource.length === 0) {
    throw new Error('loadWasiModule expects non-empty JS source');
  }

  const isEsm =
    /^\s*(?:export|import)\b/m.test(wasiJsSource) ||
    /\bexport\b/.test(wasiJsSource);

  if (isEsm) {
    const b64 = Buffer.from(wasiJsSource, 'utf8').toString('base64');
    const dataUrl = `data:text/javascript;base64,${b64}`;
    return await import(dataUrl);
  }

  const moduleObj = { exports: {} };
  const sandbox = {
    module: moduleObj,
    exports: moduleObj.exports,
    globalThis: undefined,
    window: undefined,
    self: undefined,
    WebAssembly,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Int32Array,
    Uint32Array,
    DataView,
    ArrayBuffer,
    Map,
    Set,
    Error,
    TypeError,
    RangeError,
    Promise,
    console,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  const context = vm.createContext(sandbox);
  try {
    vm.runInContext(wasiJsSource, context, { filename: 'wasi.js' });
  } catch (err) {
    if (err?.name === 'SyntaxError' && !(err instanceof SyntaxError)) {
      throw new SyntaxError(err.message);
    }
    throw err;
  }

  if (sandbox.WASI === undefined) {
    const lexicalWasi = vm.runInContext('typeof WASI !== "undefined" ? WASI : undefined', context);
    if (lexicalWasi !== undefined) {
      sandbox.WASI = lexicalWasi;
    }
  }

  if (moduleObj.exports && Object.keys(moduleObj.exports).length > 0) {
    return moduleObj.exports;
  }
  const builtinKeys = new Set([
    'module', 'exports', 'globalThis', 'window', 'self',
    'WebAssembly', 'TextEncoder', 'TextDecoder',
    'Uint8Array', 'Int32Array', 'Uint32Array', 'DataView', 'ArrayBuffer',
    'Map', 'Set', 'Error', 'TypeError', 'RangeError', 'Promise', 'console',
  ]);
  const exported = {};
  for (const key of Object.keys(sandbox)) {
    if (!builtinKeys.has(key)) {
      exported[key] = sandbox[key];
    }
  }
  return exported;
}

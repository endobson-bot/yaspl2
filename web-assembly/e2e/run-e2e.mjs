#!/usr/bin/env node
/**
 * Opaque-box E2E test runner for yaspl2 WebAssembly (WASI preview1) binaries.
 *
 * Modes:
 *   1) Manifest mode:
 *      node run-e2e.mjs --manifest <path/to/manifest.json> --wasm-dir <dir> [--filter <prefix>]
 *   2) Single-file mode:
 *      node run-e2e.mjs --single <file.wasm> [--args-json '["arg1"]'] [--stdin "..."]
 *                       [--expected-stdout "..."] [--expected-stderr "..."] [--expected-exit 0]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WASI } from 'node:wasi';

function parseArgs(argv) {
  const opts = {
    manifest: null,
    wasmDir: null,
    filter: null,
    single: null,
    argsJson: '[]',
    stdin: '',
    expectedStdout: '',
    expectedStderr: '',
    expectedExit: 0,
    verbose: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--manifest') {
      opts.manifest = argv[++i];
    } else if (arg === '--wasm-dir') {
      opts.wasmDir = argv[++i];
    } else if (arg === '--filter') {
      opts.filter = argv[++i];
    } else if (arg === '--single') {
      opts.single = argv[++i];
    } else if (arg === '--args-json') {
      opts.argsJson = argv[++i];
    } else if (arg === '--stdin') {
      opts.stdin = argv[++i];
    } else if (arg === '--expected-stdout') {
      opts.expectedStdout = argv[++i];
    } else if (arg === '--expected-stderr') {
      opts.expectedStderr = argv[++i];
    } else if (arg === '--expected-exit') {
      opts.expectedExit = Number(argv[++i]);
    } else if (arg === '--verbose' || arg === '-v') {
      opts.verbose = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Usage:
  node run-e2e.mjs --manifest <manifest.json> --wasm-dir <dir> [--filter <prefix>] [-v]
  node run-e2e.mjs --single <file.wasm> [--args-json '[...]'] [--stdin '...'] [--expected-stdout '...'] [--expected-stderr '...'] [--expected-exit 0]`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

async function runWasmTest({
  id,
  wasmPath,
  args,
  stdin,
  expectedStdout,
  expectedStderr,
  expectedExitCode,
}) {
  if (!fs.existsSync(wasmPath)) {
    return {
      id,
      ok: false,
      error: `Missing wasm file: ${wasmPath}`,
    };
  }

  const bytes = fs.readFileSync(wasmPath);
  if (!WebAssembly.validate(bytes)) {
    return {
      id,
      ok: false,
      error: `WebAssembly.validate() failed for ${wasmPath}`,
    };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yaspl2-e2e-'));
  let stdinFd = null;
  let stdoutFd = null;
  let stderrFd = null;

  try {
    const stdinPath = path.join(tmpDir, 'stdin.bin');
    const stdoutPath = path.join(tmpDir, 'stdout.bin');
    const stderrPath = path.join(tmpDir, 'stderr.bin');

    fs.writeFileSync(stdinPath, Buffer.from(stdin, 'utf8'));
    stdinFd = fs.openSync(stdinPath, 'r');
    stdoutFd = fs.openSync(stdoutPath, 'w');
    stderrFd = fs.openSync(stderrPath, 'w');

    const wasiArgs = [path.basename(wasmPath), ...args];
    const wasi = new WASI({
      version: 'preview1',
      args: wasiArgs,
      env: {},
      returnOnExit: true,
      stdin: stdinFd,
      stdout: stdoutFd,
      stderr: stderrFd,
    });

    const wasmModule = await WebAssembly.compile(bytes);
    const instance = await WebAssembly.instantiate(wasmModule, wasi.getImportObject());
    const exitCode = wasi.start(instance);

    fs.closeSync(stdinFd);
    stdinFd = null;
    fs.closeSync(stdoutFd);
    stdoutFd = null;
    fs.closeSync(stderrFd);
    stderrFd = null;

    const actualStdout = fs.readFileSync(stdoutPath, 'utf8');
    const actualStderr = fs.readFileSync(stderrPath, 'utf8');

    const mismatches = [];
    if (exitCode !== expectedExitCode) {
      mismatches.push(`exitCode: expected ${expectedExitCode}, got ${exitCode}`);
    }
    if (actualStdout !== expectedStdout) {
      mismatches.push(
        `stdout: expected ${JSON.stringify(expectedStdout)}, got ${JSON.stringify(actualStdout)}`
      );
    }
    if (actualStderr !== expectedStderr) {
      mismatches.push(
        `stderr: expected ${JSON.stringify(expectedStderr)}, got ${JSON.stringify(actualStderr)}`
      );
    }

    if (mismatches.length > 0) {
      return {
        id,
        ok: false,
        error: mismatches.join('; '),
      };
    }

    return { id, ok: true };
  } catch (err) {
    return {
      id,
      ok: false,
      error: err instanceof Error ? err.stack || err.message : String(err),
    };
  } finally {
    if (stdinFd !== null) {
      try { fs.closeSync(stdinFd); } catch {}
    }
    if (stdoutFd !== null) {
      try { fs.closeSync(stdoutFd); } catch {}
    }
    if (stderrFd !== null) {
      try { fs.closeSync(stderrFd); } catch {}
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const opts = parseArgs(process.argv);

  if (opts.single) {
    const args = JSON.parse(opts.argsJson);
    const res = await runWasmTest({
      id: path.basename(opts.single),
      wasmPath: opts.single,
      args,
      stdin: opts.stdin,
      expectedStdout: opts.expectedStdout,
      expectedStderr: opts.expectedStderr,
      expectedExitCode: opts.expectedExit,
    });
    if (res.ok) {
      console.log(`PASS ${res.id}`);
      process.exit(0);
    } else {
      console.error(`FAIL ${res.id}: ${res.error}`);
      process.exit(1);
    }
  }

  if (!opts.manifest || !opts.wasmDir) {
    throw new Error('Either --single or both --manifest and --wasm-dir must be provided.');
  }

  const manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));
  const tests = opts.filter
    ? manifest.tests.filter((t) => t.id.startsWith(opts.filter))
    : manifest.tests;

  let passed = 0;
  let failed = 0;

  for (const t of tests) {
    const wasmPath = path.join(opts.wasmDir, `${t.id}.wasm`);
    const res = await runWasmTest({
      id: t.id,
      wasmPath,
      args: t.args,
      stdin: t.stdin,
      expectedStdout: t.expectedStdout,
      expectedStderr: t.expectedStderr,
      expectedExitCode: t.expectedExitCode,
    });
    if (res.ok) {
      passed++;
      if (opts.verbose) {
        console.log(`PASS [T${t.tier}/${t.feature}] ${t.id}`);
      }
    } else {
      failed++;
      console.error(`FAIL [T${t.tier}/${t.feature}] ${t.id}: ${res.error}`);
    }
  }

  console.log(`\nE2E Wasm Summary: ${passed}/${tests.length} passed, ${failed} failed.`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

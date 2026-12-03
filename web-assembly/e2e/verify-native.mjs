#!/usr/bin/env node
/**
 * Native ground-truth verification for the yaspl2 E2E test suite.
 * Compiles and executes every test in manifest.json using the native yaspl2
 * compiler/linker (prebuilt/saved/{library_compiler,main_stub,linker}) and
 * asserts exact matches on stdout, stderr, and exitCode.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const LIBRARY_COMPILER = path.join(REPO_ROOT, 'prebuilt/saved/library_compiler');
const MAIN_STUB = path.join(REPO_ROOT, 'prebuilt/saved/main_stub');
const LINKER = path.join(REPO_ROOT, 'prebuilt/saved/linker');

const RUNTIME_OBJS = [
  'bazel-bin/libraries/yaspl/runtime/initialize-heap.o',
  'bazel-bin/libraries/yaspl/runtime/read-memory.o',
  'bazel-bin/libraries/yaspl/runtime/variant-descriptor.o',
].map((p) => path.join(REPO_ROOT, p));

const STDLIB_MODULES = [
  'bazel-bin/libraries/data/ordering',
  'bazel-bin/libraries/data/tuples',
  'bazel-bin/libraries/data/maybe',
  'bazel-bin/libraries/data/either',
  'bazel-bin/libraries/data/lifted-primitives',
  'bazel-bin/libraries/data/list',
  'bazel-bin/libraries/data/numbers',
  'bazel-bin/libraries/data/bytes',
  'bazel-bin/libraries/data/source-location',
  'bazel-bin/libraries/panic',
  'bazel-bin/libraries/io',
];

const STDLIB_SIGS = STDLIB_MODULES.map((m) => path.join(REPO_ROOT, `${m}.sig`));
const STDLIB_OBJS = STDLIB_MODULES.map((m) => path.join(REPO_ROOT, `${m}.o`));

function parseArgs(argv) {
  const opts = {
    manifest: path.join(__dirname, 'manifest.json'),
    filter: null,
    verbose: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--manifest') {
      opts.manifest = path.resolve(argv[++i]);
    } else if (arg === '--filter') {
      opts.filter = argv[++i];
    } else if (arg === '--verbose' || arg === '-v') {
      opts.verbose = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function ensureBazelArtifacts() {
  const missing = [...RUNTIME_OBJS, ...STDLIB_SIGS, ...STDLIB_OBJS].some(
    (p) => !fs.existsSync(p)
  );
  if (missing) {
    console.log('Building native runtime and standard library targets with Bazel...');
    execFileSync(
      'bazel',
      [
        'build',
        '//libraries/yaspl/runtime:runtime',
        '//libraries:io',
        '//libraries:panic',
        '//libraries/data:bytes',
        '//libraries/data:either',
        '//libraries/data:lifted-primitives',
        '//libraries/data:list',
        '//libraries/data:maybe',
        '//libraries/data:numbers',
        '//libraries/data:ordering',
        '//libraries/data:source-location',
        '//libraries/data:tuples',
      ],
      { cwd: REPO_ROOT, stdio: 'inherit' }
    );
  }
}

function runNativeTest(test, e2eDir) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yaspl2-native-e2e-'));
  try {
    const compiledDeps = [];
    const depSigs = [...STDLIB_SIGS];

    for (let i = 0; i < test.deps.length; i++) {
      const depRel = test.deps[i];
      const depSrc = path.join(e2eDir, depRel);
      const depObj = path.join(tmpDir, `dep_${i}.o`);
      const depSig = path.join(tmpDir, `dep_${i}.sig`);

      execFileSync(
        LIBRARY_COMPILER,
        ['linux', depObj, depSig, depSrc, ...depSigs],
        { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
      );
      compiledDeps.push(depObj);
      depSigs.push(depSig);
    }

    const entrySrc = path.join(e2eDir, test.entry);
    const entryObj = path.join(tmpDir, 'entry.o');
    const entrySig = path.join(tmpDir, 'entry.sig');
    execFileSync(
      LIBRARY_COMPILER,
      ['linux', entryObj, entrySig, entrySrc, ...depSigs],
      { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const mainObj = path.join(tmpDir, 'main.o');
    execFileSync(MAIN_STUB, ['linux', mainObj, entrySig], {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const binPath = path.join(tmpDir, 'test_bin');
    execFileSync(
      LINKER,
      [
        'linux',
        binPath,
        mainObj,
        ...RUNTIME_OBJS,
        ...STDLIB_OBJS,
        ...compiledDeps,
        entryObj,
      ],
      { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const res = spawnSync(binPath, test.args, {
      input: test.stdin,
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024,
    });

    if (res.error) {
      return { id: test.id, ok: false, error: res.error.message };
    }

    const mismatches = [];
    if (res.status !== test.expectedExitCode) {
      mismatches.push(`exitCode: expected ${test.expectedExitCode}, got ${res.status}`);
    }
    if (res.stdout !== test.expectedStdout) {
      mismatches.push(
        `stdout: expected ${JSON.stringify(test.expectedStdout)}, got ${JSON.stringify(res.stdout)}`
      );
    }
    if (res.stderr !== test.expectedStderr) {
      mismatches.push(
        `stderr: expected ${JSON.stringify(test.expectedStderr)}, got ${JSON.stringify(res.stderr)}`
      );
    }

    if (mismatches.length > 0) {
      return { id: test.id, ok: false, error: mismatches.join('; ') };
    }
    return { id: test.id, ok: true };
  } catch (err) {
    const stderrMsg = err?.stderr ? `\n${err.stderr.toString('utf8')}` : '';
    return {
      id: test.id,
      ok: false,
      error: `${err instanceof Error ? err.message : String(err)}${stderrMsg}`,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const opts = parseArgs(process.argv);
  ensureBazelArtifacts();

  const manifest = JSON.parse(fs.readFileSync(opts.manifest, 'utf8'));
  const e2eDir = path.dirname(opts.manifest);
  const tests = opts.filter
    ? manifest.tests.filter((t) => t.id.startsWith(opts.filter))
    : manifest.tests;

  let passed = 0;
  let failed = 0;

  for (const t of tests) {
    const res = runNativeTest(t, e2eDir);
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

  console.log(`\nNative Ground-Truth Summary: ${passed}/${tests.length} passed, ${failed} failed.`);
  process.exit(failed === 0 ? 0 : 1);
}

main();

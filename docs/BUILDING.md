# Building and Testing YASPL2

## Prerequisites

YASPL2 uses **Bazel** (version specified in `.bazelversion`, currently `8.6.0`). All other build and test dependencies—including the minimal Racket runtime used for bootstrapping and Node.js used for WebAssembly/WASI tests—are fetched automatically by Bazel via `MODULE.bazel`.

### Installing Bazel

- **With Bazelisk (recommended):** Bazelisk automatically reads `.bazelversion` and downloads the matching Bazel release.
- **With the official Bazel installer (as used in CI):**
  ```bash
  wget "https://github.com/bazelbuild/bazel/releases/download/8.6.0/bazel-8.6.0-installer-linux-x86_64.sh"
  shasum -c travis/bazel-8.6.0-installer-linux-x86_64.sh.sha256
  chmod u+x bazel-8.6.0-installer-linux-x86_64.sh
  ./bazel-8.6.0-installer-linux-x86_64.sh --user
  ```
  Ensure `$HOME/bin` is on your `PATH`.

---

## Standard Development Flow

By default, Bazel targets in `prebuilt/BUILD` expect prebuilt compiler, linker, and tooling binaries in `prebuilt/saved/` (which is gitignored). Using prebuilt binaries avoids re-running the Racket bootstrapper on every build and keeps incremental builds fast.

### 1. Populate `prebuilt/saved/` (one-time setup)

Run the helper script to bootstrap and install the prebuilt binaries into `prebuilt/saved/`:

```bash
./scripts/prebuild-binaries.sh
```

### 2. Build and Run Tests

Once `prebuilt/saved/` is populated, you can build and test without any extra flags:

```bash
# Run all tests
bazel test //...

# Or run the curated test suite
bazel test //:all_tests

# Build all targets
bazel build //...
```

### 3. Other Useful Development Scripts

Several helper scripts are available in `scripts/`:
- `./scripts/lint-check.sh` — Check lint rules (`//meta:lint.lint`).
- `./scripts/add-missing-dependencies.sh` — Add missing dependencies to `BUILD` files using `buildozer`.
- `./scripts/clean-up-imports.sh` — Clean up unused imports and dependencies.
- `./scripts/fix-build-files.sh` — Format `BUILD` files with `buildozer` and `buildifier`.
- `./scripts/check-exhaustive-tests-and-binaries.sh` — Verify all tests and binaries are registered in `//:all_tests` and `//:all_binaries`.

---

## Bootstrapping the Compiler

If you do not want to use `prebuilt/saved/`, or if you are modifying the compiler, linker, or bootstrapper and want to build everything from scratch, pass `--define yaspl_bootstrap=true`.

When `--define yaspl_bootstrap=true` is set, the aliases in `prebuilt/BUILD` resolve to the `//bootstrap:*` targets instead of `prebuilt/saved/*`. Bazel will first build the compiler and tools using the Racket-based bootstrapper in `bootstrap/` (backed by `@minimal_racket`), and then use those newly bootstrapped binaries to compile and test the rest of the repository.

### Full Bootstrapped Test Run (CI Flow)

This matches the GitHub Actions CI workflow (`.github/workflows/main.yml`):

```bash
bazel test --keep_going --define yaspl_bootstrap=true //...
```

### Updating Prebuilt Binaries After Compiler Changes

After making and verifying changes to the compiler, refresh `prebuilt/saved/` so subsequent standard development builds pick up your changes:

```bash
./scripts/prebuild-binaries.sh
```

# Repository Guidelines for Agents & Contributors

## Dependencies & Hermeticity
- **Manage all dependencies via Bazel (`MODULE.bazel`).** Do not assume tools like `node`, `python3`, or `racket` are installed on the host system.
- When writing Bazel rules or test scripts that need Node.js (e.g., for WebAssembly/WASI execution), use the `@rules_nodejs//nodejs:toolchain_type` toolchain (see `yaspl_prim_wasm_test` and `node_sh_test` in `libraries/yaspl.bzl`) rather than `command -v node` or hardcoded host paths.

## Commit Hygiene
- **Keep commits small, focused, and incremental.**
- Separate distinct concerns into their own commits:
  1. Binary format / low-level encoding changes
  2. Compiler backend / runtime changes
  3. Build rules / CLI / examples
  4. Test harnesses and test cases (split large test suites into small, logical batches—e.g., by tier or feature—rather than one giant commit)
- Each commit should leave the repository in a building, passing state.

## Build & Test Workflow
- See `docs/BUILDING.md` for full build and bootstrap instructions.
- Populate `prebuilt/saved/` with `./scripts/prebuild-binaries.sh` so normal `bazel test //...` runs do not re-run the Racket bootstrapper.
- Before pushing, verify:
  - `bazel test //:all_tests //meta:lint-test //meta:validate-ir-test`
  - `bazel build //:all_binaries`
  - `./scripts/check-exhaustive-tests-and-binaries.sh`

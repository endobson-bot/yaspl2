# Racket Bootstrap Performance Findings & Optimizations

This report documents the baseline profiling, implemented optimizations, and remaining architectural bottlenecks for YASPL2's Racket bootstrap (`//bootstrap:*` / `--define yaspl_bootstrap=true`), measured on a 2-core Linux x86_64 host (Racket v9.1 CS, Bazel 8.6.0).

---

## 1. Summary of Results

| Metric | Baseline | Optimized | Change |
|---|---:|---:|---:|
| `bazel test --define yaspl_bootstrap=true //:all_tests //meta:lint-test //meta:validate-ir-test` wall time | **309.69s** | **200.50s** | **-109.19s (-35.3%)** |
| Bazel critical path | **121.98s** | **79.26s** | **-42.72s (-35.0%)** |
| Total `gen_bootstrap_*` (+ AOT precompile) action time | **446.06s** | **201.86s** | **-244.20s (-54.7%)** |
| `//bootstrap:bootstrapper` on `main-stub.src.list` (direct CLI) | **59.74s** | **21.81s** | **-37.93s (-63.5%)** |

*(For comparison, non-bootstrapped `bazel test //:all_tests //meta:lint-test //meta:validate-ir-test` using `prebuilt/saved/` takes 85.20s wall time / 15.15s critical path.)*

---

## 2. Per-Genrule Breakdown (Bazel `--profile`)

| Bazel Action | Baseline | Optimized | Change |
|---|---:|---:|---:|
| `//bootstrap:gen_compiler_racketized` | — | 4.17s | *(new, 1x)* |
| `RacketCompile compiler-racketized_rkt.zo` | — | 15.83s | *(new, 1x)* |
| `//bootstrap:gen_bootstrap_core_language_compiler` | 105.71s | 49.48s | -53.2% |
| `//bootstrap:gen_bootstrap_library_compiler` | 104.47s | 41.08s | -60.7% |
| `//bootstrap:gen_bootstrap_main_stub` | 87.45s | 39.01s | -55.4% |
| `//bootstrap:gen_bootstrap_prim_language_library_compiler` | 75.24s | 26.56s | -64.7% |
| `//bootstrap:gen_bootstrap_linker` | 73.19s | 25.73s | -64.8% |
| **Total Bootstrap Action Time** | **446.06s** | **201.86s** | **-54.7%** |

---

## 3. Incremental `//bootstrap:bootstrapper` Benchmark (`main-stub.src.list`)

Measured directly on `bazel-bin/libraries/main-stub.src.list` (85 `.yaspl` files + 140 compiler `.yaspl` files + 3 runtime files):

| Step | Real Time | User CPU | Notes |
|---|---:|---:|---|
| Baseline (`6525c19`) | 59.735s | 58.576s | 23.04s startup (`load-modules` + `racketize` + `eval-syntax`) + ~36.7s `main-fun` |
| + Direct-style pattern matching & `eq?` (`8b5ea59`) | 54.884s | 54.096s | Eliminates CPS `succ`/`fail` closures and uses `eq?` on variant tags |
| + Unboxed immutable vector variants (`bf4137a`) | 41.061s | 40.065s | Replaces `variant-val` struct + rest-arg `vector` with `(vector-immutable 'tag fields...)` |
| + AOT `.zo` precompilation of compiler (`9b82059`) | 25.432s | 24.893s | Eliminates `load-modules` + `racketize-modules` + `eval-syntax` at runtime (~242 ms load) |
| + `SymbolTree` in `structured-elf.yaspl` & `bytes.yaspl` (`0b33f96`) | **21.813s** | **21.274s** | `O(log N)` ELF symbol lookup + `bytes-cmp` / `bytes=?` length optimizations |

---

## 4. Implemented Optimizations

1. **`bootstrap/BUILD` data-dependency hygiene (`bbe008d`)**:
   Moved `data` dependencies (`//libraries:compiler_library_files`, `//libraries/yaspl/runtime:runtime-sources*`) from `racket_library(name = "bootstrap-compiler")` to `racket_binary(name = "bootstrapper")`. Because `@minimal_racket`'s `racket_library` adds `data` deps to `RacketCompile` inputs, this avoids recompiling `.rkt` files whenever `.yaspl` sources change.
2. **Direct-style pattern matching & `eq?` tag checks (`8b5ea59`)**:
   Replaced CPS `racketize-pattern` (`(lambda (val success fail) ...)` + `succ`/`fail` closures per `match-def&` and `case&` clause) in `bootstrap/racketize/pattern.rkt` and `bootstrap/racketize/module.rkt` with direct nested `if`/`let` expressions (`racketize-pattern-match`), preserving tail position and avoiding closure allocation. Also switched variant tag checks from `equal?` to `eq?`, skipped `vector-ref` for `ignore-pattern&`, and bound `variable-pattern&` directly.
3. **Unboxed immutable vector variant representation (`bf4137a`)**:
   Replaced `(variant-val 'tag (vector . vs))` (rest-arg list + inner vector + wrapper struct) in `bootstrap/racketize/module.rkt` and `bootstrap/racketize/pattern.rkt` with `(vector-immutable 'tag field0 ...)`, halving heap allocations and eliminating one level of pointer indirection on every ADT construction and match.
4. **One-time AOT `.zo` precompilation of the racketized YASPL compiler (`9b82059`)**:
   Previously, each of the 5 `bootstrap_binary` genrules independently ran `load-modules` + `racketize-modules` + `eval-syntax` on all 140 `//libraries:compiler_library_files` (~23s CPU × 5 = ~115s CPU). Added `bootstrap/racketize-compiler-main.rkt` (`//bootstrap:racketize-compiler` -> `gen_compiler_racketized` -> `racket_library(name = "compiler-racketized")`) to emit the racketized compiler modules as submodules in `compiler-racketized.rkt` and compile them to `.zo` once via `@minimal_racket`. `bootstrap/primitives.rkt` was updated to avoid 3D syntax objects in `#:error`, and `prim:`-prefixed internal definitions with `rename-out` prevent shadowing `racket/base` primitives.
5. **YASPL compiler hotspots in `libraries/` (`0b33f96`)**:
   - `libraries/structured-elf.yaspl`: Replaced `O(N)` `list-ref` on `symbols` in `elf-file->text-relocations` and `elf-file->const-relocations` (13% of `main-fun` CPU) with an `O(N)`-constructed balanced `SymbolTree` (`O(log N)` lookup, zero new `BUILD` dependencies; `make-array` is only in `bootstrap/primitives.rkt` and not in native `libraries/prim-implementation.yaspl`).
   - `libraries/data/bytes.yaspl`: Precomputed `len-l`, `len-r`, and `min-len` in `bytes-cmp` to avoid repeated `bytes-length` calls in `bytes-cmp-helper`, and added an `O(1)` length check to `bytes=?`.

---

## 5. Stage-1 Native Compilation Assessment (`prim` / `core` Compilers)

We investigated whether `bootstrap_prim_language_library_compiler` and `bootstrap_core_language_compiler` could be built natively using `bootstrap_library_compiler` + `bootstrap_main_stub` + `bootstrap_linker` instead of running in Racket.

**Finding: Blocked by a circular dependency through `//libraries/yaspl/runtime:runtime`.**
- Every `yaspl_binary` / `yaspl_library` links against `//libraries/yaspl/runtime:runtime` (`libraries/yaspl/runtime/BUILD:62-69`), which depends on:
  - `:initialize-heap` (`core_library`, built by `//prebuilt:core_language_compiler`)
  - `:read-memory` and `:variant-descriptor` (`prim_library`, built by `//prebuilt:prim_language_library_compiler` and `//prebuilt:linker`)
- Building `prim_language_library_compiler` or `core_language_compiler` as a `yaspl_binary` would therefore create a build graph cycle unless `bootstrapper` also exposed a bootstrapped `runtime_objects` target containing the 3 compiled runtime `.o` files (which `bootstrapper` already compiles internally via `runtime-sources`).

---

## 6. Architectural & Upstream Bottlenecks

1. **Racket CS execution of racketized YASPL vs native binary (~182s remaining `gen_bootstrap_*` CPU)**:
   Even after eliminating compiler startup/compilation, executing the racketized YASPL compiler in Racket CS takes 25.7s–49.5s per `bootstrap_binary` (whereas the native `bootstrap_library_compiler` compiles a `.yaspl` file in ~3 ms). The largest remaining hotspot inside `main-fun` is `color-function` (register allocation, ~61% inclusive), driven by red-black tree operations (`rb-node-*`) and `var-cmp` -> `bytes-cmp-helper` (27% self in baseline).
2. **Bazel `head -n 1 | sed` shell actions**:
   `libraries/yaspl.bzl` and `libraries/core-language/core-language.bzl` spawn ~400+ `bash` subshells (`ctx.actions.run_shell` running `head -n 1 ... | sed`) to extract `#:module ...` for `.module_name` files.
3. **`@minimal_racket` integration**:
   `@minimal_racket` (`racket.bzl`) already compiles `.rkt` files to `.zo` using a persistent Racket worker (`--persistent_worker`), taking only ~2.8s on the critical path for `bootstrap/*.rkt`. No upstream `@minimal_racket` changes are needed.

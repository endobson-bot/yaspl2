load("//libraries:yaspl.bzl", "yaspl_library", "yaspl_wasm_test")

package(
    default_visibility = ["//visibility:public"],
)

filegroup(
    name = "e2e_sources",
    srcs = glob(["**/*"]),
)

yaspl_library(
    name = "mod-values-lib_lib",
    srcs = ["tier1/mod-values-lib.yaspl"],
)

yaspl_library(
    name = "mod-types-lib_lib",
    srcs = ["tier1/mod-types-lib.yaspl"],
)

yaspl_library(
    name = "mod-rename-a_lib",
    srcs = ["tier1/mod-rename-a.yaspl"],
)

yaspl_library(
    name = "mod-rename-b_lib",
    srcs = ["tier1/mod-rename-b.yaspl"],
)

yaspl_library(
    name = "mod-poly-lib_lib",
    srcs = ["tier1/mod-poly-lib.yaspl"],
)

yaspl_library(
    name = "mod-chain-base_lib",
    srcs = ["tier1/mod-chain-base.yaspl"],
)

yaspl_library(
    name = "mod-chain-mid_lib",
    srcs = ["tier1/mod-chain-mid.yaspl"],
    deps = [
        ":mod-chain-base_lib",
    ],
)

yaspl_library(
    name = "mod-diamond-d_lib",
    srcs = ["tier2/mod-diamond-d.yaspl"],
)

yaspl_library(
    name = "mod-diamond-b_lib",
    srcs = ["tier2/mod-diamond-b.yaspl"],
    deps = [
        ":mod-diamond-d_lib",
    ],
)

yaspl_library(
    name = "mod-diamond-c_lib",
    srcs = ["tier2/mod-diamond-c.yaspl"],
    deps = [
        ":mod-diamond-d_lib",
    ],
)

yaspl_library(
    name = "mod-type-rename-lib_lib",
    srcs = ["tier2/mod-type-rename-lib.yaspl"],
)

yaspl_library(
    name = "mod-selective-lib_lib",
    srcs = ["tier2/mod-selective-lib.yaspl"],
)

yaspl_library(
    name = "mod-poly-multi-lib_lib",
    srcs = ["tier2/mod-poly-multi-lib.yaspl"],
    deps = [
        "//libraries/data:tuples",
    ],
)

yaspl_library(
    name = "mod-empty-types-lib_lib",
    srcs = ["tier2/mod-empty-types-lib.yaspl"],
)

yaspl_library(
    name = "mod-adt-lib_lib",
    srcs = ["tier3/mod-adt-lib.yaspl"],
)

yaspl_library(
    name = "mod-poly-closure-lib_lib",
    srcs = ["tier3/mod-poly-closure-lib.yaspl"],
)

yaspl_library(
    name = "bst-lib_lib",
    srcs = ["tier4/bst-lib.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
    ],
)

yaspl_wasm_test(
    name = "t1-arith-basic-ops",
    size = "small",
    srcs = ["tier1/arith-basic-ops.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "15\n5\n50\n3\n1\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-arith-bitwise-shifts",
    size = "small",
    srcs = ["tier1/arith-bitwise-shifts.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "8\n14\n80\n5\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-arith-comparisons",
    size = "small",
    srcs = ["tier1/arith-comparisons.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "1111100\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-arith-sized-u8-s8",
    size = "small",
    srcs = ["tier1/arith-sized-u8-s8.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "200\n-56\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-arith-sized-u16-s16",
    size = "small",
    srcs = ["tier1/arith-sized-u16-s16.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "50000\n-15536\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-arith-sized-u32-s32-u64",
    size = "small",
    srcs = ["tier1/arith-sized-u32-s32-u64.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "3000000000\n-1294967296\n1234567890123\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bool-literals-if",
    size = "small",
    srcs = ["tier1/bool-literals-if.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "yes\nno\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bool-and-or-not",
    size = "small",
    srcs = ["tier1/bool-and-or-not.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "TFTFTF\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bool-nested-if",
    size = "small",
    srcs = ["tier1/bool-nested-if.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "neg\nzero\nsmall\nlarge\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bool-begin-seq",
    size = "small",
    srcs = ["tier1/bool-begin-seq.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "one\ntwo\nthree\n99\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bool-predicate-comb",
    size = "small",
    srcs = ["tier1/bool-predicate-comb.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "pass\nfail\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-make-ref-set",
    size = "small",
    srcs = ["tier1/bytes-make-ref-set.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "4\nABC!\n66\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-literal-eq",
    size = "small",
    srcs = ["tier1/bytes-literal-eq.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries:io",
    ],
    expected_stdout = "eq\nneq\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-subbytes",
    size = "small",
    srcs = ["tier1/bytes-subbytes.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries:io",
    ],
    expected_stdout = "ell\nworld\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-append",
    size = "small",
    srcs = ["tier1/bytes-append.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries:io",
    ],
    expected_stdout = "foo-bar-baz\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-read-write-chunks",
    size = "small",
    srcs = ["tier1/bytes-read-write-chunks.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "abcdef",
    expected_stdout = "6:abcdef\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-bytes-read-write-all",
    size = "small",
    srcs = ["tier1/bytes-read-write-all.yaspl"],
    deps = [
        "//libraries:io",
    ],
    stdin = "line1\nline2\n",
    expected_stdout = "line1\nline2\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-define-type-case",
    size = "small",
    srcs = ["tier1/adts-define-type-case.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "25\n24\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-case-int",
    size = "small",
    srcs = ["tier1/adts-case-int.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "zero\none\ntwo\nother\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-case-bytes",
    size = "small",
    srcs = ["tier1/adts-case-bytes.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "1\n2\n0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-match-define",
    size = "small",
    srcs = ["tier1/adts-match-define.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "30\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-list-lifted-int",
    size = "small",
    srcs = ["tier1/adts-list-lifted-int.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "3\n60\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-adts-maybe-either",
    size = "small",
    srcs = ["tier1/adts-maybe-either.yaspl"],
    deps = [
        "//libraries/data:either",
        "//libraries/data:lifted-primitives",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "42\nnone\nerr\n100\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-closures-lambda-basic",
    size = "small",
    srcs = ["tier1/closures-lambda-basic.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "15\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-closures-map-filter-foldl",
    size = "small",
    srcs = ["tier1/closures-map-filter-foldl.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "24\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-closures-returning-closure",
    size = "small",
    srcs = ["tier1/closures-returning-closure.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "17\n23\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-closures-multi-capture",
    size = "small",
    srcs = ["tier1/closures-multi-capture.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "27\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-closures-nested",
    size = "small",
    srcs = ["tier1/closures-nested.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "60\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-rec-direct-fib",
    size = "small",
    srcs = ["tier1/rec-direct-fib.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "55\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-rec-mutual",
    size = "small",
    srcs = ["tier1/rec-mutual.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "even\nodd\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-rec-deep-tail",
    size = "small",
    srcs = ["tier1/rec-deep-tail.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "5000050000\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-rec-indirect-tail",
    size = "small",
    srcs = ["tier1/rec-indirect-tail.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "100000\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-rec-mutual-tail",
    size = "small",
    srcs = ["tier1/rec-mutual-tail.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "yes\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-mod-values",
    size = "small",
    srcs = ["tier1/mod-values-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-values-lib_lib",
    ],
    expected_stdout = "36\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-mod-types-patterns",
    size = "small",
    srcs = ["tier1/mod-types-main.yaspl"],
    deps = [
        "//libraries:io",
        ":mod-types-lib_lib",
    ],
    expected_stdout = "hello\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-mod-renamed-imports",
    size = "small",
    srcs = ["tier1/mod-rename-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-rename-a_lib",
        ":mod-rename-b_lib",
    ],
    expected_stdout = "65\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-mod-polymorphic",
    size = "small",
    srcs = ["tier1/mod-poly-main.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-poly-lib_lib",
    ],
    expected_stdout = "ok\n42\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-mod-chained",
    size = "small",
    srcs = ["tier1/mod-chain-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-chain-mid_lib",
    ],
    expected_stdout = "42\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-io-stdout",
    size = "small",
    srcs = ["tier1/io-stdout.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "hello stdout\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-io-stderr",
    size = "small",
    srcs = ["tier1/io-stderr.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "",
    expected_stderr = "hello stderr\n",
    expected_exit_code = 1,
)

yaspl_wasm_test(
    name = "t1-io-stdin-echo",
    size = "small",
    srcs = ["tier1/io-stdin-echo.yaspl"],
    deps = [
        "//libraries:io",
    ],
    stdin = "input payload\nsecond line",
    expected_stdout = "input payload\nsecond line",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-io-args-list",
    size = "small",
    srcs = ["tier1/io-args-list.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    wasm_args = ["alpha", "beta", "gamma"],
    expected_stdout = "3\nalpha\nbeta\ngamma\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t1-io-exit-code",
    size = "small",
    srcs = ["tier1/io-exit-code.yaspl"],
    expected_stdout = "",
    expected_stderr = "",
    expected_exit_code = 42,
)

yaspl_wasm_test(
    name = "t2-arith-zero-neg",
    size = "small",
    srcs = ["tier2/arith-zero-neg.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n0\n-42\n42\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-arith-large-64bit",
    size = "small",
    srcs = ["tier2/arith-large-64bit.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "4611686018427387904\n-4611686018427387904\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-arith-u8-s8-bounds",
    size = "small",
    srcs = ["tier2/arith-u8-s8-bounds.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n255\n-128\n127\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-arith-u16-u32-bounds",
    size = "small",
    srcs = ["tier2/arith-u16-u32-bounds.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "65535\n-32768\n4294967295\n-2147483648\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-arith-div-rem-bounds",
    size = "small",
    srcs = ["tier2/arith-div-rem-bounds.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n0\n1\n0\n0\n7\n1000000\n7\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bool-nested-and-or",
    size = "small",
    srcs = ["tier2/bool-nested-and-or.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "10\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bool-not-chains",
    size = "small",
    srcs = ["tier2/bool-not-chains.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "T\nF\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bool-if-returning-fn",
    size = "small",
    srcs = ["tier2/bool-if-returning-fn.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "11\n9\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bool-begin-single",
    size = "small",
    srcs = ["tier2/bool-begin-single.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "7\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bool-if-void-branch",
    size = "small",
    srcs = ["tier2/bool-if-void-branch.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "printed\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bytes-empty",
    size = "small",
    srcs = ["tier2/bytes-empty.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n0\neq\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bytes-binary-00-ff",
    size = "small",
    srcs = ["tier2/bytes-binary-00-ff.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n255\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bytes-subbytes-bounds",
    size = "small",
    srcs = ["tier2/bytes-subbytes-bounds.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\nabcd\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bytes-append-empty",
    size = "small",
    srcs = ["tier2/bytes-append-empty.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\nxy\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-bytes-eq-prefix-diff-len",
    size = "small",
    srcs = ["tier2/bytes-eq-prefix-diff-len.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries:io",
    ],
    expected_stdout = "neq\nneq\neq\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-adts-empty-list",
    size = "small",
    srcs = ["tier2/adts-empty-list.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\nempty\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-adts-enum-zero-fields",
    size = "small",
    srcs = ["tier2/adts-enum-zero-fields.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "R\nG\nB\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-adts-case-int-bounds",
    size = "small",
    srcs = ["tier2/adts-case-int-bounds.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "zero\nmillion\nother\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-adts-case-bytes-empty",
    size = "small",
    srcs = ["tier2/adts-case-bytes-empty.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "empty\nother\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-adts-nested-match",
    size = "small",
    srcs = ["tier2/adts-nested-match.yaspl"],
    deps = [
        "//libraries/data:either",
        "//libraries/data:lifted-primitives",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "77\n0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-closures-zero-arg",
    size = "small",
    srcs = ["tier2/closures-zero-arg.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "123\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-closures-zero-capture",
    size = "small",
    srcs = ["tier2/closures-zero-capture.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "25\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-closures-five-captures",
    size = "small",
    srcs = ["tier2/closures-five-captures.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "25\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-closures-in-adt",
    size = "small",
    srcs = ["tier2/closures-in-adt.yaspl"],
    deps = [
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "11\n20\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-closures-compose",
    size = "small",
    srcs = ["tier2/closures-compose.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "22\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-rec-zero-base",
    size = "small",
    srcs = ["tier2/rec-zero-base.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-rec-deep-250k",
    size = "small",
    srcs = ["tier2/rec-deep-250k.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "250000\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-rec-mutual-200k",
    size = "small",
    srcs = ["tier2/rec-mutual-200k.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "odd\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-rec-indirect-150k",
    size = "small",
    srcs = ["tier2/rec-indirect-150k.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "150000\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-rec-list-accum",
    size = "small",
    srcs = ["tier2/rec-list-accum.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "1000\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-mod-diamond",
    size = "small",
    srcs = ["tier2/mod-diamond-a.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-diamond-b_lib",
        ":mod-diamond-c_lib",
    ],
    expected_stdout = "23\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-mod-type-rename",
    size = "small",
    srcs = ["tier2/mod-type-rename-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-type-rename-lib_lib",
    ],
    expected_stdout = "88\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-mod-selective-import",
    size = "small",
    srcs = ["tier2/mod-selective-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-selective-lib_lib",
    ],
    expected_stdout = "14\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-mod-poly-multi-inst",
    size = "small",
    srcs = ["tier2/mod-poly-multi-main.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:numbers",
        "//libraries/data:tuples",
        "//libraries:io",
        ":mod-poly-multi-lib_lib",
    ],
    expected_stdout = "hi\n9\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-mod-zero-arg-fn",
    size = "small",
    srcs = ["tier2/mod-empty-types-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-empty-types-lib_lib",
    ],
    expected_stdout = "0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-io-empty-stdin",
    size = "small",
    srcs = ["tier2/io-empty-stdin.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-io-no-extra-args",
    size = "small",
    srcs = ["tier2/io-no-extra-args.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-io-empty-arg-string",
    size = "small",
    srcs = ["tier2/io-empty-arg-string.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    wasm_args = ["first", "", "third"],
    expected_stdout = "3:5,0,5\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t2-io-exit-255",
    size = "small",
    srcs = ["tier2/io-exit-255.yaspl"],
    expected_stdout = "",
    expected_stderr = "",
    expected_exit_code = 255,
)

yaspl_wasm_test(
    name = "t2-io-both-stdout-stderr",
    size = "small",
    srcs = ["tier2/io-both-stdout-stderr.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "out-msg\n",
    expected_stderr = "err-msg\n",
    expected_exit_code = 7,
)

yaspl_wasm_test(
    name = "t3-closures-adts",
    size = "small",
    srcs = ["tier3/closures-adts.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "21\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-tailrec-bytes-io",
    size = "small",
    srcs = ["tier3/tailrec-bytes-io.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "0123456789\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-modules-adts-patterns",
    size = "small",
    srcs = ["tier3/mod-adt-main.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-adt-lib_lib",
    ],
    expected_stdout = "100\n",
    expected_stderr = "bad\n",
    expected_exit_code = 2,
)

yaspl_wasm_test(
    name = "t3-sized-types-bytes",
    size = "small",
    srcs = ["tier3/sized-types-bytes.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "4660\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-args-stdin-stderr-bytes",
    size = "small",
    srcs = ["tier3/args-stdin-stderr-bytes.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries:io",
    ],
    wasm_args = ["--rev"],
    stdin = "abcde",
    expected_stdout = "edcba\n",
    expected_stderr = "reversing\n",
)

yaspl_wasm_test(
    name = "t3-hof-case-match",
    size = "small",
    srcs = ["tier3/hof-case-match.yaspl"],
    deps = [
        "//libraries/data:either",
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "30\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-mutual-rec-adt",
    size = "small",
    srcs = ["tier3/mutual-rec-adt.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "15\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-closures-bitwise",
    size = "small",
    srcs = ["tier3/closures-bitwise.yaspl"],
    deps = [
        "//libraries:io",
    ],
    expected_stdout = "T\nF\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-modules-closures-poly",
    size = "small",
    srcs = ["tier3/mod-poly-closure-main.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:numbers",
        "//libraries:io",
        ":mod-poly-closure-lib_lib",
    ],
    expected_stdout = "42\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-bytes-numbers-dispatch",
    size = "small",
    srcs = ["tier3/bytes-numbers-dispatch.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:lifted-primitives",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "255\n42\nerr\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-stdin-split-fold",
    size = "small",
    srcs = ["tier3/stdin-split-fold.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "10,20,30",
    expected_stdout = "60\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t3-either-maybe-pipeline",
    size = "small",
    srcs = ["tier3/either-maybe-pipeline.yaspl"],
    deps = [
        "//libraries/data:either",
        "//libraries/data:lifted-primitives",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "10",
    expected_stdout = "50\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t4-app-cli-transform",
    size = "small",
    srcs = ["tier4/cli-transform.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries:io",
    ],
    wasm_args = ["-u", "-n"],
    stdin = "hello Yaspl2!",
    expected_stdout = "HELLO YASPL2!",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t4-app-rle",
    size = "small",
    srcs = ["tier4/rle.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "aaabbbccca",
    expected_stdout = "3a3b3c1a\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t4-app-calc",
    size = "small",
    srcs = ["tier4/calc.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:either",
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "+ * 3 4 - 10 2",
    expected_stdout = "20\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t4-app-bst-sort",
    size = "small",
    srcs = ["tier4/bst-main.yaspl"],
    deps = [
        "//libraries/data:lifted-primitives",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
        ":bst-lib_lib",
    ],
    expected_stdout = "1\n3\n4\n5\n8\n9\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t4-app-wc",
    size = "small",
    srcs = ["tier4/wc-app.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "hello world\nfoo bar baz\n",
    expected_stdout = "2 5 24\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-scale-leb128-memgrow",
    size = "small",
    srcs = ["tier5/scale-leb128-memgrow.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "91\n240\n200000\n65\n255\n66425\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-nested-join-case",
    size = "small",
    srcs = ["tier5/nested-join-case.yaspl"],
    deps = [
        "//libraries/data:either",
        "//libraries/data:list",
        "//libraries/data:maybe",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "1\n2\n3\n4\n5\n107\n207\n99\n10\n11\n12\n7\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-mixed-variant-indirect-tail",
    size = "small",
    srcs = ["tier5/mixed-variant-indirect-tail.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "hello",
    expected_stdout = "true\nalpha\n250\n-42\nomega\nlp2\n5\nhello\n5\n200000\n136\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-le-bytes-shifts-divrem",
    size = "small",
    srcs = ["tier5/le-bytes-shifts-divrem.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "3\n2\n-3\n2\n9223372036854775807\n1\n205\n171\n254\n255\n120\n86\n52\n18\n0\n255\n255\n255\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-heap-multipage-grow",
    size = "small",
    srcs = ["tier5/heap-multipage-grow.yaspl"],
    deps = [
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    expected_stdout = "0\n141\n66\n498598\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-io-read-write-slices",
    size = "small",
    srcs = ["tier5/io-read-write-slices.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    stdin = "HELLOWORLD",
    expected_stdout = ".HELLO.W\n0\n5\n5\n0\n8\n....HELLO.WORLD.\n",
    expected_stderr = "",
)

yaspl_wasm_test(
    name = "t5-args-special-chars",
    size = "small",
    srcs = ["tier5/args-special-chars.yaspl"],
    deps = [
        "//libraries/data:bytes",
        "//libraries/data:list",
        "//libraries/data:numbers",
        "//libraries:io",
    ],
    wasm_args = ["", "hello world", "a\tb\nc", "λ-utf8", "\"quoted\""],
    expected_stdout = "5\n0:0:\n1:11:hello world\n2:5:a\tb\nc\n3:7:λ-utf8\n4:8:\"quoted\"\n",
    expected_stderr = "",
)

test_suite(
    name = "package_tests",
    testonly = 0,
)

filegroup(
    name = "package_binaries",
    srcs = [],
)

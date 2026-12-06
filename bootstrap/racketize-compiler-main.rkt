#lang racket/base

(require
  "compiler.rkt"
  "libraries.rkt"
  "primitives.rkt"
  racket/file
  racket/runtime-path)

(define-runtime-path compiler-list-file "../libraries/compiler.src.list")
(define-runtime-path src-root "..")

(module+ main
  (define out-path
    (vector-ref (current-command-line-arguments) 0))
  (define compiler-files
    (for/list ([file (in-list (file->bytes-lines compiler-list-file))])
      (build-path src-root (bytes->path file))))
  (define-values (modules signatures) (load-modules compiler-files))
  (define racket-modules (racketize-modules modules signatures #:submodule-ref? #t))
  (call-with-output-file out-path #:exists 'replace
    (lambda (out)
      (displayln "#lang racket/base" out)
      (define prim-entries
        (for/list ([(prim-name prim-val) (in-hash supported-primitives)])
          (list prim-name
                (string->symbol (format "prim:~a" prim-name))
                (syntax->datum prim-val))))
      (write
        `(module prim racket/base
           (require "machine-structs.rkt")
           (provide (rename-out ,@(for/list ([entry (in-list prim-entries)])
                                    `[,(cadr entry) ,(car entry)])))
           ,@(for/list ([entry (in-list prim-entries)])
               `(define ,(cadr entry) ,(caddr entry))))
        out)
      (newline out)
      (for ([mod (in-list racket-modules)])
        (write (syntax->datum mod) out)
        (newline out))
      (writeln '(require (only-in (submod "." compiler-main) [main main-fun])) out)
      (writeln '(provide main-fun) out))))

#lang racket/base

(require
  "../machine-structs.rkt"
  "../parser-structs.rkt"
  racket/list
  racket/syntax
  racket/match)

(provide
  racketize-pattern-match
  pattern-failure-count)

(define (pattern-failure-count p)
  (match p
    [(bytes-pattern& _) 1]
    [(byte-pattern& _) 1]
    [(variable-pattern& _) 0]
    [(ignore-pattern&) 0]
    [(abstraction-pattern& _ pats)
     (+ 1 (for/sum ([pat (in-list pats)]) (pattern-failure-count pat)))]))

(define (convert p pat-env temp-env val fail succ)
  (match p
    [(bytes-pattern& bytes)
     #`(if (equal? #,val #,bytes)
           #,succ
           #,fail)]
    [(byte-pattern& byte)
     #`(if (equal? #,val #,byte)
           #,succ
           #,fail)]
    [(variable-pattern& var)
     (define var-temp (hash-ref temp-env var))
     #`(let ([#,var-temp #,val])
         #,succ)]
    [(ignore-pattern&)
     succ]
    [(abstraction-pattern& pattern-binding pats)
     #`(if (eq? (vector-ref #,val 0) '#,(hash-ref pat-env pattern-binding))
           #,(for/fold ([succ succ]) ([pat (in-list pats)] [index (in-naturals)])
               (define field-idx (add1 index))
               (match pat
                 [(ignore-pattern&) succ]
                 [(variable-pattern& var)
                  (define var-temp (hash-ref temp-env var))
                  #`(let ([#,var-temp (vector-ref #,val '#,field-idx)])
                      #,succ)]
                 [_
                  (define field-temp (generate-temporary 'field))
                  #`(let ([#,field-temp (vector-ref #,val '#,field-idx)])
                      #,(convert pat pat-env temp-env field-temp fail succ))]))
           #,fail)]))

;; Pattern (Hash Symbol Symbol) (Hash Symbol Identifier) Identifier Syntax Syntax -> Syntax
(define (racketize-pattern-match pat pat-env temp-env val-id fail-expr succ-expr)
  (convert pat pat-env temp-env val-id fail-expr succ-expr))

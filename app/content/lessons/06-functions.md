---
id: functions
title: Functions & Recursion
zone: basics
emoji: 🧰
minutes: 28
summary: Break programs into reusable pieces, understand the call stack, and take your first steps into recursion (the engine behind trees, DFS and DP).
challenge: tests
challengeTitle: Number toolkit
challenge2: tests
challengeTitle2: Recursion drills
challenge3: tests
challengeTitle3: Number puzzles
---
@@ body
## Why functions?

A **function** is a named, reusable block of code. Functions let you:

- avoid repeating yourself,
- give a name to an idea (`is_prime(n)` is clearer than 8 lines of loop),
- test pieces separately,
- and, crucially for LeetCode, **LeetCode problems are just functions you must complete**: `int maxProfit(int* prices, int pricesSize)`.

## Anatomy of a function

~~~c run
#include <stdio.h>

int square(int x) {          /* return type | name | parameters */
    return x * x;            /* send a value back to the caller */
}

void greet(const char *name) {    /* void: returns nothing */
    printf("Hello, %s!\n", name);
}

int main(void) {
    int y = square(7);       /* call: 7 is copied into x */
    greet("Ada");
    printf("%d %d\n", y, square(y));
    return 0;
}
~~~

~~~text
   int  square ( int x )  {  return x * x;  }
   ───  ──────   ─────      ─────────────────
    │     │        │              └── body
    │     │        └── parameter (a local variable, filled by the caller)
    │     └── name
    └── return type (void = nothing)
~~~

- A function can take **zero or many** parameters, separated by commas.
- `return value;` ends the function immediately and gives the value to the caller. A function can have several `return`s.
- Calling `square(7)` **evaluates to** 49, so it can be used anywhere a value can: `square(square(3))`.

## Declaration order and prototypes

C reads your file **top to bottom**. A function must be **declared before it is used**. If you want `main` first, give a *prototype* (the signature with a `;` and no body) at the top:

~~~c run
#include <stdio.h>

int cube(int x);             /* prototype: "cube exists, trust me" */

int main(void) {
    printf("%d\n", cube(3));
    return 0;
}

int cube(int x) {            /* the definition comes later */
    return x * x * x;
}
~~~

Delete the prototype and read the compiler error. Header files (`.h`) are nothing but collections of prototypes.

## Parameters are copies (pass by value)

When you call a function, each argument is **copied** into the parameter. Changing the parameter never changes the caller's variable.

~~~c run
#include <stdio.h>

void add_ten(int x) {
    x = x + 10;              /* changes the LOCAL copy only */
    printf("inside:  x = %d\n", x);
}

int main(void) {
    int n = 5;
    add_ten(n);
    printf("outside: n = %d (unchanged)\n", n);
    return 0;
}
~~~

To let a function change the caller's variable you pass its **address**, using pointers. That is the next zone.

## Scope: where a variable exists

~~~c run
#include <stdio.h>

int counter = 0;                 /* global: visible everywhere (use sparingly!) */

void bump(void) {
    int local = 100;             /* born when bump runs, dies when it returns */
    counter++;
    local++;
    printf("counter=%d local=%d\n", counter, local);
}

int main(void) {
    bump();
    bump();                      /* 'local' starts fresh at 100 each time */
    for (int i = 0; i < 2; i++) { int tmp = i * 2; printf("tmp=%d\n", tmp); }
    /* printf("%d", i);   <- error: i only exists inside the for loop */
    return 0;
}
~~~

A variable lives from its declaration to the end of its **block** `{ }`. Local variables are created fresh on every call.

## The call stack

When a function is called, the computer creates a **stack frame**: a little block holding its parameters and local variables. Frames are stacked like plates; the newest is on top, and it is removed when the function returns.

~~~text
  main() calls square(5):                  square returns 25:

  ┌──────────────────┐                      ┌──────────────────┐
  │ square: x = 5    │  ← top               │ main: y = 25     │  ← top
  ├──────────────────┤                      └──────────────────┘
  │ main: y = ?      │
  └──────────────────┘
~~~

The stack is limited (a few megabytes). Calling too deeply (usually by runaway recursion) causes a **stack overflow** crash.

## Recursion: a function that calls itself

Some problems are naturally defined in terms of smaller versions of themselves. *The factorial of 5 is 5 times the factorial of 4.* A recursive function needs two things:

1. a **base case**: an input so small the answer is known without recursing,
2. a **recursive case**: reduce the problem and call itself.

~~~c run
#include <stdio.h>

long long fact(int n) {
    if (n <= 1) return 1;            /* base case: stops the recursion */
    return n * fact(n - 1);          /* recursive case: a smaller problem */
}

int main(void) {
    for (int i = 0; i <= 10; i++) printf("%2d! = %lld\n", i, fact(i));
    return 0;
}
~~~

### Tracing fact(4)

~~~text
  fact(4) = 4 * fact(3)
                 = 3 * fact(2)
                       = 2 * fact(1)
                             = 1                 ← base case reached
                       = 2 * 1  = 2
                 = 3 * 2  = 6
  fact(4) = 4 * 6 = 24
~~~

The calls pile up on the stack going **down** until the base case, then the answers are multiplied on the way **back up**.

> [!mistake] The two classic recursion bugs
> **No base case** (or one that is never reached) → infinite recursion → stack overflow. **Not shrinking the problem** (calling `f(n)` instead of `f(n-1)`) → same. Always ask: "does every call move closer to the base case?"

### Recursion with several branches

~~~c run
#include <stdio.h>

static long long calls = 0;

long long fib(int n) {
    calls++;
    if (n < 2) return n;                 /* base cases: fib(0)=0, fib(1)=1 */
    return fib(n - 1) + fib(n - 2);      /* two recursive calls */
}

int main(void) {
    for (int n = 10; n <= 30; n += 10) {
        calls = 0;
        printf("fib(%d) = %lld   (%lld calls)\n", n, fib(n), calls);
    }
    return 0;
}
~~~

Look at the number of calls. `fib` recomputes the same values again and again. That explosion is what *dynamic programming* fixes later in the course.

### Recursion on numbers: halving

~~~c run
#include <stdio.h>

/* how many times can n be halved until it reaches 1? */
int halvings(int n) {
    if (n <= 1) return 0;
    return 1 + halvings(n / 2);
}

/* fast exponentiation: b^e in O(log e) multiplications */
long long power(long long b, int e) {
    if (e == 0) return 1;
    long long half = power(b, e / 2);
    if (e % 2 == 0) return half * half;
    return half * half * b;
}

int main(void) {
    printf("halvings(1000) = %d\n", halvings(1000));
    printf("2^30 = %lld, 3^20 = %lld\n", power(2, 30), power(3, 20));
    return 0;
}
~~~

Shrinking by *half* each time (instead of by one) is the secret of **O(log n)** algorithms, such as binary search.

## static locals, and a word on macros

A `static` local variable keeps its value between calls:

~~~c run
#include <stdio.h>

int next_id(void) {
    static int id = 0;        /* initialised once; remembered forever */
    return ++id;
}

int main(void) {
    printf("%d %d %d\n", next_id(), next_id(), next_id());
    return 0;
}
~~~

`#define` creates *text-replacement macros*. Beware: `#define SQUARE(x) x * x` turns `SQUARE(1 + 2)` into `1 + 2 * 1 + 2` = 5. Parenthesise everything (`((x) * (x))`) or just write a function.

## Checklist for writing a function

1. What are the **inputs** and their types? What is returned?
2. What are the **edge cases** (0, 1, negative, empty)?
3. If recursive: what is the **base case**, and does every call shrink the problem?
4. Test it with a tiny `main` before you trust it.

@@ quiz
? What does this print?
~~~c
void inc(int x) { x++; }
int main(void) { int a = 5; inc(a); printf("%d", a); }
~~~
* `5`
- `6`
- `0`
- It does not compile
! C passes arguments by value: `inc` increments its own copy. To change `a` you must pass its address.

? What is the missing piece in this recursive function?
~~~c
int sum_to(int n) { return n + sum_to(n - 1); }
~~~
- A `void` return
* A base case, such as `if (n <= 0) return 0;`
- A loop
- Nothing; it works
! Without a base case the recursion never stops and the stack overflows.

? What does `f(3)` return?
~~~c
int f(int n) { if (n == 0) return 0; return n + f(n - 1); }
~~~
- `3`
- `0`
* `6`
- `9`
! f(3) = 3 + f(2) = 3 + 2 + f(1) = 3 + 2 + 1 + f(0) = 6.

? Where can you use a local variable declared inside a function?
- Anywhere in the file
- In other functions that it calls
* Only inside the block where it was declared
- Only in `main`
! A local variable's scope is its enclosing braces. Other functions have their own variables, even with the same name.

? Why do many C files put function prototypes at the top?
- To make the code run faster
* The compiler must know a function's signature before it is called
- Because prototypes are mandatory for `main`
- To prevent recursion
! C reads top to bottom. A prototype lets you call a function that is defined later in the file.

? How many calls does `fib(5)` make with the naive recursive definition (`fib(n-1) + fib(n-2)`, counting every call including `fib(5)` itself)?
- 5
- 8
- 11
* 15
! The call tree for `fib(5)` has 15 nodes. The count grows exponentially (about 1.6ⁿ), which is why naive Fibonacci is a classic performance trap.

@@ task
Implement three classic number functions. The tests call them directly (you do **not** write `main`).

- `long long factorial(int n)`: `n!` for `0 <= n <= 20`
- `int is_prime(int n)`: `1` if `n` is prime, else `0` (`0` and `1` are not prime). It must be fast enough for `n` around a million.
- `int gcd(int a, int b)`: the greatest common divisor (Euclid's algorithm), with `gcd(a, 0) == a`

@@ hints
- `factorial(20)` is 2.4 × 10¹⁸. It overflows `int` but fits in `long long`.
- `is_prime`: try divisors `d` from 2 while `d * d <= n`. Return 0 as soon as one divides `n`.
- Euclid: replace `(a, b)` with `(b, a % b)` until `b` is 0. The answer is `a`.

@@ starter
long long factorial(int n) {
    /* TODO */
    return 0;
}

int is_prime(int n) {
    /* TODO */
    return 0;
}

int gcd(int a, int b) {
    /* TODO */
    return 0;
}

@@ solution
long long factorial(int n) {
    long long r = 1;
    for (int i = 2; i <= n; i++) r *= i;
    return r;
}

int is_prime(int n) {
    if (n < 2) return 0;
    for (long long d = 2; d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}

int gcd(int a, int b) {
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

@@ tests
CASE("factorial(0) == 1") { EXPECT_INT(1, factorial(0)); }
CASE("factorial(5) == 120") { EXPECT_INT(120, factorial(5)); }
CASE("factorial(20) needs long long") { EXPECT_INT(2432902008176640000LL, factorial(20)); }
CASE("is_prime: 0 and 1 are not prime") { EXPECT_BOOL(0, is_prime(0)); EXPECT_BOOL(0, is_prime(1)); }
CASE("is_prime: small primes") { EXPECT_BOOL(1, is_prime(2)); EXPECT_BOOL(1, is_prime(3)); EXPECT_BOOL(1, is_prime(97)); }
CASE("is_prime: composites") { EXPECT_BOOL(0, is_prime(4)); EXPECT_BOOL(0, is_prime(91)); EXPECT_BOOL(0, is_prime(1000000)); }
CASE("is_prime: a large prime must be fast") { EXPECT_BOOL(1, is_prime(1000003)); EXPECT_BOOL(1, is_prime(2147483647)); }
CASE("gcd basics") { EXPECT_INT(6, gcd(54, 24)); EXPECT_INT(1, gcd(17, 5)); }
CASE("gcd with zero and equal inputs") { EXPECT_INT(7, gcd(7, 0)); EXPECT_INT(9, gcd(9, 9)); }

@@ task2
Practice **recursion**. Write each function recursively (no loops!):

- `int sum_digits_rec(int n)`: the sum of the decimal digits of `n >= 0`
- `long long power_ll(long long base, int exp)`: `base^exp` for `exp >= 0`, in **O(log exp)** by squaring (the tests use exponents like 60)
- `int fib_rec(int n)`: Fibonacci with `fib(0)=0`, `fib(1)=1` (tests keep `n <= 25`)
- `int is_palindrome_rec(const char *s, int lo, int hi)`: `1` if `s[lo..hi]` reads the same both ways (an empty or single-character range is a palindrome)

@@ hints2
- `sum_digits_rec`: base case `n < 10` returns `n`. Otherwise `n % 10 + sum_digits_rec(n / 10)`.
- `power_ll`: `half = power_ll(base, exp / 2)`; even exp → `half * half`; odd → `half * half * base`.
- `is_palindrome_rec`: if `lo >= hi` return 1; if `s[lo] != s[hi]` return 0; else recurse on `lo + 1, hi - 1`.

@@ starter2
int sum_digits_rec(int n) {
    /* TODO */
    return 0;
}

long long power_ll(long long base, int exp) {
    /* TODO */
    return 0;
}

int fib_rec(int n) {
    /* TODO */
    return 0;
}

int is_palindrome_rec(const char *s, int lo, int hi) {
    /* TODO */
    return 0;
}

@@ solution2
int sum_digits_rec(int n) {
    if (n < 10) return n;
    return n % 10 + sum_digits_rec(n / 10);
}

long long power_ll(long long base, int exp) {
    if (exp == 0) return 1;
    long long half = power_ll(base, exp / 2);
    if (exp % 2 == 0) return half * half;
    return half * half * base;
}

int fib_rec(int n) {
    if (n < 2) return n;
    return fib_rec(n - 1) + fib_rec(n - 2);
}

int is_palindrome_rec(const char *s, int lo, int hi) {
    if (lo >= hi) return 1;
    if (s[lo] != s[hi]) return 0;
    return is_palindrome_rec(s, lo + 1, hi - 1);
}

@@ tests2
CASE("sum_digits_rec") { EXPECT_INT(0, sum_digits_rec(0)); EXPECT_INT(7, sum_digits_rec(7)); EXPECT_INT(10, sum_digits_rec(1234)); EXPECT_INT(46, sum_digits_rec(2147483647)); }
CASE("power_ll: small exponents") { EXPECT_INT(1, power_ll(5, 0)); EXPECT_INT(5, power_ll(5, 1)); EXPECT_INT(1024, power_ll(2, 10)); EXPECT_INT(243, power_ll(3, 5)); EXPECT_INT(-8, power_ll(-2, 3)); }
CASE("power_ll: large results must not overflow") { EXPECT_INT(1152921504606846976LL, power_ll(2, 60)); EXPECT_INT(3486784401LL, power_ll(3, 20)); }
CASE("power_ll: base 1 and 0") { EXPECT_INT(1, power_ll(1, 1000000)); EXPECT_INT(0, power_ll(0, 5)); EXPECT_INT(1, power_ll(0, 0)); }
CASE("fib_rec") { EXPECT_INT(0, fib_rec(0)); EXPECT_INT(1, fib_rec(1)); EXPECT_INT(5, fib_rec(5)); EXPECT_INT(55, fib_rec(10)); EXPECT_INT(75025, fib_rec(25)); }
CASE("is_palindrome_rec: yes") { const char *s = "racecar"; EXPECT_BOOL(1, is_palindrome_rec(s, 0, 6)); EXPECT_BOOL(1, is_palindrome_rec("abba", 0, 3)); EXPECT_BOOL(1, is_palindrome_rec("x", 0, 0)); EXPECT_BOOL(1, is_palindrome_rec("", 0, -1)); }
CASE("is_palindrome_rec: no, and sub-ranges") { EXPECT_BOOL(0, is_palindrome_rec("abca", 0, 3)); EXPECT_BOOL(0, is_palindrome_rec("ab", 0, 1)); EXPECT_BOOL(1, is_palindrome_rec("xabax", 1, 3)); }

@@ task3
Number puzzles. Combine loops and functions:

- `int collatz_steps(long long n)`: the number of steps for the Collatz process to reach 1 (`n >= 1`): if `n` is even divide by 2, otherwise `3n + 1`. `collatz_steps(1) == 0`, `collatz_steps(6) == 8`
- `int lcm(int a, int b)`: the least common multiple (`a, b >= 1`), computed as `a / gcd(a, b) * b` to avoid overflow. Write your own `gcd` helper
- `int count_primes_below(int n)`: how many primes are strictly less than `n`

@@ hints3
- `collatz_steps`: use a `long long` variable. Values grow beyond `int` for some starts.
- `lcm`: divide **first**, then multiply: `a / g * b`.
- `count_primes_below`: write an `is_prime_helper` and loop `i` from 2 to `n - 1`.

@@ starter3
static int gcd_helper(int a, int b) {
    /* TODO */
    return 0;
}

int collatz_steps(long long n) {
    /* TODO */
    return 0;
}

int lcm(int a, int b) {
    /* TODO */
    return 0;
}

int count_primes_below(int n) {
    /* TODO */
    return 0;
}

@@ solution3
static int gcd_helper(int a, int b) {
    while (b != 0) { int t = a % b; a = b; b = t; }
    return a;
}

int collatz_steps(long long n) {
    int steps = 0;
    while (n != 1) {
        n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
        steps++;
    }
    return steps;
}

int lcm(int a, int b) {
    return a / gcd_helper(a, b) * b;
}

static int prime_helper(int n) {
    if (n < 2) return 0;
    for (int d = 2; (long long)d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}

int count_primes_below(int n) {
    int count = 0;
    for (int i = 2; i < n; i++)
        if (prime_helper(i)) count++;
    return count;
}

@@ tests3
CASE("collatz_steps") { EXPECT_INT(0, collatz_steps(1)); EXPECT_INT(1, collatz_steps(2)); EXPECT_INT(8, collatz_steps(6)); EXPECT_INT(111, collatz_steps(27)); EXPECT_INT(118, collatz_steps(97)); }
CASE("collatz_steps: a start whose path leaves the int range") { EXPECT_INT(524, collatz_steps(837799)); }
CASE("lcm") { EXPECT_INT(12, lcm(4, 6)); EXPECT_INT(91, lcm(7, 13)); EXPECT_INT(9, lcm(1, 9)); EXPECT_INT(42, lcm(21, 6)); EXPECT_INT(8, lcm(8, 8)); }
CASE("lcm: large values must not overflow before dividing") { EXPECT_INT(2000000000, lcm(1000000000, 2000000000)); EXPECT_INT(1999999998, lcm(999999999, 2)); }
CASE("count_primes_below") { EXPECT_INT(0, count_primes_below(2)); EXPECT_INT(4, count_primes_below(10)); EXPECT_INT(25, count_primes_below(100)); EXPECT_INT(168, count_primes_below(1000)); }
CASE("count_primes_below: 10000") { EXPECT_INT(1229, count_primes_below(10000)); }

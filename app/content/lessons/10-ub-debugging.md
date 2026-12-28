---
id: ub-debugging
title: Undefined Behavior & Debugging
zone: memory
emoji: 🐛
minutes: 25
summary: What "undefined behaviour" really means, how to read a sanitizer report, a repeatable debugging routine, and three bug hunts.
challenge: tests
challengeTitle: Bug hunt 1
challenge2: tests
challengeTitle2: Bug hunt 2
challenge3: tests
challengeTitle3: Bug hunt 3
---
@@ body
## The scariest phrase in C

When a C program does something the language rules forbid (reading outside an array, using freed memory, signed overflow, dereferencing NULL, reading an uninitialised variable...), the standard says the behaviour is **undefined**. That does not mean "an error appears". It means the program may:

- crash,
- print garbage,
- **seem to work** today and break tomorrow,
- or have its safety checks silently *deleted* by the optimiser, which assumes UB never happens.

That last one is why UB bugs are so hard: the symptom can appear far from the cause, and vanish when you add a `printf`.

~~~c run
#include <stdio.h>
#include <limits.h>

/* A compiler may reason: "x + 1 > x is always true, because overflow can't happen" */
int always_bigger(int x) { return x + 1 > x; }

int main(void) {
    printf("%d\n", always_bigger(INT_MAX));
    return 0;
}
~~~

With sanitizers on (the default here), UBSan stops the program at the overflow. In an optimised release build the function might simply be folded into `return 1`, and your overflow *check* would vanish.

## The common sources of UB

| Mistake | Example |
|---|---|
| Out-of-bounds access | `a[5]` on `int a[5]` |
| Use after free | reading memory after `free(p)` |
| Dereferencing NULL or garbage | `*p` where `p` is NULL |
| Signed integer overflow | `INT_MAX + 1` |
| Uninitialised read | `int x; printf("%d", x);` |
| Dangling pointer | returning `&local` |
| Division by zero | `x / 0` |
| Bad shifts | `1 << 32` for a 32-bit int |
| Modifying a string literal | `char *s = "hi"; s[0] = 'H';` |
| Wrong `printf` format | `%d` with a `double` |

## The sanitizers (already ON on this site)

| Flag | Name | Catches |
|---|---|---|
| `-fsanitize=address` | **ASan** | out-of-bounds (heap/stack/global), use-after-free, use-after-return, double free |
| `-fsanitize=undefined` | **UBSan** | signed overflow, bad shifts, null dereference, misaligned access, division by zero |
| (part of ASan) | **LSan** | memory leaks at exit |

They make programs 2× slower and use more memory, which is nothing during development. **Always run your code with them.**

## Reading an AddressSanitizer report

Run this and study the output:

~~~c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *a = malloc(4 * sizeof(int));
    for (int i = 0; i <= 4; i++) a[i] = i * i;     /* writes a[4]: one past the end */
    printf("%d\n", a[3]);
    free(a);
    return 0;
}
~~~

A typical report, annotated:

~~~text
==1234==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x60300000eff0   <- 1. WHAT happened
WRITE of size 4 at 0x60300000eff0 thread T0                                        <- 2. read or write, how big
    #0 0x... in main main.c:7                                                      <- 3. WHERE: your line!
0x60300000eff0 is located 0 bytes after 16-byte region [0x60300000efe0,0x60300000eff0)
allocated by thread T0 here:                                                       <- 4. WHO allocated it
    #0 0x... in malloc
    #1 0x... in main main.c:5
~~~

The recipe: line 1 tells you the **kind** of bug; the first stack frame that mentions *your* file tells you **where**; the "allocated by / freed by" sections give the **history**. This site also translates the most common reports into plain English right under the output and highlights the offending line in the editor.

More crimes to study (run each):

~~~c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof(int));
    *p = 1;
    free(p);
    printf("%d\n", *p);               /* 💥 use after free */
    free(p);                          /* 💥 double free */
    return 0;
}
~~~

## A debugging routine that works

When your program misbehaves, don't guess. Follow this loop:

1. **Reproduce** it with the smallest input you can.
2. **Read the first error or warning** completely. Fix compile warnings first.
3. **Run with the sanitizers**; they often hand you the exact line.
4. **Print and trace**: add `printf("i=%d sum=%d\n", i, sum);` inside the loop and compare with your hand-made trace table. The first line that differs from what *you expected* is where the bug lives.
5. **Shrink**: delete code until the bug disappears, then put back the last piece.
6. **Check the usual suspects**: off-by-one in bounds, wrong initial value, `=` vs `==`, integer division, uninitialised variable, missing `break`, wrong operator precedence, forgot to `free`/set pointer to `NULL`.
7. **Explain it out loud** (rubber-duck debugging). It works embarrassingly often.

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {3, 1, 4, 1, 5};
    int n = 5, best = 0;
    for (int i = 0; i < n; i++) {
        printf("i=%d a[i]=%d best=%d\n", i, a[i], best);    /* the trace: compare it with what you expect */
        if (a[i] > best) best = a[i];
    }
    printf("max = %d\n", best);
    return 0;
}
~~~

## Other useful tools

| Tool | Use |
|---|---|
| `assert(cond)` | documents and enforces assumptions; aborts with the line number if false |
| `-Wall -Wextra` | catches many bugs at compile time (always on here) |
| `gdb ./prog` | step through code; `run`, `bt` (backtrace), `print x`, `next`, `break main` |
| `valgrind ./prog` | alternative to ASan, no recompile needed |

~~~c run
#include <stdio.h>
#include <assert.h>

int average(const int *a, int n) {
    assert(n > 0);                      /* fails loudly with file:line instead of dividing by zero */
    int s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s / n;
}

int main(void) {
    int a[] = {2, 4, 6};
    printf("%d\n", average(a, 3));
    printf("%d\n", average(a, 0));
    return 0;
}
~~~

## Defensive habits

1. **Initialise** every variable when you declare it.
2. **Pass lengths** with every pointer, and validate indexes.
3. **Check** every `malloc`/`fopen`/`scanf` return value.
4. **Set pointers to `NULL` after `free`**, so a stale use crashes loudly.
5. **`const`** every parameter you don't modify.
6. Fix every compiler warning.
7. Test the **edge cases** (empty input, one element, maximum values).

## Your turn: bug hunts

The exercises give you code that **compiles and looks reasonable**, but is broken. The test harness runs with the sanitizers, so the bugs will announce themselves in the **Diagnostics** tab. Your job: read the report, find the line, fix the code.

@@ quiz
? Which statement about undefined behaviour is correct?
- It always crashes the program
- The compiler reports it as an error
* The compiler may assume it never happens and optimise accordingly, so the result is unpredictable
- It only happens in debug builds
! UB is a contract violation. The optimiser relies on the contract, so the generated code can be arbitrary.

? Which tool would report a `malloc` that is never `free`d?
- UBSan
* LeakSanitizer (part of ASan on Linux)
- `-Wall` alone
- `assert`
! LSan runs at program exit and lists unreachable allocations with the stack where they were allocated.

? An ASan report says `heap-use-after-free`. What does it mean?
- You freed memory twice
- You ran out of memory
* You accessed heap memory after calling `free` on it
- You returned a pointer to a local variable
! The report also says where the memory was freed and where it was originally allocated.

? Why is `x + 1 > x` not a reliable overflow check for `int x`?
- Because `+` is slow
* Signed overflow is UB, so the compiler may fold the expression to `true`
- Because `x` might be negative
- It is reliable
! Use a wider type, or check `x == INT_MAX` before adding.

? You're hunting a wrong answer in a loop. What is the best first step?
- Rewrite the whole loop
* Print the loop variables each iteration and compare with a hand-made trace
- Add more variables
- Remove all the `if`s
! The first printed line that disagrees with your hand trace shows exactly where your mental model and the code diverge.

? Which habit best protects you from stale pointers?
- Declaring everything `static`
- Using `strcpy` instead of `memcpy`
* Setting a pointer to `NULL` right after freeing it
- Never calling `free`
! `free(NULL)` is a defined no-op, and a later dereference of NULL crashes loudly instead of silently corrupting memory.

@@ task
Three functions are buggy. Fix them so they behave as documented. The tests run under AddressSanitizer, so the **Diagnostics** tab will tell you what is wrong.

- `int sum_array(const int *a, int n)` should return the sum of the first `n` elements
- `char *repeat_char(char c, int n)` should return a **new malloc'd string** with `c` repeated `n` times (and a terminator)
- `int safe_div(int a, int b, int *out)` should return `0` (leaving `*out` untouched) if `b == 0`, otherwise store `a / b` in `*out` and return `1`

@@ hints
- `sum_array`: look closely at the loop condition. Which indexes are valid for `n` elements?
- `repeat_char`: how many bytes does a string of `n` characters need, counting the terminator?
- `safe_div`: the dangerous operation happens *before* the check. Reorder it.

@@ starter
int sum_array(const int *a, int n) {
    int total = 0;
    for (int i = 0; i <= n; i++) {
        total += a[i];
    }
    return total;
}

char *repeat_char(char c, int n) {
    char *s = malloc(n);
    for (int i = 0; i < n; i++) s[i] = c;
    s[n] = '\0';
    return s;
}

int safe_div(int a, int b, int *out) {
    *out = a / b;
    if (b == 0) return 0;
    return 1;
}

@@ solution
int sum_array(const int *a, int n) {
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += a[i];
    }
    return total;
}

char *repeat_char(char c, int n) {
    char *s = malloc((size_t)n + 1);
    for (int i = 0; i < n; i++) s[i] = c;
    s[n] = '\0';
    return s;
}

int safe_div(int a, int b, int *out) {
    if (b == 0) return 0;
    *out = a / b;
    return 1;
}

@@ tests
CASE("sum_array: [1,2,3,4]") {
    int *a = malloc(4 * sizeof(int)); a[0] = 1; a[1] = 2; a[2] = 3; a[3] = 4;
    EXPECT_INT(10, sum_array(a, 4));
    free(a);
}
CASE("sum_array: empty array") { EXPECT_INT(0, sum_array(NULL, 0)); }
CASE("repeat_char: 3 x 'a'") { char *s = repeat_char('a', 3); EXPECT_STR("aaa", s); free(s); }
CASE("repeat_char: zero times gives an empty string") { char *s = repeat_char('x', 0); EXPECT_STR("", s); free(s); }
CASE("safe_div: 7 / 2") { int out = -1; EXPECT_INT(1, safe_div(7, 2, &out)); EXPECT_INT(3, out); }
CASE("safe_div: division by zero") { int out = -1; EXPECT_INT(0, safe_div(5, 0, &out)); EXPECT_INT(-1, out); }

@@ task2
Another three bugs. (`malloc`/`free` are covered in a later lesson; here you only need the idea that `malloc(n)` reserves **`n` bytes**.)

- `int *make_squares(int n)` returns a new array `{0, 1, 4, 9, ...}` of `n` squares
- `char *join(const char *a, const char *b)` returns a new string `a` followed by `b`
- `double mean(const int *a, int n)` returns the average, or `0.0` for an empty array

@@ hints2
- An `int` is 4 bytes. How many bytes do you need for `n` of them? (`sizeof(int)` is your friend.)
- When you build a string, count the characters of **both** parts **plus one** for `'\0'`.
- Division by zero with a `double` doesn't crash: it produces `inf`. What should an empty array give?

@@ starter2
int *make_squares(int n) {
    int *p = malloc(n);
    for (int i = 0; i < n; i++) p[i] = i * i;
    return p;
}

char *join(const char *a, const char *b) {
    char *s = malloc(strlen(a) + strlen(b));
    strcpy(s, a);
    strcat(s, b);
    return s;
}

double mean(const int *a, int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return (double)sum / n;
}

@@ solution2
int *make_squares(int n) {
    int *p = malloc(sizeof(int) * (size_t)n);
    for (int i = 0; i < n; i++) p[i] = i * i;
    return p;
}

char *join(const char *a, const char *b) {
    char *s = malloc(strlen(a) + strlen(b) + 1);
    strcpy(s, a);
    strcat(s, b);
    return s;
}

double mean(const int *a, int n) {
    if (n == 0) return 0.0;
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return (double)sum / n;
}

@@ tests2
CASE("make_squares(5)") { int *p = make_squares(5); EXPECT_ARR(p, 5, 0, 1, 4, 9, 16); free(p); }
CASE("make_squares(1)") { int *p = make_squares(1); EXPECT_ARR(p, 1, 0); free(p); }
CASE("join: two words") { char *s = join("foo", "bar"); EXPECT_STR("foobar", s); free(s); }
CASE("join: empty parts") { char *s = join("", ""); EXPECT_STR("", s); free(s); char *t = join("a", ""); EXPECT_STR("a", t); free(t); }
CASE("mean: ordinary") { int a[] = {1, 2, 3, 4}; EXPECT_DBL(2.5, mean(a, 4)); int b[] = {-3, 3}; EXPECT_DBL(0.0, mean(b, 2)); }
CASE("mean: empty array is 0.0, not infinity or NaN") { EXPECT_DBL(0.0, mean(NULL, 0)); }

@@ task3
The last hunt, with three **memory-lifetime** bugs:

- `char *upper_copy(const char *s)` returns a new, upper-cased copy of `s`
- `int *prefix_max(const int *a, int n)` returns a new array `p` where `p[i]` is the maximum of `a[0..i]`
- `void free_all(char **strings, int n)` frees each of the `n` strings and then the array of pointers itself, each exactly once

@@ hints3
- Never use memory after you `free` it. Which pointer does `upper_copy` return?
- How many elements does `prefix_max` allocate, and how far does its loop go?
- How many times is each pointer freed in `free_all`?

@@ starter3
char *upper_copy(const char *s) {
    size_t n = strlen(s);
    char *copy = malloc(n + 1);
    for (size_t i = 0; i <= n; i++) copy[i] = (char)toupper((unsigned char)s[i]);
    free(copy);
    return copy;
}

int *prefix_max(const int *a, int n) {
    int *p = malloc(sizeof(int) * (size_t)n);
    int best = a[0];
    for (int i = 0; i <= n; i++) {
        if (a[i] > best) best = a[i];
        p[i] = best;
    }
    return p;
}

void free_all(char **strings, int n) {
    for (int i = 0; i < n; i++) free(strings[i]);
    free(strings[0]);
    free(strings);
}

@@ solution3
char *upper_copy(const char *s) {
    size_t n = strlen(s);
    char *copy = malloc(n + 1);
    for (size_t i = 0; i <= n; i++) copy[i] = (char)toupper((unsigned char)s[i]);
    return copy;
}

int *prefix_max(const int *a, int n) {
    int *p = malloc(sizeof(int) * (size_t)n);
    int best = a[0];
    for (int i = 0; i < n; i++) {
        if (a[i] > best) best = a[i];
        p[i] = best;
    }
    return p;
}

void free_all(char **strings, int n) {
    for (int i = 0; i < n; i++) free(strings[i]);
    free(strings);
}

@@ tests3
CASE("upper_copy") { char *s = upper_copy("Hello, World 42!"); EXPECT_STR("HELLO, WORLD 42!", s); free(s); }
CASE("upper_copy: empty string") { char *s = upper_copy(""); EXPECT_STR("", s); free(s); }
CASE("prefix_max") { int a[] = {3, 1, 4, 1, 5, 2}; int *p = prefix_max(a, 6); EXPECT_ARR(p, 6, 3, 3, 4, 4, 5, 5); free(p); }
CASE("prefix_max: single and decreasing") { int a[] = {7}; int *p = prefix_max(a, 1); EXPECT_ARR(p, 1, 7); free(p); int b[] = {9, 5, 1}; int *q = prefix_max(b, 3); EXPECT_ARR(q, 3, 9, 9, 9); free(q); }
CASE("free_all frees every string exactly once") {
    char **arr = malloc(sizeof(char *) * 3);
    arr[0] = strdup("one"); arr[1] = strdup("two"); arr[2] = strdup("three");
    free_all(arr, 3);
    EXPECT_INT(1, 1);
}
CASE("free_all with one string") {
    char **arr = malloc(sizeof(char *) * 1);
    arr[0] = strdup("solo");
    free_all(arr, 1);
    EXPECT_INT(1, 1);
}

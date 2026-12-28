---
id: loops
title: Loops & Patterns
zone: basics
emoji: 🔁
minutes: 30
summary: for, while and do-while from scratch, with trace tables. Accumulators, nested loops, digit peeling and the off-by-one traps behind half of all LeetCode bugs.
challenge: tests
challengeTitle: Loop warm-up
challenge2: io
challengeTitle2: FizzBuzz
challenge3: io
challengeTitle3: Pyramid
challenge4: tests
challengeTitle4: Digit tricks
---
@@ body
## Why loops?

A loop repeats a block of code. Printing "hello" a thousand times, adding up a list of numbers, searching for an item: all are loops. Nearly every LeetCode problem is, at heart, *a loop with the right bookkeeping*. This lesson is the most important in the warm-up zone, so take your time.

## The for loop

~~~c run
#include <stdio.h>

int main(void) {
    for (int i = 0; i < 5; i++) {
        printf("i = %d\n", i);
    }
    return 0;
}
~~~

A `for` has three parts in the parentheses:

~~~text
 for ( init ;   condition ;   step ) { body }
       i = 0 ;  i < 5     ;   i++
~~~

1. **init** runs once, at the start.
2. **condition** is checked before *every* iteration. If false, the loop ends.
3. The **body** runs.
4. **step** runs, then go back to step 2.

### Tracing a loop (do this on paper!)

| Iteration | `i` before check | `i < 5`? | body prints | after step |
|---|---|---|---|---|
| 1 | 0 | yes | `i = 0` | 1 |
| 2 | 1 | yes | `i = 1` | 2 |
| 3 | 2 | yes | `i = 2` | 3 |
| 4 | 3 | yes | `i = 3` | 4 |
| 5 | 4 | yes | `i = 4` | 5 |
| (end) | 5 | **no** | | loop exits |

When something goes wrong, a trace table like this is the fastest debugger there is. Make one.

## Counting patterns

~~~c run
#include <stdio.h>

int main(void) {
    printf("count up:    ");   for (int i = 1; i <= 5; i++) printf("%d ", i);   printf("\n");
    printf("count down:  ");   for (int i = 5; i >= 1; i--) printf("%d ", i);   printf("\n");
    printf("step by 2:   ");   for (int i = 0; i <= 10; i += 2) printf("%d ", i); printf("\n");
    printf("doubling:    ");   for (int i = 1; i <= 100; i *= 2) printf("%d ", i); printf("\n");
    return 0;
}
~~~

## The accumulator pattern

Most loops *build up a result*: start with a neutral value, update it each iteration.

~~~c run
#include <stdio.h>

int main(void) {
    int sum = 0;                          /* neutral for + */
    long long product = 1;                /* neutral for * */
    for (int i = 1; i <= 10; i++) {
        sum += i;
        product *= i;
    }
    printf("sum 1..10 = %d, product = %lld\n", sum, product);

    int a[] = {4, 9, 2, 7, 5};
    int n = 5;
    int max = a[0], min = a[0], evens = 0;
    for (int i = 1; i < n; i++) {         /* start at 1: a[0] is already in max/min */
        if (a[i] > max) max = a[i];
        if (a[i] < min) min = a[i];
    }
    for (int i = 0; i < n; i++) if (a[i] % 2 == 0) evens++;    /* counting */
    printf("max=%d min=%d evens=%d\n", max, min, evens);
    return 0;
}
~~~

| You want | Start with | Update |
|---|---|---|
| a **sum** | `sum = 0` | `sum += x` |
| a **product** | `p = 1` | `p *= x` |
| a **count** | `count = 0` | `if (cond) count++` |
| the **maximum** | `max = first element` | `if (x > max) max = x` |
| a **flag** ("does any x match?") | `found = 0` | `if (cond) found = 1` |

> [!mistake] Wrong starting value
> Starting a maximum at `0` fails when every number is negative. Start from the first element (or `INT_MIN`). Starting a product at `0` makes the answer `0` forever.

## while and do-while

Use `while` when you don't know in advance how many iterations you need.

~~~c run
#include <stdio.h>

int main(void) {
    /* how many times can we halve 1000 before reaching 1? */
    int n = 1000, steps = 0;
    while (n > 1) {
        n /= 2;
        steps++;
    }
    printf("steps = %d\n", steps);

    /* do-while: the body runs at least once, the condition is checked AFTER */
    int tries = 0;
    do {
        tries++;
        printf("try %d\n", tries);
    } while (tries < 3);
    return 0;
}
~~~

| Loop | Check happens | Best for |
|---|---|---|
| `for` | before each iteration | counting, scanning arrays |
| `while` | before each iteration | "until something happens" |
| `do { } while ();` | after each iteration | "do at least once" (menus, input retry) |

## break and continue

`break` leaves the loop immediately; `continue` skips to the next iteration.

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {3, 8, 12, 5, 20, 7};
    int target_found_at = -1;
    for (int i = 0; i < 6; i++) {
        if (a[i] % 2 != 0) continue;      /* skip odd numbers */
        if (a[i] > 10) { target_found_at = i; break; }   /* first even number above 10 */
    }
    printf("first even > 10 is at index %d\n", target_found_at);
    return 0;
}
~~~

**Search pattern:** a flag or index starts as "not found" (`-1`), and `break` stops as soon as you find the answer. You'll write this shape a hundred times.

## Nested loops: rows and columns

A loop inside a loop runs the inner loop **completely** for every iteration of the outer one.

~~~c run
#include <stdio.h>

int main(void) {
    for (int row = 1; row <= 4; row++) {
        for (int col = 1; col <= row; col++) printf("*");
        printf("\n");                     /* end of the row */
    }

    printf("\nmultiplication table:\n");
    for (int i = 1; i <= 4; i++) {
        for (int j = 1; j <= 5; j++) printf("%4d", i * j);
        printf("\n");
    }
    return 0;
}
~~~

Total work = outer count × inner count. Two nested loops over `n` items do about `n²` steps, which is why O(n²) solutions time out for large inputs (see the Big-O lesson).

A classic nested pattern is checking **every pair**:

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {2, 7, 11, 15};
    int n = 4, target = 9;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {          /* j starts after i: each pair once, never with itself */
            if (a[i] + a[j] == target) printf("a[%d] + a[%d] = %d\n", i, j, target);
        }
    }
    return 0;
}
~~~

That is the brute-force solution to *Two Sum*, your first LeetCode problem.

## Peeling digits

Combining `% 10` and `/ 10` in a loop processes a number digit by digit, from the right:

~~~c run
#include <stdio.h>

int main(void) {
    int n = 4821;
    int sum = 0, count = 0, reversed = 0;
    while (n > 0) {
        int d = n % 10;           /* the last digit */
        sum += d;
        count++;
        reversed = reversed * 10 + d;     /* build the number backwards */
        n /= 10;                  /* drop the last digit */
    }
    printf("digit sum=%d, digits=%d, reversed=%d\n", sum, count, reversed);
    return 0;
}
~~~

Trace for 4821: `d=1, rev=1` → `d=2, rev=12` → `d=8, rev=128` → `d=4, rev=1284`. Memorise this loop; it solves *Palindrome Number*, *Reverse Integer*, *Add Digits* and *Happy Number*.

## Off-by-one errors

The most common loop bug is running **one time too many or too few**.

~~~c run
#include <stdio.h>

int main(void) {
    int a[5] = {10, 20, 30, 40, 50};
    int n = 5;

    printf("correct:  ");
    for (int i = 0; i < n; i++) printf("%d ", a[i]);       /* i = 0..4 */

    printf("\nbuggy:    ");
    for (int i = 0; i <= n; i++) printf("%d ", a[i]);      /* i = 0..5: a[5] is OUT OF BOUNDS */
    printf("\n");
    return 0;
}
~~~

Valid indexes for an array of `n` items are **`0` to `n-1`**. Use `i < n`. Ask yourself two questions about every loop: *"What is the first value of `i`?"* and *"What is the last value of `i` that should run?"*

Counting how many items are in `[a, b]` inclusive: `b - a + 1`. Counting pairs `(i, j)` with `i < j`: `n(n-1)/2`.

## Infinite loops

`while (1)` or a condition that never becomes false loops forever (this site stops programs after a few seconds). Common causes: forgetting the step (`i++`), updating the wrong variable, or `unsigned i >= 0`.

~~~c
for (unsigned i = 5; i >= 0; i--) { }     /* i >= 0 is ALWAYS true for unsigned: infinite */
~~~

## Reading until the input ends

~~~c run stdin="4 8 15 16 23 42"
#include <stdio.h>

int main(void) {
    int x, count = 0, sum = 0;
    while (scanf("%d", &x) == 1) {        /* scanf returns 1 while it can still read a number */
        sum += x;
        count++;
    }
    printf("read %d numbers, sum = %d\n", count, sum);
    return 0;
}
~~~

## Loop checklist

1. Initialise your accumulators **before** the loop.
2. Pick the right bounds (`<` vs `<=`; start at 0 or 1?).
3. Make sure something changes each iteration so the loop can end.
4. After the loop, ask what its variables mean: is the answer in `sum`? `count`? the last `i`?
5. Test the **edge cases**: empty input (`n = 0`), one element, all equal, negatives.

@@ quiz
? How many times does the body run?
~~~c
for (int i = 10; i > 0; i -= 3) { /* body */ }
~~~
- 3
* 4
- 5
- 10
! `i` takes the values 10, 7, 4, 1. The next value is −2, so the condition `i > 0` fails.

? What does this print?
~~~c
int sum = 0;
for (int i = 1; i <= 4; i++) sum += i * i;
printf("%d", sum);
~~~
- `10`
- `16`
* `30`
- `20`
! 1 + 4 + 9 + 16 = 30.

? What is the bug?
~~~c
int a[4] = {1, 2, 3, 4};
for (int i = 0; i <= 4; i++) printf("%d ", a[i]);
~~~
- The array is too small
* `i <= 4` makes `i` reach 4, which is outside the valid indexes 0..3
- `printf` needs `%i`
- Nothing is wrong
! An array of 4 items has indexes 0 to 3. The loop should use `i < 4`.

? Which loop always runs its body at least once?
- `for`
- `while`
* `do { ... } while (...);`
- All of them
! `do-while` checks its condition *after* the body.

? Peeling digits: after this loop, what is `r`?
~~~c
int n = 120, r = 0;
while (n > 0) { r = r * 10 + n % 10; n /= 10; }
~~~
- `120`
- `12`
* `21`
- `0`
! The digits come out as 0, 2, 1, so `r` goes 0 → 2 → 21. Reversing 120 gives 21 as a number (the zero becomes a leading zero and vanishes).

? What is the best starting value for a variable that tracks the **maximum** of an array of possibly negative numbers?
- `0`
* The first element of the array
- `-1`
- `1`
! Starting at 0 would "win" against all-negative data. Starting from `a[0]` (or `INT_MIN`) is always correct.

@@ task
Implement four loop-based helpers:

- `long long sum_range(int a, int b)`: the sum of all integers from `a` to `b` inclusive (`a <= b`); use a `long long` accumulator
- `int count_multiples(int n, int k)`: how many numbers in `1..n` are divisible by `k` (`k > 0`, `n >= 0`)
- `int count_divisors(int n)`: how many positive integers divide `n` (`n >= 1`)
- `int is_perfect(int n)`: `1` if `n` equals the sum of its proper divisors (those below `n`), e.g. 6 = 1 + 2 + 3; else `0`

@@ hints
- `sum_range`: start `long long total = 0;` and add each `i`.
- `count_divisors`: test every `d` from 1 to `n` with `n % d == 0`. (It's fine to be slow here.)
- `is_perfect`: sum the divisors from 1 to `n - 1`. Be careful with `n == 1`, which is **not** perfect.

@@ starter
long long sum_range(int a, int b) {
    /* TODO */
    return 0;
}

int count_multiples(int n, int k) {
    /* TODO */
    return 0;
}

int count_divisors(int n) {
    /* TODO */
    return 0;
}

int is_perfect(int n) {
    /* TODO */
    return 0;
}

@@ solution
long long sum_range(int a, int b) {
    long long total = 0;
    for (int i = a; i <= b; i++) total += i;
    return total;
}

int count_multiples(int n, int k) {
    int count = 0;
    for (int i = 1; i <= n; i++)
        if (i % k == 0) count++;
    return count;
}

int count_divisors(int n) {
    int count = 0;
    for (int d = 1; d <= n; d++)
        if (n % d == 0) count++;
    return count;
}

int is_perfect(int n) {
    if (n < 2) return 0;
    int sum = 0;
    for (int d = 1; d < n; d++)
        if (n % d == 0) sum += d;
    return sum == n;
}

@@ tests
CASE("sum_range: small and negative ranges") { EXPECT_INT(15, sum_range(1, 5)); EXPECT_INT(0, sum_range(-3, 3)); EXPECT_INT(7, sum_range(7, 7)); EXPECT_INT(-6, sum_range(-3, 0)); }
CASE("sum_range: needs long long") { EXPECT_INT(5000050000LL, sum_range(1, 100000)); EXPECT_INT(5LL * INT_MAX - 15, sum_range(INT_MAX - 5, INT_MAX - 1)); }
CASE("count_multiples") { EXPECT_INT(3, count_multiples(10, 3)); EXPECT_INT(10, count_multiples(10, 1)); EXPECT_INT(0, count_multiples(4, 5)); EXPECT_INT(0, count_multiples(0, 2)); EXPECT_INT(20, count_multiples(100, 5)); }
CASE("count_divisors") { EXPECT_INT(1, count_divisors(1)); EXPECT_INT(2, count_divisors(13)); EXPECT_INT(6, count_divisors(12)); EXPECT_INT(9, count_divisors(36)); EXPECT_INT(12, count_divisors(60)); }
CASE("is_perfect") { EXPECT_BOOL(1, is_perfect(6)); EXPECT_BOOL(1, is_perfect(28)); EXPECT_BOOL(1, is_perfect(496)); EXPECT_BOOL(0, is_perfect(12)); EXPECT_BOOL(0, is_perfect(1)); EXPECT_BOOL(0, is_perfect(2)); }

@@ task2
The classic. Read an integer `n` and print the numbers from `1` to `n`, one per line, **except**:

- multiples of 3 print `Fizz`
- multiples of 5 print `Buzz`
- multiples of both print `FizzBuzz`

For `n = 5`: `1`, `2`, `Fizz`, `4`, `Buzz`.

@@ hints2
- Check "divisible by both" **first** (or `% 15`), otherwise `Fizz` swallows it.
- Print numbers with `printf("%d\n", i)` and words with `puts("Fizz")`.

@@ starter2
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    /* TODO: loop from 1 to n */

    return 0;
}

@@ solution2
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0)      puts("FizzBuzz");
        else if (i % 3 == 0)  puts("Fizz");
        else if (i % 5 == 0)  puts("Buzz");
        else                  printf("%d\n", i);
    }
    return 0;
}

@@ cases2
5
----
1
2
Fizz
4
Buzz
====
15
----
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
====
1
----
1
====
0
----

@@ task3
Read `n` and print a centered **pyramid** of stars with `n` rows. Row `i` (starting at 1) has `n - i` leading spaces and `2i - 1` stars.

~~~output
  *
 ***
*****
~~~

(this is the output for `n = 3`). Nested loops: one for the rows, and inside it one loop for spaces and one for stars.

@@ hints3
- Outer loop `for (int i = 1; i <= n; i++)`.
- First inner loop prints `n - i` spaces; second prints `2*i - 1` stars; then `printf("\n")`.

@@ starter3
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    /* TODO: print the pyramid */

    return 0;
}

@@ solution3
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int i = 1; i <= n; i++) {
        for (int s = 0; s < n - i; s++) putchar(' ');
        for (int k = 0; k < 2 * i - 1; k++) putchar('*');
        putchar('\n');
    }
    return 0;
}

@@ cases3
3
----
  *
 ***
*****
====
1
----
*
====
5
----
    *
   ***
  *****
 *******
*********
====
2
----
 *
***

@@ task4
Digit tricks. Implement these for **non-negative** `n` unless stated otherwise:

- `int count_digits(int n)`: how many decimal digits (`0` has 1 digit)
- `int digit_sum(int n)`: sum of the digits
- `int reverse_digits(int n)`: the digits in reverse order (`1200` → `21`)
- `int is_palindrome_number(int x)`: `1` if `x` reads the same forwards and backwards; negative numbers are **not** palindromes (this is LeetCode 9)

@@ hints4
- Peel digits with `n % 10` and `n /= 10` in a `while (n > 0)` loop.
- `count_digits(0)` must be 1 because the loop body never runs for 0; handle it separately.
- `is_palindrome_number(x)`: reverse it and compare. Return 0 first if `x < 0`.

@@ starter4
int count_digits(int n) {
    /* TODO */
    return 0;
}

int digit_sum(int n) {
    /* TODO */
    return 0;
}

int reverse_digits(int n) {
    /* TODO */
    return 0;
}

int is_palindrome_number(int x) {
    /* TODO */
    return 0;
}

@@ solution4
int count_digits(int n) {
    if (n == 0) return 1;
    int count = 0;
    while (n > 0) { count++; n /= 10; }
    return count;
}

int digit_sum(int n) {
    int sum = 0;
    while (n > 0) { sum += n % 10; n /= 10; }
    return sum;
}

int reverse_digits(int n) {
    long long r = 0;
    while (n > 0) { r = r * 10 + n % 10; n /= 10; }
    return (int)r;
}

int is_palindrome_number(int x) {
    if (x < 0) return 0;
    long long rev = 0;
    int n = x;
    while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
    return rev == x;
}

@@ tests4
CASE("count_digits") { EXPECT_INT(1, count_digits(0)); EXPECT_INT(1, count_digits(9)); EXPECT_INT(2, count_digits(10)); EXPECT_INT(5, count_digits(99999)); EXPECT_INT(7, count_digits(1000000)); EXPECT_INT(10, count_digits(INT_MAX)); }
CASE("digit_sum") { EXPECT_INT(0, digit_sum(0)); EXPECT_INT(10, digit_sum(1234)); EXPECT_INT(27, digit_sum(999)); EXPECT_INT(1, digit_sum(1000000)); }
CASE("reverse_digits") { EXPECT_INT(321, reverse_digits(123)); EXPECT_INT(21, reverse_digits(1200)); EXPECT_INT(0, reverse_digits(0)); EXPECT_INT(7, reverse_digits(7)); }
CASE("is_palindrome_number: yes") { EXPECT_BOOL(1, is_palindrome_number(121)); EXPECT_BOOL(1, is_palindrome_number(0)); EXPECT_BOOL(1, is_palindrome_number(12321)); EXPECT_BOOL(1, is_palindrome_number(7)); EXPECT_BOOL(1, is_palindrome_number(1221)); }
CASE("is_palindrome_number: no") { EXPECT_BOOL(0, is_palindrome_number(123)); EXPECT_BOOL(0, is_palindrome_number(10)); EXPECT_BOOL(0, is_palindrome_number(-121)); EXPECT_BOOL(0, is_palindrome_number(1000021)); }
CASE("is_palindrome_number: near INT_MAX must not overflow") { EXPECT_BOOL(0, is_palindrome_number(2147483647)); EXPECT_BOOL(1, is_palindrome_number(2147447412)); }

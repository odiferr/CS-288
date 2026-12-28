---
id: operators
title: Operators & Expressions
zone: basics
emoji: ➕
minutes: 22
summary: Arithmetic, comparison, logic, precedence and the small number idioms (even/odd, last digit, wrap-around) that LeetCode uses everywhere.
challenge: tests
challengeTitle: Number helpers
challenge2: tests
challengeTitle2: Calendar logic
challenge3: tests
challengeTitle3: Clock arithmetic
---
@@ body
## Expressions and operators

An **expression** is anything that produces a value: `3 + 4`, `x * 2`, `a > b`. **Operators** are the symbols that combine values (`+`, `*`, `>`...). Every expression has a **type** and a **value**, and that is the key to understanding C: even a comparison is just an expression that produces a number.

## Arithmetic

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` `-` `*` | add, subtract, multiply | `6 * 7` | `42` |
| `/` | divide (**integer division** if both are ints) | `17 / 5` | `3` |
| `%` | remainder (ints only) | `17 % 5` | `2` |

~~~c run
#include <stdio.h>

int main(void) {
    printf("17 / 5 = %d, 17 %% 5 = %d\n", 17 / 5, 17 % 5);
    printf("-17 / 5 = %d, -17 %% 5 = %d\n", -17 / 5, -17 % 5);   /* sign follows the dividend */
    printf("17 / 5.0 = %.2f\n", 17 / 5.0);

    /* the division identity: a == (a / b) * b + (a % b) */
    int a = 17, b = 5;
    printf("check: %d\n", (a / b) * b + (a % b));
    return 0;
}
~~~

**`%` (modulo)** is one of the most useful operators in programming:

- `n % 2 == 0` → `n` is even
- `n % 10` → the **last digit** of `n`
- `n / 10` → `n` **without its last digit**
- `x % 5` is always in `0..4` → perfect for wrapping around (clocks, circular arrays)

## Compound assignment and ++ / --

~~~c run
#include <stdio.h>

int main(void) {
    int x = 10;
    x += 5;       /* x = x + 5  -> 15 */
    x -= 3;       /* x = x - 3  -> 12 */
    x *= 2;       /* x = x * 2  -> 24 */
    x /= 5;       /* x = x / 5  -> 4  (integer division) */
    x %= 3;       /* x = x % 3  -> 1 */
    printf("x = %d\n", x);

    int i = 5;
    printf("i++ gives %d, then i is %d\n", i++, i);   /* post-increment: use the OLD value, then add 1 */
    i = 5;
    printf("++i gives %d, then i is %d\n", ++i, i);   /* pre-increment: add 1 first, then use the NEW value */
    return 0;
}
~~~

`i++` and `++i` do the same thing as a **statement on its own** (`i = i + 1`). They only differ inside a larger expression. Rule of thumb: use them only as standalone statements. (The `printf` above deliberately breaks that rule; the compiler may warn that evaluation order is unspecified.)

## Comparison operators

`==` `!=` `<` `>` `<=` `>=` compare two values and give **1 (true)** or **0 (false)**.

~~~c run
#include <stdio.h>

int main(void) {
    printf("3 > 2  is %d\n", 3 > 2);
    printf("3 == 4 is %d\n", 3 == 4);
    printf("5 != 5 is %d\n", 5 != 5);

    int x = 7;
    printf("1 < x < 5 written naively is %d  <-- wrong idea!\n", 1 < x < 5);   /* (1 < 7) < 5  ->  1 < 5  ->  1 */
    printf("correct range check: %d\n", 1 < x && x < 5);
    return 0;
}
~~~

> [!mistake] `=` vs `==`
> `=` **assigns**; `==` **compares**. Writing `if (x = 5)` assigns 5 to `x` and is *always true*. The compiler warns about it. This is the most common beginner bug in C.

> [!mistake] Chained comparisons
> `1 < x < 5` does *not* mean "x between 1 and 5". It means `(1 < x) < 5`, which compares 0 or 1 to 5, and is always true. Write `1 < x && x < 5`.

## Logical operators

| Operator | Meaning | |
|---|---|---|
| `&&` | AND: true only if **both** sides are true | `age >= 18 && has_id` |
| `\|\|` | OR: true if **at least one** is true | `x < 0 \|\| x > 100` |
| `!` | NOT: flips true and false | `!done` |

C has no separate boolean in conditions. **0 is false and every non-zero value is true.**

~~~c run
#include <stdio.h>

int main(void) {
    int n = 15;
    printf("divisible by 3 and 5? %d\n", n % 3 == 0 && n % 5 == 0);
    printf("negative or huge?     %d\n", n < 0 || n > 1000);
    printf("not even?             %d\n", !(n % 2 == 0));
    printf("!5 = %d, !0 = %d\n", !5, !0);
    return 0;
}
~~~

### Short-circuit evaluation

`&&` and `||` stop as soon as the answer is known, and the right side is **not even evaluated**:

~~~c run
#include <stdio.h>

int main(void) {
    int x = 0;
    if (x != 0 && 10 / x > 1) printf("big\n");       /* 10 / x never runs, so no division by zero */
    else printf("safe: skipped the division\n");
    return 0;
}
~~~

This is how you protect code: `if (i < n && a[i] == target)` checks the bound *first*.

## Precedence: which operator goes first?

From **highest** to lowest priority (operators in the same row go left to right unless noted):

| Priority | Operators |
|---|---|
| 1 | `()` function call, `[]`, `.`, `->`, postfix `++ --` |
| 2 | `!` `~` unary `-` `+` prefix `++ --` `sizeof` `(type)` casts |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `<<` `>>` |
| 6 | `<` `<=` `>` `>=` |
| 7 | `==` `!=` |
| 8 | `&` then `^` then `\|` (bitwise) |
| 9 | `&&` |
| 10 | `\|\|` |
| 11 | `? :` (ternary) |
| 12 | `=` `+=` `-=` ... (right to left) |

~~~c run
#include <stdio.h>

int main(void) {
    printf("%d\n", 2 + 3 * 4);          /* multiplication first: 14 */
    printf("%d\n", (2 + 3) * 4);        /* parentheses win: 20 */
    printf("%d\n", 10 - 4 - 3);         /* left to right: (10-4)-3 = 3 */
    printf("%d\n", 1 + 2 == 3 && 4 > 3);/* arithmetic, then comparison, then &&: 1 */
    printf("%d\n", 6 & 3 == 3);         /* == binds tighter than &: 6 & (3==3) = 6 & 1 = 0 !! */
    return 0;
}
~~~

> [!tip] When in doubt, add parentheses
> Nobody memorises the whole table. Add parentheses whenever an expression mixes categories (especially bitwise with comparison). It costs nothing and removes whole classes of bugs.

## The ternary operator

`condition ? value_if_true : value_if_false` is an *expression* (it produces a value):

~~~c run
#include <stdio.h>

int main(void) {
    int a = 7, b = 12;
    int bigger = a > b ? a : b;                 /* the classic max */
    int abs_a = a >= 0 ? a : -a;                /* absolute value */
    printf("max=%d abs=%d %s\n", bigger, abs_a, a % 2 == 0 ? "even" : "odd");
    return 0;
}
~~~

## Bitwise operators (a first look)

`&` AND, `|` OR, `^` XOR, `~` NOT, `<<` shift left (multiply by 2ⁿ), `>>` shift right (divide by 2ⁿ). They work on the individual bits of integers. A whole lesson on them comes later; for now remember `n << 1` doubles and `n >> 1` halves, and `n & 1` is the last bit (1 for odd numbers).

## The idiom toolkit

You'll write these over and over. Learn them now.

~~~c run
#include <stdio.h>

int main(void) {
    int n = 4821;
    printf("last digit:      %d\n", n % 10);       /* 1 */
    printf("without last:    %d\n", n / 10);       /* 482 */
    printf("is even:         %d\n", n % 2 == 0);
    printf("odd via bit:     %d\n", n & 1);

    int a = 3, b = 9, t;
    t = a; a = b; b = t;                           /* swap with a temporary */
    printf("swapped: a=%d b=%d\n", a, b);

    int lo = 0, hi = 10, x = 14;
    int clamped = x < lo ? lo : (x > hi ? hi : x); /* keep x inside [lo, hi] */
    printf("clamped: %d\n", clamped);

    int minutes = 135;
    printf("%d min = %d h %d min\n", minutes, minutes / 60, minutes % 60);
    return 0;
}
~~~

> [!leet] Where this shows up
> *Palindrome Number*, *Reverse Integer*, *Add Digits*, *Happy Number* are all "peel digits with `% 10` and `/ 10`". *Circular arrays* and *rotate array* use `% n` to wrap indexes. *Valid Parentheses* and many string problems use `c - '0'`.

## Wrapping with negative numbers

`%` can give a **negative** result when the left side is negative. To wrap into `0..m-1` safely:

~~~c run
#include <stdio.h>

int main(void) {
    int m = 24;
    int hour = 3, delta = -5;
    printf("naive:  %d\n", (hour + delta) % m);              /* -2: not a valid hour! */
    printf("fixed:  %d\n", ((hour + delta) % m + m) % m);    /* 22 */
    return 0;
}
~~~

## Common mistakes checklist

- `=` where you meant `==`.
- `a < b < c` instead of `a < b && b < c`.
- `&` / `|` where you meant `&&` / `||`.
- Integer division when you wanted decimals (`1 / 2` is `0`).
- Modifying a variable twice in one expression (`x = x++ + ++x;` is undefined).
- Forgetting parentheses around bitwise ops in comparisons.

@@ quiz
? What is the value of `17 % 5`?
- `3`
* `2`
- `3.4`
- `12`
! `17 = 3 × 5 + 2`, so the remainder is 2.

? What does this print?
~~~c
int i = 5;
int a = i++;
int b = ++i;
printf("%d %d %d", a, b, i);
~~~
- `5 6 6`
- `6 7 7`
* `5 7 7`
- `6 6 7`
! `a = i++` stores the old value 5, then `i` becomes 6. `b = ++i` increments first (7) and stores 7. Finally `i` is 7.

? Which expression correctly tests "x is between 1 and 10, inclusive"?
- `1 <= x <= 10`
- `1 <= x || x <= 10`
* `1 <= x && x <= 10`
- `1 <= x & x <= 10`
! `1 <= x <= 10` compiles but means `(1 <= x) <= 10`, which is always true. Use `&&`.

? What is printed?
~~~c
int x = 0;
if (x != 0 && 10 / x > 1) printf("A"); else printf("B");
~~~
- `A`
* `B`, with no crash
- A division-by-zero crash
- Nothing
! `x != 0` is false, so `&&` short-circuits and `10 / x` is never evaluated.

? What is `2 + 3 * 4 - 1`?
- `19`
- `15`
* `13`
- `9`
! Multiplication first: `3 * 4 = 12`, then `2 + 12 - 1 = 13`.

? How do you get the last digit of the integer `n`?
- `n / 10`
* `n % 10`
- `n % 2`
- `n - 10`
! `n % 10` is the remainder after dividing by 10, which is exactly the last decimal digit.

@@ task
Implement four tiny helpers using only operators (no libraries):

- `int abs_val(int x)`: absolute value
- `int sign(int x)`: `-1`, `0` or `1`
- `int max3(int a, int b, int c)`: the largest of three
- `int clamp(int x, int lo, int hi)`: `lo` if `x < lo`, `hi` if `x > hi`, else `x` (`lo <= hi`)

The tests call them directly (you do not write `main`).

@@ hints
- `abs_val`: `x < 0 ? -x : x`.
- `sign`: nested ternary or `if / else if / else`.
- `max3`: keep a running maximum: `int m = a; if (b > m) m = b; ...`.
- `clamp`: check the low side first, then the high side.

@@ starter
int abs_val(int x) {
    /* TODO */
    return 0;
}

int sign(int x) {
    /* TODO */
    return 0;
}

int max3(int a, int b, int c) {
    /* TODO */
    return 0;
}

int clamp(int x, int lo, int hi) {
    /* TODO */
    return 0;
}

@@ solution
int abs_val(int x) {
    return x < 0 ? -x : x;
}

int sign(int x) {
    if (x < 0) return -1;
    if (x > 0) return 1;
    return 0;
}

int max3(int a, int b, int c) {
    int m = a;
    if (b > m) m = b;
    if (c > m) m = c;
    return m;
}

int clamp(int x, int lo, int hi) {
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

@@ tests
CASE("abs_val") { EXPECT_INT(5, abs_val(5)); EXPECT_INT(5, abs_val(-5)); EXPECT_INT(0, abs_val(0)); EXPECT_INT(INT_MAX, abs_val(-INT_MAX)); }
CASE("sign") { EXPECT_INT(1, sign(42)); EXPECT_INT(-1, sign(-42)); EXPECT_INT(0, sign(0)); EXPECT_INT(1, sign(INT_MAX)); EXPECT_INT(-1, sign(INT_MIN)); }
CASE("max3: each position can be the winner") { EXPECT_INT(9, max3(9, 2, 3)); EXPECT_INT(9, max3(2, 9, 3)); EXPECT_INT(9, max3(2, 3, 9)); }
CASE("max3: ties and negatives") { EXPECT_INT(4, max3(4, 4, 4)); EXPECT_INT(-1, max3(-5, -1, -9)); EXPECT_INT(7, max3(7, 7, 1)); }
CASE("clamp: inside, below, above") { EXPECT_INT(5, clamp(5, 0, 10)); EXPECT_INT(0, clamp(-3, 0, 10)); EXPECT_INT(10, clamp(99, 0, 10)); }
CASE("clamp: edges and a one-value range") { EXPECT_INT(0, clamp(0, 0, 10)); EXPECT_INT(10, clamp(10, 0, 10)); EXPECT_INT(4, clamp(100, 4, 4)); EXPECT_INT(-5, clamp(-9, -5, 5)); }

@@ task2
Calendar logic! Implement:

- `int is_leap_year(int y)`: a year is a leap year if it is divisible by 4, **except** years divisible by 100 are not, **unless** they are also divisible by 400 (2000 is leap; 1900 is not)
- `int days_in_month(int month, int year)`: days in the month (`1..12`), accounting for leap years; return `0` if `month` is not in `1..12`
- `int is_valid_date(int d, int m, int y)`: `1` if the date exists (`y >= 1`), else `0`

Tip: build the later functions on the earlier ones.

@@ hints2
- `is_leap_year`: `(y % 4 == 0 && y % 100 != 0) || y % 400 == 0`.
- `days_in_month`: handle February specially; months 4, 6, 9, 11 have 30 days; the rest have 31.
- `is_valid_date`: `days_in_month` returning 0 makes invalid months fail automatically.

@@ starter2
int is_leap_year(int y) {
    /* TODO */
    return 0;
}

int days_in_month(int month, int year) {
    /* TODO */
    return 0;
}

int is_valid_date(int d, int m, int y) {
    /* TODO */
    return 0;
}

@@ solution2
int is_leap_year(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int days_in_month(int month, int year) {
    if (month < 1 || month > 12) return 0;
    if (month == 2) return is_leap_year(year) ? 29 : 28;
    if (month == 4 || month == 6 || month == 9 || month == 11) return 30;
    return 31;
}

int is_valid_date(int d, int m, int y) {
    if (y < 1) return 0;
    int dim = days_in_month(m, y);
    return d >= 1 && d <= dim;
}

@@ tests2
CASE("is_leap_year: the century rules") { EXPECT_BOOL(1, is_leap_year(2000)); EXPECT_BOOL(0, is_leap_year(1900)); EXPECT_BOOL(1, is_leap_year(2024)); EXPECT_BOOL(0, is_leap_year(2023)); EXPECT_BOOL(1, is_leap_year(1600)); EXPECT_BOOL(0, is_leap_year(2100)); }
CASE("days_in_month: 31, 30 and February") { EXPECT_INT(31, days_in_month(1, 2023)); EXPECT_INT(30, days_in_month(4, 2023)); EXPECT_INT(28, days_in_month(2, 2023)); EXPECT_INT(29, days_in_month(2, 2024)); }
CASE("days_in_month: every month of a normal year") {
    int expect[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    int ok = 1;
    for (int m = 1; m <= 12; m++) if (days_in_month(m, 2023) != expect[m - 1]) ok = 0;
    EXPECT_BOOL(1, ok);
}
CASE("days_in_month: invalid months return 0") { EXPECT_INT(0, days_in_month(0, 2023)); EXPECT_INT(0, days_in_month(13, 2023)); EXPECT_INT(0, days_in_month(-4, 2023)); }
CASE("is_valid_date: valid dates") { EXPECT_BOOL(1, is_valid_date(29, 2, 2024)); EXPECT_BOOL(1, is_valid_date(31, 12, 1999)); EXPECT_BOOL(1, is_valid_date(1, 1, 1)); }
CASE("is_valid_date: invalid dates") {
    EXPECT_BOOL(0, is_valid_date(29, 2, 2023)); EXPECT_BOOL(0, is_valid_date(31, 4, 2023)); EXPECT_BOOL(0, is_valid_date(0, 5, 2023));
    EXPECT_BOOL(0, is_valid_date(10, 13, 2023)); EXPECT_BOOL(0, is_valid_date(10, 10, 0)); EXPECT_BOOL(0, is_valid_date(-1, 3, 2020));
}

@@ task3
Clock arithmetic with `/` and `%`:

- `int to_seconds(int h, int m, int s)`: total seconds
- `void from_seconds(int total, int *h, int *m, int *s)`: split `total` seconds (`>= 0`) into hours, minutes (`0..59`) and seconds (`0..59`), writing through the pointers
- `int add_minutes(int clock, int delta)`: `clock` is minutes since midnight (`0..1439`). Add `delta` (may be negative or huge) and wrap around the 24-hour clock so the result stays in `0..1439`

You'll learn pointers properly soon. For now `*h = ...;` just means "store into the variable the caller gave us".

@@ hints3
- Hours = `total / 3600`; minutes = `(total % 3600) / 60`; seconds = `total % 60`.
- `add_minutes`: a plain `%` can return a negative number. Use `((x % 1440) + 1440) % 1440`.

@@ starter3
int to_seconds(int h, int m, int s) {
    /* TODO */
    return 0;
}

void from_seconds(int total, int *h, int *m, int *s) {
    /* TODO: write results through h, m and s */
}

int add_minutes(int clock, int delta) {
    /* TODO */
    return 0;
}

@@ solution3
int to_seconds(int h, int m, int s) {
    return h * 3600 + m * 60 + s;
}

void from_seconds(int total, int *h, int *m, int *s) {
    *h = total / 3600;
    *m = (total % 3600) / 60;
    *s = total % 60;
}

int add_minutes(int clock, int delta) {
    return ((clock + delta) % 1440 + 1440) % 1440;
}

@@ tests3
CASE("to_seconds") { EXPECT_INT(0, to_seconds(0, 0, 0)); EXPECT_INT(3661, to_seconds(1, 1, 1)); EXPECT_INT(86399, to_seconds(23, 59, 59)); }
CASE("from_seconds: basic") {
    int h = -1, m = -1, s = -1;
    from_seconds(3661, &h, &m, &s);
    EXPECT_INT(1, h); EXPECT_INT(1, m); EXPECT_INT(1, s);
}
CASE("from_seconds: zero, just under an hour, and many hours") {
    int h, m, s;
    from_seconds(0, &h, &m, &s); EXPECT_INT(0, h); EXPECT_INT(0, m); EXPECT_INT(0, s);
    from_seconds(3599, &h, &m, &s); EXPECT_INT(0, h); EXPECT_INT(59, m); EXPECT_INT(59, s);
    from_seconds(360000, &h, &m, &s); EXPECT_INT(100, h); EXPECT_INT(0, m); EXPECT_INT(0, s);
}
CASE("add_minutes: no wrap") { EXPECT_INT(90, add_minutes(60, 30)); EXPECT_INT(0, add_minutes(0, 0)); }
CASE("add_minutes: wraps past midnight") { EXPECT_INT(10, add_minutes(1430, 20)); EXPECT_INT(0, add_minutes(1439, 1)); }
CASE("add_minutes: negative deltas wrap backwards") { EXPECT_INT(1435, add_minutes(5, -10)); EXPECT_INT(1439, add_minutes(0, -1)); }
CASE("add_minutes: many days") { EXPECT_INT(60, add_minutes(60, 1440 * 100)); EXPECT_INT(1380, add_minutes(0, -1440 * 7 - 60)); }

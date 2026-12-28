---
id: types-input
title: Variables, Types & Input
zone: basics
emoji: 🔢
minutes: 25
summary: What a variable really is, how big numbers can get, why 0.1 + 0.2 is weird, and how to read input with scanf.
challenge: io
challengeTitle: Calculator
challenge2: io
challengeTitle2: Temperature converter
challenge3: tests
challengeTitle3: Safe number helpers
---
@@ body
## What is a variable?

A **variable** is a named box in the computer's memory that holds one value. Each box has a **type** that decides how many bytes it takes and how the bytes are interpreted.

~~~text
  memory:   ┌─────────┬─────────┬─────────┐
            │   42    │  3.14   │   'A'   │
            └─────────┴─────────┴─────────┘
  name:       age        pi       grade
  type:       int       double     char
~~~

~~~c run
#include <stdio.h>

int main(void) {
    int age = 42;            /* declare AND initialise */
    double pi = 3.14;
    char grade = 'A';

    age = age + 1;           /* assignment: replace the box's value (not an equation!) */
    printf("age=%d pi=%.2f grade=%c\n", age, pi, grade);
    return 0;
}
~~~

- **Declare**: `int age;` creates the box.
- **Initialise**: `int age = 42;` creates it and fills it. **Always do this.**
- **Assign**: `age = 43;` replaces the contents later. `=` means "store the right side into the left side", *not* mathematical equality.

> [!mistake] Uninitialised variables hold garbage
> `int x;` followed by `printf("%d", x);` prints whatever bytes happened to be in that memory. It's *undefined behaviour*: it might print 0 today and 21845 tomorrow. Always give a variable a value when you create it.

Naming rules: letters, digits and `_`; cannot start with a digit; case matters (`Score` ≠ `score`); cannot be a keyword (`int`, `for`, `return`...). Good names are descriptive: `total_score`, not `ts`.

## The integer types and their sizes

Different types use different amounts of memory. `sizeof` tells you how many bytes (it returns a `size_t`, printed with `%zu`).

~~~c run
#include <stdio.h>

int main(void) {
    printf("char      : %zu byte\n", sizeof(char));
    printf("short     : %zu bytes\n", sizeof(short));
    printf("int       : %zu bytes\n", sizeof(int));
    printf("long      : %zu bytes\n", sizeof(long));
    printf("long long : %zu bytes\n", sizeof(long long));
    printf("float     : %zu bytes\n", sizeof(float));
    printf("double    : %zu bytes\n", sizeof(double));
    printf("pointer   : %zu bytes\n", sizeof(void *));
    return 0;
}
~~~

With `n` bits you can store `2ⁿ` different patterns. A 32-bit `int` therefore holds numbers from **−2,147,483,648 to 2,147,483,647**. The limits are available in `<limits.h>`:

~~~c run
#include <stdio.h>
#include <limits.h>

int main(void) {
    printf("INT_MIN  = %d\n", INT_MIN);
    printf("INT_MAX  = %d\n", INT_MAX);
    printf("UINT_MAX = %u\n", UINT_MAX);
    printf("LLONG_MAX = %lld\n", LLONG_MAX);
    printf("CHAR_BIT = %d bits per byte\n", CHAR_BIT);
    return 0;
}
~~~

| Type | Typical size | Typical range | `printf` |
|---|---|---|---|
| `char` | 1 byte | −128..127 (or 0..255) | `%c` / `%d` |
| `short` | 2 bytes | ±32 thousand | `%hd` |
| `int` | 4 bytes | ±2.1 billion | `%d` |
| `unsigned int` | 4 bytes | 0..4.3 billion | `%u` |
| `long long` | 8 bytes | ±9.2 × 10¹⁸ | `%lld` |
| `float` | 4 bytes | ~7 digits of precision | `%f` |
| `double` | 8 bytes | ~15 digits of precision | `%f` |
| `size_t` | 8 bytes (64-bit) | 0..huge | `%zu` |

> [!tip] Choosing a type for LeetCode
> Read the constraints. If a value or a sum could exceed about 2 billion, use `long long`. If it counts things (indexes, lengths), `int` is fine. When in doubt, ask: "what's the biggest number this can hold?"

## Overflow

What happens when you go past the maximum? Unsigned types **wrap around** (like a car's odometer rolling over). Signed overflow is **undefined behaviour**: the program may do anything.

~~~c run
#include <stdio.h>

int main(void) {
    unsigned char c = 250;
    for (int i = 0; i < 10; i++) { printf("%u ", c); c++; }     /* 250 ... 255, then 0, 1, 2... */
    printf("\n");

    unsigned int zero = 0;
    printf("0u - 1 = %u\n", zero - 1);                          /* wraps to the maximum */
    return 0;
}
~~~

Now the dangerous one. The sanitizer stops the program when it sees signed overflow:

~~~c run
#include <stdio.h>
#include <limits.h>

int main(void) {
    int big = INT_MAX;
    printf("before: %d\n", big);
    big = big + 1;                      /* undefined behaviour! */
    printf("after:  %d\n", big);
    return 0;
}
~~~

## Characters are small integers

A `char` stores a number. Characters like `'A'` are just numbers from the **ASCII** table: `'A'`=65, `'a'`=97, `'0'`=48.

~~~c run
#include <stdio.h>

int main(void) {
    char c = 'A';
    printf("%c is %d\n", c, c);              /* same value, two views */
    printf("next letter: %c\n", c + 1);      /* arithmetic works: 'B' */
    printf("lowercase:   %c\n", c + 32);     /* 'a' is 32 above 'A' */

    char digit = '7';
    int value = digit - '0';                 /* THE trick to convert a digit character to a number */
    printf("'%c' -> %d, doubled = %d\n", digit, value, value * 2);

    for (char ch = 'a'; ch <= 'e'; ch++) printf("%c", ch);
    printf("\n");
    return 0;
}
~~~

You will use `c - '0'` (digit → number) and `c - 'a'` (letter → 0..25) *constantly* in LeetCode string problems.

## Decimals: float and double

~~~c run
#include <stdio.h>

int main(void) {
    double a = 0.1 + 0.2;
    printf("0.1 + 0.2 = %.17f\n", a);                 /* not exactly 0.3! */
    printf("equal to 0.3? %s\n", a == 0.3 ? "yes" : "no");

    float f = 16777217.0f;                            /* float has only ~7 digits */
    printf("float: %.1f   double: %.1f\n", f, 16777217.0);
    return 0;
}
~~~

Computers store decimals in binary, and `0.1` has no exact binary form (like 1/3 in decimal). So **never compare doubles with `==`**; check whether they differ by a tiny amount. Prefer `double` over `float`.

## Mixing types: conversions and casts

~~~c run
#include <stdio.h>

int main(void) {
    printf("7 / 2     = %d\n", 7 / 2);            /* both ints: integer division, truncates -> 3 */
    printf("7 / 2.0   = %.2f\n", 7 / 2.0);        /* one double: the other is promoted -> 3.50 */
    printf("-7 / 2    = %d\n", -7 / 2);           /* truncates toward ZERO -> -3 */

    int a = 5, b = 2;
    double wrong = a / b;                          /* integer division happens first: 2.0 */
    double right = (double)a / b;                  /* cast converts a first: 2.5 */
    printf("wrong=%.1f right=%.1f\n", wrong, right);

    double d = 9.99;
    int truncated = (int)d;                        /* drops the fraction: 9 (no rounding!) */
    printf("(int)9.99 = %d\n", truncated);
    return 0;
}
~~~

A **cast** like `(double)a` converts a value to another type. It must come *before* the operation you want to be affected.

> [!mistake] Signed vs unsigned in comparisons
> `-1 < 1u` is **false**: the `-1` is converted to unsigned and becomes 4294967295. Avoid mixing signed and unsigned numbers in one comparison. This is why `for (unsigned i = n - 1; i >= 0; i--)` never ends.

## Constants

~~~c run
#include <stdio.h>

#define MAX_LIVES 3                 /* text replacement before compiling */

int main(void) {
    const int speed = 10;           /* a typed constant: the compiler refuses to let you change it */
    printf("%d %d\n", MAX_LIVES, speed);
    /* speed = 11;   <- uncomment to see the error */
    return 0;
}
~~~

## Reading input with scanf

~~~c run stdin="12 30"
#include <stdio.h>

int main(void) {
    int hours, minutes;
    int got = scanf("%d %d", &hours, &minutes);
    if (got != 2) {
        printf("expected two integers\n");
        return 1;
    }
    printf("total minutes: %d\n", hours * 60 + minutes);
    return 0;
}
~~~

- `scanf` needs the **address** of each variable: `&hours`. It must write the value *into* your variable. (You'll understand `&` fully in the pointers lesson.)
- It **returns how many values it read**. Always check it.
- Format specifiers for *reading*: `%d` int, `%lf` **double** (not `%f`!), `%c` char, `%s` one word, `%lld` long long.
- Spaces and newlines in the input separate numbers automatically.
- To read a char while skipping whitespace, put a space in the format: `scanf(" %c", &ch)`.

~~~c run stdin="3.5 x"
#include <stdio.h>

int main(void) {
    double price;
    char code;
    if (scanf("%lf %c", &price, &code) == 2)
        printf("price=%.2f code=%c\n", price, code);
    return 0;
}
~~~

Use the **stdin box** under the editor to type different inputs and see how the program reacts.

> [!check] Check yourself
> 1) What is the biggest `int`? 2) What does `7 / 2` give, and how do you get 3.5? 3) Why is `0.1 + 0.2 == 0.3` false? 4) How do you turn the character `'8'` into the number 8?

@@ quiz
? What does `printf("%d\n", 7 / 2);` print?
- `3.5`
* `3`
- `4`
- `3.0`
! Both operands are `int`, so this is *integer division*, which discards the fraction. For `3.5` write `7 / 2.0` or `(double)7 / 2`.

? What is `-7 / 2` in C?
- `-4`
* `-3`
- `3`
- Undefined behaviour
! Integer division truncates toward zero, so `-7 / 2` is `-3` and `-7 % 2` is `-1`.

? Given `char d = '7';`, which expression gives the integer 7?
- `d`
- `d + '0'`
* `d - '0'`
- `(int)'d'`
! Digit characters are consecutive numbers starting at `'0'` (48), so subtracting `'0'` gives the digit's value.

? What does this print?
~~~c
unsigned int u = 1;
int s = -1;
printf("%s\n", s < u ? "yes" : "no");
~~~
- `yes`
* `no`
- It does not compile
- `-1`
! The signed `s` is converted to unsigned, becoming a huge number, so `s < u` is false.

? Which kind of overflow is undefined behaviour?
- Unsigned integer overflow
* Signed integer overflow
- Both are well defined
- Neither can happen
! Unsigned arithmetic wraps modulo 2ⁿ by definition. Signed overflow is UB, so the compiler may assume it never happens.

? Why does `scanf("%d", &x)` need `&x`?
- Because `x` might be uninitialised
* scanf must write into your variable, so it needs the variable's address
- `&` converts the number to text
- It does not; `&` is optional
! C passes arguments by value (copies). To let `scanf` modify `x`, you give it the address of `x`.

? What is the most reliable way to compare two `double`s for "equal"?
- `a == b`
* Check that `fabs(a - b)` is smaller than a tiny tolerance
- Convert both to `float`
- Use `strcmp`
! Most decimals can't be stored exactly in binary, so tiny rounding errors appear. Compare with a tolerance.

@@ task
Read two integers `a` and `b` (with `b != 0`) and print **five lines**:

~~~output
sum: <a+b>
product: <a*b>
quotient: <a/b>        (integer division)
remainder: <a%b>
average: <(a+b)/2>     (a decimal with exactly 1 digit after the point)
~~~

For input `7 2` the output is `sum: 9`, `product: 14`, `quotient: 3`, `remainder: 1`, `average: 4.5`. Watch the negative-number case!

@@ hints
- `scanf("%d %d", &a, &b)` reads two ints separated by whitespace.
- The average must not use integer division. `(a + b) / 2.0` forces floating point.
- `printf("average: %.1f\n", ...)` prints exactly one decimal digit.

@@ starter
#include <stdio.h>

int main(void) {
    int a, b;
    /* TODO: read a and b */

    /* TODO: print the five lines */

    return 0;
}

@@ solution
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    printf("sum: %d\n", a + b);
    printf("product: %d\n", a * b);
    printf("quotient: %d\n", a / b);
    printf("remainder: %d\n", a % b);
    printf("average: %.1f\n", (a + b) / 2.0);
    return 0;
}

@@ cases
7 2
----
sum: 9
product: 14
quotient: 3
remainder: 1
average: 4.5
====
-9 4
----
sum: -5
product: -36
quotient: -2
remainder: -1
average: -2.5
====
100 7
----
sum: 107
product: 700
quotient: 14
remainder: 2
average: 53.5
====
0 5
----
sum: 5
product: 0
quotient: 0
remainder: 0
average: 2.5

@@ task2
Read a temperature in **Celsius** (a decimal number) and print it in Fahrenheit with one decimal:

~~~output
Fahrenheit: 98.6
~~~

Formula: `F = C × 9 / 5 + 32`. For input `37` the output is `Fahrenheit: 98.6`.

Careful: if you write `9 / 5` with integers, you get 1, not 1.8!

@@ hints2
- Read with `double c; scanf("%lf", &c);`. Remember `%lf` when reading a double.
- Write `c * 9.0 / 5.0 + 32.0`, or `c * 1.8 + 32`.
- Print with `%.1f`.

@@ starter2
#include <stdio.h>

int main(void) {
    double c;
    /* TODO: read c */

    /* TODO: print Fahrenheit with one decimal */

    return 0;
}

@@ solution2
#include <stdio.h>

int main(void) {
    double c;
    if (scanf("%lf", &c) != 1) return 1;
    printf("Fahrenheit: %.1f\n", c * 9.0 / 5.0 + 32.0);
    return 0;
}

@@ cases2
37
----
Fahrenheit: 98.6
====
0
----
Fahrenheit: 32.0
====
-40
----
Fahrenheit: -40.0
====
100
----
Fahrenheit: 212.0
====
36.6
----
Fahrenheit: 97.9

@@ task3
Write four small helper functions. The tests call them directly (you do **not** write `main`).

- `long long mul64(int a, int b)`: the product, computed **without overflow** even for `100000 * 100000`
- `int midpoint(int lo, int hi)`: the middle of `lo` and `hi` (with `0 <= lo <= hi <= INT_MAX`), rounded down, **without overflowing** when both are huge
- `int char_to_digit(char c)`: the value `0..9` of a digit character, or `-1` if `c` isn't a digit
- `char digit_to_char(int d)`: the character `'0'..'9'` for `d` in `0..9`

@@ hints3
- `mul64`: cast **before** multiplying: `(long long)a * b`.
- `midpoint`: `(lo + hi) / 2` can overflow. Use `lo + (hi - lo) / 2`.
- `char_to_digit`: check `c >= '0' && c <= '9'`, then return `c - '0'`.

@@ starter3
long long mul64(int a, int b) {
    /* TODO */
    return 0;
}

int midpoint(int lo, int hi) {
    /* TODO */
    return 0;
}

int char_to_digit(char c) {
    /* TODO */
    return 0;
}

char digit_to_char(int d) {
    /* TODO */
    return '?';
}

@@ solution3
long long mul64(int a, int b) {
    return (long long)a * b;
}

int midpoint(int lo, int hi) {
    return lo + (hi - lo) / 2;
}

int char_to_digit(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    return -1;
}

char digit_to_char(int d) {
    return (char)('0' + d);
}

@@ tests3
CASE("mul64 does not overflow") {
    EXPECT_INT(10000000000LL, mul64(100000, 100000));
    EXPECT_INT(-4611686014132420609LL, mul64(INT_MIN + 1, INT_MAX));
    EXPECT_INT(0, mul64(0, 12345));
}
CASE("midpoint: small values") { EXPECT_INT(5, midpoint(0, 10)); EXPECT_INT(7, midpoint(7, 7)); EXPECT_INT(4, midpoint(3, 6)); }
CASE("midpoint: huge values must not overflow") {
    EXPECT_INT(INT_MAX - 1, midpoint(INT_MAX - 2, INT_MAX));
    EXPECT_INT(1500000000, midpoint(1000000000, 2000000000));
    EXPECT_INT(INT_MAX, midpoint(INT_MAX, INT_MAX));
}
CASE("char_to_digit: digits") { EXPECT_INT(0, char_to_digit('0')); EXPECT_INT(7, char_to_digit('7')); EXPECT_INT(9, char_to_digit('9')); }
CASE("char_to_digit: non-digits give -1") {
    EXPECT_INT(-1, char_to_digit('a')); EXPECT_INT(-1, char_to_digit('/')); EXPECT_INT(-1, char_to_digit(':')); EXPECT_INT(-1, char_to_digit(' '));
}
CASE("digit_to_char") { EXPECT_INT('0', digit_to_char(0)); EXPECT_INT('5', digit_to_char(5)); EXPECT_INT('9', digit_to_char(9)); }

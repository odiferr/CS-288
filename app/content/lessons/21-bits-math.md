---
id: bits-math
title: Bit Manipulation & Math
zone: arena
emoji: ⚡
minutes: 30
summary: Binary numbers, masks, XOR tricks, and the integer-overflow rules that decide whether your solution is correct.
challenge: tests
challengeTitle: Counting bits
challenge2: tests
challengeTitle2: Single-bit operations
challenge3: tests
challengeTitle3: XOR and bit puzzles
---
@@ body
## Binary in 60 seconds

Computers store numbers in **binary**: each bit is 0 or 1, and each position is worth a power of two.

~~~text
  bit position:   7   6   5   4   3   2   1   0
  value:        128  64  32  16   8   4   2   1

  0b00101101  =  32 + 8 + 4 + 1  =  45
~~~

To convert a number to binary, repeatedly divide by 2 and note the remainders (read upwards). To read binary, add the powers of two where there's a 1. Hexadecimal (base 16) is shorthand: one hex digit = 4 bits (`0x2D` = `0010 1101`).

## The operators

| Op | Name | Example | Result |
|---|---|---|---|
| `&` | AND (1 only if **both** bits are 1) | `1100 & 1010` | `1000` |
| `\|` | OR (1 if **either** is 1) | `1100 \| 1010` | `1110` |
| `^` | XOR (1 if the bits **differ**) | `1100 ^ 1010` | `0110` |
| `~` | NOT (flip every bit) | `~1100` | `...0011` |
| `<<` | shift left (× 2ⁿ) | `1 << 3` | `8` |
| `>>` | shift right (÷ 2ⁿ) | `20 >> 2` | `5` |

Don't confuse `&` / `|` (bitwise) with `&&` / `||` (logical).

~~~c run
#include <stdio.h>

static void show(const char *label, unsigned x) {
    printf("%-8s ", label);
    for (int i = 7; i >= 0; i--) putchar((x >> i) & 1 ? '1' : '0');   /* print the low 8 bits */
    printf("  (%u)\n", x);
}

int main(void) {
    unsigned a = 12, b = 10;
    show("a", a);
    show("b", b);
    show("a & b", a & b);
    show("a | b", a | b);
    show("a ^ b", a ^ b);
    show("a << 2", a << 2);
    show("a >> 2", a >> 2);
    return 0;
}
~~~

## The four mask operations

To work on bit `i`, build a **mask** with a single 1 in position `i`: `1u << i`.

~~~c run
#include <stdio.h>

int main(void) {
    unsigned x = 0x0F;               /* 0000 1111 */
    int i = 5;

    unsigned set     = x |  (1u << i);     /* force bit i to 1 */
    unsigned cleared = x & ~(1u << i);     /* force bit i to 0 */
    unsigned toggled = x ^  (1u << i);     /* flip bit i */
    int      is_set  = (x >> i) & 1u;      /* read bit i: 0 or 1 */

    printf("set=0x%02X cleared=0x%02X toggled=0x%02X bit%d=%d\n", set, cleared, toggled, i, is_set);
    return 0;
}
~~~

| Goal | Expression |
|---|---|
| set bit `i` | `x \| (1u << i)` |
| clear bit `i` | `x & ~(1u << i)` |
| toggle bit `i` | `x ^ (1u << i)` |
| test bit `i` | `(x >> i) & 1u` |

> [!warn] Use `unsigned` and `1u`
> `1 << 31` shifts into the sign bit of a signed `int`, which is undefined behaviour. Shifting by a negative amount or by **>= the type's width** (`1 << 32`) is undefined too. Do bit twiddling on `unsigned` types (`unsigned`, `uint32_t`, `uint64_t`), and write literals as `1u` or `1ULL`. Right-shifting a negative signed number is implementation-defined.

## Shifts are fast multiplication

`n << 1` is `n * 2`, `n << k` is `n * 2^k`, `n >> k` is `n / 2^k` (rounded down for non-negative numbers). `n & 1` tells you whether `n` is odd. `n >> 1` halves.

## XOR: the interview favourite

XOR has three magic properties: `a ^ a = 0`, `a ^ 0 = a`, and it's commutative and associative. So XOR-ing a list of numbers **cancels every value that appears twice**:

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {4, 1, 2, 1, 2};
    int x = 0;
    for (int i = 0; i < 5; i++) x ^= a[i];
    printf("the one that appears once: %d\n", x);       /* 4 */
    return 0;
}
~~~

No hash map, O(1) memory. Variations: find the **missing number** in `0..n` by XOR-ing all numbers `0..n` with all the array values; or detect which of two numbers differs.

## Handy bit tricks

| Expression | What it does |
|---|---|
| `n & (n - 1)` | **clears the lowest set bit** |
| `n & -n` | isolates the lowest set bit |
| `n > 0 && (n & (n - 1)) == 0` | is `n` a power of two? (exactly one bit set) |
| `__builtin_popcount(x)` | counts the 1-bits (a GCC/Clang built-in; LeetCode accepts it) |
| `x ^ y` | the bits where `x` and `y` differ |
| `x & 1` | odd / even |

Why does `n & (n - 1)` clear the lowest set bit? Subtracting 1 flips the lowest 1 to 0 and all the zeros below it to 1s, so AND-ing wipes exactly that bit:

~~~text
  n      = 0110 1000
  n - 1  = 0110 0111
  n&(n-1)= 0110 0000     ← lowest set bit gone
~~~

~~~c run
#include <stdio.h>

int popcount(unsigned x) {
    int count = 0;
    while (x) {
        x &= x - 1;          /* Kernighan: drop the lowest set bit; the loop runs once per 1-bit */
        count++;
    }
    return count;
}

int main(void) {
    printf("popcount(255) = %d, builtin = %d\n", popcount(255), __builtin_popcount(255));
    printf("popcount(0x80000001) = %d\n", popcount(0x80000001u));
    return 0;
}
~~~

## Bit counting table (DP + bits)

A neat idea: the number of 1-bits of `i` equals the bits of `i >> 1` plus the last bit.

~~~c run
#include <stdio.h>

int main(void) {
    int bits[16];
    bits[0] = 0;
    for (int i = 1; i < 16; i++) bits[i] = bits[i >> 1] + (i & 1);
    for (int i = 0; i < 16; i++) printf("%d:%d ", i, bits[i]);
    printf("\n");
    return 0;
}
~~~

## Integer math survival kit

- **Pick the type from the constraints.** If `n` is up to 10⁵ and you compute `n * n`, you need `long long` (10¹⁰ > 2³¹). Cast **before** multiplying: `(long long)a * b`, not `(long long)(a * b)` (the overflow has already happened).
- **Midpoint:** `lo + (hi - lo) / 2`.
- **Modular arithmetic:** `(a % m + m) % m` gives a non-negative remainder.
- **"Infinity":** use `INT_MAX / 2` so that adding two of them doesn't overflow.
- **`abs(INT_MIN)` overflows**: there is no `+2147483648` in `int`.

~~~c run
#include <stdio.h>

int main(void) {
    int a = 100000, b = 100000;
    long long right = (long long)a * b;      /* widen first */
    printf("right = %lld\n", right);
    long long wrong = a * b;                 /* multiplies as int first: overflow! */
    printf("wrong = %lld\n", wrong);         /* UBSan will stop us before this prints */
    return 0;
}
~~~

> [!leet] Where this shows up
> *Single Number* (XOR), *Missing Number*, *Number of 1 Bits*, *Counting Bits*, *Power of Two*, *Reverse Bits*, *Hamming Distance*. Also any problem with huge counts: remember `long long`.

@@ quiz
? What is the value of `0x0F & 0x3C`?
- `0x3F`
- `0x33`
* `0x0C`
- `0x0F`
! `0000 1111 & 0011 1100 = 0000 1100` = `0x0C`.

? Why does XOR-ing all elements find the number that appears once (when all others appear twice)?
- XOR sorts the array
* Equal values cancel (`a ^ a = 0`) and `x ^ 0 = x`
- XOR removes duplicates from memory
- It doesn't; you need a hash map
! XOR is commutative and associative, so pairs cancel no matter where they sit.

? What does `n & (n - 1)` do?
- Doubles `n`
- Negates `n`
* Clears the lowest set bit of `n`
- Reverses the bits
! Subtracting 1 flips the lowest 1-bit and the zeros below it; AND-ing removes exactly that bit.

? Which is the safest way to compute `a * b` where both are `int` up to 10⁵?
- `long long r = a * b;`
* `long long r = (long long)a * b;`
- `int r = a * b;`
- `long long r = (long long)(a * b);`
! The cast must happen *before* the multiplication. Otherwise the multiplication overflows as `int` first and the cast is too late.

? Why prefer `1u << i` over `1 << i` when `i` can be 31?
- Slightly faster
- `1u` is shorter
* `1 << 31` shifts into the sign bit of a signed int, which is undefined behaviour
- No difference
! Use unsigned types for all bit manipulation.

? What is `5 ^ 5 ^ 3`?
- `5`
* `3`
- `0`
- `13`
! `5 ^ 5 = 0`, and `0 ^ 3 = 3`.

@@ task
Warm up with **bit counting and testing**:

- `int popcount(unsigned x)`: the number of 1-bits (don't use `__builtin_popcount`)
- `int is_power_of_two(int n)`: `1` if `n` is a positive power of two. Careful with `n <= 0` and `INT_MIN`!
- `int is_odd(int n)`: `1` if `n` is odd (works for negatives too), using a bitwise test
- `int count_trailing_zeros(unsigned x)`: how many zero bits are below the lowest 1-bit (`x != 0`)

@@ hints
- `popcount`: `while (x) { x &= x - 1; count++; }`.
- `is_power_of_two`: check `n > 0` **first** (short-circuit), so `n - 1` never overflows.
- `is_odd`: `n & 1` works for negative numbers in two's complement.
- `count_trailing_zeros`: shift right until the lowest bit is 1, counting shifts.

@@ starter
int popcount(unsigned x) {
    /* TODO */
    return 0;
}

int is_power_of_two(int n) {
    /* TODO */
    return 0;
}

int is_odd(int n) {
    /* TODO */
    return 0;
}

int count_trailing_zeros(unsigned x) {
    /* TODO */
    return 0;
}

@@ solution
int popcount(unsigned x) {
    int count = 0;
    while (x) {
        x &= x - 1;
        count++;
    }
    return count;
}

int is_power_of_two(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}

int is_odd(int n) {
    return n & 1;
}

int count_trailing_zeros(unsigned x) {
    int count = 0;
    while ((x & 1u) == 0) { x >>= 1; count++; }
    return count;
}

@@ tests
CASE("popcount") {
    EXPECT_INT(0, popcount(0));
    EXPECT_INT(1, popcount(1));
    EXPECT_INT(8, popcount(255));
    EXPECT_INT(2, popcount(0x80000001u));
    EXPECT_INT(32, popcount(0xFFFFFFFFu));
}
CASE("is_power_of_two: yes") {
    EXPECT_BOOL(1, is_power_of_two(1)); EXPECT_BOOL(1, is_power_of_two(2));
    EXPECT_BOOL(1, is_power_of_two(1024)); EXPECT_BOOL(1, is_power_of_two(1 << 30));
}
CASE("is_power_of_two: no (including zero, negatives and INT_MIN)") {
    EXPECT_BOOL(0, is_power_of_two(0)); EXPECT_BOOL(0, is_power_of_two(-8));
    EXPECT_BOOL(0, is_power_of_two(6)); EXPECT_BOOL(0, is_power_of_two(INT_MIN));
    EXPECT_BOOL(0, is_power_of_two(INT_MAX));
}
CASE("is_odd") { EXPECT_BOOL(1, is_odd(7)); EXPECT_BOOL(0, is_odd(8)); EXPECT_BOOL(1, is_odd(-3)); EXPECT_BOOL(0, is_odd(-4)); EXPECT_BOOL(0, is_odd(0)); EXPECT_BOOL(1, is_odd(INT_MAX)); EXPECT_BOOL(0, is_odd(INT_MIN)); }
CASE("count_trailing_zeros") { EXPECT_INT(0, count_trailing_zeros(1)); EXPECT_INT(3, count_trailing_zeros(8)); EXPECT_INT(2, count_trailing_zeros(12)); EXPECT_INT(31, count_trailing_zeros(0x80000000u)); EXPECT_INT(0, count_trailing_zeros(0xFFFFFFFFu)); }

@@ task2
Single-bit operations (bit `0` is the least-significant bit):

- `unsigned set_bit(unsigned x, int i)`
- `unsigned clear_bit(unsigned x, int i)`
- `unsigned toggle_bit(unsigned x, int i)`
- `int get_bit(unsigned x, int i)`: returns `0` or `1`

@@ hints2
- Masks: `1u << i`. Clear = `x & ~mask`. Toggle = `x ^ mask`. Get = `(x >> i) & 1u`.

@@ starter2
unsigned set_bit(unsigned x, int i) {
    /* TODO */
    return x;
}

unsigned clear_bit(unsigned x, int i) {
    /* TODO */
    return x;
}

unsigned toggle_bit(unsigned x, int i) {
    /* TODO */
    return x;
}

int get_bit(unsigned x, int i) {
    /* TODO */
    return 0;
}

@@ solution2
unsigned set_bit(unsigned x, int i)    { return x | (1u << i); }
unsigned clear_bit(unsigned x, int i)  { return x & ~(1u << i); }
unsigned toggle_bit(unsigned x, int i) { return x ^ (1u << i); }
int get_bit(unsigned x, int i)         { return (int)((x >> i) & 1u); }

@@ tests2
CASE("set_bit") {
    EXPECT_INT(8, set_bit(0, 3)); EXPECT_INT(8, set_bit(8, 3));
    EXPECT_INT(0x80000000u, set_bit(0, 31)); EXPECT_INT(0xFF, set_bit(0xFE, 0));
}
CASE("clear_bit") {
    EXPECT_INT(0xFE, clear_bit(0xFF, 0)); EXPECT_INT(0, clear_bit(0, 5));
    EXPECT_INT(0x7FFFFFFFu, clear_bit(0xFFFFFFFFu, 31));
}
CASE("toggle_bit") { EXPECT_INT(4, toggle_bit(5, 0)); EXPECT_INT(5, toggle_bit(4, 0)); EXPECT_INT(0x80000000u, toggle_bit(0, 31)); }
CASE("get_bit") {
    EXPECT_INT(1, get_bit(5, 0)); EXPECT_INT(0, get_bit(5, 1)); EXPECT_INT(1, get_bit(5, 2));
    EXPECT_INT(1, get_bit(0x80000000u, 31)); EXPECT_INT(0, get_bit(0x7FFFFFFFu, 31));
}
CASE("they compose: set then get, clear then get") { unsigned x = 0; x = set_bit(x, 7); EXPECT_INT(1, get_bit(x, 7)); x = clear_bit(x, 7); EXPECT_INT(0, get_bit(x, 7)); EXPECT_INT(0, x); }

@@ task3
Three classic bit problems:

- `int missing_number(const int *a, int n)`: `a` holds `n` distinct numbers taken from `0..n`; find the one missing number using **XOR** (or arithmetic) in O(n) time and O(1) space
- `int hamming_distance(int x, int y)`: the number of bit positions where `x` and `y` differ (use `unsigned` internally)
- `void count_bits_table(int n, int *out)`: fill `out[0..n]` with the number of 1-bits of each `i` using `out[i] = out[i >> 1] + (i & 1)` (the caller provides `n + 1` slots)

@@ hints3
- `missing_number`: start with `x = n`, then `x ^= i ^ a[i]` for every `i`. Every present number cancels out.
- `hamming_distance`: `popcount` of `x ^ y`.

@@ starter3
int missing_number(const int *a, int n) {
    /* TODO */
    return 0;
}

int hamming_distance(int x, int y) {
    /* TODO */
    return 0;
}

void count_bits_table(int n, int *out) {
    /* TODO */
}

@@ solution3
int missing_number(const int *a, int n) {
    int x = n;
    for (int i = 0; i < n; i++) x ^= i ^ a[i];
    return x;
}

int hamming_distance(int x, int y) {
    unsigned d = (unsigned)x ^ (unsigned)y;
    int count = 0;
    while (d) { d &= d - 1; count++; }
    return count;
}

void count_bits_table(int n, int *out) {
    out[0] = 0;
    for (int i = 1; i <= n; i++) out[i] = out[i >> 1] + (i & 1);
}

@@ tests3
CASE("missing_number") { int a[] = {3, 0, 1}; EXPECT_INT(2, missing_number(a, 3)); int b[] = {0, 1}; EXPECT_INT(2, missing_number(b, 2)); int c[] = {9, 6, 4, 2, 3, 5, 7, 0, 1}; EXPECT_INT(8, missing_number(c, 9)); }
CASE("missing_number: edges") { int a[] = {1}; EXPECT_INT(0, missing_number(a, 1)); int b[] = {0}; EXPECT_INT(1, missing_number(b, 1)); }
CASE("missing_number: 50000 elements") { int n = 50000; int *a = malloc(sizeof(int) * n); int k = 0; for (int i = 0; i <= n; i++) if (i != 31337) a[k++] = i; EXPECT_INT(31337, missing_number(a, n)); free(a); }
CASE("hamming_distance") { EXPECT_INT(2, hamming_distance(1, 4)); EXPECT_INT(1, hamming_distance(3, 1)); EXPECT_INT(0, hamming_distance(7, 7)); EXPECT_INT(4, hamming_distance(0, 15)); }
CASE("hamming_distance: sign bit and extremes") { EXPECT_INT(31, hamming_distance(INT_MAX, 0)); EXPECT_INT(32, hamming_distance(-1, 0)); EXPECT_INT(32, hamming_distance(INT_MAX, INT_MIN)); }
CASE("count_bits_table") { int out[6]; count_bits_table(5, out); EXPECT_ARR(out, 6, 0, 1, 1, 2, 1, 2); int z[1]; count_bits_table(0, z); EXPECT_INT(0, z[0]); }
CASE("count_bits_table: up to 16") { int out[17]; count_bits_table(16, out); EXPECT_ARR(out, 17, 0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1); }

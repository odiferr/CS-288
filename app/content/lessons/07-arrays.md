---
id: arrays
title: Arrays & Matrices
zone: memory
emoji: 🧱
minutes: 30
summary: Rows of boxes in memory. Indexing, scanning, prefix sums, 2D grids, and the sizeof/decay trap that bites everyone.
challenge: tests
challengeTitle: Array warm-up
challenge2: tests
challengeTitle2: Array surgery
challenge3: tests
challengeTitle3: Matrix basics
challenge4: tests
challengeTitle4: Prefix sums and counting
---
@@ body
## What is an array?

An **array** is a fixed number of boxes of the same type, laid out **side by side** in memory. You reach a box by its **index**, which starts at **0**.

~~~text
  int a[5] = {10, 20, 30, 40, 50};

  index:      0     1     2     3     4
            ┌─────┬─────┬─────┬─────┬─────┐
  value:    │ 10  │ 20  │ 30  │ 40  │ 50  │
            └─────┴─────┴─────┴─────┴─────┘
  address:  1000  1004  1008  1012  1016        (each int is 4 bytes)
~~~

Valid indexes for an array of `n` elements are **`0` to `n-1`**. There is no `a[n]`.

~~~c run
#include <stdio.h>

int main(void) {
    int a[5] = {10, 20, 30};            /* the remaining slots are filled with 0 */
    int b[] = {7, 8, 9, 10};            /* the size (4) is worked out for you */
    int zeros[6] = {0};                 /* the idiom for "all zeros" */

    a[3] = 99;                          /* write */
    printf("a[0]=%d a[2]=%d a[3]=%d a[4]=%d\n", a[0], a[2], a[3], a[4]);
    printf("b has %zu elements, zeros[5]=%d\n", sizeof(b) / sizeof(b[0]), zeros[5]);
    return 0;
}
~~~

**`sizeof(a) / sizeof(a[0])`** is the standard way to get the number of elements: total bytes divided by bytes per element. It only works where the real array is visible (see "decay" below).

> [!mistake] Uninitialised arrays
> `int a[5];` contains **garbage**. Always initialise: `int a[5] = {0};`.

## Walking an array

The loop `for (int i = 0; i < n; i++)` visits every element. Here are the five patterns you'll need constantly:

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {4, 9, 2, 7, 5, 9};
    int n = sizeof a / sizeof a[0];

    int sum = 0, max = a[0], count9 = 0, first9 = -1;
    for (int i = 0; i < n; i++) {
        sum += a[i];                                   /* 1. accumulate */
        if (a[i] > max) max = a[i];                    /* 2. best so far */
        if (a[i] == 9) count9++;                       /* 3. count matches */
        if (a[i] == 9 && first9 == -1) first9 = i;     /* 4. first match (index) */
    }
    printf("sum=%d max=%d nines=%d first nine at %d\n", sum, max, count9, first9);

    int sorted = 1;
    for (int i = 1; i < n; i++)                        /* 5. compare neighbours */
        if (a[i - 1] > a[i]) { sorted = 0; break; }
    printf("sorted ascending? %d\n", sorted);
    return 0;
}
~~~

Backward loops: `for (int i = n - 1; i >= 0; i--)`. Use a signed `int` for `i` there (an unsigned `i >= 0` is always true).

## Out of bounds: C does not stop you

~~~c run
#include <stdio.h>

int main(void) {
    int a[4] = {1, 2, 3, 4};
    int total = 0;
    for (int i = 0; i <= 4; i++) total += a[i];      /* <= is the bug: a[4] doesn't exist */
    printf("total = %d\n", total);
    return 0;
}
~~~

Many languages would stop with an error. C reads whatever bytes sit next to the array. Without the sanitizer you'd see a plausible-looking wrong number; with it you get a precise report. **Turn sanitizers off in the toolbar to see how scary silent corruption is**, then turn them back on.

## Arrays and functions

A function can't receive a whole array. It receives the **address of the first element**, and the length is lost. So you always pass the length too:

~~~c run
#include <stdio.h>

int sum(const int *a, int n) {              /* int a[] means exactly the same as int *a here */
    int total = 0;
    for (int i = 0; i < n; i++) total += a[i];
    return total;
}

void double_all(int *a, int n) {            /* the function CAN modify the caller's array */
    for (int i = 0; i < n; i++) a[i] *= 2;
}

int main(void) {
    int v[] = {1, 2, 3, 4};
    printf("sum = %d\n", sum(v, 4));
    double_all(v, 4);
    printf("after doubling: %d %d %d %d\n", v[0], v[1], v[2], v[3]);
    printf("sum of the last 2 = %d\n", sum(v + 2, 2));   /* v + 2 points at the third element */
    return 0;
}
~~~

Why can `double_all` change the array when `add_ten(int x)` couldn't change a number? Because it received the **address** of the real array, so it works on the original, not a copy. (More in the pointers lesson.)

### The decay trap

~~~c run
#include <stdio.h>

void f(int arr[10]) {                       /* the [10] is decoration: this is really `int *arr` */
    printf("inside f:   sizeof(arr) = %zu\n", sizeof(arr));
}

int main(void) {
    int a[10];
    printf("inside main: sizeof(a)  = %zu\n", sizeof(a));
    f(a);
    return 0;
}
~~~

Inside `f`, `sizeof(arr)` is the size of a **pointer** (8), not of the array (40). Read the compiler warning too. Rule: *never* compute an array's length inside a function that received it; pass `n`.

Other things arrays **can't** do: be assigned (`b = a;`), be compared with `==`, or be returned from a function. Copy with a loop or `memcpy`.

## Copying and filling

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    int src[] = {1, 2, 3, 4, 5};
    int dst[5];
    memcpy(dst, src, sizeof src);               /* copy all bytes */
    memset(dst, 0, sizeof dst);                 /* set every BYTE to 0 (only safe for 0 and -1 with ints) */
    for (int i = 0; i < 5; i++) dst[i] = src[4 - i];    /* or do it yourself with a loop */
    printf("%d %d %d %d %d\n", dst[0], dst[1], dst[2], dst[3], dst[4]);
    return 0;
}
~~~

## Arrays as lookup tables (the counting trick)

When the possible values are **small**, use the value itself as the index. This is how you count letters, digits or flags in a single pass:

~~~c run
#include <stdio.h>

int main(void) {
    const char *word = "mississippi";
    int count[26] = {0};                              /* one box per letter a..z */
    for (const char *p = word; *p; p++) count[*p - 'a']++;     /* 'a' -> 0, 'b' -> 1, ... */

    for (int i = 0; i < 26; i++)
        if (count[i] > 0) printf("%c: %d\n", 'a' + i, count[i]);
    return 0;
}
~~~

This "frequency array" appears in *Valid Anagram*, *First Unique Character*, *Group Anagrams* and many more.

## Prefix sums: a LeetCode superpower

Suppose you must answer many "what is the sum of `a[l..r]`?" questions. Re-adding each time is slow. Instead precompute **running totals** once:

~~~text
  a:        3   1   4   1   5
  prefix: 0   3   4   8   9  14      prefix[i] = sum of the first i elements
          ▲
          prefix[0] = 0 (the empty sum)

  sum of a[1..3] = 1 + 4 + 1 = prefix[4] - prefix[1] = 9 - 3 = 6
~~~

~~~c run
#include <stdio.h>

int main(void) {
    int a[] = {3, 1, 4, 1, 5};
    int n = 5;
    long long prefix[6];                       /* n + 1 slots */
    prefix[0] = 0;
    for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + a[i];

    int l = 1, r = 3;                          /* inclusive range */
    printf("sum a[%d..%d] = %lld\n", l, r, prefix[r + 1] - prefix[l]);
    return 0;
}
~~~

Each query now costs O(1) instead of O(n).

## 2D arrays (matrices)

A 2D array is an array of rows. `m[row][col]`. Memory is laid out **row by row**.

~~~c run
#include <stdio.h>

#define ROWS 3
#define COLS 4

int main(void) {
    int m[ROWS][COLS];
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
            m[r][c] = r * 10 + c;

    for (int r = 0; r < ROWS; r++) {
        for (int c = 0; c < COLS; c++) printf("%3d", m[r][c]);
        printf("\n");
    }

    int row_sum = 0;
    for (int c = 0; c < COLS; c++) row_sum += m[1][c];       /* sum of row 1 */
    printf("row 1 sum = %d\n", row_sum);
    return 0;
}
~~~

~~~text
          col 0  col 1  col 2  col 3
  row 0 │   0      1      2      3
  row 1 │  10     11     12     13
  row 2 │  20     21     22     23

  memory: 0 1 2 3 | 10 11 12 13 | 20 21 22 23   (row-major)
~~~

When you pass a 2D array to a function, the compiler needs the **column count**: `void print(int m[][COLS], int rows)`. (LeetCode matrices often arrive as `int **`, a different layout; see the pointers lesson.)

> [!mistake] rows vs columns
> `m[ROWS][COLS]`: the **first** index is the row. Swapping them reads out of bounds when the matrix isn't square. Name your loop variables `r` and `c`, not `i` and `j`, until it's automatic.

## Checklist

- Valid indexes: `0..n-1`. Loop with `<`, not `<=`.
- Pass the length with every array.
- Initialise arrays.
- Don't use `sizeof` on an array parameter.
- Counting with small values? Use the value as an index.
- Many range-sum questions? Build prefix sums.

@@ quiz
? What does this print on a typical 64-bit system?
~~~c
void f(int a[10]) { printf("%zu", sizeof(a)); }
int main(void) { int a[10]; f(a); }
~~~
- `40`
- `10`
* `8`
- `4`
! Inside `f`, `a` is really a pointer (arrays decay when passed), so `sizeof(a)` is the size of a pointer.

? Given `int a[] = {10, 20, 30, 40};`, what is `a[3]`?
- `30`
* `40`
- `4`
- Undefined behaviour
! Indexes start at 0, so the four elements are `a[0]` through `a[3]`.

? What happens when you read `a[5]` for `int a[5]`?
- The program stops with a safe error
- It returns 0
* Undefined behaviour: C performs no bounds checking
- A compile error
! The compiler usually can't prove the index is out of range. At runtime you read adjacent memory; sanitizers flag it.

? Which loop correctly visits every element of an array of `n` ints?
- `for (int i = 0; i <= n; i++)`
- `for (int i = 1; i < n; i++)`
* `for (int i = 0; i < n; i++)`
- `for (int i = n; i > 0; i--)`
! Valid indexes are 0 to n-1. The first starts at 1 and misses `a[0]`; the second reaches `a[n]`; the last uses `a[n]` first.

? With `long long prefix[]` built so that `prefix[0] = 0` and `prefix[i+1] = prefix[i] + a[i]`, how do you get the sum of `a[l..r]` (inclusive)?
- `prefix[r] - prefix[l]`
* `prefix[r + 1] - prefix[l]`
- `prefix[r] + prefix[l]`
- `prefix[l] - prefix[r]`
! `prefix[r+1]` is the sum of elements `0..r`; subtracting `prefix[l]` (the sum of `0..l-1`) leaves `l..r`.

? You want to count how often each lowercase letter occurs in a string. What is the neatest tool?
- Nested loops over the string
- A 2D array
* An `int count[26]` indexed by `c - 'a'`
- `memset`
! A frequency array turns each character into an index, so counting takes one pass.

@@ task
Warm up with the five basic array patterns. Each takes the array and its length `n`.

- `int sum_array(const int *a, int n)`: the sum (`0` for an empty array)
- `int max_array(const int *a, int n)`: the maximum (`n >= 1`)
- `int count_value(const int *a, int n, int v)`: how many elements equal `v`
- `int is_sorted(const int *a, int n)`: `1` if the array is in non-decreasing order, else `0` (empty and single-element arrays are sorted)

@@ hints
- `max_array`: start from `a[0]`, not from 0, so all-negative arrays work.
- `is_sorted`: compare each element with the one before it (`a[i-1] > a[i]` means *not* sorted).

@@ starter
int sum_array(const int *a, int n) {
    /* TODO */
    return 0;
}

int max_array(const int *a, int n) {
    /* TODO */
    return 0;
}

int count_value(const int *a, int n, int v) {
    /* TODO */
    return 0;
}

int is_sorted(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution
int sum_array(const int *a, int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += a[i];
    return total;
}

int max_array(const int *a, int n) {
    int m = a[0];
    for (int i = 1; i < n; i++) if (a[i] > m) m = a[i];
    return m;
}

int count_value(const int *a, int n, int v) {
    int count = 0;
    for (int i = 0; i < n; i++) if (a[i] == v) count++;
    return count;
}

int is_sorted(const int *a, int n) {
    for (int i = 1; i < n; i++) if (a[i - 1] > a[i]) return 0;
    return 1;
}

@@ tests
CASE("sum_array") { int a[] = {1, 2, 3, 4, 5}; EXPECT_INT(15, sum_array(a, 5)); int b[] = {-4, 4, -10}; EXPECT_INT(-10, sum_array(b, 3)); EXPECT_INT(0, sum_array(NULL, 0)); }
CASE("max_array") { int a[] = {3, 9, 2}; EXPECT_INT(9, max_array(a, 3)); int b[] = {-5, -1, -9}; EXPECT_INT(-1, max_array(b, 3)); int c[] = {7}; EXPECT_INT(7, max_array(c, 1)); }
CASE("max_array: the maximum can be first or last") { int a[] = {9, 1, 2}; EXPECT_INT(9, max_array(a, 3)); int b[] = {1, 2, 9}; EXPECT_INT(9, max_array(b, 3)); }
CASE("count_value") { int a[] = {1, 2, 1, 3, 1}; EXPECT_INT(3, count_value(a, 5, 1)); EXPECT_INT(0, count_value(a, 5, 9)); EXPECT_INT(1, count_value(a, 5, 3)); EXPECT_INT(0, count_value(NULL, 0, 1)); }
CASE("is_sorted: yes") { int a[] = {1, 2, 2, 3}; EXPECT_BOOL(1, is_sorted(a, 4)); int b[] = {5}; EXPECT_BOOL(1, is_sorted(b, 1)); EXPECT_BOOL(1, is_sorted(NULL, 0)); }
CASE("is_sorted: no") { int a[] = {1, 3, 2}; EXPECT_BOOL(0, is_sorted(a, 3)); int b[] = {3, 2, 1}; EXPECT_BOOL(0, is_sorted(b, 3)); int c[] = {1, 2, 3, 2}; EXPECT_BOOL(0, is_sorted(c, 4)); }

@@ task2
Three in-place array operations:

- `void reverse(int *a, int n)`: reverse the array **in place**
- `void rotate_right(int *a, int n, int k)`: rotate right by `k` (`k >= 0`, may exceed `n`). `[1,2,3,4,5]` rotated by 2 → `[4,5,1,2,3]`
- `int second_largest(const int *a, int n)`: the second largest **distinct** value, or `INT_MIN` if there are fewer than two distinct values

@@ hints2
- `reverse`: swap `a[i]` with `a[n-1-i]` for `i < n/2`.
- `rotate_right` trick: `k %= n` (guard `n == 0` first!), then reverse the whole array, reverse the first `k`, reverse the rest.
- `second_largest`: track `first` and `second` as `long long` so `INT_MIN` itself can be a legitimate value. Only update `second` when `v < first`, so duplicates of the max don't count.

@@ starter2
void reverse(int *a, int n) {
    /* TODO */
}

void rotate_right(int *a, int n, int k) {
    /* TODO */
}

int second_largest(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution2
void reverse(int *a, int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}

void rotate_right(int *a, int n, int k) {
    if (n <= 1) return;
    k %= n;
    if (k == 0) return;
    reverse(a, n);
    reverse(a, k);
    reverse(a + k, n - k);
}

int second_largest(const int *a, int n) {
    long long first = LLONG_MIN, second = LLONG_MIN;
    for (int i = 0; i < n; i++) {
        long long v = a[i];
        if (v > first) { second = first; first = v; }
        else if (v < first && v > second) second = v;
    }
    return second == LLONG_MIN ? INT_MIN : (int)second;
}

@@ tests2
CASE("reverse: odd length") { int a[] = {1, 2, 3, 4, 5}; reverse(a, 5); EXPECT_ARR(a, 5, 5, 4, 3, 2, 1); }
CASE("reverse: even length") { int a[] = {1, 2, 3, 4}; reverse(a, 4); EXPECT_ARR(a, 4, 4, 3, 2, 1); }
CASE("reverse: one and zero elements") { int a[] = {9}; reverse(a, 1); EXPECT_ARR(a, 1, 9); reverse(a, 0); }
CASE("rotate_right: k = 2") { int a[] = {1, 2, 3, 4, 5}; rotate_right(a, 5, 2); EXPECT_ARR(a, 5, 4, 5, 1, 2, 3); }
CASE("rotate_right: k larger than n") { int a[] = {1, 2, 3}; rotate_right(a, 3, 5); EXPECT_ARR(a, 3, 2, 3, 1); }
CASE("rotate_right: k = 0, n = 1, n = 0") {
    int a[] = {4, 5}; rotate_right(a, 2, 0); EXPECT_ARR(a, 2, 4, 5);
    int b[] = {7}; rotate_right(b, 1, 3); EXPECT_ARR(b, 1, 7);
    rotate_right(b, 0, 3);
}
CASE("second_largest: distinct values") { int a[] = {3, 9, 4, 1}; EXPECT_INT(4, second_largest(a, 4)); }
CASE("second_largest: duplicates of the max don't count") { int a[] = {5, 5, 3}; EXPECT_INT(3, second_largest(a, 3)); }
CASE("second_largest: fewer than two distinct values") { int a[] = {2, 2, 2}; EXPECT_INT(INT_MIN, second_largest(a, 3)); int b[] = {8}; EXPECT_INT(INT_MIN, second_largest(b, 1)); }
CASE("second_largest: negatives") { int a[] = {-5, -1, -9, -1}; EXPECT_INT(-5, second_largest(a, 4)); }

@@ task3
Work with a 4 × 4 matrix (`N` is defined in the starter). Implement:

- `int diagonal_sum(int m[N][N])`: the sum of the main diagonal (`m[0][0] + m[1][1] + ...`)
- `void transpose(int m[N][N])`: transpose in place (swap `m[r][c]` with `m[c][r]`, being careful to swap each pair **once**)
- `int find_in_matrix(int m[N][N], int v, int *row, int *col)`: search in row-major order. If `v` is found, store the position of its **first** occurrence through `row` and `col` and return `1`; otherwise return `0` and leave `row` and `col` untouched

@@ hints3
- `transpose`: only swap when `c > r` (the part above the diagonal), otherwise you swap everything twice and end up where you started.
- `find_in_matrix`: nested loops with `r` outside and `c` inside gives row-major order. Return as soon as you find it.

@@ starter3
#define N 4

int diagonal_sum(int m[N][N]) {
    /* TODO */
    return 0;
}

void transpose(int m[N][N]) {
    /* TODO */
}

int find_in_matrix(int m[N][N], int v, int *row, int *col) {
    /* TODO */
    return 0;
}

@@ solution3
#define N 4

int diagonal_sum(int m[N][N]) {
    int sum = 0;
    for (int i = 0; i < N; i++) sum += m[i][i];
    return sum;
}

void transpose(int m[N][N]) {
    for (int r = 0; r < N; r++) {
        for (int c = r + 1; c < N; c++) {
            int t = m[r][c];
            m[r][c] = m[c][r];
            m[c][r] = t;
        }
    }
}

int find_in_matrix(int m[N][N], int v, int *row, int *col) {
    for (int r = 0; r < N; r++) {
        for (int c = 0; c < N; c++) {
            if (m[r][c] == v) { *row = r; *col = c; return 1; }
        }
    }
    return 0;
}

@@ tests3
CASE("diagonal_sum") {
    int m[N][N] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}};
    EXPECT_INT(34, diagonal_sum(m));
}
CASE("diagonal_sum: negatives") {
    int m[N][N] = {{-1, 0, 0, 0}, {0, -2, 0, 0}, {0, 0, 3, 0}, {0, 0, 0, 0}};
    EXPECT_INT(0, diagonal_sum(m));
}
CASE("transpose") {
    int m[N][N] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}};
    transpose(m);
    EXPECT_ARR(m[0], 4, 1, 5, 9, 13);
    EXPECT_ARR(m[1], 4, 2, 6, 10, 14);
    EXPECT_ARR(m[2], 4, 3, 7, 11, 15);
    EXPECT_ARR(m[3], 4, 4, 8, 12, 16);
}
CASE("transpose twice gives the original back") {
    int m[N][N] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}};
    transpose(m); transpose(m);
    EXPECT_ARR(m[0], 4, 1, 2, 3, 4);
    EXPECT_ARR(m[3], 4, 13, 14, 15, 16);
}
CASE("find_in_matrix: found") {
    int m[N][N] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}};
    int r = -1, c = -1;
    EXPECT_BOOL(1, find_in_matrix(m, 11, &r, &c)); EXPECT_INT(2, r); EXPECT_INT(2, c);
}
CASE("find_in_matrix: first occurrence in row-major order") {
    int m[N][N] = {{1, 7, 3, 4}, {5, 6, 8, 9}, {9, 10, 11, 7}, {13, 14, 15, 16}};
    int r = -1, c = -1;
    EXPECT_BOOL(1, find_in_matrix(m, 7, &r, &c)); EXPECT_INT(0, r); EXPECT_INT(1, c);
}
CASE("find_in_matrix: missing leaves the outputs alone") {
    int m[N][N] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}, {13, 14, 15, 16}};
    int r = -7, c = -7;
    EXPECT_BOOL(0, find_in_matrix(m, 99, &r, &c)); EXPECT_INT(-7, r); EXPECT_INT(-7, c);
}

@@ task4
Two techniques that solve many LeetCode problems:

- `void build_prefix(const int *a, int n, long long *p)`: fill `p[0..n]` so that `p[0] = 0` and `p[i+1] = p[i] + a[i]` (the caller provides room for `n + 1` values)
- `long long range_sum(const long long *p, int l, int r)`: the sum of `a[l..r]` inclusive, using only the prefix array
- `char most_common_digit(const char *digits)`: the digit character that occurs most in a string of digits (ties → the smallest digit). Use a `count[10]` frequency array

@@ hints4
- `range_sum` is a single subtraction: `p[r + 1] - p[l]`.
- `most_common_digit`: `count[*s - '0']++`, then scan `count` from 0 to 9, using `>` (not `>=`) so ties keep the smaller digit.

@@ starter4
void build_prefix(const int *a, int n, long long *p) {
    /* TODO */
}

long long range_sum(const long long *p, int l, int r) {
    /* TODO */
    return 0;
}

char most_common_digit(const char *digits) {
    /* TODO */
    return '?';
}

@@ solution4
void build_prefix(const int *a, int n, long long *p) {
    p[0] = 0;
    for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];
}

long long range_sum(const long long *p, int l, int r) {
    return p[r + 1] - p[l];
}

char most_common_digit(const char *digits) {
    int count[10] = {0};
    for (; *digits; digits++) count[*digits - '0']++;
    int best = 0;
    for (int d = 1; d < 10; d++) if (count[d] > count[best]) best = d;
    return (char)('0' + best);
}

@@ tests4
CASE("build_prefix") {
    int a[] = {3, 1, 4, 1, 5}; long long p[6];
    build_prefix(a, 5, p);
    EXPECT_INT(0, p[0]); EXPECT_INT(3, p[1]); EXPECT_INT(4, p[2]); EXPECT_INT(8, p[3]); EXPECT_INT(9, p[4]); EXPECT_INT(14, p[5]);
}
CASE("build_prefix: empty array") { long long p[1] = {-1}; build_prefix(NULL, 0, p); EXPECT_INT(0, p[0]); }
CASE("range_sum") {
    int a[] = {3, 1, 4, 1, 5}; long long p[6]; build_prefix(a, 5, p);
    EXPECT_INT(6, range_sum(p, 1, 3)); EXPECT_INT(14, range_sum(p, 0, 4)); EXPECT_INT(3, range_sum(p, 0, 0)); EXPECT_INT(5, range_sum(p, 4, 4));
}
CASE("prefix sums need long long") {
    int *a = malloc(sizeof(int) * 100000); long long *p = malloc(sizeof(long long) * 100001);
    for (int i = 0; i < 100000; i++) a[i] = 1000000;
    build_prefix(a, 100000, p);
    EXPECT_INT(100000000000LL, range_sum(p, 0, 99999));
    EXPECT_INT(5000000000LL, range_sum(p, 10, 5009));
}
CASE("most_common_digit") { EXPECT_INT('4', most_common_digit("1223334444")); EXPECT_INT('7', most_common_digit("7")); EXPECT_INT('0', most_common_digit("0000123")); }
CASE("most_common_digit: ties go to the smaller digit") { EXPECT_INT('1', most_common_digit("1122")); EXPECT_INT('0', most_common_digit("9090")); EXPECT_INT('3', most_common_digit("98765433")); }

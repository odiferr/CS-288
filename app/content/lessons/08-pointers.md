---
id: pointers
title: Pointers
zone: memory
emoji: 👉
minutes: 35
summary: Addresses, &, *, NULL, pointer arithmetic and out-parameters. The idea that unlocks half of C, and every LeetCode signature.
challenge: tests
challengeTitle: Pointer basics
challenge2: tests
challengeTitle2: Walking with pointers
challenge3: tests
challengeTitle3: Out-parameters
---
@@ body
## The big idea

Every variable lives somewhere in memory, and **every byte of memory has an address**: a number, like a house number on a very long street. A **pointer** is simply *a variable that stores an address*.

~~~text
  address        value           variable
  0x7ffc0010     42              int x
  0x7ffc0018     0x7ffc0010      int *p     ← p holds the ADDRESS of x ("points to" x)
~~~

Why do pointers matter? Because with an address you can:

- let a function **modify** the caller's variable,
- hand a function a **whole array** without copying it,
- create **dynamic memory** whose size is decided at runtime,
- build **linked lists, trees and graphs**.

And because **every LeetCode signature in C uses them**: `int* nums`, `struct ListNode* head`, `int* returnSize`.

## Two operators: & and *

| Operator | Name | Meaning |
|---|---|---|
| `&x` | address-of | "the address where `x` lives" |
| `*p` | dereference | "the value stored at the address in `p`" |

~~~c run
#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;            /* p is a "pointer to int" holding x's address */

    printf("x  = %d\n", x);
    printf("&x = %p\n", (void *)&x);
    printf("p  = %p   (the same address)\n", (void *)p);
    printf("*p = %d   (the value at that address)\n", *p);

    *p = 99;                /* write THROUGH the pointer: this changes x itself */
    printf("x is now %d\n", x);
    return 0;
}
~~~

The `*` symbol has **two jobs**, which confuses everybody at first:

- In a **declaration** (`int *p;`) it means "p is a *pointer to int*".
- In an **expression** (`*p = 5;`) it means "**follow the pointer** and use what's there".

A good habit: read `int *p` aloud as "p is a pointer to an int", and `*p` as "what p points to".

~~~c run
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *p = &a, *q = &b;
    *p = *q;                /* copy b's value into a */
    *q = 7;                 /* overwrite b */
    printf("a=%d b=%d\n", a, b);

    p = q;                  /* now p points at b too (the pointer changed, not the numbers) */
    *p = 100;
    printf("a=%d b=%d\n", a, b);
    return 0;
}
~~~

Trace it on paper: draw boxes for `a`, `b`, `p`, `q` and arrows from the pointers. If you can draw it, you understand it.

> [!recall] Pointer types
> A pointer has a type (`int *`, `char *`, `double *`) so the compiler knows **how many bytes to read** and **how to interpret them** when you dereference. All pointers are the same *size* though (8 bytes on a 64-bit machine): `sizeof(int *) == sizeof(char *)`.

## NULL: the pointer that points nowhere

`NULL` is the special "no address" value (it is zero). Dereferencing it is a bug that normally **crashes** the program with a *segmentation fault*.

~~~c run
#include <stdio.h>

int main(void) {
    int *p = NULL;
    if (p == NULL) printf("p is NULL, so we must not dereference it\n");
    printf("about to dereference...\n");
    printf("%d\n", *p);          /* 💥 crash: delete this line to be safe */
    return 0;
}
~~~

Read the explanation box under the output. You will meet this crash many times; it nearly always means "a pointer I expected to be valid was NULL (or garbage)". Fix: check `if (p != NULL)` before using a pointer that might be missing.

## Why functions need pointers

Remember that arguments are **copies**? A function can't change your variable... unless you give it the variable's **address**.

~~~c run
#include <stdio.h>

void swap_broken(int a, int b) { int t = a; a = b; b = t; }     /* swaps the COPIES */

void swap(int *a, int *b) {                                     /* receives ADDRESSES */
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x = 1, y = 2;
    swap_broken(x, y);
    printf("after broken swap: x=%d y=%d\n", x, y);
    swap(&x, &y);
    printf("after real swap:   x=%d y=%d\n", x, y);
    return 0;
}
~~~

### Out-parameters: returning more than one value

A C function returns **one** value. To "return" several, pass pointers and write the results through them:

~~~c run
#include <stdio.h>

void divmod(int a, int b, int *quotient, int *remainder) {
    *quotient = a / b;
    *remainder = a % b;
}

int main(void) {
    int q, r;
    divmod(17, 5, &q, &r);
    printf("17 = 5 * %d + %d\n", q, r);
    return 0;
}
~~~

You'll see this pattern **everywhere** in LeetCode's C signatures. `int* returnSize` is an out-parameter: you must write the length of your result array into it.

## Arrays are pointers in disguise

The name of an array, in most expressions, becomes a pointer to its first element. And `a[i]` is **defined** as `*(a + i)`. Adding 1 to a pointer moves it by **one element**, not one byte:

~~~c run
#include <stdio.h>

int main(void) {
    int a[4] = {10, 20, 30, 40};
    int *p = a;                          /* same as &a[0] */

    printf("*p       = %d\n", *p);
    printf("*(p + 2) = %d\n", *(p + 2));
    printf("p[3]     = %d\n", p[3]);     /* pointers can be indexed too */
    printf("&a[3] - &a[0] = %td elements apart\n", &a[3] - &a[0]);

    for (int *q = a; q < a + 4; q++)     /* walk with a moving pointer; a + 4 is "one past the end" */
        printf("%d ", *q);
    printf("\n");
    return 0;
}
~~~

~~~text
        p        p+1      p+2      p+3
        ↓        ↓        ↓        ↓
       ┌────────┬────────┬────────┬────────┐
       │   10   │   20   │   30   │   40   │      pointer + 1 = next ELEMENT
       └────────┴────────┴────────┴────────┘
~~~

You may point **one past the end** of an array and compare with it, but never dereference it.

## Reading LeetCode signatures

You now can decode them:

| Signature piece | Meaning |
|---|---|
| `int* nums, int numsSize` | an array of ints and its length |
| `int target` | a plain number (a copy) |
| `int* returnSize` | **out-parameter**: write the length of your returned array here |
| `int*` as the return type | return a pointer to an array (you will `malloc` it; next zones) |
| `char* s` | a string (pointer to chars ending in `'\0'`) |
| `struct ListNode* head` | a pointer to the first node of a linked list (`NULL` if empty) |
| `int** grid, int gridSize, int* gridColSize` | a 2D grid as an array of row pointers, with dimensions |

~~~c run
#include <stdio.h>

/* LeetCode style: "return" the smallest and largest through out-parameters */
void minmax(int *nums, int numsSize, int *lo, int *hi) {
    *lo = *hi = nums[0];
    for (int i = 1; i < numsSize; i++) {
        if (nums[i] < *lo) *lo = nums[i];
        if (nums[i] > *hi) *hi = nums[i];
    }
}

int main(void) {
    int data[] = {4, -2, 9, 0};
    int lo, hi;
    minmax(data, 4, &lo, &hi);
    printf("lo=%d hi=%d\n", lo, hi);
    return 0;
}
~~~

## const and pointers

`const int *p` means "I promise not to modify what `p` points to through this pointer". Use it for every parameter you only read; the compiler then catches accidental writes.

~~~c
const int *p;        /* can't change *p, but p may point elsewhere */
int *const q = &x;   /* can change *q, but q can't point elsewhere */
~~~

## Dangling pointers

A pointer to memory that no longer belongs to you is **dangling**. The classic way to create one is returning the address of a local variable:

~~~c run
#include <stdio.h>

int *make_number(void) {
    int local = 7;
    return &local;               /* local dies when the function returns! */
}

int main(void) {
    int *p = make_number();
    printf("%d\n", *p);          /* 💥 uses a dead stack slot */
    return 0;
}
~~~

Read the compiler warning and the sanitizer report. The cure is to return the *value*, or memory from `malloc` (a later lesson).

> [!check] Check yourself
> Draw the memory for `int a = 5; int *p = &a; *p = *p + 1;`. What is `a`? What would `p + 1` point at?

@@ quiz
? What does this print?
~~~c
int x = 5;
int *p = &x;
*p = 9;
printf("%d", x);
~~~
- `5`
* `9`
- The address of `x`
- Undefined behaviour
! `p` holds the address of `x`, so `*p = 9` writes 9 into `x` itself.

? What is the most likely result of `int *p = NULL; *p = 1;`?
- `p` becomes valid
- It silently does nothing
* Undefined behaviour, in practice a segmentation fault
- A compile error
! The compiler can't know `p` is NULL at that point. At runtime the OS stops the program for touching address 0.

? In the declaration `int *p;` and the statement `*p = 3;`, what does `*` mean respectively?
- Multiply, multiply
* "pointer to" (in the declaration), "follow the pointer" (in the statement)
- "follow the pointer", "pointer to"
- Both mean "address of"
! The same symbol has two roles: part of a type in declarations, the dereference operator in expressions.

? What do `a` and `b` hold at the end?
~~~c
int a = 1, b = 2;
int *p = &a, *q = &b;
*p = *q;
*q = 7;
printf("%d %d", a, b);
~~~
- `7 7`
- `1 7`
* `2 7`
- `2 2`
! `*p = *q` copies `b`'s value (2) into `a`. Then `*q = 7` overwrites `b`.

? Given `int a[] = {10, 20, 30};` and `int *p = a;`, what is `*(p + 2)`?
- `20`
* `30`
- The address of `a[2]`
- Undefined behaviour
! Pointer arithmetic moves by whole elements, so `p + 2` points at `a[2]`.

? Why can `divmod(17, 5, &q, &r)` change `q` and `r`?
- Because `&` makes variables global
- Because C passes by reference
* It receives their addresses, so it can write through the pointers
- It can't; this would only change copies
! The function gets copies of the *addresses*, and a copy of an address still points at the original variable.

@@ task
Implement three functions that use pointers:

- `void swap(int *a, int *b)` swaps the two values (it must still work if both pointers are the same!)
- `void min_max(const int *arr, int n, int *min, int *max)` writes the smallest and largest of the first `n` elements (`n >= 1`) through the out-parameters
- `int *find_max(int *arr, int n)` returns a **pointer to** the first occurrence of the maximum element, or `NULL` if `n == 0`

@@ hints
- `swap`: `int t = *a; *a = *b; *b = t;`
- `min_max`: initialise both from `arr[0]`, then scan the rest.
- `find_max`: keep a pointer to the best element so far (`int *best = arr;`), and compare `arr[i] > *best`; return `best`.

@@ starter
void swap(int *a, int *b) {
    /* TODO */
}

void min_max(const int *arr, int n, int *min, int *max) {
    /* TODO: write results through min and max */
}

int *find_max(int *arr, int n) {
    /* TODO: return a pointer INTO the array, or NULL if n == 0 */
    return NULL;
}

@@ solution
void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

void min_max(const int *arr, int n, int *min, int *max) {
    *min = *max = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] < *min) *min = arr[i];
        if (arr[i] > *max) *max = arr[i];
    }
}

int *find_max(int *arr, int n) {
    if (n == 0) return NULL;
    int *best = arr;
    for (int i = 1; i < n; i++)
        if (arr[i] > *best) best = &arr[i];
    return best;
}

@@ tests
CASE("swap two ints") { int a = 1, b = 2; swap(&a, &b); EXPECT_INT(2, a); EXPECT_INT(1, b); }
CASE("swap(&x, &x) leaves x alone") { int a = 5; swap(&a, &a); EXPECT_INT(5, a); }
CASE("min_max basic") { int a[] = {3, -1, 9, 4}; int mn = 0, mx = 0; min_max(a, 4, &mn, &mx); EXPECT_INT(-1, mn); EXPECT_INT(9, mx); }
CASE("min_max single element") { int a[] = {7}; int mn = 0, mx = 0; min_max(a, 1, &mn, &mx); EXPECT_INT(7, mn); EXPECT_INT(7, mx); }
CASE("find_max returns a pointer into the array") {
    int a[] = {4, 8, 2, 8, 1};
    int *p = find_max(a, 5);
    if (!p) _q_fail("returned NULL for a non-empty array");
    else EXPECT_INT(1, p - a);          /* first occurrence is index 1 */
}
CASE("find_max on an empty array is NULL") { EXPECT_BOOL(1, find_max(NULL, 0) == NULL); }

@@ task2
Practise **pointer arithmetic**: walk arrays with pointers instead of indexes.

- `long long sum_range_ptr(const int *begin, const int *end)`: the sum of the elements from `begin` up to (but **not including**) `end`
- `void fill(int *a, int n, int v)`: set every element to `v`
- `int *find_value(int *a, int n, int v)`: a pointer to the first element equal to `v`, or `NULL` if there is none
- `int count_negatives(const int *a, int n)`: how many elements are negative (walk with a pointer)

@@ hints2
- `sum_range_ptr`: `for (const int *p = begin; p != end; p++) total += *p;`
- `find_value`: return `&a[i]` (or `a + i`) as soon as you find it.

@@ starter2
long long sum_range_ptr(const int *begin, const int *end) {
    /* TODO */
    return 0;
}

void fill(int *a, int n, int v) {
    /* TODO */
}

int *find_value(int *a, int n, int v) {
    /* TODO */
    return NULL;
}

int count_negatives(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution2
long long sum_range_ptr(const int *begin, const int *end) {
    long long total = 0;
    for (const int *p = begin; p != end; p++) total += *p;
    return total;
}

void fill(int *a, int n, int v) {
    for (int *p = a; p < a + n; p++) *p = v;
}

int *find_value(int *a, int n, int v) {
    for (int i = 0; i < n; i++)
        if (a[i] == v) return &a[i];
    return NULL;
}

int count_negatives(const int *a, int n) {
    int count = 0;
    for (const int *p = a; p < a + n; p++)
        if (*p < 0) count++;
    return count;
}

@@ tests2
CASE("sum_range_ptr: whole array and slices") {
    int a[] = {1, 2, 3, 4, 5};
    EXPECT_INT(15, sum_range_ptr(a, a + 5));
    EXPECT_INT(9, sum_range_ptr(a + 1, a + 4));
    EXPECT_INT(0, sum_range_ptr(a + 2, a + 2));
    EXPECT_INT(3, sum_range_ptr(a + 2, a + 3));
}
CASE("sum_range_ptr: needs a long long accumulator") { int a[] = {INT_MAX, INT_MAX}; EXPECT_INT(4294967294LL, sum_range_ptr(a, a + 2)); }
CASE("fill") { int a[5] = {1, 2, 3, 4, 5}; fill(a, 5, 7); EXPECT_ARR(a, 5, 7, 7, 7, 7, 7); int b[3] = {9, 9, 9}; fill(b, 0, 1); EXPECT_ARR(b, 3, 9, 9, 9); }
CASE("fill: only the first n") { int a[5] = {1, 2, 3, 4, 5}; fill(a, 2, 0); EXPECT_ARR(a, 5, 0, 0, 3, 4, 5); }
CASE("find_value: found, first occurrence") {
    int a[] = {5, 8, 3, 8};
    int *p = find_value(a, 4, 8);
    if (!p) _q_fail("returned NULL but 8 is present");
    else EXPECT_INT(1, p - a);
}
CASE("find_value: absent and empty") { int a[] = {1, 2, 3}; EXPECT_BOOL(1, find_value(a, 3, 99) == NULL); EXPECT_BOOL(1, find_value(NULL, 0, 1) == NULL); }
CASE("find_value lets the caller modify the element") { int a[] = {1, 2, 3}; int *p = find_value(a, 3, 2); if (p) *p = 20; EXPECT_ARR(a, 3, 1, 20, 3); }
CASE("count_negatives") { int a[] = {-1, 2, -3, 0, -5}; EXPECT_INT(3, count_negatives(a, 5)); int b[] = {1, 2}; EXPECT_INT(0, count_negatives(b, 2)); EXPECT_INT(0, count_negatives(NULL, 0)); }

@@ task3
Practise **out-parameters**, the pattern behind `int* returnSize`.

- `void sort3(int *a, int *b, int *c)`: rearrange the three variables so that `*a <= *b <= *c`
- `int partition_counts(const int *arr, int n, int pivot, int *less, int *equal, int *greater)`: count how many elements are `< pivot`, `== pivot` and `> pivot`, write the counts through the pointers, and **return `n`**
- `int longest_run(const int *arr, int n, int *start_index)`: find the longest run of **equal consecutive** values; return its length and write the index where it starts through `start_index` (the first such run if tied). For `n == 0` return `0` and set `*start_index = -1`

@@ hints3
- `sort3`: three compare-and-swap steps are enough (`a` vs `b`, `b` vs `c`, `a` vs `b` again). Write a tiny `static void swap_if_greater(int *x, int *y)` helper.
- `longest_run`: track the current run's start and length. When `arr[i] != arr[i-1]` the run ends.

@@ starter3
void sort3(int *a, int *b, int *c) {
    /* TODO */
}

int partition_counts(const int *arr, int n, int pivot, int *less, int *equal, int *greater) {
    /* TODO */
    return 0;
}

int longest_run(const int *arr, int n, int *start_index) {
    /* TODO */
    return 0;
}

@@ solution3
static void swap_if_greater(int *x, int *y) {
    if (*x > *y) { int t = *x; *x = *y; *y = t; }
}

void sort3(int *a, int *b, int *c) {
    swap_if_greater(a, b);
    swap_if_greater(b, c);
    swap_if_greater(a, b);
}

int partition_counts(const int *arr, int n, int pivot, int *less, int *equal, int *greater) {
    *less = *equal = *greater = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] < pivot) (*less)++;
        else if (arr[i] == pivot) (*equal)++;
        else (*greater)++;
    }
    return n;
}

int longest_run(const int *arr, int n, int *start_index) {
    if (n == 0) { *start_index = -1; return 0; }
    int best_len = 1, best_start = 0, cur_len = 1, cur_start = 0;
    for (int i = 1; i < n; i++) {
        if (arr[i] == arr[i - 1]) {
            cur_len++;
        } else {
            cur_len = 1;
            cur_start = i;
        }
        if (cur_len > best_len) { best_len = cur_len; best_start = cur_start; }
    }
    *start_index = best_start;
    return best_len;
}

@@ tests3
CASE("sort3: every order of three values") {
    int v[6][3] = {{1, 2, 3}, {1, 3, 2}, {2, 1, 3}, {2, 3, 1}, {3, 1, 2}, {3, 2, 1}};
    int ok = 1;
    for (int i = 0; i < 6; i++) {
        int a = v[i][0], b = v[i][1], c = v[i][2];
        sort3(&a, &b, &c);
        if (a != 1 || b != 2 || c != 3) ok = 0;
    }
    EXPECT_BOOL(1, ok);
}
CASE("sort3: duplicates and negatives") { int a = 5, b = 5, c = -1; sort3(&a, &b, &c); EXPECT_INT(-1, a); EXPECT_INT(5, b); EXPECT_INT(5, c); }
CASE("partition_counts") {
    int a[] = {5, 1, 5, 9, 2, 5, 7};
    int lo = -1, eq = -1, hi = -1;
    EXPECT_INT(7, partition_counts(a, 7, 5, &lo, &eq, &hi));
    EXPECT_INT(2, lo); EXPECT_INT(3, eq); EXPECT_INT(2, hi);
}
CASE("partition_counts: empty and no matches") {
    int lo = -1, eq = -1, hi = -1;
    EXPECT_INT(0, partition_counts(NULL, 0, 3, &lo, &eq, &hi)); EXPECT_INT(0, lo); EXPECT_INT(0, eq); EXPECT_INT(0, hi);
    int a[] = {1, 2}; partition_counts(a, 2, 10, &lo, &eq, &hi); EXPECT_INT(2, lo); EXPECT_INT(0, eq); EXPECT_INT(0, hi);
}
CASE("longest_run") {
    int a[] = {1, 1, 2, 2, 2, 3, 3};
    int start = -9;
    EXPECT_INT(3, longest_run(a, 7, &start)); EXPECT_INT(2, start);
}
CASE("longest_run: ties pick the first, and a single element") {
    int a[] = {4, 4, 7, 7}; int start = -9;
    EXPECT_INT(2, longest_run(a, 4, &start)); EXPECT_INT(0, start);
    int b[] = {9}; EXPECT_INT(1, longest_run(b, 1, &start)); EXPECT_INT(0, start);
}
CASE("longest_run: no repeats, and empty") {
    int a[] = {1, 2, 3}; int start = -9;
    EXPECT_INT(1, longest_run(a, 3, &start)); EXPECT_INT(0, start);
    EXPECT_INT(0, longest_run(NULL, 0, &start)); EXPECT_INT(-1, start);
}
CASE("longest_run: run at the very end") { int a[] = {1, 2, 2, 2}; int start = -9; EXPECT_INT(3, longest_run(a, 4, &start)); EXPECT_INT(1, start); }

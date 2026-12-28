---
id: sorting-searching
title: Sorting & Binary Search
zone: arena
emoji: 🔎
minutes: 40
summary: Simple sorts, merge sort, qsort with comparators, and a binary search template you can trust, plus binary search on the answer.
challenge: tests
challengeTitle: Simple sorts
challenge2: tests
challengeTitle2: qsort and lower_bound
challenge3: tests
challengeTitle3: Binary search puzzles
challenge4: tests
challengeTitle4: Merging
---
@@ body
## Why sorting matters

Sorted data unlocks fast algorithms: binary search, duplicate detection, two-pointer sweeps, interval merging. Many LeetCode solutions start with "sort the array first".

## Selection sort and insertion sort (O(n²))

The simplest sorts are worth knowing because they show the idea clearly.

### Selection sort: repeatedly pick the smallest

~~~c run
#include <stdio.h>

void selection_sort(int *a, int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;                                  /* find the smallest in a[i..n-1] */
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[min]) min = j;
        int t = a[i]; a[i] = a[min]; a[min] = t;      /* put it at position i */
    }
}

int main(void) {
    int a[] = {5, 2, 9, 1, 7};
    selection_sort(a, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
~~~

~~~text
  [5 2 9 1 7]   i=0: smallest of all is 1 → swap with a[0]   → [1 2 9 5 7]
  [1 2 9 5 7]   i=1: smallest of a[1..] is 2 (already there)  → [1 2 9 5 7]
  [1 2 9 5 7]   i=2: smallest of a[2..] is 5 → swap           → [1 2 5 9 7]
  [1 2 5 9 7]   i=3: smallest of a[3..] is 7 → swap           → [1 2 5 7 9]
~~~

### Insertion sort: grow a sorted prefix

~~~c run
#include <stdio.h>

void insertion_sort(int *a, int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i];                      /* take the next element... */
        int j = i - 1;
        while (j >= 0 && a[j] > key) {       /* ...shift bigger ones to the right... */
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;                      /* ...and drop it into the gap */
    }
}

int main(void) {
    int a[] = {5, 2, 9, 1, 7};
    insertion_sort(a, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
~~~

Both are O(n²) (fine for ~1,000 elements, too slow for 100,000). Insertion sort is O(n) on nearly-sorted input and is how people sort playing cards.

## Merge sort (O(n log n))

**Divide and conquer**: split the array in half, sort each half recursively, then **merge** the two sorted halves in one linear pass.

~~~c run
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* merge sorted a[lo..mid) and a[mid..hi) using the temp buffer */
static void merge(int *a, int *tmp, int lo, int mid, int hi) {
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];   /* take the smaller front element */
    while (i < mid) tmp[k++] = a[i++];                                        /* leftovers from the left half */
    while (j < hi)  tmp[k++] = a[j++];                                        /* leftovers from the right half */
    memcpy(a + lo, tmp + lo, sizeof(int) * (hi - lo));
}

static void sort_range(int *a, int *tmp, int lo, int hi) {
    if (hi - lo < 2) return;                     /* base case: 0 or 1 element is already sorted */
    int mid = lo + (hi - lo) / 2;
    sort_range(a, tmp, lo, mid);
    sort_range(a, tmp, mid, hi);
    merge(a, tmp, lo, mid, hi);
}

void merge_sort(int *a, int n) {
    int *tmp = malloc(sizeof(int) * (n > 0 ? n : 1));
    sort_range(a, tmp, 0, n);
    free(tmp);
}

int main(void) {
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    merge_sort(a, 7);
    for (int i = 0; i < 7; i++) printf("%d ", a[i]);
    printf("\n");
    return 0;
}
~~~

There are about log₂ n levels of splitting, and each level does O(n) work merging, hence **O(n log n)**. The **merge** step (combining two sorted arrays) is useful on its own (*Merge Sorted Array*, *Merge Two Sorted Lists*).

## qsort and function pointers

You rarely write a sort yourself. The standard library has `qsort`, which works on *any* type, because **you** supply a comparison function. A function name can be passed around as a **function pointer**:

~~~c run
#include <stdio.h>
#include <stdlib.h>

/* qsort passes POINTERS TO the elements, as void *. Cast, then dereference. */
int cmp_int(const void *pa, const void *pb) {
    int a = *(const int *)pa, b = *(const int *)pb;
    return (a > b) - (a < b);                 /* -1, 0 or +1, and can never overflow */
}

int main(void) {
    int v[] = {5, -2, 9, 0, 3, 3};
    int n = sizeof v / sizeof v[0];
    qsort(v, n, sizeof v[0], cmp_int);        /* (array, count, size of one element, comparator) */
    for (int i = 0; i < n; i++) printf("%d ", v[i]);
    printf("\n");
    return 0;
}
~~~

The comparator contract: return **negative** if `a` should come first, **positive** if `b` should, **zero** if equal. For descending order, flip the comparison.

### The classic comparator bug

Everyone writes `return a - b;` once:

~~~c run
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int bad_cmp(const void *pa, const void *pb) {
    return *(const int *)pa - *(const int *)pb;      /* overflows for extreme values */
}

int main(void) {
    int v[] = {INT_MAX, -1, INT_MIN, 0};
    qsort(v, 4, sizeof v[0], bad_cmp);               /* UBSan: signed integer overflow */
    for (int i = 0; i < 4; i++) printf("%d ", v[i]);
    printf("\n");
    return 0;
}
~~~

`INT_MAX - (-1)` overflows. Always use `(a > b) - (a < b)`.

### Sorting structs and strings

~~~c run
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { const char *name; int score; } Entry;

int by_score_desc_then_name(const void *pa, const void *pb) {
    const Entry *a = pa, *b = pb;                      /* void * converts implicitly in C */
    if (a->score != b->score) return (a->score < b->score) - (a->score > b->score);
    return strcmp(a->name, b->name);
}

int by_string(const void *pa, const void *pb) {
    /* the elements are `const char *`, so qsort hands us `const char **` */
    return strcmp(*(const char *const *)pa, *(const char *const *)pb);
}

int main(void) {
    Entry es[] = { {"Ada", 90}, {"Tux", 75}, {"Bob", 90}, {"Eve", 60} };
    qsort(es, 4, sizeof es[0], by_score_desc_then_name);
    for (int i = 0; i < 4; i++) printf("%-4s %d\n", es[i].name, es[i].score);

    const char *words[] = {"pear", "apple", "fig", "banana"};
    qsort(words, 4, sizeof words[0], by_string);
    for (int i = 0; i < 4; i++) printf("%s ", words[i]);
    printf("\n");
    return 0;
}
~~~

`qsort` isn't guaranteed *stable* (equal elements may swap). If order among equals matters, add the original index as a tie-breaker.

## Binary search

On a **sorted** array you can find a value by repeatedly halving the search range: compare with the middle, discard the half that can't contain the target. About **log₂ n** steps instead of n.

Binary search is famously easy to get *almost* right. Use **one template** and memorise it. The half-open version finds the first index whose value is `>= target` (the *lower bound*):

~~~c run
#include <stdio.h>

/* first index i in [0, n] with a[i] >= target; n if every element is smaller */
int lower_bound(const int *a, int n, int target) {
    int lo = 0, hi = n;                       /* the search window is [lo, hi): hi is NOT a candidate */
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;         /* NOT (lo + hi) / 2: that can overflow */
        if (a[mid] < target) lo = mid + 1;    /* mid is too small: discard it and everything to its left */
        else                 hi = mid;        /* mid might be the answer: keep it as the new boundary */
    }
    return lo;                                /* lo == hi: the boundary */
}

int main(void) {
    int a[] = {1, 3, 3, 5, 9};
    printf("lower_bound(3)  = %d\n", lower_bound(a, 5, 3));     /* 1: the first 3 */
    printf("lower_bound(4)  = %d\n", lower_bound(a, 5, 4));     /* 3: where 4 would be inserted */
    printf("lower_bound(10) = %d\n", lower_bound(a, 5, 10));    /* 5: past the end */

    int i = lower_bound(a, 5, 5);
    printf("5 %s\n", (i < 5 && a[i] == 5) ? "found" : "not found");   /* exact-match check */
    return 0;
}
~~~

Why it works: the invariant is "everything left of `lo` is `< target`, everything from `hi` onward is `>= target`". The window shrinks every iteration, so it ends, and when `lo == hi` that's the boundary.

Draw it: for `{1,3,3,5,9}` and target 4: `lo=0,hi=5` → mid=2 (3<4) lo=3 → mid=4 (9≥4) hi=4 → mid=3 (5≥4) hi=3 → stop at 3.

> [!tip] Binary search on the answer
> Any problem of the form *"find the smallest x such that `ok(x)` is true"*, where `ok` flips from false to true exactly once, is a binary search, even with no array. Integer square root, "ship packages in D days", "Koko eating bananas": the same loop with `ok(mid)` in place of `a[mid] >= target`.

~~~c run
#include <stdio.h>

/* floor(sqrt(x)) with no floating point: the smallest y with y*y > x, minus one */
long long isqrt(long long x) {
    long long lo = 0, hi = x + 1;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid > x) hi = mid;
        else               lo = mid + 1;
    }
    return lo - 1;
}

int main(void) {
    printf("isqrt(99) = %lld, isqrt(100) = %lld, isqrt(2147395600) = %lld\n", isqrt(99), isqrt(100), isqrt(2147395600LL));
    return 0;
}
~~~

> [!leet] Where this shows up
> *Binary Search*, *Search in Rotated Sorted Array*, *Merge Intervals* (sort by start), *Contains Duplicate* (sort), *3Sum* (sort + two pointers), *Kth Largest Element*. "Sorted" in the statement is a giant hint for binary search.

@@ quiz
? What does a `qsort` comparator receive as its two arguments?
- The two element values
* Pointers to the two elements (as `const void *`)
- The indexes of the two elements
- Pointers to the whole array
! You cast back to the real type and dereference: `*(const int *)pa`. For an array of strings the elements are `const char *`, so you receive `const char **`.

? Why is `return *a - *b;` a bad `int` comparator?
- It sorts in descending order
* The subtraction can overflow (undefined behaviour) for large-magnitude values
- It is too slow
- It does not compile
! `(a > b) - (a < b)` has the same meaning without arithmetic overflow.

? In `int mid = lo + (hi - lo) / 2;`, why not `(lo + hi) / 2`?
- It is slower
* `lo + hi` can overflow `int` when the indexes are large
- It rounds the wrong way
- No reason; both are identical
! A famous bug sat in a standard library's binary search for nearly a decade because of this.

? What does `lower_bound(a, n, target)` return when every element is smaller than `target`?
- `-1`
- `0`
* `n`
- Undefined behaviour
! The boundary lies at the end. That's why callers must check `i < n` before reading `a[i]`.

? After the first pass of selection sort on `{5, 2, 9, 1, 7}`, what is the array?
- `{2, 5, 9, 1, 7}`
- `{1, 2, 5, 7, 9}`
* `{1, 2, 9, 5, 7}`
- `{5, 2, 9, 1, 7}`
! The smallest element (1) is swapped with `a[0]` (5): `{1, 2, 9, 5, 7}`.

? Which sort has complexity O(n log n) even in the worst case?
- Selection sort
- Insertion sort
* Merge sort
- Bubble sort
! Merge sort always splits in half (log n levels) and merges in linear time per level.

@@ task
Implement three O(n²) building blocks (n is at most a couple of thousand in the tests):

- `void selection_sort(int *a, int n)`: sort ascending in place
- `void insertion_sort(int *a, int n)`: sort ascending in place (shift elements, don't swap each pair)
- `long long count_inversions_naive(const int *a, int n)`: the number of pairs `i < j` with `a[i] > a[j]` (how "unsorted" the array is; 0 means sorted)

@@ hints
- Selection sort: find the index of the minimum in `a[i..n-1]`, then swap it with `a[i]`.
- Insertion sort: keep `a[0..i-1]` sorted; shift bigger elements one step right and insert `a[i]` in the gap.
- `count_inversions_naive`: a double loop with `j` starting at `i + 1`.

@@ starter
void selection_sort(int *a, int n) {
    /* TODO */
}

void insertion_sort(int *a, int n) {
    /* TODO */
}

long long count_inversions_naive(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution
void selection_sort(int *a, int n) {
    for (int i = 0; i < n - 1; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
        int t = a[i]; a[i] = a[min]; a[min] = t;
    }
}

void insertion_sort(int *a, int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}

long long count_inversions_naive(const int *a, int n) {
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] > a[j]) count++;
    return count;
}

@@ tests
CASE("selection_sort: basics") { int a[] = {5, 2, 9, 1, 7}; selection_sort(a, 5); EXPECT_ARR(a, 5, 1, 2, 5, 7, 9); int b[] = {3, 3, 1, 3}; selection_sort(b, 4); EXPECT_ARR(b, 4, 1, 3, 3, 3); }
CASE("selection_sort: edge cases") { int a[] = {1}; selection_sort(a, 1); EXPECT_ARR(a, 1, 1); selection_sort(NULL, 0); int b[] = {9, -9}; selection_sort(b, 2); EXPECT_ARR(b, 2, -9, 9); }
CASE("insertion_sort: basics") { int a[] = {5, 2, 9, 1, 7}; insertion_sort(a, 5); EXPECT_ARR(a, 5, 1, 2, 5, 7, 9); int b[] = {4, 3, 2, 1}; insertion_sort(b, 4); EXPECT_ARR(b, 4, 1, 2, 3, 4); }
CASE("insertion_sort: sorted and equal inputs") { int a[] = {1, 2, 3}; insertion_sort(a, 3); EXPECT_ARR(a, 3, 1, 2, 3); int b[] = {2, 2, 2}; insertion_sort(b, 3); EXPECT_ARR(b, 3, 2, 2, 2); insertion_sort(NULL, 0); }
CASE("both sorts: 2000 pseudo-random values give identical sorted output") {
    int n = 2000; int *a = malloc(sizeof(int) * n), *b = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = b[i] = (int)(((long long)i * 7919 + 13) % 2003) - 1000;
    selection_sort(a, n); insertion_sort(b, n);
    int ok = 1;
    for (int i = 1; i < n; i++) if (a[i - 1] > a[i] || b[i - 1] > b[i] || a[i] != b[i]) ok = 0;
    EXPECT_BOOL(1, ok);
    free(a); free(b);
}
CASE("count_inversions_naive") { int a[] = {2, 4, 1, 3, 5}; EXPECT_INT(3, count_inversions_naive(a, 5)); int b[] = {1, 2, 3}; EXPECT_INT(0, count_inversions_naive(b, 3)); int c[] = {3, 2, 1}; EXPECT_INT(3, count_inversions_naive(c, 3)); EXPECT_INT(0, count_inversions_naive(NULL, 0)); }
CASE("count_inversions_naive: equal values are not inversions") { int a[] = {2, 2, 2}; EXPECT_INT(0, count_inversions_naive(a, 3)); int b[] = {5, 5, 1}; EXPECT_INT(2, count_inversions_naive(b, 3)); }

@@ task2
Implement three functions (the sorted array is ascending):

- `int lower_bound(const int *a, int n, int target)`: the first index `i` with `a[i] >= target`, or `n` if none
- `void sort_desc(int *a, int n)`: sort **descending** using `qsort` with a comparator that cannot overflow
- `int count_in_range(const int *sorted, int n, int lo, int hi)`: how many elements `x` satisfy `lo <= x <= hi` (0 if `lo > hi`), in O(log n) using binary search. Beware `hi + 1` when `hi == INT_MAX`!

@@ hints2
- Copy the half-open template from the lesson. Inputs go up to `INT_MAX`, so use `lo + (hi - lo) / 2`.
- `sort_desc`: the comparator returns `(a < b) - (a > b)`.
- `count_in_range` = *(first index with value > hi)* − *(first index with value >= lo)*. Write a second binary search for "first index `> target`" (the `<` becomes `<=` in the template).

@@ starter2
int lower_bound(const int *a, int n, int target) {
    /* TODO */
    return 0;
}

void sort_desc(int *a, int n) {
    /* TODO: use qsort */
}

int count_in_range(const int *sorted, int n, int lo, int hi) {
    /* TODO */
    return 0;
}

@@ solution2
int lower_bound(const int *a, int n, int target) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

static int cmp_desc(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a < b) - (a > b);
}

void sort_desc(int *a, int n) {
    qsort(a, n, sizeof *a, cmp_desc);
}

static int upper_bound(const int *a, int n, int target) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int count_in_range(const int *sorted, int n, int lo, int hi) {
    if (lo > hi) return 0;
    return upper_bound(sorted, n, hi) - lower_bound(sorted, n, lo);
}

@@ tests2
CASE("lower_bound: found, between, below, above") {
    int a[] = {1, 3, 3, 5, 9};
    EXPECT_INT(1, lower_bound(a, 5, 3));
    EXPECT_INT(3, lower_bound(a, 5, 4));
    EXPECT_INT(0, lower_bound(a, 5, 0));
    EXPECT_INT(5, lower_bound(a, 5, 10));
}
CASE("lower_bound: empty and single element") {
    EXPECT_INT(0, lower_bound(NULL, 0, 5));
    int a[] = {4};
    EXPECT_INT(0, lower_bound(a, 1, 4));
    EXPECT_INT(1, lower_bound(a, 1, 5));
}
CASE("lower_bound: extreme values") {
    int a[] = {INT_MIN, -1, 0, INT_MAX - 1, INT_MAX};
    EXPECT_INT(4, lower_bound(a, 5, INT_MAX));
    EXPECT_INT(0, lower_bound(a, 5, INT_MIN));
}
CASE("lower_bound: 100000 elements") {
    int *a = malloc(sizeof(int) * 100000);
    for (int i = 0; i < 100000; i++) a[i] = i * 2;
    EXPECT_INT(50000, lower_bound(a, 100000, 100000));
    EXPECT_INT(50001, lower_bound(a, 100000, 100001));
    EXPECT_INT(100000, lower_bound(a, 100000, 200000));
    free(a);
}
CASE("sort_desc") { int a[] = {3, -1, 4, 1, 5, 9, 2, 6}; sort_desc(a, 8); EXPECT_ARR(a, 8, 9, 6, 5, 4, 3, 2, 1, -1); }
CASE("sort_desc: extreme values (comparator overflow trap)") { int a[] = {INT_MAX, INT_MIN, 0, -1, 1}; sort_desc(a, 5); EXPECT_ARR(a, 5, INT_MAX, 1, 0, -1, INT_MIN); }
CASE("sort_desc: duplicates and single") { int a[] = {2, 2, 1, 2}; sort_desc(a, 4); EXPECT_ARR(a, 4, 2, 2, 2, 1); int b[] = {7}; sort_desc(b, 1); EXPECT_ARR(b, 1, 7); }
CASE("count_in_range") {
    int a[] = {1, 3, 3, 5, 9, 9, 12};
    EXPECT_INT(3, count_in_range(a, 7, 3, 5));
    EXPECT_INT(2, count_in_range(a, 7, 9, 9));
    EXPECT_INT(0, count_in_range(a, 7, 6, 8));
    EXPECT_INT(7, count_in_range(a, 7, 0, 100));
    EXPECT_INT(0, count_in_range(a, 7, 5, 3));
}
CASE("count_in_range: hi == INT_MAX must not overflow") {
    int a[] = {INT_MIN, -1, 0, INT_MAX - 1, INT_MAX};
    EXPECT_INT(3, count_in_range(a, 5, 0, INT_MAX));
    EXPECT_INT(5, count_in_range(a, 5, INT_MIN, INT_MAX));
}

@@ task3
Three classic binary-search problems:

- `int my_sqrt(int x)`: the integer square root, `floor(sqrt(x))`, for `0 <= x <= INT_MAX`, **without** `sqrt()` (binary search on the answer; `mid * mid` can overflow `int`, so use `long long`)
- `int search_insert(const int *a, int n, int target)`: the index where `target` is found, or where it would be inserted to keep the array sorted (the array has distinct values)
- `int find_min_rotated(const int *a, int n)`: the minimum of a sorted array that was **rotated** (e.g. `[4,5,6,7,0,1,2]` → `0`); all values distinct, `n >= 1`. O(log n)

@@ hints3
- `my_sqrt`: search for the largest `y` with `y * y <= x`. Use `lo = 0`, `hi = x`.
- `search_insert` is exactly `lower_bound`.
- `find_min_rotated`: compare `a[mid]` with `a[hi]`. If `a[mid] > a[hi]` the minimum is to the right of `mid`; otherwise it is at `mid` or to its left.

@@ starter3
int my_sqrt(int x) {
    /* TODO */
    return 0;
}

int search_insert(const int *a, int n, int target) {
    /* TODO */
    return 0;
}

int find_min_rotated(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution3
int my_sqrt(int x) {
    long long lo = 0, hi = x, ans = 0;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid <= x) { ans = mid; lo = mid + 1; }
        else hi = mid - 1;
    }
    return (int)ans;
}

int search_insert(const int *a, int n, int target) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int find_min_rotated(const int *a, int n) {
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;
        else hi = mid;
    }
    return a[lo];
}

@@ tests3
CASE("my_sqrt: small") { EXPECT_INT(0, my_sqrt(0)); EXPECT_INT(1, my_sqrt(1)); EXPECT_INT(2, my_sqrt(8)); EXPECT_INT(3, my_sqrt(9)); EXPECT_INT(9, my_sqrt(99)); EXPECT_INT(10, my_sqrt(100)); }
CASE("my_sqrt: large values must not overflow") { EXPECT_INT(46340, my_sqrt(INT_MAX)); EXPECT_INT(46340, my_sqrt(2147395600)); EXPECT_INT(46339, my_sqrt(2147395599)); EXPECT_INT(1000, my_sqrt(1000000)); }
CASE("search_insert: found, between, ends") { int a[] = {1, 3, 5, 6}; EXPECT_INT(2, search_insert(a, 4, 5)); EXPECT_INT(1, search_insert(a, 4, 2)); EXPECT_INT(4, search_insert(a, 4, 7)); EXPECT_INT(0, search_insert(a, 4, 0)); }
CASE("search_insert: empty and single") { EXPECT_INT(0, search_insert(NULL, 0, 5)); int a[] = {3}; EXPECT_INT(0, search_insert(a, 1, 3)); EXPECT_INT(1, search_insert(a, 1, 4)); }
CASE("find_min_rotated: examples") { int a[] = {4, 5, 6, 7, 0, 1, 2}; EXPECT_INT(0, find_min_rotated(a, 7)); int b[] = {3, 4, 5, 1, 2}; EXPECT_INT(1, find_min_rotated(b, 5)); int c[] = {11, 13, 15, 17}; EXPECT_INT(11, find_min_rotated(c, 4)); }
CASE("find_min_rotated: tiny arrays") { int a[] = {5}; EXPECT_INT(5, find_min_rotated(a, 1)); int b[] = {2, 1}; EXPECT_INT(1, find_min_rotated(b, 2)); int c[] = {1, 2}; EXPECT_INT(1, find_min_rotated(c, 2)); }
CASE("find_min_rotated: 100000 elements rotated by 61234") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = (i + 61234) % n; EXPECT_INT(0, find_min_rotated(a, n)); free(a); }

@@ task4
Merging is the heart of merge sort and of several LeetCode problems:

- `void merge_sorted(const int *a, int na, const int *b, int nb, int *out)`: merge two ascending arrays into `out` (which has room for `na + nb` elements); keep it **stable** (on ties take from `a` first)
- `void merge_sort(int *a, int n)`: sort in place by splitting in half, sorting each half recursively and merging (you may allocate a temporary buffer)

@@ hints4
- `merge_sorted`: three indexes `i`, `j`, `k`. While both inputs have elements, copy the smaller front element (use `<=` for stability), then copy whatever remains.
- `merge_sort`: base case `n < 2`. Otherwise sort the left half (`a`, `n/2` elements) and the right half (`a + n/2`, `n - n/2` elements), then merge them through a temporary array and copy back.

@@ starter4
void merge_sorted(const int *a, int na, const int *b, int nb, int *out) {
    /* TODO */
}

void merge_sort(int *a, int n) {
    /* TODO */
}

@@ solution4
void merge_sorted(const int *a, int na, const int *b, int nb, int *out) {
    int i = 0, j = 0, k = 0;
    while (i < na && j < nb) out[k++] = (a[i] <= b[j]) ? a[i++] : b[j++];
    while (i < na) out[k++] = a[i++];
    while (j < nb) out[k++] = b[j++];
}

void merge_sort(int *a, int n) {
    if (n < 2) return;
    int half = n / 2;
    merge_sort(a, half);
    merge_sort(a + half, n - half);
    int *tmp = malloc(sizeof(int) * n);
    merge_sorted(a, half, a + half, n - half, tmp);
    memcpy(a, tmp, sizeof(int) * n);
    free(tmp);
}

@@ tests4
CASE("merge_sorted: interleaved") { int a[] = {1, 4, 7}, b[] = {2, 3, 9, 10}; int out[7]; merge_sorted(a, 3, b, 4, out); EXPECT_ARR(out, 7, 1, 2, 3, 4, 7, 9, 10); }
CASE("merge_sorted: one side empty or one entirely first") { int a[] = {1, 2}, b[] = {5, 6}; int out[4]; merge_sorted(a, 2, b, 2, out); EXPECT_ARR(out, 4, 1, 2, 5, 6); merge_sorted(b, 2, a, 2, out); EXPECT_ARR(out, 4, 1, 2, 5, 6); int c[2]; merge_sorted(a, 2, NULL, 0, c); EXPECT_ARR(c, 2, 1, 2); merge_sorted(NULL, 0, b, 2, c); EXPECT_ARR(c, 2, 5, 6); }
CASE("merge_sorted: duplicates") { int a[] = {1, 1, 3}, b[] = {1, 3, 3}; int out[6]; merge_sorted(a, 3, b, 3, out); EXPECT_ARR(out, 6, 1, 1, 1, 3, 3, 3); }
CASE("merge_sort: basics") { int a[] = {38, 27, 43, 3, 9, 82, 10}; merge_sort(a, 7); EXPECT_ARR(a, 7, 3, 9, 10, 27, 38, 43, 82); }
CASE("merge_sort: edge cases") { int a[] = {1}; merge_sort(a, 1); EXPECT_ARR(a, 1, 1); merge_sort(NULL, 0); int b[] = {2, 1}; merge_sort(b, 2); EXPECT_ARR(b, 2, 1, 2); int c[] = {5, 5, 5}; merge_sort(c, 3); EXPECT_ARR(c, 3, 5, 5, 5); }
CASE("merge_sort: 100000 elements") {
    int n = 100000; int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = (int)(((long long)i * 7919) % 100003) - 50000;
    merge_sort(a, n);
    int ok = 1;
    for (int i = 1; i < n; i++) if (a[i - 1] > a[i]) ok = 0;
    EXPECT_BOOL(1, ok);
    free(a);
}

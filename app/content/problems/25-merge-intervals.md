---
id: merge-intervals
num: 56
title: Merge Intervals
difficulty: Medium
pattern: intervals
tags: array, sorting, intervals, malloc-2d
---
@@ description
Given an array of `intervals` where `intervals[i] = [start_i, end_i]`, **merge all overlapping intervals** and return an array of the non-overlapping intervals that cover all the input intervals.

**Example 1**
~~~text
Input:  intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]       // [1,3] and [2,6] overlap → [1,6]
~~~

**Example 2:** `[[1,4],[4,5]]` → `[[1,5]]` (touching intervals count as overlapping).

**Constraints:** `1 <= intervalsSize <= 10^4` (tests also use 50,000); each interval has exactly 2 numbers, `0 <= start <= end <= 10^4` (larger in the tests).

> [!note] The C signature
> `int** merge(int** intervals, int intervalsSize, int* intervalsColSize, int* returnSize, int** returnColumnSizes)`
> `intervals` is an array of `intervalsSize` pointers, each to an `int[2]`. Return a `malloc`'d array of `malloc`'d rows, set `*returnSize`, and `*returnColumnSizes` to a `malloc`'d array of row lengths (all 2).

@@ hints
- **Sort** the intervals by start. Overlapping intervals then become neighbours.
- Sweep through: if the next interval's start is `<=` the current merged end, **extend** the end with `max(end, next.end)`. Otherwise, begin a new merged interval.
- Sorting an `int**` with `qsort` sorts the **row pointers**. The comparator receives `int **` (pointers to the pointers).

@@ starter
/**
 * Return an array of arrays of size *returnSize.
 * The sizes of the arrays are returned as *returnColumnSizes array.
 * Note: Both returned array and *columnSizes array must be malloced, assume caller calls free().
 */
int** merge(int** intervals, int intervalsSize, int* intervalsColSize, int* returnSize, int** returnColumnSizes) {
    *returnSize = 0;
    *returnColumnSizes = NULL;
    return NULL;
}

@@ solution
static int cmp_start(const void *a, const void *b) {
    const int *x = *(const int *const *)a;      /* each element is an int*, so we receive int** */
    const int *y = *(const int *const *)b;
    return (x[0] > y[0]) - (x[0] < y[0]);
}

int** merge(int** intervals, int intervalsSize, int* intervalsColSize, int* returnSize, int** returnColumnSizes) {
    int **res = malloc(sizeof(int *) * (intervalsSize > 0 ? intervalsSize : 1));
    int *cols = malloc(sizeof(int) * (intervalsSize > 0 ? intervalsSize : 1));
    int cnt = 0;

    qsort(intervals, intervalsSize, sizeof(int *), cmp_start);

    for (int i = 0; i < intervalsSize; i++) {
        if (cnt > 0 && intervals[i][0] <= res[cnt - 1][1]) {
            if (intervals[i][1] > res[cnt - 1][1]) res[cnt - 1][1] = intervals[i][1];   /* extend */
        } else {
            int *iv = malloc(sizeof(int) * 2);
            iv[0] = intervals[i][0];
            iv[1] = intervals[i][1];
            res[cnt] = iv;
            cols[cnt] = 2;
            cnt++;
        }
    }
    *returnSize = cnt;
    *returnColumnSizes = cols;
    return res;
}

@@ helpers
/* build an int** (array of int[2] rows) plus the column-size array, from a flat list of pairs */
static int **mk(const int *flat, int n, int **colSizes) {
    int **p = malloc(sizeof(int *) * (n ? n : 1));
    *colSizes = malloc(sizeof(int) * (n ? n : 1));
    for (int i = 0; i < n; i++) {
        p[i] = malloc(sizeof(int) * 2);
        p[i][0] = flat[2 * i];
        p[i][1] = flat[2 * i + 1];
        (*colSizes)[i] = 2;
    }
    return p;
}

@@ tests
CASE("example 1") {
    int f[] = {1, 3, 2, 6, 8, 10, 15, 18}; int *cs; int **iv = mk(f, 4, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 4, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 1, 6, ROW, 8, 10, ROW, 15, 18, ROW);
}
CASE("example 2: touching intervals merge") {
    int f[] = {1, 4, 4, 5}; int *cs; int **iv = mk(f, 2, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 2, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 1, 5, ROW);
}
CASE("unsorted input") {
    int f[] = {8, 10, 1, 3, 15, 18, 2, 6}; int *cs; int **iv = mk(f, 4, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 4, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 1, 6, ROW, 8, 10, ROW, 15, 18, ROW);
}
CASE("one interval contained inside another") {
    int f[] = {1, 10, 2, 3, 4, 5}; int *cs; int **iv = mk(f, 3, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 3, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 1, 10, ROW);
}
CASE("single interval") {
    int f[] = {5, 7}; int *cs; int **iv = mk(f, 1, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 1, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 5, 7, ROW);
}
CASE("zero-length intervals sort before others") {
    int f[] = {1, 4, 0, 0}; int *cs; int **iv = mk(f, 2, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, 2, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 0, 0, ROW, 1, 4, ROW);
}
CASE("50000 disjoint intervals stay separate") {
    int n = 50000; int *f = malloc(sizeof(int) * 2 * n);
    for (int i = 0; i < n; i++) { f[2 * i] = 2 * i; f[2 * i + 1] = 2 * i + 1; }
    int *cs; int **iv = mk(f, n, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, n, cs, &rs, &rc);
    EXPECT_INT(n, rs);
    EXPECT_INT(0, r[0][0]); EXPECT_INT(2 * n - 1, r[n - 1][1]);
}
CASE("50000 overlapping intervals given in reverse order collapse to one") {
    int n = 50000; int *f = malloc(sizeof(int) * 2 * n);
    for (int i = 0; i < n; i++) { int k = n - 1 - i; f[2 * i] = k; f[2 * i + 1] = k + 2; }
    int *cs; int **iv = mk(f, n, &cs);
    int rs = -1; int *rc = NULL; int **r = merge(iv, n, cs, &rs, &rc);
    EXPECT_ROWS_EXACT(r, rs, rc, 0, n + 1, ROW);
}

@@ approach
### Sort by start, then one sweep
After sorting by start, any interval that overlaps the *current merged block* must start at or before that block's end. So keep the last merged interval and either **extend** its end (`max`) or **start a new one**.

~~~text
 sorted:  [1,3] [2,6] [8,10] [15,18]
 [1,3] → current
 [2,6]: 2 <= 3 → extend end to max(3,6)=6   → [1,6]
 [8,10]: 8 > 6 → new block
 [15,18]: 15 > 10 → new block
~~~

**Time:** O(n log n) for the sort + O(n) sweep. **Space:** O(n) for the output.

### Sorting an `int**` with qsort
The array holds *pointers to rows*, so `qsort` hands your comparator **pointers to those pointers**: `const int *const *`. Dereference once to get the row (`int[2]`), then compare `row[0]`. This `void* → T* → T` unwrapping is the standard `qsort` dance for arrays of pointers (it showed up in sorting strings too).

### Pitfalls
- Use `<=` for the overlap test; `[1,4]` and `[4,5]` share the point 4 and must merge.
- Take the `max` of the two ends: a later interval can sit *inside* the current block (`[1,10]` then `[2,3]`).
- Don't alias input rows into the output while also mutating them unless you mean to. This solution copies each starting row into a fresh `malloc`'d one.
- Allocation size for the result: at most `intervalsSize` rows, so allocate that upfront; no `realloc` dance needed.

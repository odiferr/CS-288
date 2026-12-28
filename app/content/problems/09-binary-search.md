---
id: binary-search
num: 704
title: Binary Search
difficulty: Easy
pattern: binary-search
tags: array, binary-search
---
@@ description
Given a **sorted** (ascending) array of distinct integers `nums` and an integer `target`, return the index of `target` if it exists, otherwise `-1`.

You must write an algorithm with **O(log n)** runtime.

**Example 1**
~~~text
Input:  nums = [-1,0,3,5,9,12], target = 9
Output: 4
~~~

**Example 2**
~~~text
Input:  nums = [-1,0,3,5,9,12], target = 2
Output: -1
~~~

**Constraints:** `1 <= numsSize <= 10^4`, values in `[-10^4, 10^4]`, all distinct and sorted ascending.

> [!tip] You've seen this
> The Sorting & Binary Search lesson built `lower_bound`. You can reuse it: find the first index `>= target` and check that it matches. Or write the classic `lo <= hi` exact-match loop.

@@ hints
- Keep a window `[lo, hi]`. Compare `nums[mid]` to `target`, and throw away the half that can't contain it.
- `int mid = lo + (hi - lo) / 2;` never overflows.
- With an inclusive window (`hi = n - 1`) the loop condition is `lo <= hi`; and you move with `mid + 1` / `mid - 1`.

@@ starter
int search(int* nums, int numsSize, int target) {
    return -1;
}

@@ solution
int search(int* nums, int numsSize, int target) {
    int lo = 0, hi = numsSize - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

@@ tests
CASE("example 1: found at index 4") { int a[] = {-1, 0, 3, 5, 9, 12}; EXPECT_INT(4, search(a, 6, 9)); }
CASE("example 2: not found") { int a[] = {-1, 0, 3, 5, 9, 12}; EXPECT_INT(-1, search(a, 6, 2)); }
CASE("single element: hit and miss") { int a[] = {5}; EXPECT_INT(0, search(a, 1, 5)); EXPECT_INT(-1, search(a, 1, 4)); }
CASE("first and last elements") { int a[] = {-1, 0, 3, 5, 9, 12}; EXPECT_INT(0, search(a, 6, -1)); EXPECT_INT(5, search(a, 6, 12)); }
CASE("below the range and above the range") { int a[] = {2, 4, 6, 8}; EXPECT_INT(-1, search(a, 4, 1)); EXPECT_INT(-1, search(a, 4, 9)); }
CASE("two elements") { int a[] = {1, 3}; EXPECT_INT(1, search(a, 2, 3)); EXPECT_INT(0, search(a, 2, 1)); EXPECT_INT(-1, search(a, 2, 2)); }
CASE("extreme values") { int a[] = {INT_MIN, -5, 0, 7, INT_MAX}; EXPECT_INT(4, search(a, 5, INT_MAX)); EXPECT_INT(0, search(a, 5, INT_MIN)); }
CASE("100000 elements: every 1000th target") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = i * 2;
    int ok = 1;
    for (int i = 0; i < n; i += 1000) if (search(a, n, i * 2) != i) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_INT(-1, search(a, n, 99999));
    free(a);
}

@@ approach
### Halve the search space
Each iteration compares the middle element and discards half the window, so at most ⌈log₂ n⌉ + 1 iterations: **O(log n)** time, **O(1)** space.

### Two equivalent templates
| | Inclusive `[lo, hi]` (this solution) | Half-open `[lo, hi)` (from the lesson) |
|---|---|---|
| init | `hi = n - 1` | `hi = n` |
| loop | `while (lo <= hi)` | `while (lo < hi)` |
| move | `hi = mid - 1` | `hi = mid` |

Pick **one** and use it everywhere. Mixing them is how infinite loops and off-by-ones happen.

### C notes
- Always write `lo + (hi - lo) / 2`. For `numsSize` near 2³⁰, `(lo + hi) / 2` overflows `int`: a bug that sat in the JDK for nine years.
- On an empty array, `hi = -1` and the loop doesn't run, so `-1` comes back for free. (LeetCode promises `n >= 1`, but defensive code is cheap.)

---
id: contains-duplicate
num: 217
title: Contains Duplicate
difficulty: Easy
pattern: arrays-hashing
tags: array, sorting, hash-table
---
@@ description
Given an integer array `nums`, return `true` if any value appears **at least twice**, and `false` if every element is distinct.

**Example 1**
~~~text
Input:  nums = [1,2,3,1]
Output: true
~~~

**Example 2**
~~~text
Input:  nums = [1,2,3,4]
Output: false
~~~

**Constraints:** `1 <= numsSize <= 10^5`, `-10^9 <= nums[i] <= 10^9`.

> [!note] Time limit
> The tests include 100,000 elements, so the O(n²) double loop will time out. Think sort-then-scan or a hash set.

@@ hints
- Two equal values end up **next to each other** after sorting.
- `qsort` is in `<stdlib.h>`. Remember the comparator must not overflow (`a - b` is a trap with 10⁹ values... and with `INT_MIN`).
- Sorting mutates the array. That is fine on LeetCode, but you can also sort a copy.

@@ starter
bool containsDuplicate(int* nums, int numsSize) {
    return false;
}

@@ solution
static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

bool containsDuplicate(int* nums, int numsSize) {
    int *copy = malloc(sizeof(int) * numsSize);
    memcpy(copy, nums, sizeof(int) * numsSize);
    qsort(copy, numsSize, sizeof(int), cmp_int);
    bool dup = false;
    for (int i = 1; i < numsSize; i++) {
        if (copy[i] == copy[i - 1]) { dup = true; break; }
    }
    free(copy);
    return dup;
}

@@ tests
CASE("example 1: [1,2,3,1]") { int a[] = {1, 2, 3, 1}; EXPECT_BOOL(1, containsDuplicate(a, 4)); }
CASE("example 2: [1,2,3,4]") { int a[] = {1, 2, 3, 4}; EXPECT_BOOL(0, containsDuplicate(a, 4)); }
CASE("many duplicates") { int a[] = {1, 1, 1, 3, 3, 4, 3, 2, 4, 2}; EXPECT_BOOL(1, containsDuplicate(a, 10)); }
CASE("single element") { int a[] = {7}; EXPECT_BOOL(0, containsDuplicate(a, 1)); }
CASE("extreme values") { int a[] = {INT_MIN, INT_MAX, 0, INT_MIN}; EXPECT_BOOL(1, containsDuplicate(a, 4)); int b[] = {INT_MIN, INT_MAX, 0, -1}; EXPECT_BOOL(0, containsDuplicate(b, 4)); }
CASE("100000 distinct numbers, then one duplicate at the far end") {
    int *a = malloc(sizeof(int) * 100000);
    for (int i = 0; i < 100000; i++) a[i] = i * 3 - 150000;
    EXPECT_BOOL(0, containsDuplicate(a, 100000));
    a[99999] = a[0];
    EXPECT_BOOL(1, containsDuplicate(a, 100000));
    free(a);
}

@@ approach
### Three ways
| Approach | Time | Space |
|---|---|---|
| Two nested loops | O(n²) | O(1): **too slow here** |
| **Sort, then compare neighbours** | O(n log n) | O(1) extra (or O(n) if you copy) |
| Hash set (build your own, see Hash Tables lesson) | O(n) | O(n) |

The sort-based version is short, robust and needs no custom data structure. That's usually the right trade-off in C.

### C notes
- `qsort` needs a comparator; write `(x > y) - (x < y)`, never `x - y` (overflow with values like `INT_MIN`).
- Copying with `memcpy` keeps the caller's array unchanged. LeetCode doesn't mind either way.

---
id: search-in-rotated-sorted-array
num: 33
title: Search in Rotated Sorted Array
difficulty: Medium
pattern: binary-search
tags: array, binary-search
---
@@ description
An ascending array of **distinct** integers was **rotated** at some unknown pivot, e.g. `[0,1,2,4,5,6,7]` became `[4,5,6,7,0,1,2]`.

Given the rotated array `nums` and an integer `target`, return the index of `target` or `-1` if it is not present. You must achieve **O(log n)** runtime.

**Example 1:** `nums = [4,5,6,7,0,1,2], target = 0` → `4`
**Example 2:** `nums = [4,5,6,7,0,1,2], target = 3` → `-1`
**Example 3:** `nums = [1], target = 0` → `-1`

**Constraints:** `1 <= numsSize <= 5000`, all values unique, `-10^4 <= nums[i], target <= 10^4`.

@@ hints
- After splitting at `mid`, **at least one half is always sorted**. Detect which with `nums[lo] <= nums[mid]`.
- If the sorted half contains `target` (check its two endpoints), search there. Otherwise search the other half.
- Use `<=` in the comparison `nums[lo] <= nums[mid]`: with two elements, `lo == mid`.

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

        if (nums[lo] <= nums[mid]) {                         /* left half [lo..mid] is sorted */
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                             /* right half [mid..hi] is sorted */
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

@@ tests
CASE("example 1: target 0 is at index 4") { int a[] = {4, 5, 6, 7, 0, 1, 2}; EXPECT_INT(4, search(a, 7, 0)); }
CASE("example 2: target 3 is missing") { int a[] = {4, 5, 6, 7, 0, 1, 2}; EXPECT_INT(-1, search(a, 7, 3)); }
CASE("example 3: single element, miss") { int a[] = {1}; EXPECT_INT(-1, search(a, 1, 0)); EXPECT_INT(0, search(a, 1, 1)); }
CASE("every element of the rotated array is found") {
    int a[] = {4, 5, 6, 7, 0, 1, 2};
    int ok = 1;
    for (int i = 0; i < 7; i++) if (search(a, 7, a[i]) != i) ok = 0;
    EXPECT_BOOL(1, ok);
}
CASE("two elements rotated") { int a[] = {3, 1}; EXPECT_INT(1, search(a, 2, 1)); EXPECT_INT(0, search(a, 2, 3)); int b[] = {5, 1, 3}; EXPECT_INT(0, search(b, 3, 5)); }
CASE("not rotated at all") { int a[] = {1, 3, 5, 7}; EXPECT_INT(3, search(a, 4, 7)); EXPECT_INT(0, search(a, 4, 1)); EXPECT_INT(-1, search(a, 4, 4)); }
CASE("rotated so the pivot is near the end") { int a[] = {2, 3, 4, 5, 6, 7, 8, 9, 1}; EXPECT_INT(8, search(a, 9, 1)); EXPECT_INT(0, search(a, 9, 2)); }
CASE("100000 elements rotated by 37") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = (i + 37) % n;
    int ok = 1;
    for (int v = 0; v < n; v += 997) if (search(a, n, v) != (v - 37 + n) % n) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_INT(-1, search(a, n, n));
    free(a);
}

@@ approach
### One half is always sorted
Pick `mid`. Because the array is a rotated sorted array, either `[lo..mid]` or `[mid..hi]` is a plain ascending run:

~~~text
 [4 5 6 7 0 1 2]   lo=0 mid=3 hi=6:  nums[lo]=4 <= nums[mid]=7  → left half [4..7] is sorted
~~~

Test whether `target` falls inside the sorted half's range. If yes, discard the other half; if no, the target can only be in the unsorted half. Either way the window halves: **O(log n) time, O(1) space**.

### Pitfalls
- Use `nums[lo] <= nums[mid]` (not `<`). When `lo == mid` (window of 2), the "left half" is a single element and is trivially sorted.
- The range checks need the right *strictness*: `target < nums[mid]` on the left side (since `nums[mid]` was already ruled out), `target <= nums[hi]` on the right.
- Distinct values are assumed. With duplicates (*Search in Rotated Sorted Array II*), `nums[lo] == nums[mid] == nums[hi]` is ambiguous and the worst case degrades to O(n).

### Variation to know
"Find the minimum in a rotated sorted array": binary search comparing `nums[mid]` with `nums[hi]`. Once you can find the pivot, you can run an ordinary binary search on whichever side holds the target.

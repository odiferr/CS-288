---
id: majority-element
num: 169
title: Majority Element
difficulty: Easy
pattern: arrays-hashing
tags: array, counting, boyer-moore
---
@@ description
Given an array `nums` of size `n`, return the **majority element**: the element that appears **more than `⌊n / 2⌋` times**. You may assume the majority element always exists.

**Example 1**
~~~text
Input:  nums = [3,2,3]
Output: 3
~~~

**Example 2**
~~~text
Input:  nums = [2,2,1,1,1,2,2]
Output: 2
~~~

**Constraints:** `1 <= numsSize <= 5 * 10^4`, `-10^9 <= nums[i] <= 10^9`. Follow-up: solve it in **O(n) time and O(1) space**.

@@ hints
- Sorting puts the majority element at index `n / 2`, which is O(n log n).
- For O(n)/O(1): keep a `candidate` and a `count`. A *different* element cancels one vote; when the count hits zero, adopt the current element.
- Why does it work? The majority element has more votes than **all the others combined**, so it can't be fully cancelled.

@@ starter
int majorityElement(int* nums, int numsSize) {
    return 0;
}

@@ solution
int majorityElement(int* nums, int numsSize) {
    int candidate = 0, count = 0;
    for (int i = 0; i < numsSize; i++) {
        if (count == 0) candidate = nums[i];
        count += (nums[i] == candidate) ? 1 : -1;
    }
    return candidate;
}

@@ tests
CASE("example 1: [3,2,3]") { int a[] = {3, 2, 3}; EXPECT_INT(3, majorityElement(a, 3)); }
CASE("example 2: [2,2,1,1,1,2,2]") { int a[] = {2, 2, 1, 1, 1, 2, 2}; EXPECT_INT(2, majorityElement(a, 7)); }
CASE("single element") { int a[] = {1}; EXPECT_INT(1, majorityElement(a, 1)); }
CASE("majority at the end") { int a[] = {6, 5, 5}; EXPECT_INT(5, majorityElement(a, 3)); }
CASE("negatives") { int a[] = {-1, -1, 2, -1, 3}; EXPECT_INT(-1, majorityElement(a, 5)); }
CASE("majority only barely wins: 3 of 5, interleaved") { int a[] = {1, 2, 1, 2, 1}; EXPECT_INT(1, majorityElement(a, 5)); }
CASE("extreme values") { int a[] = {INT_MAX, INT_MIN, INT_MIN}; EXPECT_INT(INT_MIN, majorityElement(a, 3)); }
CASE("50000 elements, majority last 25001") {
    int n = 50000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = i < 24999 ? i + 1 : 777;
    EXPECT_INT(777, majorityElement(a, n));
    free(a);
}

@@ approach
### Boyer–Moore voting
Think of a vote tally: the current `candidate` holds `count` votes. Seeing the same value adds a vote; a different value removes one. When votes hit zero, the next element becomes the new candidate. Because the true majority has *strictly more* than half the votes, it survives every cancellation.

- **Time:** O(n). **Space:** O(1).

### Other solutions
- **Sort** and return `nums[n/2]`: O(n log n), 3 lines.
- **Hash map of counts**: O(n) time, O(n) space (and in C you'd have to build the map).

### Caveat
Boyer–Moore only works when the majority is **guaranteed to exist**. If it might not, add a second pass to verify the candidate's actual count.

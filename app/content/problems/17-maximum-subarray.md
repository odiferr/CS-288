---
id: maximum-subarray
num: 53
title: Maximum Subarray
difficulty: Medium
pattern: dp
tags: array, dp, kadane
---
@@ description
Given an integer array `nums`, find the **contiguous subarray** (containing at least one number) with the largest sum, and return that sum.

**Example 1**
~~~text
Input:  nums = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6        // subarray [4,-1,2,1]
~~~

**Example 2:** `[1]` → `1`. &nbsp; **Example 3:** `[5,4,-1,7,8]` → `23`.

**Constraints:** `1 <= numsSize <= 10^5`, `-10^4 <= nums[i] <= 10^4`.

@@ hints
- Let `best_ending_here` be the best sum of a subarray that **ends at** index `i`.
- Either extend the previous subarray (`best_ending_here + nums[i]`) or start fresh at `nums[i]`. Start fresh when the running sum has gone negative: it can only hurt.
- Keep a separate `best_overall`. Initialise from `nums[0]`, not `0` (all-negative arrays!).

@@ starter
int maxSubArray(int* nums, int numsSize) {
    return 0;
}

@@ solution
int maxSubArray(int* nums, int numsSize) {
    int cur = nums[0];       /* best sum of a subarray ending at i */
    int best = nums[0];      /* best sum seen anywhere */
    for (int i = 1; i < numsSize; i++) {
        cur = (cur > 0) ? cur + nums[i] : nums[i];
        if (cur > best) best = cur;
    }
    return best;
}

@@ tests
CASE("example 1") { int a[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4}; EXPECT_INT(6, maxSubArray(a, 9)); }
CASE("example 2: single element") { int a[] = {1}; EXPECT_INT(1, maxSubArray(a, 1)); }
CASE("example 3: mostly positive") { int a[] = {5, 4, -1, 7, 8}; EXPECT_INT(23, maxSubArray(a, 5)); }
CASE("all negative: the answer is the largest single element") { int a[] = {-3, -1, -2}; EXPECT_INT(-1, maxSubArray(a, 3)); }
CASE("single negative") { int a[] = {-1}; EXPECT_INT(-1, maxSubArray(a, 1)); }
CASE("alternating signs") { int a[] = {1, -1, 1, -1, 1}; EXPECT_INT(1, maxSubArray(a, 5)); }
CASE("negative then big positive tail") { int a[] = {-2, -1, 10}; EXPECT_INT(10, maxSubArray(a, 3)); }
CASE("100000 elements") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = 1;
    EXPECT_INT(100000, maxSubArray(a, n));
    for (int i = 0; i < n; i++) a[i] = (i % 2) ? -10000 : 10000;
    EXPECT_INT(10000, maxSubArray(a, n));
    free(a);
}

@@ approach
### Kadane's algorithm
A tiny DP: `dp[i] = max(nums[i], dp[i-1] + nums[i])`. The only previous state needed is `dp[i-1]`, so keep a single variable:

~~~text
nums:   -2   1   -3   4   -1   2   1   -5   4
cur:    -2   1   -2   4    3   5   6    1   5
best:   -2   1    1   4    4   5   6    6   6
~~~

**Time:** O(n). **Space:** O(1).

### Intuition
A running sum that has gone **negative** is dead weight: any subarray extended from it is beaten by starting over at the next element.

### Traps
- Initialising `best = 0` fails for all-negative arrays (the answer is *negative*). Start from `nums[0]`.
- The brute force O(n²) (sum every pair `i..j`) will time out at 10⁵ elements.
- Sums here fit in `int` (10⁵ × 10⁴ = 10⁹ < 2.1 × 10⁹), but with larger inputs use `long long`.

### Follow-up
Return the *indices* of the best subarray: also track where `cur` last restarted. A divide-and-conquer solution exists too (O(n log n)), and it's the textbook example of the technique.

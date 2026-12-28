---
id: house-robber
num: 198
title: House Robber
difficulty: Medium
pattern: dp
tags: dp, array
---
@@ description
You are a robber planning to rob houses along a street. Each house has a certain amount of money `nums[i]`. Adjacent houses have connected security systems: robbing **two adjacent houses** on the same night triggers the alarm.

Return the **maximum amount** you can rob without alerting the police.

**Example 1**
~~~text
Input:  nums = [1,2,3,1]
Output: 4        // rob house 1 (1) and house 3 (3)
~~~

**Example 2**
~~~text
Input:  nums = [2,7,9,3,1]
Output: 12       // rob houses 1, 3, 5: 2 + 9 + 1
~~~

**Constraints:** `1 <= numsSize <= 100`, `0 <= nums[i] <= 400` (the tests also try 100,000 houses).

@@ hints
- At house `i` you either **skip** it (keep the best up to `i-1`) or **rob** it (take `nums[i]` plus the best up to `i-2`).
- `best[i] = max(best[i-1], best[i-2] + nums[i])`.
- You only need the last two values, so two variables are enough.

@@ starter
int rob(int* nums, int numsSize) {
    return 0;
}

@@ solution
int rob(int* nums, int numsSize) {
    int prev2 = 0;   /* best up to house i-2 */
    int prev1 = 0;   /* best up to house i-1 */
    for (int i = 0; i < numsSize; i++) {
        int take = prev2 + nums[i];
        int cur = take > prev1 ? take : prev1;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

@@ tests
CASE("example 1: [1,2,3,1]") { int a[] = {1, 2, 3, 1}; EXPECT_INT(4, rob(a, 4)); }
CASE("example 2: [2,7,9,3,1]") { int a[] = {2, 7, 9, 3, 1}; EXPECT_INT(12, rob(a, 5)); }
CASE("single house") { int a[] = {5}; EXPECT_INT(5, rob(a, 1)); }
CASE("two houses: take the bigger") { int a[] = {1, 2}; EXPECT_INT(2, rob(a, 2)); int b[] = {9, 3}; EXPECT_INT(9, rob(b, 2)); }
CASE("greedy trap: skipping the middle is not always right") { int a[] = {2, 1, 1, 2}; EXPECT_INT(4, rob(a, 4)); }
CASE("two big houses at the ends") { int a[] = {100, 1, 1, 100}; EXPECT_INT(200, rob(a, 4)); }
CASE("all zeros") { int a[] = {0, 0, 0}; EXPECT_INT(0, rob(a, 3)); }
CASE("100000 houses of value 1: rob every other one") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = 1;
    EXPECT_INT(50000, rob(a, n));
    free(a);
}

@@ approach
### State and transition
- **State:** `best[i]` = max money from houses `0..i`.
- **Choice at house `i`:**
  - skip it → `best[i-1]`
  - rob it → `nums[i] + best[i-2]` (house `i-1` must be skipped)
- **Transition:** `best[i] = max(best[i-1], nums[i] + best[i-2])`.
- **Base:** `best[-1] = best[-2] = 0` (that's why `prev1`/`prev2` start at 0, which also handles `n = 1`).

**Time:** O(n). **Space:** O(1) via two rolling variables.

### Why not greedy?
"Always rob the biggest available house" fails: `[2,1,1,2]` → greedy takes 2 then 1 = 3, but the optimum is `2 + 2 = 4`. DP considers both options at every house.

### A DP template you'll reuse
Whenever a decision at index `i` only depends on `i-1` and `i-2`, you get this shape. The same code solves *Climbing Stairs*, *Min Cost Climbing Stairs*, *Delete and Earn*, and the circular variant *House Robber II* (run it twice).

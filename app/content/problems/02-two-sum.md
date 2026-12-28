---
id: two-sum
num: 1
title: Two Sum
difficulty: Easy
pattern: arrays-hashing
tags: array, hash-table
---
@@ description
Given an array of integers `nums` and an integer `target`, return the **indices** of the two numbers that add up to `target`.

You may assume exactly one solution exists, and you may not use the same element twice. The answer can be in any order.

**Example 1**
~~~text
Input:  nums = [2,7,11,15], target = 9
Output: [0,1]          // nums[0] + nums[1] == 9
~~~

**Example 2**
~~~text
Input:  nums = [3,2,4], target = 6
Output: [1,2]
~~~

**Constraints:** `2 <= numsSize <= 10^4`, `-10^9 <= nums[i], target <= 10^9`.

> [!note] C calling convention
> The function returns a **malloc'd** `int*` and reports its length through the out-parameter `returnSize`. The caller (the test harness) owns the memory. Forgetting to set `*returnSize` is the #1 beginner bug on LeetCode's C track.

@@ hints
- Brute force is two nested loops: O(n²). It passes the tests here, but can you beat it?
- For each `x`, you are really asking: "have I already seen `target - x`?"
- C has no HashMap. Build a tiny open-addressing table from two arrays (keys + stored index) sized to a power of two above `2*n`.

@@ starter
/**
 * Note: The returned array must be malloced, assume caller calls free().
 */
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    *returnSize = 0;
    return NULL;
}

@@ solution
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int cap = 1;
    while (cap < numsSize * 2) cap <<= 1;           /* power of two, load factor <= 0.5 */
    int* keys = malloc(sizeof(int) * cap);
    int* idx = malloc(sizeof(int) * cap);
    bool* used = calloc(cap, sizeof(bool));
    int* ans = malloc(sizeof(int) * 2);
    *returnSize = 0;

    for (int i = 0; i < numsSize; i++) {
        long long want = (long long)target - nums[i];   /* avoid int overflow */
        if (want >= INT_MIN && want <= INT_MAX) {
            unsigned h = (unsigned)want * 2654435761u;
            int slot = (int)(h & (cap - 1));
            while (used[slot]) {
                if (keys[slot] == (int)want) {
                    ans[0] = idx[slot]; ans[1] = i; *returnSize = 2;
                    free(keys); free(idx); free(used);
                    return ans;
                }
                slot = (slot + 1) & (cap - 1);
            }
        }
        unsigned h = (unsigned)nums[i] * 2654435761u;
        int slot = (int)(h & (cap - 1));
        while (used[slot]) slot = (slot + 1) & (cap - 1);
        used[slot] = true; keys[slot] = nums[i]; idx[slot] = i;
    }
    free(keys); free(idx); free(used); free(ans);
    return NULL;
}

@@ tests
CASE("example 1: [2,7,11,15] target 9") {
    int a[] = {2, 7, 11, 15}; int rs = -1;
    int* r = twoSum(a, 4, 9, &rs);
    EXPECT_ARR_ANY(r, rs, 0, 1);
}
CASE("example 2: [3,2,4] target 6") {
    int a[] = {3, 2, 4}; int rs = -1;
    int* r = twoSum(a, 3, 6, &rs);
    EXPECT_ARR_ANY(r, rs, 1, 2);
}
CASE("duplicates: [3,3] target 6") {
    int a[] = {3, 3}; int rs = -1;
    int* r = twoSum(a, 2, 6, &rs);
    EXPECT_ARR_ANY(r, rs, 0, 1);
}
CASE("negatives: [-1,-2,-3,-4,-5] target -8") {
    int a[] = {-1, -2, -3, -4, -5}; int rs = -1;
    int* r = twoSum(a, 5, -8, &rs);
    EXPECT_ARR_ANY(r, rs, 2, 4);
}
CASE("overflow trap: [2000000000,1500000000,-500000000] target 1500000000") {
    int a[] = {2000000000, 1500000000, -500000000}; int rs = -1;
    int* r = twoSum(a, 3, 1500000000, &rs);
    EXPECT_ARR_ANY(r, rs, 0, 2);
}
CASE("large: 5000 numbers, answer at the end") {
    static int a[5000]; int rs = -1;
    for (int i = 0; i < 5000; i++) a[i] = i * 3;
    int* r = twoSum(a, 5000, a[4998] + a[4999], &rs);
    EXPECT_ARR_ANY(r, rs, 4998, 4999);
}

@@ approach
### The idea
One pass with a **hash map** from value → index. Before inserting `nums[i]`, look up `target - nums[i]`. If it's there, you've found the pair. This turns the O(n²) brute force into **O(n) time, O(n) space**.

### The C twist
C has no built-in hash map, so you build the table yourself. The version above uses *open addressing with linear probing*: three parallel arrays (`keys`, `idx`, `used`), a power-of-two capacity so `hash & (cap-1)` replaces `%`, and a load factor ≤ 0.5 so probe chains stay short. See the **Hash Tables** lesson for the full build-up.

### Traps
- `target - nums[i]` can overflow `int` (the overflow-trap test!). Do the arithmetic in `long long`.
- You must set `*returnSize` on **every** path, including "not found".
- `malloc` the answer: returning a pointer to a local array is a dangling pointer (undefined behaviour).

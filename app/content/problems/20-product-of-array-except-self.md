---
id: product-of-array-except-self
num: 238
title: Product of Array Except Self
difficulty: Medium
pattern: arrays-hashing
tags: array, prefix-sum, malloc
---
@@ description
Given an integer array `nums`, return an array `answer` such that `answer[i]` is the **product of all elements of `nums` except `nums[i]`**.

You must write an algorithm that runs in **O(n)** time and **without using the division operator**.

**Example 1**
~~~text
Input:  nums = [1,2,3,4]
Output: [24,12,8,6]
~~~

**Example 2**
~~~text
Input:  nums = [-1,1,0,-3,3]
Output: [0,0,9,0,0]
~~~

**Constraints:** `2 <= numsSize <= 10^5`; every prefix/suffix product fits in a 32-bit `int`.

> [!note] C calling convention
> Return a **`malloc`'d** array, and write its length into `*returnSize`. The caller frees it.

@@ hints
- `answer[i] = (product of everything to the left of i) × (product of everything to the right of i)`.
- Fill `answer[i]` with the **prefix** product in a left-to-right pass.
- Then sweep right-to-left keeping a running **suffix** product, and multiply it into `answer[i]`. No extra array needed.

@@ starter
/**
 * Note: The returned array must be malloced, assume caller calls free().
 */
int* productExceptSelf(int* nums, int numsSize, int* returnSize) {
    *returnSize = 0;
    return NULL;
}

@@ solution
int* productExceptSelf(int* nums, int numsSize, int* returnSize) {
    int *answer = malloc(sizeof(int) * numsSize);
    *returnSize = numsSize;

    int prefix = 1;
    for (int i = 0; i < numsSize; i++) {       /* answer[i] = product of nums[0..i-1] */
        answer[i] = prefix;
        prefix *= nums[i];
    }
    int suffix = 1;
    for (int i = numsSize - 1; i >= 0; i--) {  /* multiply in the product of nums[i+1..] */
        answer[i] *= suffix;
        suffix *= nums[i];
    }
    return answer;
}

@@ tests
CASE("example 1: [1,2,3,4]") { int a[] = {1, 2, 3, 4}; int rs = -1; int *r = productExceptSelf(a, 4, &rs); EXPECT_ARR(r, rs, 24, 12, 8, 6); }
CASE("example 2: contains a zero") { int a[] = {-1, 1, 0, -3, 3}; int rs = -1; int *r = productExceptSelf(a, 5, &rs); EXPECT_ARR(r, rs, 0, 0, 9, 0, 0); }
CASE("two elements") { int a[] = {2, 3}; int rs = -1; int *r = productExceptSelf(a, 2, &rs); EXPECT_ARR(r, rs, 3, 2); }
CASE("two zeros: everything is zero") { int a[] = {0, 0, 5}; int rs = -1; int *r = productExceptSelf(a, 3, &rs); EXPECT_ARR(r, rs, 0, 0, 0); }
CASE("negatives") { int a[] = {-2, -3, 4}; int rs = -1; int *r = productExceptSelf(a, 3, &rs); EXPECT_ARR(r, rs, -12, -8, 6); }
CASE("does not modify the input") {
    int a[] = {1, 2, 3, 4}; int rs = -1;
    productExceptSelf(a, 4, &rs);
    EXPECT_ARR(a, 4, 1, 2, 3, 4);
}
CASE("100000 ones (and one 1 replaced by -1)") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = 1;
    a[500] = -1;
    int rs = -1; int *r = productExceptSelf(a, n, &rs);
    EXPECT_INT(n, rs);
    int ok = 1;
    for (int i = 0; i < n; i++) if (r[i] != (i == 500 ? 1 : -1)) ok = 0;
    EXPECT_BOOL(1, ok);
    free(a);
}

@@ approach
### Prefix × suffix, no division
Division is out (zeros break it). Instead, note that `answer[i]` is the product of the elements **left** of `i` times the product of the elements **right** of `i`:

~~~text
 nums:     1    2    3    4
 prefix:   1    1    2    6        (product of everything before i)
 suffix:  24   12    4    1        (product of everything after i)
 answer:  24   12    8    6
~~~

Pass 1 stores prefixes in `answer`. Pass 2 walks backwards with one running `suffix` variable and multiplies it in. **O(n) time, O(1) extra space** (the output array doesn't count).

### C calling convention: returning an array
C can't return an array, so LeetCode's C signatures follow a pattern you'll see in many problems:

1. `malloc` the result.
2. Write its length through `int *returnSize`.
3. Return the pointer; the caller owns it and frees it.

Forgetting step 2 is the classic bug. The test harness initialises `rs = -1` precisely to catch that.

### Pitfalls
- The two-zeros case: any position still has a zero in the "other" product, so every answer is 0. Prefix/suffix handles this naturally; a division-based solution doesn't.
- Intermediate prefix/suffix products must also fit in `int`. The problem guarantees this; real-world code should widen to `long long`.

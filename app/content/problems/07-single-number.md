---
id: single-number
num: 136
title: Single Number
difficulty: Easy
pattern: bits-math
tags: array, bit-manipulation, xor
---
@@ description
In a non-empty array `nums`, every element appears **twice** except for one that appears exactly once. Find that single one.

You must use **linear time** and only **constant extra space**.

**Example 1**
~~~text
Input:  nums = [2,2,1]
Output: 1
~~~

**Example 2**
~~~text
Input:  nums = [4,1,2,1,2]
Output: 4
~~~

**Constraints:** `1 <= numsSize <= 3 * 10^4`, `-3 * 10^4 <= nums[i] <= 3 * 10^4`. Each element appears twice except one.

@@ hints
- A hash map works in O(n) but uses O(n) space. The constraint forbids it.
- Recall the XOR properties: `a ^ a = 0`, `a ^ 0 = a`, and order doesn't matter.
- XOR **everything** together.

@@ starter
int singleNumber(int* nums, int numsSize) {
    return 0;
}

@@ solution
int singleNumber(int* nums, int numsSize) {
    int x = 0;
    for (int i = 0; i < numsSize; i++) x ^= nums[i];
    return x;
}

@@ tests
CASE("example 1: [2,2,1]") { int a[] = {2, 2, 1}; EXPECT_INT(1, singleNumber(a, 3)); }
CASE("example 2: [4,1,2,1,2]") { int a[] = {4, 1, 2, 1, 2}; EXPECT_INT(4, singleNumber(a, 5)); }
CASE("single element") { int a[] = {1}; EXPECT_INT(1, singleNumber(a, 1)); }
CASE("negative answer") { int a[] = {-1, -1, -2}; EXPECT_INT(-2, singleNumber(a, 3)); }
CASE("the single number is zero") { int a[] = {5, 0, 5}; EXPECT_INT(0, singleNumber(a, 3)); }
CASE("spread out pairs") { int a[] = {7, 3, 5, 3, 9, 5, 7}; EXPECT_INT(9, singleNumber(a, 7)); }
CASE("29999 elements") {
    int n = 29999;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n - 1; i++) a[i] = (i / 2) - 7000;       /* pairs: each value twice */
    a[n - 1] = 12345;
    EXPECT_INT(12345, singleNumber(a, n));
    free(a);
}

@@ approach
### XOR cancels pairs
`x ^ x == 0` and `x ^ 0 == x`, and XOR is commutative and associative. XOR all the numbers: every pair cancels itself no matter where it sits, leaving only the unpaired value.

- **Time:** O(n). **Space:** O(1).

### Alternatives (and why they lose here)
| Approach | Time | Space |
|---|---|---|
| Sort, scan pairs | O(n log n) | O(1) |
| Hash map of counts | O(n) | O(n) |
| **XOR fold** | **O(n)** | **O(1)** |

### C notes
- Bitwise XOR on a signed `int` is well defined for all values (including negatives). The undefined-behaviour traps are *shifts* and *arithmetic*, not `^`.
- This is a recurring trick: "find the one that's different" often means XOR. (Variant: *Missing Number* is `XOR of 0..n` with `XOR of the array`.)

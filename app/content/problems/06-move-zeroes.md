---
id: move-zeroes
num: 283
title: Move Zeroes
difficulty: Easy
pattern: two-pointers
tags: array, two-pointers, in-place
---
@@ description
Given an integer array `nums`, move all `0`s to the **end** while keeping the relative order of the non-zero elements.

You must do this **in place**, without making a copy of the array.

**Example 1**
~~~text
Input:  nums = [0,1,0,3,12]
Output: [1,3,12,0,0]
~~~

**Example 2**
~~~text
Input:  nums = [0]
Output: [0]
~~~

**Constraints:** `1 <= numsSize <= 10^4`, `-2^31 <= nums[i] <= 2^31 - 1`.

@@ hints
- This is the **fast/slow pointer** compaction from the lesson: `fast` reads, `slow` marks where the next non-zero goes.
- Copy non-zeros forward, then fill the tail with zeros. Or swap as you go so the zeros bubble to the end in one pass.
- Order of non-zero elements must be preserved: don't swap from the far end.

@@ starter
void moveZeroes(int* nums, int numsSize) {

}

@@ solution
void moveZeroes(int* nums, int numsSize) {
    int slow = 0;
    for (int fast = 0; fast < numsSize; fast++) {
        if (nums[fast] != 0) {
            int tmp = nums[slow];
            nums[slow] = nums[fast];
            nums[fast] = tmp;
            slow++;
        }
    }
}

@@ tests
CASE("example 1") { int a[] = {0, 1, 0, 3, 12}; moveZeroes(a, 5); EXPECT_ARR(a, 5, 1, 3, 12, 0, 0); }
CASE("example 2: single zero") { int a[] = {0}; moveZeroes(a, 1); EXPECT_ARR(a, 1, 0); }
CASE("no zeros: unchanged") { int a[] = {1, 2, 3}; moveZeroes(a, 3); EXPECT_ARR(a, 3, 1, 2, 3); }
CASE("zeros up front") { int a[] = {0, 0, 1}; moveZeroes(a, 3); EXPECT_ARR(a, 3, 1, 0, 0); }
CASE("negatives and zeros interleaved") { int a[] = {4, 0, 0, -5, 0, 6}; moveZeroes(a, 6); EXPECT_ARR(a, 6, 4, -5, 6, 0, 0, 0); }
CASE("all zeros") { int a[] = {0, 0, 0}; moveZeroes(a, 3); EXPECT_ARR(a, 3, 0, 0, 0); }
CASE("10000 alternating elements") {
    int *a = malloc(sizeof(int) * 10000);
    for (int i = 0; i < 10000; i++) a[i] = (i % 2) ? i : 0;
    moveZeroes(a, 10000);
    int ok = 1;
    for (int i = 0; i < 5000; i++) if (a[i] != 2 * i + 1) ok = 0;
    for (int i = 5000; i < 10000; i++) if (a[i] != 0) ok = 0;
    EXPECT_BOOL(1, ok);
    free(a);
}

@@ approach
### Read pointer, write pointer
`a[0..slow)` always holds the non-zero elements seen so far, in order. When `fast` finds a non-zero, put it at `slow` and advance `slow`. Swapping (instead of overwriting) leaves the zeros behind automatically.

- **Time:** O(n). **Space:** O(1). One pass, minimal writes.

### Why swapping the element with itself is fine
When `slow == fast` (no zeros seen yet), the swap is a no-op, so no special case is needed. (Contrast with the XOR-swap trick, where self-swap *zeroes* the value.)

### C notes
- "In place" arrays are just pointer + length, so there's no `Vec::retain` to lean on; this loop *is* `retain` plus padding.

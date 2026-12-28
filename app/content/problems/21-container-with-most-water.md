---
id: container-with-most-water
num: 11
title: Container With Most Water
difficulty: Medium
pattern: two-pointers
tags: array, two-pointers, greedy
---
@@ description
You are given an integer array `height` of length `n`: `n` vertical lines where line `i` has endpoints `(i, 0)` and `(i, height[i])`.

Pick **two lines** that, together with the x-axis, form a container, and return the **maximum amount of water** it can store. (You may not slant the container.)

~~~text
Input:  height = [1,8,6,2,5,4,8,3,7]
Output: 49       // lines at index 1 (h=8) and 8 (h=7): width 7 × min(8,7) = 49
~~~

**Example 2:** `[1,1]` → `1`.

**Constraints:** `2 <= n <= 10^5`, `0 <= height[i] <= 10^4`.

@@ hints
- Area = `(right - left) × min(height[left], height[right])`.
- Start with the **widest** container (`left = 0`, `right = n-1`).
- To possibly do better you must find a *taller* line, so move the pointer at the **shorter** line inward. Moving the taller one can't help: the height is capped by the shorter one while the width only shrinks.

@@ starter
int maxArea(int* height, int heightSize) {
    return 0;
}

@@ solution
int maxArea(int* height, int heightSize) {
    int l = 0, r = heightSize - 1, best = 0;
    while (l < r) {
        int h = height[l] < height[r] ? height[l] : height[r];
        int area = h * (r - l);
        if (area > best) best = area;
        if (height[l] < height[r]) l++;      /* the short side is the bottleneck: discard it */
        else r--;
    }
    return best;
}

@@ tests
CASE("example 1") { int a[] = {1, 8, 6, 2, 5, 4, 8, 3, 7}; EXPECT_INT(49, maxArea(a, 9)); }
CASE("example 2: [1,1]") { int a[] = {1, 1}; EXPECT_INT(1, maxArea(a, 2)); }
CASE("tall lines at both ends") { int a[] = {4, 3, 2, 1, 4}; EXPECT_INT(16, maxArea(a, 5)); }
CASE("narrow beats tall") { int a[] = {2, 3, 4, 5, 18, 17, 6}; EXPECT_INT(17, maxArea(a, 7)); }
CASE("zeros in the way") { int a[] = {0, 0, 5, 0, 5}; EXPECT_INT(10, maxArea(a, 5)); }
CASE("all zero heights") { int a[] = {0, 0, 0}; EXPECT_INT(0, maxArea(a, 3)); }
CASE("height 1 in the middle") { int a[] = {1, 2, 1}; EXPECT_INT(2, maxArea(a, 3)); }
CASE("30000 lines of height 10000: O(n^2) would crawl") {
    int n = 30000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = 10000;
    EXPECT_INT(299990000, maxArea(a, n));
    free(a);
}

@@ approach
### Why moving the shorter side is safe
For the pair `(l, r)` with `height[l] < height[r]`, any container that keeps `l` and uses a *closer* right line `r' < r` has smaller width and height still ≤ `height[l]`, so it **cannot** beat the current one. So `l` is useless in every remaining pair, and we can discard it. Each step eliminates one index: **O(n) time, O(1) space**.

~~~text
 start: l=0 ........................ r=n-1     widest possible
 each step: drop the shorter line, shrink the window by 1
~~~

### Brute force
Checking every pair is O(n²): fine for 10³, hopeless for 10⁵ (the last test).

### Pitfalls
- Compute width as `r - l`, not `r - l + 1`: the lines are points on the x-axis.
- The product `h * (r - l)` is at most 10⁴ × 10⁵ = 10⁹, which fits in `int`. Barely! With larger limits, use `long long`.
- When heights are equal, either pointer may move; just don't let both stay still, or you loop forever.

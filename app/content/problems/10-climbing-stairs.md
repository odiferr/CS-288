---
id: climbing-stairs
num: 70
title: Climbing Stairs
difficulty: Easy
pattern: dp
tags: dp, math, fibonacci
---
@@ description
You are climbing a staircase with `n` steps. Each move you can climb **1 or 2** steps. In how many **distinct ways** can you reach the top?

**Example 1**
~~~text
Input:  n = 2
Output: 2        // 1+1, 2
~~~

**Example 2**
~~~text
Input:  n = 3
Output: 3        // 1+1+1, 1+2, 2+1
~~~

**Constraints:** `1 <= n <= 45`.

@@ hints
- To land on step `n`, your last move came from step `n-1` (a 1-step) or step `n-2` (a 2-step).
- So `ways(n) = ways(n-1) + ways(n-2)`. Sound familiar?
- You only need the previous two values, so two variables are enough: O(1) space.

@@ starter
int climbStairs(int n) {
    return 0;
}

@@ solution
int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;                /* ways(1), ways(2) */
    for (int i = 3; i <= n; i++) {
        int cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

@@ tests
CASE("n = 1") { EXPECT_INT(1, climbStairs(1)); }
CASE("n = 2") { EXPECT_INT(2, climbStairs(2)); }
CASE("n = 3") { EXPECT_INT(3, climbStairs(3)); }
CASE("n = 5") { EXPECT_INT(8, climbStairs(5)); }
CASE("n = 10") { EXPECT_INT(89, climbStairs(10)); }
CASE("n = 30 (naive recursion crawls here)") { EXPECT_INT(1346269, climbStairs(30)); }
CASE("n = 45 is the largest that fits in int") { EXPECT_INT(1836311903, climbStairs(45)); }

@@ approach
### State, transition, base cases
- **State:** `ways[i]` = number of distinct ways to reach step `i`.
- **Transition:** `ways[i] = ways[i-1] + ways[i-2]` (arrive by a 1-step or a 2-step).
- **Base:** `ways[1] = 1`, `ways[2] = 2`.
- **Answer:** `ways[n]`.

It is the Fibonacci sequence shifted by one. Since each value only needs the previous two, collapse the array into `prev1`/`prev2`: **O(n) time, O(1) space**.

### What *not* to do
Plain recursion `climb(n-1) + climb(n-2)` is O(2ⁿ): at `n = 45` that's billions of calls. Memoise or iterate.

### C notes
- `n = 45` gives 1,836,311,903, which is just below `INT_MAX` (2,147,483,647). The constraint was chosen exactly so `int` suffices; at `n = 46` it would overflow.

---
id: coin-change
num: 322
title: Coin Change
difficulty: Medium
pattern: dp
tags: dp, array, unbounded-knapsack
---
@@ description
You are given an integer array `coins` of different denominations and an integer `amount`. Return the **fewest number of coins** needed to make up that amount, or `-1` if it is impossible. You have an **infinite supply** of each coin.

**Example 1**
~~~text
Input:  coins = [1,2,5], amount = 11
Output: 3          // 5 + 5 + 1
~~~

**Example 2:** `coins = [2], amount = 3` → `-1`. &nbsp; **Example 3:** `coins = [1], amount = 0` → `0`.

**Constraints:** `1 <= coinsSize <= 12`, `1 <= coins[i] <= 2^31 - 1`, `0 <= amount <= 10^4`.

@@ hints
- Greedy ("take the biggest coin") fails: `coins = [1,3,4], amount = 6` → greedy gives `4+1+1` (3 coins) but `3+3` uses 2.
- Let `dp[a]` = fewest coins to make amount `a`. Then `dp[a] = 1 + min(dp[a - c])` over every coin `c <= a`.
- Initialise unreachable amounts to a "big" value, but **not** `INT_MAX` (adding 1 overflows). `amount + 1` works, since no valid answer can use more than `amount` coins.

@@ starter
int coinChange(int* coins, int coinsSize, int amount) {
    return -1;
}

@@ solution
int coinChange(int* coins, int coinsSize, int amount) {
    int *dp = malloc(sizeof(int) * (amount + 1));
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) dp[a] = amount + 1;           /* "infinity" that can't overflow */

    for (int a = 1; a <= amount; a++) {
        for (int j = 0; j < coinsSize; j++) {
            if (coins[j] <= a && dp[a - coins[j]] + 1 < dp[a])
                dp[a] = dp[a - coins[j]] + 1;
        }
    }
    int answer = dp[amount] > amount ? -1 : dp[amount];
    free(dp);
    return answer;
}

@@ tests
CASE("example 1: [1,2,5] -> 11") { int c[] = {1, 2, 5}; EXPECT_INT(3, coinChange(c, 3, 11)); }
CASE("example 2: [2] -> 3 is impossible") { int c[] = {2}; EXPECT_INT(-1, coinChange(c, 1, 3)); }
CASE("example 3: amount 0 needs no coins") { int c[] = {1}; EXPECT_INT(0, coinChange(c, 1, 0)); }
CASE("single coin that divides evenly") { int c[] = {2}; EXPECT_INT(2, coinChange(c, 1, 4)); }
CASE("greedy trap: [1,3,4] -> 6 is 3+3") { int c[] = {1, 3, 4}; EXPECT_INT(2, coinChange(c, 3, 6)); }
CASE("coins larger than the amount are ignored") { int c[] = {186, 419, 83, 408, 2147483647}; EXPECT_INT(20, coinChange(c, 5, 6249)); }
CASE("unordered coins") { int c[] = {2, 5, 10, 1}; EXPECT_INT(4, coinChange(c, 4, 27)); }
CASE("amount 10000 with a standard coin set") { int c[] = {1, 5, 10, 25, 50, 100}; EXPECT_INT(100, coinChange(c, 6, 10000)); }
CASE("impossible large amount") { int c[] = {5, 10}; EXPECT_INT(-1, coinChange(c, 2, 9999)); }

@@ approach
### DP over amounts (unbounded knapsack)
- **State:** `dp[a]` = minimum coins to form exactly `a`.
- **Transition:** `dp[a] = min over coins c ≤ a of (dp[a − c] + 1)`.
- **Base:** `dp[0] = 0`.
- **Answer:** `dp[amount]`, or `-1` if it was never improved from "infinity".

**Time:** O(amount × coins). **Space:** O(amount).

~~~text
 coins [1,2,5]    a:   0 1 2 3 4 5 6 7 8 9 10 11
                  dp:  0 1 1 2 2 1 2 2 3 3  2  3
~~~

### Why the sentinel is `amount + 1`
Any real solution uses at most `amount` coins (all 1s, in the worst case). So `amount + 1` is strictly larger than every genuine answer, and `dp[a - c] + 1` can't overflow, unlike `INT_MAX + 1`, which is **undefined behaviour**.

### Pitfalls
- **Never** greedy. The algorithm must consider *every* coin at every amount.
- The coin values can be as big as `INT_MAX`. The check `coins[j] <= a` skips them, so no negative index is ever computed.
- `dp` needs `amount + 1` slots. Index `amount` must exist.
- On the C side: this table lives on the heap. For `amount = 10⁴` a stack array would also fit (40 KB), but heap allocation scales to larger inputs.

### Related problems
*Coin Change II* (count the ways), *Perfect Squares*, *Minimum Cost For Tickets*: the same "array indexed by amount" skeleton.

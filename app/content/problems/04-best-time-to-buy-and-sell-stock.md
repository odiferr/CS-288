---
id: best-time-to-buy-and-sell-stock
num: 121
title: Best Time to Buy and Sell Stock
difficulty: Easy
pattern: sliding-window
tags: array, dp, one-pass
---
@@ description
`prices[i]` is the price of a stock on day `i`. You may choose **one day to buy** and a **later day to sell**. Return the maximum profit you can achieve, or `0` if no profit is possible.

**Example 1**
~~~text
Input:  prices = [7,1,5,3,6,4]
Output: 5          // buy on day 2 (price 1), sell on day 5 (price 6)
~~~

**Example 2**
~~~text
Input:  prices = [7,6,4,3,1]
Output: 0          // prices only fall: don't trade
~~~

**Constraints:** `1 <= pricesSize <= 10^5`, `0 <= prices[i] <= 10^4`.

@@ hints
- For each day, the best profit selling **today** is `price_today - (lowest price seen before today)`.
- So you only need to remember one number as you scan: the minimum so far.
- A single pass, O(n) time and O(1) space.

@@ starter
int maxProfit(int* prices, int pricesSize) {
    return 0;
}

@@ solution
int maxProfit(int* prices, int pricesSize) {
    int min_price = INT_MAX;
    int best = 0;
    for (int i = 0; i < pricesSize; i++) {
        if (prices[i] < min_price) {
            min_price = prices[i];
        } else if (prices[i] - min_price > best) {
            best = prices[i] - min_price;
        }
    }
    return best;
}

@@ tests
CASE("example 1") { int a[] = {7, 1, 5, 3, 6, 4}; EXPECT_INT(5, maxProfit(a, 6)); }
CASE("example 2: falling prices") { int a[] = {7, 6, 4, 3, 1}; EXPECT_INT(0, maxProfit(a, 5)); }
CASE("single day") { int a[] = {5}; EXPECT_INT(0, maxProfit(a, 1)); }
CASE("the low comes AFTER the high: can't sell before you buy") { int a[] = {2, 4, 1}; EXPECT_INT(2, maxProfit(a, 3)); }
CASE("two days up") { int a[] = {1, 2}; EXPECT_INT(1, maxProfit(a, 2)); }
CASE("best trade doesn't use the global minimum") { int a[] = {3, 2, 6, 5, 0, 3}; EXPECT_INT(4, maxProfit(a, 6)); }
CASE("100000 days rising") {
    int *a = malloc(sizeof(int) * 100000);
    for (int i = 0; i < 100000; i++) a[i] = i % 10000 == 0 ? 0 : i % 10000;
    EXPECT_INT(9999, maxProfit(a, 100000));
    free(a);
}

@@ approach
### One pass, one variable
Scan left to right while tracking `min_price` (the cheapest buy so far). At each day, the candidate profit is `prices[i] - min_price`. Keep the best.

- **Time:** O(n). **Space:** O(1).

### Why it counts as a "sliding window"
The *left edge* of the window is the cheapest day seen so far; the right edge is today. When a new low appears, the window restarts there. (The two-pointer view: `buy` jumps to `sell` whenever `prices[sell] < prices[buy]`.)

### Pitfalls
- Initialise `min_price` to `INT_MAX`, not `0`, or you'll never "find" a lower price.
- Don't subtract in the wrong order: profit must be `later - earlier`. The case `[2,4,1]` catches that.
- `INT_MAX` as a sentinel is fine here since it is only *compared*, never added to.

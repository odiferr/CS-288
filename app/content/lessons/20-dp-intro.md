---
id: dp-intro
title: Dynamic Programming
zone: arena
emoji: 🧩
minutes: 40
summary: From exponential recursion to memoisation to a loop over a table. The five-step recipe, 1D and 2D tables, and the C-specific pitfalls.
challenge: tests
challengeTitle: Sequences and grids
challenge2: tests
challengeTitle2: Min-cost and subsequences
challenge3: tests
challengeTitle3: Counting ways and LCS
---
@@ body
## What is dynamic programming?

DP sounds scary, but the idea is simple: **if a problem breaks into smaller versions of itself that overlap, solve each small version once and remember the answer.** That's all. Most DP problems on LeetCode follow one of a few shapes, and once you've done three of them they stop feeling like magic.

## Why naive recursion explodes

~~~c run
#include <stdio.h>

static long long calls = 0;

long long fib(int n) {
    calls++;
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);          /* recomputes the same subproblems over and over */
}

int main(void) {
    for (int n = 10; n <= 32; n += 11) {
        calls = 0;
        long long f = fib(n);
        printf("fib(%d) = %lld   (%lld calls)\n", n, f, calls);
    }
    return 0;
}
~~~

`fib(n)` makes about 1.6ⁿ calls. The call tree computes `fib(3)` over and over:

~~~text
                      fib(5)
                    /        \
               fib(4)        fib(3)         ← fib(3) appears twice already
              /     \        /    \
          fib(3)  fib(2)  fib(2) fib(1)
          /    \
      fib(2) fib(1) ...
~~~

**DP = never solve the same subproblem twice.**

## Level 1: memoisation (top-down)

Keep the recursion, but cache answers in an array initialised to a "not computed yet" marker:

~~~c run
#include <stdio.h>
#include <string.h>

static long long memo[91];

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];               /* already solved: reuse */
    return memo[n] = fib(n - 1) + fib(n - 2);        /* solve once, remember */
}

int main(void) {
    memset(memo, -1, sizeof memo);                   /* all bytes 0xFF = -1 for every long long */
    printf("fib(90) = %lld\n", fib(90));
    return 0;
}
~~~

## Level 2: tabulation (bottom-up)

Fill a table in an order where every value you need is already computed. No recursion, so no stack-overflow risk:

~~~c run
#include <stdio.h>

long long fib(int n) {
    if (n < 2) return n;
    long long dp[91];
    dp[0] = 0; dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

/* Level 3: you only ever look back 2 cells, so keep just those: O(1) memory */
long long fib_o1(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
    return a;
}

int main(void) {
    printf("%lld %lld\n", fib(50), fib_o1(50));
    return 0;
}
~~~

## The five-step recipe

For every DP problem, write down:

1. **State**: what does `dp[i]` *mean*, in plain words? ("the number of ways to reach step `i`")
2. **Transition**: how is `dp[i]` computed from smaller states?
3. **Base cases**: which entries are known without computing?
4. **Order**: which direction can you fill in so dependencies are ready first?
5. **Answer**: which cell holds the final answer (`dp[n]`? the max over all cells?)

### Example: climbing stairs

*You can climb 1 or 2 steps at a time. How many ways to reach step n?*

1. State: `ways[i]` = number of ways to reach step `i`.
2. Transition: you arrived from step `i-1` or `i-2`, so `ways[i] = ways[i-1] + ways[i-2]`.
3. Base: `ways[1] = 1`, `ways[2] = 2`.
4. Order: left to right.
5. Answer: `ways[n]`.

It's Fibonacci again. Recognising "this is a known shape in disguise" is most of the skill.

## 2D tables: grid paths

*A robot at the top-left of an m × n grid moves only right or down. How many paths reach the bottom-right?*

~~~c run
#include <stdio.h>

int main(void) {
    enum { M = 4, N = 5 };
    long long dp[M][N];
    for (int r = 0; r < M; r++) {
        for (int c = 0; c < N; c++) {
            if (r == 0 || c == 0) dp[r][c] = 1;                 /* only one way along an edge */
            else dp[r][c] = dp[r - 1][c] + dp[r][c - 1];        /* came from above OR from the left */
        }
    }
    for (int r = 0; r < M; r++) {
        for (int c = 0; c < N; c++) printf("%4lld", dp[r][c]);
        printf("\n");
    }
    printf("paths in a %dx%d grid: %lld\n", M, N, dp[M - 1][N - 1]);
    return 0;
}
~~~

State: `dp[r][c]` = paths to cell `(r,c)`. Transition: sum of the cell above and the cell to the left. Print the table and you'll recognise Pascal's triangle.

## Another shape: "choose the best option"

*Climb stairs where step `i` costs `cost[i]`; each move is 1 or 2 steps; minimise the total.*

State: `dp[i]` = cheapest total to stand on step `i` having paid for it. Transition: `dp[i] = cost[i] + min(dp[i-1], dp[i-2])`. This **min over choices** shape is shared by *Coin Change*, *House Robber* and many others.

## Counting vs optimising

| Question type | Transition combines with | Example |
|---|---|---|
| "How many ways?" | **+** | climbing stairs, grid paths, coin-change ways |
| "Minimum / maximum?" | **min / max** | min-cost stairs, coin change, house robber |
| "Is it possible?" | **or** | subset sum |

## Subsequence DP (a 2D classic)

*Longest common subsequence of two strings:* `dp[i][j]` = LCS length of the first `i` characters of `a` and the first `j` of `b`.

~~~c run
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int lcs(const char *a, const char *b) {
    int n = (int)strlen(a), m = (int)strlen(b);
    int **dp = malloc((n + 1) * sizeof *dp);
    for (int i = 0; i <= n; i++) dp[i] = calloc(m + 1, sizeof **dp);   /* row 0 and column 0 stay 0: an empty string has LCS 0 */

    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;                       /* chars match: extend */
            else dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];       /* skip one char */
        }
    }
    int result = dp[n][m];
    for (int i = 0; i <= n; i++) free(dp[i]);
    free(dp);
    return result;
}

int main(void) {
    printf("lcs(abcde, ace) = %d\n", lcs("abcde", "ace"));
    printf("lcs(AGGTAB, GXTXAYB) = %d\n", lcs("AGGTAB", "GXTXAYB"));
    return 0;
}
~~~

Notice the table is **(n+1) × (m+1)**: the extra row and column hold the base cases.

## C-specific pitfalls

> [!warn] Where DP code goes wrong in C
> - **Off-by-one table size.** If `dp[i]` means "up to and including `n`", you need `n + 1` cells.
> - **Uninitialised tables.** A local `int dp[100];` is garbage. Use `= {0}`, `memset`, or `calloc`.
> - **Big tables on the stack.** `int dp[1000][1000]` is 4 MB, dangerously near the stack limit. Use `malloc`/`calloc` (or `static`) for large sizes.
> - **Overflow.** Counting problems blow past `int` fast. Use `long long`.
> - **"Infinity" arithmetic.** Using `INT_MAX` for "unreachable" and then computing `INT_MAX + 1` is **signed overflow (UB)**. Use `INT_MAX / 2`, or a value like `amount + 1`, or check before adding.

~~~c
int *dp = calloc(n + 1, sizeof *dp);      /* zero-initialised, heap-allocated */
if (!dp) return -1;
/* ... fill ... */
int answer = dp[n];
free(dp);                                  /* free on EVERY return path */
return answer;
~~~

> [!leet] Where this shows up
> *Climbing Stairs*, *House Robber*, *Maximum Subarray* (Kadane), *Coin Change*, *Longest Increasing Subsequence*, *Unique Paths*, *Edit Distance*. Try the recipe on each: define the state *in words* first. Half the battle is naming `dp[i]` precisely.

@@ quiz
? What does memoisation add to a plain recursive solution?
- Parallelism
* A cache so each distinct subproblem is solved only once
- A bigger stack
- Tail-call optimisation
! Top-down DP is recursion plus a lookup table.

? If `dp[i]` depends only on `dp[i-1]` and `dp[i-2]`, how much memory is really required?
- O(n)
- O(n²)
* O(1): two variables are enough
- O(log n)
! Rolling variables replace the table when only a constant number of previous states are used.

? What is wrong here?
~~~c
int dp[n];            /* n = 10 */
dp[n] = 1;
~~~
- Nothing
* `dp[n]` is out of bounds; an array of size `n` has indexes `0..n-1`, so you need `n + 1` cells
- `dp` must be `long long`
- `n` must be a constant
! "Off by one" is the most common DP bug in C. If you need `dp[n]`, allocate `n + 1`.

? Why is `dp[i - 1] + 1` risky when unreachable states are stored as `INT_MAX`?
- It's too slow
* `INT_MAX + 1` is signed overflow, which is undefined behaviour
- The compiler warns about it
- Addition is not allowed on `INT_MAX`
! Use `INT_MAX / 2` (or `amount + 1`) as the sentinel, or skip unreachable states.

? For "how many different ways can I do X?" problems, how are sub-results usually combined?
- By taking the minimum
* By adding them
- By multiplying everything
- By taking the maximum
! Counting problems add the number of ways from each choice; optimisation problems take min or max.

? Which declaration is most dangerous inside a function?
- `int dp[100];`
* `long long dp[1000][1000];`
- `int dp[5][5];`
- `char buf[64];`
! 8 MB of stack space (the usual limit) is exhausted by a single 8 MB local. Use `calloc` or `static`.

@@ task
Implement three DP functions:

- `long long fib(int n)`: `fib(0)=0`, `fib(1)=1`, ... for `0 <= n <= 90`. Must be **fast** (no exponential recursion)
- `long long count_paths(int rows, int cols)`: unique right/down paths from the top-left to the bottom-right of a `rows × cols` grid (`1 <= rows, cols <= 15`)
- `long long tribonacci(int n)`: `T(0)=0`, `T(1)=1`, `T(2)=1`, and `T(n) = T(n-1) + T(n-2) + T(n-3)` for `n >= 3` (`n <= 60`)

@@ hints
- `fib` and `tribonacci`: iterate keeping the last two (or three) values in variables.
- `count_paths`: `dp[r][c] = dp[r-1][c] + dp[r][c-1]`, with 1s along the first row and column. A `long long dp[16][16]` is plenty.

@@ starter
long long fib(int n) {
    /* TODO */
    return 0;
}

long long count_paths(int rows, int cols) {
    /* TODO */
    return 0;
}

long long tribonacci(int n) {
    /* TODO */
    return 0;
}

@@ solution
long long fib(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long long t = a + b;
        a = b;
        b = t;
    }
    return a;
}

long long count_paths(int rows, int cols) {
    long long dp[16][16];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            dp[r][c] = (r == 0 || c == 0) ? 1 : dp[r - 1][c] + dp[r][c - 1];
    return dp[rows - 1][cols - 1];
}

long long tribonacci(int n) {
    if (n == 0) return 0;
    if (n <= 2) return 1;
    long long a = 0, b = 1, c = 1;
    for (int i = 3; i <= n; i++) {
        long long next = a + b + c;
        a = b; b = c; c = next;
    }
    return c;
}

@@ tests
CASE("fib: small values") { EXPECT_INT(0, fib(0)); EXPECT_INT(1, fib(1)); EXPECT_INT(55, fib(10)); }
CASE("fib(50) must be fast") { EXPECT_INT(12586269025LL, fib(50)); }
CASE("fib(90) needs long long") { EXPECT_INT(2880067194370816120LL, fib(90)); }
CASE("count_paths") {
    EXPECT_INT(1, count_paths(1, 1));
    EXPECT_INT(6, count_paths(3, 3));
    EXPECT_INT(28, count_paths(3, 7));
    EXPECT_INT(1, count_paths(1, 9));
}
CASE("count_paths: 15 x 15") { EXPECT_INT(40116600LL, count_paths(15, 15)); }
CASE("tribonacci: small") { EXPECT_INT(0, tribonacci(0)); EXPECT_INT(1, tribonacci(1)); EXPECT_INT(1, tribonacci(2)); EXPECT_INT(2, tribonacci(3)); EXPECT_INT(4, tribonacci(4)); EXPECT_INT(7, tribonacci(5)); }
CASE("tribonacci: larger values") { EXPECT_INT(1389537, tribonacci(25)); EXPECT_INT(615693474LL, tribonacci(35)); }

@@ task2
Two more shapes:

- `int min_cost_climbing(const int *cost, int n)`: `cost[i]` is the price of standing on step `i`. After paying you can climb 1 or 2 steps. You may **start on step 0 or step 1**, and the goal is to reach the top (one past the last step). Return the minimum total cost (`n >= 2`)
- `int lis_length(const int *a, int n)`: the length of the **longest strictly increasing subsequence** (elements in order, not necessarily adjacent). Use `dp[i]` = length of the best subsequence **ending at** `i`; O(n²) is fine (`n <= 2000`). `{10, 9, 2, 5, 3, 7, 101, 18}` → `4`

@@ hints2
- `min_cost_climbing`: `dp[i] = cost[i] + min(dp[i-1], dp[i-2])`. The answer is `min(dp[n-1], dp[n-2])`. Two rolling variables suffice.
- `lis_length`: `dp[i] = 1 + max(dp[j])` over all `j < i` with `a[j] < a[i]` (or 1 if there is none). The answer is the maximum `dp[i]`.

@@ starter2
int min_cost_climbing(const int *cost, int n) {
    /* TODO */
    return 0;
}

int lis_length(const int *a, int n) {
    /* TODO */
    return 0;
}

@@ solution2
int min_cost_climbing(const int *cost, int n) {
    int a = cost[0], b = cost[1];
    for (int i = 2; i < n; i++) {
        int c = cost[i] + (a < b ? a : b);
        a = b;
        b = c;
    }
    return a < b ? a : b;
}

int lis_length(const int *a, int n) {
    if (n == 0) return 0;
    int *dp = malloc(sizeof(int) * n);
    int best = 0;
    for (int i = 0; i < n; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++)
            if (a[j] < a[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
        if (dp[i] > best) best = dp[i];
    }
    free(dp);
    return best;
}

@@ tests2
CASE("min_cost_climbing: LeetCode examples") {
    int a[] = {10, 15, 20};
    EXPECT_INT(15, min_cost_climbing(a, 3));
    int b[] = {1, 100, 1, 1, 1, 100, 1, 1, 100, 1};
    EXPECT_INT(6, min_cost_climbing(b, 10));
}
CASE("min_cost_climbing: two steps") { int a[] = {5, 3}; EXPECT_INT(3, min_cost_climbing(a, 2)); }
CASE("min_cost_climbing: all equal") { int a[] = {2, 2, 2, 2}; EXPECT_INT(4, min_cost_climbing(a, 4)); }
CASE("lis_length: examples") { int a[] = {10, 9, 2, 5, 3, 7, 101, 18}; EXPECT_INT(4, lis_length(a, 8)); int b[] = {0, 1, 0, 3, 2, 3}; EXPECT_INT(4, lis_length(b, 6)); }
CASE("lis_length: equal values are not strictly increasing") { int a[] = {7, 7, 7, 7}; EXPECT_INT(1, lis_length(a, 4)); }
CASE("lis_length: sorted, reversed, single, empty") { int a[] = {1, 2, 3, 4, 5}; EXPECT_INT(5, lis_length(a, 5)); int b[] = {5, 4, 3, 2, 1}; EXPECT_INT(1, lis_length(b, 5)); int c[] = {9}; EXPECT_INT(1, lis_length(c, 1)); EXPECT_INT(0, lis_length(NULL, 0)); }
CASE("lis_length: 2000 elements") { int n = 2000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = i; EXPECT_INT(2000, lis_length(a, n)); free(a); }

@@ task3
Two classic table fills:

- `long long count_change_ways(const int *coins, int n, int amount)`: the number of **combinations** of coins (unlimited supply, order doesn't matter) that sum to `amount`. `amount = 0` has exactly **1** way (use no coins). Hint: loop over the coins on the **outside**, amounts on the inside, with `dp[a] += dp[a - coin]`
- `int lcs_length(const char *a, const char *b)`: the length of the **longest common subsequence** (strings up to a few hundred characters)

@@ hints3
- `count_change_ways`: `dp[0] = 1`. For each coin, for `a` from `coin` to `amount`: `dp[a] += dp[a - coin]`. The coin loop being outermost ensures each *combination* is counted once (not each ordering).
- `lcs_length`: a `(n+1) × (m+1)` table. If `a[i-1] == b[j-1]` then `dp[i][j] = dp[i-1][j-1] + 1`, else the max of `dp[i-1][j]` and `dp[i][j-1]`.

@@ starter3
long long count_change_ways(const int *coins, int n, int amount) {
    /* TODO */
    return 0;
}

int lcs_length(const char *a, const char *b) {
    /* TODO */
    return 0;
}

@@ solution3
long long count_change_ways(const int *coins, int n, int amount) {
    long long *dp = calloc((size_t)amount + 1, sizeof(long long));
    dp[0] = 1;
    for (int c = 0; c < n; c++)
        for (int a = coins[c]; a <= amount; a++)
            dp[a] += dp[a - coins[c]];
    long long result = dp[amount];
    free(dp);
    return result;
}

int lcs_length(const char *a, const char *b) {
    int n = (int)strlen(a), m = (int)strlen(b);
    int **dp = malloc(sizeof(int *) * (n + 1));
    for (int i = 0; i <= n; i++) dp[i] = calloc((size_t)m + 1, sizeof(int));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
        }
    }
    int result = dp[n][m];
    for (int i = 0; i <= n; i++) free(dp[i]);
    free(dp);
    return result;
}

@@ tests3
CASE("count_change_ways: LeetCode examples") { int c1[] = {1, 2, 5}; EXPECT_INT(4, count_change_ways(c1, 3, 5)); int c2[] = {2}; EXPECT_INT(0, count_change_ways(c2, 1, 3)); int c3[] = {10}; EXPECT_INT(1, count_change_ways(c3, 1, 10)); }
CASE("count_change_ways: amount 0 has one way") { int c[] = {1, 2, 5}; EXPECT_INT(1, count_change_ways(c, 3, 0)); }
CASE("count_change_ways: combinations, not orderings") { int c[] = {1, 2}; EXPECT_INT(3, count_change_ways(c, 2, 4)); EXPECT_INT(541, count_change_ways((int[]){1, 2, 5}, 3, 100)); }
CASE("count_change_ways: a single coin of 1") { int c[] = {1}; EXPECT_INT(1, count_change_ways(c, 1, 1000)); }
CASE("lcs_length: classics") { EXPECT_INT(3, lcs_length("abcde", "ace")); EXPECT_INT(3, lcs_length("abc", "abc")); EXPECT_INT(0, lcs_length("abc", "def")); EXPECT_INT(4, lcs_length("AGGTAB", "GXTXAYB")); }
CASE("lcs_length: empty strings and order matters") { EXPECT_INT(0, lcs_length("", "abc")); EXPECT_INT(0, lcs_length("abc", "")); EXPECT_INT(1, lcs_length("ab", "ba")); }
CASE("lcs_length: 300-character strings") { char a[301], b[301]; for (int i = 0; i < 300; i++) { a[i] = (char)('a' + i % 7); b[i] = (char)('a' + i % 7); } a[300] = b[300] = 0; EXPECT_INT(300, lcs_length(a, b)); }

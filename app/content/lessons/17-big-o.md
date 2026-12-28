---
id: big-o
title: Big-O & Reading Constraints
zone: arena
emoji: ⏱️
minutes: 30
summary: Count steps instead of seconds, recognise the common complexity classes, and learn to pick an algorithm from the input size, the skill that decides most LeetCode problems.
challenge: tests
challengeTitle: Closed forms
challenge2: tests
challengeTitle2: Make it fast
---
@@ body
## Why complexity matters

Two correct programs can differ by a factor of a million in speed. On LeetCode (and in interviews) a correct but slow answer is a **Time Limit Exceeded**. **Big-O notation** describes how the work grows as the input grows, ignoring machine speed and constant factors.

- **n** = the size of the input (array length, number of nodes, a number's magnitude...).
- **O(f(n))** = "the number of basic steps grows roughly like f(n)".

## Counting steps

Count how often the innermost statement runs:

~~~c run
#include <stdio.h>

int main(void) {
    int n = 1000;
    long long ops;

    ops = 0;
    for (int i = 0; i < n; i++) ops++;                           /* one loop */
    printf("single loop:        n=%d -> %lld steps   O(n)\n", n, ops);

    ops = 0;
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) ops++;     /* nested */
    printf("nested loops:       n=%d -> %lld steps   O(n^2)\n", n, ops);

    ops = 0;
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) ops++;  /* all pairs i<j */
    printf("all pairs (i<j):    n=%d -> %lld steps   O(n^2): about n*n/2\n", n, ops);

    ops = 0;
    for (int i = 1; i < n; i *= 2) ops++;                        /* i doubles each time */
    printf("doubling loop:      n=%d -> %lld steps   O(log n)\n", n, ops);

    ops = 0;
    for (int i = 0; i < n; i++) for (int j = 1; j < n; j *= 2) ops++;   /* n times a log n loop */
    printf("loop x doubling:    n=%d -> %lld steps   O(n log n)\n", n, ops);

    ops = 0;
    for (int i = 0; i < n; i++) ops++;
    for (int j = 0; j < n; j++) ops++;                           /* two loops one after another */
    printf("two sequential:     n=%d -> %lld steps   O(n)  (2n, constants are dropped)\n", n, ops);
    return 0;
}
~~~

**Rules of thumb:**

- A loop over `n` things → **O(n)**.
- A loop inside a loop (both over `n`) → **O(n²)**.
- Loops one *after* another → add them → the bigger one wins.
- A loop that **halves or doubles** its variable each time → **O(log n)**.
- Drop constants and lower-order terms: `3n² + 5n + 2` is just O(n²).

## The common classes

| Class | Name | Example | n = 1,000,000 → steps |
|---|---|---|---|
| O(1) | constant | array index, hash lookup | 1 |
| O(log n) | logarithmic | binary search | ~20 |
| O(n) | linear | scan an array once | 10⁶ |
| O(n log n) | linearithmic | good sorts (merge sort, qsort) | ~2 × 10⁷ |
| O(n²) | quadratic | check every pair | 10¹² 💀 |
| O(2ⁿ) | exponential | all subsets, naive Fibonacci | impossible |
| O(n!) | factorial | all permutations | impossible |

~~~c run
#include <stdio.h>
#include <time.h>

int main(void) {
    int n = 30000;
    clock_t t0;
    volatile long long sink = 0;           /* volatile: stop the compiler from deleting our "useless" loops */

    t0 = clock();
    for (int i = 0; i < n; i++) sink += i;
    printf("O(n)   with n=%d: %6.1f ms\n", n, (double)(clock() - t0) * 1000 / CLOCKS_PER_SEC);

    t0 = clock();
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) sink += j;
    printf("O(n^2) with n=%d: %6.1f ms\n", n, (double)(clock() - t0) * 1000 / CLOCKS_PER_SEC);
    return 0;
}
~~~

Multiply the O(n²) time by 10 for `n = 100,000`: you'd be waiting minutes, and that's with *sanitizers* making things slower. Complexity beats raw speed.

## Reading the constraints: your cheat table

LeetCode tells you the input limits **on purpose**. A typical judge does about **10⁸ simple operations per second** (this site's sanitizers make it slower, so aim lower). Match `n` to the algorithm:

| n up to | Affordable complexity | Typical technique |
|---|---|---|
| ≈ 10–12 | O(n!), O(2ⁿ · n) | brute-force permutations, backtracking |
| ≈ 20–25 | O(2ⁿ) | subsets / bitmask |
| ≈ 500 | O(n³) | triple loops |
| ≈ 5,000 | O(n²) | double loops, simple DP |
| ≈ 10⁵ | **O(n log n)** | sorting, binary search, heaps |
| ≈ 10⁶ – 10⁷ | **O(n)** | hash map, two pointers, prefix sums |
| ≈ 10⁹ or more | O(log n) / O(1) | math, binary search on the answer |

> [!tip] The first thing to do on any problem
> Read the constraint on `n`. If it says `1 <= n <= 10^5`, a nested loop is out; you need O(n log n) or better. That one number narrows the solution space more than anything else.

## How to speed an algorithm up

When your first idea is O(n²), reach for one of these:

| Trick | What it does | Typical gain |
|---|---|---|
| **Sort first** | puts equal/near values next to each other | pairs/duplicates in O(n log n) |
| **Hash set / map** | O(1) "seen it?" lookups | O(n²) → O(n) |
| **Two pointers** | moves two indexes monotonically | O(n²) → O(n) |
| **Prefix sums** | O(1) range sums after O(n) setup | O(n·q) → O(n + q) |
| **Binary search** | halves the search space | O(n) → O(log n) |
| **Memoisation / DP** | never solve a subproblem twice | O(2ⁿ) → O(n²) or better |
| **Closed-form math** | replace a loop with a formula | O(n) → O(1) |

~~~c run
#include <stdio.h>

int main(void) {
    long long n = 1000000;

    long long slow = 0;
    for (long long i = 1; i <= n; i++) slow += i;         /* O(n) */

    long long fast = n * (n + 1) / 2;                      /* O(1): Gauss's formula */
    printf("loop: %lld   formula: %lld\n", slow, fast);
    return 0;
}
~~~

## Space complexity

Memory counts too. **Space** = extra memory your algorithm uses beyond the input.

- A few variables → **O(1)**.
- A frequency array of 26 ints → still **O(1)** (a constant).
- A copy of the array or a hash table of `n` entries → **O(n)**.
- **Recursion uses stack space**: a recursive function that goes `n` deep uses O(n) space (and risks a stack overflow).

## Best, worst and amortised

Complexity usually means the **worst case**: linear search is O(n) because the item might be last. Some operations are *occasionally* expensive but cheap on average. **Amortised** O(1): appending to a dynamic array occasionally doubles and copies (O(n)), but spread over all appends it's O(1) each.

## Quick complexity table of things you'll use

| Operation | Cost |
|---|---|
| `a[i]` | O(1) |
| `strlen(s)` | **O(n)**: don't call it in a loop condition! |
| insert at the front of an array | O(n) |
| linked list: access the i-th node | O(i) |
| hash table lookup / insert | O(1) average |
| `qsort` | O(n log n) |
| binary search | O(log n) |
| BFS/DFS on a graph | O(vertices + edges) |
| recursion `f(n) = f(n-1) + f(n-2)` | O(2ⁿ) |

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[5001];
    memset(s, 'a', 5000); s[5000] = 0;

    int count = 0;
    for (size_t i = 0; i < strlen(s); i++) count++;      /* strlen re-scans the whole string EVERY iteration */
    printf("%d   <-- this innocent loop is secretly O(n^2)\n", count);
    return 0;
}
~~~

> [!leet] Interview habit
> After you write a solution, say its time and space complexity out loud, and say *why*: "one pass, so O(n) time; a 26-int table, so O(1) space." Interviewers listen for that.

@@ quiz
? What is the time complexity of this code?
~~~c
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        count++;
~~~
- O(n)
* O(n²)
- O(log n)
- O(2ⁿ)
! The inner loop runs `n` times for each of the `n` outer iterations: n × n.

? What is the complexity of this loop?
~~~c
for (int i = 1; i < n; i *= 2) count++;
~~~
- O(n)
- O(n²)
* O(log n)
- O(1)
! `i` doubles each time, so it reaches `n` after about log₂ n steps.

? The constraint says `1 <= n <= 100,000`. Which complexity is the safe target?
- O(n²)
* O(n log n) or better
- O(2ⁿ)
- O(n!)
! 10⁵ squared is 10¹⁰: too slow. O(n log n) is about 1.7 million steps.

? `for (i = 0; i < strlen(s); i++)` on a string of length `n` is secretly:
- O(n)
* O(n²), because `strlen` scans the whole string each iteration
- O(log n)
- O(1)
! Compute the length once before the loop.

? Which technique turns "check every pair for a sum" from O(n²) into roughly O(n)?
- Bubble sort
* A hash set (or two pointers on a sorted array)
- Recursion
- A bigger array
! For each `x`, ask in O(1) whether `target - x` was already seen.

? What is the space complexity of a solution that keeps one `int count[26]` array, whatever the input length?
- O(n)
- O(26n)
* O(1)
- O(log n)
! The table has a fixed size independent of `n`, so it's constant space.

@@ task
These functions have **obvious slow versions**. The starter contains simple loops that are correct but far too slow for the large tests (they will time out). Replace the loops with **O(1)** or **O(log n)** formulas.

- `long long sum_1_to_n(long long n)`: `1 + 2 + ... + n` (the tests use `n = 2,000,000,000`)
- `long long sum_of_squares(long long n)`: `1² + 2² + ... + n²` using `n(n+1)(2n+1)/6` (tests go up to `n = 1,000,000`)
- `long long count_pairs(long long n)`: the number of pairs `i < j` among `n` items: `n(n-1)/2`
- `int floor_log2(int n)`: the largest `k` with `2^k <= n` for `n >= 1` in O(log n)

@@ hints
- Gauss: `n * (n + 1) / 2`. The product fits in `long long` for `n = 2·10⁹`.
- Multiply first, then divide by 6; the product is always divisible by 6.
- `floor_log2`: count how many times you can halve `n` before it reaches 1 (or shift right).

@@ starter
/* Correct but SLOW. Rewrite each one with a formula. */
long long sum_1_to_n(long long n) {
    long long total = 0;
    for (long long i = 1; i <= n; i++) total += i;
    return total;
}

long long sum_of_squares(long long n) {
    long long total = 0;
    for (long long i = 1; i <= n; i++) total += i * i;
    return total;
}

long long count_pairs(long long n) {
    long long count = 0;
    for (long long i = 0; i < n; i++)
        for (long long j = i + 1; j < n; j++) count++;
    return count;
}

int floor_log2(int n) {
    int k = 0;
    while ((1LL << (k + 1)) <= n) k++;
    return k;
}

@@ solution
long long sum_1_to_n(long long n) {
    return n * (n + 1) / 2;
}

long long sum_of_squares(long long n) {
    return n * (n + 1) * (2 * n + 1) / 6;
}

long long count_pairs(long long n) {
    return n * (n - 1) / 2;
}

int floor_log2(int n) {
    int k = 0;
    while (n > 1) { n >>= 1; k++; }
    return k;
}

@@ tests
CASE("sum_1_to_n: small") { EXPECT_INT(15, sum_1_to_n(5)); EXPECT_INT(1, sum_1_to_n(1)); EXPECT_INT(0, sum_1_to_n(0)); EXPECT_INT(5050, sum_1_to_n(100)); }
CASE("sum_1_to_n: needs O(1) for n = 2,000,000,000") { EXPECT_INT(2000000001000000000LL, sum_1_to_n(2000000000LL)); }
CASE("sum_of_squares: small") { EXPECT_INT(14, sum_of_squares(3)); EXPECT_INT(385, sum_of_squares(10)); EXPECT_INT(0, sum_of_squares(0)); }
CASE("sum_of_squares: n = 1,000,000") { EXPECT_INT(333333833333500000LL, sum_of_squares(1000000)); }
CASE("count_pairs: small") { EXPECT_INT(0, count_pairs(0)); EXPECT_INT(0, count_pairs(1)); EXPECT_INT(1, count_pairs(2)); EXPECT_INT(10, count_pairs(5)); }
CASE("count_pairs: needs O(1) for n = 2,000,000,000") { EXPECT_INT(1999999999000000000LL, count_pairs(2000000000LL)); EXPECT_INT(4999950000LL, count_pairs(100000)); }
CASE("floor_log2") { EXPECT_INT(0, floor_log2(1)); EXPECT_INT(1, floor_log2(2)); EXPECT_INT(1, floor_log2(3)); EXPECT_INT(10, floor_log2(1024)); EXPECT_INT(9, floor_log2(1023)); EXPECT_INT(30, floor_log2(INT_MAX)); }

@@ task2
Real LeetCode-style speed-ups. The starters are correct **brute force** solutions that are too slow for 100,000 elements. Make them fast (hint: sorting helps both).

- `int count_distinct(const int *a, int n)`: the number of distinct values in the array. Aim for O(n log n)
- `long long count_pairs_sum(const int *a, int n, int target)`: the number of index pairs `i < j` with `a[i] + a[j] == target`. Aim for O(n log n); mind duplicates (the answer can be around 5 billion, so use `long long`)

@@ hints2
- `count_distinct`: sort a copy, then count positions where `s[i] != s[i-1]` (the first element always counts).
- `count_pairs_sum`: sort a copy and use two pointers `l`, `r`. When `s[l] + s[r] == target`: if `s[l] == s[r]`, every pair inside the run counts, which is `c * (c - 1) / 2` for run length `c`, and you're done; otherwise count the lengths of the equal run at each end (`cl`, `cr`), add `cl * cr`, and skip both runs.

@@ starter2
/* Correct but O(n^2): too slow for 100,000 elements. */
int count_distinct(const int *a, int n) {
    int distinct = 0;
    for (int i = 0; i < n; i++) {
        int seen = 0;
        for (int j = 0; j < i; j++) if (a[j] == a[i]) { seen = 1; break; }
        if (!seen) distinct++;
    }
    return distinct;
}

long long count_pairs_sum(const int *a, int n, int target) {
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if ((long long)a[i] + a[j] == target) count++;
    return count;
}

@@ solution2
static int cmp_int(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

int count_distinct(const int *a, int n) {
    if (n == 0) return 0;
    int *s = malloc(sizeof(int) * n);
    memcpy(s, a, sizeof(int) * n);
    qsort(s, n, sizeof(int), cmp_int);
    int distinct = 1;
    for (int i = 1; i < n; i++) if (s[i] != s[i - 1]) distinct++;
    free(s);
    return distinct;
}

long long count_pairs_sum(const int *a, int n, int target) {
    if (n < 2) return 0;
    int *s = malloc(sizeof(int) * n);
    memcpy(s, a, sizeof(int) * n);
    qsort(s, n, sizeof(int), cmp_int);
    long long count = 0;
    int l = 0, r = n - 1;
    while (l < r) {
        long long sum = (long long)s[l] + s[r];
        if (sum < target) l++;
        else if (sum > target) r--;
        else {
            if (s[l] == s[r]) {
                long long c = r - l + 1;
                count += c * (c - 1) / 2;
                break;
            }
            int vl = s[l], vr = s[r];
            long long cl = 0, cr = 0;
            while (l <= r && s[l] == vl) { cl++; l++; }
            while (r >= l && s[r] == vr) { cr++; r--; }
            count += cl * cr;
        }
    }
    free(s);
    return count;
}

@@ tests2
CASE("count_distinct: small") { int a[] = {1, 2, 2, 3, 3, 3}; EXPECT_INT(3, count_distinct(a, 6)); int b[] = {7, 7, 7}; EXPECT_INT(1, count_distinct(b, 3)); EXPECT_INT(0, count_distinct(NULL, 0)); int c[] = {5}; EXPECT_INT(1, count_distinct(c, 1)); }
CASE("count_distinct: negatives and extremes") { int a[] = {INT_MIN, INT_MAX, 0, INT_MIN, -1, 0}; EXPECT_INT(4, count_distinct(a, 6)); }
CASE("count_distinct: 100000 all different") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = (int)(((long long)i * 7919) % 100003); EXPECT_INT(n, count_distinct(a, n)); free(a); }
CASE("count_distinct: 100000 elements, 1000 distinct") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = i % 1000; EXPECT_INT(1000, count_distinct(a, n)); free(a); }
CASE("count_pairs_sum: small") { int a[] = {1, 2, 3, 4, 3}; EXPECT_INT(2, count_pairs_sum(a, 5, 6)); int b[] = {1, 1, 1}; EXPECT_INT(3, count_pairs_sum(b, 3, 2)); int c[] = {5}; EXPECT_INT(0, count_pairs_sum(c, 1, 10)); }
CASE("count_pairs_sum: duplicates on both sides") { int a[] = {1, 5, 5, 5, 9}; EXPECT_INT(4, count_pairs_sum(a, 5, 10)); int b[] = {2, 2, 8, 8, 8}; EXPECT_INT(6, count_pairs_sum(b, 5, 10)); }
CASE("count_pairs_sum: none, negatives, and unsorted input") { int a[] = {1, 2, 3}; EXPECT_INT(0, count_pairs_sum(a, 3, 100)); int b[] = {-3, 3, 0, 0, -3}; EXPECT_INT(3, count_pairs_sum(b, 5, 0)); int c[] = {9, 1, 5, 5, 5}; EXPECT_INT(4, count_pairs_sum(c, 5, 10)); }
CASE("count_pairs_sum: 100000 equal values gives about 5 billion pairs") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = 1; EXPECT_INT(4999950000LL, count_pairs_sum(a, n, 2)); free(a); }
CASE("count_pairs_sum: 100000 distinct values") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = i; EXPECT_INT(49999, count_pairs_sum(a, n, 100000)); free(a); }

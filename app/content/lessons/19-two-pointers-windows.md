---
id: two-pointers-windows
title: Two Pointers & Sliding Windows
zone: arena
emoji: 🪟
minutes: 35
summary: Turn O(n²) into O(n) by moving two indexes in a disciplined way. Four templates cover a huge share of array and string problems.
challenge: tests
challengeTitle: Two pointers
challenge2: tests
challengeTitle2: Sliding windows
challenge3: tests
challengeTitle3: Window drills
---
@@ body
## The core idea

A brute-force solution checks every pair or every subarray: O(n²). Often, a second index can be moved **monotonically** (never backwards), so each index crosses the array only once: **O(n)** in total.

Four shapes to recognise:

| Shape | Signal in the problem | Examples |
|---|---|---|
| **Opposite ends** | sorted array, pair conditions, palindromes | Two Sum II, Container With Most Water, 3Sum, Valid Palindrome |
| **Read / write (fast & slow)** | in-place removal or compaction | Remove Duplicates, Move Zeroes, Remove Element |
| **Fixed window** | "subarray of size k" | max sum of k consecutive elements |
| **Variable window** | "longest/shortest subarray such that…" | Longest Substring Without Repeating Characters |

## 1. Opposite ends

On a **sorted** array: if `a[l] + a[r]` is too small, the only way to increase the sum is to move `l` right (moving `r` left would make it even smaller). Each step discards a whole row of candidate pairs.

~~~c run
#include <stdio.h>

int has_pair(const int *a, int n, int target) {
    int l = 0, r = n - 1;
    while (l < r) {                      /* l < r: a pair needs two DIFFERENT elements */
        int sum = a[l] + a[r];
        if (sum == target) return 1;
        if (sum < target) l++;           /* need a bigger sum: advance the small end */
        else              r--;           /* need a smaller sum: retreat the big end */
    }
    return 0;
}

int main(void) {
    int a[] = {1, 2, 4, 7, 11, 15};
    printf("9? %d   10? %d   26? %d\n", has_pair(a, 6, 9), has_pair(a, 6, 10), has_pair(a, 6, 26));
    return 0;
}
~~~

Trace `target = 9`: `(1,15)=16` too big → `r--` · `(1,11)=12` too big → `r--` · `(1,7)=8` too small → `l++` · `(2,7)=9` ✓.

The same shape checks **palindromes** (compare `s[l]` and `s[r]`, move both inward) and solves *Container With Most Water*.

## 2. Read pointer, write pointer

To compact an array **in place**, use two indexes: `fast` reads every element, `slow` marks where the next *kept* element goes.

~~~c run
#include <stdio.h>

/* keep only non-zero elements, in order; returns the new length */
int compact(int *a, int n) {
    int slow = 0;
    for (int fast = 0; fast < n; fast++) {
        if (a[fast] != 0) a[slow++] = a[fast];
    }
    return slow;
}

int main(void) {
    int a[] = {0, 3, 0, 0, 8, 5, 0};
    int k = compact(a, 7);
    for (int i = 0; i < k; i++) printf("%d ", a[i]);
    printf("(length %d)\n", k);
    return 0;
}
~~~

The invariant: **`a[0..slow)` always holds the answer so far**, and `slow <= fast`, so writes never overwrite unread data. This one pattern solves *Remove Duplicates*, *Remove Element* and *Move Zeroes*.

## 3. Fixed-size window

Don't recompute the sum of every window from scratch: **slide**, adding the element that enters and subtracting the one that leaves.

~~~c run
#include <stdio.h>

int max_window_sum(const int *a, int n, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];       /* the first window */
    int best = sum;
    for (int i = k; i < n; i++) {
        sum += a[i] - a[i - k];                    /* add the new right edge, drop the old left edge */
        if (sum > best) best = sum;
    }
    return best;
}

int main(void) {
    int a[] = {1, 4, 2, 10, 2, 3, 1, 0, 20};
    printf("best sum of 4 in a row = %d\n", max_window_sum(a, 9, 4));
    return 0;
}
~~~

~~~text
  a:   1  4  2 10  2  3  1  0 20          k = 4
       [1  4  2 10]            = 17
          [4  2 10  2]         = 17 - 1 + 2 = 18
             [2 10  2  3]      = 18 - 4 + 3 = 17
~~~

## 4. Variable-size window

*Expand* the right edge every step. Whenever the window becomes **invalid**, *shrink* from the left until it's valid again. Record the best at each step. Here: the longest subarray whose sum stays `<= limit` (all values non-negative).

~~~c run
#include <stdio.h>

int longest_at_most(const int *a, int n, int limit) {
    int best = 0, sum = 0, l = 0;
    for (int r = 0; r < n; r++) {
        sum += a[r];                          /* expand */
        while (sum > limit && l <= r) {       /* invalid? shrink until valid again */
            sum -= a[l];
            l++;
        }
        if (r - l + 1 > best) best = r - l + 1;   /* the window is [l, r] */
    }
    return best;
}

int main(void) {
    int a[] = {1, 2, 3, 4, 5};
    printf("longest with sum <= 9: %d\n", longest_at_most(a, 5, 9));   /* 2+3+4 */
    return 0;
}
~~~

The nested `while` looks like O(n²), but `l` only ever increases, so over the whole run both `l` and `r` move at most `n` steps: **O(n)** total. This *amortised* argument shows up constantly.

> [!warn] Negative numbers break the shrinking logic
> The window template relies on "removing elements can only fix validity". With **negative** numbers and a sum condition, shrinking could *increase* the sum. In that case think prefix sums plus a hash map instead.

### The template

~~~text
  for r in 0..n-1:
      add a[r] to the window state
      while window is invalid:
          remove a[l] from the state; l++
      update answer using the window [l, r]
~~~

What counts as "state" depends on the problem: a **sum**, a **count of 0s**, a **frequency array** (for "at most k distinct" or "no repeats"), a **vowel counter**.

## Strings work the same way

A string is just a `char` array, so every template applies. Palindromes use opposite ends. "Longest substring without repeats" is a variable window that tracks a `last_seen[256]` table. "Maximum vowels in a window of size k" is a fixed window with a counter.

~~~c run
#include <stdio.h>

static int is_vowel(char c) { return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u'; }

int max_vowels(const char *s, int k) {
    int n = 0, count = 0, best = 0;
    while (s[n]) n++;
    for (int i = 0; i < n; i++) {
        count += is_vowel(s[i]);                 /* enters the window */
        if (i >= k) count -= is_vowel(s[i - k]); /* leaves the window */
        if (count > best) best = count;
    }
    return best;
}

int main(void) {
    printf("%d\n", max_vowels("abciiidef", 3));    /* "iii" -> 3 */
    return 0;
}
~~~

> [!leet] Where this shows up
> *Valid Palindrome*, *Move Zeroes*, *Container With Most Water*, *3Sum*, *Best Time to Buy and Sell Stock*, *Longest Substring Without Repeating Characters*. When the statement says "contiguous", "substring" or "subarray", or gives a sorted array and wants a pair, think pointers.

@@ quiz
? Why is the variable-window template O(n) even though it has a `while` inside a `for`?
- It isn't; it is O(n²)
* The left pointer only moves forward, so across the whole run both pointers move at most n times
- The inner loop runs only once
- Because `n` is small
! Each element enters the window once and leaves at most once: an *amortised* bound.

? In the opposite-ends technique on a sorted array, `a[l] + a[r] < target`. What should you do?
- `r--`
* `l++`
- Return false
- `l--`
! The sum is too small and the only way to increase it is a larger left element. Moving `r` left would decrease it further.

? What is the invariant of the read/write compaction loop?
- `slow` is always equal to `fast`
* `a[0..slow)` contains exactly the kept elements seen so far
- `fast` is always behind `slow`
- The array is sorted
! `fast` reads and `slow` writes; `slow <= fast`, so writes never clobber unread data.

? For a fixed window of size `k`, how do you update the running sum when the window moves one step right (at index `i >= k`)?
- Recompute all `k` values
* `sum += a[i] - a[i - k]`
- `sum -= a[i]`
- `sum = a[i]`
! One element enters (`a[i]`), one leaves (`a[i-k]`), so each step is O(1).

? Which input breaks the "shrink while sum > limit" window technique?
- Very large arrays
- Arrays with duplicates
* Arrays that contain negative numbers
- Sorted arrays
! The technique assumes shrinking never increases the sum; negatives violate it.

? You have a **sorted** array and must decide whether two different elements add up to a target. What's the best fit?
- Nested loops
* Two pointers from both ends
- A sliding window of fixed size
- Recursion
! The sorted order lets you discard one end each step, finishing in O(n) with O(1) extra memory.

@@ task
Warm up with **two-pointer** routines:

- `int has_pair_sum(const int *a, int n, int target)`: `a` is sorted ascending; is there a pair of **different indexes** `i < j` with `a[i] + a[j] == target`? (O(n))
- `int remove_duplicates_sorted(int *a, int n)`: de-duplicate a sorted array **in place**, returning the new length
- `int remove_element(int *a, int n, int val)`: remove every element equal to `val` **in place**, keeping the order of the others; return the new length
- `void sorted_squares(const int *a, int n, int *out)`: `a` is sorted ascending and may contain negatives; write the **squares in ascending order** into `out` in O(n) (compare `a[l]²` and `a[r]²` and fill `out` from the back)

@@ hints
- `has_pair_sum`: `l = 0, r = n - 1`, loop while `l < r`.
- `remove_duplicates_sorted` / `remove_element`: the read/write template; handle `n == 0`.
- `sorted_squares`: the largest square is at one of the two ends. Fill `out[n-1]`, `out[n-2]`, ... by comparing `a[l]*a[l]` with `a[r]*a[r]`.

@@ starter
int has_pair_sum(const int *a, int n, int target) {
    /* TODO */
    return 0;
}

int remove_duplicates_sorted(int *a, int n) {
    /* TODO */
    return 0;
}

int remove_element(int *a, int n, int val) {
    /* TODO */
    return 0;
}

void sorted_squares(const int *a, int n, int *out) {
    /* TODO */
}

@@ solution
int has_pair_sum(const int *a, int n, int target) {
    int l = 0, r = n - 1;
    while (l < r) {
        long long sum = (long long)a[l] + a[r];
        if (sum == target) return 1;
        if (sum < target) l++;
        else r--;
    }
    return 0;
}

int remove_duplicates_sorted(int *a, int n) {
    if (n == 0) return 0;
    int slow = 1;
    for (int fast = 1; fast < n; fast++) {
        if (a[fast] != a[slow - 1]) a[slow++] = a[fast];
    }
    return slow;
}

int remove_element(int *a, int n, int val) {
    int slow = 0;
    for (int fast = 0; fast < n; fast++)
        if (a[fast] != val) a[slow++] = a[fast];
    return slow;
}

void sorted_squares(const int *a, int n, int *out) {
    int l = 0, r = n - 1;
    for (int k = n - 1; k >= 0; k--) {
        long long sl = (long long)a[l] * a[l], sr = (long long)a[r] * a[r];
        if (sl > sr) { out[k] = (int)sl; l++; }
        else { out[k] = (int)sr; r--; }
    }
}

@@ tests
CASE("has_pair_sum: sorted example") {
    int a[] = {1, 2, 4, 7, 11, 15};
    EXPECT_BOOL(1, has_pair_sum(a, 6, 9));
    EXPECT_BOOL(1, has_pair_sum(a, 6, 26));
    EXPECT_BOOL(0, has_pair_sum(a, 6, 10));
    EXPECT_BOOL(0, has_pair_sum(a, 6, 2));
}
CASE("has_pair_sum: needs two different elements") {
    int a[] = {5}; EXPECT_BOOL(0, has_pair_sum(a, 1, 10));
    int b[] = {5, 5}; EXPECT_BOOL(1, has_pair_sum(b, 2, 10));
    EXPECT_BOOL(0, has_pair_sum(NULL, 0, 0));
}
CASE("remove_duplicates_sorted") {
    int a[] = {1, 1, 2, 2, 2, 3, 5, 5};
    int k = remove_duplicates_sorted(a, 8);
    EXPECT_ARR(a, k, 1, 2, 3, 5);
}
CASE("remove_duplicates_sorted: edge cases") {
    int a[] = {4, 5, 6}; EXPECT_INT(3, remove_duplicates_sorted(a, 3));
    int b[] = {7, 7, 7}; EXPECT_INT(1, remove_duplicates_sorted(b, 3)); EXPECT_INT(7, b[0]);
    EXPECT_INT(0, remove_duplicates_sorted(NULL, 0));
}
CASE("remove_element") { int a[] = {3, 2, 2, 3}; int k = remove_element(a, 4, 3); EXPECT_ARR(a, k, 2, 2); int b[] = {0, 1, 2, 2, 3, 0, 4, 2}; k = remove_element(b, 8, 2); EXPECT_ARR(b, k, 0, 1, 3, 0, 4); }
CASE("remove_element: nothing, everything, empty") { int a[] = {1, 2, 3}; EXPECT_INT(3, remove_element(a, 3, 9)); int b[] = {4, 4, 4}; EXPECT_INT(0, remove_element(b, 3, 4)); EXPECT_INT(0, remove_element(NULL, 0, 1)); }
CASE("sorted_squares") { int a[] = {-4, -1, 0, 3, 10}; int out[5]; sorted_squares(a, 5, out); EXPECT_ARR(out, 5, 0, 1, 9, 16, 100); int b[] = {-7, -3, 2, 3, 11}; sorted_squares(b, 5, out); EXPECT_ARR(out, 5, 4, 9, 9, 49, 121); }
CASE("sorted_squares: all negative, all positive, single") { int a[] = {-3, -2, -1}; int out[3]; sorted_squares(a, 3, out); EXPECT_ARR(out, 3, 1, 4, 9); int b[] = {1, 2, 3}; sorted_squares(b, 3, out); EXPECT_ARR(out, 3, 1, 4, 9); int c[] = {-5}; int o1[1]; sorted_squares(c, 1, o1); EXPECT_ARR(o1, 1, 25); }

@@ task2
Practise **sliding windows**:

- `int max_window_sum(const int *a, int n, int k)`: the maximum sum of any `k` consecutive elements (`1 <= k <= n`), O(n)
- `int longest_subarray_at_most(const int *a, int n, int limit)`: the length of the longest contiguous subarray of **non-negative** numbers with sum `<= limit` (0 if none), O(n); the tests use 100,000 elements
- `int min_len_subarray_at_least(const int *a, int n, int target)`: the length of the **shortest** contiguous subarray of **positive** numbers whose sum is `>= target`, or `0` if there is none (this is LeetCode 209). The window shrinks while it is *still valid*

@@ hints2
- `longest_subarray_at_most`: for each `r`, add `a[r]`; `while (sum > limit && l <= r) sum -= a[l++];` then record `r - l + 1`.
- `min_len_subarray_at_least`: for each `r`, add `a[r]`; **while `sum >= target`**, record `r - l + 1` and then remove `a[l]` and `l++`.

@@ starter2
int max_window_sum(const int *a, int n, int k) {
    /* TODO */
    return 0;
}

int longest_subarray_at_most(const int *a, int n, int limit) {
    /* TODO */
    return 0;
}

int min_len_subarray_at_least(const int *a, int n, int target) {
    /* TODO */
    return 0;
}

@@ solution2
int max_window_sum(const int *a, int n, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < n; i++) {
        sum += a[i] - a[i - k];
        if (sum > best) best = sum;
    }
    return best;
}

int longest_subarray_at_most(const int *a, int n, int limit) {
    int best = 0, l = 0;
    long long sum = 0;
    for (int r = 0; r < n; r++) {
        sum += a[r];
        while (sum > limit && l <= r) sum -= a[l++];
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}

int min_len_subarray_at_least(const int *a, int n, int target) {
    int best = 0, l = 0;
    long long sum = 0;
    for (int r = 0; r < n; r++) {
        sum += a[r];
        while (sum >= target) {
            if (best == 0 || r - l + 1 < best) best = r - l + 1;
            sum -= a[l++];
        }
    }
    return best;
}

@@ tests2
CASE("max_window_sum") {
    int a[] = {1, 4, 2, 10, 2, 3, 1, 0, 20};
    EXPECT_INT(24, max_window_sum(a, 9, 4));
    EXPECT_INT(20, max_window_sum(a, 9, 1));
    EXPECT_INT(43, max_window_sum(a, 9, 9));
}
CASE("max_window_sum: all negative") { int a[] = {-3, -1, -2, -5}; EXPECT_INT(-3, max_window_sum(a, 4, 2)); }
CASE("longest_subarray_at_most: small") {
    int a[] = {1, 2, 3, 4, 5};
    EXPECT_INT(3, longest_subarray_at_most(a, 5, 9));
    int b[] = {5, 5, 5};
    EXPECT_INT(0, longest_subarray_at_most(b, 3, 4));
    EXPECT_INT(3, longest_subarray_at_most(b, 3, 100));
    int c[] = {0, 0, 7, 0};
    EXPECT_INT(2, longest_subarray_at_most(c, 4, 0));
}
CASE("longest_subarray_at_most: 100000 elements must be O(n)") {
    int *a = malloc(sizeof(int) * 100000);
    for (int i = 0; i < 100000; i++) a[i] = 1;
    EXPECT_INT(50000, longest_subarray_at_most(a, 100000, 50000));
    free(a);
}
CASE("min_len_subarray_at_least: LeetCode examples") {
    int a[] = {2, 3, 1, 2, 4, 3}; EXPECT_INT(2, min_len_subarray_at_least(a, 6, 7));
    int b[] = {1, 4, 4}; EXPECT_INT(1, min_len_subarray_at_least(b, 3, 4));
    int c[] = {1, 1, 1, 1, 1, 1, 1, 1}; EXPECT_INT(0, min_len_subarray_at_least(c, 8, 11));
}
CASE("min_len_subarray_at_least: whole array, single element") { int a[] = {1, 2, 3}; EXPECT_INT(3, min_len_subarray_at_least(a, 3, 6)); int b[] = {5}; EXPECT_INT(1, min_len_subarray_at_least(b, 1, 5)); EXPECT_INT(0, min_len_subarray_at_least(b, 1, 6)); }
CASE("min_len_subarray_at_least: 100000 elements must be O(n)") { int *a = malloc(sizeof(int) * 100000); for (int i = 0; i < 100000; i++) a[i] = 1; EXPECT_INT(50000, min_len_subarray_at_least(a, 100000, 50000)); free(a); }

@@ task3
Two more window problems:

- `int max_vowels(const char *s, int k)`: the maximum number of vowels (`a e i o u`, lowercase) in any substring of length `k` (`1 <= k <= strlen(s)`): a **fixed** window
- `int longest_ones(const int *a, int n, int k)`: `a` contains only `0`s and `1`s. The length of the longest subarray that has **at most `k` zeros** (you may "flip" up to `k` zeros into ones): a **variable** window that counts zeros (this is LeetCode 1004)

@@ hints3
- `max_vowels`: add the entering character if it's a vowel, subtract the leaving one (`s[i - k]`) once `i >= k`.
- `longest_ones`: keep `zeros` in the window; when `zeros > k`, shrink from the left (decrement `zeros` when you remove a 0).

@@ starter3
int max_vowels(const char *s, int k) {
    /* TODO */
    return 0;
}

int longest_ones(const int *a, int n, int k) {
    /* TODO */
    return 0;
}

@@ solution3
static int vowel(char c) { return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u'; }

int max_vowels(const char *s, int k) {
    int n = (int)strlen(s), count = 0, best = 0;
    for (int i = 0; i < n; i++) {
        count += vowel(s[i]);
        if (i >= k) count -= vowel(s[i - k]);
        if (count > best) best = count;
    }
    return best;
}

int longest_ones(const int *a, int n, int k) {
    int best = 0, l = 0, zeros = 0;
    for (int r = 0; r < n; r++) {
        if (a[r] == 0) zeros++;
        while (zeros > k) {
            if (a[l] == 0) zeros--;
            l++;
        }
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}

@@ tests3
CASE("max_vowels") { EXPECT_INT(3, max_vowels("abciiidef", 3)); EXPECT_INT(2, max_vowels("aeiou", 2)); EXPECT_INT(2, max_vowels("leetcode", 3)); EXPECT_INT(0, max_vowels("rhythms", 4)); }
CASE("max_vowels: window equal to the string, and k = 1") { EXPECT_INT(5, max_vowels("aeiou", 5)); EXPECT_INT(1, max_vowels("bcdae", 1)); EXPECT_INT(0, max_vowels("xyz", 3)); }
CASE("max_vowels: long string") { int n = 100000; char *s = malloc(n + 1); for (int i = 0; i < n; i++) s[i] = (i % 3 == 0) ? 'a' : 'b'; s[n] = 0; EXPECT_INT(34, max_vowels(s, 100)); free(s); }
CASE("longest_ones: LeetCode examples") {
    int a[] = {1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0}; EXPECT_INT(6, longest_ones(a, 11, 2));
    int b[] = {0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1}; EXPECT_INT(10, longest_ones(b, 19, 3));
}
CASE("longest_ones: k = 0 is the longest run of ones") { int a[] = {1, 1, 0, 1, 1, 1, 0}; EXPECT_INT(3, longest_ones(a, 7, 0)); int z[] = {0, 0}; EXPECT_INT(0, longest_ones(z, 2, 0)); }
CASE("longest_ones: k at least the number of zeros gives the whole array") { int a[] = {0, 1, 0, 0}; EXPECT_INT(4, longest_ones(a, 4, 3)); int b[] = {1, 1, 1}; EXPECT_INT(3, longest_ones(b, 3, 0)); }
CASE("longest_ones: 100000 elements must be O(n)") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = (i % 10 == 0) ? 0 : 1; EXPECT_INT(n, longest_ones(a, n, 10000)); EXPECT_INT(29, longest_ones(a, n, 2)); free(a); }

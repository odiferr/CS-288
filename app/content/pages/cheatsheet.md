## 1 · The 30-second pattern finder

Read the problem, spot the signal, reach for the technique. This table is worth memorising.

| If you see... | Think... | Lesson |
|---|---|---|
| "sorted array", "find a pair/triple that sums to..." | **two pointers** from both ends | Two Pointers & Windows |
| "in place", "remove/move elements", "compact" | **read/write pointers** | Two Pointers & Windows |
| "contiguous subarray / substring of size k" | **fixed sliding window** | Two Pointers & Windows |
| "longest/shortest subarray/substring such that..." | **variable sliding window** | Two Pointers & Windows |
| "have I seen this?", "count occurrences", "pair that sums to target" | **hash map / frequency array** | Hash Tables & Counting |
| "sorted", "find the position/first value >= x", "minimise the max" | **binary search** (maybe on the answer) | Sorting & Binary Search |
| "matching brackets", "next greater", "undo", "evaluate expression" | **stack** | Stacks & Queues |
| "level by level", "shortest path (unweighted)", "nearest" | **BFS with a queue** | Stacks & Queues, Grids |
| "connected regions", "islands", "reachable?" | **DFS / flood fill** | Grids, DFS & BFS |
| tree problem | **recursion**: base case `NULL`, combine left/right | Recursion & Binary Trees |
| linked list: reverse, merge, cycle, middle | **dummy head**, `prev/cur/next`, **fast & slow** | Linked Lists |
| "how many ways", "min/max cost", overlapping choices | **dynamic programming** | Dynamic Programming |
| "many range-sum queries" | **prefix sums** | Arrays & Matrices |
| "appears twice except one", "missing number", powers of two | **XOR / bit tricks** | Bit Manipulation & Math |
| "merge overlapping intervals", "k-th largest" | **sort first** (or a heap) | Sorting & Binary Search |

## 2 · Constraints → complexity

An online judge handles roughly 10⁸ simple operations per second. Match the algorithm to the biggest input size `n`:

| n up to | Aim for | Typical technique |
|---|---|---|
| ≈ 10–12 | O(n!) | permutations, backtracking |
| ≈ 20–25 | O(2ⁿ) | subsets, bitmask |
| ≈ 500 | O(n³) | triple loops |
| ≈ 5,000 | O(n²) | double loops, simple DP |
| ≈ 10⁵ | **O(n log n)** | sorting, binary search, heaps |
| ≈ 10⁶–10⁷ | **O(n)** | hash map, two pointers, prefix sums |
| bigger | O(log n) / O(1) | math, binary search on the answer |

## 3 · Reading LeetCode's C signatures

| In the signature | Meaning |
|---|---|
| `int* nums, int numsSize` | an array and its length |
| `char* s` | a NUL-terminated string (use `strlen`) |
| `int* returnSize` | **write the length of your returned array here** (the #1 forgotten step) |
| `int*` return type | return a `malloc`'d array; the caller frees it |
| `int** f(..., int* returnSize, int** returnColumnSizes)` | a `malloc`'d array of `malloc`'d rows; set both outputs |
| `int** grid, int gridSize, int* gridColSize` | rows are separate pointers; `gridColSize[i]` is the width of row `i` |
| `struct ListNode*` / `struct TreeNode*` | node types are given in a comment; `NULL` means empty/none |
| `bool` | already available (`<stdbool.h>`) |

## 4 · Syntax refresher

### Program skeleton and printing

~~~c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    printf("%d %lld %.2f %c %s %zu\n", 42, 9000000000LL, 3.14159, 'A', "text", sizeof(int));
    return 0;
}
~~~

| Specifier | Type | | Specifier | Type |
|---|---|---|---|---|
| `%d` | `int` | | `%c` | `char` |
| `%u` | `unsigned` | | `%s` | string |
| `%lld` | `long long` | | `%p` | pointer |
| `%f` / `%.2f` | `double` | | `%zu` | `size_t` |
| `%x` / `%#x` | hex | | `%%` | a literal `%` |

Reading: `scanf("%d", &x)`, `scanf("%lf", &d)`, `scanf(" %c", &ch)`; check that it returned the number of values you expected.

### Types and limits

| Type | Size | Notes |
|---|---|---|
| `char` | 1 byte | a small integer; `'a'` is 97 |
| `int` | 4 bytes | about ±2.1 × 10⁹ (`INT_MAX`, `INT_MIN` in `<limits.h>`) |
| `long long` | 8 bytes | about ±9.2 × 10¹⁸ |
| `double` | 8 bytes | never compare with `==` |
| `size_t` | 8 bytes | unsigned: `i >= 0` is always true! |

Division: `7 / 2 == 3`, `-7 / 2 == -3`, `-7 % 2 == -1`. Use `(double)a / b` for decimals.

### Operator precedence (high → low)

`()` `[]` `->` `.` · `!` `~` `++` `--` unary `-` casts `sizeof` · `*` `/` `%` · `+` `-` · `<<` `>>` · `<` `<=` `>` `>=` · `==` `!=` · `&` · `^` · `\|` · `&&` · `\|\|` · `?:` · `=` `+=` ...

When in doubt, add parentheses.

### Control flow

~~~c
if (a > b) { ... } else if (a == b) { ... } else { ... }
switch (c) { case 'a': ...; break; default: ...; }
for (int i = 0; i < n; i++) { ... }        /* i = 0..n-1 */
for (int i = n - 1; i >= 0; i--) { ... }   /* backwards: use a signed int */
while (cond) { ... }       do { ... } while (cond);
break;  continue;  return x;
~~~

### Arrays, strings, pointers

~~~c
int a[5] = {0};                        /* zero-filled; indexes 0..4 */
int n = sizeof a / sizeof a[0];        /* length, only where `a` is a real array */
int m[3][4];  m[row][col] = 7;         /* 2D: row-major */

char s[] = "hi";                       /* mutable copy; sizeof = 3 */
const char *p = "hi";                  /* read-only literal */
strlen(s)  strcmp(a, b) == 0  strcpy  snprintf(buf, sizeof buf, "%d", x)

int x = 5; int *q = &x; *q = 6;        /* & = address of, * = follow the pointer */
q + 1                                  /* next element (moves by sizeof(*q) bytes) */
void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }
~~~

### Structs and dynamic memory

~~~c
typedef struct { int x, y; } Point;        Point p = {1, 2};  p.x;  pp->x;
struct Node { int val; struct Node *next; };   /* self-reference needs the full name */

int *a = malloc(n * sizeof *a);            /* n ints, uninitialised */
int *z = calloc(n, sizeof *z);             /* zero-filled */
int *b = realloc(a, 2 * n * sizeof *b);    /* resize; use the RETURNED pointer */
free(a);  a = NULL;                        /* exactly once */
~~~

## 5 · Ready-made helpers

~~~c
/* qsort comparators (never use a - b: it overflows) */
static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}
qsort(nums, n, sizeof(int), cmp_int);

int mid = lo + (hi - lo) / 2;                    /* overflow-safe midpoint */
const int INF = INT_MAX / 2;                     /* "infinity" you can add to */
int count[26] = {0};  count[c - 'a']++;          /* letter frequencies */
int last[256]; memset(last, -1, sizeof last);    /* last position of each byte */
((a % m) + m) % m                                /* non-negative modulo */
(long long)a * b                                 /* widen BEFORE multiplying */
x & (x - 1)    x & -x    x ^ y    1u << i        /* bit tricks */
~~~

## 6 · Pattern templates

### Two pointers (sorted, opposite ends)

~~~c
int l = 0, r = n - 1;
while (l < r) {
    int sum = a[l] + a[r];
    if (sum == target) return true;
    if (sum < target) l++; else r--;
}
~~~

### Read/write pointers (in place)

~~~c
int slow = 0;
for (int fast = 0; fast < n; fast++)
    if (keep(a[fast])) a[slow++] = a[fast];
return slow;                    /* new length */
~~~

### Variable sliding window

~~~c
int l = 0, best = 0;
for (int r = 0; r < n; r++) {
    add(a[r]);                              /* expand */
    while (window_invalid()) { remove(a[l]); l++; }   /* shrink */
    if (r - l + 1 > best) best = r - l + 1;
}
~~~

### Binary search (first index with a[i] >= target)

~~~c
int lo = 0, hi = n;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < target) lo = mid + 1; else hi = mid;
}
return lo;
~~~

### Linked list: dummy head and fast/slow

~~~c
struct ListNode dummy = {0, NULL}, *tail = &dummy;     /* build or merge without special cases */
/* tail->next = node; tail = tail->next; ... */  return dummy.next;

struct ListNode *slow = head, *fast = head;            /* middle / cycle detection */
while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
~~~

### Tree recursion

~~~c
int f(struct TreeNode *t) {
    if (t == NULL) return BASE;
    return combine(t->val, f(t->left), f(t->right));
}
~~~

### BFS on a grid

~~~c
int qr[R * C], qc[R * C], head = 0, tail = 0;
dist[sr][sc] = 0; qr[tail] = sr; qc[tail++] = sc;
while (head < tail) {
    int r = qr[head], c = qc[head++];
    for (int d = 0; d < 4; d++) {
        int nr = r + DR[d], nc = c + DC[d];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;   /* bounds FIRST */
        if (blocked(nr, nc) || dist[nr][nc] != -1) continue;
        dist[nr][nc] = dist[r][c] + 1;                           /* mark when enqueuing */
        qr[tail] = nr; qc[tail++] = nc;
    }
}
~~~

### DP skeleton

~~~c
int *dp = calloc(n + 1, sizeof *dp);     /* state: dp[i] = ... (say it in words!) */
dp[0] = BASE;
for (int i = 1; i <= n; i++) dp[i] = combine(dp[i - 1] /* , dp[i - 2], ... */);
int answer = dp[n];  free(dp);
~~~

## 7 · The 30 at a glance

| # | Problem | Pattern | Key idea |
|---|---|---|---|
| 217 | Contains Duplicate | hashing / sorting | sort and compare neighbours |
| 1 | Two Sum | hash map | have I seen `target - x`? |
| 242 | Valid Anagram | frequency array | `count[c - 'a']` up and down |
| 121 | Best Time to Buy and Sell Stock | one pass | track the minimum so far |
| 125 | Valid Palindrome | two pointers | skip non-alphanumerics from both ends |
| 283 | Move Zeroes | read/write pointers | swap non-zeros forward |
| 136 | Single Number | XOR | pairs cancel |
| 169 | Majority Element | voting | candidate and count |
| 704 | Binary Search | binary search | halve the range |
| 70 | Climbing Stairs | DP | `ways[i] = ways[i-1] + ways[i-2]` |
| 20 | Valid Parentheses | stack | match the most recent opener |
| 206 | Reverse Linked List | pointers | `prev / cur / next` |
| 21 | Merge Two Sorted Lists | dummy head | take the smaller front node |
| 141 | Linked List Cycle | fast & slow | the hare catches the tortoise |
| 104 | Maximum Depth of Binary Tree | tree recursion | `1 + max(left, right)` |
| 226 | Invert Binary Tree | tree recursion | swap the children everywhere |
| 53 | Maximum Subarray | DP (Kadane) | restart when the running sum goes negative |
| 155 | Min Stack | design | store the minimum alongside each value |
| 198 | House Robber | DP | `max(skip, take + two back)` |
| 238 | Product of Array Except Self | prefix / suffix | left product × right product |
| 11 | Container With Most Water | two pointers | move the shorter side |
| 3 | Longest Substring Without Repeating Characters | sliding window | last-seen table |
| 33 | Search in Rotated Sorted Array | binary search | one half is always sorted |
| 15 | 3Sum | sort + two pointers | fix one, two-pointer the rest, skip duplicates |
| 56 | Merge Intervals | sort + sweep | sort by start, extend or start new |
| 322 | Coin Change | DP | `dp[a] = 1 + min(dp[a - coin])` |
| 98 | Validate Binary Search Tree | tree recursion | pass `(low, high)` bounds down |
| 102 | Binary Tree Level Order Traversal | BFS | process `queue size` nodes per level |
| 200 | Number of Islands | grid DFS/BFS | flood fill and count the starts |
| 215 | Kth Largest Element in an Array | sort / heap | min-heap of size k |

## 8 · The C bug checklist

Before you submit, scan for:

1. **Off-by-one**: `<` vs `<=`; indexes `0..n-1`.
2. **Uninitialised** variables and arrays.
3. **`int` overflow**: sums/products over about 2 × 10⁹ need `long long`; widen *before* multiplying.
4. **Forgot `*returnSize`** (and `returnColumnSizes`).
5. **Used memory after freeing it**, or freed twice, or returned a pointer to a local.
6. **NULL dereference** on empty input (empty list, empty tree, `n == 0`).
7. **Missing `'\0'`** space in a string buffer; `strlen` in a loop condition.
8. `=` vs `==`; `&` vs `&&`; `a - b` comparators.
9. **Edge cases**: empty, one element, all equal, negatives, maximum sizes.
10. Run it with **sanitizers on** (this site does) and fix every warning.

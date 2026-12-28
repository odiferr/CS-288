---
id: kth-largest-element-in-an-array
num: 215
title: Kth Largest Element in an Array
difficulty: Medium
pattern: intervals
tags: array, heap, sorting, quickselect
---
@@ description
Given an integer array `nums` and an integer `k`, return the **kth largest element** in the array: the kth largest in *sorted order*, not the kth **distinct** element.

**Example 1**
~~~text
Input:  nums = [3,2,1,5,6,4], k = 2
Output: 5
~~~

**Example 2**
~~~text
Input:  nums = [3,2,3,1,2,4,5,5,6], k = 4
Output: 4
~~~

**Constraints:** `1 <= k <= numsSize <= 10^5`, `-10^4 <= nums[i] <= 10^4` (the tests also use the full `int` range).

> [!tip] Boss fight: a heap, in a language without one
> C's standard library has no priority queue. Sorting solves this in two lines, which is a perfectly good answer. For the full "Medium" experience, build a **min-heap of size `k`** (the solution shown after solving does exactly that).

@@ hints
- **Easy path:** sort a copy and return `sorted[n - k]` (O(n log n)).
- **Heap path:** keep the `k` largest values seen so far in a **min-heap**. The smallest of those k (the heap's root) is the answer at the end.
- For each number: if the heap has fewer than `k` items, push it; otherwise, if it's larger than the root, replace the root and sift down. An array with `parent = (i-1)/2`, `children = 2i+1, 2i+2` is all you need.

@@ starter
int findKthLargest(int* nums, int numsSize, int k) {
    return 0;
}

@@ solution
/* a min-heap stored in a plain array: parent of i is (i-1)/2, children are 2i+1 and 2i+2 */
static void sift_up(int *h, int i) {
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) return;
        int t = h[p]; h[p] = h[i]; h[i] = t;
        i = p;
    }
}

static void sift_down(int *h, int n, int i) {
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < n && h[l] < h[m]) m = l;
        if (r < n && h[r] < h[m]) m = r;
        if (m == i) return;
        int t = h[m]; h[m] = h[i]; h[i] = t;
        i = m;
    }
}

int findKthLargest(int* nums, int numsSize, int k) {
    int *heap = malloc(sizeof(int) * k);
    int size = 0;
    for (int i = 0; i < numsSize; i++) {
        if (size < k) {
            heap[size] = nums[i];
            sift_up(heap, size);
            size++;
        } else if (nums[i] > heap[0]) {          /* bigger than the smallest of the current top-k */
            heap[0] = nums[i];
            sift_down(heap, size, 0);
        }
    }
    int answer = heap[0];                         /* the kth largest = smallest of the k largest */
    free(heap);
    return answer;
}

@@ helpers
static int cmp_asc(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

@@ tests
CASE("example 1: [3,2,1,5,6,4], k=2") { int a[] = {3, 2, 1, 5, 6, 4}; EXPECT_INT(5, findKthLargest(a, 6, 2)); }
CASE("example 2: duplicates count, k=4") { int a[] = {3, 2, 3, 1, 2, 4, 5, 5, 6}; EXPECT_INT(4, findKthLargest(a, 9, 4)); }
CASE("single element") { int a[] = {1}; EXPECT_INT(1, findKthLargest(a, 1, 1)); }
CASE("k = 1 is the maximum, k = n is the minimum") {
    int a[] = {5, 2, 9, 7};
    EXPECT_INT(9, findKthLargest(a, 4, 1));
    EXPECT_INT(2, findKthLargest(a, 4, 4));
}
CASE("all equal") { int a[] = {2, 2, 2}; EXPECT_INT(2, findKthLargest(a, 3, 2)); }
CASE("negatives") { int a[] = {-1, -5, -3}; EXPECT_INT(-3, findKthLargest(a, 3, 2)); }
CASE("extreme values (comparator / heap overflow traps)") {
    int a[] = {INT_MIN, INT_MAX, 0, INT_MIN, INT_MAX};
    EXPECT_INT(INT_MAX, findKthLargest(a, 5, 2));
    EXPECT_INT(0, findKthLargest(a, 5, 3));
    EXPECT_INT(INT_MIN, findKthLargest(a, 5, 4));
}
CASE("100000 numbers: compare against a trusted sort") {
    int n = 100000;
    int *a = malloc(sizeof(int) * n), *s = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = (int)(((long long)i * 7919) % 100003) - 50000;
    memcpy(s, a, sizeof(int) * n);
    qsort(s, n, sizeof(int), cmp_asc);
    int ok = 1;
    int ks[] = {1, 2, 17, 50000, 99999, 100000};
    for (int j = 0; j < 6; j++) if (findKthLargest(a, n, ks[j]) != s[n - ks[j]]) ok = 0;
    EXPECT_BOOL(1, ok);
}

@@ approach
### Three valid answers
| Approach | Time | Space | Notes |
|---|---|---|---|
| Sort, return `sorted[n-k]` | O(n log n) | O(n) copy (O(1) in place) | two lines of C with `qsort` |
| **Min-heap of size k** | **O(n log k)** | O(k) | the one implemented above |
| Quickselect (partition like quicksort, recurse on one side) | **O(n) average**, O(n²) worst | O(1) | fastest on average; pick a random pivot |

### The size-k min-heap idea
Maintain the **k largest values seen so far**. Their *minimum* is the kth largest overall, and a min-heap exposes its minimum at the root in O(1). A new value only matters if it beats that root, in which case it replaces the root, and `sift_down` restores the heap in O(log k).

~~~text
 array-as-tree:       h = [3, 5, 4, 8, 6]            3
                                                    / \
 parent(i) = (i-1)/2                               5   4
 left(i)   = 2i+1                                 / \
 right(i)  = 2i+2                                8   6
~~~

### Heap in C: you write it yourself
C's standard library has no priority queue, so you write `sift_up` and `sift_down` yourself, about 20 lines. Once you've done it, *Top K Frequent Elements*, *Merge k Sorted Lists* and *Find Median from Data Stream* are all within reach.

### Pitfalls
- Use a **min**-heap for "kth largest" (and a max-heap for "kth smallest"). It feels backwards at first.
- `qsort` comparators with `a - b` overflow when the array contains `INT_MIN` and `INT_MAX`; the tests include both.
- `k` and `n` are `int`s. The heap's index arithmetic (`2*i + 1`) can't overflow at `n ≤ 10⁵`.
- You are free to reorder `nums`, but this solution doesn't need to.

### 🏁 You've reached the end of the Gauntlet
If you solved all 30 in C, with sanitizers green, you've written hash tables, heaps, stacks, queues, linked lists, trees, BFS/DFS and DP by hand, without a standard library to lean on. Every other language will feel like a luxury cruise from here on.

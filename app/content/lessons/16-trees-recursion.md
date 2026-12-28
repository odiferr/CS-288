---
id: trees-recursion
title: Recursion & Binary Trees
zone: forge
emoji: 🌳
minutes: 40
summary: Master the recursion recipe on arrays first, then apply it to binary trees: DFS orders, BFS levels and binary search trees.
challenge: tests
challengeTitle: Recursion on arrays
challenge2: tests
challengeTitle2: Tree toolkit
challenge3: tests
challengeTitle3: Tree puzzles
uses2: tree
uses3: tree
---
@@ body
## Recursion, properly

You met recursion in the functions lesson (`fact`, `fib`). Trees are *defined* recursively, so recursion is the natural tool. First, make the technique automatic.

### The three-question recipe

For any recursive function, answer:

1. **Base case**: for the smallest input, what is the answer without recursing?
2. **Trust**: pretend the function already works for a *smaller* input.
3. **Combine**: how does the smaller answer give the answer for this input?

~~~c run
#include <stdio.h>

/* sum of a[0..n-1] */
int sum(const int *a, int n) {
    if (n == 0) return 0;                  /* 1. base: nothing to add */
    return a[0] + sum(a + 1, n - 1);       /* 2+3. first element + trusted answer for the rest */
}

/* largest of a[0..n-1], n >= 1 */
int max_of(const int *a, int n) {
    if (n == 1) return a[0];               /* base */
    int rest = max_of(a + 1, n - 1);       /* trust */
    return a[0] > rest ? a[0] : rest;      /* combine */
}

/* is s[lo..hi] a palindrome? */
int pal(const char *s, int lo, int hi) {
    if (lo >= hi) return 1;
    if (s[lo] != s[hi]) return 0;
    return pal(s, lo + 1, hi - 1);
}

int main(void) {
    int a[] = {4, 9, 2, 7};
    printf("sum=%d max=%d pal(racecar)=%d pal(abca)=%d\n", sum(a, 4), max_of(a, 4), pal("racecar", 0, 6), pal("abca", 0, 3));
    return 0;
}
~~~

Trace `sum` on `{4, 9, 2}` (on paper): `4 + sum({9,2})` → `4 + (9 + sum({2}))` → `4 + (9 + (2 + sum({})))` → `4 + (9 + (2 + 0)) = 15`.

### Divide and conquer: recursion that halves

~~~c run
#include <stdio.h>

/* recursive binary search on a sorted array: returns the index or -1 */
int bsearch_rec(const int *a, int lo, int hi, int target) {
    if (lo > hi) return -1;                            /* empty range: not found */
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) return bsearch_rec(a, mid + 1, hi, target);
    return bsearch_rec(a, lo, mid - 1, target);
}

int main(void) {
    int a[] = {1, 3, 5, 7, 9, 11};
    printf("%d %d\n", bsearch_rec(a, 0, 5, 7), bsearch_rec(a, 0, 5, 4));
    return 0;
}
~~~

## What is a binary tree?

A **tree** is a hierarchy: one **root** node, and each node has at most two **children** (left and right). A node with no children is a **leaf**. Nodes are connected by pointers; `NULL` means "no child".

~~~text
        8                 struct TreeNode {
       / \                    int val;
      3   10                  struct TreeNode *left;
     / \    \                 struct TreeNode *right;     // NULL = no child
    1   6    14           };
~~~

Vocabulary: the **height** is the number of levels; the **depth** of a node is how many steps from the root; a **subtree** is a node together with everything below it. Crucially: **every subtree is itself a tree**, so recursion fits perfectly.

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct TreeNode { int val; struct TreeNode *left, *right; };

struct TreeNode *node(int v, struct TreeNode *l, struct TreeNode *r) {
    struct TreeNode *n = malloc(sizeof *n);
    n->val = v; n->left = l; n->right = r;
    return n;
}

int size(const struct TreeNode *t) {
    if (t == NULL) return 0;                         /* base case: the empty tree */
    return 1 + size(t->left) + size(t->right);       /* this node + trusted answers for both subtrees */
}

int height(const struct TreeNode *t) {
    if (!t) return 0;
    int hl = height(t->left), hr = height(t->right);
    return 1 + (hl > hr ? hl : hr);
}

void free_tree(struct TreeNode *t) {
    if (!t) return;
    free_tree(t->left);                              /* children first (post-order), then the node */
    free_tree(t->right);
    free(t);
}

int main(void) {
    struct TreeNode *t = node(8, node(3, node(1, NULL, NULL), node(6, NULL, NULL)),
                                 node(10, NULL, node(14, NULL, NULL)));
    printf("size = %d, height = %d\n", size(t), height(t));
    free_tree(t);
    return 0;
}
~~~

The pattern for almost every tree function: **`if (!t) return BASE;` then combine `f(t->left)` and `f(t->right)`**.

## Depth-first traversals

Three ways to visit every node, differing only in *when* you visit the node relative to its children:

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct TreeNode { int val; struct TreeNode *left, *right; };
struct TreeNode *node(int v, struct TreeNode *l, struct TreeNode *r) {
    struct TreeNode *n = malloc(sizeof *n); n->val = v; n->left = l; n->right = r; return n;
}

void preorder(const struct TreeNode *t)  { if (!t) return; printf("%d ", t->val); preorder(t->left);  preorder(t->right); }
void inorder(const struct TreeNode *t)   { if (!t) return; inorder(t->left);  printf("%d ", t->val);  inorder(t->right); }
void postorder(const struct TreeNode *t) { if (!t) return; postorder(t->left); postorder(t->right);  printf("%d ", t->val); }

int main(void) {
    struct TreeNode *t = node(8, node(3, node(1, NULL, NULL), node(6, NULL, NULL)),
                                 node(10, NULL, node(14, NULL, NULL)));
    printf("pre : "); preorder(t);  printf("\n");   /* node, left, right */
    printf("in  : "); inorder(t);   printf("\n");   /* left, node, right: sorted, for a BST */
    printf("post: "); postorder(t); printf("\n");   /* left, right, node */
    return 0;
}
~~~

## Binary search trees (BST)

A **BST** keeps everything in the left subtree smaller and everything in the right larger. Searching discards half the tree each step:

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct TreeNode { int val; struct TreeNode *left, *right; };

struct TreeNode *insert(struct TreeNode *t, int v) {
    if (!t) {
        struct TreeNode *n = malloc(sizeof *n);
        n->val = v; n->left = n->right = NULL;
        return n;
    }
    if (v < t->val) t->left = insert(t->left, v);
    else if (v > t->val) t->right = insert(t->right, v);
    return t;                                         /* equal: ignore duplicates */
}

int contains(const struct TreeNode *t, int v) {
    while (t) {
        if (v == t->val) return 1;
        t = v < t->val ? t->left : t->right;          /* iterative: no stack growth */
    }
    return 0;
}

int main(void) {
    struct TreeNode *root = NULL;
    int vals[] = {8, 3, 10, 1, 6, 14};
    for (int i = 0; i < 6; i++) root = insert(root, vals[i]);
    printf("contains 6? %d   contains 7? %d\n", contains(root, 6), contains(root, 7));
    return 0;
}
~~~

## Breadth-first traversal (level by level)

DFS uses the call stack; **BFS uses a queue**. Visit a node, enqueue its children, repeat:

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct TreeNode { int val; struct TreeNode *left, *right; };
struct TreeNode *node(int v, struct TreeNode *l, struct TreeNode *r) {
    struct TreeNode *n = malloc(sizeof *n); n->val = v; n->left = l; n->right = r; return n;
}

int main(void) {
    struct TreeNode *t = node(8, node(3, node(1, NULL, NULL), node(6, NULL, NULL)),
                                 node(10, NULL, node(14, NULL, NULL)));
    struct TreeNode *queue[64];
    int head = 0, tail = 0;
    queue[tail++] = t;

    while (head < tail) {
        int level_size = tail - head;                 /* everything queued right now is ONE level */
        for (int i = 0; i < level_size; i++) {
            struct TreeNode *cur = queue[head++];
            printf("%d ", cur->val);
            if (cur->left)  queue[tail++] = cur->left;
            if (cur->right) queue[tail++] = cur->right;
        }
        printf("\n");                                 /* end of a level */
    }
    return 0;
}
~~~

## Recursion depth is real

Each recursive call uses stack memory. A *skewed* tree (every node has one child, a linked list in disguise) 100,000 nodes deep can overflow the stack. Balanced trees have depth about log₂ n and are safe. In interviews, mention the depth risk; in production, convert to an explicit stack or a loop.

> [!leet] Where this shows up
> *Maximum Depth of Binary Tree*, *Invert Binary Tree*, *Validate BST*, *Same Tree*, *Path Sum*, *Binary Tree Level Order Traversal*. Every one: base case on `NULL`, combine the two children. Memorise the shape.

> [!check] Check yourself
> Without running it, what does `height` return for a tree with a root and one child? For `NULL`? Draw `size` on the tree `1 → (2, 3)` and add the numbers.

@@ quiz
? What is the correct base case for `int size(const struct TreeNode *t)`?
- `if (t->left == NULL) return 0;`
* `if (t == NULL) return 0;`
- `if (t->val == 0) return 0;`
- No base case is needed
! Recursion bottoms out at the empty tree, a NULL pointer. Without it you'd dereference NULL at every leaf's children.

? In which traversal order does a BST print its values in sorted order?
- Pre-order
* In-order
- Post-order
- Level-order
! In-order visits left subtree, node, right subtree, which, given the BST property, yields ascending order.

? Which data structure does BFS use, and DFS (written recursively) implicitly use?
- BFS: stack; DFS: queue
* BFS: queue; DFS: the call stack
- Both use a queue
- Both use a hash table
! They are mirror images: swap the queue for a stack and BFS becomes (iterative) DFS.

? To free an entire tree safely, which order must you use?
- Free the root first, then recurse
* Free the children first, then the node (post-order)
- Any order works
- Only free the leaves
! If you free the node first you can no longer read `left` / `right` to reach its children.

? What does this return for the array `{3, 5}`?
~~~c
int f(const int *a, int n) {
    if (n == 0) return 0;
    return a[0] + f(a + 1, n - 1);
}
~~~
- `3`
- `5`
* `8`
- Nothing; it crashes
! f({3,5}) = 3 + f({5}) = 3 + (5 + f({})) = 3 + 5 + 0 = 8.

? Why can recursion on a 100,000-node *skewed* tree crash?
- Pointers overflow
* Each call consumes stack space, and the depth equals the number of nodes
- BSTs can't be skewed
- `malloc` fails
! Balanced trees have depth ~log n, but a skewed one has depth n. Use an explicit stack/loop for such inputs.

@@ task
Recursion on arrays and strings. **Write each function recursively** (no loops):

- `int sum_rec(const int *a, int n)`: the sum of `a[0..n-1]` (`0` for `n == 0`)
- `int max_rec(const int *a, int n)`: the maximum (`n >= 1`)
- `int count_rec(const int *a, int n, int v)`: how many elements equal `v`
- `int bsearch_rec(const int *a, int lo, int hi, int target)`: recursive binary search on a sorted array over the inclusive range `[lo, hi]`; return the index or `-1`

@@ hints
- For `sum_rec`: `a[0] + sum_rec(a + 1, n - 1)`.
- For `max_rec`: base case `n == 1`; compare `a[0]` to the maximum of the rest.
- `bsearch_rec`: base case `lo > hi`; compute `mid` safely, then recurse into one half.

@@ starter
int sum_rec(const int *a, int n) {
    /* TODO */
    return 0;
}

int max_rec(const int *a, int n) {
    /* TODO */
    return 0;
}

int count_rec(const int *a, int n, int v) {
    /* TODO */
    return 0;
}

int bsearch_rec(const int *a, int lo, int hi, int target) {
    /* TODO */
    return -1;
}

@@ solution
int sum_rec(const int *a, int n) {
    if (n == 0) return 0;
    return a[0] + sum_rec(a + 1, n - 1);
}

int max_rec(const int *a, int n) {
    if (n == 1) return a[0];
    int rest = max_rec(a + 1, n - 1);
    return a[0] > rest ? a[0] : rest;
}

int count_rec(const int *a, int n, int v) {
    if (n == 0) return 0;
    return (a[0] == v) + count_rec(a + 1, n - 1, v);
}

int bsearch_rec(const int *a, int lo, int hi, int target) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) return bsearch_rec(a, mid + 1, hi, target);
    return bsearch_rec(a, lo, mid - 1, target);
}

@@ tests
CASE("sum_rec") { int a[] = {4, 9, 2}; EXPECT_INT(15, sum_rec(a, 3)); EXPECT_INT(0, sum_rec(NULL, 0)); int b[] = {-1, 1}; EXPECT_INT(0, sum_rec(b, 2)); }
CASE("max_rec") { int a[] = {4, 9, 2}; EXPECT_INT(9, max_rec(a, 3)); int b[] = {-5, -2}; EXPECT_INT(-2, max_rec(b, 2)); int c[] = {7}; EXPECT_INT(7, max_rec(c, 1)); }
CASE("count_rec") { int a[] = {1, 2, 1, 1}; EXPECT_INT(3, count_rec(a, 4, 1)); EXPECT_INT(0, count_rec(a, 4, 5)); EXPECT_INT(0, count_rec(NULL, 0, 1)); }
CASE("bsearch_rec: found") { int a[] = {1, 3, 5, 7, 9, 11}; EXPECT_INT(3, bsearch_rec(a, 0, 5, 7)); EXPECT_INT(0, bsearch_rec(a, 0, 5, 1)); EXPECT_INT(5, bsearch_rec(a, 0, 5, 11)); }
CASE("bsearch_rec: missing and empty") { int a[] = {1, 3, 5, 7}; EXPECT_INT(-1, bsearch_rec(a, 0, 3, 4)); EXPECT_INT(-1, bsearch_rec(a, 0, 3, 100)); EXPECT_INT(-1, bsearch_rec(a, 0, -1, 1)); }
CASE("recursion depth: 5000 elements") { int n = 5000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = 1; EXPECT_INT(5000, sum_rec(a, n)); EXPECT_INT(5000, count_rec(a, n, 1)); free(a); }
CASE("bsearch_rec: large sorted array stays shallow") { int n = 100000; int *a = malloc(sizeof(int) * n); for (int i = 0; i < n; i++) a[i] = 2 * i; EXPECT_INT(4321, bsearch_rec(a, 0, n - 1, 8642)); EXPECT_INT(-1, bsearch_rec(a, 0, n - 1, 8643)); free(a); }

@@ task2
The `struct TreeNode` (with `val`, `left`, `right`) is predefined, and tests build trees with level-order notation like `TREE(8, 3, 10, 1, 6, NIL, 14)` (`NIL` means "no child"). Implement:

- `int tree_size(const struct TreeNode *root)`: count nodes
- `int count_leaves(const struct TreeNode *root)`: count nodes with no children
- `int tree_sum(const struct TreeNode *root)`: sum all values
- `int bst_contains(const struct TreeNode *root, int target)`: search a **BST** efficiently (1 if found, else 0)
- `void inorder(const struct TreeNode *root, int *out, int *n)`: append the in-order values to `out[*n]`, incrementing `*n` as it goes (the caller starts with `*n = 0`)

@@ hints2
- `tree_size`: `NULL → 0`, otherwise `1 + size(left) + size(right)`.
- A *leaf* has both children `NULL`. Handle `root == NULL` first so you don't dereference it.
- `inorder`: recurse left; `out[(*n)++] = root->val;`; recurse right. The shared counter `n` is an out-parameter.
- `bst_contains`: smaller targets go left, larger go right; you never need to search both sides.

@@ starter2
/* struct TreeNode { int val; struct TreeNode *left; struct TreeNode *right; };  <- predefined */

int tree_size(const struct TreeNode *root) {
    /* TODO */
    return 0;
}

int count_leaves(const struct TreeNode *root) {
    /* TODO */
    return 0;
}

int tree_sum(const struct TreeNode *root) {
    /* TODO */
    return 0;
}

int bst_contains(const struct TreeNode *root, int target) {
    /* TODO */
    return 0;
}

void inorder(const struct TreeNode *root, int *out, int *n) {
    /* TODO */
}

@@ solution2
int tree_size(const struct TreeNode *root) {
    if (!root) return 0;
    return 1 + tree_size(root->left) + tree_size(root->right);
}

int count_leaves(const struct TreeNode *root) {
    if (!root) return 0;
    if (!root->left && !root->right) return 1;
    return count_leaves(root->left) + count_leaves(root->right);
}

int tree_sum(const struct TreeNode *root) {
    if (!root) return 0;
    return root->val + tree_sum(root->left) + tree_sum(root->right);
}

int bst_contains(const struct TreeNode *root, int target) {
    while (root) {
        if (target == root->val) return 1;
        root = target < root->val ? root->left : root->right;
    }
    return 0;
}

void inorder(const struct TreeNode *root, int *out, int *n) {
    if (!root) return;
    inorder(root->left, out, n);
    out[(*n)++] = root->val;
    inorder(root->right, out, n);
}

@@ tests2
CASE("tree_size") {
    EXPECT_INT(0, tree_size(NULL));
    EXPECT_INT(5, tree_size(TREE(1, 2, 3, 4, 5)));
    EXPECT_INT(4, tree_size(TREE(1, NIL, 2, NIL, 3, NIL, 4)));
}
CASE("count_leaves") {
    EXPECT_INT(0, count_leaves(NULL));
    EXPECT_INT(1, count_leaves(TREE(7)));
    EXPECT_INT(3, count_leaves(TREE(1, 2, 3, 4, 5)));
}
CASE("tree_sum") {
    EXPECT_INT(0, tree_sum(NULL));
    EXPECT_INT(15, tree_sum(TREE(1, 2, 3, 4, 5)));
    EXPECT_INT(0, tree_sum(TREE(-1, -2, 3)));
}
CASE("bst_contains: present and absent values") {
    struct TreeNode *t = TREE(8, 3, 10, 1, 6, NIL, 14);
    EXPECT_BOOL(1, bst_contains(t, 6));
    EXPECT_BOOL(1, bst_contains(t, 14));
    EXPECT_BOOL(1, bst_contains(t, 8));
    EXPECT_BOOL(0, bst_contains(t, 7));
    EXPECT_BOOL(0, bst_contains(t, -100));
}
CASE("bst_contains: empty tree") { EXPECT_BOOL(0, bst_contains(NULL, 1)); }
CASE("inorder of a BST is sorted") {
    int out[16]; int n = 0;
    inorder(TREE(8, 3, 10, 1, 6, NIL, 14), out, &n);
    EXPECT_ARR(out, n, 1, 3, 6, 8, 10, 14);
}
CASE("inorder on a non-BST: left, node, right") {
    int out[16]; int n = 0;
    inorder(TREE(1, 2, 3), out, &n);
    EXPECT_ARR(out, n, 2, 1, 3);
}

@@ task3
More tree recursion (LeetCode-style warm-ups):

- `int has_path_sum(const struct TreeNode *root, int target)`: `1` if some **root-to-leaf** path adds up to `target`. An empty tree has no path. (A path must end at a *leaf*.)
- `int same_tree(const struct TreeNode *a, const struct TreeNode *b)`: `1` if the two trees have the same shape **and** values
- `int count_at_depth(const struct TreeNode *root, int k)`: how many nodes are exactly `k` steps below the root (`k = 0` is the root)

@@ hints3
- `has_path_sum`: at a leaf, check `target == root->val`; otherwise recurse into both children with `target - root->val`.
- `same_tree`: two `NULL`s are equal; exactly one `NULL` is not; otherwise compare values and recurse on both sides.
- `count_at_depth`: `k == 0` → 1 (for a non-NULL node); otherwise add the counts of both children at depth `k - 1`.

@@ starter3
int has_path_sum(const struct TreeNode *root, int target) {
    /* TODO */
    return 0;
}

int same_tree(const struct TreeNode *a, const struct TreeNode *b) {
    /* TODO */
    return 0;
}

int count_at_depth(const struct TreeNode *root, int k) {
    /* TODO */
    return 0;
}

@@ solution3
int has_path_sum(const struct TreeNode *root, int target) {
    if (!root) return 0;
    if (!root->left && !root->right) return root->val == target;
    return has_path_sum(root->left, target - root->val) ||
           has_path_sum(root->right, target - root->val);
}

int same_tree(const struct TreeNode *a, const struct TreeNode *b) {
    if (!a && !b) return 1;
    if (!a || !b) return 0;
    return a->val == b->val && same_tree(a->left, b->left) && same_tree(a->right, b->right);
}

int count_at_depth(const struct TreeNode *root, int k) {
    if (!root) return 0;
    if (k == 0) return 1;
    return count_at_depth(root->left, k - 1) + count_at_depth(root->right, k - 1);
}

@@ tests3
CASE("has_path_sum: the LeetCode example") { EXPECT_BOOL(1, has_path_sum(TREE(5, 4, 8, 11, NIL, 13, 4, 7, 2, NIL, NIL, NIL, 1), 22)); }
CASE("has_path_sum: no such path") { struct TreeNode *t = TREE(5, 4, 8, 11, NIL, 13, 4, 7, 2, NIL, NIL, NIL, 1); EXPECT_BOOL(0, has_path_sum(t, 5)); EXPECT_BOOL(0, has_path_sum(t, 28)); EXPECT_BOOL(1, has_path_sum(t, 26)); EXPECT_BOOL(1, has_path_sum(t, 27)); EXPECT_BOOL(1, has_path_sum(t, 18)); }
CASE("has_path_sum: a path must END at a leaf") { struct TreeNode *t = TREE(1, 2); EXPECT_BOOL(0, has_path_sum(t, 1)); EXPECT_BOOL(1, has_path_sum(t, 3)); }
CASE("has_path_sum: empty and single node") { EXPECT_BOOL(0, has_path_sum(NULL, 0)); EXPECT_BOOL(1, has_path_sum(TREE(7), 7)); EXPECT_BOOL(0, has_path_sum(TREE(7), 8)); }
CASE("has_path_sum: negative values") { EXPECT_BOOL(1, has_path_sum(TREE(-2, NIL, -3), -5)); EXPECT_BOOL(0, has_path_sum(TREE(-2, NIL, -3), -2)); }
CASE("same_tree") { EXPECT_BOOL(1, same_tree(TREE(1, 2, 3), TREE(1, 2, 3))); EXPECT_BOOL(1, same_tree(NULL, NULL)); EXPECT_BOOL(0, same_tree(TREE(1, 2, 3), TREE(1, 2, 4))); }
CASE("same_tree: same values, different shape") { EXPECT_BOOL(0, same_tree(TREE(1, 2), TREE(1, NIL, 2))); EXPECT_BOOL(0, same_tree(TREE(1), NULL)); EXPECT_BOOL(0, same_tree(NULL, TREE(1))); }
CASE("count_at_depth") { struct TreeNode *t = TREE(1, 2, 3, 4, 5); EXPECT_INT(1, count_at_depth(t, 0)); EXPECT_INT(2, count_at_depth(t, 1)); EXPECT_INT(2, count_at_depth(t, 2)); EXPECT_INT(0, count_at_depth(t, 3)); EXPECT_INT(0, count_at_depth(NULL, 0)); }

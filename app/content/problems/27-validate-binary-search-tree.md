---
id: validate-binary-search-tree
num: 98
title: Validate Binary Search Tree
difficulty: Medium
pattern: trees
tags: tree, bst, dfs, recursion
uses: tree
---
@@ description
Given the `root` of a binary tree, determine whether it is a **valid binary search tree** (BST):

- the left subtree of a node contains only nodes with keys **strictly less than** the node's key;
- the right subtree contains only nodes with keys **strictly greater than** the node's key;
- both subtrees are themselves BSTs.

**Example 1:** `[2,1,3]` → `true`
**Example 2:** `[5,1,4,null,null,3,6]` → `false` (the root is 5 but its right child is 4)

**Constraints:** `1 <= nodes <= 10^4`, `-2^31 <= val <= 2^31 - 1`.

> [!warn] The classic wrong answer
> Checking only `left->val < node->val < right->val` at each node is **not enough**: it accepts `[5,4,6,null,null,3,7]`, where `3` sits in the right subtree of `5` but is smaller than `5`.

@@ hints
- Each node must lie within an **open interval** `(low, high)` inherited from its ancestors.
- Going left tightens `high` to the parent's value; going right raises `low` to the parent's value.
- Node values can be `INT_MIN` / `INT_MAX`, so the bounds can't be plain `int` sentinels. Use `long long` bounds (or pointers that may be `NULL`).

@@ starter
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     struct TreeNode *left;
 *     struct TreeNode *right;
 * };
 */
bool isValidBST(struct TreeNode* root) {
    return false;
}

@@ solution
static bool check(const struct TreeNode *node, long long low, long long high) {
    if (node == NULL) return true;
    if (node->val <= low || node->val >= high) return false;      /* must be strictly inside (low, high) */
    return check(node->left, low, node->val) &&
           check(node->right, node->val, high);
}

bool isValidBST(struct TreeNode* root) {
    return check(root, LLONG_MIN, LLONG_MAX);
}

@@ tests
CASE("example 1: [2,1,3]") { EXPECT_BOOL(1, isValidBST(TREE(2, 1, 3))); }
CASE("example 2: [5,1,4,null,null,3,6]") { EXPECT_BOOL(0, isValidBST(TREE(5, 1, 4, NIL, NIL, 3, 6))); }
CASE("the classic trap: 3 is in the right subtree of 5") { EXPECT_BOOL(0, isValidBST(TREE(5, 4, 6, NIL, NIL, 3, 7))); }
CASE("duplicates are not allowed") { EXPECT_BOOL(0, isValidBST(TREE(2, 2, 2))); EXPECT_BOOL(0, isValidBST(TREE(1, 1))); }
CASE("single node and a valid deeper BST") { EXPECT_BOOL(1, isValidBST(TREE(0))); EXPECT_BOOL(1, isValidBST(TREE(8, 3, 10, 1, 6, NIL, 14))); }
CASE("boundary values: INT_MAX as a node and as a child") {
    EXPECT_BOOL(1, isValidBST(TREE(INT_MAX)));
    EXPECT_BOOL(1, isValidBST(TREE(1, NIL, INT_MAX)));
    EXPECT_BOOL(0, isValidBST(TREE(INT_MAX, INT_MAX)));
}
CASE("left child larger than parent") { EXPECT_BOOL(0, isValidBST(TREE(1, 2))); }
CASE("increasing chain of 3000 nodes, then one violation at the bottom") {
    struct TreeNode *root = NULL, *tail = NULL;
    for (int i = 0; i < 3000; i++) {
        struct TreeNode *n = malloc(sizeof *n);
        n->val = i; n->left = n->right = NULL;
        if (!root) root = n; else tail->right = n;
        tail = n;
    }
    EXPECT_BOOL(1, isValidBST(root));
    tail->val = 5;
    EXPECT_BOOL(0, isValidBST(root));
}

@@ approach
### Carry the allowed range down the tree
Every node must satisfy *all* of its ancestors' constraints, not only its parent's. Pass an open interval `(low, high)` downward:

~~~text
          5            (-∞, +∞)
        /   \
       4     6         left: (-∞, 5)     right: (5, +∞)
            / \
           3   7       3 is in (5, 6)?  NO → invalid
~~~

At each node: check `low < val < high`; recurse left with `high = val`, right with `low = val`. **O(n) time, O(h) stack.**

### The in-order alternative
An in-order traversal of a valid BST is **strictly increasing**. Walk in-order, remember the previous value, and fail if it ever fails to increase. Same complexity; a nice cross-check.

### C notes
- Why `long long` for the bounds? A node holding `INT_MIN` would need a lower bound *below* `INT_MIN` to pass the strict `>` test. No `int` is smaller, but a `long long` is.
- `NULL` is a valid (empty) BST. The base case returns `true`.
- The `&&` short-circuits: once the left subtree fails, the right isn't visited.

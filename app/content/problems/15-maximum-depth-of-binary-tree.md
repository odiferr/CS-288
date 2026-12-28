---
id: maximum-depth-of-binary-tree
num: 104
title: Maximum Depth of Binary Tree
difficulty: Easy
pattern: trees
tags: tree, dfs, recursion
uses: tree
---
@@ description
Given the `root` of a binary tree, return its **maximum depth**: the number of nodes along the longest path from the root down to the farthest leaf.

~~~text
Input:  root = [3,9,20,null,null,15,7]          3
                                               / \
Output: 3                                     9  20
                                                 / \
                                                15  7
~~~

**Example 2:** `root = [1,null,2]` → `2`.

**Constraints:** `0 <= nodes <= 10^4`, `-100 <= val <= 100`.

~~~c
struct TreeNode {
    int val;
    struct TreeNode *left;
    struct TreeNode *right;
};
~~~

@@ hints
- Use the recursion recipe: *base case*, *trust the children*, *combine*.
- The depth of an empty tree is `0`.
- Otherwise: `1 + max(depth(left), depth(right))`.

@@ starter
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     struct TreeNode *left;
 *     struct TreeNode *right;
 * };
 */
int maxDepth(struct TreeNode* root) {
    return 0;
}

@@ solution
int maxDepth(struct TreeNode* root) {
    if (root == NULL) return 0;
    int left = maxDepth(root->left);
    int right = maxDepth(root->right);
    return 1 + (left > right ? left : right);
}

@@ tests
CASE("example 1: [3,9,20,null,null,15,7]") { EXPECT_INT(3, maxDepth(TREE(3, 9, 20, NIL, NIL, 15, 7))); }
CASE("example 2: [1,null,2]") { EXPECT_INT(2, maxDepth(TREE(1, NIL, 2))); }
CASE("empty tree") { EXPECT_INT(0, maxDepth(NULL)); }
CASE("single node") { EXPECT_INT(1, maxDepth(TREE(0))); }
CASE("left-heavy vs right-heavy") { EXPECT_INT(3, maxDepth(TREE(1, 2, NIL, 3))); EXPECT_INT(3, maxDepth(TREE(1, NIL, 2, NIL, 3))); }
CASE("perfect tree of 7 nodes") { EXPECT_INT(3, maxDepth(TREE(1, 2, 3, 4, 5, 6, 7))); }
CASE("a chain 5000 deep") {
    struct TreeNode *root = NULL;
    for (int i = 0; i < 5000; i++) {
        struct TreeNode *n = malloc(sizeof *n);
        n->val = i; n->left = root; n->right = NULL;
        root = n;
    }
    EXPECT_INT(5000, maxDepth(root));
}

@@ approach
### Recursion in three lines
1. **Base case:** `NULL` → depth 0.
2. **Trust:** `left` and `right` already return their own depths.
3. **Combine:** this node adds 1 to the deeper side.

**Time:** O(n), as each node is visited once. **Space:** O(h) for the call stack, where `h` is the tree height (O(log n) balanced, O(n) for a chain).

### The BFS alternative
Do a level-order traversal (queue) and count levels. Same O(n) time; uses O(width) memory instead of O(height) stack, which is safer for very deep trees. You'll write exactly that in *Binary Tree Level Order Traversal*.

### C notes
- The ternary `a > b ? a : b` is how you write `max`. There's no `std::cmp::max`. (Avoid the `MAX(a,b)` macro on expressions with side effects.)
- Recursion depth equals tree height. The 5000-node chain test is safe, but a 10⁶-node chain would overflow the stack; a production version would be iterative.

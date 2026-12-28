---
id: invert-binary-tree
num: 226
title: Invert Binary Tree
difficulty: Easy
pattern: trees
tags: tree, dfs, recursion
uses: tree
---
@@ description
Given the `root` of a binary tree, **invert** the tree (mirror it left-to-right), and return its root.

~~~text
Input:  [4,2,7,1,3,6,9]              4              4
                                   /   \    →    /   \
Output: [4,7,2,9,6,3,1]           2     7       7     2
                                 / \   / \     / \   / \
                                1   3 6   9   9   6 3   1
~~~

**Example 2:** `[2,1,3]` → `[2,3,1]`. &nbsp; **Example 3:** `[]` → `[]`.

**Constraints:** `0 <= nodes <= 100`, `-100 <= val <= 100`.

> [!fun] The famous one
> Max Howell, creator of Homebrew, famously tweeted that Google rejected him because he couldn't invert a binary tree on a whiteboard. It's about 5 lines.

@@ hints
- Mirroring a tree means swapping `left` and `right` at **every** node.
- Recurse: invert the left subtree, invert the right subtree, then swap the two pointers.
- Handle `NULL` first. Return the same `root` pointer you were given.

@@ starter
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     struct TreeNode *left;
 *     struct TreeNode *right;
 * };
 */
struct TreeNode* invertTree(struct TreeNode* root) {
    return root;
}

@@ solution
struct TreeNode* invertTree(struct TreeNode* root) {
    if (root == NULL) return NULL;
    struct TreeNode *left = invertTree(root->left);
    struct TreeNode *right = invertTree(root->right);
    root->left = right;
    root->right = left;
    return root;
}

@@ tests
CASE("example 1: [4,2,7,1,3,6,9]") { struct TreeNode *r = invertTree(TREE(4, 2, 7, 1, 3, 6, 9)); EXPECT_TREE(r, 4, 7, 2, 9, 6, 3, 1); }
CASE("example 2: [2,1,3]") { struct TreeNode *r = invertTree(TREE(2, 1, 3)); EXPECT_TREE(r, 2, 3, 1); }
CASE("example 3: empty") { EXPECT_BOOL(1, invertTree(NULL) == NULL); }
CASE("single node") { struct TreeNode *r = invertTree(TREE(5)); EXPECT_TREE(r, 5); }
CASE("lopsided: left child only becomes right child only") { struct TreeNode *r = invertTree(TREE(1, 2)); EXPECT_TREE(r, 1, NIL, 2); }
CASE("deeper asymmetric tree") { struct TreeNode *r = invertTree(TREE(1, 2, 3, 4, NIL, NIL, 5)); EXPECT_TREE(r, 1, 3, 2, 5, NIL, NIL, 4); }
CASE("returns the same root pointer (in-place)") { struct TreeNode *t = TREE(1, 2, 3); EXPECT_BOOL(1, invertTree(t) == t); }
CASE("a chain 3000 deep") {
    struct TreeNode *root = NULL;
    for (int i = 0; i < 3000; i++) { struct TreeNode *n = malloc(sizeof *n); n->val = i; n->left = root; n->right = NULL; root = n; }
    struct TreeNode *r = invertTree(root);
    int depth = 0;
    for (struct TreeNode *p = r; p; p = p->right) depth++;
    EXPECT_INT(3000, depth);
    EXPECT_BOOL(1, r->left == NULL);
}

@@ approach
### Swap children everywhere
~~~c
swap(root->left, root->right);   // conceptually
invert(root->left);
invert(root->right);
~~~
The order of swap vs recursion doesn't matter, as long as every node is touched. **O(n) time, O(h) stack space.**

### The solution's shape
Recurse first into both children (each returns its inverted subtree), then assign them to the *opposite* sides. Using temporary `left` / `right` variables avoids the one-line-two-assignments bug of overwriting a pointer before reading it.

### C notes
- It mutates the tree **in place** and returns the same root. No new nodes are allocated.
- Swapping children is just two pointer assignments. Use temporaries (`left`, `right`) so you never overwrite a pointer before reading it.
- Iterative version: an explicit stack/queue of nodes, swapping children as you pop. Preferred if the tree can be extremely deep.

---
id: binary-tree-level-order-traversal
num: 102
title: Binary Tree Level Order Traversal
difficulty: Medium
pattern: trees
tags: tree, bfs, queue, malloc-2d
uses: tree
---
@@ description
Given the `root` of a binary tree, return the **level order traversal** of its nodes' values: left to right, level by level.

~~~text
Input:  root = [3,9,20,null,null,15,7]          3
Output: [[3],[9,20],[15,7]]                    / \
                                              9  20
                                                /  \
                                               15   7
~~~

**Example 2:** `[1]` → `[[1]]`. &nbsp; **Example 3:** `[]` → `[]`.

**Constraints:** `0 <= nodes <= 2000`, `-1000 <= val <= 1000`.

> [!note] Output shape
> Return an `int**` of `*returnSize` rows (one per level). Row `i` has `(*returnColumnSizes)[i]` values. Each row and the column-size array must be `malloc`'d.

@@ hints
- This is **BFS** with a queue. In C, a queue is an array plus `head` / `tail` indexes. The total number of nodes bounds its size (count them first, or use `realloc`).
- To separate levels: at the start of each round, `level_size = tail - head` is exactly the number of nodes on the current level. Process that many.
- The number of levels is at most the number of nodes, so allocate `res` and `cols` with that capacity.

@@ starter
/**
 * Definition for a binary tree node.
 * struct TreeNode {
 *     int val;
 *     struct TreeNode *left;
 *     struct TreeNode *right;
 * };
 */
/**
 * Return an array of arrays of size *returnSize.
 * The sizes of the arrays are returned as *returnColumnSizes array.
 * Note: Both returned array and *columnSizes array must be malloced, assume caller calls free().
 */
int** levelOrder(struct TreeNode* root, int* returnSize, int** returnColumnSizes) {
    *returnSize = 0;
    *returnColumnSizes = NULL;
    return NULL;
}

@@ solution
static int count_nodes(const struct TreeNode *t) {
    return t ? 1 + count_nodes(t->left) + count_nodes(t->right) : 0;
}

int** levelOrder(struct TreeNode* root, int* returnSize, int** returnColumnSizes) {
    *returnSize = 0;
    *returnColumnSizes = NULL;
    int n = count_nodes(root);
    if (n == 0) return NULL;

    struct TreeNode **queue = malloc(sizeof(struct TreeNode *) * n);
    int **res = malloc(sizeof(int *) * n);              /* at most n levels */
    int *cols = malloc(sizeof(int) * n);
    int head = 0, tail = 0, levels = 0;

    queue[tail++] = root;
    while (head < tail) {
        int level_size = tail - head;                   /* exactly the nodes of this level */
        int *row = malloc(sizeof(int) * level_size);
        for (int i = 0; i < level_size; i++) {
            struct TreeNode *cur = queue[head++];
            row[i] = cur->val;
            if (cur->left)  queue[tail++] = cur->left;
            if (cur->right) queue[tail++] = cur->right;
        }
        res[levels] = row;
        cols[levels] = level_size;
        levels++;
    }
    free(queue);
    *returnSize = levels;
    *returnColumnSizes = cols;
    return res;
}

@@ tests
CASE("example 1: [3,9,20,null,null,15,7]") {
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(TREE(3, 9, 20, NIL, NIL, 15, 7), &rs, &cols);
    EXPECT_ROWS_EXACT(r, rs, cols, 3, ROW, 9, 20, ROW, 15, 7, ROW);
}
CASE("example 2: single node") {
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(TREE(1), &rs, &cols);
    EXPECT_ROWS_EXACT(r, rs, cols, 1, ROW);
}
CASE("example 3: empty tree has zero levels") {
    int rs = -1; int *cols = NULL;
    levelOrder(NULL, &rs, &cols);
    EXPECT_INT(0, rs);
}
CASE("perfect tree of 7") {
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(TREE(1, 2, 3, 4, 5, 6, 7), &rs, &cols);
    EXPECT_ROWS_EXACT(r, rs, cols, 1, ROW, 2, 3, ROW, 4, 5, 6, 7, ROW);
}
CASE("right-leaning chain: one node per level") {
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(TREE(1, NIL, 2, NIL, 3), &rs, &cols);
    EXPECT_ROWS_EXACT(r, rs, cols, 1, ROW, 2, ROW, 3, ROW);
}
CASE("missing children keep the left-to-right order") {
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(TREE(1, 2, 3, NIL, 4, 5), &rs, &cols);
    EXPECT_ROWS_EXACT(r, rs, cols, 1, ROW, 2, 3, ROW, 4, 5, ROW);
}
CASE("a complete tree with 1023 nodes has levels of size 1,2,4,...,512") {
    int n = 1023; int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = i + 1;
    int rs = -1; int *cols = NULL;
    int **r = levelOrder(tree_from(a, n), &rs, &cols);
    EXPECT_INT(10, rs);
    int ok = 1;
    for (int i = 0; i < 10; i++) if (cols[i] != (1 << i)) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_INT(1, r[0][0]); EXPECT_INT(1023, r[9][511]);
}

@@ approach
### BFS, one level at a time
A queue holds the frontier. The key trick is the **level boundary**: when you begin a round, everything in the queue *is* the current level, so `tail - head` tells you how many nodes to process before the next level starts.

~~~text
 queue:  [3]          level_size=1  → row [3],     enqueue 9, 20
 queue:  [9 20]       level_size=2  → row [9,20],  enqueue 15, 7
 queue:  [15 7]       level_size=2  → row [15,7]
~~~

**Time:** O(n). **Space:** O(n) for the queue and the output.

### Returning a jagged 2-D array
Different rows have different lengths, which is exactly why `returnColumnSizes` exists. Row `i` holds `cols[i]` ints. Allocate each row separately with the exact size you need.

### C notes
- A queue as `array + head + tail` (no wrap-around) works because every node is enqueued **at most once**, so `n` slots always suffice. You count the nodes first to size it.
- The result arrays are sized by `n` (the maximum possible number of levels), even though far fewer are typically used. That wastes a little memory, but is simple and safe.
- Empty tree: set `*returnSize = 0` and return `NULL`. Don't leave `*returnSize` uninitialised.
- BFS is the iterative twin of DFS. Replace the queue with a stack and you get (a variant of) DFS.

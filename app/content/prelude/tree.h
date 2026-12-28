/* ---- binary tree helpers (hidden prelude) ---- */
struct TreeNode { int val; struct TreeNode *left; struct TreeNode *right; };
#define NIL INT_MIN   /* "null" in level-order notation, like LeetCode's [1,null,2] */

QU struct TreeNode* tree_from(const int* a, int n) {
    if (n == 0 || a[0] == NIL) return NULL;
    struct TreeNode** q = malloc(sizeof(struct TreeNode*) * (n + 2));
    int h = 0, t = 0, i = 1;
    struct TreeNode* root = malloc(sizeof *root);
    root->val = a[0]; root->left = root->right = NULL; q[t++] = root;
    while (h < t && i < n) {
        struct TreeNode* x = q[h++];
        if (i < n) {
            if (a[i] != NIL) { struct TreeNode* c = malloc(sizeof *c); c->val = a[i]; c->left = c->right = NULL; x->left = c; q[t++] = c; }
            i++;
        }
        if (i < n) {
            if (a[i] != NIL) { struct TreeNode* c = malloc(sizeof *c); c->val = a[i]; c->left = c->right = NULL; x->right = c; q[t++] = c; }
            i++;
        }
    }
    free(q);
    return root;
}
#define TREE(...) ({ int _a[] = {__VA_ARGS__}; tree_from(_a, (int)(sizeof _a / sizeof _a[0])); })

QU void tree_ser(const struct TreeNode* root, char* out, size_t cap) {
    const struct TreeNode* q[2200]; int vals[1100], isnull[1100];
    int h = 0, t = 0, n = 0;
    if (!root) { snprintf(out, cap, "[]"); return; }
    q[t++] = root;
    while (h < t && n < 1000) {
        const struct TreeNode* x = q[h++];
        if (!x) { isnull[n++] = 1; continue; }
        isnull[n] = 0; vals[n++] = x->val; q[t++] = x->left; q[t++] = x->right;
    }
    while (n > 0 && isnull[n - 1]) n--;
    size_t k = 0; out[k++] = '[';
    for (int i = 0; i < n && k + 24 < cap; i++) {
        if (i) out[k++] = ',';
        if (isnull[i]) k += snprintf(out + k, cap - k, "null"); else k += snprintf(out + k, cap - k, "%d", vals[i]);
    }
    if (k + 2 < cap) { out[k++] = ']'; out[k] = 0; }
}
QU void _q_expect_tree(const struct TreeNode* got, const int* e, int en) {
    char a[400], b[400];
    struct TreeNode* et = tree_from(e, en);
    tree_ser(et, a, sizeof a); tree_ser(got, b, sizeof b);
    if (strcmp(a, b)) _q_fail("expected tree %s, got %s", a, b);
}
#define EXPECT_TREE(root, ...) do { int _s[] = {__VA_ARGS__}; _q_expect_tree((root), _s, (int)(sizeof _s / sizeof _s[0])); } while (0)

/* ---- linked list helpers (hidden prelude) ---- */
struct ListNode { int val; struct ListNode *next; };

QU struct ListNode* ll_from(const int* a, int n) {
    struct ListNode dummy = {0, NULL}, *t = &dummy;
    for (int i = 0; i < n; i++) {
        t->next = malloc(sizeof(struct ListNode));
        t = t->next; t->val = a[i]; t->next = NULL;
    }
    return dummy.next;
}
/* link the tail back to node #pos (0-based); pos < 0 means no cycle */
QU struct ListNode* ll_cycle(struct ListNode* head, int pos) {
    if (!head || pos < 0) return head;
    struct ListNode *tail = head, *target = NULL;
    for (int i = 0; ; i++) { if (i == pos) target = tail; if (!tail->next) break; tail = tail->next; }
    tail->next = target;
    return head;
}
#define LL(...) ({ int _a[] = {__VA_ARGS__}; ll_from(_a, (int)(sizeof _a / sizeof _a[0])); })
#define LL_CYCLE(pos, ...) ll_cycle(LL(__VA_ARGS__), (pos))

QU void _q_expect_list(struct ListNode* h, const int* e, int en) {
    int got[1100], n = 0;
    struct ListNode* p = h;
    while (p && n < 1050) { got[n++] = p->val; p = p->next; }
    if (p) { _q_fail("list is too long (or has a cycle) - expected %d nodes", en); return; }
    int ok = (n == en);
    for (int i = 0; ok && i < n; i++) if (got[i] != e[i]) ok = 0;
    if (!ok) {
        char a[300], b[300];
        _q_fmt_arr(a, sizeof a, e, en); _q_fmt_arr(b, sizeof b, got, n);
        _q_fail("expected list %s, got %s", a, b);
    }
}
#define EXPECT_LIST(head, ...) do { int _s[] = {__VA_ARGS__}; _q_expect_list((head), _s, (int)(sizeof _s / sizeof _s[0])); } while (0)

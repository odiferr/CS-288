---
id: merge-two-sorted-lists
num: 21
title: Merge Two Sorted Lists
difficulty: Easy
pattern: linked-list
tags: linked-list, dummy-head, two-pointers
uses: ll
---
@@ description
You are given the heads of two **sorted** (non-decreasing) linked lists `list1` and `list2`. Merge them into **one sorted list** by splicing together the existing nodes, and return its head.

~~~text
Input:  list1 = 1 -> 2 -> 4,   list2 = 1 -> 3 -> 4
Output: 1 -> 1 -> 2 -> 3 -> 4 -> 4
~~~

**Example 2:** `[]` and `[]` → `[]`. &nbsp; **Example 3:** `[]` and `[0]` → `[0]`.

**Constraints:** each list has `0..50` nodes, values in `[-100, 100]`, both sorted.

@@ hints
- This is the **dummy head** technique from the linked-list lesson: it removes the "which node is first?" special case.
- Compare the two heads; attach the smaller to `tail->next`, advance that list and `tail`.
- When one list runs out, attach the **entire remainder** of the other in one step. No loop needed.

@@ starter
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     struct ListNode *next;
 * };
 */
struct ListNode* mergeTwoLists(struct ListNode* list1, struct ListNode* list2) {
    return NULL;
}

@@ solution
struct ListNode* mergeTwoLists(struct ListNode* list1, struct ListNode* list2) {
    struct ListNode dummy = {0, NULL};      /* lives on the stack; we never return it */
    struct ListNode *tail = &dummy;

    while (list1 && list2) {
        if (list1->val <= list2->val) {     /* <= keeps the merge stable */
            tail->next = list1;
            list1 = list1->next;
        } else {
            tail->next = list2;
            list2 = list2->next;
        }
        tail = tail->next;
    }
    tail->next = list1 ? list1 : list2;     /* splice in whichever list still has nodes */
    return dummy.next;
}

@@ tests
CASE("example 1") { struct ListNode *r = mergeTwoLists(LL(1, 2, 4), LL(1, 3, 4)); EXPECT_LIST(r, 1, 1, 2, 3, 4, 4); }
CASE("example 2: both empty") { EXPECT_BOOL(1, mergeTwoLists(NULL, NULL) == NULL); }
CASE("example 3: one empty") {
    struct ListNode *r = mergeTwoLists(NULL, LL(0)); EXPECT_LIST(r, 0);
    struct ListNode *q = mergeTwoLists(LL(7, 8), NULL); EXPECT_LIST(q, 7, 8);
}
CASE("one list entirely before the other") { struct ListNode *r = mergeTwoLists(LL(1, 2, 3), LL(10, 20)); EXPECT_LIST(r, 1, 2, 3, 10, 20); }
CASE("one list entirely after the other") { struct ListNode *r = mergeTwoLists(LL(10, 20), LL(1, 2, 3)); EXPECT_LIST(r, 1, 2, 3, 10, 20); }
CASE("negatives and duplicates") { struct ListNode *r = mergeTwoLists(LL(-3, -3, 0), LL(-3, 5)); EXPECT_LIST(r, -3, -3, -3, 0, 5); }
CASE("reuses nodes: no allocation of new ones") {
    struct ListNode *a = LL(1, 3), *b = LL(2);
    struct ListNode *a1 = a, *b0 = b;
    struct ListNode *r = mergeTwoLists(a, b);
    EXPECT_BOOL(1, r == a1);
    EXPECT_BOOL(1, r->next == b0);
}
CASE("two lists of 3000 interleaved values") {
    int n = 3000;
    int *ev = malloc(sizeof(int) * n), *od = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) { ev[i] = 2 * i; od[i] = 2 * i + 1; }
    struct ListNode *m = mergeTwoLists(ll_from(od, n), ll_from(ev, n));
    int ok = 1, expect = 0;
    for (struct ListNode *p = m; p; p = p->next, expect++) if (p->val != expect) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_INT(2 * n, expect);
    free(ev); free(od);
}

@@ approach
### Dummy head + tail pointer
Build the output by always appending the smaller front node. A **dummy node** on the stack gives `tail` something to attach the *first* real node to, so there is no `if (head == NULL)` branch anywhere. Return `dummy.next`.

- **Time:** O(m + n). **Space:** O(1): you re-link existing nodes, you don't allocate.

### The tail splice
When one list is exhausted, the other's remaining nodes are already sorted and already linked, so `tail->next = list1 ? list1 : list2;` finishes the job in O(1).

### C notes
- `struct ListNode dummy` is a **stack** object. That is fine because you return `dummy.next` (heap nodes), never `&dummy`.
- Using `<=` (not `<`) when comparing takes from `list1` on ties, which makes the merge *stable*. It's the property merge sort depends on.
- This function is the core of **merge sort for linked lists** and the building block for *Merge k Sorted Lists*.

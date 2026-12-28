---
id: reverse-linked-list
num: 206
title: Reverse Linked List
difficulty: Easy
pattern: linked-list
tags: linked-list, pointers
uses: ll
---
@@ description
Given the `head` of a singly linked list, reverse the list and return the **new head**.

~~~text
Input:  1 -> 2 -> 3 -> 4 -> 5
Output: 5 -> 4 -> 3 -> 2 -> 1
~~~

**Example 2:** `[1,2]` → `[2,1]` &nbsp;&nbsp; **Example 3:** `[]` → `[]`

**Constraints:** `0 <= nodes <= 5000`, `-5000 <= val <= 5000`.

~~~c
/* Definition for singly-linked list (already provided): */
struct ListNode {
    int val;
    struct ListNode *next;
};
~~~

@@ hints
- You need to flip each `next` pointer to point *backwards*. Before you overwrite `cur->next` you must **save** it, or you lose the rest of the list.
- Keep three pointers: `prev` (starts `NULL`), `cur` (starts at `head`), and a temporary `next`.
- When the loop ends, `prev` is the new head.

@@ starter
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     struct ListNode *next;
 * };
 */
struct ListNode* reverseList(struct ListNode* head) {
    return head;
}

@@ solution
struct ListNode* reverseList(struct ListNode* head) {
    struct ListNode *prev = NULL, *cur = head;
    while (cur) {
        struct ListNode *next = cur->next;   /* 1. remember the rest */
        cur->next = prev;                    /* 2. flip the arrow */
        prev = cur;                          /* 3. advance both pointers */
        cur = next;
    }
    return prev;
}

@@ tests
CASE("example 1: [1,2,3,4,5]") { struct ListNode *r = reverseList(LL(1, 2, 3, 4, 5)); EXPECT_LIST(r, 5, 4, 3, 2, 1); }
CASE("example 2: [1,2]") { struct ListNode *r = reverseList(LL(1, 2)); EXPECT_LIST(r, 2, 1); }
CASE("example 3: empty list") { EXPECT_BOOL(1, reverseList(NULL) == NULL); }
CASE("single node") { struct ListNode *r = reverseList(LL(42)); EXPECT_LIST(r, 42); }
CASE("negatives and repeats") { struct ListNode *r = reverseList(LL(-1, 0, 0, -5)); EXPECT_LIST(r, -5, 0, 0, -1); }
CASE("reuses the original nodes (no copying)") {
    struct ListNode *h = LL(1, 2, 3);
    struct ListNode *third = h->next->next;
    struct ListNode *r = reverseList(h);
    EXPECT_BOOL(1, r == third);
    EXPECT_BOOL(1, h->next == NULL);       /* the old head is now the tail */
}
CASE("5000 nodes") {
    int n = 5000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = i;
    struct ListNode *h = reverseList(ll_from(a, n));
    int ok = 1, expect = n - 1;
    for (struct ListNode *p = h; p; p = p->next, expect--) if (p->val != expect) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_INT(-1, expect);                /* walked exactly n nodes */
    free(a);
}

@@ approach
### Re-point every `next` backwards
~~~text
 prev   cur   next
  ∅     1  →  2  →  3          step: save next, cur->next = prev, slide the window
  ∅  ←  1     2  →  3
        prev  cur   next
~~~
Three pointers walk the list once: **O(n) time, O(1) space**.

### The order of the three statements is everything
1. `next = cur->next`: stash it *before* you overwrite.
2. `cur->next = prev`: flip.
3. `prev = cur; cur = next`: advance.

Swap steps 1 and 2 and the rest of the list is gone: a leak plus an early exit.

### Recursive version (and its catch)
You can write it recursively in 4 lines, but each node adds a stack frame. LeetCode caps it at 5000 nodes so that's fine; with 10⁶ nodes it would overflow the stack. Iteration is the production answer.

### C notes
- You are *not* allocating anything. The same nodes get re-wired, which is why the test checks pointer identity.
- Returning `prev` (not `head`) is the trap: after the loop `head` is the *tail*.

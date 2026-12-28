---
id: linked-lists
title: Linked Lists
zone: heap
emoji: ⛓️
minutes: 35
summary: Nodes, next-pointers, traversal, the pointer-to-pointer trick, the dummy head and fast/slow pointers: the toolkit behind every list problem.
challenge: tests
challengeTitle: Traversal warm-up
challenge2: tests
challengeTitle2: List operations
challenge3: tests
challengeTitle3: Fast and slow pointers
uses: ll
---
@@ body
## The idea

An array keeps its elements side by side. A **linked list** keeps each element in its own heap block (a **node**) together with a **pointer to the next node**. The last node's `next` is `NULL`.

~~~text
 head
  │
  ▼
 ┌────┬───┐   ┌────┬───┐   ┌────┬──────┐
 │ 1  │ ──┼──▶│ 2  │ ──┼──▶│ 3  │ NULL │
 └────┴───┘   └────┴───┘   └────┴──────┘
  val  next
~~~

| | Array | Linked list |
|---|---|---|
| Access element `i` | O(1) | O(i): walk from the head |
| Insert/delete at the front | O(n) (shift everything) | **O(1)** |
| Insert/delete in the middle (given the node) | O(n) | **O(1)** |
| Memory | contiguous, compact | scattered, extra pointer per node |

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int val;
    struct Node *next;       /* "struct Node" is required here: the typedef doesn't exist yet */
};

struct Node *push_front(struct Node *head, int v) {
    struct Node *n = malloc(sizeof *n);
    n->val = v;
    n->next = head;          /* the new node points at the old head */
    return n;                /* ...and becomes the new head */
}

void print_list(const struct Node *p) {
    for (; p != NULL; p = p->next) printf("%d -> ", p->val);
    printf("NULL\n");
}

void free_list(struct Node *p) {
    while (p) {
        struct Node *next = p->next;   /* save BEFORE freeing: you can't read p->next afterwards */
        free(p);
        p = next;
    }
}

int main(void) {
    struct Node *head = NULL;                       /* an empty list is just NULL */
    for (int i = 1; i <= 4; i++) head = push_front(head, i * 10);
    print_list(head);
    free_list(head);
    return 0;
}
~~~

Draw it: after the loop the list is `40 -> 30 -> 20 -> 10 -> NULL`, because each new node goes in **front**.

## Traversal: the "move a pointer" habit

A traversal never needs the head again, so it just **advances a local pointer**. Passing `head` by value means the caller's `head` is untouched:

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct Node { int val; struct Node *next; };

struct Node *push_front(struct Node *h, int v) {
    struct Node *n = malloc(sizeof *n); n->val = v; n->next = h; return n;
}

int length(const struct Node *p) {
    int n = 0;
    while (p) { n++; p = p->next; }       /* p changes; the caller's head does not */
    return n;
}

int sum(const struct Node *p) {
    int total = 0;
    for (; p; p = p->next) total += p->val;
    return total;
}

int contains(const struct Node *p, int target) {
    for (; p; p = p->next) if (p->val == target) return 1;
    return 0;
}

int main(void) {
    struct Node *h = NULL;
    for (int i = 1; i <= 5; i++) h = push_front(h, i);
    printf("length=%d sum=%d contains(3)=%d contains(9)=%d\n", length(h), sum(h), contains(h, 3), contains(h, 9));
    while (h) { struct Node *n = h->next; free(h); h = n; }
    return 0;
}
~~~

> [!mistake] The two classic list crashes
> `p->next->val` crashes if `p->next` is `NULL`: always check before you go two steps. And `while (p->next)` crashes on an empty list (`p == NULL`): check `p` first.

## Changing the front: return the new head

A function that might change which node is first must **return the new head** (or take a pointer to the head pointer). That's why `push_front` returns a `struct Node *`: the parameter is only a *copy* of the caller's `head`.

## Deleting nodes: the pointer-to-pointer trick

Deleting a node requires fixing the *previous* node's `next`, except when the node is the head (which has no previous). That special case makes naive code ugly. The trick: keep a `struct Node **pp`, a pointer to **whichever pointer currently leads to the node** (either `head` itself or some `prev->next`).

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct Node { int val; struct Node *next; };

struct Node *push_front(struct Node *h, int v) {
    struct Node *n = malloc(sizeof *n); n->val = v; n->next = h; return n;
}

struct Node *remove_value(struct Node *head, int v) {
    struct Node **pp = &head;                 /* pp points at the "link" that leads to the current node */
    while (*pp) {
        if ((*pp)->val == v) {
            struct Node *dead = *pp;
            *pp = dead->next;                 /* unlink: rewrite whichever pointer led here */
            free(dead);
        } else {
            pp = &(*pp)->next;                /* step to the next link */
        }
    }
    return head;
}

int main(void) {
    struct Node *h = NULL;
    for (int i = 5; i >= 1; i--) h = push_front(h, i);       /* 1 2 3 4 5 */
    h = remove_value(h, 1);                                  /* removing the head needs no special case */
    h = remove_value(h, 4);
    for (struct Node *p = h; p; p = p->next) printf("%d ", p->val);
    printf("\n");
    while (h) { struct Node *n = h->next; free(h); h = n; }
    return 0;
}
~~~

Trace it: `pp` starts at `&head`. When the node to delete is the head, `*pp = dead->next` rewrites `head` itself. When it's in the middle, `*pp` is the previous node's `next`. Same code, no special case.

## The dummy-head technique

When you **build** a list (or merge two), the first node is awkward because there's no previous `next` to attach it to. Add a throw-away node on the stack in front:

~~~c
struct Node dummy = { 0, NULL };      /* lives on the stack; never freed or returned */
struct Node *tail = &dummy;
/* for each new node n:  tail->next = n;  tail = n;  */
return dummy.next;                    /* the real head */
~~~

It removes every `if (head == NULL)` branch. You'll use it in *Merge Two Sorted Lists*.

## Fast and slow pointers

Two pointers moving at different speeds solve many list problems in **one pass** with no extra memory:

~~~c run
#include <stdio.h>
#include <stdlib.h>

struct Node { int val; struct Node *next; };

struct Node *push_front(struct Node *h, int v) {
    struct Node *n = malloc(sizeof *n); n->val = v; n->next = h; return n;
}

/* the middle node: when fast reaches the end, slow is halfway */
struct Node *middle(struct Node *head) {
    struct Node *slow = head, *fast = head;
    while (fast && fast->next) {      /* check BOTH before fast->next->next */
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

int main(void) {
    struct Node *h = NULL;
    for (int i = 5; i >= 1; i--) h = push_front(h, i);       /* 1 2 3 4 5 */
    printf("middle of 1..5 is %d\n", middle(h)->val);
    while (h) { struct Node *n = h->next; free(h); h = n; }
    return 0;
}
~~~

Other uses: detect a **cycle** (if `fast` ever equals `slow`, there's a loop), find the *k-th node from the end* (move one pointer `k` steps ahead first), and check **palindromes** (find the middle, reverse the second half).

## Reversing a list (preview)

Reversal re-points every `next` backwards using three pointers (`prev`, `cur`, `next`). The golden rule: **save `cur->next` before you overwrite it**. You'll implement it in the Gauntlet.

~~~text
 prev   cur   next
  ∅     1  →  2  →  3          save next, set cur->next = prev, slide the window
  ∅  ←  1     2  →  3
~~~

## Common list bugs

| Bug | Symptom |
|---|---|
| Forgetting `n->next = NULL` on a new node | garbage pointer, crash or infinite loop |
| Freeing a node and *then* reading `node->next` | use-after-free |
| Overwriting `head` while traversing | the list is lost (leak) |
| Accidentally creating a cycle | infinite loop |
| `p->next->val` without checking `p->next` | NULL dereference |

> [!leet] Where this shows up
> *Reverse Linked List*, *Merge Two Sorted Lists*, *Linked List Cycle*, *Remove Nth Node From End*, *Palindrome Linked List*: every one uses the habits in this lesson: advance a pointer, save `next`, dummy head, fast/slow.

> [!tip] Draw before you code
> On paper, draw the nodes and arrows **before** and **after** your operation, then write the pointer assignments in an order that never loses a node.

@@ quiz
? Why must `free_list` save `p->next` before calling `free(p)`?
- `free` modifies the list
* After `free(p)`, reading `p->next` is a use-after-free
- `next` would be NULL
- It is only a style preference
! Once freed, the memory may be reused. Read what you need first.

? Why does `push_front` *return* the new head instead of just taking `struct Node *head`?
- Returning is faster
* The parameter is a copy of the caller's pointer, so reassigning it inside the function wouldn't affect the caller
- C functions can't modify arguments
- Pointers are immutable
! Either return the new head, or pass `struct Node **head`. Both patterns appear in real C code.

? In `struct Node **pp = &head;`, what does `pp` point to?
- The first node of the list
- The last node
* The `head` pointer variable itself, i.e. the link that leads to the first node
- NULL
! That's the trick: `*pp` is "the current link" whether it's `head` or some node's `next`, so rewriting `*pp` unlinks uniformly.

? What goes wrong here?
~~~c
struct Node *n = malloc(sizeof *n);
n->val = 5;
/* n->next never set */
head->next = n;
~~~
- Nothing
- `val` overflows
* `n->next` holds garbage (malloc doesn't zero memory), so traversal will chase a wild pointer
- `head->next` must be NULL
! Always initialise every field of a new node, or use `calloc`.

? In the fast/slow loop `while (fast && fast->next)`, why test both?
- It's just a style choice
* `fast->next->next` would dereference NULL if `fast->next` were NULL
- To make it faster
- Because `slow` might be NULL
! `&&` short-circuits: `fast->next` is only evaluated when `fast` is non-NULL.

? What is the main purpose of a dummy head node?
* To avoid special-casing an empty list or the first node when building or modifying a list
- To store the list's length
- To make the list circular
- To speed up traversal
! `dummy.next` always exists and `tail = &dummy` always works, so every append is the same code path.

@@ task
Warm up with **read-only traversals**. The type `struct ListNode { int val; struct ListNode *next; }` is predefined (exactly the one LeetCode uses). Implement:

- `int list_sum(const struct ListNode *head)`: the sum of all values (`0` for an empty list)
- `int list_max(const struct ListNode *head)`: the largest value (the list is non-empty)
- `int list_contains(const struct ListNode *head, int target)`: `1` if some node has that value
- `int list_nth(const struct ListNode *head, int n)`: the value of the node at index `n` (0-based), or `-1` if the list is shorter

@@ hints
- Advance a local pointer: `for (const struct ListNode *p = head; p; p = p->next)`.
- `list_nth`: walk `n` steps, stopping early (return `-1`) if you fall off the end.

@@ starter
/* struct ListNode { int val; struct ListNode *next; };   <- already defined for you */

int list_sum(const struct ListNode *head) {
    /* TODO */
    return 0;
}

int list_max(const struct ListNode *head) {
    /* TODO */
    return 0;
}

int list_contains(const struct ListNode *head, int target) {
    /* TODO */
    return 0;
}

int list_nth(const struct ListNode *head, int n) {
    /* TODO */
    return -1;
}

@@ solution
int list_sum(const struct ListNode *head) {
    int total = 0;
    for (const struct ListNode *p = head; p; p = p->next) total += p->val;
    return total;
}

int list_max(const struct ListNode *head) {
    int best = head->val;
    for (const struct ListNode *p = head->next; p; p = p->next)
        if (p->val > best) best = p->val;
    return best;
}

int list_contains(const struct ListNode *head, int target) {
    for (const struct ListNode *p = head; p; p = p->next)
        if (p->val == target) return 1;
    return 0;
}

int list_nth(const struct ListNode *head, int n) {
    const struct ListNode *p = head;
    for (int i = 0; p && i < n; i++) p = p->next;
    return p ? p->val : -1;
}

@@ tests
CASE("list_sum") { EXPECT_INT(15, list_sum(LL(1, 2, 3, 4, 5))); EXPECT_INT(0, list_sum(NULL)); EXPECT_INT(-3, list_sum(LL(-1, -2))); }
CASE("list_max") { EXPECT_INT(9, list_max(LL(3, 9, 2))); EXPECT_INT(-1, list_max(LL(-5, -1, -9))); EXPECT_INT(7, list_max(LL(7))); EXPECT_INT(9, list_max(LL(9, 1))); EXPECT_INT(9, list_max(LL(1, 9))); }
CASE("list_contains") { struct ListNode *h = LL(4, 8, 15, 16); EXPECT_BOOL(1, list_contains(h, 15)); EXPECT_BOOL(1, list_contains(h, 4)); EXPECT_BOOL(1, list_contains(h, 16)); EXPECT_BOOL(0, list_contains(h, 23)); EXPECT_BOOL(0, list_contains(NULL, 1)); }
CASE("list_nth") { struct ListNode *h = LL(10, 20, 30); EXPECT_INT(10, list_nth(h, 0)); EXPECT_INT(30, list_nth(h, 2)); EXPECT_INT(-1, list_nth(h, 3)); EXPECT_INT(-1, list_nth(NULL, 0)); EXPECT_INT(-1, list_nth(h, 100)); }
CASE("traversals handle 5000 nodes") {
    int n = 5000; int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = 1;
    struct ListNode *h = ll_from(a, n);
    EXPECT_INT(5000, list_sum(h)); EXPECT_INT(1, list_nth(h, 4999)); EXPECT_INT(-1, list_nth(h, 5000));
}

@@ task2
Implement four list operations. The `struct ListNode` is predefined. Memory leaks aren't graded, but free removed nodes anyway; it's good practice.

- `struct ListNode *push_front(struct ListNode *head, int v)`: create a node and return the new head
- `struct ListNode *push_back(struct ListNode *head, int v)`: append and return the head (works on an empty list)
- `int list_length(const struct ListNode *head)`
- `struct ListNode *remove_value(struct ListNode *head, int v)`: remove **every** node whose value equals `v` and return the new head

@@ hints2
- `push_back` on an empty list must return the new node itself.
- `remove_value`: the `struct ListNode **pp = &head;` loop from the lesson handles the head, middle, tail and consecutive duplicates with no special cases.
- After unlinking a node (`*pp = dead->next;`) do **not** advance `pp`: the next node has just moved into the current link.

@@ starter2
/* struct ListNode { int val; struct ListNode *next; };   <- already defined for you */

struct ListNode *push_front(struct ListNode *head, int v) {
    /* TODO */
    return head;
}

struct ListNode *push_back(struct ListNode *head, int v) {
    /* TODO */
    return head;
}

int list_length(const struct ListNode *head) {
    /* TODO */
    return 0;
}

struct ListNode *remove_value(struct ListNode *head, int v) {
    /* TODO */
    return head;
}

@@ solution2
struct ListNode *push_front(struct ListNode *head, int v) {
    struct ListNode *n = malloc(sizeof *n);
    n->val = v;
    n->next = head;
    return n;
}

struct ListNode *push_back(struct ListNode *head, int v) {
    struct ListNode *n = malloc(sizeof *n);
    n->val = v;
    n->next = NULL;
    if (!head) return n;
    struct ListNode *t = head;
    while (t->next) t = t->next;
    t->next = n;
    return head;
}

int list_length(const struct ListNode *head) {
    int n = 0;
    for (; head; head = head->next) n++;
    return n;
}

struct ListNode *remove_value(struct ListNode *head, int v) {
    struct ListNode **pp = &head;
    while (*pp) {
        if ((*pp)->val == v) {
            struct ListNode *dead = *pp;
            *pp = dead->next;
            free(dead);
        } else {
            pp = &(*pp)->next;
        }
    }
    return head;
}

@@ tests2
CASE("push_front builds the list backwards") {
    struct ListNode *h = NULL;
    h = push_front(h, 3); h = push_front(h, 2); h = push_front(h, 1);
    EXPECT_LIST(h, 1, 2, 3);
}
CASE("push_back builds it forwards, starting from empty") {
    struct ListNode *h = NULL;
    h = push_back(h, 1); h = push_back(h, 2); h = push_back(h, 3);
    EXPECT_LIST(h, 1, 2, 3);
}
CASE("list_length") { EXPECT_INT(0, list_length(NULL)); EXPECT_INT(4, list_length(LL(5, 6, 7, 8))); }
CASE("remove_value: middle") { struct ListNode *h = remove_value(LL(1, 2, 3, 4), 3); EXPECT_LIST(h, 1, 2, 4); }
CASE("remove_value: head, then tail") {
    struct ListNode *h = remove_value(LL(1, 2, 3), 1); EXPECT_LIST(h, 2, 3);
    h = remove_value(h, 3); EXPECT_LIST(h, 2);
}
CASE("remove_value: removes ALL matches, even consecutive ones") {
    struct ListNode *h = remove_value(LL(7, 7, 1, 7, 2, 7, 7), 7);
    EXPECT_LIST(h, 1, 2);
}
CASE("remove_value: everything / nothing / empty") {
    EXPECT_BOOL(1, remove_value(LL(4, 4), 4) == NULL);
    EXPECT_LIST(remove_value(LL(1, 2), 9), 1, 2);
    EXPECT_BOOL(1, remove_value(NULL, 1) == NULL);
}

@@ task3
Practise **fast/slow pointers** and in-place editing. The `struct ListNode` is predefined.

- `struct ListNode *middle_node(struct ListNode *head)`: the middle node (for an even length, the **second** of the two middle nodes); `NULL` for an empty list
- `int kth_from_end(const struct ListNode *head, int k)`: the value of the `k`-th node counting from the end (`k = 1` is the last node), or `-1` if the list has fewer than `k` nodes. Do it in **one pass** with two pointers
- `struct ListNode *remove_duplicates_sorted(struct ListNode *head)`: the list is sorted; delete duplicate values so each value appears once, and return the head (this is LeetCode 83)

@@ hints3
- `middle_node`: `slow` moves 1, `fast` moves 2, loop while `fast && fast->next`.
- `kth_from_end`: move `lead` `k` steps ahead (fail with `-1` if you run out), then advance both pointers until `lead` is `NULL`; `trail` is the answer.
- `remove_duplicates_sorted`: for each node, while `cur->next && cur->next->val == cur->val`, unlink `cur->next`.

@@ starter3
struct ListNode *middle_node(struct ListNode *head) {
    /* TODO */
    return NULL;
}

int kth_from_end(const struct ListNode *head, int k) {
    /* TODO */
    return -1;
}

struct ListNode *remove_duplicates_sorted(struct ListNode *head) {
    /* TODO */
    return head;
}

@@ solution3
struct ListNode *middle_node(struct ListNode *head) {
    struct ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

int kth_from_end(const struct ListNode *head, int k) {
    const struct ListNode *lead = head;
    for (int i = 0; i < k; i++) {
        if (!lead) return -1;
        lead = lead->next;
    }
    const struct ListNode *trail = head;
    while (lead) {
        lead = lead->next;
        trail = trail->next;
    }
    return trail->val;
}

struct ListNode *remove_duplicates_sorted(struct ListNode *head) {
    struct ListNode *cur = head;
    while (cur && cur->next) {
        if (cur->next->val == cur->val) {
            struct ListNode *dead = cur->next;
            cur->next = dead->next;
            free(dead);
        } else {
            cur = cur->next;
        }
    }
    return head;
}

@@ tests3
CASE("middle_node: odd length") { struct ListNode *m = middle_node(LL(1, 2, 3, 4, 5)); if (!m) _q_fail("returned NULL"); else EXPECT_INT(3, m->val); }
CASE("middle_node: even length picks the second middle") { struct ListNode *m = middle_node(LL(1, 2, 3, 4)); if (!m) _q_fail("returned NULL"); else EXPECT_INT(3, m->val); }
CASE("middle_node: tiny lists") { struct ListNode *m = middle_node(LL(9)); if (!m) _q_fail("returned NULL"); else EXPECT_INT(9, m->val); EXPECT_BOOL(1, middle_node(NULL) == NULL); }
CASE("middle_node returns a node of the list, not a copy") { struct ListNode *h = LL(1, 2, 3); EXPECT_BOOL(1, middle_node(h) == h->next); }
CASE("kth_from_end") { struct ListNode *h = LL(1, 2, 3, 4, 5); EXPECT_INT(5, kth_from_end(h, 1)); EXPECT_INT(4, kth_from_end(h, 2)); EXPECT_INT(1, kth_from_end(h, 5)); }
CASE("kth_from_end: too large or empty") { struct ListNode *h = LL(1, 2, 3); EXPECT_INT(-1, kth_from_end(h, 4)); EXPECT_INT(-1, kth_from_end(NULL, 1)); }
CASE("remove_duplicates_sorted") { struct ListNode *h = remove_duplicates_sorted(LL(1, 1, 2, 3, 3)); EXPECT_LIST(h, 1, 2, 3); }
CASE("remove_duplicates_sorted: all equal, none, empty") {
    struct ListNode *a = remove_duplicates_sorted(LL(4, 4, 4, 4)); EXPECT_LIST(a, 4);
    struct ListNode *b = remove_duplicates_sorted(LL(1, 2, 3)); EXPECT_LIST(b, 1, 2, 3);
    EXPECT_BOOL(1, remove_duplicates_sorted(NULL) == NULL);
}
CASE("remove_duplicates_sorted: duplicates at the tail") { struct ListNode *h = remove_duplicates_sorted(LL(1, 2, 2, 2)); EXPECT_LIST(h, 1, 2); }

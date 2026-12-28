---
id: linked-list-cycle
num: 141
title: Linked List Cycle
difficulty: Easy
pattern: linked-list
tags: linked-list, two-pointers, floyd
uses: ll
---
@@ description
Given `head`, the head of a linked list, determine if the list has a **cycle**: some node can be reached again by continuously following `next`.

Return `true` if there is a cycle, otherwise `false`.

~~~text
Input:  3 -> 2 -> 0 -> -4 ──┐        (the tail points back to the node at index 1)
             ▲               │
             └───────────────┘
Output: true
~~~

**Constraints:** `0 <= nodes <= 10^4`. **Follow-up:** can you solve it using **O(1)** memory?

@@ hints
- Storing visited node addresses works but costs O(n) memory.
- Use **two pointers** moving at different speeds: `slow` one step, `fast` two steps.
- If there is a cycle, `fast` eventually laps `slow` and they meet. If there is none, `fast` falls off the end (`NULL`).

@@ starter
/**
 * Definition for singly-linked list.
 * struct ListNode {
 *     int val;
 *     struct ListNode *next;
 * };
 */
bool hasCycle(struct ListNode *head) {
    return false;
}

@@ solution
bool hasCycle(struct ListNode *head) {
    struct ListNode *slow = head, *fast = head;
    while (fast && fast->next) {            /* check BOTH before dereferencing fast->next->next */
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

@@ tests
CASE("example 1: [3,2,0,-4], tail connects to index 1") { EXPECT_BOOL(1, hasCycle(LL_CYCLE(1, 3, 2, 0, -4))); }
CASE("example 2: [1,2], tail connects to index 0") { EXPECT_BOOL(1, hasCycle(LL_CYCLE(0, 1, 2))); }
CASE("example 3: [1], no cycle") { EXPECT_BOOL(0, hasCycle(LL_CYCLE(-1, 1))); }
CASE("empty list") { EXPECT_BOOL(0, hasCycle(NULL)); }
CASE("a single node pointing at itself") { EXPECT_BOOL(1, hasCycle(LL_CYCLE(0, 1))); }
CASE("no cycle, even and odd length") { EXPECT_BOOL(0, hasCycle(LL(1, 2, 3, 4))); EXPECT_BOOL(0, hasCycle(LL(1, 2, 3))); }
CASE("cycle that includes the tail node only") { EXPECT_BOOL(1, hasCycle(LL_CYCLE(3, 1, 2, 3, 4))); }
CASE("5000 nodes: with and without a cycle") {
    int n = 5000;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) a[i] = i;
    EXPECT_BOOL(0, hasCycle(ll_from(a, n)));
    EXPECT_BOOL(1, hasCycle(ll_cycle(ll_from(a, n), 2500)));
    free(a);
}

@@ approach
### Floyd's tortoise and hare
`slow` advances 1 node per step, `fast` advances 2. Inside a cycle the gap between them shrinks by 1 each step, so they **must** collide. If the list ends, `fast` hits `NULL` first.

- **Time:** O(n). **Space:** O(1).

### Why it terminates
Once both pointers are in the cycle (length `L`), the distance `fast` is ahead of `slow` changes by +1 each iteration (mod `L`), so it reaches 0 within `L` steps.

### The loop condition is the whole trick
`while (fast && fast->next)`: check both. `fast->next->next` would dereference `NULL` if `fast->next` were `NULL`: the classic crash. Short-circuit `&&` makes it safe.

### C notes
- A cycle is *easy* to create by accident in C (for example, linking a node back to an earlier one), and nothing warns you. That is why cycle detection is a classic interview question.
- The alternative O(n)-memory solution needs a hash set of **pointers**. You'd hash the address itself.

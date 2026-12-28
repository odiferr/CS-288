---
id: min-stack
num: 155
title: Min Stack
difficulty: Medium
pattern: stack
tags: stack, design
---
@@ description
Design a stack that supports `push`, `pop`, `top`, and retrieving the **minimum element**, all in **O(1)** time.

Implement the functions below (C style: an opaque `MinStack` struct plus free functions):

- `MinStack* minStackCreate()` creates an empty stack
- `void minStackPush(MinStack* obj, int val)` pushes `val`
- `void minStackPop(MinStack* obj)` removes the top element
- `int minStackTop(MinStack* obj)` returns the top element
- `int minStackGetMin(MinStack* obj)` returns the minimum element currently in the stack
- `void minStackFree(MinStack* obj)` releases all memory

**Example**
~~~text
push(-2); push(0); push(-3);
getMin() -> -3
pop();
top()    -> 0
getMin() -> -2
~~~

**Constraints:** `-2^31 <= val <= 2^31 - 1`; `pop`, `top` and `getMin` are only called on non-empty stacks; at most `3 * 10^4` calls on LeetCode (the tests here push 100,000).

> [!note] Design problems in C
> There are no classes. The "object" is a struct you `malloc`, and the "methods" are functions taking a pointer to it, which is exactly how C libraries like `FILE *` work. You must also manage growth yourself.

@@ hints
- A normal stack gives you `top` and `pop` in O(1). The challenge is `getMin` *after* pops.
- Store, alongside each value, **the minimum of everything at or below it**. Then the min is just the top entry's "min so far".
- Use two parallel arrays (`val[]`, `min[]`) and double their capacity with `realloc` when full.

@@ starter
typedef struct {
    /* TODO: add your fields */
} MinStack;

MinStack* minStackCreate() {
    return NULL;
}

void minStackPush(MinStack* obj, int val) {

}

void minStackPop(MinStack* obj) {

}

int minStackTop(MinStack* obj) {
    return 0;
}

int minStackGetMin(MinStack* obj) {
    return 0;
}

void minStackFree(MinStack* obj) {

}

@@ solution
typedef struct {
    int *val;       /* the values */
    int *mn;        /* mn[i] = minimum of val[0..i] */
    int len, cap;
} MinStack;

MinStack* minStackCreate() {
    MinStack *s = malloc(sizeof *s);
    s->len = 0;
    s->cap = 16;
    s->val = malloc(sizeof(int) * s->cap);
    s->mn = malloc(sizeof(int) * s->cap);
    return s;
}

void minStackPush(MinStack* obj, int val) {
    if (obj->len == obj->cap) {
        obj->cap *= 2;
        obj->val = realloc(obj->val, sizeof(int) * obj->cap);
        obj->mn = realloc(obj->mn, sizeof(int) * obj->cap);
    }
    int i = obj->len++;
    obj->val[i] = val;
    obj->mn[i] = (i == 0 || val < obj->mn[i - 1]) ? val : obj->mn[i - 1];
}

void minStackPop(MinStack* obj) {
    obj->len--;
}

int minStackTop(MinStack* obj) {
    return obj->val[obj->len - 1];
}

int minStackGetMin(MinStack* obj) {
    return obj->mn[obj->len - 1];
}

void minStackFree(MinStack* obj) {
    free(obj->val);
    free(obj->mn);
    free(obj);
}

@@ tests
CASE("LeetCode example") {
    MinStack *s = minStackCreate();
    minStackPush(s, -2); minStackPush(s, 0); minStackPush(s, -3);
    EXPECT_INT(-3, minStackGetMin(s));
    minStackPop(s);
    EXPECT_INT(0, minStackTop(s));
    EXPECT_INT(-2, minStackGetMin(s));
    minStackFree(s);
}
CASE("duplicate minimums: popping one copy keeps the min") {
    MinStack *s = minStackCreate();
    minStackPush(s, 1); minStackPush(s, 1); minStackPush(s, 2);
    minStackPop(s); minStackPop(s);
    EXPECT_INT(1, minStackGetMin(s));
    EXPECT_INT(1, minStackTop(s));
    minStackFree(s);
}
CASE("the minimum changes back as the stack shrinks") {
    MinStack *s = minStackCreate();
    int vals[] = {5, 3, 4, 1, 2};
    for (int i = 0; i < 5; i++) minStackPush(s, vals[i]);
    EXPECT_INT(1, minStackGetMin(s));
    minStackPop(s); EXPECT_INT(1, minStackGetMin(s));    /* removed 2 */
    minStackPop(s); EXPECT_INT(3, minStackGetMin(s));    /* removed 1 */
    minStackPop(s); EXPECT_INT(3, minStackGetMin(s));    /* removed 4 */
    minStackPop(s); EXPECT_INT(5, minStackGetMin(s));    /* removed 3 */
    minStackFree(s);
}
CASE("extreme values") {
    MinStack *s = minStackCreate();
    minStackPush(s, INT_MAX); minStackPush(s, INT_MIN); minStackPush(s, 0);
    EXPECT_INT(INT_MIN, minStackGetMin(s));
    minStackPop(s); minStackPop(s);
    EXPECT_INT(INT_MAX, minStackGetMin(s));
    EXPECT_INT(INT_MAX, minStackTop(s));
    minStackFree(s);
}
CASE("single element") {
    MinStack *s = minStackCreate();
    minStackPush(s, 7);
    EXPECT_INT(7, minStackTop(s)); EXPECT_INT(7, minStackGetMin(s));
    minStackFree(s);
}
CASE("grows past its initial capacity: 100000 descending pushes") {
    MinStack *s = minStackCreate();
    int n = 100000;
    for (int i = 0; i < n; i++) minStackPush(s, n - i);          /* every push is a new minimum */
    int ok = 1;
    for (int i = n - 1; i >= 0; i--) {
        if (minStackTop(s) != n - i || minStackGetMin(s) != n - i) ok = 0;
        minStackPop(s);
    }
    EXPECT_BOOL(1, ok);
    minStackFree(s);
}

@@ approach
### Remember the min *at every level*
Each stack slot stores its value **and** the smallest value at or beneath it. Pushing computes `min(val, min of the slot below)`; popping just discards both. `getMin` reads the top slot's min. Every operation is **O(1)**; memory is O(n).

~~~text
 push order:  5   3   4   1   2
 val[]:      [5,  3,  4,  1,  2]
 mn[]:       [5,  3,  3,  1,  1]     <- min of everything at or below
 pop 2, pop 1  ⇒  top is 4, min is 3
~~~

### Alternatives
- **Single array of pairs** (`struct {int val, min;}`): same idea, one allocation.
- **Space-saving variant:** push to the min-stack only when `val <= current min`, and pop from it only when the popped value equals the min.

### C notes
- This is how you'd build a `Vec`-backed type in C: the struct owns two buffers, and `minStackFree` frees **both buffers, then the struct** (in that order).
- `realloc` may move the block, so always assign its result back (production code uses a temporary to survive failure).
- The "object" pointer is opaque to the caller: the same API shape as `FILE *` and `fopen/fclose`.

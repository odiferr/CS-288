---
id: stacks-queues
title: Stacks & Queues
zone: forge
emoji: 🥞
minutes: 28
summary: LIFO and FIFO from scratch: array-backed stacks and circular queues, plus the real-world problems they solve.
challenge: tests
challengeTitle: Build both
challenge2: tests
challengeTitle2: Stack applications
---
@@ body
## Two simple rules for storing things

Sometimes you don't need to access *any* element, only the most recent or the oldest one. Two tiny data structures cover that:

| | Rule | Real-world picture | Operations |
|---|---|---|---|
| **Stack** | **L**ast **I**n, **F**irst **O**ut | a pile of plates | `push` onto the top, `pop` from the top |
| **Queue** | **F**irst **I**n, **F**irst **O**ut | people in a line | `push` at the back, `pop` from the front |

Both are built from an **array and one or two counters**: no pointers needed.

## Stack

~~~c run
#include <stdio.h>

#define CAP 8

typedef struct {
    int data[CAP];
    int top;                 /* number of elements; also the index of the next free slot */
} Stack;

void push(Stack *s, int x) { s->data[s->top++] = x; }   /* store, then top++ */
int  pop(Stack *s)         { return s->data[--s->top]; } /* top--, then read */

int main(void) {
    Stack s = { .top = 0 };
    for (int i = 1; i <= 4; i++) push(&s, i * 10);
    printf("popping: ");
    while (s.top > 0) printf("%d ", pop(&s));
    printf("\n");
    return 0;
}
~~~

~~~text
   push 10, 20, 30 :      pop :           data[]: [10][20][30][ ][ ]...
                                          top = 3  (next free slot)
   │ 30 │ ← top           │ 20 │ ← top    pop → --top → 2 → returns data[2] = 30
   │ 20 │                 │ 10 │
   │ 10 │
~~~

`s->top++` and `--s->top` are the idioms: **store then increment**, **decrement then read**. `top` always means "how many".

### Safe operations: return false instead of crashing

Pushing onto a full stack overflows the array; popping an empty one reads garbage. Real code checks:

~~~c
bool stack_push(Stack *s, int x) {
    if (s->top == CAP) return false;        /* full */
    s->data[s->top++] = x;
    return true;
}

bool stack_pop(Stack *s, int *out) {
    if (s->top == 0) return false;          /* empty */
    *out = s->data[--s->top];               /* the value comes back through the out-parameter */
    return true;
}
~~~

This is C's way to return "a value or nothing": a `bool` for success plus an out-parameter for the result.

## A classic use: reversing

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[] = "stack";
    char st[16];
    int top = 0;

    for (int i = 0; word[i]; i++) st[top++] = word[i];      /* push every character */
    for (int i = 0; word[i]; i++) word[i] = st[--top];      /* pop them back: reversed */
    printf("%s\n", word);
    return 0;
}
~~~

## Postfix evaluation

In postfix notation `3 4 + 2 *` means `(3 + 4) * 2`. A stack evaluates it in one pass: **push numbers; on an operator, pop two, apply, push the result.**

~~~c run
#include <stdio.h>
#include <ctype.h>

int main(void) {
    const char *expr = "3 4 + 2 *";
    int st[32], top = 0;

    for (const char *p = expr; *p; p++) {
        if (isdigit((unsigned char)*p)) {
            st[top++] = *p - '0';
        } else if (*p == '+' || *p == '-' || *p == '*') {
            int b = st[--top];                 /* the RIGHT operand is on top */
            int a = st[--top];
            st[top++] = *p == '+' ? a + b : *p == '-' ? a - b : a * b;
        }
    }
    printf("%s = %d\n", expr, st[0]);
    return 0;
}
~~~

Trace: push 3, push 4 → `+` pops 4 and 3, pushes 7 → push 2 → `*` pops 2 and 7, pushes 14. The same "remember what you've seen, resolve it when you can" idea solves *Valid Parentheses*, *Min Stack* and *Daily Temperatures*.

## Matching brackets: why a stack?

Counting `(` and `)` works for one kind of bracket, but `([)]` has balanced counts of each kind and is *still* invalid. The **most recently opened** bracket must be the first one closed. That's exactly LIFO.

~~~c run
#include <stdio.h>

int balanced_round(const char *s) {
    int depth = 0;                       /* for ONE bracket type, a counter is a "stack of identical items" */
    for (; *s; s++) {
        if (*s == '(') depth++;
        else if (*s == ')') {
            if (depth == 0) return 0;    /* closer with nothing open */
            depth--;
        }
    }
    return depth == 0;                   /* anything left open is a failure */
}

int main(void) {
    printf("%d %d %d %d\n", balanced_round("(()())"), balanced_round("(()"), balanced_round(")("), balanced_round(""));
    return 0;
}
~~~

## Queue

A naive array queue wastes space (popping from the front would mean shifting everything). The trick is a **circular buffer**: remember `head` (where to read) and `size`, and wrap indexes with `% CAP`.

~~~text
 CAP = 5        index:   0    1    2    3    4
 after 3 pushes:        [ 10 | 20 | 30 |    |    ]      head=0 size=3
 after pop():           [    | 20 | 30 |    |    ]      head=1 size=2
 push 40, 50, 60:       [ 60 | 20 | 30 | 40 | 50 ]      head=1 size=5   ← 60 WRAPPED to index 0
                                  next write index = (head + size) % CAP
~~~

~~~c run
#include <stdio.h>

#define CAP 5

typedef struct { int data[CAP]; int head, size; } Queue;

void qpush(Queue *q, int x) { q->data[(q->head + q->size) % CAP] = x; q->size++; }
int  qpop(Queue *q)         { int x = q->data[q->head]; q->head = (q->head + 1) % CAP; q->size--; return x; }

int main(void) {
    Queue q = {0};
    qpush(&q, 10); qpush(&q, 20); qpush(&q, 30);
    printf("%d ", qpop(&q));
    qpush(&q, 40); qpush(&q, 50); qpush(&q, 60);          /* the last one wraps around */
    while (q.size) printf("%d ", qpop(&q));
    printf("\n");
    return 0;
}
~~~

Queues power **BFS** (level-by-level traversal of trees and grids), task scheduling and sliding-window tricks. For BFS you often don't need a circular buffer: if every item is pushed **at most once**, a plain array with `head` and `tail` indexes that only grow is enough (you'll do exactly that for trees and grids).

> [!tip] Which one do I need?
> *Need the most recent thing / undo / matching / backtracking / DFS?* **Stack.** *Need things in arrival order / level order / shortest path / scheduling?* **Queue.**

> [!leet] Where this shows up
> *Valid Parentheses*, *Min Stack*, *Evaluate Reverse Polish Notation*, *Daily Temperatures* (stack); *Binary Tree Level Order Traversal*, *Number of Islands* via BFS, *Rotting Oranges* (queue).

@@ quiz
? After this code, in what order does the stack pop?
~~~c
push(&s, 1); push(&s, 2); push(&s, 3);
/* then pop, pop, pop */
~~~
* `3 2 1`
- `1 2 3`
- `3 1 2`
- `1 3 2`
! A stack is LIFO: the last element pushed is the first one popped.

? In a circular buffer with `CAP = 5`, `head = 3` and `size = 4`, which array index receives the next push?
- `7`
- `4`
* `2`
- `0`
! `(head + size) % CAP = (3 + 4) % 5 = 2`. The queue's contents wrapped around the end of the array.

? Which data structure naturally gives **breadth-first** (level by level) order?
- A stack
* A queue
- A hash table
- A binary heap
! BFS visits nodes in the order they were discovered: first in, first out.

? Why does `stack_pop` return `bool` and write the value through `int *out`?
- C can't return ints
* The return value can signal "was empty" without inventing a magic number, since any int could be a legitimate stored value
- It is faster
- It avoids pointers
! A separate success flag keeps "no value" distinct from every possible stored value.

? What goes wrong if `push` doesn't check `s->top == CAP`?
- Nothing; C arrays grow automatically
* A write past the end of `data`: a buffer overflow that corrupts adjacent memory
- The program prints a warning
- `top` becomes negative
! Fixed arrays never grow. Overflowing one is a classic memory bug.

? Why is a plain counter NOT enough to validate the string `([)]`?
- Counters can't count
* The counts of each bracket type balance, but their *order* is wrong, and detecting that needs LIFO memory of which bracket opened last
- The string is too short
- `[` and `]` are not brackets
! A stack remembers the order of open brackets; a counter only remembers how many.

@@ task
Implement a fixed-capacity **stack** and a circular-buffer **queue** (the structs are given; capacity is 8). Operations return `false` instead of misbehaving when full or empty.

Stack: `stack_init`, `stack_push` (false when full), `stack_pop` (false when empty), `stack_peek` (look at the top without removing; false when empty), `stack_empty`.

Queue: `queue_init`, `queue_push` (false when full), `queue_pop` (false when empty), `queue_size`.

@@ hints
- Stack: `top` is the element count. Push writes at `data[top++]`; pop reads `data[--top]`.
- Queue push writes to `(head + size) % CAP`; pop reads `data[head]`, then `head = (head + 1) % CAP`.
- On failure paths, do **not** modify `*out`. A test checks that.

@@ starter
#define CAP 8

typedef struct { int data[CAP]; int top; } Stack;

void stack_init(Stack *s) {
    /* TODO */
}
bool stack_push(Stack *s, int x) {
    /* TODO */
    return false;
}
bool stack_pop(Stack *s, int *out) {
    /* TODO */
    return false;
}
bool stack_peek(const Stack *s, int *out) {
    /* TODO */
    return false;
}
bool stack_empty(const Stack *s) {
    /* TODO */
    return false;
}

typedef struct { int data[CAP]; int head; int size; } Queue;

void queue_init(Queue *q) {
    /* TODO */
}
bool queue_push(Queue *q, int x) {
    /* TODO */
    return false;
}
bool queue_pop(Queue *q, int *out) {
    /* TODO */
    return false;
}
int queue_size(const Queue *q) {
    /* TODO */
    return 0;
}

@@ solution
#define CAP 8

typedef struct { int data[CAP]; int top; } Stack;

void stack_init(Stack *s) { s->top = 0; }
bool stack_push(Stack *s, int x) {
    if (s->top == CAP) return false;
    s->data[s->top++] = x;
    return true;
}
bool stack_pop(Stack *s, int *out) {
    if (s->top == 0) return false;
    *out = s->data[--s->top];
    return true;
}
bool stack_peek(const Stack *s, int *out) {
    if (s->top == 0) return false;
    *out = s->data[s->top - 1];
    return true;
}
bool stack_empty(const Stack *s) { return s->top == 0; }

typedef struct { int data[CAP]; int head; int size; } Queue;

void queue_init(Queue *q) { q->head = 0; q->size = 0; }
bool queue_push(Queue *q, int x) {
    if (q->size == CAP) return false;
    q->data[(q->head + q->size) % CAP] = x;
    q->size++;
    return true;
}
bool queue_pop(Queue *q, int *out) {
    if (q->size == 0) return false;
    *out = q->data[q->head];
    q->head = (q->head + 1) % CAP;
    q->size--;
    return true;
}
int queue_size(const Queue *q) { return q->size; }

@@ tests
CASE("stack: starts empty, pops in LIFO order") {
    Stack s; stack_init(&s);
    EXPECT_BOOL(1, stack_empty(&s));
    for (int i = 1; i <= 3; i++) EXPECT_BOOL(1, stack_push(&s, i));
    int v = 0;
    EXPECT_BOOL(1, stack_pop(&s, &v)); EXPECT_INT(3, v);
    EXPECT_BOOL(1, stack_pop(&s, &v)); EXPECT_INT(2, v);
    EXPECT_BOOL(0, stack_empty(&s));
}
CASE("stack: peek does not remove") {
    Stack s; stack_init(&s); stack_push(&s, 42);
    int v = 0;
    EXPECT_BOOL(1, stack_peek(&s, &v)); EXPECT_INT(42, v);
    EXPECT_BOOL(1, stack_peek(&s, &v)); EXPECT_BOOL(0, stack_empty(&s));
}
CASE("stack: pop/peek on empty fail and leave *out alone") {
    Stack s; stack_init(&s); int v = -1;
    EXPECT_BOOL(0, stack_pop(&s, &v)); EXPECT_BOOL(0, stack_peek(&s, &v)); EXPECT_INT(-1, v);
}
CASE("stack: push fails when full") {
    Stack s; stack_init(&s);
    for (int i = 0; i < CAP; i++) EXPECT_BOOL(1, stack_push(&s, i));
    EXPECT_BOOL(0, stack_push(&s, 99));
    int v = 0; stack_pop(&s, &v); EXPECT_INT(CAP - 1, v);
}
CASE("queue: FIFO order") {
    Queue q; queue_init(&q);
    for (int i = 1; i <= 3; i++) EXPECT_BOOL(1, queue_push(&q, i * 10));
    int v = 0;
    EXPECT_BOOL(1, queue_pop(&q, &v)); EXPECT_INT(10, v);
    EXPECT_BOOL(1, queue_pop(&q, &v)); EXPECT_INT(20, v);
    EXPECT_INT(1, queue_size(&q));
}
CASE("queue: pop on empty fails and leaves *out alone") {
    Queue q; queue_init(&q); int v = -5;
    EXPECT_BOOL(0, queue_pop(&q, &v)); EXPECT_INT(-5, v);
}
CASE("queue: wraps around the circular buffer and rejects pushes when full") {
    Queue q; queue_init(&q); int v = 0;
    for (int i = 0; i < 6; i++) queue_push(&q, i);
    for (int i = 0; i < 4; i++) { queue_pop(&q, &v); EXPECT_INT(i, v); }
    for (int i = 6; i < 12; i++) EXPECT_BOOL(1, queue_push(&q, i));
    EXPECT_INT(CAP, queue_size(&q));
    EXPECT_BOOL(0, queue_push(&q, 100));
    for (int i = 4; i < 12; i++) { EXPECT_BOOL(1, queue_pop(&q, &v)); EXPECT_INT(i, v); }
    EXPECT_INT(0, queue_size(&q));
}

@@ task2
Use a stack to solve real problems. Implement (using your own `int`/`char` arrays as stacks):

- `int balanced_round(const char *s)`: `1` if the `(` and `)` characters in `s` are balanced (other characters are ignored)
- `int eval_postfix(const char *expr)`: evaluate a postfix expression whose operands are **single digits** and whose operators are `+`, `-`, `*`, separated by spaces. Remember `a - b` pops `b` first!
- `void reverse_words_order(char *s)`: reverse the **order of the words** in place, where words are separated by single spaces (`"one two three"` → `"three two one"`). Hint: reverse the whole string, then reverse each word

@@ hints2
- `eval_postfix`: skip spaces; for a digit push `c - '0'`; for an operator `b = pop; a = pop; push(a op b)`.
- `reverse_words_order`: write a small `static void rev(char *s, int i, int j)` helper that reverses `s[i..j]`.

@@ starter2
int balanced_round(const char *s) {
    /* TODO */
    return 0;
}

int eval_postfix(const char *expr) {
    /* TODO */
    return 0;
}

void reverse_words_order(char *s) {
    /* TODO */
}

@@ solution2
int balanced_round(const char *s) {
    int depth = 0;
    for (; *s; s++) {
        if (*s == '(') depth++;
        else if (*s == ')') {
            if (depth == 0) return 0;
            depth--;
        }
    }
    return depth == 0;
}

int eval_postfix(const char *expr) {
    int st[64], top = 0;
    for (const char *p = expr; *p; p++) {
        if (*p >= '0' && *p <= '9') {
            st[top++] = *p - '0';
        } else if (*p == '+' || *p == '-' || *p == '*') {
            int b = st[--top];
            int a = st[--top];
            st[top++] = (*p == '+') ? a + b : (*p == '-') ? a - b : a * b;
        }
    }
    return st[0];
}

static void rev(char *s, int i, int j) {
    while (i < j) { char t = s[i]; s[i] = s[j]; s[j] = t; i++; j--; }
}

void reverse_words_order(char *s) {
    int n = (int)strlen(s);
    rev(s, 0, n - 1);
    int start = 0;
    for (int i = 0; i <= n; i++) {
        if (s[i] == ' ' || s[i] == '\0') {
            rev(s, start, i - 1);
            start = i + 1;
        }
    }
}

@@ tests2
CASE("balanced_round: balanced") { EXPECT_BOOL(1, balanced_round("(()())")); EXPECT_BOOL(1, balanced_round("")); EXPECT_BOOL(1, balanced_round("a(b)c")); EXPECT_BOOL(1, balanced_round("()()")); }
CASE("balanced_round: unbalanced") { EXPECT_BOOL(0, balanced_round("(()")); EXPECT_BOOL(0, balanced_round(")(")); EXPECT_BOOL(0, balanced_round("())")); EXPECT_BOOL(0, balanced_round("(")); }
CASE("balanced_round: deep") { char *s = malloc(20001); memset(s, '(', 10000); memset(s + 10000, ')', 10000); s[20000] = 0; EXPECT_BOOL(1, balanced_round(s)); s[19999] = '('; EXPECT_BOOL(0, balanced_round(s)); }
CASE("eval_postfix: simple") { EXPECT_INT(14, eval_postfix("3 4 + 2 *")); EXPECT_INT(9, eval_postfix("9")); EXPECT_INT(6, eval_postfix("2 3 *")); }
CASE("eval_postfix: operand order matters for minus") { EXPECT_INT(6, eval_postfix("8 2 -")); EXPECT_INT(-6, eval_postfix("2 8 -")); }
CASE("eval_postfix: a longer expression") { EXPECT_INT(14, eval_postfix("5 1 2 + 4 * + 3 -")); EXPECT_INT(0, eval_postfix("4 4 -")); }
CASE("reverse_words_order") { char a[] = "one two three"; reverse_words_order(a); EXPECT_STR("three two one", a); }
CASE("reverse_words_order: single word and two words") { char a[] = "hello"; reverse_words_order(a); EXPECT_STR("hello", a); char b[] = "ab cd"; reverse_words_order(b); EXPECT_STR("cd ab", b); char c[] = ""; reverse_words_order(c); EXPECT_STR("", c); }

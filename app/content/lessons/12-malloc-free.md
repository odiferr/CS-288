---
id: malloc-free
title: The Heap: malloc & free
zone: heap
emoji: 🏗️
minutes: 35
summary: Memory you create at runtime and must give back. Stack vs heap, malloc/calloc/realloc/free, 2D allocation and the bugs every beginner hits.
challenge: tests
challengeTitle: Allocate and copy
challenge2: tests
challengeTitle2: Build a growable array
challenge3: tests
challengeTitle3: 2D grids on the heap
---
@@ body
## Two places to keep data

Your program has two main regions for variables:

~~~text
   STACK                              HEAP
   (automatic, managed for you)       (manual, managed by YOU)
   ┌──────────────────┐               ┌─────────────────────────────────┐
   │ main's frame     │               │ a block you asked for with      │
   │   int n = 5      │               │ malloc, alive until you free it │
   │   int *a ────────┼──────────────▶│ [10][20][30][40][50]            │
   └──────────────────┘               └─────────────────────────────────┘
   dies when the function returns     survives function returns
   small, fixed-size                  as big as you like (and memory allows)
~~~

Local variables live on the **stack**: created automatically when a function is called, destroyed when it returns. That is perfect until you need:

- an array whose **size is only known at runtime** (`n` comes from input),
- data that must **outlive** the function that created it (returning an array to the caller),
- **big** data (the stack is only a few MB).

For those you ask the **heap** for memory with `malloc`, and you give it back with `free`.

## malloc and free

~~~c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 5;
    int *a = malloc(n * sizeof *a);      /* ask for n ints. sizeof *a is the size of ONE element */
    if (a == NULL) {                     /* malloc returns NULL if memory runs out */
        fprintf(stderr, "out of memory\n");
        return 1;
    }
    for (int i = 0; i < n; i++) a[i] = (i + 1) * 10;    /* use it exactly like an array */
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    printf("\n");

    free(a);                             /* give it back, exactly once */
    a = NULL;                            /* and forget the stale address */
    return 0;
}
~~~

| Function | What it does |
|---|---|
| `malloc(bytes)` | reserves `bytes` bytes; contents are **uninitialised garbage** |
| `calloc(count, size)` | reserves `count * size` bytes, **all zeroed** |
| `realloc(ptr, bytes)` | resizes a block (may **move** it); returns the new pointer |
| `free(ptr)` | releases a block. `free(NULL)` is allowed and does nothing |

Notes:

- `malloc(n * sizeof *a)` is the safe idiom: if you change the type of `a`, the size follows automatically.
- Forgetting `sizeof` is a classic bug: `malloc(n)` gives you `n` **bytes**, not `n` ints.
- You need `#include <stdlib.h>`.

> [!recall] Ownership is a rule in your head
> Whoever `malloc`s memory (or receives it from a function that did) is responsible for calling `free` **exactly once**. Document it: "returns a malloc'd array; the caller frees it". LeetCode does exactly this in its comments.

## The Hall of Shame: every heap bug has a name

Run each of these. The sanitizer will name the crime.

### 1. Memory leak (forgot to free)

~~~c run
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *s = malloc(100);
    strcpy(s, "I will never be freed");
    return 0;                    /* forgot free(s) */
}
~~~

### 2. Use after free

~~~c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    *p = 7;
    free(p);
    printf("%d\n", *p);         /* the block is no longer yours */
    return 0;
}
~~~

### 3. Heap overflow, and 4. double free

~~~c run
#include <stdlib.h>

int main(void) {
    int *a = malloc(3 * sizeof *a);
    a[3] = 1;                    /* 💥 one past the end */
    free(a);
    free(a);                     /* 💥 freed twice */
    return 0;
}
~~~

### 5. Returning a pointer to a local (not even the heap!)

If you need to return an array from a function, it **must** be heap memory (or the caller's). A local array is gone on return:

~~~c run
#include <stdio.h>
#include <stdlib.h>

int *make_bad(void) {
    int local[3] = {1, 2, 3};
    return local;                /* dangling! */
}

int *make_good(void) {
    int *p = malloc(3 * sizeof *p);
    for (int i = 0; i < 3; i++) p[i] = i + 1;
    return p;                    /* the caller owns it and must free it */
}

int main(void) {
    int *g = make_good();
    printf("%d %d %d\n", g[0], g[1], g[2]);
    free(g);
    int *b = make_bad();
    printf("%d\n", b[0]);        /* 💥 */
    return 0;
}
~~~

## Returning arrays the LeetCode way

C functions can't return an array *and* its length. The LeetCode pattern: allocate the result, write the **length through an out-parameter**, return the pointer.

~~~c run
#include <stdio.h>
#include <stdlib.h>

/* returns a malloc'd array [lo, lo+1, ..., hi]; *returnSize receives its length */
int *range(int lo, int hi, int *returnSize) {
    int n = hi - lo + 1;
    int *res = malloc(n * sizeof *res);
    for (int i = 0; i < n; i++) res[i] = lo + i;
    *returnSize = n;
    return res;
}

int main(void) {
    int size;
    int *r = range(3, 7, &size);
    for (int i = 0; i < size; i++) printf("%d ", r[i]);
    printf("(size %d)\n", size);
    free(r);
    return 0;
}
~~~

Forgetting to set `*returnSize` is the #1 bug on LeetCode's C track.

## realloc: growing a buffer

When you don't know the final size, start small and **double** when full. Doubling makes the *average* cost of an append constant (amortised O(1)).

~~~c run
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int cap = 2, len = 0;
    int *a = malloc(cap * sizeof *a);

    for (int i = 0; i < 10; i++) {
        if (len == cap) {                           /* full: double the capacity */
            int *bigger = realloc(a, (cap * 2) * sizeof *a);
            if (!bigger) { free(a); return 1; }     /* never write a = realloc(a, ...): on failure you'd leak a */
            a = bigger;
            cap *= 2;
            printf("grew to capacity %d\n", cap);
        }
        a[len++] = i * i;
    }
    for (int i = 0; i < len; i++) printf("%d ", a[i]);
    printf("\n");
    free(a);
    return 0;
}
~~~

`realloc` may move the data to a new place, so **always use the pointer it returns** and never keep an old pointer to the block.

## 2D arrays on the heap

LeetCode matrices come as `int **` (an array of row pointers). To build one, allocate the row array, then each row:

~~~c run
#include <stdio.h>
#include <stdlib.h>

int **make_grid(int rows, int cols) {
    int **g = malloc(rows * sizeof *g);          /* an array of pointers */
    for (int r = 0; r < rows; r++)
        g[r] = calloc(cols, sizeof **g);         /* each row: cols zeroed ints */
    return g;
}

void free_grid(int **g, int rows) {
    for (int r = 0; r < rows; r++) free(g[r]);   /* rows first... */
    free(g);                                     /* ...then the row array */
}

int main(void) {
    int **g = make_grid(2, 3);
    g[1][2] = 42;
    printf("g[1][2] = %d, g[0][0] = %d\n", g[1][2], g[0][0]);
    free_grid(g, 2);
    return 0;
}
~~~

~~~text
   g ──▶ [ row0* ][ row1* ]
            │         │
            ▼         ▼
          [0 0 0]   [0 0 42]        every box is its own allocation: free ALL of them
~~~

> [!mistake] Free in the right order
> Free the **rows first**, then the array of pointers. If you free `g` first you can no longer reach the rows (a leak at best, a crash at worst).

## Cleanup with goto

When a function acquires several resources, a single cleanup label beats nested `if`s:

~~~c
int process(void) {
    int rc = -1;
    char *buf = malloc(1024);
    if (!buf) goto done;
    int *tmp = malloc(100 * sizeof *tmp);
    if (!tmp) goto free_buf;
    /* ... use buf and tmp ... */
    rc = 0;
    free(tmp);
free_buf:
    free(buf);
done:
    return rc;
}
~~~

## Rules of the road

1. Every `malloc` has **exactly one** matching `free`.
2. Check for `NULL` after allocating (at least in real code).
3. Never use a pointer after freeing it. Set it to `NULL`.
4. Never `free` something that didn't come from `malloc` (a local array, a literal, the middle of a block).
5. Allocate `n * sizeof *p`, not `n`.
6. Document who owns each pointer.

@@ quiz
? What is wrong with this code?
~~~c
int *make(void) {
    int x = 42;
    return &x;
}
~~~
- Nothing
- `x` should be `const`
* It returns the address of a local variable, which is destroyed when the function returns
- `malloc` is missing, so it leaks
! `x` lives in `make`'s stack frame. Return the value, or allocate with `malloc` and let the caller `free`.

? How many bytes does `malloc(10)` reserve?
- 10 ints
* 10 bytes
- 40 bytes
- It depends on the type
! `malloc` works in bytes. For 10 ints write `malloc(10 * sizeof(int))`.

? Which is the safe way to grow a buffer?
- `a = realloc(a, newsize);`
* `tmp = realloc(a, newsize); if (!tmp) { /* handle */ } else a = tmp;`
- `free(a); a = malloc(newsize);`
- `memcpy(a, a, newsize);`
! If `realloc` fails it returns NULL and leaves the original block valid. Assigning directly would lose (leak) the original pointer.

? What does `free(NULL)` do?
- Crashes
- Frees everything
* Nothing; it's defined as a no-op
- Undefined behaviour
! That's why setting a pointer to NULL after `free` makes an accidental second `free` harmless.

? A program calls `malloc` 3 times but `free` only twice, then exits normally. What does LeakSanitizer report?
- Nothing: the OS reclaims memory at exit
* A leak, with the stack trace of the allocation that was never freed
- A double free
- A crash
! The OS reclaims memory at exit, but leak checkers still report it, since in a long-running program the same bug would grow without bound.

? To free the `int **g` grid made with one `malloc` for the row pointers and one `calloc` per row, what is the correct order?
- Free `g`, then the rows
* Free each row, then `g`
- Free only `g`
- Any order
! After `free(g)` you can't read `g[r]` to find the rows, so they'd leak or be freed through a dangling pointer.

@@ task
Warm up with allocation and copying. Every function returns **malloc'd memory** that the caller frees.

- `int *make_range(int n)`: a new array `{0, 1, ..., n-1}` (`n >= 0`)
- `int *copy_array(const int *a, int n)`: a new array with the same contents
- `char *str_dup(const char *s)`: a new copy of the string (remember the terminator!)
- `int *concat(const int *a, int na, const int *b, int nb, int *out_len)`: a new array with `a`'s elements followed by `b`'s, writing the total length to `*out_len`

@@ hints
- `str_dup`: `malloc(strlen(s) + 1)`, then `strcpy` (or `memcpy` with the terminator).
- `concat`: `malloc((na + nb) * sizeof(int))`, copy `a` to the start, `b` right after (`memcpy(res + na, b, nb * sizeof(int))`), and set `*out_len = na + nb`.
- Make `make_range(0)` safe: `malloc(0)` may return NULL or a unique pointer; both are fine to `free`.

@@ starter
int *make_range(int n) {
    /* TODO */
    return NULL;
}

int *copy_array(const int *a, int n) {
    /* TODO */
    return NULL;
}

char *str_dup(const char *s) {
    /* TODO */
    return NULL;
}

int *concat(const int *a, int na, const int *b, int nb, int *out_len) {
    /* TODO */
    *out_len = 0;
    return NULL;
}

@@ solution
int *make_range(int n) {
    int *p = malloc(sizeof(int) * (size_t)(n > 0 ? n : 1));
    for (int i = 0; i < n; i++) p[i] = i;
    return p;
}

int *copy_array(const int *a, int n) {
    int *p = malloc(sizeof(int) * (size_t)(n > 0 ? n : 1));
    for (int i = 0; i < n; i++) p[i] = a[i];
    return p;
}

char *str_dup(const char *s) {
    size_t len = strlen(s);
    char *p = malloc(len + 1);
    memcpy(p, s, len + 1);
    return p;
}

int *concat(const int *a, int na, const int *b, int nb, int *out_len) {
    int *res = malloc(sizeof(int) * (size_t)(na + nb > 0 ? na + nb : 1));
    for (int i = 0; i < na; i++) res[i] = a[i];
    for (int i = 0; i < nb; i++) res[na + i] = b[i];
    *out_len = na + nb;
    return res;
}

@@ tests
CASE("make_range") { int *p = make_range(5); EXPECT_ARR(p, 5, 0, 1, 2, 3, 4); free(p); int *q = make_range(1); EXPECT_ARR(q, 1, 0); free(q); }
CASE("make_range(0) is safe to free") { int *p = make_range(0); free(p); EXPECT_INT(1, 1); }
CASE("copy_array makes an independent copy") {
    int a[] = {4, 5, 6}; int *c = copy_array(a, 3);
    EXPECT_ARR(c, 3, 4, 5, 6);
    c[0] = 99;
    EXPECT_INT(4, a[0]);
    EXPECT_BOOL(1, c != a);
    free(c);
}
CASE("str_dup") { char *d = str_dup("hello"); EXPECT_STR("hello", d); free(d); char *e = str_dup(""); EXPECT_STR("", e); free(e); }
CASE("str_dup makes an independent copy") { char src[] = "abc"; char *d = str_dup(src); src[0] = 'X'; EXPECT_STR("abc", d); free(d); }
CASE("concat") { int a[] = {1, 2}, b[] = {3, 4, 5}; int len = -1; int *r = concat(a, 2, b, 3, &len); EXPECT_INT(5, len); EXPECT_ARR(r, len, 1, 2, 3, 4, 5); free(r); }
CASE("concat with empty sides") { int a[] = {7, 8}; int len = -1; int *r = concat(a, 2, NULL, 0, &len); EXPECT_INT(2, len); EXPECT_ARR(r, len, 7, 8); free(r); int *s = concat(NULL, 0, a, 2, &len); EXPECT_ARR(s, len, 7, 8); free(s); }

@@ task2
Build a **growable array** of ints (a miniature version of what other languages call a `Vec` or `ArrayList`). The `IntVec` struct is provided. Implement:

- `IntVec *vec_new(void)`: an empty vector (`len == 0`) with some initial capacity (say 4)
- `void vec_push(IntVec *v, int x)`: append, **doubling the capacity** when full
- `int vec_get(const IntVec *v, int i)`: element `i` (assume `0 <= i < len`)
- `int vec_pop(IntVec *v)`: remove and return the last element (assume non-empty)
- `void vec_free(IntVec *v)`: free everything; it must tolerate `NULL`

The tests push a thousand elements, so growth must work. The sanitizer will catch overflows and double frees.

@@ hints2
- `vec_new`: allocate the struct *and* its `data` buffer. Two mallocs means two frees later.
- `vec_push`: `if (v->len == v->cap)` → `realloc` to `cap * 2`, then `v->data[v->len++] = x;`.
- `vec_free`: free `data` first, then the struct itself. After `free(v)` you can't read `v->data` any more.

@@ starter2
typedef struct {
    int *data;     /* heap buffer */
    int len;       /* elements in use */
    int cap;       /* elements allocated */
} IntVec;

IntVec *vec_new(void) {
    /* TODO */
    return NULL;
}

void vec_push(IntVec *v, int x) {
    /* TODO: grow when full */
}

int vec_get(const IntVec *v, int i) {
    /* TODO */
    return 0;
}

int vec_pop(IntVec *v) {
    /* TODO */
    return 0;
}

void vec_free(IntVec *v) {
    /* TODO */
}

@@ solution2
typedef struct {
    int *data;
    int len;
    int cap;
} IntVec;

IntVec *vec_new(void) {
    IntVec *v = malloc(sizeof *v);
    if (!v) return NULL;
    v->len = 0;
    v->cap = 4;
    v->data = malloc(sizeof(int) * v->cap);
    if (!v->data) { free(v); return NULL; }
    return v;
}

void vec_push(IntVec *v, int x) {
    if (v->len == v->cap) {
        int new_cap = v->cap * 2;
        int *bigger = realloc(v->data, sizeof(int) * new_cap);
        if (!bigger) abort();            /* out of memory: fail loudly */
        v->data = bigger;
        v->cap = new_cap;
    }
    v->data[v->len++] = x;
}

int vec_get(const IntVec *v, int i) {
    return v->data[i];
}

int vec_pop(IntVec *v) {
    return v->data[--v->len];
}

void vec_free(IntVec *v) {
    if (!v) return;
    free(v->data);
    free(v);
}

@@ tests2
CASE("a new vector is empty") {
    IntVec *v = vec_new();
    if (!v) _q_fail("vec_new returned NULL");
    else { EXPECT_INT(0, v->len); vec_free(v); }
}
CASE("push and get") {
    IntVec *v = vec_new();
    vec_push(v, 10); vec_push(v, 20); vec_push(v, 30);
    EXPECT_INT(3, v->len); EXPECT_INT(10, vec_get(v, 0)); EXPECT_INT(30, vec_get(v, 2));
    vec_free(v);
}
CASE("growth: 1000 pushes") {
    IntVec *v = vec_new();
    for (int i = 0; i < 1000; i++) vec_push(v, i * 2);
    EXPECT_INT(1000, v->len);
    int ok = 1;
    for (int i = 0; i < 1000; i++) if (vec_get(v, i) != i * 2) ok = 0;
    EXPECT_BOOL(1, ok);
    EXPECT_BOOL(1, v->cap >= v->len);
    vec_free(v);
}
CASE("pop returns the last element and shrinks len") {
    IntVec *v = vec_new();
    vec_push(v, 1); vec_push(v, 2); vec_push(v, 3);
    EXPECT_INT(3, vec_pop(v)); EXPECT_INT(2, v->len);
    EXPECT_INT(2, vec_pop(v));
    vec_free(v);
}
CASE("push after pop reuses the slot") {
    IntVec *v = vec_new();
    vec_push(v, 5); vec_pop(v); vec_push(v, 9);
    EXPECT_INT(1, v->len); EXPECT_INT(9, vec_get(v, 0));
    vec_free(v);
}
CASE("vec_free(NULL) is safe") { vec_free(NULL); }

@@ task3
Allocate **2D grids** the LeetCode way (`int **`: an array of row pointers):

- `int **make_grid(int rows, int cols)`: a `rows × cols` grid with every cell `0`
- `void free_grid(int **g, int rows)`: free it completely (rows first, then the pointer array)
- `int **identity(int n)`: an `n × n` grid with `1` on the diagonal and `0` elsewhere
- `int grid_sum(int **g, int rows, int cols)`: the sum of all cells

@@ hints3
- `make_grid`: `malloc` the array of `rows` pointers, then `calloc(cols, sizeof(int))` for each row.
- `identity`: build with `make_grid(n, n)` and set `g[i][i] = 1`.

@@ starter3
int **make_grid(int rows, int cols) {
    /* TODO */
    return NULL;
}

void free_grid(int **g, int rows) {
    /* TODO */
}

int **identity(int n) {
    /* TODO */
    return NULL;
}

int grid_sum(int **g, int rows, int cols) {
    /* TODO */
    return 0;
}

@@ solution3
int **make_grid(int rows, int cols) {
    int **g = malloc(sizeof(int *) * (size_t)(rows > 0 ? rows : 1));
    for (int r = 0; r < rows; r++) g[r] = calloc((size_t)(cols > 0 ? cols : 1), sizeof(int));
    return g;
}

void free_grid(int **g, int rows) {
    if (!g) return;
    for (int r = 0; r < rows; r++) free(g[r]);
    free(g);
}

int **identity(int n) {
    int **g = make_grid(n, n);
    for (int i = 0; i < n; i++) g[i][i] = 1;
    return g;
}

int grid_sum(int **g, int rows, int cols) {
    int sum = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) sum += g[r][c];
    return sum;
}

@@ tests3
CASE("make_grid is zero-filled and writable") {
    int **g = make_grid(3, 4);
    int zeros = 1;
    for (int r = 0; r < 3; r++) for (int c = 0; c < 4; c++) if (g[r][c] != 0) zeros = 0;
    EXPECT_BOOL(1, zeros);
    g[2][3] = 7; g[0][0] = -1;
    EXPECT_INT(7, g[2][3]); EXPECT_INT(-1, g[0][0]);
    free_grid(g, 3);
}
CASE("rows are separate allocations that don't overlap") {
    int **g = make_grid(4, 4);
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) g[r][c] = r * 10 + c;
    int ok = 1;
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (g[r][c] != r * 10 + c) ok = 0;
    EXPECT_BOOL(1, ok);
    free_grid(g, 4);
}
CASE("identity") {
    int **g = identity(3);
    EXPECT_ARR(g[0], 3, 1, 0, 0); EXPECT_ARR(g[1], 3, 0, 1, 0); EXPECT_ARR(g[2], 3, 0, 0, 1);
    free_grid(g, 3);
}
CASE("grid_sum") {
    int **g = make_grid(2, 3);
    g[0][0] = 1; g[0][2] = 5; g[1][1] = -2; g[1][2] = 10;
    EXPECT_INT(14, grid_sum(g, 2, 3));
    free_grid(g, 2);
}
CASE("a 200 x 300 grid") {
    int **g = make_grid(200, 300);
    for (int r = 0; r < 200; r++) for (int c = 0; c < 300; c++) g[r][c] = 1;
    EXPECT_INT(60000, grid_sum(g, 200, 300));
    free_grid(g, 200);
}
CASE("free_grid(NULL) is safe") { free_grid(NULL, 0); EXPECT_INT(1, 1); }

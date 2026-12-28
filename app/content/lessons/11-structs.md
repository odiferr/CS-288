---
id: structs
title: Structs & Enums
zone: heap
emoji: 🧩
minutes: 25
summary: Bundle related data into your own types. Struct basics, arrays of structs, padding, enums and a first taste of tagged unions.
challenge: tests
challengeTitle: Player stats
challenge2: tests
challengeTitle2: Geometry kit
challenge3: tests
challengeTitle3: Fractions
---
@@ body
## Why structs?

So far every variable held *one* value. But real things have several attributes: a player has an id, a name and a score; a point has `x` and `y`; a linked-list node has a value and a pointer. A **struct** bundles related variables into one new type.

~~~c run
#include <stdio.h>

struct Point {
    int x;
    int y;
};

int main(void) {
    struct Point p = {3, 4};         /* initialise in order */
    p.x = 10;                        /* access a field with the dot */
    printf("(%d, %d)\n", p.x, p.y);

    struct Point q = { .y = 7, .x = 1 };      /* designated initialisers: name the fields */
    printf("(%d, %d)\n", q.x, q.y);
    return 0;
}
~~~

## typedef: giving the type a shorter name

Writing `struct Point` everywhere gets tiring. `typedef` makes an alias:

~~~c run
#include <stdio.h>

typedef struct {
    char name[16];
    int hp;
    double x, y;
} Player;                            /* now "Player" is a type */

void heal(Player *p, int amount) {
    p->hp += amount;                 /* -> follows a pointer to a struct, then accesses the field */
}

int main(void) {
    Player a = { .name = "Ada", .hp = 90, .x = 1.5, .y = -2.0 };
    Player b = a;                    /* assignment COPIES the whole struct, array included */

    heal(&a, 10);
    printf("a: %s hp=%d at (%.1f, %.1f)\n", a.name, a.hp, a.x, a.y);
    printf("b: %s hp=%d   (the copy is unaffected)\n", b.name, b.hp);
    return 0;
}
~~~

| Syntax | Use it when |
|---|---|
| `p.hp` | `p` is a struct **value** |
| `p->hp` | `p` is a **pointer** to a struct. It means `(*p).hp` |

> [!tip] Self-referencing structs need the full name
> A linked-list node contains a pointer to *itself*: `struct Node { int val; struct Node *next; };`. Inside the definition the `typedef` name doesn't exist yet, so you must write `struct Node`. You'll see this pattern in the Linked Lists lesson.

## Passing structs to functions

Structs are **copied** into parameters, like ints. For big structs, or when the function must modify the original, pass a pointer:

~~~c run
#include <stdio.h>

typedef struct { int x, y; } Point;

Point add(Point a, Point b) {            /* by value: copies, returns a new struct */
    Point r = { a.x + b.x, a.y + b.y };
    return r;
}

void move_right(Point *p, int dx) {      /* by pointer: modifies the caller's struct */
    p->x += dx;
}

int main(void) {
    Point a = {1, 2}, b = {10, 20};
    Point c = add(a, b);
    move_right(&c, 5);
    printf("(%d, %d)\n", c.x, c.y);
    return 0;
}
~~~

Use `const Point *p` for read-only access to a large struct (no copy, no accidental changes).

## Arrays of structs

~~~c run
#include <stdio.h>

typedef struct { int id; int score; } Entry;

int main(void) {
    Entry board[] = { {1, 50}, {2, 90}, {3, 70} };
    int n = sizeof board / sizeof board[0];

    int best = 0;
    for (int i = 1; i < n; i++)
        if (board[i].score > board[best].score) best = i;      /* same "best so far" pattern */

    printf("winner: id %d with %d points\n", board[best].id, board[best].score);

    board[0].score += 100;                                     /* modify in place */
    printf("player 1 now has %d\n", board[0].score);
    return 0;
}
~~~

## Why sizeof(struct) can surprise you: padding

~~~c run
#include <stdio.h>

struct A { char c; int i; char d; };     /* the compiler inserts invisible padding for alignment */
struct B { int i; char c; char d; };     /* same fields, different order */

int main(void) {
    printf("sizeof(struct A) = %zu\n", sizeof(struct A));
    printf("sizeof(struct B) = %zu\n", sizeof(struct B));
    return 0;
}
~~~

CPUs read an `int` fastest from an address divisible by 4, so the compiler leaves gaps. Fields are **never reordered**; put big fields first to waste less. (It also means you can't compare two structs with `memcmp` safely: the padding bytes are unspecified.)

## Enums

An **enum** is a set of named integer constants, great for states and kinds:

~~~c run
#include <stdio.h>

typedef enum { NORTH, EAST, SOUTH, WEST } Dir;       /* 0, 1, 2, 3 */
typedef enum { LOW = 10, MID = 20, HIGH = 30 } Level;

const char *dir_name(Dir d) {
    switch (d) {
        case NORTH: return "north";
        case EAST:  return "east";
        case SOUTH: return "south";
        case WEST:  return "west";
    }
    return "?";
}

int main(void) {
    Dir d = EAST;
    printf("%s = %d, turning right gives %s\n", dir_name(d), d, dir_name((d + 1) % 4));
    printf("MID = %d\n", MID);
    return 0;
}
~~~

An enum value is really an `int`, so C won't stop you storing `42` in a `Dir`. Treat enums as documentation with a bit of compiler help (`-Wall` warns about unhandled cases in a `switch`).

## Unions and tagged unions (a peek)

A **union** stores *one of several* alternatives in the same memory. Combined with an enum "tag", you get a value that can be one of several shapes:

~~~c run
#include <stdio.h>

typedef enum { CIRCLE, RECT } Kind;

typedef struct {
    Kind kind;                         /* which member of the union is valid */
    union {
        struct { double r; } circle;
        struct { double w, h; } rect;
    } as;
} Shape;

double area(const Shape *s) {
    switch (s->kind) {
        case CIRCLE: return 3.14159265 * s->as.circle.r * s->as.circle.r;
        case RECT:   return s->as.rect.w * s->as.rect.h;
    }
    return 0;
}

int main(void) {
    Shape c = { .kind = CIRCLE, .as.circle = { .r = 2.0 } };
    Shape r = { .kind = RECT,   .as.rect = { .w = 3, .h = 4 } };
    printf("circle %.2f, rect %.2f, sizeof(Shape)=%zu\n", area(&c), area(&r), sizeof(Shape));
    return 0;
}
~~~

You will rarely need unions for LeetCode, but you now know the pattern.

> [!leet] Where this shows up
> LeetCode gives you `struct ListNode` and `struct TreeNode`. *Design* problems (Min Stack, LRU Cache) ask you to define your own struct and write functions around it. *Merge Intervals* sorts an array of small records. Knowing `.` vs `->` and how to pass structs is non-negotiable.

## Checklist

- `.` for values, `->` for pointers to structs.
- Structs are copied on assignment and when passed by value.
- Pass `const T *` for read-only access to big structs.
- Use `typedef` for readable names; use the `struct Name` form for self-referencing types.
- Initialise every field (designated initialisers help).

@@ quiz
? What does `p->hp` mean when `p` is a `Player *`?
- Call a method named `hp`
* The same as `(*p).hp`
- The address of `hp`
- A compile error; you must write `p.hp`
! `->` dereferences the pointer and accesses the field in one step.

? After `Player b = a;` (both structs), what happens when you change `b.hp`?
* Only `b` changes; the struct was copied
- `a.hp` changes too, because they alias
- It does not compile; structs cannot be assigned
- Undefined behaviour
! Struct assignment copies all the bytes. (Arrays, by contrast, can't be assigned at all.)

? Given `struct A { char c; int i; char d; };`, what is `sizeof(struct A)` on a typical 64-bit compiler?
- 6
- 8
* 12
- 16
! `c` is followed by 3 bytes of padding so `i` is 4-byte aligned, and `d` gets 3 bytes of tail padding, keeping the total a multiple of 4.

? Which statement about C enums is true?
- They can carry data
- The compiler rejects out-of-range values
* They are named integer constants; `(Dir)42` is legal
- They are always stored as one byte
! That's why a `switch` over an enum should still consider a fallback.

? When must you write `struct Node *next;` rather than `Node *next;` inside the definition of a linked-list node?
- Never; both always work
* When the `typedef` name isn't available yet (inside its own definition)
- Only for arrays
- Only in `main`
! The type is still being defined, so the short alias doesn't exist until after the closing brace.

? What is wrong with this function?
~~~c
void move(Point p, int dx) { p.x += dx; }
~~~
- Nothing
* `p` is a copy, so the caller's `Point` is never changed; take `Point *p` instead
- `dx` must be `const`
- It needs a return type
! Structs are passed by value; to modify the original you pass its address.

@@ task
Work with an **array of structs**. The `Player` type is provided. Implement:

- `int best_player(const Player *p, int n)`: the **index** of the player with the highest score (the first one if tied), or `-1` if `n == 0`
- `double average_score(const Player *p, int n)`: the mean score, `0.0` for an empty array
- `int count_above(const Player *p, int n, int threshold)`: how many players have a score **strictly above** `threshold`
- `void bump_all(Player *p, int n, int delta)`: add `delta` to every player's score

@@ hints
- `best_player`: the same "best so far" loop as for ints, but compare `p[i].score`.
- `average_score`: sum as a `double` (or cast) and divide by `n`; return early for `n == 0`.

@@ starter
typedef struct {
    int id;
    int score;
} Player;

int best_player(const Player *p, int n) {
    /* TODO */
    return -1;
}

double average_score(const Player *p, int n) {
    /* TODO */
    return 0.0;
}

int count_above(const Player *p, int n, int threshold) {
    /* TODO */
    return 0;
}

void bump_all(Player *p, int n, int delta) {
    /* TODO */
}

@@ solution
typedef struct {
    int id;
    int score;
} Player;

int best_player(const Player *p, int n) {
    if (n == 0) return -1;
    int best = 0;
    for (int i = 1; i < n; i++)
        if (p[i].score > p[best].score) best = i;
    return best;
}

double average_score(const Player *p, int n) {
    if (n == 0) return 0.0;
    double sum = 0;
    for (int i = 0; i < n; i++) sum += p[i].score;
    return sum / n;
}

int count_above(const Player *p, int n, int threshold) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (p[i].score > threshold) count++;
    return count;
}

void bump_all(Player *p, int n, int delta) {
    for (int i = 0; i < n; i++) p[i].score += delta;
}

@@ tests
CASE("best_player: clear winner") { Player a[] = {{1, 50}, {2, 90}, {3, 70}}; EXPECT_INT(1, best_player(a, 3)); }
CASE("best_player: ties go to the first, and edge positions") { Player a[] = {{1, 90}, {2, 90}}; EXPECT_INT(0, best_player(a, 2)); Player b[] = {{1, 1}, {2, 2}, {3, 3}}; EXPECT_INT(2, best_player(b, 3)); }
CASE("best_player: empty and negative scores") { EXPECT_INT(-1, best_player(NULL, 0)); Player a[] = {{1, -5}, {2, -1}}; EXPECT_INT(1, best_player(a, 2)); }
CASE("average_score") { Player a[] = {{1, 10}, {2, 20}, {3, 40}}; EXPECT_DBL(70.0 / 3, average_score(a, 3)); Player b[] = {{1, 5}}; EXPECT_DBL(5.0, average_score(b, 1)); EXPECT_DBL(0.0, average_score(NULL, 0)); }
CASE("count_above is strict") { Player a[] = {{1, 50}, {2, 60}, {3, 70}, {4, 60}}; EXPECT_INT(1, count_above(a, 4, 60)); EXPECT_INT(4, count_above(a, 4, 0)); EXPECT_INT(0, count_above(a, 4, 70)); }
CASE("bump_all modifies the caller's array") { Player a[] = {{1, 10}, {2, 20}}; bump_all(a, 2, 5); EXPECT_INT(15, a[0].score); EXPECT_INT(25, a[1].score); EXPECT_INT(2, a[1].id); }

@@ task2
Build a tiny geometry kit. The `Point` and `Rect` types are provided. Implement:

- `int rect_area(Rect r)`: `width * height`
- `Point point_add(Point a, Point b)`: add coordinates
- `Rect rect_scale(Rect r, int factor)`: multiply width and height by `factor`, keeping the top-left corner (return a **new** `Rect`; don't modify the argument)
- `int rect_contains(const Rect *r, Point p)`: `1` if `p` is inside, **top-left edge inclusive, bottom-right edge exclusive**: `x` in `[left, left+width)` and `y` in `[top, top+height)`

@@ hints2
- Structs are passed by value, so `rect_scale` already works on a *copy*. Modify it and return it.
- `r->top_left.x` accesses a nested field through a pointer.
- `rect_contains`: four comparisons joined with `&&`, with `>=` for the near edge and `<` for the far edge.

@@ starter2
typedef struct { int x, y; } Point;
typedef struct { Point top_left; int width, height; } Rect;

int rect_area(Rect r) {
    /* TODO */
    return 0;
}

Point point_add(Point a, Point b) {
    /* TODO */
    Point zero = {0, 0};
    return zero;
}

Rect rect_scale(Rect r, int factor) {
    /* TODO */
    return r;
}

int rect_contains(const Rect *r, Point p) {
    /* TODO */
    return 0;
}

@@ solution2
typedef struct { int x, y; } Point;
typedef struct { Point top_left; int width, height; } Rect;

int rect_area(Rect r) {
    return r.width * r.height;
}

Point point_add(Point a, Point b) {
    Point p = { a.x + b.x, a.y + b.y };
    return p;
}

Rect rect_scale(Rect r, int factor) {
    r.width *= factor;
    r.height *= factor;
    return r;
}

int rect_contains(const Rect *r, Point p) {
    return p.x >= r->top_left.x && p.x < r->top_left.x + r->width &&
           p.y >= r->top_left.y && p.y < r->top_left.y + r->height;
}

@@ tests2
CASE("rect_area") { Rect r = {{0, 0}, 3, 4}; EXPECT_INT(12, rect_area(r)); }
CASE("point_add") { Point p = point_add((Point){1, 2}, (Point){10, -5}); EXPECT_INT(11, p.x); EXPECT_INT(-3, p.y); }
CASE("rect_scale keeps the corner and does not touch the original") {
    Rect r = {{2, 3}, 4, 5};
    Rect s = rect_scale(r, 3);
    EXPECT_INT(2, s.top_left.x); EXPECT_INT(3, s.top_left.y);
    EXPECT_INT(12, s.width); EXPECT_INT(15, s.height);
    EXPECT_INT(4, r.width);
}
CASE("rect_contains: inside") { Rect r = {{0, 0}, 10, 5}; EXPECT_BOOL(1, rect_contains(&r, (Point){3, 4})); }
CASE("rect_contains: edges (top-left in, bottom-right out)") {
    Rect r = {{0, 0}, 10, 5};
    EXPECT_BOOL(1, rect_contains(&r, (Point){0, 0}));
    EXPECT_BOOL(0, rect_contains(&r, (Point){10, 0}));
    EXPECT_BOOL(0, rect_contains(&r, (Point){0, 5}));
    EXPECT_BOOL(1, rect_contains(&r, (Point){9, 4}));
}
CASE("rect_contains: negative coordinates") {
    Rect r = {{-5, -5}, 10, 10};
    EXPECT_BOOL(1, rect_contains(&r, (Point){-5, -5}));
    EXPECT_BOOL(0, rect_contains(&r, (Point){-6, 0}));
    EXPECT_BOOL(0, rect_contains(&r, (Point){0, 5}));
}

@@ task3
Fractions! The `Fraction` struct is provided. Always keep fractions **reduced** with a **positive denominator**.

- `Fraction frac_make(int num, int den)`: build a reduced fraction (`den != 0`). `2/4` → `1/2`, `3/-6` → `-1/2`, `0/5` → `0/1`
- `Fraction frac_add(Fraction a, Fraction b)`: `a/b + c/d = (ad + cb) / bd`, reduced
- `Fraction frac_mul(Fraction a, Fraction b)`: reduced product
- `int frac_cmp(Fraction a, Fraction b)`: `-1`, `0` or `1` for `a < b`, `a == b`, `a > b` (cross-multiply with `long long`)

@@ hints3
- Write a `static int gcd(int a, int b)` helper using absolute values.
- In `frac_make`: if `den < 0`, negate both. Divide both by `gcd(|num|, den)`. For `num == 0`, `gcd(0, den) = den`, giving `0/1`.
- Build `frac_add` and `frac_mul` on top of `frac_make` so they are reduced automatically.

@@ starter3
typedef struct { int num, den; } Fraction;

Fraction frac_make(int num, int den) {
    /* TODO */
    Fraction f = {0, 1};
    return f;
}

Fraction frac_add(Fraction a, Fraction b) {
    /* TODO */
    return a;
}

Fraction frac_mul(Fraction a, Fraction b) {
    /* TODO */
    return a;
}

int frac_cmp(Fraction a, Fraction b) {
    /* TODO */
    return 0;
}

@@ solution3
typedef struct { int num, den; } Fraction;

static int gcd_abs(int a, int b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    while (b != 0) { int t = a % b; a = b; b = t; }
    return a;
}

Fraction frac_make(int num, int den) {
    if (den < 0) { num = -num; den = -den; }
    int g = gcd_abs(num, den);
    if (g == 0) g = 1;
    Fraction f = { num / g, den / g };
    return f;
}

Fraction frac_add(Fraction a, Fraction b) {
    return frac_make(a.num * b.den + b.num * a.den, a.den * b.den);
}

Fraction frac_mul(Fraction a, Fraction b) {
    return frac_make(a.num * b.num, a.den * b.den);
}

int frac_cmp(Fraction a, Fraction b) {
    long long left = (long long)a.num * b.den;
    long long right = (long long)b.num * a.den;
    return (left > right) - (left < right);
}

@@ tests3
CASE("frac_make reduces") { Fraction f = frac_make(2, 4); EXPECT_INT(1, f.num); EXPECT_INT(2, f.den); Fraction g = frac_make(6, 3); EXPECT_INT(2, g.num); EXPECT_INT(1, g.den); }
CASE("frac_make fixes the sign") { Fraction f = frac_make(3, -6); EXPECT_INT(-1, f.num); EXPECT_INT(2, f.den); Fraction g = frac_make(-3, -6); EXPECT_INT(1, g.num); EXPECT_INT(2, g.den); }
CASE("frac_make: zero") { Fraction f = frac_make(0, 5); EXPECT_INT(0, f.num); EXPECT_INT(1, f.den); Fraction g = frac_make(0, -7); EXPECT_INT(0, g.num); EXPECT_INT(1, g.den); }
CASE("frac_add") {
    Fraction s = frac_add(frac_make(1, 2), frac_make(1, 3)); EXPECT_INT(5, s.num); EXPECT_INT(6, s.den);
    Fraction t = frac_add(frac_make(1, 2), frac_make(1, 2)); EXPECT_INT(1, t.num); EXPECT_INT(1, t.den);
    Fraction u = frac_add(frac_make(1, 4), frac_make(-1, 4)); EXPECT_INT(0, u.num); EXPECT_INT(1, u.den);
}
CASE("frac_mul") { Fraction p = frac_mul(frac_make(2, 3), frac_make(3, 4)); EXPECT_INT(1, p.num); EXPECT_INT(2, p.den); Fraction q = frac_mul(frac_make(-1, 2), frac_make(4, 5)); EXPECT_INT(-2, q.num); EXPECT_INT(5, q.den); }
CASE("frac_cmp") { EXPECT_INT(-1, frac_cmp(frac_make(1, 3), frac_make(1, 2))); EXPECT_INT(1, frac_cmp(frac_make(2, 3), frac_make(1, 2))); EXPECT_INT(0, frac_cmp(frac_make(2, 4), frac_make(1, 2))); EXPECT_INT(-1, frac_cmp(frac_make(-1, 2), frac_make(1, 3))); }
CASE("frac_cmp: large values must not overflow") { Fraction a = {2000000000, 1999999999}, b = {1999999999, 1999999998}; EXPECT_INT(-1, frac_cmp(a, b)); }

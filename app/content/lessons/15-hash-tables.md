---
id: hash-tables
title: Hash Tables & Counting
zone: forge
emoji: #️⃣
minutes: 35
summary: O(1) lookups, built from scratch. Frequency arrays first, then hash functions, collisions, linear probing and the infinite-loop trap.
challenge: tests
challengeTitle: Frequency counting
challenge2: tests
challengeTitle2: Build an IntMap
---
@@ body
## The problem hash tables solve

"Have I seen this value before?" "How many times did this key occur?" "What's the value stored for this key?" Searching an array for each question costs O(n). A **hash table** answers in about **O(1)**, which is why it's the most-used data structure in interviews.

C has no built-in hash map, so you build one. Don't worry: the core idea is small, and you'll start with a simpler cousin.

## Level 1: Direct addressing (frequency arrays)

If the keys are small non-negative integers, use the key **as the array index**:

~~~c run
#include <stdio.h>

int main(void) {
    const char *s = "mississippi";
    int count[26] = {0};                              /* one box per letter a..z */
    for (const char *p = s; *p; p++) count[*p - 'a']++;     /* hash(c) = c - 'a' */

    for (int i = 0; i < 26; i++)
        if (count[i] > 0) printf("%c: %d\n", 'a' + i, count[i]);
    return 0;
}
~~~

That `count[26]` is the fastest hash map you'll ever write. It solves a huge number of problems:

| Task | Table | Index |
|---|---|---|
| Count letters | `int count[26]` | `c - 'a'` |
| Any ASCII character | `int count[256]` | `(unsigned char)c` |
| "Have I seen this digit?" | `int seen[10]` | the digit |
| Small values (e.g. `0..1000`) | `int freq[1001]` | the value |
| Last position of a character | `int last[256]` filled with `-1` | the character |

~~~c run
#include <stdio.h>
#include <string.h>

/* index of the first character that appears exactly once, or -1 */
int first_unique(const char *s) {
    int count[26] = {0};
    for (const char *p = s; *p; p++) count[*p - 'a']++;     /* pass 1: count */
    for (int i = 0; s[i]; i++)
        if (count[s[i] - 'a'] == 1) return i;               /* pass 2: first with count 1 */
    return -1;
}

int main(void) {
    printf("%d %d %d\n", first_unique("leetcode"), first_unique("loveleetcode"), first_unique("aabb"));
    return 0;
}
~~~

**Two-pass counting** (count everything, then query) is a pattern you'll reuse.

## Level 2: When the keys are too big

Keys like `-1,000,000,000 .. 1,000,000,000` or strings can't be array indexes (the array would be gigantic). The fix: a **hash function** squashes any key into a small range of slots.

~~~c run
#include <stdio.h>
#include <stdint.h>

/* integers: a multiplicative hash. Use the HIGH bits; they are the well-mixed ones. */
static unsigned hash_int(int key, int bits) {
    return ((uint32_t)key * 2654435761u) >> (32 - bits);
}

/* strings: djb2 */
static unsigned long hash_str(const char *s) {
    unsigned long h = 5381;
    for (; *s; s++) h = h * 33 + (unsigned char)*s;
    return h;
}

int main(void) {
    for (int k = 0; k < 6; k++) printf("hash_int(%d) = %2u (of 16 slots)\n", k, hash_int(k, 4));
    printf("hash_str(\"hello\") %% 16 = %lu\n", hash_str("hello") % 16);
    printf("hash_str(\"world\") %% 16 = %lu\n", hash_str("world") % 16);
    return 0;
}
~~~

Two rules to remember:

1. Do hash arithmetic on **unsigned** types. Unsigned overflow wraps (defined); signed overflow is undefined behaviour.
2. Never write `key % size` with a negative `key`: `%` can return a negative index. Convert to unsigned first.

## Collisions are unavoidable

If there are more possible keys than slots (and even if there aren't, by chance), two keys will land in the same slot. A **collision** needs a strategy:

~~~text
 CHAINING                              OPEN ADDRESSING (linear probing)
 each slot holds a little list         on a collision, try the next slot, then the next...

 [0] → (5,a) → (21,b)                  [0] 5   [1] 21   [2] 7   [3] -   [4] 12
 [1] → -                               put(21): its slot is taken → try slot+1 → free ✓
 [2] → (7,c)                           get(21): start at its slot, walk until found or EMPTY
~~~

**Open addressing** with a power-of-two size is the usual choice in C: three flat arrays, no per-entry `malloc`, and about 20 lines of code.

~~~c run
#include <stdio.h>
#include <stdbool.h>
#include <stdint.h>

#define CAP 16                                   /* a power of two, so we can mask instead of using % */

typedef struct { int keys[CAP]; int vals[CAP]; bool used[CAP]; } Map;

static unsigned slot_of(int key) { return ((uint32_t)key * 2654435761u) >> 28; }   /* 4 bits */

bool put(Map *m, int key, int val) {
    unsigned s = slot_of(key);
    for (int probes = 0; probes < CAP; probes++) {        /* bounded: see the warning below */
        if (!m->used[s]) { m->used[s] = true; m->keys[s] = key; m->vals[s] = val; return true; }
        if (m->keys[s] == key) { m->vals[s] = val; return true; }     /* key exists: update */
        s = (s + 1) & (CAP - 1);                                      /* next slot, wrapping around */
    }
    return false;                                         /* table full */
}

bool get(const Map *m, int key, int *val) {
    unsigned s = slot_of(key);
    for (int probes = 0; probes < CAP; probes++) {
        if (!m->used[s]) return false;                    /* an EMPTY slot ends the search */
        if (m->keys[s] == key) { *val = m->vals[s]; return true; }
        s = (s + 1) & (CAP - 1);
    }
    return false;
}

int main(void) {
    Map m = {0};
    for (int i = 0; i < 10; i++) put(&m, i * 100, i);     /* some of these collide */
    int v;
    if (get(&m, 700, &v)) printf("700 -> %d\n", v);
    if (!get(&m, 701, &v)) printf("701 not found\n");
    return 0;
}
~~~

> [!warn] The infinite-loop trap
> If the table can become **completely full**, an unbounded `while (used[s])` loop never ends when you look up a missing key. That's why the loops stop after `CAP` probes. Real implementations also **resize** (usually at ~70% load) so the table is never full.

### Load factor, resizing, deleting

- **Load factor** = entries / slots. Probe chains get long above ~0.7.
- **Resizing**: allocate a table twice as big and re-insert every entry ("rehash"). That's why inserts are *amortised* O(1).
- **Deleting** in open addressing can't just clear a slot (it would break probe chains). Use a "tombstone" marker, or avoid deletion. LeetCode rarely needs it.

## The classic use: Two Sum

"Find two numbers that add up to `target`." For each number `x`, ask: *have I already seen `target - x`?*

~~~text
 nums = [2, 7, 11, 15], target = 9
 x=2:  need 7 → not seen yet → remember 2 (at index 0)
 x=7:  need 2 → seen at index 0 → answer (0, 1)
~~~

With a hash map from value → index, that's one pass: **O(n)** instead of the nested-loop O(n²).

## When NOT to hash

Check the constraints. Values in `0..100`? Use a plain array. Lowercase letters? `count[26]`. Need sorted order or neighbours? Sort. Reach for a hash table when the key range is huge and you need membership, counts or lookups by key.

> [!leet] Where this shows up
> *Two Sum*, *Contains Duplicate*, *Valid Anagram*, *Longest Substring Without Repeating Characters* (last-seen table), *Group Anagrams*, *Subarray Sum Equals K*. Recognise the words "seen before", "count occurrences", "pair that sums to".

@@ quiz
? What is `-7 % 4` in C?
- `1`
- `3`
* `-3`
- Undefined behaviour
! The sign of `%` follows the dividend, so the result can be negative: an invalid array index if you use it directly. Convert to unsigned first.

? Which structure would you reach for to count how often each lowercase letter occurs?
- A chained hash table with string keys
- A sorted array and binary search
* `int count[26]` indexed by `c - 'a'`
- A linked list
! When the key space is tiny, direct addressing is simpler and faster than any hash table.

? Why is the probe loop in `get` bounded by `CAP` iterations?
- To make it faster
* Without a bound, looking up a missing key in a *full* table would loop forever
- Because C loops are limited to 16 iterations
- It isn't; the bound is a bug
! Open addressing stops at the first empty slot; a table with no empty slots has no stopping point.

? Which statement about collisions is true?
- A good hash function eliminates them
- They only happen when the table is full
* They are unavoidable; a hash table needs a strategy (chaining or probing) to resolve them
- They indicate a bug in `malloc`
! Even with a perfect hash function, more possible keys than slots means some keys must share one.

? Why are hash computations best done on `unsigned` types?
- Unsigned arithmetic is faster
* Unsigned overflow wraps predictably, whereas signed overflow is undefined behaviour
- Hashes must be non-negative strings
- `unsigned` avoids collisions
! `key * 2654435761u` overflows by design; that is only legal (and portable) for unsigned types.

? In the two-pass counting solution to "first unique character", why do we need a second pass?
- To handle uppercase
* The first pass counts every letter; only after counting can we tell which letters occur exactly once
- To free memory
- We don't; one pass is enough
! To know a letter is unique you must have seen the whole string.

@@ task
Use **frequency arrays** (no hash maps needed). Assume lowercase letters `a`–`z` only.

- `int first_unique_char(const char *s)`: the index of the first character that occurs exactly once, or `-1`
- `int has_duplicate_char(const char *s)`: `1` if some letter appears at least twice
- `char missing_letter(const char *s)`: the smallest letter from `'a'` to `'z'` that does **not** appear in `s`, or `'\0'` if all 26 appear
- `int can_construct(const char *note, const char *magazine)`: `1` if `note` can be built from the letters of `magazine` (each magazine letter used at most once)

@@ hints
- `first_unique_char`: count in one loop, then look for the first index whose letter has count 1.
- `can_construct`: count the magazine's letters, then subtract for every letter of the note. If a count goes below 0 you're short.

@@ starter
int first_unique_char(const char *s) {
    /* TODO */
    return -1;
}

int has_duplicate_char(const char *s) {
    /* TODO */
    return 0;
}

char missing_letter(const char *s) {
    /* TODO */
    return '?';
}

int can_construct(const char *note, const char *magazine) {
    /* TODO */
    return 0;
}

@@ solution
int first_unique_char(const char *s) {
    int count[26] = {0};
    for (const char *p = s; *p; p++) count[*p - 'a']++;
    for (int i = 0; s[i]; i++)
        if (count[s[i] - 'a'] == 1) return i;
    return -1;
}

int has_duplicate_char(const char *s) {
    int seen[26] = {0};
    for (const char *p = s; *p; p++) {
        if (seen[*p - 'a']) return 1;
        seen[*p - 'a'] = 1;
    }
    return 0;
}

char missing_letter(const char *s) {
    int seen[26] = {0};
    for (const char *p = s; *p; p++) seen[*p - 'a'] = 1;
    for (int i = 0; i < 26; i++)
        if (!seen[i]) return (char)('a' + i);
    return '\0';
}

int can_construct(const char *note, const char *magazine) {
    int count[26] = {0};
    for (const char *p = magazine; *p; p++) count[*p - 'a']++;
    for (const char *p = note; *p; p++)
        if (--count[*p - 'a'] < 0) return 0;
    return 1;
}

@@ tests
CASE("first_unique_char") { EXPECT_INT(0, first_unique_char("leetcode")); EXPECT_INT(2, first_unique_char("loveleetcode")); EXPECT_INT(-1, first_unique_char("aabb")); EXPECT_INT(0, first_unique_char("z")); EXPECT_INT(-1, first_unique_char("")); }
CASE("first_unique_char: unique char at the end") { EXPECT_INT(4, first_unique_char("aabbc")); }
CASE("has_duplicate_char") { EXPECT_BOOL(1, has_duplicate_char("hello")); EXPECT_BOOL(0, has_duplicate_char("world")); EXPECT_BOOL(0, has_duplicate_char("")); EXPECT_BOOL(0, has_duplicate_char("abcdefghijklmnopqrstuvwxyz")); EXPECT_BOOL(1, has_duplicate_char("abcdefghijklmnopqrstuvwxyza")); }
CASE("missing_letter") { EXPECT_INT('c', missing_letter("abdefg")); EXPECT_INT('a', missing_letter("bcd")); EXPECT_INT('a', missing_letter("")); EXPECT_INT('z', missing_letter("abcdefghijklmnopqrstuvwxy")); }
CASE("missing_letter: nothing missing") { EXPECT_INT(0, missing_letter("thequickbrownfoxjumpsoverthelazydog")); }
CASE("can_construct: yes") { EXPECT_BOOL(1, can_construct("a", "ab")); EXPECT_BOOL(1, can_construct("aa", "aab")); EXPECT_BOOL(1, can_construct("", "xyz")); }
CASE("can_construct: no") { EXPECT_BOOL(0, can_construct("a", "b")); EXPECT_BOOL(0, can_construct("aa", "ab")); EXPECT_BOOL(0, can_construct("x", "")); }

@@ task2
Implement an **int → int hash map** with a fixed capacity of 256 slots using **open addressing with linear probing**. The struct is given.

- `void map_init(IntMap *m)`: marks everything empty
- `bool map_put(IntMap *m, int key, int val)`: inserts or **updates**. Returns `false` only when the table is full and the key is not already present
- `bool map_get(const IntMap *m, int key, int *val)`: returns `true` and writes the value if found (`val` may be `NULL`)
- `bool map_has(const IntMap *m, int key)`

Tests include keys that collide on purpose, negative keys, and a completely full table, so your probe loops must terminate!

@@ hints2
- A decent slot function: `((unsigned)key * 2654435761u) >> 24` gives 8 bits, which is exactly 256 slots. (`key & 255` also works, but multiples of 256 will all pile onto slot 0, which is fine for correctness, just slow.)
- Probe with `s = (s + 1) & (MAP_CAP - 1)` and bound the loop at `MAP_CAP` iterations.
- With no deletions, the first empty slot you meet proves the key is absent.

@@ starter2
#define MAP_CAP 256            /* power of two */

typedef struct {
    int keys[MAP_CAP];
    int vals[MAP_CAP];
    unsigned char used[MAP_CAP];
} IntMap;

void map_init(IntMap *m) {
    /* TODO */
}

bool map_put(IntMap *m, int key, int val) {
    /* TODO */
    return false;
}

bool map_get(const IntMap *m, int key, int *val) {
    /* TODO */
    return false;
}

bool map_has(const IntMap *m, int key) {
    /* TODO */
    return false;
}

@@ solution2
#define MAP_CAP 256

typedef struct {
    int keys[MAP_CAP];
    int vals[MAP_CAP];
    unsigned char used[MAP_CAP];
} IntMap;

static unsigned slot_of(int key) { return ((unsigned)key * 2654435761u) >> 24; }

void map_init(IntMap *m) {
    memset(m->used, 0, sizeof m->used);
}

bool map_put(IntMap *m, int key, int val) {
    unsigned s = slot_of(key);
    for (int probes = 0; probes < MAP_CAP; probes++) {
        if (!m->used[s]) { m->used[s] = 1; m->keys[s] = key; m->vals[s] = val; return true; }
        if (m->keys[s] == key) { m->vals[s] = val; return true; }
        s = (s + 1) & (MAP_CAP - 1);
    }
    return false;
}

bool map_get(const IntMap *m, int key, int *val) {
    unsigned s = slot_of(key);
    for (int probes = 0; probes < MAP_CAP; probes++) {
        if (!m->used[s]) return false;
        if (m->keys[s] == key) { if (val) *val = m->vals[s]; return true; }
        s = (s + 1) & (MAP_CAP - 1);
    }
    return false;
}

bool map_has(const IntMap *m, int key) { return map_get(m, key, NULL); }

@@ tests2
CASE("put and get") {
    IntMap m; map_init(&m);
    EXPECT_BOOL(1, map_put(&m, 5, 50));
    int v = 0; EXPECT_BOOL(1, map_get(&m, 5, &v)); EXPECT_INT(50, v);
}
CASE("missing keys are not found and leave *val alone") {
    IntMap m; map_init(&m); int v = -1;
    EXPECT_BOOL(0, map_get(&m, 7, &v)); EXPECT_INT(-1, v); EXPECT_BOOL(0, map_has(&m, 7));
}
CASE("put overwrites an existing key") {
    IntMap m; map_init(&m);
    map_put(&m, 3, 1); map_put(&m, 3, 2);
    int v = 0; EXPECT_BOOL(1, map_get(&m, 3, &v)); EXPECT_INT(2, v);
}
CASE("zero, negative keys and INT_MIN") {
    IntMap m; map_init(&m);
    map_put(&m, 0, 100); map_put(&m, -1, 200); map_put(&m, INT_MIN, 300); map_put(&m, INT_MAX, 400);
    int v = 0;
    map_get(&m, 0, &v); EXPECT_INT(100, v);
    map_get(&m, -1, &v); EXPECT_INT(200, v);
    map_get(&m, INT_MIN, &v); EXPECT_INT(300, v);
    map_get(&m, INT_MAX, &v); EXPECT_INT(400, v);
}
CASE("colliding keys: 60 multiples of 256") {
    IntMap m; map_init(&m);
    for (int i = 0; i < 60; i++) EXPECT_BOOL(1, map_put(&m, i * 256, i));
    int ok = 1;
    for (int i = 0; i < 60; i++) { int v = -1; if (!map_get(&m, i * 256, &v) || v != i) ok = 0; }
    EXPECT_BOOL(1, ok);
    EXPECT_BOOL(0, map_has(&m, 61 * 256));
}
CASE("200 sequential keys") {
    IntMap m; map_init(&m);
    for (int i = 0; i < 200; i++) map_put(&m, i - 100, i * 3);
    int ok = 1;
    for (int i = 0; i < 200; i++) { int v = 0; if (!map_get(&m, i - 100, &v) || v != i * 3) ok = 0; }
    EXPECT_BOOL(1, ok);
}
CASE("full table: 256 fit, #257 is rejected, missing lookups still terminate") {
    IntMap m; map_init(&m);
    for (int i = 0; i < MAP_CAP; i++) EXPECT_BOOL(1, map_put(&m, i, i));
    EXPECT_BOOL(0, map_put(&m, 1000, 1));
    EXPECT_BOOL(0, map_has(&m, 5000));
    EXPECT_BOOL(1, map_put(&m, 7, 70));
    int v = 0; map_get(&m, 7, &v); EXPECT_INT(70, v);
}

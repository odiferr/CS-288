---
id: longest-substring-without-repeating-characters
num: 3
title: Longest Substring Without Repeating Characters
difficulty: Medium
pattern: sliding-window
tags: string, sliding-window, hash-table
---
@@ description
Given a string `s`, find the length of the **longest substring** without repeated characters.

**Example 1:** `s = "abcabcbb"` → `3` (`"abc"`)
**Example 2:** `s = "bbbbb"` → `1` (`"b"`)
**Example 3:** `s = "pwwkew"` → `3` (`"wke"`; `"pwke"` is a *subsequence*, not a substring)

**Constraints:** `0 <= length <= 5 * 10^4`; `s` consists of English letters, digits, symbols and spaces (any ASCII byte).

@@ hints
- Use a **variable window** `[l, r]` that never contains a duplicate.
- Track, for each possible byte, the **last index** where it was seen (`int last[256]`, initialised to `-1`).
- When `s[r]` was last seen at an index `>= l`, jump `l` to just after it. Careful: an old occurrence *left of the window* must not move `l` backwards (`"abba"`!).

@@ starter
int lengthOfLongestSubstring(char* s) {
    return 0;
}

@@ solution
int lengthOfLongestSubstring(char* s) {
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;

    int best = 0, l = 0;
    for (int r = 0; s[r] != '\0'; r++) {
        unsigned char c = (unsigned char)s[r];
        if (last[c] >= l) l = last[c] + 1;       /* duplicate INSIDE the window: shrink past it */
        last[c] = r;
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}

@@ tests
CASE("example 1: abcabcbb") { EXPECT_INT(3, lengthOfLongestSubstring("abcabcbb")); }
CASE("example 2: bbbbb") { EXPECT_INT(1, lengthOfLongestSubstring("bbbbb")); }
CASE("example 3: pwwkew") { EXPECT_INT(3, lengthOfLongestSubstring("pwwkew")); }
CASE("empty string") { EXPECT_INT(0, lengthOfLongestSubstring("")); }
CASE("a single space") { EXPECT_INT(1, lengthOfLongestSubstring(" ")); }
CASE("dvdf: the window must slide, not reset") { EXPECT_INT(3, lengthOfLongestSubstring("dvdf")); }
CASE("abba: an old occurrence outside the window must be ignored") { EXPECT_INT(2, lengthOfLongestSubstring("abba")); }
CASE("symbols and digits") { EXPECT_INT(6, lengthOfLongestSubstring("a1!b2@a")); }
CASE("50000 characters, all the same") {
    char *s = malloc(50001);
    memset(s, 'a', 50000); s[50000] = 0;
    EXPECT_INT(1, lengthOfLongestSubstring(s));
    free(s);
}
CASE("50000 characters cycling through the alphabet") {
    char *s = malloc(50001);
    for (int i = 0; i < 50000; i++) s[i] = (char)('a' + i % 26);
    s[50000] = 0;
    EXPECT_INT(26, lengthOfLongestSubstring(s));
    free(s);
}

@@ approach
### Sliding window with a "last seen" table
Grow the window by one character each step (`r++`). If `s[r]` already occurs **inside** `[l, r)`, move `l` to one past that earlier occurrence. Every index is visited once: **O(n) time**, and the table is a fixed 256 ints: **O(1) space**.

~~~text
 s = a b b a        r=0: l=0 "a"  len 1
                    r=1: l=0 "ab" len 2
                    r=2: 'b' seen at 1 >= l  → l = 2   "b"  len 1
                    r=3: 'a' seen at 0 <  l  → ignore! "ba" len 2   ✓
~~~

### The `abba` trap
Writing `l = last[c] + 1` unconditionally would drag `l` **backwards** to 1 at `r = 3`, claiming a window `"bba"` that contains a repeat. The guard `last[c] >= l` makes `l` monotonic, and that monotonicity is also what makes the algorithm linear.

### C notes
- A `char` may be signed; indexing `last[s[r]]` with a byte ≥ 128 would index *negatively*. Cast to `unsigned char` first.
- Initialise the table to `-1` explicitly. `memset(last, -1, sizeof last)` also works for `int` because every byte is `0xFF`.
- This is the "hash map" for byte-sized keys: a plain array, no hashing needed.

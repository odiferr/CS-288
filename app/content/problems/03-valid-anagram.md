---
id: valid-anagram
num: 242
title: Valid Anagram
difficulty: Easy
pattern: arrays-hashing
tags: string, hash-table, counting
---
@@ description
Given two strings `s` and `t`, return `true` if `t` is an **anagram** of `s` (the same letters with the same counts, in any order), and `false` otherwise.

**Example 1**
~~~text
Input:  s = "anagram", t = "nagaram"
Output: true
~~~

**Example 2**
~~~text
Input:  s = "rat", t = "car"
Output: false
~~~

**Constraints:** `s` and `t` consist of lowercase English letters; lengths up to `5 * 10^4`.

@@ hints
- Equal anagrams have identical letter **counts**.
- Lowercase letters only, so a plain `int count[26]` is your hash map: index = `c - 'a'`.
- Count up for `s`, count down for `t`, then check that everything is zero. Different lengths fall out automatically.

@@ starter
bool isAnagram(char* s, char* t) {
    return false;
}

@@ solution
bool isAnagram(char* s, char* t) {
    int count[26] = {0};
    for (; *s; s++) count[*s - 'a']++;
    for (; *t; t++) count[*t - 'a']--;
    for (int i = 0; i < 26; i++)
        if (count[i] != 0) return false;
    return true;
}

@@ tests
CASE("example 1: anagram / nagaram") { EXPECT_BOOL(1, isAnagram("anagram", "nagaram")); }
CASE("example 2: rat / car") { EXPECT_BOOL(0, isAnagram("rat", "car")); }
CASE("single letters") { EXPECT_BOOL(1, isAnagram("a", "a")); EXPECT_BOOL(0, isAnagram("a", "b")); }
CASE("different lengths") { EXPECT_BOOL(0, isAnagram("ab", "a")); EXPECT_BOOL(0, isAnagram("a", "ab")); }
CASE("same letters, different counts") { EXPECT_BOOL(0, isAnagram("aacc", "ccac")); }
CASE("long strings (50000 chars)") {
    char *s = malloc(50002), *t = malloc(50002);
    memset(s, 'a', 50000); s[50000] = 'b'; s[50001] = 0;
    t[0] = 'b'; memset(t + 1, 'a', 50000); t[50001] = 0;
    EXPECT_BOOL(1, isAnagram(s, t));
    free(s); free(t);
}

@@ approach
### The idea
Anagram ⇔ identical multiset of letters. Because the alphabet is just 26 lowercase letters, a **frequency array** is the perfect "hash map": `O(n)` time, `O(1)` space (26 ints).

### Patterns worth memorising
~~~c
count[c - 'a']++;      /* map a char to an index 0..25 */
~~~
This `c - 'a'` trick turns up in dozens of string problems.

### If the follow-up says "Unicode"
The array no longer fits (there are over a million code points). Switch to a hash map, or sort both strings and compare. (In C you'd also have to decide how to decode UTF-8 first.)

### C notes
- A `char` can be signed, so `count[*s]` with a non-ASCII byte could index negatively. Subtracting `'a'` is safe *only* because the problem guarantees lowercase input. For arbitrary bytes use `unsigned char` and a 256-entry table.

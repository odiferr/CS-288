---
id: valid-palindrome
num: 125
title: Valid Palindrome
difficulty: Easy
pattern: two-pointers
tags: string, two-pointers
---
@@ description
A phrase is a **palindrome** if, after converting all uppercase letters to lowercase and removing every non-alphanumeric character, it reads the same forward and backward.

Given a string `s`, return `true` if it is a palindrome, `false` otherwise.

**Example 1**
~~~text
Input:  s = "A man, a plan, a canal: Panama"
Output: true      // "amanaplanacanalpanama"
~~~

**Example 2**
~~~text
Input:  s = "race a car"
Output: false     // "raceacar"
~~~

**Example 3**
~~~text
Input:  s = " "
Output: true      // empty after filtering
~~~

**Constraints:** `1 <= length <= 2 * 10^5`, printable ASCII.

@@ hints
- Don't build a cleaned copy (you can, but it costs memory). Walk **two pointers** inward from both ends.
- Skip over characters that are not letters or digits: `isalnum`.
- Compare with `tolower`. Cast the `char` to `unsigned char` before calling `<ctype.h>` functions.

@@ starter
bool isPalindrome(char* s) {
    return false;
}

@@ solution
bool isPalindrome(char* s) {
    int l = 0, r = (int)strlen(s) - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return false;
        l++;
        r--;
    }
    return true;
}

@@ tests
CASE("example 1: A man, a plan, a canal: Panama") { EXPECT_BOOL(1, isPalindrome("A man, a plan, a canal: Panama")); }
CASE("example 2: race a car") { EXPECT_BOOL(0, isPalindrome("race a car")); }
CASE("example 3: a single space") { EXPECT_BOOL(1, isPalindrome(" ")); }
CASE("only punctuation") { EXPECT_BOOL(1, isPalindrome(".,")); }
CASE("digits and letters mix: 0P is not a palindrome") { EXPECT_BOOL(0, isPalindrome("0P")); }
CASE("underscore is NOT alphanumeric") { EXPECT_BOOL(1, isPalindrome("ab_a")); }
CASE("odd and even lengths") { EXPECT_BOOL(1, isPalindrome("abcba")); EXPECT_BOOL(1, isPalindrome("abba")); EXPECT_BOOL(0, isPalindrome("abca")); }
CASE("200000 characters") {
    char *s = malloc(200001);
    memset(s, 'x', 200000); s[200000] = 0;
    EXPECT_BOOL(1, isPalindrome(s));
    s[100000] = 'y';
    EXPECT_BOOL(0, isPalindrome(s));
    free(s);
}

@@ approach
### Two pointers from both ends
Move `l` right and `r` left, skipping junk characters, and compare the survivors case-insensitively. O(n) time, O(1) space; each character is visited once.

### C notes
- `isalnum(c)` / `tolower(c)` take an `int` that must be representable as `unsigned char` (or `EOF`). Passing a negative `char` is **undefined behaviour**, so always cast: `isalnum((unsigned char)s[i])`.
- `strlen` returns `size_t` (unsigned). Cast to `int` before subtracting 1, or `strlen("") - 1` wraps to a gigantic number.
- Guard each inner `while` with `l < r` so the pointers can't cross while skipping, which is the classic infinite-loop / out-of-bounds bug on strings like `".,"`.

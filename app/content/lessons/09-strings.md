---
id: strings
title: Strings
zone: memory
emoji: 🧵
minutes: 30
summary: A string is a char array ending in '\0'. Learn the standard functions, the safe patterns, and the classic buffer overflow.
challenge: tests
challengeTitle: String toolkit
challenge2: tests
challengeTitle2: Parsing and cleaning
challenge3: io
challengeTitle3: Line statistics
---
@@ body
## A C string is bytes plus a zero

C has no built-in string type. A **string** is an array of `char` that ends with a special byte `'\0'` (the *null terminator*, value 0). The length isn't stored; you find it by scanning until you hit the zero.

~~~text
 char s[] = "hi";

   s[0]   s[1]   s[2]
   'h'    'i'    '\0'            sizeof(s) = 3,  strlen(s) = 2
~~~

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "hello";
    printf("sizeof = %zu, strlen = %zu\n", sizeof(s), strlen(s));   /* 6 vs 5: the '\0' counts in sizeof */

    s[0] = 'J';                                       /* a char ARRAY is a mutable copy */
    printf("%s\n", s);

    for (int i = 0; s[i] != '\0'; i++) printf("%c-", s[i]);       /* walk until the terminator */
    printf("\n");

    for (const char *p = s; *p; p++) printf("%d ", *p);            /* same, with a pointer; *p is 0 (false) at the end */
    printf("\n");
    return 0;
}
~~~

Everything in the arrays lesson applies, with one extra rule: **always leave room for the `'\0'`**. A string with 5 visible characters needs an array of at least 6.

## Literal vs array

~~~c run
#include <stdio.h>

int main(void) {
    char arr[] = "hello";       /* an array: your own mutable copy on the stack */
    const char *lit = "hello";  /* a pointer to a read-only string stored in the program */

    arr[0] = 'J';
    printf("%s %s\n", arr, lit);

    char *bad = "hello";        /* compiles, but writing through it is undefined behaviour */
    bad[0] = 'J';               /* 💥 crash: the literal lives in read-only memory */
    printf("%s\n", bad);
    return 0;
}
~~~

Rule: point at string literals only with **`const char *`**; if you want to modify the text, use a `char` array.

## The string.h toolbox

| Function | Does | Watch out |
|---|---|---|
| `strlen(s)` | number of characters before `'\0'` | scans the whole string: O(n). Don't call it in a loop condition. |
| `strcmp(a, b)` | `0` if equal, negative if `a` < `b`, positive if `a` > `b` | returns **0 for equal**, so `if (strcmp(a,b))` means "different" |
| `strcpy(dst, src)` | copy including the `'\0'` | no bounds check: classic overflow |
| `strncpy(dst, src, n)` | copy at most `n` chars | **may not add** the `'\0'` |
| `strcat(dst, src)` | append `src` to `dst` | no bounds check |
| `strchr(s, c)` | pointer to the first `c` in `s`, or NULL | |
| `snprintf(buf, size, fmt, ...)` | `printf` into a buffer, safely truncating | your best friend |

> [!mistake] Comparing strings with ==
> `if (a == b)` compares the two **addresses**, not the text. Always use `strcmp(a, b) == 0`.

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[16];
    int level = 7;
    snprintf(name, sizeof name, "Ada-%d", level);      /* safe: never writes more than sizeof name bytes */
    printf("%s (len %zu)\n", name, strlen(name));

    if (strcmp("apple", "apricot") < 0) printf("apple comes before apricot\n");
    if (strcmp("same", "same") == 0)    printf("equal strings compare as 0\n");

    char a[8] = "ab", b[8] = "cd";
    strcat(a, b);                                       /* a is now "abcd" (it fit) */
    printf("%s\n", a);
    return 0;
}
~~~

### The buffer overflow

~~~c run
#include <stdio.h>
#include <string.h>

int main(void) {
    char small[5];
    strcpy(small, "overflowing!");        /* 12 chars + '\0' into 5 bytes: 💥 */
    printf("%s\n", small);
    return 0;
}
~~~

This bug, in countless forms, is behind a huge fraction of real-world security vulnerabilities. Habits that avoid it: know your buffer sizes, prefer `snprintf`, never trust input length.

## Characters: ctype.h

~~~c run
#include <stdio.h>
#include <ctype.h>

int main(void) {
    const char *s = "Hello, World 42!";
    int letters = 0, digits = 0, spaces = 0, upper = 0;
    for (const char *p = s; *p; p++) {
        unsigned char c = (unsigned char)*p;          /* the ctype functions want unsigned char values */
        if (isalpha(c)) letters++;
        if (isdigit(c)) digits++;
        if (isspace(c)) spaces++;
        if (isupper(c)) upper++;
    }
    printf("letters=%d digits=%d spaces=%d upper=%d\n", letters, digits, spaces, upper);
    printf("toupper('q') = %c, tolower('Q') = %c\n", toupper('q'), tolower('Q'));
    return 0;
}
~~~

Also useful: `isalnum` (letter or digit), `ispunct`. And character math: `c - '0'` (digit → number), `c - 'a'` (letter → 0..25), `'a' + i` (index → letter), `c ^ 32` or `c | 32` to flip/force case for ASCII letters.

## Common string algorithms

~~~c run
#include <stdio.h>
#include <string.h>
#include <ctype.h>

/* count how many times c occurs */
int count_char(const char *s, char c) {
    int n = 0;
    for (; *s; s++) if (*s == c) n++;
    return n;
}

/* reverse in place with two indexes */
void reverse(char *s) {
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) { char t = s[i]; s[i] = s[j]; s[j] = t; i++; j--; }
}

/* palindrome check with two pointers */
int is_palindrome(const char *s) {
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) { if (s[i] != s[j]) return 0; i++; j--; }
    return 1;
}

int main(void) {
    char word[] = "level";
    printf("l appears %d times\n", count_char(word, 'l'));
    printf("palindrome? %d\n", is_palindrome(word));
    reverse(word);
    printf("reversed: %s\n", word);
    return 0;
}
~~~

## Reading text safely

`scanf("%s", buf)` reads one **word** and can overflow. Prefer `fgets` for whole lines:

~~~c run stdin="the quick brown fox"
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[64];
    if (!fgets(line, sizeof line, stdin)) return 1;     /* reads at most 63 chars and adds '\0' */
    line[strcspn(line, "\n")] = '\0';                   /* remove the trailing newline, if any */
    printf("You typed \"%s\" (%zu chars)\n", line, strlen(line));
    return 0;
}
~~~

`strcspn(line, "\n")` returns the position of the first newline (or the length if none): a neat way to trim it. Never use `gets()`; it can't be made safe.

> [!leet] Where this shows up
> *Valid Palindrome*, *Valid Anagram*, *Longest Substring Without Repeating Characters*, *Valid Parentheses*: all treat a string as an array of chars with `'\0'` at the end. You'll use `s[i]`, `strlen`, `c - 'a'` and two indexes constantly.

## Checklist

- Allocate **length + 1** for the terminator.
- `strcmp(...) == 0` for equality, never `==`.
- Cast to `unsigned char` for `ctype` functions.
- Use `snprintf`/`fgets`, not `sprintf`/`gets`.
- Literals are read-only: use `const char *`.

@@ quiz
? What does this print?
~~~c
char s[] = "hello";
printf("%zu %zu", sizeof(s), strlen(s));
~~~
- `5 5`
- `6 6`
* `6 5`
- `5 6`
! `sizeof` counts all array bytes including the terminating `'\0'` (6). `strlen` counts characters before it (5).

? What does `strcmp("cat", "cat")` return?
- `1`
- `true`
* `0`
- `-1`
! `strcmp` returns 0 when the strings are equal, which makes `if (strcmp(a, b))` mean "if they are *different*".

? What is the problem with this code?
~~~c
char *s = "hello";
s[0] = 'J';
~~~
- Nothing, it prints `Jello`
- `s` must be an `int *`
* String literals are read-only; writing to one is undefined behaviour (usually a crash)
- The string is too short
! Use `char s[] = "hello";` for a mutable copy, or `const char *` so the compiler stops you.

? What does this print?
~~~c
char s[] = "abc";
s[1] = '\0';
printf("%s %zu", s, sizeof s);
~~~
- `abc 4`
- `a 2`
* `a 4`
- `a 1`
! `printf` stops at the first `'\0'`, so it prints `a`. But `sizeof s` is still the full array size, 4.

? Why is `if (name == "Ada")` wrong for comparing strings?
- It's right
* It compares two addresses, not the characters
- Strings can't have names
- `==` is only for numbers
! Use `strcmp(name, "Ada") == 0`.

? Which is the safest way to write formatted text into a fixed-size buffer?
- `sprintf(buf, "%s", s);`
- `strcpy(buf, s);`
* `snprintf(buf, sizeof buf, "%s", s);`
- `gets(buf);`
! `snprintf` takes the buffer size and truncates instead of overflowing. The others have no bounds check.

@@ task
Implement four string functions. Do **not** use `strlen` or `toupper` (practise the loop idioms):

- `int my_strlen(const char *s)`: the number of characters before the terminator
- `void reverse_str(char *s)`: reverse the string in place
- `int count_vowels(const char *s)`: count `a e i o u`, case-insensitively
- `void to_upper(char *s)`: convert lowercase letters to uppercase in place, leaving everything else alone

@@ hints
- `my_strlen`: advance an index until `s[n] == '\0'`.
- `reverse_str`: first find the length, then swap `s[i]` and `s[len-1-i]` for the first half.
- Vowels: lowercase each char first (`c | 32` for letters, or `tolower`) and compare with the five vowels.
- To uppercase: `if (c >= 'a' && c <= 'z') c = c - 'a' + 'A';`

@@ starter
int my_strlen(const char *s) {
    /* TODO */
    return 0;
}

void reverse_str(char *s) {
    /* TODO */
}

int count_vowels(const char *s) {
    /* TODO */
    return 0;
}

void to_upper(char *s) {
    /* TODO */
}

@@ solution
int my_strlen(const char *s) {
    int n = 0;
    while (s[n] != '\0') n++;
    return n;
}

void reverse_str(char *s) {
    int n = my_strlen(s);
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        char t = s[i]; s[i] = s[j]; s[j] = t;
    }
}

int count_vowels(const char *s) {
    int count = 0;
    for (; *s; s++) {
        char c = (char)tolower((unsigned char)*s);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
    }
    return count;
}

void to_upper(char *s) {
    for (; *s; s++)
        if (*s >= 'a' && *s <= 'z') *s = (char)(*s - 'a' + 'A');
}

@@ tests
CASE("my_strlen") { EXPECT_INT(0, my_strlen("")); EXPECT_INT(5, my_strlen("hello")); EXPECT_INT(11, my_strlen("hello world")); }
CASE("reverse_str: even, odd and empty") {
    char a[] = "abcd"; reverse_str(a); EXPECT_STR("dcba", a);
    char b[] = "abc"; reverse_str(b); EXPECT_STR("cba", b);
    char c[] = ""; reverse_str(c); EXPECT_STR("", c);
}
CASE("reverse_str: keeps spaces and punctuation") { char a[] = "a b,c"; reverse_str(a); EXPECT_STR("c,b a", a); }
CASE("count_vowels: none") { EXPECT_INT(0, count_vowels("rhythm")); EXPECT_INT(0, count_vowels("")); }
CASE("count_vowels: mixed case") { EXPECT_INT(5, count_vowels("AEIOU")); EXPECT_INT(7, count_vowels("Programming Language")); }
CASE("to_upper") { char a[] = "Hello, World 42!"; to_upper(a); EXPECT_STR("HELLO, WORLD 42!", a); }
CASE("to_upper: already upper and empty") { char a[] = "ABC"; to_upper(a); EXPECT_STR("ABC", a); char b[] = ""; to_upper(b); EXPECT_STR("", b); }

@@ task2
Parsing and cleaning:

- `int is_digit_string(const char *s)`: `1` if `s` is non-empty and every character is a digit
- `int my_atoi(const char *s)`: convert an optional sign (`+` or `-`) followed by digits to an `int`; stop at the first non-digit; return `0` if there are no digits (assume the result fits in `int`)
- `void remove_spaces(char *s)`: delete every space character **in place** (use the read/write two-index trick)
- `int count_words(const char *s)`: the number of words, where words are separated by one or more spaces (leading/trailing spaces allowed)

@@ hints2
- `my_atoi`: handle the sign first, then `value = value * 10 + (c - '0')` while the character is a digit.
- `remove_spaces`: `write` index and `read` index; copy only non-spaces; end with `s[write] = '\0'`.
- `count_words`: count the transitions from a space (or the start) to a non-space.

@@ starter2
int is_digit_string(const char *s) {
    /* TODO */
    return 0;
}

int my_atoi(const char *s) {
    /* TODO */
    return 0;
}

void remove_spaces(char *s) {
    /* TODO */
}

int count_words(const char *s) {
    /* TODO */
    return 0;
}

@@ solution2
int is_digit_string(const char *s) {
    if (*s == '\0') return 0;
    for (; *s; s++)
        if (*s < '0' || *s > '9') return 0;
    return 1;
}

int my_atoi(const char *s) {
    int sign = 1;
    if (*s == '-') { sign = -1; s++; }
    else if (*s == '+') s++;
    long long value = 0;
    while (*s >= '0' && *s <= '9') {
        value = value * 10 + (*s - '0');
        s++;
    }
    return (int)(sign * value);
}

void remove_spaces(char *s) {
    int w = 0;
    for (int r = 0; s[r] != '\0'; r++)
        if (s[r] != ' ') s[w++] = s[r];
    s[w] = '\0';
}

int count_words(const char *s) {
    int words = 0;
    int in_word = 0;
    for (; *s; s++) {
        if (*s == ' ') in_word = 0;
        else if (!in_word) { in_word = 1; words++; }
    }
    return words;
}

@@ tests2
CASE("is_digit_string") { EXPECT_BOOL(1, is_digit_string("12345")); EXPECT_BOOL(1, is_digit_string("0")); EXPECT_BOOL(0, is_digit_string("")); EXPECT_BOOL(0, is_digit_string("12a45")); EXPECT_BOOL(0, is_digit_string("-5")); EXPECT_BOOL(0, is_digit_string(" 1")); }
CASE("my_atoi: plain, signs and zero") { EXPECT_INT(123, my_atoi("123")); EXPECT_INT(-45, my_atoi("-45")); EXPECT_INT(7, my_atoi("+7")); EXPECT_INT(0, my_atoi("0")); EXPECT_INT(0, my_atoi("")); }
CASE("my_atoi: stops at the first non-digit") { EXPECT_INT(12, my_atoi("12abc34")); EXPECT_INT(0, my_atoi("abc")); EXPECT_INT(-3, my_atoi("-3.9")); EXPECT_INT(0, my_atoi("-")); }
CASE("my_atoi: big values") { EXPECT_INT(2147483647, my_atoi("2147483647")); EXPECT_INT(-2147483647, my_atoi("-2147483647")); EXPECT_INT(100, my_atoi("0000100")); }
CASE("remove_spaces") { char a[] = "a b  c d"; remove_spaces(a); EXPECT_STR("abcd", a); char b[] = "   "; remove_spaces(b); EXPECT_STR("", b); char c[] = "none"; remove_spaces(c); EXPECT_STR("none", c); }
CASE("remove_spaces: leading and trailing") { char a[] = "  hi there  "; remove_spaces(a); EXPECT_STR("hithere", a); }
CASE("count_words") { EXPECT_INT(4, count_words("the quick brown fox")); EXPECT_INT(1, count_words("hello")); EXPECT_INT(0, count_words("")); EXPECT_INT(0, count_words("    ")); }
CASE("count_words: irregular spacing") { EXPECT_INT(3, count_words("  a   bb ccc  ")); EXPECT_INT(2, count_words(" x y")); }

@@ task3
Read **one line** of text with `fgets` and print three lines of statistics:

~~~output
words: 4
longest: 5
reversed: xof nworb kciuq eht
~~~

for the input `the quick brown fox`. "longest" is the length of the longest word. Words are separated by single spaces in the test inputs. The skeleton reads the line and strips the newline for you.

@@ hints3
- Walk the string tracking the current word length; whenever you reach a space or the end, update `longest` and `words` if the word wasn't empty.
- To print the reversed line, loop `i` from `len - 1` down to `0` and `putchar(line[i])`.

@@ starter3
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[256];
    if (!fgets(line, sizeof line, stdin)) return 1;
    line[strcspn(line, "\n")] = '\0';
    int len = (int)strlen(line);

    /* TODO: compute the number of words and the longest word length */

    /* TODO: print words, longest and reversed */

    return 0;
}

@@ solution3
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[256];
    if (!fgets(line, sizeof line, stdin)) return 1;
    line[strcspn(line, "\n")] = '\0';
    int len = (int)strlen(line);

    int words = 0, longest = 0, cur = 0;
    for (int i = 0; i <= len; i++) {
        if (line[i] == ' ' || line[i] == '\0') {
            if (cur > 0) { words++; if (cur > longest) longest = cur; }
            cur = 0;
        } else {
            cur++;
        }
    }

    printf("words: %d\n", words);
    printf("longest: %d\n", longest);
    printf("reversed: ");
    for (int i = len - 1; i >= 0; i--) putchar(line[i]);
    putchar('\n');
    return 0;
}

@@ cases3
the quick brown fox
----
words: 4
longest: 5
reversed: xof nworb kciuq eht
====
hello
----
words: 1
longest: 5
reversed: olleh
====
a bb ccc dd
----
words: 4
longest: 3
reversed: dd ccc bb a
====
x y
----
words: 2
longest: 1
reversed: y x

---
id: valid-parentheses
num: 20
title: Valid Parentheses
difficulty: Easy
pattern: stack
tags: string, stack
---
@@ description
Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input is **valid**:

1. Open brackets must be closed by the **same type** of bracket.
2. Open brackets must be closed in the **correct order**.
3. Every close bracket has a corresponding open bracket.

**Example 1:** `s = "()"` → `true`
**Example 2:** `s = "()[]{}"` → `true`
**Example 3:** `s = "(]"` → `false`
**Example 4:** `s = "([)]"` → `false`
**Example 5:** `s = "{[]}"` → `true`

**Constraints:** `1 <= length <= 10^4`.

@@ hints
- The **most recently opened** bracket must be the first one closed: that is LIFO.
- Push every opener. On a closer, the stack top must be its matching opener, so pop it.
- At the end the stack must be **empty**. Also fail immediately if you see a closer while the stack is empty.

@@ starter
bool isValid(char* s) {
    return false;
}

@@ solution
bool isValid(char* s) {
    int n = (int)strlen(s);
    char *stack = malloc((size_t)n + 1);
    int top = 0;
    bool ok = true;

    for (; *s; s++) {
        char c = *s;
        if (c == '(' || c == '[' || c == '{') {
            stack[top++] = c;
        } else {
            if (top == 0) { ok = false; break; }          /* closer with nothing open */
            char open = stack[--top];
            if ((c == ')' && open != '(') ||
                (c == ']' && open != '[') ||
                (c == '}' && open != '{')) { ok = false; break; }
        }
    }
    if (top != 0) ok = false;                              /* unclosed openers */
    free(stack);
    return ok;
}

@@ tests
CASE("example 1: ()") { EXPECT_BOOL(1, isValid("()")); }
CASE("example 2: ()[]{}") { EXPECT_BOOL(1, isValid("()[]{}")); }
CASE("example 3: (]") { EXPECT_BOOL(0, isValid("(]")); }
CASE("example 4: ([)] interleaved") { EXPECT_BOOL(0, isValid("([)]")); }
CASE("example 5: {[]} nested") { EXPECT_BOOL(1, isValid("{[]}")); }
CASE("lonely opener / closer") { EXPECT_BOOL(0, isValid("(")); EXPECT_BOOL(0, isValid(")")); }
CASE("opener left over: ((") { EXPECT_BOOL(0, isValid("((")); EXPECT_BOOL(0, isValid("(()")); }
CASE("closer first: ])") { EXPECT_BOOL(0, isValid("]()")); }
CASE("deep nesting: 50000 ( then 50000 )") {
    char *s = malloc(100001);
    memset(s, '(', 50000); memset(s + 50000, ')', 50000); s[100000] = 0;
    EXPECT_BOOL(1, isValid(s));
    s[99999] = ']';
    EXPECT_BOOL(0, isValid(s));
    free(s);
}

@@ approach
### A stack of open brackets
Scan left to right:
- **opener** → push it
- **closer** → the top of the stack must be its partner; pop it. A mismatch or an empty stack means *invalid*.

At the end, a non-empty stack means some opener was never closed. **O(n) time, O(n) space** (worst case: all openers).

### Why a stack, not counters?
Counting `(`/`)` pairs works for *one* bracket type, but `([)]` has balanced counts of each type and is still invalid; **order across types** matters, and that needs LIFO memory.

### C notes
- The stack is just a `char` array plus an index, sized `strlen(s)` since you can never push more than the string length. No `realloc` needed.
- Free the buffer on **every** exit path. The solution uses a flag and a single `free` at the bottom rather than multiple `return false`s that each need their own `free` (an alternative: a `goto cleanup`).

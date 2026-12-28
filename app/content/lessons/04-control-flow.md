---
id: control-flow
title: Making Decisions
zone: basics
emoji: 🔀
minutes: 20
summary: if / else chains, nested conditions, switch and fallthrough, and how to write clean decision logic.
challenge: tests
challengeTitle: Triangles and grades
challenge2: io
challengeTitle2: Day names with switch
challenge3: io
challengeTitle3: Mini calculator
---
@@ body
## Programs that choose

So far every program ran straight down the page. Real programs **decide**: *if the password is wrong, show an error; otherwise log in.* C gives you `if`, `else if`, `else`, `switch` and the ternary operator.

## if and else

~~~c run
#include <stdio.h>

int main(void) {
    int temperature = 22;

    if (temperature > 30) {
        printf("hot\n");
    } else if (temperature > 20) {
        printf("pleasant\n");
    } else if (temperature > 10) {
        printf("cool\n");
    } else {
        printf("cold\n");
    }
    return 0;
}
~~~

How it executes: the conditions are checked **top to bottom**, and the *first* one that is true runs; all the others are skipped. If none is true, the final `else` runs.

~~~text
  temperature > 30 ? ──yes──▶ "hot"            (stop)
        │ no
  temperature > 20 ? ──yes──▶ "pleasant"       (stop)   ◀── 22 lands here
        │ no
  temperature > 10 ? ──yes──▶ "cool"           (stop)
        │ no
        └──────────────────▶ "cold"
~~~

> [!tip] Order your ladder carefully
> Because the first true condition wins, put the **most specific** test first. If you wrote `temperature > 10` first, 22 would print "cool" and never reach "pleasant".

### Always use braces

Braces are optional when the body is a single statement, but that is a trap:

~~~c
if (ok)
    printf("logged in\n");
    printf("welcome!\n");     /* NOT part of the if! It always runs, despite the indentation */
~~~

Always write `{ }`, even for one line.

## Truthiness: what counts as true?

A condition can be any expression. **Zero is false; everything else is true.**

~~~c run
#include <stdio.h>

int main(void) {
    int n = 5;
    if (n)    printf("n is non-zero, so true\n");
    if (!0)   printf("!0 is true\n");
    if (-1)   printf("negative numbers are true too\n");
    if (0)    printf("never printed\n");

    char *p = NULL;                         /* NULL is 0, so a null pointer is false */
    if (!p)   printf("p is NULL\n");
    return 0;
}
~~~

## Combining conditions

~~~c run
#include <stdio.h>

int main(void) {
    int age = 20;
    int has_ticket = 1;

    if (age >= 18 && has_ticket) printf("welcome in\n");
    if (age < 13 || age > 65)    printf("discount applies\n");
    if (!has_ticket)             printf("buy a ticket first\n");
    return 0;
}
~~~

**De Morgan's laws** let you rewrite negations: `!(a && b)` equals `!a || !b`, and `!(a || b)` equals `!a && !b`. Handy for simplifying: "not (young and poor)" means "old or rich".

## Nested decisions and guard clauses

Deeply nested ifs get hard to read. A **guard clause** handles the bad cases first and returns early, keeping the main logic flat:

~~~c run
#include <stdio.h>

/* nested style */
const char *category_nested(int age) {
    if (age >= 0) {
        if (age < 13) return "child";
        else {
            if (age < 20) return "teen";
            else return "adult";
        }
    } else {
        return "invalid";
    }
}

/* guard-clause style: same behaviour, flatter */
const char *category(int age) {
    if (age < 0)  return "invalid";
    if (age < 13) return "child";
    if (age < 20) return "teen";
    return "adult";
}

int main(void) {
    int ages[] = {-1, 5, 15, 40};
    for (int i = 0; i < 4; i++) printf("%d: %s / %s\n", ages[i], category_nested(ages[i]), category(ages[i]));
    return 0;
}
~~~

> [!mistake] The dangling else
> An `else` always attaches to the **nearest** `if`, no matter how you indent. If you nest ifs without braces, you can attach it to the wrong one. Braces fix it.

## switch

When you compare **one integer or character** against many constants, `switch` is cleaner than a long ladder:

~~~c run
#include <stdio.h>

int main(void) {
    char op = '*';
    int a = 6, b = 7;

    switch (op) {
        case '+': printf("%d\n", a + b); break;
        case '-': printf("%d\n", a - b); break;
        case '*': printf("%d\n", a * b); break;
        default:  printf("unknown operator\n"); break;
    }
    return 0;
}
~~~

Each `case` is just a **label**. Execution jumps to the matching label and keeps going **until a `break`**. That is called *fallthrough*, and forgetting `break` is a classic bug:

~~~c run
#include <stdio.h>

int main(void) {
    int x = 2;
    switch (x) {
        case 1:  printf("one ");
        case 2:  printf("two ");          /* no break: falls into case 3 */
        case 3:  printf("three ");
                 break;
        default: printf("other");
    }
    printf("\n");

    /* intentional fallthrough: group several cases */
    char c = 'e';
    switch (c) {
        case 'a': case 'e': case 'i': case 'o': case 'u':
            printf("%c is a vowel\n", c);
            break;
        default:
            printf("%c is not a vowel\n", c);
    }
    return 0;
}
~~~

Rules: `switch` works on integers and characters (not strings or decimals), `case` values must be constants, and `default` handles everything else.

## The ternary operator, revisited

`cond ? a : b` is a compact `if/else` *expression*. Use it for simple choices; use `if` when the logic is bigger.

## Common mistakes checklist

- `if (x = 5)` assignment instead of comparison.
- A semicolon right after the condition: `if (x > 0); { ... }`. The `;` becomes the (empty) body, so the block always runs.
- Missing `break` in `switch`.
- Wrong order in an else-if ladder.
- Comparing strings with `==` (it compares addresses; use `strcmp`; see the strings lesson).

@@ quiz
? What does this print?
~~~c
int x = 2;
switch (x) {
    case 1: printf("one ");
    case 2: printf("two ");
    case 3: printf("three "); break;
    default: printf("other");
}
~~~
- `two`
- `two three`
* `two three ` (it falls through case 3 until `break`)
- `one two three`
! There is no `break` after `case 2`, so execution falls through into `case 3`, where the `break` stops it.

? What is the output?
~~~c
int x = 0;
if (x = 5) printf("A"); else printf("B");
printf("%d", x);
~~~
- `B0`
- `A0`
* `A5`
- It does not compile
! `x = 5` is an assignment whose value is 5 (true), and it overwrites `x`. `-Wall` warns about it.

? Which condition is **false**?
- `if (42)`
- `if (-1)`
* `if (0)`
- `if ("hi")`
! Zero (and NULL) is false; every other value, negatives included, is true.

? What does this print?
~~~c
int n = 15;
if (n % 3 == 0) printf("Fizz");
else if (n % 5 == 0) printf("Buzz");
else if (n % 15 == 0) printf("FizzBuzz");
~~~
- `FizzBuzz`
- `Buzz`
* `Fizz`
- Nothing
! 15 is divisible by 3, so the first branch wins and the ladder stops. The `% 15` test would need to come **first**.

? What is wrong with this code?
~~~c
if (balance < 0);
{
    printf("overdrawn\n");
}
~~~
- Nothing; it prints only when negative
* The stray `;` is the whole `if` body, so the block always runs
- `balance` must be `unsigned`
- `printf` needs `\r`
! A semicolon directly after `if (...)` is an empty statement. The braces after it are just a plain block that always executes.

? Which statement about `switch` is true?
- It can compare strings
* Without `break`, execution continues into the next case
- `default` must be first
- `case` labels can be variables
! `switch` works on integer/char constants, and falls through unless you `break`.

@@ task
Implement three decision functions:

- `char grade(int score)`: `'A'` for 90 and above, `'B'` for 80–89, `'C'` 70–79, `'D'` 60–69, otherwise `'F'`. Return `'?'` if `score` is outside `0..100`
- `int quadrant(int x, int y)`: `1`, `2`, `3` or `4` for the usual coordinate quadrants (x>0,y>0 is 1; x<0,y>0 is 2; x<0,y<0 is 3; x>0,y<0 is 4); return `0` if the point lies on an axis
- `const char *triangle_kind(int a, int b, int c)`: return `"invalid"` if any side is `<= 0` or the sides break the triangle inequality (the two smaller sides must sum to **more than** the largest); otherwise `"equilateral"` (all equal), `"isosceles"` (exactly two equal) or `"scalene"`

@@ hints
- `grade`: check the invalid range first (a guard clause), then go from highest score down.
- `triangle_kind`: the inequality needs all three checks: `a + b > c`, `a + c > b`, `b + c > a`. Test it with sides 1, 2, 3: it is *not* a triangle.
- Use `==` between sides: all three equal → equilateral; else if any pair equal → isosceles.

@@ starter
char grade(int score) {
    /* TODO */
    return '?';
}

int quadrant(int x, int y) {
    /* TODO */
    return 0;
}

const char *triangle_kind(int a, int b, int c) {
    /* TODO */
    return "invalid";
}

@@ solution
char grade(int score) {
    if (score < 0 || score > 100) return '?';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
}

int quadrant(int x, int y) {
    if (x == 0 || y == 0) return 0;
    if (x > 0) return y > 0 ? 1 : 4;
    return y > 0 ? 2 : 3;
}

const char *triangle_kind(int a, int b, int c) {
    if (a <= 0 || b <= 0 || c <= 0) return "invalid";
    if (a + b <= c || a + c <= b || b + c <= a) return "invalid";
    if (a == b && b == c) return "equilateral";
    if (a == b || b == c || a == c) return "isosceles";
    return "scalene";
}

@@ tests
CASE("grade: boundaries") { EXPECT_INT('A', grade(90)); EXPECT_INT('B', grade(89)); EXPECT_INT('B', grade(80)); EXPECT_INT('C', grade(79)); EXPECT_INT('D', grade(60)); EXPECT_INT('F', grade(59)); }
CASE("grade: extremes and invalid input") { EXPECT_INT('A', grade(100)); EXPECT_INT('F', grade(0)); EXPECT_INT('?', grade(101)); EXPECT_INT('?', grade(-1)); }
CASE("quadrant: all four") { EXPECT_INT(1, quadrant(3, 4)); EXPECT_INT(2, quadrant(-3, 4)); EXPECT_INT(3, quadrant(-3, -4)); EXPECT_INT(4, quadrant(3, -4)); }
CASE("quadrant: on an axis or the origin") { EXPECT_INT(0, quadrant(0, 5)); EXPECT_INT(0, quadrant(-5, 0)); EXPECT_INT(0, quadrant(0, 0)); }
CASE("triangle_kind: the three kinds") { EXPECT_STR("equilateral", triangle_kind(3, 3, 3)); EXPECT_STR("isosceles", triangle_kind(3, 3, 5)); EXPECT_STR("isosceles", triangle_kind(5, 3, 3)); EXPECT_STR("scalene", triangle_kind(3, 4, 5)); }
CASE("triangle_kind: isosceles with the equal pair in any position") { EXPECT_STR("isosceles", triangle_kind(4, 6, 4)); EXPECT_STR("isosceles", triangle_kind(6, 4, 4)); }
CASE("triangle_kind: invalid sides") { EXPECT_STR("invalid", triangle_kind(0, 4, 5)); EXPECT_STR("invalid", triangle_kind(-1, 2, 2)); }
CASE("triangle_kind: the inequality must be strict") { EXPECT_STR("invalid", triangle_kind(1, 2, 3)); EXPECT_STR("invalid", triangle_kind(10, 2, 3)); EXPECT_STR("invalid", triangle_kind(2, 10, 3)); EXPECT_STR("scalene", triangle_kind(2, 3, 4)); }

@@ task2
Read an integer `d` from 1 to 7 and print the weekday name (`1` = Monday ... `7` = Sunday). Use a **`switch`**. For any other number print `invalid`.

~~~output
Wednesday
~~~

@@ hints2
- `case 1: printf("Monday\n"); break;` and so on.
- `default:` handles everything outside 1..7.

@@ starter2
#include <stdio.h>

int main(void) {
    int d;
    if (scanf("%d", &d) != 1) return 1;

    /* TODO: switch on d and print the day name */

    return 0;
}

@@ solution2
#include <stdio.h>

int main(void) {
    int d;
    if (scanf("%d", &d) != 1) return 1;

    switch (d) {
        case 1: puts("Monday"); break;
        case 2: puts("Tuesday"); break;
        case 3: puts("Wednesday"); break;
        case 4: puts("Thursday"); break;
        case 5: puts("Friday"); break;
        case 6: puts("Saturday"); break;
        case 7: puts("Sunday"); break;
        default: puts("invalid"); break;
    }
    return 0;
}

@@ cases2
3
----
Wednesday
====
1
----
Monday
====
7
----
Sunday
====
0
----
invalid
====
12
----
invalid

@@ task3
Build a mini calculator. Read an expression like `12 * 3` (an integer, an operator character, an integer) and print the result.

- Supported operators: `+ - * /` (integer division)
- Division by zero: print `error: division by zero`
- Any other operator: print `error: unknown operator`

Read it with `scanf("%d %c %d", &a, &op, &b)`. The space before `%c` skips whitespace. Use a `switch` on `op`.

@@ hints3
- Inside the `/` case, check `b == 0` **before** dividing.
- Don't forget `break` after each case (or `return` from `main`).

@@ starter3
#include <stdio.h>

int main(void) {
    int a, b;
    char op;
    if (scanf("%d %c %d", &a, &op, &b) != 3) return 1;

    /* TODO: switch on op and print the result or an error message */

    return 0;
}

@@ solution3
#include <stdio.h>

int main(void) {
    int a, b;
    char op;
    if (scanf("%d %c %d", &a, &op, &b) != 3) return 1;

    switch (op) {
        case '+': printf("%d\n", a + b); break;
        case '-': printf("%d\n", a - b); break;
        case '*': printf("%d\n", a * b); break;
        case '/':
            if (b == 0) puts("error: division by zero");
            else printf("%d\n", a / b);
            break;
        default:
            puts("error: unknown operator");
    }
    return 0;
}

@@ cases3
3 + 4
----
7
====
12 * 3
----
36
====
9 / 2
----
4
====
-8 / 3
----
-2
====
7 / 0
----
error: division by zero
====
2 ^ 3
----
error: unknown operator
====
10 - 25
----
-15

---
id: hello-c
title: Your First Program
zone: basics
emoji: 👋
minutes: 20
summary: Relearn how a C program is written, compiled and run. Master printf, escape sequences and how to read compiler errors.
challenge: io
challengeTitle: Scoreboard
challenge2: io
challengeTitle2: Receipt table
challenge3: io
challengeTitle3: Number bases
---
@@ body
## Welcome back

Maybe you learned C years ago, maybe you only half learned it, maybe you know another language and C feels like a foreign country. It doesn't matter. This course **rebuilds the foundations from the ground up**, then climbs to pointers, memory, data structures and the 30 LeetCode problems that interviewers love.

How each lesson works:

1. **Learn**: short explanations with **live code**. Every `Run` button compiles real C on your machine. Edit the code. Break it. That is the point.
2. **Quiz**: 5–6 questions to check you really understood (and to catch the classic traps).
3. **Exercises**: 2–4 graded coding tasks. Exercise 1 is always a gentle warm-up.

> [!tip] The golden rule for learning C
> Read less, **run more**. When a snippet makes a claim, change one thing and run it again. Predict the output *before* you press Run. Every wrong prediction is a bug in your mental model, which is exactly what you want to find.

## What is a C program?

A computer cannot run C text directly. A tool called a **compiler** (here: `gcc`) translates your text into machine code, producing an **executable** that the operating system runs.

~~~text
  main.c  ──▶  compiler (gcc)  ──▶  executable  ──▶  runs  ──▶  output
  (text you     checks syntax,       (machine        (OS loads
   write)       translates)          code file)       and starts it)
~~~

When you press **Run** on this site, exactly that happens: your code is saved as `main.c`, compiled with `gcc -Wall -Wextra`, and the executable is run for you. If the compiler finds a mistake, you get an **error** and nothing runs. If it finds something suspicious, you get a **warning**, and the program still runs. *Read warnings. They are almost always right.*

## The smallest useful program

~~~c run
#include <stdio.h>

int main(void) {
    printf("Hello from C!\n");
    return 0;
}
~~~

Line by line:

| Line | What it means |
|---|---|
| `#include <stdio.h>` | "Paste in the description of the standard input/output library." Without it the compiler has never heard of `printf`. |
| `int main(void)` | The **entry point**: every program starts running here. It returns an `int` (a whole number) to the operating system. |
| `{ ... }` | Braces group statements into a **block**. The function body lives between them. |
| `printf("...");` | A **function call** that prints text. |
| `"Hello from C!\n"` | A **string literal**. `\n` is the *newline* character. |
| `;` | Every statement ends with a semicolon. Forget one and the compiler complains. |
| `return 0;` | Ends `main`. `0` means "everything went fine". |

### What the computer does, step by step

1. The OS starts your program and jumps into `main`.
2. `printf` copies the characters `Hello from C!` and a newline to the screen.
3. `return 0;` hands the number `0` back to the OS and the program ends.

Try this: delete the `\n`, press Run, and read the output. Then put it back and add a second `printf`. C prints **exactly** what you ask, no more, no less. It will not add a newline for you.

## Escape sequences

Some characters can't be typed directly inside quotes, so you write a backslash and a letter:

| Write | Meaning |
|---|---|
| `\n` | new line |
| `\t` | tab |
| `\\` | a literal backslash |
| `\"` | a literal double quote |
| `%%` | a literal percent sign (this one is for `printf` only) |

~~~c run
#include <stdio.h>

int main(void) {
    printf("Name:\tAda\n");
    printf("She said \"hi\" and left a \\ behind.\n");
    printf("Progress: 100%%\n");
    return 0;
}
~~~

## Comments

Comments are notes for humans; the compiler ignores them.

~~~c run
#include <stdio.h>

int main(void) {
    // a single-line comment
    printf("one\n");   /* a block comment can sit at the end of a line */
    /* or span
       several lines */
    printf("two\n");
    return 0;
}
~~~

## printf: printing values

To print a **value**, put a *placeholder* (a **format specifier**) in the text and pass the value after it. The specifier must match the value's type.

| Specifier | Type it prints | Example | Output |
|---|---|---|---|
| `%d` | `int` | `printf("%d", 42)` | `42` |
| `%u` | `unsigned int` | `printf("%u", 7u)` | `7` |
| `%ld`, `%lld` | `long`, `long long` | `printf("%lld", 9000000000LL)` | `9000000000` |
| `%f` | `double` | `printf("%f", 2.5)` | `2.500000` |
| `%.2f` | `double`, 2 decimals | `printf("%.2f", 3.14159)` | `3.14` |
| `%c` | one character | `printf("%c", 'A')` | `A` |
| `%s` | a string | `printf("%s", "hi")` | `hi` |
| `%x` | hexadecimal | `printf("%x", 255)` | `ff` |
| `%zu` | sizes (`size_t`) | `printf("%zu", sizeof(int))` | `4` |
| `%%` | a percent sign | `printf("%%")` | `%` |

~~~c run
#include <stdio.h>

int main(void) {
    int lives = 3;
    double pi = 3.14159265;
    char grade = 'A';
    const char *name = "Ada";

    printf("%s has %d lives and grade %c\n", name, lives, grade);
    printf("pi is about %.2f (or %f if you don't ask)\n", pi, pi);
    printf("%d + %d = %d\n", 2, 3, 2 + 3);     /* arguments are matched left to right */
    return 0;
}
~~~

### Width, alignment and padding

Between `%` and the letter you may add a **width** (minimum characters), a `-` to left-align, a `0` to pad with zeros, and `.N` for decimals. This is how you make neat tables.

~~~c run
#include <stdio.h>

int main(void) {
    printf("[%5d]\n", 42);        /* right-aligned in 5 columns   -> [   42] */
    printf("[%-5d]\n", 42);       /* left-aligned                  -> [42   ] */
    printf("[%05d]\n", 42);       /* zero-padded                   -> [00042] */
    printf("[%8.3f]\n", 3.14159); /* width 8, 3 decimals           -> [   3.142] */
    printf("[%-8s]\n", "ab");     /* strings can be padded too     -> [ab      ] */
    printf("[%#x] [%#o]\n", 255, 255);   /* '#' adds the 0x / 0 prefix -> [0xff] [0377] */
    return 0;
}
~~~

> [!mistake] Lying to printf
> `printf("%d\n", 3.5);` tells printf to expect an `int` but hands it a `double`. C does not check at runtime; the output is **garbage**, and the behaviour is *undefined*. Compile with warnings on (this site does) and the compiler will tell you.

~~~c run
#include <stdio.h>

int main(void) {
    printf("%d\n", 3.5);        /* wrong specifier for a double */
    printf("%s\n", 12345);      /* wrong specifier for an int   */
    return 0;
}
~~~

Read the warnings above the output. Learn to love them.

## puts and putchar

`puts("text")` prints text and **adds** a newline. `putchar('x')` prints one character. They are handy when you don't need formatting.

## Exit codes

`return 0;` means success; any other number means "something went wrong". The site shows it in the status line:

~~~c run
#include <stdio.h>

int main(void) {
    puts("exiting with code 3");
    return 3;
}
~~~

## Reading compiler errors

A compiler message looks like `main.c:5:5: error: expected ';' before 'return'`. That means **file : line : column : kind : explanation**. Three habits:

1. Fix the **first** error first. Later errors are often side effects of it.
2. Look at the reported line **and the line above it** (a missing `;` is reported on the *next* line).
3. Click the `main.c:5:5` link in the output to jump to that line.

Break this program on purpose and see what you get:

~~~c run broken
#include <stdio.h>

int main(void) {
    printf("one\n")
    printf("two\n");
    return 0;
}
~~~

Fix it, then try these other classic mistakes one at a time: misspell `printf`; forget a closing `}`; use single quotes around a string (`'hi'`); delete `#include <stdio.h>`.

> [!check] Before the quiz
> Can you explain what `\n` does? What `%d` vs `%f` is for? Why `return 0`? If not, re-run the examples above and change values until you can.

@@ quiz
? What does `return 0;` at the end of `main` communicate?
- The program printed nothing
* The program finished successfully (exit status 0)
- The program should be run again
- A zero was added to the output
! By convention exit status `0` means success and any non-zero value signals a failure. Shells, build tools and scripts rely on this.

? What does this print?
~~~c
printf("A\nB\tC");
~~~
- `A\nB\tC`
* `A` on one line, then `B`, a tab, and `C` on the next
- `ABC`
- It does not compile
! `\n` becomes a newline and `\t` a tab. The backslash sequences are converted *before* printing.

? Which line prints `Score: 7.50` for `double score = 7.5;`?
- `printf("Score: %d\n", score);`
- `printf("Score: %s\n", score);`
* `printf("Score: %.2f\n", score);`
- `printf("Score: score\n");`
! `%.2f` prints a `double` with two decimals. `%d` is for `int` and would give garbage.

? What does this print?
~~~c
printf("%d + %d = %d\n", 2, 3, 2 + 3);
~~~
- `2 + 3 = 2 + 3`
* `2 + 3 = 5`
- `5 + 5 = 5`
- It does not compile
! Each `%d` consumes the next argument in order: `2`, `3`, then the value of `2 + 3`, which is `5`.

? Why do we write `#include <stdio.h>`?
- To make the program run faster
- To mark where `main` starts
* To tell the compiler what `printf` looks like, since it is not built into the language
- It is optional; `printf` always works
! `printf` lives in the standard library. The header declares it so the compiler can check your calls.

? What does `printf("[%-5d]", 42)` print?
- `[   42]`
- `[00042]`
* `[42   ]`
- `[-42  ]`
! The `-` flag left-aligns inside a 5-character field, padding with spaces on the right.

@@ task
Write a program that prints this scoreboard **exactly**:

~~~output
Player: Ada
Level: 7
Accuracy: 92.50%
Rank: A
~~~

The variables are declared for you. Use the right format specifier for each type, and remember a literal percent sign is written `%%`.

Use **Run** to try it, then **Check answers** to grade it against the expected output.

@@ hints
- One `printf` per line, each ending with `\n`.
- `name` is a `const char *` (a string), so `%s`. `level` is an `int` (`%d`). `rank` is a `char` (`%c`).
- Accuracy needs two decimals: `%.2f`, then `%%` for the literal percent sign.

@@ starter
#include <stdio.h>

int main(void) {
    const char *name = "Ada";
    int level = 7;
    double accuracy = 92.5;
    char rank = 'A';

    /* TODO: print the four scoreboard lines using the variables above */

    return 0;
}

@@ solution
#include <stdio.h>

int main(void) {
    const char *name = "Ada";
    int level = 7;
    double accuracy = 92.5;
    char rank = 'A';

    printf("Player: %s\n", name);
    printf("Level: %d\n", level);
    printf("Accuracy: %.2f%%\n", accuracy);
    printf("Rank: %c\n", rank);

    return 0;
}

@@ cases
----
Player: Ada
Level: 7
Accuracy: 92.50%
Rank: A

@@ task2
Print a neat, aligned receipt. Use **width flags** so the columns line up:

~~~output
Item         Qty   Price
Apple          3    1.50
Pear          12    0.25
Watermelon     1    4.00
~~~

- Column 1: left-aligned, 12 characters wide
- Column 2: right-aligned, 3 characters wide
- Column 3: right-aligned, 7 characters wide, 2 decimals
- A single space separates the columns

The three items are stored in arrays; loop over them or just write three `printf` lines. (Loops come in a later lesson, so copy-paste is fine here.)

@@ hints2
- The header can reuse the same widths with `%s`: `printf("%-12s %3s %7s\n", "Item", "Qty", "Price");`
- Rows: `printf("%-12s %3d %7.2f\n", names[0], qty[0], price[0]);`
- Count the spaces in the expected output to check the widths.

@@ starter2
#include <stdio.h>

int main(void) {
    const char *names[] = {"Apple", "Pear", "Watermelon"};
    int qty[] = {3, 12, 1};
    double price[] = {1.5, 0.25, 4.0};

    /* TODO: print the header and the three rows */

    return 0;
}

@@ solution2
#include <stdio.h>

int main(void) {
    const char *names[] = {"Apple", "Pear", "Watermelon"};
    int qty[] = {3, 12, 1};
    double price[] = {1.5, 0.25, 4.0};

    printf("%-12s %3s %7s\n", "Item", "Qty", "Price");
    for (int i = 0; i < 3; i++) {
        printf("%-12s %3d %7.2f\n", names[i], qty[i], price[i]);
    }
    return 0;
}

@@ cases2
----
Item         Qty   Price
Apple          3    1.50
Pear          12    0.25
Watermelon     1    4.00

@@ task3
Read one non-negative integer `n` and print it in three number bases, one per line:

~~~output
dec: 255
hex: 0xff
oct: 0377
~~~

Use `scanf("%d", &n)` to read it (you'll study `scanf` properly in the next lesson; here the call is given). Use `%d`, `%#x` and `%#o`.

@@ hints3
- `%#x` prints hexadecimal **with** a `0x` prefix, `%#o` prints octal with a leading `0`.
- Octal is base 8: 255 in octal is 377.

@@ starter3
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    /* TODO: print the three lines */

    return 0;
}

@@ solution3
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    printf("dec: %d\n", n);
    printf("hex: %#x\n", n);
    printf("oct: %#o\n", n);
    return 0;
}

@@ cases3
255
----
dec: 255
hex: 0xff
oct: 0377
====
8
----
dec: 8
hex: 0x8
oct: 010
====
4096
----
dec: 4096
hex: 0x1000
oct: 010000

---
id: s2-argv-envp-getopt
title: Build a command-line label printer
zone: s2
order: 9
week: 8
outcomes: 7
hw: HW6, HW7
emoji: 🏷️
minutes: 45
summary: Trace argument slots, validate options and reorder borrowed strings safely.
challenge: short
challengeTitle: Count the slots
challenge2: trace
challengeTitle2: Read the suffix
challenge3: c-prog
challengeTitle3: Alphabetize the labels
challenge4: c-prog
challengeTitle4: Print a batch
---
@@ body
## What reaches main?

You type `./stamp -n 2 "blue sky" ink`. Before your program runs, the shell groups words and removes the grouping quotes. The space inside the quoted phrase survives as a byte in a single string. A wildcard could expand into several arguments. To understand the interface draw the words **after** shell processing.

~~~text
argc = 5
argv -> [0] -> ./stamp\0
        [1] -> -n\0
        [2] -> 2\0
        [3] -> blue sky\0
        [4] -> ink\0
        [5] -> NULL
~~~

The pointer at index five ends the list. Each earlier string has a separate zero byte ending its characters. An empty argument still has an address and counts toward argc. Check that a slot exists before passing its contents to a library function. In a normal shell invocation argv zero supplies the program name used to invoke the tool.

In GDB compare `p argv`, `p &argv[1]` and `x/s argv[1]` after stopping at main with arguments. The second expression locates a pointer slot. The third follows that slot to a string. Pointer slots are contiguous, but portable code should follow individual pointers to find the strings. Never infer the next argument by walking past the previous terminator.

~~~widget memory-scene scene=argv-layout
~~~

## Turn text into a count

The text `2x` is an excellent test. A quick call to atoi can return two and leave you unaware of the extra letter. It also provides no reliable way to distinguish a failed conversion from a legitimate zero. Choose strtol with base ten and inspect where conversion stopped.

~~~c run
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
int main(void) {
    const char *s[]={"2","2x","","0","9999999999999999999999"};
    for(int i=0;i<5;i++){
        char *end;
        errno=0;
        long n=strtol(s[i],&end,10);
        if(errno==ERANGE || end==s[i] || *end || n<1 || n>4)
            puts("invalid");
        else printf("%ld copies\n",n);
    }
}
~~~

The end pointer equals the input address when no digits were consumed. A nonzero byte at the stopping point means trailing text. Check the permitted range before narrowing to int. Leading whitespace and a sign are accepted by strtol. If your format requires digits only, check that separately.

## Take options off the front

On Linux include `unistd.h` with POSIX declarations enabled or use `getopt.h`. Call getopt repeatedly until its int result is negative one. With the option string `"+:qn:"` the leading plus requests stopping at the first operand on GNU systems. The leading colon after that prefix asks for a distinct missing-argument result. The q option is a flag. The colon following n requires a value.

| Call on the opening example | Result | optarg when relevant | optind after call |
|---|---|---|---|
| First | n | 2 | 3 |
| Second | -1 | unused | 3 |

Now the first label starts at index three. The global optind identifies the next argument to process. With normal GNU defaults options can be moved ahead of operands, which may reorder the slots. Decide whether your command permits that behavior. A standalone `--` ends option scanning and allows a label beginning with a dash.

Set opterr to zero to supply your own diagnostics. Unknown options produce a question mark. With the leading colon a missing required value produces a colon. The variable optopt identifies the problematic option. A required value may itself begin with a dash, so still validate the text.

> [!mistake] An optional value consumes less than you think
> GNU `"c::"` accepts an optional argument. With `-cred` the value is red. With `-c red` the value is absent and red remains a separate word. Test optarg before reading it. Double colon is an extension.

## A second pointer list

On Linux a third main parameter `char **envp` can expose the initial environment. POSIX programs can also access `extern char **environ`. Walk slots until the null pointer. Each entry conventionally contains a name, an equals sign and a value. The value may contain additional equals signs. For one known setting use getenv and distinguish a missing setting from an empty string.

Treat these strings as borrowed. For a sorted diagnostic display, collect references in a private table and decide whether comparison should consider the complete entry or just a selected field. Environment updates can invalidate borrowed references. Copy bytes for a lasting snapshot. Avoid displaying real environment values in logs because they may contain private data.

## Reorder the view

For a rehearsal, bubble the largest label to the right by comparing adjacent labels with strcmp. Swap the pointers only when the result is positive. Equal strings retain their relative order. The sign of the result is meaningful, while the exact magnitude is unspecified.

~~~text
start       reed   ash    pine
compare 0   ash    reed   pine
compare 1   ash    pine   reed
~~~

The last slot is now settled. A shorter next pass confirms the first pair. The character bytes never moved. If your comparison needs to split fields with strtok, work on writable copies. A removed separator changes later string comparisons until restored.

> [!check] Check yourself
> For `./stamp -n3 -- -q` what is the lone operand? The attached three supplies the count. The double dash ends scanning, leaving the two characters of -q as a label.

## Rehearse a missing argument

Try the invocation `./stamp -n` on paper. There is no remaining word to supply the required count. With the option string used above, the parser reports a colon. Now add a final word `-q`. The parser can consume that word as the count, so conversion must reject it. The user sees a bad count in the second case even though the same character normally names a flag. Keep conversion errors separate from missing arguments when designing helpful diagnostics.

~~~widget memory-scene scene=envp-layout
~~~

@@ quiz
? For `./x "a b" c` what is argc?
* 3
- 4
- 2
! The program name and two words count.

? What is `argv[argc]`?
- Empty string
* Null pointer
- Last operand
! It terminates the pointer table.

? Which variable identifies the next operand after getopt?
- optarg
- opterr
* optind
! It is an index.

? What does `*end` contain after parsing `"7z"` in decimal?
* z
- Zero byte
- 7
! Parsing stops at the first invalid character.

? Must strcmp return exactly 1 for a greater string?
- Yes
* No
- Only on Linux
! Only the sign is guaranteed.

? How do you find the end of envp?
- argc
- Empty value
* Null slot
! Argument and environment counts are independent.

@@ task
Memory picture. For `./stamp -q red blue` on this machine enter the bytes occupied by the argv pointer table including its sentinel.

@@ hints
- Each slot is eight bytes.

@@ answer
= exact: 40

@@ solution
40

Four arguments and one sentinel occupy five slots.

@@ task2
Exam practice. Predict the line.

@@ hints2
- The end pointer starts at the first leftover byte.

@@ code2
#include <stdlib.h>
#include <stdio.h>
int main(void) {
    char *end;
    long n=strtol("17kg",&end,10);
    printf("%ld %s\n",n,end);
}

@@ expected2
17 kg

@@ solution2
17 kg

@@ task3
Sort all operands lexicographically with strcmp by swapping pointers. Print one label per line, retaining duplicates. Print empty if there are no labels.

@@ hints3
- Skip argv zero.
- Adjacent comparisons can stop one slot earlier after each pass.

@@ starter3
#include <stdio.h>
#include <string.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
#include <string.h>
int main(int argc,char **argv) {
    for(int end=argc-1;end>1;end--)
        for(int j=1;j<end;j++)
            if(strcmp(argv[j],argv[j+1])>0){
                char *s=argv[j];
                argv[j]=argv[j+1];
                argv[j+1]=s;
            }
    if(argc==1) puts("empty");
    for(int i=1;i<argc;i++) puts(argv[i]);
}

@@ spec3
fixture: s2-argv-envp-getopt
runner: native

@@ cases3
args: oak ash oak
--- stdout
ash
oak
oak
====
args: z A a
--- stdout
A
a
z
====
args: 
--- stdout
empty

@@ task4
Use getopt to support optional `-n COUNT` (default 1, last wins) followed by exactly one label. Accept complete base-ten strtol values from 1 through 4. Print the label on its own line COUNT times. Print invalid once for any error. Support -- before a dash label.

@@ hints4
- Disable automatic diagnostics and check for unknown options.
- Require exactly one word after scanning.

@@ starter4
#include <stdio.h>
#include <stdlib.h>
#include <getopt.h>
#include <errno.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <stdlib.h>
#include <getopt.h>
#include <errno.h>
int main(int argc,char **argv) {
    long n=1;
    int ch;
    opterr=0;
    while((ch=getopt(argc,argv,"+:n:"))!=-1){
        if(ch!='n') goto invalid;
        char *end;
        errno=0;
        n=strtol(optarg,&end,10);
        if(errno || end==optarg || *end || n<1 || n>4) goto invalid;
    }
    if(argc-optind!=1) goto invalid;
    while(n-->0) puts(argv[optind]);
    return 0;
invalid:
    puts("invalid");
    return 0;
}

@@ spec4
fixture: s2-argv-envp-getopt
runner: native

@@ cases4
args: -n2 moss
--- stdout
moss
moss
====
args: -n 3x fern
--- stdout
invalid
====
args: -- -leaf
--- stdout
-leaf
====
args: -n
--- stdout
invalid
====
args: -z oak
--- stdout
invalid
====
args: a b
--- stdout
invalid

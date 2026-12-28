---
id: s2-gdb-tutorial
title: Catch the first wrong update
zone: s2
order: 1
week: 5
outcomes: 4
hw: HW5
emoji: 🔎
minutes: 55
summary: Use breakpoints, watchpoints and memory dumps to explain a bad result and a crash.
challenge: short
challengeTitle: Map the dump
challenge2: trace
challengeTitle2: Trace the guard
challenge3: gdb
challengeTitle3: Track the last update
challenge4: gdb
challengeTitle4: Walk back from a crash
---
@@ body
## A counter goes quiet

A bike shelter counts arrivals during three intervals. The dashboard reports nine bikes. You can see three perfectly good readings and their sum should be fourteen. Before changing anything, decide what evidence would settle the question. Did the last reading get into memory? Did the loop visit it? Did a later statement undo the addition?

Save this example locally as `gate.c` if you want to follow along in a terminal. The Run button lets you check the symptom first. Leave the loop alone until you can predict exactly which statement you will see after the second addition.

~~~c run
#include <stdio.h>
static int total(const int *v, int count) {
    int seen = 0;
    for (int i = 0; i + 1 < count; ++i) {
        seen += v[i];
    }
    return seen;
}
int main(void) {
    int gate[] = {7, 2, 5};
    int bikes = total(gate, 3);
    printf("%d\n", bikes);
}
~~~

Build with `gcc -Wall -g -O0 gate.c -o gate`. The debug information connects instructions to source lines, types and variable names. Disabling optimization makes stepping easier to follow. Rebuild after editing. If GDB warns that the source is newer than the executable, the displayed statement might describe a different version of your program.

Open `gdb -q ./gate`. Everything here works in a plain terminal without a graphical layout. Enter one command per line. Use `help break` if you forget the syntax. The exercise console runs a fresh batch each time, so include the commands that bring you to your stop.

~~~text
break total
run
list
info args
print count
x/3dw v
next
print seen
~~~

A breakpoint is a request to pause **before** executing the instruction at that location. At entry the parameters already exist. The line initializing `seen` still needs to run. Printing an uninitialized local can produce a plausible number by accident. Step over its initializer before trusting it.

## Pick a distance to travel

Start another run with `break gate.c:11` in a fresh session. Here the call itself is the interesting part. Try `step` to enter the helper. Look at `bt`, short for backtrace. Frame zero is where execution stopped. Frame one is waiting for the answer. Move with `up` and `down` or select `frame 1` directly. Changing your view leaves the program paused.

~~~text
#0  total(v, count)    v ------+
#1  main()                    |
     gate                 [7][2][5]
~~~

In the caller, `p sizeof gate` gives twelve bytes on this machine. Inside the helper, `p sizeof v` gives eight bytes for the pointer. Check `p sizeof *v` for the element width. The caller owns the array throughout this call. Both frames can describe the same storage using different names.

Use `finish` in frame zero to run until that call returns and see its return value. On another run use `next` at the call site to advance past the call in one source step. An active breakpoint inside the helper can still interrupt that trip. List your stops with `info breakpoints` and `disable 1` if breakpoint one is in the way.

~~~widget gdb-transcript scene=gdb-basic
~~~

## Find the missing write

At the loop header after initialization, try `display seen`. That expression prints every time execution stops while it is in scope. Now set `watch seen` and use `continue`. A watchpoint asks the debugger to stop when the value changes. Compare the old and new values. The highlighted line may already be the loop header because the store has completed.

| Index tested | Condition | Next event | Running count |
|---|---|---|---|
| 0 | 1 < 3 | add seven | 7 |
| 1 | 2 < 3 | add two | 9 |
| 2 | 3 < 3 | return | 9 |

The crucial observation is a missing event. The last sample exists, but the loop exits before using it. To confirm, try `break gate.c:5 if i == 2` in a clean session and run. The program exits without stopping there. Repair the test to `i < count` and rebuild. Repeat the same experiment and inspect `info locals`. This time the third addition is still pending when you stop.

> [!mistake] A silent watchpoint
> Adding zero leaves the value unchanged. A value watchpoint can miss that visit. A conditional breakpoint on the body answers whether execution reached the statement even when both values match.

## Read the bytes independently

The examine command takes a repeat count, a display format and a unit size followed by an address. Use `b` for one byte, `h` for two, `w` for four and `g` for eight. Choose `x` for hexadecimal, `d` for signed decimal, `u` for unsigned, `t` for binary or `f` for floating point. GDB remembers defaults, so spell out both letters in a reproducible transcript.

| Command | Question |
|---|---|
| `x/tb v` | What are the eight bits at the first address? |
| `x/tw v` | What does the whole first word look like? |
| `x/4bx v` | Which byte comes first in memory? |
| `x/3dw v` | What are the three signed readings? |

On little-endian Linux the four bytes of seven appear as `07 00 00 00`. For a separate buffer containing twenty integers, `x/20dw buffer` requests eighty bytes. GDB may show readable storage beyond a smaller object. That output gives no permission to use those indexes in C. Also compare `x/gx &v` with `x/wd v`. The first looks inside the pointer slot itself.

## When execution stops unexpectedly

Run the crash exercise below without a breakpoint. At SIGSEGV, record the first frame, inspect the argument with `p` and move up to find who supplied it. A null argument often means a failed lookup went unchecked. Decide what a missing item should mean before adding a guard. Returning zero can silently turn missing data into a measurement.

> [!check] Check yourself
> What if there is only one interval? Trace the original condition with count one. It skips the only reading. This tiny regression test separates the two versions without any arithmetic noise.

Keep a short command line for a repeatable check after each edit. Batch mode exits after the final command. Quoting keeps the shell from interpreting expressions.

~~~text
gdb -q -batch -ex 'break total' -ex run -ex 'x/3dw v' -ex finish ./gate
~~~

@@ quiz
? At `break total` what has run when stopped on the initializer?
- The whole loop
* Argument setup
- The return
! The highlighted statement is pending.

? Which command reads six halfwords in hex, and how many bytes does it read?
- `x/6xw v` for 12
- `x/6xb v` for 12
* `x/6xh v` for 12
! Halfwords use h and occupy two bytes.

? Which command enters a call with debug symbols?
* step
- next
- up
! Step follows the call.

? What does `p sizeof *v` measure for an int pointer?
- The pointer
* One int
- All remaining elements
! The operand has type int.

? Does `up` execute a return?
- Yes
- Only in batch mode
* No, it selects the caller
! Use finish to run to return.

? Which stop catches a change to a local?
* watch
- display
- list
! Display only reports at existing stops.

@@ task
Memory picture. A little-endian word at address 400 contains `0x12345678`. Enter the two bytes at 400 and 401 in lowercase hex separated by one space.

@@ hints
- Start at the least significant pair.

@@ answer
= exact: 78 56

@@ solution
78 56

Increasing addresses hold successively more significant bytes.

@@ task2
Exam practice. Predict the line before touching the debugger.

@@ hints2
- Check each candidate against the strict inequality.

@@ code2
#include <stdio.h>
int main(void) {
    int a[]={2,4,8,16}, s=0;
    for(int i=0;i+2<4;i++) s+=a[i];
    printf("%d\n",s);
}

@@ expected2
6

@@ solution2
6

@@ task3
A tally should include all four bins. Stop in tally and follow the changes through its return.

@@ hints3
- Use `break tally`, `run`, `next`, `watch s` and repeated `continue`. The loop skips the last bin.

@@ spec3
verify-gdb: break tally; run; finish

@@ program3
static int tally(int *bins) {
    int s = 0;
    for (int i=0; i<3; i++)
        s += bins[i];
    return s;
}
int main(void) {
    int bins[]={4,1,7,6};
    return tally(bins);
}

@@ questions3
? What decimal value does tally actually return?
= exact: 12

@@ solution3
12

Use `break tally`, `run`, `next`, `watch s` and repeated `continue`. The loop skips the last bin.

@@ task4
A missing ticket causes a fault. Find the call site in the backtrace.

@@ hints4
- Use `run`, `bt`, `up` and `info locals`. The caller passes a null ticket.

@@ spec4
verify-gdb: run; bt; up; info locals

@@ program4
static int scan(int *ticket) {
    return *ticket;
}
int main(void) {
    int booth = 37;
    int *ticket = 0;
    return scan(ticket) + booth;
}

@@ questions4
? Which decimal booth number is in the caller?
= exact: 37

@@ solution4
37

Use `run`, `bt`, `up` and `info locals`. The caller passes a null ticket.

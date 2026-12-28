---
id: s1-bash-control-flow
title: Decisions and loops
zone: s1
order: 6
week: 3
outcomes: 2
emoji: 🔀
minutes: 40
summary: Control a shutter with tests, loops and functions.
hw: HW2
challenge: shell
challengeTitle: First decision
challenge2: order
challengeTitle2: Exam loop
challenge3: bash
challengeTitle3: Shutter dial
challenge4: bash
challengeTitle4: Clear streak
---
@@ body
## Control a shutter with tests, loops and functions

An automated camera waits for a clear signal, takes several exposures and moves to the next target. Separate the decisions. Which command says the sky is clear? What state changes each time through the loop? Where do we stop if input ends unexpectedly?

Bash puts a command after if. Success enters the branch. This reverses an intuition from C where a nonzero arithmetic value counts as true. The arithmetic command with double parentheses connects the two conventions. A nonzero expression gives a successful command status. Try evaluating a comparison by hand before predicting which branch runs.

State belongs somewhere specific. A counter initialized before the outer loop measures the whole night. One initialized inside the outer loop measures a single target. Trace both values when the second target starts.

~~~text
target     frame     total
Moon       1         1
Moon       2         2
Mars       1         3
Mars       2         4
~~~

> [!mistake] Common mistake
> Square brackets are command words. Missing spaces can turn a comparison into a single nonempty string, which succeeds even when the two values differ.

## Test a number

The test command and its single bracket form use integer operators such as -lt and -eq. Quote parameter expansions to keep operands intact. Only the first successful branch runs. The closing bracket must arrive as a separate argument.

~~~bash run fixture=s1-dome
n=12
if [ "$n" -lt 5 ]; then echo short
elif test "$n" -eq 12; then echo dozen
else echo long
fi
~~~

**Try a change.** Move the equality check below a broader test that also accepts twelve. Predict which label disappears.

## Recognize a label

Double brackets are Bash syntax and protect the left expansion from word splitting. An unquoted right operand of the equality operator can be a glob. Quoting the entire right side requests a literal comparison.

~~~bash run fixture=s1-dome
x=blue7
if [[ $x == blue* ]]; then echo cold; fi
~~~

**Try a change.** Quote just the letters and leave the star outside the quotes. Compare that with quoting the entire pattern.

## Dispatch a command

A list loop assigns one word at a time. Case tries patterns from the top down. A vertical bar separates alternatives. Double semicolons finish a clause and break exits the surrounding loop. The final wildcard handles unexpected commands.

~~~bash run fixture=s1-dome
for action in open stop bad; do
 case $action in
  open|start) echo ready ;;
  stop) break ;;
  *) echo unknown ;;
 esac
done
~~~

**Try a change.** Replace break with continue. Which remaining word now reaches the default clause?

## Wait for completion

Until repeats while the test fails. A while loop repeats while the test succeeds. Both check before entering, so a finished job can require zero iterations. Write the stop condition in plain language before choosing a form.

~~~bash run fixture=s1-dome
n=3
until (( n == 0 )); do
 echo "$n"
 n=$((n-1))
done
~~~

**Try a change.** Rewrite this as a while loop with a positive test. Start at zero to check the boundary.

## Reset inner state

A C-style loop performs initialization once per entry and an update after each iteration including a continue. The inner loop starts fresh for each target. Skipping the second frame leaves a visible gap in each sequence.

~~~bash run fixture=s1-dome
for t in Moon Mars; do
 for ((i=1;i<=3;i++)); do
  ((i==2)) && continue
  echo "$t $i"
 done
done
~~~

**Try a change.** Replace continue with break and see which loop ends. Does the camera still reach Mars?

## Validate before calculating

A function receives its own positional arguments. A local variable disappears on return. The final test supplies the status unless you explicitly return a code. Restrict the spelling before using input in arithmetic to reject invalid expressions.

~~~bash run fixture=s1-dome
valid() {
 local x=$1
 [[ $x == [1-6] ]]
}
for v in 0 3 xx; do
 if valid "$v"; then echo "$v"; fi
done
~~~

**Try a change.** Extend the pattern to allow one more digit value and test the two-character input 11.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Test a number | 1 | `dozen` | `dozen` |
| Recognize a label | 1 | `cold` | `cold` |
| Dispatch a command | 1 | `ready` | `ready` |
| Wait for completion | 3 | `3` | `1` |
| Reset inner state | 4 | `Moon 1` | `Mars 3` |
| Validate before calculating | 1 | `3` | `3` |



> [!check] Check yourself
> What happens if continue skips the only increment in a while loop? Identify the change that guarantees progress on every path.

## Trace the last sample

A cloud sensor sends clear, clear, fog, clear and then closes its stream. Before the first read, the current clear streak and the longest streak are both zero. After the first clear they both become one. The second clear brings them both to two. Fog changes only the current streak. The final clear brings that streak back to one while the longest remains two. End of input must leave both counters alone.

Now imagine updating the longest streak only when a fog report arrives. The example above still works. Try a second input containing three clear lines and nothing else. No fog report ever triggers the update. You can fix the design by updating the maximum after each successful increment. At the top of every iteration the maximum then describes every line already processed.

One more distinction matters in interactive scripts. Pressing Enter on an empty line is a successful read of an empty string. Closing the stream tells read that the conversation has ended. If a validation loop treats those two outcomes identically, it can print the same prompt forever after the input disappears.

## Practice plan

1. **First decision.** Use a numeric test to print ready only if bands has more than four lines.
2. **Exam loop.** Order the countdown so it prints two then one.
3. **Shutter dial.** Read one line. Accept exactly one digit from 1 through 4 and print its double. Otherwise print invalid.

~~~text
arguments (none)    input 4\n    output 8
arguments (none)    input 02\n    output invalid
arguments (none)    input x\n    output invalid
~~~

4. **Clear streak.** Read lines until EOF or stop. Count consecutive clear lines since the last other line. Print the final count.

~~~text
arguments (none)    input clear\nstop\nclear\n    output 1
arguments (none)    input (none)    output 0
arguments (none)    input clear\nfog\nclear\nclear\n    output 2
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
[ 12 -gt 9 ] && echo yes || echo no
~~~
* yes
- no
- 12
! The numeric comparison succeeds because twelve exceeds nine.

? Predict stdout using the lesson files.
~~~bash
[[ blue7 == "blue*" ]] && echo yes || echo no
~~~
- yes
* no
- blue7
! The quoted star is literal. The text ends with a digit instead.

? Predict stdout. A spaced slash separates output lines.
~~~bash
case east in e*) echo A;; east) echo B;; esac
~~~
- B
- A / B
* A
! Case stops after the first matching clause, which accepts any word beginning with e.

? Predict stdout. A spaced slash separates output lines.
~~~bash
i=0; while ((i<2)); do echo "$i"; ((++i)); done
~~~
* 0 / 1
- 1 / 2
- 0 / 1 / 2
! The loop enters with zero and one. The next test fails at two.

? Predict stdout. A spaced slash separates output lines.
~~~bash
for ((k=2;k<5;k+=2)); do echo "$k"; done
~~~
- 2 / 3 / 4
* 2 / 4
- 2
! The update adds two, so the next candidate after four already exceeds the bound.

? Predict stdout using the lesson files.
~~~bash
f(){ return 3; }; f; echo $?
~~~
- 0
- (no output)
* 3
! Return sets the function status and the next expansion reads it immediately.

? What happens on continue in a C-style for loop?
* The update runs before the next test
- The loop ends immediately
- Initialization runs again
! Continue skips the rest of the body and reaches the update before the test.

@@ task
Use a numeric test to print ready only if bands has more than four lines.

@@ hints
- Capture wc output.
- Branch on success.

@@ expected
ready

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
[ "$(wc -l < bands)" -gt 4 ] && echo ready

@@ task2
Order the countdown so it prints two then one.

@@ hints2
- Initialize first.
- Print before decrementing.

@@ spec2
verify: bash

@@ lines2
n=2
while ((n)); do
echo "$n"
n=$((n-1))
done

@@ solution2
n=2
while ((n)); do
echo "$n"
n=$((n-1))
done

@@ task3
Read one line. Accept exactly one digit from 1 through 4 and print its double. Otherwise print invalid.

@@ hints3
- Use a pattern.
- Reject long inputs first.

@@ cases3
args: 
stdin: 4\n
--- stdout
8
====
args: 
stdin: 02\n
--- stdout
invalid
====
args: 
stdin: x\n
--- stdout
invalid

@@ spec3
fixture: s1-dome

@@ starter3
#!/bin/bash
# Shutter dial
:

@@ solution3
#!/bin/bash
IFS= read -r x
case $x in
 [1-4]) echo "$((2*x))" ;;
 *) echo invalid ;;
esac

@@ task4
Read lines until EOF or stop. Count consecutive clear lines since the last other line. Print the final count.

@@ hints4
- Reset on cloudy input.
- Break before resetting on stop.

@@ cases4
args: 
stdin: clear\nstop\nclear\n
--- stdout
1
====
args: 
stdin: 
--- stdout
0
====
args: 
stdin: clear\nfog\nclear\nclear\n
--- stdout
2

@@ spec4
fixture: s1-dome

@@ starter4
#!/bin/bash
# Clear streak
:

@@ solution4
#!/bin/bash
n=0
while IFS= read -r line; do
 case $line in
 stop) break ;;
 clear) n=$((n+1)) ;;
 *) n=0 ;;
 esac
done
echo "$n"


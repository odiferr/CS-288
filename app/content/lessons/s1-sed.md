---
id: s1-sed
title: Editing streams with sed
zone: s1
order: 12
week: 4
outcomes: 3
emoji: ✂
minutes: 40
summary: Change the active settings without touching a later override.
hw: HW4
challenge: shell
challengeTitle: Read the block
challenge2: shell
challengeTitle2: Exam double print
challenge3: shell
challengeTitle3: Dish cards
challenge4: shell
challengeTitle4: Scoped change
---
@@ body
## Change the active settings without touching a later override

Open scope.conf. Two lines assign a gain, but only one belongs to the block between the start and end markers. A global edit to the file could change an override you wanted to preserve. Separate the question of which lines to visit from the question of what to do on each selected line.

Think of sed as a tiny program running once per input line. It reads the next line into a working buffer called pattern space. Commands operate in order on that buffer. Later commands can see earlier changes. At the end of an ordinary cycle sed prints the buffer automatically and moves on.

An address chooses where a command applies. A number identifies a line, a dollar sign selects the last line and a pattern between slashes tests the current contents. A pair of addresses separated by a comma describes an inclusive range. Without an address a command applies to every cycle that reaches it.

~~~text
input line -> pattern space -> first command -> next command
                     |                               |
                     d                               v
                next cycle                   automatic print
~~~

> [!mistake] Common mistake
> Explicit p and automatic printing can both fire on the same cycle. If you see every selected line twice, check whether you meant to suppress automatic printing with -n.

~~~widget regex-lab
~~~

## Print by address

Quiet mode turns off the automatic print at cycle end. An explicit print command still runs on every line in the selected interval. Both endpoints appear. Counting begins at one and includes comments and blank lines.

~~~bash run fixture=s1-dome
sed -n '2,4p' scope.conf
~~~

**Try a change.** Replace the second number with a dollar sign. Compare the final output with a single last-line address.

## Limit the replacement

The substitution command replaces the first matching span per selected line by default. A trailing p requests a print only after a successful substitution. The remainder of the line survives because it was outside the matched span.

~~~bash run fixture=s1-dome
sed -n 's/dim/bright/p' scope.conf
~~~

**Try a change.** Add g to replace every nonoverlapping occurrence. What happens to the number of lines printed?

## Ignore label case

Capital I is a GNU flag for case-insensitive substitution. The lowercase p emits the transformed line. Include the space in both pattern and replacement if it separates the level from the identifier. Other spelling on the line stays intact.

~~~bash run fixture=s1-dome
sed -n 's/^warn /alert /Ip' radio.log
~~~

**Try a change.** Remove the trailing space from both sides. Which longer label now changes unexpectedly?

## Reuse matched text

Extended mode gives plain parentheses their grouping role. The replacement uses a numbered backreference to insert the captured digits and an ampersand for the entire match. Escape an ampersand in the replacement to print it literally.

~~~bash run fixture=s1-dome
sed -En 's/^gain=([0-9]+)$/value \1 (&)/p' scope.conf
~~~

**Try a change.** Swap the two references. Inspect which occurrence retains the original field name and which consists only of digits.

## Delete a cycle

Delete skips the remaining commands and automatic print for the current line. The next cycle begins immediately. Multiple e options provide separate instructions in order. A semicolon can also separate many simple sed commands within one script.

~~~bash run fixture=s1-dome
sed -e '/^#/d' -e '/^\[/d' scope.conf
~~~

**Try a change.** Insert a print before deletion and compare with a print after it. Which version can still display the comment?

## Translate characters

The y command maps characters at corresponding positions in two equal length lists. It visits the entire selected buffer including the key. Braces group commands under a shared address. Character ranges are not expanded inside these translation lists.

~~~bash run fixture=s1-dome
sed -n '/^mode=/{ y/di/DI/; p; }' scope.conf
~~~

**Try a change.** Check the letter d in mode as well as both values. Compare this effect with substituting the complete word dim.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Print by address | 3 | `[start]` | `mode=dim dim` |
| Limit the replacement | 1 | `mode=bright dim` | `mode=bright dim` |
| Ignore label case | 3 | `alert A2 A3` | `alert B1` |
| Reuse matched text | 2 | `value 4 (gain=4)` | `value 9 (gain=9)` |
| Delete a cycle | 3 | `gain=4` | `gain=9` |
| Translate characters | 1 | `moDe=DIm DIm` | `moDe=DIm DIm` |

## Save only after preview

GNU sed normally sends its results to stdout. For a disposable copy you can use `sed -i.bak 's/dim/low/g' copy` to save a backup before replacing the file. Combining in-place editing with quiet mode and no explicit prints can leave an empty result. Always preview on stdout. For substitutions involving many slashes, pick another delimiter such as `s|old/path|new/path|`. Long scripts can live in a separate file loaded with the f option.

> [!check] Check yourself
> If a range starts correctly but its closing marker never appears, how far will edits continue? Test on a copy with the closing line removed.

## Locate an unexpected copy

A screen full of unchanged rows after a substitution does not prove the pattern matched. Automatic printing also emits untouched buffers. Temporarily turn it off and request printing only after a successful change. If the screen is now empty, check the address and the substitution separately.

## Practice plan

1. **Read the block.** Print scope.conf from the literal [start] marker through [end] inclusive using matching addresses.
2. **Exam double print.** Using sed print only line three of scope.conf twice.
3. **Dish cards.** Using sed convert each data row of runs.csv to minutes@dish. Omit header.
4. **Scoped change.** Print the full config with gain assignments inside the marked block changed to gain=6. Preserve the final override.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
sed -n '$p' scope.conf
~~~
* gain=9
- [end]
- gain=4
! The dollar address chooses the final override outside the block.

? Predict stdout using the lesson files.
~~~bash
echo 'dim dim' | sed 's/dim/x/'
~~~
- x x
* x dim
- dim x
! The missing global flag leaves the second dim intact.

? Predict stdout using the lesson files.
~~~bash
echo 'AA aa' | sed 's/aa/z/gI'
~~~
- AA z
- z aa
* z z
! Global replacement reaches both occurrences and I ignores capitalization.

? Predict stdout using the lesson files.
~~~bash
echo xy | sed -E 's/(x)y/\1-&/'
~~~
* x-xy
- xy-x
- x-y
! The first group contributes x and the ampersand contributes the full xy.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf 'x\ny\n' | sed '1d'
~~~
- x
* y
- x / y
! The first cycle ends at deletion. The second reaches automatic printing.

? Predict stdout using the lesson files.
~~~bash
echo abba | sed 'y/ab/ba/'
~~~
- bbbb
- abba
* baab
! Every a becomes b and every b becomes a in a single translation.

? Which instruction skips the remaining commands for this cycle?
* d
- p
- y
! The delete instruction discards the current buffer and starts the next cycle.

@@ task
Print scope.conf from the literal [start] marker through [end] inclusive using matching addresses.

@@ hints
- Escape brackets.
- Use quiet mode.

@@ expected
[start]
gain=4
mode=dim dim
[end]

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
sed -n '/^\[start\]$/,/^\[end\]$/p' scope.conf

@@ task2
Using sed print only line three of scope.conf twice.

@@ hints2
- Suppress automatic output.
- Apply two prints.

@@ expected2
gain=4
gain=4

@@ spec2
fixture: s1-dome
single-line: true

@@ starter2
:

@@ solution2
sed -n '3p;3p' scope.conf

@@ task3
Using sed convert each data row of runs.csv to minutes@dish. Omit header.

@@ hints3
- Capture first and last fields.
- Print only substitutions.

@@ expected3
12@B
7@C
3@A
12@D
3@E
9@F

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
sed -En 's/^([A-Z]),[^,]+,([0-9]+)$/\2@\1/p' runs.csv

@@ task4
Print the full config with gain assignments inside the marked block changed to gain=6. Preserve the final override.

@@ hints4
- Use a range before substitution.
- Leave automatic printing on.

@@ expected4
# demo
[start]
gain=6
mode=dim dim
[end]
gain=9

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
sed '/^\[start\]$/,/^\[end\]$/s/^gain=.*/gain=6/' scope.conf


---
id: s1-bash-basics
title: Bash variables and expansion
zone: s1
order: 5
week: 2
outcomes: 2
emoji: 🐚
minutes: 40
summary: Turn a line of input into a formatted observing ticket.
hw: HW2
challenge: shell
challengeTitle: Numbered bins
challenge2: short
challengeTitle2: Exam diagnosis
challenge3: bash
challengeTitle3: Tag printer
challenge4: bash
challengeTitle4: Exposure meter
---
@@ body
## Turn a line of input into a formatted observing ticket

Bash reads your script as commands and arguments. Where a C compiler might see an assignment with optional spaces, Bash can see a request to run a program named after your variable. Keep the equals sign tight against both sides. Retrieve a stored value with a dollar sign. To see exactly what arrived at a command, put visible brackets around each argument with printf.

A script saved in a file can start with `#!/bin/bash` so Linux knows which interpreter to launch when the file has execute permission. You can also run `bash ticket.sh` explicitly. Running a new Bash creates a child. It inherits a working directory and exported environment, then makes its own changes.

Watch what happens to one line containing two words. The quotes in the source guide the shell and disappear before the program sees its arguments.

~~~text
source       label="red sky"
stored       red sky
"$label"     [red sky]
$label       [red] [sky]
~~~

> [!mistake] Common mistake
> Unquoted data can undergo both word splitting and pathname expansion. A user typing a lone star might accidentally supply every visible name in the current directory.

## Protect an expansion

Double quotes allow parameter expansion and preserve boundaries. Single quotes protect even the dollar sign. Braces in `${band}pass` tell Bash where the variable name ends. Without them Bash would look for a different variable called bandpass.

~~~bash run fixture=s1-dome
band='red sky'
printf '<%s>\n' "$band" '$band'
~~~

**Try a change.** Remove the first pair of double quotes. Count how often printf repeats its format for the extra words.

## Generate labels

Brace expansion generates words before variable expansion. It needs no existing files. Tilde expansion near the beginning of a word can supply a home directory. Quoting the tilde makes it an ordinary character.

~~~bash run fixture=s1-dome
printf '%s\n' rack{2..4}
~~~

**Try a change.** Try replacing the upper bound with a variable. Why does Bash leave the braces visible even if the stored value is four?

## Capture a result

The parentheses after a single dollar capture command output. A doubled pair requests integer arithmetic. Division truncates toward zero. Within arithmetic, simple variable names can stand alone. Use only trusted numeric values in these expressions.

~~~bash run fixture=s1-dome
count=$(wc -l < bands)
echo "pairs=$((count / 2))"
~~~

**Try a change.** Replace division with the remainder operator and change the divisor to four. Account for every observation.

## Read one record

Read normally takes a line from standard input. The three less signs supply a string plus newline for a repeatable demonstration. Empty IFS preserves surrounding whitespace and the r flag disables backslash escapes. Echo is handy for simple fixed messages.

~~~bash run fixture=s1-dome
IFS= read -r label <<< '  north\west'
printf '[%s]\n' "$label"
~~~

**Try a change.** Remove the r flag and track the backslash. For an interactive version remove the here string and type a line in the stdin box.

## Share a setting

Export puts a value in the environment of subsequent child processes. Single quotes delay expansion until the child interprets its command. A child cannot change the parent by assigning to its own copy of a variable.

~~~bash run fixture=s1-dome
export FILTER=amber
bash -c 'echo "$FILTER"; FILTER=blue'
echo "$FILTER"
~~~

**Try a change.** Remove export and use a fresh variable name. Which of the two lines becomes blank?

## Choose a slot

Reading RANDOM draws an integer between zero and 32767 inclusive. Assigning a seed makes a classroom experiment repeatable in this Bash version. Store the draw once when two reports should refer to the same slot. The remainder here ranges from zero through seven.

~~~bash run fixture=s1-dome
RANDOM=35
slot=$((RANDOM % 8))
printf 'slot %02d\n' "$slot"
~~~

**Try a change.** Use a width of four and compare padding. Change the modulus to one and explain why every seed must select the same slot.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Protect an expansion | 2 | `<red sky>` | `<$band>` |
| Generate labels | 3 | `rack2` | `rack4` |
| Capture a result | 1 | `pairs=3` | `pairs=3` |
| Read one record | 1 | `[  north\west]` | `[  north\west]` |
| Share a setting | 2 | `amber` | `amber` |
| Choose a slot | 1 | `slot 05` | `slot 05` |

## Format strings are instructions

Keep the format fixed even if the input contains percent signs. The command `printf '%s\n' "$message"` treats the message as data. Giving the message itself as the format can change the meaning of backslashes or request conversions you never intended.

> [!check] Check yourself
> Which form preserves an empty argument? Compare an empty quoted expansion with an omitted word by putting a fixed marker after it and counting the output lines.

## Debug a ticket

A visitor types a target name containing two spaces. It looks right in the input box but the printed ticket contains only one. Check the boundary twice. First surround the variable with visible markers immediately after reading. Then print the arguments that would reach the ticket program. If the first display preserves both spaces and the second shows two arguments, check expansion at the call site. Changing the read command will leave that particular bug in place.

## Practice plan

1. **Numbered bins.** Use brace expansion and printf to print bin03 through bin05 on separate lines.
2. **Exam diagnosis.** Why does `x=light; echo "$x" > capture` print nothing on screen in a clean shell? Name the operator that routes stdout to a file.
3. **Tag printer.** Read a line preserving whitespace and backslashes. Print it between angle brackets.

~~~text
arguments (none)    input red sky\n    output <red sky>
arguments (none)    input \n    output <>
arguments (none)    input a\b\n    output <a\b>
~~~

4. **Exposure meter.** Read two small positive decimal integers with no leading zeros on one line. Print complete batches and leftover seconds separated by a plus, given total seconds then batch length.

~~~text
arguments (none)    input 17 6\n    output 2+5
arguments (none)    input 4 8\n    output 0+4
arguments (none)    input 8 4\n    output 2+0
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
x=moon; echo "$x" '$x'
~~~
- moon moon
- $x moon
* moon $x
! Double quotes allow substitution. The second argument keeps its literal dollar sign.

? Predict stdout using the lesson files.
~~~bash
echo {a,b}7
~~~
* a7 b7
- a7b7
- {a,b}7
! The suffix attaches independently to each alternative.

? Predict stdout using the lesson files.
~~~bash
n=17; echo $((n/5))
~~~
- 3.4
* 3
- 2
! Integer division leaves three complete groups of five.

? Predict stdout using the lesson files.
~~~bash
read a b <<< 'sun moon sky'; echo "$b"
~~~
- moon
- sky
* moon sky
! Read assigns the remaining words to its last variable.

? Predict stdout using the lesson files.
~~~bash
export UNIT=mm; bash -c 'UNIT=m'; echo "$UNIT"
~~~
* mm
- m
- (no output)
! The assignment in the child leaves the parent's millimeter setting unchanged.

? Predict stdout using the lesson files.
~~~bash
echo $((19 % 8))
~~~
- 2
* 3
- 11
! Two complete groups of eight leave a remainder of three.

? Which expansion preserves one argument even for an empty label?
- Unquoted parameter expansion
- Brace expansion over a range
* Double-quoted parameter expansion
! Double quotes preserve the expansion as a single argument even when its length is zero.

@@ task
Use brace expansion and printf to print bin03 through bin05 on separate lines.

@@ hints
- Use a padded range.
- Repeat the string format.

@@ expected
bin03
bin04
bin05

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
printf '%s\n' bin{03..05}

@@ task2
Why does `x=light; echo "$x" > capture` print nothing on screen in a clean shell? Name the operator that routes stdout to a file.

@@ hints2
- Even a blank line has a destination.
- Type one symbol.

@@ answer2
= exact: >

@@ solution2
>

@@ task3
Read a line preserving whitespace and backslashes. Print it between angle brackets.

@@ hints3
- Clear IFS for read.
- Use a fixed format.

@@ cases3
args: 
stdin: red sky\n
--- stdout
<red sky>
====
args: 
stdin: \n
--- stdout
<>
====
args: 
stdin: a\b\n
--- stdout
<a\b>

@@ spec3
fixture: s1-dome

@@ starter3
#!/bin/bash
# Tag printer
:

@@ solution3
#!/bin/bash
IFS= read -r tag
printf '<%s>\n' "$tag"

@@ task4
Read two small positive decimal integers with no leading zeros on one line. Print complete batches and leftover seconds separated by a plus, given total seconds then batch length.

@@ hints4
- Split into two variables.
- Use division and remainder.

@@ cases4
args: 
stdin: 17 6\n
--- stdout
2+5
====
args: 
stdin: 4 8\n
--- stdout
0+4
====
args: 
stdin: 8 4\n
--- stdout
2+0

@@ spec4
fixture: s1-dome

@@ starter4
#!/bin/bash
# Exposure meter
:

@@ solution4
#!/bin/bash
read -r total length
printf '%d+%d\n' "$((total/length))" "$((total%length))"


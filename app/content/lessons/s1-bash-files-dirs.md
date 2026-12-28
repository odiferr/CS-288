---
id: s1-bash-files-dirs
title: Files and directories in Bash
zone: s1
order: 8
week: 3
outcomes: 2, 10
emoji: 📁
minutes: 40
summary: Measure a recording without losing its last line.
hw: HW2, HW3
challenge: shell
challengeTitle: Byte check
challenge2: short
challengeTitle2: Exam diagnosis
challenge3: bash
challengeTitle3: Gate a recording
challenge4: bash
challengeTitle4: Storage budget
---
@@ body
## Measure a recording without losing its last line

A technician hands you a path. Before processing it, decide which objects you support. A directory can exist and have a positive reported size even when there are no recordings inside it. A regular file can be perfectly valid yet contain zero bytes. A symbolic link may point to either object or lead nowhere.

Inspect the fixture under sky. Its blank file and empty directory appear when the sandbox prepares each copy. The name blue night contains a space. Keep the name intact from the moment Bash generates it to the moment a program opens it. Whenever possible pass it as a quoted argument or use input redirection.

A script can test a path and still encounter an error when opening it later. Another process could have moved the file between operations. Check the operation that matters and give a useful message if it fails.

~~~text
sky
 + blank        regular     0 bytes
 + empty        directory   no children
 + r1.dat       regular     east plus newline
 + blue night   regular     one spaced name
~~~

> [!mistake] Common mistake
> A pipeline can run your while loop in a subshell. Inside the loop a counter increases as expected, yet the parent prints its old value afterwards. Redirect the file into the loop instead.

## Identify the object

The existence test accepts many kinds of objects. The directory and regular file tests narrow the category. These tests normally follow links. Add a separate check with -L first if your policy excludes links including dangling ones.

~~~bash run fixture=s1-dome
for p in sky sky/blank sky/missing; do
 if [[ -d $p ]]; then echo directory
 elif [[ -f $p ]]; then echo regular
 elif [[ ! -e $p ]]; then echo absent
 fi
done
~~~

**Try a change.** Switch the order to check existence first and print present. Which previously distinct cases now look alike?

## Check the payload

A positive size test asks whether the reported length exceeds zero. It cannot tell whether the contents represent a valid record. Even a single newline takes one byte. Check type before making assumptions about what size measures.

~~~bash run fixture=s1-dome
for f in sky/blank sky/r1.dat; do
 if [[ -f $f && -s $f ]]; then echo "$f"; fi
done
~~~

**Try a change.** Write just a newline into blank at the start of the block. Does the label blank still describe the byte count?

## Read through EOF

Read returns failure upon reaching EOF before the delimiter even when it collected characters. A nonempty remainder deserves processing here. A successful read of a blank line also enters the loop because the first condition already succeeded.

~~~bash run fixture=s1-dome
printf 'a\nb' > capture
while IFS= read -r line || [[ -n $line ]]; do
 printf '[%s]\n' "$line"
done < capture
~~~

**Try a change.** Drop the alternative test and compare the last record. Then add a final newline to see why this bug can hide.

## Inspect a size field

For this controlled listing the fifth space-separated field after squeezing is the size. Numeric owner identifiers avoid spaces in account names. A directory listing can also include a total header. GNU stat provides a direct size query without layout assumptions.

~~~bash run fixture=s1-dome
ls -ln sky/r1.dat | tr -s ' ' | cut -d' ' -f5
stat -c %s sky/r1.dat
~~~

**Try a change.** Try the spaced filename with quotes. Compare the fifth field with the difficulty of reconstructing the entire name from later fields.

## Contain a directory change

A parenthesized group runs in a subshell with its own current directory. The outer script keeps its original location. Guard the change so later commands cannot accidentally operate on similarly named files in the old directory.

~~~bash run fixture=s1-dome
(cd sky && cat r1.dat)
cat sky/r2.dat
~~~

**Try a change.** Remove the parentheses and adjust the second path to compensate. Which form makes it easier to return to the starting point?

## Compute a mean

Accumulate the full numerator before dividing to avoid losing a fraction at every step. Integer division drops the fractional part. Guard against an empty collection before dividing and make the empty report explicit for callers.

~~~bash run fixture=s1-dome
sum=0
n=0
while read -r value; do
 sum=$((sum+value))
 n=$((n+1))
done <<< $'4\n9'
if ((n)); then echo "$((sum/n))"; fi
~~~

**Try a change.** Add a third measurement of two and compute the new mean on paper. Compare with dividing each measurement separately first.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Identify the object | 3 | `directory` | `absent` |
| Check the payload | 1 | `sky/r1.dat` | `sky/r1.dat` |
| Read through EOF | 2 | `[a]` | `[b]` |
| Inspect a size field | 2 | `5` | `5` |
| Contain a directory change | 2 | `east` | `west` |
| Compute a mean | 1 | `6` | `6` |



> [!check] Check yourself
> Which tests succeed for an empty regular file? What does a false size test tell you when you have never checked for existence?

## Compare two instruments

One receiver writes east followed by a newline. The other writes west without a newline. The two direction words have equal lengths, but the files occupy five and four bytes respectively. A byte counter notices the difference. A loop that checks only successful reads sees one record from the first receiver and none from the second. A loop that also handles a final partial record sees one from each. Decide which quantity belongs on your dashboard before choosing a command.

## Practice plan

1. **Byte check.** Print just the byte count of blue night under sky.
2. **Exam diagnosis.** In default Bash `printf 'x\n' | while read x; do label=$x; done; printf '%s' "$label"` prints nothing with label initially unset. Where did the assignment run? Answer parent or subshell.
3. **Gate a recording.** For the supplied path print skip unless regular. Otherwise print data for positive size or empty for zero.

~~~text
arguments sky    input (none)    output skip
arguments sky/blank    input (none)    output empty
arguments sky/r1.dat    input (none)    output data
arguments gone    input (none)    output skip
~~~

4. **Storage budget.** Given a valid directory, total bytes of directly contained visible regular .dat files and print total modulo eight. Skip links.

~~~text
arguments sky    input (none)    output 0
arguments sky/deep    input (none)    output 6
arguments sky/empty    input (none)    output 0
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
[[ -f sky/blank ]] && echo yes || echo no
~~~
- no
- (no output)
* yes
! The blank file has regular type even though it contains no bytes.

? Predict stdout using the lesson files.
~~~bash
[[ -s sky/blank ]] && echo full || echo zero
~~~
* zero
- full
- blank
! Zero length makes the positive size test fail.

? Predict stdout using the lesson files.
~~~bash
printf 'a\nb' | wc -l
~~~
- 2
* 1
- 0
! Only the a has a terminating newline.

? Predict stdout using the lesson files.
~~~bash
wc -c < sky/r2.dat
~~~
- 4
- 6
* 5
! The four letters of west plus one newline occupy five bytes.

? Predict stdout using the lesson files.
~~~bash
(cd sky && cat deep/r3.dat)
~~~
* north
- south
- west
! After entering sky the remaining path points to the north reading.

? Predict stdout using the lesson files.
~~~bash
echo $(((4+9)/2))
~~~
- 6.5
* 6
- 7
! Thirteen divided by two gives six complete units.

? Which test can succeed for an empty regular file?
- -s
- -d
* -f
! The regular file test checks type independently of size.

@@ task
Print just the byte count of blue night under sky.

@@ hints
- Quote the path.
- Use input redirection.

@@ expected
5

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
wc -c < 'sky/blue night'

@@ task2
In default Bash `printf 'x\n' | while read x; do label=$x; done; printf '%s' "$label"` prints nothing with label initially unset. Where did the assignment run? Answer parent or subshell.

@@ hints2
- Consider pipeline processes.
- The assignment disappears.

@@ answer2
= exact: subshell

@@ solution2
subshell

@@ task3
For the supplied path print skip unless regular. Otherwise print data for positive size or empty for zero.

@@ hints3
- Check type first.
- Then check size.

@@ cases3
args: sky
stdin: 
--- stdout
skip
====
args: sky/blank
stdin: 
--- stdout
empty
====
args: sky/r1.dat
stdin: 
--- stdout
data
====
args: gone
stdin: 
--- stdout
skip

@@ spec3
fixture: s1-dome

@@ starter3
#!/bin/bash
# Gate a recording
:

@@ solution3
#!/bin/bash
if [[ ! -f $1 ]]; then echo skip
elif [[ -s $1 ]]; then echo data
else echo empty
fi

@@ task4
Given a valid directory, total bytes of directly contained visible regular .dat files and print total modulo eight. Skip links.

@@ hints4
- Enable nullglob.
- Use stat and arithmetic.

@@ cases4
args: sky
stdin: 
--- stdout
0
====
args: sky/deep
stdin: 
--- stdout
6
====
args: sky/empty
stdin: 
--- stdout
0

@@ spec4
fixture: s1-dome

@@ starter4
#!/bin/bash
# Storage budget
:

@@ solution4
#!/bin/bash
shopt -s nullglob
total=0
for f in "$1"/*.dat; do
 [[ -f $f && ! -L $f ]] || continue
 size=$(stat -c %s "$f")
 total=$((total+size))
done
echo "$((total%8))"


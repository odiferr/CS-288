---
id: s1-bash-args-arrays
title: Arguments and arrays
zone: s1
order: 7
week: 3
outcomes: 2
emoji: 📦
minutes: 40
summary: Keep a target list intact as it moves between commands.
hw: HW2, HW3
challenge: shell
challengeTitle: Pack labels
challenge2: order
challengeTitle2: Exam argument order
challenge3: bash
challengeTitle3: Mode strip
challenge4: bash
challengeTitle4: First sightings
---
@@ body
## Keep a target list intact as it moves between commands

A telescope controller receives a mode followed by several target names. One target is called Red Giant. The caller grouped those words with quotes. Once your script starts, the original quotation marks have disappeared. The boundary between arguments is all you have left. Preserve it when forwarding the list.

The script name lives in `$0`. Arguments start at one and the count `$#` excludes the script name. Use braces for position ten and beyond. In a live block you can simulate an invocation with `set --` followed by the desired arguments. The double dash ends option processing for set.

A command line is convenient for consuming items from the front. Copy the targets into an indexed array when you need to revisit a position or exchange neighbors. The first array index is zero. Keep the change of numbering visible on paper.

~~~text
call       scan   "Red Giant"   Vega
position     1         2          3
shift                  1          2
array                  0          1
~~~

> [!mistake] Common mistake
> Quoted star joins everything with the first character of IFS. Once joined, a space inside a name looks exactly like a separator between names.

## Count boundaries

Quoted at expands to one word for each supplied argument. The empty string remains an argument and prints as an empty pair of brackets. A function can forward its entire input with the same spelling.

~~~bash run fixture=s1-dome
set -- "Red Giant" Vega ""
echo "$#"
printf '[%s]\n' "$@"
~~~

**Try a change.** Switch to quoted star. See whether a downstream command could reconstruct which space originally belonged to a name.

## Consume a mode

Shift discards the leading argument and renumbers the remaining positions. Save anything you need first. Shifting beyond the available count fails. Check the required number before consuming a group of options.

~~~bash run fixture=s1-dome
set -- scan Luna Sol
mode=$1
shift
printf '%s=%s\n' "$mode" "$1"
~~~

**Try a change.** Try shifting twice and inspect both the count and the new first argument. Which variable survives unchanged?

## Address a slot

Parentheses build an indexed array. Appending with plus equals adds elements after the largest index. The length counts populated slots. Removing one slot with unset can leave a gap so length alone cannot identify the last occupied index.

~~~bash run fixture=s1-dome
a=(ion gas)
a+=(dust)
echo "${a[1]} ${#a[@]}"
~~~

**Try a change.** Assign a value to index eight and inspect the new length. Print the populated indices using an exclamation mark inside the braces.

## Remember a tag

Associative arrays map nonempty text keys to values. This example records a positive marker after each visit. Testing before recording distinguishes a repeated tag from its first appearance. Iterating over a map itself gives no promised insertion order.

~~~bash run fixture=s1-dome
declare -A seen
for x in uv ir uv; do
 if [[ ${seen[$x]} ]]; then echo "again $x"; fi
 seen[$x]=yes
done
~~~

**Try a change.** Add one more uv to the input. Decide whether you want a message for every repeat or only the second appearance.

## Compare neighbors

One bubble sort pass moves the longest label to the right edge. A temporary holds the displaced label until both assignments finish. Equal lengths keep their original order. A full sort repeats over progressively shorter prefixes.

~~~bash run fixture=s1-dome
a=(sun galaxy io)
for ((i=0;i<2;i++)); do
 if (( ${#a[i]} > ${#a[i+1]} )); then
  tmp=${a[i]}
  a[i]=${a[i+1]}
  a[i+1]=$tmp
 fi
done
echo "${a[@]}"
~~~

**Try a change.** Trace the remaining inversion after one pass. Contrast insertion sort, where each new label enters an already ordered prefix.

## Parse an option

The colon after b tells getopts to consume a value. OPTIND tracks the next position. A usage message normally goes to stderr and a bad invocation can exit with status two. These exercises specify stdout explicitly for grading.

~~~bash run fixture=s1-dome
set -- -b uv Sol
while getopts 'b:' opt; do
 echo "$opt=$OPTARG"
done
shift "$((OPTIND-1))"
echo "$1"
~~~

**Try a change.** Replace the separate option and value with one combined word. Check which target remains after the shift.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Count boundaries | 4 | `3` | `[]` |
| Consume a mode | 1 | `scan=Luna` | `scan=Luna` |
| Address a slot | 1 | `gas 3` | `gas 3` |
| Remember a tag | 1 | `again uv` | `again uv` |
| Compare neighbors | 1 | `sun io galaxy` | `sun io galaxy` |
| Parse an option | 2 | `b=uv` | `Sol` |



> [!check] Check yourself
> When would an empty argument matter? Compare an explicit empty label with a missing label by checking the count before testing its value.

## Separate a usage error from an empty result

Imagine a program that accepts a mode followed by any number of labels. A missing mode is a usage error. A valid mode with no labels may be a successful empty request. Check the count before consuming the mode, then check the remaining count under the chosen policy. A missing value after an option can otherwise turn the next label into an accidental setting.

For an argument containing spaces, trace the number of elements at three points. Count the incoming arguments, count the saved array elements and count arguments received by a reporting function. If the last number increases, inspect the expansion where the function is called. Quoting the original assignment alone cannot protect a later unquoted expansion.

## Practice plan

1. **Pack labels.** Make an array containing sea fog as one element and sun as another. Print the element count.
2. **Exam argument order.** Order the lines to discard the mode then print the first saved target.
3. **Mode strip.** Require a mode and at least one target or print usage. Otherwise print each target on its own line in brackets.

~~~text
arguments (none)    input (none)    output usage
arguments scan    input (none)    output usage
arguments scan "Red Giant" Vega    input (none)    output [Red Giant] / [Vega]
~~~

4. **First sightings.** Print each distinct lowercase tag argument in arrival order once, then print the number of distinct tags. No sorting.

~~~text
arguments (none)    input (none)    output 0
arguments uv uv uv    input (none)    output uv / 1
arguments red blue red green    input (none)    output red / blue / green / 3
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
set -- "a b" c; echo "$#"
~~~
- 3
* 2
- 1
! The space inside quotes belongs to the first argument. The c is a second argument.

? Predict stdout using the lesson files.
~~~bash
set -- x y z; shift 2; echo "$1"
~~~
- y
- x
* z
! Removing two leading words puts z in the first position.

? Predict stdout using the lesson files.
~~~bash
a=(x y); a[7]=z; echo "${#a[@]}"
~~~
* 3
- 8
- 7
! The populated indices are zero, one and seven. Gaps do not count.

? Predict stdout using the lesson files.
~~~bash
declare -A a; a[key]=one; a[key]=two; echo "${a[key]}"
~~~
- one
* two
- one two
! A later assignment to the same key replaces the previous value.

? Predict stdout using the lesson files.
~~~bash
a=(red sky); echo "${#a[0]}"
~~~
- 2
- red
* 3
! The length of the first string is three. The array itself has two elements.

? Predict stdout using the lesson files.
~~~bash
set -- -b red; getopts b: opt; echo "$opt"
~~~
* b
- red
- -b
! The variable opt receives the option letter. OPTARG receives red.

? Which argument is unaffected by shift?
- The first target
* The script name
- The last target's position
! Shift renumbers the positive positions and leaves position zero alone.

@@ task
Make an array containing sea fog as one element and sun as another. Print the element count.

@@ hints
- Quote the spaced name.
- Use the length expansion.

@@ expected
2

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
a=('sea fog' sun); echo "${#a[@]}"

@@ task2
Order the lines to discard the mode then print the first saved target.

@@ hints2
- Set positions first.
- Save after shifting.

@@ spec2
verify: bash

@@ lines2
set -- scan sky
shift
a=("$@")
echo "${a[0]}"

@@ solution2
set -- scan sky
shift
a=("$@")
echo "${a[0]}"

@@ task3
Require a mode and at least one target or print usage. Otherwise print each target on its own line in brackets.

@@ hints3
- Check $#.
- Shift once.

@@ cases3
args: 
stdin: 
--- stdout
usage
====
args: scan
stdin: 
--- stdout
usage
====
args: scan "Red Giant" Vega
stdin: 
--- stdout
[Red Giant]
[Vega]

@@ spec3
fixture: s1-dome

@@ starter3
#!/bin/bash
# Mode strip
:

@@ solution3
#!/bin/bash
if (( $# < 2 )); then echo usage; exit 0; fi
shift
printf '[%s]\n' "$@"

@@ task4
Print each distinct lowercase tag argument in arrival order once, then print the number of distinct tags. No sorting.

@@ hints4
- Record a marker.
- Count populated keys.

@@ cases4
args: 
stdin: 
--- stdout
0
====
args: uv uv uv
stdin: 
--- stdout
uv
1
====
args: red blue red green
stdin: 
--- stdout
red
blue
green
3

@@ spec4
fixture: s1-dome
forbid: sort uniq

@@ starter4
#!/bin/bash
# First sightings
:

@@ solution4
#!/bin/bash
declare -A seen
for x in "$@"; do
 [[ ${seen[$x]} ]] && continue
 echo "$x"
 seen[$x]=1
done
echo "${#seen[@]}"


---
id: s1-cli-navigation
title: Finding your way around Linux
zone: s1
order: 1
week: 1
outcomes: 1
emoji: 🧭
minutes: 40
summary: Follow a path from the dome to a single reading.
challenge: shell
challengeTitle: First light
challenge2: trace
challengeTitle2: Exam trap
challenge3: shell
challengeTitle3: Sibling reading
challenge4: shell
challengeTitle4: Deep detector
---
@@ body
## Follow a path from the dome to a single reading

A technician sends you the path `sky/deep/r3.dat`. It works in one terminal and fails in another. Before changing anything, ask both terminals for `pwd`. Each process has a current working directory. The kernel starts there when you supply a relative path. An absolute path begins with a slash and starts at the root of the filesystem. The same relative spelling can reach two entirely different files.

Linux presents a single tree. Your home usually sits under `/home`, installed commands often live under `/usr/bin`, and system settings commonly live under `/etc`. A mounted disk appears at a directory somewhere in that tree. The shell expands a bare `~` to your home directory. Try `cd` without arguments in your own terminal to return there. In these experiments each Run starts back at the observatory fixture.

Here is part of the tree. Draw a circle around the current directory before tracing a command. Move the circle only after a successful directory change.

~~~text
. 
+-- runs.csv
+-- sky
    +-- blue night
    +-- r1.dat
    +-- r2.dat
    +-- r12.dat
    +-- deep
        +-- r3.dat
~~~

> [!mistake] Common mistake
> A slash at the start changes the starting point. Writing `/sky` asks for a directory immediately under the system root. Adding `./` explicitly starts here.

## Walk one edge

The shell runs `cd` itself because a child process cannot move its parent. Here `&&` makes the read conditional on reaching the directory. The command `cat` sends the contents of its file to the screen. Look for a compass direction in the result.

~~~bash run fixture=s1-dome
cd sky && cat deep/r3.dat
~~~

**Try a change.** Insert `./` before deep and predict whether the output changes. A lone dot refers to the directory you are already in.

## Keep a space

Quotes keep spaces inside a single argument. Bash removes the surrounding quote characters before calling the program. Single quotes preserve the enclosed characters literally. Double quotes still allow a variable such as `$HOME` to expand.

~~~bash run fixture=s1-dome
cat 'sky/blue night'
~~~

**Try a change.** Replace the single quotes with double quotes and run again. Then try a backslash just before the space with no surrounding quotes.

## Watch Bash expand a glob

A star matches zero or more characters within one path component. Bash collects matching names before the program begins. The format string tells printf to display one argument per line. This lets you inspect the exact arguments a later copy command would receive.

~~~bash run fixture=s1-dome
printf '%s\n' sky/r*.dat
~~~

**Try a change.** Quote the entire pattern. You should see one literal star. Remove the quotes and compare the position of 12 with the position of 2.

## Constrain a name

A bracket expression consumes one character chosen from the set. A question mark also consumes one character but accepts any ordinary filename character there. With default Bash settings a pattern with no matches survives unchanged, which can produce a surprising missing file error.

~~~bash run fixture=s1-dome
cat sky/r[12].dat
~~~

**Try a change.** Swap the brackets for two question marks. Count the digits between the letter and the dot before you predict which reading appears.

## Search descendants

GNU find walks the actual tree from the starting point you supply. Quoting its pattern leaves the matching to find. The test `-type f` selects regular files. On a workstation `locate` searches an index instead and can miss a file created since the last update.

~~~bash run fixture=s1-dome
find sky -type f -name 'r3.dat'
~~~

**Try a change.** Change the type to `d` and the name to `deep`. Compare that path with the one above. The index utility may be unavailable in a minimal sandbox.

## Ask the shell

Bash knows about builtins and functions that a search of disk directories can miss. Use `which` to look for executables along PATH and `whereis` to check conventional places for binaries, source or manuals. Use `type` when you care what this shell would invoke.

~~~bash run fixture=s1-dome
type -t cd
~~~

**Try a change.** Try `type -t cat` in this clean shell. Then remove the option to see more detail about the selected command.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Walk one edge | 1 | `north` | `north` |
| Keep a space | 1 | `Mira` | `Mira` |
| Watch Bash expand a glob | 3 | `sky/r1.dat` | `sky/r2.dat` |
| Constrain a name | 2 | `east` | `west` |
| Search descendants | 1 | `sky/deep/r3.dat` | `sky/deep/r3.dat` |
| Ask the shell | 1 | `builtin` | `builtin` |

## Read a manual efficiently

On a full installation open `man ls`, search with `/all` and leave with `q`. In the sandbox try `ls --help` for a short option list or `help cd` for a builtin. Square brackets around an operand in the synopsis usually mean optional. Compare `ls sky` with `ls -ld sky`. The first lists entries and the second describes the directory itself. A leading dot hides a name from an ordinary listing and from most ordinary globs. Try `ls -a sky` to include even the special dot entries.

> [!check] Check yourself
> Inside `sky/deep`, how would you read the spaced name without changing directory? Go up one level and quote the whole relative path. Explain why two levels up would miss.

## Why did a search miss a new file?

A colleague ran locate immediately after copying a new image. A second colleague used find from the destination directory and found it. Both reports make sense. The index can still describe the previous state of the disk. If both searches fail, inspect the destination with pwd and check whether the copy happened in the same directory you are searching.

## Practice plan

1. **First light.** Read `sky/r2.dat` from here.
2. **Exam trap.** Predict the printed arguments.
3. **Sibling reading.** Change to `sky/deep` then read `blue night` in its parent.
4. **Deep detector.** Print paths of regular .dat files at least two levels below sky using find.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
cd sky/deep && cat ../r1.dat
~~~
- north
* east
- west
! From deep, one parent step reaches sky. Its r1.dat contains east.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf '<%s>\n' 'blue night'
~~~
- <blue> / <night>
- <'blue night'>
* <blue night>
! The quoted phrase arrives as one argument, so printf uses its format once.

? Predict stdout using the lesson files.
~~~bash
printf '%s\n' 'sky/*.dat'
~~~
* sky/*.dat
- sky/r1.dat
- (no output)
! Single quotes protect the star and printf prints the pattern literally.

? Predict stdout. A spaced slash separates output lines.
~~~bash
cat sky/r??.dat
~~~
- east / west
* south
- north
! Only r12 has exactly two characters between r and the dot. That file contains south.

? Predict stdout using the lesson files.
~~~bash
find sky -type d -name empty
~~~
- empty
- (no output)
* sky/empty
! The starting directory is included in the path printed by find.

? Predict stdout using the lesson files.
~~~bash
type -t printf
~~~
* builtin
- file
- function
! Bash resolves printf to its builtin before searching for an external executable.

? Which tool can miss a recent change because its index is old?
- pwd
* locate
- cd
! The locate index can predate the copy. A live walk can see the new entry.

@@ task
Read `sky/r2.dat` from here.

@@ hints
- Use a relative path.
- Pass the file to cat.

@@ expected
west

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
cat sky/r2.dat

@@ task2
Predict the printed arguments.

@@ hints2
- Look at the quotes separately.
- Only the second pattern expands.

@@ spec2
lang: bash

@@ code2
touch a1 a2
printf '%s\n' 'a*' a?

@@ expected2
a*
a1
a2

@@ solution2
a*
a1
a2

@@ task3
Change to `sky/deep` then read `blue night` in its parent.

@@ hints3
- Guard the directory change.
- Quote the space.

@@ expected3
Mira

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
cd sky/deep && cat '../blue night'

@@ task4
Print paths of regular .dat files at least two levels below sky using find.

@@ hints4
- Depth zero is sky.
- Protect the suffix glob.

@@ expected4
sky/deep/r3.dat

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
find sky -mindepth 2 -type f -name '*.dat'


---
id: s1-bash-tree-traversal
title: Walking directory trees
zone: s1
order: 9
week: 3
outcomes: 2, 10
emoji: 🌳
minutes: 40
summary: Compare depth first and breadth first visits to an observation archive.
hw: HW3, HW4
challenge: shell
challengeTitle: Last component
challenge2: order
challengeTitle2: Exam queue
challenge3: bash
challengeTitle3: Disposable marker
challenge4: bash
challengeTitle4: Queue census
---
@@ body
## Compare depth first and breadth first visits to an observation archive

A directory contains names that lead to children. Draw one edge for each step down. The starting directory is the root of this search even when it sits many levels below the filesystem root. Its depth is zero. A child is one level deeper. A leaf directory has no child directories, though it may still hold files.

We will visit directories and inspect their immediate contents. During these exercises find is off limits because it would make the scheduling decisions for us. You need to see which work remains after each visit. Use the widget to compare a stack of unfinished calls with a queue of pending directories. Watch the moment old becomes eligible for a visit.

Assume a stable readable tree. We skip hidden entries and symbolic links. A link can take us outside the chosen tree or back to an ancestor. In a changing filesystem a test followed by a later operation offers no guarantee that the object stayed the same.

~~~text
archive
 + a
 + b
 | + old
 + idle
DFS    archive a b old idle
BFS    archive a b idle old
~~~

> [!mistake] Common mistake
> A global loop variable can be overwritten by a recursive call. Declare each call's path variables local. Reserve shared variables for deliberately shared state like a running counter.

~~~widget tree-walk
~~~

## Inspect one level

A listing helps you sketch this controlled tree. Basename drops the directory prefix. Two paths with the same final component may refer to completely different data. Keep the full path for any operation and shorten only for display.

~~~bash run fixture=s1-dome
ls -1 archive
basename archive/b/old
~~~

**Try a change.** Try basename on a path ending with a slash. Compare its behavior with removing a prefix from the raw string.

## Generate children

Default Bash can leave a failed glob as literal text. With nullglob an empty directory contributes zero words and therefore zero iterations. A glob already preserves spaces within each generated filename. Splitting captured ls output would lose that property.

~~~bash run fixture=s1-dome
shopt -s nullglob
a=(sky/empty/*)
echo "${#a[@]}"
~~~

**Try a change.** Disable nullglob and inspect the first array element. Does a literal star prove that a file actually exists?

## Descend immediately

Recursive depth first search suspends the caller until the entire child subtree returns. Here the print happens on entry, giving preorder. A directory with no eligible children returns naturally. The number of active calls grows with tree height.

~~~bash run fixture=s1-dome
shopt -s nullglob
visit(){
 local p
 basename "$1"
 for p in "$1"/*; do
  if [[ ! -L $p && -d $p ]]; then visit "$p"; fi
 done
}
visit archive
~~~

**Try a change.** Move the print below the loop for postorder. Predict the last name printed before running it.

## Wait in line

Breadth first search appends children at the back and advances a head index. Rechecking the current length includes newly appended entries. This simple implementation retains processed paths as well, so its array grows with the total number visited.

~~~bash run fixture=s1-dome
shopt -s nullglob
q=(archive)
for ((h=0;h<${#q[@]};h++)); do
 d=${q[h]}
 basename "$d"
 for p in "$d"/*; do
  if [[ -d $p && ! -L $p ]]; then q+=("$p"); fi
 done
done
~~~

**Try a change.** Print the head index alongside each path. Compare the index of idle with its depth in the drawing.

## Count edges

On this link-free fixture the trailing slash selects directories at a single level. That count equals the number of immediate downward directory edges. A trailing slash can follow links, so use the earlier explicit link check for unknown children.

~~~bash run fixture=s1-dome
shopt -s nullglob
dirs=(archive/*/)
echo "${#dirs[@]}"
~~~

**Try a change.** Change the pattern to select grandchildren and draw the matching edge. What happens if the starting directory is empty?

## Confirm one change

Keep changes separate from traversal. Show the specific target and require a positive decision. Here only one disposable name is eligible. A missing response should preserve it. Double dash ends option processing for rm.

~~~bash run fixture=s1-dome
touch trial.tmp
IFS= read -r reply <<< no
if [[ $reply == remove ]]; then rm -- trial.tmp; fi
[[ -e trial.tmp ]] && echo kept || echo gone
~~~

**Try a change.** Change the simulated reply to remove. Check that the next Run starts fresh and that the archive remains untouched.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Inspect one level | 4 | `a` | `old` |
| Generate children | 1 | `0` | `0` |
| Descend immediately | 5 | `archive` | `idle` |
| Wait in line | 5 | `archive` | `old` |
| Count edges | 1 | `3` | `3` |
| Confirm one change | 1 | `kept` | `kept` |



> [!check] Check yourself
> At the instant you enter b, which directories are still waiting in the queue? Where will old join them? How many active recursive calls exist while visiting old?

## Find a repeated label safely

Suppose two branches contain an observation called dusk. One may be a repeat measurement and the other may come from a different instrument. Use a map from the final name to a count for a read-only warning. If you need an audit trail, retain the full paths as well. Never infer identical contents from a matching name. Even byte equality would leave a separate question about which copy the archive policy requires you to keep.

## Practice plan

1. **Last component.** Display just the final directory name of archive/b/old.
2. **Exam queue.** Order the operations to start with a, append b, advance the head and print b.
3. **Disposable marker.** Create trial.tmp. Print remove? on its own line. Read one line and delete only that file for exact remove. Report kept or gone based on existence.

~~~text
arguments (none)    input remove\n    output remove? / gone
arguments (none)    input no\n    output remove? / kept
arguments (none)    input (none)    output remove? / kept
~~~

4. **Queue census.** For a supplied real directory print the number of visible child directories per visited directory in BFS order, one number per line. Skip links. Use Bash only.

~~~text
arguments archive    input (none)    output 3 / 0 / 1 / 0 / 0
arguments archive/b    input (none)    output 1 / 0
arguments sky/empty    input (none)    output 0
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
basename sky/deep/r3.dat
~~~
* r3.dat
- deep/r3.dat
- r3
! Basename removes both directory components and keeps the extension.

? Predict stdout using the lesson files.
~~~bash
shopt -s nullglob; a=(archive/*); echo "${#a[@]}"
~~~
- 4
* 3
- 2
! Only a, b and idle are immediate children of archive.

? Predict stdout. A spaced slash separates output lines.
~~~bash
f(){ echo "$1"; if (( $1 )); then f 0; fi; }; f 1
~~~
- 0 / 1
- 1
* 1 / 0
! The call prints one before descending. The zero call prints once and stops.

? Predict stdout using the lesson files.
~~~bash
q=(a b); q+=(c); echo "${q[1]}"
~~~
* b
- a
- c
! Appending c leaves b at index one.

? Predict stdout using the lesson files.
~~~bash
shopt -s nullglob; a=(archive/*/*/); echo "${#a[@]}"
~~~
- 3
* 1
- 2
! Only old is a directory two levels down.

? Predict stdout using the lesson files.
~~~bash
[[ -L archive ]] && echo link || echo plain
~~~
- link
- (no output)
* plain
! The archive root is a real directory in the fixture.

? Where does a newly discovered child enter a FIFO queue?
* At the back
- At the head
- Before its parent
! A queue appends discoveries behind the directories already waiting.

@@ task
Display just the final directory name of archive/b/old.

@@ hints
- Use basename.
- Include the full path.

@@ expected
old

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
basename archive/b/old

@@ task2
Order the operations to start with a, append b, advance the head and print b.

@@ hints2
- Initialize before appending.
- Advance before indexing.

@@ spec2
verify: bash

@@ lines2
q=(a); h=0
q+=(b)
h=$((${#q[@]}-1))
echo "${q[h]}"

@@ solution2
q=(a); h=0
q+=(b)
h=$((${#q[@]}-1))
echo "${q[h]}"

@@ task3
Create trial.tmp. Print remove? on its own line. Read one line and delete only that file for exact remove. Report kept or gone based on existence.

@@ hints3
- Reject EOF.
- Test the result.

@@ cases3
args: 
stdin: remove\n
--- stdout
remove?
gone
--- files
trial.tmp: <absent>
====
args: 
stdin: no\n
--- stdout
remove?
kept
--- files
trial.tmp: <exists>
====
args: 
stdin: 
--- stdout
remove?
kept
--- files
trial.tmp: <exists>

@@ spec3
fixture: s1-dome

@@ starter3
#!/bin/bash
# Disposable marker
:

@@ solution3
#!/bin/bash
touch trial.tmp
echo 'remove?'
if IFS= read -r reply && [[ $reply == remove ]]; then rm -- trial.tmp; fi
[[ -e trial.tmp ]] && echo kept || echo gone

@@ task4
For a supplied real directory print the number of visible child directories per visited directory in BFS order, one number per line. Skip links. Use Bash only.

@@ hints4
- Append children.
- Measure growth each visit.

@@ cases4
args: archive
stdin: 
--- stdout
3
0
1
0
0
====
args: archive/b
stdin: 
--- stdout
1
0
====
args: sky/empty
stdin: 
--- stdout
0

@@ spec4
fixture: s1-dome
forbid: find grep sed awk sort

@@ starter4
#!/bin/bash
# Queue census
:

@@ solution4
#!/bin/bash
shopt -s nullglob
q=("$1")
for ((h=0;h<${#q[@]};h++)); do
 before=${#q[@]}
 for p in "${q[h]}"/*; do
  if [[ ! -L $p && -d $p ]]; then q+=("$p"); fi
 done
 echo "$((${#q[@]}-before))"
done


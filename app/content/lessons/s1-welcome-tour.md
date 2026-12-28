---
id: s1-welcome-tour
title: Welcome Tour: How This Course Works
zone: s1
order: 0
week: 1
outcomes: 1, 2
emoji: 🧭
minutes: 15
summary: Learn the course tools: live shells and scripts in a sandbox, graded exercises, widgets, hints, XP and the study rules.
challenge: shell
challengeTitle: Cats only
challenge2: shell
challengeTitle2: Count the others
challenge3: bash
challengeTitle3: Empty file counter
---
@@ body
## What CS288 is about

CS288 is **Intensive Programming in Linux**. Three stages, fourteen weeks, one goal: become comfortable living in a Linux terminal and writing real systems code.

| Stage | Weeks | You will learn |
|---|---|---|
| 1 | 1 to 4 | the command line, bash scripting, regular expressions (`grep`, `sed`) |
| 2 | 5 to 8 | debugging with `gdb`, how data looks in memory, pointers, dynamic arrays, command-line arguments, file I/O, sorting |
| 3 | 9 to 14 | linked lists, A* search, multi-threading with `pthreads`, parallel programs with MPI, web scraping |

The course ends with a capstone that ties it together: an application that keeps a live "top 100" list scraped from a web page and then spreads the work over threads and processes.

This site is a **study companion**. Every lesson has explanations you can run, a quiz, and graded exercises. There is also an **Exam Lab**, because exams in this class are closed book and are drawn from homework skills and class examples.

## Everything here really runs

When you press **Run** below, your command executes on your own machine, inside a locked-down sandbox. The sandbox gives you:

- a fresh private home directory (you are the user `student`),
- a **copy** of the lesson's fixture files, so you can break things freely,
- no network, a read-only system, and a time limit.

Try it. This block is an editable shell command that runs against a small fixture folder. Press **Run**, then click **Files** to see what the folder contains.

~~~shell run fixture=tour
cat pets.txt | head -3
~~~

Edit the command and run it again. Try `wc -l pets.txt`, then `ls -l`, then `sort -k3 -n pets.txt`. Nothing you do persists, and every run starts from the same files.

## Scripts, not just one-liners

Many exercises ask for a whole bash script. Script blocks have an **arguments** box and a **stdin** box, because that is how scripts receive input.

~~~bash run fixture=tour args="notes"
#!/bin/bash
# list the files inside the directory given as the first argument
dir="$1"
echo "Looking inside: $dir"
for f in "$dir"/*; do
  echo " - $(basename "$f")"
done
~~~

Change the argument to `.` and run it again. Delete the quotes around `$dir` and `$f` and see what changes when a file name contains a space (you can add one with `touch "a b.txt"` in a shell block).

## Interactive visuals

Many lessons embed small interactive widgets: a permission calculator, a pipeline stepper that shows the data after every stage, a regex tester, memory diagrams for pointers, an A* search animator, a thread timeline, an MPI message viewer. They look like this (widgets appear as they are finished):

~~~widget pipeline-stepper cmd="cut -d' ' -f2 pets.txt | sort | uniq -c"
~~~

## The two kinds of graded exercises you will meet first

**Shell exercises** ask for a single command line. The grader runs it in the sandbox against a fixture and compares the output with the expected output. Some exercises forbid certain commands on purpose, because the point is to practise a particular tool.

**Bash exercises** ask for a script. The grader runs it several times with different arguments, input and starting files, and checks the output and the files it leaves behind.

Later lessons add C programs (with real `gcc`, `gdb`, `pthreads` and `mpirun`), questions about memory and bits, and trace-the-output questions like the ones on the exams.

## XP, hints and honesty

You earn XP for reading, for quiz answers and for solved exercises. Hints cost a little XP, and so does peeking at a solution, because the real benefit is the struggle. The exam is closed book: commands you only ever copy will not be in your head when you need them.

> [!warn] Academic integrity
> The syllabus forbids using AI to complete homework, and sharing or copying code. This course respects that. Lessons marked with an **HW skills** badge teach the techniques a homework needs, using **different problems and data** from the assignment itself. They are practice, not the assignment. Do the real homework yourself, and use this site to get fast and fluent.

> [!exam] What an exam question looks like
> "What does this pipeline print for the file below?" Followed by three commands and a short input. You will practise reading pipelines one stage at a time until this is easy.

## Your first mini-tasks

The exercises below use the same fixture as the live blocks above. The first two are single commands; the third is a short script. Use **Run** to experiment, then **Check answers** to be graded.

> [!check] Check yourself
> Can you say, in one sentence each, what a fixture is, what the sandbox protects, and why a hint costs XP?

@@ quiz
? What is a "fixture" in this course?
- A bug in the grader
* A small set of files copied fresh into the sandbox for each run
- A kind of shell script
- A hidden solution file
! Fixtures give every learner the same starting files, so output is deterministic and your experiments never persist.

? Why do hints and solution peeking cost XP?
- To slow you down
* Struggling with a problem is what builds the skill that closed-book exams measure
- Hints are less accurate
- XP has no purpose
! The exam is closed book. The points are for what you can do without help.

? A shell exercise asks for a single command line and forbids `awk`. You write a correct pipeline that uses `awk`. What happens?
- It passes because the output is right
* It is rejected, because the exercise is practising a specific tool
- It passes with fewer points
- The sandbox crashes
! Constraints are part of the exercise. They mirror homework rules like "do not use `find`".

? Which statement about the sandbox is true?
- It can modify files in your real home directory
- It has full internet access
* It uses a private home, a copy of the fixture, and a read-only system
- Its changes persist between runs
! Every run starts from the same files, and nothing can touch your real data.

? What does a lesson's **HW skills** badge mean?
- The lesson contains the homework solution
* The lesson teaches the skills a homework needs, with original problems
- The homework is optional
- The lesson is graded
! The syllabus bans AI-assisted homework, so this site never solves the assignments.

? In which stage do you learn `gdb`, pointers and file I/O?
- Stage 1
* Stage 2
- Stage 3
- The capstone
! Stage 1 is Linux, bash and regex. Stage 2 is C systems programming. Stage 3 is algorithms and parallelism.

@@ task
The file `pets.txt` has one animal per line: a **name**, a **type** and an **age** separated by spaces.

Write **one command line** that prints just the **names** of the cats, one per line, in the order they appear in the file.

@@ spec
fixture: tour
single-line: true
forbid: awk sed
@@ expected
mia
luna
tom

@@ hints
- `grep` can select the lines that contain a word.
- `cut -d ' ' -f1` keeps the first space-separated field.
- Pipe the two together: select first, then cut.

@@ starter
grep

@@ solution
grep cat pets.txt | cut -d ' ' -f1

@@ task2
Print how many animals in `pets.txt` are **not** dogs. Print only the number.

@@ spec2
fixture: tour
single-line: true
@@ expected2
4

@@ hints2
- `grep -v` inverts the match (prints lines that do NOT match).
- `grep -c` prints a count of matching lines instead of the lines.

@@ starter2
grep

@@ solution2
grep -vc dog pets.txt

@@ task3
Write a bash script that takes **one directory name** as its argument and prints how many **empty files** (size zero) are directly inside it, in exactly this form:

~~~output
1 empty files
~~~

If you are not given exactly one argument, print `Usage: <script> directory` and exit with status 1. Only regular files count (not directories).

@@ spec3
fixture: tour
forbid: find
@@ cases3
name: one empty file in notes
args: notes
--- stdout
1 empty files
====
name: none in the top directory
args: .
--- stdout
0 empty files
====
name: usage message
status: 1
--- stdout-regex
Usage: .* directory

@@ hints3
- `$#` is the number of arguments; `$1` is the first.
- `[ -f "$f" ]` tests for a regular file and `[ -s "$f" ]` is true when the file is **not** empty.
- Count with `count=$((count + 1))` inside a `for f in "$1"/*` loop.

@@ starter3
#!/bin/bash
# TODO: check the argument count, then count the empty regular files in the directory

@@ solution3
#!/bin/bash
if [ $# -ne 1 ]; then
  echo "Usage: $0 directory"
  exit 1
fi
count=0
for f in "$1"/*; do
  if [ -f "$f" ] && [ ! -s "$f" ]; then
    count=$((count + 1))
  fi
done
echo "$count empty files"

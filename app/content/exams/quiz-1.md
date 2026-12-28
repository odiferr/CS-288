---
id: quiz-1
title: Quiz 1
minutes: 20
closed_book: true
points: 14
week: 3
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (5 pts)

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
f(){ local x=9; }; x=4; f; echo "$x"
~~~
- `0`
* `4`
- `9`
! The function binding disappears on return.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch a; ln -s a b; readlink b
~~~
- `./a`
- `b`
* `a`
! The stored target is relative and retains its spelling.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'xy\nz\n' | tr -d '\n' | wc -w
~~~
* `1`
- `2`
- `3`
! Joining the lines leaves a single word.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=11; echo "$((10#$x+1))"
~~~
- `10`
* `12`
- `4`
! The base prefix forces decimal interpretation.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch red; cp red blue; test red -ef blue; echo $?
~~~
- `2`
- `0`
* `1`
! Copies hold independent inodes even with identical contents.

@@ section Trace the state (4 pts)

~ outcome=1 week=2 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'abaaca' | tr -s a
~~~
= exact: abaca
! Squeezing reduces the adjacent pair only.

~ outcome=2 week=3 hw=HW2 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=orbit; echo "${x: -2}"
~~~
= exact: it
! A space distinguishes a negative offset from a default operator.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir reef; (cd reef); test -d reef; echo $?
~~~
= exact: 0
! A subshell cannot move its parent. Success has status zero.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'pie\nice\npie\n' | uniq | paste -sd,
~~~
= exact: pie,ice,pie
! Only adjacent runs collapse. The second pie survives.

@@ section Diagnose or write (2 pts)

~ outcome=1 week=2 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is B missing?
~~~bash
printf 'A   B\n' | cut -d' ' -f2
~~~
- Cut counts from zero
- Single quotes include quote marks
* Adjacent separators create fields
! Each space creates a boundary. Field two is empty.

~ outcome=1 week=1 hw=HW1 type=oneliner difficulty=3 time=130
? Use symbolic chmod with one minus and letters rwx in order to remove all permissions for the others class on existing file jar.
= regex: ^chmod\s+o-rwx\s+jar$
@@ solution chmod o-rwx jar
! Target the other class alone to preserve owner and group bits.

@@ section Handwritten Bash (3 pts)

~ outcome=2 week=3 hw=HW2 type=short difficulty=3 time=210
? On paper, write 5 to 12 lines. Write a Bash loop over positional arguments. Print each nonempty argument in square brackets on its own line. Preserve internal spaces and literal stars.
@@ solution
for label in "$@"; do
  if [[ -n $label ]]; then
    printf '[%s]\n' "$label"
  fi
done
@@ rubric
1 point | Iterate over separate arguments.
1 point | Skip empty strings.
1 point | Use a fixed format and preserve spaces.
! A quoted star expansion would merge arguments.

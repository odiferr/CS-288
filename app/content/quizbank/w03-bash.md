---
title: Arguments and Bash state
---

~ outcome=2 week=3 hw=HW3 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- rain 'sea wind'; shift; echo "$#"
~~~
= exact: 1
! Shift discards one positional argument. Quotes kept sea wind together.

~ outcome=2 week=3 hw=HW2 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=orbit; echo "${x: -2}"
~~~
= exact: it
! A space distinguishes a negative offset from a default operator.

~ outcome=2 week=3 hw=HW2 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=; echo "${x-fog}:${x:-sun}"
~~~
= exact: :sun
! Only the colon form treats an empty value as missing.

~ outcome=2 week=3 hw=HW3 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- a b c; IFS=,; echo "$*"
~~~
= exact: a,b,c
! Quoted star joins with the first separator character.

~ outcome=2 week=3 hw=HW2 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
v=$(printf 'owl\n\n'); echo "${#v}"
~~~
= exact: 3
! Command substitution strips all trailing newlines.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
f(){ local x=9; }; x=4; f; echo "$x"
~~~
- `0`
* `4`
- `9`
! The function binding disappears on return.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=11; echo "$((10#$x+1))"
~~~
- `10`
* `12`
- `4`
! The base prefix forces decimal interpretation.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
v=a.b.c; echo "${v%.*}"
~~~
- `b.c`
- `a`
* `a.b`
! The shortest dotted suffix starts at the last dot.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=([7]=lime [2]=rose); echo "${!a[*]}"
~~~
= exact: 2 7
! Indexed keys expand in ascending numeric order regardless of assignment order.

~ outcome=2 week=3 hw=HW2 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
x=3; ((x++)); echo "$?:$x"
~~~
= exact: 0:4
! Postincrement tests the old nonzero value and leaves the new value stored.

~ outcome=2 week=3 hw=HW2 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
for i in {2..8..3}; do printf '%d' "$i"; done
~~~
= exact: 258
! The step includes the endpoint when it lands exactly there.

~ outcome=2 week=3 hw=HW3 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=(ice tea); a[6]=mint; echo "${#a[@]}"
~~~
= exact: 3
! Holes contribute no elements to the count.

~ outcome=2 week=3 hw=HW2 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
n=0; for k in 5 3 8; do ((k%2)) && ((n+=k)); done; echo "$n"
~~~
= exact: 8
! Odd values make the arithmetic test succeed. Even values skip addition.

~ outcome=2 week=3 hw=HW2 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why is hit skipped?
~~~bash
i=0; ((i++)) && echo hit
~~~
* The expression evaluates to zero
- Increment is deferred until exit
- Zero means true in arithmetic
! The old value is zero so arithmetic status is failure even though i changes.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
v=pop; echo "${v/p/b}"
~~~
* `bop`
- `bob`
- `pob`
! A single slash replaces the first occurrence only.

~ outcome=2 week=3 hw=HW3 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=(a b c); unset 'a[1]'; echo "${a[-1]}"
~~~
* `c`
- `a`
- `b`
! A negative index counts from the highest occupied slot.

~ outcome=2 week=3 hw=HW3 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- q w e; echo "${!#}"
~~~
- `q`
* `e`
- `3`
! Indirect expansion treats the count as the last argument number.

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
IFS=: read -r a b <<< 'm:n:p'; echo "$b"
~~~
- `p`
- `n`
* `n:p`
! The last destination absorbs remaining fields and separators.

~ outcome=2 week=3 hw=HW3 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=(up down); b=("${a[@]}" left); echo "${b[1]}"
~~~
- `up`
- `left`
* `down`
! Quoted array-at contributes separate slots before left.

~ outcome=2 week=3 hw=HW3 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is there only one pair of brackets?
~~~bash
set -- 'new moon' sky; printf '<%s>' "$*"
~~~
- Printf drops later arguments
* The expansion joins words
- Set ignores quoted text
! Quoted star merges arguments. Quoted at preserves boundaries.

~ outcome=2 week=3 hw=HW2 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the parent counter unchanged under default Bash settings?
~~~bash
n=0; printf 'x\n' | while read -r x; do ((n++)); done; echo "$n"
~~~
- Arithmetic needs export
- Read discards single letters
* The loop runs in a child
! With lastpipe off the loop updates a subshell copy.

~ outcome=2 week=3 hw=HW2 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the larger number reported small?
~~~bash
n=12; [[ $n < 7 ]] && echo small
~~~
* Lexical comparison starts with 1
- Seven becomes an input path
- The variable expands to zero
! Within double brackets the less-than operator compares strings.

~ outcome=2 week=3 hw=HW2 type=oneliner difficulty=3 time=130
? Use echo and one double-quoted longest-prefix expansion to print the leaf of path, which has no trailing slash.
= regex: ^echo\s+"\$\{path##\*/\}"$
@@ solution echo "${path##*/}"
! The longest slash-terminated prefix leaves just the leaf.

~ outcome=2 week=3 hw=HW3 type=oneliner difficulty=3 time=130
? Discard the first two of four positional arguments using shift and a decimal count.
= regex: ^shift\s+2$
@@ solution shift 2
! An explicit count drops both leading arguments at once.

~ outcome=2 week=3 hw=HW2 type=oneliner difficulty=3 time=130
? Use echo and double-quoted arithmetic expansion to print nonnegative n modulo 6. Use the bare variable name.
= regex: ^echo\s+"\$\(\(n%6\)\)"$
@@ solution echo "$((n%6))"
! Remainder maps a nonnegative index into six slots. Division gives the block number.

---
title: Pipeline behavior
---

~ outcome=1 week=2 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'pie\nice\npie\n' | uniq | paste -sd,
~~~
= exact: pie,ice,pie
! Only adjacent runs collapse. The second pie survives.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf '99\n102\n77\n' | sort | head -1
~~~
= exact: 102
! Bytewise order compares initial digits first.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'abaaca' | tr -s a
~~~
= exact: abaca
! Squeezing reduces the adjacent pair only.

~ outcome=1 week=2 hw=HW1 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'x::z\n' | cut -d: -f2 | wc -c
~~~
= exact: 1
! An empty middle field still produces its terminating newline.

~ outcome=1 week=2 hw=HW1 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
false | true; echo $?
~~~
= exact: 0
! Bash defaults to the final command status.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'C\nc\nC\n' | uniq -i
~~~
* `C`
- `Cc`
- `c`
! Ignoring case compares all three as one run and retains its first spelling.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'xy\nz\n' | tr -d '\n' | wc -w
~~~
* `1`
- `2`
- `3`
! Joining the lines leaves a single word.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'a\nb\nc\n' | head -n -1 | tail -1
~~~
- `a`
- `c`
* `b`
! A negative head count excludes the last record.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'b:a:c\n' | cut -d: -f3,1
~~~
= exact: b:c
! Selected fields emerge in input order even if requested backwards.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'lark\ntern\nibis\n' | tail -n +2 | head -1
~~~
= exact: tern
! A plus sign starts at an absolute line number.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'reeds' | tee copy | tr d f; cat copy
~~~
= exact: reefsreeds
! The branch on disk receives the unmodified stream. Neither write adds a newline.

~ outcome=1 week=2 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'ox\njay\nbee\n' | paste -sd ':,'
~~~
= exact: ox:jay,bee
! The separator list advances once per boundary.

~ outcome=1 week=2 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'air\nfog' | head -c 5 | wc -l
~~~
= exact: 1
! The fifth byte starts fog without completing another line.

~ outcome=1 week=2 hw=HW1 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why is the diagnostic absent from the count?
~~~bash
echo bad >&2 | wc -c
~~~
- Wc excludes letters
* It uses descriptor two
- Pipes require a file operand
! A plain pipe transports standard output only.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf '07\n7\n9\n' | sort -nu | wc -l
~~~
- `1`
- `3`
* `2`
! Numeric uniqueness merges leading-zero variants.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'rope\n' | rev | cut -c2-3
~~~
- `ep`
* `po`
- `op`
! Reverse before selecting the middle pair.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf '0\n3\n9\n' | tail -c 3 | wc -l
~~~
* `2`
- `3`
- `1`
! The selected suffix begins with the second newline.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'xy\n' | tr xy yx
~~~
- `yy`
* `yx`
- `xx`
! Translation is simultaneous. Replacement bytes are never translated again.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -o pipefail; (exit 8) | (exit 6) | true; echo $?
~~~
* `6`
- `8`
- `0`
! The rightmost failing stage wins even with a successful last stage.

~ outcome=1 week=2 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why does map end up empty?
~~~bash
echo dusk > map; sort map > map; wc -c < map
~~~
* Redirection happens first
- Sort requires a newline flag
- Sort removes singletons
! The shell truncates the destination before sort opens its input.

~ outcome=1 week=2 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is a repeat missed?
~~~bash
printf '1\n1\n2\n' | sort -u | uniq -d
~~~
- The input needs numeric order
- The final filter prints singletons
* Duplicates disappear upstream
! Unique sorting erases the multiplicity that the next filter tests.

~ outcome=1 week=2 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is B missing?
~~~bash
printf 'A   B\n' | cut -d' ' -f2
~~~
- Cut counts from zero
- Single quotes include quote marks
* Adjacent separators create fields
! Each space creates a boundary. Field two is empty.

~ outcome=1 week=2 hw=HW1 type=oneliner difficulty=3 time=130
? Use tr and one short flag to remove every zero from stdin.
= regex: ^tr\s+-d\s+0$
@@ solution tr -d 0
! Deletion takes one set. Translation would require two.

~ outcome=1 week=2 hw=HW1 type=oneliner difficulty=3 time=130
? Sort decimal integers from stdin largest first using sort with one combined short flag starting with n.
= regex: ^sort\s+-nr$
@@ solution sort -nr
! Combine numeric comparison and reverse order to place the largest value first.

~ outcome=1 week=2 hw=HW1 type=oneliner difficulty=3 time=130
? Join lines from stdin with commas using paste and one combined option beginning with s.
= regex: ^paste\s+-sd,$
@@ solution paste -sd,
! Serial mode joins successive lines. The delimiter follows d.

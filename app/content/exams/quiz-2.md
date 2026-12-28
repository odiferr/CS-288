---
id: quiz-2
title: Quiz 2
minutes: 20
closed_book: true
points: 14
week: 5
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (5 pts)

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo aab | sed -E 's/a{1,2}/x/'
~~~
* `xb`
- `xab`
- `xxb`
! The bounded repetition takes the longest permitted run.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d tick%16
~~~
- `32`
* `3`
- `16`
! A remainder by sixteen isolates the low nibble.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((0x24u&0x23u)));
~~~
- `4`
- `36`
* `32`
! Subtracting one then intersecting clears the lowest set bit.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[0]==lane[3]
~~~
- `1`
- `7`
* `0`
! Equality compares payloads rather than their addresses.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0xffu+1));
~~~
- `0`
- `255`
* `256`
! The operand is an unsigned int so no byte truncation occurs.

@@ section Trace the state (4 pts)

~ outcome=3 week=4 hw=HW4 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo loop | sed 's/o/[&]/2'
~~~
= exact: lo[o]p
! The occurrence number selects only the second o. Ampersand restores that match.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=1 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/x tick
~~~
= exact: 0x203
! Hexadecimal display changes the radix only.

~ outcome=5 week=5 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(uint16_t[9])));
~~~
= exact: 18
! Nine two-byte words occupy eighteen bytes.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'car\ncart\nscar\n' | grep -cx 'car'
~~~
= exact: 1
! Whole-line mode rejects both prefix and suffix extras.

@@ section Diagnose or write (2 pts)

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does this lose the mask?
~~~c
6u && 12u;
~~~
- Operands are signed
* Logical AND normalizes
- Hexadecimal is required
! Logical AND reports truth instead of intersecting bit positions.

~ outcome=3 week=4 hw=HW4 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why does a literal-dot check fail?
~~~bash
echo aXb | grep 'a.b'
~~~
* Dot is a wildcard
- Case folding is enabled
- Grep ignores punctuation
! Dot accepts one arbitrary character. A bracketed dot would restrict it.

@@ section Handwritten Bash (3 pts)

~ outcome=3 week=4 hw=HW4 type=short difficulty=3 time=210
? On paper, write 5 to 12 lines. Read newline-terminated lines in Bash. Print only labels matching capital R followed by exactly three digits, replacing the R with rack-. Use a Bash regex and its first capture.
@@ solution
while IFS= read -r line; do
  if [[ $line =~ ^R([0-9]{3})$ ]]; then
    printf 'rack-%s\n' "${BASH_REMATCH[1]}"
  fi
done
@@ rubric
1 point | Read whole lines.
1 point | Anchor the entire pattern.
1 point | Print the captured digits with the prefix.
! Quoting the full regex turns it into literal text.

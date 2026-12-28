---
title: Patterns and replacements
---

~ outcome=3 week=4 hw=HW4 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'car\ncart\nscar\n' | grep -cx 'car'
~~~
= exact: 1
! Whole-line mode rejects both prefix and suffix extras.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo loop | sed 's/o/[&]/2'
~~~
= exact: lo[o]p
! The occurrence number selects only the second o. Ampersand restores that match.

~ outcome=3 week=4 hw=HW4 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'aa\nab\nba\n' | grep -c '^a'
~~~
= exact: 2
! The caret requires the first position.

~ outcome=3 week=4 hw=HW4 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'p...q' | grep -Fo . | wc -l
~~~
= exact: 3
! Fixed-string mode gives dot its literal meaning.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo black | grep -o '[^a]*$'
~~~
- `black`
- `bl`
* `ck`
! The negated class selects the trailing run without a.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'id=43;' | sed -E 's/[^0-9]+//g'
~~~
- `id=43`
* `43`
- `43;`
! Global removal deletes both groups of nondigits.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'z9z7' | grep -Ec '[0-9]'
~~~
* `1`
- `4`
- `2`
! Count mode counts matching lines even with multiple hits.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo aab | sed -E 's/a{1,2}/x/'
~~~
* `xb`
- `xab`
- `xxb`
! The bounded repetition takes the longest permitted run.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo t12t73 | grep -oE '[0-9]+' | paste -sd,
~~~
= exact: 12,73
! Plus groups a whole run while output-only mode emits each match separately.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo popop | sed 's/pop/X/g'
~~~
= exact: Xop
! Matches cannot overlap. The shared p belongs to the first match.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo '<i>x</i>' | sed 's/<.*>/Z/'
~~~
= exact: Z
! Longest matching takes everything through the final closing bracket.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo R3X | sed -E 's/(.)(.)(.)/\3\1\2/'
~~~
= exact: XR3
! Capture numbers follow opening parentheses. The third character moves first.

~ outcome=3 week=4 hw=HW4 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo mango | grep -bo go | cut -d: -f1
~~~
= exact: 3
! Byte offsets start at zero even though line numbers start at one.

~ outcome=3 week=4 hw=HW4 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'sun\n\n \n' | grep -cv '^$'
~~~
= exact: 2
! A space prevents the anchors meeting on the same position.

~ outcome=3 week=4 hw=HW4 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why does a literal-dot check fail?
~~~bash
echo aXb | grep 'a.b'
~~~
* Dot is a wildcard
- Case folding is enabled
- Grep ignores punctuation
! Dot accepts one arbitrary character. A bracketed dot would restrict it.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo aabbb | grep -oE 'ab*' | tail -1
~~~
- `a`
* `abbb`
- `aabbb`
! Star permits an empty run on the first a and all three b characters on the second.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo ra9 | sed 'y/ra/ar/'
~~~
- `aa9`
- `rr9`
* `ar9`
! Transliteration exchanges characters without cascading.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'xyyx' | grep -oE '(.)\1'
~~~
- `xy`
- `yx`
* `yy`
! The backreference demands the same character twice.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'ok\nno\nok\n' | sed -n '2,$p' | grep -c ok
~~~
* `1`
- `2`
- `0`
! The range starts on line two so the first hit is excluded.

~ outcome=3 week=4 hw=HW4 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why does a whole-label filter accept tap?
~~~bash
echo tap | grep -E '^bus|ap$'
~~~
- The caret negates bus
* Only ap has an end anchor
- The bar is literal
! Alternation splits the expression into two separately anchored branches.

~ outcome=3 week=4 hw=HW4 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the numeric run missed?
~~~bash
echo r44 | grep '[0-9]+'
~~~
- Numbers need word boundaries
* Plus lacks extended syntax
- Brackets exclude digits
! Plain GNU grep uses basic syntax where bare plus is literal.

~ outcome=3 week=4 hw=HW4 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why does wc report two lines?
~~~bash
echo jar | sed 's/j/b/p' | wc -l
~~~
* Automatic printing remains enabled
- The input includes a blank
- The substitution runs twice
! Explicit printing adds a copy before normal output.

~ outcome=3 week=4 hw=HW4 type=oneliner difficulty=3 time=130
? Filter stdin for entire labels K followed by two digits. Use grep -xE and a single-quoted range [0-9] with a brace count.
= regex: ^grep\s+-xE\s+'K\[0-9\]\{2\}'$
@@ solution grep -xE 'K[0-9]{2}'
! Whole-line mode excludes suffixes. Braces specify exactly two digits.

~ outcome=3 week=4 hw=HW4 type=oneliner difficulty=3 time=130
? Prefix every input line with Q- using sed and one single-quoted slash substitution at the start.
= regex: ^sed\s+'s/\^/Q-/'$
@@ solution sed 's/^/Q-/'
! The zero-width start consumes no data.

~ outcome=3 week=4 hw=HW4 type=oneliner difficulty=3 time=130
? Omit lines beginning with # using grep -v and a single-quoted anchored two-character pattern.
= regex: ^grep\s+-v\s+'\^#'$
@@ solution grep -v '^#'
! Invert only lines matching the leading marker. Embedded markers survive.

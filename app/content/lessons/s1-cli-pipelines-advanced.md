---
id: s1-cli-pipelines-advanced
title: Ranking and exit status
zone: s1
order: 4
week: 2
outcomes: 1
emoji: 🔗
minutes: 40
summary: Build a reproducible schedule and detect a failed stage.
hw: HW1
challenge: shell
challengeTitle: Rare window
challenge2: order
challengeTitle2: Exam dependencies
challenge3: shell
challengeTitle3: Snapshot
challenge4: shell
challengeTitle4: Band itinerary
---
@@ body
## Build a reproducible schedule and detect a failed stage

The night team wants observations grouped by band with long exposures first in each group. Start by writing down what one row means. In runs.csv the first field names the dish, the second gives a color and the third measures minutes. A header has the same number of fields as a measurement and can easily slip through your entire calculation.

Work from left to right. Run the first stage alone, inspect a few records and only then attach another filter. Write down which columns still exist. A projection with cut can discard a sort key forever. If you cannot explain the order of two neighboring records, stop there before condensing the result to a single number.

For these ASCII examples use the C locale for predictable byte ordering. A setting placed before one command applies to that process. Export it once if several stages depend on the same comparison rules.

~~~text
input      after header      grouped by band
header     B red 12          D blue 12
B red 12   C blue 7          C blue 7
C blue 7   ...               F gold 9
...                          ...
~~~

> [!mistake] Common mistake
> Text comparisons put 12 before 3 in ascending order. A reverse text comparison still compares characters. Specify numeric comparison on the actual field that holds the duration.

~~~widget pipeline-stepper fixture=s1-dome cmd="sort bands | uniq -c | sort -nr"
~~~

## Name both boundaries

The first key begins and ends in field two. The next key treats field three numerically and reverses that comparison. Omitting the first end position would extend the key through the remaining line, letting duration text decide a tie prematurely.

~~~bash run fixture=s1-dome
tail -n +2 runs.csv | sort -t, -k2,2 -k3,3nr
~~~

**Try a change.** Compare with a first key of `-k2`. Look specifically at the blue rows and see whether seven or twelve comes first.

## Keep the first observation

Stable sorting preserves input order among rows with equal keys. Without stability GNU sort normally uses the entire line as a final comparison. The effect is easiest to see when the first field happens to be in reverse alphabetical order.

~~~bash run fixture=s1-dome
tail -n +2 runs.csv | sort -s -t, -k3,3n
~~~

**Try a change.** Reverse the input with tac before sorting and watch both pairs of equal durations. Which change disappears if you remove stability?

## Count runs

Each count covers one uninterrupted run of equal lines. Sorting again ranks the resulting counts. Select repeated groups with `uniq -d` or singletons with `uniq -u`. Plain uniq keeps one representative of either kind.

~~~bash run fixture=s1-dome
sort bands | uniq -c | sort -nr
~~~

**Try a change.** Remove the first sort. Count the separate runs of red on paper and compare the new report with the original.

## Capture a list

Command substitution collects standard output and strips all trailing newlines. Interior newlines remain. Surround the resulting expansion with double quotes so the whole value stays together. Serial paste supplies the punctuation before capture.

~~~bash run fixture=s1-dome
colors=$(sort -u bands | paste -sd,)
printf '[%s]\n' "$colors"
~~~

**Try a change.** Remove paste and inspect where the brackets land. Compare this to using paste with two column files, which pairs rows horizontally.

## Branch on status

Zero means success. The right side of && requires success and the right side of || requires failure. A semicolon continues regardless in an ordinary shell. The special parameter holds the most recent status, including that of a successful diagnostic print.

~~~bash run fixture=s1-dome
false && echo clear || echo wait
printf '%s\n' "$?"
~~~

**Try a change.** Replace false with true and make the middle command fail. Why can the fallback still run even though the first test passed?

## Expose an earlier failure

Normally the last command supplies a pipeline's status. With pipefail Bash returns the rightmost nonzero status if any stage failed. A consumer can happily process empty input after a failed producer and mask the original problem.

~~~bash run fixture=s1-dome
false | true
echo "$?"
set -o pipefail
false | true
echo "$?"
~~~

**Try a change.** Replace the first command with a subshell that exits with seven. Save the result immediately before another command replaces it.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Name both boundaries | 6 | `D,blue,12` | `E,red,3` |
| Keep the first observation | 6 | `A,red,3` | `D,blue,12` |
| Count runs | 3 | `      3 red` | `      1 gold` |
| Capture a list | 1 | `[blue,gold,red]` | `[blue,gold,red]` |
| Branch on status | 2 | `wait` | `0` |
| Expose an earlier failure | 2 | `0` | `1` |

## Audit the result

Count distinct complete rows with `sort -u` followed by `wc -l`. Compare that with counting distinct values of a single column. Two dishes can use the same band and duration while representing different observations. Always name the unit you counted when reporting the result to the next shift.

> [!check] Check yourself
> Predict the order of dishes A and E when their durations tie. How could you preserve arrival order even if E had appeared first?

## Audit a tie

Two receivers send the same duration. The policy says to keep the earlier arrival first. A teammate sorts by duration and then by dish to make the output reproducible. That adds a different rule and changes the schedule when a later arrival has an earlier letter. Preserve the input sequence and use a stable comparison on duration alone. Reverse the tied input records to test whether your choice really honors arrival order.

## Practice plan

1. **Rare window.** Print singleton bands from only the first four entries in bands.
2. **Exam dependencies.** Order the commands to save a sorted list, extract repeated bands, then join them.
3. **Snapshot.** Copy bands to snapshot and only on success print its final two entries joined by a plus.
4. **Band itinerary.** Print dish letters as a comma list in reverse alphabetical band order, shortest duration first within each band and reverse dish order on exact ties.

@@ quiz
? Predict stdout. A spaced slash separates output lines.
~~~bash
printf '9\n12\n' | sort -nr
~~~
- 9 / 12
* 12 / 9
- 12
! Numeric descending order puts twelve ahead of nine.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf 'z 1\na 1\n' | sort -s -k2,2n
~~~
- a 1 / z 1
- z 1
* z 1 / a 1
! Both numeric keys equal one. Stability leaves z before a.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf 'x\ny\nx\n' | uniq -d
~~~
* (no output)
- x
- x / y
! No two neighbors agree. The repeated x values are separated by y.

? Predict stdout. A spaced slash separates output lines.
~~~bash
x=$(printf 'a\n\n'); echo "<$x>"
~~~
- <a / >
* <a>
- <>
! Both trailing newlines disappear during command substitution.

? Predict stdout using the lesson files.
~~~bash
true && false || echo retry
~~~
- (no output)
- false
* retry
! The middle command fails, so the fallback runs even though true succeeded.

? Predict stdout using the lesson files.
~~~bash
false | true; echo $?
~~~
* 0
- 1
- (no output)
! The last command succeeds and pipefail starts disabled.

? Which sort option preserves input order for equal keys?
- -r
* -s
- -n
! Stable sorting suppresses the final whole-line comparison for tied keys.

@@ task
Print singleton bands from only the first four entries in bands.

@@ hints
- Restrict input before grouping.
- Use -u with uniq.

@@ expected
blue

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
head -4 bands | sort | uniq -u

@@ task2
Order the commands to save a sorted list, extract repeated bands, then join them.

@@ hints2
- Follow the temporary files.
- Read each file after creation.

@@ spec2
verify: bash

@@ lines2
sort bands > grouped
uniq -d grouped > repeats
paste -sd, repeats

@@ solution2
sort bands > grouped
uniq -d grouped > repeats
paste -sd, repeats

@@ task3
Copy bands to snapshot and only on success print its final two entries joined by a plus.

@@ hints3
- Use conditional execution.
- Paste the tail.

@@ expected3
gold+blue

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
cp bands snapshot && tail -2 snapshot | paste -sd+

@@ task4
Print dish letters as a comma list in reverse alphabetical band order, shortest duration first within each band and reverse dish order on exact ties.

@@ hints4
- Specify three bounded keys.
- Project after ranking.

@@ expected4
E,A,B,F,C,D

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
tail -n +2 runs.csv | sort -t, -k2,2r -k3,3n -k1,1r | cut -d, -f1 | paste -sd,


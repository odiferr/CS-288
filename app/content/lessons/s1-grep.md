---
id: s1-grep
title: Searching with grep
zone: s1
order: 11
week: 4
outcomes: 3
emoji: 📡
minutes: 40
summary: Tell matching events, matching tokens and matching files apart.
hw: HW4
challenge: shell
challengeTitle: Number a fault
challenge2: shell
challengeTitle2: Exam count
challenge3: shell
challengeTitle3: Dictionary exclusion
challenge4: shell
challengeTitle4: Short warning
---
@@ body
## Tell matching events, matching tokens and matching files apart

A radio operator reports three warnings. Someone else has counted four sensor identifiers on warning lines. Both can be right. Open radio.log and follow the first warning across the page. It carries two identifiers. Then look at the lowercase label and the longer word WARNED. Decide exactly which of these should count before you reach for any switches.

Start with a positive example and a near miss. Search with line numbers so you can find both in the original. Add options one at a time and keep the output unit visible. When the unit changes from lines to tokens you may need a second command to count them.

GNU grep normally reads files named after the pattern. With no file argument it reads standard input. A dash can stand for standard input among other filenames. Multiple files usually introduce a filename prefix, which can become unwanted data for a downstream parser.

~~~text
event      selected?    identifiers
WARN A2 A3    yes        A2 A3
warn A2       yes        A2
WARNED B4     no         none
WARN B1       yes        B1
~~~

> [!mistake] Common mistake
> Combining a count flag with a pattern that appears twice on one line still counts selected lines. Use only-matching output and a separate newline counter for occurrences.

~~~widget regex-lab
~~~

## Find the source

The i flag ignores letter case during matching. Lowercase n adds one-based input line numbers. The trailing space in the pattern requires a field boundary specific to this log. It prevents a longer event name from entering the report.

~~~bash run fixture=s1-dome
grep -in '^warn ' radio.log
~~~

**Try a change.** Remove the space and identify the new line by number. Would the same rule handle tab-separated logs?

## Extract tokens

Extended mode makes the plus operator available. Only-matching mode emits each nonempty nonoverlapping match on its own line. Two matches on a single input row now produce two output records. This loses information about which tokens occurred together.

~~~bash run fixture=s1-dome
grep -Eo '[AB][0-9]+' radio.log
~~~

**Try a change.** Add line numbers and look for the same number twice. Then count emitted records without any prefixes.

## Invert selection

The v flag flips the line selection after testing the pattern. A line with one wanted token and one unwanted token is still a single decision. Inversion makes sense when you want complete lines that lack a marker.

~~~bash run fixture=s1-dome
grep -iv '^warn ' radio.log
~~~

**Try a change.** Add the count option and reconcile the result with the original six lines. Compare against the positive selection.

## Search a dictionary

Fixed string mode treats punctuation literally. The x flag insists on a whole line. Word mode with w can accept a match surrounded by punctuation inside a larger line. Letters, digits and underscores generally count as word characters.

~~~bash run fixture=s1-dome
grep -inxF arch lexicon
~~~

**Try a change.** Remove x and compare the dictionary entries that contain arch within another word. Then switch to a case-sensitive search.

## Check context

Uppercase B asks for preceding lines and uppercase A requests following lines. Use C with a number for both directions. Context groups can merge when they overlap. A maximum match count with m limits selected lines per file.

~~~bash run fixture=s1-dome
grep -B1 -A1 ERROR radio.log
~~~

**Try a change.** Move the pattern to the first event and cap the selection at one. Check how many context lines are available before it.

## Ask for existence

Quiet mode suppresses normal output and can stop on the first match. A normal search returns zero for a match, one for no selection and two for an error on GNU grep. With quiet mode an early match may hide later trouble.

~~~bash run fixture=s1-dome
grep -q ERROR radio.log
echo "$?"
~~~

**Try a change.** Try a missing event label in the existing file and save the status before printing anything else.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Find the source | 3 | `1:WARN A2 A3` | `6:WARN B1` |
| Extract tokens | 7 | `A2` | `B1` |
| Invert selection | 3 | `INFO B11` | `ERROR A8` |
| Search a dictionary | 1 | `2:arch` | `2:arch` |
| Check context | 3 | `WARNED B4` | `WARN B1` |
| Ask for existence | 1 | `0` | `0` |

## Search a collection

Use `-l` for filenames with a match and `-L` for files without one. Force prefixes with `-H` or suppress them with `-h`. Recursive `-r` descends directories and generally skips links encountered inside them. Uppercase R follows links and can escape the intended tree. Quote `--include='*.obs'` to narrow a search. Use `-e` before each alternative pattern, including one beginning with a dash. The option `-f` takes a file of patterns. An empty pattern inside that file can match every line. For a noisy terminal disable decorative coloring with `--color=never` before inspecting exact bytes.

> [!check] Check yourself
> Would ignoring case change the spelling in the output? Which option would you remove to see the original context around each token?

## Choose the unit

A matching filename can represent a hundred selected lines. A selected line can contain three separate tokens. If a report is off by a large factor, label each intermediate result with its unit before inspecting the pattern. Many apparent pattern bugs are counting errors.

## Practice plan

1. **Number a fault.** Print the ERROR row in radio.log with its input line number.
2. **Exam count.** Count individual identifiers beginning with A followed by digits in radio.log including multiple occurrences per line.
3. **Dictionary exclusion.** Print lexicon entries that do not end in ch, ignoring case.
4. **Short warning.** Print identifiers on true warning rows ignoring label case, except identifier A2. Keep original order and repetitions.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
grep -c '^WARN ' radio.log
~~~
- 3
- 4
* 2
! Two uppercase WARN labels have a following space. The lowercase and longer forms fail.

? Predict stdout. A spaced slash separates output lines.
~~~bash
head -1 radio.log | grep -Eo 'A[0-9]'
~~~
* A2 / A3
- WARN A2 A3
- A2
! The first row has two separate matches. Only those tokens are emitted.

? Predict stdout using the lesson files.
~~~bash
grep -ivc '^warn ' radio.log
~~~
- 2
* 3
- 4
! INFO, WARNED and ERROR survive the inverted test.

? Predict stdout using the lesson files.
~~~bash
grep -icx march lexicon
~~~
- 1
- 3
* 2
! Ignoring case accepts both march and March as whole lines.

? Predict stdout. A spaced slash separates output lines.
~~~bash
grep -m1 -A1 '^INFO' radio.log
~~~
* INFO B11 / warn A2
- INFO B11
- WARN A2 A3 / INFO B11
! The selected INFO row is followed by one lowercase warning row.

? Predict stdout using the lesson files.
~~~bash
grep -q TRACE radio.log; echo $?
~~~
- 0
* 1
- 2
! The file is readable but no TRACE label occurs, giving status one.

? What does the count option report for two hits on one line?
- Two selected lines
- Two files
* One selected line
! A selected line contributes one regardless of how many matches it contains.

@@ task
Print the ERROR row in radio.log with its input line number.

@@ hints
- Use the n flag.
- Search the first field.

@@ expected
5:ERROR A8

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
grep -n '^ERROR ' radio.log

@@ task2
Count individual identifiers beginning with A followed by digits in radio.log including multiple occurrences per line.

@@ hints2
- Extract tokens first.
- Count output lines.

@@ expected2
4

@@ spec2
fixture: s1-dome
single-line: true

@@ starter2
:

@@ solution2
grep -Eo 'A[0-9]+' radio.log | wc -l

@@ task3
Print lexicon entries that do not end in ch, ignoring case.

@@ hints3
- Use the end anchor.
- Invert selected lines.

@@ expected3
arc
archer

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
grep -iv 'ch$' lexicon

@@ task4
Print identifiers on true warning rows ignoring label case, except identifier A2. Keep original order and repetitions.

@@ hints4
- Match the complete level field.
- Reject the whole extracted token.

@@ expected4
A3
B1

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
grep -i '^warn ' radio.log | grep -Eo '[AB][0-9]+' | grep -vx A2


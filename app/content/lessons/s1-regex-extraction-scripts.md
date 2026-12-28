---
id: s1-regex-extraction-scripts
title: Archive extraction scripts
zone: s1
order: 13
week: 4
outcomes: 2, 3
emoji: 🔭
minutes: 40
summary: Build a sorted contact calendar from accepted observation records.
hw: HW4
challenge: shell
challengeTitle: Scope check
challenge2: order
challengeTitle2: Exam dependency
challenge3: bash
challengeTitle3: Mailbox roster
challenge4: bash
challengeTitle4: Contact calendar
---
@@ body
## Build a sorted contact calendar from accepted observation records

An instrument emails receipts for accepted observations. We want to know which mailbox was active on which day. A retry can produce another receipt in a different subdirectory. A failed observation may contain a perfectly plausible mailbox and date. Decide whether the event counts before extracting either field.

Our archive has a small grammar. Each observation line starts with ok or fail, then a mailbox enclosed in angle brackets, then a date enclosed in square brackets. The local name contains lowercase letters and the domain is always sky.invalid. Years come first and months and days have two digits. A recorder uses either two slashes or two dashes. The calendar values in this fixture are valid. These assumptions let us focus on record boundaries without pretending to validate arbitrary Internet mail or leap years.

The unit of the report is a pair. Extracting two separate lists and pairing them after sorting would destroy the relationship we need. Follow the same receipt through every stage.

~~~text
file    accepted mailbox          raw date       canonical date
night   yes      z@sky.invalid    2031/02/09     2031-02-09
day     yes      z@sky.invalid    2031-02-09     2031-02-09
day     no       b@sky.invalid    2030-11-17     excluded
~~~

> [!mistake] Common mistake
> Deduplicating raw records leaves two versions of the same day. Normalize first, then compare complete pairs. Keeping only the first address on a day could hide a second observer.

~~~widget tree-walk
~~~

## Choose the source

Recursive grep handles traversal while the include pattern restricts eligible names. Suppressing filename prefixes lets a second pattern rely on the first character. A file called card contains convincing text and should stay outside this report.

~~~bash run fixture=s1-dome
grep -rh --include='*.obs' '^ok ' archive | wc -l
~~~

**Try a change.** Remove the inclusion filter. Locate the additional event and explain why validating the record alone could never reject it.

## Keep context

Filtering on the event label keeps related fields together. The start anchor prevents a message mentioning ok later from being treated as an acceptance. Requiring a following space excludes longer status words.

~~~bash run fixture=s1-dome
grep '^ok ' archive/b/day.obs
~~~

**Try a change.** Select failed events instead. Identify a valid date which would enter the wrong report if you extracted dates first.

## Bound a mailbox

The surrounding delimiters force a complete token for this protocol. A literal dot prevents an arbitrary separator from passing. Keeping the brackets temporarily makes it easy to check that the match starts and ends in the right places.

~~~bash run fixture=s1-dome
grep -Eo '<[a-z]+@sky[.]invalid>' archive/a/night.obs
~~~

**Try a change.** Try a synthetic address with a digit in the local name. Check whether a shorter suffix can slip past the opening bracket.

## Check the separator

The first separator is captured and the second must reproduce it. GNU extended grep accepts this backreference. Shape checking still accepts a month of nineteen. Calendar validation would require additional logic beyond the stated data contract.

~~~bash run fixture=s1-dome
grep -Eo '[0-9]{4}([/-])[0-9]{2}\1[0-9]{2}' archive/a/night.obs
~~~

**Try a change.** Construct a date with a slash and a dash. Replace the reference with another independent class and compare.

## Compare canonical keys

Fixed width year-first text puts the most significant component first. Byte comparison then agrees with chronological order. Consistent padding matters because a one-digit month can sort after a later month that begins with one.

~~~bash run fixture=s1-dome
export LC_ALL=C
a=2030-11-17
b=2031-02-09
if [[ $a < $b ]]; then echo earlier; fi
~~~

**Try a change.** Compare months 2 and 11 in the same year with and without padding. Explain the first differing character.

## Merge adjacent equals

A previous-key variable is sufficient once equal nonempty keys are adjacent. A separated repeat will survive this loop. For small unordered collections an ordered array can instead accept one incoming record at a time and reject exact ties.

~~~bash run fixture=s1-dome
previous=
while IFS= read -r key; do
 if [[ $key != "$previous" ]]; then echo "$key"; fi
 previous=$key
done <<< $'A\nA\nB'
~~~

**Try a change.** Add a final A after B. Trace the saved key before each comparison and explain why the repeated A survives.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Choose the source | 1 | `4` | `4` |
| Keep context | 1 | `ok <z@sky.invalid> [2031-02-09]` | `ok <z@sky.invalid> [2031-02-09]` |
| Bound a mailbox | 2 | `<z@sky.invalid>` | `<a@sky.invalid>` |
| Check the separator | 2 | `2031/02/09` | `2030-11-17` |
| Compare canonical keys | 1 | `earlier` | `earlier` |
| Merge adjacent equals | 2 | `A` | `B` |

## Keep the collection in the parent

Bash process substitution supplies a pipeline as a readable path. In `done < <(producer)` the first sign redirects the loop and the second starts process substitution. That keeps the loop in the current shell. Our tiny arrays trade quadratic work for simple comparisons. The practice scripts assume readable directories and healthy producers. In a production import, check producer status separately before treating an empty stream as evidence of no observations.

> [!check] Check yourself
> If one mailbox appears on two days, how many report lines should survive? What if two mailboxes appear on the same day? Which field breaks the tie?

## Check a retry

Replay the same accepted event in another folder using the alternate separator. A successful import produces the same calendar as before. Next change just the mailbox. The new report should grow by one line even though the day already appeared. This pair of tests distinguishes duplicate receipts from independent observations.

## Practice plan

1. **Scope check.** Count accepted rows in archive/b/day.obs.
2. **Exam dependency.** Order the commands to save accepted rows from day.obs, normalize separators and print the normalized record.
3. **Mailbox roster.** Given a valid archive directory, recursively select accepted .obs receipts and print distinct mailbox addresses alphabetically, one per line. Print none for no matches. Use only Bash, grep and sed.

~~~text
arguments archive    input (none)    output a@sky.invalid / p@sky.invalid / z@sky.invalid
arguments archive/b    input (none)    output p@sky.invalid / z@sky.invalid
arguments archive/idle    input (none)    output none
~~~

4. **Contact calendar.** For a valid archive directory walk all .obs descendants. Print accepted date and mailbox pairs separated by one space, dates as YYYY-MM-DD. Sort by date then address, remove duplicate pairs and print none for no records. Use only Bash, grep and sed.

~~~text
arguments archive    input (none)    output 2030-11-17 a@sky.invalid / 2031-02-09 z@sky.invalid / 2032-01-02 p@sky.invalid
arguments archive/a    input (none)    output 2030-11-17 a@sky.invalid / 2031-02-09 z@sky.invalid
arguments archive/idle    input (none)    output none
arguments archive/b    input (none)    output 2031-02-09 z@sky.invalid / 2032-01-02 p@sky.invalid
~~~


@@ quiz
? Predict stdout using the lesson files.
~~~bash
grep -rhc --include='*.obs' '^ok ' archive/a
~~~
- 1
* 2
- 3
! The single eligible file under a contains two accepted receipts.

? Predict stdout using the lesson files.
~~~bash
grep -c '^fail ' archive/b/day.obs
~~~
- 0
- 2
* 1
! The second row alone begins with fail and a space.

? Predict stdout using the lesson files.
~~~bash
echo '<uv@sky.invalid>' | sed -E 's/^<(.*)>$/\1/'
~~~
* uv@sky.invalid
- <uv@sky.invalid>
- uv
! The group captures the interior while the full match includes both delimiters.

? Predict stdout using the lesson files.
~~~bash
echo 2030/11/17 | sed 's|/|-|g'
~~~
- 2030-11/17
* 2030-11-17
- 20301117
! Global replacement changes both slashes to dashes.

? Predict stdout using the lesson files.
~~~bash
[[ 2031-02 < 2031-11 ]] && echo first || echo second
~~~
- second
- (no output)
* first
! The year prefixes agree and the padded month 02 precedes 11.

? Predict stdout using the lesson files.
~~~bash
a=(a b); [[ ${a[0]} == b ]] || echo new
~~~
* new
- b
- (no output)
! The first array entry is a. The failed equality test triggers the fallback.

? Which value uniquely identifies a calendar entry?
- Mailbox alone
* Normalized date together with mailbox
- Raw date alone
! The day groups observations and the mailbox distinguishes independent observers within each day.

@@ task
Count accepted rows in archive/b/day.obs.

@@ hints
- Anchor the event.
- Use grep counting.

@@ expected
1

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
grep -c '^ok ' archive/b/day.obs

@@ task2
Order the commands to save accepted rows from day.obs, normalize separators and print the normalized record.

@@ hints2
- Read the original first.
- Print from the final file.

@@ spec2
verify: bash

@@ lines2
grep '^ok ' archive/b/day.obs > accepted
sed 's|/|-|g' accepted > normalized
cat normalized

@@ solution2
grep '^ok ' archive/b/day.obs > accepted
sed 's|/|-|g' accepted > normalized
cat normalized

@@ task3
Given a valid archive directory, recursively select accepted .obs receipts and print distinct mailbox addresses alphabetically, one per line. Print none for no matches. Use only Bash, grep and sed.

@@ hints3
- Map mailboxes to keys.
- For these small sets repeatedly emit the minimum.

@@ cases3
args: archive
stdin: 
--- stdout
a@sky.invalid
p@sky.invalid
z@sky.invalid
====
args: archive/b
stdin: 
--- stdout
p@sky.invalid
z@sky.invalid
====
args: archive/idle
stdin: 
--- stdout
none

@@ spec3
fixture: s1-dome
forbid: sort find awk uniq

@@ starter3
#!/bin/bash
# Mailbox roster
:

@@ solution3
#!/bin/bash
export LC_ALL=C
declare -A pending
while IFS= read -r addr; do
 pending[$addr]=1
done < <(grep -rh --include='*.obs' '^ok ' "$1" | sed -En 's/^ok <([a-z]+@sky[.]invalid)> .*/\1/p')
if (( ! ${#pending[@]} )); then echo none; fi
while (( ${#pending[@]} )); do
 best=
 for addr in "${!pending[@]}"; do
  if [[ -z $best || $addr < $best ]]; then best=$addr; fi
 done
 echo "$best"
 unset 'pending[$best]'
done

@@ task4
For a valid archive directory walk all .obs descendants. Print accepted date and mailbox pairs separated by one space, dates as YYYY-MM-DD. Sort by date then address, remove duplicate pairs and print none for no records. Use only Bash, grep and sed.

@@ hints4
- Capture both fields before reordering.
- Insert each pair before the first greater key and skip equal keys.

@@ cases4
args: archive
stdin: 
--- stdout
2030-11-17 a@sky.invalid
2031-02-09 z@sky.invalid
2032-01-02 p@sky.invalid
====
args: archive/a
stdin: 
--- stdout
2030-11-17 a@sky.invalid
2031-02-09 z@sky.invalid
====
args: archive/idle
stdin: 
--- stdout
none
====
args: archive/b
stdin: 
--- stdout
2031-02-09 z@sky.invalid
2032-01-02 p@sky.invalid

@@ spec4
fixture: s1-dome
forbid: sort find awk uniq

@@ starter4
#!/bin/bash
# Contact calendar
:

@@ solution4
#!/bin/bash
export LC_ALL=C
rows=()
while IFS= read -r pair; do
 i=0
 while (( i < ${#rows[@]} )) && [[ ${rows[i]} < $pair ]]; do
  ((++i))
 done
 [[ ${rows[i]} == "$pair" ]] && continue
 rows=("${rows[@]:0:i}" "$pair" "${rows[@]:i}")
done < <(grep -rh --include='*.obs' '^ok ' "$1" |
 sed -En 's|/|-|g; s/^ok <([a-z]+@sky[.]invalid)> \[([0-9]{4}-[0-9]{2}-[0-9]{2})\]$/\2 \1/p')
if (( ${#rows[@]} )); then printf '%s\n' "${rows[@]}"; else echo none; fi


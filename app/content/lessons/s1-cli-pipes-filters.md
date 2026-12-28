---
id: s1-cli-pipes-filters
title: Pipes and filters
zone: s1
order: 3
week: 1
outcomes: 1
emoji: 🚰
minutes: 40
summary: Route readings through small programs without losing diagnostics.
hw: HW1
challenge: shell
challengeTitle: Split a label
challenge2: trace
challengeTitle2: Exam pipeline
challenge3: shell
challengeTitle3: Blank sample
challenge4: shell
challengeTitle4: Compact schedule
---
@@ body
## Route readings through small programs without losing diagnostics

A filter takes a stream of bytes, does one job and passes a stream along. Most of our filters treat a newline as the end of a record. Imagine printing one observation per line and handing the paper to a partner who highlights a column. You can change the highlighter without touching the telescope.

A process starts with three familiar file descriptors. Standard input is 0, standard output is 1 and standard error is 2. A pipe connects the standard output of the left command to the standard input of the right. Both programs can run at once. If a reader falls behind, the finite pipe buffer eventually fills and a writer must wait. A reader sees end of file when all writers close their ends and the buffered data runs out.

Use the Files view to inspect runs.csv. It has a header and six observations. Count the header as a physical line even though it represents no observation.

~~~text
runs.csv --> cut --> tail --> sort --> screen
              |
              +-- diagnostics on descriptor 2
~~~

> [!mistake] Common mistake
> Redirecting a command back into its own input file can erase the data before the command reads anything. Write a separate result and inspect it first.

~~~widget pipeline-stepper fixture=s1-dome cmd="cut -d, -f2 runs.csv | tail -n +2 | sort"
~~~

## Count newlines

With input redirection the shell opens the file and hands wc an already connected descriptor. Giving wc the path directly adds a label to its report. Both forms count newline characters, so an unterminated fragment contributes zero lines.

~~~bash run fixture=s1-dome
wc -l < runs.csv
wc -l runs.csv
~~~

**Try a change.** Use `printf abc` as the producer and compare the line count to the byte count from `wc -c`.

## Select fields

Field numbers start at one. The default delimiter for cut is a tab. A comma works for our simple table because no field contains a quoted comma. A range includes both endpoints. Here head stops after three physical lines.

~~~bash run fixture=s1-dome
cut -d, -f2-3 runs.csv | head -n 3
~~~

**Try a change.** Try fields 3 and 1 in that order. Observe whether cut reorders them or preserves their positions in each input record.

## Slide a window

A leading plus asks tail to begin at a numbered line and keep everything after it. An ordinary positive count keeps the final lines. Taking a short prefix after skipping works even if the source ends sooner than expected.

~~~bash run fixture=s1-dome
tail -n +3 runs.csv | head -n 2
~~~

**Try a change.** Move the starting position to line seven. Predict the number of available records before pressing Run.

## Repair spacing

The translation program tr consumes standard input. Squeezing adjacent spaces leaves a single delimiter between these labels and their numbers. A completely blank line still contributes a newline. Use `tr -d '!?'` to remove those marks.

~~~bash run fixture=s1-dome
tr -s ' ' < signal | cut -d' ' -f2
~~~

**Try a change.** Insert a translation from `'[:lower:]'` to `'[:upper:]'` and inspect both fields before cutting. Notice which characters survive unchanged.

## Save an intermediate stream

The sort groups equal lines so uniq can collapse adjacent repeats. The tee command copies its input to a file and also sends it onward. Serial paste joins the saved rows using a comma between neighbors.

~~~bash run fixture=s1-dome
sort bands | uniq | tee palette | wc -l
paste -sd, palette
~~~

**Try a change.** Remove uniq and predict both changes. Check why the saved file contains labels even though the first terminal line is a number.

## Separate channels

A single greater sign truncates the destination while two append. The adjacent 2 routes only diagnostics. Bash processes redirections from left to right. In `>all 2>&1` descriptor two copies the new destination of one. Reversing the order copies its earlier destination.

~~~bash run fixture=s1-dome
printf 'start\n' > report
printf 'end\n' >> report
cat report missing 2>errors
wc -l < errors
~~~

**Try a change.** Send the diagnostics into the data stream instead and inspect what a downstream reader receives. Use a fresh destination.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Count newlines | 2 | `7` | `7 runs.csv` |
| Select fields | 3 | `band,minutes` | `blue,7` |
| Slide a window | 2 | `C,blue,7` | `A,red,3` |
| Repair spacing | 4 | `8!` | `1!` |
| Save an intermediate stream | 2 | `3` | `blue,gold,red` |
| Separate channels | 3 | `start` | `1` |

## Match by position

With two filenames `paste` places corresponding rows side by side and inserts a tab by default. If one source ends early the remaining rows get an empty field. Sorting just one input beforehand can silently associate the wrong observations. Whenever you pair streams, check where their first records come from and whether either stream has lost a blank line.

> [!check] Check yourself
> Why does a missing file message normally bypass a line counter? Explain what would happen if you merged the two streams just before the pipe.

## Diagnose a short report

Suppose your input contains three numbered rows but the last one has no newline. The line counter reports two. A colleague suggests adding one to every result. That would overcount a correctly terminated stream. Instead, inspect the producer and decide whether a final incomplete record counts. Consider how the result changes if you append a second file immediately after that fragment. The two records can merge into one line before any filter sees them.

## Practice plan

1. **Split a label.** Print just the first character of each of the last three bands.
2. **Exam pipeline.** Predict the printed lines including duplicates.
3. **Blank sample.** Remove ! and ? from signal and print its final three lines joined with commas, preserving repeated spaces.
4. **Compact schedule.** Print all dish letters in runs.csv as one slash-separated line in recording order without the header.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
printf 'one\ntwo' | wc -l
~~~
* 1
- 2
- 0
! Only the first word has a terminating newline.

? Predict stdout. A spaced slash separates output lines.
~~~bash
head -n 2 runs.csv | cut -d, -f1
~~~
- B / C
* dish / B
- dish / band
! The first two physical lines include the header. Their first fields are dish and B.

? Predict stdout using the lesson files.
~~~bash
tail -n 2 bands | head -n 1
~~~
- blue
- red
* gold
! The final pair is gold followed by blue. Head keeps gold.

? Predict stdout using the lesson files.
~~~bash
printf 'a   b' | tr -s ' '
~~~
* a b
- ab
- a   b
! Squeezing keeps one space from the run of three.

? Predict stdout using the lesson files.
~~~bash
printf 'a\nb\n' | paste -sd+
~~~
- a,b
* a+b
- ab
! Serial paste inserts the requested plus between consecutive records.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf x > a; printf y >> a; cat a
~~~
- y
- x / y
* xy
! The first write creates a one-byte file. Appending adds y immediately after x.

? What does wc with its line option count?
* Newline characters
- Nonempty records
- Visible rows including a final fragment
! A final unterminated fragment contributes no newline to the count.

@@ task
Print just the first character of each of the last three bands.

@@ hints
- Keep the suffix first.
- Use character positions.

@@ expected
r
g
b

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
tail -3 bands | cut -c1

@@ task2
Predict the printed lines including duplicates.

@@ hints2
- Collapse neighbors only.
- Then take the final pair.

@@ spec2
lang: bash

@@ code2
printf '%s\n' b b c b | uniq | tail -2

@@ expected2
c
b

@@ solution2
c
b

@@ task3
Remove ! and ? from signal and print its final three lines joined with commas, preserving repeated spaces.

@@ hints3
- Pass the data through tr.
- The first field will be empty.

@@ expected3
low  3,,HIGH    1

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
tr -d '!?' < signal | tail -3 | paste -sd,

@@ task4
Print all dish letters in runs.csv as one slash-separated line in recording order without the header.

@@ hints4
- Drop exactly one row.
- Use serial paste.

@@ expected4
B/C/A/D/E/F

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
tail -n +2 runs.csv | cut -d, -f1 | paste -sd/


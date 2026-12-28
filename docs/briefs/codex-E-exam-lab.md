# Brief E: Exam Lab (quiz bank, quizzes 1-5, midterm, final, flashcards)

You are Codex E. First read `docs/CONTRACT.md` completely (especially section 1, academic integrity), then
`source/text/SYLLABUS.txt` carefully (grading, schedule, outcomes), then all of `source/text/HW01..HW10.txt` to understand
**what skills the course assesses**. The syllabus says exams are closed-book and "most questions are derived from
homeworks and examples from class". So your job is the highest-value one: a large bank of **original** exam-style
questions testing the same skills in fresh scenarios (never the homework's own scenario, data or numbers).

## You own
`app/content/quizbank/*.md` and `app/content/exams/*.md` (and `app/content/flashcards/*.md`). Nothing else.

## Schedule to mirror (from the syllabus)
Quiz 1 end of week 3 (CLI, bash through week 3) - Quiz 2 week 5 (regex and early Stage 2) - Quiz 3 week 7 (C pointers, dynamic arrays) -
Quiz 4 week 11 (structs/linked lists, A*, threads) - Quiz 5 week 13 (MPI, web scraping) - **Midterm** week 9 (Stages 1-2) - **Final** (everything, weighted to Stage 3).
Exam weights: quizzes 25%, midterm 30%, final 30%.

## Question bank format
Same quiz syntax as lessons (`? question`, `- wrong`, `* right`, `! explanation`), with a tag line **immediately above** each `?`:
```
~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? What does this command print for the input below?
~~~bash
printf 'a1b22c333\n' | sed -E 's/[0-9]+/#/g'
~~~
- `a#b#c#`
* ...
! Explanation that teaches the rule and names the common trap.
```
Tag keys: `outcome` (1-13 as in the syllabus), `week` (1-14), `hw` (optional HW1..HW10 skill overlap), `type` in
`mcq | trace | bug | oneliner | memory | short | order`, `difficulty` 1-3, `time` seconds an exam taker should need.
For non-MCQ types use the exercise-kind formats from CONTRACT section 5 (`trace`, `short`, `order`) written as quiz entries:
`type=trace` questions have `= exact: <expected output>`; `type=oneliner` have `= regex: <pattern>` plus an `@@ solution` line used for the explanation.

Files: `quizbank/w01-cli.md`, `w02-pipelines.md`, `w03-bash.md`, `w04-regex.md`, `w05-gdb-binary.md`, `w06-pointers.md`, `w07-dynamic-arrays-fileio.md`,
`w08-argv-fileapi-sort.md`, `w09-linked-lists.md`, `w10-astar.md`, `w11-pthreads.md`, `w12-mpi.md`, `w13-14-scraping.md`, plus `mixed-hard.md`.

### Counts (minimum)
* **25+ questions per weekly file** (15+ for w13-14 and 40+ for `mixed-hard.md`), difficulty spread 30% / 45% / 25%.
* Types per weekly file: at least 6 `trace`, 4 `bug` (find the defect in a snippet), 4 `memory`/`short` (draw/compute an address or byte), 3 `oneliner` (where applicable), the rest `mcq`.
* Every course outcome (1-13) is covered by at least 20 questions across the bank. Add a coverage table to `docs/STATUS.md`.

## Exams
Self-contained files in `app/content/exams/`: `quiz-1.md` ... `quiz-5.md`, `midterm.md`, `final.md`, plus `midterm-b.md` and `final-b.md` (a second mock each).
Front matter: `id`, `title`, `minutes`, `closed_book: true`, `points`, `week`. Body: sections `@@ section <title> (<points> pts)` containing question
entries in the bank format. Quizzes: 12-15 questions / 20 minutes. Midterm: 30-35 questions / 90 minutes (the real one is 4:00-5:30 PM). Final: 45-50 questions / 150 minutes.
Mix: ~40% quick recall/MCQ, ~35% trace/memory, ~25% write-a-short-code or bug-finding. Provide an answer key and explanation for every question.
Balance coverage per the syllabus (midterm = Stages 1-2 only; final ~25% Stages 1-2, ~75% Stage 3 with the cumulative C and Linux basics).

## "Write code on paper" questions
The real exams are closed book, so also include short **handwritten-code** items (5-12 lines) such as "write the C loop that frees a jagged int ** array",
"write the sed command that ...", "write the struct and the function that inserts at the head of a list", each with a rubric (`@@ rubric`: points for each required element)
and a model answer. Model answers are for **original** tasks only (rule 1.5).

## Flashcards
`app/content/flashcards/<topic>.md`: `Q:` / `A:` pairs, 40+ cards per file for: linux-commands, bash-syntax, regex-and-sed-grep, gdb-commands, c-pointers-memory,
bit-tricks, file-api, linked-list-ops, astar-terms, pthreads-api, mpi-api, scraping-and-http. Prefer cards that test *reading and decoding* (e.g. `chmod 640` means?, `x/4xb &v` means?).

## Quality rules
* Every distractor must be plausible and teach something; explanations name the *specific misconception*.
* Verify any code you show by running it on this machine (bash, gcc, gdb, sed, grep). A wrong answer key is a defect.
* No two questions may test the same fact in the same way. No trivia that cannot be reasoned out.
* Do not use the homeworks' own datasets, sample outputs or wording.

## Definition of done
13 weekly bank files + mixed-hard, 5 quizzes, 2 midterms, 2 finals, 12 flashcard decks, coverage table in STATUS.md, HANDOFF entry appended.

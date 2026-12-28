# Manager Plan

## Goal
The most complete, interactive, gamified CS288 study course possible: every syllabus topic, every homework *skill*,
real sandboxed execution of bash/C/gdb/pthreads/MPI, rich visual widgets, and a closed-book exam lab, all
offline and local.

## Principle
**Interfaces first, then parallel work.** `docs/CONTRACT.md` fixes ids, formats, ownership and APIs, so five
content workers can write at the same time without touching the same file, while the platform catches up.

## Who does what

| Who | Owns | Output |
|---|---|---|
| **Claude (manager + platform)** | `app/` code, `course.json`, runners, sandbox, UI, verifier, integration, final QA | the engine, plus review of everything below |
| **Codex A** | Stage 1: Linux CLI, bash, regex | 13 lessons, ~55 exercises, fixtures |
| **Codex B** | Stage 2: gdb, binary data, pointers, dynamic arrays, argv/envp, file I/O, radix sort | 11 lessons, ~45 exercises, fixtures |
| **Codex C** | Stage 3: linked lists, A*, pthreads, MPI, web scraping, capstone | 10 lessons, ~45 exercises, mock site |
| **Codex D** | Interactive widgets (14) and their scene data | `public/js/widgets/*.js`, `content/scenes/*.json` |
| **Codex E** | Quiz bank, quizzes 1-5, midterm, final, flashcards | `content/quizbank/`, `content/exams/` |

## Curriculum shape (matches the syllabus weeks)
Stage 0 *C Bootcamp* (existing 22 lessons + 30 LeetCode problems, kept as an optional prerequisite zone)
-> Stage 1 (weeks 1-4) -> Stage 2 (weeks 5-8) -> Midterm lab -> Stage 3 (weeks 9-14) -> Capstone -> Final lab.

## Platform milestones (Claude)
* **M1 (first)**: content loader for the new front matter, zones and kinds; `lint-content.js`; widget host and
  `~~~widget` fences; sandboxed `bash`/`shell` runner (bubblewrap) with fixtures; the `shell` and `bash` exercise
  kinds; HW-style practice badge. Unblocks Codex A and D.
* **M2**: `c-prog` kind (fixtures, args, stdin, binary-file checks), pthread flags, `mpi:N` runner, valgrind;
  `gdb` kind and the gdb transcript fence; `short`, `trace`, `order` kinds. Unblocks B and C verification.
* **M3**: mock website server for scraping; exam mode (timer, closed-book, no hints, score report by outcome);
  spaced-repetition review across the whole bank; outcome-progress dashboard (13 course outcomes).
* **M4**: full verifier run, cross-lesson links, polish, light/dark and mobile QA, README.

## Integration protocol
1. Codex writes content immediately (does not wait for M1/M2); the contract defines the formats.
2. Claude reviews each handoff (`docs/HANDOFF.md`), runs `lint-content.js` and `verify.js`, fixes platform gaps
   or sends precise change requests back through `docs/QUESTIONS.md`.
3. Nothing ships to the learner until its verifier is green: reference solution passes, starter fails.
4. Academic-integrity review is a gate: Claude spot-checks every `hw:`-tagged exercise against `source/text/HWxx.txt`
   to confirm it is an original variant (different scenario, data and wording) and not the assignment.

## Definition of done
All 56 lessons written and verified, 14 widgets working in both themes, five quizzes + midterm + final mocks,
the 13 outcomes tracked, the whole thing running offline with one command.

# CS288 Interactive Course: Shared Contract

Everyone working in this repo (Claude = manager/platform, Codex sessions A-E = content and widgets) follows this
file. If this file and a brief disagree, this file wins. If something here is unclear or impossible, write the
question in `docs/QUESTIONS.md` (append, do not edit others' entries) and make the most reasonable choice.

## 0. What we are building

An interactive, gamified web course for NJIT **CS288: Intensive Programming in Linux (Fall 2026)**, built on the
finished C-Quest platform that already lives in `app/` (a copy of `../c-basics`). It runs locally
(`node app/server.js`), compiles and runs real code in a sandbox, and teaches everything in the syllabus:
Linux CLI, bash scripting, regex (grep/sed), GDB, binary representation, pointers and dynamic arrays,
argv/envp/getopt, file I/O, linked lists, A* search, pthreads, MPI, web scraping, plus exam practice.

Read first, in this order: `source/text/SYLLABUS.txt`, `source/text/HW01..HW10.txt`, `source/text/HANDOUT_strtok.txt`,
then `app/README.md` and 3 lessons in `app/content/lessons/` (for tone and format), then this file.

## 1. ACADEMIC INTEGRITY RULES (hard, non-negotiable)

The syllabus forbids AI-assisted homework completion, and it says exams are drawn from homework and class examples.
This product is a **study tool**, not a homework solver. Therefore:

1. **Never write a solution, partial solution, or "reference answer" to any actual HW1..HW10 problem as stated.**
2. **Never copy** HW text, sample output, data files or provided code (`source/` is private reference only).
3. For each homework topic, build **concept lessons + original practice**: same skill, **different scenario,
   different data, different numbers, different wording**. Example: HW2's guessing game becomes a "higher/lower
   with 5 tries over 1..20 and a score" exercise. HW1's employees.txt becomes your own `inventory.csv`.
4. Exercises may exercise the *same techniques* a homework needs (that is the point), but a learner must never be
   able to paste a reference solution into a graded submission and have it pass. If a variant is still too close
   to the original (same task, cosmetic renaming), change it more.
5. Reference solutions exist only for **our original exercises**. Mark homework-aligned exercises in front matter
   with `hw: HW4` so the UI can show an "HW-style practice (not the assignment)" badge.
6. Do not put anything from `source/` into any file under `app/`. Do not publish `source/`.

## 2. Repository layout and ownership (disjoint, so nobody edits the same file)

```
source/                      PRIVATE reference. Read-only for everyone.
docs/                        CONTRACT.md (this), MANAGER_PLAN.md, briefs/, PROMPTS.md, QUESTIONS.md, STATUS.md
app/                         the platform                                   OWNER: Claude
  server.js, lib/, tools/, public/js/*.js, public/css/                       OWNER: Claude
  content/course.json                                                        OWNER: Claude
  content/lessons/s1-*.md     content/fixtures/s1-*/                         OWNER: Codex A
  content/lessons/s2-*.md     content/fixtures/s2-*/                         OWNER: Codex B
  content/lessons/s3-*.md     content/fixtures/s3-*/   (+ cap-*.md)          OWNER: Codex C
  public/js/widgets/*.js      content/scenes/*.json                          OWNER: Codex D
  content/quizbank/*.md       content/exams/*.md                             OWNER: Codex E
  content/lessons/ (the 22 existing C lessons) and content/problems/         FROZEN ("C Bootcamp"); do not edit
```

Rules: only create/edit files you own. Never rename another owner's files. Lesson ids are `<zone>-<slug>`
and the table in section 3 is fixed. Need a new lesson id? Ask in `docs/QUESTIONS.md`.
Update `docs/STATUS.md` (your own section only) each time you finish a lesson: id, exercise count, verified yes/no.

## 3. Curriculum map (fixed ids; one lesson file each)

`outcomes` = the 13 course outcomes numbered as in the syllabus. `HW` = which homework's *skills* the lesson
supports (see rule 1: skills, never the assignment itself).

### Track A, Stage 1 (weeks 1-4), zone `s1`
| id | week | outcomes | HW skills |
|---|---|---|---|
| s1-cli-navigation | 1 | 1 | |
| s1-cli-permissions | 1 | 1 | HW1 |
| s1-cli-pipes-filters | 1-2 | 1 | HW1 |
| s1-cli-pipelines-advanced | 2 | 1 | HW1 |
| s1-bash-basics | 2 | 2 | HW2 |
| s1-bash-control-flow | 3 | 2 | HW2 |
| s1-bash-args-arrays | 3 | 2 | HW2, HW3 |
| s1-bash-files-dirs | 3 | 2, 10 | HW2, HW3 |
| s1-bash-tree-traversal | 3-4 | 2, 10 | HW3, HW4 |
| s1-regex-fundamentals | 4 | 3 | HW4 |
| s1-grep | 4 | 3 | HW4 |
| s1-sed | 4 | 3 | HW4 |
| s1-regex-extraction-scripts | 4 | 2, 3 | HW4 |

### Track B, Stage 2 (weeks 5-8), zone `s2`
| id | week | outcomes | HW skills |
|---|---|---|---|
| s2-gdb-tutorial | 5 | 4 | HW5 |
| s2-binary-representation | 5 | 5 | HW5 |
| s2-bitwise-operations | 5 | 5 | |
| s2-pointers-addresses | 6 | 7 | HW6 |
| s2-pointer-to-pointer | 7 | 7 | HW6 |
| s2-dynamic-2d-arrays | 7 | 7 | HW6 |
| s2-file-io | 7 | 10 | HW5 |
| s2-matrix-and-sparse | 7 | 7 | HW5 |
| s2-argv-envp-getopt | 8 | 7 | HW6, HW7 |
| s2-linux-file-api | 8 | 10 | |
| s2-radix-count-sort | 8 | 6 | HW10 |

### Track C, Stage 3 (weeks 9-14) and capstone, zones `s3` and `cap`
| id | week | outcomes | HW skills |
|---|---|---|---|
| s3-structs-linked-lists | 9 | 8 | HW7 |
| s3-state-space-search | 10 | 9 | HW8 |
| s3-astar-15-puzzle | 10 | 9 | HW8 |
| s3-pthreads-basics | 11 | 11 | HW9 |
| s3-pthreads-synchronization | 11 | 11 | HW9, HW10 |
| s3-mpi-basics | 12 | 12 | HW10 |
| s3-mpi-collectives-patterns | 12 | 12 | HW10 |
| s3-web-scraping-fundamentals | 13 | 13 | |
| s3-web-scraping-in-practice | 14 | 13 | |
| cap-top-stocks | 14 | 2, 11, 12, 13 | syllabus course description |

### Track D: widgets (section 6). Track E: exam bank (brief E).

## 4. Lesson file format

Same `@@ section` format as `app/content/lessons/*.md` (study 3 of them). CS288 additions to the front matter:

```
---
id: s1-cli-permissions
title: Permissions & Ownership
zone: s1
order: 2                 # sort order inside the zone (new)
week: 1                  # syllabus week (new)
outcomes: 1              # comma list of course outcome numbers (new)
hw: HW1                  # optional: skills overlap with this homework (new; shows an "HW-style practice" badge)
emoji: 🔐
minutes: 30
summary: One sentence.
challenge: shell         # exercise 1 kind; challengeTitle, challenge2, challengeTitle2 ... up to 6 exercises
challengeTitle: Read the long listing
---
```

Every lesson MUST have: a `@@ body` with live content, a `@@ quiz` of 6+ questions, **3 to 6 exercises** ordered
warm-up -> main -> stretch, `@@ hints` for every exercise, and a reference `@@ solution` for every exercise
(solutions only for our original exercises, rule 1.5). Lessons are long and rich (800-2000 words of body), with
trace tables, ASCII diagrams, "common mistake" and "check yourself" callouts, `~~~c run` or `~~~bash run`
live blocks, and `~~~widget` blocks (section 6) wherever a visual helps.

Markdown callout types: `recall`, `tip`, `warn`, `mistake`, `fun`, `note`, `quest`, `leet`, `check`, plus new:
`exam` (what an exam question on this looks like), `linux` (a real-world sysadmin/DevOps use).

### Live blocks
* `~~~c run [stdin="..."] [args="a b"] [flags="-pthread"] [fixture=<name>] [runner=mpi:4|valgrind]` : editable C. Plain blocks use the fast host compiler; adding `args`, `flags`, `fixture` or `runner` moves the block into the sandbox (files, arguments, `mpirun`, valgrind)
* `~~~bash run [stdin="..."] [args="a b"] [fixture=<name>] [net=mock]` : editable bash script, runs sandboxed in a copy of `app/content/fixtures/<name>/`
* `~~~shell run [fixture=<name>] [net=mock]` : an interactive one-line shell prompt (one command per Run)
* `net=mock` (also `net: mock` in a `shell`/`bash`/`trace` `@@ spec`, or per case) starts the practice website **inside the sandbox** for that run: `http://mock.local:8080/...`, answering from `content/fixtures/s3-mock-site/routes.json` with fixed headers and a fixed `Date`. It supports GET and HEAD, `ETag`/`If-None-Match` (304), redirects and `/robots.txt` at the origin root. The real internet stays unreachable. Give such exercises their own fixture that does **not** contain the site files, so the data can only be learned over HTTP.
* `~~~gdb run` : real gdb in batch mode. The body is the C source (compiled `-g -O0` as `main.c`), then a line `--- gdb`, then one gdb command per line (default: `break main`, `run`, `next`, `info locals`). The learner can edit both parts. Output is a faithful transcript with source lines; ASLR is off so addresses are the same every run. `shell`, `python`, `source`, `file` and similar commands are refused. Avoid answers that depend on **stack** addresses (environment-dependent); globals, code addresses (PIE base 0x555555554000), values, bytes and frames are stable.
* any block may add `broken` (a demo that is meant to fail; the verifier skips it)

## 5. Exercise kinds (the platform implements all of these; author content for them now)

Sections for exercise N use suffix N (`task`, `task2`...), exactly as in the existing lessons.
Every kind supports `task`, `hints`, `starter`, `solution`.

**`tests`, `io`**: unchanged (see existing lessons).

**`shell`** (HW1 style: one command line, compared to the expected output)
```
@@ spec          # key: value lines
fixture: inventory           # directory under app/content/fixtures/ ; copied fresh into the sandbox cwd
mode: stdout                 # stdout (default) | file:<name> (compare a file the command creates) | status
allow: ls cut sort uniq wc head tail tr paste    # optional whitelist of commands
forbid: awk sed find                              # optional blacklist
single-line: true            # reject multi-line answers
@@ expected      # exact expected stdout (trailing whitespace ignored)
```

**`bash`** (HW2/HW3 style: a script, run against several cases)
```
@@ cases         # cases separated by a line ====
args: ./data 3
stdin: yes\n7\n
fixture: tree1
--- stdout       # exact (default) ; use `--- stdout-regex` for a regex per line
Total files: 6
--- files        # filesystem state after the run: `path: content` or `path: <absent>` or `path: <exists>`
data/empty.txt: <absent>
====
...
@@ spec
forbid: find sort           # commands the script must not use (HW3 forbids find, sort, grep, sed, awk)
timeout: 5
seed-random: 42             # makes $RANDOM deterministic for scripted cases
```

**`c-prog`** (HW5-10 style: a whole C program, compiled and run in the sandbox)
```
@@ spec
fixture: matrices           # files copied into the sandbox cwd (fresh for every case)
flags: -pthread -lm         # extra gcc flags. Allowed: -pthread -lm -O0..3 -g -std=gnu11 -W... -D... -fsanitize=address|undefined|thread
runner: native              # native | mpi:4 (mpicc + mpirun --oversubscribe -np 4) | valgrind (leaks and memory errors fail the case)
timeout: 5                  # seconds per case (defaults: 5 native, 12 mpi, 15 valgrind)
sanitize: true              # optional: build native programs with ASan+UBSan
forbid: qsort strtok        # optional: C functions the program must not call (comments and strings are ignored)
require: fread fwrite       # optional: C functions it must call
check: |                    # optional bash snippet run in the same sandbox AFTER the program (cwd = the work dir); exit 0 = pass
  sort -c -n out.txt
@@ cases                    # same format as bash cases, separated by ====
name: two numbers
args: 3 4
stdin: 5\n6\n
--- stdout                  # exact (or --- stdout-regex)
7
--- files                   # text files the program leaves behind:  path: content  |  path: <exists>  |  path: <absent>
out.txt: |
  1
  2
--- hexdump                 # binary files, hex bytes, spaces ignored:  path: 01 00 00 00 ff
out.bin: 01 00 00 00
status: 0                   # expected exit status (default 0; a crash or a timeout always fails)
```
The compiler runs as `gcc -std=gnu11 -O0 -g -Wall -Wextra` on a file called `main.c`; the learner sees diagnostics with that name and warnings
do not fail the exercise. For `runner: mpi:N` write MPI programs normally (rank 0 prints the result; other ranks' output order is not deterministic,
so grade rank 0's line or use `check:` with `sort`). Starter code must compile.

**`gdb`**: a guided debugging exercise. `@@ program` holds a C source compiled with `-g -O0`; `@@ questions` is a list of typed questions;
the learner explores with a batch-mode gdb box (real gdb, commands one per line) and types answers.
```
@@ spec
verify-gdb: break 6; run; x/4xb &v; p gv    # OPTIONAL but recommended: commands a solver would use. tools/verify.js runs them and
                                            # requires every answer below to appear in the REAL gdb transcript (wrong answers get caught)
commands: break main; run; next             # optional: pre-filled commands in the box (default: break main, run, next, info locals)
@@ questions
? What does `x/4xb &value` print for the first byte?
= exact: 0x78                # or  = regex: ^0x78$     or  = number: 3.14 +- 0.01      (several = lines: any one may match)
! shown after a correct answer (explanation)
```

**`short`**: typed answers. Either one question (`@@ task` is the question, `@@ answer` holds `= exact|regex|number:` lines) or several
parts in `@@ questions` (same syntax as above). Answers are checked in the browser: `exact` ignores extra spaces and blank lines but
**not case**; `regex` is `^...$`-style or `/pattern/i`; `number` takes the first number in the reply (decimal, `1e3`, `0x78`) within a tolerance.
**`trace`**: show `@@ code` (C), the learner types the exact output. Put the expected output in `@@ expected` (compared line by line, spaces
collapsed) or use `@@ answer` lines. **tools/verify.js compiles and runs the code in the sandbox and checks `expected` against the real output**, so
hand-computed mistakes cannot ship. After solving, the learner can run the code. Great for exam prep.
`@@ spec` may set `lang: bash` (a script) or `lang: shell` (a command line) to trace shell code instead of C, plus optional `fixture:`, `args:`,
`stdin:` (and `flags:`/`runner:` for C); the verifier and the "run it yourself" panel then execute it in the sandbox the same way.
**`order`**: drag lines into the right order (`@@ lines` holds them in the correct order; the UI shuffles). Optional `verify: c` or `verify: bash`
in `@@ spec` makes the verifier compile or syntax-check the joined lines. Identical lines are interchangeable.

Keep every exercise **deterministic** (no wall-clock timing, no unseeded randomness, no network except the local
mock server in section 7).

## 6. Widgets (Track D builds; A/B/C/E embed)

Embed in a lesson body:  `~~~widget memory-scene scene=ptr-basic` (key=value options follow the name).
Each widget is one ES module `app/public/js/widgets/<name>.js`:

```js
// default export: mount(el, props, api) -> optional cleanup function
export default function mount(el, props, api) { ... }
// el      : an empty <div class="widget"> to render into (no iframe)
// props   : { name, scene?: parsed JSON of app/content/scenes/<scene>.json, ...key=value options }
// api.run : async ({kind: 'c'|'bash'|'shell'|'mpi', code, args, stdin, fixture, flags}) => result  (server runner)
// api.theme(): 'light' | 'dark' ; api.onTheme(fn) ; api.award(xp, reason) once per widget completion
```
Rules: vanilla JS, zero dependencies, no network/CDN, light+dark via the CSS variables in `app/public/css/app.css`
(`--surface`, `--text`, `--accent`, `--good`, `--bad`, ...), responsive down to 360px, keyboard accessible,
works with `prefers-reduced-motion`. Scenes are hand-authored JSON (do not parse C).

## 7. Sandbox and fixtures

Learner code runs under bubblewrap (read-only root, writable tmpfs cwd, no network). Fixture directories live in
`app/content/fixtures/<name>/` (create files with a `build.sh` if they need to be generated; keep fixtures small
and deterministic). Web-scraping lessons use a **local mock website** the platform serves at
`http://127.0.0.1:<port>/mock/...`; Track C specifies the pages it needs in `app/content/fixtures/s3-mock-site/`
(plain HTML files plus a `routes.json`). Never require the public internet.

## 8. Quality bar and verification

* Original, accurate, and executable: every `solution` must pass its own tests; every `starter` must compile but
  not pass. Run `node app/tools/verify.js <id>` (the platform owner is extending it for the new kinds; until a
  kind is supported it is validated syntactically by `node app/tools/lint-content.js`).
* Tone: friendly, precise, concrete. Assume a student who knows basic C and has seen Linux briefly. Explain
  *why*, show the failure mode, show real output. Prefer many small runnable examples over walls of text.
* Exercises per lesson 3-6, with at least one that has a **realistic twist** (edge case, big input, forbidden
  command) and at least one **"exam-style" question** (trace the output / find the bug / write the one-liner).
* Quizzes: 6-8 questions, including at least two **code-reading** questions and one common misconception.
* No emojis in code. Emojis only as lesson/zone icons and in callout titles. No em dashes in prose.
* Accessibility and honesty: if you are not sure a command behaves the same on GNU/Linux (Ubuntu 24.04), test it.
  Everything is verified on **Ubuntu 24.04, bash 5.2, GNU coreutils/sed/grep, gcc 13, gdb 15, OpenMPI**.

## 9. How work is handed back

1. Work only in your owned paths. 2. Update your section of `docs/STATUS.md`.
3. When a batch is done, append to `docs/HANDOFF.md`: files added, anything the platform must support, open questions.
4. Claude reviews, integrates, runs the full verifier, and reports to the user.

# CS288 Quest

A gamified, hands-on study course for **CS 288, Intensive Programming in Linux**. Everything runs on your own machine: shell commands, Bash scripts, C programs, gdb sessions, pthreads and MPI all execute for real inside a locked-down sandbox, and a practice website for the web-scraping lessons lives inside that sandbox too.

The course follows the syllabus: three stages over 14 weeks and the 13 course outcomes, with a closed-book Exam Lab for the quizzes, midterm and final.

> **Academic integrity.** This is a study aid built from the *skills* the course assesses. It deliberately contains no solutions or partial solutions to the graded homework and none of the homework text, data or sample output. Every exercise is an original scenario. The syllabus prohibits AI tools for homework and prohibits sharing code, so keep it that way: use this to learn the skills, then do your own assignments.

## Run it

```bash
node server.js          # needs Node 18+, bubblewrap (bwrap), gcc, gdb
# open http://localhost:3000
```

No `npm install`, no build step. If port 3000 is busy set `PORT=4000`. The server only listens on `127.0.0.1` and refuses requests with a foreign `Host` or `Origin`.

Needed for everything to work: `bash`, `gcc` (with sanitizers), `gdb`, `valgrind`, OpenMPI (`mpicc`, `mpirun`), `curl`, `python3` with `bs4` (only for verifying question keys), and unprivileged user namespaces so `bwrap` works. The home page shows a warning if the compiler is missing; `node tools/selftest.js` checks the rest.

## What is inside

| | |
|---|---|
| **Stages 1 to 3 and the capstone** | 36 lessons: Linux CLI, pipelines, Bash, regex, grep and sed; gdb, binary data, bitwise operations, pointers, dynamic 2D arrays, file I/O, argv and getopt, the Linux file API, radix and counting sort; structs and linked lists, state-space search, A\*, pthreads, MPI, HTTP with curl, web scraping; and a Top-100 Stocks capstone that combines them |
| **Every lesson** | live runnable examples, 14 interactive widgets (regex lab, bit inspector, memory scenes, gdb transcripts, thread timelines, MPI flows, A\* stepper and more), a quiz, and 4 to 6 graded exercises |
| **Exercise kinds** | `shell` and `bash` (graded in the sandbox with stdin, args, files and exit status), `c-prog` (compile, run, check stdout, files, hexdump, exit status, MPI ranks, pthreads, valgrind), `gdb` (a real batch session you can edit), `trace`, `short`, `order` |
| **Exam Lab** | 5 quizzes, a midterm and a final, each with a second mock where it matters, timed and closed-book with a question palette; a score report by section, question type and **course outcome**; handwritten items you grade against a rubric |
| **Practice by topic** | about 400 original exam-style questions, filtered by outcome, week, type and difficulty, with the questions you missed asked first |
| **Flashcards** | 12 decks (480 cards) with spaced repetition: Again, Hard, Good and Easy move cards between review boxes |
| **Outcomes dashboard** | mastery for each of the 13 course outcomes from lessons, practice and mock exams, a mock-exam average weighted like the syllabus, and what to drill next |
| **Daily Review**, **Playground**, **Gauntlet** | mixed daily questions; free-form C with sanitizers; the C Bootcamp and top-30 LeetCode problems for rebuilding rusty basics |
| **Game layer** | XP, ranks, streaks, a daily quest and achievements |

Progress lives in your browser's `localStorage`. Export and import a backup from the Badges page.

## How code runs

`lib/sandbox.js` wraps every run in **bubblewrap**: read-only root filesystem, private tmpfs home with a copy of the lesson's fixture, no network, its own PID namespace, a fake user `student` (uid 1000), fixed time zone, locale and file times, plus output, CPU, file-size and memory caps. C programs compile once into a read-only build folder and then each test case runs in a fresh sandbox.

* `shell` / `bash`: exact stdout, files and exit status; `forbid:` and `allow:` rules check which commands a solution uses.
* `c-prog`: runner `native`, `mpi:N` (real `mpirun`) or `valgrind`; `forbid:` / `require:` check which functions are called.
* `gdb`: a batch gdb session with ASLR off, so addresses are identical on every run.
* **Mock website**: a run with `net=mock` (or `net: mock` in an exercise) starts a tiny HTTP server *inside the sandbox* at `http://mock.local:8080`, with fixed responses from `content/fixtures/s3-mock-site/routes.json`. The real internet stays unreachable.

## Run it on a Raspberry Pi and reach it over Tailscale

On the Pi (which must be signed in to your tailnet):

```bash
git clone https://github.com/odiferr/CS-288.git
bash CS-288/deploy/pi-setup.sh          # add --verify to also re-check every exercise and answer key on the Pi's CPU
```

The script installs the dependencies, checks that the sandbox works on that kernel, runs the self-test, writes `~/.config/cs288/env` and starts a systemd service that comes back after a reboot. It prints the address, `http://<pi-name>:3000`, and a generated password (browsers ask for it once and remember it; the user name can be anything). To update later: `bash CS-288/deploy/update.sh`, which is `git pull` plus a restart.

How it is kept safe: the server listens on the **Tailscale address only** (`HOST=tailscale`), refuses to start off-loopback without a list of allowed host names (`CS288_ALLOWED_HOSTS`), and requires the password (`CS288_PASSWORD`). The code you run still executes inside the bubblewrap sandbox with no network. Do **not** put this behind `tailscale funnel`, which would publish it to the whole internet. If your tailnet includes devices shared from other people's accounts, add a Tailscale ACL that limits who can reach the Pi.

Settings (all optional environment variables): `HOST`, `PORT`, `CS288_ALLOWED_HOSTS`, `CS288_PASSWORD`, `CS288_TIME_SCALE` (multiplies every time limit; the installer uses 2 for a Pi).

A Pi is an ARM machine and some questions say "assume x86-64" (sizes, `char` signedness, gdb output, addresses). Run the installer with `--verify` once; any exercise whose real output differs on ARM will be reported.

## For authors

* Content lives in `content/` (lessons, fixtures, question bank, exams, flashcards, scenes). `docs/CONTRACT.md` is the format reference.
* Question bank and exam entries share one syntax: `~ outcome=3 week=4 type=trace difficulty=2 time=90` above a `? question`, then `- wrong`, `* right`, `! explanation`, or `= exact: ...` / `= regex: ...` / `= number: ...` for typed answers.
* Widgets are ES modules in `public/js/widgets/`; a lesson embeds one with `~~~widget name`.

## Checking the content

```bash
node tools/selftest.js     # the platform: sandbox, grading, gdb, MPI, mock website, study logic (about 90 checks)
node tools/lint-content.js # structure, tags, links, fixtures, widgets and the academic-integrity gate
node tools/verify.js       # runs every reference solution through the real grader and every live snippet
node tools/verify-bank.js  # runs the questions' code and checks the answer keys against the real output
```

The integrity gate fails the build if any content shares a 60-character line or a 12-word run with the private homework documents in `../source/text/`. `verify.js` proves each exercise is solvable and that its starter code does not already pass. `verify-bank.js` checks that "what does this print" answers match what the code really prints.

## Layout

```
server.js            static files, /api/content, /api/run, /api/grade, fixtures, scenes
lib/                 sandbox, grader, c-prog, gdb, mock-site, content loader
public/js/           the single-page app (vanilla ES modules, no framework)
public/js/views/     home, lesson, problems, exams (Exam Lab), study (practice, flashcards, outcomes)
public/js/study.js   scoring, question statistics, outcome mastery and the flashcard scheduler
content/             everything a learner sees
tools/               selftest, lint, verify, verify-bank
```

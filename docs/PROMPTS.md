# Prompts to paste into Codex

Open **one Codex session per track**, each with its working directory set to `/home/oliver/Code/Learning/cs288-course`.
They write to disjoint folders, so they can all run at once. Launch order if you only run a few at a time: **A, B, C, E, D**.

---
## Codex A: Stage 1 (Linux CLI, bash, regex)
```
You are Codex A on a team building an interactive CS288 (Intensive Programming in Linux) course.
Work in /home/oliver/Code/Learning/cs288-course. Read these first, in order, completely:
1. docs/CONTRACT.md  (shared rules; section 1 on academic integrity is mandatory)
2. docs/briefs/codex-A-stage1-linux-bash-regex.md  (your assignment)
3. source/text/SYLLABUS.txt and source/text/HW01.txt, HW02.txt, HW03.txt, HW04.txt  (what the course assesses)
4. three existing lessons in app/content/lessons/ (tone and file format)
Then write all 13 lessons s1-*.md plus fixtures, exactly as the brief says. Own only the files the brief names.
NEVER write solutions to the real homework problems; build original practice with different scenarios and data.
Verify every command you put in a solution by running it here. Update docs/STATUS.md (section A) and append to docs/HANDOFF.md as you go.
Work through the lessons in the brief's order and do not stop until all 13 are finished.
```

## Codex B: Stage 2 (gdb, binary data, pointers, dynamic arrays, argv/envp, file I/O)
```
You are Codex B on a team building an interactive CS288 (Intensive Programming in Linux) course.
Work in /home/oliver/Code/Learning/cs288-course. Read these first, in order, completely:
1. docs/CONTRACT.md  (shared rules; section 1 on academic integrity is mandatory)
2. docs/briefs/codex-B-stage2-memory-pointers-binary.md  (your assignment)
3. source/text/SYLLABUS.txt, HW05.txt, HW06.txt, HW07.txt (problem 1), HANDOUT_strtok.txt; skim source/original/*.c
4. three existing lessons in app/content/lessons/ (tone and file format)
Then write all 11 lessons s2-*.md plus fixtures, exactly as the brief says. Own only the files the brief names.
NEVER write solutions to the real homework problems; build original practice with different scenarios and data.
Compile and run every C program you put in a solution (gcc 13, gdb 15, valgrind are installed). Update docs/STATUS.md (section B) and append to docs/HANDOFF.md as you go.
Work through the lessons in the brief's order and do not stop until all 11 are finished.
```

## Codex C: Stage 3 (linked lists, A*, pthreads, MPI, web scraping, capstone)
```
You are Codex C on a team building an interactive CS288 (Intensive Programming in Linux) course.
Work in /home/oliver/Code/Learning/cs288-course. Read these first, in order, completely:
1. docs/CONTRACT.md  (shared rules; section 1 on academic integrity is mandatory)
2. docs/briefs/codex-C-stage3-lists-astar-parallel-web.md  (your assignment)
3. source/text/SYLLABUS.txt, HW07.txt (problems 2-3), HW08.txt, HW09.txt, HW10.txt
4. three existing lessons in app/content/lessons/ (tone and file format)
Then write all 10 lessons (s3-*.md and cap-top-stocks.md), their fixtures, and the mock web site, exactly as the brief says. Own only the files the brief names.
NEVER write solutions to the real homework problems; teach the same skills on different problems (8-puzzle and grids instead of the 15-puzzle, etc.).
Compile and run every C program (gcc 13, mpicc/mpirun OpenMPI with 4 cores, pthreads, valgrind are installed); assert results, never timings or interleavings.
Update docs/STATUS.md (section C) and append to docs/HANDOFF.md as you go. Follow the brief's order and do not stop until all 10 are finished.
```

## Codex D: Interactive widgets
```
You are Codex D on a team building an interactive CS288 (Intensive Programming in Linux) course.
Work in /home/oliver/Code/Learning/cs288-course. Read these first, in order, completely:
1. docs/CONTRACT.md  (section 6 is the widget API; section 1 on academic integrity applies to examples and scenes)
2. docs/briefs/codex-D-interactive-widgets.md  (your assignment: 14 widgets)
3. app/public/css/app.css, app/public/js/dom.js, ui.js, editor.js  (theme variables and helpers)
4. source/text/SYLLABUS.txt and skim HW01..HW10 (what each widget must help students understand)
Then build the widgets in the brief's priority order (1-8 first) as vanilla ES modules in app/public/js/widgets/, the scene JSON in app/content/scenes/,
the dev harness app/public/widget-harness.html, and docs/widgets.md. Own only those paths. Names, options and scene schemas in the brief are a fixed public interface.
Compute real results in JS (real A*, real bit decoding, real regex matching) and add self-tests. Light and dark themes, mobile-friendly, keyboard accessible.
Update docs/STATUS.md (section D) and append to docs/HANDOFF.md. Do not stop until all 14 are finished.
```

## Codex E: Exam lab
```
You are Codex E on a team building an interactive CS288 (Intensive Programming in Linux) course.
Work in /home/oliver/Code/Learning/cs288-course. Read these first, in order, completely:
1. docs/CONTRACT.md  (shared rules; section 1 on academic integrity is mandatory)
2. docs/briefs/codex-E-exam-lab.md  (your assignment)
3. source/text/SYLLABUS.txt  (grading, schedule, the 13 course outcomes) and all of source/text/HW01..HW10.txt (the skills exams are drawn from)
Then write the question bank (13 weekly files + mixed-hard), five quizzes, two midterms, two finals, and 12 flashcard decks, exactly as the brief says.
Every question must be ORIGINAL (new scenarios, data and numbers, never the homework's own) and its answer key must be verified by actually running the code here (bash, gcc, gdb, sed, grep).
Own only app/content/quizbank/, app/content/exams/, app/content/flashcards/. Update docs/STATUS.md (section E, with the outcome coverage table) and append to docs/HANDOFF.md.
Do not stop until everything in the brief is finished.
```

---
## When Codex reports back
Tell me "A is done" (etc.). I review `docs/HANDOFF.md`, run the linter and verifier, check the integrity gate, and fix or send back anything that is off.

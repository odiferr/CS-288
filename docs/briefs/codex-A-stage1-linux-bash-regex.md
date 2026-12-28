# Brief A: Stage 1, Linux CLI, Bash, Regex (weeks 1-4)

You are Codex A. First read `docs/CONTRACT.md` completely (especially section 1, academic integrity), then
`source/text/SYLLABUS.txt`, `source/text/HW01.txt`..`HW04.txt`, and skim `source/fixtures/cli_test_dir/` to see the
*shape* of realistic data. Study three lessons in `app/content/lessons/` for tone and format.

## You own
`app/content/lessons/s1-*.md` and `app/content/fixtures/s1-*/` (13 lessons, ids in CONTRACT section 3).
Exercise kinds you will use mostly: `shell`, `bash`, plus `short`, `trace`, `order` (CONTRACT section 5).
Embed widgets by name only (Track D builds them): `pipeline-stepper`, `perm-calc`, `regex-lab`, `tree-walk`.

## What the homework tests (skills to teach; never reproduce the assignments)

* **HW1 (command line)**: chmod in octal, reading `ls -l`, normalising columns with `tr -s` and `cut`, windows of
  a file with `head | tail`, `wc -l < file` vs `wc -l file`, `cut` with delimiters and ranges, multi-key `sort`,
  `uniq -c/-d/-u`, counting distinct values, `tr` for case/punctuation cleanup with input redirection, `paste`,
  `$?`, `&&` `||` `;`, copy-and-report patterns.
* **HW2 (bash basics)**: interactive scripts with `read`, `$RANDOM` and `$(( ))`, `while` and nested loops,
  counters and resetting state, input validation, file tests (`-e -f -d -s`), `sort | uniq -c | sort`, parsing
  `ls -l` with `cut`, integer averages.
* **HW3 (args, arrays, traversal)**: `$@ $# shift`, arrays, hand-written bubble/insertion sort in bash,
  recursive DFS and queue-based BFS over directories using `ls` and tests (NO `find`), `basename`,
  duplicate detection with arrays, confirm-before-delete prompts.
* **HW4 (regex)**: `grep -E -o -v -c -i -n`, `sed -n 's///p'`, address ranges, capture groups and backreferences,
  extracting emails and dates (several formats) from messy text and directory trees.

## Lessons: required content beyond the basics
* `s1-cli-navigation`: filesystem hierarchy, absolute/relative paths, globbing, quoting, `man`/`--help`, `find`/`locate`/`which`/`whereis`.
* `s1-cli-permissions`: rwx triplets, octal, `chmod` symbolic and numeric, `umask`, `chown`, reading `ls -l`; directory permission surprises.
* `s1-cli-pipes-filters`: stdin/stdout/stderr, `>`, `>>`, `<`, `2>`, `2>&1`, `|`, `tee`, `cut tr head tail wc sort uniq paste`.
* `s1-cli-pipelines-advanced`: multi-key sort, `uniq` family, `paste`, process of building a pipeline one stage at a time,
  exit statuses, `&& || ;`, command substitution.
* `s1-bash-basics`: variables, quoting rules, expansions (parameter, arithmetic, command, brace, tilde),
  environment variables, `read`, `$RANDOM`, `echo`/`printf`.
* `s1-bash-control-flow`: `test`, `[ ]` vs `[[ ]]`, `if/elif`, `case`, `while`, `until`, `for` (list and C-style), `break/continue`, functions.
* `s1-bash-args-arrays`: positional parameters, `$@ vs $*`, `shift`, indexed arrays, associative arrays, `getopts` (bonus), exit codes, usage messages.
* `s1-bash-files-dirs`: file tests, reading files line by line (`while read`), parsing `ls -l`, `cd`, arithmetic on sizes, summaries.
* `s1-bash-tree-traversal`: tree model of a directory, **recursive DFS**, **queue-based BFS**, why `find` is forbidden here, handling empty dirs and symlinks, counting and deleting.
* `s1-regex-fundamentals`: literals, `.`, classes, anchors, quantifiers, alternation, groups, backreferences, BRE vs ERE, greedy matching, escaping.
* `s1-grep`, `s1-sed`: every common option, with realistic text (logs, CSV, dictionaries, config files). `sed`: `s`, flags `g p I`, `-n`, `-E`, `-i`, addresses and ranges, `d`, `y`, `&`, `\1`.
* `s1-regex-extraction-scripts`: end-to-end bash scripts that walk a tree and extract unique sorted emails/dates using only `grep`/`sed`.

## Exercise guidance
* 4-6 exercises per lesson. Warm-up (single command) -> several scenario tasks -> a stretch task combining ideas.
* `shell` exercises are one command line with **exact** expected output. Design the fixtures so wrong-but-plausible
  answers produce visibly different output (e.g. include ties, blank lines, repeated spaces, header rows).
* `bash` exercises need 3-6 deterministic cases each (args, stdin, fixture, expected stdout and resulting files).
  Include edge cases (empty directory, missing argument, invalid input).
* Include **trap exercises** the exam loves: "what does this pipeline print?" (`trace`), "why does this script
  print nothing?" (`short`), "order these commands to make it work" (`order`).
* Variants of homework skills: invent your own domains (a pizza-shop order log, a library catalogue, a server
  access log, a git-style changelog, a chemistry element table). Do not reuse employees/logins/courses/scores.

## Fixtures
Create small deterministic fixtures under `app/content/fixtures/s1-<name>/` (directories of text, tsv, csv, log files,
and nested directory trees for traversal). If a tree needs empty files or special names, add a `build.sh` there.

## Definition of done for your track
13 lessons, each with 800+ words of body, 6+ quiz questions, 4-6 exercises, hints and solutions;
all fixtures present; `docs/STATUS.md` section A updated; `docs/HANDOFF.md` entry appended.
Work in this order: cli-navigation -> cli-permissions -> cli-pipes-filters -> cli-pipelines-advanced -> bash-basics ->
bash-control-flow -> bash-args-arrays -> bash-files-dirs -> bash-tree-traversal -> regex-fundamentals -> grep -> sed -> extraction scripts.

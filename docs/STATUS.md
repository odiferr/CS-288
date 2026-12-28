# Status (each owner edits ONLY their own section)

## Platform (Claude)
- [x] M1 loader + widget host + sandboxed bash/shell runner (selftest 19/19, lint clean, browser-verified: map, run blocks, Files, widget placeholder, shell+bash grading, light/dark/mobile)
- [x] M2 c-prog (+mpi, valgrind, check scripts, hexdump), gdb (real batch gdb, `~~~gdb run`), short/trace/order kinds, typed-answer quizzes; trace also supports `lang: bash|shell`. selftest 50/50, browser-verified. Formats: docs/CONTRACT.md section 5
- [x] M3 mock website inside the sandbox (`net=mock`, selftested incl. isolation), Exam Lab (timed closed-book exams, palette, score by section / type / outcome, rubric self-grading), practice by topic, spaced-repetition flashcards, 13-outcome dashboard with mock-exam projection, Daily Review from the bank. Also: `tools/verify-bank.js` checks every answer key against real output; grader fix so bash arithmetic and `[[ a && b ]]` are not read as commands. selftest 87/87, verify 242/242
- [x] M4 README rewritten for CS288 Quest, full verify + lint + selftest + verify-bank green, browser QA of every new page in light, dark and mobile
- [ ] M4 left for the human: read a few exam questions cold (the keys are machine-checked, the pedagogy is not), spot-check the `hw:` practice items against your own homework, decide what to do with the inherited `app/.git`

## A (Stage 1)
| lesson id | exercises | verified |
|---|---|---|
| s1-cli-navigation | 4 | yes |
| s1-cli-permissions | 4 | yes |
| s1-cli-pipes-filters | 4 | yes |
| s1-cli-pipelines-advanced | 4 | yes |
| s1-bash-basics | 4 | yes |
| s1-bash-control-flow | 4 | yes |
| s1-bash-args-arrays | 4 | yes |
| s1-bash-files-dirs | 4 | yes |
| s1-bash-tree-traversal | 4 | yes |
| s1-regex-fundamentals | 4 | yes |
| s1-grep | 4 | yes |
| s1-sed | 4 | yes |
| s1-regex-extraction-scripts | 4 | yes |

## B (Stage 2)
| lesson id | exercises | verified |
|---|---|---|
| s2-gdb-tutorial | 4 | yes |
| s2-binary-representation | 4 | yes |
| s2-bitwise-operations | 4 | yes |
| s2-pointers-addresses | 4 | yes |
| s2-pointer-to-pointer | 4 | yes |
| s2-dynamic-2d-arrays | 4 | yes |
| s2-file-io | 4 | yes |
| s2-matrix-and-sparse | 4 | yes |
| s2-argv-envp-getopt | 4 | yes |
| s2-linux-file-api | 4 | yes |
| s2-radix-count-sort | 4 | yes |

## C (Stage 3 + capstone)
| lesson id | exercises | verified |
|---|---|---|
| s3-structs-linked-lists | 4 | yes |
| s3-pthreads-basics | 4 | yes |
| s3-pthreads-synchronization | 4 | yes |
| s3-state-space-search | 4 | yes |
| s3-astar-15-puzzle | 4 | yes |
| s3-mpi-basics | 4 | yes |
| s3-mpi-collectives-patterns | 4 | yes |
| s3-web-scraping-fundamentals | 4 | yes |
| s3-web-scraping-in-practice | 4 | yes |
| cap-top-stocks | 6 | yes |

## D (widgets)
| widget | status | self-test |
|---|---|---|
| perm-calc | complete | passed |
| pipeline-stepper | complete | passed |
| regex-lab | complete | passed |
| bit-inspector | complete | passed |
| memory-scene | complete | passed |
| array-layout | complete | passed |
| gdb-transcript | complete | passed |
| tree-walk | complete | passed |
| list-visualizer | complete | passed |
| astar-stepper | complete | passed |
| thread-timeline | complete | passed |
| mpi-flow | complete | passed |
| radix-stepper | complete | passed |
| http-explorer | complete | passed |

## E (exam lab)
Written by Codex E, answer keys verified by the platform (`node tools/verify-bank.js`: 441 code questions run and matched, 70 one-liner keys satisfy their own pattern, 0 failing; the other 109 are conceptual).

| file group | count | notes |
|---|---|---|
| quizbank/w01..w14 + mixed-hard | 400 questions | every outcome has at least 24; types mcq, trace, bug, oneliner, memory, short |
| exams/quiz-1..5 | 12 questions, 14 pts, 20 min each | weeks 3, 5, 7, 11, 13 |
| exams/midterm, midterm-b | 32 questions, 34 pts, 90 min | Stages 1 and 2 |
| exams/final, final-b | 48 questions, 50 pts, 150 min | weighted to Stage 3 |
| flashcards/ (12 decks) | 40 cards each | linux, bash, regex, gdb, pointers, bits, file API, lists, A*, pthreads, MPI, scraping |

| outcome | bank | exams |
|---|---|---|
| 1. Linux CLI | 52 | 25 |
| 2. Bash scripting | 27 | 13 |
| 3. Regular expressions | 27 | 12 |
| 4. gdb debugging | 25 | 11 |
| 5. Binary and bitwise | 26 | 13 |
| 6. Radix sort | 24 | 9 |
| 7. Dynamic arrays | 60 | 33 |
| 8. Linked structures | 27 | 18 |
| 9. A* search | 26 | 19 |
| 10. Files and directories | 26 | 8 |
| 11. Threads | 26 | 19 |
| 12. MPI | 27 | 21 |
| 13. Web scraping | 27 | 19 |

## Platform-written content (Claude, after Codex ran out of budget)
| lesson id | exercises | verified |
|---|---|---|
| s3-http-with-curl | 5 (trace, shell, three bash scripts, all against the live mock site) | yes |

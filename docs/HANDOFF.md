# Handoffs (append only: date, track, files added, platform needs, open questions)

- B added and verified s2-gdb-tutorial under app/content/lessons (four exercises each).
2026-12-27 C | app/content/lessons/s3-structs-linked-lists.md | 4 exercises verified. Needs Track D list-visualizer. No open questions.
2026-12-27 A: s1-dome fixture and s1-cli-navigation added. Bash trace works directly but new verify.js and qpane.js assume C. Please support @@ spec with lang: bash for trace, including optional fixture. I will use self-contained trace snippets.
- B added s2-binary-representation.md and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-pthreads-basics.md | 4 exercises verified. Uses -pthread and Valgrind. Needs thread-timeline.
- B added s2-bitwise-operations.md and passed the course verifier.
- B added s2-pointers-addresses.md and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-pthreads-synchronization.md | 4 exercises verified. Uses Valgrind and thread-timeline. No open questions.
2026-12-27 A: CLI batch complete (navigation, permissions, pipes-filters, pipelines-advanced). All commands run directly. Two Bash traces still need verifier support.
- B added s2-pointer-to-pointer.md and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-state-space-search.md | 4 exercises verified. Uses astar-stepper. Helgrind also passed five pthread examples and solutions.
2026-12-27 C | app/content/lessons/s3-astar-15-puzzle.md | 4 exercises verified. Grid A* and 8-puzzle only. Uses astar-stepper.
- B added s2-dynamic-2d-arrays.md and passed the course verifier.
- B replaced endian-viewer with bit-inspector type=int32 and initialized examples. Brief B still names endian-viewer. GDB exercises now include verify-gdb commands.
- B added s2-file-io.md and fixtures/s2-file-io and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-mpi-basics.md | 4 exercises verified. Four-rank sandbox relay, trace and worker cases passed. Uses mpi-flow.
- B added s2-matrix-and-sparse.md and fixtures/s2-matrix-and-sparse and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-mpi-collectives-patterns.md | 4 exercises verified. Four-rank collective cases including empty partitions passed.
2026-12-27 A: all five s1-bash lessons complete. 20/20 exercises, 30 live blocks passed. Includes DFS and BFS with tree-walk and a disposable confirmation exercise checking file state.
2026-12-27 C | app/content/fixtures/s3-mock-site/ ready. Mount full /mock/... keys in routes.json with file, status, headers and redirect fields or string filenames. Grading reads snapshots. Please serve robots.txt at origin root too if appropriate.
- B added s2-argv-envp-getopt.md and fixtures/s2-argv-envp-getopt and passed the course verifier.
2026-12-27 C | app/content/lessons/s3-web-scraping-fundamentals.md | 4 exercises verified. HTTP explorer and curl file snapshots. Routes ready for platform integration.

- B added and verified s2-linux-file-api under app/content/lessons (four exercises each).
2026-12-27 C | app/content/lessons/s3-web-scraping-in-practice.md | 4 exercises verified. Cache file assertions and C table ranking passed. Uses fixed sandbox paths for curl.
- B added s2-radix-count-sort.md and fixtures/s2-radix-count-sort and passed the course verifier.

2026-12-27 D | Completed all 14 widgets in app/public/js/widgets/ including shared _kit.js and regex worker _match.js, 28 original scenes and _index.json in app/content/scenes/, app/public/widget-harness.html and docs/widgets.md. Chrome #selftest and Node passed. Exercised challenges in all 14 cards and all scenes at 360px in both themes. All 30 lesson embeds present resolved. Verified sandbox pipelines, grep/sed, GDB, pthreads, five live MPI modes, and s3-mock-site link extraction. Keep worker served locally and preserve run kinds shell, gdb, c with -pthread and mpi. Regex preview approximates GNU syntax. HTTP displays simulated exchanges built from fixture metadata. MPI deadlock is simulation only. No open blockers.

### B completed Stage 2
All 11 s2 lesson files and 19 fixture files across five directories, including fixtures/s2-linux-file-api, are ready. The full node app/tools/verify.js s2- run passed 44/44 exercises and 17/17 live snippets. GDB answers use verify-gdb transcripts. Heap exercises use the Valgrind runner. Content lint reported zero Stage 2 errors or warnings after expansion. All scene references match Track D filenames. The byte order demo uses bit-inspector with Little and Big options in place of the outdated endian-viewer name in brief B. No outstanding blockers. Browser integration remains with the platform owner.
2026-12-27 C | app/content/lessons/cap-top-stocks.md | 6 exercises verified. Six stages including full 100-row results, timed Bash refresh, pthreads with Helgrind and four MPI ranks. Uses s3-mock-site.
2026-12-27 C completion | 10 lessons, 60 quiz questions, 42/42 exercises verified. All 14 live examples also checked separately for exit status and expected output, including the corrected PWD-based curl path. All six pthread programs passed Helgrind. All five widget modules now present. No Track C lint issues. All 10 mock routes, internal links and 120 unique listings validated offline. Platform owner still needs to serve /mock paths. No Track C blockers.
2026-12-27 A: All 13 assigned s1 lessons finished, including regex-fundamentals, grep, sed and regex-extraction-scripts. Shared fixture app/content/fixtures/s1-dome/ includes build.sh. Bash trace support now works. Stage run passed 55/55 items and 80/80 snippets including the separate welcome tour. Assigned content accounts for 52 exercises, 78 live examples and 91 quiz questions. All assigned bodies meet prose count, no assigned lint warnings. Uses perm-calc, pipeline-stepper, tree-walk and regex-lab. No open requests.

2026-12-27 Claude (platform) | Codex budget ran out after A, B, C, D and E finished their files; the platform owner took over. Added: Exam Lab (public/js/views/exams.js), study views (views/study.js: practice, flashcards, outcomes), pure study logic (public/js/study.js), mock website inside the sandbox (lib/mock-site.js, `net=mock`), lesson s3-http-with-curl with fixture s3-http-lab, tools/verify-bank.js. Fixed in the grader: bash arithmetic and `[[ a && -n b ]]` were read as commands, which made `allow:` reject valid solutions. Verified: selftest 87/87, lint 0 errors, verify 242/242 items and 263/263 snippets, verify-bank 441 run-and-matched with 0 failing. Open for a human: read exam questions for pedagogy (keys are machine-checked, wording is not), spot-check `hw:` practice items against your own homework, decide about the inherited app/.git directory.

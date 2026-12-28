# Brief C: Stage 3, linked lists, A*, pthreads, MPI, web scraping, capstone (weeks 9-14)

You are Codex C. First read `docs/CONTRACT.md` completely (especially section 1, academic integrity), then
`source/text/SYLLABUS.txt`, `HW07.txt` (problems 2-3), `HW08.txt`, `HW09.txt`, `HW10.txt`. Skim
`source/original/Skeleton(1).c` and `GenGempuzzle(1).c` only to learn that the course uses a `struct node` with
`f,g,h`, tile arrays and `next` pointers. Do NOT reproduce them. The C Bootcamp (`app/content/lessons/13-linked-lists.md`,
`22-graphs-grids.md`) teaches basic lists and BFS; link to them rather than repeating them.

## You own
`app/content/lessons/s3-*.md`, `app/content/lessons/cap-*.md`, `app/content/fixtures/s3-*/` and `cap-*/`
(10 lessons, ids in CONTRACT section 3). Exercise kinds: `c-prog` (native, `-pthread`, `mpi:N`, valgrind), `tests`,
`short`, `trace`, `order`, `bash` (for the scraping/capstone shell parts).
Embed widgets by name only (Track D builds them): `list-visualizer`, `astar-stepper`, `thread-timeline`, `mpi-flow`, `http-explorer`.

## What the homework tests (skills to teach; never reproduce the assignments)

* **HW7**: a self-referential `struct node { int value; struct node *next; }`; creating nodes with `malloc` as input arrives
  (`scanf` until EOF / ctrl-d); traversing with a cursor; add-to-front and remove-first and **why the order of pointer updates matters**;
  reversing by moving nodes onto a second list; **bubble sort that only relinks nodes** (no copying values, no arrays).
* **HW8**: state-space search; the 15-puzzle (row-major tile input from argv; swapping the blank with a neighbour);
  open and closed lists as linked lists; `f = g + h`; heuristics (misplaced tiles, Manhattan distance); duplicate
  detection; extracting and printing the path; solvability by inversion parity.
* **HW9**: **pthreads**: `pthread_create/join`, passing arguments through a struct, partitioning work (scalar multiply -> dot product ->
  matrix multiply by rows/cells), why no mutex is needed when threads write disjoint slots.
* **HW10**: parallel **count sort** with per-thread local counters merged under a mutex; **MPI** master/worker with `MPI_Send/Recv`;
  collective **dot product** with `MPI_Bcast`, `MPI_Scatter`, `MPI_Gather` (and `MPI_Reduce`).

## Lessons: required content beyond the basics
* `s3-structs-linked-lists`: struct declaration, self-reference, node allocation, list operations step by step with pointer diagrams,
  inserting in sorted order, deleting, reversing, bubble sort by relinking (explain the three-pointer dance), queues and stacks from lists,
  dummy-head trick, memory ownership, valgrind to prove no leaks.
* `s3-state-space-search`: states, actions, goals, search tree vs graph, BFS/DFS/uniform-cost on small puzzles (8-puzzle, water jugs, grid mazes),
  completeness and optimality, branching factor, why heuristics matter.
* `s3-astar-15-puzzle`: A* from scratch: evaluation `f=g+h`, admissible and consistent heuristics, priority insertion into a linked open list,
  closed list, reopening, path reconstruction with parent pointers, tracing a full tiny example by hand, the solvable-or-not parity rule, why 15-puzzle needs care (memory).
  Teach it on **different** problems (8-puzzle 3x3, grid pathfinding with obstacles) so exercises are original.
* `s3-pthreads-basics`: processes vs threads, `pthread_create/join`, arg structs, return values, partitioning data, speedup and Amdahl, race conditions (show a real lost-update counter),
  detached threads, thread-safety of `rand`/`strtok`.
* `s3-pthreads-synchronization`: mutexes, critical sections, local-then-merge pattern, deadlock (lock ordering), condition variables (producer/consumer), barriers, atomics (brief), parallel counting sort.
* `s3-mpi-basics`: SPMD model, `MPI_Init/Finalize`, rank and size, `MPI_Send/Recv` (tags, status), blocking semantics and deadlock, master/worker, `mpirun -np N`, running real programs in the sandbox.
* `s3-mpi-collectives-patterns`: `Bcast`, `Scatter`, `Gather`, `Reduce`, `Allreduce`, `Barrier`, data partitioning when `n % size != 0` (`Scatterv`), timing with `MPI_Wtime` (never assert on time), parallel dot product / histogram / count sort.
* `s3-web-scraping-fundamentals`: HTTP request/response, headers, status codes, `curl`, HTML structure, selecting data with `grep -o`/`sed`/`awk`, robots.txt and politeness, parsing tables, pagination, encoding.
* `s3-web-scraping-in-practice`: robust extraction pipelines in bash and in C (`popen("curl ...")` or sockets; libcurl headers are NOT installed here), retries, rate limiting, caching, tokenising with `strtok`, turning HTML tables into structs, sorting records, periodic refresh loops.
* `cap-top-stocks`: capstone mini-project that mirrors the syllabus description: scrape a **mock stocks page**, parse it into structs, keep the top 100 by market cap or change, refresh on a timer, fetch pages with threads, then split work across processes with MPI. Break it into 6-8 graded stages, each with tests.

## Mock web site (you design, Claude serves)
Create `app/content/fixtures/s3-mock-site/` with plain HTML pages and `routes.json` mapping URL paths to files (plus optional status codes, headers,
redirects, delays-as-metadata). Needed: a paginated stocks list (3+ pages, 20+ rows each, an HTML `<table>`), a stock detail page, a page with
messy HTML (nested tags, entities, inline scripts), a 404 and a 301, a `robots.txt`, and a "news" page with links to follow. All data fictional.

## Exercise guidance
* 4-6 exercises per lesson. `c-prog` cases need deterministic outputs; for threads and MPI assert **results**, never interleavings or timings.
  Where interleavings matter, teach with `thread-timeline` and `trace` questions instead.
* Variants of homework skills: linked list exercises on **a playlist, a browser history, a polynomial, a big-number digit list**;
  A* on the **8-puzzle and on a weighted grid**; pthreads on **vector norm, histogram, prime counting, parallel merge of sorted halves**;
  MPI on **sum/max/min reductions, word counting, Monte Carlo pi with a fixed seed per rank**.
* Include `trace` questions on pointer updates in list operations (the exam loves "draw the list after these statements") and `short` questions on A* ordering
  (which node does the open list pop next?).
* Use the valgrind runner for list and thread exercises (no leaks, no races if helgrind is available).

## Definition of done for your track
10 lessons, 800+ words of body each, 6+ quiz questions, 4-6 exercises with hints and solutions, the mock site complete,
`docs/STATUS.md` section C updated, `docs/HANDOFF.md` entry appended.
Order of work: structs-linked-lists -> pthreads-basics -> pthreads-synchronization -> state-space-search -> astar-15-puzzle ->
mpi-basics -> mpi-collectives-patterns -> web-scraping-fundamentals -> web-scraping-in-practice -> cap-top-stocks.

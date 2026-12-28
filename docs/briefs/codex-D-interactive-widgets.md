# Brief D: Interactive widgets ("go crazy")

You are Codex D. First read `docs/CONTRACT.md` completely (widget API is section 6), then skim `source/text/SYLLABUS.txt`
and the homework texts so you understand the concepts each widget visualises. Study `app/public/css/app.css` for the
theme variables and `app/public/js/editor.js`, `ui.js`, `dom.js` for helpers you may import (`h()` DOM builder, `modal`, `toast`).

## You own
`app/public/js/widgets/*.js` and `app/content/scenes/*.json`. Nothing else. Lessons (tracks A/B/C) embed your widgets with
`~~~widget <name> key=value`, so **the names, options and scene schemas below are a public interface: do not change them**.
Document each widget at the top of its file (options, scene schema, an example fence) and keep `docs/widgets.md` current.
If you need a platform capability that the `api` object does not provide, record it in `docs/QUESTIONS.md`.

## Global requirements
* Vanilla ES module, zero dependencies, no network. Default export `mount(el, props, api)` returning an optional cleanup function.
* Look native: use the CSS variables, rounded cards, the chunky `.btn` classes, monospace for data. Light and dark themes, responsive to 360px,
  keyboard operable (buttons are real `<button>`s, focus rings kept), `prefers-reduced-motion` respected (no animation, step instantly).
* Every widget has: a **title bar**, **Reset**, and where it makes sense **Step / Back / Play** controls with a speed slider.
* Be *correct*: a visualiser that shows a wrong result is worse than none. Compute real values in JS (bit patterns, chmod math, regex
  matching, A* with real priority ordering), and add a small self-test function at the bottom guarded by `if (location.hash === '#selftest')`.
* Where useful call `api.run` to run **real** code in the sandbox and show the real output next to the visualisation.
* Call `api.award(xp, reason)` once when the learner completes a built-in mini-challenge in the widget (each widget includes 2-3 "Try it" challenges).

## The 14 widgets (priority order; build 1-8 first)

1. **`perm-calc`**: click rwx checkboxes for user/group/other (plus setuid/setgid/sticky toggle) and see octal, symbolic (`rwxr-x---`) and the `chmod` commands
   (numeric and symbolic). Reverse mode: type `750` or `u+x,g-w` and see the bits. Challenges: "make a file readable by owner only".
2. **`pipeline-stepper`**: option `cmd="..."` (or scene). Splits a pipeline on `|`, runs each prefix through `api.run({kind:'shell', fixture})`
   and shows the **data after each stage** as a table of lines, highlighting what each stage added/removed/changed (line-diff colours). Learner can edit the pipeline and re-run.
3. **`regex-lab`**: pattern box + flags (BRE/ERE toggle, case-insensitive, global) + sample text; live match highlighting with distinct colours per capture group,
   a plain-English "explain this regex" breakdown (token by token), a list of matches/groups, and a **grep/sed verifier button** that runs the same pattern through the real
   `grep -E` / `sed -E` (`api.run`) and shows the output. Includes preset challenges (match only valid dates, extract emails).
4. **`bit-inspector`**: option `type=int8|uint8|int16|int32|float32|float64|char`. A row of clickable bits with live decimal, hex, binary, two's-complement and
   (for floats) a colour-coded **sign / exponent / mantissa** breakdown with the decoded formula `(-1)^s * 1.m * 2^(e-127)`. Typing a decimal updates the bits.
   Endianness toggle shows byte order in memory. Challenges: "make this float equal -40".
5. **`memory-scene`**: option `scene=<name>` (JSON in `content/scenes/`). A stack/heap/data diagram with variables, addresses, values and **pointer arrows**,
   driven by a list of steps (each step: a code line to highlight plus state changes). Step/Back/Play. Scene schema:
   `{ "title", "code": ["line", ...], "regions": ["stack","heap","data"], "steps": [ { "line": 3, "set": {"x": 42}, "alloc": {"p": {"region":"heap","size":16,"addr":"0x5000"}}, "arrows": [["p","heap:p"]], "note": "..." } ] }`.
   Author at least 12 scenes: pointer basics, pointer arithmetic, swap, pointer-to-pointer, malloc/free, dangling pointer, struct pointer, linked-list insert, list reverse (HW-style three-pointer dance), argv layout, envp layout, strtok tokenising.
6. **`array-layout`**: options `rows`, `cols`, `mode=static|jagged|contiguous|flat`. Shows the grid and the **actual memory strip** (addresses, row-major order), hover highlights the matching cell/byte,
   formula display (`&m[i][j] = base + (i*cols+j)*size`) for the chosen index, and the pointer-array structure for `int **` with arrows. Includes a jagged Pascal's-triangle mode.
7. **`gdb-transcript`**: scripted, scrollable real gdb sessions: each step shows the command, real output (from `api.run` kind `gdb` when available, else the scene JSON fallback), and an annotation explaining it.
   Includes a "type the next command" practice mode (learner types, it checks against accepted alternatives like `n`/`next`).
8. **`tree-walk`**: a directory tree widget animating **DFS vs BFS** traversal (stack/queue shown side by side, visit order numbered), with an editable tree (add/remove nodes) and pseudocode-with-highlight for bash recursion vs queue.
9. **`list-visualizer`**: linked list with draggable-free **step-through of pointer operations**: insert front/back/sorted, delete, reverse, and a **bubble-sort-by-relinking** mode that shows the prev/cur/next pointers and the three relink assignments, with the code line highlighted. Learner can run their own sequence of operations.
10. **`astar-stepper`**: option `puzzle=8|grid`. Open list (sorted by f, tie-break shown) and closed list as tables, current node highlighted, `g/h/f` per node, heuristic toggle (misplaced / Manhattan / zero = BFS / weighted), expansion counter, final path animation, "compare heuristics" bar chart of expanded nodes. Implement real A* in JS. Grid mode lets the learner paint walls.
11. **`thread-timeline`**: lanes per thread over time. Mode A: **race demo**, learner picks an interleaving of `load/add/store` instructions for two threads incrementing a counter and sees the lost update (and a mutex toggle that makes the critical section atomic). Mode B: partition visualiser for dot product / matrix multiply showing which thread owns which slice. A "Run for real" button calls `api.run` (pthread program) and shows the true final count.
12. **`mpi-flow`**: ranks as nodes with animated messages for `Send/Recv`, `Bcast`, `Scatter`, `Gather`, `Reduce`; option `ranks=4`, editable data array, step-by-step data movement tables per rank, and a deadlock demo (two blocking sends). Real-run button via `api.run` kind `mpi`.
13. **`radix-stepper`**: LSD radix sort on byte digits (and decimal digits as a teaching mode): count array, prefix sums, scatter pass, stability highlighted, per-pass array state; counting-sort mode for HW10-style problems.
14. **`http-explorer`**: a mini browser-devtools: choose a URL on the mock site, see the raw request, response status/headers/body, and the **HTML tree** next to it; click an element to get candidate `grep -o`/`sed` extraction commands; run them via `api.run`. (Mock site is described in brief C; code against `routes.json`.)

## Scenes and quality
Put every scene in `app/content/scenes/<name>.json` with a `title` and a `summary`. Provide `app/content/scenes/_index.json` listing all scenes (name, widget, title).
Include a `docs/widgets.md` catalogue: name, options, example fence, screenshot-free description. Test each widget by opening a tiny harness page you create at
`app/public/widget-harness.html` that mounts a widget from the URL hash and provides a fake `api`; this is for development only.

## Definition of done
All 14 widgets implemented and self-tested, at least 25 scenes, harness page, `docs/widgets.md`, STATUS section D updated, HANDOFF entry appended.

# Brief B: Stage 2, gdb, binary data, pointers, dynamic arrays, argv/envp, file I/O, radix sort (weeks 5-8)

You are Codex B. First read `docs/CONTRACT.md` completely (especially section 1, academic integrity), then
`source/text/SYLLABUS.txt`, `HW05.txt`, `HW06.txt`, `HW07.txt` (problem 1 only: envp), `HANDOUT_strtok.txt`, and
HW10 problem 1 for how sorting integers from a file is framed. Skim `source/original/*.c` to see the provided
helper style (gen/check data files, `create_matrix.c`, `sparse_matrix_gen.c`, `CS288_HW05_datarep`).
The existing C Bootcamp lessons (`app/content/lessons/08-pointers.md`, `07-arrays.md`, `12-malloc-free.md`, ...) already
teach basic pointers and malloc: **link to them (`See the C Bootcamp lesson "Pointers"`), do not duplicate them**.
Your lessons go deeper in the way CS288 exams do: addresses, bytes, layouts, and gdb evidence.

## You own
`app/content/lessons/s2-*.md` and `app/content/fixtures/s2-*/` (11 lessons, ids in CONTRACT section 3).
Exercise kinds: `c-prog`, `gdb`, `tests`, `short`, `trace`, `order`.
Embed widgets by name only (Track D builds them): `bit-inspector`, `memory-scene`, `array-layout`, `gdb-transcript`,
`endian-viewer`, `radix-stepper`.

## What the homework tests (skills to teach; never reproduce the assignments)

* **HW5**: use **gdb** to read raw memory (`x/tb`, `x/tw`, `x/4bx`, `x/20dw`, `p sizeof`) and explain: char `'1'`
  vs int 1 vs float 1.0 bit patterns; IEEE-754 sign/exponent/mantissa; byte order (little endian); the same bits
  read as `int` vs `float`; 2D arrays in **row-major** order; **malloc/calloc/free**; **fread/fwrite** of binary
  matrices (multiply two matrices from files, write the result); **fscanf/fprintf** text files; sparse matrices
  in CSR form (values, column indices, row_start) and adding two of them.
* **HW6**: **jagged dynamic arrays** with `int **` (each row separately malloc'd; contrast with a static
  `int m[2][5]`), writing small functions declared above `main`, pointers into strings, examining the memory
  layout of `argv` (array of pointers, then the strings), **getopt()** with optional and required arguments.
* **HW7 (problem 1 skills)**: `envp`/`environ`, `strtok()` replacing delimiters with `'\0'` and restoring them, sorting
  an array of **pointers** with bubble sort (swap pointers, not strings), `strcmp` ordering.
* **HW10 (data side)**: files of binary 4-byte integers (`mmap` or `fread`), counting sort / radix sort ideas.

## Lessons: required content beyond the basics
* `s2-gdb-tutorial`: compile with `-g -O0`, `run`, `break`, `next/step/finish`, `print`, `display`, `watch`, `bt`, `info locals`,
  `x/` format letters and sizes, `layout`-free usage, batch mode, finding a segfault, finding a wrong loop bound. Provide small
  *prebuilt* buggy programs (put the source in the lesson `@@ program` sections) so learners explore real gdb output.
* `s2-binary-representation`: bits, bytes, hex, unsigned and two's complement, sign extension, overflow, ASCII vs numbers,
  endianness, IEEE-754 decoding by hand, how arrays and structs lay out (padding), strings as bytes.
* `s2-bitwise-operations`: `& | ^ ~ << >>`, masks, set/clear/toggle/test, extracting bit fields (e.g. IEEE fields), parity, packing/unpacking, byte swapping.
* `s2-pointers-addresses`: address-of, dereference, pointer arithmetic by element size, array/pointer duality, `sizeof` pitfalls, `%p`,
  stack vs heap vs data vs text addresses, pointer to struct, `const` pointers, strings and `char *` vs `char[]`, `strtok` mechanics.
* `s2-pointer-to-pointer`: `int **`, swapping pointers, array of pointers, array of strings, passing a pointer by address to allocate in a callee.
* `s2-dynamic-2d-arrays`: three ways (array of pointers, one contiguous block + row pointers, flat `m[i*cols+j]`), memory pictures, cost/benefit,
  jagged triangles, freeing correctly (and the single-`free` trick), valgrind to prove no leak.
* `s2-file-io`: text vs binary, `fopen` modes, `fread/fwrite` return values, `fseek/ftell`, `fscanf/fprintf`, `EOF` and `feof` mistakes, `perror`, endian-safe thinking.
* `s2-matrix-and-sparse`: dense matrix multiply from binary files (dimension header), CSR format, building CSR from dense, adding/multiplying CSR, memory savings.
* `s2-argv-envp-getopt`: `argc/argv/envp` layout, converting with `strtol/atoi`, `getopt` loop and `optarg/optind/opterr`, building an options-driven tool,
  walking and sorting `envp`.
* `s2-linux-file-api`: `open/read/write/close`, flags and modes, `lseek`, `stat` fields, `opendir/readdir`, `mkdir/rmdir/unlink/rename`, `errno`, building `ls -l` in C.
* `s2-radix-count-sort`: counting sort, LSD radix sort by byte with 256 buckets, stability, files of binary ints, verifying sortedness, performance reasoning.

## Exercise guidance
* 4-6 exercises per lesson: warm-up -> program -> stretch. Use `c-prog` with fixtures for anything file- or arg-driven.
* For gdb lessons give *original* programs and ask questions whose answers come from running gdb or from decoding bits by hand.
* Variants of homework skills: Pascal's triangle becomes "multiplication table triangle", "Floyd's triangle", "histogram
  rows of different lengths" (jagged). Sparse matrix addition becomes sparse **vector** dot product or sparse transpose.
  Matrix multiply from binary becomes "image brightness matrix from a binary file". Env sorting becomes "sort argv"
  or "sort the lines of a string array by key". getopt becomes a made-up CLI (`wordstat -l -w -n 5 file`).
* Always include a **memory-picture** question: "draw/choose the layout after these three statements".
* Use **valgrind** runner for memory-management exercises: leaks and invalid reads must fail the test.

## Definition of done for your track
11 lessons, 800+ words of body each (more for gdb and binary representation), 6+ quiz questions, 4-6 exercises with hints and solutions, fixtures present,
`docs/STATUS.md` section B updated, `docs/HANDOFF.md` entry appended.
Order of work: gdb-tutorial -> binary-representation -> bitwise-operations -> pointers-addresses -> pointer-to-pointer -> dynamic-2d-arrays ->
file-io -> matrix-and-sparse -> argv-envp-getopt -> linux-file-api -> radix-count-sort.

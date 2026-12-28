---
id: graphs-grids
title: Grids, DFS & BFS
zone: arena
emoji: 🗺️
minutes: 35
summary: Treat a grid as an implicit graph. Flood fill with DFS, shortest paths with BFS, connected components, and the visited-array discipline.
challenge: tests
challengeTitle: Flood fill regions
challenge2: tests
challengeTitle2: Shortest path in a maze
challenge3: tests
challengeTitle3: Counting regions
---
@@ body
## A grid *is* a graph

A **graph** is a set of nodes connected by edges. A grid of cells is a graph too: every cell is a node, and its up / down / left / right neighbours are the edges. You rarely build this graph explicitly. You just **compute the neighbours on the fly** with a direction table:

~~~c run
#include <stdio.h>

#define ROWS 3
#define COLS 4

static const int DR[4] = {-1, 1, 0, 0};      /* row change:    up, down, left, right */
static const int DC[4] = { 0, 0, -1, 1};     /* column change */

int main(void) {
    int r = 1, c = 2;
    printf("neighbours of (%d,%d):\n", r, c);
    for (int d = 0; d < 4; d++) {
        int nr = r + DR[d], nc = c + DC[d];
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;   /* ALWAYS bounds-check first */
        printf("  (%d,%d)\n", nr, nc);
    }
    return 0;
}
~~~

The bounds check **before** touching `grid[nr][nc]` is the most common source of crashes (and sanitizer reports) in grid problems. For 8 directions (with diagonals), add four more entries to the tables.

> [!tip] Encoding a cell as one number
> Sometimes it's handy to store a cell `(r, c)` as a single int: `id = r * COLS + c`, and recover it with `r = id / COLS`, `c = id % COLS`.

## DFS: flood fill

**Depth-first search** goes as deep as it can along one path before backing up. To avoid walking in circles, mark cells **visited**.

~~~c run
#include <stdio.h>
#include <string.h>

#define ROWS 5
#define COLS 6

static const int DR[4] = {-1, 1, 0, 0}, DC[4] = {0, 0, -1, 1};

int fill(char g[ROWS][COLS], int seen[ROWS][COLS], int r, int c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return 0;      /* off the grid */
    if (seen[r][c] || g[r][c] != '#') return 0;                  /* already counted, or not part of the blob */
    seen[r][c] = 1;                                              /* mark BEFORE recursing */
    int size = 1;
    for (int d = 0; d < 4; d++) size += fill(g, seen, r + DR[d], c + DC[d]);
    return size;
}

int main(void) {
    const char *rows[ROWS] = {"##....", "#..##.", "...##.", "#.....", "##..#."};
    char g[ROWS][COLS];
    for (int r = 0; r < ROWS; r++) memcpy(g[r], rows[r], COLS);

    int seen[ROWS][COLS] = {0};
    int blobs = 0;
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
            if (g[r][c] == '#' && !seen[r][c]) {
                int sz = fill(g, seen, r, c);
                printf("blob #%d at (%d,%d) has %d cells\n", ++blobs, r, c, sz);
            }
    return 0;
}
~~~

Looping over every cell and starting a fill from each *unvisited* matching cell **counts connected components**. That is the whole solution to *Number of Islands*.

~~~text
   ##....        blob 1: the 3 cells top-left
   #..##.        blob 2: the 4-cell block (middle right)
   ...##.        blob 3: the lone # at (3,0) connected to (4,0),(4,1) ...
   #.....
   ##..#.
~~~

> [!warn] Recursion depth
> DFS recursion can go as deep as the number of cells. A 1000 × 1000 grid of all land would recurse a million deep and overflow the stack. For big grids use an explicit stack (an array of cell ids) or BFS.

## BFS: shortest path in an unweighted graph

**Breadth-first search** explores in rings of increasing distance: all cells 1 step away, then 2 steps, and so on. So **the first time you reach a cell is via a shortest path**. It needs a queue, which is just an array with two indexes (`head` and `tail`):

~~~c run
#include <stdio.h>
#include <string.h>

#define ROWS 4
#define COLS 5

static const int DR[4] = {-1, 1, 0, 0}, DC[4] = {0, 0, -1, 1};

int main(void) {
    const char *rows[ROWS] = {"S..#.", ".#.#.", ".#...", "...#E"};
    char g[ROWS][COLS];
    for (int r = 0; r < ROWS; r++) memcpy(g[r], rows[r], COLS);

    int dist[ROWS][COLS];
    memset(dist, -1, sizeof dist);                    /* -1 = not visited yet */
    int qr[ROWS * COLS], qc[ROWS * COLS], head = 0, tail = 0;

    qr[tail] = 0; qc[tail++] = 0; dist[0][0] = 0;     /* start at S = (0,0) */
    while (head < tail) {
        int r = qr[head], c = qc[head++];             /* dequeue */
        for (int d = 0; d < 4; d++) {
            int nr = r + DR[d], nc = c + DC[d];
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
            if (g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;            /* mark visited WHEN ENQUEUEING, not when dequeuing */
            qr[tail] = nr; qc[tail++] = nc;
        }
    }
    printf("shortest path S -> E: %d steps\n", dist[3][4]);
    return 0;
}
~~~

~~~text
  distance rings from S:        S 1 2 # .
                                1 # 3 # .
                                2 # 4 5 6
                                3 4 5 # 7=E
~~~

Two details matter:

- **Mark visited when you enqueue**; otherwise the same cell can be queued many times.
- A queue array of size `ROWS * COLS` is always enough, because every cell enters the queue at most once.

| | DFS | BFS |
|---|---|---|
| Data structure | recursion (call stack) or a stack | a queue |
| Finds shortest paths? | no | **yes** (unweighted) |
| Memory | depth of the path | width of the frontier |
| Great for | flood fill, components, "is there a path?" | shortest distance, level order |

## Graphs that aren't grids

When edges are given as pairs (`[[0,1],[1,2],...]`), build an **adjacency list**. A compact C way uses a few arrays ("forward-star"):

~~~c run
#include <stdio.h>

#define MAXN 8
#define MAXE 32

int head[MAXN], nxt[MAXE], to[MAXE], ecount = 0;

void add_edge(int u, int v) {          /* undirected: add both directions */
    to[ecount] = v; nxt[ecount] = head[u]; head[u] = ecount++;
    to[ecount] = u; nxt[ecount] = head[v]; head[v] = ecount++;
}

int main(void) {
    for (int i = 0; i < MAXN; i++) head[i] = -1;     /* -1 = no edges yet */
    add_edge(0, 1); add_edge(0, 2); add_edge(1, 3);
    for (int e = head[0]; e != -1; e = nxt[e]) printf("0 -> %d\n", to[e]);
    return 0;
}
~~~

For small graphs an **adjacency matrix** `int adj[N][N]` is simpler: `adj[u][v] = 1` means an edge. The traversal logic (visited array + stack/queue) is identical.

## The grid-problem checklist

1. Define `ROWS`, `COLS` and the direction arrays.
2. **Bounds-check before indexing.**
3. Have a **visited** structure (a separate array, or overwrite the grid cell).
4. DFS (recursive, small grids) or BFS/stack (large grids or shortest paths).
5. Loop over **all** cells if you need *every* component.
6. Don't mutate the input unless the problem allows it.

> [!leet] Where this shows up
> *Number of Islands* (this lesson's DFS), *Max Area of Island*, *Rotting Oranges* and *Shortest Path in Binary Matrix* (BFS), *Flood Fill*, *Surrounded Regions*. Same skeleton every time.

@@ quiz
? Why do we check bounds **before** reading `grid[nr][nc]`?
- It's faster
* Reading outside the array is undefined behaviour (often a crash or silent garbage)
- C requires it syntactically
- To mark the cell visited
! In C, `grid[-1][0]` doesn't produce an error message; it just reads whatever is there, so you must prevent it yourself.

? Which data structure does BFS use to explore a graph?
- Stack
* Queue
- Heap
- Hash set only
! A queue processes nodes in order of discovery, which yields shortest distances in unweighted graphs.

? In BFS, when should a cell be marked visited?
- When it is dequeued
* When it is enqueued
- Never
- After the loop
! Marking on dequeue lets the same cell be enqueued repeatedly, wasting time and possibly overflowing the queue array.

? What do you get by starting a DFS from every unvisited land cell and counting the starts?
- The area of the largest island
- The perimeter
* The number of connected components (islands)
- The shortest path
! Each start explores one entire component and marks it, so the next unvisited cell must belong to a new one.

? Why might recursive DFS fail on a 1000 × 1000 grid full of land?
- DFS doesn't work on grids
* Recursion depth can reach a million frames and overflow the stack
- `char` arrays are too small
- The direction table is too large
! Convert to an explicit stack, or use BFS, when the depth can be huge.

? Which algorithm finds the **shortest** path (fewest steps) between two cells in an unweighted maze?
- DFS
* BFS
- Binary search
- Insertion sort
! BFS explores by increasing distance, so the first arrival at the target is along a shortest path.

@@ task
The grid is fixed at 5 rows × 6 columns (`ROWS`, `COLS` are defined). Implement:

- `int region_size(char g[ROWS][COLS], int r, int c)`: the number of cells in the 4-connected region of cells **equal to** `g[r][c]` that contains `(r, c)`. Do **not** modify the grid.

@@ hints
- Keep a local `int seen[ROWS][COLS] = {0};` so the input grid stays untouched, and write a small recursive helper `fill(g, seen, r, c, ch)`.
- Bounds-check `nr`/`nc` **before** indexing, every time.
- Mark a cell visited *before* recursing into its neighbours.

@@ starter
#define ROWS 5
#define COLS 6

int region_size(char g[ROWS][COLS], int r, int c) {
    /* TODO */
    return 0;
}

@@ solution
#define ROWS 5
#define COLS 6

static const int DR[4] = {-1, 1, 0, 0};
static const int DC[4] = {0, 0, -1, 1};

static int fill(char g[ROWS][COLS], int seen[ROWS][COLS], int r, int c, char ch) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return 0;
    if (seen[r][c] || g[r][c] != ch) return 0;
    seen[r][c] = 1;
    int size = 1;
    for (int d = 0; d < 4; d++) size += fill(g, seen, r + DR[d], c + DC[d], ch);
    return size;
}

int region_size(char g[ROWS][COLS], int r, int c) {
    int seen[ROWS][COLS] = {{0}};
    return fill(g, seen, r, c, g[r][c]);
}

@@ helpers
static void load(char g[ROWS][COLS], const char *rows[]) {
    for (int r = 0; r < ROWS; r++) memcpy(g[r], rows[r], COLS);
}

@@ tests
CASE("region_size: walls and open areas") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(4, region_size(g, 0, 0));
    EXPECT_INT(5, region_size(g, 0, 2));
    EXPECT_INT(3, region_size(g, 1, 4));
    EXPECT_INT(18, region_size(g, 0, 3));
    EXPECT_INT(18, region_size(g, 4, 5));
}
CASE("region_size does not modify the grid") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(4, region_size(g, 0, 0));
    EXPECT_INT(4, region_size(g, 0, 0));
    EXPECT_INT('.', g[0][0]);
}
CASE("region_size: a single cell and a full grid") {
    const char *rows[] = {"a....b", "......", "......", "......", "b....a"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(1, region_size(g, 0, 0));
    EXPECT_INT(1, region_size(g, 4, 5));
    EXPECT_INT(26, region_size(g, 2, 2));
    const char *same[] = {"xxxxxx", "xxxxxx", "xxxxxx", "xxxxxx", "xxxxxx"};
    char h[ROWS][COLS]; load(h, same);
    EXPECT_INT(30, region_size(h, 3, 3));
}
CASE("region_size: regions don't connect diagonally") {
    const char *rows[] = {"#.#.#.", ".#.#.#", "#.#.#.", ".#.#.#", "#.#.#."};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(1, region_size(g, 0, 0));
    EXPECT_INT(1, region_size(g, 1, 1));
}

@@ task2
Using the same 5 × 6 grid size, implement a **BFS** shortest path in a maze. `'#'` is a wall and `'.'` is open floor.

- `int bfs_distance(char g[ROWS][COLS], int sr, int sc, int tr, int tc)`: the length of the shortest path from `(sr,sc)` to `(tr,tc)` moving up/down/left/right through `'.'` cells. Return `0` if the start equals the target, and `-1` if the target is unreachable or if the start or target is a wall

@@ hints2
- Store distances in `int dist[ROWS][COLS]` filled with `-1`; use two arrays (`qr`, `qc`) as the queue.
- Mark a cell visited **when you enqueue it**: set `dist[nr][nc] = dist[r][c] + 1`.
- Bounds-check `nr` and `nc` before indexing.

@@ starter2
#define ROWS 5
#define COLS 6

int bfs_distance(char g[ROWS][COLS], int sr, int sc, int tr, int tc) {
    /* TODO */
    return -1;
}

@@ solution2
#define ROWS 5
#define COLS 6

static const int DR[4] = {-1, 1, 0, 0};
static const int DC[4] = {0, 0, -1, 1};

int bfs_distance(char g[ROWS][COLS], int sr, int sc, int tr, int tc) {
    if (g[sr][sc] == '#' || g[tr][tc] == '#') return -1;
    int dist[ROWS][COLS];
    memset(dist, -1, sizeof dist);
    int qr[ROWS * COLS], qc[ROWS * COLS], head = 0, tail = 0;
    qr[tail] = sr; qc[tail++] = sc; dist[sr][sc] = 0;
    while (head < tail) {
        int r = qr[head], c = qc[head++];
        if (r == tr && c == tc) return dist[r][c];
        for (int d = 0; d < 4; d++) {
            int nr = r + DR[d], nc = c + DC[d];
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
            if (g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr; qc[tail++] = nc;
        }
    }
    return -1;
}

@@ helpers2
static void load(char g[ROWS][COLS], const char *rows[]) {
    for (int r = 0; r < ROWS; r++) memcpy(g[r], rows[r], COLS);
}

@@ tests2
CASE("bfs_distance: shortest paths") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(7, bfs_distance(g, 0, 3, 4, 0));
    EXPECT_INT(4, bfs_distance(g, 0, 5, 4, 5));
    EXPECT_INT(6, bfs_distance(g, 0, 3, 4, 5));
}
CASE("bfs_distance: same cell, unreachable, walls") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(0, bfs_distance(g, 2, 3, 2, 3));
    EXPECT_INT(-1, bfs_distance(g, 0, 0, 4, 5));
    EXPECT_INT(-1, bfs_distance(g, 0, 3, 0, 2));
    EXPECT_INT(-1, bfs_distance(g, 0, 2, 0, 3));
}
CASE("bfs_distance: has to go around a wall") {
    const char *rows[] = {"......", ".####.", ".#..#.", ".#.##.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(8, bfs_distance(g, 0, 0, 2, 2));    /* down the left side, along the bottom, back up into the pocket */
    EXPECT_INT(9, bfs_distance(g, 0, 0, 4, 5));
}
CASE("bfs_distance: an open grid gives Manhattan distance") {
    const char *rows[] = {"......", "......", "......", "......", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(9, bfs_distance(g, 0, 0, 4, 5));
    EXPECT_INT(3, bfs_distance(g, 2, 2, 2, 5));
}

@@ task3
Count **connected regions** (the *Number of Islands* idea), for any character:

- `int count_regions(char g[ROWS][COLS], char ch)`: how many separate 4-connected regions of cells equal to `ch` exist
- `int largest_region(char g[ROWS][COLS], char ch)`: the size of the biggest such region (`0` if `ch` doesn't occur)

Do not modify the grid. Hint: share a `seen` array between your loop over all cells and a DFS helper.

@@ hints3
- Loop over every cell; when you find an unseen `ch` cell, that's a **new region**: count it and flood-fill it (marking `seen`), recording the size.
- `largest_region` is the same loop keeping the maximum of the sizes returned by the DFS.

@@ starter3
#define ROWS 5
#define COLS 6

int count_regions(char g[ROWS][COLS], char ch) {
    /* TODO */
    return 0;
}

int largest_region(char g[ROWS][COLS], char ch) {
    /* TODO */
    return 0;
}

@@ solution3
#define ROWS 5
#define COLS 6

static const int DR[4] = {-1, 1, 0, 0};
static const int DC[4] = {0, 0, -1, 1};

static int dfs(char g[ROWS][COLS], int seen[ROWS][COLS], int r, int c, char ch) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return 0;
    if (seen[r][c] || g[r][c] != ch) return 0;
    seen[r][c] = 1;
    int size = 1;
    for (int d = 0; d < 4; d++) size += dfs(g, seen, r + DR[d], c + DC[d], ch);
    return size;
}

int count_regions(char g[ROWS][COLS], char ch) {
    int seen[ROWS][COLS] = {{0}};
    int count = 0;
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
            if (g[r][c] == ch && !seen[r][c]) { dfs(g, seen, r, c, ch); count++; }
    return count;
}

int largest_region(char g[ROWS][COLS], char ch) {
    int seen[ROWS][COLS] = {{0}};
    int best = 0;
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
            if (g[r][c] == ch && !seen[r][c]) {
                int size = dfs(g, seen, r, c, ch);
                if (size > best) best = size;
            }
    return best;
}

@@ helpers3
static void load(char g[ROWS][COLS], const char *rows[]) {
    for (int r = 0; r < ROWS; r++) memcpy(g[r], rows[r], COLS);
}

@@ tests3
CASE("count_regions: the sample maze") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(2, count_regions(g, '.'));
    EXPECT_INT(2, count_regions(g, '#'));
    EXPECT_INT(0, count_regions(g, 'x'));
}
CASE("count_regions: a checkerboard has one region per cell") {
    const char *rows[] = {"#.#.#.", ".#.#.#", "#.#.#.", ".#.#.#", "#.#.#."};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(15, count_regions(g, '#'));
    EXPECT_INT(15, count_regions(g, '.'));
}
CASE("count_regions: an all-same grid is a single region") {
    const char *rows[] = {"aaaaaa", "aaaaaa", "aaaaaa", "aaaaaa", "aaaaaa"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(1, count_regions(g, 'a'));
}
CASE("largest_region") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    EXPECT_INT(18, largest_region(g, '.'));
    EXPECT_INT(5, largest_region(g, '#'));
    EXPECT_INT(0, largest_region(g, 'x'));
}
CASE("the grid is left untouched") {
    const char *rows[] = {"..#...", "..#.#.", "###.#.", "....#.", "......"};
    char g[ROWS][COLS]; load(g, rows);
    count_regions(g, '.'); largest_region(g, '#');
    EXPECT_INT('#', g[2][0]); EXPECT_INT('.', g[0][0]);
    EXPECT_INT(2, count_regions(g, '.'));
}

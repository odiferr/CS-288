---
id: number-of-islands
num: 200
title: Number of Islands
difficulty: Medium
pattern: graphs
tags: grid, dfs, bfs, matrix
---
@@ description
Given an `m × n` 2-D binary grid `grid` of `'1'`s (land) and `'0'`s (water), return the **number of islands**.

An island is surrounded by water and is formed by connecting adjacent lands **horizontally or vertically**. You may assume all four edges of the grid are surrounded by water.

**Example 1**
~~~text
grid = [
  "11110",
  "11010",
  "11000",
  "00000"
]
Output: 1
~~~

**Example 2**
~~~text
grid = [
  "11000",
  "11000",
  "00100",
  "00011"
]
Output: 3
~~~

**Constraints:** `1 <= m, n <= 300`, each cell is `'0'` or `'1'`.

> [!note] The C signature
> `int numIslands(char** grid, int gridSize, int* gridColSize)`. `grid` is an array of `gridSize` row pointers (each a plain char array, **not** necessarily NUL-terminated), and `gridColSize[i]` is the width of row `i`. You may modify the grid.

@@ hints
- Scan every cell. Each time you find an unvisited `'1'`, that's a **new island**: count it, then flood-fill the whole island so you never count it again.
- Marking visited cells: just overwrite the `'1'` with `'0'` (allowed here).
- A 300×300 all-land grid makes recursive DFS 90,000 frames deep. Safer: an explicit stack or a BFS queue (an `int` array of size `m*n` where each cell is encoded as `r * cols + c`).
- Bounds-check `nr`/`nc` **before** indexing.

@@ starter
int numIslands(char** grid, int gridSize, int* gridColSize) {
    return 0;
}

@@ solution
int numIslands(char** grid, int gridSize, int* gridColSize) {
    int rows = gridSize;
    if (rows == 0) return 0;
    int cols = gridColSize[0];
    static const int DR[4] = {-1, 1, 0, 0}, DC[4] = {0, 0, -1, 1};

    int *stack = malloc(sizeof(int) * rows * cols);       /* each cell is pushed at most once */
    int count = 0;

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;                                      /* found a new island */
            int sp = 0;
            grid[r][c] = '0';                             /* mark when pushing, so it's never pushed twice */
            stack[sp++] = r * cols + c;
            while (sp > 0) {
                int cur = stack[--sp];
                int cr = cur / cols, cc = cur % cols;
                for (int d = 0; d < 4; d++) {
                    int nr = cr + DR[d], nc = cc + DC[d];
                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                    if (grid[nr][nc] != '1') continue;
                    grid[nr][nc] = '0';
                    stack[sp++] = nr * cols + nc;
                }
            }
        }
    }
    free(stack);
    return count;
}

@@ helpers
/* mode 0: all land, mode 1: checkerboard */
static char **big_grid(int R, int C, int mode, int **cs) {
    char **g = malloc(sizeof(char *) * R);
    *cs = malloc(sizeof(int) * R);
    for (int r = 0; r < R; r++) {
        g[r] = malloc(C);
        (*cs)[r] = C;
        for (int c = 0; c < C; c++) g[r][c] = (mode == 0 || (r + c) % 2 == 0) ? '1' : '0';
    }
    return g;
}

@@ tests
CASE("example 1: one big island") {
    const char *rows[] = {"11110", "11010", "11000", "00000"};
    int *cs; char **g = _q_grid(rows, 4, &cs);
    EXPECT_INT(1, numIslands(g, 4, cs));
}
CASE("example 2: three islands") {
    const char *rows[] = {"11000", "11000", "00100", "00011"};
    int *cs; char **g = _q_grid(rows, 4, &cs);
    EXPECT_INT(3, numIslands(g, 4, cs));
}
CASE("a single land cell / a single water cell") {
    const char *a[] = {"1"}; int *cs; char **g = _q_grid(a, 1, &cs);
    EXPECT_INT(1, numIslands(g, 1, cs));
    const char *b[] = {"0"}; char **h = _q_grid(b, 1, &cs);
    EXPECT_INT(0, numIslands(h, 1, cs));
}
CASE("diagonal land does NOT connect") {
    const char *rows[] = {"101", "010", "101"};
    int *cs; char **g = _q_grid(rows, 3, &cs);
    EXPECT_INT(5, numIslands(g, 3, cs));
}
CASE("a spiral is one island") {
    const char *rows[] = {"11111", "00001", "11101", "10001", "11111"};
    int *cs; char **g = _q_grid(rows, 5, &cs);
    EXPECT_INT(1, numIslands(g, 5, cs));
}
CASE("all water") {
    const char *rows[] = {"000", "000"};
    int *cs; char **g = _q_grid(rows, 2, &cs);
    EXPECT_INT(0, numIslands(g, 2, cs));
}
CASE("non-square grid, one row") {
    const char *rows[] = {"1011011"};
    int *cs; char **g = _q_grid(rows, 1, &cs);
    EXPECT_INT(3, numIslands(g, 1, cs));
}
CASE("100 x 100 of land is a single island (deep DFS territory)") {
    int *cs; char **g = big_grid(100, 100, 0, &cs);
    EXPECT_INT(1, numIslands(g, 100, cs));
}
CASE("100 x 100 checkerboard: 5000 one-cell islands") {
    int *cs; char **g = big_grid(100, 100, 1, &cs);
    EXPECT_INT(5000, numIslands(g, 100, cs));
}

@@ approach
### Connected components via flood fill
Treat each `'1'` as a node, with edges to its 4 neighbours. The answer is the number of **connected components**. Loop over all cells; whenever you meet land you haven't visited, increment the counter and flood-fill the entire island so its cells are never counted again.

**Time:** O(m × n), as every cell is visited a constant number of times. **Space:** O(m × n) worst case for the stack/queue (all land).

~~~text
 11000        scan finds (0,0): count=1, fill erases the 2x2 block
 11000        scan continues, finds (2,2): count=2, ...
 00100
 00011
~~~

### Recursion vs explicit stack
A textbook recursive `dfs(r, c)` is 8 lines, and fine for small grids. But on a 300×300 land block, recursion goes ~90,000 frames deep. That risks a stack overflow in C, where nobody grows the stack for you. The loop-with-array version above uses constant stack. **Marking cells when you push**, not when you pop, ensures each is pushed once, so a `rows * cols` array always suffices.

### Bounds checks come first
`grid[nr][nc]` with `nr = -1` isn't a panic. It reads whatever lies before the array. ASan will flag it. Always validate indexes *before* the access.

### Alternatives
- **BFS** with a queue (same complexity, shortest-path friendly).
- **Union-Find** (disjoint sets): useful when land cells arrive dynamically (*Number of Islands II*).

### C notes
- Rows are `char *` without a terminator. Use `gridColSize[i]`, **never** `strlen`.
- Mutating the input as a "visited" marker saves memory. If you must preserve the grid, allocate a separate `visited` array.

/* ===== C-Quest test kit (hidden prelude) ===== */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>
#include <stdint.h>
#include <limits.h>
#include <ctype.h>
#include <math.h>
#include <assert.h>
#include <stdarg.h>
#include <errno.h>
#include <unistd.h>
#include <signal.h>
#include <sys/wait.h>

#define QU static __attribute__((unused))

QU char _q_msg[700];
QU int _q_failed = 0;
QU int _q_total = 0, _q_passed = 0;

QU void _q_fail(const char* fmt, ...) {
    if (_q_failed) return;
    _q_failed = 1;
    va_list ap;
    va_start(ap, fmt);
    vsnprintf(_q_msg, sizeof _q_msg, fmt, ap);
    va_end(ap);
    for (char* p = _q_msg; *p; p++) if (*p == '\n') *p = ' ';
}

QU const char* _q_sig(int s) {
    switch (s) {
    case SIGSEGV: return "crashed: segmentation fault (bad pointer, out-of-bounds write, or runaway recursion)";
    case SIGABRT: return "aborted (failed assert, bad free(), or abort())";
    case SIGFPE:  return "crashed: arithmetic error (division by zero?)";
    case SIGALRM: return "time limit exceeded (2s): infinite loop or far too slow";
    case SIGBUS:  return "crashed: bus error";
    case SIGKILL: return "killed (out of memory?)";
    case SIGILL:  return "crashed: illegal instruction (sanitizer trap?)";
    default:      return "terminated by a signal";
    }
}

/* Each CASE runs in a forked child: a crash or hang only fails that one case. */
QU int _q_begin(const char* name) {
    static int init = 0;
    if (!init) { setvbuf(stdout, NULL, _IOLBF, 0); init = 1; }
    _q_total++;
    fflush(stdout); fflush(stderr);
    pid_t pid = fork();
    if (pid < 0) { perror("fork"); exit(2); }
    if (pid == 0) { alarm(2); _q_failed = 0; return 1; }
    int st = 0;
    waitpid(pid, &st, 0);
    if (WIFEXITED(st) && WEXITSTATUS(st) == 10) { _q_passed++; }
    else if (WIFEXITED(st) && WEXITSTATUS(st) == 11) { /* child already reported */ }
    else if (WIFSIGNALED(st)) { printf("\n@@T|FAIL|%s|%s\n", name, _q_sig(WTERMSIG(st))); fflush(stdout); }
    else { printf("\n@@T|FAIL|%s|stopped with exit code %d - a sanitizer found a bug? See the Diagnostics tab.\n", name, WEXITSTATUS(st)); fflush(stdout); }
    return 0;
}
QU const char* _q_cur = "";
QU int _q_end(void) {
    fflush(stdout);
    if (_q_failed) { printf("\n@@T|FAIL|%s|%s\n", _q_cur, _q_msg); fflush(stdout); _exit(11); }
    printf("\n@@T|PASS|%s|\n", _q_cur); fflush(stdout); _exit(10);
    return 0;
}
#define CASE(name) for (int _q_once = (_q_cur = (name), _q_begin(name)); _q_once; _q_once = _q_end())

QU int _q_summary(void) {
    printf("\n@@S|%d|%d\n", _q_passed, _q_total);
    fflush(stdout);
    return _q_passed == _q_total ? 0 : 1;
}

/* ---------- expectations ---------- */
#define EXPECT_INT(exp, got) do { long long _e = (long long)(exp), _g = (long long)(got); \
    if (_e != _g) _q_fail("expected %lld, got %lld", _e, _g); } while (0)
#define EXPECT_BOOL(exp, got) do { int _e = !!(exp), _g = !!(got); \
    if (_e != _g) _q_fail("expected %s, got %s", _e ? "true" : "false", _g ? "true" : "false"); } while (0)
#define EXPECT_DBL(exp, got) do { double _e = (exp), _g = (got); \
    if (fabs(_e - _g) > 1e-6) _q_fail("expected %.6f, got %.6f", _e, _g); } while (0)
#define EXPECT_STR(exp, got) do { const char* _e = (exp); const char* _g = (got); \
    if (!_g) _q_fail("expected \"%s\", got NULL", _e); \
    else if (strcmp(_e, _g)) _q_fail("expected \"%s\", got \"%s\"", _e, _g); } while (0)

QU int _q_cmp_int(const void* a, const void* b) { int x = *(const int*)a, y = *(const int*)b; return (x > y) - (x < y); }

QU void _q_fmt_arr(char* out, size_t cap, const int* a, int n) {
    size_t k = 0;
    if (cap < 8) return;
    if (!a && n > 0) { snprintf(out, cap, "NULL"); return; }
    out[k++] = '['; out[k] = 0;
    for (int i = 0; i < n && k + 16 < cap; i++) {
        if (i >= 24) { k += snprintf(out + k, cap - k, ", ..."); break; }
        k += snprintf(out + k, cap - k, "%s%d", i ? ", " : "", a[i]);
    }
    if (k + 2 < cap) { out[k++] = ']'; out[k] = 0; }
}

QU void _q_expect_arr(const int* e, int en, const int* g, int gn, int any) {
    if (gn < 0 || gn > 1000000) { _q_fail("returnSize is %d - did you forget to set *returnSize?", gn); return; }
    int ok = (en == gn) && (gn == 0 || g != NULL);
    const int *e0 = e, *g0 = g;
    if (any && ok && gn > 0) {
        int* ec = malloc(sizeof(int) * en); int* gc = malloc(sizeof(int) * gn);
        memcpy(ec, e, sizeof(int) * en); memcpy(gc, g, sizeof(int) * gn);
        qsort(ec, en, sizeof(int), _q_cmp_int); qsort(gc, gn, sizeof(int), _q_cmp_int);
        e = ec; g = gc;
    }
    if (ok) for (int i = 0; i < en; i++) if (e[i] != g[i]) { ok = 0; break; }
    if (!ok) {
        char a[300], b[300];
        _q_fmt_arr(a, sizeof a, e0, en); _q_fmt_arr(b, sizeof b, g0, gn);
        _q_fail("expected %s%s, got %s", a, any ? " (any order)" : "", b);
    }
}
#define EXPECT_ARR(got, gn, ...)     do { int _s[] = {__VA_ARGS__}; _q_expect_arr(_s, (int)(sizeof _s / sizeof _s[0]), (got), (gn), 0); } while (0)
#define EXPECT_ARR_ANY(got, gn, ...) do { int _s[] = {__VA_ARGS__}; _q_expect_arr(_s, (int)(sizeof _s / sizeof _s[0]), (got), (gn), 1); } while (0)

/* 2-D results (int** + returnSize + returnColumnSizes). Expected rows are flat, ended by ROW. */
#define ROW INT_MAX
typedef struct { int n; int* v; } _QRow;
QU int _q_cmp_row(const void* a, const void* b) {
    const _QRow *x = a, *y = b; int m = x->n < y->n ? x->n : y->n;
    for (int i = 0; i < m; i++) if (x->v[i] != y->v[i]) return x->v[i] < y->v[i] ? -1 : 1;
    return (x->n > y->n) - (x->n < y->n);
}
QU void _q_rows_str(char* out, size_t cap, const _QRow* r, int n) {
    size_t k = 0; out[0] = 0;
    k += snprintf(out + k, cap - k, "[");
    for (int i = 0; i < n && k + 24 < cap; i++) {
        k += snprintf(out + k, cap - k, "%s[", i ? ", " : "");
        for (int j = 0; j < r[i].n && k + 16 < cap; j++) k += snprintf(out + k, cap - k, "%s%d", j ? "," : "", r[i].v[j]);
        k += snprintf(out + k, cap - k, "]");
    }
    snprintf(out + k, cap - k, "]");
}
QU void _q_expect_rows(int** got, int gn, const int* gcols, int any, const int* spec, int spec_n) {
    if (gn < 0 || gn > 100000) { _q_fail("returnSize is %d - did you forget to set *returnSize?", gn); return; }
    if (gn > 0 && (!got || !gcols)) { _q_fail("returned NULL rows or column sizes (set *returnColumnSizes too)"); return; }
    int en = 0;
    for (int i = 0; i < spec_n; i++) if (spec[i] == ROW) en++;
    _QRow* e = calloc(en + 1, sizeof(_QRow)); _QRow* g = calloc(gn + 1, sizeof(_QRow));
    int r = 0, start = 0;
    for (int i = 0; i < spec_n; i++) if (spec[i] == ROW) {
        e[r].n = i - start; e[r].v = malloc(sizeof(int) * (e[r].n + 1));
        memcpy(e[r].v, spec + start, sizeof(int) * e[r].n); r++; start = i + 1;
    }
    for (int i = 0; i < gn; i++) {
        g[i].n = gcols[i];
        if (g[i].n < 0 || g[i].n > 100000) { _q_fail("returnColumnSizes[%d] is %d - garbage", i, g[i].n); return; }
        g[i].v = malloc(sizeof(int) * (g[i].n + 1)); memcpy(g[i].v, got[i], sizeof(int) * g[i].n);
    }
    if (any) {
        for (int i = 0; i < en; i++) qsort(e[i].v, e[i].n, sizeof(int), _q_cmp_int);
        for (int i = 0; i < gn; i++) qsort(g[i].v, g[i].n, sizeof(int), _q_cmp_int);
        qsort(e, en, sizeof(_QRow), _q_cmp_row); qsort(g, gn, sizeof(_QRow), _q_cmp_row);
    }
    int ok = (en == gn);
    for (int i = 0; ok && i < en; i++) if (_q_cmp_row(&e[i], &g[i]) != 0) ok = 0;
    if (!ok) {
        char a[300], b[300];
        _q_rows_str(a, sizeof a, e, en); _q_rows_str(b, sizeof b, g, gn);
        _q_fail("expected %s%s, got %s", a, any ? " (any order)" : "", b);
    }
}
#define EXPECT_ROWS_EXACT(got, gn, gcols, ...) do { int _s[] = {__VA_ARGS__}; _q_expect_rows((got), (gn), (gcols), 0, _s, (int)(sizeof _s / sizeof _s[0])); } while (0)
#define EXPECT_ROWS_ANY(got, gn, gcols, ...)   do { int _s[] = {__VA_ARGS__}; _q_expect_rows((got), (gn), (gcols), 1, _s, (int)(sizeof _s / sizeof _s[0])); } while (0)

/* char grid helper for matrix problems: rows are string literals */
QU char** _q_grid(const char** rows, int n, int** colSizes) {
    char** g = malloc(sizeof(char*) * (n ? n : 1));
    *colSizes = malloc(sizeof(int) * (n ? n : 1));
    for (int i = 0; i < n; i++) { g[i] = strdup(rows[i]); (*colSizes)[i] = (int)strlen(rows[i]); }
    return g;
}

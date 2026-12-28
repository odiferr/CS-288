---
id: s3-web-scraping-in-practice
title: A scraper that survives a bad refresh
zone: s3
order: 9
week: 14
outcomes: 13
emoji: 📰
minutes: 45
summary: Validate saved responses, parse records in C and publish only complete snapshots.
challenge: trace
challengeTitle: Token trace
challenge2: short
challengeTitle2: Retry budget
challenge3: bash
challengeTitle3: Keep the previous count
challenge4: c-prog
challengeTitle4: Page champion
---
@@ body
## Would you publish this response?

Your display shows thirty listings. At the next refresh the transfer stops halfway through the table. Your script prints fifteen plausible records and exits successfully. The missing half looks like a market event. How could you keep a broken request from changing what readers see?

Separate the work into fetching a candidate, validating its contents and publishing a complete result. Keep the last known good version until the new version passes every check. In this lesson a valid page has thirty rows with distinct symbols. A real service may use different counts, so write down which assumptions belong to this particular feed.

~~~text
saved body -> candidate -> schema check -> replacement cache
                              |
                           reject -> retain previous cache
~~~

~~~widget http-explorer
~~~

Open the messy report in the explorer. Its one apparent data cell inside a script should never qualify as a listing. Even a successful response with the correct media type can violate your assumptions. Check the exact row shape and the number of rows before trusting the data.

## A bounded Bash refresh

Try this with `stocks2.html`, then change the argument to `messy.html`. Each run starts fresh. The first line installs a tiny previous cache to make the failure visible. This demonstration uses a fixed temporary filename because it has one writer in a private directory.

~~~bash run fixture=s3-mock-site args="stocks2.html"
echo previous > cache
if curl -fsS "file://$PWD/$1" -o candidate &&
   awk '/^<tr>/ {
       if (!/^<tr><td>X[0-9]{3}<\/td><td>[0-9]+<\/td><td>-?[0-9]+<\/td><\/tr>$/) bad=1
       if (seen[substr($0,9,4)]++) bad=1
       n++
   } END {exit (bad || n!=30)}' candidate
then
    mv candidate cache || exit 1
fi
head -n 1 cache
~~~

The valid run begins with the document declaration. A failed validation leaves `previous` visible. For multiple producers, use a distinct temporary file per attempt in the destination directory and serialize publication. A rename within one filesystem lets new open calls see a complete version. Existing readers can finish reading the earlier file. Arrange cleanup for abandoned temporary files and report failures separately from normal output.

> [!mistake] Redirecting into the good cache
> The shell opens and truncates a direct output redirection before starting curl. If curl fails, the old bytes are already gone. A successful last command in a pipeline can also hide earlier failures. Use `set -o pipefail` when every component must succeed.

## Choose a recovery policy

| Observation | Action | Cache |
|---|---|---|
| Complete valid response | Publish candidate | Replace |
| HTTP 304 | Reuse validated copy | Keep |
| HTTP 429 | Respect Retry-After | Keep |
| HTTP 404 | Report missing input | Keep and mark stale |
| Transfer timeout | Retry within budget | Keep |

An HTTP client can save the ETag and send that value in an If-None-Match header on the next GET. A 304 allows reuse of the matching cached representation. Save the identifier alongside the data it describes. Sending a validator after deleting the corresponding body leaves you unable to use a response without content.

Use connection and overall timeouts. For a temporary failure, wait before trying again. For example, allow three attempts with delays of one and two seconds before the second and third attempts. Honor a longer server requested delay or defer the job. A permanent missing page should trigger investigation. Retrying forever can exhaust resources and burden a server. Rate limits should cover all workers combined. Four workers each making one request per second could send four requests in the same second.

## Read a curl stream in C

The fixed command below reads a local snapshot. `popen` starts the command through a shell and returns a stream connected to its output. A successful open only tells you the pipe was established. Read the stream to completion and check `pclose` for the command's termination status. Zero means success here.

~~~c run fixture=s3-mock-site
#include <stdio.h>
#include <string.h>
int main(void) {
    FILE *f = popen("curl -fsS file://\"$PWD/stocks1.html\"","r");
    if (!f) return 1;
    char line[256];
    int rows = 0;
    while (fgets(line,sizeof line,f))
        if (!strncmp(line,"<tr><td>",8)) ++rows;
    int failed = ferror(f);
    int status = pclose(f);
    if (failed || status || rows!=30) return 1;
    printf("%d rows\n",rows);
}
~~~

Expect `30 rows` in the sandbox. The shell expands the working directory inside quotes. Never paste an arbitrary URL into a shell command string. Use fixed trusted commands or pass arguments directly to a child process without a shell. For an existing file, `fopen` is simpler.

## Make records independent of the input buffer

Imagine normalizing a row to `X001,137,-4`. The first `strtok(line,",")` returns a pointer into writable storage and replaces the separator with a zero byte. Later calls use a null first argument. Save field contents before reading another line into the same buffer. Consecutive delimiters collapse, so an empty middle field needs separate validation. In concurrent code use independent parsing state.

~~~c run
#include <stdio.h>
#include <string.h>
int main(void) {
    char row[]="X001,137,-4";
    for (char *p=strtok(row,","); p; p=strtok(NULL,","))
        puts(p);
}
~~~

Store a symbol in a five byte array for four ASCII characters and the terminator. Parse numbers with a bounded grammar and verify the complete conversion. The exercise parser uses field widths and a final consumed character count to catch missing closing tags. Check array capacity before adding another record. A long line can arrive in fragments, so reject partial records.

Sort complete structures with `qsort` using descending capitalization and ascending symbol for equal values. Compare using relations to avoid overflow from subtracting arbitrary large integers. A deterministic secondary key keeps repeat refreshes from shuffling ties.

> [!check] Check yourself
> For a periodic display, which step belongs just before waiting? Publish a validated version or label the previous snapshot stale. Then wait until the next scheduled attempt. Bound the number of rounds in tests and check the version sequence independently of elapsed time.

@@ quiz
? What does `pclose(f)` tell us here?
* The command termination status
- A row count
- A URL
! A pipe can open before the command fails.

? What does `strtok` do to a delimiter ending a token?
- Allocates a new record
* Writes a zero byte
- Escapes it
! The input must be writable.

? Should a 304 replace a cached body with empty text?
- Always
- Only for CSV
* No
! Use the matching cached version.

? How many waits precede three total attempts?
* Two
- Three
- Four
! Only retries need backoff.

? What happens to `> cache` before a command starts?
- The old copy is backed up
* An existing file is truncated
- Nothing until exit
! The shell sets up redirection first.

? Why compare symbols on ties?
- Shorter symbols
- Fewer network calls
* Repeatable ranking
! Equal primary keys still get a defined order.

@@ task
Exam practice. Enter the count printed.

@@ hints
- Adjacent delimiters collapse.

@@ code
#include <stdio.h>
#include <string.h>
int main(void) {
    char row[]="X019,,7";
    int n=0;
    for (char *p=strtok(row,",");p;p=strtok(NULL,",")) ++n;
    printf("%d\n",n);
}

@@ expected
2

@@ solution
2

@@ task2
Start at time zero. Fail immediately and wait 2, then 4, then 8 seconds before successive attempts. At what integer second does attempt four begin?

@@ hints2
- Add the three delays.

@@ answer2
= exact: 14

@@ solution2
14

@@ task3
Initialize cache.txt with OLD on its own line. Given a saved filename as $1, count lines starting with <tr><td>. Only if the count is exactly 30 replace cache.txt via a temporary file with the count on one line. Print the resulting cache. Leave no temp file named next.txt.

@@ hints3
- Use awk to produce zero on empty matches.
- Rename the temporary file only on success.

@@ spec3
fixture: s3-mock-site

@@ cases3
name: Sample 1
args: stocks1.html
--- stdout
30
--- files
cache.txt: 30
next.txt: <absent>
====
name: Sample 2
args: messy.html
--- stdout
OLD
--- files
cache.txt: OLD
next.txt: <absent>

@@ starter3
#!/bin/bash
# TODO
:

@@ solution3
#!/bin/bash
echo OLD > cache.txt
n=$(awk '/^<tr><td>/ {n++} END {print n+0}' "$1") || exit 1
if [[ $n == 30 ]]; then
    echo "$n" > next.txt && mv next.txt cache.txt || exit 1
fi
cat cache.txt

@@ task4
Read the saved filename from argv[1]. Use the supplied parser for at most 30 regular listing rows starting with <tr>. Sort by descending cap then ascending symbol. Print the leading symbol and cap separated by a space, or EMPTY for a document without listings.

@@ hints4
- Use a separate struct per row.
- Check the count before indexing the first record.

@@ spec4
fixture: s3-mock-site

@@ cases4
name: Sample 1
args: stocks1.html
--- stdout
X013 218
====
name: Sample 2
args: stocks3.html
--- stdout
X085 220
====
name: Sample 3
args: news.html
--- stdout
EMPTY

@@ starter4
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
struct Quote { char symbol[5]; int cap, change; };
static int parse(const char *line, struct Quote *out) {
    char digits[4], cap[5], change[5];
    int end = 0;
    if (sscanf(line,"<tr><td>X%3[0-9]</td><td>%4[0-9]</td><td>%4[-0-9]</td></tr>%n",
               digits,cap,change,&end)!=3 || !end || strlen(digits)!=3 ||
        (line[end] && strcmp(line+end,"\n"))) return 0;
    char *tail;
    long delta = strtol(change,&tail,10);
    if (*tail || tail==change) return 0;
    out->symbol[0]='X';
    memcpy(out->symbol+1,digits,4);
    out->cap=atoi(cap);
    out->change=(int)delta;
    return 1;
}
int main(void) {
    /* TODO: read and rank */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
struct Quote { char symbol[5]; int cap, change; };
static int parse(const char *line, struct Quote *out) {
    char digits[4], cap[5], change[5];
    int end = 0;
    if (sscanf(line,"<tr><td>X%3[0-9]</td><td>%4[0-9]</td><td>%4[-0-9]</td></tr>%n",
               digits,cap,change,&end)!=3 || !end || strlen(digits)!=3 ||
        (line[end] && strcmp(line+end,"\n"))) return 0;
    char *tail;
    long delta = strtol(change,&tail,10);
    if (*tail || tail==change) return 0;
    out->symbol[0]='X';
    memcpy(out->symbol+1,digits,4);
    out->cap=atoi(cap);
    out->change=(int)delta;
    return 1;
}
static int compare(const void *a, const void *b) {
    const struct Quote *x=a, *y=b;
    if (x->cap!=y->cap) return x->cap>y->cap ? -1 : 1;
    return strcmp(x->symbol,y->symbol);
}
int main(int argc,char **argv) {
    if (argc!=2) return 1;
    FILE *f=fopen(argv[1],"r");
    if (!f) return 1;
    char line[256];
    struct Quote q[30];
    int n=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&q[n])) { fclose(f); return 1; }
        ++n;
    }
    int bad=ferror(f);
    if (fclose(f) || bad) return 1;
    qsort(q,n,sizeof *q,compare);
    if (n) printf("%s %d\n",q[0].symbol,q[0].cap);
    else puts("EMPTY");
}


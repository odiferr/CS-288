---
id: cap-top-stocks
title: Capstone | The Cloudberry Top 100
zone: cap
order: 1
week: 14
outcomes: 2, 11, 12, 13
emoji: 📈
minutes: 100
summary: Build a refreshable fictional leaderboard and compare serial, threaded and distributed implementations.
challenge: bash
challengeTitle: Inspect one page
challenge2: c-prog
challengeTitle2: Decode one record
challenge3: c-prog
challengeTitle3: Serial board
challenge4: bash
challengeTitle4: Timed refresh
challenge5: c-prog
challengeTitle5: Fetch concurrently
challenge6: c-prog
challengeTitle6: Distribute the board
---
@@ body
## The cutoff is the interesting part

You run a small display at the fictional Cloudberry Exchange. It has room for exactly one hundred listings. The publisher offers four pages of thirty each. A visitor asks why X030 appears while another symbol with nearly the same capitalization has vanished. Can you reproduce the decision from yesterday's saved pages?

Your display ranks symbols by descending market capitalization in fictional credits. Break ties by ascending symbol in byte order. Each symbol has an X and three digits, so lexical order agrees with numeric suffix order. The change column is a signed percentage and plays no part in this ranking. Use the saved pages for every implementation. This way a disagreement points to a program difference even if you run the jobs hours apart.

~~~text
stocks1    stocks2    stocks3    stocks4
   |          |          |          |
  30         30         30         30
   +----------+----------+----------+
                     |
            rank all 120 records
                     |
              publish first 100
~~~

## Establish an independent check

Run this shell inspection. It reads the snapshots directly and uses numeric sort to place larger caps first. The second key orders ties. Compare the two lines surrounding the cutoff, then change the selection to include the first three lines as well.

~~~bash run fixture=s3-mock-site
awk -F'[<>]' '/^<tr><td>/ {print $5,$9}' stocks[1-4].html |
    LC_ALL=C sort -k2,2nr -k1,1 |
    sed -n '100,101p'
~~~

The hundredth row is `X030 121`. The next cap is 120. A loop printing indexes zero through one hundred inclusive would leak that extra listing onto the board. Use a strict upper bound. Also check that all symbols are unique. A repeated listing could displace a valid record without changing the total number of lines.

| Checkpoint | Count | One useful assertion |
|---|---|---|
| One listing page | 30 | Every data row has three cells |
| Joined input | 120 | Each symbol occurs once |
| Visible board | 100 | The final cap is 121 |
| Excluded records | 20 | None outranks a displayed row |

## The first three stages

Fetch a single page with curl using a local file URL. Think of the directory as a frozen copy of the publisher's responses. The HTTP explorer in the scraping lessons shows the corresponding route names. Here we already know the four page numbers. Never interpolate a raw user supplied address into a command executed through a shell. The supplied C helper accepts a bounded page number and formats it as an integer.

Parse each accepted line into a Quote structure that owns its symbol. Look at the parser in the starter. It bounds the number of digits and checks that the closing tags were consumed. The four digit limit on numeric fields belongs to this small feed. If a publisher changes units or adds decimal fractions, revisit that limit and the representation. Treat a failed parse as evidence to withhold a refresh.

Build the serial program before adding parallel work. The helper reads thirty records per page into the storage you provide. Give the second page a destination starting thirty records past the beginning. Draw the offsets for the other two pages. The display routine sorts in place, so do any checks that need page order before calling it. A sorted copy would let you preserve both views.

> [!mistake] Keeping only a page winner
> The global top hundred can include all thirty records from a single page. Sending only that page's champion discards candidates too early. Keeping up to the global limit per page is safe because any lower local item already has enough items ahead of it.

## Refresh without an endless test

A production display would schedule a new snapshot periodically. Use a bounded loop for the lab. Accept a round count and a delay in seconds, refresh immediately, and sleep only between rounds. A zero delay allows a fast replay. Time spent fetching adds to the interval with this simple approach. For a fixed cadence choose deadlines using a monotonic clock and decide how to handle overruns.

Write a new board to a separate file. Replace the published one only after validation. A real collector should also record the snapshot version and reject mixtures of pages from different releases. Our immutable fixture supplies that guarantee. Keep diagnostics away from standard output because the tests consume the displayed records.

## Four workers in one process

Assign one page to each thread. Give it a private buffer and success flag. The main thread owns the job array until every join completes. It can copy completed blocks to the combined array and sort once. No lock is needed for distinct job objects. A worker must never call the display routine on an array still being filled by peers. Check that the threaded board matches the serial board all the way to the cutoff.

## Four processes with one board

~~~widget mpi-flow
~~~

Each rank reads its own page. Root participates by reading page one. Passing a Quote pointer across processes cannot transfer a string. For this feed you can pack the symbol suffix and cap into a pair of integers. The suffix needs leading zeros restored when formatting. Every rank sends sixty integers. The root receives two hundred forty and reconstructs one hundred twenty records. This avoids depending on structure padding. With uneven page lengths you would exchange counts first and use a variable length gather.

> [!check] Check yourself
> If rank two cannot read its file, what happens when it simply returns while its peers enter Gather? They may wait forever. Report a collective failure or abort the job. A partial ranking would be misleading.

The graded stages isolate each technique. The serial, threaded and MPI versions all accept a smaller display limit for quick comparisons. For the full display enter 100. Compare exact records across implementations. A tiny local dataset may run faster serially because launching workers and curl processes costs time. The objective is agreement under different ways of distributing work.

@@ quiz
? What is `30*(3-1)` for page three's starting offset?
- 90
* 60
- 30
! Two earlier blocks occupy sixty records.

? How many rows does `sed -n '1,100p'` select from 120?
- 99
- 101
* 100
! Both endpoints are included.

? Can we retain only one winner per page?
* No
- Yes
- Only for four pages
! A page can contribute many top entries.

? What is the per rank gather count with two ints per row?
- 240
* 60
- 30
! Thirty pairs travel per sender.

? Who may sort after the joins?
- Any unfinished worker
- Only the OS
* The coordinator
! All writes have completed.

? What determines whether the threaded version passes?
* Exact ordered records
- Lower elapsed time
- A particular finish order
! The result must agree across schedules.

@@ task
Exam-style shell task. Argument one is a page number 1 through 4. Fetch stocksN.html using curl and print the first data symbol alone.

@@ hints
- Use a quoted file URL.
- Let awk read the whole stream to avoid breaking the pipe.

@@ spec
fixture: s3-mock-site

@@ cases
name: Sample 1
args: 1
--- stdout
X001
====
name: Sample 2
args: 4
--- stdout
X091

@@ starter
#!/bin/bash
# TODO
:

@@ solution
#!/bin/bash
set -o pipefail
curl -fsS "file://$PWD/stocks$1.html" | awk -F'[<>]' '/^<tr><td>/ && !seen++ {print $5}'

@@ task2
Read one line under 200 bytes. Call the supplied parse function and print symbol, cap and change separated by spaces, or INVALID for a malformed row. Accept only a complete listing row.

@@ hints2
- Keep the input and the destination record separate.

@@ spec2
runner: native

@@ cases2
name: Sample 1
stdin: <tr><td>X001</td><td>137</td><td>-4</td></tr>\n
--- stdout
X001 137 -4
====
name: Sample 2
stdin: <tr><td>X002</td><td>174</td><td>0</td>\n
--- stdout
INVALID
====
name: Sample 3
stdin: <td>999</td>\n
--- stdout
INVALID

@@ starter2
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
    /* TODO */
    return 0;
}

@@ solution2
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
    char line[200];
    struct Quote q;
    if (fgets(line,sizeof line,stdin) && parse(line,&q))
        printf("%s %d %d\n",q.symbol,q.cap,q.change);
    else puts("INVALID");
}

@@ task3
Read an integer k from 1 through 100. Use fetch for pages 1 through 4 then display the top k across all pages. Print symbol and cap per line separated by one space.

@@ hints3
- Give each page 30 consecutive slots.
- Use one display call.

@@ spec3
fixture: s3-mock-site

@@ cases3
name: Sample 1
stdin: 3\n
--- stdout
X085 220
X049 219
X013 218
====
name: Sample 2
stdin: 100\n
--- stdout
X085 220
X049 219
X013 218
X098 217
X062 216
X026 215
X111 214
X075 213
X039 212
X003 211
X088 210
X052 209
X016 208
X101 207
X065 206
X029 205
X114 204
X078 203
X042 202
X006 201
X091 200
X055 199
X019 198
X104 197
X068 196
X032 195
X117 194
X081 193
X045 192
X009 191
X094 190
X058 189
X022 188
X107 187
X071 186
X035 185
X120 184
X084 183
X048 182
X012 181
X097 180
X061 179
X025 178
X110 177
X074 176
X038 175
X002 174
X087 173
X051 172
X015 171
X100 170
X064 169
X028 168
X113 167
X077 166
X041 165
X005 164
X090 163
X054 162
X018 161
X103 160
X067 159
X031 158
X116 157
X080 156
X044 155
X008 154
X093 153
X057 152
X021 151
X106 150
X070 149
X034 148
X119 147
X083 146
X047 145
X011 144
X096 143
X060 142
X024 141
X109 140
X073 139
X037 138
X001 137
X086 136
X050 135
X014 134
X099 133
X063 132
X027 131
X112 130
X076 129
X040 128
X004 127
X089 126
X053 125
X017 124
X102 123
X066 122
X030 121

@@ starter3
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
int main(void) {
    struct Quote all[120];
    int k;
    if (scanf("%d",&k)!=1 || k<1 || k>100) return 1;
    for (int p=1;p<=4;++p)
        if (!fetch(p,all+30*(p-1))) return 1;
    display(all,120,k);
}

@@ task4
Bash arguments are a positive round count and nonnegative delay in seconds. Each round fetch all four trusted snapshots, rank by descending numeric cap then ascending symbol and atomically replace board.txt with the top 100 in stage three format. Print only the round number starting at 1, winning symbol and cap separated by spaces. Sleep between rounds.

@@ hints4
- Use a temporary file and mv.
- Use sed to select the first hundred while consuming the whole pipe.

@@ spec4
fixture: s3-mock-site

@@ cases4
name: Sample 1
args: 1 0
--- stdout
1 X085 220
--- files
board.txt: |
  X085 220
  X049 219
  X013 218
  X098 217
  X062 216
  X026 215
  X111 214
  X075 213
  X039 212
  X003 211
  X088 210
  X052 209
  X016 208
  X101 207
  X065 206
  X029 205
  X114 204
  X078 203
  X042 202
  X006 201
  X091 200
  X055 199
  X019 198
  X104 197
  X068 196
  X032 195
  X117 194
  X081 193
  X045 192
  X009 191
  X094 190
  X058 189
  X022 188
  X107 187
  X071 186
  X035 185
  X120 184
  X084 183
  X048 182
  X012 181
  X097 180
  X061 179
  X025 178
  X110 177
  X074 176
  X038 175
  X002 174
  X087 173
  X051 172
  X015 171
  X100 170
  X064 169
  X028 168
  X113 167
  X077 166
  X041 165
  X005 164
  X090 163
  X054 162
  X018 161
  X103 160
  X067 159
  X031 158
  X116 157
  X080 156
  X044 155
  X008 154
  X093 153
  X057 152
  X021 151
  X106 150
  X070 149
  X034 148
  X119 147
  X083 146
  X047 145
  X011 144
  X096 143
  X060 142
  X024 141
  X109 140
  X073 139
  X037 138
  X001 137
  X086 136
  X050 135
  X014 134
  X099 133
  X063 132
  X027 131
  X112 130
  X076 129
  X040 128
  X004 127
  X089 126
  X053 125
  X017 124
  X102 123
  X066 122
  X030 121
====
name: Sample 2
args: 2 0
--- stdout
1 X085 220
2 X085 220
--- files
board.txt: <exists>
next.txt: <absent>

@@ starter4
#!/bin/bash
# TODO
:

@@ solution4
#!/bin/bash
set -eo pipefail
for ((i=1;i<=$1;i++)); do
    for p in 1 2 3 4; do
        curl -fsS "file://$PWD/stocks$p.html"
    done | awk -F'[<>]' '/^<tr><td>/ {print $5,$9}' |
        LC_ALL=C sort -k2,2nr -k1,1 | sed -n '1,100p' > next.txt
    [[ $(wc -l < next.txt) == 100 ]] || exit 1
    mv next.txt board.txt
    echo "$i $(head -1 board.txt)"
    if ((i<$1)); then sleep "$2"; fi
done

@@ task5
Repeat stage three with one pthread per page. Use the supplied fetch and display functions. Each thread needs its own records. Print only the final board.

@@ hints5
- Put four jobs in main.
- Create all workers before joining.

@@ spec5
fixture: s3-mock-site
runner: valgrind
flags: -pthread

@@ cases5
name: Sample 1
stdin: 3\n
--- stdout
X085 220
X049 219
X013 218
====
name: Sample 2
stdin: 100\n
--- stdout
X085 220
X049 219
X013 218
X098 217
X062 216
X026 215
X111 214
X075 213
X039 212
X003 211
X088 210
X052 209
X016 208
X101 207
X065 206
X029 205
X114 204
X078 203
X042 202
X006 201
X091 200
X055 199
X019 198
X104 197
X068 196
X032 195
X117 194
X081 193
X045 192
X009 191
X094 190
X058 189
X022 188
X107 187
X071 186
X035 185
X120 184
X084 183
X048 182
X012 181
X097 180
X061 179
X025 178
X110 177
X074 176
X038 175
X002 174
X087 173
X051 172
X015 171
X100 170
X064 169
X028 168
X113 167
X077 166
X041 165
X005 164
X090 163
X054 162
X018 161
X103 160
X067 159
X031 158
X116 157
X080 156
X044 155
X008 154
X093 153
X057 152
X021 151
X106 150
X070 149
X034 148
X119 147
X083 146
X047 145
X011 144
X096 143
X060 142
X024 141
X109 140
X073 139
X037 138
X001 137
X086 136
X050 135
X014 134
X099 133
X063 132
X027 131
X112 130
X076 129
X040 128
X004 127
X089 126
X053 125
X017 124
X102 123
X066 122
X030 121

@@ starter5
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
#include <pthread.h>
struct Page { int number, ok; struct Quote rows[30]; };
static void *load_page(void *p) {
    struct Page *job=p;
    job->ok=fetch(job->number,job->rows);
    return NULL;
}
int main(void) {
    /* TODO */
    return 0;
}

@@ solution5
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
#include <pthread.h>
struct Page { int number, ok; struct Quote rows[30]; };
static void *load_page(void *p) {
    struct Page *job=p;
    job->ok=fetch(job->number,job->rows);
    return NULL;
}
int main(void) {
    struct Page jobs[4];
    struct Quote all[120];
    pthread_t ids[4];
    int k;
    if (scanf("%d",&k)!=1 || k<1 || k>100) return 1;
    for (int i=0;i<4;i++) {
        jobs[i].number=i+1;
        if (pthread_create(&ids[i],NULL,load_page,&jobs[i])) exit(1);
    }
    for (int i=0;i<4;i++) {
        if (pthread_join(ids[i],NULL) || !jobs[i].ok) exit(1);
        memcpy(all+i*30,jobs[i].rows,sizeof jobs[i].rows);
    }
    display(all,120,k);
}

@@ task6
Repeat stage three on four MPI ranks, one page per rank including root. Root reads k. Gather pairs of integer suffix and cap, reconstruct four-character symbols and print only at root.

@@ hints6
- Use 60 integers per sender.
- Format suffixes with %03d.

@@ spec6
fixture: s3-mock-site
runner: mpi:4

@@ cases6
name: Sample 1
stdin: 3\n
--- stdout
X085 220
X049 219
X013 218
====
name: Sample 2
stdin: 100\n
--- stdout
X085 220
X049 219
X013 218
X098 217
X062 216
X026 215
X111 214
X075 213
X039 212
X003 211
X088 210
X052 209
X016 208
X101 207
X065 206
X029 205
X114 204
X078 203
X042 202
X006 201
X091 200
X055 199
X019 198
X104 197
X068 196
X032 195
X117 194
X081 193
X045 192
X009 191
X094 190
X058 189
X022 188
X107 187
X071 186
X035 185
X120 184
X084 183
X048 182
X012 181
X097 180
X061 179
X025 178
X110 177
X074 176
X038 175
X002 174
X087 173
X051 172
X015 171
X100 170
X064 169
X028 168
X113 167
X077 166
X041 165
X005 164
X090 163
X054 162
X018 161
X103 160
X067 159
X031 158
X116 157
X080 156
X044 155
X008 154
X093 153
X057 152
X021 151
X106 150
X070 149
X034 148
X119 147
X083 146
X047 145
X011 144
X096 143
X060 142
X024 141
X109 140
X073 139
X037 138
X001 137
X086 136
X050 135
X014 134
X099 133
X063 132
X027 131
X112 130
X076 129
X040 128
X004 127
X089 126
X053 125
X017 124
X102 123
X066 122
X030 121

@@ starter6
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    /* TODO: fetch, gather and display */
    MPI_Finalize();
    return 0;
}

@@ solution6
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

static int fetch(int page, struct Quote *dest) {
    char command[100], line[256];
    if (page<1 || page>4) return 0;
    snprintf(command,sizeof command,"curl -fsS \"file://$PWD/stocks%d.html\"",page);
    FILE *f=popen(command,"r");
    if (!f) return 0;
    int n=0, bad=0;
    while (fgets(line,sizeof line,f)) {
        if (strncmp(line,"<tr>",4)) continue;
        if (n==30 || !parse(line,&dest[n])) bad=1;
        else ++n;
    }
    if (ferror(f)) bad=1;
    return pclose(f)==0 && !bad && n==30;
}
static void display(struct Quote *rows,int n,int limit) {
    qsort(rows,n,sizeof *rows,compare);
    for (int i=0;i<n && i<limit;++i)
        printf("%s %d\n",rows[i].symbol,rows[i].cap);
}
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    if (size!=4) MPI_Abort(world,1);
    int k=0, local[60], combined[240];
    if (!rank && (scanf("%d",&k)!=1 || k<1 || k>100)) MPI_Abort(world,1);
    struct Quote page[30];
    if (!fetch(rank+1,page)) MPI_Abort(world,1);
    for (int i=0;i<30;++i) {
        local[2*i]=atoi(page[i].symbol+1);
        local[2*i+1]=page[i].cap;
    }
    MPI_Gather(local,60,MPI_INT,combined,60,MPI_INT,0,world);
    if (!rank) {
        struct Quote all[120]={0};
        for (int i=0;i<120;++i) {
            int id=combined[2*i];
            if (id<1 || id>120) MPI_Abort(world,1);
            snprintf(all[i].symbol,5,"X%03d",id);
            all[i].cap=combined[2*i+1];
        }
        display(all,120,k);
    }
    MPI_Finalize();
    return 0;
}


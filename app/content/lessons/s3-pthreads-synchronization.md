---
id: s3-pthreads-synchronization
title: Synchronizing shared work
zone: s3
order: 5
week: 11
outcomes: 11
hw: HW9, HW10
emoji: 🔒
minutes: 45
summary: Protect an invariant, wait for a condition and combine private results without losing updates.
challenge: short
challengeTitle: Stale decisions
challenge2: short
challengeTitle2: Reserve bins
challenge3: short
challengeTitle3: Sleeping consumers
challenge4: c-prog
challengeTitle4: Tournament tie
---
@@ body
## A scoreboard with two fields

Two players finish almost together. Your program displays the highest score and the name of whoever earned it. You make each field atomic and still get a complaint. A reader saw one player's name next to another player's score. Can both values be individually valid while the pair is wrong?

Write the promise first. Whenever someone reads the scoreboard, its two fields must describe the same winning submission. We call such a promise an **invariant**. Guard the comparison and both writes with one mutex. Readers that run during the contest must take that same mutex around both reads. Once every writer has joined, a sole remaining reader can inspect the final pair directly.

~~~text
worker A   compute ---- [compare and publish] ------ return
worker B       compute ------ wait --------- [compare and publish]
reader     ------------------------------------------ join both -> read
~~~

The brackets mark a critical section. A mutex initialized with `PTHREAD_MUTEX_INITIALIZER` starts unlocked. A successful `pthread_mutex_lock` gives the caller exclusive ownership until it calls `pthread_mutex_unlock`. Keep expensive calculation outside. Check every return path inside the brackets, especially an early return for a losing submission. Forgetting to unlock there can block all later submissions.

~~~widget thread-timeline
~~~

## Do less under the lock

Consider a station with two sensors. Each reports quiet and loud minutes. Let the workers tally separately, then publish a complete pair once per sensor. Run the example and change the second string to all loud minutes. Predict both counters and check their sum against the input lengths.

~~~c run flags="-pthread"
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
static pthread_mutex_t gate = PTHREAD_MUTEX_INITIALIZER;
static int quiet, loud;
static void *measure(void *arg) {
    const char *s = arg;
    int q = 0, l = 0;
    while (*s) {
        if (*s++ == 'L') ++l;
        else ++q;
    }
    pthread_mutex_lock(&gate);
    quiet += q;
    loud += l;
    pthread_mutex_unlock(&gate);
    return NULL;
}
int main(void) {
    pthread_t a, b;
    if (pthread_create(&a,NULL,measure,"LQQ")) exit(1);
    if (pthread_create(&b,NULL,measure,"QLLL")) exit(1);
    if (pthread_join(a,NULL) || pthread_join(b,NULL)) exit(1);
    printf("%d %d\n",quiet,loud);
    pthread_mutex_destroy(&gate);
}
~~~

| Publication | Quiet | Loud |
|---|---|---|
| start | 0 | 0 |
| first sensor publishes first | 2 | 1 |
| second joins the total | 3 | 4 |

Reverse the publication order. The intermediate pair becomes 1 and 3, and the final line remains `3 4`. Integer addition within range gives the same answer either way. For floating point values, different addition orders can round differently. For the scoreboard, equal scores need a rule such as smaller player ID wins. A lock alone gives you no guarantee about which player enters first.

Private histograms generalize the sensor example to many bins. Memory grows with the number of workers times the number of categories. A large sparse key space can make that expensive. In parallel counting sort the histogram describes how much room each key needs. Exclusive prefix sums turn those counts into starting offsets. For counts 2, 0, 3 the offsets are 0, 2, 2. The empty category owns no slots. If workers place records concurrently, reserve separate subranges within each category or they may overwrite each other. Keeping input order among equal keys requires attention to the order of those subranges.

> [!mistake] The check belongs inside
> If two contestants both beat the old score, both may decide to write. Locking just the writes can let the lower score replace the higher one. Repeat the comparison under the lock.

## Waiting for an item

A producer fills a single slot and a consumer empties it. The shared state includes a Boolean full flag and the item. A consumer who finds an empty slot must let the producer acquire the mutex. Sleeping while holding it prevents progress. A condition variable lets you release the mutex and begin waiting as one operation.

~~~text
consumer with mutex                 producer with mutex
while empty, wait on readable       while full, wait on writable
take item and mark empty            put item and mark full
signal writable                     signal readable
unlock                              unlock
~~~

In C the wait is `pthread_cond_wait(&readable, &gate)`. It returns with the mutex reacquired. Always check the predicate again in a loop. Wakeups can be spurious, or another consumer may already have taken the item. The flag remembers the state even when nobody was waiting for a signal. For shutdown, protect a finished flag under the same mutex, broadcast to sleepers and let consumers exit once finished and empty.

## Cycles and phases

Suppose a transfer needs two account locks. One thread holds East and waits for West. Another holds West and waits for East. Neither can reach its unlock. Assign every account a unique number and always acquire the lower number first. A cycle would require strictly increasing numbers all the way back to the starting point. Handle a transfer to the same account separately to avoid acquiring a normal mutex twice.

A barrier solves a different problem. All participants finish writing their own partial tables before any starts reading the other tables. Initialize the barrier with the exact participant count. Every participant calls `pthread_barrier_wait` once per round, including workers with empty partitions. One successful caller receives `PTHREAD_BARRIER_SERIAL_THREAD`. If that caller prepares the next round, use another barrier before peers consume its work.

> [!check] Check yourself
> Can an atomic increment allocate a unique ticket? Yes, use the old value from `atomic_fetch_add` before wraparound. Does that publish a completed scoreboard entry for the ticket? The entry still needs a readiness protocol.

Use `valgrind --tool=helgrind ./scores` locally to investigate conflicting accesses and inconsistent lock order. Ordinary Memcheck focuses on memory errors and leaks. Neither tool explores all possible schedules. Keep the ownership argument alongside your tests.

Try tracing a merge of two already sorted halves. One worker can prepare each half independently. The merge reads both, so it must follow both completions. With only one merge left, joining both workers in the caller gives a simpler boundary than a reusable barrier.

@@ quiz
? What does `pthread_cond_wait(&cv,&m)` hold on successful return?
- No lock
- Every mutex
* m
! The wait reacquires m.

? Which value does `atomic_fetch_add(&x,1)` return?
* The old x
- The new x
- Always zero
! The old value can serve as a ticket.

? Does a mutex guarantee arrival order?
- Yes
* No
- Only for writers
! Exclusion gives no such ordering.

? Who participates in a barrier of four workers?
- Only workers with data
- Only the leader
* All four even with empty ranges
! A skipped arrival can block peers.

? What prevents a two-lock cycle?
* One strict acquisition order
- Sleeping longer
- Reversing order per worker
! A strictly increasing cycle is impossible.

? Why guard both score and name together?
- Strings cannot be shared
* They describe a single result
- It makes addition associative
! Independent reads could mix submissions.

@@ task
Exam practice. Both players snapshot 6 and decide to replace it. Player 1 writes 11, then player 2 writes 9 without rechecking. Enter the final score.

@@ hints
- Follow the specified stores.

@@ answer
= exact: 9

@@ solution
9

@@ task2
Counts are 3, 4, 0, 2. Enter the zero-based starting offset of the last bin.

@@ hints2
- Sum every earlier count.

@@ answer2
= exact: 7

@@ solution2
7

@@ task3
Two consumers wait. One item arrives and both wake. After one takes it, what flag value (0 empty, 1 full) will the other see under the mutex if no further item arrives?

@@ hints3
- Recheck after reacquiring.

@@ answer3
= exact: 0

@@ solution3
0

@@ task4
Read three scores in 0 through 999. Launch one worker per player, IDs 0 through 2 in input order. Under a mutex keep the highest score and smallest ID earning it. Print ID and score separated by a space after joining.

@@ hints4
- Initialize the peak below zero.
- Protect comparison and replacement together.

@@ spec4
runner: valgrind
flags: -pthread

@@ cases4
name: Sample 1
stdin: 4 90 90\n
--- stdout
1 90
====
name: Sample 2
stdin: 0 0 0\n
--- stdout
0 0
====
name: Sample 3
stdin: 12 3 43\n
--- stdout
2 43

@@ starter4
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static int peak, winner;
struct Entry { int id, score; };
static void *submit(void *arg) {
    struct Entry *e = arg;
    pthread_mutex_lock(&lock);
    (void)e; /* TODO: compare and publish */
    pthread_mutex_unlock(&lock);
    return NULL;
}
int main(void) {
    struct Entry e[3];
    pthread_t t[3];
    peak = -1;
    for (int i=0; i<3; ++i) {
        e[i].id = i;
        if (scanf("%d",&e[i].score)!=1) exit(1);
        if (pthread_create(&t[i],NULL,submit,&e[i])) exit(1);
    }
    for (int i=0; i<3; ++i)
        if (pthread_join(t[i],NULL)) exit(1);
    printf("%d %d\n", winner, peak);
    pthread_mutex_destroy(&lock);
}

@@ solution4
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static int peak, winner;
struct Entry { int id, score; };
static void *submit(void *arg) {
    struct Entry *e = arg;
    pthread_mutex_lock(&lock);
    if (e->score > peak || (e->score == peak && e->id < winner)) {
        peak = e->score;
        winner = e->id;
    }
    pthread_mutex_unlock(&lock);
    return NULL;
}
int main(void) {
    struct Entry e[3];
    pthread_t t[3];
    peak = -1;
    for (int i=0; i<3; ++i) {
        e[i].id = i;
        if (scanf("%d",&e[i].score)!=1) exit(1);
        if (pthread_create(&t[i],NULL,submit,&e[i])) exit(1);
    }
    for (int i=0; i<3; ++i)
        if (pthread_join(t[i],NULL)) exit(1);
    printf("%d %d\n", winner, peak);
    pthread_mutex_destroy(&lock);
}


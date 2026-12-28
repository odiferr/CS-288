---
id: s3-pthreads-basics
title: Dividing work with pthreads
zone: s3
order: 4
week: 11
outcomes: 11
hw: HW9
emoji: 🧵
minutes: 45
summary: Give each worker a range, keep arguments alive and collect results after joining.
challenge: trace
challengeTitle: Boundary trace
challenge2: short
challengeTitle2: Ideal ceiling
challenge3: c-prog
challengeTitle3: Squared length
challenge4: c-prog
challengeTitle4: Prime census
---
@@ body
## Two readers, one book

Imagine checking every page of a manual for spelling mistakes. One reader checks the first half and another checks the rest. They can share the book if neither writes on it. Give each reader a separate tally sheet and collect both before announcing a total. That simple ownership rule does most of the work in a parallel program.

A Linux process has its own virtual address space. A second process normally needs a communication mechanism to receive your results. Threads inside one process share globals, heap allocations and file descriptors. Each has its own registers and stack, but another thread can still access a stack object through a pointer. That fact makes passing arguments easy and makes their lifetimes your responsibility.

## Launch and collect

Compile locally with `gcc -pthread pages.c -o pages`. The first argument of `pthread_create` is where the library writes a thread handle. NULL selects default attributes. The third argument names a function taking a single opaque pointer and returning another. The fourth supplies that pointer. Run this and change the middle boundary in both jobs together.

~~~c run flags="-pthread"
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
struct Scan { int start, end, hits; };
static void *scan(void *p) {
    struct Scan *s = p;
    for (int page = s->start; page < s->end; ++page)
        s->hits += page % 3 == 0;
    return s;
}
int main(void) {
    struct Scan job[] = {{1,5,0},{5,10,0}};
    pthread_t id[2];
    for (int k = 0; k < 2; k++)
        if (pthread_create(&id[k], NULL, scan, &job[k])) exit(1);
    for (int k = 0; k < 2; k++) {
        void *result;
        if (pthread_join(id[k], &result)) exit(1);
        struct Scan *s = result;
        printf("%d\n", s->hits);
    }
}
~~~

Expect 1 then 2. Pages 3, 6 and 9 qualify. The second worker could finish first. Printing from the joining loop fixes the display order without imposing an execution order on the scans. Joining waits for termination and makes the completed writes visible. Passing NULL for the second join argument discards the return pointer. You could still inspect the corresponding job afterward.

The example ends the process on a library error. In a reusable function, keep track of successful launches and join those before releasing storage on failure. Pthread calls generally return the error number directly. Pass that number to `strerror` for a diagnostic. A worker returning the address of its own local variable gives you a pointer to storage whose lifetime has ended. Returning a pointer into the caller's still live array avoids that problem.

> [!mistake] Passing the loop counter
> Passing `&k` to every worker shares one changing object. The new thread can start even before the creator returns from the call. Initialize each job before launching its worker.

Try joining each worker immediately after creating it. The totals stay correct, but the second scan cannot begin until the first finishes. Move the joins back into their own loop and draw the overlap that becomes possible. This is why we check numerical results separately from the way work is scheduled.

## Draw the ranges

For n elements and p positive workers, put boundary k at the integer quotient of `k*n/p`. Use a sufficiently wide type for the product. Consecutive boundaries define a half open interval. Its left end belongs to this worker and its right end belongs to the next nonempty interval. The first boundary is zero and the last equals n.

~~~text
index    0 1 | 2 3 | 4 5 6
owner    A A | B B | C C C
~~~

| Worker | Start | Stop before | Count |
|---|---|---|---|
| A | 0 | 2 | 2 |
| B | 2 | 4 | 2 |
| C | 4 | 7 | 3 |

Try three elements and five workers. Repeated boundaries create empty ranges that should return a neutral result. A scalar transformation can write disjoint output elements directly. A vector norm needs partial sums of squares followed by one square root. A dot product also combines partial sums. For a matrix operation, assigning complete output rows or distinct cells gives each destination one writer. Splitting the contributions to the same cell would require an additional combination step.

## Watch an increment disappear

~~~widget thread-timeline
~~~

An ordinary shared `hits++` involves reading a value, computing a successor and storing it. Conflicting unsynchronized ordinary accesses in C cause undefined behavior. To see the logical error safely, force two snapshots before either store. The following replay uses real atomic loads and stores in a single chosen order. Predict the result, then replace both load and store pairs with two calls to `atomic_fetch_add(&total, 1)`.

~~~c run
#include <stdatomic.h>
#include <stdio.h>
int main(void) {
    atomic_int total = 8;
    int a = atomic_load(&total);
    int b = atomic_load(&total);
    atomic_store(&total, a+1);
    atomic_store(&total, b+1);
    printf("%d\n", atomic_load(&total));
}
~~~

Both readers saw eight. Both wrote nine. Individually safe operations still lost an increment because the entire update needed protection. A mutex around the whole operation also works. Private tallies avoid that shared update altogether.

## When parallelism costs more

If a fifth of a run is serial, four ideal workers take `0.2 + 0.8/4` of the original time. Amdahl's law gives a speedup ceiling of 2.5 here. Thread creation, cache traffic and uneven workloads lower it further. Count how many trial divisions a prime test needs compared with rejecting an even number immediately. Equal ranges can have very different costs.

Detached threads release their thread resources automatically at termination. You cannot join them, so arrange independent argument lifetimes and a completion protocol if results matter. Returning from main ends the whole process. For these exercises use joinable workers.

> [!check] Check yourself
> Would separate input strings make `strtok` safe across workers? It uses hidden continuation state. Use `strtok_r` with a separate save pointer per parse. Likewise avoid depending on the sequence from shared `rand` calls. Even when a library serializes access, scheduling decides who gets each value. Give each worker independent generator state for repeatable experiments.

@@ quiz
? What does `pthread_join(t,NULL)` discard?
- All shared writes
* The returned pointer
- The creator's stack
! Completion still synchronizes access.

? What is `7*2/3` with integer operands?
- 5
- 3
* 4
! Division drops the fractional part.

? Which pointer can a finished worker safely return here?
* Its caller-owned job
- Its local loop variable's address
- A freed buffer
! The caller keeps the array alive.

? What does detaching allow?
- Joining twice
* Automatic resource release on termination
- Continuing after process exit
! Detached workers cannot be joined.

? Do two atomic stores guarantee two increments?
- Always
- Only on four cores
* No
! Both can use the same old value.

? Why might a second worker slow a tiny scan?
* Launch overhead
- Joins erase results
- Threads duplicate the entire heap
! Setup can dominate useful work.

@@ task
Exam practice. Enter the printed range lengths separated by spaces.

@@ hints
- Compute boundaries before subtracting.

@@ code
#include <stdio.h>
int main(void) {
    for (int k=0; k<3; ++k)
        printf("%d%c", (k+1)*8/3 - k*8/3, k==2?'\n':' ');
}

@@ expected
2 3 3

@@ solution
2 3 3

@@ task2
One quarter is serial. With three ideal workers, enter the speedup as an integer.

@@ hints2
- Divide one by the remaining time fraction.

@@ answer2
= exact: 2

@@ solution2
2

@@ task3
Use two threads to print the squared Euclidean length of the vector (1,...,n), with 0 through 500 as possible n. The empty vector has squared length zero.

@@ hints3
- Each worker adds squares to its own slot.

@@ spec3
runner: valgrind
flags: -pthread

@@ cases3
name: Sample 1
stdin: 0\n
--- stdout
0
====
name: Sample 2
stdin: 5\n
--- stdout
55
====
name: Sample 3
stdin: 1\n
--- stdout
1
====
name: Sample 4
stdin: 10\n
--- stdout
385

@@ starter3
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
struct Job { int lo, hi, answer; };
void *work(void *arg) {
    struct Job *j = arg;
    for (int i = j->lo; i < j->hi; ++i) {
        /* TODO: update this job */
    }
    return j;
}
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    pthread_t t[2];
    struct Job jobs[2] = {{1,n/2+1,0},{n/2+1,n+1,0}};
    for (int i = 0; i < 2; ++i)
        if (pthread_create(&t[i], NULL, work, &jobs[i])) exit(1);
    for (int i = 0; i < 2; ++i)
        if (pthread_join(t[i], NULL)) exit(1);
    printf("%d\n", jobs[0].answer + jobs[1].answer);
}

@@ solution3
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
struct Job { int lo, hi, answer; };
void *work(void *arg) {
    struct Job *j = arg;
    for (int i = j->lo; i < j->hi; ++i) {
        j->answer += i*i;
    }
    return j;
}
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    pthread_t t[2];
    struct Job jobs[2] = {{1,n/2+1,0},{n/2+1,n+1,0}};
    for (int i = 0; i < 2; ++i)
        if (pthread_create(&t[i], NULL, work, &jobs[i])) exit(1);
    for (int i = 0; i < 2; ++i)
        if (pthread_join(t[i], NULL)) exit(1);
    printf("%d\n", jobs[0].answer + jobs[1].answer);
}

@@ task4
Count primes from 1 through n inclusive using two threads. Read one integer from 0 through 10000 and print only the count.

@@ hints4
- Reject one.
- A composite i has a divisor no greater than its square root.

@@ spec4
runner: valgrind
flags: -pthread

@@ cases4
name: Sample 1
stdin: 1\n
--- stdout
0
====
name: Sample 2
stdin: 2\n
--- stdout
1
====
name: Sample 3
stdin: 19\n
--- stdout
8
====
name: Sample 4
stdin: 10000\n
--- stdout
1229

@@ starter4
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
struct Job { int lo, hi, answer; };
void *work(void *arg) {
    struct Job *j = arg;
    for (int i = j->lo; i < j->hi; ++i) {
        /* TODO: update this job */
    }
    return j;
}
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    pthread_t t[2];
    struct Job jobs[2] = {{1,n/2+1,0},{n/2+1,n+1,0}};
    for (int i = 0; i < 2; ++i)
        if (pthread_create(&t[i], NULL, work, &jobs[i])) exit(1);
    for (int i = 0; i < 2; ++i)
        if (pthread_join(t[i], NULL)) exit(1);
    printf("%d\n", jobs[0].answer + jobs[1].answer);
}

@@ solution4
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
struct Job { int lo, hi, answer; };
void *work(void *arg) {
    struct Job *j = arg;
    for (int i = j->lo; i < j->hi; ++i) {
        if (i < 2) continue;
        int d = 2;
        while (d*d <= i && i%d != 0) ++d;
        j->answer += d*d > i;
    }
    return j;
}
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    pthread_t t[2];
    struct Job jobs[2] = {{1,n/2+1,0},{n/2+1,n+1,0}};
    for (int i = 0; i < 2; ++i)
        if (pthread_create(&t[i], NULL, work, &jobs[i])) exit(1);
    for (int i = 0; i < 2; ++i)
        if (pthread_join(t[i], NULL)) exit(1);
    printf("%d\n", jobs[0].answer + jobs[1].answer);
}


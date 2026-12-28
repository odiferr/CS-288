---
title: Worker coordination
---

~ outcome=11 week=11 hw=HW9 type=trace difficulty=1 time=75
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_create(&id,0,bump,&x);pthread_join(id,0);
printf("%lld", (long long)(x));
~~~
= exact: 14
! The join makes the completed worker store visible.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=1 time=75
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_create(&id,0,bump,&x);pthread_join(id,&ret);
printf("%lld", (long long)(ret==&x));
~~~
= exact: 1
! Join receives the pointer returned by the worker. The pointee remains alive.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=1 time=75
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_t z;pthread_create(&id,0,bump,&x);pthread_create(&z,0,bump,&y);pthread_join(z,0);pthread_join(id,0);
printf("%lld", (long long)(x+y));
~~~
= exact: 38
! Separate destinations allow either finish order with the same sum.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=1 time=75
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_create(&id,0,bump,&x);pthread_join(id,0);pthread_create(&id,0,bump,&x);pthread_join(id,0);
printf("%lld", (long long)(x));
~~~
= exact: 17
! The second worker starts after the first completes so both changes accumulate.

~ outcome=11 week=11 hw=HW9 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(pthread_t[7])));
~~~
= exact: 56
! On this Linux target each handle occupies eight bytes regardless of stack size.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(!!pthread_equal(pthread_self(),pthread_self())));
~~~
- `0`
- `2`
* `1`
! Both handles describe the calling thread. Normalize any nonzero result to one.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=1 time=45
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_create(&id,0,bump,&y);pthread_join(id,0);
printf("%lld", (long long)(x));
~~~
- `24`
- `14`
* `11`
! Changing a distinct argument leaves x untouched even though memory is shared.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=1 time=45
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
int z=x;pthread_create(&id,0,bump,&z);pthread_join(id,0);
printf("%lld", (long long)(z-x));
~~~
- `0`
* `3`
- `14`
! The worker updates a copy. Only the increment contributes to the difference.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
sem_t s; sem_init(&s,0,3); int n;
sem_wait(&s);sem_wait(&s);sem_post(&s);sem_getvalue(&s,&n);
printf("%lld", (long long)(n));
~~~
= exact: 2
! Two successful waits consume permits. One post restores a single permit.

~ outcome=11 week=11 hw=HW9 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int i=0;for(int j=2;j<23;j+=5)i++;
printf("%lld", (long long)(i));
~~~
= exact: 5
! Cyclic worker two takes indices two through twenty-two at stride five.

~ outcome=11 week=11 hw=HW9 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int lo=3*29/6,hi=4*29/6;
printf("%lld", (long long)(hi-lo));
~~~
= exact: 5
! Subtract rounded endpoints instead of rounding the width alone.

~ outcome=11 week=11 hw=HW9 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
int done=0;for(int i=0;i<4;i++)done+=i<17%4;
printf("%lld", (long long)(done));
~~~
= exact: 1
! Only the remainder determines how many workers get a bonus item.

~ outcome=11 week=11 hw=HW9 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does attempting to reserve a permit create another one?
~~~c
sem_t s; sem_init(&s,0,3); int n;
sem_post(&s);sem_getvalue(&s,&n);n;
~~~
- The initial count is ignored
- Semaphores count blocked threads only
* The wrong semaphore operation was used
! Posting increases the available count. Acquisition needs a wait.

~ outcome=11 week=11 hw=HW9 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does this exclusive end miss three tasks?
~~~c
int last=23/5*5;last;
~~~
* Division happens too early
- Indexing starts at one
- Multiplication rounds up
! Floor division drops a tail. Distribute the remainder or extend the last interval.

~ outcome=11 week=11 hw=HW9 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does a saved worker argument lose the original zero even before launch?
~~~c
int i=0;int *p=&i;i=7;*p;
~~~
- The pointer is null
- The compiler changes thread order
* It aliases the loop counter
! Saving an address does not snapshot a counter. Use stable per-worker storage.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int nwork=31;int count=6;
printf("%lld", (long long)(nwork/count+nwork%count));
~~~
- `7`
* `6`
- `5`
! With all leftovers assigned to one worker it gets the base plus one.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int blocks=0;for(int i=0;i<32;i+=7)blocks++;
printf("%lld", (long long)(blocks));
~~~
- `7`
- `4`
* `5`
! The final partial block still needs a launch.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
sem_t s; sem_init(&s,0,3); int n;
sem_trywait(&s);sem_trywait(&s);sem_trywait(&s);
printf("%lld", (long long)(sem_trywait(&s)==-1));
~~~
* `1`
- `0`
- `-1`
! Three permits are exhausted before the fourth attempt. Semaphore failure uses minus one.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int hi=37*2/7;
printf("%lld", (long long)(hi));
~~~
- `9`
- `11`
* `10`
! The exclusive boundary rounds down only after multiplication.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_lock(&m);int e=pthread_mutex_trylock(&m);pthread_mutex_unlock(&m);
printf("%lld", (long long)(e==EBUSY));
~~~
= exact: 1
! The ordinary nonrecursive mutex is busy. Trylock returns immediately.

~ outcome=11 week=11 hw=HW9 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is this final expression false on success?
~~~c
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
int e=pthread_mutex_trylock(&m);if(!e)pthread_mutex_unlock(&m);e!=0;
~~~
- Locking needs two workers
* The status convention is inverted
- Unlock sets e
! A successful pthread call returns zero. Testing for nonzero detects failure.

~ outcome=11 week=11 hw=HW9 type=oneliner difficulty=3 time=130
? Given a joinable finished thread id, write a pthread_join call discarding its result with NULL. Omit the semicolon. Omit optional spaces.
= regex: ^pthread_join\(id,NULL\)$
@@ solution pthread_join(id,NULL)
! A null result destination discards the return pointer but still waits.

~ outcome=11 week=11 hw=HW9 type=oneliner difficulty=3 time=130
? Release held mutex object m with one pthread call using its address. Omit the semicolon. Omit optional spaces.
= regex: ^pthread_mutex_unlock\(&m\)$
@@ solution pthread_mutex_unlock(&m)
! Unlock takes the address of the held mutex. A copy would have a different identity.

~ outcome=11 week=11 hw=HW9 type=oneliner difficulty=3 time=130
? Acquire one permit from semaphore object s using its address and the blocking POSIX call. Omit the semicolon. Omit optional spaces.
= regex: ^sem_wait\(&s\)$
@@ solution sem_wait(&s)
! A successful wait consumes a permit. A post would increase the count.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_lock(&m);
printf("%lld", (long long)(pthread_mutex_unlock(&m)));
~~~
- `2`
- `1`
* `0`
! The final unlock succeeds because the current thread owns the lock.

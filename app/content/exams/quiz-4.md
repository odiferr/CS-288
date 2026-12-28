---
id: quiz-4
title: Quiz 4
minutes: 20
closed_book: true
points: 14
week: 11
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (5 pts)

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=1 time=45
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int g0=0;
printf("%lld", (long long)(g0+0));
~~~
* `0`
- `9`
- `1`
! A start that is already the goal has no paid moves and a zero goal estimate.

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

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=&b;c.next=p;
printf("%lld", (long long)(c.next->next==&c));
~~~
- `0`
- `3`
* `1`
! A link to the middle forms a two-node cycle. There is no null end on this path.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N **q=&h;*q=&c;
printf("%lld", (long long)(h->id));
~~~
- `13`
* `47`
- `28`
! A write through a pointer to the head changes the caller-visible entry.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=1 time=45
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int f=17;
printf("%lld", (long long)(f-h));
~~~
* `8`
- `26`
- `17`
! Subtract the estimate to recover the cost already paid.

@@ section Trace the state (4 pts)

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

~ outcome=8 week=9 hw=HW7 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(h->next->id));
~~~
= exact: 28
! Follow one link before reading the payload.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=2 time=90
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(g+w));
~~~
= exact: 15
! Relaxation charges the traversed edge once. The heuristic is excluded.

~ outcome=11 week=11 hw=HW9 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(pthread_t[7])));
~~~
= exact: 56
! On this Linux target each handle occupies eight bytes regardless of stack size.

@@ section Diagnose or write (2 pts)

~ outcome=11 week=11 hw=HW9 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does a saved worker argument lose the original zero even before launch?
~~~c
int i=0;int *p=&i;i=7;*p;
~~~
- The pointer is null
- The compiler changes thread order
* It aliases the loop counter
! Saving an address does not snapshot a counter. Use stable per-worker storage.

~ outcome=9 week=10 hw=HW8 type=oneliner difficulty=2 time=115
? Write unit Manhattan distance in C using abs on dx then dy and one plus. Omit optional spaces.
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
~~~
= regex: ^abs\(dx\)\+abs\(dy\)$
@@ solution abs(dx)+abs(dy)
! Opposite coordinate signs cannot cancel on a four-way grid.

@@ section Handwritten C (3 pts)

~ outcome=8 week=9 hw=HW7 type=short difficulty=3 time=210
? On paper, write 5 to 12 lines. Define a singly linked Stop with an int delay. Write int late(Stop *p) counting adjacent pairs whose delay strictly increases. Empty input returns zero.
@@ solution
typedef struct Stop { int delay; struct Stop *next; } Stop;
int late(Stop *p) {
    int n = 0;
    for (; p && p->next; p=p->next)
        n += p->delay < p->next->delay;
    return n;
}
@@ rubric
1 point | Define the self link.
1 point | Guard both nodes.
1 point | Advance and count strict increases.
! Testing the current node alone cannot guarantee a next delay.

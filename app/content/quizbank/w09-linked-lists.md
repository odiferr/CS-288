---
title: Links and cursors
---

~ outcome=8 week=9 hw=HW7 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(h->next->id));
~~~
= exact: 28
! Follow one link before reading the payload.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=h;p=p->next->next;
printf("%lld", (long long)(p->id));
~~~
= exact: 47
! Moving a local cursor twice reaches the tail.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
h->next=&c;
printf("%lld", (long long)(h->next->id));
~~~
= exact: 47
! Bypass the middle without moving the tail.

~ outcome=8 week=9 hw=HW7 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(sizeof(N)));
~~~
= exact: 16
! Alignment inserts padding between the integer and pointer on this ABI.

~ outcome=8 week=9 hw=HW7 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(sizeof(N[5])));
~~~
= exact: 80
! Array stride includes structure padding for every node.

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

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N d={8,&c};
printf("%lld", (long long)(d.next==b.next));
~~~
- `47`
- `0`
* `1`
! Different predecessors can share the same suffix.

~ outcome=8 week=9 hw=HW7 type=memory difficulty=1 time=90
? Node a starts at 0x6400. Where is its next pointer stored? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= exact: 0x6408
! Include the alignment gap after id. The next field begins eight bytes into the node.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=h->next;p->id+=6;
printf("%lld", (long long)(b.id));
~~~
= exact: 34
! The stored pointer aliases the actual middle node.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N copy=*h;copy.next->id=50;
printf("%lld", (long long)(b.id));
~~~
= exact: 50
! A shallow structure copy retains the original successor address.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
int n=0;for(N *p=h;p;p=p->next)n+=p->id;
printf("%lld", (long long)(n));
~~~
= exact: 88
! Include the terminal node before advancing to null.

~ outcome=8 week=9 hw=HW7 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(offsetof(N,next)));
~~~
= exact: 8
! The pointer starts at its alignment boundary after the integer.

~ outcome=8 week=9 hw=HW7 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(sizeof h));
~~~
= exact: 8
! The head stores one address independent of list length.

~ outcome=8 week=9 hw=HW7 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why did the intended payload update fail?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N copy=b;copy.id=90;b.id;
~~~
- Links overwrite ids
* Only a copy changed
- Ids are constant
! A local structure duplicates the scalar field. Edit through a pointer to reach b.

~ outcome=8 week=9 hw=HW7 type=oneliner difficulty=2 time=115
? Read the tail id from h using arrow operators only. Omit the semicolon. Omit optional spaces.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= regex: ^h->next->next->id$
@@ solution h->next->next->id
! Three nodes mean two hops from the head.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N **q=&a.next;*q=c.next;
printf("%lld", (long long)(a.next==NULL));
~~~
* `1`
- `3`
- `0`
! The tail link contains null so the first node now ends the chain.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=h;h=h->next;
printf("%lld", (long long)(p->id));
~~~
- `47`
- `28`
* `13`
! Advancing h leaves another pointer to the first live node.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N t={71,h->next};h->next=&t;
printf("%lld", (long long)(t.next->id));
~~~
- `71`
* `28`
- `13`
! Save the former successor inside the inserted node.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=&a;while(p->next)p=p->next;
printf("%lld", (long long)(p==&c));
~~~
- `0`
- `2`
* `1`
! The guard stops at the last node before a null step.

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

~ outcome=8 week=9 hw=HW7 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is the node count short?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
int n=0;for(N *p=h;p->next;p=p->next)n++;n;
~~~
- The first pointer is null
- It advances twice
* It counts links
! The final node has no successor and fails the guard.

~ outcome=8 week=9 hw=HW7 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does the new head point to itself?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
h=&b;b.next=h;b.next==&b;
~~~
* The old address was replaced too early
- Struct assignment copies all nodes
- Null terminates automatically
! The new head already names b when its link is assigned.

~ outcome=8 week=9 hw=HW7 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does the tail cache still name a detached node?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *tail=&c;b.next=NULL;tail==&c;
~~~
* Only the predecessor link changed
- The cache stores a deep copy
- Null clears the entire list
! The separate tail variable needs repair after detachment.

~ outcome=8 week=9 hw=HW7 type=oneliner difficulty=3 time=130
? Read the head id from h using star and dot in C. Omit the semicolon. Omit optional spaces.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= regex: ^\(\*h\)\.id$
@@ solution (*h).id
! Parentheses dereference before member selection.

~ outcome=8 week=9 hw=HW7 type=oneliner difficulty=3 time=130
? Test for a singleton using h, one arrow and equality against NULL on the right. Omit optional spaces.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= regex: ^h->next==NULL$
@@ solution h->next==NULL
! A singleton has no successor. The head is known nonnull.

~ outcome=8 week=9 hw=HW7 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N *p=h,*q=h;while(q&&q->next){p=p->next;q=q->next->next;};
printf("%lld", (long long)(p->id));
~~~
- `13`
- `47`
* `28`
! The fast cursor can take just one double step here.

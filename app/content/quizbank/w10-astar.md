---
title: Frontier costs
---

~ outcome=9 week=10 hw=HW8 type=trace difficulty=1 time=75
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(g+h));
~~~
= exact: 20
! Priority includes cost paid and estimated cost left.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=1 time=75
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(g+w+t));
~~~
= exact: 21
! Use the successor estimate after paying for the edge.

~ outcome=9 week=10 hw=HW8 type=short difficulty=1 time=65
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(w+t-h));
~~~
= exact: 1
! The consistency slack subtracts the current estimate from edge plus successor estimate.

~ outcome=9 week=10 hw=HW8 type=short difficulty=1 time=65
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
old=18;
printf("%lld", (long long)(old-(g+w)));
~~~
= exact: 3
! The improvement equals old cost less the new tentative path.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=1 time=45
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(h<=9));
~~~
- `9`
* `1`
- `0`
! An estimate equal to the true remaining cost is admissible at that state.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=1 time=45
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int a=8+7,b=12+2;
printf("%lld", (long long)(a<b));
~~~
* `0`
- `4`
- `1`
! The more expensive prefix can have the smaller total estimate.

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

~ outcome=9 week=10 hw=HW8 type=trace difficulty=2 time=90
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(g+w));
~~~
= exact: 15
! Relaxation charges the traversed edge once. The heuristic is excluded.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=2 time=90
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(abs(8-3)+abs(1-7)));
~~~
= exact: 11
! Four-way unit steps require both coordinate differences.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=2 time=90
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int f[]={18,14,14};int best=0;for(int i=1;i<3;i++)if(f[i]<f[best])best=i;
printf("%lld", (long long)(best));
~~~
= exact: 1
! Strict improvement preserves the first minimum on a tie.

~ outcome=9 week=10 hw=HW8 type=short difficulty=2 time=80
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int open=11;
printf("%lld", (long long)(open-1+4-2));
~~~
= exact: 12
! Remove the popped entry and exclude two duplicates among four children.

~ outcome=9 week=10 hw=HW8 type=short difficulty=2 time=80
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int goal=22;
printf("%lld", (long long)(goal-(g+h)));
~~~
= exact: 2
! The gap compares an incumbent against this possible lower bound.

~ outcome=9 week=10 hw=HW8 type=oneliner difficulty=2 time=115
? Write the local consistency test in C with h on the left and w then t on the right. Omit optional spaces.
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
~~~
= regex: ^h<=w\+t$
@@ solution h<=w+t
! Consistency bounds the parent estimate by one edge plus the child estimate.

~ outcome=9 week=10 hw=HW8 type=oneliner difficulty=2 time=115
? Write unit Manhattan distance in C using abs on dx then dy and one plus. Omit optional spaces.
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
~~~
= regex: ^abs\(dx\)\+abs\(dy\)$
@@ solution abs(dx)+abs(dy)
! Opposite coordinate signs cannot cancel on a four-way grid.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=2 time=60
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int best=17;
printf("%lld", (long long)(g+h<best));
~~~
* `0`
- `1`
- `17`
! A bound above a known solution cannot improve it when estimates are admissible.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=2 time=60
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int cost[]={3,8,2};
printf("%lld", (long long)(cost[0]+cost[1]+cost[2]));
~~~
- `8`
- `3`
* `13`
! Depth counts edges. Weighted path cost adds their individual weights.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=2 time=60
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int lower=6,other=8;
printf("%lld", (long long)(lower>other?lower:other));
~~~
- `6`
- `14`
* `8`
! Taking the maximum of two valid lower bounds is safe. Adding can double count.

~ outcome=9 week=10 hw=HW8 type=mcq difficulty=2 time=60
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int d=4;
printf("%lld", (long long)(d*3));
~~~
* `12`
- `7`
- `4`
! Four mandatory steps at minimum price three yield a scaled lower bound.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=3 time=105
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int parent[]={-1,0,1,0,2};int d=0;for(int i=4;parent[i]>=0;i=parent[i])d++;
printf("%lld", (long long)(d));
~~~
= exact: 3
! Count parent edges until the root sentinel. State count is one larger.

~ outcome=9 week=10 hw=HW8 type=bug difficulty=3 time=120
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. Which part of A* priority is missing?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
h;
~~~
* Accumulated path cost
- An extra edge penalty
- Remaining estimate
! Ignoring paid cost can favor expensive detours near the goal.

~ outcome=9 week=10 hw=HW8 type=bug difficulty=3 time=120
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. Why is this successor score inflated?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
g+h+w+t;
~~~
- It drops the edge
* It retains the parent estimate
- It ignores the child estimate
! The parent estimate already predicts future travel. Replace it when moving forward.

~ outcome=9 week=10 hw=HW8 type=bug difficulty=3 time=120
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. Why is a cheaper path rejected as no improvement?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
old=20;old<g+w;
~~~
- Old cost is a heuristic
* Comparison is reversed
- The edge is counted twice
! An improvement requires tentative cost below the recorded cost.

~ outcome=9 week=10 hw=HW8 type=bug difficulty=3 time=120
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. Why is this stop test premature?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int goal=23,minOpen=15;goal>0;
~~~
- All estimates must equal costs
* An open bound beats the goal
- The goal must cost zero
! A positive candidate gives no proof that a cheaper path is impossible.

~ outcome=9 week=10 hw=HW8 type=oneliner difficulty=3 time=130
? Test whether a route improves old using the sum of g then w on the left of a strict C comparison. Omit optional spaces.
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
~~~
= regex: ^g\+w<old$
@@ solution g+w<old
! Use strict improvement to avoid requeuing equal paths.

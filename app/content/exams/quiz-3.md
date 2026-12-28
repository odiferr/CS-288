---
id: quiz-3
title: Quiz 3
minutes: 20
closed_book: true
points: 14
week: 7
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (5 pts)

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int **q=r+1;
printf("%lld", (long long)(q[-1][1]));
~~~
- `41`
* `19`
- `27`
! A negative row offset returns to the first pointer slot.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
a[0]+=p[1];
printf("%lld", (long long)(*a));
~~~
- `40`
- `54`
* `48`
! The source is the third element because p already skips one.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof s));
~~~
* `6`
- `8`
- `5`
! Storage includes a final null character beyond the visible letters.

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int *q=calloc(6,sizeof *q);int z=q[4];free(q);
printf("%lld", (long long)(z));
~~~
- `6`
- `4`
* `0`
! Successful calloc supplies zero bits before the first read.

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(r[0]==x));
~~~
- `0`
* `1`
- `2`
! Array conversion produces the first element address stored in the slot.

@@ section Trace the state (4 pts)

~ outcome=7 week=6 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(p[-1]));
~~~
= exact: 17
! Step back within the same array before reading.

~ outcome=7 week=7 hw=HW6 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(sizeof y));
~~~
= exact: 12
! The longer backing array has three four-byte cells.

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof a));
~~~
= exact: 16
! Four ints occupy four times the element width.

~ outcome=7 week=6 hw=HW6 type=memory difficulty=1 time=90
? Array a begins at 0x4200. Where does a[3] start? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= exact: 0x420c
! Each index adds four bytes. Three steps add twelve to the hypothetical base.

@@ section Diagnose or write (2 pts)

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Use two bracket subscripts on r to read the middle of the longer row. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^r\[1\]\[1\]$
@@ solution r[1][1]
! Both subscripts are zero based. The middle of three has index one.

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Measure the first pointer slot using C sizeof without parentheses and bracket indexing on r. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^sizeof\s+r\[0\]$
@@ solution sizeof r[0]
! One table element is a pointer even when its target has several cells.

@@ section Handwritten C (3 pts)

~ outcome=7 week=6 hw=HW6 type=short difficulty=3 time=210
? On paper, write 5 to 12 lines. Write int peak(int **rows, int *len, int n) returning the largest last element across n nonempty sensor rows, n positive. Handle all-negative data.
@@ solution
int peak(int **rows, int *len, int n) {
    int best = rows[0][len[0]-1];
    for (int i=1; i<n; ++i) {
        int last = rows[i][len[i]-1];
        if (last > best) best = last;
    }
    return best;
}
@@ rubric
1 point | Seed from an actual row.
1 point | Use each row's own length.
1 point | Return the maximum.
! Seeding with zero invents a reading on all-negative input.

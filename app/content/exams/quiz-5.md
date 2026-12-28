---
id: quiz-5
title: Quiz 5
minutes: 20
closed_book: true
points: 14
week: 13
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (5 pts)

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=1 time=45
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Alltoall(a,1,MPI_INT,b,1,MPI_INT,C);
if(r==1) printf("%lld", (long long)(b[2]));
~~~
* `21`
- `33`
- `31`
! The third received slot comes from rank two at the index for destination one.

~ outcome=13 week=13 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li + li')['class'][0]
~~~
- `wide`
- `hot`
* `cold`
! The adjacent sibling of the first item is the second. Read its first class token.

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=1 time=45
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Bcast(a+2,1,MPI_INT,3,C);
if(r==1) printf("%lld", (long long)(a[1]));
~~~
- `41`
* `11`
- `42`
! The broadcast overwrites index two only. The previous cell remains local.

~ outcome=13 week=13 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('[href^="/"]'))
~~~
* `1`
- `0`
- `2`
! A starts-with test admits root-relative paths only here.

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=1 time=45
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Reduce(&x,&y,1,MPI_INT,MPI_MAX,1,C);
if(r==1) printf("%lld", (long long)(y));
~~~
- `12`
- `50`
* `14`
! Maximum reduction chooses the largest input. Root one receives it.

@@ section Trace the state (4 pts)

~ outcome=13 week=13 type=short difficulty=1 time=65
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('li > a'))
~~~
= exact: 1
! Only direct children qualify. A nested span interrupts the relationship.

~ outcome=13 week=13 type=trace difficulty=1 time=75
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('#bay')['data-n']
~~~
= exact: 007
! Attribute access preserves leading zeros as text.

~ outcome=12 week=12 hw=HW10 type=short difficulty=2 time=80
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
int n=41;
if(r==1) printf("%lld", (long long)(n/size+(r<n%size)));
~~~
= exact: 10
! Only the lowest remainder ranks receive one extra slot.

~ outcome=12 week=12 hw=HW10 type=short difficulty=1 time=65
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
if(r==1) printf("%lld", (long long)((r+size-1)%size));
~~~
= exact: 0
! Add communicator size before remainder to wrap the left neighbor safely.

@@ section Diagnose or write (2 pts)

~ outcome=13 week=13 type=oneliner difficulty=2 time=115
? Count list items with Python len around s.select using a single-quoted tag. Omit optional spaces.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
~~~
= regex: ^len\(s\.select\('li'\)\)$
@@ solution len(s.select('li'))
! Count matching nodes before extracting text to include blank rows.

~ outcome=12 week=12 hw=HW10 type=oneliner difficulty=1 time=100
? Write the MPI barrier call on C without a semicolon. Omit optional spaces.
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
~~~
= regex: ^MPI_Barrier\(C\)$
@@ solution MPI_Barrier(C)
! Every member enters the same communicator barrier. No root argument exists.

@@ section Handwritten C (3 pts)

~ outcome=12 week=12 hw=HW10 type=short difficulty=3 time=210
? On paper, write 5 to 12 lines. Write int high(int local) called by every MPI_COMM_WORLD process. Use a collective to find the maximum integer tide reading and return that maximum on every rank.
@@ solution
int high(int local) {
    int best;
    MPI_Allreduce(&local, &best, 1, MPI_INT,
                  MPI_MAX, MPI_COMM_WORLD);
    return best;
}
@@ rubric
1 point | Provide a destination.
1 point | Use matching type and MAX.
1 point | Deliver and return the result everywhere.
! A root-only reduction leaves other ranks without a result.

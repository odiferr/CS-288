---
id: final
title: Final
minutes: 150
closed_book: true
points: 50
week: 15
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (19 pts)

~ outcome=2 week=3 hw=HW2 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
IFS=: read -r a b <<< 'm:n:p'; echo "$b"
~~~
- `p`
- `n`
* `n:p`
! The last destination absorbs remaining fields and separators.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d *(lane+3)-lane[2]
~~~
- `-4`
- `1`
* `4`
! Read two adjacent payloads before subtracting.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(s[1]));
~~~
- `0`
* `119`
- `115`
! ASCII character codes are numeric when converted to an integer.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'xy\n' | tr xy yx
~~~
- `yy`
* `yx`
- `xx`
! Translation is simultaneous. Replacement bytes are never translated again.

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
int got=fread(buf,4,3,f);rewind(f);fseek(f,got*3,SEEK_SET);fscanf(f,"%d",&n);
printf("%lld", (long long)(n+got));
~~~
- `731`
* `733`
- `3`
! The first operation returns two whole objects. Seek to byte six to parse the final number before adding the count.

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

~ outcome=13 week=14 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
parse_qs('k=red&k=blue')['k'][-1]
~~~
* `blue`
- `red`
- `k`
! Repeated query fields produce a list in arrival order.

~ outcome=11 week=11 hw=HW9 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(!!pthread_equal(pthread_self(),pthread_self())));
~~~
- `0`
- `2`
* `1`
! Both handles describe the calling thread. Normalize any nonzero result to one.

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

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=2 time=60
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Allreduce(&x,&y,1,MPI_INT,MPI_MIN,C);
if(r==1) printf("%lld", (long long)(y));
~~~
- `0`
* `11`
- `12`
! Minimum selects a value rather than the rank owning it.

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

~ outcome=13 week=13 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li').get('title','none')
~~~
* `none`
- `Pier`
- `hot`
! The fallback applies when the attribute is absent even on a matched node.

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

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=3 time=75
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Sendrecv(&x,1,MPI_INT,(r+1)%4,6,&y,1,MPI_INT,(r+3)%4,6,C,MPI_STATUS_IGNORE);
if(r==1) printf("%lld", (long long)(y));
~~~
- `13`
* `11`
- `12`
! The sender is the previous rank. The outgoing destination lies in the other direction.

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

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=2 time=60
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Exscan(&x,&y,1,MPI_INT,MPI_SUM,C);
if(r==1) printf("%lld", (long long)(y));
~~~
* `11`
- `23`
- `12`
! Exclusive scan at rank one receives only the earlier contribution.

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

~ outcome=13 week=14 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
urljoin(base,'?p=8')
~~~
- `https://dock.test/maps/?p=8`
* `https://dock.test/maps/day?p=8`
- `https://dock.test/?p=8`
! A query-only reference preserves the path and replaces the query.

@@ section Trace the state (17 pts)

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir -p lab/red; cd lab/red; basename "$PWD"
~~~
= exact: red
! The last component names the working directory even after a multi-level change.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo '<i>x</i>' | sed 's/<.*>/Z/'
~~~
= exact: Z
! Longest matching takes everything through the final closing bracket.

~ outcome=6 week=8 hw=HW10 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int count[10]={0};for(int i=0;i<5;i++)count[a[i]%10]++;
printf("%lld", (long long)(count[2]));
~~~
= exact: 3
! Increment once per key whose last digit is two.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int *t=r[0];r[0]=r[1]+1;r[1]=t;*r[1]+=r[0][1];
printf("%lld", (long long)(x[0]-y[1]));
~~~
= exact: 24
! The shifted first pointer starts at the middle of y. Its index one reaches the original tail.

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

~ outcome=9 week=10 hw=HW8 type=trace difficulty=2 time=90
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(abs(8-3)+abs(1-7)));
~~~
= exact: 11
! Four-way unit steps require both coordinate differences.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('a').get_text(strip=True)
~~~
= exact: Pier
! The first matching anchor supplies text. Strip trims outer whitespace.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=3 time=105
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Scatter(a,2,MPI_INT,b,2,MPI_INT,0,C);
if(r==1) printf("%lld", (long long)(b[1]));
~~~
= exact: 3
! Each rank gets a pair. The second slot is one beyond the chunk start.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
sem_t s; sem_init(&s,0,3); int n;
sem_wait(&s);sem_wait(&s);sem_post(&s);sem_getvalue(&s,&n);
printf("%lld", (long long)(n));
~~~
= exact: 2
! Two successful waits consume permits. One post restores a single permit.

~ outcome=8 week=9 hw=HW7 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
N **q=&h->next;N *t=*q;*q=t->next;t->next=h;h=t;
printf("%lld", (long long)(h->next->next->id));
~~~
= exact: 47
! The middle moves to the front. Its old predecessor now points directly to the tail.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=2 time=90
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Allreduce(&x,&y,1,MPI_INT,MPI_SUM,C);
if(r==1) printf("%lld", (long long)(y));
~~~
= exact: 50
! All ranks contribute once and all receive the sum.

~ outcome=11 week=11 hw=HW9 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
int done=0;for(int i=0;i<4;i++)done+=i<17%4;
printf("%lld", (long long)(done));
~~~
= exact: 1
! Only the remainder determines how many workers get a bonus item.

~ outcome=8 week=9 hw=HW7 type=memory difficulty=1 time=90
? Node a starts at 0x6400. Where is its next pointer stored? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= exact: 0x6408
! Include the alignment gap after id. The next field begins eight bytes into the node.

~ outcome=9 week=10 hw=HW8 type=short difficulty=1 time=65
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
old=18;
printf("%lld", (long long)(old-(g+w)));
~~~
= exact: 3
! The improvement equals old cost less the new tentative path.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select('a')[1]['href']
~~~
= exact: ice
! Index one selects the second link. Attribute lookup leaves it relative.

~ outcome=9 week=10 hw=HW8 type=short difficulty=2 time=80
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int goal=22;
printf("%lld", (long long)(goal-(g+h)));
~~~
= exact: 2
! The gap compares an incumbent against this possible lower bound.

~ outcome=13 week=13 type=short difficulty=2 time=80
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(s.select('li a'))
~~~
= exact: 2
! The descendant combinator allows intermediate elements.

@@ section Diagnose or write (11 pts)

~ outcome=5 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Write the C expression masking unsigned decimal 37 with unsigned decimal one using bitwise AND and lowercase u suffixes. Omit optional spaces.
= regex: ^37u&1u$
@@ solution 37u&1u
! A low-bit mask yields parity without moving higher bits.

~ outcome=6 week=8 hw=HW10 type=oneliner difficulty=2 time=115
? Use a bitwise AND of k and a decimal mask to select the low hexadecimal digit. Omit optional spaces.
~~~c
int k=7863, a[]={42,17,12,92,58};
~~~
= regex: ^k&15$
@@ solution k&15
! Four low bits select one of sixteen bins.

~ outcome=2 week=3 hw=HW3 type=oneliner difficulty=3 time=130
? Discard the first two of four positional arguments using shift and a decimal count.
= regex: ^shift\s+2$
@@ solution shift 2
! An explicit count drops both leading arguments at once.

~ outcome=8 week=9 hw=HW7 type=oneliner difficulty=2 time=115
? Read the tail id from h using arrow operators only. Omit the semicolon. Omit optional spaces.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= regex: ^h->next->next->id$
@@ solution h->next->next->id
! Three nodes mean two hops from the head.

~ outcome=12 week=12 hw=HW10 type=oneliner difficulty=2 time=115
? Use MPI_Comm_size on C to store the process count in int y. Omit the semicolon. Omit optional spaces.
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
~~~
= regex: ^MPI_Comm_size\(C,&y\)$
@@ solution MPI_Comm_size(C,&y)
! Size counts all members including rank zero.

~ outcome=11 week=11 hw=HW9 type=oneliner difficulty=3 time=130
? Acquire one permit from semaphore object s using its address and the blocking POSIX call. Omit the semicolon. Omit optional spaces.
= regex: ^sem_wait\(&s\)$
@@ solution sem_wait(&s)
! A successful wait consumes a permit. A post would increase the count.

~ outcome=11 week=11 hw=HW9 type=oneliner difficulty=3 time=130
? Release held mutex object m with one pthread call using its address. Omit the semicolon. Omit optional spaces.
= regex: ^pthread_mutex_unlock\(&m\)$
@@ solution pthread_mutex_unlock(&m)
! Unlock takes the address of the held mutex. A copy would have a different identity.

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

~ outcome=13 week=13 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why does this miss the highlighted list items?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select('li hot')
~~~
- Whitespace requests a sibling
* The selector searches for a tag
- The parser drops classes
! Whitespace requests a descendant tag named hot. Use a dot for a class token.

~ outcome=12 week=12 hw=HW10 type=bug difficulty=2 time=105
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. Why can this ring rule fail on another rank?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
int dst=r+1;dst<size;
~~~
* The last destination equals size
- Rank one has no successor
- Rank zero cannot receive
! A final rank needs wraparound to reach zero.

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

@@ section Handwritten C (3 pts)

~ outcome=11 week=11 hw=HW9 type=short difficulty=3 time=480
? On paper, write 5 to 12 lines. Write int reserve(pthread_mutex_t *m, int *left) that claims one seat only if available. Return 1 on success and 0 otherwise. All workers share m and left. Assume valid arguments and successful mutex operations.
@@ solution
int reserve(pthread_mutex_t *m, int *left) {
    pthread_mutex_lock(m);
    int ok = *left > 0;
    if (ok) --*left;
    pthread_mutex_unlock(m);
    return ok;
}
@@ rubric
1 point | Lock before checking.
1 point | Decrement only when positive.
1 point | Unlock on both outcomes and return the flag.
! Checking before the lock lets two workers observe the last seat.

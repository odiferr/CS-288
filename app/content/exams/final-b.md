---
id: final-b
title: Final B
minutes: 150
closed_book: true
points: 50
week: 15
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (19 pts)

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int b[]={1,3,0,2};for(int i=1;i<4;i++)b[i]+=b[i-1];
printf("%lld", (long long)(b[2]));
~~~
- `0`
* `4`
- `6`
! The inclusive prefix includes all earlier buckets even if the current one is empty.

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,0,SEEK_END);
printf("%lld", (long long)(ftell(f)));
~~~
* `9`
- `10`
- `8`
! The newline is part of the stored data. A C terminator was never written.

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(r[1]+3-y));
~~~
- `12`
- `2`
* `3`
! The one-past pointer subtracts safely from the same row base.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(((0x17u<<4)|9u)^((0x17u&7u)<<4)));
~~~
- `377`
- `9`
* `265`
! The XOR cancels just the three low bits of the shifted field. The top bit survives.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo aabbb | grep -oE 'ab*' | tail -1
~~~
- `a`
* `abbb`
- `aabbb`
! Star permits an empty run on the first a and all three b characters on the second.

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

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=3 time=75
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Comm d;MPI_Comm_split(C,r%2,-r,&d);MPI_Comm_rank(d,&y);MPI_Comm_free(&d);
if(r==1) printf("%lld", (long long)(y));
~~~
- `3`
* `1`
- `0`
! Odd ranks share a group. Negative keys order rank three ahead of rank one.

~ outcome=13 week=14 type=mcq difficulty=1 time=45
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
unescape('A&amp;B')
~~~
* `A&B`
- `AB`
- `A&amp;B`
! One decoding step restores the literal ampersand between the letters.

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

~ outcome=13 week=13 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('li:last-child').get_text(strip=True)
~~~
* `Fog`
- `Pier`
- `Ice`
! The last sibling contains a plain label without an anchor.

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

~ outcome=12 week=12 hw=HW10 type=mcq difficulty=2 time=60
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Reduce_scatter_block(a,b,1,MPI_INT,MPI_SUM,C);
if(r==1) printf("%lld", (long long)(b[0]));
~~~
- `60`
* `64`
- `11`
! Sum each column across processes then deliver column one to rank one.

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

~ outcome=13 week=14 type=mcq difficulty=2 time=60
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len(set(['dock','Dock','dock']))
~~~
- `3`
- `1`
* `2`
! Exact string equality distinguishes case. Only identical labels merge.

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

@@ section Trace the state (17 pts)

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)((a+4)-p));
~~~
= exact: 3
! One-past is valid for measuring the remaining element count.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch sky; chmod 751 sky; chmod g-x sky; stat -c %a sky
~~~
= exact: 741
! Only the middle octal digit loses its execute bit.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=([7]=lime [2]=rose); echo "${!a[*]}"
~~~
= exact: 2 7
! Indexed keys expand in ascending numeric order regardless of assignment order.

~ outcome=1 week=2 hw=HW1 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
false | true; echo $?
~~~
= exact: 0
! Bash defaults to the final command status.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=1 time=75
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Bcast(&x,1,MPI_INT,2,C);
if(r==1) printf("%lld", (long long)(x));
~~~
= exact: 13
! The root can be nonzero. Its local value replaces every destination.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;
pthread_mutex_lock(&m);int e=pthread_mutex_trylock(&m);pthread_mutex_unlock(&m);
printf("%lld", (long long)(e==EBUSY));
~~~
= exact: 1
! The ordinary nonrecursive mutex is busy. Trylock returns immediately.

~ outcome=13 week=13 type=trace difficulty=2 time=90
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
s.select_one('b').get_text()
~~~
= exact: A&B
! The parser decodes the ampersand entity before returning text.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=1 time=75
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
printf("%lld", (long long)(g+h));
~~~
= exact: 20
! Priority includes cost paid and estimated cost left.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=2 time=90
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Gather(&x,1,MPI_INT,b,1,MPI_INT,1,C);
if(r==1) printf("%lld", (long long)(b[3]));
~~~
= exact: 14
! Gather stores in rank order regardless of root identity.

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

~ outcome=11 week=11 hw=HW9 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int lo=3*29/6,hi=4*29/6;
printf("%lld", (long long)(hi-lo));
~~~
= exact: 5
! Subtract rounded endpoints instead of rounding the width alone.

~ outcome=13 week=13 type=short difficulty=2 time=80
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len('café'.encode())
~~~
= exact: 5
! The accented letter occupies two UTF-8 bytes.

~ outcome=8 week=9 hw=HW7 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
printf("%lld", (long long)(sizeof(N[5])));
~~~
= exact: 80
! Array stride includes structure padding for every node.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=2 time=90
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Allgather(&x,1,MPI_INT,b,1,MPI_INT,C);
if(r==1) printf("%lld", (long long)(b[0]+b[2]));
~~~
= exact: 24
! Every process receives the rank-ordered vector. Select two entries only.

~ outcome=9 week=10 hw=HW8 type=trace difficulty=3 time=105
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int parent[]={-1,0,1,0,2};int d=0;for(int i=4;parent[i]>=0;i=parent[i])d++;
printf("%lld", (long long)(d));
~~~
= exact: 3
! Count parent edges until the root sentinel. State count is one larger.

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

~ outcome=9 week=10 hw=HW8 type=trace difficulty=3 time=105
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int costs[]={20,13,19},est[]={0,8,0},j=0;for(int i=1;i<3;i++)if(costs[i]+est[i]<costs[j]+est[j])j=i;
printf("%lld", (long long)(j));
~~~
= exact: 2
! The cheapest prefix loses after estimates are included. A generated first goal need not win.

@@ section Diagnose or write (11 pts)

~ outcome=4 week=5 hw=HW5 type=oneliner difficulty=2 time=115
? Use p/d and bracket indexing to inspect the fourth lane value.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
= regex: ^p/d\s+lane\[3\]$
@@ solution p/d lane[3]
! The fourth slot has subscript three. Decimal rendering avoids inherited formats.

~ outcome=7 week=7 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does this fail to initialize each cell to one?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
memset(y,1,sizeof y);y[1];
~~~
- It skips the first cell
* It writes bytes
- It clears only pointer slots
! The fill byte repeats in every byte of each int.

~ outcome=1 week=2 hw=HW1 type=oneliner difficulty=3 time=130
? Sort decimal integers from stdin largest first using sort with one combined short flag starting with n.
= regex: ^sort\s+-nr$
@@ solution sort -nr
! Combine numeric comparison and reverse order to place the largest value first.

~ outcome=13 week=13 type=oneliner difficulty=3 time=130
? Use Python urlsplit on base then its hostname property to get only the host. Omit optional spaces.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
~~~
= regex: ^urlsplit\(base\)\.hostname$
@@ solution urlsplit(base).hostname
! Hostname isolates the host from the path and scheme.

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

~ outcome=12 week=12 hw=HW10 type=bug difficulty=3 time=120
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. Why is this predicate wrong for deciding who calls broadcast?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
int root=0;int calls=(r==root);calls;
~~~
- It selects the last rank
- It includes every rank
* It excludes nonroots
! Collective participation includes receivers. A root-only guard omits them.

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

~ outcome=13 week=14 type=bug difficulty=3 time=120
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. Why is the smallest measurement missed?
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
sorted(['9','104','22'])[0]
~~~
- Sort is descending
- Brackets select the last item
* Values are still strings
! Strings compare their first characters before numeric magnitude. Convert before ranking.

~ outcome=8 week=9 hw=HW7 type=oneliner difficulty=3 time=130
? Test for a singleton using h, one arrow and equality against NULL on the right. Omit optional spaces.
~~~c
typedef struct N { int id; struct N *next; } N;
N c={47,NULL}, b={28,&c}, a={13,&b}, *h=&a;
~~~
= regex: ^h->next==NULL$
@@ solution h->next==NULL
! A singleton has no successor. The head is known nonnull.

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

~ outcome=12 week=12 hw=HW10 type=bug difficulty=3 time=120
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. Why is bytes wrong as an MPI_INT count for three ints?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
int bytes=sizeof(int)*3;bytes;
~~~
- It omits the root
* It scales by width twice
- It rounds down
! A typed send expects an element count. Supplying bytes would overread a three-int buffer.

@@ section Handwritten C (3 pts)

~ outcome=9 week=10 hw=HW8 type=short difficulty=3 time=480
? On paper, write 5 to 12 lines. Write int pick(int *g, int *h, int n) for a nonempty A* frontier. Choose minimum f, then minimum h, then earliest index. Sums fit int.
@@ solution
int pick(int *g, int *h, int n) {
    int best = 0;
    for (int i=1; i<n; ++i) {
        int f = g[i]+h[i], b = g[best]+h[best];
        if (f < b || (f == b && h[i] < h[best]))
            best = i;
    }
    return best;
}
@@ rubric
1 point | Compare total scores.
1 point | Break ties by h.
1 point | Preserve the first full tie and return its index.
! Replacing on a complete tie would favor the latest entry.

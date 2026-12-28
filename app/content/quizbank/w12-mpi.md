---
title: MPI data movement
---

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

~ outcome=12 week=12 hw=HW10 type=trace difficulty=1 time=75
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Scan(&x,&y,1,MPI_INT,MPI_SUM,C);
if(r==1) printf("%lld", (long long)(y));
~~~
= exact: 23
! Inclusive scan covers ranks zero through the reporting rank.

~ outcome=12 week=12 hw=HW10 type=short difficulty=1 time=65
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
if(r==1) printf("%lld", (long long)(sizeof(int)*size*2));
~~~
= exact: 32
! Each sender contributes two ints. Reserve room for every rank.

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

~ outcome=12 week=12 hw=HW10 type=short difficulty=2 time=80
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Type_size(MPI_DOUBLE,&y);
if(r==1) printf("%lld", (long long)(y));
~~~
= exact: 8
! Type size reports bytes for one double rather than rank count.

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

~ outcome=12 week=12 hw=HW10 type=oneliner difficulty=2 time=115
? Use MPI_Comm_rank on C to store the rank in int y. Omit the semicolon. Omit optional spaces.
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
~~~
= regex: ^MPI_Comm_rank\(C,&y\)$
@@ solution MPI_Comm_rank(C,&y)
! The output address receives the local rank. The return code records success.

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

~ outcome=12 week=12 hw=HW10 type=bug difficulty=3 time=120
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. Why is this capacity calculation larger than the intended eight int total?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
int count=8;count*size;
~~~
* Count was set to the global length
- Size measures bytes
- Root is excluded
! Scatter sendcount is per recipient. Eight per process demands thirty-two integers.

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

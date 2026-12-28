---
title: Cumulative challenges
---

~ outcome=1 week=2 hw=HW1 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf '2,z\n12,a\n2,b\n' | sort -st, -k1,1n | tail -2 | head -1
~~~
= exact: 2,b
! Stable numeric sorting preserves the two tied arrivals. The middle record is the later tie.

~ outcome=1 week=2 hw=HW1 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'e\ne\nf\nf\nf\n' | uniq -c | sort -nr | head -1 | tr -d ' '
~~~
= exact: 3f
! Remove padding after counting runs. Sorting before counting would compare letters.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=([3]=7 [8]=2); a+=(9); echo "$((a[-1]-a[3]+a[8]))"
~~~
= exact: 4
! Append follows the largest occupied key. Negative one now selects the new tail.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- 'a b' '' c; f(){ echo "$#"; }; f "$@" "$*"
~~~
= exact: 4
! Quoted at includes the empty slot. Quoted star adds one joined argument.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo '11-33-55' | sed -E 's/([0-9]+)-([0-9]+)/\2:\1/g'
~~~
= exact: 33:11-55
! The first pair consumes the shared middle number so the last hyphen survives.

~ outcome=3 week=4 hw=HW4 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'ab\nac\nbc\n' | sed -n '1,2{ /b/!p; }' | grep -o '.$'
~~~
= exact: c
! Negation excludes the first line inside the range. The remaining suffix comes from line two.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=3 time=105
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d (&lane[3]-lane)*sizeof(lane[0])+(tick&7)
~~~
= exact: 15
! The distance is three elements. Convert to bytes before adding the low three bits.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=3 time=105
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d sizeof(lane)/sizeof(lane[1])+*(lane+(tick%4))
~~~
= exact: 23
! The quotient recovers capacity. The remainder selects the final cell.

~ outcome=4 week=5 hw=HW5 type=short difficulty=3 time=95
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d ((tick<<3)^(unsigned)lane[2])&31
~~~
= exact: 23
! Mask after the XOR. Only the shifted low bits and the low five payload bits survive.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=3 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/u (unsigned char)(tick+lane[1])
~~~
- `509`
- `3`
* `253`
! Add the negative sample before reducing to eight bits.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=3 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[(tick>>8)&3]/lane[0]+lane[1]
~~~
- `8`
- `-3`
* `-4`
! The shifted field selects slot two. Integer division happens before adding the signed adjustment.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(((0xefu>>3)^(0x69u<<1))&0x3fu));
~~~
= exact: 15
! Align the two fields in opposite directions before XOR. The mask keeps six positions.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(((0x31u<<5)|(0xdcu>>3))&255u));
~~~
= exact: 59
! The OR packs bits from two bytes. Truncation removes the overflow at the high end.

~ outcome=5 week=5 hw=HW5 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((int8_t)((0x37u<<3)^0x41u)));
~~~
= exact: -7
! Keep the low byte after XOR and interpret its sign on this target.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(((0x17u<<4)|9u)^((0x17u&7u)<<4)));
~~~
- `377`
- `9`
* `265`
! The XOR cancels just the three low bits of the shifted field. The top bit survives.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(float)*8-1-((0x83u>>4)&15u)));
~~~
- `24`
- `31`
* `23`
! Remove one sign bit and the extracted exponent width from binary32 storage.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
int *q=p++;*q+=*p;
printf("%lld", (long long)(*q));
~~~
= exact: 54
! The saved pointer keeps the old address. The advanced cursor supplies the next cell.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
char *q=strchr(s,'l');q[1]=0;
printf("%lld", (long long)(strlen(s+1)));
~~~
= exact: 3
! The terminator moves just past the first l. Skip the initial byte when measuring.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int **q=r+1;int *saved=q[-1];q[-1]=*q;saved[0]+=q[-1][1];
printf("%lld", (long long)(x[0]));
~~~
= exact: 43
! The saved pointer still targets x even after its table slot changes. Add the middle y value.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int *t=r[0];r[0]=r[1]+1;r[1]=t;*r[1]+=r[0][1];
printf("%lld", (long long)(x[0]-y[1]));
~~~
= exact: 24
! The shifted first pointer starts at the middle of y. Its index one reaches the original tail.

~ outcome=7 week=7 hw=HW6 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(sizeof x+sizeof y+sizeof r-sizeof r[1]+sizeof **r));
~~~
= exact: 32
! Combine the two row payloads with one remaining pointer slot and one scalar.

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int grid[3][7];int (*p)[7]=grid+2;
printf("%lld", (long long)(sizeof *p+(p-grid)*sizeof grid[0]));
~~~
- `56`
* `84`
- `30`
! Each pointer step spans a row. Include the current row in addition to the two skipped rows.

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int grid[4][6];int (*p)[6]=grid+3;
printf("%lld", (long long)(sizeof grid-sizeof *p+(p-grid)));
~~~
- `84`
* `75`
- `72`
! Subtract one row in bytes before adding an element distance measured in rows.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fgets(buf,5,f);fseek(f,-1,SEEK_CUR);fgets(buf,5,f);
printf("%lld", (long long)(strlen(buf)+ftell(f)));
~~~
= exact: 9
! The overlap includes the x again. Count the newline and the final stream offset separately.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fscanf(f,"%d",&n);fseek(f,n%5,SEEK_CUR);
printf("%lld", (long long)(fgetc(f)+n));
~~~
= exact: 58
! The comma remains after conversion. The relative seek skips three bytes and reaches the newline.

~ outcome=10 week=7 hw=HW5 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,1,16,f);int hit=!!feof(f);fseek(f,-3,SEEK_END);
printf("%lld", (long long)(hit*100+!!feof(f)*10+fgetc(f)));
~~~
= exact: 155
! The short read sets EOF. Seeking clears it and the next byte is an ASCII digit.

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,1,9,f);int hit=!!feof(f);fgetc(f);int later=!!feof(f);rewind(f);
printf("%lld", (long long)(100*hit+10*later+!!feof(f)));
~~~
- `11`
* `10`
- `110`
! Exact exhaustion leaves EOF clear until the extra read. Rewind clears it again.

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

~ outcome=6 week=8 hw=HW10 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int bucket=0;for(int i=0;i<5;i++)bucket+=a[i]/6%6==k/36%6;
printf("%lld", (long long)(bucket));
~~~
= exact: 2
! Compare the second base-six digit of each key to the third digit of the reference. Truncate before each remainder.

~ outcome=6 week=8 hw=HW10 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int end[]={2,5,5,8};int start=end[1];for(int j=2;j<4;j++)end[j]-=start;
printf("%lld", (long long)(end[3]-end[2]));
~~~
= exact: 3
! Subtract the same saved prefix from both ends. Their difference still measures the last bucket.

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int d=0;for(int u=65535;u;u>>=3)d++;
printf("%lld", (long long)(d*(1<<3)));
~~~
- `40`
* `48`
- `128`
! Six three-bit passes cover sixteen bits. Multiply by eight counters initialized per pass.

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int n=0;for(int i=0;i<5;i++)n+=(a[i]%10<7)||(a[i]%10==7&&i<1);
printf("%lld", (long long)(n));
~~~
* `3`
- `4`
- `1`
! Count all lower digits plus equal digits strictly before index one. A stable sort never counts the item itself.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=3 time=105
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int flag=getopt(argc,argv,"p:");int n=atoi(optarg);
printf("%lld", (long long)(n/10+strlen(argv[optind])+(flag=='p')));
~~~
= exact: 16
! Consume the separate option value before locating the quoted operand. Count its embedded space and the true comparison.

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

~ outcome=9 week=10 hw=HW8 type=trace difficulty=3 time=105
? For A*, g is paid cost, h the current estimate, w the edge price and t the next estimate. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int g=11,h=9,w=4,t=6,old=20,dx=-5,dy=6;
int costs[]={20,13,19},est[]={0,8,0},j=0;for(int i=1;i<3;i++)if(costs[i]+est[i]<costs[j]+est[j])j=i;
printf("%lld", (long long)(j));
~~~
= exact: 2
! The cheapest prefix loses after estimates are included. A generated first goal need not win.

~ outcome=11 week=11 hw=HW9 type=trace difficulty=3 time=105
? Worker definition at file scope.
~~~c
void *bump(void *p){ *(int*)p+=3; return p; }
~~~
Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
pthread_t id; void *ret; int x=11,y=21,n;
pthread_create(&id,0,bump,&x);pthread_join(id,&ret);pthread_create(&id,0,bump,ret);pthread_join(id,0);
printf("%lld", (long long)(*(int*)ret+y));
~~~
= exact: 38
! The first returned address feeds the next worker. Both increments affect x only.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=3 time=105
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Scan(&x,&y,1,MPI_INT,MPI_SUM,C);MPI_Allreduce(&y,b,1,MPI_INT,MPI_SUM,C);
if(r==1) printf("%lld", (long long)(b[0]));
~~~
= exact: 120
! Every prefix contributes to the second sum. Rank zero appears in all four prefixes.

~ outcome=12 week=12 hw=HW10 type=trace difficulty=3 time=105
? Four MPI ranks execute this after initialization. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
MPI_Comm C=MPI_COMM_WORLD; int r,size;
MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size);
int x=11+r,y=0,a[8],b[8]={0}; for(int i=0;i<8;i++) a[i]=10*r+i;
MPI_Comm d;MPI_Comm_split(C,r%2,-r,&d);MPI_Bcast(&x,1,MPI_INT,0,d);MPI_Comm_free(&d);
if(r==1) printf("%lld", (long long)(x));
~~~
= exact: 14
! The odd group elects the higher world rank as local zero because its key is smaller.

~ outcome=13 week=14 type=trace difficulty=3 time=105
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
urljoin(urljoin(base,'../east/'),s.select('a')[1]['href'])
~~~
= exact: https://dock.test/east/ice
! A trailing slash makes east a directory. Resolve the second link relative to that directory.

~ outcome=13 week=14 type=trace difficulty=3 time=105
? Use Python with BeautifulSoup, urllib.parse and html.unescape imported as needed. What is the expression value? Omit string quotes.
~~~python
base="https://dock.test/maps/day?p=3"
s=BeautifulSoup('<ul id="bay" data-n="007"><li class="hot wide"><a href="/pier"> Pier </a></li><li class="cold"><span><a href="ice">Ice</a></span></li><li class="hot">Fog</li></ul><b>A&amp;B</b>',"html.parser")
len({urljoin(base,u).split('#')[0] for u in ['ice','./ice','#ice','ice#x']})
~~~
= exact: 2
! Resolve relative paths before dropping fragments. The fragment-only reference retains the original page and query.

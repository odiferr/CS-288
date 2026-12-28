---
title: Options and radix passes
---

~ outcome=6 week=8 hw=HW10 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(k%10));
~~~
= exact: 3
! The first decimal pass uses the units digit.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(k/10%10));
~~~
= exact: 6
! Drop the units then isolate one digit.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)((k>>4)&15));
~~~
= exact: 11
! A hexadecimal pass uses groups of four bits.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(argc));
~~~
= exact: 4
! A quoted space stays within one argument. Include the program name.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(strlen(argv[3])));
~~~
= exact: 7
! The embedded space is data. The surrounding shell quotes are absent.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
getopt(argc,argv,"p:");
printf("%lld", (long long)(optind));
~~~
= exact: 3
! The next index skips both the flag and its separate argument.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(argv[argc]==NULL));
~~~
= exact: 1
! The sentinel is a null pointer after the last string.

~ outcome=7 week=8 hw=HW7 type=short difficulty=1 time=65
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(getenv("BAY")[0]));
~~~
= exact: 68
! The environment value begins after the separator.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(k/100%10));
~~~
= exact: 8
! The second division boundary exposes the hundreds place.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(k%8));
~~~
= exact: 7
! A base-eight bucket depends on three low bits.

~ outcome=6 week=8 hw=HW10 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(sizeof(int[16])));
~~~
= exact: 64
! A hexadecimal counter table has sixteen four-byte slots.

~ outcome=6 week=8 hw=HW10 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int count[10]={0};for(int i=0;i<5;i++)count[a[i]%10]++;
printf("%lld", (long long)(count[2]));
~~~
= exact: 3
! Increment once per key whose last digit is two.

~ outcome=6 week=8 hw=HW10 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int n=0;for(int u=k;u;u/=10)n++;
printf("%lld", (long long)(n));
~~~
= exact: 4
! Repeated division counts significant decimal digits.

~ outcome=6 week=8 hw=HW10 type=oneliner difficulty=2 time=115
? Use a bitwise AND of k and a decimal mask to select the low hexadecimal digit. Omit optional spaces.
~~~c
int k=7863, a[]={42,17,12,92,58};
~~~
= regex: ^k&15$
@@ solution k&15
! Four low bits select one of sixteen bins.

~ outcome=6 week=8 hw=HW10 type=oneliner difficulty=2 time=115
? Extract the thousands digit of k using plain division then remainder with decimal literals in C. Omit optional spaces.
~~~c
int k=7863, a[]={42,17,12,92,58};
~~~
= regex: ^k/1000%10$
@@ solution k/1000%10
! A thousand is the weight of decimal position three.

~ outcome=6 week=8 hw=HW10 type=oneliner difficulty=2 time=115
? Use a right shift on positive int k to drop its two lowest hex digits. Use a decimal count. Omit optional spaces.
~~~c
int k=7863, a[]={42,17,12,92,58};
~~~
= regex: ^k>>8$
@@ solution k>>8
! A byte shift discards two hexadecimal digits.

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int pos=3;int j=pos++;
printf("%lld", (long long)(j));
~~~
- `2`
- `4`
* `3`
! A start cursor uses the current slot then advances.

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int end=7;int j=--end;
printf("%lld", (long long)(j));
~~~
* `6`
- `8`
- `7`
! An exclusive end must decrease before indexing.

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

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int n=0;for(int i=0;i<5;i++)n+=a[i]/10==1;
printf("%lld", (long long)(n));
~~~
* `2`
- `3`
- `0`
! Test the tens quotient for these two-digit keys. Units are irrelevant.

~ outcome=10 week=8 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
int fd=fileno(f);
printf("%lld", (long long)(lseek(fd,4,SEEK_SET)));
~~~
* `4`
- `0`
- `9`
! A successful descriptor seek returns the new offset. Stream fseek instead returns zero.

~ outcome=6 week=8 hw=HW10 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is this an invalid decimal tens bucket?
~~~c
int k=7863, a[]={42,17,12,92,58};
k/10;
~~~
- The first pass needs a sign bit
- Division rounds upward
* It retains hundreds
! The quotient retains all higher places. Reduce it modulo ten.

~ outcome=6 week=8 hw=HW10 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is this table too short for decimal digits?
~~~c
int k=7863, a[]={42,17,12,92,58};
int bins[9];sizeof bins/sizeof *bins;
~~~
- Zero needs two slots
* It omits bucket nine
- Every key needs a separate bucket
! The digit nine requires a tenth slot because indexing begins at zero.

~ outcome=6 week=8 hw=HW10 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does this place a record outside its bucket?
~~~c
int k=7863, a[]={42,17,12,92,58};
int end=4;end++;
~~~
- It converts to bytes
* It uses the boundary then grows it
- It decrements twice
! An exclusive end must shrink before use when placing from the right.

~ outcome=6 week=8 hw=HW10 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is a maximum of 100 mishandled?
~~~c
int k=7863, a[]={42,17,12,92,58};
int n=0;for(int e=1;e<100;e*=10)n++;n;
~~~
- The radix doubles
* The hundreds pass is missing
- The loop starts at tens
! A strict comparison skips the place equal to a power-of-ten maximum.

~ outcome=6 week=8 hw=HW10 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
int out[5],j=0;for(int i=0;i<5;i++)if(a[i]%10==2)out[j++]=a[i];
printf("%lld", (long long)(out[0]));
~~~
- `92`
- `12`
* `42`
! A stable filter preserves the first arrival even if another key is smaller.

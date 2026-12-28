---
id: midterm-b
title: Midterm B
minutes: 90
closed_book: true
points: 34
week: 9
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (13 pts)

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=2 time=60
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d tick>255
~~~
* `1`
- `515`
- `0`
! The comparison yields a truth value even for a large operand.

~ outcome=2 week=3 hw=HW3 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- q w e; echo "${!#}"
~~~
- `q`
* `e`
- `3`
! Indirect expansion treats the count as the last argument number.

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,5,SEEK_SET);fgets(buf,16,f);
printf("%lld", (long long)(strlen(buf)));
~~~
* `1`
- `3`
- `0`
! Starting at the newline gives a one-character string.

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

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo black | grep -o '[^a]*$'
~~~
- `black`
- `bl`
* `ck`
! The negated class selects the trailing run without a.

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

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'C\nc\nC\n' | uniq -i
~~~
* `C`
- `Cc`
- `c`
! Ignoring case compares all three as one run and retains its first spelling.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
p+=2;
printf("%lld", (long long)(p[-2]));
~~~
- `17`
- `46`
* `23`
! The negative index returns to the original cursor position.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0x15u%8));
~~~
- `21`
* `5`
- `2`
! Only three low bits contribute to this remainder.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
dirname /lake/dock/boat
~~~
- `/lake`
* `/lake/dock`
- `boat`
! Drop just the final component. The leading slash stays.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((0x73u>>4)&7));
~~~
- `3`
* `7`
- `115`
! The mask removes everything above the selected three bits.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'xyyx' | grep -oE '(.)\1'
~~~
- `xy`
- `yx`
* `yy`
! The backreference demands the same character twice.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -o pipefail; (exit 8) | (exit 6) | true; echo $?
~~~
* `6`
- `8`
- `0`
! The rightmost failing stage wins even with a successful last stage.

@@ section Trace the state (11 pts)

~ outcome=7 week=8 hw=HW7 type=short difficulty=1 time=65
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(getenv("BAY")[0]));
~~~
= exact: 68
! The environment value begins after the separator.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch az bx; printf '%s' ?[xz]
~~~
= exact: azbx
! Each glob match becomes an argument and printf reuses its format without separators.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(*p++ + a[0]));
~~~
= exact: 40
! Postfix moves the pointer after supplying the old address.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=3 time=105
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- 'a b' '' c; f(){ echo "$#"; }; f "$@" "$*"
~~~
= exact: 4
! Quoted at includes the empty slot. Quoted star adds one joined argument.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int **q=r+1;int *saved=q[-1];q[-1]=*q;saved[0]+=q[-1][1];
printf("%lld", (long long)(x[0]));
~~~
= exact: 43
! The saved pointer still targets x even after its table slot changes. Add the middle y value.

~ outcome=10 week=7 hw=HW5 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,1,16,f);int hit=!!feof(f);fseek(f,-3,SEEK_END);
printf("%lld", (long long)(hit*100+!!feof(f)*10+fgetc(f)));
~~~
= exact: 155
! The short read sets EOF. Seeking clears it and the next byte is an ASCII digit.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=3 time=105
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int flag=getopt(argc,argv,"p:");int n=atoi(optarg);
printf("%lld", (long long)(n/10+strlen(argv[optind])+(flag=='p')));
~~~
= exact: 16
! Consume the separate option value before locating the quoted operand. Count its embedded space and the true comparison.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=1 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d *(lane+1)+tick
~~~
= exact: 509
! Dereference after one element step before adding the scalar.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(k%10));
~~~
= exact: 3
! The first decimal pass uses the units digit.

~ outcome=3 week=4 hw=HW4 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo mango | grep -bo go | cut -d: -f1
~~~
= exact: 3
! Byte offsets start at zero even though line numbers start at one.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'mist' > fog; wc -l < fog
~~~
= exact: 0
! A final fragment without a newline contributes zero line terminators.

@@ section Diagnose or write (7 pts)

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does this fail to compute four plus one?
~~~c
1u<<2+1;
~~~
* The count becomes three
- The shift goes right
- One is signed
! Addition binds before shifting. Parenthesize the shift to add afterward.

~ outcome=7 week=6 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does a supposed digit replacement shorten the name?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
s[2]=0;strlen(s);
~~~
- The array shrinks
* Numeric zero terminates
- String length counts words
! An embedded zero ends the visible string even though later bytes remain.

~ outcome=2 week=3 hw=HW2 type=oneliner difficulty=3 time=130
? Use echo and double-quoted arithmetic expansion to print nonnegative n modulo 6. Use the bare variable name.
= regex: ^echo\s+"\$\(\(n%6\)\)"$
@@ solution echo "$((n%6))"
! Remainder maps a nonnegative index into six slots. Division gives the block number.

~ outcome=4 week=5 hw=HW5 type=bug difficulty=3 time=120
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
Why does a supposed equality test alter state?
~~~text
p tick=0
~~~
- Zero resets the frame
* A single equals assigns
- Print resumes execution
! Assignment writes into the stopped process. Use double equals to compare.

~ outcome=6 week=8 hw=HW10 type=oneliner difficulty=2 time=115
? Use a right shift on positive int k to drop its two lowest hex digits. Use a decimal count. Omit optional spaces.
~~~c
int k=7863, a[]={42,17,12,92,58};
~~~
= regex: ^k>>8$
@@ solution k>>8
! A byte shift discards two hexadecimal digits.

~ outcome=1 week=2 hw=HW1 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why is the diagnostic absent from the count?
~~~bash
echo bad >&2 | wc -c
~~~
- Wc excludes letters
* It uses descriptor two
- Pipes require a file operand
! A plain pipe transports standard output only.

~ outcome=7 week=7 hw=HW6 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why is this an unreliable row length?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
sizeof *r/sizeof **r;
~~~
* It measures type widths
- It traverses until zero
- It adds both lengths
! A row pointer carries no length. The apparent fit for x is accidental.

@@ section Handwritten C (3 pts)

~ outcome=5 week=5 hw=HW5 type=short difficulty=3 time=480
? On paper, write 5 to 12 lines. Write unsigned changes(unsigned a, unsigned b) counting differing bit positions across two unsigned sensor samples without compiler builtins.
@@ solution
unsigned changes(unsigned a, unsigned b) {
    unsigned mask = a ^ b, n = 0;
    while (mask) {
        n += mask & 1u;
        mask >>= 1;
    }
    return n;
}
@@ rubric
1 point | Use XOR.
1 point | Inspect each differing bit once.
1 point | Terminate and return the count.
! Adding the mask directly would sum position weights.

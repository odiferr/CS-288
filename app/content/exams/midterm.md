---
id: midterm
title: Midterm
minutes: 90
closed_book: true
points: 34
week: 9
---
Work closed book. Each item earns one point except the three-point handwritten task. Ignore trailing newlines in output. Assume required headers and successful setup.

@@ section Choose the result (13 pts)

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(++*p));
~~~
- `23`
- `31`
* `24`
! Prefix increment acts on the dereferenced integer.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'a\nb\nc\n' | head -n -1 | tail -1
~~~
- `a`
- `c`
* `b`
! A negative head count excludes the last record.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch m; chmod 700 m; chmod g=u m; stat -c %a m
~~~
- `707`
* `770`
- `777`
! The equals operation copies all owner bits to the group only.

~ outcome=2 week=3 hw=HW3 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
a=(a b c); unset 'a[1]'; echo "${a[-1]}"
~~~
* `c`
- `a`
- `b`
! A negative index counts from the highest occupied slot.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(float)*8));
~~~
- `23`
* `32`
- `64`
! A binary32 value includes a sign and exponent as well as the stored fraction.

~ outcome=3 week=4 hw=HW4 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'id=43;' | sed -E 's/[^0-9]+//g'
~~~
- `id=43`
* `43`
- `43;`
! Global removal deletes both groups of nondigits.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[1]*2
~~~
- `12`
- `-6`
* `-12`
! A negative integer stays negative when doubled here.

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

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fgetc(f);ungetc('R',f);
printf("%lld", (long long)(fgetc(f)));
~~~
* `82`
- `56`
- `52`
! The pushed byte takes precedence over the underlying second character.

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

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int *q=malloc(sizeof y);memcpy(q,y,sizeof y);y[2]=0;int z=q[2];free(q);
printf("%lld", (long long)(z));
~~~
- `27`
* `35`
- `0`
! Copying integer data creates independent storage.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch sun; chmod 431 sun; stat -c %A sun
~~~
* `-r---wx--x`
- `-rw--wx--x`
- `-r--r-x--x`
! Group digit three combines write and execute. The dash in front marks a regular file.

~ outcome=1 week=2 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'rope\n' | rev | cut -c2-3
~~~
- `ep`
* `po`
- `op`
! Reverse before selecting the middle pair.

@@ section Trace the state (11 pts)

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(strlen(argv[3])));
~~~
= exact: 7
! The embedded space is data. The surrounding shell quotes are absent.

~ outcome=10 week=7 hw=HW5 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fgets(buf,16,f);
printf("%lld", (long long)(strlen(buf)));
~~~
= exact: 6
! A newline that fits stays inside the returned string.

~ outcome=3 week=4 hw=HW4 type=short difficulty=1 time=65
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
echo 'p...q' | grep -Fo . | wc -l
~~~
= exact: 3
! Fixed-string mode gives dot its literal meaning.

~ outcome=7 week=8 hw=HW6 type=trace difficulty=1 time=75
? Run with BAY=Dune ./tide -p 83 "ice bay" using standard main parameters. Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(argv[argc]==NULL));
~~~
= exact: 1
! The sentinel is a null pointer after the last string.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
int *q=p++;*q+=*p;
printf("%lld", (long long)(*q));
~~~
= exact: 54
! The saved pointer keeps the old address. The advanced cursor supplies the next cell.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=3 time=105
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(((0xefu>>3)^(0x69u<<1))&0x3fu));
~~~
= exact: 15
! Align the two fields in opposite directions before XOR. The mask keeps six positions.

~ outcome=4 week=5 hw=HW5 type=short difficulty=2 time=80
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d sizeof &lane
~~~
= exact: 8
! Taking the array address yields a pointer of fixed width.

~ outcome=2 week=3 hw=HW3 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
set -- rain 'sea wind'; shift; echo "$#"
~~~
= exact: 1
! Shift discards one positional argument. Quotes kept sea wind together.

~ outcome=6 week=8 hw=HW10 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)((k>>4)&15));
~~~
= exact: 11
! A hexadecimal pass uses groups of four bits.

~ outcome=6 week=8 hw=HW10 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int k=7863, a[]={42,17,12,92,58};
printf("%lld", (long long)(sizeof(int[16])));
~~~
= exact: 64
! A hexadecimal counter table has sixteen four-byte slots.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch .map tile; ls -A | wc -l
~~~
= exact: 2
! Capital A includes hidden entries but skips dot and dot-dot.

@@ section Diagnose or write (7 pts)

~ outcome=2 week=3 hw=HW2 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the parent counter unchanged under default Bash settings?
~~~bash
n=0; printf 'x\n' | while read -r x; do ((n++)); done; echo "$n"
~~~
- Arithmetic needs export
- Read discards single letters
* The loop runs in a child
! With lastpipe off the loop updates a subshell copy.

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Use two leading stars on a parenthesized sum to read the first cell of row one via r. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^\*\*\(r\+1\)$
@@ solution **(r+1)
! Advance within the pointer table before following both levels.

~ outcome=7 week=6 hw=HW6 type=oneliner difficulty=3 time=130
? Write the C pointer difference giving the index of p relative to a. Omit optional spaces.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= regex: ^p-a$
@@ solution p-a
! Subtract the base from the cursor to obtain its signed index.

~ outcome=10 week=7 hw=HW5 type=oneliner difficulty=2 time=115
? Write a single ftell call on f to obtain the initial offset. Omit the semicolon. Omit optional spaces.
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
~~~
= regex: ^ftell\(f\)$
@@ solution ftell(f)
! Querying position leaves the next byte untouched.

~ outcome=4 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Use abbreviated GDB print with a single format letter to display tick in binary.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
= regex: ^p/t\s+tick$
@@ solution p/t tick
! The t display format shows bits. It leaves the object type intact.

~ outcome=5 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Clear bit one of 83u using AND with complemented 2u in C. Omit optional spaces.
= regex: ^83u&~2u$
@@ solution 83u&~2u
! Complement the mask before intersection to preserve unrelated bits.

~ outcome=1 week=2 hw=HW1 type=oneliner difficulty=3 time=130
? Join lines from stdin with commas using paste and one combined option beginning with s.
= regex: ^paste\s+-sd,$
@@ solution paste -sd,
! Serial mode joins successive lines. The delimiter follows d.

@@ section Handwritten C (3 pts)

~ outcome=10 week=7 hw=HW5 type=short difficulty=3 time=480
? On paper, write 5 to 12 lines. Write int marks(FILE *in) to count literal ! bytes until EOF. Return -1 on stream error. Assume the count fits int.
@@ solution
int marks(FILE *in) {
    int c, n = 0;
    while ((c = fgetc(in)) != EOF)
        if (c == '!') ++n;
    return ferror(in) ? -1 : n;
}
@@ rubric
1 point | Keep fgetc in an int.
1 point | Count only exclamation marks.
1 point | Distinguish stream error from EOF.
! A character variable can lose the distinct EOF value.

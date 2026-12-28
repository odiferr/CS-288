---
title: Row storage and streams
---

~ outcome=7 week=7 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(**r));
~~~
= exact: 16
! First follow the row pointer then fetch its first value.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(*(*(r+1)+2)));
~~~
= exact: 35
! Move one row slot then two integers inside that row.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(r[1][0]+r[0][1]));
~~~
= exact: 60
! Zero selects the second row start. Add the first row tail.

~ outcome=7 week=7 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
r[0]=r[1];
printf("%lld", (long long)(r[0][2]));
~~~
= exact: 35
! Copying a row pointer changes which storage is reachable.

~ outcome=7 week=7 hw=HW6 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(sizeof r));
~~~
= exact: 16
! Count pointer slots only. Separate row storage lies outside the table.

~ outcome=7 week=7 hw=HW6 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(sizeof y));
~~~
= exact: 12
! The longer backing array has three four-byte cells.

~ outcome=7 week=7 hw=HW6 type=short difficulty=1 time=65
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
printf("%lld", (long long)(sizeof **r));
~~~
= exact: 4
! Two dereferences reach a scalar cell.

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

~ outcome=7 week=7 hw=HW6 type=memory difficulty=1 time=90
? The pointer table r starts at 0x5300. What is the address of its second slot? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= exact: 0x5308
! Only the pointer slot width matters. The pointed-to row lengths do not affect the table address.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
printf("%lld", (long long)(fgetc(f)));
~~~
= exact: 52
! The first byte is returned as its ASCII value.

~ outcome=7 week=7 hw=HW6 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why did editing a supposed clone change y?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
r[0]=y;r[0][0]=0;y[0];
~~~
* It shares storage
- Zero resets every row
- Assignment resized y
! Pointer assignment aliases the row. Independent edits require copying cells.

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

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Use two bracket subscripts on r to read the middle of the longer row. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^r\[1\]\[1\]$
@@ solution r[1][1]
! Both subscripts are zero based. The middle of three has index one.

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Use two leading stars on a parenthesized sum to read the first cell of row one via r. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^\*\*\(r\+1\)$
@@ solution **(r+1)
! Advance within the pointer table before following both levels.

~ outcome=7 week=7 hw=HW6 type=oneliner difficulty=2 time=115
? Measure the first pointer slot using C sizeof without parentheses and bracket indexing on r. Omit optional spaces.
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
~~~
= regex: ^sizeof\s+r\[0\]$
@@ solution sizeof r[0]
! One table element is a pointer even when its target has several cells.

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

~ outcome=7 week=7 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int z[]={0,2,2,5,6};
printf("%lld", (long long)(z[2]-z[1]));
~~~
- `3`
* `0`
- `2`
! Equal consecutive CSR row offsets indicate an empty row.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,3,SEEK_SET);
printf("%lld", (long long)(fgetc(f)));
~~~
= exact: 114
! Offsets count from zero so this reads the fourth byte.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,-2,SEEK_END);
printf("%lld", (long long)(ftell(f)));
~~~
= exact: 7
! Subtract two from the total byte length.

~ outcome=10 week=7 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
printf("%lld", (long long)(fread(buf,3,4,f)));
~~~
= exact: 3
! The return counts complete triples. A short tail adds no item.

~ outcome=10 week=7 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,1,2,f);
printf("%lld", (long long)(ftell(f)));
~~~
= exact: 2
! Two byte-sized elements advance by two positions.

~ outcome=10 week=7 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,0,SEEK_END);
printf("%lld", (long long)(!!feof(f)));
~~~
= exact: 0
! Positioning at the end alone does not set the EOF indicator.

~ outcome=10 week=7 hw=HW5 type=oneliner difficulty=2 time=115
? Write a single ftell call on f to obtain the initial offset. Omit the semicolon. Omit optional spaces.
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
~~~
= regex: ^ftell\(f\)$
@@ solution ftell(f)
! Querying position leaves the next byte untouched.

~ outcome=10 week=7 hw=HW5 type=oneliner difficulty=2 time=115
? Write a single fseek call positioning f one byte beyond the end with a named origin. Omit the semicolon. Omit optional spaces.
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
~~~
= regex: ^fseek\(f,1,SEEK_END\)$
@@ solution fseek(f,1,SEEK_END)
! A regular stream can seek beyond its last byte. No write means no growth.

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

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,2,3,f);
printf("%lld", (long long)(ftell(f)));
~~~
- `2`
- `3`
* `6`
! Multiply item width by successful count.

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

~ outcome=10 week=7 hw=HW5 type=memory difficulty=2 time=105
? A read-only view mirrors this file at base 0x7800. What is the address of the next unread byte after the operations below? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,2,SEEK_SET); fread(buf,1,5,f);
~~~
= exact: 0x7807
! The file cursor is seven bytes into the stream. Add that offset to the simulated mapping base.

~ outcome=7 week=7 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why did the second row fail to switch?
~~~c
int x[]={16,19}, y[]={41,27,35}, *r[]={x,y};
int *q=r[1];q=x;r[1][0];
~~~
- Changing rows requires realloc
* Only a temporary pointer changed
- Arrays are immutable
! Rebinding a local copy leaves the table slot intact.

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

~ outcome=10 week=7 hw=HW5 type=short difficulty=3 time=95
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fgets(buf,16,f);
printf("%lld", (long long)(strlen(buf)));
~~~
= exact: 6
! A newline that fits stays inside the returned string.

~ outcome=10 week=7 hw=HW5 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is this not the first character of the next line?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fscanf(f,"%d",&n);fgetc(f);
~~~
* Conversion leaves the comma
- Decimal input consumes all lines
- The stream rewinds
! The delimiter remains unread and becomes the next character.

~ outcome=10 week=7 hw=HW5 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is no number assigned?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,2,SEEK_SET);fscanf(f,"%d",&n);
~~~
- The file is binary
- EOF was reached
* The cursor is at punctuation
! The comma causes matching failure without consuming it.

~ outcome=10 week=7 hw=HW5 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does a one-item read skip the first four bytes?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fread(buf,4,1,f);ftell(f);
~~~
* The size argument is four
- Buffer capacity controls position
- Text mode pads bytes
! A single object can span several bytes.

~ outcome=10 week=7 hw=HW5 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does this repeat a byte?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fgetc(f);rewind(f);fgetc(f);
~~~
- Reads use a copied stream
- The bytes are identical
* The position was reset
! Rewinding restores the initial offset.

~ outcome=10 week=7 hw=HW5 type=oneliner difficulty=3 time=130
? Use fread on f to read seven one-byte items into buf using decimal literals. Omit the semicolon. Omit optional spaces.
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
~~~
= regex: ^fread\(buf,1,7,f\)$
@@ solution fread(buf,1,7,f)
! Byte-sized elements make the return value a byte count.

~ outcome=10 week=7 hw=HW5 type=mcq difficulty=3 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
FILE *f=tmpfile(); fputs("48,rx\n731",f); rewind(f); char buf[16]; int n=0;
fseek(f,6,SEEK_SET);fscanf(f,"%d",&n);
printf("%lld", (long long)(n));
~~~
- `48`
* `731`
- `0`
! The final line is a number even without a terminating newline.

---
id: s2-file-io
title: Read a recording without losing a byte
zone: s2
order: 7
week: 7
outcomes: 10
hw: HW5
emoji: 📂
minutes: 45
summary: Use stream return values to distinguish clean endings, bad text and partial binary records.
challenge: short
challengeTitle: Draw sample two
challenge2: trace
challengeTitle2: Count complete frames
challenge3: c-prog
challengeTitle3: Check a gauge log
challenge4: c-prog
challengeTitle4: Report incomplete readings
---
@@ body
## A recording ends halfway through a sample

A rain gauge exports daily totals as text and hourly readings as pairs of bytes. A download cuts off after five bytes. How many hourly readings can you report? Two are complete. The fifth byte tells you that something went wrong. A loop that only counts successful pairs can silently lose that evidence.

Start by deciding what the file means. Text digits require conversion. Binary fields need widths and an agreed byte order. The letters in a filename do not enforce either rule. A stream opened for binary access can still receive text from fprintf. On Linux the b mode flag has no effect on translation but documents your intent and matters on other systems.

| Mode | Existing contents | Missing path |
|---|---|---|
| `r` or `rb` | read from start | fail |
| `w` or `wb` | truncate immediately | create |
| `a` or `ab` | writes go to end | create |
| `r+` | read and write without truncation | fail |

Check the result of `fopen` before touching the stream. On failure `perror(path)` reports the path and a message for the current errno on standard error. Do this before another library call can change the error. Be especially careful with output names. Opening the input a second time with w can destroy the data before the first read.

## Let a conversion drive the loop

~~~c run
#include <stdio.h>
int main(void) {
    FILE *f=tmpfile();
    if(!f){perror("tmpfile"); return 1;}
    if(fprintf(f,"12 8 dry 7\n")<0 || fseek(f,0,SEEK_SET)){
        fclose(f);
        return 1;
    }
    int x,rc;
    while((rc=fscanf(f,"%d",&x))==1)
        printf("read %d\n",x);
    if(rc==0) puts("bad token");
    else if(ferror(f)) puts("read error");
    else puts("end");
    return fclose(f)!=0;
}
~~~

The temporary stream disappears when closed. The positioning call takes us from writing back to reading. You should see two successful conversions followed by a bad token. The letter d cannot start an integer. Retrying the same conversion without consuming that letter repeats the failure forever.

For a format containing two required conversions, a return of one means a partial record. Use only the objects assigned by that call. For arbitrary numeric input where even the range is uncertain, read bounded lines with fgets and validate using strtol. The small examples here assume decimal values fit their destination.

> [!mistake] Reading yesterday's total twice
> `feof(f)` tests a flag set by a previous read. It cannot promise that the next operation will succeed. A loop that prints the variable after a failed conversion might print the previous value again. Check the result first, then inspect the flags.

## Count the units you requested

Suppose the hourly file contains these bytes in increasing offset order. Each complete reading uses two little-endian bytes.

~~~text
offset   0   1    2   3    4
hex     05  01   10  00   ff
value     261       16    incomplete
~~~

The call `fread(buf,2,3,f)` requests three objects of size two. It returns two here. The partial object must never be used as a complete sample. Instead request one-byte objects when the trailing byte matters. A call to `fread(buf,1,6,f)` then returns five. Check ferror before interpreting a short result as end of file.

~~~c run
#include <stdio.h>
int main(void) {
    unsigned char b[]={5,1,16,0,255};
    for(size_t i=0;i+1<sizeof b;i+=2){
        unsigned sample=b[i] | ((unsigned)b[i+1]<<8);
        printf("%u\n",sample);
    }
    if(sizeof b%2) puts("partial");
}
~~~

The high byte receives weight 256 regardless of host byte order. Write the inverse by selecting the low eight bits and the next eight separately. Passing a native integer directly to fwrite ties the file to its representation. Raw structs add the problem of padding. Give each field a defined width so another program can read your data later.

## Seek to one record

Imagine a six-byte header and fixed two-byte readings. To revisit zero-based sample four use `fseek(f,14L,SEEK_SET)` and check for zero success. The offset counts bytes in a binary stream. On Linux `ftell(f)` then reports 14 as a long, or negative one on failure. A successful seek clears the end indicator. It can also succeed beyond existing data, so still check the read.

| Action | Position on success |
|---|---|
| Seek to sample four | 14 |
| Read two bytes | 16 |
| Seek back two from SEEK_CUR | 14 |

Use SEEK_END for offsets relative to the end of a regular Linux file. Pipes generally cannot seek. For a live feed keep track of consumed bytes as you read instead.

## Finish the output

A successful `fwrite(buf,1,n,out)` returns n. Buffered output can remain in memory until the stream fills or closes. A delayed failure may surface at fclose. Check that result even when every earlier write succeeded, and never use the stream again after closing it.

> [!check] Check yourself
> With an empty file, how many complete pairs and leftover bytes are there? Both counts are zero. Contrast that with a one-byte file. Both yield zero complete objects when read as pairs, but only one represents a clean boundary.

## Try a round trip on paper

Pick a sample whose high and low bytes differ, such as decimal 513. Dividing by 256 gives quotient two and remainder one. The file should contain byte one followed by byte two. Imagine that the writer and reader both accidentally reverse their order. They would agree on 513 after a round trip even though neither followed the specified format. That is why a useful test also compares the actual bytes with independently prepared data. Include a zero sample between two positive readings to catch accidental use of string lengths on binary storage.

@@ quiz
? What does `fread(b,4,3,f)` return after twelve bytes arrive?
- 12
* 3
- 4
! It counts complete items.

? What does `fscanf(f,"%d",&x)` return at a leading letter?
- EOF
- 1
* 0
! The integer conversion fails to match.

? Which mode immediately truncates?
* wb
- rb
- ab
! Writing starts with an empty file.

? Can feof predict the next read?
- Always
* No
- Only for text
! It reports earlier stream state.

? How many bytes precede record 3 with a 2-byte header and 4-byte records?
- 12
- 16
* 14
! Add the header to three strides.

? Why check fclose on output?
* Buffered writes may fail late
- It resets errno
- It always returns the file length
! Closing can flush pending bytes.

@@ task
Memory picture. File bytes are `03 01 09 02` in hex. Enter the decimal value of the second little-endian pair.

@@ hints
- Multiply the higher byte by 256.

@@ answer
= exact: 521

@@ solution
521

512 plus nine gives 521.

@@ task2
Exam practice. Predict the item count and remaining byte count.

@@ hints2
- Each frame occupies three bytes.

@@ code2
#include <stdio.h>
int main(void) {
    unsigned char buf[11];
    printf("%zu %zu\n",sizeof buf/3,sizeof buf%3);
}

@@ expected2
3 2

@@ solution2
3 2

@@ task3
Open the text path in argv[1]. Values are small decimal integers. Print the sum through the first bad token followed by a space and bad or end. An empty file sums to zero.

@@ hints3
- Loop while fscanf returns one.
- Save the result that ended the loop.

@@ starter3
#include <stdio.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    FILE *f=fopen(argv[1],"r");
    if(!f){perror(argv[1]);return 1;}
    int x,sum=0,rc;
    while((rc=fscanf(f,"%d",&x))==1) sum+=x;
    int bad=ferror(f);
    if(fclose(f)||bad) return 1;
    printf("%d %s\n",sum,rc==0?"bad":"end");
}

@@ spec3
fixture: s2-file-io
runner: native

@@ cases3
args: rain.txt
--- stdout
14 end
====
args: gap.txt
--- stdout
9 bad
====
args: empty.txt
--- stdout
0 end

@@ task4
Read argv[1] as little-endian two-byte unsigned samples (up to 100). Print their sum and the number of leftover bytes separated by a space.

@@ hints4
- Request two one-byte objects per read.
- Save the final short count.

@@ starter4
#include <stdio.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    FILE *f=fopen(argv[1],"rb");
    if(!f) return 1;
    unsigned char b[2];
    size_t n;
    unsigned sum=0;
    while((n=fread(b,1,2,f))==2)
        sum+=b[0]+256u*b[1];
    int bad=ferror(f);
    if(fclose(f)||bad) return 1;
    printf("%u %zu\n",sum,n);
}

@@ spec4
fixture: s2-file-io
runner: native

@@ cases4
args: wet.bin
--- stdout
258 1
====
args: dry.bin
--- stdout
65535 0
====
args: empty.txt
--- stdout
0 0

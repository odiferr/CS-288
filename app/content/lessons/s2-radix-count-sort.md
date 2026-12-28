---
id: s2-radix-count-sort
title: Sort one byte at a time
zone: s2
order: 11
week: 8
outcomes: 6
hw: HW10
emoji: 🪣
minutes: 45
summary: Build stable counting passes and verify an unsigned radix ordering across byte boundaries.
challenge: short
challengeTitle: Map bucket memory
challenge2: trace
challengeTitle2: Read the middle digits
challenge3: c-prog
challengeTitle3: Spot a priority drop
challenge4: c-prog
challengeTitle4: Dispatch by original ID
---
@@ body
## A queue of print jobs

A spooler tags each job with an unsigned priority code. Jobs with smaller codes go first. If two jobs have the same code, the older job must keep its place. This last requirement is **stability**. Label every job with its original position before trying an algorithm. Equal numbers alone cannot show you whether an exchange took place.

Start with four possible priorities numbered zero through three. For jobs A through E with priorities 2, 0, 2, 1, 0, count how often each priority occurs. Use the priority itself as the index. The cost of this operation depends on the number of jobs and the range of possible priorities.

~~~text
input       A2 B0 C2 D1 E0
priority     0  1  2  3
frequency    2  1  2  0
start        0  2  3  5
~~~

You could emit two zeros, one one and two twos if all you cared about were the numbers. That would discard the job identities. Instead compute the first free position for each priority. The starting position is the sum of counts for strictly smaller keys. This is an exclusive prefix sum. The empty final bucket begins one past the output.

## Scatter without losing arrival order

Read jobs from left to right. Place each job at the next available position for its priority, then advance that position by one. Different buckets own disjoint output ranges. Within a bucket, earlier arrivals always claim earlier slots.

| Incoming job | Slot used | Next slot for that key |
|---|---|---|
| A2 | 3 | 4 |
| B0 | 0 | 1 |
| C2 | 4 | 5 |
| D1 | 2 | 3 |
| E0 | 1 | 2 |

~~~c run
#include <stdio.h>
int main(void) {
    unsigned key[]={2,0,2,1,0};
    size_t count[4]={0}, next[4]={0};
    char out[6]={0};
    for(int i=0;i<5;i++) count[key[i]]++;
    for(int k=1;k<4;k++) next[k]=next[k-1]+count[k-1];
    for(int i=0;i<5;i++) out[next[key[i]]++]=(char)('A'+i);
    puts(out);
}
~~~

The output is BEDAC. B still precedes E and A still precedes C. Try reversing the direction of the final loop while keeping the same starting positions. The priorities remain ordered but both tied pairs reverse. That difference becomes crucial when a second pass needs the first pass to break ties.

## A whole table for every possible integer?

For n jobs and K possible values, counting and scattering take O(n + K) time and O(n + K) auxiliary storage including the output. A full unsigned 32-bit key space contains over four billion values. Even a four-byte count per value would consume sixteen GiB. You would also have to initialize that table before sorting a single job.

Instead treat the key as four base-256 digits. Each digit fits into a byte. Use 256 counters repeatedly, starting at the least significant digit. This is LSD radix sort. For an unsigned 32-bit key x the digit at pass p is `(x >> (8*p)) & 255u` for p from zero through three. Numeric shifts select significance independently of the order in which bytes live in memory.

~~~widget radix-stepper mode=byte scene=radix-carry
~~~

## Why the low byte goes first

Follow 257, 1, 256, 513 and another 1 in the stepper. In hex the keys are 0101, 0001, 0100, 0201 and 0001. Only 256 has low digit zero. The first pass places it first and keeps the other four jobs in arrival order. At this point the numbers can look wildly unsorted.

~~~text
low digit     256 257   1 513   1
next digit      1   1 256 257 513
~~~

During the second pass, 256 and 257 share the same high byte. Stability preserves their low-byte ordering. After each pass the keys are sorted by all digits processed so far. The next more significant digit creates larger groups and leaves that previous order intact within each group. Two more all-zero passes would leave this example unchanged.

> [!mistake] Reusing consumed positions
> The scatter loop increments each starting index. Clear the counts and rebuild positions for every new digit. Keep the input separate from the destination during a pass so an early placement cannot overwrite an unread key.

## Load and check a binary recording

A binary queue may store four little-endian bytes per unsigned key. Read four one-byte items at a time and reject a final group of one through three bytes. Combine the bytes with unsigned shifts of zero, eight, sixteen and twenty-four. Cast to uint32_t before shifting the high byte. A native fread into a uint32_t array assumes compatible byte order.

For a large regular file, mmap can provide a view of the bytes. Validate the length first and handle an empty file separately. Mapping still incurs page access costs and does not eliminate the extra scatter buffer. Measure file loading separately from the sorting passes to see which cost dominates.

> [!check] Check yourself
> Would a program that prints only zeros pass an adjacent-order check? Yes. Verify the output length and the multiset of keys too. For small tests compare against an independently sorted copy. For tagged jobs also check that original positions increase across each equal-key run.

## Decide what negative keys mean

The queue deliberately uses unsigned priorities. A signed two's complement value of negative one would appear as four bytes of ones. Ordinary unsigned passes would place that pattern after all positive values. If a different application needs signed ordering, convert each signed key to its corresponding unsigned 32-bit representation and flip the highest bit for digit selection. The most negative value then maps to zero and signed zero maps to the middle of the unsigned range. Keep the original records intact and change only the ordering key.

@@ quiz
? For `x=513u` what is `x & 255u`?
- 2
- 513
* 1
! 513 is twice 256 plus one.

? What is `256u >> 8`?
* 1
- 0
- 8
! Shifting removes the low byte.

? For counts 3 0 2 what is bucket two's start?
- 5
* 3
- 2
! Sum only the earlier counts.

? What preserves earlier arrival order?
- Reverse scatter from starts
- Reversing all ties
* Forward scatter from bucket starts
! Earlier jobs claim smaller positions.

? How many full byte passes cover uint32_t?
* 4
- 8
- 256
! Eight bits per pass cover 32 bits in four passes.

? Does nondecreasing order prove all keys survived?
- Yes
* No
- Only for unique input
! Values could have been dropped or replaced.

@@ task
Memory picture. Counts for buckets zero through three are 1, 3, 0, 2. Enter the four exclusive starting indices separated by spaces.

@@ hints
- Write the current total before adding the next count.

@@ answer
= exact: 0 1 4 4

@@ solution
0 1 4 4

The empty bucket shares a start with its successor.

@@ task2
Exam practice. Predict the two decimal digits printed.

@@ hints2
- Remove the low byte first.

@@ code2
#include <stdio.h>
int main(void) {
    unsigned x=0x01020304u;
    printf("%u %u\n",(x>>8)&255u,(x>>16)&255u);
}

@@ expected2
3 2

@@ solution2
3 2

@@ task3
Read argv[1] as complete four-byte little-endian unsigned keys (at most 16). Print the zero-based index of the first key strictly smaller than its predecessor or ok if there is none. Never modify the file.

@@ hints3
- Preserve the preceding unsigned value.
- A tie is allowed.

@@ starter3
#include <stdio.h>
#include <stdint.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
#include <stdint.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    FILE *f=fopen(argv[1],"rb");
    if(!f) return 1;
    unsigned char b[4];
    uint32_t prev=0;
    int i=0,drop=-1;
    while(fread(b,1,4,f)==4){
        uint32_t x=0;
        for(int j=0;j<4;j++) x|=(uint32_t)b[j]<<(8*j);
        if(x<prev && drop<0) drop=i;
        prev=x;
        i++;
    }
    int err=ferror(f);
    if(fclose(f)||err) return 1;
    if(drop<0) puts("ok");
    else printf("%d\n",drop);
}

@@ spec3
fixture: s2-radix-count-sort
runner: native

@@ cases3
args: queue.bin
--- stdout
1
====
args: ties.bin
--- stdout
ok
====
args: edge.bin
--- stdout
2

@@ task4
Read 1 to 16 complete little-endian unsigned 32-bit priorities from argv[1]. Use four stable byte passes to sort their zero-based original indices by priority. Print the indices on one line separated by spaces, keeping ties in arrival order. Leave the file untouched.

@@ hints4
- Scatter indices using their keys.
- Copy the new order back before the next digit.

@@ starter4
#include <stdio.h>
#include <stdint.h>
#include <string.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <stdint.h>
#include <string.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    FILE *f=fopen(argv[1],"rb");
    if(!f) return 1;
    uint32_t key[16]={0};
    unsigned char b[4];
    int id[16],tmp[16],n=0;
    while(n<16 && fread(b,1,4,f)==4){
        for(int j=0;j<4;j++) key[n]|=(uint32_t)b[j]<<(8*j);
        id[n]=n;
        n++;
    }
    int err=ferror(f);
    if(fclose(f)||err) return 1;
    for(int shift=0;shift<32;shift+=8){
        int count[256]={0},pos[256]={0};
        for(int i=0;i<n;i++) count[(key[i]>>shift)&255u]++;
        for(int k=1;k<256;k++) pos[k]=pos[k-1]+count[k-1];
        for(int i=0;i<n;i++){
            unsigned digit=(key[id[i]]>>shift)&255u;
            tmp[pos[digit]++]=id[i];
        }
        memcpy(id,tmp,(size_t)n*sizeof *id);
    }
    for(int i=0;i<n;i++) printf("%s%d",i?" ":"",id[i]);
    puts("");
}

@@ spec4
fixture: s2-radix-count-sort
runner: native

@@ cases4
args: queue.bin
--- stdout
1 4 2 0 3
====
args: ties.bin
--- stdout
0 1 2
====
args: edge.bin
--- stdout
2 0 1

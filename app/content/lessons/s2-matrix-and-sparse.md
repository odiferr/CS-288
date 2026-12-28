---
id: s2-matrix-and-sparse
title: From pixels to sparse rows
zone: s2
order: 8
week: 7
outcomes: 7
hw: HW5
emoji: 🌌
minutes: 45
summary: Trace a rectangular product and build a compact index for a mostly dark image.
challenge: short
challengeTitle: Draw the row boundaries
challenge2: trace
challengeTitle2: Trace a sparse filter
challenge3: c-prog
challengeTitle3: Check the exposure
challenge4: c-prog
challengeTitle4: Count a transposed sky
---
@@ body
## Read the shape before the pixels

A tiny telescope records a sky image. Each pixel is one unsigned byte. The first two bytes give height and width in that order. Draw the file below as a rectangle. The header occupies two positions, so the first pixel has file offset two and array index zero after you read the header separately.

~~~text
hex   03 04 | 00 06 00 02 | 00 00 00 00 | 09 00 00 00
row              0               1               2
~~~

The image has three rows and four columns. Pixel (2,0) is nine. Its file offset is two plus two times four, or ten. In a format using wider samples you multiply the pixel index by the sample width before adding the header. A reader that includes header bytes in its pixel count shifts every location.

~~~widget array-layout rows=3 cols=4 mode=flat
~~~

Before allocating storage, check both dimensions against your limits, check the product fits, and require the exact payload size. A short read in a dark image is particularly easy to overlook. If you use calloc and ignore the returned count, the missing tail will look like genuine black pixels. Decide whether extra bytes represent another frame or an error.

## Predict one output of a dense product

Suppose a second binary file describes a bank of filters with four rows and two columns. Each filter column supplies one weight for each image column. Multiplication combines a row of pixels with a column of weights. The inner dimensions must agree. The result has three rows and two columns. Its header should describe that new shape if you save it, and its values may need wider storage than the original pixels.

~~~text
image row  [0 6 0 2]        filters [1 4]
                                    [3 0]
                                    [2 8]
                                    [5 1]
~~~

Follow the second column downward. Multiply corresponding entries by four, zero, eight and one, then sum. The answer is two. For the first column the answer is twenty-eight. In row-major memory, walking down a filter column takes steps of two elements. Advancing by one would read across a row. Check both input headers independently before attempting a product. Two files of equal byte length can still have incompatible shapes.

~~~c run
#include <stdio.h>
int main(void) {
    int row[]={0,6,0,2}, weights[]={1,4,3,0,2,8,5,1};
    for(int j=0;j<2;j++){
        long long score=0;
        for(int k=0;k<4;k++)
            score+=(long long)row[k]*weights[k*2+j];
        printf("%lld\n",score);
    }
}
~~~

Cast before multiplication so the product itself is evaluated in the wider type. For larger images work out the largest possible sum of products before choosing that type. Writing the answer into one byte without checking can change a bright result into a dark one.

## Compress away the dark sky

Compressed sparse row storage, abbreviated CSR, describes each row by a half-open range. Scan the image left to right across each row. Append a value and its column whenever the pixel is nonzero. Record the number of entries accumulated after **every** row, beginning with a zero before the first row.

~~~text
value       [6 2 9]
column      [1 3 0]
row_start   [0 2 2 3]
~~~

| Row | Start | Stop | Stored columns |
|---|---|---|---|
| 0 | 0 | 2 | 1 and 3 |
| 1 | 2 | 2 | none |
| 2 | 2 | 3 | 0 |

The repeated boundary carries information. Without it you would move the final bright point up one row. The extra last entry lets the same loop handle the final row. Validate that offsets never decrease, the last equals the entry count and each column is within the image. In this canonical form columns increase strictly inside a row.

> [!mistake] Confusing two index spaces
> Entry number two belongs to image column zero. To apply a filter use the stored column to select its weight. The entry number only tells you where the pair lives in the compressed arrays.

## Compute with the index

To multiply a sparse row by a dense vector, visit only its stored positions and weight each value by the vector element at its column. An empty row contributes zero. For two sparse matrices, each entry at column k of a left row scales row k of the right matrix. Accumulate contributions by output column. A sparse product can become dense when many different columns receive contributions.

For addition, think in terms of overlaying two sky maps at the same coordinates. A point present in just one map contributes its own brightness. A shared coordinate combines both contributions. Signed background corrections can cancel a point completely, so the number of stored results depends on values as well as locations.

## Is it smaller?

For four-byte values and four-byte indices a dense grid takes four bytes per cell. CSR takes eight bytes per stored entry plus four for each row boundary. Our example would cost forty bytes against forty-eight. With the actual one-byte pixels and four-byte indices, CSR costs thirty-one bytes against twelve. Compression has overhead even for a very dark image.

> [!check] Check yourself
> Change the last bright pixel to zero. The final two boundaries now match and the last row is empty. How many boundaries can you discard? None. The row count still determines the length of the boundary table.

## Reconstruct one row as a check

Start with four blank cells for the first image row. Read the two boundary values and visit entries zero and one. The first deposits six into column one. The second deposits two into column three. Compare every cell against the original row, including the zeros. This catches a misplaced column even when the sum of all brightness values happens to agree. Repeat the exercise for the middle row and notice that no deposit is required.

@@ quiz
? What is the shape of a 2 by 3 times 3 by 5 product?
- 3 by 3
- 2 by 3
* 2 by 5
! Keep the outer dimensions.

? For `start[]={0,1,1,4}` which zero-based row is empty?
* 1
- 0
- 2
! Equal endpoints give an empty range.

? What is `col[2]` in the sky example?
- 2
* 0
- 3
! The last pixel lies in column zero.

? How many offsets for seven rows?
- 7
- 6
* 8
! Include the end sentinel.

? Does CSR always save memory?
* No
- Yes
- Only when square
! Column and boundary indices consume space.

? What is the filter stride for `w[k*5+j]` as k grows?
- 1
* 5
- j
! Moving down a column skips a whole row.

@@ task
Memory picture. Four rows have 0, 2, 1 and 0 bright pixels. Enter all CSR offsets separated by spaces.

@@ hints
- Begin at zero and accumulate counts.

@@ answer
= exact: 0 0 2 3 3

@@ solution
0 0 2 3 3

Both empty rows repeat a boundary.

@@ task2
Exam practice. Predict the score.

@@ hints2
- Use the column array to choose weights.

@@ code2
#include <stdio.h>
int main(void) {
    int v[]={4,3}, c[]={0,2}, w[]={2,9,5};
    printf("%d\n",v[0]*w[c[0]]+v[1]*w[c[1]]);
}

@@ expected2
23

@@ solution2
23

@@ task3
Read the image at argv[1] in the lesson format. Both dimensions must be 1 through 8. Require exactly one frame. Print the number of pixels at least 128 or invalid for a malformed frame.

@@ hints3
- Check both short and extra payloads.
- Read one more byte than the maximum allowed.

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
    FILE *f=fopen(argv[1],"rb");
    if(!f) return 1;
    unsigned char b[67];
    size_t n=fread(b,1,sizeof b,f);
    int err=ferror(f);
    if(fclose(f)||err) return 1;
    if(n<2 || !b[0] || !b[1] || b[0]>8 || b[1]>8 ||
       n!=2u+b[0]*b[1]){puts("invalid");return 0;}
    int count=0;
    for(size_t i=2;i<n;i++) count+=b[i]>=128;
    printf("%d\n",count);
}

@@ spec3
fixture: s2-matrix-and-sparse
runner: native

@@ cases3
args: sky.bin
--- stdout
2
====
args: cut.bin
--- stdout
invalid
====
args: extra.bin
--- stdout
invalid
====
args: night.bin
--- stdout
0

@@ task4
Given a valid image path in argv[1] with dimensions 1 through 8, print CSR row boundaries for the transposed image. Treat every nonzero pixel as bright. Use single spaces.

@@ hints4
- Each original column becomes one row.
- Accumulate counts in column order.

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
    int r=fgetc(f),c=fgetc(f),counts[8]={0};
    for(int i=0;i<r;i++)
        for(int j=0;j<c;j++) counts[j]+=fgetc(f)>0;
    if(fclose(f)) return 1;
    int end=0;
    printf("0");
    for(int j=0;j<c;j++){
        end+=counts[j];
        printf(" %d",end);
    }
    puts("");
}

@@ spec4
fixture: s2-matrix-and-sparse
runner: native

@@ cases4
args: sky.bin
--- stdout
0 1 1 3
====
args: night.bin
--- stdout
0 0 0
====
args: line.bin
--- stdout
0 2

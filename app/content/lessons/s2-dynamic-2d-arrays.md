---
id: s2-dynamic-2d-arrays
title: Choose a grid layout
zone: s2
order: 6
week: 7
outcomes: 7
hw: HW6
emoji: 🧩
minutes: 45
summary: Compare flat, contiguous and jagged storage by tracing allocations and frees.
challenge: short
challengeTitle: Draw the table
challenge2: trace
challengeTitle2: Swap a view
challenge3: c-prog
challengeTitle3: Reserve a diagonal
challenge4: c-prog
challengeTitle4: Audit jagged bookings
---
@@ body
## A theater with a short front row

A booking screen has three rows of seats. The front row holds two seats, the middle holds five and the balcony holds three. Should you reserve fifteen cells and ignore five? You might, if every screen operation expects a rectangle. If you need to resize individual rows, the answer changes. Draw the shape and list the frequent operations before choosing a representation.

See the C Bootcamp lessons "Arrays & Matrices" and "The Heap: malloc & free" for indexing and allocator basics. Start with a fixed `int hall[3][5]`. The compiler knows each row occupies twenty bytes here. The expression `hall + 1` steps over a complete row. The array converts to a pointer to an array of five integers. There is no table of addresses hiding among those integers.

~~~widget array-layout rows=3 cols=5 mode=static
~~~

## One flat allocation

When the width arrives at runtime, save that width alongside the data pointer. Store consecutive rows in one block. To reach seat j in row i, skip i complete rows and then j seats. The offset `i * cols + j` counts integers. Pointer arithmetic handles the conversion into bytes.

~~~text
width = 4
index     0  1  2  3 | 4  5  6  7 | 8  9 10 11
row       0          | 1          | 2
~~~

A flat buffer needs one free. It is convenient for copying a rectangle to a file or scanning each row in order. Check each coordinate separately. Column four in the first row above produces an offset inside the block but identifies a seat in the next row. A memory checker may see a valid access even though the booking is wrong.

For positive runtime dimensions of type size_t, first reject `rows > SIZE_MAX / cols`. Only after that multiplication is safe can you check the resulting count against `SIZE_MAX / sizeof(int)`. A wrapped allocation size can leave you with a much smaller block than your loops expect.

## Row pointers into one rectangle

You can still write two subscripts by building a table of starting addresses. Keep the original data pointer separately so swapping rows never changes how you release the block.

~~~c run
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int **view = malloc(3 * sizeof *view);
    int *data = calloc(12, sizeof *data);
    if (!view || !data) {
        free(view);
        free(data);
        return 1;
    }
    for (int i=0;i<3;i++) view[i]=data+4*i;
    view[2][1]=73;
    int *tmp=view[0];
    view[0]=view[2];
    view[2]=tmp;
    printf("%d %d\n",view[0][1],data[9]);
    free(data);
    free(view);
}
~~~

~~~widget array-layout rows=3 cols=4 mode=contiguous
~~~

Both expressions print 73. The logical first row now starts eight integers into the physical block. Saving the physical block directly would preserve the original row order. Decide whether an export should follow the view or the underlying storage.

> [!mistake] Freeing every visible address
> Here there are two allocations. The row pointers are borrowed views. Passing each row to free would include interior addresses and could release the same storage twice. Count successful allocations when designing cleanup.

## One allocation per nonempty row

For the theater, use a table containing three pointers and a separate length for each row. Allocate exactly the seats that exist. Keep a count of completed rows. If the next allocation fails, walk the completed prefix and release it before releasing the table. For an empty row store a null pointer explicitly and skip every seat access.

~~~text
table   [p0] [p1] [p2]
         |    |    +----> [ ][ ][ ]
         |    +---------> [ ][ ][ ][ ][ ]
         +--------------> [ ][ ]
~~~

~~~widget array-layout rows=3 cols=5 mode=jagged
~~~

A triangular seating plan with lengths one through four needs ten cells instead of sixteen. At four bytes per cell you save twenty-four bytes. Four eight-byte pointers already cost thirty-two bytes before allocator overhead. For small shapes, saving cells can actually increase your total memory use.

| Layout for three nonempty rows | Heap allocations | Can swap row pointers? |
|---|---|---|
| Flat rectangle | 1 | No table |
| Data plus heap table | 2 | Yes |
| Independent rows plus heap table | 4 | Yes |

## Keep two subscripts with a single free

For a positive checked width, `int (*m)[cols] = malloc(rows * sizeof *m);` allocates a rectangle using a pointer to a variable-length row on GCC. Check the result before indexing. The type records the stride, so `m[i][j]` works and `free(m)` releases everything. This technique requires equal row widths.

Compile a local experiment with debug information and run `valgrind --leak-check=full --error-exitcode=99 ./seats`. Read the first invalid access before chasing later errors. Look for zero bytes in use at exit and zero errors. Repeat with a different shape because a clean run covers only the path you executed.

> [!check] Check yourself
> What survives if the backing rectangle moves during realloc? Every saved row view into the old block must be rebuilt after success. For independently allocated rows, moving the pointer table alone leaves the seat allocations in place.

## Practice the failure path

Suppose the allocation for the balcony fails after both lower rows have been built. At that instant you own the table and two seat buffers. The third slot might still contain uninitialized bytes. If cleanup blindly loops over all three slots it could pass a meaningless address to free. A count of completed slots lets you stop at two. Alternatively initialize every slot explicitly to a null pointer before beginning construction.

Walk through the same failure when the middle row is empty. There may be only one allocated seat buffer even though you have processed two rows. A processed empty slot containing a null pointer is safe to release. This observation lets one cleanup loop handle a partially built theater and a fully populated theater without needing a separate branch for each shape.

@@ quiz
? For `int a[3][5]` what is `sizeof a[0]` here?
* 20
- 8
- 60
! A row contains five ints.

? With width six what offset is `m[2][3]` in a flat buffer?
- 12
* 15
- 9
! Skip twelve then three.

? Is a fixed rectangular int array an int pointer table?
- Always
- Only if square
* No
! Its rows hold integers directly.

? How many frees for a heap table plus five separately allocated rows?
* 6
- 5
- 1
! Each allocation has one owner.

? Can a flat index hide a bad column?
- Never
* Yes
- Only for one row
! An offset can land in another row.

? What must change after moving a backing block?
- Only the first row
- Only the row count
* All derived row views
! Every old derived pointer is stale.

@@ task
Memory picture. A contiguous int buffer begins at decimal 2000. Three rows have width six. Enter the decimal address stored in row slot 2.

@@ hints
- Skip two complete rows.

@@ answer
= exact: 2048

@@ solution
2048

Twelve integers occupy 48 bytes.

@@ task2
Exam practice. Predict both values.

@@ hints2
- The backing data remains in physical order.

@@ code2
#include <stdio.h>
int main(void) {
    int a[]={1,2,7,8};
    int *v[]={a+2,a};
    printf("%d %d\n",v[0][1],a[0]);
}

@@ expected2
8 1

@@ solution2
8 1

@@ task3
Read rows and columns from 1 through 30. Allocate a flat zeroed int rectangle. Set each existing main diagonal cell to 1. Print the bottom-right cell and the count of marked seats, then free.

@@ hints3
- Stop when either dimension ends.

@@ starter3
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int r,c;
    if(scanf("%d%d",&r,&c)!=2) return 1;
    int *a=calloc((size_t)r*c,sizeof *a);
    if(!a) return 1;
    int i=0;
    for(;i<r && i<c;i++) a[i*c+i]=1;
    printf("%d %d\n",a[r*c-1],i);
    free(a);
}

@@ spec3
runner: valgrind

@@ cases3
stdin: 3 3\n
--- stdout
1 3
====
stdin: 1 4\n
--- stdout
0 1
====
stdin: 5 2\n
--- stdout
0 2

@@ task4
Read three seat counts (0 to 40), then that many space-separated 0 or 1 flags per row in order. Allocate each nonempty row independently. After loading, count rows with at least one free seat (0) and print that count. Empty rows have no seats. Release all storage.

@@ hints4
- Initialize row pointers to NULL.
- Stop scanning a row after its first zero.

@@ starter4
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int n[3], *row[3]={NULL}, count=0,rc=1;
    if(scanf("%d%d%d",n,n+1,n+2)!=3) return 1;
    for(int i=0;i<3;i++){
        if(!n[i]) continue;
        row[i]=malloc((size_t)n[i]*sizeof(int));
        if(!row[i]) goto done;
        for(int j=0;j<n[i];j++)
            if(scanf("%d",&row[i][j])!=1) goto done;
    }
    for(int i=0;i<3;i++)
        for(int j=0;j<n[i];j++)
            if(!row[i][j]){count++; break;}
    printf("%d\n",count);
    rc=0;
done:
    for(int i=0;i<3;i++) free(row[i]);
    return rc;
}

@@ spec4
runner: valgrind

@@ cases4
stdin: 0 0 0\n
--- stdout
0
====
stdin: 2 0 3 1 0 0 0 1\n
--- stdout
2
====
stdin: 1 2 1 1 1 1 0\n
--- stdout
1

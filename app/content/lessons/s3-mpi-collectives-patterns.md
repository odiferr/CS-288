---
id: s3-mpi-collectives-patterns
title: MPI collectives and uneven work
zone: s3
order: 7
week: 12
outcomes: 12
hw: HW10
emoji: 📡
minutes: 45
summary: Choose a collective by data movement and distribute every element exactly once.
challenge: short
challengeTitle: Displacement
challenge2: trace
challengeTitle2: Gather trace
challenge3: short
challengeTitle3: Word starts
challenge4: c-prog
challengeTitle4: Uneven character census
---
@@ body
## Imagine the buffers after the call

Four weather stations have recorded local temperatures. You need the hottest reading. Do you need a list of every reading at headquarters? Does each station need the answer so it can adjust an alarm? These two questions distinguish three communication patterns that can start with identical local data.

A **collective** describes an operation involving a whole communicator. Every member participates in compatible calls in the same order. A root is one participant with a special buffer or responsibility. Agree on its rank before the call. The data in the diagram moves between processes, so each box represents separate storage.

~~~text
Broadcast     [limit]       -> [limit] [limit] [limit] [limit]
Scatter       [a b c d]     -> [a] [b] [c] [d]
Gather        [a] [b] [c] [d] -> [a b c d]
Reduce MAX    [a] [b] [c] [d] -> [largest]
Allreduce MAX [a] [b] [c] [d] -> four copies of largest
~~~

Use `MPI_Bcast` to distribute one threshold. Its buffer is input at the root and output elsewhere. Use `MPI_Scatter` when headquarters already has equally sized blocks to deliver. `MPI_Gather` builds an array in rank order, even if the last rank finishes computing first. Choose `MPI_Reduce` if only headquarters needs a combined value and `MPI_Allreduce` if everyone needs it. Allreduce has no root argument.

~~~widget mpi-flow
~~~

## Run the stations

Each station computes a reading from its rank. Find the global minimum and maximum. Then count the stations within two degrees of the maximum. Decide why the first combination uses Allreduce while the last two can use Reduce.

~~~c run runner=mpi:4
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    int temp = 12+rank*2;
    int high, low, near, total;
    MPI_Allreduce(&temp,&high,1,MPI_INT,MPI_MAX,world);
    near = high-temp <= 2;
    MPI_Reduce(&temp,&low,1,MPI_INT,MPI_MIN,0,world);
    MPI_Reduce(&near,&total,1,MPI_INT,MPI_SUM,0,world);
    if (!rank) printf("%d %d %d\n",low,high,total);
    MPI_Finalize();
    return 0;
}
~~~

Expect `12 18 2`. Each station needs the maximum to classify its reading. Only rank zero uses the other results. Try changing the tolerance to zero. Now a single station qualifies. If two stations shared the record, both would qualify. Reduce combines contributions according to an operation you supply. Match that operation and the datatype to the values being combined.

> [!mistake] A branch in the wrong place
> Putting a collective inside a root only branch leaves the other participants out. Guard root input and display separately. Leave the communication calls on a path every rank reaches.

## Count in elements per peer

Suppose the root stores twelve samples and four stations need three each. The ordinary scatter send count is three. Each receive buffer needs room for three. If every station returns one summary, the gather receive count is one and the root needs room for four summaries. Draw boundaries before choosing counts. Using the total in a per peer field can read past the end of a perfectly good array.

What happens with eleven samples? Integer division gives two per station with three left over. Give one extra sample to each of the first three. Write down the starting offsets by adding each preceding block length to its start.

| Rank | Count | Displacement | Original indexes |
|---|---|---|---|
| 0 | 3 | 0 | 0 through 2 |
| 1 | 3 | 3 | 3 through 5 |
| 2 | 3 | 6 | 6 through 8 |
| 3 | 2 | 9 | 9 through 10 |

`MPI_Scatterv` lets the root supply these count and displacement arrays. Offsets use units of the send datatype's extent. With ordinary ints, displacement three starts at the fourth int. Each receiver needs its own count before the transfer. Broadcasting the length lets everyone compute the same plan locally. With just two samples the last two ranks receive zero elements. They still participate and contribute zero to a sum. A maximum over negative values needs a different identity, such as the smallest representable integer for integer data.

## Decide what combines

A distributed dot product combines local contributions by addition. Products must pair entries with the same original index. If the input vectors use different partitions, equal local lengths alone cannot guarantee correct pairing. A histogram combines whole vectors of bin counts. A reduction with count equal to the number of bins adds corresponding positions independently. Agree on bin meanings before doing that. For counting sort, global frequencies determine the size of every output region. Workers writing records also need disjoint offsets within each region.

Word counting has a boundary problem. Splitting `rainfall` between n and f and counting every nonempty fragment yields two words. Count starts instead. The first character in a block needs information about the preceding character. You can share one extra character or distribute complete lines. Counting a particular letter has no boundary dependency, which makes it a good test of the partition itself.

## Measure without changing correctness

Use `MPI_Barrier` when everyone should reach a starting line before measurements. Record `MPI_Wtime()` locally, do the work and subtract that local start from a second reading. Reduce elapsed intervals with `MPI_MAX` to report the slowest participant. Clocks on different machines need not agree. Ordinary collectives need not act as barriers. Never depend on all peers returning together.

> [!check] Check yourself
> Why can a faster run produce a slightly different floating point sum? A different reduction tree changes grouping and therefore rounding. Compare against a tolerance when appropriate. The integer cases below use exact results and make no claims about elapsed time.

For repeatable Monte Carlo experiments, assign each rank its own deterministic seed and fixed sample count. Sum the hits inside a unit quarter circle and divide by the total samples before scaling by four to estimate pi. Reusing one seed on every rank duplicates evidence. Changing the process count also changes the sample set unless you derive randomness from global sample indexes.

@@ quiz
? Which operation gives every station the peak?
- MPI_Gather
* MPI_Allreduce
- MPI_Barrier
! Every participant needs a combined result.

? What is `11%4`?
- 2
- 4
* 3
! Three extras remain.

? What does `MPI_Gather(...,1,MPI_INT,0,world)` receive per rank?
* One int
- Four ints
- One byte
! The receive count is per sender.

? Do empty ranks skip Scatterv?
- Always
* No
- Only for bytes
! Participation is collective.

? Which operator finds the slowest elapsed interval?
- MPI_MIN
- MPI_SUM
* MPI_MAX
! The longest interval limits completion.

? What does Bcast distribute?
* The same buffer contents
- Different slices
- A sorted list by default
! Root supplies one common message.

@@ task
Exam practice. Divide 14 samples over four ranks, giving extras to the lowest ranks. Enter rank 3's starting offset.

@@ hints
- Add the first three lengths.

@@ answer
= exact: 11

@@ solution
11

@@ task2
With four ranks enter the two numbers printed by the origin.

@@ hints2
- Each rank receives the element at its own index.

@@ code2
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    int a[4]={8,1,5,2}, x, result[4];
    if (size!=4) MPI_Abort(world,1);
    MPI_Scatter(a,1,MPI_INT,&x,1,MPI_INT,0,world);
    x += rank;
    MPI_Gather(&x,1,MPI_INT,result,1,MPI_INT,0,world);
    if (!rank) printf("%d %d\n",result[1],result[3]);
    MPI_Finalize();
    return 0;
}

@@ expected2
2 5

@@ spec2
runner: mpi:4

@@ solution2
2 5

@@ task3
The blocks are `sun` and `rise now` with no separator between blocks. How many words are in the original?

@@ hints3
- Check the join before counting.

@@ answer3
= exact: 2

@@ solution3
2

@@ task4
Read one nonempty line of up to 100 ASCII characters at rank zero. Exclude its newline. Distribute contiguous bytes over four ranks with Scatterv, extras to lower ranks. Reduce the count of lowercase a and print it at zero.

@@ hints4
- Broadcast the length first.
- Use counts for iteration, since the slices have no string terminator.

@@ spec4
runner: mpi:4

@@ cases4
name: Sample 1
stdin: a\n
--- stdout
1
====
name: Sample 2
stdin: Banana boat\n
--- stdout
4
====
name: Sample 3
stdin: ZZ\n
--- stdout
0
====
name: Sample 4
stdin: aa aaaa a\n
--- stdout
7

@@ starter4
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    /* TODO: distribute bytes and reduce */
    MPI_Finalize();
    return 0;
}

@@ solution4
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    char text[120], part[120];
    int n=0, counts[4], offsets[4];
    if (size!=4) MPI_Abort(world,1);
    if (!rank) {
        if (!fgets(text,sizeof text,stdin)) MPI_Abort(world,1);
        while (text[n] && text[n]!='\n') ++n;
    }
    MPI_Bcast(&n,1,MPI_INT,0,world);
    for (int i=0;i<4;++i) {
        counts[i]=n/4+(i<n%4);
        offsets[i]=i ? offsets[i-1]+counts[i-1] : 0;
    }
    MPI_Scatterv(text,counts,offsets,MPI_CHAR,part,counts[rank],MPI_CHAR,0,world);
    int local=0, total=0;
    for (int i=0;i<counts[rank];++i) local += part[i]=='a';
    MPI_Reduce(&local,&total,1,MPI_INT,MPI_SUM,0,world);
    if (!rank) printf("%d\n",total);
    MPI_Finalize();
    return 0;
}


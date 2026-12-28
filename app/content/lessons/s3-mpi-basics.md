---
id: s3-mpi-basics
title: MPI from rank to rank
zone: s3
order: 6
week: 12
outcomes: 12
hw: HW10
emoji: 📨
minutes: 45
summary: Match messages by communicator, source and tag while keeping a coordinator responsive.
challenge: trace
challengeTitle: Relay arithmetic
challenge2: short
challengeTitle2: Capacity
challenge3: short
challengeTitle3: Match a reply
challenge4: c-prog
challengeTitle4: Sensor deviations
---
@@ body
## Four copies of main

With threads you can hand a worker a pointer to your job. Imagine sending that pointer to a lab machine across campus. The number might describe a perfectly good address in your process and have no meaning at the other end. Message Passing Interface (MPI) lets processes exchange the contents of buffers. Each process owns its own memory, even when you run every process on one laptop.

We will use **single program, multiple data** (SPMD). Compile one executable with `mpicc relay.c -o relay` and launch it with `mpirun -np 4 ./relay`. The compiler wrapper supplies the necessary include paths and libraries. The launcher starts four processes. The live block requests four processes in the course sandbox. The number of processes can differ from the number of physical cores.

Start MPI with `MPI_Init`. A communicator identifies a group and a communication context. In `MPI_COMM_WORLD` every participant has a distinct rank from zero through size minus one. A rank belongs to a communicator, so it need not be the same number in a smaller group. Use the same communicator for both ends of each exchange here. Finish communication before `MPI_Finalize`.

## Run a relay

A token starts at ten on rank zero. Each subsequent rank adds its own number and passes the token along. The last rank sends it back to the origin. Draw the arrows before you run this example. What value crosses the last arrow?

~~~c run runner=mpi:4
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    int token = 10;
    if (size>1) {
        if (rank==0) {
            MPI_Send(&token,1,MPI_INT,1,2,world);
            MPI_Recv(&token,1,MPI_INT,size-1,3,world,MPI_STATUS_IGNORE);
        } else {
            MPI_Recv(&token,1,MPI_INT,rank-1,2,world,MPI_STATUS_IGNORE);
            token += rank;
            if (rank==size-1) MPI_Send(&token,1,MPI_INT,0,3,world);
            else MPI_Send(&token,1,MPI_INT,rank+1,2,world);
        }
    }
    if (!rank) printf("%d\n",token);
    MPI_Finalize();
    return 0;
}
~~~

~~~text
rank 0 --10--> rank 1 --11--> rank 2 --13--> rank 3
   ^                                            |
   +--------------------16----------------------+
~~~

| Sender | Destination | Tag | Payload |
|---|---|---|---|
| 0 | 1 | 2 | 10 |
| 1 | 2 | 2 | 11 |
| 2 | 3 | 2 | 13 |
| 3 | 0 | 3 | 16 |

Only the origin prints. Changing the initial value inside every process still changes the answer just once. A successful receive overwrites the local token before that worker uses it. If size is one, the special guard skips all transfers and the origin prints ten. Relays demonstrate dependencies well, though a single travelling token leaves little room for simultaneous work.

~~~widget mpi-flow
~~~

## Read the envelope

Read the send arguments aloud. Supply the address of the first element, the number of elements, the MPI datatype describing each, the destination rank, a message tag and the communicator. A single C int takes count one with `MPI_INT`. Passing its byte size as the count can expose neighbouring memory. A C double needs `MPI_DOUBLE`. Strings sent as characters need a plan for the terminating zero.

A receive uses a capacity, datatype, expected source, expected tag and communicator after the buffer address. The final argument accepts a status pointer. Message matching uses the communication context, the destination, the requested source and the tag. A datatype mismatch does not help select a different message. You must arrange compatible types and enough space yourself. If the sender transmits fewer elements than fit, the untouched suffix retains its old contents.

Use `MPI_ANY_SOURCE` when any worker can finish first. After receiving into a buffer with status s, inspect `s.MPI_SOURCE` and `s.MPI_TAG`. Ask `MPI_Get_count(&s,MPI_INT,&n)` for the number of received integers. If you need none of these details, `MPI_STATUS_IGNORE` avoids an unused status object.

> [!mistake] A successful send is a local promise
> A blocking standard send returning means the sender can reuse its buffer. The implementation may have copied the data internally. The receiver may still be busy with earlier work.

## Could everyone be waiting?

Two peers each send a large image before receiving the other's image. Both standard sends are allowed to wait for a matching receive. A tiny test may succeed thanks to internal buffering while a larger transfer stalls. Trace the first operation each participant could complete if no buffering were available. Give one peer the receive first, or use `MPI_Sendrecv` for paired exchanges with separate buffers. In our relay every nonzero rank starts by receiving. That gives the first send somewhere to go.

A mismatched tag can look just like deadlock. Draw one arrow per send with its tag and count. Cross out the matching receive at the same time. A line left on either side is a useful clue. Also check branches that return on invalid input. Other participants may be waiting for work that can never arrive.

## From relay to coordinator

A coordinator, sometimes called the master, can give independent sensor readings to workers and collect their results. Let rank zero handle terminal input. Under this launcher you should expect standard input at the origin only. Each worker waits for its own task, computes a deviation and replies with a different tag. The coordinator can accept whichever result arrives first and use the status to identify its station. Break equal deviations by the smaller rank so two correct runs agree.

> [!check] Check yourself
> If three workers each return a single integer, how many receives should the coordinator post for those replies? Three. A receive with room for three integers still matches only one message.

For a long stream, send a new task to the worker that just replied. Give every task an identifier so output can be assembled in original order. Eventually send a distinct stop tag to each waiting worker, including those that received no useful work. A worker waiting for another command cannot infer completion from silence.

@@ quiz
? Who matches `MPI_Recv(buf,2,MPI_INT,3,7,world,&s)` as sender?
* Rank 3 with tag 7
- Rank 7 with tag 3
- Any rank
! Source precedes tag.

? What is `size-1` for four ranks?
- 4
* 3
- 2
! Ranks start at zero.

? Can a standard send return before the peer consumes the value?
- Never
- Only for doubles
* Yes
! An internal copy may suffice.

? What does count 2 with MPI_DOUBLE mean?
* Two doubles
- Two bytes
- Two messages
! The datatype gives the unit.

? Which status field identifies a replying worker?
- MPI_TAG
* MPI_SOURCE
- MPI_COMM_WORLD
! The source is its rank.

? Why keep input at the origin?
- Only zero can call C functions
- Other ranks have no memory
* The launcher routes stdin there
! Distribute parsed work explicitly.

@@ task
Exam practice. Enter the line from rank zero with four ranks.

@@ hints
- List the three nonzero ranks.

@@ code
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    int value = 10;
    if (rank) MPI_Send(&rank,1,MPI_INT,0,5,world);
    else {
        for (int i=1;i<size;++i) {
            int x;
            MPI_Recv(&x,1,MPI_INT,i,5,world,MPI_STATUS_IGNORE);
            value -= x;
        }
        printf("%d\n",value);
    }
    MPI_Finalize();
    return 0;
}

@@ expected
4

@@ spec
runner: mpi:4

@@ solution
4

@@ task2
A sender sends three doubles into a receive buffer for eight doubles. Enter the count reported with MPI_DOUBLE.

@@ hints2
- Count received elements.

@@ answer2
= exact: 3

@@ solution2
3

@@ task3
Worker 2 sends tag 9 to the origin. The origin asks for source 2 and tag 6. Which numeric tag should the origin request to match exactly?

@@ hints3
- The tag must agree at both ends.

@@ answer3
= exact: 9

@@ solution3
9

@@ task4
Run four ranks. Rank zero reads three integer temperatures from -50 through 80 and sends one per worker in rank order. Workers reply with absolute distance from 20. At zero accept any source and print the most distant worker rank and its deviation, separated by a space. Smaller rank wins ties.

@@ hints4
- Use separate request and response tags.
- Read the source from the returned status.

@@ spec4
runner: mpi:4

@@ cases4
name: Sample 1
stdin: 18 27 9\n
--- stdout
3 11
====
name: Sample 2
stdin: 0 40 19\n
--- stdout
1 20
====
name: Sample 3
stdin: 20 20 20\n
--- stdout
1 0

@@ starter4
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
    MPI_Init(&argc,&argv);
    int rank, size;
    MPI_Comm world = MPI_COMM_WORLD;
    MPI_Comm_rank(world,&rank);
    MPI_Comm_size(world,&size);
    /* TODO: distribute and collect */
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
    if (!rank) {
        for (int i=1;i<size;++i) {
            int reading;
            if (scanf("%d",&reading)!=1) MPI_Abort(world,1);
            MPI_Send(&reading,1,MPI_INT,i,4,world);
        }
        int best=-1, station=size;
        for (int i=1;i<size;++i) {
            int delta;
            MPI_Status s;
            MPI_Recv(&delta,1,MPI_INT,MPI_ANY_SOURCE,8,world,&s);
            if (delta>best || (delta==best && s.MPI_SOURCE<station)) {
                best=delta;
                station=s.MPI_SOURCE;
            }
        }
        printf("%d %d\n",station,best);
    } else {
        int x;
        MPI_Recv(&x,1,MPI_INT,0,4,world,MPI_STATUS_IGNORE);
        int d = x<20 ? 20-x : x-20;
        MPI_Send(&d,1,MPI_INT,0,8,world);
    }
    MPI_Finalize();
    return 0;
}


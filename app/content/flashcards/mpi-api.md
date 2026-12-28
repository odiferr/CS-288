Q: What is a communicator?
A: A process group with a communication context.

Q: What does a rank identify?
A: A process's local number in a communicator.

Q: Where do ranks start?
A: Zero.

Q: Can a process hold two different ranks at once?
A: Yes, in different communicators.

Q: What does the size of a communicator count?
A: Its member processes.

Q: Why does changing an ordinary global on one rank leave another unchanged?
A: Processes have separate address spaces.

Q: What does an MPI tag distinguish?
A: Message classes within a communication context.

Q: Which receive wildcard accepts any source in the communicator?
A: MPI_ANY_SOURCE.

Q: Which structure records the actual source after a wildcard receive?
A: MPI_Status.

Q: How can the receiver discover the actual number of received elements?
A: Use MPI_Get_count with the status and datatype.

Q: What does a blocking standard send guarantee at return?
A: The application can reuse the send buffer.

Q: Why can send-first exchanges hang?
A: Both peers may wait for matching receives without sufficient buffering.

Q: Which combined operation exchanges messages without requiring a send-first order?
A: MPI_Sendrecv.

Q: When can a nonblocking receive buffer be inspected safely?
A: After successful completion of its request.

Q: What must all ranks agree on for successive collectives on one communicator?
A: Compatible operations in the same order.

Q: What distinguishes gather from reduce?
A: Gather preserves separate contributions. Reduce combines them with an operator.

Q: Which operation sends a distinct equal-size block from one root to each rank?
A: Scatter.

Q: Which operation sends identical root data to all ranks?
A: Broadcast.

Q: What distinguishes allreduce from reduce?
A: Every participant receives the combined result.

Q: Why might floating sums differ across process counts?
A: Different reduction trees change rounding order.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; r`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; size`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; (r+1)%size`
A: 3

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; (r+size-1)%size`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; r*6`
A: 12

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; (r+1)*6`
A: 18

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; r==size-1`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Type_size(MPI_INT,&y);y`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Type_size(MPI_CHAR,&y);y`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Type_size(MPI_DOUBLE,&y);y`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Bcast(&x,1,MPI_INT,0,C);x`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Bcast(&x,1,MPI_INT,3,C);x`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Allreduce(&x,&y,1,MPI_INT,MPI_SUM,C);y`
A: 14

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Allreduce(&x,&y,1,MPI_INT,MPI_PROD,C);y`
A: 120

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Allreduce(&x,&y,1,MPI_INT,MPI_MAX,C);y`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Scan(&x,&y,1,MPI_INT,MPI_SUM,C);y`
A: 9

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Exscan(&x,&y,1,MPI_INT,MPI_SUM,C);y`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Scan(&x,&y,1,MPI_INT,MPI_PROD,C);y`
A: 24

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Barrier(C)==MPI_SUCCESS`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Four MPI ranks after initialization. Read rank 2 only. `MPI_Comm C=MPI_COMM_WORLD; int r,size,y; MPI_Comm_rank(C,&r); MPI_Comm_size(C,&size); int x=r+2; MPI_Comm_rank(C,&y);y+1`
A: 3

Q: What marks an empty singly linked list without a sentinel?
A: A null head.

Q: What marks the last node in a null-terminated chain?
A: A null successor.

Q: Why can a struct contain a pointer to its own type?
A: The pointer has known size even before the target type is complete.

Q: What is a sentinel node?
A: A permanent bookkeeping node outside the payload sequence.

Q: What does a tail cache accelerate?
A: Appending without walking the chain.

Q: What extra update is needed when removing the only node with a tail cache?
A: Clear the tail along with the head.

Q: Which reference identifies the link that currently reaches a node?
A: A pointer to the head slot or predecessor's next slot.

Q: Why keep a cursor separate from the head?
A: Advancing it preserves the entry point.

Q: What is the cost of locating the kth node from the head?
A: Linear in k for a singly linked chain.

Q: What makes an insertion after a known node constant time?
A: Only a fixed number of links change.

Q: What happens if two owners release a shared suffix independently?
A: The second release can double free shared nodes.

Q: What must remain accessible before releasing a node during traversal?
A: The successor address.

Q: When is a simple walk to null unsafe even if every node is live?
A: A reachable cycle prevents termination.

Q: Which two cursor speeds detect a cycle using constant storage?
A: One link and two links per iteration.

Q: Why compare node identities in a cycle test?
A: Distinct nodes can carry the same payload.

Q: What is a deep copy of a simple chain?
A: New nodes with their own links and independently copied owned data.

Q: Why might recursive traversal overflow on a long list?
A: Each pending call can consume stack space.

Q: What does stability preserve for equal keys?
A: Their relative input order.

Q: What does losing the only pointer to an allocated suffix cause?
A: A leak of the unreachable suffix.

Q: Which extra link allows a doubly linked node to reach its predecessor?
A: The previous pointer.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.id`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next->id`
A: 21

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next==&b`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; b.next==NULL`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next->next==NULL`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; sizeof a.id`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; sizeof a.next`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; sizeof a`
A: 16

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.id+b.id`
A: 29

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next->id-a.id`
A: 13

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next->next!=NULL`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next=&a;a.next==&b`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; a.next=NULL;!!a.next`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; N *p=&a;p=p->next;p==&b`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; N t=a;t.next==a.next`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; N t=b;t.id++;b.id`
A: 21

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; N *p=&b;p->id*=3;b.id`
A: 63

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; N **q=&a.next;*q==&b`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; b.next=&a;b.next->id`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `typedef struct N {int id; struct N *next;} N; N b={21,NULL},a={8,&b}; b.next=&b;a.next->next==&b`
A: 1

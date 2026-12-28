---
id: s3-structs-linked-lists
title: Editing a playlist by link
zone: s3
order: 1
week: 9
outcomes: 8
hw: HW7
emoji: 🔗
minutes: 45
summary: Keep bookmarks valid while moving tracks, deleting entries and managing heap storage.
challenge: trace
challengeTitle: Bookmark trace
challenge2: short
challengeTitle2: Undo history
challenge3: short
challengeTitle3: Polynomial trace
challenge4: c-prog
challengeTitle4: Carry through a digit chain
---
@@ body
## Your bookmark has an address

You're midway through a song when someone changes the play order. A bookmark holds a pointer to the song. Swapping the titles in two records could make your bookmark play a different song! Instead, move whole records by changing the arrows between them. If you need a refresher on traversal, open [Linked Lists](#/lesson/linked-lists) in C Bootcamp.

Give each song an identity even when two durations match. The tag in `struct Song { char id; int seconds; struct Song *next; };` lets a field refer to the type being declared. The compiler already knows how much space a pointer takes. An embedded copy of the entire next song would require another song inside that one forever.

~~~text
head -> A:90 -> B:40 -> C:40 -> NULL
                 ^
bookmark --------+
~~~

A cursor starts with a copy of head. Advancing the cursor leaves the playlist intact. Moving head itself can lose your only way back. On paper, draw an extra arrow for every local pointer. Two arrows into B still represent just one allocation.

## Publish a complete node

Try inserting a short station identification clip between two tracks. Change the duration to 70 and decide where it belongs before running again. The list starts in increasing duration order and equal lengths should keep arrival order.

~~~c run
#include <stdio.h>
#include <stdlib.h>
struct Song { char id; int seconds; struct Song *next; };
int main(void) {
    struct Song b = {'B',70,NULL}, a = {'A',20,&b};
    struct Song dummy = {0,0,&a}, *before = &dummy;
    struct Song *clip = malloc(sizeof *clip);
    if (!clip) return 1;
    *clip = (struct Song){'X',35,NULL};
    while (before->next && before->next->seconds <= clip->seconds)
        before = before->next;
    clip->next = before->next;
    before->next = clip;
    for (struct Song *p = dummy.next; p; p = p->next)
        putchar(p->id);
    putchar('\n');
    before->next = clip->next;
    free(clip);
}
~~~

You should see `AXB`. The dummy head gives even the first real node a predecessor. Its duration plays no role in comparisons. Search for the last predecessor you can keep, then let the new clip point to the untouched suffix. Only now redirect the incoming link. Inserting at the front is the same operation with the dummy as predecessor. Finding that position can take linear time, while changing the links takes constant time.

> [!mistake] Try drawing the writes backwards
> If you publish the clip first and then copy the predecessor's new link into the clip, it points to itself. The old suffix disappears from this traversal.

For streaming input, read a label with `scanf(" %c", &id) == 1` before allocating a record. The space skips whitespace. At an empty terminal line Ctrl-D can signal end of input. With numeric fields a conversion can also fail on a letter, returning zero while leaving it unread. Testing only for EOF can make the loop spin. Decide whether to reject that record or consume the rest of its line.

~~~widget list-visualizer
~~~

## Move, remove or destroy?

To remove the first track, save its address, check for an empty list, and advance the head to the saved track's successor. Clear the removed track's link if another component takes ownership. If you destroy it instead, invalidate bookmarks first. A saved address gives no permission to read a freed object. In the demo only X belongs to the heap. Calling `free` on either automatic song would be invalid.

Think of browser history as a stack. A visit pushes at the front and Back pops there. To reverse a stack, move one top item at a time onto a second empty stack. Each move shrinks the source by one and grows the destination by one. Check that their lengths always add up to the original length.

| Move | Source from top | Destination from top |
|---|---|---|
| start | ABC | empty |
| lift A | BC | A |
| lift B | C | BA |
| lift C | empty | CBA |

A play queue instead appends at the tail and removes at the head. Keep both addresses for constant time operations. When removing the only item, clear the tail as well. Test this by adding another item immediately after draining the queue. A stale tail can turn that innocent append into a write through a dangling pointer.

## One adjacent exchange

Bubble sort repeatedly compares neighbours. In the first drawing A belongs after B. Name three positions, the predecessor P, the left track A and the right track B. Keep all three addresses while you draw the change.

~~~text
P -> A -> B -> C
P -> B -> A -> C
~~~

A must inherit B's old successor before B points back to A. P must eventually lead into B. The bookmark still points to B and neither duration changes. For the next comparison A faces C. Skipping straight past A would miss the second inversion. After a full left to right pass a longest duration has reached the end. Stop when a pass makes no exchanges. Swapping only strict inversions preserves equal tracks in arrival order. In the worst case the number of comparisons grows quadratically.

> [!check] Check yourself
> If P is the dummy, which field gives you the new first song? Follow its next arrow. Returning the address of the local dummy would leave a dangling pointer.

## Audit the lifetime

Compile a local copy with `gcc -g playlist.c -o playlist` and run `valgrind --leak-check=full ./playlist`. Look for invalid reads as well as lost blocks. A clean run covers only the branches you exercised. Try placing X before A, between the tracks and after B. For a heap owned chain, save each successor while its record is alive, release the record once and continue from the saved link. A leak report identifies where a block was allocated. Trace forward from there to find the write that lost it.

@@ quiz
? What does `p = p->next` change for a local cursor?
- The stored link
* The cursor
- The allocation size
! Assignment targets p.

? What does `clip->next = clip` create?
- An empty chain
- A freed record
* A cycle
! The arrow returns to its source.

? Which songs can the demo free?
* Only X
- A and B
- All three
! Only X came from malloc.

? Which pair comes next after exchanging A and B in ABC?
- B and C
* A and C
- P and B
! The displaced song keeps moving right.

? What happens to a bookmark when its song is freed?
- It follows the successor
- It becomes NULL automatically
* It becomes invalid
! Other pointers receive no automatic update.

? How many live nodes remain after moving three of five to another list?
* Five
- Two
- Eight
! Moving links preserves identity.

@@ task
Exam practice. Enter the two letters printed.

@@ hints
- Follow the saved pointer independently of the head.

@@ code
#include <stdio.h>
struct Track { char id; struct Track *next; };
int main(void) {
    struct Track b = {'B',NULL}, a = {'A',&b};
    struct Track *head = &a, *mark = head->next;
    head->next = mark->next;
    mark->next = head;
    head = mark;
    printf("%c%c\n", head->id, mark->next->id);
}

@@ expected
BA

@@ solution
BA

@@ task2
Visits A, B, C push onto a stack in that order. After Back removes C and a visit pushes D, type the remaining letters from top down without spaces.

@@ hints2
- Write the newest visit first.

@@ answer2
= exact: DBA

@@ solution2
DBA

@@ task3
A chain holds terms (coefficient, exponent) (4,3), (-2,1), (7,0). Delete every odd exponent. Enter the value at x=2.

@@ hints3
- Consecutive removals use the same incoming link.

@@ answer3
= exact: 7

@@ solution3
7

@@ task4
Read a nonempty decimal string of up to 200 digits, most significant first, without leading zeros except zero itself. Build a linked list with the units at the head. Add one, then print the sum of the resulting digits. Release every allocation.

@@ hints4
- Push digits as characters arrive.
- Stop propagating when a digit stays below ten. Account for a final carry.

@@ spec4
runner: valgrind

@@ cases4
name: Sample 1
stdin: 1299\n
--- stdout
4
====
name: Sample 2
stdin: 999999999999999999999999\n
--- stdout
1
====
name: Sample 3
stdin: 0\n
--- stdout
1
====
name: Sample 4
stdin: 413\n
--- stdout
9

@@ starter4
#include <stdio.h>
#include <stdlib.h>
struct Digit { int d; struct Digit *next; };
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <stdlib.h>
struct Digit { int d; struct Digit *next; };
int main(void) {
    struct Digit *units = NULL;
    int c, carry = 1, sum = 0, failed = 0;
    while ((c = getchar()) >= '0' && c <= '9') {
        struct Digit *p = malloc(sizeof *p);
        if (!p) { failed = 1; break; }
        *p = (struct Digit){c-'0',units};
        units = p;
    }
    while (units) {
        struct Digit *p = units;
        int v = p->d + carry;
        sum += v % 10;
        carry = v / 10;
        units = p->next;
        free(p);
    }
    if (failed) return 1;
    printf("%d\n", sum + carry);
}


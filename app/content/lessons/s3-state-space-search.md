---
id: s3-state-space-search
title: Choosing a search frontier
zone: s3
order: 2
week: 10
outcomes: 9
hw: HW8
emoji: 🧭
minutes: 45
summary: Model a puzzle as a graph and compare fewest moves with cheapest routes.
challenge: trace
challengeTitle: Pour trace
challenge2: short
challengeTitle2: Key encoding
challenge3: short
challengeTitle3: Ferry decision
challenge4: c-prog
challengeTitle4: Robot dial
---
@@ body
## How much history do you need?

A courier stands in a hallway with a locked door. You save the hallway number in a visited table. After picking up a key in the next room, the courier comes back and your program discards the visit. It has seen that hallway before. Why can't it find the exit?

A **state** must contain everything needed to decide which actions are legal, what they cost and whether the goal has been reached. Here the state needs a location and a bit indicating key possession. Two paths reaching the same hallway with the same key status offer the same future choices. Their past costs might differ. Keep the cost and predecessor as search information alongside the state.

If you need to review array queues and neighbour coordinates, try [Grids, DFS & BFS](#/lesson/graphs-grids). This time we'll choose what goes into the queue and ask when a queue is the right tool.

## A graph made of water

Take empty jugs holding three and five cups. A move fills one completely, empties one completely or pours from one into the other until either the source runs dry or the destination fills. The goal is exactly two cups in the larger jug. Represent a state by the amounts (a,b). At most four choices for a times six choices for b gives 24 states. Some combinations never arise.

~~~text
                     (0,0)
                   /       \
               (3,0)       (0,5)
               /   \       /   \
           (3,5) (0,3) (3,5) (3,2)
~~~

This search tree omits moves returning to the start and moves changing nothing. Notice both copies of (3,5). A tree records one node per history. A graph uses one vertex for that physical state. Even a tiny graph can yield an infinite tree when you allow filling and emptying forever.

Try the pour below. Change the smaller jug's initial amount to two. Does the five cup jug lose three cups or just one?

~~~c run
#include <stdio.h>
int main(void) {
    int a = 0, b = 5;
    int room = 3-a;
    int transfer = b < room ? b : room;
    a += transfer;
    b -= transfer;
    printf("(%d,%d)\n", a, b);
}
~~~

The first run prints `(3,2)`. A pour conserves the sum while a fill or drain can change it. This gives you a quick test for an action generator. Compute the transfer once using the original amounts. Recomputing after changing one amount risks creating water.

## Which state gets a turn?

The **frontier** holds discovered work waiting to be expanded. Expanding means generating legal successors. In breadth first search (BFS), remove the oldest waiting state and append new states. Mark a state when you enqueue it so that several parents cannot reserve several slots for the same child. Here's a trace with goal testing at removal.

| Removed | Waiting after expansion | New depth |
|---|---|---|
| (0,0) | (3,0) (0,5) | 1 |
| (3,0) | (0,5) (3,5) (0,3) | 2 |
| (0,5) | (3,5) (0,3) (3,2) | 2 |

Finish the trace on paper. Other depth two states may add entries at depth three, but none of those can jump ahead of the goal. The goal has a parent at (0,5) whose parent is the start. Following those references backwards explains both moves. Counting the three states as three moves would charge for standing still at the beginning.

Depth first search (DFS) instead takes the most recently pushed state. It can follow a long trail before considering the other initial fill. A stack lets you implement this without relying on deep recursion. With a visited set and finite graph both algorithms are complete, meaning they will find a reachable goal. DFS has no general guarantee of fewest moves. On an infinite graph even a branch without repeats could occupy DFS forever. BFS still reaches any finite depth goal with finite branching and enough memory.

> [!mistake] A cheap looking shortcut
> A direct ferry costs nine tickets. Walking to a bridge costs two and crossing costs three. BFS prefers the single move. It minimizes the number of edges, which only guarantees minimum cost when each move costs the same positive amount.

## Paying for moves

Uniform cost search orders candidates by total cost so far, usually written g. After leaving the dock, the bridge has g equal to two and the far bank has nine. Expand the bridge first. A new offer reaches the bank for five. Record the improvement and replace the earlier offer or discard the stale nine when removed. With nonnegative costs on a finite graph, the cheapest current removal settles that state's cost. No unprocessed route can become cheaper by adding another nonnegative edge.

~~~widget astar-stepper
~~~

Look at the waiting states in the stepper. Imagine erasing every estimate of remaining distance. Ranking by the amount already paid gives uniform cost search. On a maze with every step costing one, that recovers BFS layers, though ties may be handled differently.

## How fast does the tree grow?

An 8-puzzle has eight numbered tiles and an empty square on a three by three board. Sliding an adjacent tile into the space offers two actions at a corner, three on an edge away from corners and four in the middle. A board alone determines the next actions. A blank position alone loses the tile arrangement. One move can undo the last, another reason to compare complete states.

A hypothetical tree with branching factor three has 729 nodes at depth six alone. Adding one level triples that last layer. Graph merging helps but a large frontier can still dominate memory. A heuristic estimates remaining work so the search can prioritize promising directions. In a four direction maze, ignoring walls gives a useful optimistic distance. The next lesson combines that estimate with the amount already paid.

> [!check] Check yourself
> If the key disappears after one use and the door stays open, is the key bit enough? Include door status whenever it changes future actions. Test a proposed state by inventing two histories with the same encoding and asking whether any next move distinguishes them.

@@ quiz
? How many states fit `id = 6*a+b` for the jug capacities above?
- 15
- 36
* 24
! Include empty amounts.

? Which structure does `v = stack[--top]` suggest?
* DFS frontier
- BFS queue
- Minimum heap
! It takes the latest push.

? Does a finite graph imply a finite tree of walks?
- Yes
* No
- Only with two vertices
! Cycles can repeat forever.

? Which algorithm settles least cost with nonnegative weights?
- Ordinary DFS
- Random walk
* Uniform cost
! It expands the cheapest active offer.

? How many legal slides from the board center?
* 4
- 8
- 3
! Only orthogonal neighbours slide.

? When does BFS mark a new state in this lesson?
- On removal only
* On enqueue
- After all siblings finish
! Early marks prevent repeated reservations.

@@ task
Exam practice. Enter the final amounts separated by a space.

@@ hints
- Limit transfer by destination room.

@@ code
#include <stdio.h>
int main(void) {
    int a=1, b=5;
    int d=b<3-a ? b : 3-a;
    printf("%d %d\n",a+d,b-d);
}

@@ expected
3 3

@@ solution
3 3

@@ task2
There are 12 rooms and two independent reusable keys, each held or absent. Enter the number of room and inventory combinations before reachability checks.

@@ hints2
- Each key doubles the count.

@@ answer2
= exact: 48

@@ solution2
48

@@ task3
Direct travel costs 8. Two alternate routes cost 3+4 and 1+2+2. Enter the minimum fare.

@@ hints3
- Compare complete paths.

@@ answer3
= exact: 5

@@ solution3
5

@@ task4
A dial starts at 0. One press adds 4 or 6 modulo 10. Read a target digit. Use BFS to print the minimum presses or -1 if unreachable.

@@ hints4
- Initialize distances to -1.
- Reserve a slot for a digit only when its distance first changes.

@@ spec4
runner: native

@@ cases4
name: Sample 1
stdin: 0\n
--- stdout
0
====
name: Sample 2
stdin: 6\n
--- stdout
1
====
name: Sample 3
stdin: 2\n
--- stdout
2
====
name: Sample 4
stdin: 9\n
--- stdout
-1

@@ starter4
#include <stdio.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
int main(void) {
    int goal, q[10]={0}, dist[10], tail=1;
    if (scanf("%d",&goal)!=1 || goal<0 || goal>9) return 1;
    for (int i=0;i<10;++i) dist[i]=-1;
    dist[0]=0;
    for (int head=0;head<tail;++head) {
        int v=q[head];
        for (int step=4;step<=6;step+=2) {
            int next=(v+step)%10;
            if (dist[next]>=0) continue;
            dist[next]=dist[v]+1;
            q[tail++]=next;
        }
    }
    printf("%d\n",dist[goal]);
}


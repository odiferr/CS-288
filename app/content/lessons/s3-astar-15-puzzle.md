---
id: s3-astar-15-puzzle
title: A* on toll grids and sliding tiles
zone: s3
order: 3
week: 10
outcomes: 9
hw: HW8
emoji: 🧩
minutes: 45
summary: Trace a priority frontier, justify a lower bound and recover a cheapest route.
challenge: short
challengeTitle: Open list
challenge2: short
challengeTitle2: Tied offers
challenge3: short
challengeTitle3: Tile estimate
challenge4: c-prog
challengeTitle4: Six-square tolls
---
@@ body
## The tempting road

A courier at S wants to reach G. Moving into A costs seven minutes. Moving into any other letter costs one minute. The wall blocks entry. Moves go north, south, east or west. You pay nothing for the starting square.

~~~text
S A G
B # D
C E F
~~~

Following the shortest geometric route takes eight minutes. Walking around takes six. A useful search has to care about the bill already paid and the distance still to travel. Give every candidate a score `f = g + h`. The g component is the cost of the particular route so far. The h component is an estimate of the cheapest remaining cost. Both must use the same units.

Use **Manhattan distance** to G, the sum of absolute row and column differences, multiplied by the smallest allowed step cost. Here the multiplier is one. Imagine removing the wall and making every street cheap. The easier problem gives a lower bound because every real route would still be legal and could only get cheaper.

## Trace every removal

Start with S at g zero. Keep candidates in an open list ordered by increasing f. Break ties by earlier insertion. Take out the first candidate, test for the goal and otherwise expand it. Record expanded states in a closed list. Each offer below shows the letter followed by its f score. Ignore offers that fail to improve the known g for that square.

| Removed | g | h | Open after processing |
|---|---|---|---|
| S | 0 | 2 | B4 A8 |
| B | 1 | 3 | C6 A8 |
| C | 2 | 4 | E6 A8 |
| E | 3 | 3 | F6 A8 |
| F | 4 | 2 | D6 A8 |
| D | 5 | 1 | G6 A8 |
| G | 6 | 0 | A8 remains |

Walking to B actually increases the distance estimate. It still wins because entering A costs so much. At G the estimate vanishes. No pending lower bound beats six. Try lowering the toll at A to two and recompute the first two rows. A now scores three and leads to a goal costing three.

~~~widget astar-stepper
~~~

## Keeping the queue honest

For a linked open list, use a dummy predecessor. Walk past entries whose scores are less than or equal to the new score. Connect the new entry to the remaining suffix before redirecting the predecessor. Passing equals implements the arrival rule. Insertion takes linear time in the list length. Removing the minimum takes constant time at the front. A heap is a common choice for larger searches.

When another route reaches a known state, compare its proposed g against the best one recorded. With a strict improvement, replace the parent and cost. Remove an old queued entry and insert it again at its new priority. Another option leaves the old entry in place with its original cost and skips stale entries on removal. Changing a key without moving an entry can leave a cheaper route buried in the list.

A heuristic is **admissible** when it never exceeds the true remaining cost. Use zero at the goal. It is **consistent** when every edge from u to v satisfies `h(u) <= cost(u,v) + h(v)`. Rearrange that inequality to see why f cannot decrease along a path. One grid step reduces Manhattan distance by at most one, so our estimate passes. With consistency a cheapest active removal settles a state permanently.

> [!mistake] Closing too soon
> Discovery alone settles nothing here. Even after expansion, an admissible but inconsistent estimate can require reopening a closed state when a better g arrives. Put the improved state back on open and propagate the improvement.

Why test the goal on removal? On a finite graph with nonnegative costs, an admissible estimate and the improvement policy above, any cheaper unfinished path would have a frontier candidate with f at most that cheaper cost. Such a candidate would have been selected before this goal. A generated goal has no such guarantee.

## Recover the receipt

Follow parent links from G through D, F, E, C and B to S. Store these labels and read them backwards to display the trip. The parent records a route. The next link records queue membership. Removing an entry must leave any referenced parent alive. A table indexed by square can own records for the entire search. Release the table after reconstructing the path. If open runs dry first, the goal is unreachable.

## Sliding tiles as a second model

Read this three by three board across each row. Zero denotes the space. The target has tiles one through eight in order followed by the space. Swap the space with a tile sharing an edge to make one move. A flat row-major representation works well, but consecutive indexes at a row boundary are physically far apart. With command line input, validate the number of arguments and check for missing or repeated labels before scoring.

~~~c run
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int tile[9]={1,2,3,4,5,6,0,7,8};
    int wrong=0, distance=0;
    for (int k=0;k<9;++k) {
        if (!tile[k]) continue;
        int goal=tile[k]-1;
        wrong += k!=goal;
        distance += abs(k/3-goal/3)+abs(k%3-goal%3);
    }
    printf("%d %d\n",wrong,distance);
}
~~~

Both estimates give two. Every move shifts exactly one numbered tile by one square. Counting misplaced tiles gives a lower bound, and summing their distances gives at least that much information. Including the space could charge twice for a single move.

An inversion is a larger numbered tile preceding a smaller one when you skip the space. Horizontal slides preserve numbered order. A vertical slide on this odd width crosses two numbered neighbours, preserving inversion parity. For this standard goal even parity characterizes solvability. On an even width board each vertical slide flips inversion parity and the parity of the space's row counted from the bottom starting at one. Their sum must be odd for the standard bottom right goal.

> [!check] Check yourself
> Exchange seven and eight in the solved board. One inversion makes it unreachable. Rejecting that case early matters even more for the 15-puzzle, where half of sixteen factorial possible arrangements are reachable. Even compact records overwhelm ordinary memory long before exhaustive enumeration.

@@ quiz
? What is `g+h` for g=7 and h=1?
* 8
- 6
- 7
! The score adds paid and estimated minutes.

? What does `abs(2-0)+abs(1-2)` give?
- 1
* 3
- 2
! Sum both coordinate differences.

? Is the first generated goal always cheapest?
- Yes
- Only if its h is zero
* No
! Other pending offers can improve it.

? What does h identically zero recover?
* Uniform cost search
- DFS
- Greedy distance only
! Only accumulated cost affects priority.

? Which link survives queue reordering to reconstruct the trip?
- Next in open
* Parent
- Next in closed
! Parent records the predecessor on the route.

? Why exclude the empty square from tile distance?
- Its location is irrelevant to moves
- It never changes row
* A single slide moves it and a tile
! Counting both can overestimate.

@@ task
Exam practice. P has (g,h)=(6,1), Q has (2,4), R has (4,4). Enter the letter removed next.

@@ hints
- Find the minimum sum.

@@ answer
= exact: Q

@@ solution
Q

@@ task2
Open contains L then M with scores 5 and 7. Insert N with score 5 after equals. Type the three letters in removal order.

@@ hints2
- Preserve arrival order within a score.

@@ answer2
= exact: LNM

@@ solution2
LNM

@@ task3
On the 8-puzzle board `1 2 3 / 4 5 6 / 8 7 0` enter the Manhattan sum for numbered tiles, even though this board is unreachable.

@@ hints3
- Each of the swapped tiles is one column away.

@@ answer3
= exact: 2

@@ solution3
2

@@ task4
Read six space-separated costs for two rows of three, in row order. Zero blocks entry, 1 through 9 are entry tolls. Both endpoints are open. Use A* from upper left to lower right with orthogonal steps. Print the minimum toll excluding the start, or -1. Scan six records to select the minimum.

@@ hints4
- Use row i/3 and column i%3.
- Skip infinite and settled candidates. A cost above 45 can stand for infinity.

@@ spec4
runner: native

@@ cases4
name: Sample 1
stdin: 8 9 1 1 1 1\n
--- stdout
3
====
name: Sample 2
stdin: 1 0 2 0 1 3\n
--- stdout
-1
====
name: Sample 3
stdin: 1 2 2 9 0 4\n
--- stdout
8
====
name: Sample 4
stdin: 1 1 0 0 2 3\n
--- stdout
6

@@ starter4
#include <stdio.h>
#include <stdlib.h>
static int h(int i) { return 1-i/3+2-i%3; }
int main(void) {
    int cost[6], g[6], closed[6]={0};
    for (int i=0;i<6;++i) {
        if (scanf("%d",&cost[i])!=1) return 1;
        g[i]=1000;
    }
    g[0]=0;
    /* TODO: expand by g + h */
    printf("%d\n",g[5]==1000 ? -1 : g[5]);
}

@@ solution4
#include <stdio.h>
#include <stdlib.h>
static int h(int i) { return 1-i/3+2-i%3; }
int main(void) {
    int cost[6], g[6], closed[6]={0};
    for (int i=0;i<6;++i) {
        if (scanf("%d",&cost[i])!=1) return 1;
        g[i]=1000;
    }
    g[0]=0;
    for (;;) {
        int u=-1;
        for (int i=0;i<6;++i)
            if (!closed[i] && g[i]<1000 &&
                (u<0 || g[i]+h(i)<g[u]+h(u))) u=i;
        if (u<0 || u==5) break;
        closed[u]=1;
        for (int v=0;v<6;++v) {
            if (abs(v/3-u/3)+abs(v%3-u%3)!=1 || cost[v]==0) continue;
            if (g[u]+cost[v]<g[v]) g[v]=g[u]+cost[v];
        }
    }
    printf("%d\n",g[5]==1000 ? -1 : g[5]);
}


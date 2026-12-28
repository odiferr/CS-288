Q: What does a search state encode?
A: Information sufficient to determine legal next moves and costs.

Q: What is a successor?
A: A state reachable by one allowed transition.

Q: What is a frontier?
A: Discovered candidates awaiting expansion.

Q: What does expansion do?
A: Generates and evaluates outgoing transitions.

Q: What is a goal test?
A: A predicate recognizing an acceptable terminal state.

Q: What is g in A*?
A: The paid cost of the currently recorded route.

Q: What is h in A*?
A: An estimate of remaining cost.

Q: What does f estimate?
A: Total solution cost through a particular candidate.

Q: What data structure efficiently removes the smallest frontier priority?
A: A min-heap.

Q: What does an admissible heuristic promise?
A: It never exceeds the true cheapest remaining cost.

Q: What is the local consistency inequality?
A: A parent's estimate is at most edge cost plus child estimate.

Q: What happens to f along a path with a consistent heuristic?
A: It cannot decrease.

Q: Which algorithm results from a zero heuristic with nonnegative edges?
A: Uniform-cost search.

Q: What does greedy best-first search prioritize?
A: Remaining estimate alone.

Q: When does breadth-first depth minimize total cost?
A: When every step has the same positive cost.

Q: What does relaxing an edge test?
A: Whether a newly found path lowers recorded cost.

Q: What is a stale priority queue entry?
A: A candidate superseded by a cheaper route to the same state.

Q: When can a closed state need reopening?
A: A cheaper route arrives under an inconsistent heuristic.

Q: What does a parent pointer let you reconstruct?
A: A path back toward the initial state.

Q: Why does testing a goal at generation risk a suboptimal route?
A: A cheaper solution may remain behind another frontier entry.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; g+h`
A: 15

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; g+edge`
A: 11

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; g+edge+next`
A: 17

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; h-edge`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; h<=edge+next`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; g+edge<old`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; old-g-edge`
A: 3

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; old+next`
A: 20

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+h)-(g+edge+next)`
A: -2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; abs(-6)+abs(3)`
A: 9

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; abs(4-9)+abs(7-1)`
A: 11

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; 3*(abs(-2)+abs(5))`
A: 21

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (h>next?h:next)`
A: 7

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+h<old+next)`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+edge==old)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+edge+next<=18)`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+h>19)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+h)-(old+next)`
A: -5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (old>edge?old-edge:0)`
A: 11

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. A* uses g paid, h estimated, edge step cost, next child estimate and old recorded child cost. `int g=8,h=7,edge=3,next=6,old=14; (g+edge+next)-(g+h)`
A: 2

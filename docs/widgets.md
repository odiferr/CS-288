# CS288 widget catalogue

Add a fence to a lesson body. The host imports the named ES module, loads any scene by basename, and supplies the runner, theme and award methods. Each widget offers two challenges. The first completed challenge asks for 5 XP once per mount. Reset restores the initial controls and clears progress in the card. The course host handles persistent XP deduplication.

## Development

Start `node app/server.js` from the project root. Open `/widget-harness.html#selftest` on the local course server to mount all 14 and execute their assertions. Use `#bit-inspector?type=float64&value=-40` or `#memory-scene?scene=swap` to inspect a single configuration. The selector changes widgets. Theme switches light and dark. Fake API returns sample data for layout checks. Enable **Course runner** to verify actual output in the sandbox. This remounts the selected widget.

Use Tab and Shift+Tab to move focus, Space or Enter for buttons, and arrow keys for selects and speed sliders. Step and Back move one frame. Play advances automatically until paused or finished. Reduced motion disables message travel and transitions. No session automatically runs learner code.

## Embeds

### perm-calc

Translate regular file modes between checkboxes, octal and symbolic commands.

Optional mode (octal).

```text
~~~widget perm-calc
~~~
```

### pipeline-stepper

Inspect each prefix of a simple shell pipeline.

cmd, fixture or scene {cmd,fixture}.

```text
~~~widget pipeline-stepper cmd="ls | sort"
~~~
```

Scenes include `pipe-fruit`, `pipe-colors`, `pipe-initials`.

### regex-lab

Explore line anchors, repetitions and capture groups with GNU verification.

pattern, text, mode=BRE|ERE or scene with these keys.

```text
~~~widget regex-lab pattern="[0-9]+"
~~~
```

Scenes include `regex-tags`, `regex-bre`.

### bit-inspector

Flip individual bits and inspect IEEE 754 fields and byte order.

type=int8|uint8|int16|int32|float32|float64|char, value.

```text
~~~widget bit-inspector type=float32
~~~
```

### memory-scene

Step through addressable storage and follow pointer arrows.

scene {title,summary,code[],regions[],steps:[{line (1-based),set,alloc:{key:{region,size,addr}},arrows:[[source,target]],note,addresses?}]}.

```text
~~~widget memory-scene scene=ptr-basic
~~~
```

Scenes include `ptr-basic`, `ptr-arithmetic`, `swap`, `ptr-to-ptr`, `malloc-free`, `dangling`, `struct-pointer`, `list-insert`, `list-reverse`, `argv`, `envp`, `argv-layout`, `envp-layout`, `strtok`, `static-data`.

### array-layout

Connect grid coordinates to four-byte integers in memory.

rows, cols (1 to 10), mode=static|jagged|contiguous|flat.

```text
~~~widget array-layout rows=4 cols=5 mode=jagged
~~~
```

### gdb-transcript

Replay a recorded debugger session or enter each command from a hint.

scene {code:string,steps:[{cmd,accept?:string[],output,note}]}.

```text
~~~widget gdb-transcript scene=gdb-basic
~~~
```

Scenes include `gdb-basic`.

### tree-walk

Compare pending directories and numbered visits for both traversal orders.

mode=DFS|BFS. Optional scene {tree:{root:[child,...],child:[]}} with unique labels.

```text
~~~widget tree-walk mode=BFS
~~~
```

Scenes include `tree-studio`.

### list-visualizer

Trace operations on nodes with stable identities, including bubble sort by relinking.

Optional scene {values:number[]}.

```text
~~~widget list-visualizer
~~~
```

Scenes include `list-ties`, `list-empty`.

### astar-stepper

Inspect frontier priorities and replay a shortest path with admissible heuristics.

puzzle=8|grid. Optional scene {walls:number[]} on a 6 by 6 grid.

```text
~~~widget astar-stepper puzzle=8
~~~
```

Scenes include `grid-gap`, `grid-sealed`.

### thread-timeline

Schedule individual instructions or inspect ownership of vector elements and matrix rows.

mode=race|dot|matrix, threads=2..6.

```text
~~~widget thread-timeline mode=race
~~~
```

### mpi-flow

Follow point-to-point and collective transfers from rank zero.

ranks=2..8, mode=Send/Recv|Bcast|Scatter|Gather|Reduce|Deadlock. Scene {data:number[]}.

```text
~~~widget mpi-flow ranks=4
~~~
```

Scenes include `rank-temps`.

### radix-stepper

Trace stable counting passes with original position tags and exclusive offsets.

mode=byte|decimal|counting. Optional scene {values:number[]}.

```text
~~~widget radix-stepper mode=byte
~~~
```

Scenes include `radix-carry`.

### http-explorer

Inspect mock HTTP responses and derive line-based extractors from the HTML tree.

Uses fixture s3-mock-site/routes.json, mapping paths to filenames or {file,status,headers,redirect}. Optional url.

```text
~~~widget http-explorer
~~~
```

## Interpreting the displays

- **Permissions** model regular file mode bits. Supply explicit classes such as `u+x,g-w`. The calculator does not model umask, ACLs or directory-specific chmod behavior.
- **Pipelines** run up to ten prefixes independently in fresh sandbox copies. Use simple, deterministic filters with at most 2,000 lines per prefix. Quotes and escaped pipes are supported. Shell lists and subshells are outside this parser. The welcome tour defaults to fixture `tour` for `pets.txt`. Duplicate lines are counted. Changes appear as removal and addition. An exit code refers to the last command in that prefix.
- **Regex** runs an approximate BRE or ERE translation in a local worker with a one-second limit and at most 300 matches. JS alternation and Unicode handling can differ from GNU tools. Global affects preview only. The two verification actions run GNU tools on stdin and return matching lines. The presets grade exact matches on fixed samples.
- **Bits** use DataView and BigInt. Char uses one unsigned byte. Integer writes wrap. Endian order changes the byte display only.
- **Memory** uses one-based code lines and cumulative set/alloc updates. Omit arrows to preserve them or provide a replacement list. Heap allocation keys become `heap:key`. Optional addresses override the illustrative stack slots on first assignment. Freed objects remain visible as history. Arrays assume four-byte integers and show byte offsets. Jagged uses Pascal rows with independent bases.
- **GDB** shows recorded excerpts from the included C program. Replay runs commands through the selected step in a fresh session. Practice accepts the command and listed alternatives.
- **Trees** use unique directory names rooted at `root`. Remove leaves first. The stack lists pending visits in recursive preorder. **Lists** use numbered nodes. Apply commits the operation and lets you inspect intermediate links. The next operation starts at the committed result.
- **A*** uses unit edges, an eight-tile puzzle or a six-by-six grid with cells 0 through 35. The chart counts pops including the goal. Equal priorities use insertion order. Weighted doubles Manhattan distance and can sacrifice optimality.
- **Threads** model two increments. The live run repeats each 50,000 times using separate atomic loads and stores, optionally enclosed in a mutex. Partition examples assign 13 elements or rows to contiguous worker slices.
- **MPI** shows a logical order of communication. Live runs use the selected rank count. Deadlock is simulation only. **Radix** supports up to 16 unsigned values through 65535, or through 255 in counting mode. Equal values keep their letter tags.
- **HTTP** reads local fixture files through the sandbox, synthesizes HTTP request and status lines using route metadata, and parses HTML in a detached document. No external requests are made. If the fixture is unavailable, a labeled garden example remains usable. Extraction suggestions assume one-line, text-only elements.

## Scene maintenance

All scene files live under `app/content/scenes/`. Add a title, summary and the relevant fields above. Register the basename, widget and title in `_index.json`. The index is a development catalogue. Embed individual scenes by name without the extension.


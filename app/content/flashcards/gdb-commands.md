Q: Why compile with debug information?
A: It maps machine locations to source lines, names and types.

Q: Why can an optimized local vanish in GDB?
A: The compiler can eliminate its storage or move it between registers.

Q: What is the inferior?
A: The process being debugged.

Q: When does a normal source breakpoint stop relative to its line?
A: Before the corresponding instruction runs.

Q: What does frame zero mean?
A: The innermost active frame.

Q: Which frame usually contains the caller's locals?
A: Frame one when starting in frame zero.

Q: What does a stack trace order from top to bottom?
A: Current call toward older callers.

Q: Why can an address vary after restarting?
A: Address space randomization can move mappings.

Q: What does GDB value history store?
A: Previously printed values referenced by their history numbers.

Q: What does a watchpoint monitor?
A: An expression for changes during execution.

Q: Why might a local watchpoint disappear?
A: The local goes out of scope.

Q: How is a conditional breakpoint useful inside a long loop?
A: It stops only on iterations satisfying its condition.

Q: Which unit is four bytes in GDB memory examination?
A: A word.

Q: How wide is a GDB giant word?
A: Eight bytes.

Q: Which display base makes nibble boundaries visible?
A: Hexadecimal.

Q: What does a breakpoint hit count measure?
A: How often execution reaches that breakpoint.

Q: What does an unresolved pending breakpoint wait for?
A: Symbols or code that may load later.

Q: Why can a source step skip an empty line?
A: There may be no executable instruction mapped there.

Q: What does a segmentation fault stop tell you first?
A: Where execution faulted. The bad pointer may have originated earlier.

Q: Why inspect arguments one caller up?
A: To see what data entered the failing function.

Q: What is the purpose of this GDB command? `break`
A: Set a breakpoint at a specified location.

Q: What is the purpose of this GDB command? `tbreak`
A: Set a breakpoint that disappears on its first stop.

Q: What is the purpose of this GDB command? `continue`
A: Resume the stopped process until a stop event or exit.

Q: What is the purpose of this GDB command? `next`
A: Advance by a source line, stepping over calls.

Q: What is the purpose of this GDB command? `step`
A: Advance by a source line, entering calls with source information.

Q: What is the purpose of this GDB command? `finish`
A: Run until the selected frame returns, unless another stop intervenes.

Q: What is the purpose of this GDB command? `backtrace`
A: Show the active call chain beginning with the innermost frame.

Q: What is the purpose of this GDB command? `up`
A: Move toward an older caller frame.

Q: What is the purpose of this GDB command? `down`
A: Move toward a younger callee frame.

Q: What is the purpose of this GDB command? `frame`
A: Select a frame by number or show the current one.

Q: What is the purpose of this GDB command? `info locals`
A: Inspect local variables in the selected frame.

Q: What is the purpose of this GDB command? `info args`
A: Inspect arguments of the selected call.

Q: What is the purpose of this GDB command? `info registers`
A: Show processor register values.

Q: What is the purpose of this GDB command? `list`
A: Print a window of source lines.

Q: What is the purpose of this GDB command? `display`
A: Arrange to show an expression at each stop.

Q: What is the purpose of this GDB command? `disable`
A: Turn breakpoints off without erasing their definitions.

Q: What is the purpose of this GDB command? `enable`
A: Reactivate disabled breakpoints.

Q: What is the purpose of this GDB command? `delete`
A: Remove breakpoints by number, or all with no arguments after confirmation when prompted.

Q: What is the purpose of this GDB command? `watch`
A: Request a stop when an expression changes value.

Q: What is the purpose of this GDB command? `whatis`
A: Inspect an expression's type without printing its value.

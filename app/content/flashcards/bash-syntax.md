Q: Which expansion stage can turn a single unquoted value into several arguments?
A: Word splitting.

Q: What additional risk follows splitting a value containing stars?
A: Pathname expansion can insert matching names.

Q: How does an exported variable reach a program?
A: The shell supplies it in the child environment.

Q: Can a child export a change back into its waiting parent?
A: No. Each process has its own environment.

Q: What does sourcing a file preserve that a new shell loses?
A: Changes to the caller's shell state.

Q: What is the usual meaning of a zero command status?
A: Success.

Q: Which side runs after a failed left command joined by logical OR?
A: The right command.

Q: Which loop runs while its condition fails?
A: Until.

Q: How does continue affect the current iteration?
A: It skips the rest and proceeds to the next iteration step.

Q: What does a plain break leave?
A: The innermost enclosing loop.

Q: What does a function return status carry?
A: A small integer status. Use stdout for text.

Q: Which builtin reads fields into variables?
A: Read.

Q: Why use raw mode for input containing backslashes?
A: It prevents escape processing and continuation.

Q: What is an indexed array hole?
A: An unassigned subscript between occupied indices.

Q: Which array form accepts named keys?
A: An associative array.

Q: What is the default field separator set?
A: Space, tab and newline.

Q: Which kind of quotes protects even dollar signs?
A: Single quotes.

Q: Where does a here-string add a newline?
A: After its expanded input.

Q: Which shell setting makes expansion of most unset variables an error?
A: Nounset.

Q: What does a trap handler respond to?
A: A selected signal or shell event such as exit.

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo {k..n}`
A: k l m n

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=owl; echo "$x!"`
A: owl!

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=seam; echo "${x:1:2}"`
A: ea

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo $((19/4))`
A: 4

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo $((3**4))`
A: 81

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `i=2; echo $((++i))`
A: 3

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `set -- a b d; echo "$2"`
A: b

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=; echo "${x:=mint}"`
A: mint

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=0; [[ -n $x ]]; echo $?`
A: 0

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=aba; echo "${x//a/Y}"`
A: YbY

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `v=low; echo "${v^^}"`
A: LOW

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `s=QRS; echo "${s,}"`
A: qRS

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `a=(f g); echo "${a[0]}"`
A: f

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `a=(bee); echo "${#a[0]}"`
A: 3

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `f(){ return 6; }; f; echo $?`
A: 6

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=b; (x=a); echo "$x"`
A: b

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `x=4; { x=9; }; echo "$x"`
A: 9

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `n=0; until ((n==2)); do ((n++)); done; echo "$n"`
A: 2

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `set -- dog fox; shift; echo "$1"`
A: fox

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `IFS=, read -r x y <<< 's,t'; echo "$x"`
A: s

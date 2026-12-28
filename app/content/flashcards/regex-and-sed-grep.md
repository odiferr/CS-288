Q: What does anchoring both ends exclude?
A: Extra characters before or after the whole matched expression.

Q: Which construct selects exactly one character from a set?
A: A bracket expression.

Q: How do you negate a bracket set?
A: Place a caret first inside the brackets.

Q: What does an ERE question mark permit?
A: Zero or one copy of the preceding atom.

Q: What does a star permit when the atom is missing?
A: A zero-length match.

Q: Which ERE grouping operator lets a quantifier repeat several characters together?
A: Parentheses.

Q: Which ERE operation has lower precedence than concatenation?
A: Alternation.

Q: How does a backreference differ from repeating a class?
A: It requires the previously captured text exactly.

Q: What is a sed address?
A: A line selector that limits where an editing command runs.

Q: When does a sed delete command resume normal processing?
A: At the next cycle with fresh input.

Q: What is pattern space?
A: The working buffer processed by sed commands.

Q: What is hold space for?
A: Retaining text separately across cycles.

Q: What is the scope of a global substitution in an ordinary cycle?
A: All nonoverlapping matches in that pattern space.

Q: What does a successful grep search normally return?
A: Status zero even if output was suppressed.

Q: Which status distinguishes a clean grep miss?
A: One.

Q: How can locale affect a character range?
A: Collation and classification rules can change membership.

Q: Why does quoting a regex matter before grep starts?
A: The shell might expand special characters first.

Q: Which sed replacement character represents the entire match?
A: Ampersand.

Q: What does grep usually print for several hits in one line?
A: One matching line.

Q: How can a literal slash be easier to read in a sed substitution?
A: Choose another delimiter absent from the data.

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo ab99 | grep -oE '[[:alpha:]]+'`
A: ab

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo hop | grep -o '^.'`
A: h

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo hop | grep -o '..$'`
A: op

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo aaBB | grep -o '[^a]*$'`
A: BB

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo roar | grep -oE 'ro?a'`
A: roa

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo foo | grep -o 'o*'`
A: oo

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo 'ice+tea' | grep -Fo '+'`
A: +

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo 'z11' | grep -oE '[0-9]{2}'`
A: 11

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo loop | grep -io 'LO'`
A: lo

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo aaaa | grep -o aa | wc -l`
A: 2

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo aa | sed 's/a/q/'`
A: qa

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo xy | sed 's/./&&/g'`
A: xxyy

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo cap | sed 's/$/s/'`
A: caps

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo blue | sed 'y/bl/BL/'`
A: BLue

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo /tmp | sed 's|/|_|'`
A: _tmp

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'L\nR\n' | sed '1d'`
A: R

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'K\nV\n' | sed -n '$p'`
A: V

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo cold | sed -E 's/(..)(..)/\2\1/'`
A: ldco

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo boo | sed 's/o/X/g'`
A: bXX

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo zz | sed -n '='`
A: 1

---
id: s1-regex-fundamentals
title: Regular expressions from first principles
zone: s1
order: 10
week: 4
outcomes: 3
emoji: 🔍
minutes: 40
summary: Distinguish a valid instrument key from a matching fragment.
hw: HW4
challenge: shell
challengeTitle: Literal dot
challenge2: shell
challengeTitle2: Exam boundary
challenge3: shell
challengeTitle3: Reject a prefix
challenge4: shell
challengeTitle4: Paired key
---
@@ body
## Distinguish a valid instrument key from a matching fragment

A label printer sends a batch of keys. Some have an extra leading letter, others use a dot where the scanner expects a dash. Before writing a pattern, decide whether you need to recognize a complete line or recover a piece from it. A substring search can accept the middle of damaged data.

A regular expression describes possible strings. In this lesson grep searches each line separately and prints a selected line once. The E option selects extended regular expressions, usually shortened to ERE. Shell quoting matters because the pattern travels through Bash before reaching grep. Surround fixed patterns with single quotes so that the regex engine sees the characters you intended.

Sketch a candidate key as boxes. Label the boxes with what each character must satisfy. Draw the two edges separately because they consume no characters. Test one valid example and one example that violates exactly one constraint.

~~~text
line     A    B    -    1    2
         |    |    |    |    |
start ^  U    U    -    D    D  $ end
          uppercase      digits
~~~

> [!mistake] Common mistake
> A shell star can stand alone in a glob. A regex star repeats the preceding atom zero or more times. The regex `a*` can even match an empty stretch in a line containing no a.

~~~widget regex-lab
~~~

## Match a literal

Ordinary letters and digits match themselves. A dash outside a bracket expression is also ordinary here. Search can begin anywhere on the line and finish before the end. Extra digits therefore survive in some selected rows.

~~~bash run fixture=s1-dome
grep -E 'AB-12' keys
~~~

**Try a change.** Add a start anchor and then an end anchor. Identify the particular extra character each change excludes.

## Limit the wildcard

A dot stands for any single character within this input line. The anchors force the remaining positions to align. Escape the dot with a backslash or use a bracket containing only a dot when the punctuation itself matters.

~~~bash run fixture=s1-dome
grep -E '^AB.12$' keys
~~~

**Try a change.** Replace the dot with `[.]` and inspect the result. Try a character class containing both punctuation choices with the dash last.

## Build a class

Brackets consume one character from a set. The outer brackets around a named class are required. A caret immediately inside the opening bracket negates the selection. The interval after the first set repeats the atom exactly twice.

~~~bash run fixture=s1-dome
grep -E '^[AB]{2}-[[:digit:]]$' keys
~~~

**Try a change.** Ask for one or two digits using a bounded interval. Add a third digit as a negative test.

## Choose a branch

Alternation has lower precedence than concatenation. Parentheses keep both alternatives under the same anchors. Plus requires at least one occurrence, question mark allows zero or one, and an interval with no upper bound permits any larger count.

~~~bash run fixture=s1-dome
grep -E '^(AA|BB)-[0-9]+$' keys
~~~

**Try a change.** Remove the group and inspect which branch still requires a dash. Can the first branch succeed without checking any digits?

## Require equality

Basic regular expressions use escaped grouping parentheses. A backreference asks for the same text captured by an earlier group. Two independent uppercase classes would allow different letters. GNU grep also supports backreferences in extended mode as an extension.

~~~bash run fixture=s1-dome
grep '^\([A-Z]\)\1-' keys
~~~

**Try a change.** Translate the group to ERE with plain parentheses and retain the backslash on the reference. Compare both lists.

## Watch greedy matching

GNU grep selects the leftmost match and favors the longest possible match there. A repeated dot can cross the first closing delimiter. The o option prints the nonempty matched portion, making the selected span easy to inspect.

~~~bash run fixture=s1-dome
printf '%s\n' '<red><blue>' | grep -Eo '<.*>'
~~~

**Try a change.** Replace the repeated dot with a repeated negated class excluding the closing delimiter. Count separate spans in the output.

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Match a literal | 3 | `AB-12` | `ZAB-12` |
| Limit the wildcard | 2 | `AB-12` | `AB.12` |
| Build a class | 1 | `AA-7` | `AA-7` |
| Choose a branch | 3 | `AA-33` | `AA-7` |
| Require equality | 3 | `AA-33` | `AA-7` |
| Watch greedy matching | 1 | `<red><blue>` | `<red><blue>` |

## Pick a dialect deliberately

In basic mode a plus sign usually matches a literal plus. GNU extensions include escaped plus and escaped alternation. In extended mode write the operators directly and escape a literal plus. Character ranges can depend on locale. For a machine protocol restricted to ASCII, set LC_ALL to C before testing ranges. In the widget compare the result with the live GNU command whenever the engines disagree.

> [!check] Check yourself
> Could a pattern anchored only at the end accept ZAB-12? Mark the first character the engine needs to consume and see what happens to the prefix.

## Design a negative test

A teammate tests a new expression with ten valid keys. Every one passes. An expression matching any nonempty string would also pass that test. Add one line with a wrong separator, one with a trailing character and one with missing digits. Each failure now points to a particular requirement. Keep those examples beside the pattern so a future edit cannot silently loosen it.

## Practice plan

1. **Literal dot.** Print rows of keys containing a literal period.
2. **Exam boundary.** Count lines in keys ending with a dash followed by exactly one digit.
3. **Reject a prefix.** Print keys consisting of AB, a dash and either two or three digits.
4. **Paired key.** Select entire keys formed by two identical uppercase letters, a dash and two identical digits. Use BRE captures.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
grep -Ec '^AB-12$' keys
~~~
- 2
* 1
- 3
! Both anchors exclude the longer number and the prefixed key.

? Predict stdout. A spaced slash separates output lines.
~~~bash
grep -E '^AB[.]12$' keys
~~~
- AB-12
- AB.12 / AB-12
* AB.12
! The bracketed dot is literal and excludes the dash.

? Predict stdout using the lesson files.
~~~bash
grep -Ec '^[^A]' keys
~~~
* 2
- 1
- 5
! ZAB-12 and BB-44 are the only lines whose first character differs from A.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf '%s\n' A AB ABB | grep -E '^AB?$'
~~~
- AB / ABB
* A / AB
- AB
! The optional B permits zero or one B. Two exceed the bound.

? Predict stdout. A spaced slash separates output lines.
~~~bash
printf '%s\n' AA AB | grep '^\(.\)\1$'
~~~
- AA / AB
- AB
* AA
! The captured first character must occur again immediately.

? Predict stdout. A spaced slash separates output lines.
~~~bash
echo '<a><b>' | grep -Eo '<[^>]+>'
~~~
* <a> / <b>
- <a><b>
- a / b
! The negated class cannot consume the first closing bracket, leaving a second match.

? What does an end anchor consume?
- A final digit
* No characters
- The newline itself
! An anchor tests a position without advancing through the input.

@@ task
Print rows of keys containing a literal period.

@@ hints
- Quote the pattern.
- Use a bracket expression.

@@ expected
AB.12

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
grep '[.]' keys

@@ task2
Count lines in keys ending with a dash followed by exactly one digit.

@@ hints2
- Anchor the suffix.
- Use the count flag.

@@ expected2
1

@@ spec2
fixture: s1-dome
single-line: true

@@ starter2
:

@@ solution2
grep -Ec -- '-[0-9]$' keys

@@ task3
Print keys consisting of AB, a dash and either two or three digits.

@@ hints3
- Use both anchors.
- Use an interval.

@@ expected3
AB-12
AB-123

@@ spec3
fixture: s1-dome
single-line: true

@@ starter3
:

@@ solution3
grep -E '^AB-[0-9]{2,3}$' keys

@@ task4
Select entire keys formed by two identical uppercase letters, a dash and two identical digits. Use BRE captures.

@@ hints4
- Capture each kind once.
- Use the second backreference after the digit.

@@ expected4
AA-33
BB-44

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
grep '^\([A-Z]\)\1-\([0-9]\)\2$' keys


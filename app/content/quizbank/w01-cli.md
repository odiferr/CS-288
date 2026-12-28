---
title: Paths and permissions
---

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch .map tile; ls -A | wc -l
~~~
= exact: 2
! Capital A includes hidden entries but skips dot and dot-dot.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir reef; (cd reef); test -d reef; echo $?
~~~
= exact: 0
! A subshell cannot move its parent. Success has status zero.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=1 time=75
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch az bx; printf '%s' ?[xz]
~~~
= exact: azbx
! Each glob match becomes an argument and printf reuses its format without separators.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
dirname /lake/dock/boat
~~~
- `/lake`
* `/lake/dock`
- `boat`
! Drop just the final component. The leading slash stays.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir moss; test -f moss; echo $?
~~~
* `1`
- `2`
- `0`
! A directory exists but fails the regular file test.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch a; ln -s a b; readlink b
~~~
- `./a`
- `b`
* `a`
! The stored target is relative and retains its spelling.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir x; touch x/y; ls -d x
~~~
- `y`
* `x`
- `x/y`
! Directory mode lists the operand itself instead of descending.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=1 time=45
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf '%s' ./rail/../dock | wc -c
~~~
- `4`
* `14`
- `6`
! Printing a path leaves both dots intact. No filesystem lookup occurs.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir -p lab/red; cd lab/red; basename "$PWD"
~~~
= exact: red
! The last component names the working directory even after a multi-level change.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'mist' > fog; wc -l < fog
~~~
= exact: 0
! A final fragment without a newline contributes zero line terminators.

~ outcome=1 week=1 hw=HW1 type=trace difficulty=2 time=90
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch sky; chmod 751 sky; chmod g-x sky; stat -c %a sky
~~~
= exact: 741
! Only the middle octal digit loses its execute bit.

~ outcome=1 week=1 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
printf 'owl\n' | wc -c
~~~
= exact: 4
! The newline occupies a byte too.

~ outcome=1 week=1 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
umask 027; touch beam; stat -c %a beam
~~~
= exact: 640
! Clear masked bits from 666. Creation does not grant execution here.

~ outcome=1 week=1 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch log; ln log pin; ln -s log ref; stat -c %h log
~~~
= exact: 2
! Only a hard link adds a name for the same inode.

~ outcome=1 week=1 hw=HW1 type=short difficulty=2 time=80
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
mkdir -p a/b; cd a; cd b; basename "$OLDPWD"
~~~
= exact: a
! The second change records its starting directory.

~ outcome=1 week=1 hw=HW1 type=bug difficulty=2 time=105
? Use default Bash in an empty directory with LC_ALL=C. Why does removal fail?
~~~bash
mkdir -p d/r; rmdir d
~~~
* The parent still has a child
- The path needs a trailing slash
- The child lacks data
! The child directory is an entry even when empty.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch sun; chmod 431 sun; stat -c %A sun
~~~
* `-r---wx--x`
- `-rw--wx--x`
- `-r--r-x--x`
! Group digit three combines write and execute. The dash in front marks a regular file.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch red; cp red blue; test red -ef blue; echo $?
~~~
- `2`
- `0`
* `1`
! Copies hold independent inodes even with identical contents.

~ outcome=1 week=1 hw=HW1 type=mcq difficulty=2 time=60
? Use default Bash in an empty directory with LC_ALL=C. What is printed to stdout?
~~~bash
touch m; chmod 700 m; chmod g=u m; stat -c %a m
~~~
- `707`
* `770`
- `777`
! The equals operation copies all owner bits to the group only.

~ outcome=1 week=1 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why does this listing fail?
~~~bash
touch 'blue moon'; ls blue moon
~~~
- Hidden files require a flag
- Touch creates a folder
* An embedded space splits the name
! Separate operands name two missing files. Quote the entire name.

~ outcome=1 week=1 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the file skipped?
~~~bash
touch ./-v; cat -v </dev/null
~~~
- Input redirection removes files
- Cat skips empty paths
* Its name is parsed as a flag
! Option parsing consumes the intended operand. Prefix the filename with dot slash.

~ outcome=1 week=1 hw=HW1 type=bug difficulty=3 time=120
? Use default Bash in an empty directory with LC_ALL=C. Why is the configuration missing?
~~~bash
touch .env; printf '%s' *
~~~
- Touch strips the first character
* Dotfiles are excluded
- Printf suppresses dots
! Default wildcard expansion excludes leading dots. An unmatched pattern survives literally.

~ outcome=1 week=1 hw=HW1 type=oneliner difficulty=3 time=130
? Create cave/east including missing parents using mkdir and one short flag.
= regex: ^mkdir\s+-p\s+cave/east$
@@ solution mkdir -p cave/east
! Lowercase p supplies missing parents and tolerates existing directories.

~ outcome=1 week=1 hw=HW1 type=oneliner difficulty=3 time=130
? Use basename with a suffix operand to print fern from trail/fern.raw.
= regex: ^basename\s+trail/fern\.raw\s+\.raw$
@@ solution basename trail/fern.raw .raw
! The optional suffix is stripped only at the end.

~ outcome=1 week=1 hw=HW1 type=oneliner difficulty=3 time=130
? Use symbolic chmod with one minus and letters rwx in order to remove all permissions for the others class on existing file jar.
= regex: ^chmod\s+o-rwx\s+jar$
@@ solution chmod o-rwx jar
! Target the other class alone to preserve owner and group bits.

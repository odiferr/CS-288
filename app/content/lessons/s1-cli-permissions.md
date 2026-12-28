---
id: s1-cli-permissions
title: Permissions and ownership
zone: s1
order: 2
week: 1
outcomes: 1
emoji: 🔐
minutes: 40
summary: Decide who can cross a directory and edit a reading.
hw: HW1
challenge: shell
challengeTitle: Mirror cover
challenge2: shell
challengeTitle2: Grant traversal
challenge3: order
challengeTitle3: Exam reconstruction
challenge4: shell
challengeTitle4: Compare defaults
---
@@ body
## Decide who can cross a directory and edit a reading

An observer can read a file by name but cannot list the directory that contains it. Is that possible? Think of each directory as a table mapping names to objects. Reading the table, looking up a known name and changing the table are three distinct operations. The familiar letters r, x and w describe them.

Start with `ls -l bands`. After the mode come the link count, owning user, owning group, byte size, modification time and name. The first character distinguishes a regular file, a directory or a symbolic link. Split the next nine positions into groups of three. Under the ordinary permission model the owner uses the first group. Otherwise a member of the owning group uses the middle one. Everyone else uses the last. Once a class applies, you cannot borrow extra rights from another.

Try the calculator below. Give your team permission to enter a directory and look up known names. Leave the listing private. What did you do to the middle digit?

~~~text
type  owner  group  other
 d     rwx    --x    ---
       421    001    000
        7      1      0
~~~

> [!mistake] Common mistake
> A writable file inside a locked directory may still accept edits. Removing its name requires write and search on the parent. Sticky directories and additional access controls can impose further restrictions.

~~~widget perm-calc
~~~

## Decode a listing

The d in the first position identifies a directory. With `-d` you examine the directory entry itself. Without that option a directory argument normally produces a listing of its contents. Here cut keeps ten character positions from the long line.

~~~bash run fixture=s1-dome
ls -ld sky | cut -c1-10
~~~

**Try a change.** Substitute a regular file for sky and see which position changes even if you give both objects identical permissions.

## Add the bits

Each digit adds four for reading, two for writing and one for execution. On a regular file execution permits asking Linux to run it as a program. The contents still need to make sense as an executable. GNU stat can display just the symbolic mode.

~~~bash run fixture=s1-dome
chmod 641 bands
stat -c %A bands
~~~

**Try a change.** Predict which character changes when you replace the last digit with five. Check by reading from right to left.

## Make a relative edit

The plus operator adds the requested bits while preserving other ordinary bits. Use u for the owning user, g for the group, o for others and a for all three. A minus removes selected permissions. Lowercase a as a stat format requests octal.

~~~bash run fixture=s1-dome
chmod 600 bands
chmod g+r,o+x bands
stat -c %a bands
~~~

**Try a change.** Start from 660 instead. Does adding a right that is already present toggle it off? Test the same edit twice.

## Replace a class

An equals sign sets the named classes exactly for ordinary permissions. Search permission lets you cross a directory on the way to another object. Each ancestor must allow that step even when the destination file is readable by everyone.

~~~bash run fixture=s1-dome
chmod 777 sky
chmod go=x sky
stat -c %a sky
~~~

**Try a change.** Set the group to read and search together. Check that the final digit still allows only lookup by name.

## Create private files

The creation mask clears requested bits. Ordinary new text files generally start with a request for 666. Clearing a bit that was already zero changes nothing. Treating the mask as ordinary subtraction gives the wrong result when the same bit is absent.

~~~bash run fixture=s1-dome
umask 027
touch fresh
stat -c %a fresh
~~~

**Try a change.** Try a mask of 111. Predict the effect on a second file and explain why an existing file keeps its mode after touch.

## Create a shared directory

A directory normally requests all nine bits so the mask can leave search enabled. The mask belongs to the current process and passes to children. A later chmod explicitly naming classes can grant permissions removed at creation.

~~~bash run fixture=s1-dome
umask 002
mkdir pad
stat -c %a pad
~~~

**Try a change.** Create the directory before setting the mask, then inspect it again afterwards. Does the new mask act retroactively?

## Trace the original runs

| Experiment | Lines printed | First line | Last line |
|---|---|---|---|
| Decode a listing | 1 | `drwxrwxr-x` | `drwxrwxr-x` |
| Add the bits | 1 | `-rw-r----x` | `-rw-r----x` |
| Make a relative edit | 1 | `641` | `641` |
| Replace a class | 1 | `711` | `711` |
| Create private files | 1 | `640` | `640` |
| Create a shared directory | 1 | `775` | `775` |

## Ownership changes

An administrator might use `chown observer:optics plate` to change both owner and group. Changing owners normally requires special privilege. An ordinary owner can generally switch a file to a group they belong to using `chgrp`. In a shared workspace inspect ownership before loosening permissions. Making a file writable by everyone can conceal a mistaken group assignment and expose the next observer's data.

> [!check] Check yourself
> Imagine the owner bits are zero and the other bits are seven. Can an ordinary owner read directly? Which command lets the owner repair the mode?

## Review a shared folder

Suppose a visiting observer needs to open one known public chart without seeing the other chart names. Granting search on the parent permits lookup of a supplied name. The file still needs its own read permission. A visitor who guesses another name could reach it too. Protect every private chart individually and examine each directory along the path.

## Practice plan

1. **Mirror cover.** Give bands only owner read access and print its symbolic mode with stat.
2. **Grant traversal.** Set sky to 700 then grant only group search symbolically. Print the octal result.
3. **Exam reconstruction.** Order the lines to create a private directory under a mask, grant group read and search, then inspect it.
4. **Compare defaults.** Under mask 037 create a file note and directory bay. Print their octal modes in that order.

@@ quiz
? Predict stdout using the lesson files.
~~~bash
chmod 700 sky; ls -ld sky | cut -c1-4
~~~
- -rwx
- rwx
* drwx
! The directory marker comes first, followed by all three owner bits.

? Predict stdout using the lesson files.
~~~bash
chmod 420 bands; stat -c %A bands
~~~
* -r---w----
- -rwx-w----
- -r---w---x
! Four sets owner read, two sets group write and zero clears other rights.

? Predict stdout using the lesson files.
~~~bash
chmod 640 bands; chmod g+w bands; stat -c %a bands
~~~
- 642
* 660
- 620
! Group read plus write makes six. The owner and other digits stay unchanged.

? Predict stdout using the lesson files.
~~~bash
chmod 750 sky; chmod u=rwx,g= sky; stat -c %a sky
~~~
- 750
- 070
* 700
! An empty group assignment clears all group bits while leaving owner and others alone.

? Predict stdout using the lesson files.
~~~bash
umask 077; touch fresh; stat -c %a fresh
~~~
* 600
- 700
- 589
! Clearing the low six bits of a request for 666 leaves 600.

? Predict stdout using the lesson files.
~~~bash
umask 022; mkdir pad; stat -c %a pad
~~~
- 644
* 755
- 777
! A directory requests 777 and the mask removes write for group and others.

? Which directory permission allows lookup of a known name?
- Write alone
- Read alone
* Search
! Directory execute means search. It permits lookup of a known name.

@@ task
Give bands only owner read access and print its symbolic mode with stat.

@@ hints
- Set the other two digits to zero.
- Use capital A.

@@ expected
-r--------

@@ spec
fixture: s1-dome
single-line: true

@@ starter
:

@@ solution
chmod 400 bands && stat -c %A bands

@@ task2
Set sky to 700 then grant only group search symbolically. Print the octal result.

@@ hints2
- Use g with plus.
- Print with %a.

@@ expected2
710

@@ spec2
fixture: s1-dome
single-line: true

@@ starter2
:

@@ solution2
chmod 700 sky && chmod g+x sky && stat -c %a sky

@@ task3
Order the lines to create a private directory under a mask, grant group read and search, then inspect it.

@@ hints3
- Creation inherits the mask.
- Edit after creating.

@@ spec3
verify: bash

@@ lines3
umask 077
mkdir vault
chmod g+rx vault
stat -c %a vault

@@ solution3
umask 077
mkdir vault
chmod g+rx vault
stat -c %a vault

@@ task4
Under mask 037 create a file note and directory bay. Print their octal modes in that order.

@@ hints4
- Use touch and mkdir.
- Give stat both paths.

@@ expected4
640
740

@@ spec4
fixture: s1-dome
single-line: true

@@ starter4
:

@@ solution4
umask 037; touch note; mkdir bay; stat -c %a note bay


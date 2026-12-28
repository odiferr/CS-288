Q: Which directory does a relative path start from?
A: The process's current working directory.

Q: Which component starts an absolute Linux path?
A: A leading slash, denoting the root.

Q: What can a directory reader learn without search permission?
A: Entry names, though looking up the objects by name can still fail.

Q: Which directory permission permits lookup of a known entry?
A: Execute, also called search permission.

Q: Whose permissions usually govern unlinking a name?
A: Write and search on its parent directory, subject to restrictions such as the sticky bit.

Q: Why can two names show the same inode number on different disks?
A: Inode numbers are local to a filesystem.

Q: Which file identity pair distinguishes mounted filesystems?
A: Device identifier and inode number.

Q: What survives when a symbolic link's target disappears?
A: The link object still stores a path.

Q: Where does a relative symlink target start?
A: At the directory containing the link.

Q: Why does an open log survive deletion of its last name?
A: An open descriptor still references the underlying object.

Q: What does an initial d on a long listing mean?
A: Directory.

Q: Which class does the center permission triplet describe?
A: The owning group.

Q: What does lowercase s in the owner execute position signal?
A: Both set-user-ID and owner execution are enabled.

Q: Why can a newly created directory have more execute bits than a regular file?
A: Directory creation usually requests search bits in its initial mode.

Q: Which stream normally carries diagnostics?
A: Standard error, descriptor 2.

Q: What input does descriptor zero usually represent?
A: Standard input.

Q: What does a shell wildcard expand against?
A: Matching pathnames before the program starts.

Q: How can a literal hyphen-leading filename be protected from option parsing?
A: Use a path with a leading dot and slash or an option terminator when supported.

Q: Why can a command named in the current directory be missed by name lookup?
A: The search path need not include that directory.

Q: Why does a shell implement directory changes internally?
A: A child can change only its own current directory.

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `basename /srv/blue/;`
A: blue

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `dirname stone`
A: .

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf '%s' / | wc -c`
A: 1

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `touch a b; ls | paste -sd:`
A: a:b

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `mkdir d; stat -c %F d`
A: directory

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `touch f; chmod 604 f; stat -c %A f`
A: -rw----r--

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `touch l; ln -s l k; test -L k; echo $?`
A: 0

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `mkdir a; touch a/.x; ls -A a`
A: .x

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'red blue' | wc -w`
A: 2

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'q\n' | od -An -tx1`
A: 71 0a

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo HI | tr A-Z a-z`
A: hi

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo east | cut -c2-`
A: ast

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'd\nb\n' | sort | paste -sd-`
A: b-d

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'r\nr\n' | uniq -c`
A: 2 r

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'k\nk\nl\n' | uniq -u`
A: l

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo abc | head -c 2`
A: ab

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `echo dusk | tail -c 3`
A: sk

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `printf 'z' >a; printf 'b' >>a; cat a`
A: zb

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `false || echo retry`
A: retry

Q: Default Bash in a fresh folder, C locale. Read stdout, trimming outer whitespace. `touch foo.c; echo *.c`
A: foo.c

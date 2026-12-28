---
id: s2-linux-file-api
title: Follow a Linux file descriptor
zone: s2
order: 10
week: 8
outcomes: 10
emoji: 🗂️
minutes: 45
summary: Read exact byte ranges and build a directory listing from metadata.
challenge: short
challengeTitle: Track shared positions
challenge2: trace
challengeTitle2: Trace partial output
challenge3: c-prog
challengeTitle3: Read a preview
challenge4: c-prog
challengeTitle4: Summarize a directory
---
@@ body
## A handle and a position

A recording program wants to replay just the middle of a file. In the previous stream lesson you used a FILE pointer. Linux also provides a lower-level interface using small integers called file descriptors. A descriptor selects a slot in the process descriptor table. Its number tells you very little about the underlying file.

~~~text
process slots       open file description       file
  3 --------------> position 2, read only --->  [A B C D E]
  4 --------------> position 0, read only --->  same file
~~~

Two independent opens can refer to the same file with separate positions. In contrast, duplicating a descriptor with dup shares the open file description, including the current offset. Predict what happens when one reader consumes a byte and another reads through the duplicate. The duplicate starts at the updated position.

## Ask for the access you need

Include `fcntl.h` for open flags and `unistd.h` for basic descriptor operations. Choose one access mode from O_RDONLY, O_WRONLY and O_RDWR. Combine additional flags with bitwise OR. O_CREAT needs a third argument specifying the requested permission bits, such as octal 0640. The process umask normally removes permissions from that request.

| Flag | Effect |
|---|---|
| O_EXCL with O_CREAT | fail if the path already exists |
| O_TRUNC with write access | discard previous contents on open |
| O_APPEND | position each write at the end |
| O_CLOEXEC | close this descriptor on successful exec |

Check for a negative return from open. Descriptor zero is a possible success if standard input was closed. Capture errno immediately after a failed call if you need to branch on the reason. For example ENOENT can mean a missing path component, while EACCES points toward a permission problem. Successful calls need not clear an earlier errno.

## Move through a regular file

~~~c run
#include <fcntl.h>
#include <unistd.h>
#include <stdio.h>
int main(void) {
    int fd=open("strip",O_CREAT|O_TRUNC|O_RDWR,0600);
    if(fd<0){perror("strip");return 1;}
    char b[3];
    if(write(fd,"ABCDE",5)!=5 || lseek(fd,2,SEEK_SET)<0 ||
       read(fd,b,2)!=2){
        close(fd);
        return 1;
    }
    b[2]=0;
    puts(b);
    return close(fd)<0;
}
~~~

This small demonstration treats a short transfer as failure. The output should be CD. The seek returns the resulting offset as an off_t. Use SEEK_CUR for motion relative to the current position and SEEK_END for motion relative to the file length. Seeking past the end alone does not extend a file. A subsequent write there can create a gap that reads as zero bytes.

| Operation | Next position |
|---|---|
| Write five bytes | 5 |
| Seek to two | 2 |
| Read two bytes | 4 |

> [!mistake] Expecting a string
> A read copies bytes and adds no terminator. Reserve extra space before adding one yourself. For binary data, pass the returned length directly to the next operation. A zero byte inside the buffer can be ordinary data.

## Finish a partial transfer

Use ssize_t for the result of read or write. For a positive request to read a regular file, zero indicates end of file. A positive result tells you how many bytes you actually got. A negative result reports failure. Retry on EINTR when no data was transferred. Treat other errors according to your program's contract.

For output maintain a count of bytes already accepted. Advance the buffer pointer by that count and request just the remaining bytes. If a five-byte request writes three, the next call should start at index three and request two. Treat zero progress on a positive write request as a reason to stop instead of spinning. Close each owned descriptor once and report close errors. On Linux retrying a failed close can affect a reused descriptor.

## Build a small long listing

Open a directory with opendir and check for a null result. Use readdir to borrow a directory entry. Its d_name contains a component relative to that directory. Copy the name if you need it after another call. Skip the dot entries when appropriate. Set errno to zero immediately before each readdir because a null result can indicate exhaustion or failure. Finish with closedir.

To imitate `ls -l`, obtain metadata with lstat on the joined path or fstatat relative to the directory descriptor with AT_SYMLINK_NOFOLLOW. Ordinary stat follows a final symbolic link. Inspect st_mode with S_ISDIR and S_ISREG. Render the nine permission masks in owner, group and other order. Handle special execute bits separately for a full listing.

Then print st_nlink, st_uid, st_gid, st_size, st_mtime and the name. A polished version resolves account names and formats the timestamp. Directory order is unspecified, so collect and sort names for repeatable output. A file can disappear during the walk. Handle that metadata failure even after reading a valid entry.

## Names and lifetimes

Create a directory with mkdir and a mode. Use rmdir for an empty directory. The unlink operation removes a file name. An open descriptor can keep the underlying data available even after the last name disappears. Rename can replace a destination atomically within a filesystem, a useful pattern for publishing a completely written temporary file.

> [!check] Check yourself
> If a reader already opened the old report and another process renames a replacement over that name, which version does the reader see? Its descriptor still refers to the old object. A fresh open follows the updated name.

## Check the permission calculation

If the creation request is octal 0666 and the process mask is 0027, the owner keeps read and write access. The group keeps only read access and everyone else loses both permissions. The result is 0640 under ordinary mask rules. Inspect the actual mode after creation because a default directory access control list can also influence the result.

@@ quiz
? What does `open` returning 0 mean?
- Failure
* Success
- EOF
! Zero is a legal descriptor.

? After `lseek(fd,3,SEEK_SET)` and two bytes read, what is the offset?
- 2
- 3
* 5
! The read advances the position.

? Does `read(fd,b,8)` append a terminator?
* No
- Yes
- Only for text
! It transfers raw bytes.

? What does dup share?
- Descriptor number
* Current offset
- A new private copy of data
! Both slots refer to one open description.

? Which call inspects a final symlink itself?
- stat
- mkdir
* lstat
! lstat leaves the final link unresolved.

? Is directory order guaranteed alphabetical?
* No
- Yes
- Only for regular files
! Sort explicitly if order matters.

@@ task
Memory picture. fd and its duplicate share offset 1. A third independent open is at 0. Read three bytes successfully through the duplicate. Enter the offsets for fd and the independent open separated by a space.

@@ hints
- Advance the shared description only.

@@ answer
= exact: 4 0

@@ solution
4 0

The independent position is unchanged.

@@ task2
Exam practice. Predict the remaining string.

@@ hints2
- The index counts bytes already accepted.

@@ code2
#include <stdio.h>
int main(void) {
    char s[]="ABCDE";
    int sent=1;
    sent+=2;
    puts(s+sent);
}

@@ expected2
DE

@@ solution2
DE

@@ task3
Use open and lseek to reach offset 2 in the regular ASCII file argv[1]. Print up to three characters from there and a newline. Print empty when none remain.

@@ hints3
- Read until three bytes or EOF.
- Leave space for a terminator.

@@ starter3
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <errno.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <errno.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    int fd=open(argv[1],O_RDONLY);
    if(fd<0) return 1;
    if(lseek(fd,2,SEEK_SET)<0){close(fd);return 1;}
    char b[4]={0};
    size_t n=0;
    while(n<3){
        ssize_t k=read(fd,b+n,3-n);
        if(k<0 && errno==EINTR) continue;
        if(k<0){close(fd);return 1;}
        if(!k) break;
        n+=(size_t)k;
    }
    puts(n?b:"empty");
    return close(fd)<0;
}

@@ spec3
fixture: s2-linux-file-api
runner: native

@@ cases3
args: tiles/blue
--- stdout
CDE
====
args: tiles/red
--- stdout
x
====
args: tiles/tiny
--- stdout
empty

@@ task4
For the directory in argv[1], print the number and combined byte size of immediate regular files separated by a space. Include hidden files, skip subdirectories and symlinks. Do not recurse.

@@ hints4
- Use dirfd with fstatat.
- Check errno on a null readdir result.

@@ starter4
#define _POSIX_C_SOURCE 200809L
#include <dirent.h>
#include <errno.h>
#include <stdio.h>
#include <fcntl.h>
#include <sys/stat.h>
int main(int argc,char **argv) {
    /* TODO */
    return 0;
}

@@ solution4
#define _POSIX_C_SOURCE 200809L
#include <dirent.h>
#include <errno.h>
#include <stdio.h>
#include <fcntl.h>
#include <sys/stat.h>
int main(int argc,char **argv) {
    if(argc!=2) return 1;
    DIR *d=opendir(argv[1]);
    if(!d) return 1;
    int n=0,err=0;
    long long bytes=0;
    for(;;){
        errno=0;
        struct dirent *e=readdir(d);
        if(!e){err=errno;break;}
        struct stat s;
        if(fstatat(dirfd(d),e->d_name,&s,AT_SYMLINK_NOFOLLOW)){
            err=1;break;
        }
        if(S_ISREG(s.st_mode)){n++;bytes+=s.st_size;}
    }
    if(closedir(d)||err) return 1;
    printf("%d %lld\n",n,bytes);
}

@@ spec4
fixture: s2-linux-file-api
runner: native

@@ cases4
args: tiles
--- stdout
4 12
====
args: tiles/more
--- stdout
1 4

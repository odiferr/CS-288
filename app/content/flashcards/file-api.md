Q: What does a file descriptor identify?
A: An entry in a process's open descriptor table.

Q: What does a descriptor duplicate share with the original?
A: The open file description including current offset.

Q: What does a second independent open normally give you?
A: An independent file offset.

Q: Which result signals failure from open?
A: Minus one.

Q: Which descriptor initially represents normal output?
A: One.

Q: What does a positive short read mean?
A: Some bytes arrived and fewer than requested were returned.

Q: What does a zero result from a positive-length regular file read mean?
A: End of file.

Q: What must a write loop do after partial success?
A: Advance by the transferred count and retry the remaining suffix.

Q: When should errno be interpreted?
A: After an operation reports a relevant failure.

Q: Which origin measures an offset from the current file position?
A: SEEK_CUR.

Q: Why might seeking on a pipe fail?
A: Pipes are sequential streams without random access.

Q: What does append mode do before each write?
A: Places the write at the current file end.

Q: Which creation flag requires a mode argument with open?
A: O_CREAT.

Q: Which flag truncates an existing regular file opened for writing?
A: O_TRUNC.

Q: What does closing a buffered output stream potentially reveal?
A: A delayed flush or write failure.

Q: Why avoid mixing descriptor reads with buffered stream reads?
A: Read-ahead can move the underlying descriptor past the logical stream position.

Q: What does a successful directory iteration yield?
A: A directory entry containing a name.

Q: What extra check distinguishes a directory read error from normal exhaustion?
A: Clear errno before the call and examine it after a null return.

Q: Which metadata operation reports a symlink itself?
A: lstat.

Q: Why can a raw struct file fail on another machine?
A: Padding, field widths and byte order may differ.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; ftell(f)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgetc(f)`
A: 97

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fseek(f,0,SEEK_END)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fseek(f,0,SEEK_END);ftell(f)`
A: 6

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fseek(f,-1,SEEK_END);fgetc(f)`
A: 54

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgets(b,3,f);strlen(b)`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgets(b,10,f);strlen(b)`
A: 3

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,2,4,f)`
A: 3

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,1,5,f);ftell(f)`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,1,9,f);!!feof(f)`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,1,9,f);!!ferror(f)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fseek(f,1,SEEK_SET);fseek(f,1,SEEK_CUR);ftell(f)`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgetc(f);rewind(f);ftell(f)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgetc(f);ungetc('T',f);ftell(f)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fgetc(f);fgetc(f)`
A: 98

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fscanf(f,"%d",&n)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fscanf(f,"%s",b);strlen(b)`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fseek(f,3,SEEK_SET);fscanf(f,"%d",&n);n`
A: 296

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,1,3,f);b[2]`
A: 10

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `FILE *f=tmpfile(); fputs("ab\n296",f); rewind(f); char b[10]; int n=0; fread(b,1,6,f);!!feof(f)`
A: 0

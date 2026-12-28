Q: What does a pointer's target type control during addition?
A: The size of one element step.

Q: Where may a one-past pointer be used safely?
A: As a boundary for iteration or subtraction within the array.

Q: What makes reading a one-past pointer invalid?
A: It designates no element.

Q: When can two array positions be subtracted portably?
A: Within one array object, including its one-past boundary, with a representable result.

Q: What is a dangling pointer?
A: An address whose target lifetime has ended.

Q: What is a memory leak?
A: Allocated storage no longer reachable for release or use.

Q: Which address must be retained for releasing a heap block?
A: The allocation base returned by the allocator.

Q: What happens when a null pointer is passed to free?
A: Nothing.

Q: What survives a failed nonzero resizing request?
A: The original allocation remains valid.

Q: What happens to earlier aliases after successful resizing?
A: They must be replaced with pointers based on the returned allocation.

Q: Why check element-count multiplication before allocating?
A: Size overflow can request a smaller block than intended.

Q: What does an array parameter become in a function declaration?
A: A pointer to its element type.

Q: Why store jagged widths separately?
A: Each row pointer carries an address without a length.

Q: How many allocations can a single flat dynamic rectangle use?
A: One, with row offsets calculated from the column count.

Q: What ends an ordinary C string?
A: A zero byte.

Q: What does copying a pointer duplicate?
A: An address value. The target is still shared.

Q: Why avoid returning a local automatic array address?
A: Its storage lifetime ends on return.

Q: Which type can inspect arbitrary object bytes?
A: Unsigned char.

Q: Which quantity does strlen exclude?
A: The terminating zero byte.

Q: What separates sequential rows of a true rectangular array?
A: Exactly one row's storage including all its elements.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; *a`
A: 6

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; *(a+2)`
A: 14

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p[1]`
A: 22

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p[-2]`
A: 6

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p-a`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; &a[4]-p`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; sizeof a`
A: 20

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; sizeof p`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; sizeof *p`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; sizeof a/sizeof a[0]`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p==a`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p==a+2`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; *p-*a`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; p[0]+p[1]`
A: 36

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; *(p-1)*2`
A: 18

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; sizeof "reef"`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; strlen("reef")`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; "mist"[2]`
A: 115

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; (int)sizeof(int*[3])`
A: 24

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `int a[]={6,9,14,22,38}, *p=a+2; (a+1)[2]`
A: 22

---
title: Pointers and aliases
---

~ outcome=7 week=6 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(*p));
~~~
= exact: 23
! A pointer into the middle starts at its selected element.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(p[-1]));
~~~
= exact: 17
! Step back within the same array before reading.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=1 time=75
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)((*p)++));
~~~
= exact: 23
! Parentheses increment the payload but yield its old value.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof s));
~~~
* `6`
- `8`
- `5`
! Storage includes a final null character beyond the visible letters.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(s[1]));
~~~
- `0`
* `119`
- `115`
! ASCII character codes are numeric when converted to an integer.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(++*p));
~~~
- `23`
- `31`
* `24`
! Prefix increment acts on the dereferenced integer.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
p+=2;
printf("%lld", (long long)(p[-2]));
~~~
- `17`
- `46`
* `23`
! The negative index returns to the original cursor position.

~ outcome=7 week=6 hw=HW6 type=memory difficulty=1 time=90
? Array a begins at 0x4200. Where does a[3] start? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= exact: 0x420c
! Each index adds four bytes. Three steps add twelve to the hypothetical base.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(*++p));
~~~
= exact: 31
! Prefix increment advances the pointer before dereference.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(*p++ + a[0]));
~~~
= exact: 40
! Postfix moves the pointer after supplying the old address.

~ outcome=7 week=6 hw=HW6 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(p[2]-*p));
~~~
= exact: 23
! The index is relative to p. It skips two more slots.

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof a));
~~~
= exact: 16
! Four ints occupy four times the element width.

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof *p));
~~~
= exact: 4
! Dereferencing in sizeof selects the integer type.

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)((a+4)-p));
~~~
= exact: 3
! One-past is valid for measuring the remaining element count.

~ outcome=7 week=6 hw=HW6 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(strlen(s+2)));
~~~
= exact: 3
! Skip the first two bytes and exclude the terminator.

~ outcome=7 week=6 hw=HW6 type=oneliner difficulty=2 time=115
? Write the shortest bracket expression using p and a nonnegative decimal literal to access a[2]. Omit optional spaces.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= regex: ^p\[1\]$
@@ solution p[1]
! Relative indexing uses the pointer as origin.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(p==&a[1]));
~~~
- `0`
* `1`
- `23`
! The two expressions designate the same object even with different spelling.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
a[2]=*p;
printf("%lld", (long long)(*(p+1)));
~~~
* `23`
- `17`
- `31`
! An update through the array is visible through the cursor too.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
printf("%lld", (long long)(sizeof &s[0]));
~~~
* `8`
- `1`
- `6`
! The address of a character still needs a full pointer.

~ outcome=7 week=6 hw=HW6 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
a[0]+=p[1];
printf("%lld", (long long)(*a));
~~~
- `40`
- `54`
* `48`
! The source is the third element because p already skips one.

~ outcome=7 week=6 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is this wrong for counting a?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
sizeof p/sizeof *p;
~~~
* It divides pointer width by element width
- It counts from the last index
- Sizeof evaluates the stored number
! The numerator measures a pointer. Carry the length separately.

~ outcome=7 week=6 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why did incrementing fail to raise the second value?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
p++;a[1];
~~~
- The array was copied
- The element wrapped
* Only the pointer moved
! Moving the cursor leaves the old cell untouched.

~ outcome=7 week=6 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why is the first element unchanged?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
*p=77;a[0];
~~~
- Pointer stores require malloc
- Assignment only compares
* The wrong cell was targeted
! The alias points one position after the base.

~ outcome=7 week=6 hw=HW6 type=bug difficulty=3 time=120
? Assume x86-64 Linux, ASCII and successful setup. Why does a supposed digit replacement shorten the name?
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
s[2]=0;strlen(s);
~~~
- The array shrinks
* Numeric zero terminates
- String length counts words
! An embedded zero ends the visible string even though later bytes remain.

~ outcome=7 week=6 hw=HW6 type=oneliner difficulty=3 time=130
? Read the final element using unary star on a parenthesized sum of a and a decimal offset. Omit optional spaces.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= regex: ^\*\(a\+3\)$
@@ solution *(a+3)
! Offset three locates the fourth element. The sum must bind before dereference.

~ outcome=7 week=6 hw=HW6 type=oneliner difficulty=3 time=130
? Write the C pointer difference giving the index of p relative to a. Omit optional spaces.
~~~c
int a[]={17,23,31,46}, *p=a+1; char s[]="swale";
~~~
= regex: ^p-a$
@@ solution p-a
! Subtract the base from the cursor to obtain its signed index.

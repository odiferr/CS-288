---
title: GDB and bit fields
---

~ outcome=4 week=5 hw=HW5 type=trace difficulty=1 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d tick+2
~~~
= exact: 517
! GDB evaluates an expression without storing its value.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=1 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/x tick
~~~
= exact: 0x203
! Hexadecimal display changes the radix only.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=1 time=75
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d *(lane+1)+tick
~~~
= exact: 509
! Dereference after one element step before adding the scalar.

~ outcome=4 week=5 hw=HW5 type=short difficulty=1 time=65
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d ((unsigned char*)&tick)[1]
~~~
= exact: 2
! On little endian the second byte carries bits eight through fifteen.

~ outcome=4 week=5 hw=HW5 type=short difficulty=1 time=65
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d sizeof(lane)/sizeof(*lane)
~~~
= exact: 4
! Divide total storage by one element to recover capacity.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d tick%16
~~~
- `32`
* `3`
- `16`
! A remainder by sixteen isolates the low nibble.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[0]==lane[3]
~~~
- `1`
- `7`
* `0`
! Equality compares payloads rather than their addresses.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d (char*)&lane[2]-(char*)lane
~~~
- `16`
* `8`
- `2`
! Character pointers measure separation in bytes on this target.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[1]*2
~~~
- `12`
- `-6`
* `-12`
! A negative integer stays negative when doubled here.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=1 time=45
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d *(lane+3)-lane[2]
~~~
- `-4`
- `1`
* `4`
! Read two adjacent payloads before subtracting.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0xffu+1));
~~~
- `0`
- `255`
* `256`
! The operand is an unsigned int so no byte truncation occurs.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=1 time=45
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((0x24u&0x23u)));
~~~
- `4`
- `36`
* `32`
! Subtracting one then intersecting clears the lowest set bit.

~ outcome=4 week=5 hw=HW5 type=trace difficulty=2 time=90
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d lane[2]
~~~
= exact: 15
! Indices begin at zero. Skip two entries.

~ outcome=4 week=5 hw=HW5 type=short difficulty=2 time=80
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d sizeof &lane
~~~
= exact: 8
! Taking the array address yields a pointer of fixed width.

~ outcome=4 week=5 hw=HW5 type=oneliner difficulty=2 time=115
? Use p/d and bracket indexing to inspect the fourth lane value.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
= regex: ^p/d\s+lane\[3\]$
@@ solution p/d lane[3]
! The fourth slot has subscript three. Decimal rendering avoids inherited formats.

~ outcome=4 week=5 hw=HW5 type=mcq difficulty=2 time=60
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
What value does this GDB command show? Omit the history label.
~~~text
p/d tick>255
~~~
* `1`
- `515`
- `0`
! The comparison yields a truth value even for a large operand.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0x96u & 0x35u));
~~~
= exact: 20
! AND retains shared set positions only.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0x48u | 0x0bu));
~~~
= exact: 75
! OR sets each flagged position once.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0xb1u ^ 0x31u));
~~~
= exact: 128
! Matching bits cancel under exclusive OR.

~ outcome=5 week=5 hw=HW5 type=trace difficulty=2 time=90
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((unsigned char)~0x29u));
~~~
= exact: 214
! Narrowing discards the high ones introduced by complement.

~ outcome=5 week=5 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(uint16_t[9])));
~~~
= exact: 18
! Nine two-byte words occupy eighteen bytes.

~ outcome=5 week=5 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(__builtin_popcount(0xad)));
~~~
= exact: 5
! Count individual set bits rather than nonzero digits.

~ outcome=5 week=5 hw=HW5 type=short difficulty=2 time=80
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((unsigned char)300));
~~~
= exact: 44
! The conversion takes the remainder modulo 256.

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does this lose the mask?
~~~c
6u && 12u;
~~~
- Operands are signed
* Logical AND normalizes
- Hexadecimal is required
! Logical AND reports truth instead of intersecting bit positions.

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does setting a flag twice lose it?
~~~c
16u ^ 16u;
~~~
* The operator toggles
- The operands are shifted
- Unsigned wraps at sixteen
! XOR clears an already set flag. Use OR for idempotent setting.

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why does this fail to compute four plus one?
~~~c
1u<<2+1;
~~~
* The count becomes three
- The shift goes right
- One is signed
! Addition binds before shifting. Parenthesize the shift to add afterward.

~ outcome=5 week=5 hw=HW5 type=bug difficulty=2 time=105
? Assume x86-64 Linux, ASCII and successful setup. Why is this insufficient for testing powers of two?
~~~c
0u==(0u&(0u-1u));
~~~
- It rejects one
* It accepts zero
- Subtraction traps
! Zero also passes this test. Guard against it explicitly.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((0x73u>>4)&7));
~~~
- `3`
* `7`
- `115`
! The mask removes everything above the selected three bits.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)((0x68u&-0x68u)));
~~~
- `104`
* `8`
- `96`
! Unsigned negation and intersection isolate the lowest one.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(0x15u%8));
~~~
- `21`
* `5`
- `2`
! Only three low bits contribute to this remainder.

~ outcome=5 week=5 hw=HW5 type=mcq difficulty=2 time=60
? Assume x86-64 Linux, ASCII and successful setup. What is printed?
~~~c
printf("%lld", (long long)(sizeof(float)*8));
~~~
- `23`
* `32`
- `64`
! A binary32 value includes a sign and exponent as well as the stored fraction.

~ outcome=4 week=5 hw=HW5 type=bug difficulty=3 time=120
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
Why does a supposed equality test alter state?
~~~text
p tick=0
~~~
- Zero resets the frame
* A single equals assigns
- Print resumes execution
! Assignment writes into the stopped process. Use double equals to compare.

~ outcome=4 week=5 hw=HW5 type=bug difficulty=3 time=120
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
Why is this the wrong way to inspect the third element?
~~~text
p/d *lane+2
~~~
- It selects the second frame
* It adds to the first value
- It advances by bytes
! Dereference binds first. Parenthesize the addition to move the address.

~ outcome=4 week=5 hw=HW5 type=bug difficulty=3 time=120
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
Why does this underestimate array storage?
~~~text
p/d sizeof(lane+0)
~~~
* The expression has pointer type
- Sizeof ignores negative values
- Zero empties the array
! Adding zero causes array decay. The result has pointer size.

~ outcome=4 week=5 hw=HW5 type=bug difficulty=3 time=120
? GDB stopped after initialization on x86-64 Linux.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
Why is this zero-bit test always false?
~~~text
p/d tick & 8 == 0
~~~
- The debugger treats eight as octal
* It compares eight with zero first
- AND toggles bit three
! Equality binds tighter than bitwise AND so the mask collapses to zero.

~ outcome=4 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Use abbreviated GDB print with a single format letter to display tick in binary.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
= regex: ^p/t\s+tick$
@@ solution p/t tick
! The t display format shows bits. It leaves the object type intact.

~ outcome=4 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Use p/x with unary dereference on lane to read its first value.
~~~c
int tick=515, lane[]={7,-6,15,19};
~~~
= regex: ^p/x\s+\*lane$
@@ solution p/x *lane
! Unary star selects the first integer before formatting.

~ outcome=5 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Write the C expression masking unsigned decimal 37 with unsigned decimal one using bitwise AND and lowercase u suffixes. Omit optional spaces.
= regex: ^37u&1u$
@@ solution 37u&1u
! A low-bit mask yields parity without moving higher bits.

~ outcome=5 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Build a C mask for bit 13 using a shift of 1u by a decimal integer. Omit optional spaces.
= regex: ^1u<<13$
@@ solution 1u<<13
! Start at bit zero and shift once for each position.

~ outcome=5 week=5 hw=HW5 type=oneliner difficulty=3 time=130
? Clear bit one of 83u using AND with complemented 2u in C. Omit optional spaces.
= regex: ^83u&~2u$
@@ solution 83u&~2u
! Complement the mask before intersection to preserve unrelated bits.

~ outcome=5 week=5 hw=HW5 type=memory difficulty=3 time=120
? A packet field 0x218 stores three flag bits at the bottom followed by a five-bit byte offset. What address does the offset select from base 0x3700? Assume x86-64 Linux with ordinary alignment. Give lowercase hex with a 0x prefix.
= exact: 0x3703
! Shift away three flag bits before masking the five-bit byte offset and adding it to the base.

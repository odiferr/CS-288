---
id: s2-bitwise-operations
title: Pack a control byte
zone: s2
order: 3
week: 5
outcomes: 5
emoji: 🎛️
minutes: 45
summary: Change individual switches, extract fields and check parity with unsigned arithmetic.
challenge: short
challengeTitle: Mark the changed byte
challenge2: trace
challengeTitle2: Track two masks
challenge3: c-prog
challengeTitle3: Replace the hue
challenge4: c-prog
challengeTitle4: Audit a swapped word
---
@@ body
## One byte controls a lamp

Imagine a desk lamp that receives exactly one byte per update. You want to change its brightness without disturbing its color or its timer. Draw the protocol before writing C. Number bits from the right starting at zero and label each field with its width. This is the numeric view of a byte, so the machine's byte order makes no difference.

~~~text
position  7   6 5 4   3 2   1 0
meaning   on  level   hue   timer
sample    1   0 1 1   1 0   0 1
~~~

Read the sample as `1011 1001` or `0xb9`. Its level is three. If you want level five you need to turn one bit off and another on. Simply combining the old level with five using OR leaves every previously set bit in place. The result would be seven. That makes a useful test for your setter.

~~~widget bit-inspector type=uint8 value=185
~~~

## Four operations on a single column

A mask is a number whose set positions mark the columns of interest. In each column AND keeps a one only when both inputs have one. OR keeps a one when either input has one. XOR keeps a one when the inputs differ. Complement `~` flips each bit of its promoted operand.

| Starting bit | Mask | AND | OR | XOR |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

Look down the rows with mask zero. OR and XOR preserve the starting value there. AND clears it. That tells you why a clearing operation uses the complement of the selection mask. You want zeros exactly where the selected columns should disappear.

~~~c run
#include <stdio.h>
int main(void) {
    unsigned lamp = 0xb9u;
    unsigned power = 1u << 7;
    printf("on %u\n", (lamp & power) != 0u ? 1u : 0u);
    lamp &= ~power;
    printf("%02x\n", lamp);
    lamp |= power;
    lamp ^= 1u;
    printf("%02x\n", lamp);
}
~~~

The first change leaves `39` in hex. Restoring power and toggling the low bit produces `b8`. Repeat a toggle twice and the original value returns. Repeat a set twice and the second operation has no effect. This matters when a device retries a message after losing a reply.

> [!mistake] Testing a high bit
> `(lamp & power) == 1` fails even when power is on because the surviving value is 128. Compare against zero for any selected bit or against the entire mask for all selected bits. Keep the parentheses because equality binds more tightly than bitwise AND.

## Slide a field into place

For unsigned values a right shift by four discards four low places and fills the top with zeros. A left shift by four moves the surviving bits toward higher places. With a 32-bit unsigned operand, only shift counts from zero through thirty-one are valid. Even a shift of zero by thirty-two is invalid. Validate a user supplied count before constructing the mask.

To read the level, slide its lowest bit down to place zero. Now the three desired positions sit under binary 111. AND with seven to discard the power bit. To write a level, clear the destination, limit the incoming value to three bits and move it up four positions.

~~~c run
#include <stdio.h>
int main(void) {
    unsigned x = 0xb9u, level = 5;
    unsigned mask = 7u << 4;
    printf("before %u\n", (x >> 4) & 7u);
    x = (x & ~mask) | ((level & 7u) << 4);
    printf("after %02x\n", x);
}
~~~

Try a level of eight. The low three bits are zero. Masking silently reduces out-of-range inputs, so decide whether the protocol requires rejection instead. A good round trip checks both the extracted level and the unchanged fields. XOR the old and new words and look for any difference outside the destination mask.

## Reuse the same idea at larger widths

Given the unsigned 32-bit representation of a float, the exponent occupies eight places beginning at bit 23. Compute `(bits >> 23) & 0xffu`. The sign comes from shifting by 31 and the low 23 places survive `bits & 0x7fffffu`. These operations extract raw fields. Deciding whether to supply an implicit leading one comes later.

For a sixteen-bit byte swap, split `0x31e2` into the low byte `e2` and the high byte `31`. Shift the low byte left eight places and combine it with the old high byte shifted down. The result is `e231`. Swapping twice gives the original number. Try distinct bytes because identical ones conceal a missing swap.

## Count oddness without a counter

Parity is the XOR of all individual bits. Begin with zero, XOR in the low bit and shift the working copy right until it becomes zero. Each one changes the answer and each zero leaves it alone. For binary 1011 the successive answers are one, zero, zero and one. An odd number of bits changed in transit flips parity. Two changes can cancel.

> [!check] Check yourself
> What happens if you use logical AND instead of bitwise AND to isolate the low bit of four? Both operands are nonzero, so logical AND returns one. The actual low bit is zero. Try four as a regression case.

## Test a field without guessing

For this lamp you can exhaustively test the setter. There are only 256 starting bytes and eight legal levels. For each pair, read back the level and check that it matches the request. Then clear the level field in both the original and updated bytes and compare what remains. That second comparison catches a setter that accidentally erases the timer. Finally apply the same update again and verify the byte stays unchanged. These three checks cover all 2,048 combinations without a long table of expected answers.

@@ quiz
? What is `12u & 5u`?
* 4
- 1
- 13
! Only place two overlaps.

? What is `9u ^ 3u`?
- 11
* 10
- 8
! Binary 1001 XOR 0011 gives 1010.

? Which operation undoes itself?
- Setting bit zero
- Clearing bit zero
* XOR with the same mask
! Each selected position flips twice.

? Can a 32-bit unsigned int be shifted by 32?
* No
- Yes if zero
- Only to the right
! Counts must be smaller than the promoted width.

? Which mask selects bits 2 and 3?
- 0x03
* 0x0c
- 0x30
! The weights are four and eight.

? Can parity miss two flipped bits?
- Only on zero
- Never
* Yes
! Two flips cancel.

@@ task
Memory picture. A little-endian 16-bit word starts at `0x1102`. After XOR with `0x8001` give its bytes in address order, lowercase hex separated by a space.

@@ hints
- Flip the highest and lowest bits.

@@ answer
= exact: 03 91

@@ solution
03 91

The word is now 0x9103.

@@ task2
Exam practice. Predict the hex output.

@@ hints2
- Clear the low nibble first.

@@ code2
#include <stdio.h>
int main(void) {
    unsigned x=0xafu;
    x &= ~15u;
    printf("%x\n",x ^ 6u);
}

@@ expected2
a6

@@ solution2
a6

@@ task3
Read a decimal control byte and a hue from 0 to 3. Replace bits 3 and 2 and print the resulting decimal byte.

@@ hints3
- Clear mask 12 before inserting the hue.

@@ starter3
#include <stdio.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
int main(void) {
    unsigned x,h;
    if(scanf("%u%u",&x,&h)!=2) return 1;
    printf("%u\n",(x & ~12u) | (h << 2));
}

@@ spec3
runner: native

@@ cases3
stdin: 255 0\n
--- stdout
243
====
stdin: 129 3\n
--- stdout
141
====
stdin: 8 1\n
--- stdout
4

@@ task4
Read an unsigned decimal 16-bit value. Print its byte-swapped decimal value and the original bit parity (1 for odd) separated by one space.

@@ hints4
- Save the swapped value before consuming the input.
- XOR in one low bit per iteration.

@@ starter4
#include <stdio.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
int main(void) {
    unsigned x,p=0;
    if(scanf("%u",&x)!=1) return 1;
    unsigned y=((x&255u)<<8) | (x>>8);
    for(;x;x>>=1) p ^= x&1u;
    printf("%u %u\n",y,p);
}

@@ spec4
runner: native

@@ cases4
stdin: 0\n
--- stdout
0 0
====
stdin: 259\n
--- stdout
769 1
====
stdin: 65535\n
--- stdout
65535 0

---
id: s2-binary-representation
title: Read a byte three ways
zone: s2
order: 2
week: 5
outcomes: 5
hw: HW5
emoji: 🔬
minutes: 55
summary: Decode sensor records as text, integers and IEEE floating point.
challenge: short
challengeTitle: Draw two words
challenge2: trace
challengeTitle2: Follow a promotion
challenge3: c-prog
challengeTitle3: Signed thermometer
challenge4: short
challengeTitle4: Decode a negative sample
---
@@ body
## A temperature label and a reading

A recorder puts the label `"6"` beside a measured value of six degrees. Would searching its memory for the byte `06` find both? Try predicting the first line below before running it. The machine in this course uses eight bits per byte, four bytes per int, IEEE binary32 for float and little-endian byte order.

~~~c run
#include <stdio.h>
static void dump(const void *object, size_t n) {
    const unsigned char *b = object;
    for (size_t i = 0; i < n; i++)
        printf("%02x ", (unsigned)b[i]);
    puts("");
}
int main(void) {
    char label[] = "6";
    int degrees = 6;
    float sample = 6.0f;
    dump(label, sizeof label);
    dump(&degrees, sizeof degrees);
    dump(&sample, sizeof sample);
}
~~~

Each hex digit represents four bits. Split `36` into `0011 0110` and add the weights of the set bits. You get 32 plus 16 plus 4 plus 2, or 54. That is the ASCII code for the digit six. Subtract the code for `'0'` after checking that the character really is a digit. The next byte is zero, the terminator. A text file containing a single digit usually omits this in-memory terminator.

| Object | Increasing addresses in hex | What the reader does |
|---|---|---|
| label | 36 00 | stop at zero |
| degrees | 06 00 00 00 | add integer place values |
| sample | 00 00 c0 40 | split into floating point fields |

## Decide how wide the number is

Start with the byte `f4`. As an unsigned value it has weights 128, 64, 32, 16 and 4 set. That makes 244. In eight-bit two's complement the top place has weight negative 128. Replace the positive contribution by its negative and the answer drops by 256 to negative twelve. Equivalently, invert the bits and add one to find the magnitude.

~~~widget bit-inspector type=int8 value=-12
~~~

Toggle the high bit while keeping every other bit fixed. The signed range runs from negative 128 through positive 127. There is only one zero and the negative endpoint has no positive counterpart in that type. To widen negative twelve while keeping its value, repeat the sign bit into the new places. The sixteen-bit pattern becomes `fff4`. Widen unsigned 244 with zeros and you get `00f4`.

~~~text
signed     11110100 -> 11111111 11110100
unsigned   11110100 -> 00000000 11110100
~~~

> [!mistake] Forgetting the intermediate type
> In `unsigned char u = 255;` the expression `u + 1` evaluates to 256 as an int here. Assignment back to an unsigned byte reduces it modulo 256. Overflow of signed int arithmetic has undefined behavior. Never use a wraparound prediction to justify such an expression.

## Put the bytes in address order

Take the word `0x21704b93`. Written as a numeral it begins with the highest power of sixteen. To draw memory on a little-endian machine put the least significant **byte** at the lowest address. Keep each pair of digits together. Big-endian storage puts the most significant byte first.

~~~text
offset          0    1    2    3
little         93   4b   70   21
big            21   70   4b   93
~~~

~~~widget bit-inspector type=int32 value=561007507
~~~

Switch between Little and Big for the number from the diagram. Notice that byte order operates within each multibyte value. A pair of consecutive readings stays in acquisition order. Reversing the entire file would exchange the readings too. A protocol can define its own order, so label a dump with both the source format and the machine reading it.

## Decode the floating reading by hand

Reassemble the last line of the first program into `40c00000`. Expand each hex digit, including the zeros. Cut after the first bit and again after the next eight bits. Those cuts cross hex digit boundaries, which is why a first attempt often loses a bit.

~~~text
sign    exponent    fraction
 0      10000001    10000000000000000000000
~~~

The sign is positive. The exponent field is 129. Subtract the bias of 127 to get two. For a normal number start the significand at one and add the fraction weights from left to right, one half, one quarter, one eighth and so on. Here only one half contributes. Multiply 1.5 by two squared to recover six.

~~~widget bit-inspector type=float32 value=6
~~~

Flip the sign and then turn on the second fraction bit. You should obtain negative seven. The spacing between representable values grows as the exponent increases. At exponent two the last fraction place contributes two raised to negative twenty-one. This finite spacing explains why rounding can erase a tiny increment.

The endpoint exponents need separate rules. A zero field with zero fraction encodes signed zero. With a nonzero fraction it describes a subnormal with leading zero and exponent negative 126. An all-ones exponent with zero fraction gives infinity, while a nonzero fraction there signals NaN.

## Change the interpretation

~~~c run
#include <stdio.h>
#include <stdint.h>
#include <string.h>
int main(void) {
    float x = -2.5f;
    uint32_t bits;
    memcpy(&bits, &x, sizeof bits);
    printf("%08x %d\n", (unsigned)bits, (int)x);
}
~~~

The copied word is `c0200000`. The numeric conversion truncates toward zero and yields negative two. Copying the representation into an equal-sized unsigned integer avoids reading through an incompatible pointer. In GDB compare `x/xw &x` with `x/fw &x` at the print statement.

## Look for gaps

Arrays put consecutive elements exactly one element size apart. A struct can include padding before a member for alignment and at the end for the next element in an array. For `struct Log { char tag; int value; char ok; };` expect offsets zero, four and eight and a total size of twelve here. Use `offsetof` from `stddef.h` to check. Two logically equal records may have different padding bytes. Compare the fields individually and give each field a defined file encoding.

> [!check] Check yourself
> Draw two consecutive Log records starting at offset zero. Where is the second value? Add the full stride of twelve to the member offset of four. Counting just the named bytes would land inside the first record.

@@ quiz
? What is `sizeof "AB"`?
- 2
- 8
* 3
! Include the final zero.

? What does `(int)3.75f` give?
* 3
- 4
- The raw bit pattern
! Conversion truncates toward zero.

? What is the signed eight-bit value of ff?
- 255
* -1
- -127
! Subtract 256 from 255.

? Which byte leads `0x8302` in little-endian storage?
- 83
- 20
* 02
! Keep the low pair together.

? What is the normal binary32 exponent bias?
* 127
- 128
- 23
! The encoded field for exponent zero is 127.

? Why can a struct exceed the sum of member sizes?
- Each member stores its name
* Alignment padding
- Arrays always add terminators
! The next object must also be aligned.

@@ task
Memory picture. Two consecutive little-endian 16-bit words are `0x118a` and `0x004e`. Give all four bytes in lowercase hex separated by spaces.

@@ hints
- Reverse pairs within each word.

@@ answer
= exact: 8a 11 4e 00

@@ solution
8a 11 4e 00

The second word begins at offset two.

@@ task2
Exam practice. Give the printed decimal pair.

@@ hints2
- The sum is evaluated as int before narrowing.

@@ code2
#include <stdio.h>
int main(void) {
    unsigned char u=250;
    printf("%d %d\n",u+10,(unsigned char)(u+10));
}

@@ expected2
260 4

@@ solution2
260 4

@@ task3
Read one decimal byte (0 through 255). Print its signed eight-bit interpretation in decimal.

@@ hints3
- For a set sign bit subtract the modulus using int arithmetic.

@@ starter3
#include <stdio.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
int main(void) {
    int x;
    if(scanf("%d",&x)!=1) return 1;
    printf("%d\n",x>=128 ? x-256 : x);
}

@@ spec3
runner: native

@@ cases3
stdin: 128\n
--- stdout
-128
====
stdin: 254\n
--- stdout
-2
====
stdin: 127\n
--- stdout
127

@@ task4
Binary32 fields are `1 01111110 01000000000000000000000`. Enter the exact decimal value.

@@ hints4
- Use a leading one and add a quarter.
- Apply the exponent after removing the bias.

@@ answer4
= exact: -0.625

@@ solution4
-0.625

The exponent is -1, so halve 1.25 and apply the sign.

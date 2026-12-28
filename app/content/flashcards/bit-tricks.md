Q: How many patterns fit in six bits?
A: 64.

Q: What is the largest unsigned six-bit value?
A: 63.

Q: What is the smallest signed six-bit two's complement value?
A: -32.

Q: Which bit carries negative weight in two's complement?
A: The most significant bit.

Q: How many hex digits represent a 24-bit field?
A: Six.

Q: How many binary places does one octal digit encode?
A: Three.

Q: Which operation preserves only positions set in both inputs?
A: Bitwise AND.

Q: Which operation combines flags without toggling existing ones?
A: Bitwise OR.

Q: Which operation marks differing positions?
A: Exclusive OR.

Q: What does unsigned addition do beyond the maximum?
A: Wrap modulo one more than the maximum.

Q: What must be true of a C shift count?
A: Nonnegative and smaller than the promoted left operand's width.

Q: What fills vacated high bits in unsigned right shift?
A: Zeros.

Q: What does little endian place at the lowest address?
A: The least significant byte.

Q: Does byte order change the result of ordinary integer addition?
A: No. It changes the memory layout.

Q: What is the exponent bias of binary32?
A: 127.

Q: How many stored fraction bits are in binary32?
A: 23.

Q: Which binary32 exponent field signals infinities or NaNs?
A: All eight exponent bits set.

Q: Which fraction distinguishes infinity from NaN with that exponent?
A: Infinity has a zero fraction.

Q: What bit distinguishes positive and negative floating zero?
A: The sign bit.

Q: Why widen an operand before multiplying two large integers?
A: A later conversion cannot undo overflow in the original multiplication.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `0x61`
A: 97

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `077`
A: 63

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `1u<<9`
A: 512

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `135u>>4`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `0x55&0x0f`
A: 5

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `0x55|0x0f`
A: 95

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `0x55^0x0f`
A: 90

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `19u&1`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `19u&18`
A: 18

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `40u&-40u`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(unsigned char)513`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(signed char)128`
A: -128

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `__builtin_popcount(0x93)`
A: 4

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `0xcdu>>4`
A: 12

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(7u<<4)|3`
A: 115

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(34u>>1)&1u`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `9u^1u^9u`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(unsigned char)(255u+2)`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `(23u&4u)!=0`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `17u&&2u`
A: 1

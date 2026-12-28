---
id: s2-pointers-addresses
title: Measure pointer steps
zone: s2
order: 4
week: 6
outcomes: 7
hw: HW6
emoji: 📏
minutes: 45
summary: Follow typed addresses through records and writable strings.
challenge: short
challengeTitle: Locate the field
challenge2: trace
challengeTitle2: Two aliases
challenge3: c-prog
challengeTitle3: Find the last platform
challenge4: c-prog
challengeTitle4: Count usable stops
---
@@ body
## Same starting address, different destinations

See the C Bootcamp lesson "Pointers" for the basic operators. Here is a tougher prediction. Suppose you have three records in an array and the debugger shows the same address for the array, the first record and the first member. If you add one to each of those pointers, will they still agree?

~~~c run
#include <stdio.h>
struct Stop { int minute; int riders; };
int main(void) {
    struct Stop route[] = {{3,7},{8,1},{12,6}};
    struct Stop *p = route;
    printf("%p %p %p\n", (void *)&route, (void *)p, (void *)&p->minute);
    printf("%zu %zu %zu\n", sizeof route, sizeof *p, sizeof p->minute);
    ++p;
    printf("%td %d\n", p-route, p->riders);
}
~~~

The first line can vary across runs. Look for equality within a run. Pass an object address to `%p` as a `void *`. An integer format may lose high bits and supplying the wrong argument type to a variadic conversion can cause undefined behavior. Here the second line gives you the three strides directly in bytes.

| Expression | Pointed-to object | Step here |
|---|---|---|
| `&route` | whole array | 24 bytes |
| `route` in addition | first Stop | 8 bytes |
| `&route[0].minute` | single int | 4 bytes |

A pointer one past a single member is a boundary. Even when another field begins there, use its own name to access it. Arithmetic stays within one array object or at its end. Subtraction between two elements gives their distance in elements. Use `%td` for that signed difference. Never subtract unrelated heap pointers to decide how much storage you own.

~~~text
offset     0      4       8     12      16     20
route    [ 3 ][ 7 ]     [ 8 ][ 1 ]    [ 12 ][ 6 ]
                         ^
                         p after increment
~~~

~~~widget memory-scene scene=ptr-basic
~~~

## Separate the slot from the target

In GDB stop at the last print. Compare `p &p`, `p p` and `p *p`. The first identifies storage for the pointer variable. The second gives the address stored there. The third follows the arrow to a record. The expression `p->riders` is short for `(*p).riders`. Parentheses matter because member selection binds tightly.

On a typical Linux process the executable instructions live in a text mapping. Initialized writable globals commonly occupy data, and zero-initialized globals often occupy BSS. A local pointer may have a stack slot even when it refers to a heap allocation. A literal usually lives in read-only storage. Use `info proc mappings` in a local Linux debugger to compare those regions. Randomization and compiler choices make exact addresses a poor way to infer ownership.

> [!mistake] A convincing coincidence
> A function receiving `struct Stop route[]` actually receives a pointer. Here its size happens to match one record. A size ratio inside the function would give one for every route length. Pass the length explicitly and calculate the ratio only where the full array exists.

## Express the permission you need

With `const struct Stop *p` you may advance your view and read the next record. You cannot assign through that view. With `struct Stop *const base = route` you may update riders through base but must keep the same starting address. Both qualifiers together describe a fixed read-only view. Another writable alias can still change the underlying object if it was originally writable.

## Watch a string split in place

A route label arrives with several separators. The declaration `char text[]` below creates writable bytes. A declaration like `const char *text = "bay//pier"` would point at a literal. Copy the input first when the original has to survive.

~~~c run
#include <stdio.h>
#include <string.h>
int main(void) {
    char text[] = "bay//pier";
    char *a = strtok(text, "/");
    char *b = strtok(NULL, "/");
    if (a && b) printf("%s %s %td\n", a,b,b-text);
    for (size_t i=0;i<sizeof text;i++)
        printf("%02x ", (unsigned char)text[i]);
    puts("");
}
~~~

The first call ends the token at offset three by writing a zero there. The next call resumes from saved state and skips the extra slash. It returns a pointer at offset five. Notice the remaining slash in the dump. Consecutive delimiters produce no empty token. The delimiter argument specifies a set of individual characters.

To restore this known label after using the tokens you could write a slash at offset three. For mixed separators save their identities and positions before editing, or tokenize a scratch copy. Once restored, printing the first token as a string will continue through the old boundary. Plain `strtok` keeps hidden state, so starting a second scan interrupts the first. Use separate context variables with `strtok_r` for nested scans on Linux.

> [!check] Check yourself
> If you replace the dump bound with `strlen(text)` after splitting, how many bytes appear? Only three. The array still owns ten bytes, including its final zero. The first inserted zero changes what string functions see.

## Diagnose a misplaced edit

A rider count changes at the wrong stop. Suppose the debugger reports that the route begins at decimal address 4096 and your current record pointer holds 4112. Draw tick marks every eight bytes. You have advanced two records already. If the program then uses the current pointer with index one, it tries to read a fourth record. That expression is outside the route even though one looks like a perfectly reasonable index for a three-stop trip.

Write down which location each index is relative to. A function accepting a suffix needs the remaining length. When you pass the address of the last record, pass one as the available count. Keeping the original length is a common way for a correct loop to receive an incorrect bound.

Try a second experiment with a character pointer into the label. If it starts at the letter p of pier, index one selects i. The offset from the start of the whole array is six. The relative index is one. Both descriptions identify the same byte.

~~~widget memory-scene scene=strtok
~~~

@@ quiz
? For `int a[6]` here what is `sizeof *(&a)`?
- 8
* 24
- 4
! Dereferencing the array address yields the whole array.

? What does `p->x` mean?
- `*(p.x)`
- `&p`
* `(*p).x`
! Follow the record pointer first.

? Can you increment `const int *p` within its array?
* Yes
- Never
- Only when the value is zero
! The target is read-only through p.

? Which region usually holds executable instructions?
- Heap
* Text
- Stack
! Linux maps executable code separately.

? How many tokens come from splitting `"a,,b"` on commas with strtok on a writable copy?
- 3
- 1
* 2
! Runs of delimiters are skipped.

? What does subtraction of two pointers in one int array measure?
* Elements
- Bytes always
- Bits
! The pointed-to type determines the unit.

@@ task
Memory picture. The route array above begins at decimal address 800. Enter the decimal address of `route[2].riders`.

@@ hints
- Skip two records and one int.

@@ answer
= exact: 820

@@ solution
820

800 + 16 + 4 gives 820.

@@ task2
Exam practice. Predict the pair.

@@ hints2
- Advance q only after its first write.

@@ code2
#include <stdio.h>
int main(void) {
    int a[]={2,5}, *p=a, *q=p;
    *q+=9;
    ++q;
    printf("%d %d\n",*p,*q);
}

@@ expected2
11 5

@@ solution2
11 5

@@ task3
Read a nonempty whitespace-free label up to 60 bytes. Print the zero-based byte offset of its last slash or -1 if absent.

@@ hints3
- Use strrchr and subtract only on success.

@@ starter3
#include <stdio.h>
#include <string.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
#include <string.h>
int main(void) {
    char s[61];
    if(scanf("%60s",s)!=1) return 1;
    char *p=strrchr(s,'/');
    if(p) printf("%td\n",p-s);
    else puts("-1");
}

@@ spec3
runner: native

@@ cases3
stdin: a/b/c\n
--- stdout
3
====
stdin: bay\n
--- stdout
-1
====
stdin: /\n
--- stdout
0

@@ task4
Read one whitespace-free route of up to 60 bytes. Split on either slash or comma. Print the number of nonempty stops and the byte offset of the first longest stop, or `0 -1` if none.

@@ hints4
- Use a writable buffer.
- Update the winner only on strict improvement.

@@ starter4
#include <stdio.h>
#include <string.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdio.h>
#include <string.h>
int main(void) {
    char s[61];
    if(scanf("%60s",s)!=1) return 1;
    int n=0,pos=-1;
    size_t best=0;
    for(char *p=strtok(s,",/");p;p=strtok(NULL,",/")){
        n++;
        if(strlen(p)>best){best=strlen(p); pos=(int)(p-s);}
    }
    printf("%d %d\n",n,pos);
}

@@ spec4
runner: native

@@ cases4
stdin: //a,port/bay\n
--- stdout
3 4
====
stdin: ///\n
--- stdout
0 -1
====
stdin: a,b\n
--- stdout
2 0

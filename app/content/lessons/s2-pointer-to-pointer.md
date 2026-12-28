---
id: s2-pointer-to-pointer
title: Change where a pointer points
zone: s2
order: 5
week: 7
outcomes: 7
hw: HW6
emoji: 🧭
minutes: 45
summary: Swap references and publish a new allocation through a caller's pointer slot.
challenge: short
challengeTitle: Follow the slot
challenge2: trace
challengeTitle2: Advance one level
challenge3: c-prog
challengeTitle3: Select the quieter input
challenge4: c-prog
challengeTitle4: Reserve a cue buffer
---
@@ body
## Which box should change?

Two microphones feed a mixing desk. A pointer named lead selects the reading currently going to the speakers. Switching the lead should leave the recorded samples intact. Draw the change you want before deciding how many stars belong in your function declaration.

~~~text
before     lead -> left [14]       spare -> right [27]
after      lead -> right [27]      spare -> left  [14]
~~~

See the C Bootcamp lesson "Pointers" for passing an integer by address. Apply that idea to a variable whose value happens to be an address. The variable lead has type `int *`, so its address has type `int **`. That second star describes another step you can take through memory. It says nothing about how many samples exist.

~~~c run
#include <stdio.h>
static void switch_inputs(int **a, int **b);
int main(void) {
    int left=14, right=27;
    int *lead=&left, *spare=&right;
    switch_inputs(&lead,&spare);
    *lead += 2;
    printf("%d %d %d\n", left,right,*spare);
}
static void switch_inputs(int **a, int **b) {
    int *saved = *a;
    *a = *b;
    *b = saved;
}
~~~

Predict the final line. The addition happens after the exchange so it reaches right. Left still holds fourteen. The spare now supplies that same fourteen. If you swapped the samples themselves, the speaker might initially sound right but a later edit would affect the wrong recording. Check the named originals whenever a test needs to distinguish these operations.

~~~widget memory-scene scene=ptr-to-ptr
~~~

## Freeze the middle of the exchange

Stop in the helper with `break switch_inputs` and `run`. Use `next` once and compare `p saved` with `p *a`. Now step once more. Both slots temporarily refer to right. The old left address survives in the temporary. That is why assigning in the opposite direction immediately without saving a copy loses information.

| Point | lead | spare | saved |
|---|---|---|---|
| After initialization of saved | left | right | left |
| After first assignment | right | right | left |
| After second assignment | right | left | left |

Try passing the address of lead twice. Trace the same three statements when both parameters refer to one slot. Each assignment restores the existing value. This is a useful boundary case for any exchange function.

> [!mistake] Switching local copies
> Assigning `a = b` redirects the local parameter only. Assigning `*a = *b` replaces a caller pointer. Assigning `**a = **b` copies an integer and requires both slots to contain valid pointers to live integers, with a writable destination.

## A row of selectable inputs

An array such as `int *inputs[] = {&left, &right};` contains consecutive pointer slots. In most expressions the array becomes a pointer to its first slot. Pass `inputs` and `inputs + 1` to the exchange helper. On this machine the slots are eight bytes apart even though the readings each occupy four bytes. The readings can be anywhere their lifetimes permit.

Read `*inputs[1]` inside out. Indexing selects a slot and the star follows its contents. For an `int **cursor` pointing at the first slot, `cursor++` moves to the next slot. In contrast, `(*cursor)++` advances the selected stored pointer by one integer. If it was pointing at a single integer this makes a one-past pointer that you cannot dereference.

## Strings add a second index

~~~c run
#include <stdio.h>
int main(void) {
    const char *labels[]={"alto","bass","kit"};
    const char **view=labels;
    const char *saved=view[2];
    view[2]=view[0];
    view[0]=saved;
    printf("%s %c\n", labels[0],view[2][1]);
}
~~~

The slots change but the literal bytes stay where they were. The second index picks the letter at offset one in alto. Use `const char **` here because each slot really holds a pointer to const char. Do not cast a `char **` to force this type. That would let another function install a read-only target into a slot whose owner expects writable characters.

## Give a caller new storage

Suppose a recorder needs to return a status code and also deliver an allocated buffer. Agree that the caller begins with a null pointer and owns the block on success. Use an output parameter pointing at that empty slot. Keep the allocation private until every operation needed to prepare it succeeds.

~~~c run
#include <stdlib.h>
#include <stdio.h>
static int prepare(int **out) {
    if (!out || *out) return 0;
    int *tmp = calloc(3, sizeof *tmp);
    if (!tmp) return 0;
    tmp[1] = 42;
    *out = tmp;
    return 1;
}
int main(void) {
    int *samples = NULL;
    if (!prepare(&samples)) return 1;
    printf("%d\n",samples[1]);
    free(samples);
}
~~~

The pointer variable tmp disappears when the helper returns. The allocated integers survive because their lifetime ends at free. If preparation required another operation that could fail, release the temporary block on that path before returning. The caller can then trust that failure leaves its original slot alone.

> [!check] Check yourself
> Is a null output parameter equivalent to the address of a null pointer? The first supplies no writable slot at all. The second supplies exactly the empty slot the helper requires. Explain why the left side of the first condition must be evaluated first.

## Make ownership visible in a drawing

Imagine a second pointer named monitor that refers to the buffer returned by prepare. You now have two ways to reach the same three integers. Draw both arrows, then circle the one variable responsible for releasing the storage. If the owner calls free, erase the target box and cross out every arrow that ended there. Setting the owner to null changes only its own slot. The monitor pointer is still unusable.

Now consider passing the address of monitor to a helper that selects the second sample. The helper can move that view forward while leaving the owner at the allocation base. Releasing the original base remains valid. Releasing the shifted view would give the allocator an interior address.

This distinction is especially useful when several consumers inspect different slices of one recording. Keep one base pointer, store a length alongside every slice and arrange for all consumers to finish before the owner releases the block. The number of arrows never determines the number of frees.

@@ quiz
? For `int **q` what type is `*q`?
- int
- pointer to pointer to int
* int pointer
! One dereference removes one level.

? What does `**q = 8` modify for valid writable targets?
* An integer
- The outer pointer
- The intermediate pointer
! Two arrows lead to the number.

? How far does `q+1` move in a table here?
- 4 bytes
* 8 bytes
- 1 byte
! A slot holds an int pointer.

? Does returning from a helper release its malloc block?
- Always
- When tmp is local
* No
! The allocated object has its own lifetime.

? Which expression selects a character in a string table?
* `names[1][2]`
- `names[1]`
- `&names[1]`
! Follow one string then index a byte.

? Why save the old pointer during exchange?
- It copies the entire array
* Both slots briefly share a target
- It extends a local integer lifetime
! The temporary preserves the other address.

@@ task
Memory picture. `int x=4,y=8; int *p=&x; int **q=&p; *q=&y; **q=6;` Enter x and y separated by a space.

@@ hints
- Redirect before writing.

@@ answer
= exact: 4 6

@@ solution
4 6

The last store follows p to y.

@@ task2
Exam practice. Predict the output.

@@ hints2
- Index the table first.

@@ code2
#include <stdio.h>
int main(void) {
    int a[]={2,3}, b[]={9,7};
    int *v[]={a,b}, **p=v;
    (*p)++;
    printf("%d %d\n",**(p+1),**p);
}

@@ expected2
9 3

@@ solution2
9 3

@@ task3
Read two integers from 0 to 99. Use an int pointer table. Swap slots if the first reading is larger, then increment the selected first reading. Print the two original variables in their original order.

@@ hints3
- Compare dereferenced readings.
- Leave ties in place.

@@ starter3
#include <stdio.h>
int main(void) {
    /* TODO */
    return 0;
}

@@ solution3
#include <stdio.h>
int main(void) {
    int l,r;
    if(scanf("%d%d",&l,&r)!=2) return 1;
    int *v[]={&l,&r};
    if(*v[0]>*v[1]){
        int *tmp=v[0];
        v[0]=v[1];
        v[1]=tmp;
    }
    ++*v[0];
    printf("%d %d\n",l,r);
}

@@ spec3
runner: native

@@ cases3
stdin: 8 3\n
--- stdout
8 4
====
stdin: 4 4\n
--- stdout
5 4
====
stdin: 0 7\n
--- stdout
1 7

@@ task4
Read an integer n from 0 to 80. Implement `int reserve(int **out,int n)` for a null-initialized caller slot. Reject zero with status 0 and print empty in main. Otherwise allocate n ints, fill index i with 3*i, return 1 and print the last value in main. Free the block.

@@ hints4
- Assign through out after filling.
- Handle zero before accessing the last slot.

@@ starter4
#include <stdlib.h>
#include <stdio.h>
int reserve(int **out,int n);
int main(void) {
    /* TODO */
    return 0;
}

@@ solution4
#include <stdlib.h>
#include <stdio.h>
int reserve(int **out,int n);
int main(void) {
    int *p=NULL,n;
    if(scanf("%d",&n)!=1) return 1;
    if(!reserve(&p,n)) puts("empty");
    else printf("%d\n",p[n-1]);
    free(p);
}
int reserve(int **out,int n) {
    if(!n) return 0;
    int *a=malloc((size_t)n*sizeof *a);
    if(!a) return 0;
    for(int i=0;i<n;i++) a[i]=3*i;
    *out=a;
    return 1;
}

@@ spec4
runner: valgrind

@@ cases4
stdin: 0\n
--- stdout
empty
====
stdin: 1\n
--- stdout
0
====
stdin: 80\n
--- stdout
237

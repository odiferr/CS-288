Q: Which memory is normally private to each thread's execution?
A: Its register state and stack, though addresses can still be shared.

Q: Where can threads access common dynamically allocated data?
A: Their shared process address space.

Q: What does a successful thread creation supply through its first argument?
A: A thread handle.

Q: What is the start routine's argument type?
A: A void pointer.

Q: What is the start routine's result type?
A: A void pointer.

Q: When may a new thread begin relative to the creator's next statement?
A: Before or after it.

Q: Why must an argument object stay alive through worker use?
A: Creation passes a pointer value without extending the object's lifetime.

Q: What does joining a joinable worker establish?
A: Completion and visibility of its prior writes.

Q: Which thread completion mode releases resources without joining?
A: Detached mode.

Q: Why can returning from main cut workers short?
A: It terminates the process.

Q: What makes two unsynchronized accesses a data race in C?
A: Conflicting accesses in different threads, at least one non-atomic, without happens-before ordering.

Q: Why is volatile insufficient for shared increments?
A: It supplies neither atomicity nor interthread ordering.

Q: Which thread should unlock a mutex?
A: Its owner.

Q: What is a critical section?
A: Code accessing a shared invariant under synchronization.

Q: How does a global lock acquisition order help?
A: It rules out circular wait among those ordered locks.

Q: What does a condition wait do with the associated locked mutex?
A: Atomically releases it while waiting and reacquires it before returning.

Q: Why recheck a condition predicate in a loop?
A: Wakeups can be spurious or another thread may consume the condition.

Q: What does a semaphore initialized to zero require before the first successful wait?
A: A post.

Q: How does false sharing hurt performance?
A: Independent writes contend for the same cache line.

Q: What determines time at a phase barrier?
A: The slowest participant's arrival limits progress.

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_getvalue(&s,&n);n`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_post(&s)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_wait(&s)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_trywait(&s)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_post(&s);sem_getvalue(&s,&n);n`
A: 3

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_trywait(&s);sem_getvalue(&s,&n);n`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_wait(&s);sem_wait(&s);sem_getvalue(&s,&n);n`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_wait(&s);sem_wait(&s);sem_trywait(&s)`
A: -1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sem_wait(&s);sem_post(&s);sem_getvalue(&s,&n);n`
A: 2

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; pthread_mutex_trylock(&m);pthread_mutex_unlock(&m)`
A: 0

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; pthread_mutex_lock(&m);int t=pthread_mutex_trylock(&m);pthread_mutex_unlock(&m);!!t`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; !!pthread_equal(pthread_self(),pthread_self())`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sizeof(pthread_t)`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sizeof(pthread_mutex_t)`
A: 40

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; sizeof(sem_t)`
A: 32

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Equal base work per thread? `29/4`
A: 7

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Leftover tasks? `29%4`
A: 1

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Chunks of four for 29 tasks? `sem_t s; sem_init(&s,0,2); int n; pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER; (29+4-1)/4`
A: 8

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Exclusive end of worker two with proportional cuts? `29*3/4`
A: 21

Q: On x86-64 Linux, give the final C expression as a decimal integer. Assume successful setup. Last worker width with proportional cuts? `29-29*3/4`
A: 8

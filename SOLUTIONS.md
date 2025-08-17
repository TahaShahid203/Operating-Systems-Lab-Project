# Complete Solutions for OS Learning Platform

## Level 1: Environment Setup & Basic Compilation

**Solution for main.c:**
```c
#include <stdio.h>

int main() {
    printf("Hello, Operating Systems Lab!\n");
    return 0;
}
```

**Explanation:**
- `#include <stdio.h>` provides access to printf() function
- `main()` function is the entry point of every C program
- `printf()` outputs the required message
- `return 0` indicates successful program execution

---

## Level 2: Multi-file Projects & Makefiles

**Solution for main.c:**
```c
#include <stdio.h>
#include "functions.h"

int main() {
    printf("Multi-file project demonstration\n");
    
    // Call functions from other files
    greet_user();
    int result = add_numbers(15, 25);
    printf("Addition result: %d\n", result);
    
    return 0;
}
```

**Solution for functions.h:**
```c
#ifndef FUNCTIONS_H
#define FUNCTIONS_H

// Function declarations
void greet_user(void);
int add_numbers(int a, int b);

#endif
```

**Solution for functions.c:**
```c
#include <stdio.h>
#include "functions.h"

void greet_user(void) {
    printf("Welcome to the Operating Systems Lab!\n");
}

int add_numbers(int a, int b) {
    return a + b;
}
```

**Solution for Makefile:**
```makefile
CC=gcc
CFLAGS=-Wall -g

main: main.o functions.o
	$(CC) $(CFLAGS) -o main main.o functions.o

main.o: main.c functions.h
	$(CC) $(CFLAGS) -c main.c

functions.o: functions.c functions.h
	$(CC) $(CFLAGS) -c functions.c

clean:
	rm -f *.o main

.PHONY: clean
```

**Explanation:**
- Header guards prevent multiple inclusions
- Makefile automates compilation process
- Separate compilation allows modular development
- Dependencies ensure proper rebuild when files change

---

## Level 3: Process Creation with fork()

**Solution for main.c:**
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
#include <stdlib.h>

int main() {
    pid_t pid;
    int status;
    
    printf("Before fork() - Original process PID: %d\n", getpid());
    
    pid = fork();
    
    if (pid == -1) {
        // Fork failed
        perror("fork() failed");
        exit(1);
    }
    else if (pid == 0) {
        // Child process
        printf("Child process: PID = %d, Parent PID = %d\n", 
               getpid(), getppid());
        printf("Child: Executing child-specific code\n");
        sleep(2); // Simulate some work
        printf("Child: Finishing execution\n");
        exit(0);
    }
    else {
        // Parent process
        printf("Parent process: PID = %d, Child PID = %d\n", 
               getpid(), pid);
        printf("Parent: Waiting for child to complete...\n");
        
        wait(&status);
        
        printf("Parent: Child completed with status %d\n", status);
        printf("Parent: Continuing execution\n");
    }
    
    return 0;
}
```

**Explanation:**
- `fork()` creates an identical copy of the process
- Return value determines which process you're in
- `getpid()` returns current process ID
- `getppid()` returns parent process ID
- `wait()` makes parent wait for child completion

---

## Level 4: Process Execution with exec()

**Solution for main.c:**
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
#include <stdlib.h>

int main() {
    pid_t pid;
    int status;
    
    printf("Parent: Starting demonstration of exec() functions\n");
    printf("Parent: Current PID = %d\n", getpid());
    
    // First example: using execl() to run 'ls'
    pid = fork();
    if (pid == 0) {
        printf("Child 1: About to exec 'ls -l'\n");
        printf("Child 1: My PID = %d\n", getpid());
        
        execl("/bin/ls", "ls", "-l", NULL);
        
        // This line should never execute if exec() succeeds
        printf("ERROR: exec() failed!\n");
        exit(1);
    }
    else if (pid > 0) {
        wait(&status);
        printf("Parent: Child 1 completed\n\n");
    }
    
    // Second example: using execlp() to run 'date'
    pid = fork();
    if (pid == 0) {
        printf("Child 2: About to exec 'date'\n");
        printf("Child 2: My PID = %d\n", getpid());
        
        execlp("date", "date", NULL);
        
        // This line should never execute if exec() succeeds
        printf("ERROR: exec() failed!\n");
        exit(1);
    }
    else if (pid > 0) {
        wait(&status);
        printf("Parent: Child 2 completed\n\n");
    }
    
    // Third example: using execl() to run 'ps'
    pid = fork();
    if (pid == 0) {
        printf("Child 3: About to exec 'ps'\n");
        printf("Child 3: My PID = %d\n", getpid());
        
        execl("/bin/ps", "ps", "aux", NULL);
        
        printf("ERROR: exec() failed!\n");
        exit(1);
    }
    else if (pid > 0) {
        wait(&status);
        printf("Parent: Child 3 completed\n");
    }
    
    printf("Parent: All demonstrations completed\n");
    return 0;
}
```

**Explanation:**
- `fork()` creates child processes
- `exec()` replaces process image with new program
- `execl()` takes arguments as separate parameters
- `execlp()` searches PATH for executable
- Process PID remains same after exec()
- Code after exec() only runs if exec() fails

---

## Level 5: Inter-Process Communication - Pipes

**Solution for main.c:**
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>
#include <stdlib.h>

int main() {
    int pipefd[2];
    pid_t pid;
    char write_msg[] = "Hello from parent process!";
    char read_msg[100];
    ssize_t bytes_read;
    
    printf("Demonstrating pipe communication between processes\n");
    
    // Create pipe
    if (pipe(pipefd) == -1) {
        perror("pipe() failed");
        exit(1);
    }
    
    printf("Pipe created: read_fd = %d, write_fd = %d\n", 
           pipefd[0], pipefd[1]);
    
    pid = fork();
    
    if (pid == -1) {
        perror("fork() failed");
        exit(1);
    }
    else if (pid == 0) {
        // Child process - Reader
        printf("Child: Closing write end of pipe\n");
        close(pipefd[1]); // Close write end
        
        printf("Child: Reading from pipe...\n");
        bytes_read = read(pipefd[0], read_msg, sizeof(read_msg) - 1);
        
        if (bytes_read > 0) {
            read_msg[bytes_read] = '\0'; // Null terminate
            printf("Child: Received message: '%s'\n", read_msg);
        }
        
        printf("Child: Closing read end of pipe\n");
        close(pipefd[0]); // Close read end
        
        printf("Child: Sending response through separate mechanism\n");
        exit(0);
    }
    else {
        // Parent process - Writer
        printf("Parent: Closing read end of pipe\n");
        close(pipefd[0]); // Close read end
        
        printf("Parent: Writing to pipe: '%s'\n", write_msg);
        write(pipefd[1], write_msg, strlen(write_msg));
        
        printf("Parent: Closing write end of pipe\n");
        close(pipefd[1]); // Close write end
        
        printf("Parent: Waiting for child to complete\n");
        wait(NULL);
        
        printf("Parent: Communication completed successfully\n");
    }
    
    return 0;
}
```

**Advanced Pipe Example (Bidirectional Communication):**
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>
#include <stdlib.h>

int main() {
    int pipe1[2], pipe2[2]; // Two pipes for bidirectional communication
    pid_t pid;
    char parent_msg[] = "Data from parent";
    char child_msg[] = "Response from child";
    char buffer[100];
    
    // Create two pipes
    if (pipe(pipe1) == -1 || pipe(pipe2) == -1) {
        perror("pipe() failed");
        exit(1);
    }
    
    pid = fork();
    
    if (pid == 0) {
        // Child process
        close(pipe1[1]); // Close write end of pipe1
        close(pipe2[0]); // Close read end of pipe2
        
        // Read from parent
        read(pipe1[0], buffer, sizeof(buffer));
        printf("Child received: %s\n", buffer);
        
        // Send response to parent
        write(pipe2[1], child_msg, strlen(child_msg) + 1);
        
        close(pipe1[0]);
        close(pipe2[1]);
        exit(0);
    }
    else {
        // Parent process
        close(pipe1[0]); // Close read end of pipe1
        close(pipe2[1]); // Close write end of pipe2
        
        // Send to child
        write(pipe1[1], parent_msg, strlen(parent_msg) + 1);
        
        // Read response from child
        read(pipe2[0], buffer, sizeof(buffer));
        printf("Parent received: %s\n", buffer);
        
        close(pipe1[1]);
        close(pipe2[0]);
        wait(NULL);
    }
    
    return 0;
}
```

**Explanation:**
- `pipe()` creates file descriptor pair for communication
- `pipefd[0]` is read end, `pipefd[1]` is write end
- Always close unused ends to prevent blocking
- Data flows unidirectionally through each pipe
- Use multiple pipes for bidirectional communication
- `read()` and `write()` transfer data through pipes

---

## Key Concepts Summary

### Level 1: Basic C Programming
- Header files and function declarations
- Program structure and compilation
- Return values and exit codes

### Level 2: Project Organization
- Multi-file projects and modular design
- Header guards and separate compilation
- Makefiles and build automation

### Level 3: Process Creation
- `fork()` system call and process duplication
- Process IDs and parent-child relationships
- Process synchronization with `wait()`

### Level 4: Process Execution
- `exec()` family functions and process replacement
- Difference between fork+exec and direct execution
- Process image replacement and memory management

### Level 5: Inter-Process Communication
- Pipe creation and file descriptors
- Unidirectional and bidirectional communication
- Proper resource management and cleanup

These solutions demonstrate fundamental operating systems concepts and provide working examples for each level of the learning platform.
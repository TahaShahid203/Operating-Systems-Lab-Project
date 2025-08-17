import { db } from './db.js';
import { levels } from '../shared/schema.js';

const levelData = [
  {
    number: 1,
    title: 'Environment Setup & Basic Compilation',
    description: 'Learn the basics of C programming and compilation in a Unix environment.',
    objectives: [
      'Write a simple "Hello World" program in C',
      'Understand the compilation process with gcc',
      'Learn about header files and the main function',
      'Practice using printf() for output'
    ],
    templateCode: `// Level 1: Environment Setup & Basic Compilation
// 
// Your task: Create a simple "Hello World" program
// 
// Instructions:
// 1. Include the necessary header file for printf()
// 2. Write a main function that returns an integer
// 3. Use printf() to display "Hello, Operating Systems Lab!"
// 4. Make sure your program returns 0 to indicate success
//
// Hint: You'll need #include <stdio.h> and printf() function

`,
    isUnlocked: true,
    maxPoints: 100
  },
  {
    number: 2,
    title: 'Multi-file Projects & Makefiles',
    description: 'Learn to organize code into multiple files and automate builds with Makefiles.',
    objectives: [
      'Create a multi-file C project',
      'Write header files with function declarations',
      'Implement functions in separate source files',
      'Create a Makefile for automated compilation'
    ],
    templateCode: `// Level 2: Multi-file Projects & Makefiles
//
// Your task: Create a multi-file C project with header files and Makefiles
//
// Instructions:
// 1. Create a main.c file with a main function
// 2. Create a functions.h header file with function declarations  
// 3. Create additional .c files with function implementations
// 4. Write a Makefile to automate the build process
//
// Files you should create:
// - main.c: Contains the main function
// - functions.h: Contains function declarations
// - functions.c: Contains function implementations
// - Makefile: Contains build rules
//
// Hint: Use #include "functions.h" to include your header file

`,
    isUnlocked: false,
    maxPoints: 150
  },
  {
    number: 3,
    title: 'Process Creation with fork()',
    description: 'Understand how to create processes using the fork() system call.',
    objectives: [
      'Use fork() to create child processes',
      'Understand process IDs and parent-child relationships',
      'Handle fork() return values correctly',
      'Synchronize processes with wait()'
    ],
    templateCode: `// Level 3: Process Creation with fork()
//
// Your task: Learn how to create processes using fork()
//
// Instructions:
// 1. Include necessary headers: stdio.h, unistd.h, sys/wait.h
// 2. Declare a variable of type pid_t to store the process ID
// 3. Use fork() to create a child process
// 4. Check the return value of fork():
//    - If 0: you're in the child process
//    - If positive: you're in the parent process (value is child's PID)
//    - If negative: fork() failed
// 5. Print different messages from parent and child processes
// 6. Use getpid() to display the process IDs
// 7. Make the parent wait for the child using wait()
//
// Key concepts:
// - fork() creates an exact copy of the current process
// - Both processes continue execution from the fork() point
// - Parent receives child's PID, child receives 0

`,
    isUnlocked: false,
    maxPoints: 200
  },
  {
    number: 4,
    title: 'Process Execution with exec()',
    description: 'Learn how to replace process images using the exec() family of functions.',
    objectives: [
      'Use exec() functions to run new programs',
      'Understand the difference between fork() and exec()',
      'Practice with different exec() variants',
      'Combine fork() and exec() for process management'
    ],
    templateCode: `// Level 4: Process Execution with exec()
//
// Your task: Learn how to replace processes using exec() family functions
//
// Instructions:
// 1. Include necessary headers: stdio.h, unistd.h, sys/wait.h
// 2. Create a child process using fork()
// 3. In the child process, use one of the exec() functions to run a new program
// 4. Try using execl() to run system commands like "ls", "ps", or "date"
// 5. Make the parent process wait for the child to complete
//
// Available exec() functions:
// - execl(path, arg0, arg1, ..., NULL) - Execute with argument list
// - execv(path, argv[]) - Execute with argument vector
// - execlp(file, arg0, ..., NULL) - Search PATH for executable
// - execvp(file, argv[]) - Search PATH with argument vector
//
// Key concepts:
// - exec() replaces the current process image with a new program
// - The PID remains the same, but the memory content changes
// - If exec() succeeds, it never returns to the calling program
// - Combine fork() + exec() to run new programs without replacing parent

`,
    isUnlocked: false,
    maxPoints: 250
  },
  {
    number: 5,
    title: 'Inter-Process Communication - Pipes',
    description: 'Learn how processes communicate with each other using pipes.',
    objectives: [
      'Create pipes for inter-process communication',
      'Use read() and write() system calls',
      'Understand pipe file descriptors',
      'Implement bidirectional communication'
    ],
    templateCode: `// Level 5: Inter-Process Communication - Pipes
//
// Your task: Learn how processes communicate using pipes
//
// Instructions:
// 1. Include necessary headers: stdio.h, unistd.h, sys/wait.h, string.h
// 2. Create a pipe using pipe() function - it creates two file descriptors
//    - pipefd[0] for reading
//    - pipefd[1] for writing
// 3. Create a child process using fork()
// 4. Set up communication:
//    - Parent process: close read end, write data, close write end
//    - Child process: close write end, read data, close read end
// 5. Use read() and write() system calls for data transfer
// 6. Make parent wait for child to complete
//
// Key concepts:
// - Pipes provide unidirectional communication
// - Data written to write end can be read from read end
// - Always close unused pipe ends to prevent blocking
// - Pipes work like a FIFO (First In, First Out) buffer
//
// Function signatures:
// int pipe(int pipefd[2]);
// ssize_t read(int fd, void *buf, size_t count);
// ssize_t write(int fd, const void *buf, size_t count);

`,
    isUnlocked: false,
    maxPoints: 300
  }
];

export async function generateLevels() {
  try {
    for (const levelInfo of levelData) {
      await db.insert(levels).values({
        number: levelInfo.number,
        title: levelInfo.title,
        description: levelInfo.description,
        objectives: levelInfo.objectives,
        templateCode: levelInfo.templateCode,
        isUnlocked: levelInfo.isUnlocked,
        maxPoints: levelInfo.maxPoints
      });
    }
    console.log('Successfully generated all levels');
  } catch (error) {
    console.error('Error generating levels:', error);
    throw error;
  }
}
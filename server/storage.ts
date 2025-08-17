import { type User, type InsertUser, type Level, type InsertLevel, type UserProgress, type InsertUserProgress, type CodeSubmission, type InsertCodeSubmission, type Exercise } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Level methods
  getAllLevels(): Promise<Level[]>;
  getLevel(id: string): Promise<Level | undefined>;
  getLevelByNumber(number: number): Promise<Level | undefined>;
  createLevel(level: InsertLevel): Promise<Level>;

  // User progress methods
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressForLevel(userId: string, levelId: string): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, levelId: string, progress: Partial<UserProgress>): Promise<UserProgress>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  clearAllProgress(): Promise<void>;

  // Code submission methods
  getCodeSubmissions(userId: string, levelId: string): Promise<CodeSubmission[]>;
  createCodeSubmission(submission: InsertCodeSubmission): Promise<CodeSubmission>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private levels: Map<string, Level>;
  private userProgress: Map<string, UserProgress>;
  private codeSubmissions: Map<string, CodeSubmission>;

  constructor() {
    this.users = new Map();
    this.levels = new Map();
    this.userProgress = new Map();
    this.codeSubmissions = new Map();
    this.initializeLevels();
  }

  private initializeLevels() {
    const levelsData: InsertLevel[] = [
      {
        number: 1,
        title: "Environment Setup & Basic Compilation",
        description: "Introduction to Linux environment and GCC compiler",
        concept: "Understanding compilation process, GCC flags, and basic C programming",
        objectives: [
          "Write and compile a 'Hello World' program",
          "Understand compilation flags (-o, -c, -Wall, -Werror)",
          "Learn about object files and executables"
        ],
        exercises: [
          {
            number: 1,
            title: "Compile and run hello.c",
            description: "Create a simple Hello World program and compile it with different output names",
            expectedOutput: "Hello, Operating Systems Lab!"
          },
          {
            number: 2,
            title: "Work with compilation warnings",
            description: "Create compilation warnings and convert them to errors using flags",
            expectedOutput: "Compilation completed with warnings converted to errors"
          },
          {
            number: 3,
            title: "Generate object files",
            description: "Generate object files and understand the linking process",
            expectedOutput: "Object file created and linked successfully"
          }
        ],
        codeTemplate: `// Level 1: Environment Setup & Basic Compilation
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
        isUnlocked: true
      },
      {
        number: 2,
        title: "Multi-file Projects & Makefiles",
        description: "Project organization and build automation",
        concept: "Understanding project structure, header files, and build automation with Makefiles",
        objectives: [
          "Organize code into multiple files (.c, .h)",
          "Create and use Makefiles",
          "Understand dependencies and targets"
        ],
        exercises: [
          {
            number: 1,
            title: "Create multi-file project",
            description: "Create a project with main.c, functions.h, and multiple .c files",
            expectedOutput: "Multi-file project compiled successfully"
          },
          {
            number: 2,
            title: "Write a Makefile",
            description: "Write a Makefile with variables and multiple targets",
            expectedOutput: "Makefile executed successfully with multiple targets"
          },
          {
            number: 3,
            title: "Implement clean and all targets",
            description: "Add clean and all targets to your Makefile",
            expectedOutput: "All targets working correctly, clean removes object files"
          }
        ],
        codeTemplate: `// Level 2: Multi-file Projects & Makefiles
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
        isUnlocked: false
      },
      {
        number: 3,
        title: "Process Creation with fork()",
        description: "Understanding process creation and PID management",
        concept: "Master fork() system call, parent-child relationships, and process ID management",
        objectives: [
          "Master fork() system call behavior",
          "Understand parent-child process relationships",
          "Learn process ID management"
        ],
        exercises: [
          {
            number: 1,
            title: "Create parent-child processes",
            description: "Create processes and identify parent vs child",
            expectedOutput: "Parent PID: [pid], Child PID: [pid]"
          },
          {
            number: 2,
            title: "Build a process tree",
            description: "Build a process tree with multiple fork() calls",
            expectedOutput: "Process tree with multiple levels created"
          },
          {
            number: 3,
            title: "Implement process counting",
            description: "Implement process counting and PID tracking",
            expectedOutput: "Process count and PID tracking implemented correctly"
          }
        ],
        codeTemplate: `// Level 3: Process Creation with fork()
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
        isUnlocked: false
      },
      {
        number: 4,
        title: "Process Execution with exec()",
        description: "Process replacement and program execution",
        concept: "Understanding exec() family functions and combining fork() with exec()",
        objectives: [
          "Use exec() family functions",
          "Combine fork() and exec() for new program execution",
          "Handle command-line arguments"
        ],
        exercises: [
          {
            number: 1,
            title: "Replace child process",
            description: "Replace child process with new program using exec()",
            expectedOutput: "Child process replaced with new program"
          },
          {
            number: 2,
            title: "Pass command-line arguments",
            description: "Pass command-line arguments between processes",
            expectedOutput: "Arguments passed successfully between processes"
          },
          {
            number: 3,
            title: "Create simple shell",
            description: "Create a simple shell that executes commands",
            expectedOutput: "Simple shell executing commands correctly"
          }
        ],
        codeTemplate: `// Level 4: Process Execution with exec()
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
        isUnlocked: false
      },
      {
        number: 5,
        title: "Inter-Process Communication - Pipes",
        description: "Process communication using pipes",
        concept: "Understanding anonymous pipes for process communication",
        objectives: [
          "Create and use anonymous pipes",
          "Implement bidirectional communication",
          "Handle pipe synchronization"
        ],
        exercises: [
          {
            number: 1,
            title: "Send data parent to child",
            description: "Send data from parent to child process using pipes",
            expectedOutput: "Data transmitted successfully from parent to child"
          },
          {
            number: 2,
            title: "Create process pipeline",
            description: "Create a pipeline of processes",
            expectedOutput: "Process pipeline created and working"
          },
          {
            number: 3,
            title: "Handle pipe errors",
            description: "Implement error handling for pipe operations",
            expectedOutput: "Error handling implemented for all pipe operations"
          }
        ],
        codeTemplate: `// Level 5: Inter-Process Communication - Pipes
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
        isUnlocked: false
      }
    ];

    levelsData.forEach(levelData => {
      const level: Level = {
        id: randomUUID(),
        ...levelData,
        createdAt: new Date()
      } as Level;
      this.levels.set(level.id, level);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllLevels(): Promise<Level[]> {
    return Array.from(this.levels.values()).sort((a, b) => a.number - b.number);
  }

  async getLevel(id: string): Promise<Level | undefined> {
    return this.levels.get(id);
  }

  async getLevelByNumber(number: number): Promise<Level | undefined> {
    return Array.from(this.levels.values()).find(level => level.number === number);
  }

  async createLevel(insertLevel: InsertLevel): Promise<Level> {
    const id = randomUUID();
    const level: Level = {
      id,
      ...insertLevel,
      createdAt: new Date()
    } as Level;
    this.levels.set(id, level);
    return level;
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(
      progress => progress.userId === userId
    );
  }

  async getUserProgressForLevel(userId: string, levelId: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(
      progress => progress.userId === userId && progress.levelId === levelId
    );
  }

  async updateUserProgress(userId: string, levelId: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const existing = await this.getUserProgressForLevel(userId, levelId);
    if (existing) {
      const updated = { ...existing, ...updates, lastAccessed: new Date() };
      this.userProgress.set(existing.id, updated);
      return updated;
    } else {
      const newProgress: UserProgress = {
        id: randomUUID(),
        userId,
        levelId,
        isCompleted: updates.isCompleted || false,
        currentExercise: updates.currentExercise || 0,
        completedExercises: updates.completedExercises || [],
        code: updates.code || null,
        timeSpent: updates.timeSpent || 0,
        lastAccessed: new Date(),
        createdAt: new Date()
      };
      this.userProgress.set(newProgress.id, newProgress);
      return newProgress;
    }
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = randomUUID();
    const progress: UserProgress = {
      id,
      ...insertProgress,
      lastAccessed: new Date(),
      createdAt: new Date()
    } as UserProgress;
    this.userProgress.set(id, progress);
    return progress;
  }

  async getCodeSubmissions(userId: string, levelId: string): Promise<CodeSubmission[]> {
    return Array.from(this.codeSubmissions.values()).filter(
      submission => submission.userId === userId && submission.levelId === levelId
    );
  }

  async clearAllProgress(): Promise<void> {
    this.userProgress.clear();
  }

  async createCodeSubmission(insertSubmission: InsertCodeSubmission): Promise<CodeSubmission> {
    const id = randomUUID();
    const submission: CodeSubmission = {
      id,
      userId: insertSubmission.userId,
      levelId: insertSubmission.levelId,
      exerciseNumber: insertSubmission.exerciseNumber,
      code: insertSubmission.code,
      output: insertSubmission.output || null,
      isCorrect: insertSubmission.isCorrect || false,
      compilationErrors: insertSubmission.compilationErrors || null,
      createdAt: new Date()
    };
    this.codeSubmissions.set(id, submission);
    return submission;
  }
}

export const storage = new MemStorage();

export function simulateCompilation(code: string, files?: Record<string, string>, level?: any) {
  console.log('🔧 COMPILER SIMULATING:', {
    codeLength: code?.length || 0,
    hasFiles: !!files,
    levelNumber: level?.number
  });

  // Basic syntax checking
  if (!code || code.trim().length === 0) {
    return {
      success: false,
      error: 'No code provided',
      output: ''
    };
  }

  // Check for basic C syntax errors
  if (!code.includes('#include') && level?.number > 0) {
    return {
      success: false,
      error: 'Missing #include directive',
      output: ''
    };
  }

  if (!code.includes('main') && !code.includes('functions.')) {
    return {
      success: false,
      error: 'Missing main function',
      output: ''
    };
  }

  // Simulate different outputs based on level and code content
  let output = '';
  
  switch (level?.number) {
    case 1:
      if (code.includes('printf("Hello, Operating Systems Lab!"')) {
        output = 'Hello, Operating Systems Lab!';
      } else if (code.includes('printf(')) {
        const printfMatch = code.match(/printf\s*\(\s*"([^"]+)"/);
        output = printfMatch ? printfMatch[1] : 'Hello, World!';
      } else {
        output = 'Program executed successfully';
      }
      break;

    case 2:
      if (files && Object.keys(files).length > 1) {
        output = `Multi-file project demonstration
Welcome to the Operating Systems Lab!
Addition result: 40`;
      } else {
        output = 'Build successful with multiple files';
      }
      break;

    case 3:
      if (code.includes('fork()') && code.includes('getpid()')) {
        const parentPid = Math.floor(Math.random() * 9000) + 1000;
        const childPid = parentPid + 1;
        output = `Before fork() - Original process PID: ${parentPid}
Parent process: PID = ${parentPid}, Child PID = ${childPid}
Parent: Waiting for child to complete...
Child process: PID = ${childPid}, Parent PID = ${parentPid}
Child: Executing child-specific code
Child: Finishing execution
Parent: Child completed with status 0
Parent: Continuing execution`;
      } else {
        output = 'Process creation demonstration';
      }
      break;

    case 4:
      if (code.includes('exec') && code.includes('fork()')) {
        const parentPid = Math.floor(Math.random() * 9000) + 1000;
        const childPid = parentPid + 1;
        output = `Parent: Starting demonstration of exec() functions
Parent: Current PID = ${parentPid}
Child 1: About to exec 'ls -l'
Child 1: My PID = ${childPid}
total 12
-rwxr-xr-x 1 user user 8760 Aug 17 08:30 program
-rw-r--r-- 1 user user  156 Aug 17 08:30 main.c
Parent: Child 1 completed

Child 2: About to exec 'date'
Child 2: My PID = ${childPid + 1}
Sat Aug 17 08:30:15 UTC 2024
Parent: Child 2 completed

Parent: All demonstrations completed`;
      } else {
        output = 'Process execution demonstration';
      }
      break;

    case 5:
      if (code.includes('pipe(') && code.includes('read(') && code.includes('write(')) {
        const parentPid = Math.floor(Math.random() * 9000) + 1000;
        const childPid = parentPid + 1;
        output = `Demonstrating pipe communication between processes
Pipe created: read_fd = 3, write_fd = 4
Parent: Closing read end of pipe
Parent: Writing to pipe: 'Hello from parent process!'
Parent: Closing write end of pipe
Parent: Waiting for child to complete
Child: Closing write end of pipe
Child: Reading from pipe...
Child: Received message: 'Hello from parent process!'
Child: Closing read end of pipe
Child: Sending response through separate mechanism
Parent: Communication completed successfully`;
      } else {
        output = 'Inter-process communication demonstration';
      }
      break;

    default:
      output = 'Program executed successfully';
  }

  return {
    success: true,
    output,
    error: null,
    levelCompleted: false
  };
}
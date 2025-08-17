import { useState, useEffect, useRef, useMemo } from "react";

interface TerminalProps {
  levelNumber: number;
  output: string;
  onCommand?: (command: string) => void;
}

interface TerminalLine {
  id: string;
  type: 'command' | 'output' | 'system' | 'error';
  content: string;
  timestamp: Date;
}

interface CommandHistory {
  command: string;
  timestamp: Date;
  success: boolean;
}

export default function AdvancedTerminal({ levelNumber, output, onCommand }: TerminalProps) {
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [commandHistory, setCommandHistory] = useState<CommandHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentPath, setCurrentPath] = useState(`~/level${levelNumber}`);
  const [isMultiLineMode, setIsMultiLineMode] = useState(false);
  const [multiLineInput, setMultiLineInput] = useState('');
  const [terminalTheme, setTerminalTheme] = useState<'classic' | 'modern' | 'matrix'>('classic');
  
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const lineIdCounter = useRef(0);

  // Enhanced command suggestions with level-specific commands
  const commandSuggestions = useMemo(() => {
    const baseCommands = [
      'ls', 'ls -la', 'ls -l', 'pwd', 'clear', 'help', 'whoami', 'date',
      'ps', 'ps aux', 'history', 'cd ..', 'cd ~'
    ];
    
    const cCommands = [
      'gcc --help', 'gcc -Wall', 'gcc -o program', 'make', 'make clean'
    ];
    
    const levelSpecificCommands = levelNumber >= 3 ? [
      './program', './main', 'gdb', 'valgrind'
    ] : ['./program', './main'];

    return [...baseCommands, ...cCommands, ...levelSpecificCommands];
  }, [levelNumber]);

  // Initialize terminal with welcome message
  useEffect(() => {
    const welcomeLines: TerminalLine[] = [
      {
        id: `${++lineIdCounter.current}`,
        type: 'system',
        content: `Welcome to Advanced OS Lab Terminal - Level ${levelNumber}`,
        timestamp: new Date()
      },
      {
        id: `${++lineIdCounter.current}`,
        type: 'system',
        content: `Type 'help' for available commands, 'theme' to change appearance`,
        timestamp: new Date()
      },
      {
        id: `${++lineIdCounter.current}`,
        type: 'system',
        content: `Use Tab for auto-completion, Ctrl+L to clear, Ctrl+C to cancel`,
        timestamp: new Date()
      }
    ];
    setLines(welcomeLines);
  }, [levelNumber]);

  // Handle external output from CodeEditor
  useEffect(() => {
    if (output && output.trim()) {
      const outputLines = output.split('\n').filter(line => line.trim());
      const newLines: TerminalLine[] = outputLines.map(line => ({
        id: `${++lineIdCounter.current}`,
        type: line.includes('$') ? 'command' : 'output',
        content: line,
        timestamp: new Date()
      }));
      
      setLines(prev => [...prev, ...newLines]);
    }
  }, [output]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input when terminal is clicked
  useEffect(() => {
    const handleClick = () => inputRef.current?.focus();
    const terminal = terminalRef.current;
    if (terminal) {
      terminal.addEventListener('click', handleClick);
      return () => terminal.removeEventListener('click', handleClick);
    }
  }, []);

  const addLine = (type: TerminalLine['type'], content: string) => {
    const newLine: TerminalLine = {
      id: `${++lineIdCounter.current}`,
      type,
      content,
      timestamp: new Date()
    };
    setLines(prev => [...prev, newLine]);
  };

  const getAutoCompletion = (partial: string): string[] => {
    return commandSuggestions.filter(cmd => 
      cmd.toLowerCase().startsWith(partial.toLowerCase())
    );
  };

  const executeBuiltinCommand = (command: string): string | null => {
    const [cmd, ...args] = command.trim().split(/\s+/);
    
    switch (cmd.toLowerCase()) {
      case 'ls':
        return generateFileList(args);
      case 'pwd':
        return `/home/student/level${levelNumber}`;
      case 'clear':
        setLines([]);
        return null;
      case 'whoami':
        return 'student';
      case 'date':
        return new Date().toString();
      case 'ps':
        return generateProcessList(args.includes('aux'));
      case 'history':
        return commandHistory.map((h, i) => `${i + 1}  ${h.command}`).join('\n');
      case 'help':
        return generateHelpText();
      case 'theme':
        return handleThemeCommand(args[0]);
      case 'cd':
        return handleCdCommand(args[0]);
      case 'echo':
        return args.join(' ');
      case 'cat':
        return handleCatCommand(args[0]);
      default:
        return null; // Not a builtin command
    }
  };

  const generateFileList = (args: string[]): string => {
    const files = ['main.c'];
    if (levelNumber >= 2) {
      files.push('functions.h', 'functions.c', 'Makefile');
    }
    if (levelNumber >= 3) {
      files.push('fork_example.c', 'processes.txt');
    }
    if (levelNumber >= 4) {
      files.push('exec_example.c', 'scheduler.c');
    }
    if (levelNumber >= 5) {
      files.push('pipe_example.c', 'ipc_demo.c');
    }

    const showDetails = args.includes('-l') || args.includes('-la');
    const showHidden = args.includes('-a') || args.includes('-la');

    if (showHidden) {
      files.unshift('.', '..', '.vscode', '.gitignore');
    }

    if (showDetails) {
      const now = new Date().toLocaleDateString();
      return files.map(file => {
        const size = Math.floor(Math.random() * 2000 + 500);
        const perms = file.startsWith('.') ? 'drwxr-xr-x' : '-rw-r--r--';
        return `${perms} 1 student student ${size.toString().padStart(6)} ${now} ${file}`;
      }).join('\n');
    }

    return files.join('  ');
  };

  const generateProcessList = (detailed: boolean): string => {
    const processes = [
      { pid: 1234, cpu: 0.1, mem: 0.2, cmd: 'bash' },
      { pid: 1235, cpu: 0.0, mem: 0.1, cmd: 'ps aux' },
      { pid: 1236, cpu: 2.5, mem: 1.5, cmd: './program' }
    ];

    if (detailed) {
      const header = 'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND';
      const lines = processes.map(p => 
        `student   ${p.pid}  ${p.cpu.toFixed(1)}  ${p.mem.toFixed(1)}   4532  2048 pts/0    S+   12:00   0:00 ${p.cmd}`
      );
      return [header, ...lines].join('\n');
    }

    return processes.map(p => `${p.pid.toString().padStart(6)} ${p.cmd}`).join('\n');
  };

  const generateHelpText = (): string => {
    return `Available Commands:

File Operations:
  ls [-la]               List files and directories
  cat <file>             Display file contents
  pwd                    Print working directory

Compilation & Execution:
  gcc [options] file.c   Compile C programs
  make [target]          Build using Makefile
  ./program              Run compiled program

Process Management:
  ps [aux]               List running processes
  jobs                   Show active jobs

Terminal Control:
  clear                  Clear terminal screen
  history                Show command history
  theme [classic|modern|matrix]  Change terminal theme
  help                   Show this help message

Navigation:
  cd <dir>               Change directory

Keyboard Shortcuts:
  Tab                    Auto-complete commands
  ↑/↓                    Navigate command history
  Ctrl+L                 Clear screen
  Ctrl+C                 Cancel current operation`;
  };

  const handleThemeCommand = (theme?: string): string => {
    if (!theme) {
      return `Current theme: ${terminalTheme}\nAvailable themes: classic, modern, matrix`;
    }
    
    if (['classic', 'modern', 'matrix'].includes(theme)) {
      setTerminalTheme(theme as typeof terminalTheme);
      return `Theme changed to: ${theme}`;
    }
    
    return `Invalid theme: ${theme}\nAvailable themes: classic, modern, matrix`;
  };

  const handleCdCommand = (dir?: string): string => {
    if (!dir || dir === '~') {
      setCurrentPath('~');
      return '';
    }
    
    if (dir === '..') {
      setCurrentPath(currentPath.includes('/') ? currentPath.split('/').slice(0, -1).join('/') || '~' : '~');
      return '';
    }
    
    // Simulate directory existence check
    const validDirs = ['level1', 'level2', 'level3', 'level4', 'level5', 'docs', 'examples'];
    if (validDirs.includes(dir)) {
      setCurrentPath(`~/${dir}`);
      return '';
    }
    
    return `cd: ${dir}: No such file or directory`;
  };

  const handleCatCommand = (file?: string): string => {
    if (!file) {
      return 'cat: missing file argument';
    }
    
    // Simulate file contents based on level
    const fileContents: Record<string, string> = {
      'main.c': `#include <stdio.h>\n\nint main() {\n    printf("Hello, OS Lab!\\n");\n    return 0;\n}`,
      'functions.h': `#ifndef FUNCTIONS_H\n#define FUNCTIONS_H\n\nvoid greet_user();\nint add_numbers(int a, int b);\n\n#endif`,
      'Makefile': `CC=gcc\nCFLAGS=-Wall -Werror\n\nall: main\n\nmain: main.c functions.c\n\t$(CC) $(CFLAGS) -o main main.c functions.c\n\nclean:\n\trm -f main *.o`,
      'README.md': `# OS Lab Level ${levelNumber}\n\nThis level focuses on ${levelNumber === 1 ? 'basic compilation' : levelNumber === 2 ? 'multi-file projects' : 'advanced concepts'}.\n\nFollow the instructions and complete the exercises.`
    };
    
    return fileContents[file] || `cat: ${file}: No such file or directory`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (input.trim()) {
        executeCommand(input.trim());
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      handleTabCompletion();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      navigateHistory('up');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      navigateHistory('down');
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      addLine('system', '^C');
      setInput('');
      setIsMultiLineMode(false);
      setMultiLineInput('');
    }
  };

  const handleTabCompletion = () => {
    const completions = getAutoCompletion(input);
    if (completions.length === 1) {
      setInput(completions[0]);
    } else if (completions.length > 1) {
      addLine('system', completions.join('  '));
    }
  };

  const navigateHistory = (direction: 'up' | 'down') => {
    if (commandHistory.length === 0) return;
    
    let newIndex = historyIndex;
    if (direction === 'up') {
      newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
    } else {
      newIndex = historyIndex === -1 ? -1 : historyIndex + 1;
      if (newIndex >= commandHistory.length) newIndex = -1;
    }
    
    setHistoryIndex(newIndex);
    setInput(newIndex === -1 ? '' : commandHistory[newIndex].command);
  };

  const executeCommand = (command: string) => {
    // Add command to display
    addLine('command', `student@oslab:${currentPath}$ ${command}`);
    
    // Add to history
    const historyEntry: CommandHistory = {
      command,
      timestamp: new Date(),
      success: true
    };
    setCommandHistory(prev => [...prev, historyEntry]);
    setHistoryIndex(-1);
    
    // Check if it's a builtin command
    const builtinResult = executeBuiltinCommand(command);
    
    if (builtinResult !== null) {
      if (builtinResult) {
        addLine('output', builtinResult);
      }
    } else {
      // Handle commands that need to be processed by CodeEditor
      if (command.startsWith('gcc') || command === 'make' || command === './main' || command === './program') {
        if (onCommand) {
          onCommand(command);
        }
      } else {
        // Unknown command
        addLine('error', `bash: ${command.split(' ')[0]}: command not found`);
        historyEntry.success = false;
      }
    }
    
    setInput('');
  };

  const getThemeClasses = () => {
    switch (terminalTheme) {
      case 'classic':
        return {
          bg: 'bg-gray-900',
          text: 'text-green-400',
          promptText: 'text-green-300',
          systemText: 'text-blue-400',
          errorText: 'text-red-400',
          outputText: 'text-gray-100'
        };
      case 'modern':
        return {
          bg: 'bg-slate-800',
          text: 'text-cyan-300',
          promptText: 'text-cyan-400',
          systemText: 'text-purple-400',
          errorText: 'text-rose-400',
          outputText: 'text-slate-100'
        };
      case 'matrix':
        return {
          bg: 'bg-black',
          text: 'text-green-500',
          promptText: 'text-green-400',
          systemText: 'text-green-300',
          errorText: 'text-red-500',
          outputText: 'text-green-200'
        };
      default:
        return {
          bg: 'bg-gray-900',
          text: 'text-green-400',
          promptText: 'text-green-300',
          systemText: 'text-blue-400',
          errorText: 'text-red-400',
          outputText: 'text-gray-100'
        };
    }
  };

  const theme = getThemeClasses();

  const getLineClasses = (type: TerminalLine['type']) => {
    switch (type) {
      case 'command':
        return theme.promptText;
      case 'system':
        return theme.systemText;
      case 'error':
        return theme.errorText;
      case 'output':
      default:
        return theme.outputText;
    }
  };

  return (
    <div 
      className={`flex-1 ${theme.bg} ${theme.text} font-mono text-sm overflow-auto cursor-text transition-colors duration-300`}
      ref={terminalRef}
      data-testid="advanced-terminal"
    >
      <div className="p-4">
        {/* Terminal Header */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-4 text-xs opacity-60">Advanced Terminal - Level {levelNumber}</span>
          </div>
          <div className="text-xs opacity-60">
            Theme: {terminalTheme} | Lines: {lines.length}
          </div>
        </div>
        
        {/* Terminal Content */}
        <div className="space-y-1">
          {lines.map(line => (
            <div 
              key={line.id}
              className={`whitespace-pre-wrap ${getLineClasses(line.type)} leading-relaxed`}
            >
              {line.content}
            </div>
          ))}
        </div>
        
        {/* Command Input */}
        <div className="flex items-center mt-2">
          <span className={`mr-2 ${theme.promptText} font-semibold`}>
            student@oslab:{currentPath}$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`flex-1 bg-transparent border-none outline-none ${theme.text} font-mono`}
            placeholder=""
            autoComplete="off"
            spellCheck={false}
            data-testid="advanced-terminal-input"
          />
          <span className={`animate-pulse ${theme.text} ml-1`}>|</span>
        </div>
        
        {/* Multi-line indicator */}
        {isMultiLineMode && (
          <div className={`text-xs ${theme.systemText} mt-1 opacity-75`}>
            Multi-line mode active. Type 'exit' on a new line to finish.
          </div>
        )}
      </div>
    </div>
  );
}
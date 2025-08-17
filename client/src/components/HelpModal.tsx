import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Level } from "@shared/schema";

interface HelpModalProps {
  level: Level | undefined;
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ level, isOpen, onClose }: HelpModalProps) {
  const getHelpContent = (levelNumber: number) => {
    switch (levelNumber) {
      case 1:
        return {
          concepts: [
            "GCC compiler transforms C source code into executable programs",
            "Compilation flags control compiler behavior and output",
            "Object files (.o) are intermediate compiled files before linking",
            "Linking combines object files into final executable"
          ],
          functions: [
            "gcc -o filename source.c - Compile and name output",
            "gcc -c source.c - Compile to object file only", 
            "gcc -Wall source.c - Enable all warnings",
            "gcc -Werror source.c - Treat warnings as errors"
          ]
        };
      
      case 2:
        return {
          concepts: [
            "Header files (.h) contain function declarations and definitions",
            "Source files (.c) contain function implementations",
            "Makefiles automate the build process",
            "Dependencies ensure files are rebuilt when needed"
          ],
          functions: [
            "make - Build default target",
            "make all - Build all targets",
            "make clean - Remove generated files",
            "make target - Build specific target"
          ]
        };
        
      case 3:
        return {
          concepts: [
            "fork() creates an exact copy of the calling process",
            "After fork(), both processes execute independently", 
            "Parent process receives child's PID, child receives 0",
            "Use getpid() to get current process ID"
          ],
          functions: [
            "pid_t fork() - Creates new process",
            "pid_t getpid() - Returns current PID", 
            "pid_t getppid() - Returns parent PID",
            "int wait(int *status) - Wait for child"
          ]
        };
        
      case 4:
        return {
          concepts: [
            "exec() family replaces current process with new program",
            "Process ID remains same but memory is replaced",
            "Combine fork() + exec() to run new programs",
            "Command-line arguments can be passed to new program"
          ],
          functions: [
            "execl(path, arg0, arg1, ..., NULL) - Execute with list",
            "execv(path, argv[]) - Execute with vector",
            "execlp(file, arg0, ..., NULL) - Search PATH",
            "execvp(file, argv[]) - Search PATH with vector"
          ]
        };
        
      case 5:
        return {
          concepts: [
            "Pipes provide unidirectional communication between processes",
            "pipe() creates read and write file descriptors",
            "Data written to write end can be read from read end",
            "Close unused pipe ends to prevent blocking"
          ],
          functions: [
            "int pipe(int pipefd[2]) - Create pipe",
            "read(fd, buffer, size) - Read from pipe",
            "write(fd, buffer, size) - Write to pipe", 
            "close(fd) - Close file descriptor"
          ]
        };
        
      default:
        return {
          concepts: ["Select a level to see specific help content"],
          functions: []
        };
    }
  };

  if (!level) return null;

  const helpContent = getHelpContent(level.number);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-96 overflow-y-auto" data-testid="help-modal">
        <DialogHeader>
          <DialogTitle data-testid="help-title">
            Level {level.number}: {level.title} Help
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 text-sm text-muted-foreground" data-testid="help-content">
          <div>
            <h4 className="font-medium text-secondary mb-2">Key Concepts:</h4>
            <ul className="list-disc pl-5 space-y-1">
              {helpContent.concepts.map((concept, index) => (
                <li key={index}>{concept}</li>
              ))}
            </ul>
          </div>
          
          {helpContent.functions.length > 0 && (
            <div>
              <h4 className="font-medium text-secondary mb-2">Common Functions:</h4>
              <div className="bg-muted p-3 rounded font-mono text-sm">
                {helpContent.functions.map((func, index) => (
                  <div key={index}>{func}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

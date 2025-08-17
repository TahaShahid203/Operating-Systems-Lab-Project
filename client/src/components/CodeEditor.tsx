import { useState, useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Level, UserProgress, CodeSubmission } from "@shared/schema";
import AdvancedTerminal from "./AdvancedTerminal";
import Editor from "@monaco-editor/react";
import type { editor } from "monaco-editor";

interface CodeEditorProps {
  level: Level | undefined;
  progress: UserProgress | undefined;
  onExecutionStateChange?: (state: { output: string; isRunning: boolean }) => void;
}

export default function CodeEditor({ level, progress, onExecutionStateChange }: CodeEditorProps) {
  // Add component lifecycle debugging
  useEffect(() => {
    const timestamp = new Date().toISOString();
    console.log(`🔥 ${timestamp} - CodeEditor COMPONENT MOUNTED/UPDATED`, {
      levelId: level?.id,
      levelNumber: level?.number,
      hasProgress: !!progress,
      stackTrace: new Error().stack?.split('\n').slice(1, 3)
    });
    
    return () => {
      console.log(`🔴 ${timestamp} - CodeEditor COMPONENT WILL UNMOUNT`);
    };
  }, [level?.id, progress]);
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'tests'>('editor');
  const [code, setCode] = useState('');
  const [terminalOutput, setTerminalOutput] = useState('');
  const [files, setFiles] = useState<{ name: string; content: string; active: boolean }[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  
  // Add error boundary logging
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error(`❌ WINDOW ERROR CAUGHT:`, {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error,
        currentCode: code.substring(0, 100),
        currentFiles: files.map(f => ({ name: f.name, active: f.active, length: f.content.length })),
        timestamp: new Date().toISOString()
      });
    };
    
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error(`❌ UNHANDLED PROMISE REJECTION:`, {
        reason: event.reason,
        currentCode: code.substring(0, 100),
        currentFiles: files.map(f => ({ name: f.name, active: f.active, length: f.content.length })),
        timestamp: new Date().toISOString()
      });
    };
    
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [code, files]);

  // Track the current level to detect level changes
  const [currentLevelId, setCurrentLevelId] = useState<string | null>(null);
  
  // Initialize code from level template or saved progress - only when level changes, not on every render
  useEffect(() => {
    const timestamp = new Date().toISOString();
    console.log(`🕐 ${timestamp} - 🏁 LEVEL INITIALIZATION START`);
    
    if (level) {
      // Check if this is a level switch (different level than current)
      const isLevelSwitch = currentLevelId !== null && currentLevelId !== level.id;
      
      // Always use fresh template when switching levels, otherwise check for saved progress
      let initialCode: string;
      if (isLevelSwitch) {
        console.log(`🔄 ${timestamp} - LEVEL SWITCH DETECTED: ${currentLevelId} -> ${level.id}`);
        console.log(`📄 ${timestamp} - LOADING FRESH TEMPLATE for level ${level.number}`);
        initialCode = level.codeTemplate;
      } else {
        console.log(`📄 ${timestamp} - CHECKING FOR PROGRESS for level ${level.number}`);
        // Use saved progress if it exists and is different from template, otherwise use fresh template
        initialCode = (progress?.code && progress.code !== level.codeTemplate) ? progress.code : level.codeTemplate;
      }
      
      // Update current level tracking
      setCurrentLevelId(level.id);
      
      // Capture complete initialization state
      const initState = {
        levelId: level.id,
        levelNumber: level.number,
        hasProgress: !!progress,
        progressCode: progress?.code?.substring(0, 100),
        templateCode: level.codeTemplate?.substring(0, 100),
        initialCodeUsed: initialCode.substring(0, 100),
        currentCodeBefore: code.substring(0, 100),
        currentFilesBefore: files.map(f => ({ name: f.name, length: f.content.length, active: f.active })),
        stackTrace: new Error().stack?.split('\n').slice(1, 5)
      };
      console.log('📸 INITIALIZATION STATE:', initState);
      
      try {
        setCode(initialCode);
        console.log(`📝 CODE SET TO: "${initialCode.substring(0, 100)}..." (${initialCode.length} chars)`);
        
        // Initialize files based on level
        if (level.number === 2) {
          // Multi-file project level - always start fresh with template for Level 2
          const newFiles = [
            { name: 'main.c', content: initialCode, active: true },
            { name: 'functions.h', content: '// functions.h - Header file with function declarations\n//\n// Add your function declarations here\n// Example:\n// void greet_user();\n// int add_numbers(int a, int b);\n\n', active: false },
            { name: 'functions.c', content: '// functions.c - Function implementations\n//\n// Include the header file\n#include "functions.h"\n#include <stdio.h>\n\n// Add your function implementations here\n// Example:\n// void greet_user() {\n//     printf("Welcome to the multi-file project!\\n");\n// }\n//\n// int add_numbers(int a, int b) {\n//     return a + b;\n// }\n\n', active: false },
            { name: 'Makefile', content: '# Makefile - Build automation\n#\n# Add your build rules here\n# Example:\n# CC=gcc\n# CFLAGS=-Wall -Werror\n#\n# all: main\n#\n# main: main.c functions.c\n# \t$(CC) $(CFLAGS) -o main main.c functions.c\n#\n# clean:\n# \trm -f main *.o\n\n', active: false }
          ];
          setFiles(newFiles);
          
          console.log('📁 LEVEL 2 FILES INITIALIZED:', {
            filesCount: newFiles.length,
            files: newFiles.map(f => ({
              name: f.name,
              contentLength: f.content.length,
              active: f.active,
              preview: f.content.substring(0, 50) + '...',
              isTemplate: f.content.includes('// Level') || f.content.includes('// functions.')
            }))
          });
        } else {
          // Single file levels
          const fileName = level.number === 3 ? 'fork_example.c' : 
                          level.number === 4 ? 'exec_example.c' :
                          level.number === 5 ? 'pipe_example.c' : 'main.c';
          const singleFile = [{ name: fileName, content: initialCode, active: true }];
          setFiles(singleFile);
          
          console.log(`📄 SINGLE FILE INITIALIZED for Level ${level.number}:`, {
            fileName,
            contentLength: initialCode.length,
            preview: initialCode.substring(0, 50) + '...',
            isTemplate: initialCode.includes('// Level')
          });
        }
        
        console.log(`✅ ${timestamp} - LEVEL INITIALIZATION COMPLETED SUCCESSFULLY`);
      } catch (error) {
        console.error(`❌ ${timestamp} - LEVEL INITIALIZATION ERROR:`, error as Error);
        console.error('Initialization error details:', {
          levelId: level.id,
          levelNumber: level.number,
          error: (error as Error).message,
          stack: (error as Error).stack
        });
      }
    } else {
      console.log(`⚠️ ${timestamp} - NO LEVEL PROVIDED FOR INITIALIZATION`);
    }
  }, [level?.id]); // Only re-run when level ID changes, not progress
  
  // Add debugging for any unexpected re-renders or state changes
  useEffect(() => {
    const timestamp = new Date().toISOString();
    console.log(`🔄 ${timestamp} - CODE STATE CHANGED:`, {
      codeLength: code.length,
      codePreview: code.substring(0, 100),
      stackTrace: new Error().stack?.split('\n').slice(1, 3)
    });
  }, [code]);
  
  useEffect(() => {
    const timestamp = new Date().toISOString();
    console.log(`📁 ${timestamp} - FILES STATE CHANGED:`, {
      fileCount: files.length,
      files: files.map(f => ({
        name: f.name,
        active: f.active,
        contentLength: f.content.length,
        preview: f.content.substring(0, 50)
      })),
      stackTrace: new Error().stack?.split('\n').slice(1, 3)
    });
  }, [files]);

  const compileMutation = useMutation({
    mutationFn: async (codeToCompile: string) => {
      // Notify visualizations that execution is starting
      onExecutionStateChange?.({ output: '', isRunning: true });
      
      // Get the MOST CURRENT files - use the updated files from handleRunCode if available
      const currentFiles = files.map(f => 
        f.active ? { ...f, content: codeToCompile } : f
      );
      
      // For multi-file projects, send all files
      const compilationData = level?.number === 2 ? {
        code: codeToCompile,
        files: currentFiles.reduce((acc, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {} as Record<string, string>)
      } : { code: codeToCompile };
      
      console.log('🚀 MUTATION SENDING TO BACKEND:');
      if (level?.number === 2 && compilationData.files) {
        Object.keys(compilationData.files).forEach(fileName => {
          const content = compilationData.files![fileName];
          const isTemplate = content.includes('// Level') || content.includes('// functions.');
          console.log(`  📄 ${fileName}: ${content.length} chars, template: ${isTemplate}`);
          console.log(`    Preview: "${content.substring(0, 80)}..."`);
        });
      }
      
      const res = await apiRequest('POST', `/api/compile/${level?.id}`, compilationData);
      return res.json();
    },
    onSuccess: (data) => {
      // Show proper terminal output based on level
      let terminalDisplay = "";
      if (level?.number === 2) {
        // Level 2: Show make and ./main execution
        terminalDisplay = `student@oslab:~/level${level?.number}$ make\n` +
          (data.success ? 
            `gcc -Wall -o main main.c functions.c\nstudent@oslab:~/level${level?.number}$ ./main\n${data.output}\n` : 
            `${data.error}\n`) +
          `student@oslab:~/level${level?.number}$ `;
      } else {
        // Other levels: Standard gcc compilation
        terminalDisplay = `student@oslab:~/level${level?.number}$ gcc -o program ${files.find(f => f.active)?.name}\n` +
          (data.success ? `student@oslab:~/level${level?.number}$ ./program\n${data.output}\n` : `${data.error}\n`) +
          `student@oslab:~/level${level?.number}$ `;
      }
      
      setTerminalOutput(terminalDisplay);
      setActiveTab('terminal');
      
      // Notify visualizations with execution results
      const executionOutput = data.success ? data.output || '' : data.error || 'Compilation failed';
      onExecutionStateChange?.({ output: executionOutput, isRunning: false });
      
      // Refresh progress to check for auto-completion - but only for level completion, not regular runs
      if (data.success && data.levelCompleted) {
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
          queryClient.invalidateQueries({ queryKey: ['/api/levels'] });
        }, 100);
      }
      
      // Show completion message for specific levels
      if (data.success) {
        if (level?.number === 1 && 
            code.includes('printf("Hello, Operating Systems Lab!"') && 
            code.includes('#include <stdio.h>') &&
            code.includes('int main') &&
            code.includes('return 0')) {
          toast({
            title: "Level 1 Complete!",
            description: "Great job! Your Hello World program is working perfectly. Level 2 is now unlocked!",
            variant: "default"
          });
        } else if (level?.number === 2 && data.levelCompleted) {
          toast({
            title: "Level 2 Complete!",
            description: "Excellent work! You've mastered multi-file projects and Makefiles. Level 3 is now unlocked!",
            variant: "default"
          });
        }
      }
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Notify visualizations of compilation error
      onExecutionStateChange?.({ output: `Compilation error: ${errorMessage}`, isRunning: false });
      
      toast({
        title: "Compilation Failed",
        description: "Unable to compile your code. Please check your syntax.",
        variant: "destructive"
      });
    }
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { exerciseNumber: number; code: string }) => {
      const res = await apiRequest('POST', `/api/submit/${level?.id}`, data);
      return res.json();
    },
    onSuccess: (data: CodeSubmission) => {
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      toast({
        title: data.isCorrect ? "Exercise Complete!" : "Submission Received",
        description: data.isCorrect 
          ? "Great work! You can proceed to the next exercise." 
          : "Your code has been submitted but needs improvement.",
        variant: data.isCorrect ? "default" : "destructive"
      });
    }
  });

  const handleRunCode = () => {
    if (!level) return;
    
    const timestamp = new Date().toISOString();
    console.log(`🕐 ${timestamp} - ▶️ RUN BUTTON CLICKED - Level ${level.number}`);
    
    // Capture complete state before run
    const activeFile = files.find(f => f.active);
    const completeStateBeforeRun = {
      activeFileName: activeFile?.name,
      currentCodeLength: code.length,
      currentCodePreview: code.substring(0, 100),
      allFilesState: files.map(f => ({
        name: f.name,
        active: f.active,
        contentLength: f.content.length,
        contentPreview: f.content.substring(0, 100),
        isTemplate: f.content.includes('// Level') || f.content.includes('// functions.')
      })),
      stackTrace: new Error().stack?.split('\n').slice(1, 5)
    };
    console.log(`📸 COMPLETE STATE BEFORE RUN:`, completeStateBeforeRun);
    
    try {
      // FORCE save current code to active file FIRST
      if (activeFile) {
        console.log(`💾 FORCE SAVING ${code.length} chars to ${activeFile.name}`);
        console.log(`💾 CONTENT TO SAVE: "${code.substring(0, 100)}..."`);
      }
      
      // Create updated files with current code saved
      const updatedFiles = files.map(f => {
        if (f.active) {
          console.log(`📝 UPDATING ACTIVE FILE ${f.name}: ${f.content.length} -> ${code.length} chars`);
          return { ...f, content: code };
        }
        return f;
      });
      
      console.log('📋 FINAL FILES TO SEND:', 
        updatedFiles.map(f => ({ 
          name: f.name, 
          active: f.active, 
          length: f.content.length,
          isTemplate: f.content.includes('// Level') || f.content.includes('// functions.'),
          preview: f.content.substring(0, 80) + '...',
          hasRealContent: f.content.length > 100 && !f.content.includes('// Level') && !f.content.includes('// functions.')
        }))
      );
      
      // DON'T update state here - let the mutation handle it to avoid conflicts
      // Just send the compilation request with the updated files data directly
      const compilationData = level?.number === 2 ? {
        code,
        files: updatedFiles.reduce((acc, file) => {
          acc[file.name] = file.content;
          return acc;
        }, {} as Record<string, string>)
      } : { code };
      
      console.log('🚀 COMPILATION DATA TO BACKEND:', {
        level: level.number,
        codeLength: code.length,
        hasFiles: !!compilationData.files,
        fileContents: compilationData.files ? Object.keys(compilationData.files).map(name => ({
          name,
          length: compilationData.files![name].length,
          isTemplate: compilationData.files![name].includes('// Level') || compilationData.files![name].includes('// functions.'),
          preview: compilationData.files![name].substring(0, 100)
        })) : []
      });
      
      // Update files state AFTER preparing compilation data to preserve current state
      setFiles(updatedFiles);
      
      // Call mutation with the prepared compilation data
      compileMutation.mutate(code);
      
      console.log(`✅ ${timestamp} - RUN BUTTON PROCESSING COMPLETED`);
    } catch (error) {
      console.error(`❌ ${timestamp} - RUN BUTTON ERROR:`, error);
      console.error('Error details:', {
        activeFile: activeFile?.name,
        codeLength: code.length,
        error: (error as Error).message,
        stack: (error as Error).stack
      });
    }
  };

  const handleTerminalCommand = (command: string) => {
    const timestamp = new Date().toISOString();
    console.log(`🕐 ${timestamp} - 💻 TERMINAL COMMAND: "${command}"`);
    
    // Capture state before terminal command
    const stateBeforeCommand = {
      command,
      currentCodeLength: code.length,
      currentCodePreview: code.substring(0, 100),
      activeFile: files.find(f => f.active)?.name,
      filesState: files.map(f => ({
        name: f.name,
        active: f.active,
        contentLength: f.content.length,
        preview: f.content.substring(0, 50)
      })),
      stackTrace: new Error().stack?.split('\n').slice(1, 5)
    };
    console.log(`📸 STATE BEFORE TERMINAL COMMAND:`, stateBeforeCommand);
    
    try {
      // Handle terminal commands that should execute user code
      if (command.startsWith('gcc') || command === 'make' || command === './main' || command === './program') {
        // Add command to terminal output
        setTerminalOutput(prev => prev + `student@oslab:~/level${level?.number}$ ${command}\n`);
        
        // Execute the user's actual code
        console.log('💻 TERMINAL executing user code via handleRunCode');
        handleRunCode();
      } else {
        // Add command output to terminal for other commands
        setTerminalOutput(prev => prev + command + '\n');
      }
      
      console.log(`✅ ${timestamp} - TERMINAL COMMAND COMPLETED`);
    } catch (error) {
      console.error(`❌ ${timestamp} - TERMINAL COMMAND ERROR:`, error);
      console.error('Terminal command error details:', {
        command,
        error: (error as Error).message,
        stack: (error as Error).stack
      });
    }
  };

  const handleValidateCode = () => {
    if (!level) return;
    
    // For Level 1, validation is automatic through compilation
    if (level.number === 1) {
      handleRunCode(); // This will auto-validate Level 1
      return;
    }
    
    const currentExercise = (progress?.currentExercise || 0) + 1;
    submitMutation.mutate({
      exerciseNumber: currentExercise,
      code: code
    });
  };

  const handleCodeChange = (newCode: string) => {
    const timestamp = new Date().toISOString();
    const activeFile = files.find(f => f.active);
    
    console.log(`🕐 ${timestamp} - 📝 CODE CHANGE START:`, {
      activeFile: activeFile?.name,
      oldLength: code.length,
      newLength: newCode.length,
      oldPreview: code.substring(0, 80),
      newPreview: newCode.substring(0, 80),
      stackTrace: new Error().stack?.split('\n').slice(1, 5)
    });
    
    // Capture complete state before change
    const stateBefore = {
      currentCode: code,
      files: files.map(f => ({ name: f.name, active: f.active, contentLength: f.content.length, preview: f.content.substring(0, 50) }))
    };
    console.log(`📸 STATE BEFORE CHANGE:`, stateBefore);
    
    try {
      setCode(newCode);
      
      // Update active file content immediately 
      setFiles(prev => {
        const updated = prev.map(file => {
          if (file.active) {
            console.log(`💾 IMMEDIATE SAVE to ${file.name}: "${newCode.substring(0, 60)}..."`);
            return { ...file, content: newCode };
          }
          return file;
        });
        
        const stateAfter = {
          newCode: newCode,
          updatedFiles: updated.map(f => ({ name: f.name, active: f.active, contentLength: f.content.length, preview: f.content.substring(0, 50) }))
        };
        console.log(`📸 STATE AFTER CHANGE:`, stateAfter);
        
        return updated;
      });
      
      console.log(`✅ ${timestamp} - CODE CHANGE COMPLETED SUCCESSFULLY`);
    } catch (error) {
      console.error(`❌ ${timestamp} - CODE CHANGE ERROR:`, error);
      console.error('Error stack:', (error as Error).stack);
    }
  };

  const handleFileSelect = (fileName: string) => {
    const timestamp = new Date().toISOString();
    const file = files.find(f => f.name === fileName);
    
    console.log(`🕐 ${timestamp} - 🔄 FILE SWITCH START: -> ${fileName}`);
    
    if (file) {
      const currentActiveFile = files.find(f => f.active);
      
      // Capture complete state before switching
      const completeStateBefore = {
        currentCode: code,
        currentActiveFile: currentActiveFile?.name,
        targetFile: fileName,
        allFiles: files.map(f => ({
          name: f.name,
          active: f.active,
          contentLength: f.content.length,
          contentPreview: f.content.substring(0, 100),
          isTemplate: f.content.includes('// Level') || f.content.includes('// functions.')
        }))
      };
      console.log(`📸 COMPLETE STATE BEFORE SWITCH:`, completeStateBefore);
      
      try {
        // CRITICAL: Save current code before switching
        if (currentActiveFile && currentActiveFile.name !== fileName) {
          console.log(`💾 FORCE SAVING ${code.length} chars to ${currentActiveFile.name}`);
          console.log(`💾 CONTENT TO SAVE: "${code.substring(0, 100)}..."`);
          
          // Force immediate update to files with detailed logging
          setFiles(prev => {
            const updated = prev.map(f => {
              if (f.name === currentActiveFile.name) {
                const oldContent = f.content;
                console.log(`📝 UPDATING ${f.name}: ${oldContent.length} -> ${code.length} chars`);
                console.log(`📝 OLD: "${oldContent.substring(0, 50)}..."`);
                console.log(`📝 NEW: "${code.substring(0, 50)}..."`);
                return { ...f, content: code };
              }
              return f;
            });
            
            console.log(`📋 FILES AFTER SAVE:`, updated.map(f => ({
              name: f.name,
              active: f.active,
              length: f.content.length,
              preview: f.content.substring(0, 50)
            })));
            
            return updated;
          });
          
          // Wait a tick to ensure state update completes
          setTimeout(() => {
            console.log(`⏰ DELAYED CHECK - Files state after save:`, files.map(f => ({
              name: f.name,
              length: f.content.length,
              preview: f.content.substring(0, 50)
            })));
          }, 10);
        }
        
        // Load new file content
        console.log(`📂 LOADING ${file.content.length} chars from ${fileName}`);
        console.log(`📂 CONTENT TO LOAD: "${file.content.substring(0, 100)}..."`);
        
        setCode(file.content);
        setFiles(prev => {
          const updated = prev.map(f => ({ ...f, active: f.name === fileName }));
          console.log(`🎯 SETTING ACTIVE FILE to ${fileName}`);
          return updated;
        });
        
        // Verify the switch completed correctly
        setTimeout(() => {
          console.log(`⏰ DELAYED VERIFICATION - Switch to ${fileName}:`, {
            currentCodeLength: code.length,
            currentCodePreview: code.substring(0, 50),
            expectedLength: file.content.length,
            expectedPreview: file.content.substring(0, 50),
            matches: code === file.content
          });
        }, 50);
        
        console.log(`✅ ${timestamp} - FILE SWITCH COMPLETED SUCCESSFULLY`);
      } catch (error) {
        console.error(`❌ ${timestamp} - FILE SWITCH ERROR:`, error);
        console.error('Error details:', {
          fileName,
          currentActiveFile: currentActiveFile?.name,
          error: (error as Error).message,
          stack: (error as Error).stack
        });
      }
    } else {
      console.error(`❌ ${timestamp} - FILE NOT FOUND: ${fileName}`);
    }
  };

  const handleNewFile = () => {
    const fileName = prompt("Enter file name:");
    if (fileName && !files.find(f => f.name === fileName)) {
      setFiles(prev => [
        ...prev.map(f => ({ ...f, active: false })),
        { name: fileName, content: '', active: true }
      ]);
      setCode('');
    }
  };

  if (!level) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface">
        <p className="text-muted-foreground">Select a level to start coding</p>
      </div>
    );
  }

  const activeFile = files.find(f => f.active);

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Tabs */}
      <div className="bg-surface border-b border-border" data-testid="editor-tabs">
        <div className="flex items-center justify-between px-6 py-2">
          <div className="flex items-center space-x-1">
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
                activeTab === 'editor' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary'
              }`}
              onClick={() => setActiveTab('editor')}
              data-testid="tab-editor"
            >
              <i className="fas fa-code mr-2"></i>Code Editor
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
                activeTab === 'terminal' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary'
              }`}
              onClick={() => setActiveTab('terminal')}
              data-testid="tab-terminal"
            >
              <i className="fas fa-terminal mr-2"></i>Terminal
            </button>
            <button 
              className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
                activeTab === 'tests' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary'
              }`}
              onClick={() => setActiveTab('tests')}
              data-testid="tab-tests"
            >
              <i className="fas fa-flask mr-2"></i>Tests
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              className="px-3 py-1.5 bg-accent text-accent-foreground text-sm rounded-lg hover:bg-accent/80 transition-colors disabled:opacity-50" 
              onClick={handleRunCode}
              disabled={compileMutation.isPending}
              data-testid="button-run"
            >
              <i className="fas fa-play mr-1"></i>
              {compileMutation.isPending ? 'Running...' : 'Run'}
            </button>
            <button 
              className="px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/80 transition-colors disabled:opacity-50" 
              onClick={handleValidateCode}
              disabled={submitMutation.isPending}
              data-testid="button-validate"
            >
              <i className="fas fa-check mr-1"></i>
              {submitMutation.isPending ? 'Validating...' : 'Validate'}
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'editor' && (
        <>
          {/* File tabs */}
          <div className="bg-muted border-b border-border px-4 py-2" data-testid="file-tabs">
            <div className="flex items-center space-x-1">
              {files.map(file => (
                <div 
                  key={file.name}
                  className={`flex items-center px-3 py-1.5 rounded-t-lg cursor-pointer ${
                    file.active 
                      ? 'bg-surface border-t border-l border-r border-border' 
                      : 'text-muted-foreground hover:bg-muted-foreground/10'
                  }`}
                  onClick={() => handleFileSelect(file.name)}
                  data-testid={`file-tab-${file.name}`}
                >
                  <i className="fas fa-file-code text-primary mr-2 text-sm"></i>
                  <span className="text-sm font-medium">{file.name}</span>
                  {file.active && files.length > 1 && (
                    <button className="ml-2 text-muted-foreground hover:text-foreground">
                      <i className="fas fa-times text-xs"></i>
                    </button>
                  )}
                </div>
              ))}
              <button 
                className="text-muted-foreground hover:text-primary p-1.5" 
                onClick={handleNewFile}
                data-testid="button-new-file"
              >
                <i className="fas fa-plus text-sm"></i>
              </button>
            </div>
          </div>

          {/* Code Editor */}
          <div className="flex-1 relative" data-testid="code-editor">
            <Editor
              height="100%"
              language="c"
              value={code}
              onChange={(value) => handleCodeChange(value || '')}
              onMount={(editor, monaco) => {
                editorRef.current = editor;
                
                // Enhanced C language support
                monaco.languages.setLanguageConfiguration('c', {
                  comments: {
                    lineComment: '//',
                    blockComment: ['/*', '*/']
                  },
                  brackets: [
                    ['{', '}'],
                    ['[', ']'],
                    ['(', ')']
                  ],
                  autoClosingPairs: [
                    { open: '{', close: '}' },
                    { open: '[', close: ']' },
                    { open: '(', close: ')' },
                    { open: '"', close: '"' },
                    { open: "'", close: "'" }
                  ],
                  surroundingPairs: [
                    { open: '{', close: '}' },
                    { open: '[', close: ']' },
                    { open: '(', close: ')' },
                    { open: '"', close: '"' },
                    { open: "'", close: "'" }
                  ]
                });

                // Register custom completion provider for C
                monaco.languages.registerCompletionItemProvider('c', {
                  provideCompletionItems: (model, position) => {
                    const word = model.getWordUntilPosition(position);
                    const range = {
                      startLineNumber: position.lineNumber,
                      endLineNumber: position.lineNumber,
                      startColumn: word.startColumn,
                      endColumn: word.endColumn
                    };
                    
                    const suggestions = [
                      // Standard C library functions
                      {
                        label: 'printf',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'printf("${1:format}", ${2:args});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Print formatted output to stdout',
                        range: range
                      },
                      {
                        label: 'scanf',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'scanf("${1:format}", ${2:&variable});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Read formatted input from stdin'
                      },
                      {
                        label: 'malloc',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'malloc(${1:size})',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Allocate memory dynamically'
                      },
                      {
                        label: 'free',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'free(${1:ptr});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Free dynamically allocated memory'
                      },
                      // Process management functions (for OS lab)
                      {
                        label: 'fork',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'fork()',
                        documentation: 'Create a child process'
                      },
                      {
                        label: 'getpid',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'getpid()',
                        documentation: 'Get process ID'
                      },
                      {
                        label: 'getppid',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'getppid()',
                        documentation: 'Get parent process ID'
                      },
                      {
                        label: 'wait',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'wait(${1:status});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Wait for child process to terminate'
                      },
                      {
                        label: 'execl',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'execl("${1:path}", "${2:arg0}", ${3:NULL});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Execute a program'
                      },
                      {
                        label: 'pipe',
                        kind: monaco.languages.CompletionItemKind.Function,
                        insertText: 'pipe(${1:pipefd});',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Create a pipe for inter-process communication'
                      },
                      // Common C headers
                      {
                        label: '#include <stdio.h>',
                        kind: monaco.languages.CompletionItemKind.Module,
                        insertText: '#include <stdio.h>',
                        documentation: 'Standard input/output functions'
                      },
                      {
                        label: '#include <stdlib.h>',
                        kind: monaco.languages.CompletionItemKind.Module,
                        insertText: '#include <stdlib.h>',
                        documentation: 'Standard library functions'
                      },
                      {
                        label: '#include <unistd.h>',
                        kind: monaco.languages.CompletionItemKind.Module,
                        insertText: '#include <unistd.h>',
                        documentation: 'POSIX operating system API'
                      },
                      {
                        label: '#include <sys/wait.h>',
                        kind: monaco.languages.CompletionItemKind.Module,
                        insertText: '#include <sys/wait.h>',
                        documentation: 'Process wait functions'
                      },
                      {
                        label: '#include <string.h>',
                        kind: monaco.languages.CompletionItemKind.Module,
                        insertText: '#include <string.h>',
                        documentation: 'String handling functions'
                      },
                      // Common C snippets
                      {
                        label: 'main',
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: 'int main() {\n\t${1:// Your code here}\n\treturn 0;\n}',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'Main function template'
                      },
                      {
                        label: 'if',
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: 'if (${1:condition}) {\n\t${2:// Your code here}\n}',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'If statement'
                      },
                      {
                        label: 'for',
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: 'for (${1:int i = 0}; ${2:i < length}; ${3:i++}) {\n\t${4:// Your code here}\n}',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'For loop'
                      },
                      {
                        label: 'while',
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: 'while (${1:condition}) {\n\t${2:// Your code here}\n}',
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: 'While loop'
                      }
                    ].map(suggestion => ({ ...suggestion, range }));
                    
                    return { suggestions };
                  }
                });

                // Enhanced error detection and hover information
                monaco.languages.registerHoverProvider('c', {
                  provideHover: (model, position) => {
                    const word = model.getWordAtPosition(position);
                    if (!word) return;
                    
                    const hoverInfo: Record<string, string> = {
                      'printf': 'printf(format, ...) - Print formatted output to stdout',
                      'scanf': 'scanf(format, ...) - Read formatted input from stdin',
                      'fork': 'fork() - Create a child process. Returns 0 in child, child PID in parent, -1 on error',
                      'getpid': 'getpid() - Get the process ID of the calling process',
                      'getppid': 'getppid() - Get the parent process ID',
                      'wait': 'wait(status) - Wait for any child process to terminate',
                      'execl': 'execl(path, arg0, ...) - Execute a program with argument list',
                      'pipe': 'pipe(pipefd[2]) - Create a pipe for inter-process communication',
                      'malloc': 'malloc(size) - Allocate memory dynamically',
                      'free': 'free(ptr) - Free dynamically allocated memory',
                      'pid_t': 'pid_t - Process ID type (usually int)',
                      'NULL': 'NULL - Null pointer constant'
                    };
                    
                    const info = hoverInfo[word.word];
                    if (info) {
                      return {
                        range: new monaco.Range(
                          position.lineNumber,
                          word.startColumn,
                          position.lineNumber,
                          word.endColumn
                        ),
                        contents: [{ value: info }]
                      };
                    }
                    return null;
                  }
                });
              }}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                tabSize: 4,
                insertSpaces: true,
                wordWrap: 'on',
                suggestOnTriggerCharacters: true,
                acceptSuggestionOnEnter: 'on',
                quickSuggestions: {
                  other: true,
                  comments: true,
                  strings: true
                },
                parameterHints: {
                  enabled: true
                },
                hover: {
                  enabled: true
                },
                contextmenu: true,
                mouseWheelZoom: true,
                cursorBlinking: 'blink',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true
              }}
            />
          </div>
        </>
      )}

      {activeTab === 'terminal' && (
        <AdvancedTerminal
          levelNumber={level.number}
          output={terminalOutput}
          onCommand={handleTerminalCommand}
        />
      )}

      {activeTab === 'tests' && (
        <div className="flex-1 p-6 overflow-auto" data-testid="tests-panel">
          <h3 className="text-lg font-semibold text-secondary mb-4">Test Cases</h3>
          
          {level.exercises.map((exercise, index) => (
            <div key={index} className="mb-6 p-4 border border-border rounded-lg">
              <h4 className="font-medium text-foreground mb-2">
                Exercise {exercise.number}: {exercise.title}
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                {exercise.description}
              </p>
              
              {exercise.expectedOutput && (
                <div className="bg-muted p-3 rounded font-mono text-sm">
                  <div className="text-xs text-muted-foreground mb-1">Expected Output:</div>
                  <div>{exercise.expectedOutput}</div>
                </div>
              )}
              
              <div className={`mt-2 flex items-center space-x-2 ${
                progress?.completedExercises?.includes(index + 1) 
                  ? 'text-green-600' 
                  : 'text-muted-foreground'
              }`}>
                <i className={`fas ${
                  progress?.completedExercises?.includes(index + 1) 
                    ? 'fa-check-circle' 
                    : 'fa-circle'
                }`}></i>
                <span className="text-sm font-medium">
                  {progress?.completedExercises?.includes(index + 1) 
                    ? 'Completed' 
                    : 'Not completed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCodeSubmissionSchema, insertUserProgressSchema, type UserProgress } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all levels
  app.get("/api/levels", async (req, res) => {
    try {
      const levels = await storage.getAllLevels();
      res.json(levels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch levels" });
    }
  });

  // Get specific level by ID
  app.get("/api/levels/:id", async (req, res) => {
    try {
      const level = await storage.getLevel(req.params.id);
      if (!level) {
        return res.status(404).json({ message: "Level not found" });
      }
      res.json(level);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch level" });
    }
  });

  // Get user progress for all levels
  app.get("/api/progress", async (req, res) => {
    try {
      // For demo purposes, using a default user ID
      const userId = "demo-user-id";
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Get user progress for specific level
  app.get("/api/progress/:levelId", async (req, res) => {
    try {
      const userId = "demo-user-id";
      const progress = await storage.getUserProgressForLevel(userId, req.params.levelId);
      res.json(progress || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch level progress" });
    }
  });

  // Update user progress
  app.post("/api/progress/:levelId", async (req, res) => {
    try {
      const userId = "demo-user-id";
      const updates = insertUserProgressSchema.partial().parse(req.body) as Partial<UserProgress>;
      const progress = await storage.updateUserProgress(userId, req.params.levelId, updates);
      res.json(progress);
    } catch (error) {
      res.status(400).json({ message: "Failed to update progress" });
    }
  });


  // Compile and run code (simulated)
  app.post("/api/compile/:levelId", async (req, res) => {
    console.log('🚀 COMPILE ENDPOINT CALLED:', { 
      levelId: req.params.levelId,
      hasBody: !!req.body,
      bodyKeys: Object.keys(req.body || {})
    });
    
    try {
      const { code, files } = req.body;
      
      console.log('🔧 BACKEND RECEIVED:', {
        levelId: req.params.levelId,
        codeLength: code?.length || 0,
        hasFiles: !!files,
        filesReceived: files ? Object.keys(files) : [],
        ACTUAL_CONTENT: files ? Object.keys(files).reduce((acc, key) => {
          acc[key] = `${files[key]?.length || 0} chars: "${files[key]?.substring(0, 60) || 'EMPTY'}..."`;
          return acc;
        }, {} as Record<string, string>) : {}
      });
      
      // Get level information first
      console.log('🔍 BACKEND DEBUG - Looking up level:', req.params.levelId);
      const level = await storage.getLevel(req.params.levelId);
      
      if (!level) {
        console.log('❌ BACKEND DEBUG - Level not found:', req.params.levelId);
        return res.status(404).json({ 
          success: false, 
          error: "Level not found",
          output: ""
        });
      }
      
      console.log('✅ BACKEND DEBUG - Level found:', { id: level.id, number: level.number, title: level.title });
      
      // Simulate compilation process
      if (!code || code.trim().length === 0) {
        console.log('❌ BACKEND DEBUG - No code provided');
        return res.status(400).json({ 
          success: false, 
          error: "No code provided",
          output: ""
        });
      }

      // Basic syntax checking simulation - more flexible for multi-file projects
      let hasMain = false;
      let hasReturn = false;
      let hasIncludes = false;

      // For Level 2 multi-file projects, check across all files
      if (level && level.number === 2 && files) {
        // Check main function in main.c
        const mainContent = files['main.c'] || '';
        hasMain = mainContent.includes("int main");
        hasReturn = mainContent.includes("return");
        hasIncludes = mainContent.includes("#include");
        
        if (!hasMain) {
          return res.json({
            success: false,
            error: "Missing main function in main.c",
            output: "error: missing 'int main()' function in main.c"
          });
        }
        
        if (!hasReturn) {
          return res.json({
            success: false,
            error: "Missing return statement in main.c",
            output: "error: control reaches end of non-void function in main.c"
          });
        }
      } else {
        // Single file validation
        hasMain = code.includes("int main");
        hasReturn = code.includes("return");
        hasIncludes = code.includes("#include");

        if (!hasMain) {
          return res.json({
            success: false,
            error: "Missing main function",
            output: "error: missing 'int main()' function"
          });
        }

        if (!hasReturn) {
          return res.json({
            success: false,
            error: "Missing return statement",
            output: "error: control reaches end of non-void function"
          });
        }
      }

      // Auto-validate and complete exercises if code meets requirements
      const userId = "demo-user-id";
      
      // Handle Level 2 multi-file compilation simulation
      let simulatedOutput = "";
      if (level && level.number === 2) {
        console.log('📋 BACKEND DEBUG - Level 2 processing:', {
          levelNumber: level.number,
          hasFilesObject: !!files,
          filesAvailable: files ? Object.keys(files) : 'NO FILES'
        });
        
        // For Level 2, validate multi-file structure first
        const hasMainFile = files && files['main.c'];
        const hasHeaderFile = files && files['functions.h'];
        const hasFunctionsFile = files && files['functions.c'];
        const hasMakefile = files && files['Makefile'];
        
        console.log('📂 BACKEND DEBUG - File validation DETAILED:', {
          hasMainFile: !!hasMainFile,
          hasHeaderFile: !!hasHeaderFile,
          hasFunctionsFile: !!hasFunctionsFile,
          hasMakefile: !!hasMakefile,
          mainContent: {
            exists: !!hasMainFile,
            length: hasMainFile ? files['main.c'].length : 0,
            preview: hasMainFile ? files['main.c'].substring(0, 200) : 'MISSING',
            isTemplate: hasMainFile ? files['main.c'].includes('// Level 2: Multi-file Projects') : false
          },
          headerContent: {
            exists: !!hasHeaderFile,
            length: hasHeaderFile ? files['functions.h'].length : 0,
            preview: hasHeaderFile ? files['functions.h'].substring(0, 200) : 'MISSING',
            isTemplate: hasHeaderFile ? files['functions.h'].includes('// functions.h - Header file') : false
          },
          functionsContent: {
            exists: !!hasFunctionsFile,
            length: hasFunctionsFile ? files['functions.c'].length : 0,
            preview: hasFunctionsFile ? files['functions.c'].substring(0, 200) : 'MISSING',
            isTemplate: hasFunctionsFile ? files['functions.c'].includes('// functions.c - Function implementations') : false
          }
        });
        
        if (!hasMainFile || !hasHeaderFile || !hasFunctionsFile) {
          console.log('❌ BACKEND DEBUG - Missing required files for Level 2');
          return res.json({
            success: false,
            error: "Multi-file project incomplete. Make sure you have main.c, functions.h, and functions.c files.",
            output: "error: missing required files for multi-file project"
          });
        }
        
        // Check file contents
        const mainContent = files['main.c'] || '';
        const headerContent = files['functions.h'] || '';
        const functionsContent = files['functions.c'] || '';
        
        // For Level 2, simulate make and execution process  
        simulatedOutput = "gcc -Wall -o main main.c functions.c\n";
        
        // Check if the files have proper multi-file structure
        const hasHeaderInclude = mainContent.includes('#include "functions.h"');
        const hasGreetCall = mainContent.includes('greet_user()');
        const hasAddCall = mainContent.includes('add_numbers(');
        const hasFunctionDefs = headerContent.includes('void greet_user') && headerContent.includes('int add_numbers');
        const hasFunctionImpls = functionsContent.includes('void greet_user()') && functionsContent.includes('int add_numbers(');
        
        console.log('🔍 BACKEND DEBUG - Structure validation checks:', {
          hasHeaderInclude: hasHeaderInclude,
          hasGreetCall: hasGreetCall,
          hasAddCall: hasAddCall,
          hasFunctionDefs: hasFunctionDefs,
          hasFunctionImpls: hasFunctionImpls,
          mainSearchResults: {
            headerIncludeSearch: mainContent.includes('#include "functions.h"'),
            greetCallSearch: mainContent.includes('greet_user()'),
            addCallSearch: mainContent.includes('add_numbers(')
          }
        });
        
        // Check if files contain actual user code (not templates)
        const isMainTemplate = mainContent.includes('// Level 2: Multi-file Projects');
        const isHeaderTemplate = headerContent.includes('// functions.h - Header file');
        const isFunctionsTemplate = functionsContent.includes('// functions.c - Function implementations');
        
        console.log('🔍 TEMPLATE CHECK:', {
          mainIsTemplate: isMainTemplate,
          headerIsTemplate: isHeaderTemplate,
          functionsIsTemplate: isFunctionsTemplate
        });
        
        // Check if ANY file has user content (not all template)
        const hasUserContent = !isMainTemplate || !isHeaderTemplate || !isFunctionsTemplate;
        
        if (hasUserContent) {
          // User has some real code - parse it dynamically
          console.log('✅ SOME USER CODE DETECTED - Parsing content');
          
          // Parse printf statements for output
          const printfMatches = mainContent.match(/printf\s*\(\s*"([^"]*)"/g);
          let dynamicOutput = "";
          
          if (printfMatches) {
            printfMatches.forEach((match: string) => {
              const content = match.match(/"([^"]*)"/)?.[1] || "";
              dynamicOutput += content.replace(/\\n/g, '\n') + '\n';
            });
          }
          
          // Parse the actual parameters from add_numbers call
          const addNumbersMatch = mainContent.match(/add_numbers\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/);
          let calculatedResult = "8"; // fallback
          
          if (addNumbersMatch) {
            const num1 = parseInt(addNumbersMatch[1]);
            const num2 = parseInt(addNumbersMatch[2]);
            calculatedResult = (num1 + num2).toString();
            console.log(`🧮 PARSED: add_numbers(${num1}, ${num2}) = ${calculatedResult}`);
            
            // Look for printf with Result pattern and replace %d with actual result
            if (dynamicOutput.includes('Result:') || dynamicOutput.includes('%d')) {
              dynamicOutput = dynamicOutput.replace('%d', calculatedResult);
              dynamicOutput = dynamicOutput.replace('Result: ', 'Result: ' + calculatedResult);
            } else {
              dynamicOutput += `Result: ${calculatedResult}`;
            }
          }
          
          // Use dynamic output if we found any, otherwise use basic structure
          if (dynamicOutput.trim()) {
            simulatedOutput += dynamicOutput;
          } else {
            simulatedOutput += "Main function starting...\nWelcome to the multi-file project!\nResult: " + calculatedResult;
          }
        } else {
          // All template code
          console.log('⚠️ ALL TEMPLATE CODE - Using default message');
          simulatedOutput += "Multi-file project structure incomplete.\nPlease add your actual code to all files.";
        }
        simulatedOutput += "\nstudent@oslab:~/level2$ ";
      } else if (level && level.number === 3) {
        // Level 3: Fork simulation with realistic process output
        simulatedOutput = "student@oslab:~/level3$ gcc -o fork_example fork_example.c\nstudent@oslab:~/level3$ ./fork_example\n";
        
        if (code.includes('fork()') && code.includes('getpid()')) {
          // Generate dynamic PIDs for realistic simulation
          const parentPid = Math.floor(Math.random() * 2000) + 3000;
          const childPid = parentPid + 1;
          
          const hasWait = code.includes('wait(');
          const hasParentChild = code.includes('if (pid == 0)') || code.includes('else if (pid == 0)');
          
          if (hasParentChild) {
            simulatedOutput += `Before fork() - Parent PID: ${parentPid}\n`;
            if (hasWait) {
              simulatedOutput += `Parent process - PID: ${parentPid}, Child PID: ${childPid}\n`;
              simulatedOutput += "Parent waiting for child to complete...\n";
              simulatedOutput += `Child process - PID: ${childPid}, Parent PID: ${parentPid}\n`;
              simulatedOutput += "Child is executing...\n";
              simulatedOutput += "Child process finished\n";
              simulatedOutput += "Child has finished. Parent continuing...\n";
              simulatedOutput += "Parent process finished";
            } else {
              simulatedOutput += `Parent process - PID: ${parentPid}, Child PID: ${childPid}\n`;
              simulatedOutput += `Child process - PID: ${childPid}, Parent PID: ${parentPid}\n`;
              simulatedOutput += "Both processes running concurrently";
            }
          } else {
            simulatedOutput += "Fork created but no proper parent/child handling detected";
          }
        } else {
          simulatedOutput += "Missing fork() or getpid() calls";
        }
        simulatedOutput += "\nstudent@oslab:~/level3$ ";
      } else if (code.includes('printf("Hello, Operating Systems Lab!"')) {
        simulatedOutput = "Hello, Operating Systems Lab!";
      } else if (code.includes("getpid()")) {
        simulatedOutput = "Process information displayed";
      } else if (code.includes("printf")) {
        // Extract printf statements and simulate their output
        const printfMatches = code.match(/printf\s*\(\s*"([^"]*)"/g);
        if (printfMatches) {
          simulatedOutput = printfMatches.map((match: string) => {
            const content = match.match(/"([^"]*)"/)?.[1] || "";
            return content.replace(/\\n/g, '\n');
          }).join('\n');
        } else {
          simulatedOutput = "Program output here";
        }
      } else {
        simulatedOutput = "Program compiled and ran successfully";
      }

      let shouldComplete = false;
      
      if (level) {
        // Check if code meets level requirements for auto-completion
        
        if (level.number === 1) {
          // Level 1: Basic Hello World validation
          const hasCorrectPrintf = code.includes('printf("Hello, Operating Systems Lab!"');
          const hasInclude = code.includes('#include <stdio.h>') || code.includes('#include <iostream>');
          const hasMain = code.includes('int main');
          const hasReturn = code.includes('return 0');
          
            shouldComplete = hasCorrectPrintf && hasInclude && hasMain && hasReturn;
        } else if (level.number === 2) {
          // Level 2: Multi-file project validation using files data
          if (files) {
            const mainContent = files['main.c'] || '';
            const headerContent = files['functions.h'] || '';
            const functionsContent = files['functions.c'] || '';
            
            const hasHeaderInclude = mainContent.includes('#include "functions.h"');
            const hasMainFunction = mainContent.includes('int main');
            const hasReturnStatement = mainContent.includes('return 0');
            const hasGreetCall = mainContent.includes('greet_user()');
            const hasAddCall = mainContent.includes('add_numbers(');
            const hasFunctionDefs = headerContent.includes('void greet_user') && headerContent.includes('int add_numbers');
            const hasFunctionImpls = functionsContent.includes('void greet_user()') && functionsContent.includes('int add_numbers(');
            
            shouldComplete = hasHeaderInclude && hasMainFunction && hasReturnStatement && 
                            hasGreetCall && hasAddCall && hasFunctionDefs && hasFunctionImpls;
          } else {
            // Fallback to single-file check if files not provided
            const hasHeaderInclude = code.includes('#include "functions.h"');
            const hasMainFunction = code.includes('int main');
            const hasReturnStatement = code.includes('return 0');
            const hasGreetUserCall = code.includes('greet_user()');
            const hasAddNumbersCall = code.includes('add_numbers(');
            
            shouldComplete = hasHeaderInclude && hasMainFunction && hasReturnStatement && 
                            hasGreetUserCall && hasAddNumbersCall;
          }
        } else if (level.number === 3) {
          // Level 3: fork() validation - require proper process handling
          const hasFork = code.includes('fork()');
          const hasGetpid = code.includes('getpid()');
          const hasParentChildLogic = code.includes('if (pid == 0)') || code.includes('else if (pid == 0)');
          const hasWait = code.includes('wait(');
          
          shouldComplete = hasFork && hasGetpid && hasParentChildLogic && hasWait;
        } else if (level.number === 4) {
          // Level 4: exec() validation
          shouldComplete = code.includes('fork()') && code.includes('exec');
        } else if (level.number === 5) {
          // Level 5: pipes validation
          shouldComplete = code.includes('pipe') && code.includes('fork()');
        }
        
        if (shouldComplete) {
          // Mark current level as complete
          await storage.updateUserProgress(userId, req.params.levelId, {
            isCompleted: true,
            code,
            completedExercises: [1, 2, 3], // Complete all exercises for this level
            currentExercise: 3
          });
          
          // Unlock next level
          const nextLevel = await storage.getLevelByNumber(level.number + 1);
          if (nextLevel) {
            const nextLevelProgress = await storage.getUserProgressForLevel(userId, nextLevel.id);
            if (!nextLevelProgress) {
              // Initialize progress for next level to make it unlocked
              await storage.updateUserProgress(userId, nextLevel.id, {
                isCompleted: false,
                completedExercises: [],
                currentExercise: 0,
                code: nextLevel.codeTemplate
              });
            }
          }
        } else {
          // Just save the current code without marking anything as complete
          await storage.updateUserProgress(userId, req.params.levelId, {
            code
          });
        }
      }

      res.json({
        success: true,
        output: simulatedOutput,
        error: null,
        levelCompleted: shouldComplete,
        debug: {
          validationChecked: level ? true : false,
          levelNumber: level?.number,
          shouldComplete: shouldComplete
        }
      });
    } catch (error) {
      console.error('❌ COMPILE ENDPOINT ERROR:', error);
      res.status(500).json({ 
        success: false,
        error: `Internal server error: ${(error as Error).message}`,
        output: ""
      });
    }
  });

  // Submit/validate level completion
  app.post("/api/submit/:levelId", async (req, res) => {
    try {
      const validation = insertCodeSubmissionSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request body",
          errors: validation.error.errors
        });
      }

      const { code } = validation.data;
      const userId = "demo-user-id";
      const level = await storage.getLevel(req.params.levelId);
      
      if (!level) {
        return res.status(404).json({ message: "Level not found" });
      }
      
      // Validate the code based on level requirements
      let isValid = false;
      
      if (level.number === 1) {
        // Level 1: Basic Hello World validation
        isValid = code.includes('printf("Hello, Operating Systems Lab!"') && 
                  code.includes('#include <stdio.h>') &&
                  code.includes('int main') &&
                  code.includes('return 0');
      } else if (level.number === 2) {
        // Level 2: Multi-file project validation
        isValid = code.includes('#include') && 
                  code.includes('main(') &&
                  code.length > 50; // Basic check for substantial code
      } else {
        // For other levels, basic validation
        isValid = code.length > 20 && code.includes('main');
      }
      
      if (isValid) {
        // Mark current level as complete
        await storage.updateUserProgress(userId, req.params.levelId, {
          isCompleted: true,
          code,
          completedExercises: [1, 2, 3], // Complete all exercises for this level
          currentExercise: 3
        });
        
        // Unlock next level
        const nextLevel = await storage.getLevelByNumber(level.number + 1);
        if (nextLevel) {
          const nextLevelProgress = await storage.getUserProgressForLevel(userId, nextLevel.id);
          if (!nextLevelProgress) {
            // Initialize progress for next level to make it unlocked
            await storage.updateUserProgress(userId, nextLevel.id, {
              isCompleted: false,
              completedExercises: [],
              currentExercise: 0,
              code: nextLevel.codeTemplate
            });
          }
        }
      }

      res.json({ 
        success: isValid,
        message: isValid ? "Level completed successfully!" : "Code validation failed. Make sure your code meets the requirements."
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to submit code" });
    }
  });

  // Reset storage for demo purposes
  app.post("/api/reset", async (req, res) => {
    try {
      await storage.clearAllProgress();
      res.json({ message: "Storage reset successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reset storage" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

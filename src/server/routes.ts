import type { Express } from 'express';
import { storage } from './storage.js';
import { simulateCompilation } from './compiler.js';
import { generateLevels } from './levelGenerator.js';

export function setupRoutes(app: Express) {
  // Initialize levels on startup
  initializeLevels();

  // Get all levels
  app.get('/api/levels', async (req, res) => {
    try {
      const levels = await storage.getLevels();
      res.json(levels);
    } catch (error) {
      console.error('Error fetching levels:', error);
      res.status(500).json({ error: 'Failed to fetch levels' });
    }
  });

  // Get user progress
  app.get('/api/progress', async (req, res) => {
    try {
      // Demo user ID - in production this would come from session
      const userId = 1;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error('Error fetching progress:', error);
      res.status(500).json({ error: 'Failed to fetch progress' });
    }
  });

  // Compile code
  app.post('/api/compile/:levelId', async (req, res) => {
    try {
      const { levelId } = req.params;
      const { code, files } = req.body;
      
      console.log('🚀 COMPILE ENDPOINT CALLED:', {
        levelId,
        hasBody: !!req.body,
        bodyKeys: Object.keys(req.body || {})
      });

      const level = await storage.getLevel(levelId);
      if (!level) {
        return res.status(404).json({ error: 'Level not found' });
      }

      // Simulate compilation and execution
      const result = simulateCompilation(code, files, level);
      
      // Check if level should be completed
      const shouldComplete = checkLevelCompletion(code, level);
      
      if (shouldComplete && result.success) {
        // Mark level as completed for demo user
        await storage.createOrUpdateProgress(1, levelId, {
          isCompleted: true,
          codeSubmitted: code
        });
        result.levelCompleted = true;
      }

      res.json(result);
    } catch (error) {
      console.error('Error compiling code:', error);
      res.status(500).json({ error: 'Compilation failed' });
    }
  });

  // Submit code for evaluation
  app.post('/api/submit/:levelId', async (req, res) => {
    try {
      const { levelId } = req.params;
      const { exerciseNumber, code } = req.body;
      
      const level = await storage.getLevel(levelId);
      if (!level) {
        return res.status(404).json({ error: 'Level not found' });
      }

      // Evaluate submission
      const isCorrect = evaluateSubmission(code, level);
      
      // Save submission
      await storage.submitCode(1, levelId, {
        exerciseNumber,
        code,
        isCorrect
      });

      res.json({ isCorrect });
    } catch (error) {
      console.error('Error submitting code:', error);
      res.status(500).json({ error: 'Submission failed' });
    }
  });
}

async function initializeLevels() {
  try {
    const existingLevels = await storage.getLevels();
    if (existingLevels.length === 0) {
      console.log('Initializing levels...');
      await generateLevels();
      console.log('Levels initialized successfully');
    }
  } catch (error) {
    console.error('Error initializing levels:', error);
  }
}

function checkLevelCompletion(code: string, level: any): boolean {
  switch (level.number) {
    case 1:
      return code.includes('printf("Hello, Operating Systems Lab!"') && 
             code.includes('#include <stdio.h>') &&
             code.includes('int main') &&
             code.includes('return 0');
    case 2:
      return code.includes('#include "functions.h"') ||
             (code.includes('void greet_user') && code.includes('int add_numbers'));
    case 3:
      return code.includes('fork()') && 
             code.includes('getpid()') &&
             code.includes('wait(');
    case 4:
      return code.includes('fork()') && 
             (code.includes('execl(') || code.includes('execv('));
    case 5:
      return code.includes('pipe(') && 
             code.includes('read(') && 
             code.includes('write(');
    default:
      return false;
  }
}

function evaluateSubmission(code: string, level: any): boolean {
  return checkLevelCompletion(code, level);
}
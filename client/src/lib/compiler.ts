// Simulated C compiler for the browser
// In a real implementation, this would use WebAssembly/Emscripten

export interface CompilationResult {
  success: boolean;
  output?: string;
  errors?: string[];
  warnings?: string[];
  executionResult?: string;
}

export class BrowserCompiler {
  async compile(code: string, fileName: string = 'main.c'): Promise<CompilationResult> {
    // Simulate compilation delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Basic syntax checking
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for basic C syntax
    if (!code.includes('int main')) {
      errors.push('error: missing main function');
    }

    if (!code.includes('#include')) {
      warnings.push('warning: no include statements found');
    }

    if (code.includes('printf') && !code.includes('#include <stdio.h>')) {
      errors.push('error: printf used without including stdio.h');
    }

    if (errors.length > 0) {
      return {
        success: false,
        errors,
        warnings
      };
    }

    // Simulate successful compilation and execution
    const executionResult = this.simulateExecution(code);

    return {
      success: true,
      warnings,
      executionResult,
      output: `Compilation successful. Generated ${fileName.replace('.c', '')}`
    };
  }

  private simulateExecution(code: string): string {
    // Simple pattern matching to simulate program output
    if (code.includes('printf("Hello, Operating Systems Lab!"')) {
      return 'Hello, Operating Systems Lab!';
    }

    if (code.includes('fork()') && code.includes('getpid()')) {
      // This should be handled by the server now
      return 'Process output handled by server';
    }

    if (code.includes('exec')) {
      return 'Process replaced with new program\ntotal 8\n-rwxr-xr-x 1 user user 8760 Jan 1 12:00 program';
    }

    if (code.includes('pipe') && code.includes('fork()')) {
      return 'Parent: Sending data through pipe\nChild: Received data from pipe\nData: Hello from parent!';
    }

    // Extract printf statements for basic output simulation
    const printfMatches = code.match(/printf\s*\(\s*"([^"]*)"[^)]*\)/g);
    if (printfMatches) {
      return printfMatches
        .map(match => {
          const content = match.match(/"([^"]*)"/);
          return content ? content[1].replace(/\\n/g, '\n') : '';
        })
        .filter(Boolean)
        .join('\n');
    }

    return 'Program executed successfully';
  }

  async validateExercise(code: string, levelNumber: number, exerciseNumber: number): Promise<boolean> {
    const result = await this.compile(code);
    
    if (!result.success) {
      return false;
    }

    // Level-specific validation
    switch (levelNumber) {
      case 1:
        return code.includes('printf') && 
               code.includes('Hello') && 
               (result.executionResult?.includes('Hello, Operating Systems Lab!') || false);
      
      case 2:
        return code.includes('#include') && 
               (code.includes('.h') || exerciseNumber === 3);
      
      case 3:
        return code.includes('fork()') && 
               code.includes('getpid()') && 
               (result.executionResult?.includes('PID:') || false);
      
      case 4:
        return code.includes('fork()') && 
               code.includes('exec') && 
               result.success;
      
      case 5:
        return code.includes('pipe') && 
               code.includes('fork()') && 
               result.success;
      
      default:
        return result.success;
    }
  }
}

export const compiler = new BrowserCompiler();

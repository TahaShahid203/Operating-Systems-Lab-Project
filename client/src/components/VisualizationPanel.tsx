import type { Level, UserProgress } from "@shared/schema";
import EnhancedProcessTreeVisualizer from "./EnhancedProcessTreeVisualizer";
import MemoryLayoutVisualizer from "./MemoryLayoutVisualizer";
import PipeVisualizationPanel from "./PipeVisualizationPanel";

interface VisualizationPanelProps {
  level: Level | undefined;
  progress: UserProgress | undefined;
  timeSpent: number;
  onNextLevel: () => void;
  canProceed: boolean;
  executionOutput?: string;
  isRunning?: boolean;
}

export default function VisualizationPanel({
  level,
  progress,
  timeSpent,
  onNextLevel,
  canProceed,
  executionOutput = '',
  isRunning = false
}: VisualizationPanelProps) {
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getVisualizationTitle = (levelNumber: number) => {
    switch (levelNumber) {
      case 1: return "Compilation Stages";
      case 2: return "Dependency Graph";
      case 3: return "Process Tree Visualizer";
      case 4: return "Process Memory";
      case 5: return "Pipe Communication";
      default: return "Visualization";
    }
  };

  const renderVisualization = () => {
    if (!level) return null;

    switch (level.number) {
      case 1:
        return (
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  .c
                </div>
                <div>
                  <div className="font-medium text-secondary">Source Code</div>
                  <div className="text-sm text-muted-foreground">main.c</div>
                </div>
              </div>
              
              <div className="flex justify-center">
                <i className="fas fa-arrow-down text-muted-foreground"></i>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <div className="w-10 h-10 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  GCC
                </div>
                <div>
                  <div className="font-medium text-secondary">Compiler</div>
                  <div className="text-sm text-muted-foreground">Processing...</div>
                </div>
              </div>
              
              <div className="flex justify-center">
                <i className="fas fa-arrow-down text-muted-foreground"></i>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  EXE
                </div>
                <div>
                  <div className="font-medium text-secondary">Executable</div>
                  <div className="text-sm text-muted-foreground">Ready to run</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="space-y-3">
              <div className="text-center font-medium text-secondary mb-4">Build Dependencies</div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-surface border border-border rounded text-center">
                  <i className="fas fa-file-code text-blue-500 text-xl mb-2"></i>
                  <div className="text-sm font-medium">main.c</div>
                </div>
                <div className="p-3 bg-surface border border-border rounded text-center">
                  <i className="fas fa-file-alt text-purple-500 text-xl mb-2"></i>
                  <div className="text-sm font-medium">functions.h</div>
                </div>
              </div>
              
              <div className="flex justify-center py-2">
                <i className="fas fa-arrow-down text-muted-foreground"></i>
              </div>
              
              <div className="p-3 bg-primary/10 border border-primary/30 rounded text-center">
                <i className="fas fa-cogs text-primary text-xl mb-2"></i>
                <div className="text-sm font-medium">Makefile</div>
                <div className="text-xs text-muted-foreground">Automates build</div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <EnhancedProcessTreeVisualizer 
            code={progress?.code || ""} 
            executionOutput={executionOutput}
            isRunning={isRunning}
          />
        );

      case 4:
        return (
          <MemoryLayoutVisualizer 
            code={progress?.code || ""} 
            executionOutput={executionOutput}
            isRunning={isRunning}
          />
        );

      case 5:
        return (
          <PipeVisualizationPanel 
            code={progress?.code || ""} 
            executionOutput={executionOutput}
            isRunning={isRunning}
          />
        );

      default:
        return (
          <div className="bg-muted/50 rounded-lg p-4 text-center">
            <i className="fas fa-chart-line text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">Visualization will appear here</p>
          </div>
        );
    }
  };

  if (!level) {
    return (
      <aside className="w-96 bg-surface border-l border-border flex items-center justify-center">
        <p className="text-muted-foreground">Select a level to see visualization</p>
      </aside>
    );
  }

  const completedExercises = progress?.completedExercises?.length || 0;
  const totalExercises = level.exercises.length;

  return (
    <aside className="w-96 bg-surface border-l border-border overflow-y-auto" data-testid="visualization-panel">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-secondary" data-testid="visualization-title">
            {getVisualizationTitle(level.number)}
          </h3>
          <button className="p-1 text-muted-foreground hover:text-primary" data-testid="button-refresh-viz">
            <i className="fas fa-sync-alt text-sm"></i>
          </button>
        </div>

        {/* Visualization */}
        <div className="mb-6" data-testid="visualization-content">
          {renderVisualization()}
        </div>

        {/* Concept Explanation */}
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 mb-6" data-testid="concept-explanation">
          <h4 className="font-medium text-secondary mb-2 flex items-center">
            <i className="fas fa-lightbulb text-warning mr-2"></i>
            {level.concept.split(' - ')[0]}
          </h4>
          <p className="text-sm text-muted-foreground mb-3">
            {level.description}
          </p>
          {level.number === 3 && (
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-start space-x-2">
                <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5">1</span>
                <span>Process calls fork() system call</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5">2</span>
                <span>OS creates exact copy of parent process</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5">3</span>
                <span>Both processes continue from fork() point</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5">4</span>
                <span>Parent gets child PID, child gets 0</span>
              </div>
            </div>
          )}
        </div>

        {/* Exercise Progress */}
        <div className="bg-surface border border-border rounded-lg p-4" data-testid="exercise-progress">
          <h4 className="font-medium text-secondary mb-3">Exercise Progress</h4>
          <div className="space-y-3">
            {level.exercises.map((exercise, index) => {
              const exerciseNumber = index + 1;
              const isCompleted = progress?.completedExercises?.includes(exerciseNumber) || false;
              const isCurrent = (progress?.currentExercise || 0) >= exerciseNumber;
              
              return (
                <div key={exerciseNumber} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <i className={`${
                      isCompleted 
                        ? "fas fa-check-circle text-accent" 
                        : isCurrent
                          ? "fas fa-circle text-primary border-2 border-primary rounded-full"
                          : "far fa-circle text-muted-foreground"
                    }`}></i>
                    <span className="text-sm">{exercise.title}</span>
                  </div>
                  <span className={`text-xs font-medium ${
                    isCompleted 
                      ? "text-accent" 
                      : isCurrent 
                        ? "text-primary" 
                        : "text-muted-foreground"
                  }`}>
                    {isCompleted ? "Complete" : isCurrent ? "Current" : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-surface border-t border-border px-6 py-3" data-testid="visualization-footer">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors" 
              data-testid="button-hint"
              onClick={() => {
                const hints = {
                  1: "Make sure you include #include <stdio.h> at the top and use printf() to display the message. Don't forget the main() function and return 0!",
                  2: "Create separate .c and .h files. Use #include \"filename.h\" for your custom headers and write a Makefile with build rules.",
                  3: "Use fork() to create a child process. Check the return value: 0 means you're in the child, positive means you're in the parent.",
                  4: "Combine fork() with exec() family functions. The child process should call exec() to replace itself with a new program.",
                  5: "Create a pipe with pipe(), then use fork(). Parent writes to pipe[1], child reads from pipe[0]. Close unused ends!"
                };
                alert(hints[level?.number as keyof typeof hints] || "Study the instructions carefully and break down the problem into smaller steps.");
              }}
            >
              <i className="fas fa-lightbulb"></i>
              <span>Need a hint?</span>
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <i className="fas fa-clock"></i>
              <span>Time spent: <span className="font-medium" data-testid="time-spent">{formatTime(timeSpent)}</span></span>
            </div>
            <button 
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                canProceed 
                  ? "bg-primary text-primary-foreground hover:bg-primary/80" 
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
              onClick={canProceed ? onNextLevel : undefined}
              disabled={!canProceed}
              data-testid="button-next-level"
            >
              Next Level
              <i className="fas fa-arrow-right ml-2"></i>
            </button>
          </div>
        </div>
      </footer>
    </aside>
  );
}

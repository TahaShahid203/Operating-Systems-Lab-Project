import type { Level } from "@shared/schema";

interface AppHeaderProps {
  currentLevel: Level | undefined;
  completedLevels: number;
  totalLevels: number;
  progressPercentage: number;
  onShowHelp: () => void;
  onToggleSettings: () => void;
}

export default function AppHeader({
  currentLevel,
  completedLevels,
  totalLevels,
  progressPercentage,
  onShowHelp,
  onToggleSettings
}: AppHeaderProps) {
  return (
    <header className="bg-surface shadow-sm border-b border-border sticky top-0 z-50" data-testid="app-header">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <i className="fas fa-terminal text-primary text-xl" data-testid="app-logo"></i>
            <h1 className="text-xl font-semibold text-secondary" data-testid="app-title">
              OS Lab Learning Platform
            </h1>
          </div>
          {currentLevel && (
            <div className="hidden md:flex items-center space-x-2 ml-8" data-testid="current-level-info">
              <span className="text-sm text-muted-foreground">Current Level:</span>
              <span 
                className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium"
                data-testid="level-number"
              >
                Level {currentLevel.number}
              </span>
              <span 
                className="text-sm font-medium text-secondary"
                data-testid="level-title"
              >
                {currentLevel.title}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Progress indicator */}
          <div className="hidden lg:flex items-center space-x-2" data-testid="progress-indicator">
            <span className="text-sm text-muted-foreground">Progress:</span>
            <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-300" 
                style={{ width: `${progressPercentage}%` }}
                data-testid="progress-bar"
              ></div>
            </div>
            <span 
              className="text-sm font-medium text-secondary"
              data-testid="progress-text"
            >
              {completedLevels}/{totalLevels}
            </span>
          </div>
          
          <button 
            className="p-2 text-muted-foreground hover:text-primary transition-colors" 
            onClick={onShowHelp}
            data-testid="button-help"
          >
            <i className="fas fa-question-circle text-lg"></i>
          </button>
          
          <button 
            className="p-2 text-muted-foreground hover:text-primary transition-colors" 
            onClick={onToggleSettings}
            data-testid="button-settings"
          >
            <i className="fas fa-cog text-lg"></i>
          </button>
        </div>
      </div>
    </header>
  );
}

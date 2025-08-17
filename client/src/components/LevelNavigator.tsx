import type { Level, UserProgress } from "@shared/schema";

interface LevelNavigatorProps {
  levels: Level[];
  progressData: UserProgress[];
  selectedLevelId: string | null;
  onLevelSelect: (levelId: string) => void;
  visible: boolean;
  onToggle: () => void;
}

export default function LevelNavigator({
  levels,
  progressData,
  selectedLevelId,
  onLevelSelect,
  visible,
  onToggle
}: LevelNavigatorProps) {
  const getLevelProgress = (levelId: string) => {
    return progressData.find(p => p.levelId === levelId);
  };

  const isLevelUnlocked = (level: Level) => {
    if (level.number === 1) return true; // First level is always unlocked
    
    // Check if previous level is completed
    const previousLevel = levels.find(l => l.number === level.number - 1);
    if (!previousLevel) return false;
    
    const previousProgress = getLevelProgress(previousLevel.id);
    const isUnlocked = previousProgress?.isCompleted || false;
    
    // Also check if this level has any progress (which means it was unlocked)
    const currentProgress = getLevelProgress(level.id);
    return isUnlocked || (currentProgress !== undefined);
  };

  const renderLevelCard = (level: Level) => {
    const progress = getLevelProgress(level.id);
    const isUnlocked = isLevelUnlocked(level);
    const isSelected = level.id === selectedLevelId;
    const isCompleted = progress?.isCompleted || false;
    
    let cardClass = "rounded-lg p-4 cursor-pointer transition-colors ";
    if (isCompleted) {
      cardClass += "bg-accent/10 border border-accent/30 hover:bg-accent/20";
    } else if (isSelected) {
      cardClass += "bg-primary/10 border-2 border-primary";
    } else if (isUnlocked) {
      cardClass += "bg-surface border border-border hover:bg-accent/5";
    } else {
      cardClass += "bg-muted border border-border cursor-not-allowed opacity-60";
    }

    const completedExercises = progress?.completedExercises?.length || 0;
    const totalExercises = level.exercises.length;
    const progressPercentage = totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0;

    return (
      <div
        key={level.id}
        className={cardClass}
        onClick={isUnlocked ? () => onLevelSelect(level.id) : undefined}
        data-testid={`level-card-${level.number}`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
              isCompleted 
                ? "bg-accent text-accent-foreground" 
                : isSelected 
                  ? "bg-primary text-primary-foreground"
                  : isUnlocked
                    ? "bg-muted-foreground text-background"
                    : "bg-muted text-muted-foreground"
            }`}>
              {isCompleted ? (
                <i className="fas fa-check text-xs"></i>
              ) : isUnlocked ? (
                level.number
              ) : (
                <i className="fas fa-lock text-xs"></i>
              )}
            </div>
            <span className={`font-medium ${isSelected ? "text-primary" : isUnlocked ? "text-secondary" : "text-muted-foreground"}`}>
              Level {level.number}
            </span>
            {isSelected && (
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                Current
              </span>
            )}
          </div>
          {isUnlocked && (
            <i className="fas fa-chevron-right text-xs text-muted-foreground"></i>
          )}
        </div>
        
        <h3 className={`font-medium mb-1 ${isUnlocked ? "text-foreground" : "text-muted-foreground"}`}>
          {level.title}
        </h3>
        <p className={`text-sm ${isUnlocked ? "text-muted-foreground" : "text-muted-foreground/60"}`}>
          {level.description}
        </p>
        
        {isCompleted && (
          <div className="mt-2 flex items-center space-x-2">
            <i className="fas fa-star text-yellow-400 text-xs"></i>
            <i className="fas fa-star text-yellow-400 text-xs"></i>
            <i className="fas fa-star text-yellow-400 text-xs"></i>
            <span className="text-xs text-muted-foreground">100% Complete</span>
          </div>
        )}
        
        {isUnlocked && !isCompleted && progress && totalExercises > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{completedExercises}/{totalExercises} exercises</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const getCurrentObjectives = () => {
    if (!selectedLevelId) return [];
    const selectedLevel = levels.find(l => l.id === selectedLevelId);
    const progress = selectedLevel ? getLevelProgress(selectedLevel.id) : null;
    
    if (!selectedLevel) return [];
    
    return selectedLevel.objectives.map((objective, index) => ({
      text: objective,
      completed: progress?.completedExercises?.includes(index + 1) || false
    }));
  };

  if (!visible) {
    return (
      <button
        className="fixed left-0 top-1/2 transform -translate-y-1/2 bg-surface border border-border rounded-r-lg p-2 z-40 lg:hidden"
        onClick={onToggle}
        data-testid="button-show-sidebar"
      >
        <i className="fas fa-chevron-right"></i>
      </button>
    );
  }

  return (
    <aside className="w-80 bg-surface border-r border-border overflow-y-auto" data-testid="level-navigator">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-secondary">Learning Path</h2>
          <button 
            className="lg:hidden p-1 text-muted-foreground hover:text-primary" 
            onClick={onToggle}
            data-testid="button-close-sidebar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="space-y-3" data-testid="levels-list">
          {levels.map(renderLevelCard)}
        </div>

        {/* Current Objectives */}
        <div className="mt-8 p-4 bg-warning/10 border border-warning/30 rounded-lg" data-testid="current-objectives">
          <h3 className="font-medium text-secondary mb-2 flex items-center">
            <i className="fas fa-bullseye text-warning mr-2"></i>
            Current Objectives
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {getCurrentObjectives().map((objective, index) => (
              <li key={index} className="flex items-start space-x-2">
                <i className={`${
                  objective.completed 
                    ? "fas fa-check-circle text-accent" 
                    : "fas fa-circle text-muted"
                } mt-0.5 text-xs`}></i>
                <span className={objective.completed ? "line-through text-muted-foreground/70" : ""}>
                  {objective.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

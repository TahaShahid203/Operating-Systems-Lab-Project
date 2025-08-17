import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import LevelNavigator from "@/components/LevelNavigator";
import CodeEditor from "@/components/CodeEditor";
import VisualizationPanel from "@/components/VisualizationPanel";
import HelpModal from "@/components/HelpModal";
import { useProgress } from "@/hooks/useProgress";
import type { Level } from "@shared/schema";

export default function Dashboard() {
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [timeSpent, setTimeSpent] = useState(0);
  const [executionState, setExecutionState] = useState({ output: '', isRunning: false });

  const { data: levels = [] } = useQuery<Level[]>({
    queryKey: ['/api/levels']
  });

  const { progressData, isLoading: progressLoading } = useProgress();

  // Auto-select first available level
  useEffect(() => {
    if (levels.length > 0 && !selectedLevelId) {
      const firstLevel = levels.find(level => level.isUnlocked) || levels[0];
      setSelectedLevelId(firstLevel.id);
    }
  }, [levels, selectedLevelId]);

  // Time tracking
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const selectedLevel = levels.find(level => level.id === selectedLevelId);
  const currentProgress = selectedLevel ? progressData.find(p => p.levelId === selectedLevel.id) : null;

  const handleLevelSelect = (levelId: string) => {
    setSelectedLevelId(levelId);
  };

  const handleNextLevel = () => {
    if (!selectedLevel) return;
    const nextLevel = levels.find(level => level.number === selectedLevel.number + 1);
    if (nextLevel) {
      setSelectedLevelId(nextLevel.id);
    }
  };

  const completedLevels = progressData.filter(p => p.isCompleted).length;
  const totalLevels = levels.length;
  const progressPercentage = totalLevels > 0 ? (completedLevels / totalLevels) * 100 : 0;

  if (progressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your learning progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader
        currentLevel={selectedLevel}
        completedLevels={completedLevels}
        totalLevels={totalLevels}
        progressPercentage={progressPercentage}
        onShowHelp={() => setShowHelpModal(true)}
        onToggleSettings={() => {}}
      />
      
      <div className="flex h-screen pt-0">
        <LevelNavigator
          levels={levels}
          progressData={progressData}
          selectedLevelId={selectedLevelId}
          onLevelSelect={handleLevelSelect}
          visible={sidebarVisible}
          onToggle={() => setSidebarVisible(!sidebarVisible)}
        />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-1 overflow-hidden">
            <CodeEditor
              level={selectedLevel}
              progress={currentProgress || undefined}
              onExecutionStateChange={setExecutionState}
            />
            
            <VisualizationPanel
              level={selectedLevel}
              progress={currentProgress || undefined}
              timeSpent={timeSpent}
              onNextLevel={handleNextLevel}
              canProceed={currentProgress?.isCompleted || false}
              executionOutput={executionState.output}
              isRunning={executionState.isRunning}
            />
          </div>
        </main>
      </div>

      <HelpModal
        level={selectedLevel}
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}

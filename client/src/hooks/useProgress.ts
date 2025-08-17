import { useQuery } from "@tanstack/react-query";
import type { UserProgress } from "@shared/schema";

export function useProgress() {
  const { data: progressData = [], isLoading } = useQuery<UserProgress[]>({
    queryKey: ['/api/progress']
  });

  const getProgressForLevel = (levelId: string) => {
    return progressData.find(p => p.levelId === levelId);
  };

  const isLevelCompleted = (levelId: string) => {
    const progress = getProgressForLevel(levelId);
    return progress?.isCompleted || false;
  };

  const getCompletedLevelsCount = () => {
    return progressData.filter(p => p.isCompleted).length;
  };

  const getCurrentExercise = (levelId: string) => {
    const progress = getProgressForLevel(levelId);
    return progress?.currentExercise || 0;
  };

  const getCompletedExercises = (levelId: string) => {
    const progress = getProgressForLevel(levelId);
    return progress?.completedExercises || [];
  };

  return {
    progressData,
    isLoading,
    getProgressForLevel,
    isLevelCompleted,
    getCompletedLevelsCount,
    getCurrentExercise,
    getCompletedExercises
  };
}

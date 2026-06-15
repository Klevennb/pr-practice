import type { TutorialProgress } from "./types";

export const tutorialSteps = [
  "welcome",
  "diff-view",
  "file-view",
  "hint",
  "select-line",
  "category",
  "note-decision",
  "submit",
  "feedback"
] as const;

export function initialTutorialProgress(): TutorialProgress {
  return {
    id: "tutorial",
    status: "not-started",
    currentStep: 0,
    completedActions: [],
    updatedAt: new Date().toISOString()
  };
}

export function startTutorial(progress: TutorialProgress, replay = false): TutorialProgress {
  return {
    ...progress,
    status: "in-progress",
    currentStep: replay || progress.status !== "in-progress" ? 0 : progress.currentStep,
    completedActions: replay || progress.status !== "in-progress" ? [] : progress.completedActions,
    updatedAt: new Date().toISOString()
  };
}

export function completeTutorialAction(
  progress: TutorialProgress,
  action: (typeof tutorialSteps)[number]
): TutorialProgress {
  const expected = tutorialSteps[progress.currentStep];
  if (action !== expected) return progress;
  const completedActions = [...new Set([...progress.completedActions, action])];
  const isComplete = completedActions.length === tutorialSteps.length;
  return {
    ...progress,
    status: isComplete ? "completed" : "in-progress",
    currentStep: isComplete ? tutorialSteps.length - 1 : progress.currentStep + 1,
    completedActions,
    updatedAt: new Date().toISOString()
  };
}

export function skipTutorial(progress: TutorialProgress): TutorialProgress {
  return { ...progress, status: "skipped", updatedAt: new Date().toISOString() };
}

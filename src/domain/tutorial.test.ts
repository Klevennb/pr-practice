import { describe, expect, it } from "vitest";
import {
  completeTutorialAction,
  initialTutorialProgress,
  skipTutorial,
  startTutorial,
  tutorialSteps
} from "./tutorial";

describe("Tutorial state", () => {
  it("advances only when the expected action occurs", () => {
    const started = startTutorial(initialTutorialProgress());
    expect(completeTutorialAction(started, "hint")).toEqual(started);
    expect(completeTutorialAction(started, "welcome").currentStep).toBe(1);
  });

  it("completes after every required workflow action", () => {
    let progress = startTutorial(initialTutorialProgress());
    for (const action of tutorialSteps) {
      progress = completeTutorialAction(progress, action);
    }
    expect(progress.status).toBe("completed");
    expect(progress.completedActions).toHaveLength(tutorialSteps.length);
  });

  it("resumes only an in-progress tutorial", () => {
    const inProgress = completeTutorialAction(startTutorial(initialTutorialProgress()), "welcome");
    expect(startTutorial(inProgress).currentStep).toBe(1);

    const replayed = startTutorial({ ...inProgress, status: "completed" }, true);
    expect(replayed.currentStep).toBe(0);
    expect(replayed.completedActions).toEqual([]);
  });

  it("records an intentional skip", () => {
    expect(skipTutorial(initialTutorialProgress()).status).toBe("skipped");
  });
});

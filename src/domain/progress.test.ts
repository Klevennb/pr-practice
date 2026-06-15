import { describe, expect, it } from "vitest";
import { challenges } from "../content/challenges";
import { gradeReview } from "./grading";
import { calculateProgress } from "./progress";
import type { ActiveReview } from "./types";

const challenge = challenges[1]!;

function completedResult(found: boolean, archived = false) {
  const now = "2026-06-13T00:00:00.000Z";
  const review: ActiveReview = {
    id: "active",
    challengeId: challenge.id,
    challengeVersion: challenge.version,
    scope: ["Correctness"],
    findings: found
      ? [
          {
            id: "finding",
            filePath: "src/ProductSearch.tsx",
            startLine: 6,
            endLine: 6,
            category: "Correctness",
            createdAt: now
          }
        ]
      : [],
    hintLevels: {},
    selectedFilePath: "src/ProductSearch.tsx",
    view: "diff",
    startedAt: now,
    updatedAt: now
  };
  return { ...gradeReview(review, challenge, now), archived };
}

describe("calculateProgress", () => {
  it("excludes archived reviews from private progress", () => {
    const progress = calculateProgress([completedResult(true), completedResult(false, true)]);
    expect(progress.totalReviews).toBe(1);
    expect(progress.averageGrade).toBe(100);
    expect(progress.categoryAccuracy.Correctness).toBe(100);
  });
});

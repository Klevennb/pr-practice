import Dexie from "dexie";
import { beforeEach, describe, expect, it } from "vitest";
import { challenges } from "../content/challenges";
import { gradeReview } from "../domain/grading";
import type { ActiveReview } from "../domain/types";
import { db, DexieReviewRepository } from "./db";

const repository = new DexieReviewRepository();

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe("DexieReviewRepository", () => {
  it("atomically replaces the active review with an immutable result", async () => {
    const challenge = challenges[1]!;
    const now = "2026-06-13T00:00:00.000Z";
    const review: ActiveReview = {
      id: "active",
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      scope: ["Correctness"],
      findings: [],
      hintLevels: {},
      selectedFilePath: challenge.files[0]!.path,
      view: "diff",
      startedAt: now,
      updatedAt: now
    };

    await repository.saveActiveReview(review);
    const result = gradeReview(review, challenge, now);
    await repository.submitReview(result);

    expect(await repository.getActiveReview()).toBeNull();
    expect(await repository.getResult(result.id)).toEqual(result);
  });

  it("does not let a stale autosave recreate a terminal review", async () => {
    const challenge = challenges[1]!;
    const now = "2026-06-13T00:00:00.000Z";
    const review: ActiveReview = {
      id: "active",
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      scope: ["Correctness"],
      findings: [],
      hintLevels: {},
      selectedFilePath: challenge.files[0]!.path,
      view: "diff",
      startedAt: now,
      updatedAt: now
    };

    await repository.saveActiveReview(review);
    await repository.abandonActiveReview();
    await repository.updateActiveReview({
      ...review,
      updatedAt: "2026-06-13T00:00:01.000Z"
    });

    expect(await repository.getActiveReview()).toBeNull();
  });

  it("archives without deleting a result", async () => {
    const challenge = challenges[1]!;
    const now = "2026-06-13T00:00:00.000Z";
    const review: ActiveReview = {
      id: "active",
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      scope: ["Correctness"],
      findings: [],
      hintLevels: {},
      selectedFilePath: challenge.files[0]!.path,
      view: "diff",
      startedAt: now,
      updatedAt: now
    };
    const result = gradeReview(review, challenge, now);
    await repository.submitReview(result);
    await repository.setArchived(result.id, true);

    expect((await repository.getResult(result.id))?.archived).toBe(true);
  });

  it("stores tutorial and guide reading state separately", async () => {
    await repository.saveTutorialProgress({
      id: "tutorial",
      status: "in-progress",
      currentStep: 3,
      completedActions: ["welcome", "diff-view", "file-view"],
      updatedAt: "2026-06-14T00:00:00.000Z"
    });
    await repository.saveGuideReadingState({
      id: "guide",
      readIds: ["sql-injection"],
      bookmarkedIds: ["sql-injection"],
      recentViews: [{ exampleId: "sql-injection", viewedAt: "2026-06-14T00:00:00.000Z" }]
    });

    expect((await repository.getTutorialProgress()).currentStep).toBe(3);
    expect((await repository.getGuideReadingState()).bookmarkedIds).toEqual(["sql-injection"]);
  });

  it("upgrades a version 1 database without losing review data", async () => {
    await db.close();
    await db.delete();
    const legacy = new Dexie("pr-review-practice");
    legacy.version(1).stores({
      activeReviews: "id, challengeId, updatedAt",
      results: "id, challengeId, completedAt, archived",
      settings: "id"
    });
    await legacy.open();
    await legacy.table("settings").put({
      id: "learner",
      preferredTechnologies: ["TypeScript"]
    });
    legacy.close();

    await db.open();
    expect((await repository.getSettings()).preferredTechnologies).toEqual(["TypeScript"]);
    expect((await repository.getTutorialProgress()).status).toBe("not-started");
    expect((await repository.getGuideReadingState()).readIds).toEqual([]);
  });
});

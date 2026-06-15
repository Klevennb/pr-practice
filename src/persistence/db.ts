import Dexie, { type EntityTable } from "dexie";
import type {
  ActiveReview,
  GuideReadingState,
  LearnerSettings,
  ReviewResult,
  TutorialProgress
} from "../domain/types";
import { initialTutorialProgress } from "../domain/tutorial";
import type { ReviewRepository } from "./repository";

class PracticeDatabase extends Dexie {
  activeReviews!: EntityTable<ActiveReview, "id">;
  results!: EntityTable<ReviewResult, "id">;
  settings!: EntityTable<LearnerSettings, "id">;
  tutorial!: EntityTable<TutorialProgress, "id">;
  guideState!: EntityTable<GuideReadingState, "id">;

  constructor() {
    super("pr-review-practice");
    this.version(1).stores({
      activeReviews: "id, challengeId, updatedAt",
      results: "id, challengeId, completedAt, archived",
      settings: "id"
    });
    this.version(2).stores({
      activeReviews: "id, challengeId, updatedAt",
      results: "id, challengeId, completedAt, archived",
      settings: "id",
      tutorial: "id, status, updatedAt",
      guideState: "id"
    });
  }
}

export const db = new PracticeDatabase();

export class DexieReviewRepository implements ReviewRepository {
  async getActiveReview() {
    return (await db.activeReviews.get("active")) ?? null;
  }

  async saveActiveReview(review: ActiveReview) {
    await db.activeReviews.put(review);
  }

  async updateActiveReview(review: ActiveReview) {
    await db.transaction("rw", db.activeReviews, async () => {
      const current = await db.activeReviews.get(review.id);
      if (
        current &&
        current.challengeId === review.challengeId &&
        current.challengeVersion === review.challengeVersion &&
        current.startedAt === review.startedAt
      ) {
        await db.activeReviews.put(review);
      }
    });
  }

  async abandonActiveReview() {
    await db.activeReviews.delete("active");
  }

  async submitReview(result: ReviewResult) {
    await db.transaction("rw", db.activeReviews, db.results, async () => {
      await db.results.add(result);
      await db.activeReviews.delete("active");
    });
  }

  async getResults() {
    return db.results.orderBy("completedAt").reverse().toArray();
  }

  async getResult(id: string) {
    return db.results.get(id);
  }

  async setArchived(id: string, archived: boolean) {
    await db.results.update(id, { archived });
  }

  async getSettings() {
    return (
      (await db.settings.get("learner")) ?? {
        id: "learner",
        preferredTechnologies: ["TypeScript", "React", "Node.js"]
      }
    );
  }

  async saveSettings(settings: LearnerSettings) {
    await db.settings.put(settings);
  }

  async getTutorialProgress() {
    return (await db.tutorial.get("tutorial")) ?? initialTutorialProgress();
  }

  async saveTutorialProgress(progress: TutorialProgress) {
    await db.tutorial.put(progress);
  }

  async getGuideReadingState() {
    return (
      (await db.guideState.get("guide")) ?? {
        id: "guide",
        readIds: [],
        bookmarkedIds: [],
        recentViews: []
      }
    );
  }

  async saveGuideReadingState(state: GuideReadingState) {
    await db.guideState.put(state);
  }
}

export const repository = new DexieReviewRepository();

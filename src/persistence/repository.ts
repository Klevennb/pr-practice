import type {
  ActiveReview,
  GuideReadingState,
  LearnerSettings,
  ReviewResult,
  TutorialProgress
} from "../domain/types";

export interface ReviewRepository {
  getActiveReview(): Promise<ActiveReview | null>;
  saveActiveReview(review: ActiveReview): Promise<void>;
  updateActiveReview(review: ActiveReview): Promise<void>;
  abandonActiveReview(): Promise<void>;
  submitReview(result: ReviewResult): Promise<void>;
  getResults(): Promise<ReviewResult[]>;
  getResult(id: string): Promise<ReviewResult | undefined>;
  setArchived(id: string, archived: boolean): Promise<void>;
  getSettings(): Promise<LearnerSettings>;
  saveSettings(settings: LearnerSettings): Promise<void>;
  getTutorialProgress(): Promise<TutorialProgress>;
  saveTutorialProgress(progress: TutorialProgress): Promise<void>;
  getGuideReadingState(): Promise<GuideReadingState>;
  saveGuideReadingState(state: GuideReadingState): Promise<void>;
}

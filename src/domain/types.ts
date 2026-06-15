export const issueCategories = [
  "Correctness",
  "Security",
  "Performance",
  "Reliability",
  "Maintainability"
] as const;

export type IssueCategory = (typeof issueCategories)[number];
export type ChallengeDifficulty = "Beginner" | "Intermediate" | "Advanced";
export type ReviewView = "diff" | "file";
export type TutorialState = "not-started" | "in-progress" | "completed" | "skipped";

export interface ChallengeFile {
  path: string;
  language: string;
  before: string;
  after: string;
  changedLines: number[];
}

export interface KnownIssue {
  id: string;
  filePath: string;
  startLine: number;
  endLine: number;
  category: IssueCategory;
  title: string;
  explanation: string;
  expectedCorrection: string;
  hints: [string, string, string];
}

export interface Challenge {
  id: string;
  version: number;
  title: string;
  summary: string;
  difficulty: ChallengeDifficulty;
  technologies: string[];
  pullRequest: {
    repository: string;
    branch: string;
    description: string;
  };
  files: ChallengeFile[];
  knownIssues: KnownIssue[];
}

export interface Finding {
  id: string;
  filePath: string;
  startLine: number;
  endLine: number;
  category: IssueCategory;
  note?: string;
  createdAt: string;
}

export interface ActiveReview {
  id: "active";
  challengeId: string;
  challengeVersion: number;
  scope: IssueCategory[];
  findings: Finding[];
  hintLevels: Record<string, number>;
  selectedFilePath: string;
  view: ReviewView;
  startedAt: string;
  updatedAt: string;
}

export interface FindingMatch {
  finding: Finding;
  knownIssueId?: string;
  status: "confirmed" | "incorrect";
}

export interface IssueOutcome {
  issue: KnownIssue;
  findingId?: string;
  status: "found" | "missed";
}

export interface ReviewResult {
  id: string;
  challengeId: string;
  challengeVersion: number;
  challengeTitle: string;
  technologies: string[];
  scope: IssueCategory[];
  findings: FindingMatch[];
  outcomes: IssueOutcome[];
  hintLevels: Record<string, number>;
  numericGrade: number;
  letterGrade: "A" | "B" | "C" | "D" | "F";
  completedAt: string;
  archived: boolean;
}

export interface LearnerSettings {
  id: "learner";
  preferredTechnologies: string[];
}

export interface TutorialProgress {
  id: "tutorial";
  status: TutorialState;
  currentStep: number;
  completedActions: string[];
  updatedAt: string;
}

export interface GuideReadingState {
  id: "guide";
  readIds: string[];
  bookmarkedIds: string[];
  recentViews: Array<{ exampleId: string; viewedAt: string }>;
}

export interface GuideExample {
  id: string;
  version: number;
  slug: string;
  title: string;
  difficulty: ChallengeDifficulty;
  category: IssueCategory;
  technologies: string[];
  symptoms: string[];
  scenario: string;
  pullRequestIntent: string;
  language: string;
  problematicCode: string;
  selfCheck: string;
  diagnosis: string;
  impact: string;
  reasoning: string;
  warningSigns: string[];
  findingNote: string;
  correctionCode: string;
  alternatives: string;
  suggestedTests: string[];
  relatedIds: string[];
  furtherReading: Array<{ title: string; url: string }>;
}

export interface PersonalProgress {
  totalReviews: number;
  averageGrade: number;
  categoryAccuracy: Record<IssueCategory, number>;
}

import { issueCategories, type PersonalProgress, type ReviewResult } from "./types";

export function calculateProgress(results: ReviewResult[]): PersonalProgress {
  const activeResults = results.filter((result) => !result.archived);
  const averageGrade =
    activeResults.length === 0
      ? 0
      : Math.round(
          activeResults.reduce((total, result) => total + result.numericGrade, 0) /
            activeResults.length
        );

  const categoryAccuracy = Object.fromEntries(
    issueCategories.map((category) => {
      const outcomes = activeResults.flatMap((result) =>
        result.outcomes.filter((outcome) => outcome.issue.category === category)
      );
      const found = outcomes.filter((outcome) => outcome.status === "found").length;
      return [category, outcomes.length === 0 ? 0 : Math.round((found / outcomes.length) * 100)];
    })
  ) as PersonalProgress["categoryAccuracy"];

  return {
    totalReviews: activeResults.length,
    averageGrade,
    categoryAccuracy
  };
}

export function weakestCategory(progress: PersonalProgress) {
  return issueCategories.reduce((weakest, category) =>
    progress.categoryAccuracy[category] < progress.categoryAccuracy[weakest]
      ? category
      : weakest
  );
}

import type {
  ActiveReview,
  Challenge,
  Finding,
  FindingMatch,
  IssueOutcome,
  ReviewResult
} from "./types";

function overlaps(finding: Finding, startLine: number, endLine: number) {
  return finding.startLine <= endLine && finding.endLine >= startLine;
}

export function letterGrade(score: number): ReviewResult["letterGrade"] {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function gradeReview(
  review: ActiveReview,
  challenge: Challenge,
  completedAt = new Date().toISOString()
): ReviewResult {
  const inScope = challenge.knownIssues.filter((issue) =>
    review.scope.includes(issue.category)
  );
  if (inScope.length === 0) {
    throw new Error("A review must include at least one known issue");
  }

  const unmatchedIssueIds = new Set(inScope.map((issue) => issue.id));
  const findings: FindingMatch[] = review.findings.map((finding) => {
    const issue = inScope.find(
      (candidate) =>
        unmatchedIssueIds.has(candidate.id) &&
        candidate.filePath === finding.filePath &&
        candidate.category === finding.category &&
        overlaps(finding, candidate.startLine, candidate.endLine)
    );
    if (!issue) {
      return { finding, status: "incorrect" };
    }
    unmatchedIssueIds.delete(issue.id);
    return { finding, knownIssueId: issue.id, status: "confirmed" };
  });

  const outcomes: IssueOutcome[] = inScope.map((issue) => {
    const match = findings.find((finding) => finding.knownIssueId === issue.id);
    return {
      issue,
      findingId: match?.finding.id,
      status: match ? "found" : "missed"
    };
  });

  const issueValue = 100 / inScope.length;
  const confirmed = findings.filter((finding) => finding.status === "confirmed").length;
  const incorrect = findings.length - confirmed;
  const hintsUsed = Object.values(review.hintLevels).reduce(
    (total, level) => total + level,
    0
  );
  const numericGrade = Math.round(
    Math.max(0, Math.min(100, confirmed * issueValue - incorrect * (issueValue / 2) - hintsUsed * 2))
  );

  return {
    id: crypto.randomUUID(),
    challengeId: challenge.id,
    challengeVersion: challenge.version,
    challengeTitle: challenge.title,
    technologies: [...challenge.technologies],
    scope: [...review.scope],
    findings,
    outcomes,
    hintLevels: { ...review.hintLevels },
    numericGrade,
    letterGrade: letterGrade(numericGrade),
    completedAt,
    archived: false
  };
}

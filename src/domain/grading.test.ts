import { describe, expect, it, vi } from "vitest";
import { challenges } from "../content/challenges";
import { gradeReview, letterGrade } from "./grading";
import type { ActiveReview, Finding, IssueCategory } from "./types";

const challenge = challenges[0]!;

function finding(
  id: string,
  filePath: string,
  line: number,
  category: IssueCategory
): Finding {
  return {
    id,
    filePath,
    startLine: line,
    endLine: line,
    category,
    createdAt: "2026-06-13T00:00:00.000Z"
  };
}

function review(overrides: Partial<ActiveReview> = {}): ActiveReview {
  return {
    id: "active",
    challengeId: challenge.id,
    challengeVersion: challenge.version,
    scope: ["Security", "Correctness"],
    findings: [],
    hintLevels: {},
    selectedFilePath: challenge.files[0]!.path,
    view: "diff",
    startedAt: "2026-06-13T00:00:00.000Z",
    updatedAt: "2026-06-13T00:00:00.000Z",
    ...overrides
  };
}

describe("gradeReview", () => {
  it("matches by overlapping range and category", () => {
    const result = gradeReview(
      review({
        findings: [
          finding("security", "src/api/checkout.ts", 4, "Security"),
          finding("transaction", "src/api/checkout.ts", 9, "Correctness"),
          finding("reduce", "src/OrderSummary.tsx", 3, "Correctness")
        ]
      }),
      challenge
    );

    expect(result.numericGrade).toBe(100);
    expect(result.letterGrade).toBe("A");
    expect(result.findings.every((item) => item.status === "confirmed")).toBe(true);
  });

  it("matches each known issue at most once", () => {
    const result = gradeReview(
      review({
        scope: ["Security"],
        findings: [
          finding("first", "src/api/checkout.ts", 4, "Security"),
          finding("duplicate", "src/api/checkout.ts", 4, "Security")
        ]
      }),
      challenge
    );

    expect(result.findings.map((item) => item.status)).toEqual(["confirmed", "incorrect"]);
    expect(result.numericGrade).toBe(50);
  });

  it("penalizes hints and clamps at zero", () => {
    const result = gradeReview(
      review({
        scope: ["Security"],
        findings: [
          finding("wrong-1", "src/api/checkout.ts", 10, "Security"),
          finding("wrong-2", "src/api/checkout.ts", 11, "Security"),
          finding("wrong-3", "src/api/checkout.ts", 12, "Security")
        ],
        hintLevels: { "cart-ownership": 3 }
      }),
      challenge
    );

    expect(result.numericGrade).toBe(0);
    expect(result.letterGrade).toBe("F");
  });

  it("rejects a scope with no known issues", () => {
    expect(() =>
      gradeReview(review({ scope: ["Performance"] }), challenge)
    ).toThrow("at least one known issue");
  });

  it("does not depend on notes for correctness", () => {
    vi.stubGlobal("crypto", { randomUUID: () => "result-id" });
    const correct = finding("security", "src/api/checkout.ts", 4, "Security");
    correct.note = "My optional explanation";
    const result = gradeReview(
      review({ scope: ["Security"], findings: [correct] }),
      challenge
    );
    expect(result.numericGrade).toBe(100);
    expect(result.id).toBe("result-id");
    vi.unstubAllGlobals();
  });
});

describe("letterGrade", () => {
  it.each([
    [100, "A"],
    [90, "A"],
    [89, "B"],
    [80, "B"],
    [79, "C"],
    [70, "C"],
    [69, "D"],
    [60, "D"],
    [59, "F"],
    [0, "F"]
  ])("maps %s to %s", (score, expected) => {
    expect(letterGrade(score)).toBe(expected);
  });
});

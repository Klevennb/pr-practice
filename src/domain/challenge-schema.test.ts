import { describe, expect, it } from "vitest";
import { challenges } from "../content/challenges";
import { issueCategories } from "./types";
import { validateChallenges } from "./challenge-schema";

describe("challenge content", () => {
  it("loads the expanded valid versioned challenge catalog", () => {
    expect(challenges.length).toBeGreaterThanOrEqual(16);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(challenges.length);
  });

  it("covers every category and expanded technology target", () => {
    const categories = new Set(
      challenges.flatMap((challenge) => challenge.knownIssues.map((issue) => issue.category))
    );
    const technologies = new Set(challenges.flatMap((challenge) => challenge.technologies));

    for (const category of issueCategories) {
      expect(categories.has(category)).toBe(true);
    }
    for (const technology of ["TypeScript", "React", "Node.js", "SQL", "GraphQL", "DynamoDB", "Next.js"]) {
      expect(technologies.has(technology)).toBe(true);
    }
  });

  it("rejects issues that do not touch changed code", () => {
    const invalid = structuredClone(challenges[0]!);
    invalid.knownIssues[0]!.startLine = 2;
    invalid.knownIssues[0]!.endLine = 2;

    expect(() => validateChallenges([invalid])).toThrow("does not touch changed code");
  });

  it("rejects duplicate challenge versions", () => {
    expect(() => validateChallenges([challenges[0], challenges[0]])).toThrow(
      "Duplicate challenge version"
    );
  });
});

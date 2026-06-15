import { describe, expect, it } from "vitest";
import { challenges } from "../content/challenges";
import { validateChallenges } from "./challenge-schema";

describe("challenge content", () => {
  it("loads six valid versioned challenges", () => {
    expect(challenges).toHaveLength(6);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(6);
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

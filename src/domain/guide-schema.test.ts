import { describe, expect, it } from "vitest";
import { guideExamples } from "../content/guide-examples";
import { validateGuideExamples } from "./guide-schema";
import { issueCategories } from "./types";

describe("Issue Guide content", () => {
  it("contains 30 validated examples with six per category", () => {
    expect(guideExamples).toHaveLength(30);
    for (const category of issueCategories) {
      expect(guideExamples.filter((example) => example.category === category)).toHaveLength(6);
    }
  });

  it("covers every required technology", () => {
    for (const technology of ["TypeScript", "React", "Node.js", "SQL", "GraphQL", "DynamoDB"]) {
      expect(
        guideExamples.some((example) => example.technologies.includes(technology))
      ).toBe(true);
    }
  });

  it("rejects broken related-example links", () => {
    const invalid = structuredClone(guideExamples);
    invalid[0]!.relatedIds = ["missing-example"];
    expect(() => validateGuideExamples(invalid)).toThrow("Invalid related Guide Example");
  });
});

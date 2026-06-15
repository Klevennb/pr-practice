import { z } from "zod";
import { issueCategories, type Challenge } from "./types";

const categorySchema = z.enum(issueCategories);

const challengeSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string().min(1),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  technologies: z.array(z.string().min(1)).min(1),
  pullRequest: z.object({
    repository: z.string().min(1),
    branch: z.string().min(1),
    description: z.string().min(1)
  }),
  files: z
    .array(
      z.object({
        path: z.string().min(1),
        language: z.string().min(1),
        before: z.string(),
        after: z.string(),
        changedLines: z.array(z.number().int().positive()).min(1)
      })
    )
    .min(1),
  knownIssues: z
    .array(
      z.object({
        id: z.string().min(1),
        filePath: z.string().min(1),
        startLine: z.number().int().positive(),
        endLine: z.number().int().positive(),
        category: categorySchema,
        title: z.string().min(1),
        explanation: z.string().min(1),
        expectedCorrection: z.string().min(1),
        hints: z.tuple([
          z.string().min(1),
          z.string().min(1),
          z.string().min(1)
        ])
      })
    )
    .min(1)
});

export function validateChallenges(input: unknown): Challenge[] {
  const parsed = z.array(challengeSchema).parse(input);
  const identities = new Set<string>();

  for (const challenge of parsed) {
    const identity = `${challenge.id}@${challenge.version}`;
    if (identities.has(identity)) {
      throw new Error(`Duplicate challenge version: ${identity}`);
    }
    identities.add(identity);

    const files = new Map(challenge.files.map((file) => [file.path, file]));
    const issueIds = new Set<string>();
    for (const issue of challenge.knownIssues) {
      if (issueIds.has(issue.id)) {
        throw new Error(`Duplicate issue ${issue.id} in ${identity}`);
      }
      issueIds.add(issue.id);
      const file = files.get(issue.filePath);
      if (!file) {
        throw new Error(`Issue ${issue.id} references missing file`);
      }
      if (issue.startLine > issue.endLine) {
        throw new Error(`Issue ${issue.id} has an invalid line range`);
      }
      const touchesChangedLine = file.changedLines.some(
        (line) => line >= issue.startLine && line <= issue.endLine
      );
      if (!touchesChangedLine) {
        throw new Error(`Issue ${issue.id} does not touch changed code`);
      }
    }
  }

  return parsed;
}

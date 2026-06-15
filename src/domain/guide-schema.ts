import { z } from "zod";
import { issueCategories, type GuideExample } from "./types";

const guideExampleSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  category: z.enum(issueCategories),
  technologies: z.array(z.string().min(1)).min(1),
  symptoms: z.array(z.string().min(1)).min(1),
  scenario: z.string().min(1),
  pullRequestIntent: z.string().min(1),
  language: z.string().min(1),
  problematicCode: z.string().min(1),
  selfCheck: z.string().min(1),
  diagnosis: z.string().min(1),
  impact: z.string().min(1),
  reasoning: z.string().min(1),
  warningSigns: z.array(z.string().min(1)).min(1),
  findingNote: z.string().min(1),
  correctionCode: z.string().min(1),
  alternatives: z.string().min(1),
  suggestedTests: z.array(z.string().min(1)).min(1),
  relatedIds: z.array(z.string().min(1)).min(1),
  furtherReading: z.array(
    z.object({ title: z.string().min(1), url: z.string().url() })
  )
});

const requiredTechnologies = ["TypeScript", "React", "Node.js", "SQL", "GraphQL", "DynamoDB"];

export function validateGuideExamples(input: unknown): GuideExample[] {
  const examples = z.array(guideExampleSchema).parse(input);
  if (examples.length < 30) throw new Error("Issue Guide requires at least 30 examples");

  const ids = new Set(examples.map((example) => example.id));
  const slugs = new Set<string>();
  if (ids.size !== examples.length) throw new Error("Guide Example IDs must be unique");

  for (const example of examples) {
    const route = `${example.category.toLowerCase()}/${example.slug}`;
    if (slugs.has(route)) throw new Error(`Duplicate Guide route: ${route}`);
    slugs.add(route);
    for (const relatedId of example.relatedIds) {
      if (!ids.has(relatedId)) throw new Error(`Invalid related Guide Example: ${relatedId}`);
    }
  }

  for (const category of issueCategories) {
    if (examples.filter((example) => example.category === category).length < 6) {
      throw new Error(`Issue Guide requires six ${category} examples`);
    }
  }
  for (const technology of requiredTechnologies) {
    if (!examples.some((example) => example.technologies.includes(technology))) {
      throw new Error(`Issue Guide must cover ${technology}`);
    }
  }
  return examples;
}

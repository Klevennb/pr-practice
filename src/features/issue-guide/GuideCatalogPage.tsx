import { Bookmark, CheckCircle2, GraduationCap, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGuideReadingState } from "../../app/queries";
import { Badge, Button, Card, PageHeader } from "../../components/ui";
import {
  guideExamples,
  guidePath,
  guideSymptoms,
  guideTechnologies
} from "../../content/guide-examples";
import { issueCategories } from "../../domain/types";

export function GuideCatalogPage() {
  const reading = useGuideReadingState();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [technology, setTechnology] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [symptom, setSymptom] = useState("All");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const filtered = useMemo(
    () =>
      guideExamples.filter((example) => {
        const searchable = [
          example.title,
          example.scenario,
          example.diagnosis,
          ...example.technologies,
          ...example.symptoms
        ]
          .join(" ")
          .toLowerCase();
        return (
          searchable.includes(search.toLowerCase()) &&
          (category === "All" || example.category === category) &&
          (technology === "All" || example.technologies.includes(technology)) &&
          (difficulty === "All" || example.difficulty === difficulty) &&
          (symptom === "All" || example.symptoms.includes(symptom)) &&
          (!bookmarkedOnly || reading.data?.bookmarkedIds.includes(example.id))
        );
      }),
    [bookmarkedOnly, category, difficulty, reading.data?.bookmarkedIds, search, symptom, technology]
  );

  return (
    <>
      <PageHeader
        eyebrow="Reference library"
        title="Issue Guide"
        description="Study 30 detailed examples of code and change-level PR risks. Self-checks, bookmarks, and reading state are private and ungraded."
        actions={
          <Link to="/tutorial">
            <Button variant="secondary">
              <GraduationCap className="mr-2 inline" size={17} />
              Replay tutorial
            </Button>
          </Link>
        }
      />
      <div className="space-y-6 p-6 xl:p-10">
        <Card className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-6">
          <label className="relative xl:col-span-2">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <input
              className="input pl-10"
              placeholder="Search issues, symptoms, and technologies"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <Filter value={category} onChange={setCategory} values={["All", ...issueCategories]} />
          <Filter value={technology} onChange={setTechnology} values={["All", ...guideTechnologies]} />
          <Filter value={difficulty} onChange={setDifficulty} values={["All", "Beginner", "Intermediate", "Advanced"]} />
          <Filter value={symptom} onChange={setSymptom} values={["All", ...guideSymptoms]} />
          <label className="flex items-center gap-2 text-sm text-muted xl:col-span-6">
            <input
              type="checkbox"
              checked={bookmarkedOnly}
              onChange={(event) => setBookmarkedOnly(event.target.checked)}
            />
            Show bookmarked examples only
          </label>
        </Card>

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted">{filtered.length} examples</p>
          <div className="flex gap-2">
            {issueCategories.map((item) => (
              <Badge key={item} tone="primary">
                {item}: {guideExamples.filter((example) => example.category === item).length}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map((example) => {
            const isRead = reading.data?.readIds.includes(example.id);
            const isBookmarked = reading.data?.bookmarkedIds.includes(example.id);
            return (
              <Link key={example.id} to={guidePath(example)}>
                <Card className="h-full p-6 transition hover:-translate-y-0.5 hover:border-primary">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="primary">{example.category}</Badge>
                      <Badge>{example.difficulty}</Badge>
                    </div>
                    <div className="flex gap-2 text-muted">
                      {isRead ? <CheckCircle2 size={17} className="text-success" /> : null}
                      {isBookmarked ? <Bookmark size={17} className="fill-warning text-warning" /> : null}
                    </div>
                  </div>
                  <h2 className="mt-4 text-xl font-bold">{example.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted">{example.diagnosis}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {example.technologies.map((item) => (
                      <Badge key={item}>{item}</Badge>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted">
                    {example.symptoms.map((item) => (
                      <span key={item}>#{item.replaceAll(" ", "-")}</span>
                    ))}
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Filter({
  value,
  onChange,
  values
}: {
  value: string;
  onChange: (value: string) => void;
  values: readonly string[];
}) {
  return (
    <select className="input" value={value} onChange={(event) => onChange(event.target.value)}>
      {values.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </select>
  );
}

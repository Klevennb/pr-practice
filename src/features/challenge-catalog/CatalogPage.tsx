import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Button, Card, EmptyState, PageHeader } from "../../components/ui";
import { challenges, technologies } from "../../content/challenges";
import { issueCategories } from "../../domain/types";

export function CatalogPage() {
  const [search, setSearch] = useState("");
  const [technology, setTechnology] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(
    () =>
      challenges.filter(
        (challenge) =>
          `${challenge.title} ${challenge.summary}`.toLowerCase().includes(search.toLowerCase()) &&
          (technology === "All" || challenge.technologies.includes(technology)) &&
          (difficulty === "All" || challenge.difficulty === difficulty) &&
          (category === "All" ||
            challenge.knownIssues.some((issue) => issue.category === category))
      ),
    [category, difficulty, search, technology]
  );

  return (
    <>
      <PageHeader
        eyebrow="Challenge catalog"
        title="Choose what to practice"
        description="Every challenge is a synthetic pull request with an authored answer key. Configure the categories you want to practice before starting."
      />
      <div className="p-6 xl:p-10">
        <Card className="mb-6 grid gap-3 p-4 md:grid-cols-4">
          <label className="relative">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <input
              className="input pl-10"
              placeholder="Search challenges"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <Filter value={technology} onChange={setTechnology} options={["All", ...technologies]} />
          <Filter
            value={difficulty}
            onChange={setDifficulty}
            options={["All", "Beginner", "Intermediate", "Advanced"]}
          />
          <Filter value={category} onChange={setCategory} options={["All", ...issueCategories]} />
        </Card>
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching challenges"
            body="Try another technology, difficulty, category, or search term."
          />
        ) : (
          <div className="grid gap-5 xl:grid-cols-2">
            {filtered.map((challenge) => (
              <Card key={`${challenge.id}@${challenge.version}`} className="flex flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge tone="primary">{challenge.difficulty}</Badge>
                    <h2 className="mt-3 text-xl font-bold">{challenge.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted">{challenge.summary}</p>
                  </div>
                  <span className="font-mono text-xs text-muted">v{challenge.version}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {challenge.technologies.map((item) => (
                    <Badge key={item}>{item}</Badge>
                  ))}
                  {[...new Set(challenge.knownIssues.map((issue) => issue.category))].map((item) => (
                    <Badge key={item} tone="success">
                      {item}
                    </Badge>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
                  <span className="text-xs text-muted">
                    {challenge.files.length} files changed
                  </span>
                  <Link to={`/challenges/${challenge.id}/setup`}>
                    <Button>Configure</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function Filter({
  value,
  onChange,
  options
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  return (
    <select className="input" value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

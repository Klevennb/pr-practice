import { Archive, ArchiveRestore, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useResults, useReviewActions } from "../../app/queries";
import { Badge, Button, Card, EmptyState, Loading, PageHeader } from "../../components/ui";

export function HistoryPage() {
  const results = useResults();
  const { archive } = useReviewActions();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"active" | "archived" | "all">("active");
  const [sort, setSort] = useState<"recent" | "grade">("recent");

  const filtered = useMemo(() => {
    const rows = (results.data ?? []).filter(
      (result) =>
        result.challengeTitle.toLowerCase().includes(search.toLowerCase()) &&
        (status === "all" ||
          (status === "archived" ? result.archived : !result.archived))
    );
    return rows.sort((left, right) =>
      sort === "grade"
        ? right.numericGrade - left.numericGrade
        : right.completedAt.localeCompare(left.completedAt)
    );
  }, [results.data, search, sort, status]);

  if (results.isLoading) return <Loading />;

  return (
    <>
      <PageHeader
        eyebrow="Private review record"
        title="Review history"
        description="Completed reviews are saved automatically. Archiving hides an attempt from progress without deleting its immutable report."
      />
      <div className="space-y-5 p-6 xl:p-10">
        <Card className="grid gap-3 p-4 md:grid-cols-[1fr_180px_180px]">
          <label className="relative">
            <Search className="absolute left-3 top-3 text-muted" size={18} />
            <input
              className="input pl-10"
              placeholder="Search completed reviews"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select className="input" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="active">Current</option>
            <option value="archived">Archived</option>
            <option value="all">All</option>
          </select>
          <select className="input" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="recent">Most recent</option>
            <option value="grade">Highest grade</option>
          </select>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching reviews"
            body="Complete a challenge or change the current filters."
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-raised font-mono text-xs uppercase tracking-widest text-muted">
                  <tr>
                    <th className="px-5 py-4">Challenge</th>
                    <th className="px-5 py-4">Technologies</th>
                    <th className="px-5 py-4">Completed</th>
                    <th className="px-5 py-4">Grade</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((result) => (
                    <tr key={result.id} className="hover:bg-raised">
                      <td className="px-5 py-4">
                        <div className="font-bold">{result.challengeTitle}</div>
                        <div className="mt-1 font-mono text-xs text-muted">
                          version {result.challengeVersion}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {result.technologies.map((technology) => (
                            <Badge key={technology}>{technology}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-muted">
                        {new Date(result.completedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xl font-bold text-primary">
                          {result.letterGrade}
                        </span>
                        <span className="ml-2 font-mono text-xs text-muted">
                          {result.numericGrade}%
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link to={`/results/${result.id}`}>
                            <Button variant="secondary">View report</Button>
                          </Link>
                          <Button
                            variant="ghost"
                            aria-label={result.archived ? "Restore review" : "Archive review"}
                            onClick={() =>
                              archive.mutate({ id: result.id, archived: !result.archived })
                            }
                          >
                            {result.archived ? <ArchiveRestore size={17} /> : <Archive size={17} />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}

import { AlertTriangle, Check } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useActiveReview, useReviewActions } from "../../app/queries";
import { Badge, Button, Card, Loading, PageHeader } from "../../components/ui";
import { getChallenge } from "../../content/challenges";
import { issueCategories, type IssueCategory } from "../../domain/types";

export function ReviewSetupPage() {
  const { challengeId = "" } = useParams();
  const challenge = getChallenge(challengeId);
  const active = useActiveReview();
  const { saveActive, abandon } = useReviewActions();
  const navigate = useNavigate();
  const available = useMemo(
    () => new Set(challenge?.knownIssues.map((issue) => issue.category) ?? []),
    [challenge]
  );
  const [scope, setScope] = useState<IssueCategory[]>([...available]);

  if (!challenge) {
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">Challenge not found</h1>
        <Link to="/challenges" className="mt-4 inline-block text-primary">
          Return to catalog
        </Link>
      </div>
    );
  }
  if (active.isLoading) return <Loading />;

  const start = async () => {
    const now = new Date().toISOString();
    await saveActive.mutateAsync({
      id: "active",
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      scope,
      findings: [],
      hintLevels: {},
      selectedFilePath: challenge.files[0]!.path,
      view: "diff",
      startedAt: now,
      updatedAt: now
    });
    navigate("/review");
  };

  return (
    <>
      <PageHeader
        eyebrow="Review setup"
        title={challenge.title}
        description={challenge.pullRequest.description}
      />
      <div className="mx-auto max-w-5xl space-y-6 p-6 xl:p-10">
        {active.data ? (
          <Card className="border-warning/40 p-5">
            <div className="flex gap-3">
              <AlertTriangle className="shrink-0 text-warning" />
              <div className="flex-1">
                <h2 className="font-bold">You already have an active review</h2>
                <p className="mt-1 text-sm text-muted">
                  Resume it or abandon it before starting this challenge.
                </p>
                <div className="mt-4 flex gap-3">
                  <Button onClick={() => navigate("/review")}>Resume</Button>
                  <Button
                    variant="danger"
                    disabled={abandon.isPending}
                    onClick={async () => {
                      await abandon.mutateAsync();
                    }}
                  >
                    {abandon.isPending ? "Abandoning..." : "Abandon review"}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ) : null}

        <Card className="p-6">
          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">{challenge.difficulty}</Badge>
            {challenge.technologies.map((technology) => (
              <Badge key={technology}>{technology}</Badge>
            ))}
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <Detail label="Repository" value={challenge.pullRequest.repository} />
            <Detail label="Branch" value={challenge.pullRequest.branch} />
            <Detail label="Changed files" value={String(challenge.files.length)} />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold">Choose your review scope</h2>
          <p className="mt-2 text-sm text-muted">
            The scope locks when the review begins. Only issues in selected categories affect the
            grade.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {issueCategories.map((category) => {
              const supported = available.has(category);
              const checked = scope.includes(category);
              return (
                <label
                  key={category}
                  className={`flex items-center gap-3 rounded-lg border p-4 ${
                    supported
                      ? checked
                        ? "border-primary bg-primary/10"
                        : "border-line bg-surface"
                      : "cursor-not-allowed border-line opacity-40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!supported}
                    onChange={() =>
                      setScope((current) =>
                        current.includes(category)
                          ? current.filter((item) => item !== category)
                          : [...current, category]
                      )
                    }
                  />
                  <span className="font-semibold">{category}</span>
                  {checked ? <Check className="ml-auto text-primary" size={18} /> : null}
                </label>
              );
            })}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button disabled={Boolean(active.data) || scope.length === 0} onClick={start}>
            Start review
          </Button>
        </div>
      </div>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-xs uppercase tracking-widest text-muted">{label}</div>
      <div className="mt-2 font-semibold">{value}</div>
    </div>
  );
}

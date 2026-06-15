import { ArrowRight, Bookmark, CheckCircle2, GraduationCap, Target } from "lucide-react";
import { Link } from "react-router-dom";
import {
  useActiveReview,
  useGuideReadingState,
  useResults,
  useSettings,
  useTutorialProgress
} from "../../app/queries";
import { Badge, Button, Card, Loading, PageHeader } from "../../components/ui";
import { challenges } from "../../content/challenges";
import { guideExamples, guidePath } from "../../content/guide-examples";
import { calculateProgress, weakestCategory } from "../../domain/progress";

export function DashboardPage() {
  const results = useResults();
  const active = useActiveReview();
  const settings = useSettings();
  const tutorial = useTutorialProgress();
  const guideState = useGuideReadingState();

  if (
    results.isLoading ||
    active.isLoading ||
    settings.isLoading ||
    tutorial.isLoading ||
    guideState.isLoading
  )
    return <Loading />;

  const progress = calculateProgress(results.data ?? []);
  const weakest = weakestCategory(progress);
  const recommended =
    challenges.find(
      (challenge) =>
        challenge.knownIssues.some((issue) => issue.category === weakest) &&
        challenge.technologies.some((technology) =>
          settings.data?.preferredTechnologies.includes(technology)
        )
    ) ?? challenges[0]!;
  const recent = (results.data ?? []).filter((result) => !result.archived).slice(0, 4);
  const continueLearningIds = [
    ...(guideState.data?.bookmarkedIds ?? []),
    ...(guideState.data?.recentViews.map((item) => item.exampleId) ?? [])
  ];
  const continueLearning = [...new Set(continueLearningIds)]
    .map((id) => guideExamples.find((example) => example.id === id))
    .filter((example): example is (typeof guideExamples)[number] => Boolean(example))
    .slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Personal progress"
        title="Build sharper review instincts"
        description="Practice finding correctness, security, performance, reliability, and maintainability issues in focused pull requests."
        actions={
          <Link to={active.data ? "/review" : "/challenges"}>
            <Button>{active.data ? "Resume review" : "Start a review"}</Button>
          </Link>
        }
      />
      <div className="space-y-6 p-6 xl:p-10">
        <div className="grid gap-4 md:grid-cols-3">
          <Metric label="Average grade" value={progress.totalReviews ? `${progress.averageGrade}%` : "--"} />
          <Metric label="Reviews completed" value={String(progress.totalReviews)} />
          <Metric label="Growth focus" value={weakest} compact />
        </div>

        {tutorial.data?.status === "not-started" || tutorial.data?.status === "in-progress" ? (
          <Card className="border-primary/40 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-4">
                <div className="rounded-lg bg-primary/10 p-3 text-primary">
                  <GraduationCap size={26} />
                </div>
                <div>
                  <Badge tone="primary">Optional tutorial</Badge>
                  <h2 className="mt-2 text-xl font-bold">
                    {tutorial.data.status === "in-progress"
                      ? "Continue your Review Lab walkthrough"
                      : "Learn the review workflow"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Practice diff navigation, findings, notes, hints, and feedback without a grade.
                  </p>
                </div>
              </div>
              <Link to="/tutorial">
                <Button>
                  {tutorial.data.status === "in-progress" ? "Resume tutorial" : "Start tutorial"}
                </Button>
              </Link>
            </div>
          </Card>
        ) : null}

        {active.data ? (
          <Card className="border-warning/40 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <Badge tone="warning">Active review</Badge>
                <h2 className="mt-3 text-xl font-bold">
                  {challenges.find((challenge) => challenge.id === active.data?.challengeId)?.title}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {active.data.findings.length} findings saved locally
                </p>
              </div>
              <Link to="/review">
                <Button>Continue review</Button>
              </Link>
            </div>
          </Card>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Card className="overflow-hidden">
            <div className="border-b border-line p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary">
                <Target size={16} />
                Recommended next
              </div>
              <h2 className="mt-3 text-2xl font-bold">{recommended.title}</h2>
              <p className="mt-2 text-muted">{recommended.summary}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div className="flex flex-wrap gap-2">
                <Badge tone="primary">{recommended.difficulty}</Badge>
                {recommended.technologies.map((technology) => (
                  <Badge key={technology}>{technology}</Badge>
                ))}
              </div>
              <Link to={`/challenges/${recommended.id}/setup`}>
                <Button>
                  Configure review <ArrowRight className="ml-2 inline" size={16} />
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-bold">Category accuracy</h2>
            <div className="mt-5 space-y-4">
              {Object.entries(progress.categoryAccuracy).map(([category, accuracy]) => (
                <div key={category}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{category}</span>
                    <span className="font-mono text-muted">{accuracy}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-raised">
                    <div
                      className="h-full rounded-full bg-success"
                      style={{ width: `${accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between border-b border-line p-6">
            <h2 className="text-xl font-bold">Recent reviews</h2>
            <Link to="/history" className="text-sm font-bold text-primary hover:underline">
              View history
            </Link>
          </div>
          {recent.length ? (
            <div className="divide-y divide-line">
              {recent.map((result) => (
                <Link
                  key={result.id}
                  to={`/results/${result.id}`}
                  className="flex items-center gap-4 p-5 hover:bg-raised"
                >
                  <CheckCircle2 className="text-success" size={20} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{result.challengeTitle}</div>
                    <div className="text-xs text-muted">
                      {new Date(result.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-primary">{result.letterGrade}</div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-muted">
              Complete your first review to begin tracking progress.
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-line p-6">
            <div>
              <h2 className="text-xl font-bold">Continue learning</h2>
              <p className="mt-1 text-sm text-muted">
                Bookmarks and recent reading are separate from Personal Progress.
              </p>
            </div>
            <Link to="/guide" className="text-sm font-bold text-primary hover:underline">
              Open Issue Guide
            </Link>
          </div>
          {continueLearning.length ? (
            <div className="grid gap-4 p-5 md:grid-cols-3">
              {continueLearning.map((example) => (
                <Link
                  key={example.id}
                  to={guidePath(example)}
                  className="rounded-lg border border-line bg-surface p-4 hover:border-primary"
                >
                  <div className="flex items-center justify-between">
                    <Badge tone="primary">{example.category}</Badge>
                    {guideState.data?.bookmarkedIds.includes(example.id) ? (
                      <Bookmark className="fill-warning text-warning" size={16} />
                    ) : null}
                  </div>
                  <h3 className="mt-3 font-bold">{example.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{example.diagnosis}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-muted">
              Open the Issue Guide to begin a private reading list.
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

function Metric({
  label,
  value,
  compact = false
}: {
  label: string;
  value: string;
  compact?: boolean;
}) {
  return (
    <Card className="p-6">
      <div className="font-mono text-xs uppercase tracking-widest text-muted">{label}</div>
      <div className={`mt-4 font-bold text-primary ${compact ? "text-2xl" : "text-4xl"}`}>
        {value}
      </div>
    </Card>
  );
}

import { CheckCircle2, XCircle } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useResult } from "../../app/queries";
import { Badge, Button, Card, Loading, PageHeader } from "../../components/ui";

export function FeedbackPage() {
  const { resultId = "" } = useParams();
  const result = useResult(resultId);

  if (result.isLoading) return <Loading />;
  if (!result.data) {
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">Review result not found</h1>
        <Link to="/history" className="mt-4 inline-block text-primary">
          Return to history
        </Link>
      </div>
    );
  }

  const data = result.data;
  const confirmed = data.findings.filter((finding) => finding.status === "confirmed").length;
  const incorrect = data.findings.filter((finding) => finding.status === "incorrect").length;

  return (
    <>
      <PageHeader
        eyebrow="Review completed"
        title={`Grade ${data.letterGrade} - ${data.numericGrade}%`}
        description={`You confirmed ${confirmed} issue${confirmed === 1 ? "" : "s"} and submitted ${incorrect} incorrect finding${incorrect === 1 ? "" : "s"}.`}
        actions={
          <>
            <Link to="/history">
              <Button variant="secondary">Review history</Button>
            </Link>
            <Link to="/challenges">
              <Button>Next challenge</Button>
            </Link>
          </>
        }
      />
      <div className="space-y-6 p-6 xl:p-10">
        <div className="grid gap-4 md:grid-cols-3">
          <Summary label="Confirmed findings" value={String(confirmed)} tone="success" />
          <Summary
            label="Missed issues"
            value={String(data.outcomes.filter((outcome) => outcome.status === "missed").length)}
            tone="danger"
          />
          <Summary
            label="Hint levels used"
            value={String(Object.values(data.hintLevels).reduce((sum, level) => sum + level, 0))}
            tone="warning"
          />
        </div>

        <Card>
          <div className="border-b border-line p-6">
            <h2 className="text-xl font-bold">Issue breakdown</h2>
            <p className="mt-1 text-sm text-muted">
              Feedback is preserved against Challenge Version {data.challengeVersion}.
            </p>
          </div>
          <div className="divide-y divide-line">
            {data.outcomes.map(({ issue, status, findingId }) => {
              const finding = data.findings.find((item) => item.finding.id === findingId)?.finding;
              return (
                <article key={issue.id} className="grid gap-5 p-6 lg:grid-cols-[220px_1fr]">
                  <div>
                    <div className="flex items-center gap-2">
                      {status === "found" ? (
                        <CheckCircle2 className="text-success" size={19} />
                      ) : (
                        <XCircle className="text-danger" size={19} />
                      )}
                      <Badge tone={status === "found" ? "success" : "danger"}>
                        {status}
                      </Badge>
                    </div>
                    <h3 className="mt-3 font-bold">{issue.title}</h3>
                    <div className="mt-2 font-mono text-xs text-muted">
                      {issue.filePath}:{issue.startLine}-{issue.endLine}
                    </div>
                    <Badge tone="primary">{issue.category}</Badge>
                  </div>
                  <div>
                    <p className="leading-7 text-muted">{issue.explanation}</p>
                    <div className="mt-4 rounded-lg border border-success/20 bg-success/5 p-4">
                      <div className="font-mono text-xs uppercase tracking-widest text-success">
                        Expected correction
                      </div>
                      <p className="mt-2 text-sm">{issue.expectedCorrection}</p>
                    </div>
                    {finding?.note ? (
                      <div className="mt-4 text-sm">
                        <span className="font-bold">Your note:</span>{" "}
                        <span className="text-muted">{finding.note}</span>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </Card>

        {data.findings.some((finding) => finding.status === "incorrect") ? (
          <Card>
            <div className="border-b border-line p-6">
              <h2 className="text-xl font-bold">Incorrect findings</h2>
            </div>
            <div className="divide-y divide-line">
              {data.findings
                .filter((finding) => finding.status === "incorrect")
                .map(({ finding }) => (
                  <div key={finding.id} className="p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="danger">Incorrect</Badge>
                      <Badge>{finding.category}</Badge>
                      <span className="font-mono text-xs text-muted">
                        {finding.filePath}:{finding.startLine}-{finding.endLine}
                      </span>
                    </div>
                    {finding.note ? <p className="mt-3 text-sm text-muted">{finding.note}</p> : null}
                  </div>
                ))}
            </div>
          </Card>
        ) : null}
      </div>
    </>
  );
}

function Summary({
  label,
  value,
  tone
}: {
  label: string;
  value: string;
  tone: "success" | "danger" | "warning";
}) {
  const colors = {
    success: "text-success",
    danger: "text-danger",
    warning: "text-warning"
  };
  return (
    <Card className="p-6">
      <div className="font-mono text-xs uppercase tracking-widest text-muted">{label}</div>
      <div className={`mt-3 text-4xl font-bold ${colors[tone]}`}>{value}</div>
    </Card>
  );
}

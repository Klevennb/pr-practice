import { Bookmark, BookmarkCheck, CheckCircle2, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  useGuideReadingState,
  useSaveGuideReadingState
} from "../../app/queries";
import { Badge, Button, Card, Loading, PageHeader } from "../../components/ui";
import {
  getGuideExample,
  guideExamples,
  guidePath
} from "../../content/guide-examples";

export function GuideDetailPage() {
  const { category = "", slug = "" } = useParams();
  const example = getGuideExample(category, slug);
  const reading = useGuideReadingState();
  const save = useSaveGuideReadingState();
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!example || !reading.data) return;
    const now = new Date().toISOString();
    const recentViews = [
      { exampleId: example.id, viewedAt: now },
      ...reading.data.recentViews.filter((item) => item.exampleId !== example.id)
    ].slice(0, 12);
    save.mutate({
      ...reading.data,
      readIds: [...new Set([...reading.data.readIds, example.id])],
      recentViews
    });
    // Marking a direct visit as read is intentionally fire-and-forget.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [example?.id, reading.data?.id]);

  if (reading.isLoading) return <Loading />;
  if (!example) {
    return (
      <div className="p-10">
        <h1 className="text-2xl font-bold">Guide Example not found</h1>
        <Link to="/guide" className="mt-4 inline-block text-primary">
          Return to the Issue Guide
        </Link>
      </div>
    );
  }

  const state = reading.data!;
  const bookmarked = state.bookmarkedIds.includes(example.id);
  const toggleBookmark = () =>
    save.mutate({
      ...state,
      bookmarkedIds: bookmarked
        ? state.bookmarkedIds.filter((id) => id !== example.id)
        : [...state.bookmarkedIds, example.id]
    });

  return (
    <>
      <PageHeader
        eyebrow={`${example.category} guide`}
        title={example.title}
        description={example.scenario}
        actions={
          <Button
            variant={bookmarked ? "primary" : "secondary"}
            disabled={save.isPending}
            onClick={toggleBookmark}
          >
            {bookmarked ? (
              <BookmarkCheck className="mr-2 inline" size={17} />
            ) : (
              <Bookmark className="mr-2 inline" size={17} />
            )}
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
        }
      />
      <div className="mx-auto max-w-6xl space-y-6 p-6 xl:p-10">
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">{example.category}</Badge>
          <Badge>{example.difficulty}</Badge>
          {example.technologies.map((item) => (
            <Badge key={item}>{item}</Badge>
          ))}
        </div>

        <Card className="p-6">
          <SectionTitle number="01" title="PR intent" />
          <p className="mt-3 leading-7 text-muted">{example.pullRequestIntent}</p>
          <CodeBlock label="Problematic change" code={example.problematicCode} />
        </Card>

        <Card className="border-warning/30 p-6">
          <SectionTitle number="02" title="Self-check" />
          <p className="mt-3 font-semibold">{example.selfCheck}</p>
          <textarea
            className="input mt-4 min-h-28"
            placeholder="Write your diagnosis before revealing the explanation..."
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <Button className="mt-4" onClick={() => setRevealed(true)}>
            Reveal diagnosis
          </Button>
          <span className="ml-3 text-xs text-muted">Ungraded and not stored</span>
        </Card>

        {revealed ? (
          <>
            <Card className="p-6">
              <SectionTitle number="03" title="Diagnosis and impact" />
              <div className="mt-4 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="font-bold text-danger">What is wrong</h3>
                  <p className="mt-2 leading-7 text-muted">{example.diagnosis}</p>
                </div>
                <div>
                  <h3 className="font-bold text-warning">Why it matters</h3>
                  <p className="mt-2 leading-7 text-muted">{example.impact}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <SectionTitle number="04" title="Review reasoning" />
              <p className="mt-3 leading-7 text-muted">{example.reasoning}</p>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {example.warningSigns.map((sign) => (
                  <div key={sign} className="flex gap-2 rounded-lg border border-line bg-canvas p-3 text-sm">
                    <CheckCircle2 className="shrink-0 text-success" size={17} />
                    {sign}
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-lg border border-primary/30 bg-primary/5 p-4">
                <div className="font-mono text-xs uppercase text-primary">Example Finding Note</div>
                <p className="mt-2 text-sm leading-6">{example.findingNote}</p>
              </div>
            </Card>

            <Card className="p-6">
              <SectionTitle number="05" title="Example Correction" />
              <CodeBlock label="One valid approach" code={example.correctionCode} />
              <h3 className="mt-6 font-bold">Alternatives and tradeoffs</h3>
              <p className="mt-2 leading-7 text-muted">{example.alternatives}</p>
            </Card>

            <Card className="p-6">
              <SectionTitle number="06" title="Suggested tests" />
              <ul className="mt-4 space-y-3">
                {example.suggestedTests.map((test) => (
                  <li key={test} className="flex gap-3 text-muted">
                    <CheckCircle2 className="mt-0.5 shrink-0 text-success" size={17} />
                    {test}
                  </li>
                ))}
              </ul>
            </Card>
          </>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-lg font-bold">Related examples</h2>
            <div className="mt-4 space-y-2">
              {example.relatedIds.map((id) => {
                const related = guideExamples.find((item) => item.id === id)!;
                return (
                  <Link
                    key={id}
                    to={guidePath(related)}
                    className="block rounded-lg border border-line p-3 hover:border-primary hover:text-primary"
                  >
                    <div className="font-semibold">{related.title}</div>
                    <div className="mt-1 text-xs text-muted">{related.category}</div>
                  </Link>
                );
              })}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-bold">Further reading</h2>
            {example.furtherReading.length ? (
              <div className="mt-4 space-y-2">
                {example.furtherReading.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-line p-3 hover:border-primary hover:text-primary"
                  >
                    {link.title}
                    <ExternalLink size={15} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                This entry is self-contained. Related examples provide the next study path.
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs text-success">{number}</span>
      <h2 className="text-xl font-bold">{title}</h2>
    </div>
  );
}

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="mt-5 overflow-hidden rounded-lg border border-line bg-canvas">
      <div className="border-b border-line px-4 py-2 font-mono text-xs uppercase text-muted">
        {label}
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-6 text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
}

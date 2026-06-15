import Editor, {
  DiffEditor,
  type DiffOnMount,
  type OnMount
} from "@monaco-editor/react";
import {
  AlertTriangle,
  ChevronRight,
  FileCode2,
  Lightbulb,
  Pencil,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useActiveReview, useReviewActions } from "../../app/queries";
import { Badge, Button, Loading } from "../../components/ui";
import { getChallenge } from "../../content/challenges";
import { gradeReview } from "../../domain/grading";
import type {
  ActiveReview,
  Challenge,
  Finding,
  IssueCategory
} from "../../domain/types";

type Selection = { startLine: number; endLine: number };

export function ReviewLabPage() {
  const active = useActiveReview();
  if (active.isLoading) return <Loading />;
  if (!active.data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-lg text-center">
          <h1 className="text-2xl font-bold">No active review</h1>
          <p className="mt-2 text-muted">Choose a challenge and configure its scope first.</p>
          <Link to="/challenges" className="mt-6 inline-block">
            <Button>Browse challenges</Button>
          </Link>
        </div>
      </div>
    );
  }
  const challenge = getChallenge(active.data.challengeId, active.data.challengeVersion);
  if (!challenge) {
    return <div className="p-10 text-danger">The active Challenge Version is unavailable.</div>;
  }
  return <ReviewWorkspace initialReview={active.data} challenge={challenge} />;
}

function ReviewWorkspace({
  initialReview,
  challenge
}: {
  initialReview: ActiveReview;
  challenge: Challenge;
}) {
  const [review, setReview] = useState(initialReview);
  const [selection, setSelection] = useState<Selection>();
  const [category, setCategory] = useState<IssueCategory>(initialReview.scope[0]!);
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const { updateActive, submit, abandon } = useReviewActions();
  const terminalActionRef = useRef(false);
  const navigate = useNavigate();
  const file = challenge.files.find((item) => item.path === review.selectedFilePath)!;
  const inScopeIssues = useMemo(
    () => challenge.knownIssues.filter((issue) => review.scope.includes(issue.category)),
    [challenge.knownIssues, review.scope]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!terminalActionRef.current) {
        updateActive.mutate(review);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [review]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateReview = (patch: Partial<ActiveReview>) => {
    setReview((current) => ({
      ...current,
      ...patch,
      updatedAt: new Date().toISOString()
    }));
  };

  const handleSelection = (nextSelection: Selection) => {
    setSelection(nextSelection);
    setMessage(undefined);
  };

  const saveFinding = () => {
    if (!selection) {
      setMessage("Select one or more changed lines first.");
      return;
    }
    const touchesChangedLine = file.changedLines.some(
      (line) => line >= selection.startLine && line <= selection.endLine
    );
    if (!touchesChangedLine) {
      setMessage("Findings must include at least one changed line.");
      return;
    }

    if (editingId) {
      updateReview({
        findings: review.findings.map((finding) =>
          finding.id === editingId
            ? {
                ...finding,
                filePath: file.path,
                startLine: selection.startLine,
                endLine: selection.endLine,
                category,
                note: note.trim() || undefined
              }
            : finding
        )
      });
    } else {
      const finding: Finding = {
        id: crypto.randomUUID(),
        filePath: file.path,
        startLine: selection.startLine,
        endLine: selection.endLine,
        category,
        note: note.trim() || undefined,
        createdAt: new Date().toISOString()
      };
      updateReview({ findings: [...review.findings, finding] });
    }
    setSelection(undefined);
    setNote("");
    setEditingId(undefined);
    setMessage(undefined);
  };

  const editFinding = (finding: Finding) => {
    updateReview({ selectedFilePath: finding.filePath });
    setSelection({ startLine: finding.startLine, endLine: finding.endLine });
    setCategory(finding.category);
    setNote(finding.note ?? "");
    setEditingId(finding.id);
  };

  const requestHint = () => {
    const target = [...inScopeIssues].sort(
      (left, right) =>
        (review.hintLevels[left.id] ?? 0) - (review.hintLevels[right.id] ?? 0)
    )[0];
    if (!target) return;
    const currentLevel = review.hintLevels[target.id] ?? 0;
    if (currentLevel >= 3) {
      setMessage("All available hints have been revealed.");
      return;
    }
    updateReview({
      hintLevels: { ...review.hintLevels, [target.id]: currentLevel + 1 }
    });
  };

  const submitReview = async () => {
    terminalActionRef.current = true;
    setSubmitting(true);
    try {
      const result = gradeReview(review, challenge);
      await submit.mutateAsync(result);
      navigate(`/results/${result.id}`);
    } catch (error) {
      terminalActionRef.current = false;
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const watchSelection = (
    editor: Parameters<OnMount>[0]
  ) => {
    editor.onDidChangeCursorSelection((event) => {
      handleSelection({
        startLine: event.selection.startLineNumber,
        endLine: event.selection.endLineNumber
      });
    });
  };
  const editorMount: OnMount = (editor) => watchSelection(editor);
  const diffMount: DiffOnMount = (editor) => watchSelection(editor.getModifiedEditor());

  const hints = inScopeIssues.flatMap((issue) =>
    issue.hints.slice(0, review.hintLevels[issue.id] ?? 0).map((hint, index) => ({
      id: `${issue.id}-${index}`,
      level: index + 1,
      hint
    }))
  );

  return (
    <div className="min-h-screen bg-canvas">
      <div className="flex min-h-[calc(100vh-57px)] items-center justify-center p-8 text-center xl:hidden">
        <div>
          <AlertTriangle className="mx-auto text-warning" size={36} />
          <h1 className="mt-4 text-2xl font-bold">Desktop viewport required</h1>
          <p className="mt-2 text-muted">
            The Review Lab is optimized for a viewport at least 1280 pixels wide.
          </p>
        </div>
      </div>
      <div className="hidden h-screen grid-cols-[220px_minmax(0,1fr)_360px] xl:grid">
        <aside className="flex min-h-0 flex-col border-r border-line bg-panel">
          <div className="border-b border-line p-5">
            <div className="font-mono text-xs uppercase tracking-widest text-muted">
              Review scope
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {review.scope.map((item) => (
                <Badge key={item} tone="primary">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
          <div className="border-b border-line p-4">
            <div className="font-mono text-xs uppercase tracking-widest text-muted">Files</div>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {challenge.files.map((item) => (
              <button
                key={item.path}
                className={`flex w-full items-center gap-2 border-l-2 px-4 py-3 text-left text-sm ${
                  item.path === file.path
                    ? "border-primary bg-raised text-primary"
                    : "border-transparent text-muted hover:bg-raised hover:text-ink"
                }`}
                onClick={() => {
                  updateReview({ selectedFilePath: item.path });
                  setSelection(undefined);
                }}
              >
                <FileCode2 size={16} />
                <span className="truncate">{item.path.split("/").at(-1)}</span>
              </button>
            ))}
          </div>
          <div className="border-t border-line p-4">
            <Button
              variant="danger"
              className="w-full"
              onClick={async () => {
                if (window.confirm("Abandon this review? It will not appear in history.")) {
                  terminalActionRef.current = true;
                  try {
                    await abandon.mutateAsync();
                    navigate("/challenges");
                  } catch (error) {
                    terminalActionRef.current = false;
                    throw error;
                  }
                }
              }}
            >
              Abandon review
            </Button>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col bg-surface">
          <header className="flex h-16 items-center justify-between border-b border-line px-5">
            <div className="min-w-0">
              <div className="truncate font-bold">{challenge.title}</div>
              <div className="truncate font-mono text-xs text-muted">{file.path}</div>
            </div>
            <div className="flex rounded-lg border border-line bg-canvas p-1">
              {(["diff", "file"] as const).map((view) => (
                <button
                  key={view}
                  className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
                    review.view === view ? "bg-primary text-canvas" : "text-muted"
                  }`}
                  onClick={() => updateReview({ view })}
                >
                  {view}
                </button>
              ))}
            </div>
          </header>
          <div className="min-h-0 flex-1">
            {review.view === "diff" ? (
              <DiffEditor
                key={`diff-${file.path}`}
                original={file.before}
                modified={file.after}
                language={file.language}
                originalModelPath={`before://${challenge.id}/${file.path}`}
                modifiedModelPath={`after://${challenge.id}/${file.path}`}
                theme="vs-dark"
                onMount={diffMount}
                options={{
                  readOnly: true,
                  renderSideBySide: true,
                  minimap: { enabled: false },
                  fontFamily: "JetBrains Mono",
                  fontSize: 14,
                  lineHeight: 22,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  renderOverviewRuler: false
                }}
              />
            ) : (
              <Editor
                key={`file-${file.path}`}
                value={file.after}
                language={file.language}
                path={`file://${challenge.id}/${file.path}`}
                theme="vs-dark"
                onMount={editorMount}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontFamily: "JetBrains Mono",
                  fontSize: 14,
                  lineHeight: 22,
                  scrollBeyondLastLine: false,
                  wordWrap: "on"
                }}
              />
            )}
          </div>
        </section>

        <aside className="flex min-h-0 flex-col border-l border-line bg-panel">
          <div className="border-b border-line p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-muted">
                  Findings added
                </div>
                <div className="mt-1 text-2xl font-bold text-primary">
                  {review.findings.length}
                </div>
              </div>
              <Badge>{challenge.difficulty}</Badge>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">
              Correctness and the number of known issues remain hidden until submission.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="border-b border-line p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">{editingId ? "Edit finding" : "Add finding"}</h2>
                {editingId ? (
                  <button
                    className="text-muted hover:text-ink"
                    onClick={() => {
                      setEditingId(undefined);
                      setSelection(undefined);
                      setNote("");
                    }}
                  >
                    <X size={18} />
                  </button>
                ) : null}
              </div>
              <div className="mt-4 rounded-lg border border-line bg-canvas p-3 font-mono text-xs text-muted">
                {selection
                  ? `${file.path}:${selection.startLine}-${selection.endLine}`
                  : "Select changed code in the editor"}
              </div>
              <label className="mt-4 block text-xs font-bold uppercase text-muted">Category</label>
              <select
                className="input mt-2"
                value={category}
                onChange={(event) => setCategory(event.target.value as IssueCategory)}
              >
                {review.scope.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <label className="mt-4 block text-xs font-bold uppercase text-muted">
                Note <span className="normal-case text-muted">(optional, encouraged)</span>
              </label>
              <textarea
                className="input mt-2 min-h-24 resize-y"
                value={note}
                placeholder="Explain why this code may be problematic..."
                onChange={(event) => setNote(event.target.value)}
              />
              {message ? <p className="mt-3 text-xs text-warning">{message}</p> : null}
              <Button className="mt-4 w-full" onClick={saveFinding}>
                {editingId ? <Pencil className="mr-2 inline" size={16} /> : <Plus className="mr-2 inline" size={16} />}
                {editingId ? "Update finding" : "Add finding"}
              </Button>
            </div>

            <div className="border-b border-line p-5">
              <h2 className="font-bold">Your findings</h2>
              <div className="mt-4 space-y-3">
                {review.findings.length === 0 ? (
                  <p className="text-sm text-muted">No findings yet.</p>
                ) : (
                  review.findings.map((finding) => (
                    <div key={finding.id} className="rounded-lg border border-line bg-surface p-3">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <Badge tone="primary">{finding.category}</Badge>
                          <div className="mt-2 truncate font-mono text-xs text-muted">
                            {finding.filePath}:{finding.startLine}-{finding.endLine}
                          </div>
                          {finding.note ? (
                            <p className="mt-2 text-xs leading-5 text-ink">{finding.note}</p>
                          ) : null}
                        </div>
                        <button
                          className="text-muted hover:text-primary"
                          onClick={() => editFinding(finding)}
                          aria-label="Edit finding"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="text-muted hover:text-danger"
                          onClick={() =>
                            updateReview({
                              findings: review.findings.filter((item) => item.id !== finding.id)
                            })
                          }
                          aria-label="Delete finding"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Hints</h2>
                <span className="font-mono text-xs text-warning">
                  -{hints.length * 2} points
                </span>
              </div>
              <Button variant="secondary" className="mt-4 w-full" onClick={requestHint}>
                <Lightbulb className="mr-2 inline" size={16} />
                Request next hint
              </Button>
              <div className="mt-4 space-y-3">
                {hints.map((hint) => (
                  <div key={hint.id} className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                    <div className="font-mono text-[10px] uppercase text-warning">
                      Hint level {hint.level}
                    </div>
                    <p className="mt-1 text-xs leading-5">{hint.hint}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-line p-5">
            <Button className="w-full" disabled={submitting} onClick={submitReview}>
              {submitting ? "Submitting..." : "Submit review"}
              <ChevronRight className="ml-2 inline" size={17} />
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

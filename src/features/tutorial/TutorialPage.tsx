import { CheckCircle2, FileCode2, Lightbulb, SkipForward, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useSaveTutorialProgress,
  useTutorialProgress
} from "../../app/queries";
import { Badge, Button, Card, Loading } from "../../components/ui";
import { tutorialContent } from "../../content/tutorial-content";
import {
  completeTutorialAction,
  skipTutorial,
  startTutorial,
  tutorialSteps
} from "../../domain/tutorial";
import type { IssueCategory, TutorialProgress } from "../../domain/types";

const instructions = [
  {
    title: "Welcome to the Review Lab",
    body: "This walkthrough is ungraded. It uses a dedicated pull request and does not affect Personal Progress."
  },
  {
    title: "Start with the diff",
    body: "The Diff View shows exactly what the pull request changed. Select Diff to continue."
  },
  {
    title: "Check the full context",
    body: "File View helps when a changed line depends on surrounding code. Switch to File."
  },
  {
    title: "Use a hint deliberately",
    body: "Hints reduce grades in Practice Reviews, but this tutorial is ungraded. Reveal one now."
  },
  {
    title: "Anchor the finding",
    body: "A Finding must include changed code. Select line 2, where the reduce call changed."
  },
  {
    title: "Classify the problem",
    body: "Choose Correctness because the change alters behavior for valid input."
  },
  {
    title: "Explain your reasoning",
    body: "Notes are optional but valuable. Add one, or explicitly continue without a note."
  },
  {
    title: "Submit the finding",
    body: "Tutorial findings are not graded or added to Review History. Submit to reveal feedback."
  },
  {
    title: "Read the explanation",
    body: "Open the feedback explanation to complete the tutorial."
  }
];

export function TutorialPage() {
  const query = useTutorialProgress();
  const save = useSaveTutorialProgress();
  const navigate = useNavigate();
  const [localProgress, setLocalProgress] = useState<TutorialProgress>();
  const progressRef = useRef<TutorialProgress | undefined>(undefined);
  const [view, setView] = useState<"diff" | "file">("diff");
  const [hintVisible, setHintVisible] = useState(false);
  const [lineSelected, setLineSelected] = useState(false);
  const [category, setCategory] = useState<IssueCategory | "">("");
  const [note, setNote] = useState("");
  const [noteDecided, setNoteDecided] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    if (query.data && !localProgress) {
      const initial =
        query.data.status === "in-progress"
          ? query.data
          : startTutorial(query.data, true);
      progressRef.current = initial;
      setLocalProgress(initial);
    }
  }, [localProgress, query.data]);

  if (query.isLoading || !localProgress) return <Loading />;
  const progress = localProgress;
  const step = progress.currentStep;
  const instruction = instructions[step]!;

  const persist = async (next: TutorialProgress) => {
    progressRef.current = next;
    setLocalProgress(next);
    await save.mutateAsync(next);
  };
  const act = async (action: (typeof tutorialSteps)[number]) => {
    const current = progressRef.current ?? progress;
    await persist(completeTutorialAction(current, action));
  };

  return (
    <div className="min-h-screen bg-canvas p-4 xl:p-8">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel p-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-success">
              Optional tutorial
            </div>
            <h1 className="mt-1 text-xl font-bold">{tutorialContent.title}</h1>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={async () => {
                await persist(progress);
                navigate("/");
              }}
            >
              <X className="mr-2 inline" size={16} />
              Exit
            </Button>
            <Button
              variant="ghost"
              onClick={async () => {
                await persist(skipTutorial(progress));
                navigate("/");
              }}
            >
              <SkipForward className="mr-2 inline" size={16} />
              Skip tutorial
            </Button>
          </div>
        </header>

        <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_360px]">
          <Card className="p-5">
            <div className="font-mono text-xs uppercase tracking-widest text-muted">
              Tutorial progress
            </div>
            <div className="mt-4 space-y-3">
              {tutorialSteps.map((item, index) => (
                <div
                  key={item}
                  className={`flex items-center gap-3 text-sm ${
                    index === step
                      ? "font-bold text-primary"
                      : index < step
                        ? "text-success"
                        : "text-muted"
                  }`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line font-mono text-xs">
                    {index < step ? "✓" : index + 1}
                  </span>
                  {instructions[index]!.title}
                </div>
              ))}
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line p-4">
              <div className="flex items-center gap-2">
                <FileCode2 size={17} className="text-primary" />
                <span className="font-mono text-sm">{tutorialContent.filePath}</span>
              </div>
              <div className="flex rounded-lg border border-line bg-canvas p-1">
                {(["diff", "file"] as const).map((item) => (
                  <button
                    key={item}
                    className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
                      view === item ? "bg-primary text-canvas" : "text-muted"
                    }`}
                    onClick={async () => {
                      setView(item);
                      if (item === "diff") await act("diff-view");
                      if (item === "file") await act("file-view");
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div
              data-testid="tutorial-code-area"
              className="grid min-h-[520px] min-w-0 bg-[#0b1020] font-mono text-sm md:grid-cols-2"
            >
              {view === "diff" ? (
                <>
                  <CodePane label="Before" code={tutorialContent.before} />
                  <CodePane
                    label="After"
                    code={tutorialContent.after}
                    selectable
                    selected={lineSelected}
                    onSelect={async () => {
                      setLineSelected(true);
                      await act("select-line");
                    }}
                  />
                </>
              ) : (
                <div className="md:col-span-2">
                  <CodePane
                    label="Complete file"
                    code={tutorialContent.after}
                    selectable
                    selected={lineSelected}
                    onSelect={async () => {
                      setLineSelected(true);
                      await act("select-line");
                    }}
                  />
                </div>
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="border-primary/50 p-5">
              <Badge tone="primary">
                Step {step + 1} of {tutorialSteps.length}
              </Badge>
              <h2 className="mt-3 text-lg font-bold">{instruction.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{instruction.body}</p>
              {step === 0 ? (
                <Button className="mt-4 w-full" onClick={() => act("welcome")}>
                  Begin walkthrough
                </Button>
              ) : null}
              {step === 6 ? (
                <div className="mt-4 space-y-3">
                  <textarea
                    className="input min-h-24"
                    value={note}
                    placeholder="Example: Empty arrays now throw because reduce has no initial value."
                    onChange={(event) => setNote(event.target.value)}
                  />
                  <Button
                    className="w-full"
                    onClick={async () => {
                      setNoteDecided(true);
                      await act("note-decision");
                    }}
                  >
                    {note.trim() ? "Use this note" : "Continue without a note"}
                  </Button>
                </div>
              ) : null}
              {step === 7 ? (
                <Button
                  className="mt-4 w-full"
                  disabled={!lineSelected || category !== "Correctness" || !noteDecided}
                  onClick={async () => {
                    setSubmitted(true);
                    await act("submit");
                  }}
                >
                  Submit tutorial finding
                </Button>
              ) : null}
              {step === 8 ? (
                <Button
                  className="mt-4 w-full"
                  onClick={async () => {
                    setFeedbackOpen(true);
                    await act("feedback");
                  }}
                >
                  Open feedback explanation
                </Button>
              ) : null}
            </Card>

            <Card className="p-5">
              <h2 className="font-bold">Finding</h2>
              <div className="mt-3 rounded-lg border border-line bg-canvas p-3 font-mono text-xs text-muted">
                {lineSelected ? `${tutorialContent.filePath}:2` : "No changed line selected"}
              </div>
              <label
                htmlFor="tutorial-category"
                className="mt-4 block text-xs font-bold uppercase text-muted"
              >
                Category
              </label>
              <select
                id="tutorial-category"
                className="input mt-2"
                value={category}
                onChange={async (event) => {
                  const value = event.target.value as IssueCategory;
                  setCategory(value);
                  if (value === "Correctness") await act("category");
                }}
              >
                <option value="">Choose a category</option>
                <option>Correctness</option>
                <option>Security</option>
                <option>Performance</option>
                <option>Reliability</option>
                <option>Maintainability</option>
              </select>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Hint</h2>
                <Badge tone="success">No tutorial penalty</Badge>
              </div>
              <Button
                variant="secondary"
                className="mt-3 w-full"
                onClick={async () => {
                  setHintVisible(true);
                  await act("hint");
                }}
              >
                <Lightbulb className="mr-2 inline" size={16} />
                Reveal hint
              </Button>
              {hintVisible ? <p className="mt-3 text-sm text-warning">{tutorialContent.hint}</p> : null}
            </Card>

            {submitted || feedbackOpen ? (
              <Card className="border-success/40 p-5">
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 size={18} />
                  <span className="font-bold">Finding confirmed</span>
                </div>
                {feedbackOpen ? (
                  <>
                    <p className="mt-3 text-sm leading-6 text-muted">
                      {tutorialContent.diagnosis}
                    </p>
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-canvas p-3 text-xs text-success">
                      <code>{tutorialContent.correction}</code>
                    </pre>
                    <Button className="mt-4 w-full" onClick={() => navigate("/guide")}>
                      Explore the Issue Guide
                    </Button>
                  </>
                ) : null}
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function CodePane({
  label,
  code,
  selectable = false,
  selected = false,
  onSelect
}: {
  label: string;
  code: string;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <div
      data-testid={`tutorial-code-pane-${label.toLowerCase().replaceAll(" ", "-")}`}
      className="min-w-0 overflow-x-auto border-r border-line"
    >
      <div className="border-b border-line px-4 py-2 text-xs uppercase text-muted">{label}</div>
      <div className="py-3">
        {code.split("\n").map((line, index) => (
          <button
            key={`${index}-${line}`}
            disabled={!selectable || index !== 1}
            className={`flex w-full gap-4 px-4 py-1 text-left disabled:cursor-default ${
              selectable && index === 1
                ? selected
                  ? "border-l-2 border-success bg-success/10"
                  : "border-l-2 border-primary bg-primary/5 hover:bg-primary/10"
                : ""
            }`}
            onClick={onSelect}
          >
            <span className="w-5 shrink-0 select-none text-right text-muted">{index + 1}</span>
            <code className="whitespace-pre text-ink">{line || " "}</code>
          </button>
        ))}
      </div>
    </div>
  );
}

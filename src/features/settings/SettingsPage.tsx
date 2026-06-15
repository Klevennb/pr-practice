import { useEffect, useState } from "react";
import { useSaveSettings, useSettings } from "../../app/queries";
import { Button, Card, Loading, PageHeader } from "../../components/ui";
import { technologies } from "../../content/challenges";

export function SettingsPage() {
  const settings = useSettings();
  const save = useSaveSettings();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (settings.data) setSelected(settings.data.preferredTechnologies);
  }, [settings.data]);

  if (settings.isLoading) return <Loading />;

  return (
    <>
      <PageHeader
        eyebrow="Local preferences"
        title="Settings"
        description="Preferred technologies influence the Recommended Challenge. All data remains in this browser."
      />
      <div className="mx-auto max-w-4xl p-6 xl:p-10">
        <Card className="p-6">
          <h2 className="text-xl font-bold">Preferred technologies</h2>
          <p className="mt-2 text-sm text-muted">
            Select the technologies you want emphasized in recommendations.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {technologies.map((technology) => (
              <label
                key={technology}
                className={`flex items-center gap-3 rounded-lg border p-4 ${
                  selected.includes(technology)
                    ? "border-primary bg-primary/10"
                    : "border-line bg-surface"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(technology)}
                  onChange={() =>
                    setSelected((current) =>
                      current.includes(technology)
                        ? current.filter((item) => item !== technology)
                        : [...current, technology]
                    )
                  }
                />
                <span className="font-semibold">{technology}</span>
              </label>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
            <span className="text-xs text-muted">
              IndexedDB persistence, no account required
            </span>
            <Button
              disabled={selected.length === 0 || save.isPending}
              onClick={() =>
                save.mutate({ id: "learner", preferredTechnologies: selected })
              }
            >
              {save.isPending ? "Saving..." : "Save preferences"}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}

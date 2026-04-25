import { SectionCard } from "./SectionCard";
import { useStaggeredMotion } from "../hooks/useMotion";
import type {
  AlertItem,
  EventOverview,
  EventTemplate,
  ProgressSnapshot
} from "../types";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { ProgressBar } from "./ui/ProgressBar";

interface DashboardPanelProps {
  overview: EventOverview;
  progress: ProgressSnapshot;
  countdown: string;
  alerts: AlertItem[];
  recommendedNextStep: string;
  openCriticalCount: number;
  templates: EventTemplate[];
  templatePending: boolean;
  onOverviewChange: (key: keyof EventOverview, value: string | number) => void;
  onApplyTemplate: (templateId: string) => void;
  onExportPlan: () => void;
}

export function DashboardPanel({
  overview,
  progress,
  countdown,
  alerts,
  recommendedNextStep,
  openCriticalCount,
  templates,
  templatePending,
  onOverviewChange,
  onApplyTemplate,
  onExportPlan
}: DashboardPanelProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([
    overview.templateId,
    alerts.length,
    progress.overall
  ]);
  const progressItems = [
    { label: "Builder", value: progress.stage },
    { label: "Checklist", value: progress.checklist },
    { label: "Run sheet", value: progress.timeline },
    { label: "Fallbacks", value: progress.risks }
  ];

  return (
    <SectionCard
      title="Event Overview"
      subtitle="Keep the essentials visible and make the next right decision."
      actions={
        <Button variant="ghost" onClick={onExportPlan} type="button">
          Export JSON
        </Button>
      }
      className="dashboard-panel"
    >
      <div
        ref={ref}
        className="grid gap-5 rounded-[28px] border border-ember/10 bg-gradient-to-br from-white via-white/90 to-sand/80 p-6 dark:border-white/10 dark:bg-gradient-to-br dark:from-[#101010] dark:via-[#151515] dark:to-[#1b1b1b] md:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] md:p-7"
      >
        <div data-animate-item>
          <p className="eyebrow">Single-event control room</p>
          <h1 className="text-4xl leading-tight md:text-[3.25rem]">
            {overview.name || "Your Event Night"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-stone md:text-base">
            A calm, local-first planner for one successful night. Clear structure
            up front, simple control when the room goes live.
          </p>
        </div>
        <div className="grid gap-4" data-animate-item>
          <div className="panel-muted bg-ember/10 p-5 dark:bg-amber-300/10">
            <span className="text-sm text-stone">Countdown</span>
            <strong className="mt-2 block font-display text-2xl text-ink">
              {countdown}
            </strong>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="panel-muted p-5">
              <span className="text-sm text-stone">Readiness</span>
              <strong className="mt-2 block text-2xl text-ink">
                {progress.overall}%
              </strong>
            </div>
            <div className="panel-muted p-5">
              <span className="text-sm text-stone">Critical tasks open</span>
              <strong className="mt-2 block text-2xl text-ink">
                {openCriticalCount}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <div className="panel-muted p-6 md:p-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Event essentials</p>
              <h3 className="text-2xl">Anchor the night</h3>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="field-label">
            Event name
            <input
              type="text"
              value={overview.name}
              onChange={(event) => onOverviewChange("name", event.target.value)}
              placeholder="Quarterly community mixer"
            />
          </label>
          <label className="field-label">
            Event date
            <input
              type="date"
              value={overview.date}
              onChange={(event) => onOverviewChange("date", event.target.value)}
            />
          </label>
          <label className="field-label md:col-span-2">
            Location
            <input
              type="text"
              value={overview.location}
              onChange={(event) =>
                onOverviewChange("location", event.target.value)
              }
              placeholder="Venue name and area"
            />
          </label>
          <label className="field-label">
            Capacity
            <input
              type="number"
              min="0"
              value={overview.capacity}
              onChange={(event) =>
                onOverviewChange("capacity", Number(event.target.value) || 0)
              }
            />
          </label>
          <label className="field-label">
            Budget cap
            <input
              type="number"
              min="0"
              value={overview.budgetLimit}
              onChange={(event) =>
                onOverviewChange("budgetLimit", Number(event.target.value) || 0)
              }
            />
          </label>
          <label className="field-label md:col-span-2">
            Host / lead
            <input
              type="text"
              value={overview.hostName}
              onChange={(event) =>
                onOverviewChange("hostName", event.target.value)
              }
              placeholder="Who is holding the night together?"
            />
          </label>
          </div>
        </div>

        <div className="grid gap-5">
          <div className="panel-muted p-6">
            <p className="eyebrow">Recommended next step</p>
            <p className="mt-2 text-base text-ink">{recommendedNextStep}</p>
          </div>

          <div className="panel-muted grid gap-5 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Readiness breakdown</p>
                <h3 className="text-2xl">What still needs attention</h3>
              </div>
              <Badge tone="accent">{progress.overall}% ready</Badge>
            </div>
            {progressItems.map((item) => (
              <div key={item.label} className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink">{item.label}</span>
                  <strong className="text-sm text-stone">{item.value}%</strong>
                </div>
                <ProgressBar value={item.value} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Prevent mistakes early</p>
            <h3 className="text-2xl">At Risk</h3>
          </div>
          <span className="support-copy">
            Missing essentials and avoidable stress points
          </span>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {alerts.map((alert) => (
            <article
              key={alert.id}
              data-animate-item
              className={`rounded-[24px] border p-5 ${
                alert.tone === "danger"
                  ? "border-red-200 bg-blushSoft"
                  : alert.tone === "warning"
                    ? "border-amber-200 bg-amberSoft"
                    : "border-moss/15 bg-mossSoft"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <strong className="text-base text-ink">{alert.title}</strong>
                <Badge
                  tone={
                    alert.tone === "danger"
                      ? "danger"
                      : alert.tone === "warning"
                        ? "warning"
                        : "success"
                  }
                >
                  {alert.tone}
                </Badge>
              </div>
              <p className="text-sm text-stone">{alert.detail}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Quick start templates</p>
            <h3 className="text-2xl">Start with a structure that fits</h3>
          </div>
          <span className="support-copy">
            Useful when you need momentum more than a blank canvas
          </span>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
        {templates.map((template) => {
          const active = template.id === overview.templateId;

          return (
            <article
              key={template.id}
              data-animate-item
              className={`rounded-[26px] border p-5 transition ${
                active
                  ? "border-ember/25 bg-ember/10 shadow-float"
                  : "border-ink/10 bg-white/70"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl">{template.name}</h3>
                  {active ? <Badge tone="accent">Active</Badge> : null}
                </div>
                <p className="mt-3 text-sm text-ink">{template.description}</p>
                <p className="mt-2 text-sm text-stone">{template.focus}</p>
              </div>
              <Button
                variant={active ? "secondary" : "ghost"}
                onClick={() => onApplyTemplate(template.id)}
                type="button"
                disabled={templatePending}
                className="justify-self-start"
              >
                {templatePending && active ? "Refreshing..." : "Use template"}
              </Button>
            </article>
          );
        })}
        </div>
      </div>
    </SectionCard>
  );
}

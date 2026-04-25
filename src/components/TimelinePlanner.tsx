import { useState } from "react";
import { addMinutes, parseClock, sortTimeline } from "../lib/eventMath";
import type { TimelineItem } from "../types";
import { SectionCard } from "./SectionCard";
import { useReducedMotion, useStaggeredMotion } from "../hooks/useMotion";
import { animatePulse } from "../lib/motion";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";

interface TimelinePlannerProps {
  items: TimelineItem[];
  conflicts: Array<{ id: string; title: string; detail: string }>;
  onItemChange: (
    itemId: string,
    field: keyof TimelineItem,
    value: string | number | boolean
  ) => void;
  onAddItem: () => void;
  onDeleteItem: (itemId: string) => void;
  onAutoFlow: () => void;
  onReorder: (draggedId: string, targetId: string) => void;
  onPrint: () => void;
}

export function TimelinePlanner({
  items,
  conflicts,
  onItemChange,
  onAddItem,
  onDeleteItem,
  onAutoFlow,
  onReorder,
  onPrint
}: TimelinePlannerProps) {
  const reducedMotion = useReducedMotion();
  const ref = useStaggeredMotion<HTMLDivElement>([items.length, conflicts.length]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);
  const ordered = sortTimeline(items);
  const timelineStart = ordered.length > 0 ? parseClock(ordered[0].startTime) : 0;
  const timelineEnd =
    ordered.length > 0
      ? parseClock(ordered[ordered.length - 1].startTime) +
        ordered[ordered.length - 1].duration
      : 0;
  const timelineSpan = Math.max(1, timelineEnd - timelineStart);

  return (
    <SectionCard
      title="Timeline and Run Sheet"
      subtitle="Drag segments into order, watch durations automatically, and plan what happens if timings slip."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={onAutoFlow} type="button">
            Auto-flow
          </Button>
          <Button variant="ghost" onClick={onPrint} type="button">
            Print / PDF
          </Button>
          <Button variant="primary" onClick={onAddItem} type="button">
            Add segment
          </Button>
        </div>
      }
      className="timeline-panel"
    >
      {items.length === 0 ? (
        <EmptyState
          title="Build the run sheet before event night"
          description="Start with just the major moments: setup, doors, opening, core activity, close. You can refine the rest later."
          action={
            <Button variant="primary" onClick={onAddItem} type="button">
              Add first segment
            </Button>
          }
        />
      ) : null}

      {items.length > 0 ? (
        <div className="grid gap-4">
          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-max gap-3">
        {ordered.map((item) => {
          const width = `${Math.max(10, (item.duration / timelineSpan) * 100)}%`;

          return (
            <article
              key={item.id}
              className={`min-w-[180px] rounded-[24px] border p-4 ${
                item.completed
                  ? "border-moss/15 bg-mossSoft"
                  : "border-ember/15 bg-ember/10"
              }`}
              style={{ width }}
            >
              <span className="text-sm text-stone">{item.startTime}</span>
              <strong className="mt-1 block text-ink">{item.title}</strong>
              <small className="mt-2 block text-stone">{item.duration} min</small>
            </article>
          );
        })}
            </div>
          </div>

          {conflicts.length > 0 ? (
            <div className="rounded-[24px] border border-red-200 bg-blushSoft p-4">
              <div className="flex items-center justify-between gap-3">
                <strong className="text-ink">Conflict check</strong>
                <Badge tone="danger">{conflicts.length} overlap</Badge>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-stone">
                {conflicts.map((conflict) => (
                  <p key={conflict.id}>{conflict.detail}</p>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] border border-moss/15 bg-mossSoft p-4">
              <div className="flex items-center justify-between gap-3">
                <strong className="text-ink">Conflict check</strong>
                <Badge tone="success">Clear</Badge>
              </div>
              <p className="mt-2 text-sm text-stone">
                Your schedule order is clean right now.
              </p>
            </div>
          )}

          <div ref={ref} className="grid gap-3">
        {ordered.map((item) => (
          <article
            key={item.id}
            data-animate-item
            className="rounded-[26px] border border-ink/10 bg-white/70 p-4"
            draggable
            onDragStart={() => setDragId(item.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              if (dragId) {
                onReorder(dragId, item.id);
                animatePulse(event.currentTarget, reducedMotion, 1.01);
                setDragId(null);
              }
            }}
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <button
                type="button"
                className="flex flex-1 items-center gap-3 text-left"
                onClick={() =>
                  setExpandedId((current) => (current === item.id ? null : item.id))
                }
              >
                <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-semibold text-stone">
                  Drag
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="truncate text-base text-ink">
                      {item.title || "Untitled segment"}
                    </strong>
                    <Badge tone={item.completed ? "success" : "neutral"}>
                      {item.completed ? "Done" : "Open"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-stone">
                    {item.startTime} to {addMinutes(item.startTime, item.duration)} |{" "}
                    {item.duration} min
                  </p>
                </div>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <label className="field-label min-w-[118px]">
                  <span className="text-xs uppercase tracking-[0.18em] text-stone">
                    Start
                  </span>
                  <input
                  type="time"
                  value={item.startTime}
                  onChange={(event) =>
                    onItemChange(item.id, "startTime", event.target.value)
                  }
                />
                </label>
                <label className="field-label min-w-[112px]">
                  <span className="text-xs uppercase tracking-[0.18em] text-stone">
                    Minutes
                  </span>
                  <input
                  type="number"
                  min="5"
                  step="5"
                  value={item.duration}
                  onChange={(event) =>
                    onItemChange(
                      item.id,
                      "duration",
                      Number(event.target.value) || 5
                    )
                  }
                />
                </label>
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={(event) =>
                    onItemChange(item.id, "completed", event.target.checked)
                  }
                />
                Done
              </label>
            </div>

            {expandedId === item.id ? (
              <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <label className="field-label">
                Segment
                <input
                  type="text"
                  value={item.title}
                  onChange={(event) =>
                    onItemChange(item.id, "title", event.target.value)
                  }
                  placeholder="Doors open"
                />
              </label>
              <label className="field-label">
                Owner
                <input
                  type="text"
                  value={item.owner}
                  onChange={(event) =>
                    onItemChange(item.id, "owner", event.target.value)
                  }
                  placeholder="Host, AV lead, venue..."
                />
              </label>
              <label className="field-label xl:col-span-2">
                What happens in this segment?
                <textarea
                  rows={2}
                  value={item.notes}
                  onChange={(event) =>
                    onItemChange(item.id, "notes", event.target.value)
                  }
                  placeholder="Short reminder of what needs to happen here."
                />
              </label>

              <label className="field-label xl:col-span-2">
                If this runs late...
                <textarea
                  rows={2}
                  value={item.fallback}
                  onChange={(event) =>
                    onItemChange(item.id, "fallback", event.target.value)
                  }
                  placeholder="What gets cut, delayed, or simplified?"
                />
              </label>

              <div className="xl:col-span-2">
                <Button
                  variant="danger"
                  onClick={() => onDeleteItem(item.id)}
                  type="button"
                >
                  Remove segment
                </Button>
              </div>
              </div>
            ) : null}
          </article>
        ))}
          </div>
        </div>
      ) : null}
    </SectionCard>
  );
}

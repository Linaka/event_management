import { useState } from "react";
import { useReducedMotion, useStaggeredMotion } from "../hooks/useMotion";
import { animateFlash, animatePulse } from "../lib/motion";
import type { ChecklistItem, Priority, StageKey } from "../types";
import { SectionCard } from "./SectionCard";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";

interface ChecklistPanelProps {
  items: ChecklistItem[];
  filter: "all" | Priority;
  onFilterChange: (filter: "all" | Priority) => void;
  onAddItem: (title: string, stage: StageKey, priority: Priority) => void;
  onUpdateItem: (
    itemId: string,
    field: keyof ChecklistItem,
    value: string | boolean
  ) => void;
  onDeleteItem: (itemId: string) => void;
}

function formatStageName(stage: StageKey) {
  return stage === "finalPrep" ? "Final prep" : stage;
}

export function ChecklistPanel({
  items,
  filter,
  onFilterChange,
  onAddItem,
  onUpdateItem,
  onDeleteItem
}: ChecklistPanelProps) {
  const reducedMotion = useReducedMotion();
  const ref = useStaggeredMotion<HTMLDivElement>([filter, items.length]);
  const [title, setTitle] = useState("");
  const [stage, setStage] = useState<StageKey>("finalPrep");
  const [priority, setPriority] = useState<Priority>("important");

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.priority === filter);
  const completed = items.filter((item) => item.completed).length;

  return (
    <SectionCard
      title="Smart Checklist"
      subtitle="Use priorities to separate event-critical tasks from nice extras."
      className="checklist-panel"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <strong className="text-base text-ink">
          {completed}/{items.length} completed
        </strong>
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "critical", "important", "nice"] as const).map((option) => (
            <button
              key={option}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808] ${
                filter === option
                  ? "bg-ember/12 text-ink shadow-float"
                  : "border border-ink/10 bg-white/70 text-stone hover:bg-white"
              }`}
              type="button"
              onClick={() => onFilterChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(120px,0.55fr)_minmax(120px,0.55fr)_auto]">
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a checklist item"
        />
        <select
          value={stage}
          onChange={(event) => setStage(event.target.value as StageKey)}
        >
          <option value="concept">Concept</option>
          <option value="logistics">Logistics</option>
          <option value="people">People</option>
          <option value="content">Content</option>
          <option value="finalPrep">Final prep</option>
        </select>
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
        >
          <option value="critical">Critical</option>
          <option value="important">Important</option>
          <option value="nice">Nice-to-have</option>
        </select>
        <Button
          variant="primary"
          type="button"
          onClick={() => {
            if (!title.trim()) {
              return;
            }

            onAddItem(title.trim(), stage, priority);
            setTitle("");
            setStage("finalPrep");
            setPriority("important");
          }}
        >
          Add
        </Button>
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          title="Nothing in this view yet"
          description="Add a task or switch filters. Keep the critical list short enough to trust under pressure."
        />
      ) : null}

      <div ref={ref} className="grid gap-3">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            data-animate-item
            data-check-item
            className="rounded-[24px] border border-ink/10 bg-white/70 p-4"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <label className="inline-flex items-start gap-3 text-left text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={(event) => {
                    onUpdateItem(item.id, "completed", event.target.checked);
                    const target = event.currentTarget.closest("[data-check-item]");

                    if (target instanceof HTMLElement) {
                      animatePulse(target, reducedMotion, 1.01);

                      if (event.target.checked) {
                        animateFlash(
                          target,
                          reducedMotion,
                          "rgba(47, 113, 91, 0.16)"
                        );
                      }
                    }
                  }}
                />
                <strong className={item.completed ? "line-through opacity-60" : ""}>
                  {item.title}
                </strong>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={
                    item.priority === "critical"
                      ? "danger"
                      : item.priority === "important"
                        ? "warning"
                        : "neutral"
                  }
                >
                  {item.priority}
                </Badge>
                <Badge tone="neutral">{formatStageName(item.stage)}</Badge>
              </div>
            </div>
            <textarea
              className="mt-3"
              rows={2}
              value={item.notes}
              onChange={(event) =>
                onUpdateItem(item.id, "notes", event.target.value)
              }
              placeholder="Useful notes, who owns it, or where it lives..."
            />
            <Button
              variant="danger"
              type="button"
              onClick={() => onDeleteItem(item.id)}
              className="justify-self-start"
            >
              Remove item
            </Button>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}

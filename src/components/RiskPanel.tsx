import { useStaggeredMotion } from "../hooks/useMotion";
import type { RiskItem } from "../types";
import { SectionCard } from "./SectionCard";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";

interface RiskPanelProps {
  items: RiskItem[];
  onAddItem: () => void;
  onUpdateItem: (
    itemId: string,
    field: keyof RiskItem,
    value: string | boolean
  ) => void;
}

export function RiskPanel({ items, onAddItem, onUpdateItem }: RiskPanelProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([items.length]);
  const covered = items.filter((item) => item.fallback.trim()).length;

  return (
    <SectionCard
      title="Risk and Backup Planning"
      subtitle="Keep fallback plans simple. The goal is recovery, not perfection."
      actions={
        <Button variant="ghost" onClick={onAddItem} type="button">
          Add scenario
        </Button>
      }
      className="risk-panel"
    >
      <div className="flex items-center justify-between gap-3">
        <strong className="text-base text-ink">
          {covered}/{items.length} scenarios covered
        </strong>
        <span className="text-sm text-stone">
          Highlight missing contingencies before the night starts
        </span>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Add the big 'what ifs'"
          description="Start with the situations that would most rattle you on the night, then capture the simplest fallback."
          action={
            <Button variant="primary" onClick={onAddItem} type="button">
              Add first scenario
            </Button>
          }
        />
      ) : null}

      <div ref={ref} className="grid gap-3">
        {items.map((item) => (
          <article
            key={item.id}
            data-animate-item
            className="rounded-[24px] border border-ink/10 bg-white/70 p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <Badge tone={item.fallback.trim() ? "success" : "warning"}>
                {item.fallback.trim() ? "Fallback saved" : "Needs fallback"}
              </Badge>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={item.resolved}
                  onChange={(event) =>
                    onUpdateItem(item.id, "resolved", event.target.checked)
                  }
                />
                Covered
              </label>
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <label className="field-label xl:col-span-2">
                Risk scenario
                <textarea
                  rows={2}
                  value={item.prompt}
                  onChange={(event) =>
                    onUpdateItem(item.id, "prompt", event.target.value)
                  }
                />
              </label>
              <label className="field-label">
                Why it matters
                <textarea
                  rows={2}
                  value={item.impact}
                  onChange={(event) =>
                    onUpdateItem(item.id, "impact", event.target.value)
                  }
                />
              </label>
              <label className="field-label">
                Who owns the response?
                <input
                  type="text"
                  value={item.owner}
                  onChange={(event) =>
                    onUpdateItem(item.id, "owner", event.target.value)
                  }
                  placeholder="Host, venue lead, AV support..."
                />
              </label>
              <label className="field-label xl:col-span-2">
                Fallback
                <textarea
                  rows={2}
                  value={item.fallback}
                  onChange={(event) =>
                    onUpdateItem(item.id, "fallback", event.target.value)
                  }
                  placeholder="What is the simplest recovery move?"
                />
              </label>
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}

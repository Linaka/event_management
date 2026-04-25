import { useState } from "react";
import { useStaggeredMotion } from "../hooks/useMotion";
import { formatCurrency } from "../lib/eventMath";
import type { BudgetCategory, BudgetItem } from "../types";
import { SectionCard } from "./SectionCard";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";
import { ProgressBar } from "./ui/ProgressBar";

interface BudgetPanelProps {
  items: BudgetItem[];
  budgetLimit: number;
  totals: { estimated: number; actual: number };
  categoryTotals: Record<string, number>;
  onAddItem: (label: string, category: BudgetCategory, estimated: number) => void;
  onUpdateItem: (
    itemId: string,
    field: keyof BudgetItem,
    value: string | number | boolean
  ) => void;
  onDeleteItem: (itemId: string) => void;
}

export function BudgetPanel({
  items,
  budgetLimit,
  totals,
  categoryTotals,
  onAddItem,
  onUpdateItem,
  onDeleteItem
}: BudgetPanelProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([items.length]);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<BudgetCategory>("misc");
  const [estimate, setEstimate] = useState("0");
  const usage =
    budgetLimit > 0 ? Math.min(100, (totals.actual / budgetLimit) * 100) : 0;

  return (
    <SectionCard
      title="Budget and Cost Awareness"
      subtitle="Stay aware of estimated and actual spend without turning the event into an accounting exercise."
      className="budget-panel"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Estimated</span>
          <strong className="mt-2 block text-2xl text-ink">
            {formatCurrency(totals.estimated)}
          </strong>
        </div>
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Actual</span>
          <strong className="mt-2 block text-2xl text-ink">
            {formatCurrency(totals.actual)}
          </strong>
        </div>
        <div className="panel-muted p-4">
          <span className="text-sm text-stone">Limit</span>
          <strong className="mt-2 block text-2xl text-ink">
            {formatCurrency(budgetLimit)}
          </strong>
        </div>
      </div>

      <div className="grid gap-2">
        <ProgressBar
          value={usage}
          tone={totals.actual > budgetLimit && budgetLimit > 0 ? "danger" : "warm"}
          large
        />
        <p
          className={`text-sm ${
            totals.actual > budgetLimit && budgetLimit > 0
              ? "text-red-700"
              : "text-stone"
          }`}
        >
          {budgetLimit > 0
            ? `${formatCurrency(totals.actual)} spent out of ${formatCurrency(
                budgetLimit
              )}`
            : "Set a budget cap to enable overspend warnings."}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1.1fr)_150px_140px_auto]">
        <input
          type="text"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="Add cost item"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as BudgetCategory)}
        >
          <option value="venue">Venue</option>
          <option value="food">Food</option>
          <option value="equipment">Equipment</option>
          <option value="staff">Staff</option>
          <option value="marketing">Marketing</option>
          <option value="decor">Decor</option>
          <option value="misc">Misc</option>
        </select>
        <input
          type="number"
          min="0"
          value={estimate}
          onChange={(event) => setEstimate(event.target.value)}
        />
        <Button
          variant="primary"
          type="button"
          onClick={() => {
            if (!label.trim()) {
              return;
            }

            onAddItem(label.trim(), category, Number(estimate) || 0);
            setLabel("");
            setCategory("misc");
            setEstimate("0");
          }}
        >
          Add cost
        </Button>
      </div>

      <div className="grid gap-3">
        {Object.entries(categoryTotals).map(([key, value]) => (
          <div key={key} className="rounded-[20px] bg-white/55 p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium capitalize text-ink">{key}</span>
              <strong className="text-sm text-stone">{formatCurrency(value)}</strong>
            </div>
            <ProgressBar
              value={budgetLimit > 0 ? Math.min(100, (value / budgetLimit) * 100) : 0}
            />
          </div>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Track only the costs that matter"
          description="Start with your biggest spend lines so you can spot overspend risk early without creating admin overhead."
        />
      ) : null}

      <div ref={ref} className="grid gap-3">
        {items.map((item) => (
          <article
            key={item.id}
            data-animate-item
            className="rounded-[24px] border border-ink/10 bg-white/70 p-4"
          >
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_180px]">
              <input
                type="text"
                value={item.label}
                onChange={(event) =>
                  onUpdateItem(item.id, "label", event.target.value)
                }
              />
              <select
                value={item.category}
                onChange={(event) =>
                  onUpdateItem(
                    item.id,
                    "category",
                    event.target.value as BudgetCategory
                  )
                }
              >
                <option value="venue">Venue</option>
                <option value="food">Food</option>
                <option value="equipment">Equipment</option>
                <option value="staff">Staff</option>
                <option value="marketing">Marketing</option>
                <option value="decor">Decor</option>
                <option value="misc">Misc</option>
              </select>
            </div>

            <div className="mt-3 grid gap-4 xl:grid-cols-[minmax(120px,0.45fr)_minmax(120px,0.45fr)_auto]">
              <label className="field-label">
                Est.
                <input
                  type="number"
                  min="0"
                  value={item.estimated}
                  onChange={(event) =>
                    onUpdateItem(
                      item.id,
                      "estimated",
                      Number(event.target.value) || 0
                    )
                  }
                />
              </label>
              <label className="field-label">
                Actual
                <input
                  type="number"
                  min="0"
                  value={item.actual}
                  onChange={(event) =>
                    onUpdateItem(
                      item.id,
                      "actual",
                      Number(event.target.value) || 0
                    )
                  }
                />
              </label>
              <label className="inline-flex items-center gap-2 self-end rounded-full bg-white px-3 py-2 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={item.paid}
                  onChange={(event) =>
                    onUpdateItem(item.id, "paid", event.target.checked)
                  }
                />
                Paid
              </label>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="neutral" className="capitalize">
                {item.category}
              </Badge>
              {item.paid ? <Badge tone="success">Paid</Badge> : null}
            </div>

            <Button
              variant="danger"
              type="button"
              onClick={() => onDeleteItem(item.id)}
              className="mt-4 justify-self-start"
            >
              Remove cost
            </Button>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}

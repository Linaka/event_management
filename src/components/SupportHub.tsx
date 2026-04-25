import type { ReactNode } from "react";
import { useStaggeredMotion } from "../hooks/useMotion";
import { cn } from "../lib/cn";
import { Badge } from "./ui/Badge";

type SupportView = "checklist" | "risks" | "guests" | "budget";

interface SupportHubProps {
  activeView: SupportView;
  counts: Record<SupportView, number>;
  onChange: (view: SupportView) => void;
  children: ReactNode;
}

const labels: Record<SupportView, string> = {
  checklist: "Checklist",
  risks: "Risk plans",
  guests: "Guests",
  budget: "Budget"
};

export function SupportHub({
  activeView,
  counts,
  onChange,
  children
}: SupportHubProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([activeView]);

  return (
    <div ref={ref} className="support-hub grid gap-5 lg:gap-6">
      <div
        className="panel-shell p-3"
        role="tablist"
        aria-label="Support views"
      >
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-2">
          {(Object.keys(labels) as SupportView[]).map((view) => (
            <button
              key={view}
              type="button"
              role="tab"
              aria-selected={activeView === view}
              className={cn(
                "flex items-center justify-between rounded-[22px] px-4 py-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4",
                "focus-visible:ring-ember/35 border focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808]",
                activeView === view
                  ? "bg-ember/12 text-ink shadow-float"
                  : "bg-transparent text-stone hover:bg-white/70"
              )}
              onClick={() => onChange(view)}
            >
              <span>{labels[view]}</span>
              <Badge tone={activeView === view ? "accent" : "neutral"}>
                {counts[view]}
              </Badge>
            </button>
          ))}
        </div>
      </div>

      <div key={activeView} data-animate-item>
        {children}
      </div>
    </div>
  );
}

import { useEffect, useRef } from "react";
import { animatePulse } from "../lib/motion";
import type { TimelineItem } from "../types";
import { useReducedMotion } from "../hooks/useMotion";
import { SectionCard } from "./SectionCard";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

interface LiveSnapshot {
  mode: "preview" | "live";
  current: TimelineItem | null;
  next: TimelineItem | null;
  later: TimelineItem[];
  behindMinutes: number;
}

interface StressState {
  tone: "danger" | "warning" | "success";
  label: string;
  detail: string;
}

interface LiveModePanelProps {
  now: Date;
  eventDate: string;
  snapshot: LiveSnapshot;
  stress: StressState;
  onMarkComplete: (itemId: string) => void;
  onDelayNext: (itemId: string, minutes: number) => void;
}

function LiveCard({
  label,
  item,
  onMarkComplete,
  onDelay
}: {
  label: string;
  item: TimelineItem | null;
  onMarkComplete?: (itemId: string) => void;
  onDelay?: (itemId: string, minutes: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cardRef.current) {
      return;
    }

    animatePulse(cardRef.current, reducedMotion, 1.01);
  }, [item?.id, reducedMotion]);

  return (
    <article
      ref={cardRef}
      className={`rounded-[28px] border p-5 ${
        item
          ? label === "Now"
            ? "border-ember/20 bg-ember/10"
            : "border-moss/15 bg-white/80"
          : "border-dashed border-ink/12 bg-white/45"
      }`}
    >
      <p className="eyebrow">{label}</p>
      {item ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-2xl">{item.title}</h3>
            <Badge tone={label === "Now" ? "accent" : "neutral"}>
              {item.startTime}
            </Badge>
          </div>
          <p className="text-sm text-stone">
            {item.notes || "No extra notes saved."}
          </p>
          <p className="text-sm text-stone">
            Owner: {item.owner || "Unassigned"} | Duration: {item.duration} min
          </p>
          <p className="rounded-[18px] bg-ink/5 p-3 text-sm text-stone">
            If late: {item.fallback || "No fallback saved yet."}
          </p>
          {onMarkComplete ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                type="button"
                onClick={() => onMarkComplete(item.id)}
              >
                Mark complete
              </Button>
              {onDelay ? (
                <>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => onDelay(item.id, 5)}
                  >
                    Delay +5 min
                  </Button>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => onDelay(item.id, 10)}
                  >
                    Delay +10 min
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-stone">No segment in this slot right now.</p>
      )}
    </article>
  );
}

export function LiveModePanel({
  now,
  eventDate,
  snapshot,
  stress,
  onMarkComplete,
  onDelayNext
}: LiveModePanelProps) {
  const timeLabel = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <SectionCard
      title="Live Event Mode"
      subtitle="A distraction-light view for the actual night. Check the clock, trust the next move, keep going."
      className="live-panel"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="eyebrow">Live clock</p>
          <h3 className="text-4xl md:text-5xl">{timeLabel}</h3>
          <p className="mt-2 text-sm text-stone">
            Event date: {eventDate || "Not set yet"}
          </p>
        </div>
        <div
          className={`inline-flex min-w-[200px] flex-col rounded-[24px] px-4 py-4 ${
            stress.tone === "danger"
              ? "bg-blushSoft text-red-700"
              : stress.tone === "warning"
                ? "bg-amberSoft text-amber-700"
                : "bg-mossSoft text-moss"
          }`}
        >
          <strong>{stress.label}</strong>
          <span>{stress.detail}</span>
        </div>
      </div>

      {snapshot.mode === "preview" ? (
        <div className="rounded-[24px] border border-ink/10 bg-white/65 p-4">
          <strong>Preview mode</strong>
          <p className="mt-2 text-sm text-stone">
            Live mode becomes fully time-aware on the event date. For now, it is
            showing your next planned segment so you can rehearse the flow.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(280px,0.85fr)]">
        <LiveCard
          label="Now"
          item={snapshot.current}
          onMarkComplete={onMarkComplete}
        />
        <LiveCard
          label="Next"
          item={snapshot.next}
          onMarkComplete={onMarkComplete}
          onDelay={onDelayNext}
        />
        <article className="rounded-[28px] border border-ink/10 bg-white/80 p-5">
          <p className="eyebrow">Later</p>
          {snapshot.later.length > 0 ? (
            <div className="grid gap-3">
              {snapshot.later.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-[18px] bg-ink/5 px-4 py-3"
                >
                  <strong className="text-sm text-ink">{item.startTime}</strong>
                  <span className="text-sm text-stone">{item.title}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone">No later segments queued.</p>
          )}
        </article>
      </div>
    </SectionCard>
  );
}

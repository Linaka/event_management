import type {
  AlertItem,
  BudgetItem,
  EventPlan,
  ProgressSnapshot,
  StageDefinition,
  TimelineItem
} from "../types";

export const storageKey = "event-night-companion-v1";

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function parseClock(value: string) {
  const [hours, minutes] = value.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
}

export function formatClock(totalMinutes: number) {
  const safeMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(safeMinutes / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (safeMinutes % 60).toString().padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function addMinutes(time: string, minutesToAdd: number) {
  return formatClock(parseClock(time) + minutesToAdd);
}

export function sortTimeline(items: TimelineItem[]) {
  return [...items].sort(
    (left, right) => parseClock(left.startTime) - parseClock(right.startTime)
  );
}

export function flowTimeline(items: TimelineItem[]) {
  if (items.length === 0) {
    return items;
  }

  let runningStart = parseClock(items[0].startTime);

  return items.map((item) => {
    const nextItem = {
      ...item,
      startTime: formatClock(runningStart)
    };
    runningStart += item.duration;
    return nextItem;
  });
}

export function reorderTimeline(
  items: TimelineItem[],
  draggedId: string,
  targetId: string
) {
  const sourceIndex = items.findIndex((item) => item.id === draggedId);
  const targetIndex = items.findIndex((item) => item.id === targetId);

  if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) {
    return items;
  }

  const nextItems = [...items];
  const [moved] = nextItems.splice(sourceIndex, 1);
  nextItems.splice(targetIndex, 0, moved);

  return flowTimeline(nextItems);
}

export function shiftTimelineFrom(
  items: TimelineItem[],
  itemId: string,
  minutes: number
) {
  const ordered = sortTimeline(items);
  const target = ordered.find((item) => item.id === itemId);

  if (!target) {
    return items;
  }

  const targetStart = parseClock(target.startTime);
  const idsToShift = new Set(
    ordered
      .filter((item) => parseClock(item.startTime) >= targetStart)
      .map((item) => item.id)
  );

  return items.map((item) =>
    idsToShift.has(item.id)
      ? {
          ...item,
          startTime: addMinutes(item.startTime, minutes)
        }
      : item
  );
}

export function getTimelineConflicts(items: TimelineItem[]) {
  const ordered = sortTimeline(items);
  const conflicts: Array<{
    id: string;
    title: string;
    detail: string;
  }> = [];

  for (let index = 0; index < ordered.length - 1; index += 1) {
    const current = ordered[index];
    const next = ordered[index + 1];
    const currentEnd = parseClock(current.startTime) + current.duration;

    if (currentEnd > parseClock(next.startTime)) {
      conflicts.push({
        id: `${current.id}-${next.id}`,
        title: `${current.title} overlaps ${next.title}`,
        detail: `${current.title} ends at ${formatClock(currentEnd)} but ${next.title} starts at ${next.startTime}.`
      });
    }
  }

  return conflicts;
}

export function getMissingFallbacks(items: TimelineItem[]) {
  return items.filter((item) => item.title.trim() && !item.fallback.trim());
}

export function getStageCompletion(plan: EventPlan, stageDefinitions: StageDefinition[]) {
  const completed = stageDefinitions.filter(
    (stage) => plan.stages[stage.key].complete
  ).length;

  return stageDefinitions.length === 0
    ? 0
    : Math.round((completed / stageDefinitions.length) * 100);
}

export function getChecklistCompletion(plan: EventPlan) {
  if (plan.checklist.length === 0) {
    return 0;
  }

  const completed = plan.checklist.filter((item) => item.completed).length;
  return Math.round((completed / plan.checklist.length) * 100);
}

export function getTimelineReadiness(plan: EventPlan) {
  if (plan.timeline.length === 0) {
    return 0;
  }

  const filled = plan.timeline.filter(
    (item) =>
      item.title.trim() &&
      item.startTime.trim() &&
      item.duration > 0 &&
      item.fallback.trim()
  ).length;
  const conflictPenalty = getTimelineConflicts(plan.timeline).length > 0 ? 15 : 0;

  return clamp(
    Math.round((filled / plan.timeline.length) * 100) - conflictPenalty,
    0,
    100
  );
}

export function getRiskCoverage(plan: EventPlan) {
  if (plan.risks.length === 0) {
    return 100;
  }

  const covered = plan.risks.filter((item) => item.fallback.trim()).length;
  return Math.round((covered / plan.risks.length) * 100);
}

export function getGuestCoverage(plan: EventPlan) {
  if (plan.overview.capacity <= 0) {
    return 0;
  }

  const invited = plan.guests.reduce((sum, guest) => sum + guest.partySize, 0);
  return clamp(Math.round((invited / plan.overview.capacity) * 100), 0, 100);
}

export function getBudgetCoverage(plan: EventPlan) {
  if (plan.overview.budgetLimit <= 0) {
    return plan.budget.length > 0 ? 80 : 0;
  }

  const totals = getBudgetTotals(plan.budget);
  const planningConfidence = totals.estimated === 0 ? 0 : 100;
  const overspendPenalty =
    totals.actual > plan.overview.budgetLimit ? 20 : totals.estimated > plan.overview.budgetLimit ? 10 : 0;

  return clamp(planningConfidence - overspendPenalty, 0, 100);
}

export function getProgressSnapshot(
  plan: EventPlan,
  stageDefinitions: StageDefinition[]
): ProgressSnapshot {
  const snapshot = {
    stage: getStageCompletion(plan, stageDefinitions),
    checklist: getChecklistCompletion(plan),
    timeline: getTimelineReadiness(plan),
    risks: getRiskCoverage(plan),
    budget: getBudgetCoverage(plan),
    guests: getGuestCoverage(plan)
  };

  return {
    ...snapshot,
    overall: Math.round(
      snapshot.stage * 0.24 +
        snapshot.checklist * 0.24 +
        snapshot.timeline * 0.22 +
        snapshot.risks * 0.14 +
        snapshot.budget * 0.1 +
        snapshot.guests * 0.06
    )
  };
}

export function getBudgetTotals(items: BudgetItem[]) {
  return items.reduce(
    (totals, item) => {
      totals.estimated += item.estimated;
      totals.actual += item.actual;
      return totals;
    },
    { estimated: 0, actual: 0 }
  );
}

export function getBudgetByCategory(items: BudgetItem[]) {
  return items.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.category] = (accumulator[item.category] ?? 0) + item.actual;
    return accumulator;
  }, {});
}

export function getGuestSummary(plan: EventPlan) {
  return plan.guests.reduce(
    (summary, guest) => {
      summary.total += guest.partySize;
      summary[guest.status] += guest.partySize;
      return summary;
    },
    { total: 0, yes: 0, maybe: 0, no: 0, invited: 0 }
  );
}

export function minutesUntilEvent(date: string) {
  if (!date) {
    return null;
  }

  const target = new Date(`${date}T18:00:00`);
  if (Number.isNaN(target.getTime())) {
    return null;
  }

  return Math.round((target.getTime() - Date.now()) / 60000);
}

export function formatCountdown(date: string) {
  const minutes = minutesUntilEvent(date);

  if (minutes === null) {
    return "Pick a date";
  }

  if (minutes < 0) {
    return "Event date has passed";
  }

  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);

  if (days > 0) {
    return `${days}d ${hours}h to go`;
  }

  return `${hours}h ${minutes % 60}m to go`;
}

export function getRecommendedNextStep(
  plan: EventPlan,
  stageDefinitions: StageDefinition[]
) {
  if (!plan.overview.location.trim()) {
    return "Confirm the venue details first so the rest of the plan has something concrete to work around.";
  }

  const incompleteStage = stageDefinitions.find(
    (stage) => !plan.stages[stage.key].complete
  );
  if (incompleteStage) {
    return `Finish the ${incompleteStage.title.toLowerCase()} stage next to remove uncertainty early.`;
  }

  const openCritical = plan.checklist.find(
    (item) => item.priority === "critical" && !item.completed
  );
  if (openCritical) {
    return `Complete this critical item next: ${openCritical.title}.`;
  }

  if (getTimelineConflicts(plan.timeline).length > 0) {
    return "Resolve the run-sheet overlap before the event night so nothing competes for the same time slot.";
  }

  const uncoveredRisk = plan.risks.find((item) => !item.fallback.trim());
  if (uncoveredRisk) {
    return "Add one fallback plan for the highest-risk scenario still left blank.";
  }

  return "You are in good shape. Do a calm final walkthrough and print the run sheet.";
}

export function buildAlerts(
  plan: EventPlan,
  stageDefinitions: StageDefinition[]
) {
  const alerts: AlertItem[] = [];
  const conflicts = getTimelineConflicts(plan.timeline);
  const guestSummary = getGuestSummary(plan);
  const budgetTotals = getBudgetTotals(plan.budget);
  const countdown = minutesUntilEvent(plan.overview.date);
  const openCritical = plan.checklist.filter(
    (item) => item.priority === "critical" && !item.completed
  );
  const missingFallbacks = getMissingFallbacks(plan.timeline);
  const incompleteStages = stageDefinitions.filter(
    (stage) => !plan.stages[stage.key].complete
  );

  if (!plan.overview.location.trim()) {
    alerts.push({
      id: "missing-location",
      tone: "danger",
      title: "Venue details missing",
      detail: "Add a confirmed location and access details so your planning has a reliable anchor."
    });
  }

  if (!plan.overview.date.trim()) {
    alerts.push({
      id: "missing-date",
      tone: "danger",
      title: "Event date missing",
      detail: "Set the date so countdowns, deadlines, and the live run sheet can work properly."
    });
  }

  if (plan.timeline.length === 0) {
    alerts.push({
      id: "missing-timeline",
      tone: "danger",
      title: "No run sheet yet",
      detail: "A simple run sheet is the biggest stress reducer on the night."
    });
  }

  if (conflicts.length > 0) {
    alerts.push({
      id: "timeline-conflicts",
      tone: "danger",
      title: "Timeline overlap detected",
      detail: `${conflicts.length} run-sheet conflict${conflicts.length > 1 ? "s need" : " needs"} clearing before event night.`
    });
  }

  if (openCritical.length > 0) {
    alerts.push({
      id: "critical-open",
      tone: "warning",
      title: "Critical checklist items still open",
      detail: `${openCritical.length} critical task${openCritical.length > 1 ? "s are" : " is"} still incomplete.`
    });
  }

  if (missingFallbacks.length > 0) {
    alerts.push({
      id: "missing-fallbacks",
      tone: "warning",
      title: "Some timeline steps have no backup plan",
      detail: `${missingFallbacks.length} segment${missingFallbacks.length > 1 ? "s" : ""} need a "runs late" fallback.`
    });
  }

  if (guestSummary.yes + guestSummary.maybe > plan.overview.capacity && plan.overview.capacity > 0) {
    alerts.push({
      id: "capacity-risk",
      tone: "danger",
      title: "Capacity risk",
      detail: `Confirmed and possible guests total ${guestSummary.yes + guestSummary.maybe}, above your capacity of ${plan.overview.capacity}.`
    });
  }

  if (budgetTotals.actual > plan.overview.budgetLimit && plan.overview.budgetLimit > 0) {
    alerts.push({
      id: "actual-overspend",
      tone: "danger",
      title: "Budget exceeded",
      detail: `Actual spending is ${formatCurrency(budgetTotals.actual - plan.overview.budgetLimit)} over budget.`
    });
  } else if (
    budgetTotals.estimated > plan.overview.budgetLimit &&
    plan.overview.budgetLimit > 0
  ) {
    alerts.push({
      id: "estimated-overspend",
      tone: "warning",
      title: "Estimated spend is high",
      detail: `Current estimate is ${formatCurrency(budgetTotals.estimated - plan.overview.budgetLimit)} over your budget ceiling.`
    });
  }

  if (countdown !== null && countdown <= 10080 && guestSummary.total === 0) {
    alerts.push({
      id: "guest-list-empty",
      tone: "warning",
      title: "Guest list still empty",
      detail: "With the event within 7 days, capture invitees and RSVPs now to avoid surprise numbers."
    });
  }

  if (countdown !== null && countdown <= 1440 && incompleteStages.length > 0) {
    alerts.push({
      id: "prep-stage-open",
      tone: "danger",
      title: "Planning is still open with less than 24 hours left",
      detail: "Shift into simplification mode and finish only the essentials."
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: "steady",
      tone: "success",
      title: "Looking steady",
      detail: "No major red flags right now. Keep the run sheet and final prep visible."
    });
  }

  return alerts;
}

export function getLiveSnapshot(plan: EventPlan, now: Date) {
  const ordered = sortTimeline(plan.timeline);
  const eventDate = plan.overview.date;
  const sameDay = Boolean(eventDate) &&
    now.toISOString().slice(0, 10) === eventDate;

  if (!sameDay) {
    return {
      mode: "preview" as const,
      current: null,
      next: ordered[0] ?? null,
      later: ordered.slice(1),
      behindMinutes: 0
    };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const current =
    ordered.find((item) => {
      const start = parseClock(item.startTime);
      const end = start + item.duration;
      return nowMinutes >= start && nowMinutes < end;
    }) ?? null;

  const next = ordered.find((item) => parseClock(item.startTime) > nowMinutes) ?? null;
  const later = ordered.filter(
    (item) => next !== null && parseClock(item.startTime) > parseClock(next.startTime)
  );
  const firstIncomplete = ordered.find((item) => !item.completed) ?? null;
  const behindMinutes = firstIncomplete
    ? Math.max(0, nowMinutes - parseClock(firstIncomplete.startTime))
    : 0;

  return {
    mode: "live" as const,
    current,
    next,
    later,
    behindMinutes
  };
}

export function getStressLevel(behindMinutes: number) {
  if (behindMinutes >= 15) {
    return {
      tone: "danger" as const,
      label: "Behind",
      detail: `${behindMinutes} minutes behind plan`
    };
  }

  if (behindMinutes >= 5) {
    return {
      tone: "warning" as const,
      label: "Tight",
      detail: `${behindMinutes} minutes behind plan`
    };
  }

  return {
    tone: "success" as const,
    label: "On track",
    detail: "Schedule is holding"
  };
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0
  }).format(amount);
}

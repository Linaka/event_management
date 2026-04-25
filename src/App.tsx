import { useEffect, useState, useTransition } from "react";
import { BudgetPanel } from "./components/BudgetPanel";
import { BuilderPanel } from "./components/BuilderPanel";
import { ChecklistPanel } from "./components/ChecklistPanel";
import { DashboardPanel } from "./components/DashboardPanel";
import { GuestsPanel } from "./components/GuestsPanel";
import { LiveModePanel } from "./components/LiveModePanel";
import { RiskPanel } from "./components/RiskPanel";
import { SectionCard } from "./components/SectionCard";
import { SupportHub } from "./components/SupportHub";
import { TimelinePlanner } from "./components/TimelinePlanner";
import { Badge } from "./components/ui/Badge";
import { Button } from "./components/ui/Button";
import {
  buildPlanFromTemplate,
  defaultTemplateId,
  eventTemplates,
  stageDefinitions
} from "./data/templates";
import {
  addMinutes,
  buildAlerts,
  createId,
  flowTimeline,
  formatCountdown,
  formatCurrency,
  getBudgetByCategory,
  getBudgetTotals,
  getGuestSummary,
  getLiveSnapshot,
  getProgressSnapshot,
  getRecommendedNextStep,
  getStressLevel,
  getTimelineConflicts,
  reorderTimeline,
  shiftTimelineFrom,
  sortTimeline,
  storageKey
} from "./lib/eventMath";
import type {
  BudgetCategory,
  BudgetItem,
  ChecklistItem,
  EventOverview,
  EventPlan,
  Guest,
  Priority,
  RiskItem,
  StageKey,
  TimelineItem
} from "./types";

type AppMode = "plan" | "live";
type SupportView = "checklist" | "risks" | "guests" | "budget";
type ThemeMode = "light" | "dark";

const themeStorageKey = "event-night-companion-theme";

function loadSavedPlan(): EventPlan {
  if (typeof window === "undefined") {
    return buildPlanFromTemplate(defaultTemplateId);
  }

  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return buildPlanFromTemplate(defaultTemplateId);
    }

    return JSON.parse(raw) as EventPlan;
  } catch {
    return buildPlanFromTemplate(defaultTemplateId);
  }
}

function loadThemePreference(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }

  const saved = window.localStorage.getItem(themeStorageKey);
  if (saved === "light" || saved === "dark") {
    return saved;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function App() {
  const [plan, setPlan] = useState<EventPlan>(() => loadSavedPlan());
  const [activeStage, setActiveStage] = useState<StageKey>("concept");
  const [checklistFilter, setChecklistFilter] = useState<"all" | Priority>("all");
  const [supportView, setSupportView] = useState<SupportView>("checklist");
  const [mode, setMode] = useState<AppMode>("plan");
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [templatePending, startTemplateTransition] = useTransition();

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(plan));
  }, [plan]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(themeStorageKey, theme);
  }, [theme]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [mode]);

  function updatePlan(updater: (current: EventPlan) => EventPlan) {
    setPlan((current) => {
      const next = updater(current);
      return {
        ...next,
        lastUpdated: new Date().toISOString()
      };
    });
  }

  function handleOverviewChange(key: keyof EventOverview, value: string | number) {
    updatePlan((current) => ({
      ...current,
      overview: {
        ...current.overview,
        [key]: value
      } as EventOverview
    }));
  }

  function handleApplyTemplate(templateId: string) {
    startTemplateTransition(() => {
      setPlan((current) =>
        buildPlanFromTemplate(templateId, {
          name: current.overview.name,
          date: current.overview.date,
          location: current.overview.location,
          hostName: current.overview.hostName,
          capacity: current.overview.capacity,
          budgetLimit: current.overview.budgetLimit
        })
      );
    });
  }

  function handleStageAnswer(stage: StageKey, promptKey: string, value: string) {
    updatePlan((current) => ({
      ...current,
      stages: {
        ...current.stages,
        [stage]: {
          ...current.stages[stage],
          answers: {
            ...current.stages[stage].answers,
            [promptKey]: value
          }
        }
      }
    }));
  }

  function handleStageConfidence(stage: StageKey, value: string) {
    updatePlan((current) => ({
      ...current,
      stages: {
        ...current.stages,
        [stage]: {
          ...current.stages[stage],
          confidenceNote: value
        }
      }
    }));
  }

  function handleStageToggle(stage: StageKey) {
    updatePlan((current) => ({
      ...current,
      stages: {
        ...current.stages,
        [stage]: {
          ...current.stages[stage],
          complete: !current.stages[stage].complete
        }
      }
    }));
  }

  function handleAddChecklistItem(
    title: string,
    stage: StageKey,
    priority: Priority
  ) {
    updatePlan((current) => ({
      ...current,
      checklist: [
        ...current.checklist,
        {
          id: createId("check"),
          title,
          stage,
          priority,
          completed: false,
          notes: ""
        }
      ]
    }));
  }

  function handleUpdateChecklistItem(
    itemId: string,
    field: keyof ChecklistItem,
    value: string | boolean
  ) {
    updatePlan((current) => ({
      ...current,
      checklist: current.checklist.map((item) =>
        item.id === itemId ? ({ ...item, [field]: value } as ChecklistItem) : item
      )
    }));
  }

  function handleDeleteChecklistItem(itemId: string) {
    updatePlan((current) => ({
      ...current,
      checklist: current.checklist.filter((item) => item.id !== itemId)
    }));
  }

  function handleAddTimelineItem() {
    updatePlan((current) => {
      const ordered = sortTimeline(current.timeline);
      const last = ordered[ordered.length - 1];
      const startTime = last ? addMinutes(last.startTime, last.duration) : "18:00";

      return {
        ...current,
        timeline: [
          ...current.timeline,
          {
            id: createId("timeline"),
            title: "New segment",
            startTime,
            duration: 15,
            owner: "",
            notes: "",
            fallback: "Trim this segment by 5 minutes and keep the core moment intact.",
            completed: false
          }
        ]
      };
    });
  }

  function handleUpdateTimelineItem(
    itemId: string,
    field: keyof TimelineItem,
    value: string | number | boolean
  ) {
    updatePlan((current) => ({
      ...current,
      timeline: current.timeline.map((item) =>
        item.id === itemId ? ({ ...item, [field]: value } as TimelineItem) : item
      )
    }));
  }

  function handleDeleteTimelineItem(itemId: string) {
    updatePlan((current) => ({
      ...current,
      timeline: current.timeline.filter((item) => item.id !== itemId)
    }));
  }

  function handleAutoFlowTimeline() {
    updatePlan((current) => ({
      ...current,
      timeline: flowTimeline(sortTimeline(current.timeline))
    }));
  }

  function handleReorderTimeline(draggedId: string, targetId: string) {
    updatePlan((current) => ({
      ...current,
      timeline: reorderTimeline(current.timeline, draggedId, targetId)
    }));
  }

  function handleAddRisk() {
    updatePlan((current) => ({
      ...current,
      risks: [
        ...current.risks,
        {
          id: createId("risk"),
          prompt: "What if...",
          impact: "",
          fallback: "",
          owner: "",
          resolved: false
        }
      ]
    }));
  }

  function handleUpdateRisk(
    itemId: string,
    field: keyof RiskItem,
    value: string | boolean
  ) {
    updatePlan((current) => ({
      ...current,
      risks: current.risks.map((item) =>
        item.id === itemId ? ({ ...item, [field]: value } as RiskItem) : item
      )
    }));
  }

  function handleAddGuest(name: string, partySize: number) {
    updatePlan((current) => ({
      ...current,
      guests: [
        ...current.guests,
        {
          id: createId("guest"),
          name,
          status: "invited",
          partySize,
          notes: ""
        }
      ]
    }));
  }

  function handleUpdateGuest(
    guestId: string,
    field: keyof Guest,
    value: string | number
  ) {
    updatePlan((current) => ({
      ...current,
      guests: current.guests.map((guest) =>
        guest.id === guestId ? ({ ...guest, [field]: value } as Guest) : guest
      )
    }));
  }

  function handleDeleteGuest(guestId: string) {
    updatePlan((current) => ({
      ...current,
      guests: current.guests.filter((guest) => guest.id !== guestId)
    }));
  }

  function handleAddBudgetItem(
    label: string,
    category: BudgetCategory,
    estimated: number
  ) {
    updatePlan((current) => ({
      ...current,
      budget: [
        ...current.budget,
        {
          id: createId("budget"),
          label,
          category,
          estimated,
          actual: 0,
          paid: false
        }
      ]
    }));
  }

  function handleUpdateBudgetItem(
    itemId: string,
    field: keyof BudgetItem,
    value: string | number | boolean
  ) {
    updatePlan((current) => ({
      ...current,
      budget: current.budget.map((item) =>
        item.id === itemId ? ({ ...item, [field]: value } as BudgetItem) : item
      )
    }));
  }

  function handleDeleteBudgetItem(itemId: string) {
    updatePlan((current) => ({
      ...current,
      budget: current.budget.filter((item) => item.id !== itemId)
    }));
  }

  function handleMarkTimelineComplete(itemId: string) {
    handleUpdateTimelineItem(itemId, "completed", true);
  }

  function handleDelayNext(itemId: string, minutes: number) {
    updatePlan((current) => ({
      ...current,
      timeline: shiftTimelineFrom(current.timeline, itemId, minutes)
    }));
  }

  function handleExportPlan() {
    const fileName =
      (plan.overview.name || "event-night")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "event-night";
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json"
    });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${fileName}.json`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  function handlePrintRunSheet() {
    window.print();
  }

  const progress = getProgressSnapshot(plan, stageDefinitions);
  const alerts = buildAlerts(plan, stageDefinitions);
  const recommendedNextStep = getRecommendedNextStep(plan, stageDefinitions);
  const countdown = formatCountdown(plan.overview.date);
  const openCriticalCount = plan.checklist.filter(
    (item) => item.priority === "critical" && !item.completed
  ).length;
  const openCriticalItems = plan.checklist.filter(
    (item) => item.priority === "critical" && !item.completed
  );
  const conflicts = getTimelineConflicts(plan.timeline);
  const guestSummary = getGuestSummary(plan);
  const budgetTotals = getBudgetTotals(plan.budget);
  const budgetByCategory = getBudgetByCategory(plan.budget);
  const liveSnapshot = getLiveSnapshot(plan, now);
  const stress = getStressLevel(liveSnapshot.behindMinutes);

  const supportCounts = {
    checklist: plan.checklist.filter((item) => !item.completed).length,
    risks: plan.risks.filter((item) => !item.fallback.trim()).length,
    guests: plan.guests.length,
    budget: plan.budget.length
  };

  const supportPanel =
    supportView === "checklist" ? (
      <ChecklistPanel
        items={plan.checklist}
        filter={checklistFilter}
        onFilterChange={setChecklistFilter}
        onAddItem={handleAddChecklistItem}
        onUpdateItem={handleUpdateChecklistItem}
        onDeleteItem={handleDeleteChecklistItem}
      />
    ) : supportView === "risks" ? (
      <RiskPanel
        items={plan.risks}
        onAddItem={handleAddRisk}
        onUpdateItem={handleUpdateRisk}
      />
    ) : supportView === "guests" ? (
      <GuestsPanel
        guests={plan.guests}
        capacity={plan.overview.capacity}
        summary={guestSummary}
        onAddGuest={handleAddGuest}
        onUpdateGuest={handleUpdateGuest}
        onDeleteGuest={handleDeleteGuest}
      />
    ) : (
      <BudgetPanel
        items={plan.budget}
        budgetLimit={plan.overview.budgetLimit}
        totals={budgetTotals}
        categoryTotals={budgetByCategory}
        onAddItem={handleAddBudgetItem}
        onUpdateItem={handleUpdateBudgetItem}
        onDeleteItem={handleDeleteBudgetItem}
      />
    );

  const navigationLinks =
    mode === "plan"
      ? [
          { href: "#summary", label: "Summary" },
          { href: "#overview", label: "Overview" },
          { href: "#builder", label: "Builder" },
          { href: "#timeline", label: "Run sheet" },
          { href: "#support", label: "Support" }
        ]
      : [
          { href: "#summary", label: "Summary" },
          { href: "#live-console", label: "Console" },
          { href: "#timeline", label: "Run sheet" },
          { href: "#safeguards", label: "Safeguards" }
        ];

  const scrollOffsetClass = "scroll-mt-32 md:scroll-mt-36";

  return (
    <div className={`relative min-h-screen overflow-hidden ${theme === "dark" ? "dark" : ""}`}>
      <div className="pointer-events-none fixed -right-16 -top-12 h-80 w-80 rounded-full bg-ember/15 blur-3xl dark:bg-white/10" />
      <div className="pointer-events-none fixed -left-24 bottom-8 h-96 w-96 rounded-full bg-moss/15 blur-3xl dark:bg-amber-400/10" />

      <div className="fixed inset-x-0 top-0 z-50 print:hidden">
        <div className="mx-auto w-full max-w-[1320px] px-4 pt-3 md:px-6 md:pt-4 lg:px-8">
          <nav className="panel-shell px-4 py-3 md:px-5" aria-label="Primary">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <a
                  href="#summary"
                  className="min-w-0 rounded-full border border-ink/10 bg-white/70 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.12] dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808]"
                >
                  Event Night Companion
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="surface-button px-3 py-2 text-sm font-semibold text-ink dark:text-slate-100 lg:hidden"
                    aria-expanded={mobileNavOpen}
                    aria-controls="primary-nav-links"
                    onClick={() => setMobileNavOpen((current) => !current)}
                  >
                    {mobileNavOpen ? "Hide sections" : "Sections"}
                  </button>

                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() =>
                      setTheme((current) => (current === "dark" ? "light" : "dark"))
                    }
                    className="px-3 py-2"
                  >
                    {theme === "dark" ? "Light theme" : "Dark theme"}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="rounded-full border border-ink/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/[0.06]"
                  role="tablist"
                  aria-label="App mode"
                >
                  <div className="flex gap-1">
                    {(["plan", "live"] as const).map((view) => (
                      <button
                        key={view}
                        type="button"
                        role="tab"
                        aria-selected={mode === view}
                        onClick={() => setMode(view)}
                        className={`rounded-full px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808] ${
                          mode === view
                            ? "bg-ember text-white shadow-float"
                            : "text-stone hover:bg-white dark:text-slate-300 dark:hover:bg-white/[0.12]"
                        }`}
                      >
                        {view === "plan" ? "Plan" : "Live"}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  id="primary-nav-links"
                  className={`${
                    mobileNavOpen ? "grid sm:grid-cols-2" : "hidden"
                  } gap-2 lg:flex lg:min-w-0 lg:flex-1 lg:flex-wrap lg:justify-end lg:gap-2`}
                >
                  {navigationLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileNavOpen(false)}
                      className="rounded-full border border-ink/10 bg-white/70 px-4 py-2 text-center text-sm font-medium text-stone transition hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-slate-100 dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808]"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1320px] flex-col gap-6 px-4 pb-5 pt-32 md:gap-8 md:px-6 md:pb-7 md:pt-32 lg:px-8 lg:pb-8 lg:pt-32">

        <header
          id="summary"
          className={`panel-shell print:hidden p-6 md:p-7 lg:p-8 ${scrollOffsetClass}`}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">Event Night Companion</p>
              <h1 className="text-3xl leading-tight md:text-5xl">
                Calm support for one successful event night
              </h1>
              <p className="mt-3 text-sm text-stone dark:text-slate-300 md:text-base">
                Built for first-time organisers who need structure, clarity, and
                confidence from planning through live delivery.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="text-sm text-stone dark:text-slate-300">
                Sticky navigation keeps the key sections within reach as you work.
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-5 print:hidden xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
          <div className="panel-muted p-6">
            <p className="eyebrow">What to do now</p>
            <p className="mt-2 text-base text-ink dark:text-slate-100">
              {recommendedNextStep}
            </p>
          </div>
          <div className="panel-muted flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="eyebrow">Saved locally</p>
              <p className="text-sm text-stone dark:text-slate-300">
                Last updated {new Date(plan.lastUpdated).toLocaleString("en-GB")}
              </p>
            </div>
            <Button variant="ghost" onClick={handleExportPlan} type="button">
              Export plan
            </Button>
          </div>
        </div>

        {mode === "plan" ? (
          <>
            <div id="overview" className={scrollOffsetClass}>
              <DashboardPanel
                overview={plan.overview}
                progress={progress}
                countdown={countdown}
                alerts={alerts}
                recommendedNextStep={recommendedNextStep}
                openCriticalCount={openCriticalCount}
                templates={eventTemplates}
                templatePending={templatePending}
                onOverviewChange={handleOverviewChange}
                onApplyTemplate={handleApplyTemplate}
                onExportPlan={handleExportPlan}
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.9fr)] xl:items-start">
              <div className="grid gap-6">
                <div id="builder" className={scrollOffsetClass}>
                  <BuilderPanel
                    stages={plan.stages}
                    stageDefinitions={stageDefinitions}
                    activeStage={activeStage}
                    onSelectStage={setActiveStage}
                    onAnswerChange={handleStageAnswer}
                    onConfidenceNoteChange={handleStageConfidence}
                    onToggleStageComplete={handleStageToggle}
                  />
                </div>

                <div id="timeline" className={scrollOffsetClass}>
                  <TimelinePlanner
                    items={plan.timeline}
                    conflicts={conflicts}
                    onItemChange={handleUpdateTimelineItem}
                    onAddItem={handleAddTimelineItem}
                    onDeleteItem={handleDeleteTimelineItem}
                    onAutoFlow={handleAutoFlowTimeline}
                    onReorder={handleReorderTimeline}
                    onPrint={handlePrintRunSheet}
                  />
                </div>
              </div>

              <div id="support" className={scrollOffsetClass}>
                <SupportHub
                  activeView={supportView}
                  counts={supportCounts}
                  onChange={setSupportView}
                >
                  {supportPanel}
                </SupportHub>
              </div>
            </div>
          </>
        ) : (
          <div className="grid gap-6">
            <div id="live-console" className={scrollOffsetClass}>
              <LiveModePanel
                now={now}
                eventDate={plan.overview.date}
                snapshot={liveSnapshot}
                stress={stress}
                onMarkComplete={handleMarkTimelineComplete}
                onDelayNext={handleDelayNext}
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.82fr)] xl:items-start">
              <div id="timeline" className={scrollOffsetClass}>
                <TimelinePlanner
                  items={plan.timeline}
                  conflicts={conflicts}
                  onItemChange={handleUpdateTimelineItem}
                  onAddItem={handleAddTimelineItem}
                  onDeleteItem={handleDeleteTimelineItem}
                  onAutoFlow={handleAutoFlowTimeline}
                  onReorder={handleReorderTimeline}
                  onPrint={handlePrintRunSheet}
                />
              </div>

              <div id="safeguards" className={scrollOffsetClass}>
                <SectionCard
                  title="Night Safeguards"
                  subtitle="Only the essentials you may need under pressure."
                >
                  <div className="grid gap-4">
                    <div className="rounded-[24px] border border-ink/10 bg-white/65 p-4 dark:bg-white/[0.04]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="eyebrow">Critical tasks</p>
                          <h3 className="text-2xl">{openCriticalCount} still open</h3>
                        </div>
                        <Badge
                          tone={openCriticalCount > 0 ? "warning" : "success"}
                        >
                          {openCriticalCount > 0 ? "Check these" : "All clear"}
                        </Badge>
                      </div>
                      <div className="mt-4 grid gap-2">
                        {openCriticalItems.length > 0 ? (
                          openCriticalItems.slice(0, 5).map((item) => (
                            <div
                              key={item.id}
                              className="rounded-[18px] bg-white px-4 py-3 text-sm text-ink dark:bg-white/[0.06] dark:text-slate-100"
                            >
                              {item.title}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-stone dark:text-slate-300">
                            No critical checklist items are open right now.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-ink/10 bg-white/65 p-4 dark:bg-white/[0.04]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="eyebrow">Watch-outs</p>
                          <h3 className="text-2xl">Current alerts</h3>
                        </div>
                        <Badge tone={alerts[0]?.tone === "danger" ? "danger" : "neutral"}>
                          {alerts.length}
                        </Badge>
                      </div>
                      <div className="mt-4 grid gap-2">
                        {alerts.slice(0, 4).map((alert) => (
                          <div
                            key={alert.id}
                            className={`rounded-[18px] px-4 py-3 text-sm ${
                              alert.tone === "danger"
                                ? "bg-blushSoft text-red-700"
                                : alert.tone === "warning"
                                  ? "bg-amberSoft text-amber-700"
                                  : "bg-mossSoft text-moss"
                            }`}
                          >
                            <strong className="block">{alert.title}</strong>
                            <span>{alert.detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-ink/10 bg-white/65 p-4 dark:bg-white/[0.04]">
                      <p className="eyebrow">Fast facts</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[18px] bg-white px-4 py-3 dark:bg-white/[0.06]">
                          <span className="text-sm text-stone dark:text-slate-300">
                            Confirmed guests
                          </span>
                          <strong className="mt-1 block text-xl text-ink dark:text-slate-100">
                            {guestSummary.yes}
                          </strong>
                        </div>
                        <div className="rounded-[18px] bg-white px-4 py-3 dark:bg-white/[0.06]">
                          <span className="text-sm text-stone dark:text-slate-300">
                            Actual spend
                          </span>
                          <strong className="mt-1 block text-xl text-ink dark:text-slate-100">
                            {formatCurrency(budgetTotals.actual)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </SectionCard>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

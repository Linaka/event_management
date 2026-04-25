import { SectionCard } from "./SectionCard";
import { useStaggeredMotion } from "../hooks/useMotion";
import type { StageDefinition, StageKey, StageState } from "../types";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { ProgressBar } from "./ui/ProgressBar";

interface BuilderPanelProps {
  stages: Record<StageKey, StageState>;
  stageDefinitions: StageDefinition[];
  activeStage: StageKey;
  onSelectStage: (stage: StageKey) => void;
  onAnswerChange: (stage: StageKey, promptKey: string, value: string) => void;
  onConfidenceNoteChange: (stage: StageKey, value: string) => void;
  onToggleStageComplete: (stage: StageKey) => void;
}

function getPromptProgress(
  definition: StageDefinition,
  stageState: StageState
) {
  const requiredPrompts = definition.prompts.filter((prompt) => prompt.required);
  const filledRequired = requiredPrompts.filter(
    (prompt) => stageState.answers[prompt.key]?.trim()
  ).length;

  return {
    filledRequired,
    totalRequired: requiredPrompts.length
  };
}

export function BuilderPanel({
  stages,
  stageDefinitions,
  activeStage,
  onSelectStage,
  onAnswerChange,
  onConfidenceNoteChange,
  onToggleStageComplete
}: BuilderPanelProps) {
  const ref = useStaggeredMotion<HTMLDivElement>([activeStage]);
  const currentDefinition =
    stageDefinitions.find((stage) => stage.key === activeStage) ??
    stageDefinitions[0];
  const currentState = stages[currentDefinition.key];
  const currentProgress = getPromptProgress(currentDefinition, currentState);

  return (
    <SectionCard
      title="Step-by-Step Builder"
      subtitle="One stage at a time. Enough guidance to feel supported, not overwhelmed."
      className="builder-panel"
    >
      <div
        className="grid gap-3 lg:grid-cols-3"
        role="tablist"
        aria-label="Event builder stages"
      >
        {stageDefinitions.map((definition) => {
          const state = stages[definition.key];
          const progress = getPromptProgress(definition, state);

          return (
            <button
              key={definition.key}
              role="tab"
              aria-selected={definition.key === activeStage}
              aria-controls={`stage-panel-${definition.key}`}
              className={`rounded-[24px] border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808] ${
                definition.key === activeStage
                  ? "border-ember/25 bg-ember/10 shadow-float"
                  : "border-ink/10 bg-white/65 hover:bg-white"
              }`}
              type="button"
              onClick={() => onSelectStage(definition.key)}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-xl text-ink">
                  {definition.title}
                </span>
                <Badge tone={state.complete ? "success" : "neutral"}>
                  {state.complete ? "Ready" : "Open"}
                </Badge>
              </div>
              <small className="mt-2 block text-stone">
                {progress.filledRequired}/{progress.totalRequired} essentials
              </small>
              <div className="mt-3">
                <ProgressBar
                  value={
                    progress.totalRequired > 0
                      ? (progress.filledRequired / progress.totalRequired) * 100
                      : 0
                  }
                  tone={state.complete ? "steady" : "warm"}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div
        ref={ref}
        id={`stage-panel-${currentDefinition.key}`}
        role="tabpanel"
        className="grid gap-5 rounded-[28px] border border-ink/10 bg-white/65 p-5"
      >
        <div
          className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
          data-animate-item
        >
          <div>
            <p className="eyebrow">Current stage</p>
            <h3 className="text-3xl">{currentDefinition.title}</h3>
            <p className="mt-2 max-w-2xl text-sm text-stone md:text-base">
              {currentDefinition.intro}
            </p>
          </div>
          <Button
            variant={currentState.complete ? "ghost" : "primary"}
            type="button"
            onClick={() => onToggleStageComplete(currentDefinition.key)}
          >
            {currentState.complete ? "Reopen stage" : "Mark stage ready"}
          </Button>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {currentDefinition.prompts.map((prompt) => (
            <label key={prompt.key} className="field-label" data-animate-item>
              <div className="flex items-center justify-between gap-3">
                <span>{prompt.label}</span>
                {prompt.required ? <Badge tone="warning">Essential</Badge> : null}
              </div>
              <textarea
                rows={3}
                value={currentState.answers[prompt.key] ?? ""}
                onChange={(event) =>
                  onAnswerChange(currentDefinition.key, prompt.key, event.target.value)
                }
                placeholder={prompt.placeholder}
              />
              <small className="text-stone">Example: {prompt.example}</small>
            </label>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(280px,0.88fr)]">
          <label className="field-label" data-animate-item>
            What would help you feel more confident here?
            <textarea
              rows={3}
              value={currentState.confidenceNote}
              onChange={(event) =>
                onConfidenceNoteChange(currentDefinition.key, event.target.value)
              }
              placeholder="Capture the one missing detail that would make this feel safer."
            />
          </label>

          <div className="rounded-[24px] border border-ink/10 bg-mist p-4" data-animate-item>
            <div className="flex items-center justify-between gap-3">
              <strong>Helpful prompts</strong>
              <span className="text-sm text-stone">
                {currentProgress.filledRequired}/{currentProgress.totalRequired} essentials filled
              </span>
            </div>
            <ul className="mt-4 grid gap-3 text-sm text-stone">
              {currentDefinition.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

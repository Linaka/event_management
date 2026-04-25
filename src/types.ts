export type StageKey =
  | "concept"
  | "logistics"
  | "people"
  | "content"
  | "finalPrep";

export type Priority = "critical" | "important" | "nice";
export type RSVPStatus = "invited" | "yes" | "maybe" | "no";
export type BudgetCategory =
  | "venue"
  | "food"
  | "equipment"
  | "staff"
  | "marketing"
  | "decor"
  | "misc";

export interface PromptDefinition {
  key: string;
  label: string;
  placeholder: string;
  example: string;
  required?: boolean;
}

export interface StageDefinition {
  key: StageKey;
  title: string;
  intro: string;
  prompts: PromptDefinition[];
  tips: string[];
}

export interface StageState {
  answers: Record<string, string>;
  confidenceNote: string;
  complete: boolean;
}

export interface ChecklistItem {
  id: string;
  title: string;
  stage: StageKey;
  priority: Priority;
  completed: boolean;
  notes: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  startTime: string;
  duration: number;
  owner: string;
  notes: string;
  fallback: string;
  completed: boolean;
}

export interface RiskItem {
  id: string;
  prompt: string;
  impact: string;
  fallback: string;
  owner: string;
  resolved: boolean;
}

export interface Guest {
  id: string;
  name: string;
  status: RSVPStatus;
  partySize: number;
  notes: string;
}

export interface BudgetItem {
  id: string;
  label: string;
  category: BudgetCategory;
  estimated: number;
  actual: number;
  paid: boolean;
}

export interface EventOverview {
  name: string;
  date: string;
  location: string;
  capacity: number;
  templateId: string;
  budgetLimit: number;
  hostName: string;
}

export interface EventPlan {
  overview: EventOverview;
  stages: Record<StageKey, StageState>;
  checklist: ChecklistItem[];
  timeline: TimelineItem[];
  risks: RiskItem[];
  guests: Guest[];
  budget: BudgetItem[];
  notes: string;
  lastUpdated: string;
}

export interface ChecklistSeed {
  title: string;
  stage: StageKey;
  priority: Priority;
  notes?: string;
}

export interface TimelineSeed {
  title: string;
  startTime: string;
  duration: number;
  owner: string;
  notes?: string;
  fallback: string;
}

export interface RiskSeed {
  prompt: string;
  impact: string;
  fallback?: string;
  owner?: string;
}

export interface BudgetSeed {
  label: string;
  category: BudgetCategory;
  estimated: number;
}

export interface EventTemplate {
  id: string;
  name: string;
  description: string;
  focus: string;
  exampleName: string;
  capacity: number;
  budgetLimit: number;
  checklist: ChecklistSeed[];
  timeline: TimelineSeed[];
  risks: RiskSeed[];
  budget: BudgetSeed[];
  starterAnswers?: Partial<Record<StageKey, Record<string, string>>>;
}

export interface AlertItem {
  id: string;
  tone: "danger" | "warning" | "success";
  title: string;
  detail: string;
}

export interface ProgressSnapshot {
  overall: number;
  stage: number;
  checklist: number;
  timeline: number;
  risks: number;
  budget: number;
  guests: number;
}

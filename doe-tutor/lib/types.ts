export type ScenarioTopic =
  | "doe"
  | "trend-removal"
  | "factor-screening"
  | "response-surface"
  | "regression";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type DatasetFormat = "table" | "time-series" | "scatter";

export type ColumnRole = "factor" | "response" | "covariate";

export interface DatasetColumn {
  name: string;
  unit: string;
  role: ColumnRole;
}

export interface ReasoningStep {
  stepNumber: number;
  description: string;
  keyInsight: string;
}

export interface RubricCriterion {
  id: string;
  label: string;
  weight: number;
  exemplarCorrect: string;
  exemplarPartial: string;
  commonMisconceptions: string[];
}

export interface SocraticFollowUp {
  triggerCriteria: string;
  question: string;
  hint: string;
}

export interface Scenario {
  id: string;
  version: string;
  metadata: {
    title: string;
    topic: ScenarioTopic;
    difficulty: Difficulty;
    estimatedMinutes: number;
    learningObjectives: string[];
    parentSlideRef?: string;
  };
  context: {
    narrative: string;
    engineeringSystem: string;
    problemStatement: string;
  };
  dataset: {
    description: string;
    format: DatasetFormat;
    columns: DatasetColumn[];
    rows: Record<string, number | string>[];
    notes?: string;
  };
  expectedReasoning: {
    steps: ReasoningStep[];
    correctConclusion: string;
  };
  rubric: {
    criteria: RubricCriterion[];
  };
  socraticFollowUps: SocraticFollowUp[];
}

export interface ScenarioSummary {
  id: string;
  title: string;
  topic: ScenarioTopic;
  difficulty: Difficulty;
  estimatedMinutes: number;
  learningObjectives: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type ConversationState =
  | "idle"
  | "awaiting_response"
  | "streaming"
  | "feedback_displayed"
  | "awaiting_followup"
  | "complete";

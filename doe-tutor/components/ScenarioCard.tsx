import Link from "next/link";
import { ScenarioSummary } from "@/lib/types";

const TOPIC_LABELS: Record<ScenarioSummary["topic"], string> = {
  doe: "Design of Experiment",
  "trend-removal": "Trend Removal",
  "factor-screening": "Factor Screening",
  "response-surface": "Response Surface",
  regression: "Regression",
};

const DIFFICULTY_DOT: Record<ScenarioSummary["difficulty"], string> = {
  beginner: "bg-green-500",
  intermediate: "bg-yellow-500",
  advanced: "bg-red-500",
};

interface Props {
  scenario: ScenarioSummary;
}

export function ScenarioCard({ scenario }: Props) {
  return (
    <Link
      href={`/scenario/${scenario.id}`}
      className="block rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-blue-400 hover:shadow-md"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-blue-600">
          {TOPIC_LABELS[scenario.topic]}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <span
            className={`h-2 w-2 rounded-full ${DIFFICULTY_DOT[scenario.difficulty]}`}
          />
          {scenario.difficulty}
        </span>
      </div>

      <h3 className="font-semibold text-gray-900 mb-1 leading-snug">
        {scenario.title}
      </h3>

      <p className="text-xs text-gray-400 mb-3">~{scenario.estimatedMinutes} min</p>

      <ul className="space-y-1">
        {scenario.learningObjectives.slice(0, 2).map((lo, i) => (
          <li key={i} className="text-xs text-gray-500 flex gap-2">
            <span className="text-blue-400 shrink-0">▸</span>
            {lo}
          </li>
        ))}
      </ul>
    </Link>
  );
}

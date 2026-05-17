import { Scenario } from "@/lib/types";

const TOPIC_LABELS: Record<Scenario["metadata"]["topic"], string> = {
  doe: "Design of Experiment",
  "trend-removal": "Trend Removal",
  "factor-screening": "Factor Screening",
  "response-surface": "Response Surface",
  regression: "Regression",
};

const DIFFICULTY_COLORS: Record<Scenario["metadata"]["difficulty"], string> = {
  beginner: "bg-green-100 text-green-800",
  intermediate: "bg-yellow-100 text-yellow-800",
  advanced: "bg-red-100 text-red-800",
};

interface Props {
  scenario: Scenario;
}

export function ScenarioHeader({ scenario }: Props) {
  const { metadata, context } = scenario;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-medium text-blue-700">
          {TOPIC_LABELS[metadata.topic]}
        </span>
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${DIFFICULTY_COLORS[metadata.difficulty]}`}
        >
          {metadata.difficulty}
        </span>
        <span className="text-xs text-gray-400">~{metadata.estimatedMinutes} min</span>
      </div>

      <h2 className="text-lg font-semibold text-gray-900 mb-2">{metadata.title}</h2>

      <p className="text-sm text-gray-600 leading-relaxed mb-3">{context.narrative}</p>

      <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
        <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">
          Your task
        </p>
        <p className="text-sm text-blue-900">{context.problemStatement}</p>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600">
          Learning objectives for this scenario
        </summary>
        <ul className="mt-2 space-y-1 pl-4">
          {metadata.learningObjectives.map((lo, i) => (
            <li key={i} className="text-xs text-gray-500 list-disc">
              {lo}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

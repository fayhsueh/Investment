import { listScenarios } from "@/lib/scenario-loader";
import { ScenarioCard } from "@/components/ScenarioCard";

export default function HomePage() {
  const scenarios = listScenarios();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-5">
        <h1 className="text-xl font-semibold text-gray-900">
          {process.env.NEXT_PUBLIC_APP_TITLE ?? "DoE Tutor"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Analytic Methods in System Engineering — Practice Scenarios
        </p>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {scenarios.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center">
            <p className="text-gray-400 text-sm">
              No scenarios available yet. Check back soon.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-600">
              Select a scenario to practice applying what you've learned.
              The AI tutor will review your analysis and guide you toward
              deeper understanding.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scenarios.map((s) => (
                <ScenarioCard key={s.id} scenario={s} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

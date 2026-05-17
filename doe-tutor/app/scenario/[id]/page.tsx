import { notFound } from "next/navigation";
import Link from "next/link";
import { loadScenario } from "@/lib/scenario-loader";
import { ScenarioHeader } from "@/components/ScenarioHeader";
import { DatasetDisplay } from "@/components/DatasetDisplay";
import { ChatPanel } from "@/components/ChatPanel";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ScenarioPage({ params }: Props) {
  const { id } = await params;

  let scenario;
  try {
    scenario = loadScenario(id);
  } catch {
    notFound();
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Top nav */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800"
        >
          ← Scenario Menu
        </Link>
        <span className="text-sm font-semibold text-gray-700">
          {process.env.NEXT_PUBLIC_APP_TITLE ?? "DoE Tutor"}
        </span>
      </header>

      {/* Content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel: scenario info + dataset */}
        <aside className="w-1/2 overflow-y-auto border-r border-gray-200 p-4 space-y-4">
          <ScenarioHeader scenario={scenario} />
          <DatasetDisplay dataset={scenario.dataset} />
        </aside>

        {/* Right panel: AI chat */}
        <main className="flex w-1/2 flex-col bg-gray-50">
          <ChatPanel scenarioId={id} />
        </main>
      </div>
    </div>
  );
}

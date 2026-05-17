import { Scenario, ScenarioSummary } from "./types";
import path from "path";
import fs from "fs";

const SCENARIOS_DIR = path.join(process.cwd(), "data", "scenarios");

export function loadScenario(id: string): Scenario {
  const filePath = path.join(SCENARIOS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Scenario not found: ${id}`);
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Scenario;
}

export function listScenarios(): ScenarioSummary[] {
  const indexPath = path.join(SCENARIOS_DIR, "index.json");
  if (!fs.existsSync(indexPath)) return [];
  const raw = fs.readFileSync(indexPath, "utf-8");
  return JSON.parse(raw) as ScenarioSummary[];
}

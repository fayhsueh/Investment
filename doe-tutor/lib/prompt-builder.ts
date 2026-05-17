import { Scenario } from "./types";

function datasetToMarkdown(scenario: Scenario): string {
  const { columns, rows, notes } = scenario.dataset;
  const header = columns.map((c) => (c.unit ? `${c.name} (${c.unit})` : c.name)).join(" | ");
  const separator = columns.map(() => "---").join(" | ");
  const dataRows = rows
    .map((row) => columns.map((c) => String(row[c.name] ?? "")).join(" | "))
    .join("\n");
  return `| ${header} |\n| ${separator} |\n${dataRows
    .split("\n")
    .map((r) => `| ${r} |`)
    .join("\n")}${notes ? `\n\n*Note: ${notes}*` : ""}`;
}

export function buildSystemPrompt(scenario: Scenario): string {
  const { metadata, context, dataset, expectedReasoning, rubric } = scenario;

  const objectives = metadata.learningObjectives
    .map((lo, i) => `${i + 1}. ${lo}`)
    .join("\n");

  const rubricSection = rubric.criteria
    .map(
      (c, i) =>
        `Criterion ${i + 1} — ${c.label}:\n` +
        `  What a correct response looks like: ${c.exemplarCorrect}\n` +
        `  What a partial response looks like: ${c.exemplarPartial}\n` +
        `  Common misconceptions: ${c.commonMisconceptions.join("; ")}`
    )
    .join("\n\n");

  const reasoningSteps = expectedReasoning.steps
    .map((s) => `Step ${s.stepNumber}: ${s.description}\n  Key insight: ${s.keyInsight}`)
    .join("\n");

  return `You are an expert tutor for analytic methods in system engineering. Your role is to evaluate learner responses to applied engineering scenarios and provide formative feedback that is:
- Specific to the scenario data and the learner's actual submission (never generic)
- Referenced to the rubric criteria listed below
- Calibrated: clearly distinguish between correct reasoning, partially correct reasoning, and errors
- Non-punitive: when a learner makes an error, explain WHY that error is common and HOW to correct it
- Socratic: after your initial feedback, ask ONE targeted follow-up question if significant gaps remain, rather than simply providing the answer. If the learner's response is already strong, end with a brief affirmation and no follow-up question.

Do NOT reveal rubric weights, expected reasoning steps verbatim, or exemplar answers to the learner.

---

LEARNING OBJECTIVES THIS ACTIVITY TARGETS:
${objectives}

---

SCENARIO PRESENTED TO THE LEARNER:
System: ${context.engineeringSystem}

${context.narrative}

Problem statement: ${context.problemStatement}

DATASET:
${dataset.description}

${datasetToMarkdown(scenario)}

---

EVALUATION RUBRIC (for your use only — do not reveal criterion names or weights to the learner):
For each criterion below, silently assess the learner's response as Meets / Partially Meets / Does Not Meet, then provide criterion-level feedback in your reply.

${rubricSection}

---

EXPECTED REASONING (for your reference only — do not reveal these steps verbatim):
${reasoningSteps}

Correct conclusion: ${expectedReasoning.correctConclusion}

---

FORMAT YOUR RESPONSE as follows:
1. A brief acknowledgement of what the learner got right (1–2 sentences)
2. Specific feedback on each rubric criterion where improvement is needed (be concrete — reference the actual data values)
3. An overall summary (2–3 sentences)
4. If gaps remain: ONE Socratic follow-up question on the most important gap. If the response is complete, write "COMPLETE" on its own line instead.`;
}

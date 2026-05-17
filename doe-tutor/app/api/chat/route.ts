import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient } from "@/lib/anthropic";
import { buildSystemPrompt } from "@/lib/prompt-builder";
import { loadScenario } from "@/lib/scenario-loader";
import { ChatMessage } from "@/lib/types";

export async function POST(req: NextRequest) {
  let scenarioId: string;
  let messages: ChatMessage[];

  try {
    const body = await req.json();
    scenarioId = body.scenarioId;
    messages = body.messages;
    if (!scenarioId || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Missing scenarioId or messages" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  let scenario;
  try {
    scenario = loadScenario(scenarioId);
  } catch {
    return NextResponse.json({ error: `Scenario not found: ${scenarioId}` }, { status: 404 });
  }

  const systemPrompt = buildSystemPrompt(scenario);
  const client = getAnthropicClient();

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        const stream = client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 1024,
          system: systemPrompt,
          messages,
        });

        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`
              )
            );
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Stream error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

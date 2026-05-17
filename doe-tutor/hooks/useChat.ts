"use client";

import { useState, useCallback } from "react";
import { ChatMessage, ConversationState } from "@/lib/types";

export function useChat(scenarioId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [state, setState] = useState<ConversationState>("idle");
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (userContent: string) => {
      if (!userContent.trim() || state === "streaming") return;

      setError(null);
      const updated: ChatMessage[] = [
        ...messages,
        { role: "user", content: userContent },
      ];
      setMessages(updated);
      setState("streaming");
      setStreamingText("");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scenarioId, messages: updated }),
        });

        if (!res.ok || !res.body) {
          throw new Error(`API error ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") break;
            try {
              const parsed = JSON.parse(payload);
              if (parsed.error) throw new Error(parsed.error);
              if (parsed.text) {
                accumulated += parsed.text;
                setStreamingText(accumulated);
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }

        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: accumulated,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setStreamingText("");

        const isComplete = accumulated.includes("\nCOMPLETE");
        setState(isComplete ? "complete" : "feedback_displayed");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        setState("feedback_displayed");
      }
    },
    [messages, scenarioId, state]
  );

  const reset = useCallback(() => {
    setMessages([]);
    setStreamingText("");
    setState("idle");
    setError(null);
  }, []);

  return { messages, streamingText, state, error, sendMessage, reset };
}

"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@/hooks/useChat";
import { MessageBubble } from "./MessageBubble";
import { ResponseInput } from "./ResponseInput";
import { notifyStorylineComplete } from "@/hooks/useStorylineBridge";

interface Props {
  scenarioId: string;
}

export function ChatPanel({ scenarioId }: Props) {
  const { messages, streamingText, state, error, sendMessage, reset } =
    useChat(scenarioId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const isStreaming = state === "streaming";
  const isComplete = state === "complete";

  return (
    <div className="flex h-full flex-col">
      {/* Conversation history */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-sm text-gray-400 max-w-xs">
              Read the scenario and dataset above, then type your analysis below.
              The AI tutor will evaluate your response and guide you toward deeper understanding.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {/* Streaming response in progress */}
        {isStreaming && streamingText && (
          <MessageBubble
            message={{ role: "assistant", content: streamingText + "▊" }}
          />
        )}

        {isStreaming && !streamingText && (
          <div className="flex justify-start mb-4">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 mb-4">
            {error} — Please try again.
          </div>
        )}

        {isComplete && (
          <div className="flex flex-col items-center gap-3 py-6">
            <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800 text-center">
              Great work completing this scenario!
            </div>
            <div className="flex gap-3">
              <button
                onClick={reset}
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                Try again
              </button>
              <button
                onClick={notifyStorylineComplete}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Return to Course
              </button>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!isComplete && (
        <ResponseInput
          onSubmit={sendMessage}
          disabled={isStreaming}
          placeholder={
            messages.length === 0
              ? "Describe your analysis: what does the data tell you, and what would you recommend?"
              : "Continue the dialogue…"
          }
        />
      )}
    </div>
  );
}

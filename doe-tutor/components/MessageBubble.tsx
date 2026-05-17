"use client";

import { ChatMessage } from "@/lib/types";

interface Props {
  message: ChatMessage;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none">
            {message.content
              .replace(/\nCOMPLETE\s*$/, "")
              .split("\n")
              .map((line, i) => (
                <p key={i} className="mb-1 last:mb-0 whitespace-pre-wrap">
                  {line}
                </p>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

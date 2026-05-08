"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { toast } from "sonner";
import { AssistantMessage } from "./assistant-message";
import { UserMessage } from "./user-message";
import { InputBar } from "./input-bar";
import { EmptyState } from "./empty-state";

type AnyPart = {
  type: string;
  text?: string;
  state?: string;
  input?: { query?: string };
  output?: unknown;
  errorText?: string;
};

function extractText(message: { parts: unknown }): string {
  const parts = message.parts as AnyPart[];
  return parts
    .filter((p) => p && p.type === "text" && typeof p.text === "string")
    .map((p) => p.text!)
    .join("");
}

// Pulls all `tool-search_web` invocations out of a message in stream order so
// AssistantMessage can render a card per call above the final text.
function extractToolParts(message: { parts: unknown }): AnyPart[] {
  const parts = message.parts as AnyPart[];
  return parts.filter((p) => p && p.type === "tool-search_web");
}

export function ChatShell() {
  const { messages, sendMessage, status, stop, error, clearError } = useChat();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [autoStick, setAutoStick] = useState(true);

  // Stick to bottom unless user scrolled up
  useEffect(() => {
    if (!autoStick) return;
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, autoStick]);

  useEffect(() => {
    if (!error) return;
    toast.error(error.message || "Something broke. Check the server logs.", {
      description:
        "If this is the first run, make sure OPENROUTER_API_KEY is set in .env.local.",
    });
    clearError?.();
  }, [error, clearError]);

  function onScroll() {
    const el = scrollerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setAutoStick(distanceFromBottom < 80);
  }

  const handleSubmit = (text: string) => {
    sendMessage({ text });
    setAutoStick(true);
  };

  const isEmpty = messages.length === 0;
  const isStreaming = status === "streaming";
  const isSubmitting = status === "submitted";

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {isEmpty ? (
        <EmptyState onPick={handleSubmit} />
      ) : (
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="flex-1 overflow-y-auto grid-paper"
        >
          <div className="max-w-3xl mx-auto px-3 sm:px-5 pt-6 pb-8 space-y-7">
            {messages.map((m, i) => {
              const text = extractText(m);
              const toolParts = extractToolParts(m);
              const isLast = i === messages.length - 1;
              const live =
                isLast &&
                m.role === "assistant" &&
                (isStreaming || isSubmitting);
              return (
                <div key={m.id} className="rise-in">
                  {m.role === "user" ? (
                    <UserMessage text={text} />
                  ) : (
                    <AssistantMessage
                      text={text}
                      toolParts={toolParts}
                      streaming={live}
                    />
                  )}
                </div>
              );
            })}
            {isSubmitting && messages[messages.length - 1]?.role === "user" && (
              <div className="rise-in">
                <AssistantMessage text="" streaming />
              </div>
            )}
          </div>
        </div>
      )}

      <InputBar
        onSubmit={handleSubmit}
        status={status}
        onStop={isStreaming ? stop : undefined}
      />
    </div>
  );
}

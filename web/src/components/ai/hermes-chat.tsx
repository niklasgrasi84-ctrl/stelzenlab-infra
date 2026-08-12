"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowUp, Users, BrainCog, TrendingUp } from "lucide-react";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/ui/status";
import { cn } from "@/lib/utils";
import { hermesSuggestedPrompts } from "@/mock/hermes";
import type { AIMessage, IntegrationStatus } from "@/types";

const promptIcon = [Users, BrainCog, TrendingUp];

function newId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function streamChat(messages: AIMessage[], onChunk: (text: string) => void) {
  const res = await fetch("/api/hermes/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}

export function HermesChat({ status, initialQuery }: { status: IntegrationStatus; initialQuery?: string }) {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoSentRef = useRef(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMessage: AIMessage = {
      id: newId(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const assistantId = newId();
    const nextMessages = [...messages, userMessage];
    setMessages([...nextMessages, { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString() }]);
    setInput("");
    setIsStreaming(true);

    await streamChat(nextMessages, (chunk) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m))
      );
    });

    setIsStreaming(false);
  }

  useEffect(() => {
    if (initialQuery && !autoSentRef.current) {
      autoSentRef.current = true;
      send(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    send(input);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-[calc(100dvh-4rem-1px)] flex-col lg:h-[calc(100dvh-4rem-1px)]">
      <div className="flex items-center justify-between border-b border-border px-1 pb-5">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
            <Sparkles className="size-5 text-accent" /> Hermes
          </h1>
          <p className="mt-0.5 text-sm text-muted">Your AI company operator.</p>
        </div>
        {status !== "connected" && <DemoBadge />}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto py-6">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Sparkles className="size-6" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">How can I help you today?</p>
              <p className="mt-1 text-sm text-muted">
                {status === "connected"
                  ? "Ask about the CRM, Company Brain, automations, or business metrics."
                  : "Running in demo mode — ask about CRM, Company Brain, or Business to see how Hermes responds."}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {hermesSuggestedPrompts.map((p, i) => {
                const Icon = promptIcon[i % promptIcon.length];
                return (
                  <button
                    key={p.label}
                    onClick={() => send(p.prompt)}
                    className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    <Icon className="size-3.5" />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-5">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-accent text-accent-foreground"
                      : "border border-border bg-surface text-foreground"
                  )}
                >
                  {m.content || (
                    <span className="inline-flex gap-1">
                      <span className="size-1.5 animate-bounce rounded-full bg-subtle [animation-delay:-0.3s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-subtle [animation-delay:-0.15s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-subtle" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="mx-auto w-full max-w-2xl pb-2">
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 pl-4 shadow-lg shadow-black/20">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask Hermes anything..."
            rows={1}
            className="max-h-32 min-h-11 flex-1 border-none bg-transparent px-0 py-2.5 text-[15px] focus-visible:ring-0"
          />
          <Button type="submit" variant="primary" size="icon" className="rounded-xl" disabled={isStreaming || !input.trim()}>
            <ArrowUp className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}

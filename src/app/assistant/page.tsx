"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Loader2, Recycle, RotateCcw } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const STARTER_PROMPTS = [
  "I have broken laptops, power cables, and old phone chargers — which category should I pick?",
  "How are HDPE plastics, cardboard, glass, and aluminum cans recycled?",
  "Walk me through Nirmol's 5-step pickup and Stripe payment process",
  "How can my household reduce non-recyclable waste each week?",
];

const INITIAL_MESSAGE: ChatMessage = {
  role: "model",
  text: "Welcome to Nirmol AI Assistant! Describe any household or office item and I will suggest the right waste category, explain how to prepare it, or answer any recycling question.",
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setError("");
    const updated: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const history = updated.slice(1, -1).slice(-10);
      const data = await apiRequest<{ reply: string }>("/api/ai/chat", {
        method: "POST",
        auth: false,
        body: { message: text, history },
      });
      setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the AI assistant right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2ec] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#063b27]">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by Gemini AI
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161b18]">
              Nirmol Recycling Assistant
            </h1>
            <p className="mt-1 text-sm text-[#5a655e]">
              Ask about waste categories, dry separation rules, accepted materials, or how pickups work.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setMessages([INITIAL_MESSAGE]);
              setError("");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Chat
          </Button>
        </div>

        <Card className="mt-6 flex h-[580px] flex-col overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-[#edf0ec] bg-[#063b27] px-5 py-3.5 text-white">
            <Recycle className="h-4 w-4 text-[#b7e4cc]" />
            <span className="text-sm font-semibold">Waste Management &amp; Recycling Guide</span>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-[#f7f8f5] p-5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#063b27] text-white"
                      : "rounded-bl-sm border border-[#e3e7e2] bg-white text-[#161b18]"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-[#e3e7e2] bg-white px-4 py-3 text-xs text-[#5a655e]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#063b27]" />
                  Generating recycling guidance...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-xl border border-[#d8ddd7] bg-white p-3.5 text-left text-xs leading-relaxed text-[#161b18] transition hover:border-[#063b27] hover:bg-[#e6f2ec]/50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2.5 border-t border-[#e3e7e2] bg-white p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe an item or ask a recycling question..."
              disabled={loading}
              className="flex-1 rounded-full border border-[#d8ddd7] bg-[#f7f8f5] px-4 py-2.5 text-sm text-[#161b18] placeholder:text-[#7c8780] focus:border-[#063b27] focus:bg-white focus:outline-none"
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
}

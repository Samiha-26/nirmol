"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, X, Send, Loader2, Recycle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { apiRequest } from "@/lib/api";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const QUICK_PROMPTS = [
  "Which category fits old laptops & chargers?",
  "How should I prepare plastic bottles?",
  "How does Nirmol's 5-step pickup work?",
  "Tips to reduce household waste",
];

export function WasteAssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Hi! I am Nirmol Assistant. Ask me about accepted waste categories, how to sort plastic/paper/glass/metal, or how our pickup & recycling process works.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setError("");
    const updatedMessages: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history = updatedMessages.slice(1, -1).slice(-10);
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
          : "Unable to reach Nirmol Assistant right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (pathname === "/assistant") return null;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[500px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-[#dce2db] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#063b27] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <Recycle className="h-4 w-4 text-[#b7e4cc]" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight">Nirmol AI Assistant</p>
                  <p className="text-[11px] text-[#c5ded2]">Waste &amp; Recycling Guide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f7f8f5] p-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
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
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#e3e7e2] bg-white px-3.5 py-2.5 text-xs text-[#5a655e]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#063b27]" />
                    Thinking...
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="pt-1">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
                    Quick questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-full border border-[#d8ddd7] bg-white px-3 py-1.5 text-left text-xs text-[#161b18] transition hover:border-[#063b27] hover:bg-[#e6f2ec] cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[#e3e7e2] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about recycling or categories..."
                className="flex-1 rounded-full border border-[#d8ddd7] bg-[#f7f8f5] px-4 py-2 text-sm text-[#161b18] placeholder:text-[#7c8780] focus:border-[#063b27] focus:bg-white focus:outline-none"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#063b27] text-white transition hover:bg-[#042c1d] disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-[#063b27] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#042c1d] cursor-pointer"
      >
        <Sparkles className="h-4 w-4 text-[#b7e4cc]" />
        <span>{open ? "Close AI" : "Recycling AI"}</span>
      </button>
    </div>
  );
}

"use client";

import { useChat, type Message } from "ai/react";
import { ArrowUp, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";

type Props = {
  chatId: string;
  initialMessages?: Message[];
};

const STARTER_PROMPTS = [
  "What are viewers mostly saying?",
  "Summarize the top criticism",
  "Which viewer questions should I answer?",
];

const ChatComponent = ({ chatId, initialMessages = [] }: Props) => {
  const { messages, input, handleInputChange, handleSubmit, append, isLoading } =
    useChat({
      api: "/api/chat",
      body: { chatId },
      initialMessages,
      streamProtocol: "text",
    });

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendStarter = async (prompt: string) => {
    if (isLoading) return;
    await append({ role: "user", content: prompt });
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-[22px] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
      {/* Card Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F0FF] text-[#7C5CFC]">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">
              Comment Assistant
            </h2>
            <p className="text-xs text-slate-500">
              Ask about themes, viewer questions, or audience feedback
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.length === 0 && !isLoading ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F0FF] text-[#7C5CFC]">
              <Sparkles className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Ask anything about this comment section
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Answers are grounded in your analyzed comments and sentiment brief.
            </p>

            <div className="mt-5 flex max-w-md flex-wrap justify-center gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendStarter(prompt)}
                  className="rounded-full bg-[#F6F7FB] px-3.5 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-[#F3F0FF] hover:text-[#5B3FD9] hover:ring-[#7C5CFC]/30"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "rounded-br-md bg-[#7C5CFC] text-white shadow-[0_6px_16px_-6px_rgba(124,92,252,0.5)]"
                      : "rounded-bl-md bg-[#F6F7FB] text-slate-800 ring-1 ring-slate-200/60"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-[#F6F7FB] px-4 py-2.5 text-xs text-slate-500 ring-1 ring-slate-200/60">
                  Thinking…
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Composer */}
      <form
        className="shrink-0 border-t border-slate-100 p-4"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center gap-2 rounded-full bg-[#F6F7FB] p-1.5 pl-4 ring-1 ring-slate-200/80 transition focus-within:bg-white focus-within:ring-[#7C5CFC]">
          <input
            value={input}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            onChange={handleInputChange}
            placeholder="Ask about your comments…"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7C5CFC] text-white shadow-sm transition hover:bg-[#6B4AE8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatComponent;

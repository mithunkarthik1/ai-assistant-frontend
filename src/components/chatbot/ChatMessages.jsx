import { useEffect, useRef } from "react";
import { Bot } from "lucide-react";
import ChatMessage from "./ChatMessage";
import ThinkingIndicator, { isDocumentQuery } from "./ThinkingIndicator";

const SAMPLE_QUESTIONS = [
  "What is the remote work policy?",
  "How many annual PTO & sick leaves do we get?",
  "What is the expense reimbursement limit for meals?",
  "What are the password security requirements?",
  "What is the standard notice period?",
];

export default function ChatMessages({
  messages,
  isSending,
  error,
  onPromptClick,
  isMaximized,
  onOpenHandbook,
  isDark = false,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, error]);

  const lastUserMessage = [...messages]
    .reverse()
    .find((m) => m.role === "user")?.content;

  return (
    <div
      className={`flex-1 p-4 sm:p-6 overflow-y-auto transition-colors duration-300 ${
        isDark ? "bg-zinc-950 text-white" : "bg-slate-50/70 text-slate-900"
      }`}
    >
      <div
        className={`mx-auto w-full space-y-4 ${
          isMaximized ? "max-w-3xl" : "max-w-full"
        }`}
      >
        {messages.length === 0 && (
          <div className="flex items-start gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-xs transition-colors ${
                isDark
                  ? "bg-zinc-800 text-indigo-400 border border-zinc-700/80"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              <Bot
                className={`w-4 h-4 ${
                  isDark ? "text-indigo-400" : "text-indigo-600"
                }`}
              />
            </div>
            <div
              className={`rounded-2xl rounded-tl-sm px-4 py-3.5 text-sm shadow-xs leading-relaxed max-w-[90%] border transition-colors duration-300 ${
                isDark
                  ? "bg-zinc-900 border-zinc-800 text-zinc-100 shadow-sm"
                  : "bg-white border-slate-200/80 text-slate-800"
              }`}
            >
              <p
                className={`font-semibold mb-1 flex items-center gap-1.5 ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                <span>Welcome to AI Assistant</span>
                <span className="text-base">👋</span>
              </p>
              <p className={isDark ? "text-zinc-300" : "text-slate-600"}>
                I can answer questions from your uploaded documents, company
                knowledge base, and projects.
              </p>
              <div
                className={`mt-3.5 pt-3 border-t ${
                  isDark ? "border-zinc-800" : "border-slate-100"
                }`}
              >
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${
                    isDark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  Frequently Asked Questions:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {SAMPLE_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onPromptClick?.(q)}
                      className={`text-left text-xs px-2.5 py-1.5 rounded-lg border transition cursor-pointer flex items-center gap-1.5 group ${
                        isDark
                          ? "bg-zinc-950 hover:bg-zinc-800 text-zinc-200 border-zinc-800 hover:border-zinc-700"
                          : "bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 border-slate-200/60"
                      }`}
                    >
                      <span className="text-indigo-500 group-hover:translate-x-0.5 transition-transform">
                        👉
                      </span>
                      <span className="truncate">{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <ChatMessage
            key={index}
            message={msg}
            previousMessage={index > 0 ? messages[index - 1] : null}
            onOpenHandbook={onOpenHandbook}
            isDark={isDark}
          />
        ))}

        {isSending && (
          <ThinkingIndicator
            isDocumentBased={isDocumentQuery(lastUserMessage)}
            isDark={isDark}
          />
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

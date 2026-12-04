import { useEffect, useState } from "react";
import { Bot, Sparkles, Search, Layers, CheckCircle2 } from "lucide-react";

const GREETINGS = [
  "hi",
  "hello",
  "hey",
  "greetings",
  "good morning",
  "good afternoon",
  "good evening",
  "howdy",
  "sup",
];

const DOC_KEYWORDS = [
  "policy",
  "handbook",
  "document",
  "documents",
  "doc",
  "pdf",
  "file",
  "clause",
  "leave",
  "pto",
  "vacation",
  "sick",
  "maternity",
  "paternity",
  "bereavement",
  "salary",
  "expense",
  "reimbursement",
  "travel",
  "flight",
  "hotel",
  "allowance",
  "insurance",
  "health",
  "wellness",
  "dental",
  "vision",
  "benefit",
  "benefits",
  "remote work",
  "hybrid",
  "working hours",
  "timing",
  "timings",
  "harassment",
  "posh",
  "code of conduct",
  "conduct",
  "password",
  "mfa",
  "vpn",
  "laptop",
  "security",
  "data protection",
  "appraisal",
  "promotion",
  "merit",
  "review",
  "notice period",
  "resignation",
  "exit",
  "severance",
  "settlement",
  "rule",
  "rules",
  "guideline",
  "guidelines",
  "procedure",
  "procedures",
  "knowledge base",
  "kb",
  "accord",
  "according to",
  "based on",
];

export function isDocumentQuery(text) {
  if (!text) return false;
  const lower = text.toLowerCase().trim();

  if (
    GREETINGS.includes(lower) ||
    lower.startsWith("hi ") ||
    lower.startsWith("hello ") ||
    lower.startsWith("hey ")
  ) {
    return false;
  }

  return (
    DOC_KEYWORDS.some((kw) => lower.includes(kw)) ||
    /\.(pdf|txt|docx|doc)\b/i.test(lower)
  );
}

const DOC_STAGES = [
  {
    text: "Thinking...",
    detail: "Analyzing your question",
    icon: Sparkles,
    color: "text-indigo-400",
  },
  {
    text: "Searching knowledge base...",
    detail: "Checking documents",
    icon: Search,
    color: "text-blue-400",
  },
  {
    text: "Consolidating...",
    detail: "Extracting relevant clauses",
    icon: Layers,
    color: "text-violet-400",
  },
  {
    text: "Almost finished...",
    detail: "Synthesizing answer",
    icon: CheckCircle2,
    color: "text-emerald-400",
  },
];

const GENERAL_STAGES = [
  {
    text: "Thinking...",
    detail: "Analyzing your request",
    icon: Sparkles,
    color: "text-indigo-400",
  },
  {
    text: "Loading...",
    detail: "Processing response",
    icon: Layers,
    color: "text-blue-400",
  },
  {
    text: "Almost there...",
    detail: "Finalizing response",
    icon: CheckCircle2,
    color: "text-emerald-400",
  },
];

export default function ThinkingIndicator({
  isDocumentBased = false,
  isDark = false,
}) {
  const [stageIndex, setStageIndex] = useState(0);
  const stages = isDocumentBased ? DOC_STAGES : GENERAL_STAGES;

  useEffect(() => {
    setStageIndex(0);
    const t1 = setTimeout(() => setStageIndex(1), 1300);
    const t2 = setTimeout(() => setStageIndex(2), 3000);
    const t3 = setTimeout(() => setStageIndex(3), 5200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isDocumentBased]);

  const activeIndex = Math.min(stageIndex, stages.length - 1);
  const currentStage = stages[activeIndex];
  const IconComponent = currentStage.icon;

  return (
    <div className="flex items-start gap-2.5 text-slate-500 text-xs pl-1 animate-in fade-in duration-300">
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-xs transition-colors ${
          isDark
            ? "bg-zinc-800 text-indigo-400 border border-zinc-700/80"
            : "bg-slate-200 text-slate-600"
        }`}
      >
        <Bot
          className={`w-3.5 h-3.5 animate-pulse ${
            isDark ? "text-indigo-400" : "text-indigo-600"
          }`}
        />
      </div>
      <div className="flex flex-col gap-1 max-w-[320px]">
        <div
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl rounded-tl-sm shadow-xs transition-all duration-300 border ${
            isDark
              ? "bg-zinc-900 border-zinc-800 text-zinc-200"
              : "bg-white border-slate-200/90 text-slate-700"
          }`}
        >
          <div
            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
              isDark ? "bg-zinc-950" : "bg-slate-100"
            }`}
          >
            <IconComponent
              className={`w-3.5 h-3.5 ${currentStage.color} animate-spin`}
              style={{ animationDuration: "3s" }}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className={`font-semibold text-xs transition-all duration-300 truncate ${
                isDark ? "text-white" : "text-slate-800"
              }`}
            >
              {currentStage.text}
            </span>
            <span
              className={`text-[10px] font-normal truncate ${
                isDark ? "text-zinc-400" : "text-slate-400"
              }`}
            >
              {currentStage.detail}
            </span>
          </div>
          <div className="ml-auto pl-1 flex items-center gap-1 select-none">
            <span
              className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
              style={{ animationDelay: "100ms" }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
              style={{ animationDelay: "200ms" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

import { Cpu, ShieldCheck } from "lucide-react";
import { PLATFORM_CAPABILITIES } from "../../constants/capabilities";
import CapabilityIcon from "../common/CapabilityIcon";

const TRUST_METRICS = [
  {
    title: "Autonomous",
    subtitle: "Multi-Agent",
    titleClass: (isDark) => (isDark ? "text-white" : "text-slate-900"),
  },
  {
    title: "Hybrid RAG",
    subtitle: "Vector + Lexical",
    titleClass: () => "text-indigo-600 dark:text-indigo-400",
  },
  {
    title: "OCR Vision",
    subtitle: "Document AI",
    titleClass: () => "text-emerald-600 dark:text-emerald-400",
  },
];

export default function AuthShowcasePanel({ isDark }) {
  return (
    <div
      className={`lg:w-5/12 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r relative transition-colors duration-300 ${
        isDark
          ? "bg-zinc-900 border-zinc-800"
          : "bg-gradient-to-br from-slate-50/90 via-indigo-50/30 to-violet-50/20 border-slate-200/80"
      }`}
    >
      <div>
        {/* Top Status Pill */}
        <div className="flex items-center justify-between mb-6">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold shadow-2xs border ${
              isDark
                ? "bg-zinc-800/80 text-zinc-300 border-zinc-700/80"
                : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Enterprise AI Platform</span>
            <span
              className={`w-1 h-1 rounded-full ${
                isDark ? "bg-zinc-700" : "bg-slate-400"
              }`}
            />
            <span
              className={`font-normal ${
                isDark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              Agents • RAG • OCR • Gen AI
            </span>
          </span>
        </div>

        {/* Brand Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 border border-indigo-400/30">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                className={`text-2xl font-bold tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                AI Assistant
              </h1>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${
                  isDark
                    ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
                }`}
              >
                Enterprise
              </span>
            </div>
            <p
              className={`text-xs font-medium flex items-center gap-1.5 ${
                isDark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Enterprise AI Platform • Multi-Agent & RAG Core
            </p>
          </div>
        </div>

        <p
          className={`text-xs sm:text-sm font-normal leading-relaxed ${
            isDark ? "text-zinc-300" : "text-slate-600"
          }`}
        >
          Unified enterprise AI platform powering intelligent agents, grounded
          knowledge retrieval, optical document vision, project workflows, and
          generative AI.
        </p>

        {/* Enterprise Capabilities */}
        <div className="mt-5 space-y-2.5">
          {PLATFORM_CAPABILITIES.map((cap) => (
            <div
              key={cap.id}
              className={`flex items-start gap-3 p-3 rounded-2xl border transition ${
                isDark
                  ? "bg-zinc-950/60 border-zinc-800 hover:border-zinc-700"
                  : "bg-white/90 border-slate-200/90 hover:border-indigo-200 hover:shadow-2xs"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg mt-0.5 shrink-0 ${
                  isDark ? cap.authIconBgDark : cap.authIconBgLight
                }`}
              >
                <CapabilityIcon name={cap.iconName} className="w-4 h-4" />
              </div>
              <div>
                <h4
                  className={`text-xs font-bold ${
                    isDark ? "text-zinc-200" : "text-slate-900"
                  }`}
                >
                  {cap.title}
                </h4>
                <p
                  className={`text-[11px] mt-0.5 leading-relaxed ${
                    isDark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  {cap.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Trust Metrics Strip */}
      <div
        className={`mt-6 pt-5 border-t ${
          isDark ? "border-zinc-800" : "border-slate-200/80"
        }`}
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          {TRUST_METRICS.map((metric) => (
            <div
              key={metric.title}
              className={`p-2 rounded-xl border ${
                isDark
                  ? "bg-zinc-950/60 border-zinc-800"
                  : "bg-white/90 border-slate-200/80 shadow-2xs"
              }`}
            >
              <p className={`text-xs sm:text-sm font-extrabold ${metric.titleClass(isDark)}`}>
                {metric.title}
              </p>
              <p
                className={`text-[10px] font-medium ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                {metric.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

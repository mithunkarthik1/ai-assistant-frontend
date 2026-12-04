import { Check, X } from "lucide-react";

const CRITERIA_LABELS = [
  { key: "minLen", label: "8-128 characters" },
  { key: "hasUpper", label: "Uppercase letter" },
  { key: "hasLower", label: "Lowercase letter" },
  { key: "hasNumber", label: "Number (0-9)" },
  { key: "hasSpecial", label: "Special symbol (!@#$)" },
  { key: "noWhitespaceEnds", label: "No end spaces" },
];

export default function PasswordStrengthMeter({ criteria, strength, isDark }) {
  return (
    <div
      className={`mt-2.5 p-3 rounded-2xl border space-y-2 transition-all ${
        isDark ? "bg-zinc-950/80 border-zinc-800" : "bg-slate-50 border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className={isDark ? "text-zinc-400" : "text-slate-500"}>
          Password strength:
        </span>
        <span className={`font-semibold ${strength.text}`}>{strength.label}</span>
      </div>
      <div
        className={`w-full h-1.5 rounded-full overflow-hidden ${
          isDark ? "bg-zinc-800" : "bg-slate-200"
        }`}
      >
        <div
          className={`h-full transition-all duration-300 ${strength.color}`}
          style={{ width: `${strength.percent}%` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
        {CRITERIA_LABELS.map(({ key, label }) => {
          const passed = criteria[key];
          return (
            <span
              key={key}
              className={`flex items-center gap-1 font-medium ${
                passed
                  ? isDark
                    ? "text-emerald-400"
                    : "text-emerald-600"
                  : isDark
                  ? "text-zinc-500"
                  : "text-slate-400"
              }`}
            >
              {passed ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

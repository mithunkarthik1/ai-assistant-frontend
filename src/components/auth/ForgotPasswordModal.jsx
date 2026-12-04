import { useState, useEffect } from "react";
import { KeyRound, CheckCircle2 } from "lucide-react";
import { useEscapeKey } from "../../hooks/useEscapeKey";

export default function ForgotPasswordModal({
  isOpen,
  initialEmail = "",
  isDark,
  onClose,
}) {
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmail(initialEmail);
      setSent(false);
    }
  }, [isOpen, initialEmail]);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div
        className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border transition-all duration-200 ${
          isDark
            ? "bg-zinc-900 border-zinc-800 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3.5 border ${
            isDark
              ? "bg-zinc-800 border-zinc-700 text-zinc-200"
              : "bg-indigo-50 border-indigo-200 text-indigo-600"
          }`}
        >
          <KeyRound className="w-5 h-5" />
        </div>

        <h3 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
          Reset Account Password
        </h3>
        <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
          Enter your email address below to receive password reset instructions.
        </p>

        {sent ? (
          <div
            className={`mt-4 p-3.5 rounded-2xl text-xs border ${
              isDark
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
            }`}
          >
            <p className="font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Request received!</span>
            </p>
            <p className={`mt-1 text-[11px] ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
              Instructions have been sent to{" "}
              <span className="font-semibold">{email}</span> if registered.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`w-full mt-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                isDark
                  ? "bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200"
              }`}
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-3"
            style={{ colorScheme: isDark ? "dark" : "light" }}
          >
            <input
              type="email"
              required
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs transition focus:outline-none ${
                isDark
                  ? "bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700 auth-input-dark"
                  : "bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 auth-input-light shadow-2xs"
              }`}
            />

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className={`flex-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isDark
                    ? "bg-white hover:bg-zinc-100 text-zinc-950 shadow-xs"
                    : "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
                }`}
              >
                Send Reset Link
              </button>
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  isDark
                    ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                }`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

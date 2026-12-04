import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function LoginForm({
  isDark,
  isLoading,
  onSubmit,
  onOpenForgotModal,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const inputClass = `w-full pl-10 pr-4 py-2.5 rounded-xl text-sm transition focus:outline-none ${
    isDark
      ? "bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700/40 auth-input-dark"
      : "bg-slate-50/70 border border-slate-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 auth-input-light shadow-2xs"
  }`;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email, password, remember: rememberMe });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
      style={{ colorScheme: isDark ? "dark" : "light" }}
    >
      <div>
        <label
          className={`block text-xs font-semibold mb-1.5 ${
            isDark ? "text-zinc-300" : "text-slate-700"
          }`}
          htmlFor="login-email"
        >
          Email Address
        </label>
        <div className="relative">
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isDark ? "text-zinc-500" : "text-slate-400"
            }`}
          >
            <Mail className="w-4 h-4" />
          </div>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            className={`block text-xs font-semibold ${
              isDark ? "text-zinc-300" : "text-slate-700"
            }`}
            htmlFor="login-password"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => onOpenForgotModal(email)}
            className={`text-[11px] font-medium transition cursor-pointer hover:underline ${
              isDark
                ? "text-zinc-400 hover:text-white"
                : "text-indigo-600 hover:text-indigo-700"
            }`}
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isDark ? "text-zinc-500" : "text-slate-400"
            }`}
          >
            <Lock className="w-4 h-4" />
          </div>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className={`absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer transition ${
              isDark
                ? "text-zinc-500 hover:text-zinc-300"
                : "text-slate-400 hover:text-slate-700"
            }`}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs pt-1">
        <label
          className={`flex items-center gap-2 cursor-pointer select-none font-medium ${
            isDark
              ? "text-zinc-400 hover:text-zinc-300"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className={`w-4 h-4 rounded cursor-pointer ${
              isDark
                ? "border-zinc-700 bg-zinc-800 text-white focus:ring-zinc-600"
                : "border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500"
            }`}
          />
          <span>Remember this session</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        id="submit-login-btn"
        className={`w-full mt-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.008] active:scale-[0.99] ${
          isDark
            ? "bg-white hover:bg-zinc-100 text-zinc-950 shadow-md shadow-white/5"
            : "bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/15"
        }`}
      >
        {isLoading ? (
          <>
            <span
              className={`w-4 h-4 border-2 rounded-full animate-spin ${
                isDark
                  ? "border-zinc-400 border-t-zinc-950"
                  : "border-white/30 border-t-white"
              }`}
            />
            <span>Authenticating...</span>
          </>
        ) : (
          <>
            <span>Sign In to Platform</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

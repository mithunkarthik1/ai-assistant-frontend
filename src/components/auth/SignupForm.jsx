import { useState, useMemo } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
} from "lucide-react";
import PasswordStrengthMeter from "./PasswordStrengthMeter";

function evaluatePasswordStrength(password, criteria, isDark) {
  if (!password) {
    return {
      score: 0,
      label: "Empty",
      color: isDark ? "bg-slate-700" : "bg-slate-300",
      text: isDark ? "text-slate-500" : "text-slate-400",
      percent: 0,
    };
  }
  let score = 0;
  if (criteria.minLen) score += 1;
  if (criteria.hasLower) score += 1;
  if (criteria.hasUpper) score += 1;
  if (criteria.hasNumber) score += 1;
  if (criteria.hasSpecial) score += 1;

  if (score <= 2) {
    return {
      score,
      label: "Weak",
      color: "bg-rose-500",
      text: isDark ? "text-rose-400" : "text-rose-600",
      percent: 25,
    };
  }
  if (score === 3) {
    return {
      score,
      label: "Fair",
      color: "bg-amber-500",
      text: isDark ? "text-amber-400" : "text-amber-600",
      percent: 50,
    };
  }
  if (score === 4) {
    return {
      score,
      label: "Good",
      color: "bg-blue-500",
      text: isDark ? "text-blue-400" : "text-blue-600",
      percent: 75,
    };
  }
  return {
    score,
    label: "Strong",
    color: "bg-emerald-500",
    text: isDark ? "text-emerald-400" : "text-emerald-600",
    percent: 100,
  };
}

export default function SignupForm({ isDark, isLoading, onSubmit }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordCriteria = useMemo(
    () => ({
      minLen: password.length >= 8 && password.length <= 128,
      hasLower: /[a-z]/.test(password),
      hasUpper: /[A-Z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[^A-Za-z0-9\s]/.test(password),
      noWhitespaceEnds: password.length > 0 && password === password.trim(),
    }),
    [password]
  );

  const strength = useMemo(
    () => evaluatePasswordStrength(password, passwordCriteria, isDark),
    [password, passwordCriteria, isDark]
  );

  const isPasswordValid = useMemo(
    () => Object.values(passwordCriteria).every(Boolean),
    [passwordCriteria]
  );

  const passwordsMatch = useMemo(() => {
    if (!confirmPassword) return null;
    return password === confirmPassword;
  }, [password, confirmPassword]);

  const baseInputClass = `w-full pl-10 pr-4 py-2 rounded-xl text-sm transition focus:outline-none ${
    isDark
      ? "bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700/40 auth-input-dark"
      : "bg-slate-50/70 border border-slate-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 auth-input-light shadow-2xs"
  }`;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name,
      email,
      phone,
      password,
      confirmPassword,
      agreeTerms,
      isPasswordValid,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5"
      style={{ colorScheme: isDark ? "dark" : "light" }}
    >
      <div>
        <label
          className={`block text-xs font-semibold mb-1 ${
            isDark ? "text-zinc-300" : "text-slate-700"
          }`}
          htmlFor="signup-name"
        >
          Full Name
        </label>
        <div className="relative">
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isDark ? "text-zinc-500" : "text-slate-400"
            }`}
          >
            <User className="w-4 h-4" />
          </div>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="User Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={baseInputClass}
          />
        </div>
      </div>

      <div>
        <label
          className={`block text-xs font-semibold mb-1 ${
            isDark ? "text-zinc-300" : "text-slate-700"
          }`}
          htmlFor="signup-email"
        >
          Work Email Address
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
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={baseInputClass}
          />
        </div>
      </div>

      <div>
        <label
          className={`block text-xs font-semibold mb-1 ${
            isDark ? "text-zinc-300" : "text-slate-700"
          }`}
          htmlFor="signup-phone"
        >
          Mobile Number{" "}
          <span
            className={
              isDark ? "text-zinc-500 font-normal" : "text-slate-400 font-normal"
            }
          >
            (optional)
          </span>
        </label>
        <div className="relative">
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isDark ? "text-zinc-500" : "text-slate-400"
            }`}
          >
            <Phone className="w-4 h-4" />
          </div>
          <input
            id="signup-phone"
            name="tel"
            type="tel"
            autoComplete="tel"
            placeholder="+91 9876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={baseInputClass}
          />
        </div>
      </div>

      <div>
        <label
          className={`block text-xs font-semibold mb-1 ${
            isDark ? "text-zinc-300" : "text-slate-700"
          }`}
          htmlFor="signup-password"
        >
          Password
        </label>
        <div className="relative">
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isDark ? "text-zinc-500" : "text-slate-400"
            }`}
          >
            <Lock className="w-4 h-4" />
          </div>
          <input
            id="signup-password"
            name="new-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            placeholder="8+ characters, upper, lower, number, symbol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${baseInputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className={`absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer transition ${
              isDark
                ? "text-zinc-500 hover:text-zinc-300"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        {password && (
          <PasswordStrengthMeter
            criteria={passwordCriteria}
            strength={strength}
            isDark={isDark}
          />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label
            className={`block text-xs font-semibold ${
              isDark ? "text-zinc-300" : "text-slate-700"
            }`}
            htmlFor="signup-confirm-password"
          >
            Confirm Password
          </label>
          {passwordsMatch !== null && (
            <span
              className={`text-[10px] font-semibold flex items-center gap-1 ${
                passwordsMatch
                  ? isDark
                    ? "text-emerald-400"
                    : "text-emerald-600"
                  : isDark
                  ? "text-rose-400"
                  : "text-rose-600"
              }`}
            >
              {passwordsMatch ? (
                <Check className="w-3 h-3" />
              ) : (
                <X className="w-3 h-3" />
              )}
              {passwordsMatch ? "Passwords match" : "Mismatch"}
            </span>
          )}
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
            id="signup-confirm-password"
            name="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`w-full pl-10 pr-10 py-2 rounded-xl text-sm transition focus:outline-none ${
              passwordsMatch === false
                ? isDark
                  ? "bg-zinc-950 border border-rose-500/80 text-white focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 auth-input-dark"
                  : "bg-slate-50/70 border border-rose-400 text-slate-900 focus:bg-white focus:border-rose-600 focus:ring-3 focus:ring-rose-500/15 auth-input-light shadow-2xs"
                : isDark
                ? "bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700/40 auth-input-dark"
                : "bg-slate-50/70 border border-slate-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-3 focus:ring-indigo-500/15 auth-input-light shadow-2xs"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className={`absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer transition ${
              isDark
                ? "text-zinc-500 hover:text-zinc-300"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            {showConfirmPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="pt-1">
        <label
          className={`flex items-start gap-2.5 text-xs cursor-pointer select-none font-medium ${
            isDark
              ? "text-zinc-400 hover:text-zinc-300"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className={`mt-0.5 w-4 h-4 rounded cursor-pointer shrink-0 ${
              isDark
                ? "border-zinc-700 bg-zinc-800 text-white focus:ring-zinc-600"
                : "border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500"
            }`}
          />
          <span>
            I agree to the{" "}
            <span className="text-indigo-600 dark:text-zinc-300 font-semibold hover:underline">
              Security Policy
            </span>{" "}
            and{" "}
            <span className="text-indigo-600 dark:text-zinc-300 font-semibold hover:underline">
              Terms of Service
            </span>
            .
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        id="submit-signup-btn"
        className={`w-full mt-3 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.008] active:scale-[0.99] ${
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
            <span>Creating Profile...</span>
          </>
        ) : (
          <>
            <span>Create Account & Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

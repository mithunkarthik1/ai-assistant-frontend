import { useState } from "react";
import {
  ShieldCheck,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
} from "lucide-react";
import { loginUser, signupUser } from "../services/authService";
import { useTheme } from "../hooks/useTheme";
import AuthShowcasePanel from "../components/auth/AuthShowcasePanel";
import LoginForm from "../components/auth/LoginForm";
import SignupForm from "../components/auth/SignupForm";
import ForgotPasswordModal from "../components/auth/ForgotPasswordModal";

export default function AuthPage({ onAuthSuccess, currentTheme, onToggleTheme }) {
  const { isDark, toggleTheme } = useTheme(currentTheme, onToggleTheme);
  const [mode, setMode] = useState("login"); // "login" | "signup"

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInitialEmail, setForgotInitialEmail] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleLoginSubmit = async ({ email, password, remember }) => {
    setErrorMessage("");
    setSuccessMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser({
        email: cleanEmail,
        password,
        remember,
      });
      setSuccessMessage(`Welcome back, ${user.name || user.email}!`);
      setTimeout(() => {
        onAuthSuccess?.(user);
      }, 400);
    } catch (err) {
      setErrorMessage(err.message || "Invalid email address or password.");
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async ({
    name,
    email,
    phone,
    password,
    confirmPassword,
    agreeTerms,
    isPasswordValid,
  }) => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!name.trim()) {
      setErrorMessage("Please enter your full legal name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid corporate email address.");
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage(
        "Password must be 8-128 characters, include uppercase, lowercase, number, and a special character."
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both fields.");
      return;
    }
    if (!agreeTerms) {
      setErrorMessage("Please accept the terms to proceed.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await signupUser({
        name: name.trim(),
        email: email.trim(),
        password,
        phone_number: phone.trim() || null,
      });
      setSuccessMessage(
        `Account created successfully! Authenticating ${user.name || user.email}...`
      );
      setTimeout(() => {
        onAuthSuccess?.(user);
      }, 500);
    } catch (err) {
      setErrorMessage(err.message || "Failed to create account.");
      setIsLoading(false);
    }
  };

  const handleOpenForgotModal = (prefillEmail = "") => {
    setForgotInitialEmail(prefillEmail);
    setShowForgotModal(true);
  };

  return (
    <div
      className={`min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans transition-colors duration-300 ${
        isDark ? "bg-zinc-950 text-zinc-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Top Right Corner Theme Toggle */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-8 z-40 flex items-center gap-2">
        <button
          type="button"
          id="auth-theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? "Light" : "Dark"} mode`}
          title={`Switch to ${isDark ? "Light" : "Dark"} mode`}
          className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer backdrop-blur-md shadow-xs select-none ${
            isDark
              ? "bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 hover:border-zinc-700 shadow-zinc-950/40"
              : "bg-white/95 hover:bg-white text-slate-700 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 shadow-slate-200/50"
          }`}
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
              <span className="font-medium text-zinc-300">Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-600 group-hover:-rotate-12 transition-transform duration-300" />
              <span className="font-medium text-slate-700">Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Decorative Minimal Background Grids */}
      {isDark ? (
        <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:26px_26px] opacity-40 pointer-events-none" />
      )}

      {/* Main Enterprise Container Card */}
      <div
        className={`w-full max-w-5xl rounded-3xl border shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col lg:flex-row relative z-10 transition-all duration-300 ${
          isDark
            ? "bg-zinc-900 border-zinc-800 shadow-black/60"
            : "bg-white/95 border-slate-200/90 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)]"
        }`}
      >
        <AuthShowcasePanel isDark={isDark} />

        {/* Right Panel: Authentication Forms */}
        <div
          className={`lg:w-7/12 p-8 sm:p-10 flex flex-col justify-center transition-colors duration-300 ${
            isDark ? "bg-zinc-900" : "bg-white/85"
          }`}
        >
          <div className="max-w-md w-full mx-auto">
            <div className="mb-5 text-left">
              <h2
                className={`text-xl sm:text-2xl font-bold tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {mode === "login"
                  ? "Sign In to AI Assistant"
                  : "Create Workspace Account"}
              </h2>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                {mode === "login"
                  ? "Access your enterprise workspace, multi-agent workflows, and RAG intelligence."
                  : "Join your organization's authenticated AI assistant platform."}
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            <div
              className={`flex rounded-2xl p-1 mb-6 border transition-colors ${
                isDark
                  ? "bg-zinc-950 border-zinc-800"
                  : "bg-slate-100/90 border-slate-200"
              }`}
            >
              <button
                type="button"
                id="tab-sign-in"
                onClick={() => switchMode("login")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2 select-none ${
                  mode === "login"
                    ? isDark
                      ? "bg-zinc-800 text-white shadow-xs border border-zinc-700/80"
                      : "bg-white text-slate-900 shadow-xs border border-slate-200/70"
                    : isDark
                    ? "text-zinc-400 hover:text-zinc-200"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Lock
                  className={`w-3.5 h-3.5 ${
                    isDark ? "text-zinc-300" : "text-indigo-600"
                  }`}
                />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                id="tab-create-account"
                onClick={() => switchMode("signup")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2 select-none ${
                  mode === "signup"
                    ? isDark
                      ? "bg-zinc-800 text-white shadow-xs border border-zinc-700/80"
                      : "bg-white text-slate-900 shadow-xs border border-slate-200/70"
                    : isDark
                    ? "text-zinc-400 hover:text-zinc-200"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <User
                  className={`w-3.5 h-3.5 ${
                    isDark ? "text-zinc-300" : "text-indigo-600"
                  }`}
                />
                <span>Create Account</span>
              </button>
            </div>

            {errorMessage && (
              <div
                className={`mb-5 p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border transition animate-fadeIn ${
                  isDark
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div
                className={`mb-5 p-3.5 rounded-2xl text-xs flex items-start gap-2.5 border transition animate-fadeIn ${
                  isDark
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{successMessage}</span>
              </div>
            )}

            {mode === "login" ? (
              <LoginForm
                isDark={isDark}
                isLoading={isLoading}
                onSubmit={handleLoginSubmit}
                onOpenForgotModal={handleOpenForgotModal}
              />
            ) : (
              <SignupForm
                isDark={isDark}
                isLoading={isLoading}
                onSubmit={handleSignupSubmit}
              />
            )}

            <div
              className={`mt-8 pt-5 border-t text-center ${
                isDark ? "border-zinc-800" : "border-slate-200/80"
              }`}
            >
              <p
                className={`text-[11px] font-medium flex items-center justify-center gap-1.5 ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>© 2026 AI Assistant Platform • Centralized JWT Security</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotModal}
        initialEmail={forgotInitialEmail}
        isDark={isDark}
        onClose={() => setShowForgotModal(false)}
      />
    </div>
  );
}

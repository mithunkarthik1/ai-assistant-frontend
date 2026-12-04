/**
 * Formatting and UI badge helper utilities.
 */

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

export function formatTime(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

export function formatFullDateTime(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    return `${formatDate(dateStr)} at ${formatTime(dateStr)}`;
  } catch {
    return "";
  }
}

export function getFileTypeConfig(fileName, fileType, isDark = false) {
  const ext = (fileType || fileName?.split(".").pop() || "pdf").toLowerCase();
  switch (ext) {
    case "pdf":
      return {
        badgeClass: isDark
          ? "bg-rose-950/40 text-rose-300 border-rose-800/60"
          : "bg-rose-50 text-rose-700 border-rose-200/70",
        iconClass: isDark
          ? "text-rose-400 bg-rose-950/30 border-rose-900/50"
          : "text-rose-600 bg-rose-50/80 border-rose-100",
        label: "PDF",
      };
    case "docx":
    case "doc":
      return {
        badgeClass: isDark
          ? "bg-blue-950/40 text-blue-300 border-blue-800/60"
          : "bg-blue-50 text-blue-700 border-blue-200/70",
        iconClass: isDark
          ? "text-blue-400 bg-blue-950/30 border-blue-900/50"
          : "text-blue-600 bg-blue-50/80 border-blue-100",
        label: "DOCX",
      };
    case "txt":
    case "md":
      return {
        badgeClass: isDark
          ? "bg-amber-950/40 text-amber-300 border-amber-800/60"
          : "bg-amber-50 text-amber-700 border-amber-200/70",
        iconClass: isDark
          ? "text-amber-400 bg-amber-950/30 border-amber-900/50"
          : "text-amber-600 bg-amber-50/80 border-amber-100",
        label: ext.toUpperCase(),
      };
    default:
      return {
        badgeClass: isDark
          ? "bg-slate-800 text-slate-300 border-slate-700"
          : "bg-slate-100 text-slate-700 border-slate-200",
        iconClass: isDark
          ? "text-slate-300 bg-slate-800 border-slate-700"
          : "text-slate-600 bg-slate-50 border-slate-200",
        label: ext.toUpperCase() || "DOC",
      };
  }
}

export function getDocumentStatusBadgeClass(status, isDark = false) {
  switch (status?.toUpperCase()) {
    case "READY":
    case "INDEXED":
      return isDark
        ? "bg-emerald-950/40 text-emerald-300 border-emerald-800/60"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "UPDATED":
      return isDark
        ? "bg-blue-950/40 text-blue-300 border-blue-800/60"
        : "bg-blue-50 text-blue-700 border-blue-200";
    case "PROCESSING":
      return isDark
        ? "bg-amber-950/40 text-amber-300 border-amber-800/60 animate-pulse"
        : "bg-amber-50 text-amber-700 border-amber-200 animate-pulse";
    case "FAILED":
      return isDark
        ? "bg-rose-950/40 text-rose-300 border-rose-800/60"
        : "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return isDark
        ? "bg-slate-800 text-slate-300 border-slate-700"
        : "bg-slate-100 text-slate-700 border-slate-200";
  }
}

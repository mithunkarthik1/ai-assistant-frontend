/**
 * Shared enterprise platform capability definitions rendered on AuthPage and Dashboard.
 */
export const PLATFORM_CAPABILITIES = [
  {
    id: "agents",
    title: "Autonomous Agents",
    description:
      "Goal-oriented multi-agent workflows, tool execution, and dynamic task automation.",
    iconName: "Bot",
    dashboardIconColor: "text-indigo-500",
    authIconBgDark: "bg-indigo-950/70 text-indigo-400",
    authIconBgLight: "bg-indigo-50 text-indigo-600",
  },
  {
    id: "rag",
    title: "Enterprise RAG",
    description:
      "Hybrid dense and lexical vector retrieval grounded in official corporate knowledge.",
    iconName: "Database",
    dashboardIconColor: "text-emerald-500",
    authIconBgDark: "bg-emerald-950/70 text-emerald-400",
    authIconBgLight: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "ocr",
    title: "OCR Document Vision",
    description:
      "Optical transcription of embedded ER diagrams, screenshots, flowcharts, and tables.",
    iconName: "Scan",
    dashboardIconColor: "text-amber-500",
    authIconBgDark: "bg-amber-950/70 text-amber-400",
    authIconBgLight: "bg-amber-50 text-amber-600",
  },
  {
    id: "genai",
    title: "Projects & Gen AI",
    description:
      "Project workspace integration, user-story intelligence, synthesis, and creative reasoning.",
    iconName: "Sparkles",
    dashboardIconColor: "text-violet-500",
    authIconBgDark: "bg-violet-950/70 text-violet-400",
    authIconBgLight: "bg-violet-50 text-violet-600",
  },
];

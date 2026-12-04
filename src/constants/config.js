/**
 * Centralized application configuration, storage keys, custom events,
 * and default document metadata.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001/api/v1";

export const API_HOST = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export const STORAGE_KEYS = {
  USER: "ai_assistant_auth_user",
  TOKEN: "ai_assistant_auth_token",
  REFRESH_TOKEN: "ai_assistant_auth_refresh_token",
  THEME: "ai_theme",
  AUTH_THEME: "ai_auth_theme",
};

export const APP_EVENTS = {
  UNAUTHORIZED: "ai-assistant-unauthorized",
  OPEN_CHAT: "open-policy-chat",
  OPEN_HANDBOOK: "open-policy-handbook",
  OPEN_UPLOAD: "open-document-upload",
};

export const DEFAULT_POLICY_DOC = {
  documentId: "00000000-0000-0000-0000-000000000002",
  documentName: "WorkPilot_Company_Policy.pdf",
  displayName: "Company Policy",
};

export const SUPPORTED_UPLOAD_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];

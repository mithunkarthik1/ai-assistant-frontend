import api, { STORAGE_TOKEN_KEY } from "./api";
import { API_BASE_URL, DEFAULT_POLICY_DOC } from "../constants/config";

export async function sendMessage(message, history = [], sessionId = null) {
  const payload = { message };
  if (sessionId) {
    payload.session_id = sessionId;
  }
  const response = await api.post("/assistant/chat", payload);
  return response.data;
}

export async function getChatHistory() {
  const response = await api.get("/chat/history");
  return response.data;
}

export async function getDocumentPages(documentId = null) {
  let targetId = documentId;
  if (!targetId || targetId === DEFAULT_POLICY_DOC.documentId) {
    const docs = await getDocuments();
    const defaultDoc = docs.find((d) => d.is_default) || docs[0];
    if (defaultDoc?.document_id) {
      targetId = defaultDoc.document_id;
    }
  }
  if (!targetId) {
    return { pages: [] };
  }
  const response = await api.get(`/documents/${targetId}/pages`);
  return response.data;
}

export function getSampleDocumentUrl() {
  const baseURL = api.defaults.baseURL || API_BASE_URL;
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  return token
    ? `${baseURL}/documents/sample-document?token=${encodeURIComponent(token)}`
    : `${baseURL}/documents/sample-document`;
}

export async function uploadDocument(file, onProgress = null) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/documents/upload", formData, {
    headers: {
      "Content-Type": undefined,
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percent);
      }
    },
  });
  return response.data;
}

export async function getDocuments() {
  const response = await api.get("/documents");
  return response.data;
}

export async function getDocumentDetail(documentId) {
  const response = await api.get(`/documents/${documentId}`);
  return response.data;
}

export async function deleteDocument(documentId) {
  const response = await api.delete(`/documents/${documentId}`);
  return response.data;
}

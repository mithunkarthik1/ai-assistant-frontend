import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle } from "lucide-react";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import PolicyHandbookModal from "./PolicyHandbookModal";
import DocumentUploadModal from "./DocumentUploadModal";
import { APP_EVENTS, DEFAULT_POLICY_DOC } from "../../constants/config";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { sendMessage } from "../../services/chatService";
import { isDefaultPolicyDocument } from "../../utils/documentParser";

const INITIAL_HANDBOOK_DOC = {
  documentId: DEFAULT_POLICY_DOC.documentId,
  documentName: DEFAULT_POLICY_DOC.documentName,
  isDefault: true,
  targetSection: null,
  targetTopic: null,
};

export default function ChatBot({ isDark: propIsDark }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const activeIsDark =
    propIsDark !== undefined
      ? propIsDark
      : typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");

  const [isHandbookOpen, setIsHandbookOpen] = useState(false);
  const [handbookPage, setHandbookPage] = useState(1);
  const [handbookHighlight, setHandbookHighlight] = useState("");
  const [handbookDocInfo, setHandbookDocInfo] = useState(INITIAL_HANDBOOK_DOC);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId] = useState(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `web-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  });

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const handleOpenHandbook = useCallback((page = 1, docInfoOrHighlight = null) => {
    setHandbookPage(page || 1);
    if (
      docInfoOrHighlight &&
      typeof docInfoOrHighlight === "object" &&
      docInfoOrHighlight.documentId
    ) {
      setHandbookDocInfo({
        documentId: docInfoOrHighlight.documentId,
        documentName: docInfoOrHighlight.documentName || "Document",
        isDefault: Boolean(docInfoOrHighlight.isDefault),
        targetSection: docInfoOrHighlight.targetSection || null,
        targetTopic: docInfoOrHighlight.targetTopic || null,
      });
      setHandbookHighlight(docInfoOrHighlight.highlightText || "");
    } else if (typeof docInfoOrHighlight === "string") {
      setHandbookHighlight(docInfoOrHighlight);
    } else {
      setHandbookDocInfo(INITIAL_HANDBOOK_DOC);
      setHandbookHighlight("");
    }
    setIsUploadModalOpen(false);
    setIsHandbookOpen(true);
  }, []);

  const handleOpenUploadModal = useCallback(() => {
    setIsUploadModalOpen(true);
  }, []);

  const handleUploadSuccess = useCallback((result) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content:
          `📄 **${result.file_name}** indexed successfully into knowledge base!\n\n` +
          `* **Status:** \`${result.status}\`\n` +
          `* **Total Chunks:** ${result.total_chunks}\n` +
          `* **Added:** ${result.chunks_added} | **Re-embedded:** ${result.chunks_updated} | **Skipped (0 cost):** ${result.chunks_skipped} | **Deleted:** ${result.chunks_deleted}\n\n` +
          `You can now ask questions about the contents of **${result.file_name}**!`,
      },
    ]);
  }, []);

  const handleSendMessage = useCallback(
    async (text) => {
      setError(null);
      const historyPayload = messagesRef.current.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      setMessages((prev) => [...prev, { role: "user", content: text }]);

      setIsSending(true);
      try {
        const response = await sendMessage(text, historyPayload, sessionId);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: response.answer,
            sources: response.sources || [],
            show_pdf: Boolean(response.show_pdf),
          },
        ]);
      } catch (err) {
        const detail =
          err.response?.data?.error?.message ||
          err.response?.data?.detail ||
          "Failed to connect to the AI assistant backend server.";
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `⚠️ Error: ${detail}`,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [sessionId]
  );

  useEffect(() => {
    const handleOpenHandbookEvent = (e) => {
      const page = e.detail?.page || 1;
      const highlight = e.detail?.highlight || "";
      const docInfo = e.detail?.docInfo || null;
      handleOpenHandbook(page, docInfo || highlight);
    };
    const handleOpenChatEvent = (e) => {
      setIsOpen(true);
      setIsMinimized(false);
      if (e?.detail?.message) {
        handleSendMessage(e.detail.message);
      }
    };
    const handleOpenUploadEvent = () => {
      handleOpenUploadModal();
    };

    window.addEventListener(APP_EVENTS.OPEN_HANDBOOK, handleOpenHandbookEvent);
    window.addEventListener(APP_EVENTS.OPEN_CHAT, handleOpenChatEvent);
    window.addEventListener(APP_EVENTS.OPEN_UPLOAD, handleOpenUploadEvent);
    return () => {
      window.removeEventListener(
        APP_EVENTS.OPEN_HANDBOOK,
        handleOpenHandbookEvent
      );
      window.removeEventListener(APP_EVENTS.OPEN_CHAT, handleOpenChatEvent);
      window.removeEventListener(APP_EVENTS.OPEN_UPLOAD, handleOpenUploadEvent);
    };
  }, [handleOpenHandbook, handleOpenUploadModal, handleSendMessage]);

  useEscapeKey(isMaximized, () => setIsMaximized(false));

  const handleToggleMinimize = () => setIsMinimized((prev) => !prev);

  const handleToggleMaximize = () => {
    setIsMinimized(false);
    setIsMaximized((prev) => !prev);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsMinimized(false);
    setIsMaximized(false);
  };

  const windowClasses = isMinimized
    ? `fixed z-50 right-4 bottom-4 sm:right-6 sm:bottom-6 w-72 sm:w-84 h-14 rounded-2xl border shadow-2xl overflow-hidden transition-all duration-300 ease-in-out ${
        activeIsDark
          ? "border-zinc-800 bg-zinc-900 text-white hover:border-zinc-700"
          : "border-slate-200/90 bg-white text-slate-900 hover:border-slate-300"
      }`
    : isMaximized
    ? `fixed z-50 top-16 sm:top-20 bottom-3 sm:bottom-6 left-3 sm:left-6 right-3 sm:right-6 md:left-12 md:right-12 flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-all duration-300 ease-in-out ${
        activeIsDark
          ? "border-zinc-800 bg-zinc-900 text-white"
          : "border-slate-200/90 bg-white text-slate-900"
      }`
    : `fixed z-50 inset-3 sm:inset-auto sm:right-6 sm:bottom-24 sm:w-[440px] sm:h-[640px] flex flex-col rounded-2xl border shadow-2xl overflow-hidden transition-all duration-300 ease-in-out ${
        activeIsDark
          ? "border-zinc-800 bg-zinc-900 text-white"
          : "border-slate-200/90 bg-white text-slate-900"
      }`;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          aria-label="Open AI Assistant"
          className={`fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer z-50 focus:outline-none focus:ring-4 ${
            activeIsDark
              ? "bg-white text-zinc-950 hover:bg-zinc-100 shadow-xl shadow-white/5 border border-zinc-200 focus:ring-white/20"
              : "bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl shadow-zinc-900/30 focus:ring-zinc-900/20"
          }`}
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      )}

      {isOpen && (
        <div className={windowClasses}>
          <ChatHeader
            onClose={handleClose}
            onMinimize={handleToggleMinimize}
            onToggleMaximize={handleToggleMaximize}
            onOpenHandbook={handleOpenHandbook}
            isMinimized={isMinimized}
            isMaximized={isMaximized}
            messageCount={messages.length}
            isDark={activeIsDark}
          />

          {!isMinimized && (
            <>
              <ChatMessages
                messages={messages}
                isSending={isSending}
                error={error}
                onPromptClick={handleSendMessage}
                onOpenHandbook={handleOpenHandbook}
                isMaximized={isMaximized}
                isDark={activeIsDark}
              />

              <ChatInput
                onSendMessage={handleSendMessage}
                onOpenUploadModal={handleOpenUploadModal}
                isSending={isSending}
                isMaximized={isMaximized}
                isDark={activeIsDark}
              />
            </>
          )}
        </div>
      )}

      <PolicyHandbookModal
        isOpen={isHandbookOpen}
        onClose={() => setIsHandbookOpen(false)}
        initialPage={handbookPage}
        highlightText={handbookHighlight}
        targetSection={handbookDocInfo.targetSection}
        targetTopic={handbookDocInfo.targetTopic}
        documentId={handbookDocInfo.documentId}
        documentName={handbookDocInfo.documentName}
        isDefault={handbookDocInfo.isDefault}
        isDark={activeIsDark}
      />

      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        isDark={activeIsDark}
        onViewDocument={(doc) => {
          handleOpenHandbook(1, {
            documentId: doc.document_id || doc.documentId,
            documentName: doc.file_name || doc.documentName,
            isDefault: isDefaultPolicyDocument(doc),
          });
        }}
      />
    </>
  );
}

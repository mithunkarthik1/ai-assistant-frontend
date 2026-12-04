import { useState, useMemo } from "react";
import { Bot, User, Copy, Check, FileText, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getPolicyPdfUrl } from "../../services/chatService";
import {
  extractUniqueCitedDocs,
  filterDisplayDocs,
  cleanAssistantContent,
  isDocumentClarificationMessage,
} from "../../utils/citationUtils";

export default function ChatMessage({
  message,
  previousMessage,
  onOpenHandbook,
  isDark = false,
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const pdfUrl = getPolicyPdfUrl();

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(message.content);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = message.content;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error("Failed to copy message:", err);
    }
  };

  const uniqueCitedDocs = useMemo(
    () => extractUniqueCitedDocs(message, previousMessage, isUser),
    [message, previousMessage, isUser]
  );

  const hasDocumentSources =
    !isUser &&
    (Boolean(message.sources && message.sources.length > 0) ||
      uniqueCitedDocs.length > 0);

  const displayDocs = useMemo(
    () => filterDisplayDocs(uniqueCitedDocs, previousMessage, message.content),
    [uniqueCitedDocs, previousMessage, message.content]
  );

  const cleanedContent = useMemo(
    () => cleanAssistantContent(message.content, isUser),
    [isUser, message.content]
  );

  const isDocumentClarification = useMemo(
    () => isDocumentClarificationMessage(message.content, isUser),
    [isUser, message.content]
  );

  return (
    <div
      className={`group flex items-start gap-2.5 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-xs transition-colors ${
          isUser
            ? isDark
              ? "bg-indigo-600 text-white shadow-indigo-600/30"
              : "bg-slate-900 text-white"
            : isDark
            ? "bg-zinc-800 text-indigo-400 border border-zinc-700/80"
            : "bg-slate-200 text-slate-700"
        }`}
      >
        {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
      </div>

      {/* Message & Actions Container */}
      <div
        className={`flex flex-col gap-0.5 ${
          isUser
            ? "max-w-[85%] items-end"
            : "w-full max-w-[95%] sm:max-w-[90%] items-start"
        }`}
      >
        <div
          className={`relative rounded-2xl px-4 py-2.5 text-sm leading-relaxed select-text shadow-xs transition-colors duration-300 ${
            isUser
              ? isDark
                ? "bg-indigo-600 text-white rounded-tr-sm shadow-sm"
                : "bg-slate-900 text-white rounded-tr-sm"
              : isDark
              ? "bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-tl-sm shadow-sm"
              : "bg-white border border-slate-200/80 text-slate-800 rounded-tl-sm"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap select-text selection:bg-indigo-100 selection:text-indigo-900">
              {message.content}
            </p>
          ) : (
            <div
              className={`select-text ${
                isDark
                  ? "selection:bg-indigo-500/30 selection:text-white"
                  : "selection:bg-indigo-100 selection:text-indigo-900"
              }`}
            >
              <ReactMarkdown
                components={{
                  a: ({ href, children }) => {
                    const isPdfLink =
                      href &&
                      (href.includes("pdf") ||
                        href.includes("policy") ||
                        href.includes("handbook"));
                    const targetUrl = isPdfLink ? pdfUrl : href;
                    return (
                      <a
                        href={targetUrl}
                        onClick={(e) => {
                          if (isPdfLink) {
                            e.preventDefault();
                            if (onOpenHandbook) onOpenHandbook(1);
                            else window.open(pdfUrl, "_blank");
                          }
                        }}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`font-medium underline underline-offset-2 inline-flex items-center gap-1 cursor-pointer ${
                          isDark
                            ? "text-indigo-400 hover:text-indigo-300"
                            : "text-indigo-600 hover:text-indigo-800"
                        }`}
                      >
                        <span>{children}</span>
                        <ExternalLink className="w-3 h-3 inline text-indigo-400" />
                      </a>
                    );
                  },
                  h3: ({ children }) => (
                    <h3
                      className={`font-semibold text-sm mb-1.5 pb-1 border-b ${
                        isDark
                          ? "text-white border-zinc-800"
                          : "text-slate-900 border-slate-100"
                      }`}
                    >
                      {children}
                    </h3>
                  ),
                  p: ({ children }) => (
                    <p
                      className={`leading-relaxed mb-2 last:mb-0 ${
                        isDark ? "text-zinc-200" : "text-slate-800"
                      }`}
                    >
                      {children}
                    </p>
                  ),
                  ul: ({ children }) => (
                    <ul
                      className={`list-disc list-outside ml-4 mb-2 space-y-1 ${
                        isDark ? "text-zinc-200" : "text-slate-700"
                      }`}
                    >
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol
                      className={`list-decimal list-outside ml-4 mb-2 space-y-1 ${
                        isDark ? "text-zinc-200" : "text-slate-700"
                      }`}
                    >
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="leading-relaxed">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong
                      className={`font-semibold ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {children}
                    </strong>
                  ),
                  code: ({ children }) => (
                    <code
                      className={`font-mono px-1 py-0.5 rounded text-xs font-medium ${
                        isDark
                          ? "bg-zinc-950 text-indigo-300 border border-zinc-800"
                          : "bg-slate-100 text-indigo-600"
                      }`}
                    >
                      {children}
                    </code>
                  ),
                }}
              >
                {cleanedContent}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Document Handbook Action Chips */}
        {!isDocumentClarification &&
          hasDocumentSources &&
          displayDocs.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 max-w-full">
              {displayDocs.map((doc, idx) => {
                const isViolet = !doc.isDefault;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onOpenHandbook?.(doc.page, {
                        documentId: doc.documentId,
                        documentName: doc.rawFilename,
                        isDefault: doc.isDefault,
                        targetSection: doc.section,
                        targetTopic: doc.topic,
                        highlightText: "",
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all cursor-pointer shadow-2xs hover:shadow-xs group/chip max-w-full overflow-hidden ${
                      isDark
                        ? isViolet
                          ? "bg-violet-950/40 hover:bg-violet-900/60 text-violet-300 border-violet-800/80"
                          : "bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 border-indigo-800/80"
                        : isViolet
                        ? "bg-violet-50/90 hover:bg-violet-100 text-violet-900 border-violet-200/90"
                        : "bg-indigo-50/90 hover:bg-indigo-100 text-indigo-900 border-indigo-200/90"
                    }`}
                    title={`Open ${doc.filename} handbook at Page ${doc.page}${
                      doc.topic ? ` (${doc.topic})` : ""
                    }`}
                  >
                    <FileText
                      className={`w-3 h-3 shrink-0 group-hover/chip:scale-110 transition-transform ${
                        isViolet
                          ? isDark
                            ? "text-violet-400"
                            : "text-violet-600"
                          : isDark
                          ? "text-indigo-400"
                          : "text-indigo-600"
                      }`}
                    />
                    <span
                      className={`font-semibold truncate min-w-0 max-w-[120px] sm:max-w-[160px] ${
                        isDark ? "text-zinc-200" : "text-slate-800"
                      }`}
                    >
                      {doc.filename}
                    </span>
                    {doc.topic && (
                      <>
                        <span
                          className={`select-none shrink-0 ${
                            isDark ? "text-zinc-600" : "text-slate-300"
                          }`}
                        >
                          •
                        </span>
                        <span
                          className={`font-semibold px-1 py-0.5 rounded text-[10px] truncate min-w-0 max-w-[110px] sm:max-w-[150px] ${
                            isViolet
                              ? isDark
                                ? "bg-violet-900/50 text-violet-200"
                                : "bg-violet-100/90 text-violet-700"
                              : isDark
                              ? "bg-indigo-900/50 text-indigo-200"
                              : "bg-indigo-100/90 text-indigo-700"
                          }`}
                        >
                          {doc.topic}
                        </span>
                      </>
                    )}
                    <span
                      className={`select-none shrink-0 ${
                        isDark ? "text-zinc-600" : "text-slate-300"
                      }`}
                    >
                      •
                    </span>
                    <span
                      className={`text-[10px] font-bold shrink-0 whitespace-nowrap ${
                        isViolet
                          ? isDark
                            ? "text-violet-400"
                            : "text-violet-600"
                          : isDark
                          ? "text-indigo-400"
                          : "text-indigo-600"
                      }`}
                    >
                      Pg {doc.page}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

        {/* Copy Action Row */}
        <div
          className={`flex items-center gap-1 px-1 py-0.5 ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Copied!" : "Copy message"}
            aria-label={copied ? "Copied" : "Copy message to clipboard"}
            className={`p-1 rounded-md transition-all cursor-pointer inline-flex items-center justify-center opacity-60 hover:opacity-100 group-hover:opacity-100 ${
              isDark
                ? "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            }`}
          >
            {copied ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-500 font-medium animate-in zoom-in-75 duration-150">
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </span>
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

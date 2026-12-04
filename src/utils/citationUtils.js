import { DEFAULT_POLICY_DOC } from "../constants/config";

const GENERIC_TOPIC_WORDS = [
  "general",
  "details",
  "overview",
  "introduction",
  "section",
  "handbook",
  "objective",
  "are",
  "is",
  "was",
  "were",
  "ex",
  "eg",
  "case",
  "example",
  "note",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "30-day",
  "day",
  "days",
  "clause",
  "document",
  "part",
  "such as",
  "as follows",
];

const STOP_WORDS = [
  "what",
  "the",
  "and",
  "for",
  "with",
  "about",
  "how",
  "are",
  "can",
  "tell",
];

const GREETING_PROMPTS = [
  "hi",
  "hello",
  "hey",
  "hola",
  "namaste",
  "good morning",
  "good evening",
  "good afternoon",
  "howdy",
  "sup",
  "what's up",
  "whats up",
  "thanks",
  "thank you",
];

const NEGATIVE_ANSWER_PHRASES = [
  "not specified in the retrieved knowledge base",
  "not documented in the current knowledge base",
  "not found in the available knowledge base",
  "not mentioned in the retrieved context",
  "couldn't find information regarding",
  "not specified in the available documents",
];

const DEFAULT_POLICY_KEYWORDS = [
  "company policy",
  "workpilot policy",
  "workpilot",
  "work pilot",
  "company handbook",
  "default policy",
  "employee handbook",
  "workpilot_company_policy",
];

function isGenericTopic(topic) {
  if (!topic) return true;
  const s = String(topic).toLowerCase().trim().replace(/[:.]/g, "");
  if (GENERIC_TOPIC_WORDS.includes(s)) return true;
  if (/^\d+$/.test(s)) return true;
  return s.length < 3;
}

/**
 * Extracts and ranks unique cited documents from assistant message sources or inline citations.
 */
export function extractUniqueCitedDocs(message, previousMessage, isUser) {
  const map = new Map();

  const userWords = (
    previousMessage?.role === "user" ? previousMessage.content : ""
  )
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.includes(w));

  const rateTopicRelevance = (topicStr, sectionStr) => {
    const combined = `${topicStr || ""} ${sectionStr || ""}`.toLowerCase();
    if (!combined.trim() || isGenericTopic(topicStr)) return -10;
    let score = 0;
    for (const w of userWords) {
      if (combined.includes(w)) score += 20;
    }
    // Favor general leave policy over encashment unless user asked for encashment
    if (!userWords.includes("encashment") && combined.includes("encashment")) {
      score -= 25;
    }
    if (
      combined.includes("leave policy") ||
      combined.includes("guidelines for leave") ||
      combined.includes("paid time off")
    ) {
      score += 15;
    }
    return score;
  };

  const candidateSources = [...(message.sources || [])];

  // Fallback: extract inline citations if sources array is empty
  if (candidateSources.length === 0 && message.content && !isUser) {
    const citeRegex =
      /\(([A-Za-z0-9_.\- ]+\.(?:pdf|docx|txt))(?:\s*,\s*([^,)\n]+))?(?:\s*,\s*Page\s*(\d+))?\)/gi;
    let match;
    while ((match = citeRegex.exec(message.content)) !== null) {
      const fname = match[1].trim();
      const sec = match[2] ? match[2].trim() : "";
      const pg = match[3] ? parseInt(match[3], 10) : 1;
      candidateSources.push({
        filename: fname,
        document_id: fname.toLowerCase().includes("workpilot")
          ? DEFAULT_POLICY_DOC.documentId
          : null,
        page: pg,
        section: sec,
        topic: sec,
      });
    }
  }

  for (const src of candidateSources) {
    const docKey = src.document_id || src.filename;
    if (!docKey) continue;

    const isDefault =
      !src.document_id ||
      src.document_id === DEFAULT_POLICY_DOC.documentId ||
      src.filename === DEFAULT_POLICY_DOC.documentName ||
      src.filename?.toLowerCase().includes("workpilot");

    const rawTopic = (src.topic || "").trim();
    let rawSection = (src.section || "").trim();
    let bestTopic = "";
    if (!isGenericTopic(rawTopic)) {
      bestTopic = rawTopic;
    } else if (!isGenericTopic(rawSection)) {
      bestTopic = rawSection;
    }

    // Fallback: extract § or Section topic from assistant's text
    if (!bestTopic && message.content) {
      const secMatch = message.content.match(
        /(?:§\s*(\d+)|\bSection\s+(\d+))[:.\-\s]+([^,\n)]+)/i
      );
      if (secMatch) {
        const extractedTitle = (secMatch[3] || "")
          .replace(/[*_#]/g, "")
          .trim();
        if (!isGenericTopic(extractedTitle) && extractedTitle.length >= 3) {
          bestTopic = extractedTitle;
          rawSection = secMatch[1] || secMatch[2] || rawSection;
        }
      }
    }

    const displayName = isDefault
      ? DEFAULT_POLICY_DOC.displayName
      : src.filename || "Document";
    const currentScore = rateTopicRelevance(bestTopic, rawSection);

    if (!map.has(docKey)) {
      map.set(docKey, {
        documentId: isDefault
          ? DEFAULT_POLICY_DOC.documentId
          : src.document_id,
        filename: displayName,
        rawFilename:
          src.filename ||
          (isDefault ? DEFAULT_POLICY_DOC.documentName : "Document.pdf"),
        isDefault,
        page: src.page || 1,
        topic: bestTopic,
        section: rawSection,
        relevanceScore: currentScore,
      });
    } else {
      const existing = map.get(docKey);
      if (
        currentScore > (existing.relevanceScore ?? -99) ||
        (isGenericTopic(existing.topic) && !isGenericTopic(bestTopic))
      ) {
        existing.topic = bestTopic;
        existing.section = rawSection || existing.section;
        existing.page = src.page || existing.page;
        existing.relevanceScore = currentScore;
      }
    }
  }

  return Array.from(map.values());
}

/**
 * Filters cited documents so greetings, negative answers, or document-specific queries
 * only show relevant handbook citation chips.
 */
export function filterDisplayDocs(uniqueCitedDocs, previousMessage, content) {
  if (!uniqueCitedDocs || uniqueCitedDocs.length === 0) return [];

  const userPrompt = (
    previousMessage?.role === "user" ? previousMessage.content : ""
  )
    .toLowerCase()
    .trim();

  const assistantText = (content || "").toLowerCase();

  const isUserGreeting = GREETING_PROMPTS.includes(
    userPrompt.replace(/[^\w\s]/g, "").trim()
  );
  const isAssistantGreeting =
    assistantText.startsWith("hello") ||
    assistantText.startsWith("hi ") ||
    assistantText.startsWith("hey ") ||
    assistantText.includes("how can i assist you today") ||
    assistantText.includes("how can i help you today");

  if (isUserGreeting || (isAssistantGreeting && userPrompt.length <= 15)) {
    return [];
  }

  const isNegativeAnswer = NEGATIVE_ANSWER_PHRASES.some((phrase) =>
    assistantText.includes(phrase)
  );

  const isDocTargeted = (doc) => {
    if (!userPrompt) return false;

    if (doc.isDefault) {
      return DEFAULT_POLICY_KEYWORDS.some((kw) => userPrompt.includes(kw));
    }

    const raw = (doc.rawFilename || doc.filename || "").toLowerCase();
    const baseName = raw.replace(/\.[^/.]+$/, "");
    const cleanName = baseName.replace(/^[\d.\-_ ]+/, "").trim();
    const spaceName = cleanName.replace(/[()[\]{}\-_.,:;]+/g, " ").trim();

    if (
      userPrompt.includes(raw) ||
      userPrompt.includes(baseName) ||
      (cleanName.length >= 3 && userPrompt.includes(cleanName)) ||
      (spaceName.length >= 3 && userPrompt.includes(spaceName))
    ) {
      return true;
    }

    const words = spaceName.split(/\s+/).filter((w) => w.length > 1);
    for (let i = 0; i < words.length - 1; i++) {
      const bigram = `${words[i]} ${words[i + 1]}`;
      if (bigram.length >= 4 && userPrompt.includes(bigram)) {
        return true;
      }
    }

    if (
      words.length > 0 &&
      !["company", "policy", "the", "doc", "file"].includes(words[0])
    ) {
      const firstWord = words[0];
      if (
        userPrompt.includes(firstWord) &&
        ["policy", "leave", "doc", "pdf", "file", "handbook"].some((kw) =>
          userPrompt.includes(kw)
        )
      ) {
        return true;
      }
    }

    return false;
  };

  const targetedDocs = uniqueCitedDocs.filter(isDocTargeted);
  if (targetedDocs.length > 0) {
    return targetedDocs;
  }

  const docMentions = uniqueCitedDocs.filter((doc) => {
    const raw = (doc.rawFilename || doc.filename || "").toLowerCase();
    const base = raw.replace(/\.[^/.]+$/, "");
    const clean = base.replace(/^[\d.\-_ ]+/, "").trim();
    const space = clean.replace(/[()[\]{}\-_.,:;]+/g, " ").trim();
    return (
      assistantText.includes(raw) ||
      assistantText.includes(base) ||
      (clean.length >= 3 && assistantText.includes(clean)) ||
      (space.length >= 3 && assistantText.includes(space))
    );
  });

  if (docMentions.length > 0) {
    return docMentions;
  }

  if (isNegativeAnswer) {
    return [];
  }

  return uniqueCitedDocs;
}

/**
 * Normalizes assistant markdown output for clean paragraph/bullet rendering.
 */
export function cleanAssistantContent(content, isUser) {
  if (isUser || !content) return content;
  return content
    .replace(
      /\n*\*\*Grounding:\*\*\s*(?:Fully Supported|Partially Supported|Not Documented)\s*$/i,
      ""
    )
    .replace(
      /Please select which document you would like to consult, or ask to \*\*compare both\*\*\.?/gi,
      "Please specify which document you would like to consult."
    )
    .replace(/([^\n])\s*•\s*/g, "$1\n\n• ")
    .replace(/\n{1,2}•\s*/g, "\n\n• ")
    .replace(/([^\n])\s*(Please (?:select|specify) which document)/gi, "$1\n\n$2")
    .trim();
}

/**
 * Returns true if the assistant response is asking the user to clarify which document to consult.
 */
export function isDocumentClarificationMessage(content, isUser) {
  if (isUser || !content) return false;
  const lower = content.toLowerCase();
  return (
    lower.includes("specify which document") ||
    lower.includes("select which document") ||
    lower.includes("multiple documents in the knowledge base") ||
    lower.includes("which document would you like to consult")
  );
}

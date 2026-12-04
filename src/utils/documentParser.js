import { DEFAULT_POLICY_DOC } from "../constants/config";

const INVALID_HEADING_WORDS = [
  "are",
  "is",
  "was",
  "were",
  "ex",
  "eg",
  "note",
  "case",
  "such as",
  "as follows",
  "1",
  "2",
  "3",
  "4",
  "5",
];

const STANDALONE_BULLETS = ["●", "○", "•", "■", "◆", "►"];

/**
 * Checks whether a document metadata object represents the protected default policy PDF.
 */
export function isDefaultPolicyDocument(doc) {
  if (!doc) return false;
  const docId = doc.document_id || doc.documentId;
  const fileName = doc.file_name || doc.documentName || doc.filename;
  return (
    Boolean(doc.is_default || doc.isDefault) ||
    docId === DEFAULT_POLICY_DOC.documentId ||
    fileName === DEFAULT_POLICY_DOC.documentName
  );
}

/**
 * Parses raw document text into structured rendering blocks
 * (paragraphs, headings, bullets, images, and OCR image content blocks).
 */
export function parseDocumentBlocks(rawText) {
  if (!rawText) return [];

  let text = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  text = text.replace(/[ \t]+/g, " ");

  const rawLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (rawLines.length === 0) return [];

  const blocks = [];
  let currentWords = [];
  let currentType = "p"; // "p" | "heading" | "bullet" | "image_ocr" | "image"

  const flush = () => {
    if (currentWords.length > 0) {
      const combined = currentWords
        .join(currentType === "image_ocr" ? "\n" : " ")
        .trim();
      if (combined) {
        blocks.push({ type: currentType, text: combined });
      }
      currentWords = [];
      currentType = "p";
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    // Markdown Image line: ![alt](src)
    const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)/);
    if (imgMatch) {
      flush();
      blocks.push({ type: "image", alt: imgMatch[1], src: imgMatch[2] });
      continue;
    }

    // Embedded Image / Diagram OCR blocks
    if (
      line.includes("[Image / Diagram Content]") ||
      line.startsWith("[Image Content]")
    ) {
      flush();
      currentType = "image_ocr";
      const cleanLine = line
        .replace(/\[Image\s*(?:\/\s*Diagram\s*)?Content\]:?/i, "")
        .trim();
      if (cleanLine) currentWords.push(cleanLine);
      continue;
    }

    if (currentType === "image_ocr") {
      const isHeadingLine =
        (line.endsWith(":") && line.split(" ").length <= 8) ||
        /^(?:Section|Article|Chapter|Part|\d+\.)\s+/i.test(line);
      if (isHeadingLine && !line.includes("[Image")) {
        flush();
      } else {
        currentWords.push(line);
        continue;
      }
    }

    // Standalone bullet markers
    if (STANDALONE_BULLETS.includes(line)) {
      flush();
      currentType = "bullet";
      continue;
    }

    const isBullet =
      /^[●○•■◆►\-\*]\s/.test(line) || /^\d+[\.\)]\s/.test(line);
    const trimmedColon = line.replace(/[:.]/g, "").toLowerCase().trim();
    const isHeading =
      (line.endsWith(":") &&
        line.split(" ").length <= 8 &&
        !INVALID_HEADING_WORDS.includes(trimmedColon) &&
        trimmedColon.length >= 3) ||
      /^(?:Section|Article|Chapter|Part)\s+\d+/i.test(line) ||
      line.startsWith("#");

    if (isBullet) {
      flush();
      currentType = "bullet";
      const cleanLine = line.replace(/^[●○•■◆►\-\*]\s*/, "");
      if (cleanLine) currentWords.push(cleanLine);
    } else if (isHeading) {
      flush();
      blocks.push({ type: "heading", text: line.replace(/^#+\s*/, "") });
    } else {
      currentWords.push(line);
    }
  }

  flush();
  return blocks;
}

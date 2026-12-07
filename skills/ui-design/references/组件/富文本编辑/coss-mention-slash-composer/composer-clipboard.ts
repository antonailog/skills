import type { ComposerPart, ComposerValue } from "./composer-document";

export const COMPOSER_CLIPBOARD_TYPE = "application/x-coss-composer";

export function parseComposerClipboard(raw: string): ComposerValue | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.every(
      (part): part is ComposerPart =>
        typeof part === "object" &&
        part !== null &&
        ((part.type === "text" && typeof part.text === "string") ||
          ((part.type === "mention" || part.type === "action") &&
            typeof part.id === "string" &&
            typeof part.label === "string" &&
            typeof part.trigger === "string")),
    );
    return valid ? parsed : null;
  } catch {
    return null;
  }
}

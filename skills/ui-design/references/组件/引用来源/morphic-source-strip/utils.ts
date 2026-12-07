export interface SearchResultItem {
  title: string;
  url: string;
  content: string;
  label?: string;
}

const COMPOUND_TLD_SECOND_LEVELS = new Set([
  "com",
  "co",
  "org",
  "net",
  "gov",
  "edu",
  "ac",
  "or",
  "ne",
  "go",
  "gob",
  "gouv",
  "mil",
  "sch",
  "ltd",
  "plc",
  "me",
  "nic",
]);

/**
 * Extract display name from URL by removing TLD and www/subdomain
 * Ported from miurla/morphic lib/utils/domain.ts
 */
export const displayUrlName = (url: string): string => {
  try {
    const hostname = new URL(url).hostname;
    const parts = hostname.split(".");

    const lastPart = parts[parts.length - 1];
    const secondToLast = parts[parts.length - 2];
    const hasCompoundTld =
      parts.length >= 3 &&
      lastPart.length === 2 &&
      COMPOUND_TLD_SECOND_LEVELS.has(secondToLast);
    const tldLength = parts.length < 2 ? 0 : hasCompoundTld ? 2 : 1;

    const nonTld = parts.slice(0, parts.length - tldLength);
    return nonTld.length > 1 ? nonTld.slice(1).join(".") : nonTld[0];
  } catch {
    return "source";
  }
};

export function isCitationLabel(label: string): boolean {
  return /^[\w-]+(?:\.[\w-]+)*$/.test(label);
}

const DOMAIN_BADGE_STYLES: Record<
  string,
  { bg: string; fg: string; glyph: string }
> = {
  "react.dev": { bg: "#087ea4", fg: "#ffffff", glyph: "R" },
  "developer.mozilla.org": { bg: "#1b1b1b", fg: "#ffffff", glyph: "M" },
  "web.dev": { bg: "#1a73e8", fg: "#ffffff", glyph: "W" },
  "nextjs.org": { bg: "#111111", fg: "#ffffff", glyph: "N" },
  "vite.dev": { bg: "#646cff", fg: "#ffffff", glyph: "V" },
  "tc39.es": { bg: "#d97706", fg: "#ffffff", glyph: "T" },
  "tailwindcss.com": { bg: "#06b6d4", fg: "#ffffff", glyph: "T" },
};

/**
 * Local inline SVG data URI replacing Morphic's server-side `/api/favicon` proxy
 * so offline single-file builds render crisp favicons with zero 404 console errors.
 */
export function faviconUrl(source: string): string {
  let hostname = "";
  try {
    hostname = /^[a-z][a-z0-9+.-]*:\/\//i.test(source)
      ? new URL(source).hostname.toLowerCase()
      : new URL(`https://${source}`).hostname.toLowerCase();
  } catch {
    return "";
  }
  const cleanHost = hostname.replace(/^www\./, "");
  const preset = DOMAIN_BADGE_STYLES[cleanHost] ?? {
    bg: "#475569",
    fg: "#ffffff",
    glyph: (cleanHost[0] || "?").toUpperCase(),
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="16" fill="${preset.bg}"/><text x="16" y="21" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="16" font-weight="700" fill="${preset.fg}">${preset.glyph}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

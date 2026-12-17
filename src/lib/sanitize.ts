/**
 * XSS & Input Sanitization utilities for user-generated content
 * (product titles, descriptions, review/refund comments, search queries).
 */

const DANGEROUS_PATTERNS = [
  /<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi,
  /<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi,
  /<\s*style[^>]*>[\s\S]*?<\s*\/\s*style\s*>/gi,
  /on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
  /javascript\s*:/gi,
  /data\s*:\s*text\/html/gi,
];

export function stripHtmlAndScripts(input: unknown, maxLength: number = 2000): string {
  if (typeof input !== "string") return "";
  let cleaned = input.trim();
  for (const pattern of DANGEROUS_PATTERNS) {
    cleaned = cleaned.replace(pattern, "");
  }
  // Strip any remaining HTML tags
  cleaned = cleaned.replace(/<[^>]*>/g, "");
  // Remove stray angle brackets or control characters
  cleaned = cleaned.replace(/[<>]/g, "").replace(/[\u0000-\u001F\u007F]/g, " ");
  return cleaned.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function sanitizeStringArray(arr: unknown, maxItems: number = 20, maxItemLength: number = 300): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => stripHtmlAndScripts(item, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeImageUrl(url: unknown, fallback: string = ""): string {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^\/[a-zA-Z0-9_./-]+$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

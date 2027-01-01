/** Collapse whitespace so a quote still matches when line breaks differ. */
export function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

export function containsQuote(haystack: string, needle: string): boolean {
  const quote = normalize(needle);
  if (quote.length < 8) return false;
  return normalize(haystack).includes(quote);
}

export function companyKey(name: string): string {
  return normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function slugify(name: string): string {
  const slug = companyKey(name);
  return slug || "workspace";
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

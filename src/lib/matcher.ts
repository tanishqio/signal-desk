import type { Capability, DutyMatch, Gap, ScoreResult, Sheet, Verdict } from "./types";
import { readPost } from "./reader";

function escapePhrase(phrase: string): string {
  return phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
}

export function phraseHits(phrase: string, text: string): boolean {
  const trimmed = phrase.trim();
  if (!trimmed) return false;
  const start = /^\w/.test(trimmed) ? "\\b" : "";
  const end = /\w$/.test(trimmed) ? "\\b" : "";
  return new RegExp(`${start}${escapePhrase(trimmed)}${end}`, "i").test(text);
}

function stripIgnore(text: string, ignore: string[]): string {
  return ignore.reduce((line, phrase) => line.replace(new RegExp(escapePhrase(phrase), "ig"), " "), text);
}

function hitsAny(phrases: string[], text: string): boolean {
  return phrases.some((phrase) => phraseHits(phrase, text));
}

export function matchDuty(text: string, sheet: Sheet): DutyMatch {
  const cleaned = stripIgnore(text, sheet.ignore);
  const capabilities = sheet.capabilities.filter((capability) => hitsAny(capability.phrases, cleaned));
  const gaps = sheet.gaps.filter((gap) => hitsAny(gap.phrases, text));

  let verdict: Verdict = "partly";
  if (capabilities.length === 0) verdict = "no";
  else if (gaps.length === 0 && capabilities.every((capability) => capability.level === "yes")) verdict = "yes";

  const rank = (capability: Capability) => (capability.level === "yes" ? 1 : 0);
  const ordered = [...capabilities].sort((a, b) => rank(b) - rank(a));
  return {
    text,
    verdict,
    capabilities: ordered.map(({ id, name, says, proofUrl, proofQuote }) => ({ id, name, says, proofUrl, proofQuote })),
    gaps: gaps.map(({ id, name }: Gap) => ({ id, name })),
  };
}

export function scorePost(
  post: string,
  sheet: Sheet,
  hints: { title?: string; company?: string } = {},
): ScoreResult {
  const read = readPost(post, hints);
  const duties = (read.duties.length > 0 ? read.duties : post.split(/\n+/).map((line) => line.trim()).filter((line) => line.split(" ").length >= 4).slice(0, 12)).map(
    (duty) => matchDuty(duty, sheet),
  );
  const counts = { yes: 0, partly: 0, no: 0 };
  for (const duty of duties) counts[duty.verdict] += 1;
  const points = counts.yes + counts.partly / 2;
  const score = duties.length ? Math.round((points / duties.length) * 100) : 0;
  const keep = duties.length >= 2 && counts.yes >= 1 && score >= 40;
  const reason = keep
    ? `Keep: ${counts.yes} duties fully covered, ${counts.partly} partly, score ${score}.`
    : `Drop: score ${score} with ${counts.yes} full matches across ${duties.length} duties.`;
  return { title: read.title, company: read.company, city: read.city, duties, counts, score, keep, reason };
}

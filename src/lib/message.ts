import type { Offer, ScoreResult } from "./types";

function quote(text: string): string {
  const line = text.replace(/^[^:]{3,40}:\s+/, "").replace(/[\s.;,:]+$/, "");
  if (line.length <= 95) return line;
  const start = line.slice(0, 95);
  const stop = Math.max(start.lastIndexOf(", "), start.lastIndexOf(" and "));
  return stop >= 25 ? start.slice(0, stop) : `${start.slice(0, start.lastIndexOf(" "))}...`;
}

export function ownWords(result: ScoreResult, most = 2): string[] {
  return result.duties
    .filter((duty) => duty.verdict === "yes")
    .map((duty) => quote(duty.text))
    .filter((line) => line.length >= 18)
    .slice(0, most);
}

/** First message in the company's own words. A person edits it before sending. */
export function firstMessage(offer: Offer, company: string, result: ScoreResult): string {
  const words = ownWords(result);
  const asks =
    words.length > 0
      ? `Your post asks for work that ${offer.company.replace(" (sample)", "")} already covers:\n${words.map((line) => `- "${line}"`).join("\n")}`
      : `${offer.company.replace(" (sample)", "")} covers a good part of the finance-ops work in your post.`;
  const rest =
    result.counts.no > 0
      ? ` The rest of the role stays with your new hire.`
      : ` Your new hire still owns the judgement calls.`;

  return [
    "Hi,",
    `I saw that ${company} is hiring for ${result.title}.`,
    asks,
    `${offer.sells}${rest}`,
    `If it helps, I can show this against your post. ${offer.site}`,
  ].join("\n\n");
}

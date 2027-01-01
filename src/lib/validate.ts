import { containsQuote } from "./text";
import type { DutyMatch, TargetStatus } from "./types";
import { STATUSES } from "./types";

export function assertEvidenceInPost(jobPost: string, evidenceQuote: string) {
  if (!containsQuote(jobPost, evidenceQuote)) {
    throw new Error("The evidence quote is not in the saved job-post text.");
  }
}

export function assertYesDutiesInPost(jobPost: string, matches: DutyMatch[]) {
  for (const match of matches) {
    if (match.verdict === "yes" && !containsQuote(jobPost, match.text)) {
      throw new Error(`A Yes match quotes a duty that is not in the post: "${match.text}"`);
    }
  }
}

export function assertStatus(status: string): asserts status is TargetStatus {
  if (!STATUSES.includes(status as TargetStatus)) {
    throw new Error(`Status must be one of: ${STATUSES.join(", ")}.`);
  }
}

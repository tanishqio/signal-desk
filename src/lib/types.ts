export type Verdict = "yes" | "partly" | "no";
export type TargetStatus = "new" | "edited" | "sent" | "replied" | "dropped";
export type WorkspaceKind = "demo" | "sample" | "custom";

export interface Capability {
  id: string;
  name: string;
  says: string;
  level: "yes" | "partly";
  phrases: string[];
  proofUrl?: string;
  proofQuote?: string;
}

export interface Gap {
  id: string;
  name: string;
  phrases: string[];
}

export interface Sheet {
  ignore: string[];
  capabilities: Capability[];
  gaps: Gap[];
}

export interface Offer {
  company: string;
  oneLiner: string;
  sells: string;
  audience: string;
  site: string;
  neverSay: string;
}

export interface Workspace {
  id: string;
  slug: string;
  name: string;
  kind: WorkspaceKind;
  offer: Offer;
  sheet: Sheet;
  createdAt: string;
}

export interface DutyMatch {
  text: string;
  verdict: Verdict;
  capabilities: { id: string; name: string; says: string; proofUrl?: string; proofQuote?: string }[];
  gaps: { id: string; name: string }[];
}

export interface ScoreResult {
  title: string;
  company?: string;
  city?: string;
  duties: DutyMatch[];
  counts: Record<Verdict, number>;
  score: number;
  keep: boolean;
  reason: string;
}

export interface Target {
  id: string;
  workspaceId: string;
  company: string;
  jobTitle: string;
  jobUrl: string;
  jobPost: string;
  evidenceQuote: string;
  fitReason: string;
  dutyMatches: DutyMatch[];
  draftMessage: string;
  score: number;
  status: TargetStatus;
  notes: string;
  city: string;
  createdAt: string;
  updatedAt: string;
}

export const STATUSES: TargetStatus[] = ["new", "edited", "sent", "replied", "dropped"];

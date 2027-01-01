import { getDb, type Db } from "./db";
import { kiteledgerOffer, kiteledgerSheet } from "./kiteledger";
import { firstMessage } from "./message";
import { scorePost } from "./matcher";
import { lotusPost, narmadaPost, saffronPost } from "./posts";
import { companyKey, newId, slugify } from "./text";
import type { DutyMatch, Offer, Sheet, Target, TargetStatus, Workspace, WorkspaceKind } from "./types";
import { assertEvidenceInPost, assertStatus, assertYesDutiesInPost } from "./validate";
import { volopayOffer, volopaySheet } from "./volopay";

interface WorkspaceRow {
  id: string;
  slug: string;
  name: string;
  kind: WorkspaceKind;
  offer: Offer;
  sheet: Sheet;
  created_at: string | Date;
}

interface TargetRow {
  id: string;
  workspace_id: string;
  company: string;
  job_title: string;
  job_url: string;
  job_post: string;
  evidence_quote: string;
  fit_reason: string;
  duty_matches: DutyMatch[];
  draft_message: string;
  score: number;
  status: TargetStatus;
  notes: string;
  city: string;
  created_at: string | Date;
  updated_at: string | Date;
}

const iso = (value: string | Date) => (value instanceof Date ? value.toISOString() : String(value));

function asWorkspace(row: WorkspaceRow): Workspace {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    offer: row.offer,
    sheet: row.sheet,
    createdAt: iso(row.created_at),
  };
}

function asTarget(row: TargetRow): Target {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    company: row.company,
    jobTitle: row.job_title,
    jobUrl: row.job_url,
    jobPost: row.job_post,
    evidenceQuote: row.evidence_quote,
    fitReason: row.fit_reason,
    dutyMatches: row.duty_matches ?? [],
    draftMessage: row.draft_message,
    score: Number(row.score),
    status: row.status,
    notes: row.notes,
    city: row.city,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

async function db(): Promise<Db> {
  const ready = await getDb();
  await seedIfEmpty(ready);
  return ready;
}

let seeding: Promise<void> | null = null;

async function seedIfEmpty(ready: Db) {
  if (!seeding) seeding = seedOnce(ready).finally(() => {
    seeding = null;
  });
  await seeding;
}

async function seedOnce(ready: Db) {
  const existing = await ready.query<{ n: string | number }>("select count(*) as n from workspaces");
  if (Number(existing[0]?.n ?? 0) > 0) return;

  const volopayId = "ws_volopay";
  const kiteId = "ws_kiteledger";
  await ready.query(
    `insert into workspaces (id, slug, name, kind, offer, sheet) values
      ($1, 'volopay', 'Volopay demo', 'demo', $2::jsonb, $3::jsonb),
      ($4, 'kiteledger', 'KiteLedger sample', 'sample', $5::jsonb, $6::jsonb)
     on conflict (id) do nothing`,
    [volopayId, JSON.stringify(volopayOffer), JSON.stringify(volopaySheet), kiteId, JSON.stringify(kiteledgerOffer), JSON.stringify(kiteledgerSheet)],
  );
  await ready.query("update desk_state set current_workspace_id = coalesce(current_workspace_id, $1) where id = 1", [volopayId]);

  const seeded = await ready.query<{ n: string | number }>("select count(*) as n from targets where workspace_id = $1", [volopayId]);
  if (Number(seeded[0]?.n ?? 0) > 0) return;

  await insertSeedTarget(ready, volopayId, {
    company: "Saffron Kitchens",
    jobTitle: "Accounts Payable Executive",
    jobUrl: "https://example.com/jobs/saffron-kitchens-ap",
    jobPost: saffronPost,
    evidenceQuote: "Process vendor invoices in Tally and match them to purchase orders",
    city: "Mumbai",
  });
  await insertSeedTarget(ready, volopayId, {
    company: "Narmada Logistics",
    jobTitle: "Finance Operations Associate",
    jobUrl: "https://example.com/jobs/narmada-finance-ops",
    jobPost: narmadaPost,
    evidenceQuote: "Handle employee expense claims and reimbursements",
    city: "Bengaluru",
  });
  await insertSeedTarget(ready, volopayId, {
    company: "Lotus Clinics",
    jobTitle: "Expense Executive",
    jobUrl: "https://example.com/jobs/lotus-clinics-expense",
    jobPost: lotusPost,
    evidenceQuote: "Check employee reimbursement claims against policy",
    city: "Pune",
  });
}

async function insertSeedTarget(
  ready: Db,
  workspaceId: string,
  input: { company: string; jobTitle: string; jobUrl: string; jobPost: string; evidenceQuote: string; city: string },
) {
  const workspace = asWorkspace((await ready.query<WorkspaceRow>("select * from workspaces where id = $1", [workspaceId]))[0]!);
  const scored = scorePost(input.jobPost, workspace.sheet, { title: input.jobTitle, company: input.company });
  await ready.query(
    `insert into targets (
      id, workspace_id, company, company_key, job_title, job_url, job_post, evidence_quote, fit_reason,
      duty_matches, draft_message, score, status, notes, city
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,'new','',$13)`,
    [
      newId("tg"),
      workspaceId,
      input.company,
      companyKey(input.company),
      input.jobTitle,
      input.jobUrl,
      input.jobPost,
      input.evidenceQuote,
      scored.reason,
      JSON.stringify(scored.duties),
      firstMessage(workspace.offer, input.company, scored),
      scored.score,
      input.city,
    ],
  ).catch(() => undefined);
}

export async function listWorkspaces(): Promise<Workspace[]> {
  const ready = await db();
  const rows = await ready.query<WorkspaceRow>("select * from workspaces order by kind, name");
  return rows.map(asWorkspace);
}

export async function getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
  const ready = await db();
  const rows = await ready.query<WorkspaceRow>("select * from workspaces where slug = $1", [slug]);
  return rows[0] ? asWorkspace(rows[0]) : null;
}

export async function getWorkspaceById(id: string): Promise<Workspace | null> {
  const ready = await db();
  const rows = await ready.query<WorkspaceRow>("select * from workspaces where id = $1", [id]);
  return rows[0] ? asWorkspace(rows[0]) : null;
}

export async function currentWorkspace(): Promise<Workspace> {
  const ready = await db();
  const state = await ready.query<{ current_workspace_id: string | null }>("select current_workspace_id from desk_state where id = 1");
  const id = state[0]?.current_workspace_id;
  if (id) {
    const found = await getWorkspaceById(id);
    if (found) return found;
  }
  const fallback = await getWorkspaceBySlug("volopay");
  if (!fallback) throw new Error("No workspace is set up.");
  return fallback;
}

export async function setCurrentWorkspace(slug: string): Promise<Workspace> {
  const workspace = await getWorkspaceBySlug(slug);
  if (!workspace) throw new Error(`No workspace named ${slug}.`);
  const ready = await db();
  await ready.query("update desk_state set current_workspace_id = $1 where id = 1", [workspace.id]);
  return workspace;
}

export async function resolveWorkspace(slug?: string): Promise<Workspace> {
  if (slug?.trim()) {
    const found = await getWorkspaceBySlug(slug.trim());
    if (!found) throw new Error(`No workspace named ${slug}.`);
    return found;
  }
  return currentWorkspace();
}

export async function saveOffer(input: { workspace?: string; offer: Partial<Offer>; sheet?: Sheet }): Promise<Workspace> {
  const workspace = await resolveWorkspace(input.workspace);
  const offer = { ...workspace.offer, ...input.offer };
  const sheet = input.sheet ?? workspace.sheet;
  const ready = await db();
  await ready.query("update workspaces set offer = $2::jsonb, sheet = $3::jsonb where id = $1", [
    workspace.id,
    JSON.stringify(offer),
    JSON.stringify(sheet),
  ]);
  return (await getWorkspaceById(workspace.id))!;
}

export async function createWorkspace(input: { name: string; offer: Offer; sheet: Sheet }): Promise<Workspace> {
  const ready = await db();
  let slug = slugify(input.name);
  const taken = await ready.query("select 1 from workspaces where slug = $1", [slug]);
  if (taken.length) slug = `${slug}-${newId("w").slice(-4)}`;
  const id = newId("ws");
  await ready.query(`insert into workspaces (id, slug, name, kind, offer, sheet) values ($1,$2,$3,'custom',$4::jsonb,$5::jsonb)`, [
    id,
    slug,
    input.name,
    JSON.stringify(input.offer),
    JSON.stringify(input.sheet),
  ]);
  return (await getWorkspaceById(id))!;
}

export async function listTargets(workspaceSlug?: string): Promise<Target[]> {
  const workspace = await resolveWorkspace(workspaceSlug);
  const ready = await db();
  const rows = await ready.query<TargetRow>(
    "select * from targets where workspace_id = $1 order by score desc, updated_at desc",
    [workspace.id],
  );
  return rows.map(asTarget);
}

export async function getTarget(id: string): Promise<Target | null> {
  const ready = await db();
  const rows = await ready.query<TargetRow>("select * from targets where id = $1", [id]);
  return rows[0] ? asTarget(rows[0]) : null;
}

export async function addTarget(input: {
  workspace?: string;
  company: string;
  jobTitle: string;
  jobUrl?: string;
  jobPost: string;
  evidenceQuote: string;
  fitReason?: string;
  dutyMatches?: DutyMatch[];
  draftMessage?: string;
  score?: number;
  city?: string;
}): Promise<Target> {
  const workspace = await resolveWorkspace(input.workspace);
  const jobPost = input.jobPost.trim();
  if (jobPost.length < 40) throw new Error("Paste the job post. A title alone is not enough.");
  assertEvidenceInPost(jobPost, input.evidenceQuote);

  const scored = scorePost(jobPost, workspace.sheet, { title: input.jobTitle, company: input.company });
  const dutyMatches = input.dutyMatches?.length ? input.dutyMatches : scored.duties;
  assertYesDutiesInPost(jobPost, dutyMatches);

  const jobUrl = (input.jobUrl ?? "").trim();
  const ready = await db();
  const dup = await ready.query<TargetRow>(
    "select * from targets where workspace_id = $1 and company_key = $2 and job_url = $3 and job_title = $4",
    [workspace.id, companyKey(input.company), jobUrl, input.jobTitle.trim()],
  );
  if (dup[0]) throw new Error(`Already on the desk: ${input.company} / ${input.jobTitle}.`);

  const id = newId("tg");
  const draft = input.draftMessage?.trim() || firstMessage(workspace.offer, input.company, scored);
  const score = typeof input.score === "number" ? Math.round(input.score) : scored.score;
  await ready.query(
    `insert into targets (
      id, workspace_id, company, company_key, job_title, job_url, job_post, evidence_quote, fit_reason,
      duty_matches, draft_message, score, status, notes, city
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,'new','',$13)`,
    [
      id,
      workspace.id,
      input.company.trim(),
      companyKey(input.company),
      input.jobTitle.trim(),
      jobUrl,
      jobPost,
      input.evidenceQuote.trim(),
      (input.fitReason ?? scored.reason).trim(),
      JSON.stringify(dutyMatches),
      draft,
      score,
      (input.city ?? scored.city ?? "").trim(),
    ],
  );
  return (await getTarget(id))!;
}

export async function updateMessage(id: string, draftMessage: string): Promise<Target> {
  const target = await getTarget(id);
  if (!target) throw new Error("That target is not on the desk.");
  const ready = await db();
  const status = target.status === "new" ? "edited" : target.status;
  await ready.query("update targets set draft_message = $2, status = $3, updated_at = now() where id = $1", [
    id,
    draftMessage.trim(),
    status,
  ]);
  return (await getTarget(id))!;
}

export async function setStatus(id: string, status: string): Promise<Target> {
  assertStatus(status);
  const target = await getTarget(id);
  if (!target) throw new Error("That target is not on the desk.");
  const ready = await db();
  await ready.query("update targets set status = $2, updated_at = now() where id = $1", [id, status]);
  return (await getTarget(id))!;
}

export async function updateNotes(id: string, notes: string): Promise<Target> {
  const target = await getTarget(id);
  if (!target) throw new Error("That target is not on the desk.");
  const ready = await db();
  await ready.query("update targets set notes = $2, updated_at = now() where id = $1", [id, notes]);
  return (await getTarget(id))!;
}

export async function scoreForWorkspace(post: string, workspaceSlug?: string, hints?: { title?: string; company?: string }) {
  const workspace = await resolveWorkspace(workspaceSlug);
  return { workspace: workspace.slug, ...scorePost(post, workspace.sheet, hints) };
}

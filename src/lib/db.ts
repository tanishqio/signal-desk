import { mkdirSync } from "node:fs";
import path from "node:path";

export interface Db {
  query<Row>(sql: string, values?: unknown[]): Promise<Row[]>;
  close(): Promise<void>;
}

const SCHEMA = [
  `create table if not exists workspaces (
    id text primary key,
    slug text not null unique,
    name text not null,
    kind text not null check (kind in ('demo', 'sample', 'custom')),
    offer jsonb not null,
    sheet jsonb not null,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists targets (
    id text primary key,
    workspace_id text not null references workspaces (id) on delete cascade,
    company text not null,
    company_key text not null,
    job_title text not null,
    job_url text not null default '',
    job_post text not null,
    evidence_quote text not null,
    fit_reason text not null default '',
    duty_matches jsonb not null default '[]',
    draft_message text not null default '',
    score integer not null default 0,
    status text not null default 'new' check (status in ('new', 'edited', 'sent', 'replied', 'dropped')),
    notes text not null default '',
    city text not null default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  "create index if not exists targets_workspace on targets (workspace_id)",
  "create unique index if not exists targets_dedupe on targets (workspace_id, company_key, job_url, job_title)",
  `create table if not exists desk_state (
    id integer primary key check (id = 1),
    current_workspace_id text
  )`,
];

async function setUp(db: Db): Promise<Db> {
  for (const statement of SCHEMA) await db.query(statement);
  await db.query("insert into desk_state (id, current_workspace_id) values (1, null) on conflict (id) do nothing");
  return db;
}

async function openServer(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 3 });
  return setUp({
    query: async <Row>(sql: string, values?: unknown[]) => (await pool.query(sql, values)).rows as Row[],
    close: () => pool.end(),
  });
}

async function openLocal(folder?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (folder) mkdirSync(folder, { recursive: true });
  const lite = await PGlite.create(folder ? path.join(folder, "pg") : undefined);
  return setUp({
    query: async <Row>(sql: string, values?: unknown[]) => (await lite.query<Row>(sql, values as never[])).rows,
    close: () => lite.close(),
  });
}

const store = globalThis as { signalDeskDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!store.signalDeskDb) {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.VERCEL) throw new Error("Set DATABASE_URL on the hosted site.");
    store.signalDeskDb = url ? openServer(url) : openLocal(process.env.VITEST ? undefined : path.resolve(".data"));
    store.signalDeskDb.catch(() => {
      store.signalDeskDb = undefined;
    });
  }
  return store.signalDeskDb;
}

export async function openMemoryDb(): Promise<Db> {
  return openLocal();
}

import {
  addTarget,
  currentWorkspace,
  listTargets,
  resolveWorkspace,
  saveOffer,
  scoreForWorkspace,
  setStatus,
  updateMessage,
} from "./store";
import type { DutyMatch, Offer, Sheet } from "./types";

export const PROTOCOL_VERSION = "2025-03-26";

export const TOOLS = [
  {
    name: "get_workspace",
    description: "Read the current Signal Desk workspace: offer, capability sheet, and slug. Call this before scoring or saving targets.",
    inputSchema: {
      type: "object",
      properties: { workspace: { type: "string", description: "Workspace slug. Defaults to the desk's current workspace." } },
    },
  },
  {
    name: "save_offer",
    description: "Save or update the company offer. Optionally replace the capability sheet.",
    inputSchema: {
      type: "object",
      properties: {
        workspace: { type: "string" },
        company: { type: "string" },
        oneLiner: { type: "string" },
        sells: { type: "string" },
        audience: { type: "string" },
        site: { type: "string" },
        neverSay: { type: "string" },
        sheet: { type: "object", description: "Optional capability sheet with ignore, capabilities and gaps." },
      },
    },
  },
  {
    name: "add_target",
    description:
      "Save a ranked target. The evidence quote must appear in the job post. A Yes duty must appear in the post. The same company and job link are not saved twice.",
    inputSchema: {
      type: "object",
      required: ["company", "jobTitle", "jobPost", "evidenceQuote"],
      properties: {
        workspace: { type: "string" },
        company: { type: "string" },
        jobTitle: { type: "string" },
        jobUrl: { type: "string" },
        jobPost: { type: "string" },
        evidenceQuote: { type: "string" },
        fitReason: { type: "string" },
        dutyMatches: { type: "array" },
        draftMessage: { type: "string" },
        score: { type: "number" },
        city: { type: "string" },
      },
    },
  },
  {
    name: "list_targets",
    description: "List targets already on the desk so you do not save a duplicate.",
    inputSchema: {
      type: "object",
      properties: { workspace: { type: "string" } },
    },
  },
  {
    name: "update_message",
    description: "Replace the draft first message on a target.",
    inputSchema: {
      type: "object",
      required: ["id", "draftMessage"],
      properties: { id: { type: "string" }, draftMessage: { type: "string" } },
    },
  },
  {
    name: "set_status",
    description: "Set status to new, edited, sent, replied or dropped.",
    inputSchema: {
      type: "object",
      required: ["id", "status"],
      properties: { id: { type: "string" }, status: { type: "string" } },
    },
  },
  {
    name: "score_post",
    description: "Score a pasted job post against the workspace capability sheet with deterministic rules. No model is called.",
    inputSchema: {
      type: "object",
      required: ["jobPost"],
      properties: {
        workspace: { type: "string" },
        jobPost: { type: "string" },
        jobTitle: { type: "string" },
        company: { type: "string" },
      },
    },
  },
] as const;

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

function ok(id: Rpc["id"], result: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function fail(id: Rpc["id"], code: number, message: string) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function textResult(value: unknown, isError = false) {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }], isError };
}

async function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "get_workspace": {
      const workspace = await resolveWorkspace(typeof args.workspace === "string" ? args.workspace : undefined);
      return textResult({
        slug: workspace.slug,
        name: workspace.name,
        kind: workspace.kind,
        offer: workspace.offer,
        sheet: workspace.sheet,
      });
    }
    case "save_offer": {
      const offer: Partial<Offer> = {};
      for (const key of ["company", "oneLiner", "sells", "audience", "site", "neverSay"] as const) {
        if (typeof args[key] === "string") offer[key] = args[key] as string;
      }
      const workspace = await saveOffer({
        workspace: typeof args.workspace === "string" ? args.workspace : undefined,
        offer,
        sheet: args.sheet && typeof args.sheet === "object" ? (args.sheet as Sheet) : undefined,
      });
      return textResult({ saved: true, slug: workspace.slug, offer: workspace.offer });
    }
    case "add_target": {
      const target = await addTarget({
        workspace: typeof args.workspace === "string" ? args.workspace : undefined,
        company: String(args.company ?? ""),
        jobTitle: String(args.jobTitle ?? ""),
        jobUrl: typeof args.jobUrl === "string" ? args.jobUrl : "",
        jobPost: String(args.jobPost ?? ""),
        evidenceQuote: String(args.evidenceQuote ?? ""),
        fitReason: typeof args.fitReason === "string" ? args.fitReason : undefined,
        dutyMatches: Array.isArray(args.dutyMatches) ? (args.dutyMatches as DutyMatch[]) : undefined,
        draftMessage: typeof args.draftMessage === "string" ? args.draftMessage : undefined,
        score: typeof args.score === "number" ? args.score : undefined,
        city: typeof args.city === "string" ? args.city : undefined,
      });
      return textResult({
        saved: true,
        id: target.id,
        company: target.company,
        jobTitle: target.jobTitle,
        score: target.score,
        status: target.status,
      });
    }
    case "list_targets": {
      const targets = await listTargets(typeof args.workspace === "string" ? args.workspace : undefined);
      return textResult(
        targets.map((target) => ({
          id: target.id,
          company: target.company,
          jobTitle: target.jobTitle,
          jobUrl: target.jobUrl,
          score: target.score,
          status: target.status,
        })),
      );
    }
    case "update_message": {
      const target = await updateMessage(String(args.id ?? ""), String(args.draftMessage ?? ""));
      return textResult({ id: target.id, status: target.status, draftMessage: target.draftMessage });
    }
    case "set_status": {
      const target = await setStatus(String(args.id ?? ""), String(args.status ?? ""));
      return textResult({ id: target.id, status: target.status });
    }
    case "score_post": {
      const scored = await scoreForWorkspace(String(args.jobPost ?? ""), typeof args.workspace === "string" ? args.workspace : undefined, {
        title: typeof args.jobTitle === "string" ? args.jobTitle : undefined,
        company: typeof args.company === "string" ? args.company : undefined,
      });
      return textResult(scored);
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function handleRpc(message: Rpc) {
  const method = message.method ?? "";
  if (method === "initialize") {
    return ok(message.id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "signal-desk", version: "1.0.0" },
      instructions:
        "Signal Desk keeps a ranked target list. Read the workspace, score each job post, then save targets with an evidence quote from the post. A person edits the first message on the desk. Never say a company should not hire.",
    });
  }
  if (method === "notifications/initialized" || method === "initialized") return null;
  if (method === "ping") return ok(message.id, {});
  if (method === "tools/list") return ok(message.id, { tools: TOOLS });
  if (method === "tools/call") {
    const params = message.params ?? {};
    const name = String(params.name ?? "");
    const args = (params.arguments ?? {}) as Record<string, unknown>;
    try {
      return ok(message.id, await callTool(name, args));
    } catch (error) {
      const text = error instanceof Error ? error.message : "The tool failed.";
      return ok(message.id, textResult(text, true));
    }
  }
  if (method === "resources/list") return ok(message.id, { resources: [] });
  if (method === "prompts/list") return ok(message.id, { prompts: [] });
  if (!method) return fail(message.id, -32600, "Invalid request.");
  return fail(message.id, -32601, `Method not found: ${method}`);
}

export async function handleMcpBody(body: unknown) {
  if (Array.isArray(body)) {
    const replies = [];
    for (const item of body) {
      const reply = await handleRpc(item as Rpc);
      if (reply) replies.push(reply);
    }
    return replies;
  }
  return handleRpc(body as Rpc);
}

export async function workspaceHint() {
  const workspace = await currentWorkspace();
  return workspace.slug;
}

import { mcpAuthorized } from "@/lib/auth";
import { handleMcpBody } from "@/lib/mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cors(headers: Headers) {
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Accept, Mcp-Session-Id, MCP-Protocol-Version, x-api-key, x-auth-token",
  );
  headers.set("Access-Control-Expose-Headers", "Mcp-Session-Id");
}

function unauthorized() {
  const headers = new Headers({ "Content-Type": "application/json" });
  cors(headers);
  headers.set("WWW-Authenticate", 'Bearer realm="Signal Desk"');
  return new Response(JSON.stringify({ error: "Missing or wrong access key. Send Authorization: Bearer <key> or x-api-key." }), {
    status: 401,
    headers,
  });
}

export async function OPTIONS() {
  const headers = new Headers();
  cors(headers);
  return new Response(null, { status: 204, headers });
}

export async function GET(request: Request) {
  if (!mcpAuthorized(request)) return unauthorized();
  const headers = new Headers({ "Content-Type": "application/json" });
  cors(headers);
  return new Response(JSON.stringify({ name: "signal-desk", transport: "streamable-http", tools: 7 }), { headers });
}

export async function POST(request: Request) {
  if (!mcpAuthorized(request)) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const headers = new Headers({ "Content-Type": "application/json" });
    cors(headers);
    return new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32700, message: "Parse error" }, id: null }), {
      status: 400,
      headers,
    });
  }

  const reply = await handleMcpBody(body);
  const headers = new Headers();
  cors(headers);
  const session = request.headers.get("mcp-session-id") || crypto.randomUUID();
  headers.set("Mcp-Session-Id", session);

  if (reply === null || (Array.isArray(reply) && reply.length === 0)) {
    return new Response(null, { status: 202, headers });
  }

  headers.set("Content-Type", "application/json");
  return new Response(JSON.stringify(reply), { status: 200, headers });
}

export async function DELETE() {
  const headers = new Headers();
  cors(headers);
  return new Response(null, { status: 204, headers });
}

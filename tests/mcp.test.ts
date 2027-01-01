import { describe, expect, it } from "vitest";
import { handleRpc } from "@/lib/mcp";
import { saffronPost } from "@/lib/posts";

describe("MCP tools", () => {
  it("lists the required tools", async () => {
    const reply = await handleRpc({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    const names = ((reply as { result: { tools: { name: string }[] } }).result.tools ?? []).map((tool) => tool.name);
    expect(names).toEqual([
      "get_workspace",
      "save_offer",
      "add_target",
      "list_targets",
      "update_message",
      "set_status",
      "score_post",
    ]);
  });

  it("scores a post with rules only", async () => {
    const reply = await handleRpc({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "score_post", arguments: { jobPost: saffronPost, workspace: "volopay" } },
    });
    const text = (reply as { result: { content: { text: string }[] } }).result.content[0]?.text ?? "";
    const scored = JSON.parse(text) as { keep: boolean; score: number };
    expect(scored.keep).toBe(true);
    expect(scored.score).toBeGreaterThan(0);
  });

  it("rejects an evidence quote that is not in the post", async () => {
    const reply = await handleRpc({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "add_target",
        arguments: {
          workspace: "volopay",
          company: "Quote Fail Ltd",
          jobTitle: "Accounts Payable Executive",
          jobUrl: "https://example.com/jobs/quote-fail",
          jobPost: saffronPost,
          evidenceQuote: "This quote is not in the post at all",
        },
      },
    });
    const result = (reply as { result: { isError?: boolean; content: { text: string }[] } }).result;
    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toMatch(/evidence quote/);
  });
});

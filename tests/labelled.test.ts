import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scorePost } from "@/lib/matcher";
import { kiteledgerSheet } from "@/lib/kiteledger";
import { volopaySheet } from "@/lib/volopay";

interface Labelled {
  id: string;
  workspace: "volopay" | "kiteledger";
  keep: boolean;
  post: string;
}

const posts = JSON.parse(readFileSync(path.resolve("data/labelled-posts.json"), "utf8")) as Labelled[];

describe("labelled keep/drop set", () => {
  it("matches the marked decisions", () => {
    const misses: string[] = [];
    for (const item of posts) {
      const sheet = item.workspace === "kiteledger" ? kiteledgerSheet : volopaySheet;
      const result = scorePost(item.post, sheet);
      if (result.keep !== item.keep) {
        misses.push(`${item.id}: expected ${item.keep ? "keep" : "drop"}, got ${result.keep ? "keep" : "drop"} (score ${result.score})`);
      }
    }
    expect(misses, misses.join("\n")).toEqual([]);
  });

  it("reports the measured accuracy", () => {
    let same = 0;
    for (const item of posts) {
      const sheet = item.workspace === "kiteledger" ? kiteledgerSheet : volopaySheet;
      if (scorePost(item.post, sheet).keep === item.keep) same += 1;
    }
    expect(same).toBe(posts.length);
    expect(posts.length).toBeGreaterThanOrEqual(8);
  });
});

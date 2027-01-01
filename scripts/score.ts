import { readFileSync } from "node:fs";
import path from "node:path";
import { scorePost } from "../src/lib/matcher";
import { kiteledgerSheet } from "../src/lib/kiteledger";
import { volopaySheet } from "../src/lib/volopay";

interface Labelled {
  id: string;
  workspace: "volopay" | "kiteledger";
  keep: boolean;
  post: string;
}

const posts = JSON.parse(readFileSync(path.resolve("data/labelled-posts.json"), "utf8")) as Labelled[];
let same = 0;
for (const item of posts) {
  const sheet = item.workspace === "kiteledger" ? kiteledgerSheet : volopaySheet;
  const result = scorePost(item.post, sheet);
  const ok = result.keep === item.keep;
  if (ok) same += 1;
  console.log(`${ok ? "ok " : "MISS"} ${item.id} expected=${item.keep ? "keep" : "drop"} got=${result.keep ? "keep" : "drop"} score=${result.score} yes=${result.counts.yes}`);
}
console.log(`Measured: ${same} of ${posts.length} (${Math.round((same / posts.length) * 100)}%)`);

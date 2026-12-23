// Boost X daily entry, round boost-x-daily-20261222-2000.
// Copies POSTS.json (the four X post addresses for this round) to the
// output directory the harness provides, validating the list first.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

function postList(value: unknown): string[] {
  if (typeof value !== "object" || value === null) return [];
  const posts = (value as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) return [];
  return posts.filter((p): p is string => typeof p === "string");
}

const posts = postList(parsed);
if (posts.length === 0 || posts.length > 4) {
  throw new Error(`expected 1-4 post addresses, got ${posts.length}`);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const post of posts) {
  const match = pattern.exec(post.trim());
  if (!match) throw new Error(`not an X post address: ${post}`);
  handles.add(match[2].toLowerCase());
  if (ids.has(match[3])) throw new Error(`duplicate post id: ${match[3]}`);
  ids.add(match[3]);
}
if (handles.size !== 1) {
  throw new Error(`posts must share one account, saw ${[...handles].join(", ")}`);
}

// Keep the submitted order: it is the order the posts were made in.
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`wrote ${posts.length} post address(es) for @${[...handles][0]}`);

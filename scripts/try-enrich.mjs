// Live check of description quality: describes a random sample from a Chrome bookmarks export
// with the extension's own prompt and parser, prints the results and cost, then runs searches.
// Usage: node scripts/try-enrich.mjs <bookmarks.html> [--sample 20] [--model id] [--query "vector db"]...
// Reads OPENROUTER_API_KEY from .env. Writes nothing.
import fs from "node:fs";
import { parseArgs } from "node:util";
import { decode, extractPage } from "../lib/extract.js";
import { buildMessages, parseReply } from "../lib/enrich.js";
import { search } from "../lib/search.js";
import { DEFAULT_SETTINGS } from "../lib/store.js";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    sample: { type: "string", default: "20" },
    model: { type: "string", default: DEFAULT_SETTINGS.model },
    query: { type: "string", multiple: true, default: ["vector db", "scrape a website", "send transactional email"] },
  },
});
if (!positionals[0]) {
  console.error('Usage: node scripts/try-enrich.mjs <bookmarks.html> [--sample 20] [--model id] [--query "..."]');
  process.exit(1);
}

const env = fs.existsSync(new URL("../.env", import.meta.url)) ? fs.readFileSync(new URL("../.env", import.meta.url), "utf8") : "";
const key = env.match(/^OPENROUTER_API_KEY=(.*)$/m)?.[1].trim();
if (!key) {
  console.error("Set OPENROUTER_API_KEY in .env (see .env.example).");
  process.exit(1);
}

// Chrome's export format: nested <DL> lists of <H3> folders and <A> links.
function parseExport(html) {
  const items = [];
  const path = [];
  let pending = null;
  for (const m of html.matchAll(/<H3[^>]*>(.*?)<\/H3>|<A ([^>]*)>(.*?)<\/A>|<DL>|<\/DL>/gis)) {
    const tag = m[0].toUpperCase();
    if (tag === "<DL>") { path.push(pending); pending = null; }
    else if (tag === "</DL>") path.pop();
    else if (m[1] != null) pending = decode(m[1]).trim();
    else {
      const url = decode(m[2].match(/HREF="([^"]*)"/i)?.[1] || "");
      if (!/^https?:\/\//i.test(url)) continue;
      items.push({ url, title: decode(m[3]).trim() || url, path: path.filter(Boolean),
                   domain: new URL(url).hostname.replace(/^www\./, ""), description: "", tags: [], uses: [] });
    }
  }
  return items;
}

async function fetchPage(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok || !/html/i.test(res.headers.get("content-type") || "")) return null;
    return extractPage((await res.text()).slice(0, 300_000));
  } catch {
    return null;
  }
}

const items = parseExport(fs.readFileSync(positionals[0], "utf8"));
const sample = [...items].sort(() => Math.random() - 0.5).slice(0, Number(opt.sample));
console.log(`${items.length} bookmarks, describing ${sample.length} with ${opt.model}\n`);

let cost = 0;
const t0 = Date.now();
for (let i = 0; i < sample.length; i += 10) {
  const batch = sample.slice(i, i + 10);
  const pages = await Promise.all(batch.map((b) => fetchPage(b.url)));
  const req = batch.map((b, j) => ({ id: String(j + 1), url: b.url, title: b.title, path: b.path, page: pages[j] }));
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Title": "Bookmark Spotlight" },
    body: JSON.stringify({ model: opt.model, messages: buildMessages(req), response_format: { type: "json_object" },
                           temperature: 0.2, usage: { include: true } }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    console.error(`OpenRouter error (HTTP ${res.status}): ${data.error?.message || "unknown"}`);
    process.exit(1);
  }
  cost += data.usage?.cost || 0;
  const { results, missing } = parseReply(data.choices?.[0]?.message?.content, req.map((r) => r.id));
  req.forEach((r, j) => Object.assign(batch[j], results[r.id]));
  for (const b of batch) {
    console.log(`${b.title}  (${b.path.join(" / ")})`);
    console.log(b.description ? `  ${b.description}\n  tags: ${b.tags.join(", ")}\n  uses: ${b.uses.join(" | ")}` : "  (missing from reply)");
  }
  if (missing.length) console.log(`  ${missing.length} missing from this batch`);
}
console.log(`\n${((Date.now() - t0) / 1000).toFixed(1)}s, cost $${cost.toFixed(5)}`);

for (const q of opt.query) {
  console.log(`\n"${q}": ${search(items, q).slice(0, 8).map((r) => r.title).join(", ") || "(none)"}`);
}

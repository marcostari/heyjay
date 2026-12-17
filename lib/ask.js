import { parseJson } from "./enrich.js";

const HEAD = `You help a developer find tools and resources in their bookmarks.
Below is their bookmark catalog, one per line: id, title, domain, folder, description, tags (tab separated).
Reply with JSON only: `;
const ANSWER = `- answer: one or two plain sentences answering the question. No markdown, no citations.
- matches: at most 8 bookmarks from the catalog that directly help with the question, best first, using their id. Only genuinely relevant ones; may be empty. reason: at most 100 characters saying why it fits.
`;
const SUGGEST = `- suggestions: at most 5 sites or tools that are NOT in the bookmarks, informed by the web search results. Each is a different product or project, not a page or feature of a bookmarked one. url is its homepage. reason: at most 100 characters.
`;
const TAIL = `Plain text everywhere, no markdown links.

Bookmarks:
`;

// items: index items {url, title, domain, path[], description, tags[]}; web adds the suggestions.
export function buildAskMessages(items, question, web) {
  const system = web
    ? HEAD + `{"answer":"...","matches":[{"id":"...","reason":"..."}],"suggestions":[{"name":"...","url":"...","reason":"..."}]}\n` + ANSWER + SUGGEST + TAIL
    : HEAD + `{"answer":"...","matches":[{"id":"...","reason":"..."}]}\n` + ANSWER + TAIL;
  const catalog = items
    .map((b, i) => [i + 1, b.title, b.domain, b.path.join(" / "), b.description, b.tags.join(", ")].join("\t"))
    .join("\n");
  return [
    { role: "system", content: system + catalog },
    { role: "user", content: question },
  ];
}

function clean(v, max) {
  if (typeof v !== "string") return "";
  return v
    .replace(/\s*\(\s*\[[^\]]*\]\([^)]*\)\s*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .trim()
    .slice(0, max);
}

// Identifies a page by domain and path, so www., trailing slashes, queries and fragments don't matter.
function pageKey(u) {
  return u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "");
}

// Returns {answer, matches: [{index, reason}], suggestions: [{name, url, domain, reason}]}.
// A suggestion is dropped when its page is bookmarked, or when it is a homepage on a bookmarked domain.
export function parseAskReply(text, count, bookmarkedUrls) {
  const bookmarked = new Set();
  for (const url of bookmarkedUrls) {
    try {
      const u = new URL(url);
      bookmarked.add(pageKey(u)).add(u.hostname.replace(/^www\./, ""));
    } catch {}
  }
  const obj = parseJson(String(text ?? "")) || {};

  const matches = [];
  const seenIds = new Set();
  for (const m of Array.isArray(obj.matches) ? obj.matches : []) {
    const id = String(m?.id);
    if (!/^\d+$/.test(id)) continue;
    const n = Number(id);
    if (n < 1 || n > count || seenIds.has(n)) continue;
    seenIds.add(n);
    matches.push({ index: n - 1, reason: clean(m.reason, 120) });
    if (matches.length === 8) break;
  }

  const suggestions = [];
  const seen = new Set();
  for (const s of Array.isArray(obj.suggestions) ? obj.suggestions : []) {
    let u;
    try { u = new URL(s?.url); } catch { continue; }
    if (u.protocol !== "http:" && u.protocol !== "https:") continue;
    const domain = u.hostname.replace(/^www\./, "");
    const name = clean(s.name, 60);
    const key = pageKey(u);
    if (!name || bookmarked.has(key) || seen.has(key)) continue;
    seen.add(key);
    suggestions.push({ name, url: u.href, domain, reason: clean(s.reason, 120) });
    if (suggestions.length === 5) break;
  }

  return { answer: clean(obj.answer, 400), matches, suggestions };
}

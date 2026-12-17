// Pure: prompt building and reply parsing/validation.
// Shared with the add-bookmark prompt (lib/file.js).
export const RULES = `- "description": one plain sentence saying what it is, at most 140 characters, no marketing language.
- "tags": 4 to 8 lowercase keywords, including the category and common synonyms or abbreviations (e.g. "vector db", "vector database").
- "uses": 2 to 5 short task phrases a developer would type when looking for it (e.g. "scrape a website", "send transactional email").
For a login, sign-up, dashboard or app URL of a product or service, describe the product itself (what it is and what you would use it for), not the login page.
Only articles, guides, docs pages, repositories and specific sites the user manages (e.g. a client's WordPress admin) are described as that specific page.`;

const SYSTEM = `You catalogue bookmarks so a developer can find them later by searching.
For every item return:
${RULES}
The folder is a hint about context. Do not copy folder names or generic words (tools, infra, knowledge, resources) into tags unless they genuinely describe the item.
Reply with JSON only: {"items":[{"id":"...","description":"...","tags":[...],"uses":[...]}]} with one entry per input item, using the same id.`;

const strs = { type: "array", items: { type: "string" } };
export const SCHEMA = {
  name: "descriptions",
  schema: {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: { id: { type: "string" }, description: { type: "string" }, tags: strs, uses: strs },
          required: ["id", "description", "tags", "uses"],
          additionalProperties: false,
        },
      },
    },
    required: ["items"],
    additionalProperties: false,
  },
};

// items: [{id, url, title, path[], page: {description, headings[], text} | null}]
export function buildMessages(items) {
  const input = items.map((i) => ({
    id: i.id,
    url: i.url,
    title: i.title,
    folder: i.path.join(" / "),
    ...(i.page && {
      page_title: i.page.title,
      page_description: i.page.description,
      headings: i.page.headings,
      text: i.page.text,
    }),
  }));
  return [
    { role: "system", content: SYSTEM },
    { role: "user", content: JSON.stringify({ items: input }) },
  ];
}

export function parseJson(text) {
  try { return JSON.parse(text); } catch {}
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} }
  return null;
}

function list(v, max, maxLen, lower) {
  if (!Array.isArray(v)) return [];
  const seen = new Set();
  for (const x of v) {
    if (typeof x !== "string") continue;
    let s = x.trim().slice(0, maxLen);
    if (lower) s = s.toLowerCase();
    if (s) seen.add(s);
  }
  return [...seen].slice(0, max);
}

// Validates and clamps one model-written {description, tags, uses}; null without a description.
export function cleanEnrichment(it) {
  const description = typeof it?.description === "string" ? it.description.trim().slice(0, 140) : "";
  if (!description) return null;
  return { description, tags: list(it.tags, 8, 40, true), uses: list(it.uses, 5, 60, false) };
}

// Returns {results: {id: {description, tags, uses}}, missing: [id]} for the requested ids.
export function parseReply(text, ids) {
  const obj = parseJson(String(text ?? ""));
  const arr = Array.isArray(obj) ? obj : Array.isArray(obj?.items) ? obj.items : [];
  const results = {};
  for (const it of arr) {
    const id = String(it?.id);
    if (!ids.includes(id) || id in results) continue;
    const clean = cleanEnrichment(it);
    if (clean) results[id] = clean;
  }
  return { results, missing: ids.filter((id) => !(id in results)) };
}

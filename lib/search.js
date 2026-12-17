// Pure ranking. items: [{url, title, domain, path[], description, tags[], uses[], dateAdded, opens?: {count, last}}]
const W = { title: 10, domain: 8, tags: 7, uses: 6, path: 4, description: 3 };
const DAY = 864e5;

const STOP = new Set("a an the to for of in on with and or my i me how what need want find tool tools app".split(" "));
const words = (s) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// light stemming: scrape/scraping/scraper/scraped/scrapes -> scrap
function stem(w) {
  for (const suf of ["ing", "ers", "er", "ed", "es", "s", "e"]) {
    if (w.endsWith(suf) && w.length - suf.length >= 4) return w.slice(0, -suf.length);
  }
  return w;
}

// Lowercased fields and their stemmed words, computed once per item object and reused across keystrokes.
const cache = new WeakMap();
function prepare(item) {
  let p = cache.get(item);
  if (p) return p;
  const f = {
    title: [item.title],
    tags: item.tags || [],
    uses: item.uses || [],
    path: [(item.path || []).join(" / ")],
    description: [item.description || ""],
  };
  const stems = {};
  for (const k in f) {
    f[k] = f[k].map((s) => s.toLowerCase());
    stems[k] = f[k].flatMap((s) => words(s).map(stem));
  }
  p = { stems, domain: item.domain.toLowerCase(), phraseIn: [...f.title, ...f.tags, ...f.uses] };
  cache.set(item, p);
  return p;
}

// Prepares every item ahead of the first search, e.g. while the panel opens.
export function warm(items) {
  for (const item of items) prepare(item);
}

function score(item, tokens, phrase, now) {
  const { stems, domain, phraseIn } = prepare(item);

  let n = 0;
  let total = 0;
  for (const tok of tokens) {
    const st = stem(tok);
    let best = domain.includes(tok) ? W.domain : 0;
    for (const k in stems) {
      if (W[k] > best && stems[k].some((w) => w.startsWith(st))) best = W[k];
    }
    if (best) { n++; total += best; }
  }
  if (!n) return { n, s: 0 };
  if (phraseIn.some((s) => s.includes(phrase))) total += 5;

  const o = item.opens;
  if (o) total += Math.min(Math.log2(1 + o.count), 4) + (now - o.last < 14 * DAY ? 1 : 0);
  return { n, s: total };
}

const view = ({ url, title, domain, path, description, tags }) => ({ url, title, domain, path, description, tags });

export function search(items, query, { limit = 30, now = Date.now() } = {}) {
  const all = words(query);
  const tokens = all.filter((t) => !STOP.has(t));
  if (!tokens.length) tokens.push(...all);
  if (!tokens.length) {
    const n = (i) => i.opens?.count || 0;
    const l = (i) => i.opens?.last || 0;
    return [...items]
      .sort((a, b) => n(b) - n(a) || l(b) - l(a) || (b.dateAdded || 0) - (a.dateAdded || 0))
      .slice(0, limit)
      .map(view);
  }
  const phrase = all.join(" ");
  const need = Math.ceil(tokens.length / 2);
  return items
    .map((item) => ({ item, ...score(item, tokens, phrase, now) }))
    .filter((x) => x.n >= need)
    .sort((a, b) => b.n - a.n || b.s - a.s)
    .slice(0, limit)
    .map((x) => view(x.item));
}

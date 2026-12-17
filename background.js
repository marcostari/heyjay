import { flatten, folders } from "./lib/bookmarks.js";
import { get, set, getSettings, patchState } from "./lib/store.js";
import { extractPage } from "./lib/extract.js";
import { buildMessages, parseReply } from "./lib/enrich.js";
import { buildAskMessages, parseAskReply } from "./lib/ask.js";
import { buildFileMessages, parseFileReply } from "./lib/file.js";
import { search, warm } from "./lib/search.js";

const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_ATTEMPTS = 3;
const BATCH_SIZE = 10;
const CONCURRENCY = 10;
const LOCK_MS = 90_000;

// ---- index: bookmarks merged with enrichments and opens ----

async function loadItems() {
  const [tree, enr, opens] = await Promise.all([
    chrome.bookmarks.getTree(),
    get("enrichments", {}),
    get("opens", {}),
  ]);
  const seen = new Set();
  const items = [];
  for (const b of flatten(tree)) {
    if (seen.has(b.url)) continue;
    seen.add(b.url);
    const e = enr[b.url] || {};
    items.push({
      ...b,
      domain: new URL(b.url).hostname.replace(/^www\./, ""),
      description: e.description || "",
      tags: e.tags || [],
      uses: e.uses || [],
      attempts: e.attempts || 0,
      opens: opens[b.url],
    });
  }
  return items;
}

let indexPromise = null;
const invalidate = () => { indexPromise = null; };
const getIndex = () => (indexPromise ??= loadItems());

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enrichments || changes.opens) invalidate();
});

// ---- messages ----

async function recordOpen(url) {
  const opens = await get("opens", {});
  opens[url] = { count: (opens[url]?.count || 0) + 1, last: Date.now() };
  await set("opens", opens);
}

async function openUrl(url, newTab, sender) {
  recordOpen(url);
  if (newTab) return chrome.tabs.create({ url });
  let tabId = sender.tab?.id;
  if (tabId == null) [{ id: tabId }] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return chrome.tabs.update(tabId, { url });
}

async function status() {
  const items = await loadItems();
  const state = await get("state", {});
  const settings = await getSettings();
  return {
    total: items.length,
    done: items.filter((i) => i.description).length,
    failed: items.filter((i) => !i.description && i.attempts >= MAX_ATTEMPTS).length,
    hasKey: !!settings.apiKey,
    pausedUntil: state.pausedUntil || 0,
    lastError: state.lastError || "",
    running: (state.lockUntil || 0) > Date.now(),
    stopped: !!state.stopped,
  };
}

async function ask(q, seq) {
  const settings = await getSettings();
  if (!settings.apiKey) return { seq, error: "Add an OpenRouter API key in Settings to ask questions." };
  const items = await getIndex();
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "Bookmark Spotlight",
    },
    body: JSON.stringify({
      model: settings.model,
      messages: buildAskMessages(items, q),
      plugins: [{ id: "web", engine: "exa", max_results: 5 }],
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) return { seq, error: "Rate limited, try again in a minute." };
  if (!res.ok || data.error) return { seq, error: data.error?.message || `HTTP ${res.status}` };
  const { answer, matches, suggestions } = parseAskReply(
    data.choices?.[0]?.message?.content,
    items.length,
    items.map((i) => i.url)
  );
  const result = {
    seq,
    answer,
    matches: matches.map(({ index, reason }) => {
      const { url, title, domain, path, description, tags } = items[index];
      return { url, title, domain, path, description, tags, reason };
    }),
    suggestions,
  };
  if (answer || result.matches.length || suggestions.length) await saveAsk(q, result);
  return result;
}

async function saveAsk(q, { answer, matches, suggestions }) {
  const key = q.trim().toLowerCase();
  const rest = (await get("askHistory", [])).filter((h) => h.q.trim().toLowerCase() !== key);
  await set("askHistory", [{ q, answer, matches, suggestions, at: Date.now() }, ...rest].slice(0, 10));
}

// ---- add bookmark ----

async function bookmarkState(url) {
  const tree = await chrome.bookmarks.getTree();
  const list = folders(tree);
  const lastFolderId = await get("lastFolderId", "");
  const fallbackId = list.some((f) => f.id === lastFolderId) ? lastFolderId : tree[0].children[0].id;
  const [found] = await chrome.bookmarks.search({ url });
  const bookmark = found ? { id: found.id, title: found.title, url: found.url, parentId: found.parentId } : null;
  // Its folder can go with it when it holds nothing else and isn't a root (Bookmarks bar, Other bookmarks).
  if (bookmark && !tree[0].children.some((r) => r.id === bookmark.parentId)) {
    bookmark.alone = (await chrome.bookmarks.getChildren(bookmark.parentId)).length === 1;
  }
  return { bookmark, folders: list, fallbackId };
}

async function suggestFolder(page) {
  const settings = await getSettings();
  if (!settings.apiKey) return { error: "no key" };
  const list = folders(await chrome.bookmarks.getTree());
  const samples = {};
  for (const i of await getIndex()) {
    const titles = (samples[i.parentId] ??= []);
    if (titles.length < 5) titles.push(i.title);
  }
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "Bookmark Spotlight",
    },
    body: JSON.stringify({
      model: settings.model,
      messages: buildFileMessages(list, samples, page),
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) return { error: data.error?.message || `HTTP ${res.status}` };
  const { folderIndex, enrichment } = parseFileReply(data.choices?.[0]?.message?.content, list.length);
  if (folderIndex == null) return { error: "No folder in reply" };
  return { folderId: list[folderIndex].id, enrichment };
}

async function saveBookmark({ id, url, title, parentId, newFolder, enrichment }) {
  if (enrichment) {
    // Saved first, so the enrichment loop doesn't see the new bookmark as pending.
    const enr = await get("enrichments", {});
    enr[url] = { ...enrichment, model: (await getSettings()).model, enrichedAt: Date.now() };
    await set("enrichments", enr);
  }
  if (newFolder) parentId = (await chrome.bookmarks.create({ parentId: newFolder.parentId, title: newFolder.title })).id;
  if (id) {
    const old = await chrome.bookmarks.get(id);
    await chrome.bookmarks.update(id, { title, url });
    if (old[0].parentId !== parentId) await chrome.bookmarks.move(id, { parentId });
  } else {
    await chrome.bookmarks.create({ parentId, title, url });
  }
  await set("lastFolderId", parentId);
  return {};
}

// With removeFolder, also deletes the folder; chrome.bookmarks.remove refuses a folder that isn't empty.
async function removeBookmark({ id, removeFolder }) {
  const [{ parentId }] = await chrome.bookmarks.get(id);
  await chrome.bookmarks.remove(id);
  if (removeFolder) await chrome.bookmarks.remove(parentId);
  return {};
}

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  const reply = (p) => p.then(respond, (e) => respond({ error: String(e) }));
  switch (msg.type) {
    case "search":
      reply(getIndex().then((items) => ({ seq: msg.seq, results: search(items, msg.q) })));
      return true;
    case "ask":
      reply(ask(msg.q, msg.seq));
      return true;
    case "bookmarkState":
      reply(bookmarkState(msg.url));
      return true;
    case "suggestFolder":
      reply(suggestFolder(msg.page));
      return true;
    case "saveBookmark":
      reply(saveBookmark(msg));
      return true;
    case "removeBookmark":
      reply(removeBookmark(msg));
      return true;
    case "open":
      reply(openUrl(msg.url, msg.newTab, sender).then(() => ({})));
      return true;
    case "status":
      reply(status());
      return true;
    case "describe":
      // Retry failures and clear any pause.
      reply(retryFailed().then(() => { runEnrichment(); return {}; }));
      return true;
    case "stop":
      reply(patchState({ stopped: true }).then(() => { runCtl?.abort(); return {}; }));
      return true;
    case "settings":
      reply(chrome.runtime.openOptionsPage().then(() => ({})));
      return true;
    case "redo":
      reply(set("enrichments", {}).then(() => patchState({ pausedUntil: 0, lastError: "", stopped: false })).then(() => { runEnrichment(); return {}; }));
      return true;
  }
});

// ---- command ----

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "open-launcher") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const injected = chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["ui.js", "overlay.js"] });
    getIndex().then(warm); // ready by the time the panel asks for results
    await injected;
  } catch {
    chrome.action.openPopup().catch(() => {});
  }
});

// ---- enrichment ----

async function retryFailed() {
  const enr = await get("enrichments", {});
  for (const url in enr) if (!enr[url].description) delete enr[url];
  await set("enrichments", enr);
  await patchState({ pausedUntil: 0, lastError: "", stopped: false });
}

async function fetchPage(url, signal) {
  try {
    // No cookies: pages are described as a logged-out visitor sees them.
    const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]), credentials: "omit" });
    if (!res.ok || !/html/i.test(res.headers.get("content-type") || "")) return null;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    let bytes = 0;
    while (bytes < 300_000) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      html += decoder.decode(value, { stream: true });
    }
    reader.cancel().catch(() => {});
    return extractPage(html);
  } catch {
    return null;
  }
}

function resetTime(res) {
  const retry = Number(res.headers.get("retry-after"));
  if (retry > 0) return Date.now() + retry * 1000;
  const reset = Number(res.headers.get("x-ratelimit-reset"));
  if (reset > Date.now()) return reset;
  return Date.now() + 60_000;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Describes one batch. Returns { results: url -> enrichment, missing: urls absent from the reply };
// the caller saves them. Throws on failure; a 429 also sets the pause and throws with rateLimited.
async function processBatch(batch, settings, signal) {
  const pages = await Promise.all(batch.map((b) => fetchPage(b.url, signal)));
  const items = batch.map((b, i) => ({ id: String(i + 1), url: b.url, title: b.title, path: b.path, page: pages[i] }));

  const res = await fetch(API_URL, {
    signal,
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "Bookmark Spotlight",
    },
    body: JSON.stringify({
      model: settings.model,
      messages: buildMessages(items),
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (res.status === 429) {
    await patchState({ pausedUntil: resetTime(res), lastError: "Rate limited" });
    throw Object.assign(new Error("Rate limited"), { rateLimited: true });
  }
  const data = await res.json().catch(() => ({}));
  signal.throwIfAborted(); // a stop while reading the reply is a stop, not a failed batch
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }

  const { results: byId } = parseReply(data.choices?.[0]?.message?.content, items.map((i) => i.id));
  const now = Date.now();
  const results = {};
  const missing = [];
  for (const it of items) {
    if (it.id in byId) results[it.url] = { ...byId[it.id], model: data.model || settings.model, enrichedAt: now };
    else missing.push(it.url);
  }
  return { results, missing };
}

let running = false;
let runCtl = null; // aborts the run in progress

async function runEnrichment() {
  if (running) return;
  running = true;
  // The stored lock expires, so a killed worker doesn't block later runs.
  if (((await get("state", {})).lockUntil || 0) > Date.now()) {
    running = false;
    return;
  }
  runCtl = new AbortController();
  try {
    while (true) {
      const settings = await getSettings();
      const { pausedUntil = 0, stopped } = await get("state", {});
      if (!settings.apiKey || pausedUntil > Date.now() || stopped) break;
      const pending = (await loadItems()).filter((i) => !i.description && i.attempts < MAX_ATTEMPTS);
      if (!pending.length) break;
      await patchState({ lockUntil: Date.now() + LOCK_MS, lastRunAt: Date.now() });
      const batches = [];
      for (let i = 0; i < CONCURRENCY && i * BATCH_SIZE < pending.length; i++) {
        batches.push(pending.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE));
      }
      const settled = await Promise.allSettled(batches.map((b) => processBatch(b, settings, runCtl.signal)));

      // One write per round, so parallel batches can't overwrite each other.
      const done = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
      const enr = await get("enrichments", {});
      for (const { results, missing } of done) {
        Object.assign(enr, results);
        for (const url of missing) enr[url] = { attempts: (enr[url]?.attempts || 0) + 1, lastError: "Missing from model reply" };
      }
      if (done.length) await set("enrichments", enr);

      const failures = settled.filter((s) => s.status === "rejected").map((s) => s.reason);
      if (failures.length) {
        const other = failures.find((e) => !e.rateLimited);
        if (other && !runCtl.signal.aborted && !failures.some((e) => e.rateLimited)) await patchState({ lastError: other.message });
        break;
      }
      await patchState({ lastError: done.some((d) => d.missing.length) ? "Some items were missing from the model reply" : "" });
      await sleep(1000);
    }
  } finally {
    await patchState({ lockUntil: 0 });
    runCtl = null;
    running = false;
  }
}

// Nothing can be running at install or browser start, so a stored lock is stale.
function boot() {
  chrome.alarms.create("enrich", { periodInMinutes: 1 });
  patchState({ lockUntil: 0 }).then(runEnrichment);
}
chrome.runtime.onInstalled.addListener(boot);
chrome.runtime.onStartup.addListener(boot);
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "enrich") runEnrichment(); });
chrome.storage.onChanged.addListener((changes) => { if (changes.settings) runEnrichment(); });

for (const ev of ["onCreated", "onChanged", "onMoved", "onRemoved", "onImportEnded"]) {
  chrome.bookmarks[ev].addListener(() => {
    invalidate();
    if (ev === "onCreated" || ev === "onChanged") runEnrichment();
  });
}

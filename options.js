import { DEFAULT_SETTINGS, getSettings, set } from "./lib/store.js";

const $ = (id) => document.getElementById(id);
const send = (type) => chrome.runtime.sendMessage({ type });

const s = await getSettings();
$("apiKey").value = s.apiKey;
$("model").value = s.model;
$("webSearch").checked = s.webSearch;

async function save() {
  await set("settings", { ...(await getSettings()), apiKey: $("apiKey").value.trim(), model: $("model").value.trim() || DEFAULT_SETTINGS.model, webSearch: $("webSearch").checked });
}
for (const id of ["apiKey", "model", "webSearch"]) $(id).addEventListener("change", save);

// Busy right after a click too, before the worker has taken its lock.
let busyUntil = 0;
function setBusy(busy) {
  $("describe").disabled = busy;
  $("describe").classList.toggle("busy", busy);
  $("describeLabel").textContent = busy ? "Describing…" : "Describe now";
}

// Count and bar glide to the new done over 600 ms instead of jumping by a batch.
let shown = null, frame = 0, rest = "";
function showDone(n) {
  shown = n;
  $("progressText").textContent = `${Math.round(n)}${rest}`;
  $("bar").value = n;
}
function animateTo(target) {
  cancelAnimationFrame(frame);
  if (shown === null || target < shown) return showDone(target);
  if (target === shown) return showDone(shown);
  const from = shown, t0 = performance.now();
  const step = (now) => {
    const k = Math.min((now - t0) / 600, 1);
    showDone(from + (target - from) * (1 - (1 - k) ** 3));
    if (k < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

async function refresh() {
  const st = await send("status");
  setBusy(st.running || Date.now() < busyUntil);
  $("stop").hidden = !st.running;
  rest = ` of ${st.total} described`;
  if (st.failed) rest += `, ${st.failed} failed`;
  if (st.stopped && !st.running) rest += " · stopped";
  $("bar").max = st.total || 1;
  animateTo(st.done);
  const paused = st.pausedUntil > Date.now() ? `Paused until ${new Date(st.pausedUntil).toLocaleTimeString()}. ` : "";
  $("error").textContent = paused + (st.hasKey ? st.lastError : "Add an API key to start describing bookmarks.");
}

$("describe").addEventListener("click", async () => {
  busyUntil = Date.now() + 2500;
  setBusy(true);
  await save();
  await send("describe");
  refresh();
});
$("stop").addEventListener("click", async () => {
  await send("stop");
  refresh();
});
$("redo").addEventListener("click", async () => {
  if (!confirm("Describe all bookmarks again?")) return;
  await save();
  await send("redo");
  refresh();
});

async function showShortcut() {
  const cmd = (await chrome.commands.getAll()).find((c) => c.name === "open-launcher");
  $("shortcut").textContent = cmd?.shortcut || "Not set";
}
$("shortcut").addEventListener("click", () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" }));
window.addEventListener("focus", showShortcut);

async function showAsk() {
  $("clearAsk").disabled = !((await chrome.storage.local.get("askHistory")).askHistory || []).length;
}
$("clearAsk").addEventListener("click", async () => {
  if (!confirm("Clear all recent questions?")) return;
  await chrome.storage.local.remove("askHistory");
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.askHistory) showAsk();
  if (changes.enrichments || changes.state) refresh();
});

showShortcut();
showAsk();

refresh();
setInterval(refresh, 2000);

import { DEFAULT_SETTINGS, getSettings, set } from "./lib/store.js";

const $ = (id) => document.getElementById(id);
const send = (type) => chrome.runtime.sendMessage({ type });

const s = await getSettings();
$("apiKey").value = s.apiKey;
$("model").value = s.model;

async function save() {
  await set("settings", { ...(await getSettings()), apiKey: $("apiKey").value.trim(), model: $("model").value.trim() || DEFAULT_SETTINGS.model });
}
for (const id of ["apiKey", "model"]) $(id).addEventListener("change", save);

// Busy right after a click too, before the worker has taken its lock.
let busyUntil = 0;
function setBusy(busy) {
  $("describe").disabled = busy;
  $("describe").classList.toggle("busy", busy);
  $("describeLabel").textContent = busy ? "Describing…" : "Describe now";
}

async function refresh() {
  const st = await send("status");
  setBusy(st.running || Date.now() < busyUntil);
  $("stop").hidden = !st.running;
  let text = `${st.done} of ${st.total} described`;
  if (st.failed) text += `, ${st.failed} failed`;
  if (st.stopped && !st.running) text += " · stopped";
  $("progressText").textContent = text;
  $("bar").max = st.total || 1;
  $("bar").value = st.done;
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

const perM = (v) => String(+(Number(v) * 1e6).toFixed(3));
async function loadModels() {
  try {
    const { data } = await (await fetch("https://openrouter.ai/api/v1/models")).json();
    for (const m of data) {
      if (!m.supported_parameters?.includes("response_format")) continue;
      const { prompt, completion } = m.pricing;
      const o = document.createElement("option");
      o.value = m.id;
      o.label = +prompt === 0 && +completion === 0 ? "free" : `$${perM(prompt)} in / $${perM(completion)} out per 1M tokens`;
      $("modelList").append(o);
    }
  } catch {}
}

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
  if (area === "local" && changes.askHistory) showAsk();
});

loadModels();
showShortcut();
showAsk();

refresh();
setInterval(refresh, 2000);

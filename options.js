import { DEFAULT_SETTINGS, getSettings, set } from "./lib/store.js";

const $ = (id) => document.getElementById(id);
const send = (type) => chrome.runtime.sendMessage({ type });

const s = await getSettings();
const fields = ["provider", "apiKey", "model", "localUrl", "localModel"];
for (const id of fields) $(id).value = s[id];

async function save() {
  const v = Object.fromEntries(fields.map((id) => [id, $(id).value.trim()]));
  await set("settings", { ...(await getSettings()), ...v, model: v.model || DEFAULT_SETTINGS.model, localUrl: v.localUrl.replace(/\/+$/, "") || DEFAULT_SETTINGS.localUrl });
}
function showProvider() {
  for (const row of document.querySelectorAll("[data-for]")) row.hidden = row.dataset.for !== $("provider").value;
}
for (const id of fields) $(id).addEventListener("change", save);
$("provider").addEventListener("change", () => { showProvider(); save().then(refresh); });
showProvider();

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
  const k = [8, 16, 32, 64, 128, 256].find((k) => k * 1024 >= st.askTokens + 4096) || 256;
  $("context").textContent = `Ask sends all your ${st.total.toLocaleString()} bookmarks to the model, about ${st.askTokens.toLocaleString()} tokens. Set the context length to at least ${k}K in Ollama or LM Studio.`;
  $("error").textContent = paused + (st.ready ? st.lastError : "Set up AI above to start describing bookmarks.");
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

// Suggestions under a text field: a click fills the field and saves it. The one matching the field is highlighted.
function pill(text, value, input) {
  const b = document.createElement("button");
  b.className = "pill";
  b.textContent = text;
  b.dataset.value = value;
  b.addEventListener("click", () => {
    input.value = value;
    input.dispatchEvent(new Event("change"));
    markPills();
  });
  return b;
}
function markPills() {
  for (const b of document.querySelectorAll(".pill")) b.classList.toggle("on", b.dataset.value === $(b.parentNode.dataset.input).value.trim());
}
for (const id of ["localUrl", "localModel"]) $(id).addEventListener("input", markPills);

$("urlPills").append(
  pill("Ollama", "http://localhost:11434/v1", $("localUrl")),
  pill("LM Studio", "http://localhost:1234/v1", $("localUrl"))
);

// A new server URL replaces the model, which belongs to the old server.
async function loadLocalModels(urlChanged) {
  $("modelPills").replaceChildren();
  try {
    const { data } = await (await fetch(`${$("localUrl").value.trim()}/models`)).json();
    if ((urlChanged === true || !$("localModel").value) && data.length) {
      $("localModel").value = data[0].id;
      await save();
    }
    for (const m of data) $("modelPills").append(pill(m.id, m.id, $("localModel")));
  } catch {}
  markPills();
}
$("localUrl").addEventListener("change", () => loadLocalModels(true));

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

loadLocalModels();
showShortcut();
showAsk();

refresh();
setInterval(refresh, 2000);

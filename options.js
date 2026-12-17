import { getSettings, set } from "./lib/store.js";

const $ = (id) => document.getElementById(id);
const send = (type) => chrome.runtime.sendMessage({ type });

const s = await getSettings();
$("apiKey").value = s.apiKey;
$("models").value = s.models.join("\n");
$("batchSize").value = s.batchSize;

async function save() {
  const models = $("models").value.split("\n").map((m) => m.trim()).filter(Boolean);
  const batchSize = Math.max(1, Math.min(50, parseInt($("batchSize").value, 10) || 10));
  await set("settings", { ...(await getSettings()), apiKey: $("apiKey").value.trim(), models: models.length ? models : s.models, batchSize });
}
for (const id of ["apiKey", "models", "batchSize"]) $(id).addEventListener("change", save);

async function refresh() {
  const st = await send("status");
  let text = `${st.done} of ${st.total} described`;
  if (st.failed) text += `, ${st.failed} failed`;
  $("progress").textContent = text;
  const paused = st.pausedUntil > Date.now() ? `Paused until ${new Date(st.pausedUntil).toLocaleTimeString()}. ` : "";
  $("error").textContent = paused + (st.hasKey ? st.lastError : "Add an API key to start describing bookmarks.");
}

$("describe").addEventListener("click", async () => { await save(); await send("describe"); refresh(); });
$("redo").addEventListener("click", async () => {
  if (!confirm("Describe all bookmarks again?")) return;
  await save();
  await send("redo");
  refresh();
});
$("shortcuts").addEventListener("click", () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" }));

refresh();
setInterval(refresh, 2000);

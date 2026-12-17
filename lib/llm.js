// One chat call for every model use. No chrome.* here: scripts/try-enrich.mjs imports it too.
export const OPENROUTER = "https://openrouter.ai/api/v1";

// The provider chosen in settings: { local, base, model, key }.
export function target(s) {
  return s.provider === "local"
    ? { local: true, base: s.localUrl, model: s.localModel, key: "" }
    : { local: false, base: OPENROUTER, model: s.model, key: s.apiKey };
}

export function ready(s) {
  const t = target(s);
  return !!(t.local ? t.model : t.key);
}

// schema: {name, schema} for a strict JSON reply without thinking; web: OpenRouter web search.
// Returns {res, data, text}: the Response, its parsed JSON and the reply text.
export async function chat(settings, { messages, schema, web }, signal) {
  const { local, base, model, key } = target(settings);
  const body = { model, messages, temperature: 0.2 };
  if (schema) {
    body.response_format = { type: "json_schema", json_schema: { ...schema, strict: true } };
    body.reasoning_effort = "none";
  }
  if (web && !local) body.plugins = [{ id: "web", engine: "exa", max_results: 5 }];
  const headers = { "Content-Type": "application/json" };
  if (!local) Object.assign(headers, { Authorization: `Bearer ${key}`, "X-Title": "Bookmark Spotlight" });
  let res;
  try {
    res = await fetch(`${base}/chat/completions`, { method: "POST", headers, body: JSON.stringify(body), signal });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error(`Can't reach ${base}`);
  }
  const data = await res.json().catch(() => ({}));
  if (local && res.status === 403) {
    data.error = { message: `${base} refused the request. For Ollama, run: launchctl setenv OLLAMA_ORIGINS "chrome-extension://*" and restart it.` };
  }
  return { res, data, text: data.choices?.[0]?.message?.content };
}

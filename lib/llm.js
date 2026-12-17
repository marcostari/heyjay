// One OpenRouter chat call for every model use. No chrome.* here: scripts/try-enrich.mjs imports it too.
const API_URL = "https://openrouter.ai/api/v1/chat/completions";

// schema: {name, schema} for a strict JSON reply without thinking; web: OpenRouter web search.
// Returns {res, data, text}: the Response, its parsed JSON and the reply text.
export async function chat(settings, { messages, schema, web }, signal) {
  const body = { model: settings.model, messages, temperature: 0.2 };
  if (schema) {
    body.response_format = { type: "json_schema", json_schema: { ...schema, strict: true } };
    body.reasoning_effort = "none";
  }
  if (web) body.plugins = [{ id: "web", engine: "exa", max_results: 5 }];
  let res;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json", "X-Title": "Bookmark Spotlight" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error("Can't reach OpenRouter");
  }
  const data = await res.json().catch(() => ({}));
  return { res, data, text: data.choices?.[0]?.message?.content };
}

// One OpenRouter chat call for every model use. No chrome.* here: scripts/try-enrich.mjs imports it too.
const API = "https://openrouter.ai/api/v1";

// The model's entry in OpenRouter's model list (about 90 KB gzipped, which the browser caches), read once.
// Null when the list can't be read, which is retried on the next call, or doesn't have the model.
let models = null;
async function modelInfo(id) {
	models ??= fetch(`${API}/models`)
		.then((r) => r.json())
		.then((d) => d.data);
	try {
		return (await models).find((m) => m.id === id) || null;
	} catch {
		models = null;
		return null;
	}
}

// schema: {name, schema} for a short extraction: no thinking unless the model can't turn it off, and a strict
// JSON reply when the model supports one (the prompt describes the format either way); web: OpenRouter web search.
// Returns {res, data, text, error}: the Response, its parsed JSON, the reply text and, when the call failed,
// what went wrong.
export async function chat(settings, { messages, schema, web }, signal) {
	const body = { model: settings.model, messages, temperature: 0.2 };
	if (schema) {
		const info = await modelInfo(settings.model);
		if (!info?.reasoning?.mandatory) body.reasoning_effort = "none";
		if (info?.supported_parameters?.includes("structured_outputs"))
			body.response_format = {
				type: "json_schema",
				json_schema: { ...schema, strict: true },
			};
	}
	if (web) body.plugins = [{ id: "web", engine: "exa", max_results: 5 }];
	let res;
	try {
		res = await fetch(`${API}/chat/completions`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${settings.apiKey}`,
				"Content-Type": "application/json",
				"X-Title": "HeyJay",
			},
			body: JSON.stringify(body),
			signal,
		});
	} catch (e) {
		if (e.name === "AbortError") throw e;
		throw new Error("Can't reach OpenRouter");
	}
	const data = await res.json().catch(() => ({}));
	const error = res.ok && !data.error ? "" : errorMessage(res, data);
	return { res, data, text: data.choices?.[0]?.message?.content, error };
}

// OpenRouter's message, or the provider's own when OpenRouter only says "Provider returned error".
function errorMessage(res, { error = {} }) {
	try {
		const detail = JSON.parse(error.metadata.raw).error.message.trim();
		if (detail) return `${error.metadata.provider_name}: ${detail}`;
	} catch {}
	return error.message || `HTTP ${res.status}`;
}

// For a 429: when to try again, and whether it is a free model's daily limit (which resets at 00:00 UTC)
// rather than the per-minute one.
export function rateLimit(res, model) {
	const now = Date.now();
	const retry = Number(res.headers.get("retry-after"));
	const reset = Number(res.headers.get("x-ratelimit-reset"));
	const until =
		retry > 0 ? now + retry * 1000 : reset > now ? reset : now + 60_000;
	return { until, daily: model.endsWith(":free") && until > now + 120_000 };
}

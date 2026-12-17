export const DEFAULT_SETTINGS = {
  provider: "openrouter",
  apiKey: "",
  model: "deepseek/deepseek-v4.1-flash-1214",
  localUrl: "http://localhost:11434/v1",
  localModel: "",
};

export async function get(key, fallback) {
  const o = await chrome.storage.local.get(key);
  return o[key] ?? fallback;
}

export const set = (key, value) => chrome.storage.local.set({ [key]: value });

export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...(await get("settings", {})) };
}

export async function patchState(patch) {
  await set("state", { ...(await get("state", {})), ...patch });
}

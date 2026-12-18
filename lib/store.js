export const DEFAULT_SETTINGS = {
  apiKey: "",
  model: "deepseek/deepseek-v4.1-flash-1214",
  webSearch: true,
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

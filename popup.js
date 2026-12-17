BookmarkSpotlightUI.mount(document.body, {
  onClose: () => window.close(),
  page: async () => {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    return tab?.url ? { url: tab.url, title: tab.title || "" } : null;
  },
});

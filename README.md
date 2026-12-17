# Bookmark Spotlight

A Spotlight-style search over your Chrome bookmarks. An LLM (via OpenRouter) describes and tags each bookmark once, in the background, so searches like "vector db" or "scrape a website" find the right ones.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.

## Set up

1. Open the extension's options page (Details → Extension options).
2. Paste your OpenRouter API key. The default model is `deepseek/deepseek-v4.1-flash-1214`; extra lines in the models field act as fallbacks.
3. Click **Describe now**. Progress is shown on the same page; descriptions also run automatically in the background.

Search works without a key, on title, URL and folder.

## Use

Press `Command+Shift+B` (`Ctrl+Shift+B` elsewhere). Arrows select, Enter opens in the current tab, `Command+Enter` in a new tab, Esc closes. On pages where Chrome blocks extensions (`chrome://`, new tab page, Web Store) the search opens as a popup instead.

## Change the shortcut

`Command+Shift+B` normally toggles Chrome's bookmarks bar, so Chrome may not assign it to the extension. If the shortcut does nothing, set it at `chrome://extensions/shortcuts` (or use the **Shortcuts** button in the options page).

## Tests

`npm test` (or `node --test tests/*.test.js`). No dependencies to install.

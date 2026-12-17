# Bookmark Spotlight

A Spotlight-style search over your Chrome bookmarks. An LLM (via OpenRouter or a local server) describes and tags each bookmark once, in the background, so searches like "vector db" or "scrape a website" find the right ones.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.

## Set up

1. Open the extension's options page (Details → Extension options).
2. Pick a provider. OpenRouter: paste your API key; optionally pick another model, the default is `deepseek/deepseek-v4.1-flash-1214`. Local server: run Ollama or LM Studio with a model loaded, pick its URL and model, and raise its context length to the value shown in the settings, so Ask can read all your bookmarks. Ollama also needs to allow extensions: run `launchctl setenv OLLAMA_ORIGINS "chrome-extension://*"` and restart it (repeat after a reboot).
3. Click **Describe now**. Progress is shown on the same page; descriptions also run automatically in the background.

Search works without AI, on title, URL and folder.

## Use

Press `Command+Shift+Space` (`Ctrl+Shift+Space` elsewhere). Arrows select, Enter opens in the current tab, `Command+Enter` in a new tab, Esc closes. `Shift+Enter` asks the text as a question: the model answers with matching bookmarks plus a few suggested sites found with web search. On OpenRouter each question costs about a cent (web search $0.007 plus tokens); with a local server it costs nothing but has no web suggestions. The bookmark icon next to the gear adds the current page (or edits it if already bookmarked): the AI picks the folder and you can change the title, URL and folder before saving. The gear (or `Command+,`) opens the settings. On pages where Chrome blocks extensions (`chrome://`, new tab page, Web Store) the search opens as a popup instead.

## Change the shortcut

Click the shortcut in the settings page, or open `chrome://extensions/shortcuts`.

## Tests

`npm test` (or `node --test tests/*.test.js`). No dependencies to install.

To check description quality on real bookmarks (after changing the prompt or model), export your bookmarks from Chrome (bookmark manager → ⋮ → Export bookmarks), copy `.env.example` to `.env` with your OpenRouter key (or use `--url` with a local server), and run:

```
npm run try -- ~/Downloads/bookmarks.html --sample 20 --query "vector db" --query "scrape a website"
```

It describes a random sample with the extension's prompt, prints the results, tokens and OpenRouter cost, then runs the queries over all your bookmarks. `--model` tries a different model; with `--url http://localhost:11434/v1` it is the local model id.

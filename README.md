# HeyJay

A quick search over your Chrome bookmarks, opened with a keyboard shortcut. An LLM (via OpenRouter) describes and tags each bookmark once, in the background, so searches like "vector db" or "scrape a website" find the right ones.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.

## Set up

1. Open the extension's options page (Details → Extension options).
2. Paste your OpenRouter API key. Optionally type another model; the default is `deepseek/deepseek-v4.1-flash-1214`.
3. Click **Describe now**. Nothing is described until you do. Progress is shown on the same page; after that, new bookmarks are described automatically in the background.

Search works without a key, on title, URL and folder.

## Use

Press `Command+Shift+Space` (`Ctrl+Shift+Space` elsewhere). Arrows select, Enter opens in the current tab, `Command+Enter` in a new tab, Esc closes. `Shift+Enter` asks the text as a question: the model answers with matching bookmarks plus a few suggested sites found with web search. Each question costs about a cent (web search $0.007 plus tokens). The bookmark icon next to the gear adds the current page (or edits it if already bookmarked): the AI picks the folder and you can change the title, URL and folder before saving. The gear (or `Command+,`) opens the settings. On pages where Chrome blocks extensions (`chrome://`, new tab page, Web Store) the search opens as a popup instead.

## Change the shortcut

Click the shortcut in the settings page, or open `chrome://extensions/shortcuts`.

## Tests

`npm test` (or `node --test tests/*.test.js`). No dependencies to install.

To check description quality on real bookmarks (after changing the prompt or model), export your bookmarks from Chrome (bookmark manager → ⋮ → Export bookmarks), copy `.env.example` to `.env` with your OpenRouter key, and run:

```
npm run try -- ~/Downloads/bookmarks.html --sample 20 --query "vector db" --query "scrape a website"
```

It describes a random sample with the extension's prompt, prints the results, tokens and cost, then runs the queries over all your bookmarks. `--model` tries a different model.

# HeyJay — spec

A Chrome extension (Manifest V3) that opens a search over the user's Chrome bookmarks with a keyboard shortcut. An LLM adds a description, tags and use cases to each bookmark once, in the background, so queries like "vector db" or "scrape a website" find the right tools.

Runs in Chromium browsers (Chrome, Edge, Brave, Opera), loaded unpacked or from a release zip. Plain JavaScript, no build step, no runtime dependencies.

## Scope

In: overlay search, add bookmark, keyword ranking over enriched bookmarks, background enrichment through OpenRouter, ask mode, options page.
Out: sync, saving non-link content. Planned work is in ROADMAP.md.

## Data

- **Bookmarks** are the source of truth and are read live with `chrome.bookmarks`. Only `http(s)` URLs are indexed. Each has `id`, `url`, `title`, `path` (folder names from the bar down, without the root).
- **Enrichments** are stored in `chrome.storage.local`, keyed by URL so they survive moving or re-creating a bookmark:
  `{ description, tags[], uses[], model, enrichedAt }`, or `{ attempts, lastError }` while failing.
- **Opens**: `url → { count, last }`, recorded when a result is opened from the search.
- **Settings**: `apiKey`, `model` (default `deepseek/deepseek-v4.1-flash-1214`), `webSearch` (default on).
- **Last folder**: `lastFolderId`, the folder of the last bookmark saved from the add-bookmark form.
- **Enrichment state**: `pausedUntil`, `lastError`, `lastRunAt`, `lockUntil`, `stopped`.

## Model calls

- Every model call is one `POST https://openrouter.ai/api/v1/chat/completions` through `lib/llm.js`, with `Authorization: Bearer <apiKey>`, `X-Title: HeyJay`, the settings model and temperature 0.2. Nothing calls a model without an API key.
- Every prompt describes its JSON reply, and every reply is read by the tolerant parser and validated. Descriptions and folder picks are short extractions that thinking only slows down, so they send `reasoning_effort: "none"` unless the model can't turn reasoning off, and `response_format: {type: "json_schema", json_schema: {name, strict: true, schema}}` when the model supports structured outputs, so free models without them work too. Both come from the model's entry in OpenRouter's model list (`GET /api/v1/models`, no key needed: `reasoning.mandatory`, `supported_parameters` containing `structured_outputs`), read once per worker; when it can't be read or lacks the model, neither strict reply nor mandatory reasoning is assumed. Ask sends neither, so the model thinks at its default level.
- A network failure reads "Can't reach OpenRouter"; an abort stays an abort.

## Enrichment (background service worker)

- Pending = indexed bookmarks with no enrichment, excluding those that failed 3 times. Nothing runs without an API key; search still works on title, URL and folder.
- Works in rounds of up to 10 batches of 10 bookmarks, run in parallel. For each bookmark, fetches the page (8 s timeout, HTML only, first ~300 KB) and extracts title, meta/og description, the first few h1/h2, and ~1000 chars of visible text. Regex based (no DOM in a service worker). A failed fetch (login page, 403, timeout) is not an error: the item is sent with title, URL and folder only.
- One model call per batch with the description schema. The model returns `{"items":[{"id","description","tags","uses"}]}`.
    - description: one plain sentence saying what it is, ≤ 140 chars, no marketing.
    - tags: 4–8 lowercase keywords, including category and common synonyms/abbreviations ("vector db", "vector database").
    - uses: 2–5 short task phrases a developer would type when looking for it ("scrape a website", "send transactional email").
    - For a login, sign-up, dashboard or app URL of a product or service, describe the product itself, not the login page. Only articles, guides, docs pages, repositories and specific sites the user manages (e.g. a client's WordPress admin) are described as that specific page.
    - The folder is a hint about context; folder names and generic words (tools, infra, knowledge, resources) are not copied into tags unless they describe the item.
- Parsing is tolerant (JSON inside code fences or prose) and validates/clamps each field. Items missing from the reply count as a failed attempt.
- Rounds run one after another, at least 1 s apart; a round's results are saved together in one write, including batches that finished while another failed or the run was stopped. On HTTP 429 in any batch pause until the reset time from the response (`Retry-After` seconds or `X-RateLimit-Reset` ms, else 60 s) and resume later; when the model is a free one (`:free`) and the reset is more than 2 minutes away, it is the free models' daily limit (50 requests, or 1,000 for accounts that bought at least $10 of credits; resets at 00:00 UTC), and `lastError` says so, that it covers all free models, and to pick a paid model or buy credits; any other batch error ends the run after the round, records it in `lastError` and sets `stopped` to `true`, so describing waits for "Describe now". A single lock (`lockUntil`, expires after 90 s so a killed worker doesn't block runs) prevents concurrent runs; install and browser startup clear it first, since nothing can be running then.
- `stopped` is unset until the first "Describe now" or "Redo all", and runs start only when it is `false`, so saving an API key starts nothing. "Stop" sets it to `true` and aborts the run in progress (model call and page fetches) without recording an error or a failed attempt. While it isn't `false`, no run starts from any trigger; "Describe now" and "Redo all" set it to `false`.
- Triggers: install, browser startup, bookmark created/changed, a `chrome.alarms` alarm every minute (no-op when nothing is pending or paused), and "Describe now" in options.

## Search (pure function, runs in the service worker)

- Query is lowercased and split into tokens; a small set of English stopwords (a, the, to, for, how, tool, ...) is dropped, unless the query is only stopwords.
- A token matches a field by word-prefix on lightly stemmed words (suffix ing, ers, er, ed, es, s, e stripped when at least 4 chars remain, so scrape/scraping/scraper match) in title, tags, uses, folder path, description; or by substring on the raw token in the domain.
- An item qualifies when it matches at least half of the tokens (rounded up). Results are ranked by number of matched tokens, then by score.
- Score per token = best matching field weight: title 10, domain 8, tags 7, uses 6, path 4, description 3. Bonus +5 when the whole query appears in title, tags or uses. Open boost from count and recency.
- Empty query shows the most opened, most recent first.
- Returns the top 30 with `url, title, domain, path, description, tags`.
- Each item's lowercased fields and stemmed words are computed once and cached per item object, so a keystroke only compares tokens. The shortcut starts loading and preparing the index while the panel is injected.

## Ask

- ⇧Enter in the input (non-empty), or the "⇧↵ Ask" button shown left of the gear while the input has text, sends the text as a question; typing still runs the local search. Without an API key the worker answers `{type:"ask", q, seq}` with an error asking for one in Settings.
- One model call, with `plugins: [{id: "web", engine: "exa", max_results: 5}]` when `webSearch` is on. The system message holds the instructions and the whole catalog, one line per bookmark (`id`, title, domain, folder path, description, tags, tab separated, id = position + 1); the user message is only the question, because the web plugin builds its search query from the conversation. Each question costs about a cent with web search ($0.007 plus tokens), only the tokens without.
- The model replies `{"answer", "matches":[{"id","reason"}], "suggestions":[{"name","url","reason"}]}`: a one or two sentence answer, at most 8 bookmarks that fit (best first, may be empty), and, only with web search (the prompt leaves them out otherwise, and the worker drops any), at most 5 other products or projects (not pages of bookmarked ones) found through web search, linked by homepage. Parsing reuses the tolerant JSON parser; markdown links and parenthesised citations are stripped; matches with unknown or duplicate ids are dropped; suggestions need an http(s) URL, and a name, and are dropped when repeated, when the same page (domain and path) is bookmarked, or when they are a homepage on a bookmarked domain. Lengths are clamped (answer 400, reasons 120, names 60).
- The worker replies `{seq, answer, matches, suggestions}` with matches shaped like search results plus `reason`, or `{seq, error}` (429 reads "Rate limited, try again in a minute.", or, for the free models' daily limit as defined under Enrichment, that it is used up until a local time and to pick a paid model).
- After a reply with an answer, a match or a suggestion, the worker stores `{q, answer, matches, suggestions, at}` at the front of `askHistory` in `chrome.storage.local`, replacing an earlier entry with the same question (trimmed, case-insensitive), at most 10.
- UI: a line under the input shows a spinner and a random status phrase ("Rummaging through bookmarks…") that changes every 1.8 s until the reply, then the answer or the error. A row of pills between the input and the answer lists the saved questions, newest first (ellipsis past 32 characters, full text as tooltip; hovering a pill reveals a "×" that removes it from `askHistory`, and removing the active one also empties the input and answer and shows the default list); the UI reads `askHistory` on mount and after each reply. Clicking a pill fills the input and shows its saved answer and results without a network call, and marks it active; typing clears the active pill. Matches are rows with the reason as second line; suggestions follow under a non-selectable "Suggestions" header, as rows with a generic globe icon (Chrome has no favicon for sites never visited), name, domain and reason. Selection skips the header; Enter, ⌘Enter and click open a row like a search result. Typing again clears the answer, runs the local search and invalidates a pending ask.

## Add bookmark

- A bookmark icon left of the gear (hidden when the UI has no current page URL; filled when that URL is already bookmarked) replaces the panel with a form: Title, URL, Folder (see below), Cancel and Save. Enter saves, Esc returns to the search view, Cancel does the same. A bookmarked page opens in edit mode with a Remove button (no confirmation). When the bookmark is the only item in a non-root folder (`bookmark.alone` from `bookmarkState`), an unchecked box "Remove also deletes the folder …" is shown; checked, Remove deletes the folder too (`chrome.bookmarks.remove`, which refuses a folder that isn't empty).
- Action rows: when the whole query is at least 3 letters of an action word, the action is listed first (and selected) above the search results; Enter or click runs it. Not bookmarked: "add", "save", "bookmark" → "Add this page to bookmarks" (opens the form). Bookmarked: those and "edit", "move", "rename" → "Edit bookmark"; "remove", "delete" → "Remove bookmark", which opens the edit form with the Remove button focused, so a second Enter removes. Rows show the page title or the bookmark's folder trail as second line.
- The UI mounts with `page(full)`, an async function returning `{url, title}`, plus `{description, headings, text}` when `full` is true, or null. The overlay reads the live document (meta or og description, up to 5 h1/h2, ~1000 chars of text); the popup reads the active tab (url and title only). The page content is read when the form opens. On mount the UI asks the worker `{type:"bookmarkState", url}` for the existing bookmark (first exact URL match), the folders and the fallback folder.
- New bookmark: Title and URL are prefilled; Folder starts with the fallback folder, the last folder saved to (`lastFolderId` in `chrome.storage.local`) or else the Bookmarks bar. Meanwhile the worker answers `{type:"suggestFolder", page}` with one model call with the folder schema (no web plugin): the system message holds the filing instructions, the description/tags/uses rules shared with enrichment and a folder catalog (`n`, path, up to 5 titles of bookmarks in it, tab separated); the user message is the page JSON. The reply is `{"folder":"<n>","description","tags","uses"}`, parsed and validated like enrichment replies (`lib/file.js`). The selected folder is set to the suggestion unless the user already picked one. Without an API key nothing is shown; on any other failure the field keeps the fallback and a "Couldn't suggest a folder" note appears.
- Folder row: a label (with the "Choosing folder…" note while the suggestion is pending), the selected folder as a trail of its path joined with " › " (last segment semibold, the rest muted; the bookmarks bar, the first root, is dropped from the front, other roots are kept) and a "Change…" button; clicking the trail or the button opens the folder picker. The picker (built from `folders(tree)`, each folder `{id, parentId, path}`) replaces the form contents: an empty "Search folders" input with a Cancel button, and below it either the column view (input empty) or the flat list (input has text; clearing it shows the columns again). Typing keeps focus in the input.
- Column view: full-bleed, 300 px tall, columns a third of the panel wide, each scrolling vertically, the strip scrolling sideways. The first column lists the bookmarks bar's subfolders, a divider, then the other roots; every further column lists the subfolders of the folder selected in the previous one, down to one extra column for the selected folder's own subfolders. Rows are 28 px: folder icon, name, and a chevron when the folder has subfolders. The selected folder is highlighted blue (nothing when it is the bar) and its ancestors grey. It opens at the selected folder (a pending new folder's parent), selected rows scrolled into view and the strip scrolled fully right. Click selects, double-click picks. A footer shows the selected folder's trail (as in the form; each parent in it is clickable and selects that folder) and a "Choose" button that picks it. Keys while the input is empty: ↑/↓ move within the selected folder's column, → selects its first subfolder, ← its parent (nothing in the first column), Enter picks, Esc returns to the form. The last column ends with a muted "＋ New folder" row that becomes a "Folder name" input: Enter with a name not matching a subfolder (case-insensitive) makes it a pending new folder in the selected folder and returns to the form, an existing name shows "Already exists", Esc cancels the entry and stays in the picker.
- Flat list: a scrollable list of compact rows, each the folder name and its muted parent trail. Without a separator, every query word must appear in the full path, in any order. `>` or `›` separates levels: with n parts (trimmed, case-insensitive, the last may be empty), a folder matches when it has at least n display segments, its last segment contains the last part and the n-1 segments directly above it contain the earlier parts in order, so "Catalog > AI & ML >" lists the direct subfolders of AI & ML and "cat > ai" finds "AI & ML" under Catalog. The first match is highlighted. ↑/↓ move, Enter or click picks and returns to the form, Tab completes the highlighted folder to its trail followed by " > " (listing its subfolders; nothing on the create row or an empty list), Esc and Cancel return without changing the folder (and do not leave the form). When the parts before the last name exactly one folder and that folder has no subfolder with the last part's name, a final row `＋ Create "<Name>" in <parent trail>` is offered, highlighted only when it is the only row; picking it makes the folder a pending new folder, shown as its trail followed by a muted "new" tag, and picking an existing folder clears it. Nothing is created until Save. With no rows the list reads "No folders match. Type a path like Catalog > AI & ML > New folder to create one." The selected folder is a valid folder id or a pending new folder.
- Save validates that the URL parses, then sends `{type:"saveBookmark"}`. The worker stores the suggested enrichment under the URL first (when the URL is unchanged), so the enrichment loop doesn't treat the new bookmark as pending, then, for a pending new folder (`newFolder: {parentId, title}` instead of `parentId`), creates that folder and uses it as the parent, then creates the bookmark, or updates and moves it in edit mode, and saves `lastFolderId`. `{type:"removeBookmark", id}` deletes it. The panel closes afterwards.

## UI

- Shortcut command `open-launcher`, suggested `Command+Shift+Space` on Mac (`Ctrl+Shift+Space` elsewhere); changeable in `chrome://extensions/shortcuts`.
- On the shortcut the worker injects the overlay into the active tab (`chrome.scripting`), which toggles it if already open. On pages where injection is blocked (`chrome://`, new tab page, Web Store) it opens the same UI as the toolbar popup (`chrome.action.openPopup()`).
- Overlay: full-screen host in a Shadow DOM so page CSS can't leak in or out; dimmed backdrop; centered panel ~680 px wide near the top, rounded, follows the system light/dark theme. Large input; results with favicon (Chrome's `_favicon` endpoint), title, domain, description on a second line, and the last folder name. ~8 rows visible, scrolls.
- Keys: ↑/↓ select, Enter opens in the current tab, ⌘Enter in a new tab, ⇧Enter asks, Esc or backdrop click closes, ⌘, or the gear at the right of the input opens the settings page (through the worker, since content scripts can't). Keystrokes don't reach the page while open. Out-of-order search replies are ignored.
- The same UI module mounts in the overlay and in the popup.
- Settings (options page): macOS System Settings style, light and dark, in four cards. Search: the current shortcut as a single keycap button ("Not set" when empty) that opens `chrome://extensions/shortcuts` and is re-read on window focus. AI: API key (with a "Get a key" link to OpenRouter) and model, a plain text input. The key's description says the key is optional and improves search, lists what it adds (descriptions, answers to questions typed in the search, folder suggestions) and says free models cost nothing while paid ones are billed by OpenRouter, with no amounts. Descriptions: a line saying what descriptions are for and that they start with "Describe now", then a progress bar with "N of M described", last error or pause time; "Stop" (shown only while running), "Describe now" (disabled with a spinner and "Describing…" while the enrichment lock is held) and "Redo all"; progress reads "· stopped" when stopped and idle. Ask: Web search, a switch; Recent questions, where "Clear…" empties `askHistory` after a confirmation (disabled when it is empty). Each setting has a short description. Changes save on change; status refreshes every 2 s.

## Layout

```
manifest.json
icons/                 icon.svg (source) and PNGs at 16, 32, 48, 128 px
background.js          service worker: commands, messages, index cache, enrichment loop
lib/bookmarks.js       flatten the bookmark tree, list folders
lib/store.js           chrome.storage helpers
lib/llm.js             the OpenRouter chat completions call
lib/extract.js         pure: HTML → page info
lib/enrich.js          pure: prompt building, reply parsing/validation
lib/ask.js             pure: ask prompt building, reply parsing/validation
lib/file.js            pure: add-bookmark folder and description prompt, reply parsing
lib/search.js          pure: ranking
ui.js                  shared search UI (classic script, mounts into a given root)
overlay.js             injected: shadow host, toggle, key isolation
popup.html, popup.js   fallback UI
options.html, options.js
tests/*.test.js        node --test for the pure modules
scripts/try-enrich.mjs describe a sample of exported bookmarks (npm run try)
scripts/release.mjs    zip the extension files from HEAD into dist/ (npm run release)
scripts/media.mjs      capture docs/*.png, docs/demo.gif, the website's docs/hero.mp4 and store/ from scripts/media/ (npm run media)
scripts/media/         stage page: the real UI and settings page with sample bookmarks (developer tools, or everyday sites)
docs/                  website (index.html, privacy.html, style.css, site.js for the feature grid's mini UIs in the extension's own styles, favicons/ for their sample bookmarks, browsers/ for the hero's browser logos, icon.svg copied from icons/) and README media
store/                 Chrome Web Store screenshots and marquee tile
package.json           {"type": "module"}, test, try, release and media scripts
README.md              install, setup, development, release
LICENSE                MIT
```

# Roadmap to publication

Features first, one at a time, each specced, built and committed before the next. Then the publishing work. Later features wait until after publishing.

## 1. Features

- [x] **Chromium browsers.** Works in Chrome, Brave and Opera on Mac and in Edge and Brave on Windows. Vivaldi untested; Arc skipped (being discontinued). Firefox only if people ask for it; Safari skipped.
- [x] **Web search off.** A setting to turn off web search in Ask, which is paid whatever the model. Ask then answers from the bookmarks only, with no suggested sites.
- [ ] **Models without strict replies.** So free models work. Ask for a strict JSON reply only when OpenRouter's model list says the model supports it; otherwise describe the format in the prompt and rely on the existing lenient parsing and validation. Decide: how descriptions handle free models' daily request limits, and which free models to test and name in the README.

## 2. Publishing

- [x] **Name and icon.** HeyJay, with a jay icon at 16, 32, 48 and 128 px (`icons/`).
- [x] **Open-source groundwork.** MIT license, README, release zip (`npm run release`).
- [ ] **First run without a key.** Keyword search works on install; the settings page explains what the OpenRouter key adds (descriptions, Ask, folder picks) and what it costs.
- [ ] **Screenshots and a short GIF.** In `docs/`, shared by the README (placeholders mark where), the website and the store listings.
- [ ] **Public GitHub repository.**
- [ ] **Website and privacy policy.** GitHub Pages from `docs/` on `main`: plain `index.html` and `privacy.html` with one stylesheet. The home page has what HeyJay does, the GIF, a few features, install links and links to the repository and the privacy policy. The privacy policy: bookmarks and settings stay in the browser; page text, bookmark details and questions go to OpenRouter only with the user's own key; no servers, no analytics.
- [ ] **Chrome Web Store listing.** One-time $5 developer account, single-purpose statement, description, screenshots, privacy policy link, data-use answers, and permission justifications, including access to all sites for reading pages to describe them.
- [ ] **Edge Add-ons listing.** Same package and texts, free account.

## 3. Later

- [ ] **Tidying.** Find duplicate bookmarks (same page under different URLs), dead links (pages that no longer load), and suggest a folder for each bookmark in Inbox using the existing folder pick. Organizing bookmarks is personal and this is a large feature, so only if people ask for it. Decide: where it lives (settings page or a panel action) and how fixes are confirmed.
- [ ] **Search by meaning (maybe).** Embed each bookmark's title, description, tags and uses once (an OpenRouter embeddings model), store the vectors locally, and blend similarity with the keyword ranking so "store files cheaply" finds S3-like tools with no shared words. Decide: model and cost per 1,000 bookmarks, when to re-embed, how to blend scores.
- [ ] **Local models (only if people ask).** Ollama or LM Studio instead of OpenRouter. Postponed because Ask sends the whole catalog with every question (about 40K tokens for 700 bookmarks), and a local model needs 30 s on a fast Mac and minutes on a typical one to read it, against a few seconds on OpenRouter. Worth doing only once Ask reads just the closest bookmarks (search by meaning). Descriptions and folder picks were fine locally (gemma4:e4b described 700 bookmarks in about 12 minutes).

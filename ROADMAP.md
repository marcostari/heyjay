# Roadmap to publication

Features first, one at a time, each specced, built and committed before the next. Then the publishing work. Later features wait until after publishing.

## 1. Features

- [x] **Chromium browsers.** Works in Chrome, Brave and Opera on Mac and in Edge and Brave on Windows. Vivaldi untested; Arc skipped (being discontinued). Firefox only if people ask for it; Safari skipped.
- [x] **Web search off.** A setting to turn off web search in Ask, which is paid whatever the model. Ask then answers from the bookmarks only, with no suggested sites.
- [x] **Models without strict replies.** Free models work: a strict JSON reply is asked for only when OpenRouter's model list says the model supports it, and reasoning is left on when the model can't turn it off. Hitting the free models' daily limit pauses descriptions until it resets and says so. The README says what kind of model to pick.

## 2. Publishing

- [x] **Name and icon.** HeyJay, with a jay icon at 16, 32, 48 and 128 px (`icons/`).
- [x] **Open-source groundwork.** MIT license, README, release zip (`npm run release`).
- [x] **First run without a key.** Keyword search works on install; the settings page explains what the OpenRouter key adds (descriptions, Ask, folder picks) and what it costs, without amounts, which change.
- [x] **Screenshots and a short GIF.** In `docs/`, captured by `npm run media` from the real UI with sample bookmarks, and shared by the README, the website and the store listings. The screenshots are 1280×800 at 2x; the store listings need them scaled to 1280×800.
- [ ] **Public GitHub repository.** Then turn on GitHub Pages from `docs/` on `main`, which serves the website at marcostari.github.io/heyjay.
- [x] **Website and privacy policy.** `docs/index.html` (what HeyJay does, the GIF, an interactive grid of features run by `docs/site.js`, getting started) and `docs/privacy.html` (what stays in the browser, what goes to OpenRouter and only with the user's key, why each permission), sharing `docs/style.css`. Download links point to the latest GitHub release until the store listings exist.
- [ ] **Chrome Web Store listing.** One-time $5 developer account, single-purpose statement, description, screenshots, privacy policy link, data-use answers, and permission justifications, including access to all sites for reading pages to describe them.
- [ ] **Edge Add-ons listing.** Same package and texts, free account.

## 3. Later

- [ ] **Tidying.** Find duplicate bookmarks (same page under different URLs), dead links (pages that no longer load), and suggest a folder for each bookmark in Inbox using the existing folder pick. Organizing bookmarks is personal and this is a large feature, so only if people ask for it. Decide: where it lives (settings page or a panel action) and how fixes are confirmed.
- [ ] **Search by meaning (maybe).** Embed each bookmark's title, description, tags and uses once (an OpenRouter embeddings model), store the vectors locally, and blend similarity with the keyword ranking so "store files cheaply" finds S3-like tools with no shared words. Decide: model and cost per 1,000 bookmarks, when to re-embed, how to blend scores.
- [ ] **Local models (only if people ask).** Ollama or LM Studio instead of OpenRouter. Postponed because Ask sends the whole catalog with every question (about 40K tokens for 700 bookmarks), and a local model needs 30 s on a fast Mac and minutes on a typical one to read it, against a few seconds on OpenRouter. Worth doing only once Ask reads just the closest bookmarks (search by meaning). Descriptions and folder picks were fine locally (gemma4:e4b described 700 bookmarks in about 12 minutes).

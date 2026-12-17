# Roadmap to publication

Features first, one at a time, each specced, built and committed before the next. Then the publishing work. Later features wait until after publishing.

## 1. Features

- [ ] **Chromium browsers.** Load and test in Edge, Brave, Arc, Opera and Vivaldi; fix what breaks (the `_favicon` endpoint may be missing in some, and needs a fallback). Firefox only if people ask for it; Safari skipped.

## 2. Publishing

- [ ] **Name and icon.** A name without "Spotlight" (Apple trademark) and a matching icon in the sizes the stores ask for.
- [ ] **Open source.** Public GitHub repository, MIT license, README with screenshots and a short GIF, how to build a release zip.
- [ ] **First run without a key.** Keyword search works on install; the settings page explains what the OpenRouter key adds (descriptions, Ask, folder picks) and what it costs.
- [ ] **Privacy policy.** A short page (e.g. GitHub Pages): bookmarks and settings stay in the browser; page text, bookmark details and questions go to OpenRouter only with the user's own key; no servers, no analytics.
- [ ] **Chrome Web Store listing.** One-time $5 developer account, single-purpose statement, description, screenshots, data-use answers, and permission justifications, including access to all sites for reading pages to describe them.
- [ ] **Edge Add-ons listing.** Same package and texts, free account.

## 3. Later

- [ ] **Tidying.** Find duplicate bookmarks (same page under different URLs), dead links (pages that no longer load), and suggest a folder for each bookmark in Inbox using the existing folder pick. Organizing bookmarks is personal and this is a large feature, so only if people ask for it. Decide: where it lives (settings page or a panel action) and how fixes are confirmed.
- [ ] **Search by meaning (maybe).** Embed each bookmark's title, description, tags and uses once (an OpenRouter embeddings model), store the vectors locally, and blend similarity with the keyword ranking so "store files cheaply" finds S3-like tools with no shared words. Decide: model and cost per 1,000 bookmarks, when to re-embed, how to blend scores.
- [ ] **Local models (only if people ask).** Ollama or LM Studio instead of OpenRouter. Postponed because Ask sends the whole catalog with every question (about 40K tokens for 700 bookmarks), and a local model needs 30 s on a fast Mac and minutes on a typical one to read it, against a few seconds on OpenRouter. Worth doing only once Ask reads just the closest bookmarks (search by meaning). Descriptions and folder picks were fine locally (gemma4:e4b described 700 bookmarks in about 12 minutes).

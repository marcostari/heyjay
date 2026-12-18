# HeyJay

A smarter search for the bookmarks you already have.

![Pressing the shortcut opens HeyJay over the page; asking how to take payments answers with Stripe, Lemon Squeezy and Paddle from the bookmarks, and Enter opens Paddle, picked with the arrow keys.](docs/demo.gif)

HeyJay adds a fast, no bs search to your browser's own bookmarks. There's no new app to move to and no account to create: keep saving bookmarks the way you always have, and press a shortcut on any page to find them.

- **Search by what a page is about.** AI reads each bookmarked page once and describes it, so "scrape a website" finds the right tool even when its title doesn't say so.
- **Zero maintenance.** New bookmarks are described in the background, however many you have.
- **Knows where new bookmarks go.** When you add a page, HeyJay suggests the right folder among yours.
- **Free to run.** Searching your bookmarks costs nothing. A small model of your choice can describe each bookmark once to make the search more accurate, and lets you find bookmarks by asking questions. Paid models cost very little, and free ones cost nothing.
- **Light and quick.** Opens instantly and works from the keyboard. No account, no servers of its own.

Works in Chrome, Edge, Brave and Opera.

<p>
<img src="docs/search.png" width="49%" alt="Searching &quot;scrape a website&quot; finds Firecrawl, ScrapingBee, Apify and Browserless by their descriptions.">
<img src="docs/ask.png" width="49%" alt="Asking how to take payments answers with Stripe, Lemon Squeezy and Paddle from the bookmarks, plus suggested sites.">
<img src="docs/add.png" width="49%" alt="Adding a CSS grid guide suggests the Dev › Frontend › CSS folder.">
<img src="docs/settings.png" width="49%" alt="The settings page with the OpenRouter key, the model and the description progress.">
</p>

## Install

1. Download the zip from the latest release and unzip it, or clone this repository.
2. Open `chrome://extensions` (`edge://extensions` in Edge) and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder.

## Turn on AI descriptions

Out of the box, HeyJay matches words in your bookmarks' titles, addresses and folder names. To also match what each page is about:

1. Get an API key from [OpenRouter](https://openrouter.ai/keys).
2. Open HeyJay's settings and paste the key.
3. Click **Describe now**. New bookmarks are described automatically from then on.

The key also lets you ask questions and get folder suggestions when you add a bookmark.

You can pick any model on OpenRouter in the settings. A small, fast, inexpensive one is enough. Models that support structured outputs give the most reliable replies, and very small ones (a few billion parameters) may return nothing usable. Free models (ids ending in `:free`) cost nothing. OpenRouter allows 50 free-model requests a day in total, or 1,000 once you've bought $10 of credits, and each request describes 10 bookmarks. Your [OpenRouter privacy settings](https://openrouter.ai/settings/privacy) may block some free models, since some of their providers log prompts.

## Use

Press <kbd>⌘</kbd><kbd>⇧</kbd><kbd>Space</kbd> on any page.

| Keys                      | Action                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| <kbd>↑</kbd> <kbd>↓</kbd> | Select                                                                                                                            |
| <kbd>↩</kbd>              | Open                                                                                                                              |
| <kbd>⌘</kbd><kbd>↩</kbd>  | Open in a new tab                                                                                                                 |
| <kbd>⇧</kbd><kbd>↩</kbd>  | Ask what you typed as a question: matching bookmarks plus a few sites from the web (web search can be turned off in the settings) |
| <kbd>⌘</kbd><kbd>,</kbd>  | Settings                                                                                                                          |
| <kbd>esc</kbd>            | Close                                                                                                                             |

On Windows, use <kbd>Ctrl</kbd> in place of <kbd>⌘</kbd>.

The bookmark button in the search adds the current page, or edits it if it's already bookmarked. To change the shortcut, click it in the settings.

## Develop

No build step and no runtime dependencies. Load the repository folder unpacked, and reload the extension after a change. Run `npm install` once for the formatter.

- `npm test` runs the tests.
- Code is formatted with [Prettier](https://prettier.io), indented with tabs 4 wide. VS Code formats on save once you install the recommended Prettier extension; other editors pick up `.editorconfig` and need their own Prettier integration. `npm run format` formats everything, `npm run format:check` checks it.
- `npm run media` captures the screenshots, GIF and website video in `docs/`, and the Chrome Web Store images in `store/`, from the real UI with sample bookmarks (`scripts/media/`). It needs Google Chrome and ffmpeg.
- `npm run try -- <bookmarks.html>` describes a sample of your exported bookmarks with the extension's prompt, to check a prompt or model change. It reads your OpenRouter key from `.env` (see `.env.example`).

## Release

1. Raise `version` in `manifest.json`, commit, and tag the commit (e.g. `v0.2.0`).
2. Run `npm run release`. It zips the extension from the last commit into `dist/heyjay-<version>.zip`.

## License

[MIT](LICENSE)

// The feature tiles' mini UIs: a sample search, the shortcut keys, the price toggle, Ask and folder picks.
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) =>
	Object.assign(document.createElement(tag), {
		className: cls || "",
		textContent: text || "",
	});
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- sample bookmarks and search ----

const COLORS = [
	"#ff8c6b",
	"#3d2bff",
	"#33a1e8",
	"#d36fd0",
	"#5fae32",
	"#f2a516",
	"#7f8bff",
];
const BOOKMARKS = [
	[
		"Firecrawl",
		"firecrawl.dev",
		"Crawls websites and turns pages into clean markdown for AI.",
		"web scraping crawler scrape website markdown",
	],
	[
		"Apify",
		"apify.com",
		"Runs web scrapers and browser automations in the cloud.",
		"web scraping automation scrape website extract data",
	],
	[
		"Browserless",
		"browserless.io",
		"Hosted headless Chrome for Puppeteer and Playwright.",
		"headless browser scrape website screenshot",
	],
	[
		"ScrapingBee",
		"scrapingbee.com",
		"Scraping API that handles proxies and headless browsers.",
		"web scraping api proxy scrape website",
	],
	[
		"Crawlee",
		"crawlee.dev",
		"Library for building reliable crawlers in JavaScript and Python.",
		"web scraping crawler library scrape website",
	],
	[
		"Bright Data",
		"brightdata.com",
		"Proxies and ready-made datasets for scraping at scale.",
		"proxy datasets web scraping scrape website",
	],
	[
		"Qdrant",
		"qdrant.tech",
		"Open-source vector database for similarity search and RAG.",
		"vector database db embeddings semantic search rag",
	],
	[
		"Pinecone",
		"pinecone.io",
		"Managed vector database for semantic search.",
		"vector database db embeddings semantic search",
	],
	[
		"Upstash",
		"upstash.com",
		"Serverless Redis, queues and vector storage.",
		"redis queue vector database cache",
	],
	[
		"Resend",
		"resend.com",
		"Email API for developers, with React templates.",
		"email api send emails transactional",
	],
	[
		"Postmark",
		"postmarkapp.com",
		"Transactional email with fast, reliable delivery.",
		"email api send emails transactional password reset",
	],
	[
		"Mailtrap",
		"mailtrap.io",
		"Catches and inspects test emails before they go out.",
		"email testing sandbox send emails",
	],
	[
		"Coolors",
		"coolors.co",
		"Color palette generator for exploring and exporting palettes.",
		"color palette colors pick generator",
	],
	[
		"Figma",
		"figma.com",
		"Collaborative interface design in the browser.",
		"design ui prototype mockup",
	],
	[
		"Supabase",
		"supabase.com",
		"Hosted Postgres with auth, storage and realtime APIs.",
		"postgres database host auth backend",
	],
	[
		"Neon",
		"neon.tech",
		"Serverless Postgres with branching and scale to zero.",
		"postgres database host serverless",
	],
	[
		"Stripe",
		"stripe.com",
		"Payments, subscriptions and invoicing APIs.",
		"payments billing subscriptions checkout take",
	],
	[
		"Lemon Squeezy",
		"lemonsqueezy.com",
		"Sells software and subscriptions, handling sales tax.",
		"payments merchant subscriptions tax sell",
	],
	[
		"Paddle",
		"paddle.com",
		"Billing for SaaS that covers payments and tax.",
		"payments billing saas tax",
	],
].map(([title, domain, description, words], i) => ({
	title,
	domain,
	description,
	words,
	color: COLORS[i % COLORS.length],
}));
const find = (title) => BOOKMARKS.find((b) => b.title === title);

const STOP = new Set(
	"a an the to for of in on my i me how do what can where is it with and or".split(
		" ",
	),
);
const stem = (w) => w.replace(/(ing|ers|er|ed|es|s|e)$/, "");
const words = (s) =>
	s
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean);

function search(query) {
	const tokens = words(query)
		.filter((t) => !STOP.has(t))
		.map(stem)
		.filter(Boolean);
	if (!tokens.length) return [];
	return BOOKMARKS.map((b) => {
		const fields = [
			[words(b.title), 3],
			[words(b.words), 2],
			[words(b.description), 1],
		];
		let score = 0;
		for (const t of tokens) {
			let best = 0;
			for (const [ws, w] of fields)
				if (w > best && ws.some((x) => stem(x).startsWith(t))) best = w;
			score += best;
		}
		return { b, score };
	})
		.filter((r) => r.score > 0)
		.sort((x, y) => y.score - x.score)
		.slice(0, 6)
		.map((r) => r.b);
}

// A result row as the extension draws it.
function row(b, second, delay = 0) {
	const r = el("div", "row");
	r.style.animationDelay = `${delay}s`;
	// Sites that aren't bookmarked get a globe, since there's no favicon for them.
	const fav = el(
		"span",
		b.color ? "fav" : "fav globe",
		b.color ? b.title[0] : "",
	);
	if (b.color) fav.style.setProperty("--c", b.color);
	else
		fav.innerHTML =
			'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
	const text = el("div");
	const line = el("div", "line");
	line.append(el("b", "", b.title), el("small", "", b.domain));
	text.append(line, el("div", "desc", second || b.description));
	r.append(fav, text);
	return r;
}

const q = $("q");
function showResults() {
	const found = search(q.value);
	const empty = q.value.trim()
		? [
				el(
					"div",
					"empty",
					"No sample bookmark fits. Try one of the searches above.",
				),
			]
		: [];
	$("results").replaceChildren(
		...(found.length ? found.map((b, i) => row(b, "", i * 0.04)) : empty),
	);
}
q.addEventListener("input", showResults);
$("tries").addEventListener("click", (e) => {
	if (e.target.tagName !== "BUTTON") return;
	q.value = e.target.textContent;
	showResults();
});
showResults();

// ---- shortcut keys ----

if (!/Mac|iPhone|iPad/.test(navigator.userAgent)) $("mod").textContent = "Ctrl";
const keys = Object.fromEntries(
	[...document.querySelectorAll(".keys button")].map((k) => [
		k.dataset.key,
		k,
	]),
);
const held = new Set();
let openedTimer = 0;
function press(key, on) {
	keys[key].classList.toggle("down", on);
	if (on) held.add(key);
	else held.delete(key);
	if (held.size < 3) return;
	const o = $("opened");
	o.classList.add("on");
	o.lastChild.textContent = "HeyJay is open.";
	clearTimeout(openedTimer);
	openedTimer = setTimeout(() => {
		o.classList.remove("on");
		o.lastChild.textContent = "Tap all three";
	}, 2200);
}
for (const [key, button] of Object.entries(keys)) {
	// A tap holds the key down for a moment, so three quick taps count as pressing them together.
	button.addEventListener("click", () => {
		press(key, true);
		setTimeout(() => press(key, false), 900);
	});
}
const KEYS = { Meta: "mod", Control: "mod", Shift: "shift", " ": "space" };
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
addEventListener(
	"keydown",
	(e) => KEYS[e.key] && !typing() && press(KEYS[e.key], true),
);
addEventListener("keyup", (e) => KEYS[e.key] && press(KEYS[e.key], false));
addEventListener("blur", () =>
	Object.values(KEYS).forEach((k) => press(k, false)),
);

// ---- price ----

$("model").addEventListener("click", (e) => {
	if (e.target.tagName !== "BUTTON") return;
	const free = e.target === e.currentTarget.firstElementChild;
	for (const b of e.currentTarget.children)
		b.classList.toggle("on", b === e.target);
	const price = $("price");
	price.textContent = free ? "$0" : "1¢";
	price.classList.remove("pop");
	void price.offsetWidth; // restart the animation
	price.classList.add("pop");
	$("priceNote").textContent = free
		? "Search and AI, both free."
		: "Search stays free. AI costs about a cent a question.";
});

// ---- ask ----

const QUESTIONS = [
	{
		answer: "Stripe is the most flexible way to take payments and subscriptions. Lemon Squeezy and Paddle also handle sales tax for you.",
		matches: [
			["Stripe", "Checkout, subscriptions and invoicing APIs"],
			["Lemon Squeezy", "Sells software and handles VAT for you"],
			["Paddle", "SaaS billing that covers payments and tax"],
		],
		suggestions: [
			[
				"Polar",
				"polar.sh",
				"Merchant of record for developers selling digital products",
			],
			[
				"Chargebee",
				"chargebee.com",
				"Subscription billing on top of your payment provider",
			],
		],
	},
	{
		answer: "Supabase gives you Postgres with auth and storage built in. Neon is serverless Postgres that scales to zero.",
		matches: [
			["Supabase", "Postgres plus auth, storage and realtime"],
			["Neon", "Serverless Postgres with branching"],
		],
		suggestions: [
			[
				"Railway",
				"railway.com",
				"Deploys apps and Postgres databases from a repo",
			],
			[
				"Aiven",
				"aiven.io",
				"Managed Postgres on the cloud of your choice",
			],
		],
	},
];
const PHRASES = [
	"Rummaging through bookmarks…",
	"Connecting the dots…",
	"Brewing a fresh pot of answers…",
	"Shaking the link tree…",
	"Lining up the ducks…",
];
let question = 0;
let asking = 0;
function status(text) {
	const s = el("div", "status");
	s.append(el("span", "spin"), text);
	return s;
}
$("questions").addEventListener("click", (e) => {
	if (e.target.tagName !== "BUTTON") return;
	question = [...e.currentTarget.children].indexOf(e.target);
	for (const b of e.currentTarget.children)
		b.classList.toggle("on", b === e.target);
	$("question").textContent = e.target.textContent;
	ask();
});
function ask() {
	const mine = ++asking;
	$("answer").replaceChildren(
		status(PHRASES[Math.floor(Math.random() * PHRASES.length)]),
	);
	setTimeout(
		() => {
			if (mine !== asking) return;
			const { answer, matches, suggestions } = QUESTIONS[question];
			const list = el("div", "list");
			list.append(
				...matches.map(([t, reason], i) =>
					row(find(t), reason, 0.15 + i * 0.1),
				),
			);
			// Sites found on the web that aren't bookmarked, under their own header as in the extension.
			const web = el("div", "list");
			const delay = 0.15 + matches.length * 0.1;
			const header = el("div", "section", "Suggestions");
			header.style.animationDelay = `${delay}s`;
			web.append(
				header,
				...suggestions.map(([title, domain, reason], i) =>
					row({ title, domain }, reason, delay + 0.1 * (i + 1)),
				),
			);
			$("answer").replaceChildren(
				el("div", "answer-text", answer),
				list,
				web,
			);
		},
		calm ? 300 : 1300,
	);
}
$("ask").addEventListener("click", ask);

// ---- folder picks ----

const PAGES = [
	["CSS grid layout - CSS | MDN", ["Dev", "Frontend", "CSS"]],
	["Realtime Colors", ["Design", "Colors"]],
	["Use the index, Luke", ["Dev", "Databases"]],
];
let pageIndex = -1;
let filing = 0;
function file() {
	const mine = ++filing;
	pageIndex = (pageIndex + 1) % PAGES.length;
	const [title, trail] = PAGES[pageIndex];
	$("fileTitle").textContent = title;
	$("trail").replaceChildren(el("span", "", "Bookmarks bar"));
	$("fileNote").replaceChildren(el("span", "spin"), "Choosing folder…");
	setTimeout(
		() => {
			if (mine !== filing) return;
			$("fileNote").replaceChildren();
			const parts = trail
				.slice(0, -1)
				.map((name) => el("span", "", `${name} › `));
			$("trail").replaceChildren(
				...parts,
				el("strong", "", trail.at(-1)),
			);
		},
		calm ? 300 : 1000,
	);
}
$("save").addEventListener("click", file);
$("fileTitle").textContent = PAGES[0][0];
$("trail").textContent = "Bookmarks bar";

// Ask and the folder pick play once when they come into view.
const seen = new IntersectionObserver(
	(entries) => {
		for (const e of entries) {
			if (!e.isIntersecting) continue;
			seen.unobserve(e.target);
			if (e.target.classList.contains("t-ask")) ask();
			else file();
		}
	},
	{ threshold: 0.6 },
);
seen.observe(document.querySelector(".t-ask"));
seen.observe(document.querySelector(".t-file"));

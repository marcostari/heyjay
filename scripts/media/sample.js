// Sample bookmarks of well-known public sites, so no one's real bookmarks are shown: developer tools for the README
// and store media, everyday sites for the website (?set=everyday).
// [folder path under the Bookmarks bar, title, url, description, tags, uses]
const TECH = [
	[
		"Dev/Scraping",
		"Firecrawl",
		"https://www.firecrawl.dev",
		"API that crawls websites and turns pages into clean markdown or structured data for LLMs.",
		["web scraping", "crawler", "markdown", "llm data"],
		["scrape a website", "crawl a site", "turn pages into markdown"],
	],
	[
		"Dev/Scraping",
		"Apify",
		"https://apify.com",
		"Cloud platform for running web scrapers and browser automations, with a store of ready-made ones.",
		["web scraping", "automation", "crawler", "data extraction"],
		["scrape a website", "extract data from pages", "schedule scrapers"],
	],
	[
		"Dev/Scraping",
		"Browserless",
		"https://www.browserless.io",
		"Hosted headless Chrome for running Puppeteer and Playwright scripts at scale.",
		["headless browser", "puppeteer", "playwright", "scraping"],
		["run headless chrome", "scrape a website", "screenshot pages"],
	],
	[
		"Dev/Scraping",
		"ScrapingBee",
		"https://www.scrapingbee.com",
		"Web scraping API that handles proxies and headless browsers so requests don't get blocked.",
		["web scraping", "scraping api", "proxy"],
		["scrape a website", "avoid bot blocking"],
	],
	[
		"Dev/Email",
		"Resend",
		"https://resend.com",
		"Email API for developers, with simple SDKs and React Email templates.",
		["email api", "transactional email", "smtp"],
		["send transactional email", "send emails from my app"],
	],
	[
		"Dev/Email",
		"Postmark",
		"https://postmarkapp.com",
		"Transactional email service focused on fast, reliable delivery.",
		["email api", "transactional email", "deliverability"],
		["send password reset emails", "send transactional email"],
	],
	[
		"Dev/Email",
		"Mailtrap",
		"https://mailtrap.io",
		"Email sandbox for catching and inspecting test emails, plus a sending API.",
		["email testing", "sandbox", "smtp"],
		["test emails before sending", "inspect email html"],
	],
	[
		"Dev/Email",
		"React Email",
		"https://react.email",
		"Components for building responsive HTML emails with React.",
		["email templates", "react", "html email"],
		["build email templates", "preview emails"],
	],
	[
		"Dev/Payments",
		"Stripe",
		"https://stripe.com",
		"Payments platform with APIs for checkout, subscriptions and invoicing.",
		["payments", "billing", "subscriptions", "checkout"],
		["accept payments", "charge subscriptions", "send invoices"],
	],
	[
		"Dev/Payments",
		"Lemon Squeezy",
		"https://www.lemonsqueezy.com",
		"Merchant of record for selling software and subscriptions, handling global sales tax.",
		["payments", "merchant of record", "subscriptions", "sales tax"],
		["sell software online", "handle vat", "accept payments"],
	],
	[
		"Dev/Payments",
		"Paddle",
		"https://www.paddle.com",
		"Merchant of record billing platform for SaaS, covering payments, tax and subscriptions.",
		["payments", "merchant of record", "saas billing"],
		["bill saas customers", "handle sales tax"],
	],
	[
		"Dev/Databases",
		"Supabase",
		"https://supabase.com",
		"Hosted Postgres with auth, storage and realtime APIs, as a ready-made backend.",
		["postgres", "database", "auth", "backend"],
		["host a postgres database", "add auth to my app"],
	],
	[
		"Dev/Databases",
		"Neon",
		"https://neon.tech",
		"Serverless Postgres with database branching and scale to zero.",
		["postgres", "serverless database", "branching"],
		["host a postgres database", "branch a database for previews"],
	],
	[
		"Dev/Databases",
		"Qdrant",
		"https://qdrant.tech",
		"Open-source vector database for similarity search and RAG.",
		["vector db", "vector database", "embeddings", "similarity search"],
		["store embeddings", "semantic search", "build rag"],
	],
	[
		"Dev/Databases",
		"Pinecone",
		"https://www.pinecone.io",
		"Managed vector database for semantic search and retrieval.",
		["vector db", "vector database", "embeddings"],
		["store embeddings", "semantic search"],
	],
	[
		"Dev/Databases",
		"Turso",
		"https://turso.tech",
		"Hosted SQLite databases that replicate close to your users.",
		["sqlite", "database", "edge", "libsql"],
		["host a sqlite database", "database per user"],
	],
	[
		"Dev/Databases",
		"Upstash",
		"https://upstash.com",
		"Serverless Redis, queues and vector storage, priced per request.",
		["redis", "serverless", "queue", "vector database"],
		["cache data", "rate limit an api", "store embeddings"],
	],
	[
		"Dev/Hosting",
		"Vercel",
		"https://vercel.com",
		"Hosting for frontend frameworks, with a preview deployment for every push.",
		["hosting", "deploy", "frontend", "previews"],
		["deploy a next.js app", "preview pull requests"],
	],
	[
		"Dev/Hosting",
		"Fly.io",
		"https://fly.io",
		"Runs app containers on servers close to users around the world.",
		["hosting", "containers", "edge"],
		["deploy a docker app", "run servers near users"],
	],
	[
		"Dev/Hosting",
		"Cloudflare R2",
		"https://developers.cloudflare.com/r2/",
		"S3-compatible object storage with no egress fees.",
		["object storage", "s3", "file storage"],
		["store files cheaply", "serve images"],
	],
	[
		"Dev/Frontend",
		"Tailwind CSS",
		"https://tailwindcss.com",
		"Utility-first CSS framework for styling directly in markup.",
		["css framework", "tailwind", "styling"],
		["style a web app", "build responsive layouts"],
	],
	[
		"Dev/Frontend",
		"shadcn/ui",
		"https://ui.shadcn.com",
		"Copy-paste React components built on Radix and Tailwind.",
		["react components", "ui library", "tailwind"],
		["build a react ui", "add accessible components"],
	],
	[
		"Dev/Frontend",
		"Can I use",
		"https://caniuse.com",
		"Browser support tables for web platform features.",
		["browser support", "compatibility", "css", "javascript"],
		["check browser support", "find feature compatibility"],
	],
	[
		"Dev/AI",
		"OpenRouter",
		"https://openrouter.ai",
		"One API for hundreds of language models, with unified pricing.",
		["llm api", "ai models", "gateway"],
		["call an llm", "compare ai models"],
	],
	[
		"Dev/AI",
		"Hugging Face",
		"https://huggingface.co",
		"Hub for open machine learning models, datasets and demos.",
		["machine learning", "models", "datasets"],
		["find an open model", "download a dataset"],
	],
	[
		"Dev/AI",
		"Ollama",
		"https://ollama.com",
		"Runs open language models locally on your computer.",
		["local llm", "ai models", "offline"],
		["run an llm locally", "try open models"],
	],
	[
		"Design/Colors",
		"Coolors",
		"https://coolors.co",
		"Color palette generator for quickly exploring and exporting palettes.",
		["color palette", "colors", "generator"],
		["pick a color palette", "find matching colors"],
	],
	[
		"Design/Icons",
		"Heroicons",
		"https://heroicons.com",
		"Free SVG icons from the makers of Tailwind CSS.",
		["icons", "svg", "ui"],
		["find svg icons", "add icons to a ui"],
	],
	[
		"Design/Icons",
		"Lucide",
		"https://lucide.dev",
		"Open-source icon library with packages for most frameworks.",
		["icons", "svg", "open source"],
		["find svg icons", "use icons in react"],
	],
	[
		"Design/Illustrations",
		"unDraw",
		"https://undraw.co",
		"Free open-source illustrations with a customizable accent color.",
		["illustrations", "svg", "free"],
		["find illustrations", "decorate a landing page"],
	],
	[
		"Design",
		"Figma",
		"https://www.figma.com",
		"Collaborative interface design and prototyping in the browser.",
		["design tool", "ui design", "prototyping"],
		["design a ui", "prototype an app"],
	],
	[
		"Design",
		"Excalidraw",
		"https://excalidraw.com",
		"Virtual whiteboard for hand-drawn style diagrams.",
		["whiteboard", "diagrams", "sketching"],
		["draw a diagram", "sketch an architecture"],
	],
	[
		"Reading",
		"The Twelve-Factor App",
		"https://12factor.net",
		"Methodology for building web apps that deploy and scale cleanly.",
		["architecture", "saas", "best practices"],
		["learn app architecture", "configure apps with env vars"],
	],
	[
		"Reading",
		"Web Vitals",
		"https://web.dev/articles/vitals",
		"Guide to the Core Web Vitals metrics for page loading, interactivity and stability.",
		["performance", "core web vitals", "seo"],
		["speed up page loads", "measure page performance"],
	],
];

const EVERYDAY = [
	[
		"Recipes",
		"Budget Bytes",
		"https://www.budgetbytes.com",
		"Cheap, easy recipes with the cost of every serving worked out.",
		["recipes", "budget meals", "dinner"],
		["cook cheap dinners", "plan meals on a budget"],
	],
	[
		"Recipes",
		"BBC Good Food",
		"https://www.bbcgoodfood.com",
		"Tested recipes for quick weeknight dinners, baking and meal plans.",
		["recipes", "dinner", "baking"],
		["cook a quick dinner", "find a cake recipe"],
	],
	[
		"Recipes",
		"Supercook",
		"https://www.supercook.com",
		"Finds recipes you can make with the ingredients you already have.",
		["recipes", "ingredients", "leftovers"],
		["cook with what's in my fridge", "use up leftovers"],
	],
	[
		"Recipes",
		"Serious Eats",
		"https://www.seriouseats.com",
		"Recipes and cooking techniques, with the science behind them.",
		["recipes", "cooking techniques", "food science"],
		["learn to cook better", "cook the perfect steak"],
	],
	[
		"Recipes/Baking",
		"King Arthur Baking",
		"https://www.kingarthurbaking.com",
		"Baking recipes and guides, from sourdough to birthday cakes.",
		["baking", "bread", "cakes"],
		["bake bread", "bake a birthday cake"],
	],
	[
		"Travel",
		"Rome2Rio",
		"https://www.rome2rio.com",
		"Shows every way to get between two places, by train, bus, plane or ferry.",
		["travel", "routes", "trains", "flights"],
		["get from one city to another", "plan a trip"],
	],
	[
		"Travel",
		"The Man in Seat 61",
		"https://www.seat61.com",
		"Train travel guides for routes all over the world, step by step.",
		["train travel", "rail", "europe"],
		["travel by train", "plan a trip by train"],
	],
	[
		"Travel",
		"Skyscanner",
		"https://www.skyscanner.net",
		"Compares flight prices across airlines and dates.",
		["flights", "cheap flights", "travel"],
		["find cheap flights", "plan a trip"],
	],
	[
		"Travel",
		"Atlas Obscura",
		"https://www.atlasobscura.com",
		"Curious and hidden places worth a visit around the world.",
		["travel", "places", "things to see"],
		["find unusual places to visit", "plan a trip"],
	],
	[
		"Money",
		"Wise",
		"https://wise.com",
		"Spend and send money abroad at the real exchange rate.",
		["money abroad", "exchange rate", "travel card"],
		["pay abroad without fees", "send money abroad"],
	],
	[
		"Money",
		"Splitwise",
		"https://www.splitwise.com",
		"Splits shared bills and keeps track of who owes whom.",
		["shared expenses", "bills", "friends"],
		["split bills with friends", "share trip costs"],
	],
	[
		"Home/Repairs",
		"iFixit",
		"https://www.ifixit.com",
		"Free step-by-step repair guides for phones, laptops and appliances.",
		["repair guides", "fix", "electronics"],
		["fix a broken phone", "replace a laptop battery"],
	],
	[
		"Home/Garden",
		"Gardenate",
		"https://www.gardenate.com",
		"Tells you what to plant each month for your climate.",
		["gardening", "planting calendar", "vegetables"],
		["know what to plant now", "grow vegetables"],
	],
	[
		"Home/Garden",
		"RHS",
		"https://www.rhs.org.uk",
		"Plant advice and growing guides from the Royal Horticultural Society.",
		["gardening", "plants", "advice"],
		["find plants for shade", "care for houseplants"],
	],
	[
		"Learning",
		"Duolingo",
		"https://www.duolingo.com",
		"Learn a language in short daily lessons, like a game.",
		["languages", "lessons", "app"],
		["learn spanish", "practice a language daily"],
	],
	[
		"Learning",
		"Language Transfer",
		"https://www.languagetransfer.org",
		"Free audio courses that teach you to think in a new language.",
		["languages", "audio course", "free"],
		["learn spanish", "learn a language by listening"],
	],
	[
		"Learning",
		"Khan Academy",
		"https://www.khanacademy.org",
		"Free courses in maths, science and more, for every age.",
		["courses", "maths", "free learning"],
		["help with homework", "learn maths"],
	],
	[
		"Health",
		"Yoga With Adriene",
		"https://yogawithadriene.com",
		"Free yoga videos for every level, from five minutes to an hour.",
		["yoga", "exercise", "videos"],
		["do yoga at home", "stretch after running"],
	],
	[
		"Health",
		"Couch to 5K",
		"https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
		"Running plan that takes beginners to 5K in nine weeks.",
		["running", "beginners", "fitness"],
		["start running", "get fit"],
	],
	[
		"Hobbies",
		"Lichess",
		"https://lichess.org",
		"Free online chess, with puzzles and lessons.",
		["chess", "puzzles", "games"],
		["play chess online", "get better at chess"],
	],
	[
		"Hobbies",
		"Ravelry",
		"https://www.ravelry.com",
		"Knitting and crochet patterns shared by a huge community.",
		["knitting", "crochet", "patterns"],
		["find a knitting pattern", "learn to crochet"],
	],
	[
		"Gifts",
		"Etsy",
		"https://www.etsy.com",
		"Handmade and vintage gifts from independent sellers.",
		["gifts", "handmade", "vintage"],
		["find a unique gift", "buy handmade"],
	],
	[
		"Gifts",
		"Uncommon Goods",
		"https://www.uncommongoods.com",
		"Unusual gifts, many made by independent artists.",
		["gifts", "unusual gifts"],
		["find a gift for someone who has everything"],
	],
	[
		"Reading",
		"Goodreads",
		"https://www.goodreads.com",
		"Tracks the books you read and recommends what to read next.",
		["books", "reading list", "reviews"],
		["find my next book", "track books I've read"],
	],
	[
		"Reading",
		"Project Gutenberg",
		"https://www.gutenberg.org",
		"Free ebooks of classics whose copyright has run out.",
		["free ebooks", "classics"],
		["read classics for free"],
	],
	[
		"Work",
		"Notion",
		"https://www.notion.so",
		"Notes, docs and to-do lists in one workspace.",
		["notes", "docs", "tasks"],
		["take notes", "plan a project"],
	],
	[
		"Work",
		"Canva",
		"https://www.canva.com",
		"Easy designs for invitations, posters and social posts.",
		["design", "templates", "posters"],
		["make an invitation", "design a poster"],
	],
	[
		"Work",
		"Unsplash",
		"https://unsplash.com",
		"Free, beautiful photos you can use for anything.",
		["photos", "free images", "stock"],
		["find a free photo", "get a background image"],
	],
];

const DAY = 864e5;
// The rest of each set: the most opened bookmarks first, what the scenes search for and ask, the answer (matches by
// title), the earlier questions, the page HeyJay opens over and the page the add-bookmark scene files.
const SETS = {
	tech: {
		raw: TECH,
		search: "scrape a website",
		question: "how do I take payments in my app?",
		opened: [
			"Qdrant",
			"Stripe",
			"Supabase",
			"Firecrawl",
			"Resend",
			"Figma",
			"Vercel",
		],
		ask: {
			answer: "Stripe is the most flexible way to take one-off payments and subscriptions. Lemon Squeezy and Paddle also handle sales tax for you as merchant of record.",
			matches: [
				["Stripe", "Checkout, subscriptions and invoicing APIs"],
				[
					"Lemon Squeezy",
					"Sells software and subscriptions and handles VAT",
				],
				["Paddle", "SaaS billing that covers payments and tax"],
			],
			suggestions: [
				{
					name: "Polar",
					url: "https://polar.sh",
					domain: "polar.sh",
					reason: "Merchant of record for developers selling digital products",
				},
				{
					name: "Chargebee",
					url: "https://www.chargebee.com",
					domain: "chargebee.com",
					reason: "Subscription billing on top of your payment provider",
				},
			],
		},
		history: [
			"vector database for rag",
			"host a postgres db",
			"email api with react templates",
		],
		page: {
			url: "https://example.com/articles/shipping-side-projects",
			title: "Shipping side projects",
			colors: ["#7f8bff", "#efa3ff", "#ffda6b"],
		},
		add: {
			page: {
				url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout",
				title: "CSS grid layout - CSS | MDN",
				colors: ["#3d2bff", "#5fb7f0", "#b4ff7a"],
			},
			folder: "Dev/Frontend/CSS",
			enrichment: {
				description: "MDN guide to CSS grid layout.",
				tags: ["css grid"],
				uses: ["lay out a page with css grid"],
			},
		},
	},
	everyday: {
		raw: EVERYDAY,
		search: "travel abroad",
		question: "what can I cook from my fridge?",
		opened: [
			"Budget Bytes",
			"Duolingo",
			"Notion",
			"Skyscanner",
			"Etsy",
			"iFixit",
			"Canva",
		],
		ask: {
			answer: "Supercook finds recipes from the ingredients you already have. Budget Bytes and BBC Good Food have quick, cheap dinners to fill the gaps.",
			matches: [
				["Supercook", "Recipes from the ingredients you have"],
				["Budget Bytes", "Cheap, easy dinners with costs per serving"],
				["BBC Good Food", "Quick, tested weeknight dinners"],
			],
			suggestions: [
				{
					name: "Too Good To Go",
					url: "https://www.toogoodtogo.com",
					domain: "toogoodtogo.com",
					reason: "Rescues unsold food from shops and cafés nearby",
				},
				{
					name: "StillTasty",
					url: "https://www.stilltasty.com",
					domain: "stilltasty.com",
					reason: "How long food keeps in the fridge",
				},
			],
		},
		history: [
			"gift ideas for my sister",
			"plants that like shade",
			"train from paris to rome",
		],
		page: {
			url: "https://example.com/blog/weeknight-dinners",
			title: "Weeknight dinner ideas",
			colors: ["#7f8bff", "#efa3ff", "#ffda6b"],
		},
		add: {
			page: {
				url: "https://www.bbcgoodfood.com/recipes/easy-banana-bread",
				title: "Easy banana bread recipe | BBC Good Food",
				colors: ["#3d2bff", "#5fb7f0", "#b4ff7a"],
			},
			folder: "Recipes/Baking",
			enrichment: {
				description: "Easy banana bread recipe from BBC Good Food.",
				tags: ["banana bread", "baking"],
				uses: ["bake banana bread"],
			},
		},
	},
};
const set = SETS[new URLSearchParams(location.search).get("set")] || SETS.tech;
const { raw: RAW, opened: OPENED } = set;
const now = Date.now();

// Folder tree as folders() returns it: {id, parentId, path}, "1" being the Bookmarks bar.
export const FOLDERS = [{ id: "1", parentId: "0", path: "Bookmarks bar" }];
function folderId(path) {
	let parent = "1";
	let full = "Bookmarks bar";
	for (const name of path.split("/")) {
		full += " / " + name;
		let f = FOLDERS.find((x) => x.path === full);
		if (!f) {
			f = {
				id: String(100 + FOLDERS.length),
				parentId: parent,
				path: full,
			};
			FOLDERS.push(f);
		}
		parent = f.id;
	}
	return parent;
}
folderId(set.add.folder); // where the add-bookmark scene files its page
FOLDERS.push({ id: "2", parentId: "0", path: "Other bookmarks" });

// Index items as the worker builds them.
export const ITEMS = RAW.map(
	([path, title, url, description, tags, uses], i) => ({
		id: String(i + 1),
		parentId: folderId(path),
		url,
		title,
		domain: new URL(url).hostname.replace(/^www\./, ""),
		path: ["Bookmarks bar", ...path.split("/")],
		dateAdded: now - (i + 1) * 3 * DAY,
		description,
		tags,
		uses,
		opens: OPENED.includes(title)
			? { count: 12 - OPENED.indexOf(title), last: now - i * DAY }
			: undefined,
	}),
);

export const folderOf = (path) => FOLDERS.find((f) => f.path === path).id;

export const {
	search: SEARCH,
	question: QUESTION,
	history: HISTORY,
	page: PAGE,
	add: ADD,
} = set;
const byTitle = (t) => ITEMS.find((i) => i.title === t);
// An Ask reply as the worker returns it.
export const ASK = {
	...set.ask,
	matches: set.ask.matches.map(([t, reason]) => {
		const { url, title, domain, path, description, tags } = byTitle(t);
		return { url, title, domain, path, description, tags, reason };
	}),
};

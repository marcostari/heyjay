// Sample bookmarks for the README and store media: well-known public sites, so no one's real bookmarks are shown.
// [folder path under the Bookmarks bar, title, url, description, tags, uses]
const RAW = [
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

const DAY = 864e5;
// The most opened, first.
const OPENED = [
	"Qdrant",
	"Stripe",
	"Supabase",
	"Firecrawl",
	"Resend",
	"Figma",
	"Vercel",
];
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
folderId("Dev/Frontend/CSS"); // where the add-bookmark scene files its page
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

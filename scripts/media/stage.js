// Runs the real search UI and settings page against sample bookmarks, for scripts/media.mjs to capture.
// Scenes (?scene=): search, ask, add, settings, demo, marquee; ?set= picks the sample set (sample.js).
// The capture script drives them with real key presses.
import { search } from "../../lib/search.js";
import {
	ITEMS,
	FOLDERS,
	folderOf,
	ASK,
	SEARCH,
	QUESTION,
	HISTORY,
	PAGE,
	ADD,
} from "./sample.js";

const $ = (s) => document.querySelector(s);
const scene = new URLSearchParams(location.search).get("scene") || "search";
document.body.classList.add(scene);

const db = {
	askHistory: HISTORY.map((q) => ({
		q,
		answer: "",
		matches: [],
		suggestions: [],
	})),
	settings: {
		apiKey: "sk-or-v1-0000000000000000",
		model: "deepseek/deepseek-v4.1-flash-1214",
		webSearch: true,
	},
};

const pages = {
	page: PAGE,
	add: ADD.page,
	settings: { url: "chrome-extension://heyjay/options.html" },
};
let current =
	scene === "add"
		? pages.add
		: scene === "settings"
			? pages.settings
			: pages.page;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const favicon = (url) =>
	"https://fav.test/_favicon/?pageUrl=" +
	encodeURIComponent(url) +
	"&size=32";

function show(p) {
	current = p;
	const u = new URL(p.url);
	$(".address img").src =
		u.protocol === "chrome-extension:"
			? "/icons/icon-32.png"
			: favicon(p.url);
	$(".host").textContent =
		u.protocol === "chrome-extension:"
			? "HeyJay"
			: u.hostname.replace(/^www\./, "");
	$(".rest").textContent =
		u.protocol === "chrome-extension:"
			? "  " + p.url
			: u.pathname === "/"
				? ""
				: u.pathname;
	const [a, b, c] = p.colors || [];
	$(".page").style.cssText = `--a:${a};--b:${b};--c:${c}`;
}

async function handle(msg) {
	switch (msg.type) {
		case "search":
			return { seq: msg.seq, results: search(ITEMS, msg.q) };
		case "ask":
			await sleep(scene === "demo" ? 1500 : 0); // long enough to see the status line
			db.askHistory.unshift({ q: msg.q, ...ASK }); // as the worker saves it
			return { seq: msg.seq, ...ASK };
		case "bookmarkState":
			return {
				bookmark: null,
				folders: FOLDERS,
				fallbackId: "1",
				hasKey: true,
			};
		case "suggestFolder":
			await sleep(400);
			return {
				folderId: folderOf(
					["Bookmarks bar", ...ADD.folder.split("/")].join(" / "),
				),
				enrichment: ADD.enrichment,
			};
		case "suggestNewFolder":
			await sleep(600);
			return {
				parentId: folderOf(
					"Bookmarks bar / " + ADD.folder.split("/")[0],
				),
				title: "Reference",
			};
		case "open": {
			const item = ITEMS.find((i) => i.url === msg.url);
			show({
				url: msg.url,
				colors: ["#ff8c94", "#ffda6b", "#efa3ff"],
				title: item?.title,
			});
			return {};
		}
		case "status":
			return {
				total: 520,
				done: 486,
				failed: 0,
				hasKey: true,
				running: true,
				pausedUntil: 0,
				lastError: "",
				stopped: false,
			};
		default:
			return {};
	}
}

const stageChrome = {
	runtime: {
		getURL: (p) => "https://fav.test" + p,
		sendMessage(msg, cb) {
			const p = handle(msg);
			if (!cb) return p;
			p.then(cb);
		},
	},
	storage: {
		local: {
			get: async (k) => ({ [k]: db[k] }),
			set: async (o) => Object.assign(db, o),
			remove: async (k) => delete db[k],
		},
		onChanged: { addListener() {} },
	},
	commands: {
		getAll: async () => [{ name: "open-launcher", shortcut: "⇧⌘Space" }],
	},
	tabs: { create() {} },
};
globalThis.chrome = stageChrome;
globalThis.stageChrome = stageChrome;

await new Promise((resolve) => {
	const s = document.createElement("script");
	s.src = "/ui.js";
	s.onload = resolve;
	document.head.append(s);
});

const backdrop = $(".backdrop");
function openPanel() {
	const box = document.createElement("div");
	box.className = "box";
	$(".box").replaceWith(box);
	backdrop.hidden = false;
	HeyJayUI.mount(box.attachShadow({ mode: "open" }), {
		onClose: () => (backdrop.hidden = true),
		page: async () => ({
			url: current.url,
			title: current.title,
		}),
	});
}

async function showSettings() {
	const html = (await (await fetch("/options.html")).text()).replace(
		"<head>",
		'<head><base href="/"><script>window.chrome = parent.stageChrome;<\/script>',
	);
	const frame = document.createElement("iframe");
	frame.srcdoc = html;
	$(".viewport").replaceChildren(frame);
}

const captions = {
	search: "Find bookmarks by what they do",
	ask: "Ask, and your bookmarks answer",
	add: "Knows where new bookmarks go",
	settings: "Use any model, even a free one",
	marquee: "A smarter search for the bookmarks you already have",
};
$(".caption").textContent = captions[scene] || "";
show(current);
if (scene === "settings") await showSettings();
else if (scene !== "demo") openPanel();

// For the capture script.
globalThis.stage = {
	search: SEARCH,
	question: QUESTION,
	answer: ASK.answer,
	openPanel,
	keys(labels) {
		const k = $(".keys");
		k.replaceChildren(
			...labels.map((l) =>
				Object.assign(document.createElement("kbd"), {
					textContent: l,
				}),
			),
		);
		k.classList.toggle("show", labels.length > 0);
	},
};
document.body.dataset.ready = "1";

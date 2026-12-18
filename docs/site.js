// The feature tiles' mini UIs, built from the extension's own markup and styles (ui.js):
// a sample search, the shortcut keys, the price switch, Ask and the add-bookmark form.
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) =>
	Object.assign(document.createElement(tag), {
		className: cls || "",
		textContent: text || "",
	});
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The extension's icons (ui.js).
const ICONS = {
	gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
	bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
	globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`;
for (const s of document.querySelectorAll("[data-icon]"))
	s.innerHTML = icon(s.dataset.icon);

// ---- sample bookmarks and search ----

// [title, domain, folder, description, words]. Favicons are saved in favicons/<domain>.png.
const BOOKMARKS = [
	[
		"Budget Bytes",
		"budgetbytes.com",
		"Recipes",
		"Cheap, easy recipes with the cost of every serving.",
		"recipes cook dinner cheap budget meals",
	],
	[
		"BBC Good Food",
		"bbcgoodfood.com",
		"Recipes",
		"Tested recipes for quick weeknight dinners and baking.",
		"recipes cook dinner baking quick meals",
	],
	[
		"Supercook",
		"supercook.com",
		"Recipes",
		"Finds recipes from the ingredients you already have.",
		"recipes cook dinner ingredients fridge leftovers",
	],
	[
		"Serious Eats",
		"seriouseats.com",
		"Recipes",
		"Recipes and cooking techniques, with the science behind them.",
		"recipes cook techniques food science",
	],
	[
		"Allrecipes",
		"allrecipes.com",
		"Recipes",
		"Home cooks' recipes, with ratings and reviews.",
		"recipes cook dinner ratings reviews",
	],
	[
		"Love and Lemons",
		"loveandlemons.com",
		"Recipes",
		"Fresh vegetarian recipes for every season.",
		"recipes cook dinner vegetarian healthy",
	],
	[
		"Rome2Rio",
		"rome2rio.com",
		"Travel",
		"Shows every way between two places, by train, bus, plane or ferry.",
		"travel trip plan route train bus flights",
	],
	[
		"The Man in Seat 61",
		"seat61.com",
		"Travel",
		"Train travel guides for routes all over the world.",
		"travel trip plan train rail europe guide",
	],
	[
		"Skyscanner",
		"skyscanner.net",
		"Travel",
		"Compares flight prices across airlines and dates.",
		"travel trip plan flights cheap tickets",
	],
	[
		"Atlas Obscura",
		"atlasobscura.com",
		"Travel",
		"Curious and hidden places worth a visit around the world.",
		"travel trip plan places visit things to see",
	],
	[
		"Airbnb",
		"airbnb.com",
		"Travel",
		"Homes and rooms to stay in around the world.",
		"travel trip plan stay homes rooms",
	],
	[
		"Lonely Planet",
		"lonelyplanet.com",
		"Travel",
		"Travel guides and itineraries for places everywhere.",
		"travel trip plan guides itinerary",
	],
	[
		"iFixit",
		"ifixit.com",
		"Repairs",
		"Free step-by-step repair guides for phones, laptops and appliances.",
		"fix repair broken phone laptop battery guide",
	],
	[
		"Duolingo",
		"duolingo.com",
		"Languages",
		"Learn a language in short daily lessons, like a game.",
		"learn language spanish french lessons app",
	],
	[
		"Language Transfer",
		"languagetransfer.org",
		"Languages",
		"Free audio courses that teach you to think in a new language.",
		"learn language spanish audio course free",
	],
	[
		"italki",
		"italki.com",
		"Languages",
		"One-to-one lessons with language tutors online.",
		"learn language spanish tutor lessons speak",
	],
	[
		"Memrise",
		"memrise.com",
		"Languages",
		"Learn words and phrases from videos of native speakers.",
		"learn language spanish words phrases videos",
	],
	[
		"Busuu",
		"busuu.com",
		"Languages",
		"Language courses with feedback from native speakers.",
		"learn language spanish course speak",
	],
	[
		"SpanishDict",
		"spanishdict.com",
		"Languages",
		"Spanish dictionary, translations and verb conjugations.",
		"learn spanish dictionary translate verbs",
	],
	[
		"Mailchimp",
		"mailchimp.com",
		"Email",
		"Newsletters and email campaigns, with ready-made templates.",
		"email newsletter send emails campaigns marketing",
	],
	[
		"Brevo",
		"brevo.com",
		"Email",
		"Sends newsletters, marketing emails and texts.",
		"email newsletter send emails marketing sms",
	],
	[
		"Buttondown",
		"buttondown.com",
		"Email",
		"Simple newsletters you write in plain text.",
		"email newsletter send emails writing",
	],
	[
		"Resend",
		"resend.com",
		"Email",
		"Email API for developers, with React templates.",
		"email api send emails transactional",
	],
	[
		"Postmark",
		"postmarkapp.com",
		"Email",
		"Transactional email with fast, reliable delivery.",
		"email api send emails transactional password reset",
	],
	[
		"Mailtrap",
		"mailtrap.io",
		"Email",
		"Catches and inspects test emails before they go out.",
		"email testing sandbox send emails",
	],
	[
		"Supabase",
		"supabase.com",
		"Databases",
		"Hosted Postgres with auth, storage and realtime APIs.",
		"postgres database host auth backend",
	],
	[
		"Neon",
		"neon.tech",
		"Databases",
		"Serverless Postgres with branching and scale to zero.",
		"postgres database host serverless",
	],
	[
		"Canva",
		"canva.com",
		"Design",
		"Easy designs for invitations, posters and social posts.",
		"design invitation poster flyer social templates",
	],
	[
		"Coolors",
		"coolors.co",
		"Design",
		"Color palette generator for exploring and exporting palettes.",
		"color palette colors pick generator",
	],
	[
		"Unsplash",
		"unsplash.com",
		"Design",
		"Free, beautiful photos you can use for anything.",
		"photos free images pictures stock",
	],
].map(([title, domain, folder, description, words]) => ({
	title,
	domain,
	folder,
	description,
	words,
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

// A result row as ui.js builds it: icon, title, domain, second line and the last folder.
function row(b, second, delay = 0) {
	const r = el("div", "bs-row");
	r.style.animationDelay = `${delay}s`;
	if (b.folder) {
		const img = el("img");
		img.src = `favicons/${b.domain}.png`;
		img.alt = "";
		r.append(img);
	} else r.insertAdjacentHTML("beforeend", icon("globe")); // a suggestion: no favicon for sites never visited
	const main = el("div", "bs-main");
	const line = el("div", "bs-line");
	line.append(
		el("span", "bs-title", b.title),
		el("span", "bs-domain", b.domain),
	);
	main.append(line, el("div", "bs-line bs-desc", second || b.description));
	r.append(main);
	if (b.folder) r.append(el("div", "bs-folder", b.folder));
	return r;
}

// Selection follows the mouse and the arrow keys, as in the extension.
function selectable(list) {
	const rows = () => [...list.querySelectorAll(".bs-row")];
	const select = (r) =>
		rows().forEach((x) => x.classList.toggle("bs-sel", x === r));
	list.addEventListener("mousemove", (e) => {
		const r = e.target.closest(".bs-row");
		if (r) select(r);
	});
	return {
		first: () => select(rows()[0]),
		move(step) {
			const all = rows();
			const i = all.findIndex((x) => x.classList.contains("bs-sel"));
			select(all[Math.min(Math.max(i + step, 0), all.length - 1)]);
		},
	};
}

const q = $("q");
const results = selectable($("results"));
function showResults() {
	const found = search(q.value);
	$("searchHint").hidden = !q.value.trim();
	const empty = q.value.trim()
		? [
				el(
					"div",
					"bs-empty",
					"No sample bookmark fits. Try one of the searches above.",
				),
			]
		: [];
	$("results").replaceChildren(
		...(found.length ? found.map((b, i) => row(b, "", i * 0.04)) : empty),
	);
	results.first();
}
q.addEventListener("input", showResults);
q.addEventListener("keydown", (e) => {
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		results.move(e.key === "ArrowDown" ? 1 : -1);
	}
});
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
	$("openedText").textContent = "HeyJay is open.";
	clearTimeout(openedTimer);
	openedTimer = setTimeout(() => {
		o.classList.remove("on");
		$("openedText").textContent = "Tap all three";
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
	$("price").textContent = free ? "$0" : "1¢";
	$("priceNote").textContent = free
		? "Search and AI, both free."
		: "Search stays free. AI costs almost nothing.";
});

// ---- ask ----

const QUESTIONS = [
	{
		q: "what can I cook from my fridge?",
		answer: "Supercook finds recipes from the ingredients you already have. Budget Bytes and BBC Good Food have quick, cheap dinners to fill the gaps.",
		matches: [
			["Supercook", "Recipes from the ingredients you have"],
			["Budget Bytes", "Cheap, easy dinners with costs per serving"],
			["BBC Good Food", "Quick, tested weeknight dinners"],
		],
		suggestions: [
			[
				"Too Good To Go",
				"toogoodtogo.com",
				"Rescues unsold food from shops and cafés nearby",
			],
			[
				"StillTasty",
				"stilltasty.com",
				"How long food keeps in the fridge",
			],
			[
				"Cookpad",
				"cookpad.com",
				"Home recipes shared by cooks everywhere",
			],
			[
				"MyFridgeFood",
				"myfridgefood.com",
				"Recipes from what you tick off in your kitchen",
			],
		],
	},
	{
		q: "where can I host a postgres database?",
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
			[
				"Render",
				"render.com",
				"Hosts web services with managed Postgres",
			],
			["Fly.io", "fly.io", "Runs apps and Postgres close to your users"],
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
const answerList = selectable($("answerList"));
let question = 0;
let asking = 0;

// The saved questions, as pills; the active one is the question shown.
function showPills() {
	$("questions").replaceChildren(
		...QUESTIONS.map((x, i) => {
			const b = el(
				"button",
				"bs-pill" + (i === question ? " bs-active" : ""),
			);
			b.append(el("span", "bs-pill-q", x.q));
			b.addEventListener("click", () => {
				question = i;
				showPills();
				showAnswer(); // a saved answer shows at once, as in the extension
			});
			return b;
		}),
	);
	$("question").value = QUESTIONS[question].q;
}
function showAnswer() {
	asking++;
	const { answer, matches, suggestions } = QUESTIONS[question];
	$("answer").textContent = answer;
	const rows = matches.map(([t, reason], i) =>
		row(find(t), reason, 0.1 + i * 0.08),
	);
	const delay = 0.1 + matches.length * 0.08;
	const header = el("div", "bs-section", "Suggestions");
	header.style.animationDelay = `${delay}s`;
	const web = suggestions.map(([title, domain, reason], i) =>
		row({ title, domain }, reason, delay + 0.08 * (i + 1)),
	);
	$("answerList").replaceChildren(...rows, header, ...web);
	answerList.first();
}
function ask() {
	const mine = ++asking;
	$("answer").replaceChildren(
		el("span", "bs-spin"),
		PHRASES[Math.floor(Math.random() * PHRASES.length)],
	);
	$("answerList").replaceChildren();
	setTimeout(() => mine === asking && showAnswer(), calm ? 300 : 1300);
}
$("ask").addEventListener("click", ask);
showPills();

// ---- add-bookmark form ----

const PAGES = [
	["Easy chicken tikka masala - Budget Bytes", ["Recipes", "Dinners"]],
	["iPhone 13 battery replacement - iFixit", ["Home", "Repairs"]],
	["Two weeks in Japan: a first-timer's itinerary", ["Travel", "Japan"]],
];
let pageIndex = -1;
let filing = 0;
// A folder trail as the extension shows it: parents dimmed, the folder itself in bold.
// A picked folder lands one level at a time.
function showTrail(parts, land) {
	const nodes = parts.map((name, i) => {
		const last = i === parts.length - 1;
		const n = el(
			"span",
			last ? "bs-last" : "bs-dim",
			last ? name : `${name} › `,
		);
		if (land) {
			n.classList.add("land");
			n.style.animationDelay = `${i * 0.18}s`;
		}
		return n;
	});
	$("trail").replaceChildren(...nodes);
}
function file() {
	const mine = ++filing;
	pageIndex = (pageIndex + 1) % PAGES.length;
	const [title, trail] = PAGES[pageIndex];
	$("fileTitle").value = title;
	showTrail(["Bookmarks bar"]);
	$("fileNote").replaceChildren(el("span", "bs-spin"), "Choosing folder…");
	setTimeout(
		() => {
			if (mine !== filing) return;
			$("fileNote").replaceChildren();
			showTrail(trail, true);
			// the field lights up as the last folder lands, like a focused field in the extension
			const t = $("trail");
			setTimeout(() => {
				t.classList.add("landed");
				setTimeout(() => t.classList.remove("landed"), 900);
			}, trail.length * 180);
		},
		calm ? 300 : 1000,
	);
}
$("save").addEventListener("click", file);
$("fileTitle").value = PAGES[0][0];
showTrail(["Bookmarks bar"]);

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

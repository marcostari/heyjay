// Captures media from scripts/media/stage.html. Into docs/: README screenshots of the search, an answer, the
// add-bookmark form and the settings page (1280×800 at 2x), demo.gif, and hero.mp4 for the website. Into store/: the
// Chrome Web Store screenshots (1280×800) and marquee tile (1400×560). The website and store use everyday bookmarks.
// Needs Google Chrome and ffmpeg.
// Usage: npm run media [-- scene...], e.g. npm run media -- search demo hero store
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";

const root = path.resolve(import.meta.dirname, "..");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Serves only what the stage loads, so nothing else in the folder (like .env) is reachable.
const SERVED =
	/^\/(ui\.js|options\.(html|js)|lib\/[\w.-]+\.js|icons\/[\w.-]+\.png|scripts\/media\/[\w.-]+)$/;
const TYPES = {
	".html": "text/html",
	".js": "text/javascript",
	".png": "image/png",
};
const server = http.createServer((req, res) => {
	const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
	const file = path.join(root, p);
	if (!SERVED.test(p) || !fs.existsSync(file))
		return res.writeHead(404).end();
	res.writeHead(200, {
		"Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
	});
	fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ channel: "chrome" });

async function newPage(scale, viewport = { width: 1280, height: 800 }) {
	const context = await browser.newContext({
		viewport,
		deviceScaleFactor: scale,
		colorScheme: "light",
	});
	// Chrome's favicon endpoint, as the extension uses it, served from Google's public favicon service.
	await context.route("https://fav.test/**", async (route) => {
		const pageUrl = new URL(route.request().url()).searchParams.get(
			"pageUrl",
		);
		const r = await fetch(
			`https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(pageUrl)}`,
		);
		await route.fulfill({
			contentType: r.headers.get("content-type"),
			body: Buffer.from(await r.arrayBuffer()),
		});
	});
	return context.newPage();
}

async function load(page, scene, set = "tech") {
	await page.goto(
		`${base}/scripts/media/stage.html?scene=${scene}&set=${set}`,
	);
	await page.waitForSelector("body[data-ready]");
}

const input = (page) => page.locator(".bs-input");
const sample = (page, key) => page.evaluate((k) => stage[k], key);

const SHOTS = {
	async search(page) {
		await input(page).pressSequentially(await sample(page, "search"));
	},
	async ask(page) {
		await input(page).pressSequentially(await sample(page, "question"));
		await page.keyboard.press("Shift+Enter");
	},
	async add(page) {
		await page.locator("button[title='Add bookmark']").click();
		await page.getByText("Choosing folder…").waitFor({ state: "detached" });
	},
	async settings(page) {
		const frame = page.frameLocator("iframe");
		await frame.getByText("486").waitFor();
		await frame
			.locator("h2", { hasText: "AI" })
			.evaluate((h) => window.scrollTo(0, h.offsetTop - 24));
	},
};
SHOTS.marquee = SHOTS.ask;

async function shot(
	scene,
	{ set = "tech", scale = 2, viewport, file = `docs/${scene}.png` } = {},
) {
	const page = await newPage(scale, viewport);
	await load(page, scene, set);
	await SHOTS[scene](page);
	await page.waitForLoadState("networkidle");
	await wait(400);
	save(file, await page.screenshot());
	await page.context().close();
}

function save(file, data) {
	fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
	fs.writeFileSync(path.join(root, file), data);
	console.log(file);
}

// The Chrome Web Store images, at its exact sizes.
async function store() {
	for (const scene of ["search", "ask", "add", "settings"])
		await shot(scene, {
			set: "everyday",
			scale: 1,
			file: `store/${scene}.png`,
		});
	await shot("marquee", {
		set: "everyday",
		scale: 1,
		viewport: { width: 1400, height: 560 },
		file: "store/marquee.png",
	});
}

// The demos: the sample set, the file (a GIF for the README, a sharper 2x video for the website) and its pixel scale.
const DEMOS = {
	demo: { set: "tech", file: "docs/demo.gif", scale: 1 },
	hero: { set: "everyday", file: "docs/hero.mp4", scale: 2 },
};

// Records frames while the demo plays in real time, then encodes them with each frame's real duration.
async function demo({ set, file, scale }) {
	const page = await newPage(scale, { width: 960, height: 680 });
	await load(page, "demo", set);
	const keys = (labels) => page.evaluate((l) => stage.keys(l), labels);
	const frames = [];
	let recording = true;
	const recorder = (async () => {
		while (recording)
			frames.push({ t: Date.now(), png: await page.screenshot() });
	})();

	await wait(400);
	await keys(["⌘", "⇧", "Space"]);
	await wait(600);
	await page.evaluate(() => stage.openPanel());
	await wait(900);
	await keys([]);
	await input(page).pressSequentially(await sample(page, "question"), {
		delay: 45,
	});
	await wait(500);
	await keys(["⇧", "↵"]);
	await wait(500);
	await page.keyboard.press("Shift+Enter");
	await wait(800);
	await keys([]);
	await page.getByText(await sample(page, "answer")).waitFor();
	await wait(2200); // time to read the answer
	await keys(["↓"]);
	for (let i = 0; i < 2; i++) {
		await wait(550);
		await page.keyboard.press("ArrowDown");
	}
	await wait(550);
	await keys(["↵"]);
	await wait(500);
	await page.keyboard.press("Enter");
	await wait(800);
	await keys([]);
	await wait(800);
	recording = false;
	await recorder;
	await page.context().close();

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "heyjay-demo-"));
	const list = frames.map((f, i) => {
		fs.writeFileSync(path.join(dir, `${i}.png`), f.png);
		const next = frames[i + 1]?.t ?? f.t + 100;
		return `file '${i}.png'\nduration ${((next - f.t) / 1000).toFixed(3)}`;
	});
	list.push(`file '${frames.length - 1}.png'`); // the concat demuxer ignores the last duration otherwise
	fs.writeFileSync(path.join(dir, "list.txt"), list.join("\n"));
	execFileSync("ffmpeg", [
		"-y",
		"-loglevel",
		"error",
		"-f",
		"concat",
		"-safe",
		"0",
		"-i",
		path.join(dir, "list.txt"),
		...(file.endsWith(".gif")
			? [
					"-vf",
					"fps=20,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a",
					"-loop",
					"0",
				]
			: [
					"-vf",
					"fps=30",
					"-c:v",
					"libx264",
					"-pix_fmt",
					"yuv420p",
					"-crf",
					"22",
					"-preset",
					"slow",
					"-movflags",
					"+faststart",
				]),
		path.join(root, file),
	]);
	fs.rmSync(dir, { recursive: true });
	console.log(file);
}

const scenes = process.argv.slice(2);
const wanted = scenes.length
	? scenes
	: ["search", "ask", "add", "settings", "demo", "hero", "store"];
try {
	for (const scene of wanted) {
		if (DEMOS[scene]) await demo(DEMOS[scene]);
		else if (scene === "store") await store();
		else await shot(scene);
	}
} finally {
	await browser.close();
	server.close();
}

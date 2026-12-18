// Zips the extension's files from the last commit into dist/heyjay-<version>.zip,
// ready to load unpacked or upload to a web store.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const FILES = [
	"manifest.json",
	"background.js",
	"lib",
	"icons/*.png",
	"ui.js",
	"overlay.js",
	"popup.html",
	"popup.js",
	"options.html",
	"options.js",
	"LICENSE",
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const { version } = JSON.parse(git("show", "HEAD:manifest.json"));
const out = `dist/heyjay-${version}.zip`;

mkdirSync("dist", { recursive: true });
git("archive", "--format=zip", "-o", out, "HEAD", ...FILES);
console.log(out);

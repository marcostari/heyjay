import { test } from "node:test";
import assert from "node:assert/strict";
import { extractPage } from "../lib/extract.js";

const html = `<!doctype html><html><head>
<title>Acme &amp; Co &#8211; Docs</title>
<meta name="description" content="Build &quot;fast&quot; things">
<meta property="og:description" content="OG text">
<style>body{color:red}</style><script>var x = "<h1>nope</h1>";</script>
</head><body>
<!-- <h1>comment</h1> -->
<h1>Welcome <em>home</em></h1>
<h2>Getting&nbsp;started</h2>
<script>alert(1)</script>
<p>Hello   world &lt;3 &#x41;</p>
<noscript>enable js</noscript>
</body></html>`;

test("extracts title, description and headings with entities decoded", () => {
	const p = extractPage(html);
	assert.equal(p.title, "Acme & Co – Docs");
	assert.equal(p.description, 'Build "fast" things');
	assert.deepEqual(p.headings, ["Welcome home", "Getting started"]);
});

test("visible text drops scripts, styles, comments and the head", () => {
	const { text } = extractPage(html);
	assert.equal(text, "Welcome home Getting started Hello world <3 A");
});

test("falls back to og:description", () => {
	const p = extractPage(
		'<meta property="og:description" content="Only OG"><title>t</title>',
	);
	assert.equal(p.description, "Only OG");
});

test("caps text length and heading count", () => {
	const p = extractPage(
		"<body>" + "<h2>h</h2>".repeat(9) + "word ".repeat(1000) + "</body>",
	);
	assert.equal(p.headings.length, 5);
	assert.equal(p.text.length, 1000);
});

test("tolerates empty input", () => {
	assert.deepEqual(extractPage(""), {
		title: "",
		description: "",
		headings: [],
		text: "",
	});
});

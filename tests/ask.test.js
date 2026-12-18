import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAskMessages, parseAskReply } from "../lib/ask.js";

const items = [
	{
		url: "https://a.com/x",
		title: "Alpha",
		domain: "a.com",
		path: ["Dev", "DB"],
		description: "A db",
		tags: ["db", "sql"],
	},
	{
		url: "https://b.com",
		title: "Beta",
		domain: "b.com",
		path: [],
		description: "",
		tags: [],
	},
];

test("buildAskMessages puts the catalog in the system message and only the question in the user message", () => {
	const [sys, user] = buildAskMessages(items, "which db?", true);
	assert.equal(sys.role, "system");
	assert.ok(sys.content.includes("1\tAlpha\ta.com\tDev / DB\tA db\tdb, sql"));
	assert.ok(sys.content.includes("2\tBeta\tb.com\t\t\t"));
	assert.deepEqual(user, { role: "user", content: "which db?" });
});

test("buildAskMessages asks for suggestions only with web search", () => {
	assert.ok(
		buildAskMessages(items, "q", true)[0].content.includes("suggestions"),
	);
	assert.ok(
		!buildAskMessages(items, "q", false)[0].content.includes("suggestions"),
	);
});

const parse = (obj, count = 5, urls = []) =>
	parseAskReply(JSON.stringify(obj), count, urls);

test("matches: invalid, out-of-range and duplicate ids are dropped", () => {
	const r = parse({
		matches: [
			{ id: "2", reason: "ok" },
			{ id: "0" },
			{ id: "6" },
			{ id: "x" },
			{ id: "1.5" },
			{ id: 2 },
			{ id: "3" },
			null,
		],
	});
	assert.deepEqual(r.matches, [
		{ index: 1, reason: "ok" },
		{ index: 2, reason: "" },
	]);
});

test("matches are capped at 8 and reasons at 120 chars", () => {
	const matches = Array.from({ length: 12 }, (_, i) => ({
		id: String(i + 1),
		reason: "r".repeat(200),
	}));
	const r = parse({ matches }, 12);
	assert.equal(r.matches.length, 8);
	assert.equal(r.matches[0].reason.length, 120);
});

test("suggestions: bookmarked pages and homepages, duplicate, invalid and non-http urls are dropped", () => {
	const r = parse(
		{
			suggestions: [
				{ name: "Mine", url: "https://www.a.com/", reason: "r" },
				{ name: "Mine page", url: "https://a.com/docs/", reason: "r" },
				{ name: "Repo", url: "https://github.com/x/tool", reason: "r" },
				{ name: "One", url: "https://www.one.com/path", reason: "r" },
				{
					name: "One again",
					url: "https://one.com/path/",
					reason: "r",
				},
				{ name: "Bad", url: "not a url", reason: "r" },
				{ name: "Ftp", url: "ftp://f.com", reason: "r" },
				{ name: "", url: "https://noname.com" },
				{ name: "Two", url: "http://two.com", reason: "why" },
			],
		},
		5,
		["https://a.com/docs?ref=1", "https://github.com/me/other"],
	);
	assert.deepEqual(r.suggestions, [
		{
			name: "Repo",
			url: "https://github.com/x/tool",
			domain: "github.com",
			reason: "r",
		},
		{
			name: "One",
			url: "https://www.one.com/path",
			domain: "one.com",
			reason: "r",
		},
		{
			name: "Two",
			url: "http://two.com/",
			domain: "two.com",
			reason: "why",
		},
	]);
});

test("suggestions are capped at 5", () => {
	const suggestions = Array.from({ length: 9 }, (_, i) => ({
		name: `S${i}`,
		url: `https://s${i}.com`,
	}));
	assert.equal(parse({ suggestions }).suggestions.length, 5);
});

test("markdown links and citations are cleaned, answer is capped", () => {
	const r = parse({
		answer: "Use [Qdrant](https://qdrant.tech) for it ([site](https://x.com)).  ",
		matches: [{ id: "1", reason: "See [docs](https://d.com)" }],
	});
	assert.equal(r.answer, "Use Qdrant for it.");
	assert.equal(r.matches[0].reason, "See docs");
	assert.equal(parse({ answer: "a".repeat(500) }).answer.length, 400);
});

test("parsing is tolerant of fences, prose and garbage", () => {
	const body = '{"answer":"hi","matches":[{"id":"1","reason":"r"}]}';
	assert.equal(
		parseAskReply("```json\n" + body + "\n```", 3, []).matches.length,
		1,
	);
	assert.equal(parseAskReply("Sure! " + body + " Done.", 3, []).answer, "hi");
	assert.deepEqual(parseAskReply("nope", 3, []), {
		answer: "",
		matches: [],
		suggestions: [],
	});
	assert.deepEqual(parseAskReply(undefined, 3, []), {
		answer: "",
		matches: [],
		suggestions: [],
	});
});

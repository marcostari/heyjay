import { test } from "node:test";
import assert from "node:assert/strict";
import { search } from "../lib/search.js";

const item = (o) => ({
	title: "",
	domain: "example.com",
	path: [],
	description: "",
	tags: [],
	uses: [],
	...o,
	url: o.url || "https://" + (o.domain || "example.com") + "/" + o.title,
});

const items = [
	item({
		title: "Pinecone",
		domain: "pinecone.io",
		description: "A managed vector database",
		tags: ["vector db", "vector database"],
		uses: ["store embeddings"],
	}),
	item({
		title: "Firecrawl",
		domain: "firecrawl.dev",
		description: "Turn websites into markdown",
		tags: ["scraping", "crawler"],
		uses: ["scrape a website"],
		path: ["Bookmarks bar", "Data"],
	}),
	item({
		title: "Notes on vectors",
		domain: "blog.dev",
		description: "Linear algebra refresher",
	}),
];

test("full matches rank above partial ones; at least half the tokens must match", () => {
	assert.deepEqual(
		search(items, "vector db").map((r) => r.title),
		["Pinecone", "Notes on vectors"],
	);
	assert.equal(search(items, "vector zzz").length, 2);
	assert.deepEqual(search(items, "vector zzz yyy"), []);
	assert.deepEqual(search(items, "zzz"), []);
});

test("stopwords are dropped; stopword-only queries still work", () => {
	assert.equal(
		search(items, "how to scrape a website")[0].title,
		"Firecrawl",
	);
	const list = [item({ title: "The Book" }), item({ title: "Other" })];
	assert.deepEqual(
		search(list, "the").map((r) => r.title),
		["The Book"],
	);
});

test("light stemming matches scrape/scraping and plurals", () => {
	const list = [
		item({ title: "A", uses: ["scrape a website"] }),
		item({ title: "B", tags: ["web scraping"] }),
		item({ title: "C", tags: ["databases", "emails"] }),
	];
	assert.deepEqual(
		search(list, "scrape a website").map((r) => r.title),
		["A", "B"],
	);
	assert.deepEqual(
		search(list, "scraper")
			.map((r) => r.title)
			.sort(),
		["A", "B"],
	);
	assert.equal(search(list, "database")[0].title, "C");
	assert.equal(search(list, "email")[0].title, "C");
});

test("matches word prefixes, not mid-word substrings (except domain)", () => {
	assert.equal(search(items, "ector").length, 0);
	assert.equal(search(items, "scrap")[0].title, "Firecrawl");
});

test("title match ranks above description match", () => {
	const list = [
		item({ title: "Other", description: "mentions redis somewhere" }),
		item({ title: "Redis", description: "in-memory store" }),
	];
	assert.deepEqual(
		search(list, "redis").map((r) => r.title),
		["Redis", "Other"],
	);
});

test("domain matches by substring", () => {
	assert.equal(search(items, "firex").length, 0);
	assert.equal(search(items, "necon")[0].title, "Pinecone");
	assert.equal(search(items, "crawl.d")[0].title, "Firecrawl");
});

test("uses and folder path are searched", () => {
	assert.equal(search(items, "scrape website")[0].title, "Firecrawl");
	assert.equal(search(items, "bookmarks")[0].title, "Firecrawl");
});

test("empty query orders by opens then recency", () => {
	const list = [
		item({ title: "a", dateAdded: 1 }),
		item({ title: "b", opens: { count: 2, last: 100 } }),
		item({ title: "c", opens: { count: 5, last: 50 } }),
		item({ title: "d", opens: { count: 2, last: 200 } }),
	];
	assert.deepEqual(
		search(list, "").map((r) => r.title),
		["c", "d", "b", "a"],
	);
});

test("limits to 30 results and returns the view fields", () => {
	const many = Array.from({ length: 50 }, (_, i) =>
		item({ title: "doc " + i }),
	);
	assert.equal(search(many, "doc").length, 30);
	assert.deepEqual(Object.keys(search(items, "pinecone")[0]).sort(), [
		"description",
		"domain",
		"path",
		"tags",
		"title",
		"url",
	]);
});

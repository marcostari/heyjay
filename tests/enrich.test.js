import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMessages, parseReply } from "../lib/enrich.js";

const item = { description: "A tool", tags: ["a", "b"], uses: ["do x"] };
const json = (items) => JSON.stringify({ items });

test("parses plain JSON", () => {
	const r = parseReply(json([{ id: "1", ...item }]), ["1"]);
	assert.deepEqual(r.results["1"], item);
	assert.deepEqual(r.missing, []);
});

test("parses fenced JSON", () => {
	const r = parseReply("```json\n" + json([{ id: "1", ...item }]) + "\n```", [
		"1",
	]);
	assert.equal(r.results["1"].description, "A tool");
});

test("parses JSON surrounded by prose", () => {
	const r = parseReply(
		"Sure! Here you go: " + json([{ id: 1, ...item }]) + " Hope it helps.",
		["1"],
	);
	assert.equal(r.results["1"].description, "A tool");
});

test("clamps over-long and malformed fields", () => {
	const r = parseReply(
		json([
			{
				id: "1",
				description: "x".repeat(300),
				tags: [
					"  Vector DB ",
					"vector db",
					5,
					null,
					...Array.from({ length: 12 }, (_, i) => "t" + i),
				],
				uses: "not a list",
			},
		]),
		["1"],
	);
	const res = r.results["1"];
	assert.equal(res.description.length, 140);
	assert.equal(res.tags.length, 8);
	assert.equal(res.tags[0], "vector db");
	assert.deepEqual(res.uses, []);
});

test("reports missing, empty and unknown items", () => {
	const r = parseReply(
		json([
			{ id: "1", ...item },
			{ id: "2", description: "  " },
			{ id: "9", ...item },
		]),
		["1", "2", "3"],
	);
	assert.deepEqual(Object.keys(r.results), ["1"]);
	assert.deepEqual(r.missing, ["2", "3"]);
});

test("unparseable reply marks everything missing", () => {
	assert.deepEqual(parseReply("sorry, no", ["1", "2"]).missing, ["1", "2"]);
	assert.deepEqual(parseReply(undefined, ["1"]).missing, ["1"]);
});

test("buildMessages includes page info only when fetched", () => {
	const msgs = buildMessages([
		{
			id: "1",
			url: "https://a.com",
			title: "A",
			path: ["Bar", "Dev"],
			page: { title: "A", description: "d", headings: ["h"], text: "t" },
		},
		{ id: "2", url: "https://b.com", title: "B", path: [], page: null },
	]);
	const input = JSON.parse(msgs[1].content).items;
	assert.equal(input[0].folder, "Bar / Dev");
	assert.equal(input[0].page_description, "d");
	assert.equal("text" in input[1], false);
});

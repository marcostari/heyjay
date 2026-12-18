import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFileMessages, parseFileReply } from "../lib/file.js";
import { folders } from "../lib/bookmarks.js";

test("buildFileMessages puts the folder catalog in the system message and the page in the user message", () => {
	const list = [
		{ id: "1", path: "Bookmarks bar" },
		{ id: "5", path: "Bookmarks bar / Dev / Email" },
	];
	const page = {
		url: "https://a.com",
		title: "A",
		description: "d",
		headings: ["h"],
		text: "t",
	};
	const [sys, user] = buildFileMessages(
		list,
		{ 5: ["Resend", "Postmark"] },
		page,
	);
	assert.equal(sys.role, "system");
	assert.ok(sys.content.includes("1\tBookmarks bar\t\n"));
	assert.ok(
		sys.content.includes(
			"2\tBookmarks bar / Dev / Email\tResend | Postmark",
		),
	);
	assert.deepEqual(JSON.parse(user.content), page);
});

const reply = (obj) => JSON.stringify(obj);
const ok = {
	folder: "2",
	description: "A tool",
	tags: ["A", "b"],
	uses: ["do x"],
};

test("parseFileReply returns the folder index and a validated enrichment", () => {
	assert.deepEqual(parseFileReply(reply(ok), 3), {
		folderIndex: 1,
		enrichment: { description: "A tool", tags: ["a", "b"], uses: ["do x"] },
	});
});

test("parseFileReply: out-of-range or invalid folder gives null", () => {
	for (const folder of ["0", "4", "x", "1.5", null, undefined]) {
		assert.equal(
			parseFileReply(reply({ ...ok, folder }), 3).folderIndex,
			null,
		);
	}
	assert.equal(parseFileReply(reply({ ...ok, folder: 3 }), 3).folderIndex, 2);
});

test("parseFileReply: missing description gives no enrichment", () => {
	const r = parseFileReply(reply({ folder: "1", description: " " }), 3);
	assert.equal(r.folderIndex, 0);
	assert.equal(r.enrichment, null);
});

test("parseFileReply is tolerant of fences, prose and garbage", () => {
	assert.equal(
		parseFileReply("```json\n" + reply(ok) + "\n```", 3).folderIndex,
		1,
	);
	assert.equal(
		parseFileReply("Sure: " + reply(ok) + " done", 3).enrichment
			.description,
		"A tool",
	);
	assert.deepEqual(parseFileReply("nope", 3), {
		folderIndex: null,
		enrichment: null,
	});
	assert.deepEqual(parseFileReply(undefined, 3), {
		folderIndex: null,
		enrichment: null,
	});
});

test("folders lists every folder except the root, with paths from the top", () => {
	const tree = [
		{
			id: "0",
			title: "",
			children: [
				{
					id: "1",
					parentId: "0",
					title: "Bookmarks bar",
					children: [
						{
							id: "5",
							parentId: "1",
							title: "Dev",
							children: [
								{
									id: "6",
									parentId: "5",
									title: "Email",
									children: [],
								},
								{ id: "9", title: "x", url: "https://x.com" },
							],
						},
					],
				},
				{
					id: "2",
					parentId: "0",
					title: "Other bookmarks",
					children: [],
				},
			],
		},
	];
	assert.deepEqual(folders(tree), [
		{ id: "1", parentId: "0", path: "Bookmarks bar" },
		{ id: "5", parentId: "1", path: "Bookmarks bar / Dev" },
		{ id: "6", parentId: "5", path: "Bookmarks bar / Dev / Email" },
		{ id: "2", parentId: "0", path: "Other bookmarks" },
	]);
});

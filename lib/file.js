// Pure: prompt building and reply parsing for filing a new bookmark into a folder.
import { RULES, parseJson, cleanEnrichment } from "./enrich.js";

const SYSTEM = `You file a new bookmark for a developer.
Pick the single existing folder where this page belongs, based on what it is and where similar bookmarks are. Prefer specific subfolders over broad parents. Never pick a top-level folder (Bookmarks bar, Other bookmarks) unless nothing fits.
Also describe the bookmark so it can be found later by searching:
${RULES}
Below are the folders, one per line: number, path, titles of some bookmarks in it (tab separated).
Reply with JSON only: {"folder":"<number>","description":"...","tags":[...],"uses":[...]}

Folders:
`;

const strs = { type: "array", items: { type: "string" } };
export const SCHEMA = {
	name: "folder",
	schema: {
		type: "object",
		properties: {
			folder: { type: "string" },
			description: { type: "string" },
			tags: strs,
			uses: strs,
		},
		required: ["folder", "description", "tags", "uses"],
		additionalProperties: false,
	},
};

// folders: [{id, path}]; samples: folderId -> bookmark titles; page: {url, title, description, headings, text}
export function buildFileMessages(folders, samples, page) {
	const catalog = folders
		.map((f, i) =>
			[i + 1, f.path, (samples[f.id] || []).join(" | ")].join("\t"),
		)
		.join("\n");
	return [
		{ role: "system", content: SYSTEM + catalog },
		{ role: "user", content: JSON.stringify(page) },
	];
}

// Returns {folderIndex | null, enrichment | null}.
export function parseFileReply(text, count) {
	const obj = parseJson(String(text ?? "")) || {};
	const id = String(obj.folder).trim();
	const n = /^\d+$/.test(id) ? Number(id) : 0;
	return {
		folderIndex: n >= 1 && n <= count ? n - 1 : null,
		enrichment: cleanEnrichment(obj),
	};
}

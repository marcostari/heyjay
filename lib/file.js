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
	return [
		{ role: "system", content: SYSTEM + catalog(folders, samples) },
		{ role: "user", content: JSON.stringify(page) },
	];
}

const catalog = (folders, samples) =>
	folders
		.map((f, i) =>
			[i + 1, f.path, (samples[f.id] || []).join(" | ")].join("\t"),
		)
		.join("\n");

// A 1-based folder number from a reply, as an index, or null.
function folderIndexOf(value, count) {
	const id = String(value).trim();
	const n = /^\d+$/.test(id) ? Number(id) : 0;
	return n >= 1 && n <= count ? n - 1 : null;
}

// Returns {folderIndex | null, enrichment | null}.
export function parseFileReply(text, count) {
	const obj = parseJson(String(text ?? "")) || {};
	return {
		folderIndex: folderIndexOf(obj.folder, count),
		enrichment: cleanEnrichment(obj),
	};
}

const NEW_FOLDER_SYSTEM = `You help a developer organize bookmarks. They want a new folder for the page below because no existing folder is right for it. Suggest the one best new folder: its name and which existing folder it goes beside.
- First decide what kind of thing the page is. The folder is for that kind, so it can hold other sites like it: never name it after the page, its brand or one of its features.
- "beside" is the number of the existing folder it sits next to, as a sibling at the same level. Choose it by what the thing is used for and where the user would look for it, not by the field it was built in or who made it. For a subject none of the categories covers, pick one of the broad categories, so the new folder becomes a broad category too.
- "name" is short and follows the language, capitalization and style of its sibling folders. It must not repeat or overlap an existing folder.
- If "wanted" is given, it is the category the user has in mind: name the folder after it.
- If "avoid" is given, those folders were turned down: put it somewhere else.
Below are the folders, one per line: number, path, titles of some bookmarks in it (tab separated).
Reply with JSON only: {"why":"<one short sentence: what it is and why it goes there>","beside":"<number>","name":"..."}

Folders:
`;

const str = { type: "string" };
export const NEW_FOLDER_SCHEMA = {
	name: "new_folder",
	schema: {
		type: "object",
		// `why` is never read: writing it first makes the model reason before choosing.
		properties: { why: str, beside: str, name: str },
		required: ["why", "beside", "name"],
		additionalProperties: false,
	},
};

// wanted: the category the user typed; avoid: paths of suggestions already turned down.
export function buildNewFolderMessages(
	folders,
	samples,
	page,
	{ wanted, avoid },
) {
	return [
		{
			role: "system",
			content: NEW_FOLDER_SYSTEM + catalog(folders, samples),
		},
		{ role: "user", content: JSON.stringify({ ...page, wanted, avoid }) },
	];
}

// folders: [{id, parentId, path}]. Returns {parentId, title} or null.
export function parseNewFolderReply(text, folders) {
	const obj = parseJson(String(text ?? "")) || {};
	const i = folderIndexOf(obj.beside, folders.length);
	// " / " joins the parts of a path, so a name can't contain it.
	const title = String(obj.name ?? "")
		.trim()
		.replaceAll(" / ", "/")
		.slice(0, 60);
	if (i == null || !title) return null;
	const { id, parentId } = folders[i];
	// A root's parent isn't listed: the new folder goes inside the root.
	return {
		parentId: folders.some((f) => f.id === parentId) ? parentId : id,
		title,
	};
}

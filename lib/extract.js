// Pure HTML -> page info (regex based; no DOM in a service worker).
const ENTITIES = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
};

export function decode(s) {
	return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
		if (e[0] === "#") {
			const n =
				e[1].toLowerCase() === "x"
					? parseInt(e.slice(2), 16)
					: parseInt(e.slice(1), 10);
			try {
				return String.fromCodePoint(n);
			} catch {
				return m;
			}
		}
		return ENTITIES[e.toLowerCase()] ?? m;
	});
}

const clean = (s) =>
	decode(s.replace(/<[^>]*>/g, " "))
		.replace(/\s+/g, " ")
		.trim();

function metas(html) {
	const out = {};
	for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
		const attrs = {};
		for (const m of tag.matchAll(
			/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
		)) {
			attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
		}
		const key = (attrs.name || attrs.property || "").toLowerCase();
		if (key && attrs.content != null && !(key in out))
			out[key] = decode(attrs.content).trim();
	}
	return out;
}

export function extractPage(html) {
	const stripped = html
		.replace(/<!--[\s\S]*?-->/g, " ")
		.replace(
			/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi,
			" ",
		);
	const meta = metas(stripped);
	const title = clean(
		(stripped.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "",
	);
	const headings = [
		...stripped.matchAll(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>/gi),
	]
		.map((m) => clean(m[1]))
		.filter(Boolean)
		.slice(0, 5);
	const text = clean(stripped.replace(/<head\b[\s\S]*?<\/head>/i, " ")).slice(
		0,
		1000,
	);
	return {
		title,
		description: meta.description || meta["og:description"] || "",
		headings,
		text,
	};
}

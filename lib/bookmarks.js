// Flatten the bookmark tree into http(s) entries with their folder path.
export function flatten(nodes, path = [], out = []) {
	for (const n of nodes) {
		if (n.url) {
			if (/^https?:\/\//i.test(n.url)) {
				out.push({
					id: n.id,
					parentId: n.parentId,
					url: n.url,
					title: n.title || n.url,
					path,
					dateAdded: n.dateAdded || 0,
				});
			}
		} else if (n.children) {
			// The root and its direct children (Bookmarks bar, Other bookmarks) have no path name of their own.
			const isRoot = n.id === "0";
			flatten(
				n.children,
				isRoot ? path : [...path, n.title].filter(Boolean),
				out,
			);
		}
	}
	return out;
}

// Every folder except the invisible root, as {id, parentId, path} with path names joined like the folder column of flatten.
export function folders(nodes, path = [], out = []) {
	for (const n of nodes) {
		if (n.url || !n.children) continue;
		const here = n.id === "0" ? path : [...path, n.title].filter(Boolean);
		if (n.id !== "0")
			out.push({
				id: n.id,
				parentId: n.parentId,
				path: here.join(" / "),
			});
		folders(n.children, here, out);
	}
	return out;
}

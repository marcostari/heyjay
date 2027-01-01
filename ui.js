// Shared search UI. Classic script: it is injected as a content script and loaded by the popup.
(() => {
	const CSS = `
.bs-panel{font:14px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;color:#1d1d1f;
  background:rgba(246,246,246,.8);-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);
  border:1px solid rgba(0,0,0,.12);border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}
.bs-input{display:block;box-sizing:border-box;width:100%;margin:0;padding:18px 20px;font:inherit;font-size:21px;
  border:0;outline:0;background:transparent;color:inherit}
.bs-input::placeholder{color:rgba(60,60,67,.4)}
.bs-head{display:flex;align-items:center}
.bs-hint{flex:none;display:flex;align-items:center;gap:6px;margin-right:4px;padding:4px 8px;border:0;border-radius:8px;
  background:transparent;color:inherit;font:inherit;font-size:13px;opacity:.5;cursor:pointer;white-space:nowrap}
.bs-hint[hidden]{display:none}
.bs-hint:hover{opacity:.9;background:rgba(127,127,127,.15)}
.bs-hint kbd{font:inherit;padding:1px 5px;border-radius:4px;background:rgba(127,127,127,.2)}
.bs-icon{flex:none;display:grid;place-items:center;width:32px;height:32px;margin-right:4px;padding:0;border:0;border-radius:8px;
  background:transparent;color:inherit;opacity:.45;cursor:pointer}
.bs-head .bs-icon:last-child{margin-right:12px}
.bs-icon[hidden]{display:none}
.bs-icon:hover{opacity:.9;background:rgba(127,127,127,.15)}
.bs-icon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-icon.bs-on svg{fill:currentColor}
.bs-editing>:not(.bs-form){display:none}
.bs-form{display:none;padding:16px 20px 18px}
.bs-editing>.bs-form{display:block}
.bs-form-title{font-size:16px;font-weight:600}
.bs-field{display:block;margin-top:12px}
.bs-label{display:flex;justify-content:space-between;margin-bottom:4px;font-size:13px}
.bs-label>:first-child{opacity:.6}
.bs-note{opacity:.6}
.bs-text{display:grid;grid-template-columns:1fr auto}
.bs-text>span{margin-bottom:4px;font-size:13px}
.bs-text>:first-child{opacity:.6}
.bs-text>input{grid-area:2/1/3/3}
.bs-text>:last-child{grid-area:1/2}
.bs-link{margin:0 0 0 12px;padding:0;border:0;background:none;font:inherit;color:#0a64d8;cursor:pointer}
.bs-link:hover{text-decoration:underline}
.bs-link:focus-visible{outline:2px solid #0a64d8;outline-offset:2px}
.bs-link[hidden]{display:none}
.bs-field input{display:block;box-sizing:border-box;width:100%;margin:0;padding:7px 10px;font:inherit;border-radius:8px;outline:0;
  border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.1);color:inherit}
.bs-field input:focus,.bs-trail:focus{border-color:#0a64d8}
.bs-frow{display:flex;align-items:center;gap:8px}
.bs-trail{flex:1;min-width:0;box-sizing:border-box;margin:0;padding:7px 10px;font:inherit;text-align:left;border-radius:8px;outline:0;
  border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.1);color:inherit;cursor:pointer;
  overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bs-last{font-weight:600}
.bs-tag{margin-left:6px;font-size:12px;opacity:.6}
.bs-pick>.bs-field{display:flex;gap:8px;margin-top:0}
.bs-pick>.bs-field input{flex:1;width:auto}
.bs-suggest{flex:none;display:grid;place-items:center;width:40px}
.bs-small.bs-suggest{padding:0;color:#7c3aed}
.bs-suggest:disabled{cursor:default}
.bs-suggest svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-suggest .bs-spin{margin:0}
.bs-pick .bs-list{max-height:340px;margin:12px -20px -18px}
.bs-row.bs-compact{height:34px;gap:8px}
.bs-compact>.bs-line:first-child{flex:none;max-width:60%}
.bs-compact>.bs-line+.bs-line{min-width:0;font-size:13px}
.bs-empty{padding:8px 18px;font-size:14px}
.bs-error{margin-top:10px;font-size:13px;color:#d70015}
.bs-check{display:flex;align-items:center;gap:8px;margin-top:14px;padding:0;border:0;background:none;font:inherit;font-size:13px;
  color:inherit;text-align:left;cursor:pointer}
.bs-box{flex:none;display:grid;place-items:center;box-sizing:border-box;width:16px;height:16px;border-radius:4px;
  border:1px solid rgba(127,127,127,.5);background:rgba(127,127,127,.1)}
.bs-box svg{width:12px;height:12px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}
.bs-check[aria-checked=true] .bs-box{background:#0a64d8;border-color:#0a64d8}
.bs-check[aria-checked=true] .bs-box svg{visibility:visible}
.bs-check:focus-visible{outline:0}
.bs-check:focus-visible .bs-box{outline:2px solid #0a64d8;outline-offset:1px}
.bs-error:empty{display:none}
.bs-buttons{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
.bs-buttons button,.bs-small{box-sizing:border-box;margin:0;padding:7px 14px;border:1px solid transparent;border-radius:8px;font:inherit;background:rgba(127,127,127,.15);color:inherit;cursor:pointer}
.bs-buttons button:hover,.bs-small:hover{background:rgba(127,127,127,.28)}
.bs-buttons button:focus-visible{outline:2px solid #0a64d8;outline-offset:2px}
.bs-buttons .bs-primary{background:#0a64d8;color:#fff}
.bs-buttons .bs-primary:hover{background:#0956bb}
.bs-buttons .bs-remove{margin-right:auto;color:#d70015}
.bs-pills{display:flex;gap:8px;padding:0 14px 10px;overflow-x:auto;scrollbar-width:none}
.bs-pills::-webkit-scrollbar{display:none}
.bs-pills.bs-dragging{cursor:grabbing;user-select:none}
.bs-pills:empty{display:none}
.bs-pill{flex:none;position:relative;display:flex;max-width:260px;padding:4px 10px;border:0;border-radius:999px;font:inherit;font-size:13px;white-space:nowrap;
  background:rgba(127,127,127,.15);color:inherit;cursor:pointer}
.bs-pill-q{min-width:0;overflow:hidden;text-overflow:ellipsis}
.bs-x{position:absolute;right:4px;top:50%;display:grid;place-items:center;width:18px;height:18px;margin-top:-9px;border-radius:50%;opacity:0}
.bs-x svg{width:10px;height:10px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}
.bs-pill:hover .bs-x{opacity:.6}
.bs-pill:hover .bs-pill-q{-webkit-mask-image:linear-gradient(to left,transparent 22px,#000 36px);mask-image:linear-gradient(to left,transparent 22px,#000 36px)}
.bs-pill .bs-x:hover{opacity:1;background:rgba(127,127,127,.35)}
.bs-pill:hover{background:rgba(127,127,127,.28)}
.bs-pill.bs-active{background:#0a64d8;color:#fff}
.bs-pills+.bs-answer{border-top:1px solid rgba(0,0,0,.1)}
.bs-answer{padding:10px 20px 12px;font-size:14px;line-height:1.4}
.bs-answer:empty{display:none}
.bs-spin{display:inline-block;box-sizing:border-box;width:12px;height:12px;margin-right:8px;vertical-align:-1px;
  border:2px solid currentColor;border-right-color:transparent;border-radius:50%;opacity:.6;animation:bs-spin .8s linear infinite}
@keyframes bs-spin{to{transform:rotate(360deg)}}
.bs-section{padding:6px 18px 2px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;opacity:.5}
.bs-list{max-height:424px;overflow-y:auto;overscroll-behavior:contain;margin:0;padding:0}
.bs-list::-webkit-scrollbar,.bs-col::-webkit-scrollbar,.bs-cols::-webkit-scrollbar{width:12px;height:12px}
.bs-list::-webkit-scrollbar-track,.bs-col::-webkit-scrollbar-track,.bs-cols::-webkit-scrollbar-track{background:transparent}
.bs-list::-webkit-scrollbar-thumb,.bs-col::-webkit-scrollbar-thumb,.bs-cols::-webkit-scrollbar-thumb{background:rgba(127,127,127,.45) padding-box;border:3px solid transparent;border-radius:6px}
.bs-list::-webkit-scrollbar-thumb:hover,.bs-col::-webkit-scrollbar-thumb:hover,.bs-cols::-webkit-scrollbar-thumb:hover{background-color:rgba(127,127,127,.7)}
.bs-list:not(:empty){padding:6px 0;border-top:1px solid rgba(0,0,0,.1)}
.bs-row{display:flex;align-items:center;gap:12px;box-sizing:border-box;height:52px;margin:0 8px;padding:0 10px;border-radius:8px;cursor:default}
.bs-row img{width:24px;height:24px;flex:none;border-radius:4px}
.bs-row svg{width:22px;height:22px;flex:none;padding:1px;fill:none;stroke:currentColor;stroke-width:1.5;opacity:.55}
.bs-main{flex:1;min-width:0}
.bs-line{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bs-title{font-weight:500}
.bs-domain,.bs-desc,.bs-folder,.bs-dim{opacity:.6}
.bs-domain{margin-left:8px;font-size:13px}
.bs-desc{font-size:13px;margin-top:2px}
.bs-folder{flex:none;max-width:120px;font-size:13px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bs-cols{display:flex;height:300px;margin:12px -20px 0;overflow-x:auto;overflow-y:hidden;overscroll-behavior:contain;border-top:1px solid rgba(0,0,0,.1)}
.bs-col{flex:none;box-sizing:border-box;width:33.334%;padding:6px 0;overflow-y:auto;overscroll-behavior:contain;border-right:1px solid rgba(127,127,127,.2)}
.bs-cdiv{height:1px;margin:4px 14px;background:rgba(127,127,127,.25)}
.bs-row.bs-crow{height:28px;gap:6px;margin:0 6px;padding:0 6px;border-radius:6px}
.bs-crow svg{width:16px;height:16px;padding:0}
.bs-crow .bs-line{flex:1;min-width:0}
.bs-crow svg.bs-chev{width:14px;height:14px}
.bs-crow:hover{background:rgba(127,127,127,.12)}
.bs-crow.bs-anc{background:rgba(127,127,127,.2)}
.bs-crow input{flex:1;min-width:0;box-sizing:border-box;margin:0;padding:2px 6px;font:inherit;font-size:14px;border-radius:5px;outline:0;
  border:1px solid #0a64d8;background:rgba(127,127,127,.1);color:inherit}
.bs-crow .bs-dim{font-size:13px}
.bs-pfoot{align-items:center;margin:0 -20px -18px;padding:10px 20px;border-top:1px solid rgba(0,0,0,.1)}
.bs-ftrail{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:14px}
.bs-crumb{cursor:pointer;border-radius:4px}
.bs-crumb:hover{opacity:1;text-decoration:underline}
.bs-row.bs-sel{background:#0a64d8;color:#fff}
.bs-crow.bs-sel svg{opacity:.9}
.bs-row.bs-sel .bs-domain,.bs-row.bs-sel .bs-desc,.bs-row.bs-sel .bs-folder,.bs-row.bs-sel .bs-dim{opacity:.8}
.bs-row.bs-new{color:#7c3aed}
.bs-crow.bs-new svg{opacity:1}
.bs-row.bs-sel.bs-new{background:#7c3aed;color:#fff}
@media (prefers-color-scheme:dark){
  .bs-panel{color:#f5f5f7;background:rgba(40,40,42,.8);border-color:rgba(255,255,255,.14)}
  .bs-input::placeholder{color:rgba(235,235,245,.35)}
  .bs-pills+.bs-answer{border-top-color:rgba(255,255,255,.12)}
  .bs-pill.bs-active{background:#0a84ff}
  .bs-field input:focus,.bs-trail:focus{border-color:#0a84ff}
  .bs-link{color:#4da3ff}
  .bs-error,.bs-buttons .bs-remove{color:#ff453a}
  .bs-buttons .bs-primary{background:#0a84ff}
  .bs-check[aria-checked=true] .bs-box{background:#0a84ff;border-color:#0a84ff}
  .bs-buttons .bs-primary:hover{background:#3b9cff}
  .bs-list:not(:empty),.bs-cols,.bs-pfoot{border-top-color:rgba(255,255,255,.12)}
  .bs-crow input{border-color:#0a84ff}
  .bs-row.bs-sel{background:#0a84ff}
  .bs-small.bs-suggest,.bs-row.bs-new{color:#a78bfa}
  .bs-row.bs-sel.bs-new{background:#8b5cf6;color:#fff}
}`;

	// Shown while Ask waits.
	const STATUS_WORDS = [
		"Rummaging through bookmarks…",
		"Dusting off old tabs…",
		"Untangling folders…",
		"Connecting the dots…",
		"Following the breadcrumbs…",
		"Shaking the link tree…",
		"Sniffing out good links…",
		"Digging through the archives…",
		"Polishing the magnifying glass…",
		"Alphabetizing the chaos…",
		"Shuffling the deck…",
		"Checking under the couch cushions…",
		"Reading between the lines…",
		"Warming up the neurons…",
		"Stirring the idea soup…",
		"Counting to a very large number…",
		"Asking the oracle nicely…",
		"Tuning the antenna…",
		"Sharpening the pencils…",
		"Consulting the filing cabinet…",
		"Chasing a hunch…",
		"Turning over every stone…",
		"Lining up the ducks…",
		"Brewing a fresh pot of answers…",
		"Dancing with the data…",
		"Peeking into the drawers…",
		"Cracking knuckles…",
		"Pulling on loose threads…",
		"Doing the math…",
		"Putting on the thinking cap…",
		"Rolling up the sleeves…",
		"Whistling while it works…",
		"Asking around the web…",
		"Flipping through the web…",
		"Herding browser tabs…",
		"Consulting the hive mind…",
		"Surfing a few waves…",
		"Knocking on some doors…",
		"Tiptoeing through the internet…",
		"Casting a wide net…",
		"Following the links…",
		"Scanning the horizon…",
	];

	const faviconUrl = (url) =>
		chrome.runtime.getURL("/_favicon/") +
		"?pageUrl=" +
		encodeURIComponent(url) +
		"&size=32";

	function el(tag, cls, text) {
		const e = document.createElement(tag);
		if (cls) e.className = cls;
		if (text) e.textContent = text;
		return e;
	}

	// Line icons, built with DOM calls, not innerHTML, so pages with Trusted Types don't block them.
	function svgIcon(shapes) {
		const ns = "http://www.w3.org/2000/svg";
		const svg = document.createElementNS(ns, "svg");
		svg.setAttribute("viewBox", "0 0 24 24");
		for (const [tag, attrs] of shapes) {
			const shape = document.createElementNS(ns, tag);
			for (const k in attrs) shape.setAttribute(k, attrs[k]);
			svg.append(shape);
		}
		return svg;
	}
	const gearIcon = () =>
		svgIcon([
			[
				"path",
				{
					d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
				},
			],
			["circle", { cx: 12, cy: 12, r: 3 }],
		]);
	const editIcon = () =>
		svgIcon([
			[
				"path",
				{
					d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
				},
			],
		]);
	const trashIcon = () =>
		svgIcon([
			["path", { d: "M3 6h18" }],
			["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }],
			["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }],
		]);
	const bookmarkIcon = () =>
		svgIcon([
			[
				"path",
				{ d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" },
			],
		]);
	const folderIcon = () =>
		svgIcon([
			[
				"path",
				{
					d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
				},
			],
		]);
	// A folder with an AI sparkle at its top right.
	const suggestIcon = () =>
		svgIcon([
			[
				"path",
				{
					d: "M22 13v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9h.43",
				},
			],
			[
				"path",
				{
					d: "M18.5 1.5c.4 2.6 1.9 4.1 4.5 4.5-2.6.4-4.1 1.9-4.5 4.5-.4-2.6-1.9-4.1-4.5-4.5 2.6-.4 4.1-1.9 4.5-4.5z",
					fill: "currentColor",
					stroke: "none",
				},
			],
		]);
	const chevronIcon = () => {
		const svg = svgIcon([["path", { d: "m9 18 6-6-6-6" }]]);
		svg.classList.add("bs-chev");
		return svg;
	};
	// Suggestions are sites Chrome has no favicon for.
	const globeIcon = () =>
		svgIcon([
			["circle", { cx: 12, cy: 12, r: 10 }],
			["path", { d: "M2 12h20" }],
			[
				"path",
				{
					d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
				},
			],
		]);

	// Mouse drag scrolls the row sideways; a drag past a few pixels doesn't count as a click on a pill.
	function dragToScroll(row) {
		let startX = 0,
			startLeft = 0,
			dragging = false,
			pressed = false;
		row.addEventListener("pointerdown", (e) => {
			if (e.pointerType !== "mouse" || e.button !== 0) return;
			pressed = true;
			dragging = false;
			startX = e.clientX;
			startLeft = row.scrollLeft;
		});
		row.addEventListener("pointermove", (e) => {
			if (!pressed) return;
			const dx = e.clientX - startX;
			if (!dragging && Math.abs(dx) > 4) {
				dragging = true;
				row.setPointerCapture(e.pointerId);
				row.classList.add("bs-dragging");
			}
			if (dragging) row.scrollLeft = startLeft - dx;
		});
		const end = () => {
			pressed = false;
			row.classList.remove("bs-dragging");
		};
		row.addEventListener("pointerup", end);
		row.addEventListener("pointercancel", end);
		row.addEventListener(
			"click",
			(e) => {
				if (dragging) {
					e.stopPropagation();
					dragging = false;
				}
			},
			true,
		);
	}

	function mount(root, { onClose, page }) {
		const style = el("style");
		style.textContent = CSS;
		const panel = el("div", "bs-panel");
		const input = el("input", "bs-input");
		input.type = "text";
		input.placeholder = "Search bookmarks";
		input.spellcheck = false;
		input.autocomplete = "off";
		const gear = el("button", "bs-icon");
		gear.title = navigator.userAgent.includes("Mac")
			? "Settings (⌘,)"
			: "Settings (Ctrl+,)";
		gear.append(gearIcon());
		const mark = el("button", "bs-icon");
		mark.title = "Add bookmark";
		mark.hidden = true;
		mark.append(bookmarkIcon());
		const head = el("div", "bs-head");
		const hint = el("button", "bs-hint");
		hint.append(el("kbd", "", "⇧↵"), "Ask");
		hint.hidden = true;
		head.append(input, hint, mark, gear);
		const pills = el("div", "bs-pills");
		const answer = el("div", "bs-answer");
		const list = el("div", "bs-list");
		const form = el("form", "bs-form");
		panel.append(head, pills, answer, list, form);
		root.append(style, panel);
		dragToScroll(pills);
		pills.addEventListener("mousedown", (e) => e.preventDefault()); // clicking or dragging pills keeps focus in the input

		let rows = []; // selectable rows: {el, item}
		let sel = 0;
		let seq = 0;
		let timer = 0;
		let history = [];

		function select(i) {
			rows[sel]?.el.classList.remove("bs-sel");
			sel = i;
			const row = rows[sel]?.el;
			if (row) {
				row.classList.add("bs-sel");
				row.scrollIntoView({ block: "nearest" });
			}
		}

		function openSettings() {
			chrome.runtime.sendMessage({ type: "settings" });
			onClose();
		}
		gear.addEventListener("click", openSettings);

		function open(r, newTab) {
			if (r.action) return r.action();
			chrome.runtime.sendMessage({ type: "open", url: r.url, newTab });
			if (!newTab) onClose();
		}

		function makeRow(r, second, folder, icon) {
			const row = el("div", "bs-row");
			if (!icon) {
				icon = el("img");
				icon.src = faviconUrl(r.url);
			}
			const main = el("div", "bs-main");
			const line = el("div", "bs-line");
			line.append(
				el("span", "bs-title", r.title),
				el("span", "bs-domain", r.domain),
			);
			main.append(line);
			if (second) main.append(el("div", "bs-line bs-desc", second));
			row.append(icon, main);
			if (folder) row.append(el("div", "bs-folder", folder));
			const i = rows.length;
			rows.push({ el: row, item: r });
			row.addEventListener("mousemove", () => i !== sel && select(i));
			row.addEventListener("click", (e) =>
				open(r, e.metaKey || e.ctrlKey),
			);
			return row;
		}

		// Replaces the list. Suggestions are shown under a non-selectable header.
		function render(results, suggestions = []) {
			rows = [];
			const nodes = results.map((r) =>
				r.action
					? makeRow(r, r.description, "", r.icon())
					: makeRow(
							r,
							r.reason || r.description,
							r.path[r.path.length - 1],
						),
			);
			if (suggestions.length) {
				nodes.push(el("div", "bs-section", "Suggestions"));
				for (const s of suggestions)
					nodes.push(
						makeRow(
							{ url: s.url, title: s.name, domain: s.domain },
							s.reason,
							"",
							globeIcon(),
						),
					);
			}
			list.replaceChildren(...nodes);
			sel = 0;
			select(0);
		}

		function stopStatus() {
			clearInterval(timer);
			timer = 0;
		}

		function showAnswer(res) {
			answer.textContent = res.answer || "No answer.";
			render(res.matches || [], res.suggestions || []);
		}

		function showHistory(h) {
			++seq;
			stopStatus();
			input.value = h.q;
			hint.hidden = false;
			showAnswer(h);
			renderPills(h.q);
		}

		function renderPills(activeQ) {
			pills.replaceChildren(
				...history.map((h) => {
					const b = el(
						"button",
						"bs-pill" + (h.q === activeQ ? " bs-active" : ""),
					);
					const x = el("span", "bs-x");
					x.append(
						svgIcon([
							["path", { d: "M18 6 6 18" }],
							["path", { d: "m6 6 12 12" }],
						]),
					);
					x.title = "Remove";
					b.append(
						el(
							"span",
							"bs-pill-q",
							h.q.length > 32 ? h.q.slice(0, 31) + "…" : h.q,
						),
						x,
					);
					b.title = h.q;
					b.addEventListener("click", async (e) => {
						if (x.contains(e.target)) {
							history = (
								(await chrome.storage.local.get("askHistory"))
									.askHistory || []
							).filter((o) => o.q !== h.q);
							await chrome.storage.local.set({
								askHistory: history,
							});
							if (h.q === activeQ) {
								input.value = "";
								hint.hidden = true;
								query();
							} else renderPills(activeQ);
							input.focus();
							return;
						}
						showHistory(h);
						input.focus();
					});
					return b;
				}),
			);
		}

		async function loadHistory(activeQ) {
			history =
				(await chrome.storage.local.get("askHistory")).askHistory || [];
			renderPills(activeQ);
		}

		function query() {
			const mine = ++seq;
			stopStatus();
			if (pills.querySelector(".bs-active")) renderPills();
			answer.replaceChildren();
			chrome.runtime.sendMessage(
				{ type: "search", q: input.value, seq: mine },
				(res) => {
					if (chrome.runtime.lastError || !res || res.seq !== seq)
						return;
					render([
						...actionRows(input.value),
						...(res.results || []),
					]);
				},
			);
		}

		function ask() {
			const key = input.value.trim().toLowerCase();
			const saved = history.find((h) => h.q.trim().toLowerCase() === key);
			if (saved) return showHistory(saved);
			const mine = ++seq;
			stopStatus();
			renderPills();
			let word = "";
			const tick = () => {
				if (mine !== seq) return stopStatus();
				const next = STATUS_WORDS.filter((w) => w !== word);
				word = next[Math.floor(Math.random() * next.length)];
				answer.replaceChildren(el("span", "bs-spin"), word);
			};
			tick();
			timer = setInterval(tick, 1800);
			render([]);
			const q = input.value.trim();
			chrome.runtime.sendMessage({ type: "ask", q, seq: mine }, (res) => {
				if (mine !== seq) return;
				stopStatus();
				if (chrome.runtime.lastError || !res || res.error) {
					answer.textContent =
						res?.error || "Could not reach the extension.";
					return;
				}
				showAnswer(res);
				loadHistory(q);
			});
		}

		input.addEventListener("input", () => {
			hint.hidden = !input.value.trim();
			query();
		});
		hint.addEventListener("click", () => {
			ask();
			input.focus();
		});
		// ---- add / edit bookmark ----

		const send = (msg) => chrome.runtime.sendMessage(msg).catch(() => null);
		let editing = false;
		let formSeq = 0;
		let picker = null; // key handler of the folder picker while it is open
		// Resolves to {page, state} once the current page and its bookmark state are known, or null without a page.
		const ready = (async () => {
			const p = await page?.(false);
			const state =
				p?.url && (await send({ type: "bookmarkState", url: p.url }));
			return state && !state.error ? { page: p, state } : null;
		})();
		let pageCtx = null; // ready's result, for the action rows
		ready.then((ctx) => {
			pageCtx = ctx;
			if (!ctx) return;
			mark.hidden = false;
			mark.classList.toggle("bs-on", !!ctx.state.bookmark);
			mark.title = ctx.state.bookmark ? "Edit bookmark" : "Add bookmark";
		});

		// Action rows: at least 3 letters of a word below, as the whole query, put an action first in the results.
		const ADD = ["add", "save", "bookmark"];
		const EDIT = ["edit", "move", "rename"];
		const REMOVE = ["remove", "delete"];
		const SETTINGS = ["settings", "preferences"];
		function actionRows(text) {
			const q = text.trim().toLowerCase();
			if (q.length < 3) return [];
			const hit = (words) => words.some((w) => w.startsWith(q));
			const row = (title, description, icon, action) => ({
				title,
				domain: "",
				description,
				icon,
				action,
			});
			const out = [];
			if (pageCtx) {
				const { bookmark, folders } = pageCtx.state;
				const trail = () => {
					const s = (
						folders.find((f) => f.id === bookmark.parentId)?.path ||
						""
					).split(" / ");
					return (
						s.length > 1 && s[0] === folders[0]?.path
							? s.slice(1)
							: s
					).join(" › ");
				};
				if (!bookmark) {
					if (hit(ADD))
						out.push(
							row(
								"Add this page to bookmarks",
								pageCtx.page.title,
								bookmarkIcon,
								() => openForm(),
							),
						);
				} else {
					if (hit(ADD) || hit(EDIT))
						out.push(
							row("Edit bookmark", trail(), editIcon, () =>
								openForm(),
							),
						);
					if (hit(REMOVE))
						out.push(
							row("Remove bookmark", trail(), trashIcon, () =>
								openForm(true),
							),
						);
				}
			}
			if (hit(SETTINGS))
				out.push(row("Settings", "", gearIcon, openSettings));
			return out;
		}

		function closeForm() {
			editing = false;
			++formSeq;
			panel.classList.remove("bs-editing");
			form.replaceChildren();
			input.focus();
		}

		// With focusRemove (the Remove action row), the Remove button starts focused, so Enter confirms.
		async function openForm(focusRemove) {
			const ctx = await ready;
			if (!ctx || editing) return;
			const { bookmark, folders, fallbackId, hasKey } = ctx.state;
			const p = bookmark ? ctx.page : (await page(true)) || ctx.page;
			const pathOf = (id) => folders.find((f) => f.id === id)?.path || "";
			const mine = ++formSeq;
			editing = true;

			const field = (label, value) => {
				const wrap = el("label", "bs-field bs-text");
				const text = el("span", "", label);
				const note = el("span");
				const inp = el("input");
				inp.type = "text";
				inp.value = value;
				inp.spellcheck = false;
				inp.autocomplete = "off";
				// The shortcuts follow the input in the DOM, so Tab reaches them from it; the grid shows them above.
				wrap.append(text, inp, note);
				return { wrap, inp, note };
			};
			const t = field("Title", bookmark ? bookmark.title : p.title || "");
			const u = field("URL", bookmark ? bookmark.url : p.url);
			// Shortcuts beside the fields; each shows only while it would change something.
			const shortcut = (target, text, apply) => {
				const b = el("button", "bs-link", text);
				b.type = "button";
				b.addEventListener("click", () => {
					target.inp.value = apply();
					target.inp.focus(); // before the button hides, or focus jumps to the first field
					showShortcuts();
				});
				target.note.append(b);
				return b;
			};
			const urlOf = () => {
				try {
					return new URL(u.inp.value.trim());
				} catch {
					return null;
				}
			};
			// The title segment that names the site: "DuckDB" in "An analytical SQL database – DuckDB".
			const shortTitle = () => {
				const x = urlOf();
				const site = x?.hostname
					.replace(/^www\./, "")
					.split(".")
					.slice(0, -1)
					.pop();
				if (!site) return "";
				const norm = (v) =>
					v.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
				return (
					t.inp.value
						.split(/\s+[|–—·•-]\s+|:\s+/)
						.map((v) => v.trim())
						.find((v) => norm(v).includes(norm(site))) || ""
				);
			};
			const trims = [
				shortcut(u, "Remove params", () => {
					const x = urlOf();
					return x.origin + x.pathname;
				}),
				shortcut(u, "Base URL", () => urlOf().origin + "/"),
			];
			const shorten = shortcut(t, "Site name", shortTitle);
			function showShortcuts() {
				const x = urlOf();
				trims[0].hidden = !x || x.origin + x.pathname === x.href;
				trims[1].hidden = !x || x.origin + "/" === x.href;
				const short = shortTitle();
				shorten.hidden = !short || short === t.inp.value.trim();
			}
			u.inp.addEventListener("input", showShortcuts);
			t.inp.addEventListener("input", showShortcuts);
			showShortcuts();

			// Folder paths drop the bookmarks bar (the first root) from the front.
			const bar = folders[0]?.path || "";
			const segs = (path) => {
				const s = path.split(" / ");
				return path.startsWith(bar + " / ") ? s.slice(1) : s;
			};
			let folderId = bookmark ? bookmark.parentId : fallbackId;
			let pending = null; // new folder to create on save: { parentId, title, parents }
			const note = el("span", "bs-note");
			const label = el("div", "bs-label");
			label.append(el("span", "", "Folder"), note);
			const trail = el("button", "bs-trail");
			trail.type = "button";
			const change = el("button", "bs-small", "Change…");
			change.type = "button";
			const frow = el("div", "bs-frow");
			frow.append(trail, change);
			const fwrap = el("div", "bs-field");
			fwrap.append(label, frow);
			const trailNodes = (s, isNew) => [
				...(s.length > 1
					? [el("span", "bs-dim", s.slice(0, -1).join(" › ") + " › ")]
					: []),
				el("span", "bs-last", s[s.length - 1]),
				...(isNew ? [el("span", "bs-tag", "new")] : []),
			];
			const showFolder = () =>
				trail.replaceChildren(
					...trailNodes(
						pending
							? [...pending.parents, pending.title]
							: segs(pathOf(folderId)),
						!!pending,
					),
				);
			showFolder();
			const error = el("div", "bs-error");
			const remove = el("button", "bs-remove", "Remove");
			remove.type = "button";
			const cancel = el("button", "", "Cancel");
			cancel.type = "button";
			const save = el("button", "bs-primary", "Save");
			save.type = "submit";
			const buttons = el("div", "bs-buttons");
			if (bookmark) buttons.append(remove);
			buttons.append(cancel, save);
			// Offered only when the bookmark is alone in a non-root folder.
			// A button acting as a checkbox: the whole row toggles it, and it matches the panel's look.
			const check = el("button", "bs-check");
			check.type = "button";
			check.setAttribute("role", "checkbox");
			check.setAttribute("aria-checked", "false");
			const box = el("span", "bs-box");
			box.append(svgIcon([["path", { d: "M20 6 9 17l-5-5" }]]));
			check.append(
				box,
				el(
					"span",
					"",
					`Remove also deletes the folder "${segs(pathOf(bookmark?.parentId || "")).pop()}", which will be empty`,
				),
			);
			check.addEventListener("click", () =>
				check.setAttribute(
					"aria-checked",
					String(check.getAttribute("aria-checked") !== "true"),
				),
			);
			form.replaceChildren(
				el(
					"div",
					"bs-form-title",
					bookmark ? "Edit bookmark" : "Add bookmark",
				),
				t.wrap,
				u.wrap,
				fwrap,
				...(bookmark?.alone ? [check] : []),
				error,
				buttons,
			);
			panel.classList.add("bs-editing");
			t.inp.focus();
			t.inp.select();
			if (focusRemove && bookmark) remove.focus();

			let enrichment = null;
			let touched = false;

			// Replaces the form while open; Esc or picking returns to it.
			function openPicker() {
				const formNodes = [...form.childNodes];
				const search = el("input");
				search.type = "text";
				search.placeholder = "Search folders";
				search.spellcheck = false;
				search.autocomplete = "off";
				const wrap = el("div", "bs-field");
				const cancel = el("button", "bs-small", "Cancel");
				cancel.type = "button";
				cancel.addEventListener("click", () => close());
				const suggest = el("button", "bs-small bs-suggest");
				suggest.type = "button";
				suggest.title = "Suggest a new folder";
				suggest.setAttribute("aria-label", suggest.title);
				suggest.append(suggestIcon());
				suggest.addEventListener("mousedown", (e) =>
					e.preventDefault(),
				); // keeps focus in the search input
				wrap.append(search, ...(hasKey ? [suggest] : []), cancel);
				const list = el("div", "bs-list");
				const strip = el("div", "bs-cols");
				const ftrail = el("span", "bs-ftrail");
				ftrail.addEventListener("mousedown", (e) => e.preventDefault()); // keeps focus in the search input
				const choose = el("button", "bs-primary", "Choose");
				choose.type = "button";
				const foot = el("div", "bs-buttons bs-pfoot");
				foot.append(ftrail, choose);
				const colsView = el("div");
				colsView.append(strip, foot);
				const view = el("div", "bs-pick");
				view.append(wrap, list, colsView);
				let shown = [];
				let els = [];
				let cur = 0;
				const go = (i) => {
					els[cur]?.classList.remove("bs-sel");
					cur = i;
					els[i]?.classList.add("bs-sel");
					els[i]?.scrollIntoView({ block: "nearest" });
				};
				const close = (x) => {
					picker = null;
					if (x) {
						pending = x.create || null;
						if (!pending) folderId = x.id;
						touched = true;
						showFolder();
					}
					form.replaceChildren(...formNodes);
					t.inp.focus();
				};
				const render = () => {
					const q = search.value;
					const words = q.toLowerCase().split(/\s+/).filter(Boolean);
					const raw = q.split(/[>›]/).map((p) => p.trim());
					const parts = raw.map((p) => p.toLowerCase());
					const n = parts.length;
					const lower = (x) =>
						segs(x.path).map((p) => p.toLowerCase());
					shown =
						n === 1
							? folders.filter((x) =>
									words.every((w) =>
										x.path.toLowerCase().includes(w),
									),
								)
							: folders.filter((x) => {
									const s = lower(x);
									return (
										s.length >= n &&
										s[s.length - 1].includes(
											parts[n - 1],
										) &&
										parts
											.slice(0, n - 1)
											.every((p, k) =>
												s[s.length - n + k].includes(p),
											)
									);
								});
					// A new subfolder is offered when the parts before the last name exactly one folder that lacks it.
					const name = raw[n - 1];
					const key = (a) => a.join("\n");
					const parents =
						n > 1 && name
							? folders.filter(
									(x) =>
										key(lower(x)) ===
										key(parts.slice(0, n - 1)),
								)
							: [];
					if (
						parents.length === 1 &&
						!folders.some(
							(x) =>
								key(lower(x)) ===
								key([...parts.slice(0, n - 1), parts[n - 1]]),
						)
					) {
						shown.push({
							create: {
								parentId: parents[0].id,
								title: name,
								parents: segs(parents[0].path),
							},
						});
					}
					els = shown.map((x, i) => {
						const row = el("div", "bs-row bs-compact");
						if (x.create)
							row.append(
								el(
									"span",
									"bs-line",
									`＋ Create "${x.create.title}"`,
								),
								el(
									"span",
									"bs-line bs-dim",
									"in " + x.create.parents.join(" › "),
								),
							);
						else {
							const s = segs(x.path);
							row.append(
								el("span", "bs-line", s[s.length - 1]),
								el(
									"span",
									"bs-line bs-dim",
									s.slice(0, -1).join(" › "),
								),
							);
						}
						row.addEventListener(
							"mousemove",
							() => i !== cur && go(i),
						);
						row.addEventListener("click", () => close(x));
						return row;
					});
					list.replaceChildren(
						...(els.length
							? els
							: [
									el(
										"div",
										"bs-empty bs-dim",
										"No folders match. Type a path like Catalog > AI & ML > New folder to create one.",
									),
								]),
					);
					cur = words.length
						? 0
						: Math.max(
								0,
								shown.findIndex(
									(x) => x.id === folderId && !pending,
								),
							);
					go(cur);
				};

				// Column view, shown while the search is empty: sel is the selected folder.
				const barId = folders[0].id;
				const byId = new Map(folders.map((f) => [f.id, f]));
				// The suggested folder: shaped like a folder so the columns treat it as one, but never in `folders`.
				const NEW = "suggested";
				let suggestion = null;
				const kids = (id) =>
					(suggestion ? [...folders, suggestion] : folders).filter(
						(f) => f.parentId === id,
					);
				const name = (f) => segs(f.path).pop();
				const roots = folders.filter((f) => !byId.has(f.parentId));
				const top = () => [...kids(barId), null, ...roots.slice(1)]; // null is the divider
				const atTop = (f) =>
					f.parentId === barId || !byId.has(f.parentId);
				let sel = byId.has(pending ? pending.parentId : folderId)
					? pending
						? pending.parentId
						: folderId
					: barId;
				let naming = null;
				const pick = (id) => {
					if (id !== NEW) return close({ id });
					const { parentId, title } = suggestion;
					const parents = segs(byId.get(parentId).path);
					close({ create: { parentId, title, parents } });
				};
				choose.addEventListener("click", () => pick(sel));
				strip.addEventListener(
					"mousedown",
					(e) => e.target.tagName !== "INPUT" && e.preventDefault(),
				); // keeps focus in the search input
				const newRow = () => {
					const row = el(
						"div",
						"bs-row bs-crow bs-dim",
						"＋ New folder",
					);
					row.addEventListener(
						"click",
						() => {
							const inp = el("input");
							inp.type = "text";
							inp.placeholder = "Folder name";
							inp.spellcheck = false;
							inp.autocomplete = "off";
							const dup = el("span", "bs-dim", "Already exists");
							dup.hidden = true;
							row.className = "bs-row bs-crow";
							row.replaceChildren(inp, dup);
							naming = inp;
							inp.focus();
							inp.addEventListener(
								"input",
								() => (dup.hidden = true),
							);
							inp.addEventListener("keydown", (e) => {
								if (e.isComposing) return;
								if (e.key === "Enter") {
									e.preventDefault();
									const title = inp.value.trim();
									if (!title) return;
									if (
										kids(sel).some(
											(f) =>
												f.id !== NEW &&
												name(f).toLowerCase() ===
													title.toLowerCase(),
										)
									)
										dup.hidden = false;
									else
										close({
											create: {
												parentId: sel,
												title,
												parents: segs(
													byId.get(sel).path,
												),
											},
										});
								} else if (e.key === "Escape") {
									e.preventDefault();
									naming = null;
									renderCols();
									search.focus();
								}
							});
						},
						{ once: true },
					);
					return row;
				};
				const renderCols = () => {
					const chain = [];
					for (let f = byId.get(sel); f; f = byId.get(f.parentId))
						chain.unshift(f.id);
					const path = chain[0] === barId ? chain.slice(1) : chain;
					// The suggested folder doesn't exist yet, so nothing can go inside it.
					const suggested = sel === NEW;
					const cols = [
						top(),
						...(suggested ? path.slice(0, -1) : path).map(kids),
					];
					if (!suggested) {
						const last = cols.length - 1;
						const at = path.length
							? cols[last].length
							: kids(barId).length;
						cols[last] = [
							...cols[last].slice(0, at),
							"new",
							...cols[last].slice(at),
						];
					}
					const scroll = [...strip.children].map((c) => c.scrollTop);
					strip.replaceChildren(
						...cols.map((items) => {
							const col = el("div", "bs-col");
							col.append(
								...items.map((f) => {
									if (!f) return el("div", "bs-cdiv");
									if (f === "new") return newRow();
									const row = el(
										"div",
										"bs-row bs-crow" +
											(f.id === sel
												? " bs-sel"
												: path.includes(f.id)
													? " bs-anc"
													: "") +
											(f.id === NEW ? " bs-new" : ""),
									);
									row.append(
										f.id === NEW
											? suggestIcon()
											: folderIcon(),
										el("span", "bs-line", name(f)),
										...(kids(f.id).length
											? [chevronIcon()]
											: []),
									);
									row.addEventListener("click", (e) => {
										if (e.detail > 1) pick(f.id);
										else {
											sel = f.id;
											renderCols();
										}
									});
									return row;
								}),
							);
							return col;
						}),
					);
					[...strip.children].forEach((c, i) => {
						c.scrollTop = scroll[i] || 0;
						c.querySelector(".bs-sel, .bs-anc")?.scrollIntoView({
							block: "nearest",
							inline: "nearest",
						});
					});
					strip.scrollLeft = strip.scrollWidth;
					// Footer trail: each parent is clickable and selects that folder.
					const crumbs = path.length ? path : [sel];
					ftrail.replaceChildren(
						...crumbs.flatMap((id, i) => {
							if (i === crumbs.length - 1)
								return [
									el("span", "bs-last", name(byId.get(id))),
								];
							const c = el(
								"span",
								"bs-dim bs-crumb",
								name(byId.get(id)),
							);
							c.addEventListener("click", () => {
								sel = id;
								renderCols();
							});
							return [c, el("span", "bs-dim", " › ")];
						}),
						...(suggested ? [el("span", "bs-tag", "new")] : []),
					);
				};
				const refresh = () => {
					const flat = search.value !== "";
					list.hidden = !flat;
					colsView.hidden = flat;
					if (flat) render();
					else renderCols();
				};
				const colKey = (e) => {
					const f = byId.get(sel);
					const sibs = atTop(f)
						? top().filter(Boolean)
						: kids(f.parentId);
					const move = (to) => {
						if (!to) return;
						sel = to.id;
						renderCols();
					};
					if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						const down = e.key === "ArrowDown";
						move(
							sel === barId
								? down
									? sibs[0]
									: sibs[sibs.length - 1]
								: sibs[sibs.indexOf(f) + (down ? 1 : -1)],
						);
					} else if (e.key === "ArrowRight") move(kids(sel)[0]);
					else if (e.key === "ArrowLeft")
						move(atTop(f) ? null : byId.get(f.parentId));
					else if (e.key === "Enter") pick(sel);
					else return;
					e.preventDefault();
				};
				search.addEventListener("input", refresh);
				const avoid = []; // suggestions already shown, so another click gives a different place
				let wanted; // kept for the next click, since the reply clears the search
				suggest.addEventListener("click", async () => {
					wanted = search.value.split(/[>›]/).pop().trim() || wanted;
					search.focus(); // a keyboard activation leaves focus on the button about to be disabled
					suggest.disabled = true;
					suggest.replaceChildren(el("span", "bs-spin"));
					const res = await send({
						type: "suggestNewFolder",
						page: p,
						wanted,
						avoid: avoid.length ? avoid : undefined,
					});
					if (!view.isConnected) return;
					suggest.disabled = false;
					suggest.replaceChildren(suggestIcon());
					search.value = "";
					const parent = byId.get(res?.parentId);
					if (!parent) {
						refresh();
						ftrail.replaceChildren(
							el("span", "bs-dim", "Couldn't suggest a folder"),
						);
						return;
					}
					const { title } = res;
					const path = parent.path + " / " + title;
					avoid.push(path);
					suggestion = null;
					byId.delete(NEW);
					const same = kids(parent.id).find(
						(f) => name(f).toLowerCase() === title.toLowerCase(),
					);
					if (same) sel = same.id;
					else {
						suggestion = {
							id: NEW,
							parentId: parent.id,
							title,
							path,
						};
						byId.set(NEW, suggestion);
						sel = NEW;
					}
					refresh();
				});
				picker = (e) => {
					if (e.target.closest?.(".bs-crow")) return; // the new folder name field handles its own keys
					if (e.key === "Enter" && e.target.tagName === "BUTTON")
						return; // native button activation
					if (e.key === "Escape") {
						e.preventDefault();
						close();
					} else if (!search.value) colKey(e);
					else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
						e.preventDefault();
						if (els.length)
							go(
								(cur +
									(e.key === "ArrowDown"
										? 1
										: els.length - 1)) %
									els.length,
							);
					} else if (e.key === "Enter") {
						e.preventDefault();
						if (shown[cur]) close(shown[cur]);
					} else if (e.key === "Tab") {
						e.preventDefault();
						if (shown[cur]?.id) {
							search.value =
								segs(shown[cur].path).join(" > ") + " > ";
							render();
						}
					}
				};
				form.replaceChildren(view);
				refresh();
				search.focus();
			}
			trail.addEventListener("click", openPicker);
			change.addEventListener("click", openPicker);
			if (!bookmark) {
				note.append(el("span", "bs-spin"), "Choosing folder…");
				send({ type: "suggestFolder", page: p }).then((res) => {
					if (mine !== formSeq) return;
					note.replaceChildren();
					if (res?.error || !res?.folderId) {
						if (res?.error !== "no key")
							note.textContent = "Couldn't suggest a folder";
						return;
					}
					enrichment = res.enrichment;
					if (!touched) {
						folderId = res.folderId;
						showFolder();
					}
				});
			}

			cancel.addEventListener("click", closeForm);
			remove.addEventListener("click", async () => {
				await send({
					type: "removeBookmark",
					id: bookmark.id,
					removeFolder: check.getAttribute("aria-checked") === "true",
				});
				onClose();
			});
			let saving = false;
			form.onsubmit = async (e) => {
				e.preventDefault();
				if (saving) return;
				const url = u.inp.value.trim();
				let valid = true;
				try {
					new URL(url);
				} catch {
					valid = false;
				}
				if (!valid)
					return void (error.textContent = "Enter a valid URL");
				saving = true;
				error.textContent = "";
				const res = await send({
					type: "saveBookmark",
					id: bookmark?.id,
					url,
					title: t.inp.value.trim() || url,
					...(pending
						? {
								newFolder: {
									parentId: pending.parentId,
									title: pending.title,
								},
							}
						: { parentId: folderId }),
					enrichment: !bookmark && url === p.url ? enrichment : null,
				});
				saving = false;
				if (!res || res.error)
					error.textContent =
						res?.error || "Could not reach the extension.";
				else onClose();
			};
		}
		mark.addEventListener("click", openForm);

		// Keys are handled for the whole panel, so a focused pill or button doesn't let arrows scroll the page.
		panel.addEventListener("keydown", (e) => {
			if (e.isComposing) return;
			if (editing) {
				if (picker) picker(e);
				else if (e.key === "Escape") {
					e.preventDefault();
					closeForm();
				}
				return;
			}
			if (e.target !== input && (e.key === "Enter" || e.key === " "))
				return; // native button activation
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				e.preventDefault();
				if (rows.length)
					select(
						(sel + (e.key === "ArrowDown" ? 1 : rows.length - 1)) %
							rows.length,
					);
			} else if (e.key === "Enter" && e.shiftKey) {
				e.preventDefault();
				if (input.value.trim()) ask();
			} else if (e.key === "Enter") {
				e.preventDefault();
				if (rows[sel]) open(rows[sel].item, e.metaKey || e.ctrlKey);
			} else if (e.key === "," && (e.metaKey || e.ctrlKey)) {
				e.preventDefault();
				openSettings();
			} else if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			}
		});

		// Focus never leaves for the page: clicks on non-focusable parts of the panel, or a page script, would send it there.
		const keepFocus = (e) => {
			if (panel.contains(e.relatedTarget)) return;
			requestAnimationFrame(() => {
				const target = editing ? form.querySelector("input") : input;
				if (target?.isConnected) target.focus();
			});
		};
		input.addEventListener("blur", keepFocus);
		form.addEventListener("focusout", keepFocus);

		input.focus();
		query();
		loadHistory();
	}

	globalThis.HeyJayUI = { mount };
})();

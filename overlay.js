// Injected into the page: toggles a Shadow DOM overlay hosting the search UI.
(() => {
	const ID = "heyjay-host";
	const existing = document.getElementById(ID);
	if (existing) {
		existing.close();
		return;
	}

	const previous = document.activeElement;
	const host = document.createElement("div");
	host.id = ID;
	host.style.cssText =
		"all:initial;position:fixed;inset:0;z-index:2147483647;";
	// Pages like ChatGPT catch typing in capture-phase listeners that run before ours and redirect it
	// into their own composer, unless the event target looks editable. Events from the shadow input
	// are retargeted to the host, so the host presents as editable and the panel opts back out.
	host.contentEditable = "true";
	const shadow = host.attachShadow({ mode: "closed" });

	const style = document.createElement("style");
	style.textContent = `
.backdrop{position:fixed;inset:0;display:flex;justify-content:center;align-items:flex-start;padding-top:14vh;
  background:rgba(0,0,0,.25)}
.box{width:680px;max-width:calc(100vw - 32px)}`;
	const backdrop = document.createElement("div");
	backdrop.className = "backdrop";
	backdrop.contentEditable = "false";
	const box = document.createElement("div");
	box.className = "box";
	backdrop.append(box);
	shadow.append(style, backdrop);

	// Keep keystrokes away from page shortcuts.
	for (const ev of ["keydown", "keyup", "keypress"])
		host.addEventListener(ev, (e) => e.stopPropagation());

	host.close = () => {
		host.remove();
		previous?.focus?.();
	};
	backdrop.addEventListener("mousedown", (e) => {
		if (e.target === backdrop) host.close();
	});

	// The live page; its text is read only when the add-bookmark form opens.
	const meta = (sel) =>
		document.querySelector(sel)?.content?.trim().slice(0, 300) || "";
	const squash = (s, n) => s.replace(/\s+/g, " ").trim().slice(0, n);
	const page = async (full) => ({
		url: location.href,
		title: document.title,
		...(full && {
			description:
				meta('meta[name="description"]') ||
				meta('meta[property="og:description"]'),
			headings: [...document.querySelectorAll("h1,h2")]
				.map((h) => squash(h.textContent, 120))
				.filter(Boolean)
				.slice(0, 5),
			text: squash(document.body.innerText, 1000),
		}),
	});

	document.documentElement.append(host);
	globalThis.HeyJayUI.mount(box, { onClose: host.close, page });
})();

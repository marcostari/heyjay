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
.bs-gear{flex:none;display:grid;place-items:center;width:32px;height:32px;margin-right:12px;padding:0;border:0;border-radius:8px;
  background:transparent;color:inherit;opacity:.45;cursor:pointer}
.bs-gear:hover{opacity:.9;background:rgba(127,127,127,.15)}
.bs-gear svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-list{max-height:424px;overflow-y:auto;margin:0;padding:0}
.bs-list:not(:empty){padding:6px 0;border-top:1px solid rgba(0,0,0,.1)}
.bs-row{display:flex;align-items:center;gap:12px;box-sizing:border-box;height:52px;margin:0 8px;padding:0 10px;border-radius:8px;cursor:default}
.bs-row img{width:24px;height:24px;flex:none;border-radius:4px}
.bs-main{flex:1;min-width:0}
.bs-line{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bs-title{font-weight:500}
.bs-domain,.bs-desc,.bs-folder{opacity:.6}
.bs-domain{margin-left:8px;font-size:12px}
.bs-desc{font-size:12px;margin-top:2px}
.bs-folder{flex:none;max-width:120px;font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bs-row.bs-sel{background:#0a64d8;color:#fff}
.bs-row.bs-sel .bs-domain,.bs-row.bs-sel .bs-desc,.bs-row.bs-sel .bs-folder{opacity:.8}
@media (prefers-color-scheme:dark){
  .bs-panel{color:#f5f5f7;background:rgba(40,40,42,.8);border-color:rgba(255,255,255,.14)}
  .bs-input::placeholder{color:rgba(235,235,245,.35)}
  .bs-list:not(:empty){border-top-color:rgba(255,255,255,.12)}
  .bs-row.bs-sel{background:#0a84ff}
}`;

  const faviconUrl = (url) =>
    chrome.runtime.getURL("/_favicon/") + "?pageUrl=" + encodeURIComponent(url) + "&size=32";

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Built with DOM calls, not innerHTML, so pages with Trusted Types don't block it.
  function gearIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z");
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "3");
    svg.append(path, circle);
    return svg;
  }

  function mount(root, { onClose }) {
    const style = el("style");
    style.textContent = CSS;
    const panel = el("div", "bs-panel");
    const input = el("input", "bs-input");
    input.type = "text";
    input.placeholder = "Search bookmarks";
    input.spellcheck = false;
    input.autocomplete = "off";
    const gear = el("button", "bs-gear");
    gear.title = "Settings (⌘,)";
    gear.append(gearIcon());
    const head = el("div", "bs-head");
    head.append(input, gear);
    const list = el("div", "bs-list");
    panel.append(head, list);
    root.append(style, panel);

    let results = [];
    let sel = 0;
    let seq = 0;

    function select(i) {
      list.children[sel]?.classList.remove("bs-sel");
      sel = i;
      const row = list.children[sel];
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
      chrome.runtime.sendMessage({ type: "open", url: r.url, newTab });
      onClose();
    }

    function render() {
      list.replaceChildren(
        ...results.map((r, i) => {
          const row = el("div", "bs-row");
          const icon = el("img");
          icon.src = faviconUrl(r.url);
          const main = el("div", "bs-main");
          const line = el("div", "bs-line");
          line.append(el("span", "bs-title", r.title), el("span", "bs-domain", r.domain));
          main.append(line);
          if (r.description) main.append(el("div", "bs-line bs-desc", r.description));
          row.append(icon, main);
          const folder = r.path[r.path.length - 1];
          if (folder) row.append(el("div", "bs-folder", folder));
          row.addEventListener("mousemove", () => i !== sel && select(i));
          row.addEventListener("click", (e) => open(r, e.metaKey || e.ctrlKey));
          return row;
        })
      );
      sel = 0;
      select(0);
    }

    function query() {
      const mine = ++seq;
      chrome.runtime.sendMessage({ type: "search", q: input.value, seq: mine }, (res) => {
        if (chrome.runtime.lastError || !res || res.seq !== seq) return;
        results = res.results || [];
        render();
      });
    }

    input.addEventListener("input", query);
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (results.length) select((sel + (e.key === "ArrowDown" ? 1 : results.length - 1)) % results.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (results[sel]) open(results[sel], e.metaKey || e.ctrlKey);
      } else if (e.key === "," && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        openSettings();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    });

    input.focus();
    query();
  }

  globalThis.BookmarkSpotlightUI = { mount };
})();

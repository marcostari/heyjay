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
  background:transparent;color:inherit;font:inherit;font-size:12px;opacity:.5;cursor:pointer;white-space:nowrap}
.bs-hint[hidden]{display:none}
.bs-hint:hover{opacity:.9;background:rgba(127,127,127,.15)}
.bs-hint kbd{font:inherit;padding:1px 5px;border-radius:4px;background:rgba(127,127,127,.2)}
.bs-gear{flex:none;display:grid;place-items:center;width:32px;height:32px;margin-right:12px;padding:0;border:0;border-radius:8px;
  background:transparent;color:inherit;opacity:.45;cursor:pointer}
.bs-gear:hover{opacity:.9;background:rgba(127,127,127,.15)}
.bs-gear svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bs-pills{display:flex;gap:8px;padding:0 14px 10px;overflow-x:auto;scrollbar-width:none}
.bs-pills::-webkit-scrollbar{display:none}
.bs-pills.bs-dragging{cursor:grabbing;user-select:none}
.bs-pills:empty{display:none}
.bs-pill{flex:none;position:relative;display:flex;max-width:260px;padding:4px 10px;border:0;border-radius:999px;font:inherit;font-size:12px;white-space:nowrap;
  background:rgba(127,127,127,.15);color:inherit;cursor:pointer}
.bs-pill-q{min-width:0;overflow:hidden;text-overflow:ellipsis}
.bs-x{position:absolute;right:5px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;line-height:14px;text-align:center;opacity:0}
.bs-pill:hover .bs-x{opacity:.6}
.bs-pill:hover .bs-pill-q{-webkit-mask-image:linear-gradient(to left,transparent 18px,#000 32px);mask-image:linear-gradient(to left,transparent 18px,#000 32px)}
.bs-pill .bs-x:hover{opacity:1;background:rgba(127,127,127,.35)}
.bs-pill:hover{background:rgba(127,127,127,.28)}
.bs-pill.bs-active{background:#0a64d8;color:#fff}
.bs-pills+.bs-answer{border-top:1px solid rgba(0,0,0,.1)}
.bs-answer{padding:10px 20px 12px;font-size:13px;line-height:1.4}
.bs-answer:empty{display:none}
.bs-spin{display:inline-block;box-sizing:border-box;width:12px;height:12px;margin-right:8px;vertical-align:-1px;
  border:2px solid currentColor;border-right-color:transparent;border-radius:50%;opacity:.6;animation:bs-spin .8s linear infinite}
@keyframes bs-spin{to{transform:rotate(360deg)}}
.bs-section{padding:6px 18px 2px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;opacity:.5}
.bs-list{max-height:424px;overflow-y:auto;overscroll-behavior:contain;margin:0;padding:0}
.bs-list::-webkit-scrollbar{width:12px}
.bs-list::-webkit-scrollbar-track{background:transparent}
.bs-list::-webkit-scrollbar-thumb{background:rgba(127,127,127,.45) padding-box;border:3px solid transparent;border-radius:6px}
.bs-list::-webkit-scrollbar-thumb:hover{background-color:rgba(127,127,127,.7)}
.bs-list:not(:empty){padding:6px 0;border-top:1px solid rgba(0,0,0,.1)}
.bs-row{display:flex;align-items:center;gap:12px;box-sizing:border-box;height:52px;margin:0 8px;padding:0 10px;border-radius:8px;cursor:default}
.bs-row img{width:24px;height:24px;flex:none;border-radius:4px}
.bs-row svg{width:22px;height:22px;flex:none;padding:1px;fill:none;stroke:currentColor;stroke-width:1.5;opacity:.55}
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
  .bs-pills+.bs-answer{border-top-color:rgba(255,255,255,.12)}
  .bs-pill.bs-active{background:#0a84ff}
  .bs-list:not(:empty){border-top-color:rgba(255,255,255,.12)}
  .bs-row.bs-sel{background:#0a84ff}
}`;

  const STATUS_WORDS = [
    "Rummaging through bookmarks…", "Dusting off old tabs…", "Asking around the web…", "Untangling folders…",
    "Connecting the dots…", "Following the breadcrumbs…", "Shaking the link tree…", "Flipping through the web…",
    "Herding browser tabs…", "Sniffing out good links…", "Digging through the archives…", "Consulting the hive mind…",
  ];

  const faviconUrl = (url) =>
    chrome.runtime.getURL("/_favicon/") + "?pageUrl=" + encodeURIComponent(url) + "&size=32";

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
  const gearIcon = () => svgIcon([
    ["path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }],
    ["circle", { cx: 12, cy: 12, r: 3 }],
  ]);
  // Suggestions are sites Chrome has no favicon for.
  const globeIcon = () => svgIcon([
    ["circle", { cx: 12, cy: 12, r: 10 }],
    ["path", { d: "M2 12h20" }],
    ["path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" }],
  ]);

  // Mouse drag scrolls the row sideways; a drag past a few pixels doesn't count as a click on a pill.
  function dragToScroll(row) {
    let startX = 0, startLeft = 0, dragging = false, pressed = false;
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
    row.addEventListener("click", (e) => {
      if (dragging) {
        e.stopPropagation();
        dragging = false;
      }
    }, true);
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
    const hint = el("button", "bs-hint");
    hint.append(el("kbd", "", "⇧↵"), "Ask");
    hint.hidden = true;
    head.append(input, hint, gear);
    const pills = el("div", "bs-pills");
    const answer = el("div", "bs-answer");
    const list = el("div", "bs-list");
    panel.append(head, pills, answer, list);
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
      chrome.runtime.sendMessage({ type: "open", url: r.url, newTab });
      onClose();
    }

    function makeRow(r, second, folder, icon) {
      const row = el("div", "bs-row");
      if (!icon) {
        icon = el("img");
        icon.src = faviconUrl(r.url);
      }
      const main = el("div", "bs-main");
      const line = el("div", "bs-line");
      line.append(el("span", "bs-title", r.title), el("span", "bs-domain", r.domain));
      main.append(line);
      if (second) main.append(el("div", "bs-line bs-desc", second));
      row.append(icon, main);
      if (folder) row.append(el("div", "bs-folder", folder));
      const i = rows.length;
      rows.push({ el: row, item: r });
      row.addEventListener("mousemove", () => i !== sel && select(i));
      row.addEventListener("click", (e) => open(r, e.metaKey || e.ctrlKey));
      return row;
    }

    // Replaces the list. Suggestions are shown under a non-selectable header.
    function render(results, suggestions = []) {
      rows = [];
      const nodes = results.map((r) => makeRow(r, r.reason || r.description, r.path[r.path.length - 1]));
      if (suggestions.length) {
        nodes.push(el("div", "bs-section", "Suggestions"));
        for (const s of suggestions) nodes.push(makeRow({ url: s.url, title: s.name, domain: s.domain }, s.reason, "", globeIcon()));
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

    function renderPills(activeQ) {
      pills.replaceChildren(
        ...history.map((h) => {
          const b = el("button", "bs-pill" + (h.q === activeQ ? " bs-active" : ""));
          const x = el("span", "bs-x", "×");
          x.title = "Remove";
          b.append(el("span", "bs-pill-q", h.q.length > 32 ? h.q.slice(0, 31) + "…" : h.q), x);
          b.title = h.q;
          b.addEventListener("click", async (e) => {
            if (e.target === x) {
              history = ((await chrome.storage.local.get("askHistory")).askHistory || []).filter((o) => o.q !== h.q);
              await chrome.storage.local.set({ askHistory: history });
              if (h.q === activeQ) {
                input.value = "";
                hint.hidden = true;
                query();
              } else renderPills(activeQ);
              input.focus();
              return;
            }
            ++seq;
            stopStatus();
            input.value = h.q;
            hint.hidden = false;
            showAnswer(h);
            renderPills(h.q);
            input.focus();
          });
          return b;
        })
      );
    }

    async function loadHistory(activeQ) {
      history = (await chrome.storage.local.get("askHistory")).askHistory || [];
      renderPills(activeQ);
    }

    function query() {
      const mine = ++seq;
      stopStatus();
      if (pills.querySelector(".bs-active")) renderPills();
      answer.replaceChildren();
      chrome.runtime.sendMessage({ type: "search", q: input.value, seq: mine }, (res) => {
        if (chrome.runtime.lastError || !res || res.seq !== seq) return;
        render(res.results || []);
      });
    }

    function ask() {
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
          answer.textContent = res?.error || "Could not reach the extension.";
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
    // Keys are handled for the whole panel, so a focused pill or button doesn't let arrows scroll the page.
    panel.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.target !== input && (e.key === "Enter" || e.key === " ")) return; // native button activation
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (rows.length) select((sel + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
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
    input.addEventListener("blur", (e) => {
      if (panel.contains(e.relatedTarget)) return;
      requestAnimationFrame(() => input.isConnected && input.focus());
    });

    input.focus();
    query();
    loadHistory();
  }

  globalThis.BookmarkSpotlightUI = { mount };
})();

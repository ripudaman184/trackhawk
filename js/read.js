/* TrackHawk: the Read tab. A reading corner with every book on a shelf, the ones
   being read on the ladder, and the same list below with notes on each book.

   Progress is one record per book in the vault's `tasks` map (id "bk-<book>",
   v: 0 to read, 1 reading, 2 finished), so it syncs like everything else and
   older versions of the app leave it alone.                                    */

const READ = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g,
    c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

  const {shelves, tips} = BOOKS;
  const WORDS = ["To read", "Reading", "Finished"];
  const STARTED = ["posd", "whatif"];      // already being read when v30 arrived
  const LIST = shelves.flatMap((s, shelf) => s.books.map(([id, title, author, about, note], i) =>
    ({id, title, author, about, note, shelf, i, colour: `color-mix(in srgb,${s.c} 72%,#fff)`})));
  const byId = Object.fromEntries(LIST.map(b => [b.id, b]));

  let shelf = 0, open = null, drawn = "", flying = null, introDone = false;

  /* -------------------------------------------------------------- state */
  const key = id => "bk-" + id;
  function status(id) {
    const r = TH.S.data.tasks[key(id)];
    return r && !r.del ? r.v || 0 : STARTED.includes(id) ? 1 : 0;
  }
  const having = v => LIST.filter(b => status(b.id) === v);

  function set(id, v) {
    const was = status(id);
    if (was === v) return;
    const from = rect(id);
    flying = (was === 1 || v === 1) && from ? id : null;
    TH.put("tasks", {...TH.S.data.tasks[key(id)], id: key(id), v}, `trackhawk: ${byId[id].title}: ${WORDS[v]}`);
    render();
    if (flying) fly(id, from, v);
  }

  /* ------------------------------------------------------------- moving */
  const spot = id => (status(id) === 1 && $("#x-lb-" + id)) || $("#x-sp-" + id);
  function rect(id) {
    const r = spot(id)?.getBoundingClientRect();
    return r && r.width ? r : null;
  }
  /* carry a copy of the book between its shelf and the ladder */
  function fly(id, from, v) {
    const to = rect(id), done = () => { flying = null; const e = spot(id); if (e) e.style.opacity = ""; };
    if (!to || matchMedia("(prefers-reduced-motion:reduce)").matches) return done();
    const el = document.createElement("div");
    el.className = "x-fly";
    el.style.background = byId[id].colour;
    document.body.append(el);
    const at = r => ({left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", transform: "none"});
    const mid = {left: (from.left + to.left) / 2 + "px", top: Math.min(from.top, to.top) - 50 + "px",
      width: (from.width + to.width) / 2 + "px", height: (from.height + to.height) / 2 + "px",
      transform: `rotate(${v === 1 ? 80 : -80}deg)`};
    el.animate([at(from), mid, at(to)], {duration: 750, easing: "cubic-bezier(.4,.1,.3,1)"})
      .onfinish = () => { el.remove(); done(); };
    const lad = $("#x-lad");
    lad.classList.remove("x-roll"); void lad.offsetWidth; lad.classList.add("x-roll");
  }

  /* ------------------------------------------------------------- render */
  function racks(width) {
    const small = innerWidth <= 600, gap = innerWidth > 860 ? 3 : 2, rows = [[]];
    let used = 0;
    LIST.forEach((b, n) => {
      const len = b.title.length, wide = len > 21, w = wide ? (small ? 36 : 43) : small ? 26 : 30;
      if (used + w + gap > width) { rows.push([]); used = 0; }
      used += w + gap;
      const v = status(b.id), chars = wide ? len / 2 + 5 : len;
      const h = Math.min(188, Math.max(118, chars * 7.9 + 30 + (b.shelf * 7 + b.i * 13) % 4 * 8)) * (small ? .85 : 1);
      rows[rows.length - 1].push(`<button class="x-bs x-s${v}${open === b.id ? " x-out" : ""}" id="x-sp-${b.id}" data-open="${b.id}"
        style="--x-c:${b.colour};--x-w:${w}px;--x-n:${n};--x-h:${h}px${flying === b.id && v !== 1 ? ";opacity:0" : ""}"
        aria-label="${esc(b.title)}, ${WORDS[v]}"><span>${esc(b.title)}</span></button>`);
    });
    const plant = `<svg class="x-plant" viewBox="0 0 54 92" aria-hidden="true"><path d="M27 60C10 48 6 30 9 14c12 8 18 24 18 46C27 38 34 18 47 12c2 20-6 38-20 48M27 60C24 40 24 20 28 4c7 16 6 38-1 56" fill="#4f9a68"/><path d="M12 60h30l-5 32H17z" fill="#d98a5b"/></svg>`;
    $("#x-racks").innerHTML = rows.map((r, i) =>
      `<div class="x-rk">${r.join("")}${i === rows.length - 1 && width - used > 64 ? plant : ""}</div>`).join("");
  }

  function render() {
    const width = $("#x-racks").clientWidth - (innerWidth > 860 ? 30 : 22);
    if (width < 60) return;                                  // tab not on screen
    const now = [width, shelf, LIST.map(b => status(b.id)).join("")].join("|");
    if (now === drawn) return;
    drawn = now;
    const reading = having(1), done = having(2).length;

    $("#x-rdone").textContent = done;
    $("#x-rtot").textContent = " / " + LIST.length;
    $("#x-rsum").textContent = `${reading.length} on the ladder, ${having(0).length} waiting on the shelves`;
    $("#x-fr1").textContent = `${done} / ${LIST.length}`;
    $("#x-fr2").textContent = done === 1 ? "book finished" : "books finished";
    $("#x-steps2").innerHTML = Array.from({length: Math.max(4, Math.min(5, reading.length))}, (_, i) => {
      const b = reading[i];
      return `<div class="x-stp">${b ? `<button class="x-flatb" id="x-lb-${b.id}" data-open="${b.id}"
        style="--x-c:${b.colour}${flying === b.id ? ";opacity:0" : ""}">${esc(b.title)}</button>` : ""}</div>`;
    }).join("");
    racks(width);

    $("#x-shs").innerHTML = shelves.map((s, i) => {
      const n = s.books.filter(b => status(b[0]) === 2).length;
      return `<button class="x-sh" id="x-sh-${i}" data-shelf="${i}" aria-pressed="${shelf === i}" style="--x-c:color-mix(in srgb,${s.c} 72%,#fff)">
        <i></i><span>${esc(s.name)}<small>${n} of ${s.books.length} read</small></span></button>`;
    }).join("");
    const s = shelves[shelf];
    $("#x-det").innerHTML = `<h3>${esc(s.name)}</h3><p>${esc(s.why)}</p>` + LIST.filter(b => b.shelf === shelf).map(b => {
      const v = status(b.id);
      return `<article class="x-book" style="--x-c:${b.colour}"><span class="x-cov"></span>
        <div><b>${esc(b.title)}</b><small>${esc(b.author)}</small><p>${esc(b.about)}</p>${b.note ? `<em>${esc(b.note)}</em>` : ""}</div>
        <button class="x-stt x-s${v}" id="x-st-${b.id}" data-next="${b.id}" aria-label="${esc(b.title)}: ${WORDS[v]}. Tap to change">${WORDS[v]}</button></article>`;
    }).join("");
    sheet();
  }

  /* the card that opens when a book is tapped */
  function sheet() {
    const el = $("#x-sheet"), b = byId[open];
    el.hidden = !b;
    document.querySelectorAll(".x-bs.x-out").forEach(e => e.classList.remove("x-out"));
    if (!b) return;
    $("#x-sp-" + b.id)?.classList.add("x-out");
    const v = status(b.id), s = shelves[b.shelf];
    el.innerHTML = `<div class="x-t" style="--x-c:${b.colour}"><span class="x-cov"></span>
        <div><h3>${esc(b.title)}</h3><small>${esc(b.author)}</small><small>${esc(s.name)}, book ${b.i + 1} of ${s.books.length}</small></div>
        <button class="x-x" data-close-book aria-label="Close">×</button></div>
      <p>${esc(b.about)}</p>${b.note ? `<em>${esc(b.note)}</em>` : ""}
      <div class="x-seg">${WORDS.map((w, i) => `<button id="x-set-${i}" data-status="${i}" aria-pressed="${v === i}">${w}</button>`).join("")}</div>`;
  }
  function close() { if (open) { open = null; sheet(); } }

  /* --------------------------------------------------------------- wire */
  function init() {
    $("#x-tips").innerHTML = tips.map(t => `<div><b>${esc(t[0])}</b><p>${esc(t[1])}</p></div>`).join("");

    document.addEventListener("click", e => {
      if (open && !e.target.closest("#x-sheet,[data-open]")) close();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

    $("#x-sheet").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      e.stopPropagation();                                   // the button is redrawn before the click reaches document
      if (b.dataset.closeBook != null) close();
      else { set(open, +b.dataset.status); sheet(); $("#" + b.id)?.focus(); }
    };
    $("#view-read").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      const d = b.dataset;
      if (d.open) {
        open = open === d.open ? null : d.open;
        if (open) shelf = byId[open].shelf;
        render(); sheet();
      } else if (d.shelf) { shelf = +d.shelf; render(); }
      else if (d.next) set(d.next, (status(d.next) + 1) % 3);
      else if (b.id === "x-lamp") {
        const off = $("#x-room").classList.toggle("x-off");
        b.setAttribute("aria-pressed", !off);
        $("#x-shade").setAttribute("fill", off ? "#8f8a94" : "#fff3cf");
      }
      if (b.id && !b.isConnected) $("#" + b.id)?.focus({preventScroll: true});
    };

    /* refill the shelves when the width changes, and keep the glow on the lamp */
    new ResizeObserver(() => {
      const lamp = $("#x-lamp").getBoundingClientRect(), room = $("#x-room").getBoundingClientRect();
      if (!room.width) return;
      render();
      $("#x-room").style.setProperty("--x-lx", lamp.left - room.left + lamp.width / 2 + "px");
      $("#x-room").style.setProperty("--x-ly", lamp.top - room.top + lamp.height / 2 + "px");
    }).observe($("#x-room"));
  }

  /* called when the tab opens: the first time, books slide onto the shelves */
  function show() {
    render();
    if (introDone) return;
    introDone = true;
    $("#x-racks").classList.add("x-in");
    setTimeout(() => $("#x-racks").classList.remove("x-in"), 1500);
  }

  return {init, render, show, close, set, reading: () => having(1), next: () => having(0)[0],
          finished: () => having(2).length, total: LIST.length};
})();

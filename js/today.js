/* TrackHawk: the cards around the runway on Study.
   Session shows only what is due today; Dashboard shows how it is going.
   The task list, notes, runway and graph themselves are drawn by js/runway.js,
   which calls TODAY.sync() every time it redraws.                             */

const TODAY = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g,
    c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const ico = n => `<svg class="x-i" aria-hidden="true"><use href="#x-i-${n}"/></svg>`;

  const DAY = 864e5, GOAL_MIN = 150, GOAL_APPS = 5, GOAL_NC = 2, STALE_DAYS = 14;
  const midnight = (back = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); return +d; };
  const hm = m => `${Math.floor(m / 60)}h ${Math.round(m % 60)}m`;
  const short = d => d.toLocaleDateString("en-GB", {day: "numeric", month: "short"});
  const daysToGoal = () => Math.max(0, Math.ceil((RUNWAY.goal() - Date.now()) / DAY));
  const jobs = () => TH.list("jobs");

  let marked = {};         // habits ticked in this visit: id -> the time they had before
  let lastCapture = null;  // what the last Quick capture did, for Undo

  /* ------------------------------------------------------------ session */
  function hero() {
    const n = RUNWAY.selected(), cur = RUNWAY.current(), pct = RUNWAY.comp(n), role = RUNWAY.role(n);
    const round = 2 * Math.PI * 49;
    $("#x-hd").textContent = new Date().toLocaleDateString("en-GB",
      innerWidth > 600 ? {weekday: "long", day: "numeric", month: "long", year: "numeric"} : {weekday: "short", day: "numeric", month: "short"});
    $("#x-ht").textContent = `Session ${n}: ${RUNWAY.title(n)}`;
    $("#x-hr").textContent = role.name;
    $("#x-hr").style.setProperty("--x-c", role.color);
    $("#x-hw").textContent = role.note;
    $("#x-pct").textContent = Math.round(pct * 100) + "%";
    $("#x-arc").style.strokeDasharray = round;
    $("#x-arc").style.strokeDashoffset = round * (1 - pct);
    $("#x-arr").innerHTML = `
      <button id="x-prev" data-step="-1" aria-label="Previous session" ${n <= 1 ? "disabled" : ""}>‹</button>
      <button id="x-next" data-step="1" aria-label="Next session" ${n >= RUNWAY.total ? "disabled" : ""}>›</button>
      ${n !== cur ? `<button data-step="0">Back to session ${cur}</button>` : ""}`;
  }

  function applied() {
    const n = RUNWAY.appsThisWeek();
    $("#x-apps").textContent = n;
    $("#x-fill").style.height = Math.min(100, n / GOAL_APPS * 100) + "%";
    $("#x-apw").textContent = RUNWAY.current() < RUNWAY.applyFrom && !n
      ? `Starts at session ${RUNWAY.applyFrom}` : "This week";
  }

  function studied() {
    const m = RUNWAY.minsOn(midnight());
    $("#x-hrs").textContent = hm(m);
    $("#x-hbar").style.width = Math.min(100, m / GOAL_MIN * 100) + "%";
  }

  function neetcode() {
    const today = RUNWAY.problemsOn(midnight()), all = RUNWAY.problems();
    $("#x-nt").textContent = today;
    $("#x-ntb").style.width = Math.min(100, today / GOAL_NC * 100) + "%";
    const core = RUNWAY.coreTarget, total = RUNWAY.problemTotal, left = daysToGoal();
    $("#x-ncp").textContent = all >= core
      ? `Core ${core} done, ${Math.max(0, total - all)} to go`
      : `${all} of ${total} done. ${((core - all) / Math.max(1, left)).toFixed(1)} a day reaches ${core} by ${short(RUNWAY.goal())}`;
  }

  function habits() {
    const all = Playbook.habits(), show = all.filter(h => h.left <= 0 || h.id in marked);
    const due = all.filter(h => h.left <= 0).length;
    $("#x-hcount").textContent = due ? `${due} due` : "all on track";
    $("#x-habits").innerHTML = show.map(h => {
      const done = h.id in marked && h.left > 0;
      return `<button class="x-ln" id="x-hb-${h.id}" data-habit="${h.id}" aria-pressed="${done}">
        <span class="x-o">${ico("ok")}</span><b>${esc(h.title)}</b>
        <span class="x-due ${done ? "" : "x-now"}">${done ? `in ${h.left}d` : h.left < 0 && h.last ? `${-h.left}d late` : "due today"}</span></button>`;
    }).join("") || `<p class="x-none">Nothing due today.</p>`;
  }

  function reading() {
    const now = READ.reading().slice(0, 3), next = READ.next(), rows = now.length ? now : next ? [next] : [];
    $("#x-rcount").textContent = `${READ.finished()} of ${READ.total} finished`;
    $("#x-rnow").innerHTML = rows.map(b => `<div class="x-bk" style="--x-c:${b.colour}"><span class="x-cov"></span>
      <b>${esc(b.title)}<small>${esc(b.author)}</small></b>
      <button class="x-fin" data-book="${b.id}" data-to="${now.length ? 2 : 1}">${now.length ? "Mark done" : "Start"}</button></div>`).join("")
      || `<p class="x-none">Every book finished.</p>`;
  }

  /* applications with no answer for two weeks, longest wait first */
  function nudge() {
    const age = j => Math.floor((Date.now() - new Date(j.applied)) / DAY);
    const list = jobs().filter(j => j.status === "Applied" && j.applied && age(j) >= STALE_DAYS).sort((a, b) => age(b) - age(a));
    $("#x-nudge").innerHTML = list.slice(0, 4).map(j =>
      `<li><button data-job="${esc(j.id)}">${esc(j.company)}<small>${esc(j.role)}, applied ${age(j)} days ago</small></button></li>`).join("")
      + (list.length > 4 ? `<li><small>and ${list.length - 4} more on Insights</small></li>` : "")
      || `<li><p class="x-none">No follow-ups waiting.</p></li>`;
  }

  /* ---------------------------------------------------------- dashboard */
  function dashboard() {
    const week = [6, 5, 4, 3, 2, 1, 0].map(b => ({m: RUNWAY.minsOn(midnight(b)),
      d: new Date(midnight(b)).toLocaleDateString("en-GB", {weekday: "narrow"})}));
    const top = Math.max(210, ...week.map(w => w.m)), before = week.slice(0, 6).reduce((a, w) => a + w.m, 0) / 6;
    $("#x-avg").textContent = before >= 1 ? `6 day average ${hm(before)}` : "";
    $("#x-bars").innerHTML = week.map(w => `<div title="${hm(w.m)}"><i style="height:${w.m / top * 60}px"></i>${w.d}</div>`).join("");

    const left = daysToGoal(), need = (RUNWAY.sdetTotal() - RUNWAY.sdetDone()) / Math.max(.5, left / 7), all = RUNWAY.totalMins();
    $("#x-tl").innerHTML = [
      [left, `days to ${short(RUNWAY.goal())}`],
      [need.toFixed(1), "SDET sessions a week needed"],
      [all >= 60 ? Math.round(all / 60) + "h" : Math.round(all) + "m", "studied in total"],
      [Playbook.signal() + "%", "Playbook signal"],
    ].map(([v, l]) => `<div><b class="x-num">${v}</b>${l}</div>`).join("");

    const list = jobs(), n = JOBS.STAGES.map(s => list.filter(j => j.status === s).length), most = Math.max(4, ...n);
    $("#x-pipe").innerHTML = JOBS.STAGES.map((s, i) => `<div class="x-pl"><span>${s}</span>
      <div class="x-bar"><i style="width:${n[i] / most * 100}%;background:${JOBS.COLORS[s]}"></i></div><b>${n[i]}</b></div>`).join("");
  }

  /* ------------------------------------------------------ quick capture */
  const IS_JOB = /https?:|\bappl(y|ied|ication)\b|\brole\b|\bopening\b|\bvacancy\b/i;
  const IS_STUDY = /revis|solve|leetcode|neetcode|\bread\b|watch|learn|practi/i;

  /* job lines become Wishlist cards; the rest goes into this session's notes */
  function capture() {
    const lines = $("#x-cap").value.split("\n").map(s => s.trim()).filter(Boolean);
    if (!lines.length) { $("#x-capmsg").textContent = "Type something first"; return; }
    const n = RUNWAY.selected(), forJobs = lines.filter(s => IS_JOB.test(s)), notes = lines.filter(s => !IS_JOB.test(s));
    const made = forJobs.map(s => {
      const url = (s.match(/https?:\/\/\S+/) || [""])[0];
      let host = "";
      try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
      return {id: TH.uid(), company: host || "Quick capture", role: s.replace(url, "").trim() || "Open the link", status: "Wishlist",
              track: "Other", hype: "3", url, notes: ""};
    });
    lastCapture = {ids: made.map(j => j.id), n, block: notes.join("\n")};
    saveCapture(made, notes.length ? () => RUNWAY.addNote(n, lastCapture.block) : null);
    $("#x-cap").value = "";
    $("#x-sorted").innerHTML = lines.map(s => {
      const [where, colour] = IS_JOB.test(s) ? ["Job board", "var(--x-peri)"] : IS_STUDY.test(s) ? ["Study note", "var(--amber)"] : ["Note", "var(--cyan)"];
      return `<div><span class="x-tag" style="--x-c:${colour}">${where}</span>${esc(s)}</div>`;
    }).join("");
    const bits = [made.length && `${made.length} to Wishlist`, notes.length && `${notes.length} to session ${n} notes`].filter(Boolean);
    $("#x-capmsg").innerHTML = `${bits.join(", ")} <button class="x-undo" data-undo-capture>Undo</button>`;
  }
  /* several records, one save: write all but the last straight into the vault */
  function saveCapture(records, addNote) {
    const rest = addNote ? records : records.slice(0, -1);
    rest.forEach(r => { TH.S.data.jobs[r.id] = {...r, at: TH.now()}; });
    if (addNote) addNote();
    else TH.put("jobs", records[records.length - 1], "trackhawk: quick capture");
  }
  function undoCapture() {
    if (!lastCapture) return;
    const {ids, n, block} = lastCapture;
    lastCapture = null;
    saveCapture(ids.map(id => ({id, del: true})), block ? () => RUNWAY.removeNote(n, block) : null);
    $("#x-sorted").innerHTML = "";
    $("#x-capmsg").textContent = "Undone";
  }

  /* --------------------------------------------------------------- wire */
  function init() {
    $("#view-runway").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const d = b.dataset, id = b.id;
      if (d.step) RUNWAY.nav(+d.step);
      else if (d.habit) {
        if (d.habit in marked) { const was = marked[d.habit]; delete marked[d.habit]; Playbook.mark(d.habit, was); }
        else { marked[d.habit] = Playbook.habits().find(h => h.id === d.habit).last; Playbook.mark(d.habit); }
      }
      else if (d.book) READ.set(d.book, +d.to);
      else if (d.job) JOBS.open(TH.S.data.jobs[d.job]);
      else if (id === "x-applied") JOBS.open(null, "Applied");
      else if (id === "x-sort") capture();
      else if (d.undoCapture != null) undoCapture();
      else return;
      if (id && !b.isConnected) $("#" + id)?.focus({preventScroll: true});
    });
    /* a running timer should move "Studied today" without a tap */
    setInterval(() => { if (TH.S.data && $("#x-hrs").offsetParent) studied(); }, 30000);
  }

  function sync(view) {
    const s = RUNWAY.streak();
    $("#x-fire").textContent = `🔥 ${s} in a row`;
    $("#x-fire").hidden = !s;
    if (view !== "today") return dashboard();
    hero(); applied(); studied(); neetcode(); habits(); reading(); nudge();
  }
  /* another vault may open on this device after a lock */
  function reset() { marked = {}; lastCapture = null; $("#x-sorted").innerHTML = ""; $("#x-cap").value = ""; $("#x-capmsg").textContent = "Sorts lines into your board and notes"; }

  return {init, sync, reset};
})();

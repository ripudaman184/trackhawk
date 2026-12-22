/* TrackHawk — shell: gate, routing, sync status, settings */

const UI = (() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  function toast(msg, bad) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast" + (bad ? " bad" : "");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.add("is-hidden"), 2400);
  }
  function openModal(sel) {
    $("#veil").classList.remove("is-hidden");
    $(sel).classList.remove("is-hidden");
  }
  function closeModals() {
    $("#veil").classList.add("is-hidden");
    $$(".modal").forEach(m => m.classList.add("is-hidden"));
  }
  return {toast, openModal, closeModals};
})();

(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* --------------------------------------------------------------- gate */
  let pairMode = "github";

  function showGate() {
    $("#gate").classList.remove("is-hidden");
    $("#app").classList.add("is-hidden");
    const paired = TH.isPaired();
    $("#unlock-form").classList.toggle("is-hidden", !paired);
    $("#pair-form").classList.toggle("is-hidden", paired);
    if (paired) setTimeout(() => $("#unlock-pass").focus(), 60);
  }

  function enterApp() {
    $("#gate").classList.add("is-hidden");
    $("#app").classList.remove("is-hidden");
    JOBS.seedSnippets();
    RUNWAY.reset();
    TODAY.reset();
    JOBS.render();
    CARDS.render();
    go("runway", "today");
    TH.startSync(10);
    badge("ok", TH.S.mode === "github" ? "synced" : "local");
  }

  $("#mode-seg").onclick = e => {
    const b = e.target.closest(".seg-btn"); if (!b) return;
    $$("#mode-seg .seg-btn").forEach(x => x.classList.toggle("is-on", x === b));
    pairMode = b.dataset.mode;
    $("#gh-fields").classList.toggle("is-hidden", pairMode !== "github");
  };

  $("#pair-form").onsubmit = async e => {
    e.preventDefault();
    const err = $("#pair-err");
    err.textContent = "";
    const p1 = $("#pair-pass").value, p2 = $("#pair-pass2").value;
    if (p1.length < 8) { err.textContent = "Use at least 8 characters."; return; }
    if (p1 !== p2) { err.textContent = "The two passwords don't match."; return; }
    const owner = $("#pair-owner").value.trim();
    const repo = $("#pair-repo").value.trim();
    const token = $("#pair-token").value.trim();
    if (pairMode === "github" && (!owner || !repo || !token)) {
      err.textContent = "Owner, repo and token are all needed for GitHub sync.";
      return;
    }
    err.textContent = "Creating the vault…";
    try {
      await TH.pair({password: p1, token, owner, repo, mode: pairMode,
                     path: "trackhawk.enc.json", branch: "main"});
      enterApp();
    } catch (ex) { err.textContent = ex.message; }
  };

  $("#unlock-form").onsubmit = async e => {
    e.preventDefault();
    const err = $("#unlock-err");
    err.textContent = "Decrypting…";
    try {
      await TH.unlock($("#unlock-pass").value);
      $("#unlock-pass").value = "";
      err.textContent = "";
      enterApp();
    } catch (ex) { err.textContent = ex.message; }
  };

  $("#reset-device").onclick = () => {
    if (!confirm("This clears the vault and token from THIS device only. Your data stays in the repo. Continue?")) return;
    TH.cfg.clear();
    location.reload();
  };

  /* -------------------------------------------------------------- chrome */
  const at = {view: "runway", jobs: "board", study: "today"};   // where you are

  /* navy or neon, chosen in Settings and kept per device; "fit" picks by tab */
  const FIT = {runway: "navy", read: "navy", jobs: "neon", project: "neon"}, LOOK = "trackhawk.look";
  function look() {
    let pick = "fit";
    try { pick = localStorage.getItem(LOOK) || "fit"; } catch (e) {}
    document.documentElement.dataset.look = pick === "fit" ? FIT[at.view] : pick;
    $$("#x-look button").forEach(b => b.setAttribute("aria-pressed", b.dataset.look === pick));
  }
  $("#x-look").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    try { localStorage.setItem(LOOK, b.dataset.look); } catch (err) {}
    look(); redraw();
  };

  /* redraw whatever is on screen, keeping the keyboard focus where it was */
  function redraw() {
    const id = document.activeElement && document.activeElement.id;
    if (at.view === "jobs") JOBS.render();
    if (at.view === "project") ROADMAP.render();
    if (at.view === "read") READ.render();
    if (at.view === "runway") at.study === "cards" ? CARDS.render() : RUNWAY.render();
    if (id && document.activeElement.id !== id) { const el = document.getElementById(id); if (el) el.focus({preventScroll: true}); }
  }

  /* go("runway", "dash"), go("jobs", "playbook"), go("read") */
  function go(view, sub) {
    at.view = view;
    if (sub) at[view === "jobs" ? "jobs" : "study"] = sub;
    look();
    READ.close();
    $$("#tabs .tab").forEach(x => x.classList.toggle("is-active", x.dataset.view === view));
    ["jobs", "project", "runway", "read"].forEach(v => $("#view-" + v).classList.toggle("is-hidden", v !== view));

    $$("#subtabs .subtab").forEach(x => x.classList.toggle("is-active", x.dataset.sub === at.jobs));
    ["board", "insights", "library", "playbook"].forEach(s => $("#sub-" + s).classList.toggle("is-hidden", s !== at.jobs));
    ["#search", "#add-job"].forEach(s => $(s).classList.toggle("is-hidden", at.jobs === "playbook"));

    $("#view-jobs").dataset.sub = at.jobs;      // css/phone.css shows the search only on the board

    $$("#studytabs .subtab").forEach(x => x.classList.toggle("is-active", x.dataset.sub === at.study));
    /* hidden whenever it is off screen: the flashcard shortcuts check this */
    $("#view-cards").classList.toggle("is-hidden", view !== "runway" || at.study !== "cards");
    $("#study-live").classList.toggle("is-hidden", at.study === "cards");
    $("#x-today").classList.toggle("is-hidden", at.study !== "today");
    $("#x-dash").classList.toggle("is-hidden", at.study !== "dash");

    if (view === "jobs") at.jobs === "playbook" ? Playbook.refresh() : JOBS.render();
    if (view === "project") ROADMAP.render();
    if (view === "read") READ.show();
    if (view === "runway") at.study === "cards" ? CARDS.render() : RUNWAY.show(at.study);
  }

  $("#tabs").onclick = e => {
    const t = e.target.closest(".tab"); if (!t) return;
    go(t.dataset.view); scrollTo(0, 0);
  };
  $("#subtabs").onclick = e => { const t = e.target.closest(".subtab"); if (t) go("jobs", t.dataset.sub); };
  $("#studytabs").onclick = e => { const t = e.target.closest(".subtab"); if (t) go("runway", t.dataset.sub); };
  /* links between tabs: data-go="view" or "view:sub" */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    go(...b.dataset.go.split(":")); scrollTo(0, 0);
  });

  $("#btn-lock").onclick = () => { TH.stopSync(); TH.lock(); showGate(); };

  $("#veil").onclick = UI.closeModals;
  $$("[data-close]").forEach(b => b.onclick = UI.closeModals);
  document.addEventListener("keydown", e => { if (e.key === "Escape") UI.closeModals(); });

  /* ------------------------------------------------------------ settings */
  $("#btn-settings").onclick = () => {
    const c = TH.S.cfg;
    const jobs = TH.list("jobs").length, cards = TH.list("cards").length,
          docs = TH.list("docs").length;
    $("#settings-info").innerHTML = `
      mode <b>${TH.S.mode === "github" ? "GitHub sync" : "this device only"}</b><br>
      ${TH.S.mode === "github" ? `repo <b>${c.owner}/${c.repo}</b><br>file <b>${c.path}</b><br>` : ""}
      encryption <b>AES-256-GCM · PBKDF2 310k</b><br>
      build <b>v${window.TH_BUILD || "?"}</b><br>
      ${jobs} jobs · ${cards} cards · ${docs} library items`;
    UI.openModal("#settings-modal");
  };
  $("#force-pull").onclick = async () => {
    try { const moved = await TH.pull(); UI.toast(moved ? "Pulled changes" : "Already up to date"); }
    catch (e) { UI.toast(e.message, true); }
  };
  $("#force-push").onclick = async () => {
    try { await TH.save("trackhawk: manual push"); UI.toast("Pushed"); }
    catch (e) { UI.toast(e.message, true); }
  };
  $("#export-data").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(TH.exportJSON());
    a.download = `trackhawk-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#wipe-device").onclick = () => {
    if (!confirm("Unpair this device? The encrypted data stays in your repo — you can pair again with the same password.")) return;
    TH.cfg.clear();
    location.reload();
  };

  /* ---------------------------------------------------------- sync badge */
  function badge(cls, text) {
    const b = $("#sync-badge");
    b.className = "sync " + cls;
    b.textContent = text;
  }

  TH.on(evt => {
    if (evt === "sync")  badge("busy", "syncing");
    if (evt === "saved") badge("ok", TH.S.mode === "github" ? "synced" : "saved");
    if (evt === "error") badge("bad", "offline");
    if (evt === "change" || evt === "saved") {
      if (!$("#app").classList.contains("is-hidden")) {
        redraw();
      }
    }
  });

  window.addEventListener("online",  () => badge("ok", "online"));
  window.addEventListener("offline", () => badge("bad", "offline"));

  /* auto-lock after 30 min in the background */
  let awayAt = null;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) awayAt = Date.now();
    else if (awayAt && Date.now() - awayAt > 30 * 60 * 1000 && TH.S.key) {
      TH.stopSync(); TH.lock(); showGate();
    }
  });

  /* ---------------------------------------------------------------- boot */
  JOBS.init();
  CARDS.init();
  READ.init();
  TODAY.init();

  /* Playbook: job-hunt cadence + setup checklist. State rides in prefs.playbook
     (same pattern as prefs.runway), so no new vault map is needed. Runway hook
     is intentionally omitted — the runway is session-indexed, not dated — so the
     "Add to Runway" buttons stay hidden. */
  Playbook.init({
    mount: $("#playbookMount"),
    loadState: () => { try { return (TH.S.data.prefs || {}).playbook; } catch (e) { return undefined; } },
    saveState: (s) => { s.id = "playbook"; TH.put("prefs", s, "trackhawk: playbook"); },
    /* same count as the Applied card on Study: this week, Monday to Sunday */
    getWeeklyApps: () => { try { return RUNWAY.appsThisWeek(); } catch (e) { return 0; } }
  });

  showGate();
})();

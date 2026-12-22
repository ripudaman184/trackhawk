/* TrackHawk — Project: the roadmap that turns this app into a Java artifact.
   Checkbox state lives in the encrypted vault (TH.data.tasks), so it syncs across
   devices exactly like jobs and cards do.                                        */

const ROADMAP = (() => {

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g,
    c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

  const LADDER = [
    {score: "4.0", label: "today — JS, no tests",    color: "var(--rejected, #6C7080)"},
    {score: "6.5", label: "+ Spring Boot · JPA · JWT", color: "var(--s-applied)"},
    {score: "7.5", label: "+ JUnit · Testcontainers", color: "var(--s-screen)"},
    {score: "8.0", label: "+ Docker · CI",            color: "var(--s-interview)"},
    {score: "8.5", label: "+ locking · the pitch",    color: "var(--marker)"},
  ];

  /* The project starts once this many study sessions are done (Spring Boot, REST
     and JPA are finished by then). No calendar dates, so it can't be missed.   */
  const OPENS = 33;

  const PHASES = [
    {
      id: "p0", tag: "Phase 0 · harden", name: "Fix the JS you already shipped", color: "var(--violet)",
      opens: "After 33", after: 33, note: "First two evenings, plain JavaScript",
      tasks: [
        "Sanitize the card <code>idea</code> field — whitelist &lt;b&gt; only (closes the import XSS)",
        "Replace <code>Function()</code> eval with a strict JSON parser",
        "Debounce study-progress saves (~30s) — kills the write amplification",
        "Garbage-collect tombstones older than 30 days",
        "Delete orphaned <code>files/*.enc</code> when a document is deleted",
      ],
    },
    {
      id: "p1", tag: "Phase 1 · spring", name: "The Java backend", color: "var(--ink)",
      opens: "Next", note: "Boot, REST and JPA are done by now. The JWT task waits for session 40",
      tasks: [
        "Initializr: Web, Data JPA, Security, Validation, Postgres, Flyway, Actuator",
        "Package structure: controller / service / repository / entity / dto / config",
        "Job → entity, repository, service, controller. Flyway <code>V1__jobs.sql</code>",
        "<code>@ControllerAdvice</code> global exception handler + validation errors as JSON",
        "JWT: token provider, auth filter, SecurityConfig, register + login",
        "Deck / Card / Document entities, full CRUD behind auth, DTOs everywhere",
        "<b>Gate:</b> curl register → login → create job → list jobs",
      ],
    },
    {
      id: "p2", tag: "Phase 2 · tests", name: "The part that gets you hired", color: "var(--cyan)",
      opens: "After 46", after: 46, note: "JUnit, MockMvc and Testcontainers done",
      tasks: [
        "JUnit 5 + Mockito per service — happy path <i>and</i> one failure path each",
        "Testcontainers base class: real Postgres, not H2",
        "Integration tests: auth flow, job CRUD, one 4xx path",
        "JaCoCo coverage report — meaningful, not 100%",
        "Stretch: PIT mutation testing on the service layer",
        "<b>Gate:</b> <code>mvn verify</code> green, coverage report exists",
      ],
    },
    {
      id: "p3", tag: "Phase 3 · ops", name: "Runnable by a stranger", color: "var(--amber)",
      opens: "After 48", after: 48, note: "Docker done. Actuator and CI tasks wait for sessions 55 and 57",
      tasks: [
        "Multi-stage Dockerfile",
        "docker-compose: api + postgres",
        "GitHub Actions — build + full suite on every push/PR",
        "Actuator health/info endpoints",
      ],
    },
    {
      id: "p4", tag: "Phase 4 · the hard thing", name: "One thing done properly", color: "var(--marker)",
      opens: "Next", note: "Straight after Docker and CI",
      tasks: [
        "<code>@Version</code> optimistic locking on Job and Card",
        "ETag / <code>If-Match</code> on updates → <b>412 on a stale write</b>",
        "<code>Idempotency-Key</code> support on job creation",
        "A test proving each of the above actually fires",
        "Deploy to a free tier (or settle for the compose demo)",
      ],
    },
    {
      id: "p5", tag: "Phase 5 · the pitch", name: "Nobody reads code they can't run", color: "var(--lime)",
      opens: "After 59", after: 59, note: "Session 59 is the README and ship day",
      tasks: [
        "README: problem → constraint → architecture diagram → tradeoffs",
        "<b>Known limitations</b>, named unprompted: LWW clock skew · shared github.io origin · history bloat",
        "Write the 90-second pitch. Record yourself delivering it once",
        "10-min deep dive: salt bug → false-passing 1 MB test → base64 stack overflow",
        "Pin <code>trackhawk</code> and <code>trackhawk-api</code> on your profile",
      ],
    },
    {
      id: "ps", tag: "Stretch · cut me first", name: "Wire the PWA to the API", color: "var(--mute)",
      opens: "Last", note: "Only if everything else is done",
      tasks: [
        "\"Backend mode\" adapter in <code>core.js</code> (GitHub mode stays)",
        "Hard stop: if this rabbit-holes past the first evening, abandon it",
      ],
    },
  ];

  /* ------------------------------------------------------------- state */
  const isDone = id => !!(TH.S.data.tasks[id] || {}).done;

  function toggle(id) {
    const rec = TH.S.data.tasks[id] || {id};
    rec.done = !rec.done;
    TH.put("tasks", rec, `trackhawk: roadmap ${rec.done ? "✓" : "✗"} ${id}`);
    const el = document.getElementById("pt-" + id); if (el) el.focus({preventScroll: true});
  }

  const allTaskIds = () => {
    const ids = [];
    PHASES.forEach(p => p.tasks.forEach((_, i) => ids.push(`${p.id}-${i}`)));
    for (let w = 1; w <= 3; w++) for (let a = 1; a <= 5; a++) ids.push(`app-w${w}-${a}`);
    return ids;
  };

  /* ------------------------------------------------------------ render */
  const ico = n => `<svg class="x-i" aria-hidden="true"><use href="#x-i-${n}"/></svg>`;
  const check = `<span class="x-o">${ico("ok")}</span>`;

  /* "about 8 Feb": a guess from your own pace, or 5 a week until there is one */
  function opening(done) {
    if (done >= OPENS) return "Open now";
    const pace = RUNWAY.rate(), rate = pace >= .5 ? pace : 5;
    const when = new Date(Date.now() + (OPENS - done) / rate * 7 * 864e5)
      .toLocaleDateString("en-GB", {day: "numeric", month: "short"});
    return `Opens when session ${OPENS} is done, about ${when} at ${pace >= .5 ? "your pace" : "5 sessions a week"}`;
  }

  const folds = {};          // phases opened or folded by hand in this visit

  function render() {
    const ids = allTaskIds(), done = ids.filter(isDone).length, sessions = RUNWAY.count();
    $("#x-pw").textContent = opening(sessions);
    $("#x-pc").textContent = `${done} / ${ids.length}`;
    $("#x-pb").style.width = (done / ids.length * 100) + "%";
    $("#x-pgn").textContent = `${Math.min(OPENS, sessions)} of ${OPENS} sessions`;
    $("#x-pgb").style.width = Math.min(100, sessions / OPENS * 100) + "%";

    $("#ladder").innerHTML = LADDER.map(l => `
      <div class="rung">
        <i style="background:${l.color}"></i>
        <b>${l.score}</b><span>${l.label}</span>
      </div>`).join("");

    $("#x-psched").innerHTML = PHASES.map(p => `
      <div class="x-step"><span class="x-tag" style="--x-c:${p.color}">${p.opens}</span>
        <div><b>${esc(p.name)}</b><small>${esc(p.note)}</small></div></div>`).join("");

    /* phones fold the phases; the first unfinished one starts open */
    const first = PHASES.find(p => p.tasks.some((_, i) => !isDone(`${p.id}-${i}`)));
    const opened = p => p.id in folds ? folds[p.id] : p === first;
    $("#x-phs").innerHTML = PHASES.map(p => {
      const n = p.tasks.filter((_, i) => isDone(`${p.id}-${i}`)).length;
      const when = !p.after ? p.note : sessions >= p.after ? "Open now" : `Opens after session ${p.after}`;
      return `
        <section class="x-card ${opened(p) ? "" : "x-shut"}" style="--x-c:${p.color}">
          <button class="x-fold" id="pf-${p.id}" data-fold="${p.id}" aria-expanded="${opened(p)}" aria-label="${esc(p.name)}"></button>
          <div class="x-top"><span>${esc(p.tag)}</span><span>${n} of ${p.tasks.length}</span></div>
          <h3>${esc(p.name)}</h3><p>${esc(when)}${p.after ? `<span class="x-pnote">${esc(p.note)}</span>` : ""}</p>
          ${p.tasks.map((t, i) => {
            const id = `${p.id}-${i}`;
            return `<button class="x-ln" id="pt-${id}" data-task="${id}" aria-pressed="${isDone(id)}">${check}<b>${t}</b></button>`;
          }).join("")}
        </section>`;
    }).join("");

    $("#x-pa").innerHTML = [1, 2, 3].map(w => `
      <div class="x-dw"><span>Week ${w}</span>${[1, 2, 3, 4, 5].map(a => {
        const id = `app-w${w}-${a}`;
        return `<button id="pt-${id}" data-task="${id}" aria-pressed="${isDone(id)}" aria-label="Week ${w}, application ${a}">${check}</button>`;
      }).join("")}</div>`).join("");

    $$("#view-project [data-fold]").forEach(el => el.onclick = () => {
      const id = el.dataset.fold;
      folds[id] = !opened(PHASES.find(p => p.id === id));
      render();
      document.getElementById(el.id).focus({preventScroll: true});
    });
    $$("#view-project [data-task]").forEach(el => el.onclick = () => toggle(el.dataset.task));
  }

  return {render};
})();

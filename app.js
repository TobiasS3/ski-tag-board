// Ski Tag Board: gemeinsamer Teil für alle Seiten.
// Alle Daten liegen im privaten Repo und werden über die GitHub-API mit dem Token des Nutzers gelesen und geschrieben.
const CFG = {
  overview: { title: "SKITAG Übersicht", url: "https://skitag.tailde7e0d.ts.net:10000/" },
  owner: "TobiasS3",
  repo: "ski-tag-plan",
  diary: 14,
  chat: 41,
  links: 42,
  planFile: "Ski Tag Plan.html",
  costFile: "daten/kosten.json",
  roadmapFile: "daten/zeitplan.json",
  testDay: new Date(2027, 1, 1),
  range: [new Date(2026, 9, 26), new Date(2028, 2, 1)],
  // Bereich, der bei neuen Aufgaben automatisch gesetzt wird
  areaOf: { "Ma-xi": "hardware", Lukcoderc: "netzwerk", TobiasS3: "wirtschaft" },
  // falls jemand bei GitHub keinen Namen eingetragen hat
  names: { "Ma-xi": "Maximilian Joszt", Lukcoderc: "Lukas Eder", TobiasS3: "Tobias Strobl" },
};
// Startwerte der Kostentabelle, solange noch nichts gespeichert ist
const DEFAULT_COSTS = {
  kosten: [
    { name: "Chip-Hardware (pro Stück)", art: "einmalig", betrag: null },
    { name: "Chip-Prototypen für den Test", art: "einmalig", betrag: null },
    { name: "LoRa-Empfänger an den Stationen", art: "einmalig + Montage", betrag: null },
    { name: "Server / Hosting", art: "laufend", betrag: null },
    { name: "Automat bzw. Ausgabe an der Kassa", art: "einmalig", betrag: null },
    { name: "Zulassung (CE, Funk)", art: "einmalig", betrag: null },
    { name: "Versicherung / Haftung (SOS)", art: "laufend", betrag: null },
    { name: "Apple-Entwicklerkonto (iOS)", art: "jährlich", betrag: null },
  ],
  einnahmen: [
    { name: "Chip-Miete", art: "pro Tag", betrag: null },
    { name: "Skischul-Abo", art: "pro Saison", betrag: null },
    { name: "Bergbahn (Lizenz oder Beteiligung)", art: "offen", betrag: null },
  ],
};
// Allgemeiner Zeitplan (wichtige Daten), solange noch nichts gespeichert ist.
// art: „termin“ = ein Tag, „phase“ = Zeitraum, „ferien“ = Ferien. Spätere Daten sind grob geschätzt und können geändert werden.
const DEFAULT_ROADMAP = {
  termine: [
    { titel: "Weihnachtsferien", von: "2026-12-24", bis: "2027-01-06", art: "ferien", wichtig: false, notiz: "" },
    { titel: "Bücher fertigstellen, App großräumig fertig", von: "2026-12-24", bis: "2027-01-06", art: "phase", wichtig: false, notiz: "In den Weihnachtsferien." },
    { titel: "Pitch in Linz", von: "2027-01-07", bis: "2027-01-07", art: "termin", wichtig: true, notiz: "" },
    { titel: "Drucken und Aufbau planen", von: "2027-01-08", bis: "2027-01-24", art: "phase", wichtig: false, notiz: "" },
    { titel: "KitzSki kontaktieren, Termin für den Stand ausmachen", von: "2027-01-08", bis: "2027-02-05", art: "phase", wichtig: false, notiz: "Noch vor der Think Your Product Week." },
    { titel: "1 Chip bauen und testen", von: "2027-01-11", bis: "2027-02-05", art: "phase", wichtig: false, notiz: "" },
    { titel: "Flyer machen", von: "2027-01-25", bis: "2027-02-05", art: "phase", wichtig: false, notiz: "Fertig vor der Think Your Product Week." },
    { titel: "Think Your Product Week", von: "2027-02-08", bis: "2027-02-12", art: "phase", wichtig: true, notiz: "Alle 5 Chips mit den fertigen Teilen bauen." },
    { titel: "Pitch", von: "2027-02-12", bis: "2027-02-12", art: "termin", wichtig: true, notiz: "Freitag, Abschluss der Think Your Product Week." },
    { titel: "Semesterferien", von: "2027-02-13", bis: "2027-02-21", art: "ferien", wichtig: false, notiz: "" },
    { titel: "Website online stellen", von: "2027-02-13", bis: "2027-02-21", art: "phase", wichtig: false, notiz: "" },
    { titel: "Stand bei KitzSki: 5 Chips verkaufen und vermarkten", von: "2027-02-15", bis: "2027-02-21", art: "phase", wichtig: true, notiz: "Genauen Termin mit KitzSki noch ausmachen." },
    { titel: "Überarbeiten, Gespräche führen, Produzenten suchen", von: "2027-03-01", bis: "2027-09-30", art: "phase", wichtig: false, notiz: "Wenn es gut geklappt hat. Planen, wie es weitergeht (Automat usw.). Zeitraum grob geschätzt." },
    { titel: "Wintertest mit ca. 200 Chips", von: "2027-12-01", bis: "2028-03-31", art: "phase", wichtig: true, notiz: "Winter 2027/28. Zeitraum grob geschätzt." },
    { titel: "Wenn erfolgreich: groß investieren", von: "2028-04-01", bis: "2028-11-30", art: "phase", wichtig: false, notiz: "Zeitraum grob geschätzt." },
    { titel: "Winter mit ca. 10.000 Chips", von: "2028-12-01", bis: "2029-03-31", art: "phase", wichtig: true, notiz: "Winter 2028/29. Zeitraum grob geschätzt." },
  ],
};
const ROADMAP_KINDS = { termin: "Termin", phase: "Zeitraum", ferien: "Ferien" };
const parseDay = (s) => { const [Y, M, D] = String(s || "").split("-").map(Number); return Y ? new Date(Y, M - 1, D) : null; };
const todayStart = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
const roadmapSorted = () => [...((SK.data.roadmap || DEFAULT_ROADMAP).termine || [])].filter(t => parseDay(t.von)).sort((a, b) => a.von.localeCompare(b.von) || (a.bis || a.von).localeCompare(b.bis || b.von));
// nächster wichtiger Termin, der noch nicht begonnen hat (für den Countdown oben)
const nextImportant = () => roadmapSorted().find(t => t.wichtig && t.art !== "ferien" && parseDay(t.von) >= todayStart());
const shortDate = (d) => d.toLocaleDateString("de-AT", { day: "numeric", month: "short" });
// Bereiche für Kostenposten (Reihenfolge = Reihenfolge im Diagramm)
const COST_AREAS = ["Chip", "Netzwerkstruktur", "Ladestation", "Sonstiges"];
// Alte Posten ohne Bereich: aus dem Namen raten, man kann es danach ändern
function costArea(k) {
  if (COST_AREAS.includes(k.bereich)) return k.bereich;
  const n = (k.name || "").toLowerCase();
  if (/lade|automat|kassa|ausgabe/.test(n)) return "Ladestation";
  if (/chip/.test(n)) return "Chip";
  if (/lora|empfänger|netz|server|hosting|station/.test(n)) return "Netzwerkstruktur";
  return "Sonstiges";
}
const AREAS = { hardware: "Hardware", netzwerk: "Netzwerk", wirtschaft: "Wirtschaft & Verkauf", app: "App", plan: "Plan" };
const TOKEN_KEY = "skitag-token", SEEN_KEY = "skitag-seen2"; // „2“: Stand einmal zurückgesetzt, damit die letzten 7 Tage als neu erscheinen
const R = "/repos/" + CFG.owner + "/" + CFG.repo;
const APP_VERSION = "1797960650"; // wird von bump.py gesetzt
const PUSH_KEY = "BDt9RkhaUrmGIJnyOg9suNNcrO5zHECtpFLbfVVyp8qQ6uzGEwVTHYhlB3SUzyqnHxOgY-tvPYC9PUWrwE3UEvQ", PUSH_DIR = "daten/push";

// Läuft schon eine neuere Version online? Dann einmal frisch laden, damit nicht alte und neue Teile gemischt werden.
async function checkVersion() {
  try {
    const r = await fetch("version.json?x=" + Date.now(), { cache: "no-store" });
    const { v } = await r.json();
    const here = new URLSearchParams(location.search).get("r");
    if (v && v !== APP_VERSION && here !== v) location.replace(location.pathname + "?r=" + v + location.hash);
  } catch {}
}

const SK = {
  token: null, me: null,
  data: { people: [], names: {}, milestones: [], issues: [], closers: {}, events: [], diary: [], chat: [], links: [], questions: [], qa: null, repoId: null, biz: [], roadmap: null },
  roadmapSha: null,
  prevSeen: 0,
};

// ---------- kleine Helfer ----------
const $ = (id) => document.getElementById(id);
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "checked") el.checked = !!v;
    else if (k === "value") el.value = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const dayKey = (iso) => ymd(new Date(iso));
const timeOf = (iso) => new Date(iso).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" });
const dateOf = (iso) => new Date(iso).toLocaleDateString("de-AT");
function dayLabel(key) {
  const t = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
  if (key === ymd(t)) return "Heute";
  if (key === ymd(y)) return "Gestern";
  const [Y, M, D] = key.split("-").map(Number);
  return new Date(Y, M - 1, D).toLocaleDateString("de-AT", { weekday: "long", day: "numeric", month: "long" });
}
function ago(iso) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 90) return "gerade eben";
  if (s < 3600) return "vor " + Math.round(s / 60) + " Min.";
  if (s < 86400) return "vor " + Math.round(s / 3600) + " Std.";
  if (s < 7 * 86400) { const d = Math.round(s / 86400); return d === 1 ? "vor 1 Tag" : "vor " + d + " Tagen"; }
  return dateOf(iso);
}
const chip = (area) => h("span", { class: "chip a-" + (AREAS[area] ? area : "plan") }, AREAS[area] || "Plan");
const av = (u) => u ? h("img", { class: "av", src: u.avatar_url || u.avatarUrl, alt: "" }) : h("span");
const nameOf = (login) => SK.data.names[login] || login || "Jemand";
const firstName = (login) => nameOf(login).split(" ")[0];
function store(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }
function load(k) { try { return localStorage.getItem(k); } catch { return null; } }
const isNew = (iso) => !!SK.prevSeen && Date.parse(iso) > SK.prevSeen;
// Wann hat man eine Seite zuletzt angeschaut? Für die aktuelle Seite der Stand vom Sitzungsbeginn.
// Wer eine Seite noch nie besucht hat, bekommt die letzten 7 Tage als „neu“ angezeigt
const FIRST_VISIT = () => Date.now() - 7 * 86400000;
const seenOf = (page) => page === SK.page ? SK.prevSeen : (Number(load(SEEN_KEY + "-" + page) || 0) || FIRST_VISIT());
const newerThan = (iso, base) => !!base && Date.parse(iso) > base;

function status(text, isErr) {
  const s = $("status"); if (!s) return;
  s.textContent = text || ""; s.hidden = !text; s.classList.toggle("err", !!isErr);
}

// ---------- GitHub-API ----------
// GET mit ETag: Hat sich nichts geändert, antwortet GitHub mit 304, und das zählt nicht gegen das Anfragen-Limit
const etags = new Map();
async function api(path, opts = {}) {
  const known = !opts.method ? etags.get(path + "|" + opts.accept) : null;
  const r = await fetch("https://api.github.com" + path, {
    method: opts.method || "GET",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + SK.token,
      Accept: opts.accept || "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(known ? { "If-None-Match": known.etag } : {}),
      ...(opts.body ? { "Content-Type": "application/json" } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (r.status === 304 && known) return known.data;
  if (r.status === 401) { logout("Der Token gilt nicht mehr. Bitte neu anmelden."); throw new Error("401"); }
  if (!r.ok) {
    let msg = String(r.status);
    try { msg = (await r.json()).message || msg; } catch {}
    const err = new Error(r.status === 404 && !opts.allow404 ? "Kein Zugriff aufs Repo. Hat dein Token das Häkchen bei „repo“, und hast du die Einladung angenommen?" : msg);
    err.status = r.status; throw err;
  }
  if (r.status === 204) return null;
  const data = await (opts.accept && opts.accept.includes("raw") ? r.text() : r.json());
  if (!opts.method && r.headers.get("ETag")) etags.set(path + "|" + opts.accept, { etag: r.headers.get("ETag"), data });
  return data;
}
async function gql(query, variables) {
  const res = await api("/graphql", { method: "POST", body: { query, variables } });
  if (res.errors && res.errors.length) throw new Error(res.errors[0].message);
  return res.data;
}
async function all(path, maxPages = 10) {
  const out = [];
  for (let page = 1; page <= maxPages; page++) {
    const batch = await api(path + (path.includes("?") ? "&" : "?") + "per_page=100&page=" + page);
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}
const b64enc = (s) => btoa(unescape(encodeURIComponent(s)));
const b64dec = (s) => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));

// ---------- Daten laden ----------
async function loadPeople() {
  const d = SK.data;
  d.people = await all(R + "/collaborators");
  await Promise.all(d.people.map(async p => {
    if (d.names[p.login]) return;
    try { const u = await api("/users/" + p.login); d.names[p.login] = u.name || CFG.names[p.login] || p.login; } catch { d.names[p.login] = CFG.names[p.login] || p.login; }
  }));
}
let editsAt = 0;
async function loadTasks() {
  const d = SK.data;
  const [ms, issues, events] = await Promise.all([all(R + "/milestones?state=all"), all(R + "/issues?state=all"), all(R + "/issues/events", 5)]);
  d.events = events;
  d.milestones = ms.sort((a, b) => String(a.due_on).localeCompare(String(b.due_on)));
  const real = issues.filter(i => !i.pull_request && ![CFG.diary, CFG.chat, CFG.links].includes(i.number));
  d.issues = real.filter(i => i.state_reason !== "not_planned");
  d.deleted = real.filter(i => i.state_reason === "not_planned");
  // wieder geöffnete Aufgaben: alten „erledigt von“ vergessen, sonst stimmt er beim nächsten Abhaken nicht
  for (const i of d.issues) if (i.state === "open") delete d.closers[i.number];
  // wer zuletzt Text, Datum oder Notiz einer Aufgabe geändert hat (steht nicht in den Events), höchstens alle 30 s nachsehen
  if (Date.now() - editsAt > 30000) {
    editsAt = Date.now();
    try {
      const res = await gql(`query($o:String!,$r:String!){repository(owner:$o,name:$r){issues(last:100,orderBy:{field:UPDATED_AT,direction:ASC}){nodes{number lastEditedAt editor{login avatarUrl}}}}}`, { o: CFG.owner, r: CFG.repo });
      d.edits = {};
      for (const n of res.repository.issues.nodes) if (n.lastEditedAt && n.editor) d.edits[n.number] = { at: n.lastEditedAt, who: { login: n.editor.login, avatar_url: n.editor.avatarUrl } };
    } catch {}
  }
  await Promise.all(d.issues.filter(i => i.state === "closed" && !d.closers[i.number]).map(async i => {
    try { d.closers[i.number] = (await api(R + "/issues/" + i.number)).closed_by; } catch {}
  }));
}
async function loadDiary() {
  SK.data.diary = (await all(R + "/issues/" + CFG.diary + "/comments")).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
// Auf den anderen Seiten reichen die letzten 30 Tage für Lichter und „Neu“; die Chat-Seite lädt alles
async function loadChat() {
  const d = SK.data, since = SK.page === "chat" ? "" : "?since=" + ymd(new Date(Date.now() - 30 * 86400000)) + "T00:00:00Z"; // ganzer Tag, damit die Adresse gleich bleibt und der ETag greift
  const [chat, links] = await Promise.all([all(R + "/issues/" + CFG.chat + "/comments" + since, 50), all(R + "/issues/" + CFG.links + "/comments")]);
  d.chat = chat; d.links = links;
}
async function loadQuestions() {
  const res = await gql(`query($o:String!,$r:String!){repository(owner:$o,name:$r){id
    discussionCategories(first:20){nodes{id name slug}}
    discussions(first:60,orderBy:{field:CREATED_AT,direction:DESC}){nodes{
      id number title body url createdAt lastEditedAt isAnswered closed closedAt category{slug}
      author{login avatarUrl}
      comments(first:40){nodes{id body createdAt lastEditedAt isAnswer author{login avatarUrl}}}}}}}`, { o: CFG.owner, r: CFG.repo });
  const repo = res.repository, d = SK.data;
  d.repoId = repo.id;
  d.qa = repo.discussionCategories.nodes.find(c => c.slug === "q-a") || null;
  d.questions = repo.discussions.nodes.filter(x => x.category && x.category.slug === "q-a");
}
// Solange die Datei noch nicht gespeichert wurde, nur alle 5 Minuten nachsehen statt bei jedem Aktualisieren
let roadmapMissingAt = 0;
async function loadRoadmap(force) {
  if (!force && !SK.roadmapSha && roadmapMissingAt && Date.now() - roadmapMissingAt < 300000) return;
  try { const f = await api(R + "/contents/" + CFG.roadmapFile, { allow404: true }); SK.roadmapSha = f.sha; SK.data.roadmap = JSON.parse(b64dec(f.content)); roadmapMissingAt = 0; }
  catch (e) { if (e.status !== 404) throw e; SK.roadmapSha = null; SK.data.roadmap = JSON.parse(JSON.stringify(DEFAULT_ROADMAP)); roadmapMissingAt = Date.now(); }
}
// Änderungen am Businessplan (Kostentabelle und Plan-Datei) von den anderen, letzte 30 Tage.
// Jede Änderung wird nur einmal ausgewertet; ein Commit ändert sich nie mehr.
const bizCache = new Map();
const money = (v) => v == null ? "offen" : Number(v).toLocaleString("de-AT", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
async function costsAt(sha) {
  try { return JSON.parse(b64dec((await api(R + "/contents/" + CFG.costFile + "?ref=" + sha, { allow404: true })).content)); }
  catch (e) { if (e.status === 404) return DEFAULT_COSTS; throw e; }
}
function costDiff(a, b) {
  const out = [];
  for (const [key, label, word] of [["kosten", "Kostenposten", "Betrag"], ["einnahmen", "Einnahme", "Preis"]]) {
    const old = new Map((a[key] || []).map(x => [x.name, x])), now = new Map((b[key] || []).map(x => [x.name, x]));
    for (const [name, x] of now) {
      const o = old.get(name);
      if (!o) { out.push((key === "kosten" ? "Neuer Kostenposten" : "Neue Einnahme") + " „" + name + "“" + (x.art ? " (" + x.art + ")" : "") + ": " + money(x.betrag)); continue; }
      if (o.betrag !== x.betrag) out.push(label + " „" + name + "“: " + word + " " + money(x.betrag) + " (vorher " + money(o.betrag) + ")");
      if (key === "kosten" && o.bereich && x.bereich && o.bereich !== x.bereich) out.push(label + " „" + name + "“: Bereich jetzt „" + x.bereich + "“ (vorher „" + o.bereich + "“)");
      if ((o.art || "") !== (x.art || "")) out.push(label + " „" + name + "“: " + (key === "kosten" ? "Art" : "Einheit") + " jetzt „" + (x.art || "–") + "“ (vorher „" + (o.art || "–") + "“)");
    }
    for (const name of old.keys()) if (!now.has(name)) out.push(label + " „" + name + "“ gelöscht");
  }
  return out;
}
async function costChange(c) {
  const [before, after] = await Promise.all([c.parents[0] ? costsAt(c.parents[0].sha) : DEFAULT_COSTS, costsAt(c.sha)]);
  const lines = costDiff(before, after);
  return lines.length ? { kind: "Businessplan: Kosten & Einnahmen", text: lines.join("\n"), href: "plan.html#kosten" } : null;
}
// Allgemeiner Zeitplan: neue, geänderte und gelöschte Einträge
async function roadmapAt(sha) {
  try { return JSON.parse(b64dec((await api(R + "/contents/" + CFG.roadmapFile + "?ref=" + sha, { allow404: true })).content)); }
  catch (e) { if (e.status === 404) return DEFAULT_ROADMAP; throw e; }
}
const spanText = (t) => t.bis && t.bis !== t.von ? dateOf(parseDay(t.von)) + " – " + dateOf(parseDay(t.bis)) : dateOf(parseDay(t.von));
async function roadmapChange(c) {
  const [a, b] = await Promise.all([c.parents[0] ? roadmapAt(c.parents[0].sha) : DEFAULT_ROADMAP, roadmapAt(c.sha)]);
  const old = new Map((a.termine || []).map(x => [x.titel, x])), now = new Map((b.termine || []).map(x => [x.titel, x])), out = [];
  for (const [name, x] of now) {
    const o = old.get(name);
    if (!o) { out.push("Neu: „" + name + "“ " + spanText(x)); continue; }
    if (o.von !== x.von || (o.bis || "") !== (x.bis || "")) out.push("„" + name + "“: jetzt " + spanText(x) + " (vorher " + spanText(o) + ")");
    if (!!o.wichtig !== !!x.wichtig) out.push("„" + name + "“: " + (x.wichtig ? "jetzt als wichtig markiert" : "nicht mehr als wichtig markiert"));
    if ((o.notiz || "") !== (x.notiz || "")) out.push("„" + name + "“: Notiz geändert");
  }
  for (const name of old.keys()) if (!now.has(name)) out.push("„" + name + "“ gelöscht");
  return out.length ? { kind: "Zeitplan geändert", text: out.join("\n"), href: "zeitplan.html#allgemein" } : null;
}
// Plan-Datei: geänderte Textzeilen aus dem Unterschied, ohne HTML
async function planChange(c) {
  const full = await api(R + "/commits/" + c.sha);
  const f = (full.files || []).find(x => x.filename === CFG.planFile);
  const plain = (s) => (new DOMParser().parseFromString(s, "text/html").body.textContent || "").replace(/\s+/g, " ").trim();
  const pick = (sign) => (f && f.patch || "").split("\n").filter(l => l[0] === sign && !l.startsWith(sign.repeat(3))).map(l => plain(l.slice(1))).filter(Boolean);
  const added = pick("+"), removed = pick("-").filter(x => !added.includes(x));
  const text = added.length ? added.map(x => "+ " + x).join("\n") : removed.length ? removed.map(x => "− " + x).join("\n") : "Aufbau oder Aussehen geändert";
  return { kind: "Businessplan geändert", text, sub: added.length && removed.length ? removed.length + " Stelle(n) ersetzt oder entfernt" : null, href: "plan.html#plan" };
}
async function loadBiz() {
  const since = ymd(new Date(Date.now() - 30 * 86400000)) + "T00:00:00Z"; // ganzer Tag, damit die Adresse gleich bleibt und der ETag greift
  const commits = (path) => api(R + "/commits?path=" + encodeURIComponent(path) + "&since=" + since + "&per_page=30");
  const [kc, pc, zc] = await Promise.all([commits(CFG.costFile), commits(CFG.planFile), commits(CFG.roadmapFile)]);
  const read = (c, fn) => {
    if (!c.author || c.author.login === SK.me.login) return null;
    if (!bizCache.has(c.sha)) bizCache.set(c.sha, fn(c).then(x => x && { ...x, id: "b" + c.sha, at: c.commit.committer.date, who: c.author }).catch(() => { bizCache.delete(c.sha); return null; }));
    return bizCache.get(c.sha);
  };
  SK.data.biz = (await Promise.all([...kc.map(c => read(c, costChange)), ...pc.map(c => read(c, planChange)), ...zc.map(c => read(c, roadmapChange))])).filter(Boolean);
}
// ---------- Inhalte deuten ----------
function areaOfIssue(i) { return (i.labels || []).map(x => x.name).find(n => AREAS[n]) || "plan"; }
function parseEntry(body) {
  const m = /^\*\*([^*:]+):\*\*\s*/.exec(body || "");
  if (!m) return { area: null, text: body || "" };
  const key = Object.keys(AREAS).find(k => AREAS[k].toLowerCase() === m[1].trim().toLowerCase());
  return { area: key || null, text: body.slice(m[0].length) };
}
// Link im Chat: erste Zeile Titel, zweite Zeile Adresse. Nur http(s), damit nichts anderes klickbar wird.
function safeUrl(u) {
  try { const x = new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : "https://" + u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; }
}
// Unterlage mit Datei: zweite Zeile „[Datei: Name.xlsx](daten/unterlagen/….xlsx)“ statt einer Adresse
const DOC_FILE = /^\[Datei: ([^\]]+)\]\((daten\/unterlagen\/[\w.-]+)\)$/;
function parseLink(c) {
  const [title, second] = (c.body || "").split("\n"), line = (second || "").trim(), f = DOC_FILE.exec(line);
  return { title: title || "", url: f ? null : safeUrl(line), file: f ? { name: f[1], path: f[2] } : null };
}
// Dateiart aus der Endung, für Symbol und Beschriftung
const DOC_TYPES = {
  xlsx: ["Excel", "xls", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], xls: ["Excel", "xls", "application/vnd.ms-excel"], xlsm: ["Excel", "xls", "application/vnd.ms-excel.sheet.macroEnabled.12"],
  csv: ["CSV", "xls", "text/csv"], ods: ["Tabelle", "xls", "application/vnd.oasis.opendocument.spreadsheet"],
  docx: ["Word", "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"], doc: ["Word", "doc", "application/msword"], odt: ["Text", "doc", "application/vnd.oasis.opendocument.text"], txt: ["Text", "doc", "text/plain"],
  pptx: ["PowerPoint", "ppt", "application/vnd.openxmlformats-officedocument.presentationml.presentation"], ppt: ["PowerPoint", "ppt", "application/vnd.ms-powerpoint"], key: ["Keynote", "ppt", "application/octet-stream"],
  pdf: ["PDF", "pdf", "application/pdf"],
  png: ["Bild", "img", "image/png"], jpg: ["Bild", "img", "image/jpeg"], jpeg: ["Bild", "img", "image/jpeg"], gif: ["Bild", "img", "image/gif"], webp: ["Bild", "img", "image/webp"],
  zip: ["ZIP", "file", "application/zip"],
};
const extOf = (name) => ((/\.([a-z0-9]{1,5})$/i.exec(name || "") || [])[1] || "").toLowerCase();
const docType = (name) => DOC_TYPES[extOf(name)] || ["Datei", "file", "application/octet-stream"];
// Anhänge stehen als eigene Zeile in der Nachricht: „![Bild](daten/chat-bilder/…)“ oder „[PDF: Name](daten/chat-bilder/….pdf)“.
// In „images“ steht bei Bildern der Pfad, bei PDFs die ganze Zeile (so bleibt der Name beim Bearbeiten erhalten).
const CHAT_IMG = /^!\[Bild\]\((daten\/chat-bilder\/[\w.-]+)\)$/;
const CHAT_PDF = /^\[PDF: ([^\]]+)\]\((daten\/chat-bilder\/[\w.-]+\.pdf)\)$/;
function splitChat(body) {
  const lines = (body || "").split("\n"), images = [];
  const text = lines.filter(l => {
    const m = CHAT_IMG.exec(l.trim()), pdf = CHAT_PDF.exec(l.trim());
    if (m) images.push(m[1]); else if (pdf) images.push(l.trim());
    return !m && !pdf;
  }).join("\n").trim();
  return { text, images };
}
const joinChat = (text, images) => [text, ...images.map(p => CHAT_PDF.test(p) ? p : "![Bild](" + p + ")")].filter(Boolean).join("\n");
const attachmentLabel = (images) => { const pdf = images.map(p => CHAT_PDF.exec(p)).find(Boolean); return pdf ? "PDF: " + pdf[1] : "Bild"; };
// Links bei Fragen und Antworten stehen als eigene Zeile „[Link](https://…)“ im Text
const ATTACHED_LINK = /^\[Link\]\((https?:\/\/\S+)\)$/;
function splitLinks(body) {
  const links = [];
  const text = (body || "").split("\n").filter(l => { const m = ATTACHED_LINK.exec(l.trim()); if (m) links.push(m[1]); return !m; }).join("\n").trim();
  return { text, links };
}
const joinLinks = (text, links) => [text, ...links.map(u => "[Link](" + u + ")")].filter(Boolean).join("\n");
const linkLabel = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const cleanTitle = (t) => (t || "").replace(/^\[[^\]]+\]\s*/, "");
function areaOfQuestion(q) {
  const tag = (/^\[([^\]]+)\]/.exec(q.title) || [])[1];
  return tag && Object.keys(AREAS).find(k => AREAS[k].toLowerCase() === tag.toLowerCase());
}
// „An: @login“ in der ersten Zeile = an diese Person, sonst an alle
function recipientOf(q) {
  const m = /^An:\s*@([A-Za-z0-9-]+)/m.exec(q.body || "");
  return m ? m[1] : null;
}
const bodyWithoutRecipient = (b) => (b || "").replace(/^An:\s*(@[A-Za-z0-9-]+|alle)\s*\n?/m, "").trim();
const openTasksOf = (login) => SK.data.issues.filter(i => i.state === "open" && (i.assignees || []).some(a => a.login === login));
// geklärt = geschlossen (oder auf GitHub eine Antwort als Lösung markiert)
const isSettled = (q) => q.closed || q.isAnswered;
// Fragen mit Neuem von anderen seit dem letzten Besuch der Fragen-Seite
function questionsToNotice() {
  const me = SK.me.login, base = seenOf("fragen");
  const byOther = (a, iso) => a && a.login !== me && newerThan(iso, base);
  return SK.data.questions.filter(q => byOther(q.author, q.createdAt) || (q.closed && byOther(q.author, q.closedAt)) || q.comments.nodes.some(c => byOther(c.author, c.createdAt)));
}
// Alles, was andere seit „base“ geschrieben haben – für die Seite „Neu“ und ihr Licht im Menü
function newItems(base) {
  const me = SK.me.login, out = [];
  const other = (u, iso) => u && u.login !== me && newerThan(iso, base);
  for (const c of SK.data.diary) if (other(c.user, c.created_at)) {
    const e = parseEntry(c.body);
    out.push({ id: "d" + c.id, at: c.created_at, who: c.user, kind: "Tagebuch", area: e.area, text: e.text, href: "tagebuch.html" });
  }
  for (const q of SK.data.questions) {
    const to = recipientOf(q);
    if (other(q.author, q.createdAt)) out.push({ id: "q" + q.id, at: q.createdAt, who: q.author, kind: to === me ? "Frage an dich" : "Neue Frage", text: cleanTitle(q.title), href: "fragen.html#q" + q.number });
    for (const c of q.comments.nodes) if (other(c.author, c.createdAt)) {
      const { text, links } = splitLinks(splitChat(c.body).text);
      out.push({ id: "c" + c.id, at: c.createdAt, who: c.author, kind: "Antwort", text: text || (links[0] && linkLabel(links[0])) || attachmentLabel(splitChat(c.body).images), sub: "auf: " + cleanTitle(q.title), href: "fragen.html#q" + q.number });
    }
    if (q.closed && other(q.author, q.closedAt)) out.push({ id: "s" + q.id + q.closedAt, at: q.closedAt, who: q.author, kind: "Frage geklärt", text: cleanTitle(q.title), sub: "steht jetzt unter „Geklärte Fragen“", href: "fragen.html#q" + q.number });
  }
  for (const c of SK.data.chat) if (other(c.user, c.created_at))
    out.push({ id: "m" + c.id, at: c.created_at, who: c.user, kind: "Chat", text: splitChat(c.body).text || attachmentLabel(splitChat(c.body).images), href: "chat.html" });
  for (const c of SK.data.links) if (other(c.user, c.created_at))
    out.push({ id: "l" + c.id, at: c.created_at, who: c.user, kind: parseLink(c).file ? "Neue Unterlage: " + docType(parseLink(c).file.name)[0] : "Neue Unterlage: Link", text: parseLink(c).title, href: "chat.html#unterlagen" });
  // Aufgabe weggenommen: nur für den, der zuständig war, und nur solange er sie nicht wiederbekommen hat (z. B. nach „Rückgängig“)
  for (const e of SK.data.events) if (e.event === "unassigned" && e.assignee && e.assignee.login === me && other(e.actor, e.created_at) && e.issue
    && !SK.data.events.some(x => x.event === "assigned" && x.assignee && x.assignee.login === me && x.issue && x.issue.number === e.issue.number && x.created_at >= e.created_at))
    out.push({ id: "u" + e.id, at: e.created_at, who: e.actor, kind: "Aufgabe weggenommen", text: e.issue.title, sub: firstName(e.actor.login) + " hat dich als zuständig entfernt.", href: "zeitplan.html#aufgaben" });
  // jede neue Aufgabe sehen alle; gelöschte sind in SK.data.issues nicht mehr drin und verschwinden damit auch hier
  for (const i of SK.data.issues) if (i.state === "open" && other(i.user, i.created_at)) {
    const kind = isMine(i) ? "Neue Aufgabe für dich" : isFree(i) ? "Neue Aufgabe, noch niemand zuständig" : "Neue Aufgabe für " + ownerName(i);
    out.push({ id: "i" + i.number, at: i.created_at, who: i.user, kind, text: i.title, href: isMine(i) ? "./" : "zeitplan.html#aufgaben" });
  }
  // abgehakte Aufgaben der anderen
  for (const i of SK.data.issues) {
    const by = SK.data.closers[i.number];
    if (i.state === "closed" && other(by, i.closed_at))
      out.push({ id: "x" + i.number + i.closed_at, at: i.closed_at, who: by, kind: isMine(i) ? "Deine Aufgabe erledigt" : "Aufgabe erledigt", text: i.title,
        sub: firstName(by.login) + " hat sie abgehakt" + (isMine(i) || isFree(i) ? "." : " (zuständig: " + ownerName(i) + ")."), href: isMine(i) ? "./" : "zeitplan.html#aufgaben" });
  }
  // ---- Änderungen: alles, was jemand anderer an Aufgaben macht ----
  const issueOf = (n) => SK.data.issues.find(i => i.number === n);
  const justCreated = (e) => { const i = issueOf(e.issue.number); return i && Math.abs(Date.parse(e.created_at) - Date.parse(i.created_at)) < 90000; };
  const taskHref = (i) => i && isMine(i) ? "./" : "zeitplan.html#aufgaben";
  const seenPhase = new Set();
  for (const e of SK.data.events) {
    if (!e.issue || !other(e.actor, e.created_at) || [CFG.diary, CFG.chat, CFG.links].includes(e.issue.number)) continue;
    const i = issueOf(e.issue.number), t = e.issue.title, by = firstName(e.actor.login);
    if (e.event === "assigned" && e.assignee && !justCreated(e)) {
      const forMe = e.assignee.login === me;
      out.push({ id: "ea" + e.id, at: e.created_at, who: e.actor, kind: forMe ? "Aufgabe an dich gegeben" : "Aufgabe zugeteilt", text: t,
        sub: forMe ? by + " hat dich als zuständig eingetragen." : by + " hat sie " + (e.assignee.login === e.actor.login ? "selbst übernommen." : firstName(e.assignee.login) + " gegeben."), href: taskHref(i) });
    } else if (e.event === "unassigned" && e.assignee && !(e.assignee.login === me)) {
      out.push({ id: "eu" + e.id, at: e.created_at, who: e.actor, kind: "Zuständigkeit geändert", text: t, sub: by + " hat " + (e.assignee.login === e.actor.login ? "sich" : firstName(e.assignee.login)) + " als zuständig entfernt.", href: taskHref(i) });
    } else if (e.event === "reopened") {
      out.push({ id: "eo" + e.id, at: e.created_at, who: e.actor, kind: "Aufgabe wieder offen", text: t, sub: by + " hat das Häkchen wieder entfernt.", href: taskHref(i) });
    } else if (e.event === "renamed" && e.rename) {
      out.push({ id: "er" + e.id, at: e.created_at, who: e.actor, kind: "Aufgabe umbenannt", text: e.rename.to, sub: "vorher: " + e.rename.from, href: taskHref(i) });
    } else if ((e.event === "milestoned" || e.event === "demilestoned") && !justCreated(e)) {
      const key = e.issue.number + e.created_at.slice(0, 16); if (seenPhase.has(key)) continue; seenPhase.add(key);
      out.push({ id: "em" + e.id, at: e.created_at, who: e.actor, kind: "Phase geändert", text: t, sub: i && i.milestone ? "jetzt: " + i.milestone.title : null, href: taskHref(i) });
    } else if (e.event === "closed" && (e.state_reason === "not_planned" || (SK.data.deleted || []).some(x => x.number === e.issue.number && x.closed_at === e.created_at))) {
      out.push({ id: "ed" + e.id, at: e.created_at, who: e.actor, kind: "Aufgabe gelöscht", text: t, sub: by + " hat sie gelöscht (steht unter „Gelöscht“).", href: "zeitplan.html#aufgaben" });
    }
  }
  // Text, Datum oder Notiz einer Aufgabe geändert
  for (const i of SK.data.issues) {
    const ed = SK.data.edits && SK.data.edits[i.number];
    if (ed && other(ed.who, ed.at) && Date.parse(ed.at) - Date.parse(i.created_at) > 90000) {
      const r = RANGE_RE.exec(i.body || "");
      out.push({ id: "eb" + i.number + ed.at, at: ed.at, who: ed.who, kind: "Aufgabe bearbeitet", text: i.title, sub: r ? "Zeitraum jetzt: " + r[1].split("-").reverse().join(".") + " – " + r[2].split("-").reverse().join(".") : "Datum oder Notiz geändert", href: taskHref(i) });
    }
  }
  // bearbeitete Einträge in Chat, Tagebuch, Unterlagen und Fragen
  const edited = (u, created, updated) => updated && Date.parse(updated) - Date.parse(created) > 60000 && other(u, updated);
  for (const c of SK.data.chat) if (edited(c.user, c.created_at, c.updated_at))
    out.push({ id: "me" + c.id + c.updated_at, at: c.updated_at, who: c.user, kind: "Chat bearbeitet", text: splitChat(c.body).text || attachmentLabel(splitChat(c.body).images), href: "chat.html" });
  for (const c of SK.data.diary) if (edited(c.user, c.created_at, c.updated_at))
    out.push({ id: "de" + c.id + c.updated_at, at: c.updated_at, who: c.user, kind: "Tagebuch bearbeitet", text: parseEntry(c.body).text, href: "tagebuch.html" });
  for (const c of SK.data.links) if (edited(c.user, c.created_at, c.updated_at))
    out.push({ id: "le" + c.id + c.updated_at, at: c.updated_at, who: c.user, kind: "Unterlage geändert", text: parseLink(c).title, href: "chat.html#unterlagen" });
  for (const q of SK.data.questions) {
    if (edited(q.author, q.createdAt, q.lastEditedAt)) out.push({ id: "qe" + q.id + q.lastEditedAt, at: q.lastEditedAt, who: q.author, kind: "Frage bearbeitet", text: cleanTitle(q.title), href: "fragen.html#q" + q.number });
    for (const c of q.comments.nodes) if (edited(c.author, c.createdAt, c.lastEditedAt))
      out.push({ id: "ce" + c.id + c.lastEditedAt, at: c.lastEditedAt, who: c.author, kind: "Antwort bearbeitet", text: splitLinks(splitChat(c.body).text).text, sub: "auf: " + cleanTitle(q.title), href: "fragen.html#q" + q.number });
  }
  // Businessplan: Preise, Kosten und Text
  for (const b of SK.data.biz) if (other(b.who, b.at)) out.push(b);
  const read = readIds();
  return out.filter(x => !read.has(x.id)).sort((a, b) => b.at.localeCompare(a.at));
}
// einzeln als gelesen markierte Einträge (nur in diesem Browser)
const READ_KEY = "skitag-read";
function readIds() { try { return new Set(JSON.parse(load(READ_KEY) || "[]")); } catch { return new Set(); } }
function setRead(id, on) {
  const r = readIds(); on ? r.add(id) : r.delete(id);
  store(READ_KEY, JSON.stringify([...r].slice(-500)));
}
const newDiaryCount = () => SK.data.diary.filter(c => c.user && c.user.login !== SK.me.login && newerThan(c.created_at, seenOf("tagebuch"))).length;
const newChatCount = () => SK.data.chat.filter(c => c.user && c.user.login !== SK.me.login && newerThan(c.created_at, seenOf("chat"))).length;
const openQuestionsFor = (login) => SK.data.questions.filter(q => !isSettled(q) && recipientOf(q) === login);

// Zeitraum einer Aufgabe: „Zeitraum: 2026-11-03 – 2026-11-20“ im Text, sonst der Monat des Milestones
const RANGE_RE = /^Zeitraum:\s*(\d{4}-\d{2}-\d{2})\s*[–-]+\s*(\d{4}-\d{2}-\d{2})\s*$/m;
function msBounds(m) {
  const r = RANGE_RE.exec(m.description || "");
  if (r) return [r[1], r[2]].map(s => { const [Y, M, D] = s.split("-").map(Number); return new Date(Y, M - 1, D); });
  const due = new Date(Date.parse(m.due_on) - 12 * 3600e3);
  const end = new Date(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return [new Date(end.getFullYear(), end.getMonth(), 1), end];
}
function taskRange(i) {
  const m = RANGE_RE.exec(i.body || "");
  if (m) { const [a, b] = [m[1], m[2]].map(s => { const [Y, M, D] = s.split("-").map(Number); return new Date(Y, M - 1, D); }); return { start: a, end: b < a ? a : b, explicit: true }; }
  if (i.milestone && i.milestone.due_on) { const [s, e] = msBounds(i.milestone); return { start: s, end: e, explicit: false }; }
  return null;
}
function setRangeInBody(body, start, end) {
  const line = "Zeitraum: " + start + " – " + end;
  body = body || "";
  return RANGE_RE.test(body) ? body.replace(RANGE_RE, line) : line + "\n\n" + body;
}

// ---------- Aktionen ----------
// Eine Aktion kann eine Funktion zurückgeben, die sie wieder rückgängig macht.
// Dann zeigt die Leiste unten ein paar Sekunden lang „Rückgängig“.
let busy = false, doneTimer = null;
function showDone(text, undo) {
  const s = $("status"); if (!s) return;
  clearTimeout(doneTimer);
  s.classList.remove("err"); s.hidden = !text;
  s.replaceChildren(h("span", {}, text || ""), undo ? h("button", { class: "btn ghost undo", type: "button", onclick: () => {
    clearTimeout(doneTimer);
    act(async () => { await undo(); await SK.refresh(); }, "Rückgängig gemacht.");
  } }, "Rückgängig") : "");
  doneTimer = setTimeout(() => { if (s.firstChild && s.firstChild.textContent === text) status(""); }, undo ? 12000 : 2500);
}
async function act(fn, okText) {
  if (busy) return; busy = true;
  const ctrls = [...document.querySelectorAll("main button, main input, main select, main textarea")].filter(el => !el.disabled);
  ctrls.forEach(el => el.disabled = true);
  clearTimeout(doneTimer);
  status("Speichere …");
  try {
    const undo = await fn();
    showDone(okText || "", typeof undo === "function" ? undo : null);
  } catch (e) { if (e.message !== "401") status("Hat nicht geklappt: " + e.message, true); }
  finally { busy = false; ctrls.forEach(el => el.disabled = false); }
}
// Rückgängig für neu angelegte Aufgaben: als „nicht geplant“ schließen, die Seite blendet die aus
const dropTask = (num) => api(R + "/issues/" + num, { method: "PATCH", body: { state: "closed", state_reason: "not_planned" } });
async function setTaskState(i, closed) {
  await api(R + "/issues/" + i.number, { method: "PATCH", body: { state: closed ? "closed" : "open" } });
  delete SK.data.closers[i.number];
}
async function postDiary(area, text) {
  return api(R + "/issues/" + CFG.diary + "/comments", { method: "POST", body: { body: "**" + AREAS[area] + ":** " + text } });
}
async function askQuestion(area, to, title, details) {
  const head = to ? "An: @" + to : "An: alle";
  return (await gql(`mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{id}}}`,
    { r: SK.data.repoId, c: SK.data.qa.id, t: (area ? "[" + AREAS[area] + "] " : "") + title, b: head + "\n\n" + (details || "") })).createDiscussion.discussion.id;
}
async function answerQuestion(q, text) {
  return (await gql(`mutation($d:ID!,$b:String!){addDiscussionComment(input:{discussionId:$d,body:$b}){comment{id}}}`, { d: q.id, b: text })).addDiscussionComment.comment.id;
}
const deleteQuestion = (id) => gql(`mutation($i:ID!){deleteDiscussion(input:{id:$i}){clientMutationId}}`, { i: id });
const editQuestion = (q, title, body) => gql(`mutation($i:ID!,$t:String!,$b:String!){updateDiscussion(input:{discussionId:$i,title:$t,body:$b}){clientMutationId}}`, { i: q.id, t: title, b: body });
const editAnswer = (id, text) => gql(`mutation($i:ID!,$b:String!){updateDiscussionComment(input:{commentId:$i,body:$b}){clientMutationId}}`, { i: id, b: text });
const deleteAnswer = (id) => gql(`mutation($i:ID!){deleteDiscussionComment(input:{id:$i}){clientMutationId}}`, { i: id });
async function settleQuestion(q, done) {
  if (done) await gql(`mutation($id:ID!){closeDiscussion(input:{discussionId:$id,reason:RESOLVED}){clientMutationId}}`, { id: q.id });
  else await gql(`mutation($id:ID!){reopenDiscussion(input:{discussionId:$id}){clientMutationId}}`, { id: q.id });
}

// ---------- Erinnerung um 17 Uhr ----------
// Jedes Gerät legt sein Push-Abo im privaten Repo ab; der Workflow dort schickt daraus die Erinnerung.
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
async function pushFile(sub) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sub.endpoint));
  const hex = [...new Uint8Array(hash)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
  return PUSH_DIR + "/" + SK.me.login + "-" + hex + ".json";
}
async function pushSha(path) {
  try { return (await api(R + "/contents/" + path, { allow404: true })).sha; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
async function savePush(sub) {
  const path = await pushFile(sub);
  if (await pushSha(path)) return;
  await api(R + "/contents/" + path, { method: "PUT", body: { message: "Erinnerung: Gerät von " + SK.me.login + " angemeldet", content: b64enc(JSON.stringify(sub)) } });
}
async function pushOn() {
  if (await Notification.requestPermission() !== "granted") throw new Error("Benachrichtigungen sind im Browser blockiert. Du kannst sie in den Einstellungen erlauben.");
  const reg = await navigator.serviceWorker.register("sw.js");
  await navigator.serviceWorker.ready;
  const key = Uint8Array.from(atob(PUSH_KEY.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  await savePush(await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
  SK.push = "on";
}
async function pushOff() {
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && await reg.pushManager.getSubscription();
  if (sub) {
    const path = await pushFile(sub), sha = await pushSha(path);
    if (sha) await api(R + "/contents/" + path, { method: "DELETE", body: { message: "Erinnerung: Gerät von " + SK.me.login + " abgemeldet", sha } });
    await sub.unsubscribe();
  }
  SK.push = "off";
}
// Stand beim Start prüfen und einmal pro Sitzung sicherstellen, dass das Abo noch im Repo liegt
async function pushCheck() {
  SK.push = isIOS() && !isInstalled() ? "ios" : pushSupported() ? "off" : null;
  if (SK.push !== "off") return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && await reg.pushManager.getSubscription();
  if (!sub) return;
  SK.push = "on";
  try { if (!sessionStorage.getItem("skitag-push")) { await savePush(sub); sessionStorage.setItem("skitag-push", "1"); } } catch {}
}
function pushButton() {
  if (!SK.push) return "";
  if (SK.push === "ios") return h("button", { class: "link", type: "button", onclick: () => status("Am iPhone: unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Die App dort öffnen, neu anmelden und die Erinnerung einschalten.") }, "Erinnerung einschalten");
  const on = SK.push === "on";
  return h("button", { class: "link", type: "button", onclick: () => act(async () => { await (on ? pushOff() : pushOn()); renderUserbox(); }, on ? "Erinnerung ausgeschaltet." : "Erinnerung ist an: jeden Tag um 17 Uhr.") }, on ? "Erinnerung ausschalten" : "Erinnerung einschalten");
}

// ---------- gemeinsame Bausteine ----------
function areaOptions(sel, prefix) {
  sel.replaceChildren(...Object.entries(AREAS).map(([k, l]) => h("option", { value: k }, (prefix || "") + l)));
}
function peopleOptions(sel, emptyLabel) {
  const keep = sel.value;
  sel.replaceChildren(h("option", { value: "" }, emptyLabel), ...SK.data.people.map(p => h("option", { value: p.login }, nameOf(p.login))));
  sel.value = keep;
}
// Zuständige auswählen: Knöpfe für jede Person, mehrere gleichzeitig möglich (keiner = niemand zuständig)
function peoplePicker(initial = []) {
  let sel = new Set(initial);
  const box = h("div", { class: "who-pick", role: "group", "aria-label": "Zuständig" });
  const draw = () => box.replaceChildren(...SK.data.people.map(p => h("button", {
    type: "button", class: "who-btn", "aria-pressed": sel.has(p.login) ? "true" : "false", title: nameOf(p.login),
    onclick: () => { sel.has(p.login) ? sel.delete(p.login) : sel.add(p.login); draw(); },
  }, h("img", { src: p.avatar_url, alt: "" }), firstName(p.login))),
    h("span", { class: "who-hint" }, sel.size ? (sel.size === SK.data.people.length ? "alle" : "") : "niemand zuständig"));
  return { box, get: () => SK.data.people.map(p => p.login).filter(l => sel.has(l)), set(list) { sel = new Set(list); draw(); }, refresh: draw };
}
// Datum aus „Von“ und „Bis“: nur „Bis“ = ab heute bis dahin (liegt es zurück, nur dieser Tag); nur „Von“ = genau dieser Tag
function rangeFrom(startVal, endVal) {
  let start = startVal, end = endVal;
  if (start && !end) end = start;
  if (end && !start) start = ymd(new Date()) <= end ? ymd(new Date()) : end;
  if (start && end && end < start) [start, end] = [end, start];
  return start ? [start, end] : null;
}
function renderTeam(box) {
  const week = Date.now() - 7 * 86400000, d = SK.data;
  box.replaceChildren(...d.people.map(p => {
    const entries = d.diary.filter(c => c.user && c.user.login === p.login && Date.parse(c.created_at) >= week).length;
    const done = d.issues.filter(i => i.state === "closed" && Date.parse(i.closed_at) >= week && d.closers[i.number] && d.closers[i.number].login === p.login).length;
    return h("div", { class: "person" }, h("img", { src: p.avatar_url, alt: "" }),
      h("span", { class: "name" }, nameOf(p.login)),
      h("span", { class: "meta" }, `Woche: ${entries} Einträge · ${done} erledigt · ${openTasksOf(p.login).length} offen`));
  }));
}
// Aufgaben darf jeder im Team abhaken und ändern, auch die von anderen. Aufgaben ohne Zuständigen kann man übernehmen.
const isMine = (i) => (i.assignees || []).some(a => a.login === SK.me.login);
const isFree = (i) => !(i.assignees || []).length;
const ownerName = (i) => (i.assignees || []).map(a => firstName(a.login)).join(", ");
async function takeOver(i) {
  await api(R + "/issues/" + i.number, { method: "PATCH", body: { assignees: [SK.me.login] } });
}
// Gelöschte Aufgabe zurückholen: wieder offen, ohne Zuständigen
const restoreTask = (i) => api(R + "/issues/" + i.number, { method: "PATCH", body: { state: "open", assignees: [] } });
const giveBack = (i) => api(R + "/issues/" + i.number, { method: "PATCH", body: { assignees: [] } });
function tickBox(i) {
  return h("input", { type: "checkbox", id: "t-" + i.number, checked: i.state === "closed", "aria-label": "Erledigt: " + i.title,
    onchange: (ev) => { const on = ev.target.checked; act(async () => { await setTaskState(i, on); await SK.refresh(); return () => setTaskState(i, !on); }, on ? "Abgehakt." : "Wieder offen."); } });
}
// Abgeben oder löschen (mit Rückfrage). Beides lässt sich danach rückgängig machen.
function taskActions(i) {
  const box = h("div", { class: "task-actions" });
  const was = i.state, owners = (i.assignees || []).map(a => a.login);
  const normal = () => box.replaceChildren(
    i.state === "open" && owners.length ? h("button", { class: "link", type: "button", onclick: () => act(async () => {
      await giveBack(i); await SK.refresh();
      return () => api(R + "/issues/" + i.number, { method: "PATCH", body: { assignees: owners } });
    }, "Abgegeben. Jetzt kann sie jemand anders übernehmen.") }, isMine(i) ? "Abgeben" : "Von " + ownerName(i) + " wegnehmen") : "",
    h("button", { class: "link danger", type: "button", onclick: ask }, "Löschen"));
  const ask = () => box.replaceChildren(h("span", { class: "confirm-q" }, "Wirklich löschen?"),
    h("button", { class: "btn danger small", type: "button", onclick: () => act(async () => {
      await dropTask(i.number); await SK.refresh();
      return () => api(R + "/issues/" + i.number, { method: "PATCH", body: was === "open" ? { state: "open" } : { state: "closed", state_reason: "completed" } });
    }, "Gelöscht.") }, "Ja, löschen"),
    h("button", { class: "btn ghost small", type: "button", onclick: normal }, "Nein"));
  normal();
  return box;
}
// Dringlichkeit wie beim Lawinenbericht in Stufen: 1 noch Zeit, 2 in drei Wochen, 3 in einer Woche, 4 überfällig
function dueInfo(i) {
  const r = taskRange(i);
  if (!r) return { level: 1, text: "ohne Termin" };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((r.end - today) / 86400000);
  if (days < 0) return { level: 4, text: days === -1 ? "seit gestern überfällig" : "seit " + -days + " Tagen überfällig" };
  if (days === 0) return { level: 3, text: "heute fällig" };
  if (days <= 7) return { level: 3, text: days === 1 ? "morgen fällig" : "in " + days + " Tagen" };
  if (days <= 21) return { level: 2, text: "in " + days + " Tagen" };
  return { level: 1, text: "in " + Math.round(days / 7) + " Wochen" };
}
const dueChip = (i) => { const d = dueInfo(i); return h("span", { class: "lvl l" + d.level, title: "Stufe " + d.level + " von 4" }, h("i", { "aria-hidden": "true" }, d.level), d.text); };
function taskRow(i, onOpen) {
  const closer = SK.data.closers[i.number], r = taskRange(i), note = (i.body || "").replace(RANGE_RE, "").trim();
  return h("div", { class: "task" + (i.state === "closed" ? " done" : "") },
    tickBox(i),
    h("div", { style: onOpen ? "cursor:pointer" : null, onclick: onOpen ? (e) => { if (!e.target.closest("button")) onOpen(i); } : null },
      h("span", { class: "t", role: onOpen ? "button" : null, tabindex: onOpen ? "0" : null,
        onkeydown: onOpen ? (e) => { if (e.key === "Enter") onOpen(i); } : null }, i.title),
      h("div", { class: "sub" }, isNew(i.created_at) && i.user && i.user.login !== SK.me.login ? h("span", { class: "pill new" }, "neu") : null, chip(areaOfIssue(i)),
        (i.assignees || []).length ? h("span", { class: "who" }, ...i.assignees.map(a => h("img", { src: a.avatar_url, alt: nameOf(a.login), title: nameOf(a.login) }))) : h("span", {}, "niemand zuständig"),
        r ? h("span", {}, r.start.toLocaleDateString("de-AT", { day: "numeric", month: "short" }) + " – " + r.end.toLocaleDateString("de-AT", { day: "numeric", month: "short" })) : null,
        i.state === "open" ? dueChip(i) : null,
        i.state === "closed" ? h("span", { class: "stamp" }, "erledigt" + (closer ? " von " + firstName(closer.login) : "") + " am " + dateOf(i.closed_at)) : null,
        isFree(i) && i.state === "open" ? h("button", { class: "link", type: "button", onclick: () => act(async () => { await takeOver(i); await SK.refresh(); return () => giveBack(i); }, "Übernommen.") }, "Übernehmen") : null),
      note ? h("p", { class: "muted small", style: "margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere" }, note) : null),
    taskActions(i));
}

// ---------- Bilder und PDFs (Chat und Fragen) ----------
// Bilder liegen im privaten Repo, deshalb mit Token laden; einmal geladen bleiben sie im Speicher
const imgCache = new Map();
const rawFile = (path) => fetch("https://api.github.com" + R + "/contents/" + path, {
  headers: { Authorization: "Bearer " + SK.token, Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" },
}).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
// PDF erst beim Klick laden und in einem neuen Tab öffnen; geht das nicht (z. B. in der Handy-App), wird es heruntergeladen
function pdfLink(path, name) {
  return h("button", { class: "att-link pdf-link", type: "button", title: name + " öffnen", onclick: async () => {
    const tab = window.open("", "_blank");
    try {
      const url = URL.createObjectURL(new Blob([await rawFile(path)], { type: "application/pdf" }));
      if (tab) tab.location = url; else h("a", { href: url, download: name }).click();
    } catch { if (tab) tab.close(); status("Das PDF konnte nicht geladen werden.", true); }
  } }, "PDF: " + name);
}
function chatImage(path, onLoad) {
  const pdf = CHAT_PDF.exec(path);
  if (pdf) return pdfLink(pdf[2], pdf[1]);
  const box = h("a", { class: "chat-img waiting", target: "_blank", rel: "noopener" });
  if (!imgCache.has(path)) imgCache.set(path, rawFile(path).then(b => URL.createObjectURL(b)));
  imgCache.get(path).then(url => {
    const img = h("img", { src: url, alt: "Hochgeladenes Bild", onload: () => { if (onLoad) onLoad(img); } });
    box.href = url; box.classList.remove("waiting"); box.replaceChildren(img);
  }).catch(() => { imgCache.delete(path); box.classList.remove("waiting"); box.replaceChildren(h("span", { class: "muted small" }, "Bild konnte nicht geladen werden.")); });
  return box;
}
// Vor dem Hochladen verkleinern, damit Fotos vom Handy das Repo nicht aufblähen. GIFs bleiben, wie sie sind.
const MAX_SIDE = 1600, MAX_GIF = 5 * 1024 * 1024, MAX_PDF = 20 * 1024 * 1024;
async function shrinkImage(file) {
  if (file.type === "image/gif") {
    if (file.size > MAX_GIF) throw new Error("Das GIF ist zu groß (höchstens 5 MB).");
    return { blob: file, ext: "gif" };
  }
  const bmp = await createImageBitmap(file);
  const f = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = h("canvas", { width: Math.round(bmp.width * f), height: Math.round(bmp.height * f) }), g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return { blob: await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85)), ext: "jpg" };
}
const blobBase64 = (blob) => new Promise((ok, no) => {
  const r = new FileReader(); r.onerror = () => no(r.error); r.onload = () => ok(String(r.result).split(",")[1]); r.readAsDataURL(blob);
});
async function uploadImage({ blob, ext }) {
  const path = "daten/chat-bilder/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  await api(R + "/contents/" + path, { method: "PUT", body: { message: (ext === "pdf" ? "PDF" : "Bild") + " von " + SK.me.login, content: await blobBase64(blob) } });
  return path;
}
// Bilder und PDFs sammeln, die noch nicht gesendet sind: Knopf, Vorschau, Einfügen und Hineinziehen
function imagePicker() {
  let pending = [];
  const box = h("div", { class: "chat-pending" });
  const draw = () => box.replaceChildren(...pending.map(p => h("span", p.name ? { class: "pdf-pending" } : {}, p.name ? "PDF: " + p.name : h("img", { src: p.url, alt: "Bild zum Senden" }),
    h("button", { class: "x", type: "button", title: "Anhang entfernen", "aria-label": "Anhang entfernen", onclick: () => {
      if (p.url) URL.revokeObjectURL(p.url); pending = pending.filter(x => x !== p); draw();
    } }, "×"))));
  async function add(files) {
    for (const f of files) {
      if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
        if (f.size > MAX_PDF) { status("„" + f.name + "“ ist zu groß (höchstens 20 MB).", true); continue; }
        // Klammern und Zeilenumbrüche würden die Anhang-Zeile zerstören
        pending.push({ blob: f, ext: "pdf", name: f.name.replace(/[\[\]()\r\n]+/g, " ").trim() || "Dokument.pdf" });
        continue;
      }
      if (!f.type.startsWith("image/")) { status("„" + f.name + "“ geht nicht: Anhängen kannst du nur Bilder und PDFs.", true); continue; }
      try { const s = await shrinkImage(f); pending.push({ ...s, url: URL.createObjectURL(s.blob) }); }
      catch (e) { status(e.message.includes("GIF") ? e.message : "Dieses Bild kann ich nicht lesen.", true); }
    }
    draw();
  }
  const file = h("input", { type: "file", accept: "image/*,application/pdf,.pdf", multiple: true, hidden: true, onchange: (ev) => { add([...ev.target.files]); ev.target.value = ""; } });
  const button = h("button", { class: "btn ghost", type: "button", onclick: () => file.click() }, "Bild oder PDF anhängen");
  return { box, button, file,
    has: () => pending.length > 0,
    watch(form) {
      form.addEventListener("paste", (ev) => { const f = [...ev.clipboardData.files]; if (f.length) { ev.preventDefault(); add(f); } });
      form.addEventListener("dragover", (ev) => ev.preventDefault());
      form.addEventListener("drop", (ev) => { if (ev.dataTransfer.files.length) { ev.preventDefault(); add([...ev.dataTransfer.files]); } });
    },
    // schon hochgeladene merken: Scheitert das Senden danach, kommt ein Bild beim nächsten Versuch nicht doppelt ins Repo
    async upload() { const out = []; for (const p of pending) { p.path = p.path || await uploadImage(p); out.push(p.name ? "[PDF: " + p.name + "](" + p.path + ")" : p.path); } return out; },
    clear() { pending.forEach(p => p.url && URL.revokeObjectURL(p.url)); pending = []; draw(); },
  };
}

// ---------- Unterlagen: Dateien (Excel, Word, PowerPoint, PDF …) ----------
const MAX_DOC = 25 * 1024 * 1024;
const DOC_ACCEPT = ".xlsx,.xls,.xlsm,.csv,.ods,.docx,.doc,.odt,.txt,.pptx,.ppt,.key,.pdf,.png,.jpg,.jpeg,.gif,.webp,.zip";
// Original-Dateiname bleibt im Kommentar; im Repo bekommt die Datei einen eindeutigen, sicheren Namen
async function uploadDoc(file) {
  const ext = extOf(file.name) || "bin";
  const path = "daten/unterlagen/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
  await api(R + "/contents/" + path, { method: "PUT", body: { message: "Unterlage von " + SK.me.login + ": " + file.name, content: await blobBase64(file) } });
  return path;
}
const docName = (name) => (name || "").replace(/[\[\]()\r\n]+/g, " ").replace(/\s+/g, " ").trim() || "Dokument";
// PDFs und Bilder im neuen Tab öffnen, alles andere (Excel, Word …) mit dem richtigen Namen herunterladen
async function openDoc(path, name) {
  const [, , mime] = docType(name), show = /^(application\/pdf|image\/)/.test(mime);
  const tab = show ? window.open("", "_blank") : null;
  try {
    const url = URL.createObjectURL(new Blob([await rawFile(path)], { type: mime }));
    if (tab) tab.location = url; else h("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch { if (tab) tab.close(); status("„" + name + "“ konnte nicht geladen werden.", true); }
}

// ---------- Links anfügen (Fragen und Antworten) ----------
const attachedLink = (url) => h("a", { class: "att-link", href: url, target: "_blank", rel: "noopener", title: url }, linkLabel(url));
// Prüft die Eingabe: „ski-tag.de“ wird zu „https://ski-tag.de/“, ein Name ohne Punkt gilt nicht als Adresse
function linkFromInput(value) {
  const url = safeUrl(value.trim());
  return url && new URL(url).hostname.includes(".") ? url : null;
}
function linkPicker(initial = []) {
  let pending = [...initial], shownError = false;
  const list = h("div", { class: "link-pending" });
  const input = h("input", { type: "text", inputmode: "url", autocapitalize: "off", autocomplete: "off", spellcheck: "false", class: "grow", placeholder: "https://…", "aria-label": "Adresse des Links",
    onkeydown: (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); addTyped(); }
      else if (ev.key === "Escape") { ev.preventDefault(); close(); button.focus(); }
    } });
  const entry = h("div", { class: "row", hidden: true }, input,
    h("button", { class: "btn small", type: "button", onclick: () => addTyped() }, "Hinzufügen"),
    h("button", { class: "btn ghost small", type: "button", onclick: () => { close(); button.focus(); } }, "Abbrechen"));
  const button = h("button", { class: "btn ghost", type: "button", onclick: () => { entry.hidden = false; input.focus(); } }, "Link anfügen");
  const box = h("div", { class: "link-picker" }, list, entry);
  function close() { input.value = ""; entry.hidden = true; }
  function draw() {
    list.replaceChildren(...pending.map(url => h("span", {}, attachedLink(url),
      h("button", { class: "x", type: "button", title: "Link entfernen", "aria-label": "Link entfernen", onclick: () => { pending = pending.filter(x => x !== url); draw(); } }, "×"))));
  }
  function addTyped() {
    if (!input.value.trim()) { close(); return true; }
    const url = linkFromInput(input.value);
    if (!url) { status("Das sieht nicht nach einer Adresse aus. Beispiel: https://ski-tag.de", true); shownError = true; input.focus(); return false; }
    if (shownError) { status(""); shownError = false; }
    if (!pending.includes(url)) pending.push(url);
    close(); draw(); return true;
  }
  draw();
  return { box, button,
    // Auch mitnehmen, was getippt, aber nicht mit „Hinzufügen“ bestätigt wurde. null = Eingabe ist keine gültige Adresse
    take: () => addTyped() ? [...pending] : null,
    clear() { pending = []; close(); draw(); },
  };
}

// ---------- Aufgabe bearbeiten (Zeitplan und Meine Aufgaben) ----------
let editTask = null, editorBack = 0, edPick = null;
function closeEditor() {
  $("editor").hidden = true; editTask = null;
  scrollTo(0, editorBack);
}
function fillEditorSelects() {
  areaOptions($("ed-area"));
  if (!edPick) { edPick = peoplePicker(); $("ed-who").replaceWith(edPick.box); edPick.box.id = "ed-who"; }
  edPick.refresh();
  const ms = $("ed-month"), keep = ms.value;
  ms.replaceChildren(h("option", { value: "auto" }, "Automatisch (nach „Bis“-Datum)"),
    ...SK.data.milestones.map(m => h("option", { value: m.number }, m.title)));
  ms.value = keep || "auto";
}
function openEditor(i) {
  if ($("editor").hidden) editorBack = scrollY;
  editTask = i || null;
  status("");
  fillEditorSelects();
  const r = i ? RANGE_RE.exec(i.body || "") : null;
  $("ed-head").textContent = i ? "Aufgabe ändern" : "Neue Aufgabe";
  $("ed-title").value = i ? i.title : "";
  $("ed-area").value = i ? areaOfIssue(i) : "plan";
  edPick.set(i ? (i.assignees || []).map(a => a.login) : [SK.me.login]);
  $("ed-month").value = i && i.milestone ? String(i.milestone.number) : "auto";
  $("ed-start").value = r ? r[1] : "";
  $("ed-end").value = r ? r[2] : "";
  $("ed-state").value = i ? i.state : "open";
  $("ed-note").value = i ? (i.body || "").replace(RANGE_RE, "").trim() : "";
  // abgeben / löschen wie unter „Meine Aufgaben“
  $("ed-extra").replaceChildren(i ? taskActions(i) : "");
  $("editor").hidden = false;
  $("editor").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  $("ed-title").focus({ preventScroll: true });
}
function milestoneFor(dateStr) {
  const [Y, M, D] = dateStr.split("-").map(Number), d = new Date(Y, M - 1, D);
  const m = SK.data.milestones.find(m => { const [s, e] = msBounds(m); return d >= s && d <= e; });
  return m ? m.number : null;
}
function mountEditor() {
  $("main").insertAdjacentHTML("afterbegin", `<section class="panel editor" id="editor" hidden>
  <h2 id="ed-head">Aufgabe</h2>
  <form class="add" id="f-ed">
    <input type="text" id="ed-title" placeholder="Was ist zu tun?" required aria-label="Titel">
    <div class="row">
      <div class="f who-field">Zuständig<div id="ed-who"></div></div>
    </div>
    <div class="row">
      <label class="f">Bereich<select id="ed-area"></select></label>
      <label class="f">Phase<select id="ed-month"></select></label>
    </div>
    <div class="row">
      <label class="f">Von (optional)<input type="date" id="ed-start" min="2026-01-01" max="2030-12-31"></label>
      <label class="f">Bis / fällig am<input type="date" id="ed-end" min="2026-01-01" max="2030-12-31"></label>
      <label class="f" style="flex:0 0 auto">Status<select id="ed-state"><option value="open">offen</option><option value="closed">erledigt</option></select></label>
    </div>
    <textarea id="ed-note" placeholder="Notiz (optional)" aria-label="Notiz"></textarea>
    <div class="row">
      <button class="btn" type="submit">Speichern</button>
      <button class="btn ghost" type="button" id="ed-cancel">Abbrechen</button>
      <span id="ed-extra"></span>
      <span class="muted small">Nur „Bis“: ab heute bis zu diesem Tag. Gleiches Datum bei beiden: genau ein Tag. Ohne Datum gilt die ganze Phase.</span>
    </div>
  </form>
</section>`);
  $("f-ed").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const title = $("ed-title").value.trim(); if (!title) return;
    const [start, end] = rangeFrom($("ed-start").value, $("ed-end").value) || [];
    let body = $("ed-note").value.trim();
    if (start) body = setRangeInBody(body, start, end);
    const area = $("ed-area").value;
    const otherLabels = editTask ? (editTask.labels || []).map(l => l.name).filter(n => !AREAS[n]) : [];
    let ms = $("ed-month").value;
    ms = ms === "auto" ? (end ? milestoneFor(end) : (editTask && editTask.milestone ? editTask.milestone.number : null)) : Number(ms);
    const payload = { title, body, labels: [...otherLabels, area], assignees: edPick.get(), milestone: ms };
    const wasNew = !editTask;
    const old = editTask;
    act(async () => {
      let undo;
      if (old) {
        if ($("ed-state").value !== old.state) payload.state = $("ed-state").value;
        await api(R + "/issues/" + old.number, { method: "PATCH", body: payload });
        delete SK.data.closers[old.number];
        const before = { title: old.title, body: old.body || "", labels: (old.labels || []).map(l => l.name), assignees: (old.assignees || []).map(a => a.login),
          milestone: old.milestone ? old.milestone.number : null, state: old.state };
        undo = () => api(R + "/issues/" + old.number, { method: "PATCH", body: before });
      } else {
        const created = await api(R + "/issues", { method: "POST", body: payload });
        if ($("ed-state").value === "closed") await api(R + "/issues/" + created.number, { method: "PATCH", body: { state: "closed" } });
        undo = () => dropTask(created.number);
      }
      closeEditor();
      await SK.refresh();
      return undo;
    }, wasNew ? "Aufgabe angelegt." : "Gespeichert.");
  });
  $("ed-cancel").addEventListener("click", closeEditor);
}
// nach dem Neuladen: gelöschte Aufgabe schließt das Fenster, Auswahllisten bleiben aktuell
function refreshEditor() {
  if (editTask && !SK.data.issues.some(x => x.number === editTask.number)) closeEditor();
  if ($("editor").hidden) return;
  const keep = { area: $("ed-area").value, month: $("ed-month").value };
  fillEditorSelects();
  $("ed-area").value = keep.area; $("ed-month").value = keep.month;
}

// ---------- Rahmen: Kopf, Menü, Anmeldung ----------
const PAGES = [["neu.html", "neu", "Neu"], ["chat.html", "chat", "Chat"], ["./", "aufgaben", "Meine Aufgaben"], ["tagebuch.html", "tagebuch", "Mein Tagebuch"], ["zeitplan.html", "zeitplan", "Zeitplan"], ["fragen.html", "fragen", "Fragen"], ["plan.html", "plan", "Businessplan"]];
function shell(page) {
  const wrap = $("wrap"), main = $("main");
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.round((CFG.testDay - now) / 86400000));
  const lageCell = (id, label) => h("a", { class: "lage-cell", id: "lage-" + id, href: id === "days" ? "zeitplan.html#allgemein" : "./" },
    h("b", { class: "lage-n" }, id === "days" ? days : "–"), h("span", { class: "lage-l" }, label),
    id === "days" ? null : h("span", { class: "scale", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i")));
  const head = h("header", { class: "rail" }, h("div", { class: "rail-in" },
    h("div", { class: "rail-top" },
      h("a", { class: "brand", href: "./" }, h("span", { class: "brand-mark", "aria-hidden": "true" }), h("span", {}, "Ski Tag Board")),
      h("div", { class: "tools" }, h("div", { class: "userbox", id: "userbox" }), themeButton())),
    h("nav", { class: "tabs", "aria-label": "Bereiche" }, ...PAGES.map(([href, key, label]) =>
      h("a", { href, "aria-current": key === page ? "page" : null }, label, ["neu", "chat", "fragen", "tagebuch"].includes(key) ? h("span", { class: "n", id: "nav-" + key, hidden: true }) : null)),
      h("a", { class: "tab-ext", href: CFG.overview.url, target: "_blank", rel: "noopener", title: CFG.overview.title + " (öffnet in neuem Tab, nur im Tailnet erreichbar)" },
        CFG.overview.title, h("span", { class: "ext", "aria-hidden": "true" }, "↗"))),
    h("div", { class: "lage", id: "lage", hidden: true },
      lageCell("days", "Tage bis zur Präsentation bei KitzSki (Feb 2027)"),
      lageCell("open", "deine offenen Aufgaben"),
      lageCell("soon", "in den nächsten 7 Tagen fällig"),
      lageCell("late", "überfällig"))));
  const login = h("section", { class: "panel login", id: "login", hidden: true },
    h("h2", {}, "Anmelden"),
    h("p", {}, "Die Seite arbeitet direkt mit eurem privaten GitHub-Repo. Dafür brauchst du einmal einen Zugangsschlüssel (Token):"),
    h("ol", {},
      h("li", {}, h("a", { href: "https://github.com/settings/tokens/new?scopes=repo&description=Ski%20Tag%20Board", target: "_blank", rel: "noopener" }, "Hier einen Token erstellen"), " (bei GitHub angemeldet sein)"),
      h("li", {}, "Bei „Expiration“ z. B. ", h("b", {}, "90 days"), " wählen. Das Häkchen bei ", h("b", {}, "repo"), " ist schon gesetzt."),
      h("li", {}, "Ganz unten ", h("b", {}, "Generate token"), " klicken und den Token kopieren (beginnt mit ", h("code", {}, "ghp_"), ")"),
      h("li", {}, "Hier einfügen:")),
    h("form", { class: "add", id: "f-login" },
      h("input", { type: "password", id: "token", placeholder: "ghp_…", autocomplete: "off", required: true, "aria-label": "GitHub-Token" }),
      h("div", { class: "row" }, h("button", { class: "btn", type: "submit" }, "Anmelden"))),
    h("p", { class: "muted small" }, "Der Token bleibt nur in diesem Browser gespeichert und geht nur an GitHub. Einmal anmelden reicht, auch für alle Unterseiten."));
  const st = h("div", { class: "notice", id: "status", hidden: true });
  document.body.prepend(head); wrap.prepend(login, st);
  $("f-login").addEventListener("submit", (ev) => {
    ev.preventDefault(); const t = $("token").value.trim(); if (!t) return;
    SK.token = t; store(TOKEN_KEY, t); $("token").value = ""; boot();
  });
}
// Hell / Dunkel: ohne Wahl folgt die Seite dem Gerät; die Wahl bleibt in diesem Browser gespeichert
const THEME_KEY = "skitag-theme";
const sysDark = () => matchMedia("(prefers-color-scheme: dark)").matches;
const isDark = () => (document.documentElement.dataset.theme || (sysDark() ? "dark" : "light")) === "dark";
function themeButton() {
  const dark = isDark();
  const icon = dark
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const b = h("button", { class: "icon-btn theme-btn", type: "button", title: dark ? "Hell" : "Dunkel", "aria-label": dark ? "Helle Ansicht" : "Dunkle Ansicht", onclick: () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next; store(THEME_KEY, next);
    b.replaceWith(themeButton());
    document.dispatchEvent(new Event("themechange"));
  } });
  b.innerHTML = icon;
  return b;
}
function renderUserbox() {
  const box = $("userbox"); if (!box || !SK.me) return;
  box.replaceChildren(h("img", { src: SK.me.avatar_url, alt: "" }), h("span", { class: "me-name" }, firstName(SK.me.login)),
    h("button", { class: "link", type: "button", onclick: () => act(SK.refresh, "Aktualisiert.") }, "Aktualisieren"),
    pushButton(),
    h("button", { class: "link", type: "button", onclick: () => logout() }, "Abmelden"));
  const badge = (id, n) => { const el = $(id); if (el) { el.textContent = n; el.hidden = !n; } };
  badge("nav-fragen", SK.page === "fragen" ? 0 : questionsToNotice().length);
  badge("nav-tagebuch", SK.page === "tagebuch" ? 0 : newDiaryCount());
  badge("nav-chat", SK.page === "chat" ? 0 : newChatCount());
  badge("nav-neu", newItems(seenOf("neu")).length);
  renderLage();
}
// Lage-Zeile oben: wie viele eigene Aufgaben in welcher Stufe sind
function renderLage() {
  const mine = SK.data.issues.filter(i => i.state === "open" && isMine(i)).map(dueInfo);
  const set = (id, n, level) => {
    const el = $("lage-" + id); if (!el) return;
    el.querySelector(".lage-n").textContent = n;
    el.dataset.level = n ? level : 0;
  };
  $("lage").hidden = false;
  const next = nextImportant(), dc = $("lage-days");
  if (next && dc) {
    const n = Math.round((parseDay(next.von) - todayStart()) / 86400000);
    dc.querySelector(".lage-n").textContent = n === 0 ? "Heute" : n === 1 ? "1 Tag" : n + " Tage";
    dc.querySelector(".lage-l").textContent = (n === 0 ? "" : "bis ") + next.titel + " (" + shortDate(parseDay(next.von)) + ")";
  }
  set("open", mine.length, 1);
  set("soon", mine.filter(d => d.level === 3).length, 3);
  set("late", mine.filter(d => d.level === 4).length, 4);
}
function logout(msg) {
  SK.token = null; SK.me = null; store(TOKEN_KEY, null);
  $("main").hidden = true; $("login").hidden = false; $("userbox").replaceChildren(); $("lage").hidden = true;
  if (msg) $("login").prepend(h("p", { class: "notice err" }, msg));
}

let pageRender = null, pageNeeds = [], drawnData = null;
// quiet: nur neu zeichnen, wenn sich etwas geändert hat (sonst gehen z. B. offene Rückfragen verloren).
// lightsOnly: während jemand tippt, nur die Lichter im Menü aktualisieren.
async function refresh({ quiet, lightsOnly } = {}) {
  const jobs = { people: loadPeople, tasks: loadTasks, diary: loadDiary, chat: loadChat, questions: loadQuestions, biz: loadBiz, roadmap: loadRoadmap };
  await Promise.all(pageNeeds.filter(k => jobs[k]).map(k => jobs[k]()));
  renderUserbox();
  if (lightsOnly) return;
  const now = JSON.stringify(SK.data);
  if (quiet && now === drawnData) return;
  drawnData = now;
  if (pageRender) await pageRender();
}
SK.refresh = () => refresh();

async function boot() {
  $("login").hidden = true; $("main").hidden = false;
  status("Lade Daten von GitHub …");
  try {
    SK.me = await api("/user");
    // „Neu“ = seit dem letzten Besuch; innerhalb einer Sitzung bleibt der Vergleichspunkt gleich
    const key = SEEN_KEY + "-" + SK.page;
    let seen = 0;
    try { seen = Number(sessionStorage.getItem(key) || 0); } catch {}
    if (!seen) seen = Number(load(key) || 0) || FIRST_VISIT();
    SK.prevSeen = seen;
    try { sessionStorage.setItem(key, String(seen)); } catch {}
    await pushCheck().catch(() => {});
    await refresh();
    if (SK.page !== "neu") store(key, String(Date.now()));
    status("");
  } catch (e) { if (e.message !== "401") status("Laden hat nicht geklappt: " + e.message, true); }
}

// Jede Seite ruft das auf: welche Daten sie braucht und wie sie sich zeichnet.
function startPage(page, needs, render) {
  checkVersion();
  SK.page = page;
  document.body.dataset.page = page;
  pageNeeds = ["people", "questions", "diary", "chat", "tasks", "biz", "roadmap", ...needs];
  pageRender = render;
  shell(page);
  SK.token = load(TOKEN_KEY);
  if (SK.token) boot(); else { $("main").hidden = true; $("login").hidden = false; }
  // Alle 5 Sekunden neu laden und sofort, wenn man zum Tab zurückkommt, damit man Änderungen der anderen gleich sieht.
  // Felder mit data-live werden beim Neuzeichnen nicht ersetzt, da darf man auch während des Tippens aktualisieren.
  let loading = false;
  const auto = () => {
    if (loading || !SK.token || !SK.me || busy || document.visibilityState !== "visible") return;
    const el = document.activeElement, typing = !el.matches("[data-live]") && el.matches("textarea, input[type=text], input[type=number], input[type=date], select");
    loading = true;
    refresh({ quiet: true, lightsOnly: typing }).catch(() => {}).finally(() => { loading = false; });
  };
  setInterval(auto, 5000);
  document.addEventListener("visibilitychange", auto);
  window.addEventListener("focus", auto);
}

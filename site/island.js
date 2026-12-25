// The island as it is in the app: the same pages, sizes and words. Nothing here talks to a server.
(() => {
const { BODY, INK, EYES, EXTRA, PRESETS, wear, surprise, still } = window.Nib;
const I = (d, fill) => `<svg class="i" viewBox="0 0 20 20" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const icon = {
  timer: I('<circle cx="10" cy="10.6" r="6.6"/><path d="M10 10.6 7.4 7.8M10 4V2.4"/>'),
  chat: I('<path d="M4 4.2h12a1.6 1.6 0 0 1 1.6 1.6v6.4a1.6 1.6 0 0 1-1.6 1.6H9.4L6 16.8v-3H4a1.6 1.6 0 0 1-1.6-1.6V5.8A1.6 1.6 0 0 1 4 4.2Z"/>'),
  look: I('<path d="M10 2.8c-4.2 0-7.4 3-7.4 7s3 7.4 6.6 7.4c1.4 0 1.7-.9 1.3-1.8-.5-1.2.2-2.2 1.5-2.2h2.2c2 0 3.2-1.300 3.200-3.300C17.400 5.800 14.200 2.800 10 2.800Z"/><path d="M6 9.600h.01M8.300 6.400h.01M12 6.400h.01"/>'),
  play: I('<path d="M6 3.800v12.400L16 10Z"/>', 1), pause: I('<rect x="5" y="4" width="3.600" height="12" rx="1"/><rect x="11.400" y="4" width="3.600" height="12" rx="1"/>', 1),
  check: I('<path d="m4.500 10.500 3.600 3.700 7.400-8.400"/>'), next: I('<path d="M4 4.500v11l7-5.500Z"/><rect x="12.500" y="4.500" width="2.600" height="11" rx="1"/>', 1),
  up: I('<path d="M10 16V4.500M5.200 9.200 10 4.400l4.800 4.800"/>'), plus: I('<path d="M10 4.500v11M4.500 10h11"/>'), stop: I('<rect x="5.500" y="5.500" width="9" height="9" rx="1.500"/>', 1),
  mic: I('<rect x="7.600" y="2.600" width="4.800" height="9" rx="2.400"/><path d="M4.800 9.600a5.200 5.200 0 0 0 10.400 0M10 14.800v2.600"/>'),
  doc: I('<path d="M5.500 2.800h6l3.500 3.600v10.800h-9.500ZM8 9h4.500M8 12h4.500"/>'), term: I('<rect x="2.600" y="4" width="14.800" height="12" rx="2"/><path d="m5.800 8 2 2-2 2M10 12.200h3.500"/>'),
  dice: I('<rect x="3.500" y="3.500" width="13" height="13" rx="3"/><path d="M7.200 7.200h.01M12.800 12.800h.01M12.800 7.200h.01M7.200 12.800h.01M10 10h.01"/>'), back: I('<path d="M12 4.500 6.500 10l5.500 5.500"/>'), clip: I('<path d="m14.800 9-5 5a3 3 0 0 1-4.300-4.300l5.600-5.500a2 2 0 0 1 2.900 2.800l-5.400 5.400"/>'),
};
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const clock = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const wait = ms => new Promise(r => setTimeout(r, still.matches ? Math.min(ms, 250) : ms));
const STEPS = ["Characters", "Shape", "Eyes", "Color", "Extra"];
const b = (act, cls, label, inner, more = "") => `<button type="button" class="${cls}" data-act="${act}" aria-label="${label}" ${more}>${inner}</button>`;
let count = 0;

class Island {
  /** `live` lets a visitor use it. `tell` hears what happened, for the desktop around it. */
  constructor(el, { live = true, tell = () => {} } = {}) {
    this.el = el; this.live = live; this.tell = tell; this.id = ++count; this.token = 0;
    this.s = { open: false, page: "focus", look: { ...PRESETS[0] }, mood: "idle", timer: null, task: "", chat: [], doing: "", ask: null, today: [], step: 0, draft: "", ear: "" };
    el.classList.add("island");
    el.innerHTML = `<div class="ears"><button type="button" class="opener" data-act="toggle"></button><span class="ear-nib"></span><span class="ear-word"></span></div>
      <div class="tabs">${b("page:focus", "ib", "Focus", icon.timer)}${b("page:chat", "ib", "Chat", icon.chat)}<i></i>${b("page:look", "ib", "Look", icon.look)}</div><div class="page"></div>`;
    this.page = el.querySelector(".page"); this.key = ""; this.parts = {};
    if (!live) { el.setAttribute("aria-hidden", "true"); el.inert = true; }
    el.addEventListener("click", e => { const t = e.target.closest("[data-act]"); if (t) this.act(t.dataset.act); });
    el.addEventListener("submit", e => { e.preventDefault(); this.act(e.target.dataset.act); });
    // A visitor's hand always wins over a scene that plays.
    this.page.addEventListener("input", () => this.take());
    this.page.addEventListener("pointerdown", e => { if (e.target.closest("input")) this.take(); });
    this.said = document.createElement("div"); this.said.className = "sr"; this.said.setAttribute("aria-live", "polite"); el.append(this.said);
    el.addEventListener("keydown", e => { if (e.key === "Escape" && this.s.open) { this.set({ open: false }); el.querySelector(".opener").focus(); } });
    new ResizeObserver(() => this.fit()).observe(this.page);
    if (live) setInterval(() => this.tick(), 250);
    this.render();
  }
  set(change) { Object.assign(this.s, change); this.render(); return this; }

  tick() {
    const t = this.s.timer;
    if (!t || t.paused || t.held) return;
    t.left -= t.fast ? t.fast / 4 : .25;
    if (t.left > 0) return this.words();
    if (t.kind === "focus") {
      this.s.today = [{ task: this.s.task, min: 25 }, ...this.s.today].slice(0, 3);
      this.set({ timer: { kind: "break", left: 300 }, mood: "done" });
      setTimeout(() => this.s.mood === "done" && this.set({ mood: "idle" }), 3200);
    } else this.set({ timer: null, mood: "idle" });
  }

  /** Ends the scene that plays, and leaves everything where the visitor found it. */
  take() {
    this.used = true;
    if (!this.playing) return;
    this.playing = false; this.token++; this.reply = null;
    if (this.s.timer) this.s.timer.fast = 0;
    if (this.s.doing || this.s.ask) this.set({ doing: "", ask: null, mood: this.s.timer ? "focus" : "idle" });
    this.tell("taken");
  }

  act(a) {
    if (!this.live) return;
    const s = this.s, [verb, arg] = a.split(":");
    const field = this.page.querySelector("input"), typed = field ? field.value.trim() : "";
    if (verb !== "allow" && verb !== "deny") this.take();
    switch (verb) {
      case "toggle": this.set({ open: !s.open }); break;
      case "page": this.set({ page: arg, step: 0, ask: null }); break;
      case "mac": s.chat.push({ who: "note", text: arg === "files" ? "On your Mac this opens a panel for files, pictures or a folder." : "On your Mac you hold this and talk." }); this.render(); break;
      case "start": this.start(typed || "Focus"); break;
      case "pause": if (s.timer) { s.timer.paused = !s.timer.paused; this.set({ mood: s.timer.paused || s.timer.kind === "break" ? "idle" : "focus" }); } break;
      case "finish": if (s.timer) { s.timer.paused = false; s.timer.left = 0; this.tick(); } break;
      case "send": if (typed && !s.doing) { s.draft = ""; field.value = ""; this.answer(typed); } break;
      case "begin": s.draft = { explain: "Explain in simple words: ", write: "Help me write ", plan: "Help me plan " }[arg]; this.render(); { const f = this.page.querySelector("input"); f.value = s.draft; f.focus({ preventScroll: true }); } break;
      case "stop": this.token++; s.chat.push({ who: "note", text: "Stopped." }); this.set({ doing: "", mood: "idle" }); break;
      case "allow": case "deny": this.reply && this.reply(verb === "allow"); break;
      case "wear": this.set({ look: { ...s.look, ...PRESETS[+arg] } }); this.tell("look", s.look); break;
      case "part": { const [k, v] = arg.split("="); this.set({ look: { ...s.look, [k]: v } }); this.tell("look", s.look); break; }
      case "step": this.set({ step: +arg }); break;
      case "done": this.set({ page: "focus", step: 0, mood: "done" }); setTimeout(() => this.set({ mood: s.timer ? "focus" : "idle" }), 1800); break;
      case "surprise": this.set({ look: surprise() }); this.tell("look", s.look); break;
    }
  }
  start(task, fast = 0) { this.set({ open: true, page: "focus", task, timer: { kind: "focus", left: 1500, fast }, mood: "focus" }); }

  /** A visitor's own words get an honest reply: this is a picture of the app, not Claude. */
  async answer(text) {
    const mine = ++this.token, s = this.s;
    s.chat.push({ who: "you", text });
    this.set({ open: true, page: "chat", doing: "Thinking", mood: "think" });
    await wait(1100); if (mine !== this.token) return;
    await this.say("This is only my picture on a web page, so I can't think here. On your Mac I hand your words to **Claude Code** and write its answer right in this spot.", mine);
    if (mine === this.token) this.rest();
  }
  async say(text, mine) {
    const e = { who: "nib", text: "" }; this.s.chat.push(e);
    this.set({ doing: "Replying", mood: "think" });
    if (still.matches) { e.text = text; this.render(); }
    else for (const w of text.match(/\S+\s*/g)) { if (mine !== this.token) return; e.text += w; this.render(); await wait(38); }
    // Once, whole: a screen reader should not hear it a word at a time.
    this.said.textContent = `Nib: ${text.replace(/\*\*/g, "")}`;
  }
  rest() { this.set({ doing: "", mood: "done" }); setTimeout(() => { if (!this.s.doing && this.s.mood === "done") this.set({ mood: this.s.timer ? "focus" : "idle" }); }, 2200); }
  question(ask) { return new Promise(done => { this.reply = yes => { this.reply = null; this.set({ ask: null }); done(yes); }; this.set({ open: true, ask, mood: "ask" }); }); }
  /** Ends whatever still goes on, for the next scene. */
  reset(change = {}) { this.token++; this.reply = null; this.set({ page: "focus", mood: "idle", timer: null, task: "", chat: [], doing: "", ask: null, step: 0, draft: "", ...change }); }

  // ---- drawing
  part(name, html) { const at = this.parts[name] ?? this.page.querySelector(`[data-part="${name}"]`); if (at && this.html[name] !== html) { this.html[name] = html; this.keep(() => { at.innerHTML = html; }); } this.parts[name] = at; }
  frame(key, html) { if (this.key === key) return; this.key = key; this.parts = {}; this.html = {}; this.lost = this.lost || this.page.contains(document.activeElement); this.page.innerHTML = html; this.page.classList.remove("in"); void this.page.offsetWidth; this.page.classList.add("in"); }
  /** Draws again without taking the keyboard's place away. */
  keep(draw) { const was = this.page.contains(document.activeElement) ? document.activeElement.dataset.act : null; draw(); if (was) { const now = this.page.querySelector(`[data-act="${was}"]`); if (now) now.focus({ preventScroll: true }); else this.lost = true; } }

  render() {
    const s = this.s, el = this.el;
    el.classList.toggle("open", s.open);
    const opener = el.querySelector(".opener"); opener.setAttribute("aria-label", s.open ? "Close Nib" : "Open Nib"); opener.setAttribute("aria-expanded", s.open);
    for (const t of el.querySelectorAll(".tabs button")) { t.classList.toggle("on", t.dataset.act === `page:${s.page}`); t.tabIndex = s.open ? 0 : -1; }
    this.page.inert = !s.open;
    wear(el.querySelector(".ear-nib"), s.look, s.mood);
    if (s.ask) this.drawAsk(); else ({ focus: () => this.drawFocus(), chat: () => this.drawChat(), look: () => this.drawLook() })[s.page]();
    const nib = this.page.querySelector(".nib"); if (nib) wear(nib, s.look, s.mood);
    this.words(); this.fit();
    if (this.lost) { this.lost = false; const next = this.page.querySelector("input, button"); if (next && s.open) next.focus({ preventScroll: true }); }
  }
  words() {
    const s = this.s, left = s.timer ? clock(Math.max(s.timer.left, 0)) : "";
    this.el.querySelector(".ear-word").textContent = s.ask ? "!" : s.doing ? "…" : left || s.ear;
    const c = this.page.querySelector(".clock"); if (c) c.textContent = left;
    const bar = this.page.querySelector(".bar i"); if (bar && s.timer) bar.style.transform = `scaleX(${1 - s.timer.left / (s.timer.kind === "focus" ? 1500 : 300)})`;
  }
  fit() { if (this.s.open) this.el.style.setProperty("--tall", `${this.page.offsetHeight}px`); }

  drawFocus() {
    const s = this.s, t = s.timer;
    this.frame("focus" + (t ? t.kind : ""), `<div class="now"><span class="nib big"></span><div data-part="panel" class="panel"></div></div><div data-part="today"></div>`);
    if (!t) this.part("panel", `<h4>${s.mood === "done" ? "Done" : "Ready"}</h4><p>25 minutes of focus, then 5 of break</p><form class="ask" data-act="start"><input aria-label="What will you focus on?" placeholder="What will you focus on?" maxlength="60" value="${esc(s.draft && s.page === "focus" ? s.draft : "")}">${b("start", "ib solid", "Start focus", icon.play)}</form>`);
    else this.part("panel", `<div class="row"><span class="clock"></span><i></i>${b("pause", "ib soft", t.paused ? "Resume" : "Pause", t.paused ? icon.play : icon.pause)}${b("finish", "ib soft", t.kind === "focus" ? "Finish" : "Skip break", t.kind === "focus" ? icon.check : icon.next)}</div><p>${t.kind === "break" ? "Break" : esc(s.task)}</p><div class="bar"><i style="background:${INK[s.look.ink]}"></i></div>`);
    this.part("today", s.today.length ? `<div class="card today"><div><span>Today</span><b>${total(s.today)}</b></div>${s.today.map(x => `<div><em>${esc(x.task)}</em><span>${x.min} min</span></div>`).join("")}</div>` : "");
  }
  drawChat() {
    const s = this.s;
    this.frame("chat", `<div class="head"><span class="nib small"></span><h5 data-part="doing"></h5></div><div data-part="thread" class="thread"></div><form class="composer" data-act="send"><input aria-label="Ask anything" placeholder="Ask anything" maxlength="400"><div class="row">${b("mac:files", "fake", "Files or folder", icon.plus + "Files or folder")}<i></i>${b("mac:mic", "ib", "Hold to talk", icon.mic)}<span data-part="send"></span></div></form>`);
    this.part("doing", s.doing || (s.mood === "done" ? "Done" : "Ready"));
    this.part("send", s.doing ? b("stop", "ib solid", "Stop", icon.stop) : b("send", "ib solid", "Send", icon.up));
    const last = s.chat[s.chat.length - 1];
    this.part("thread", !s.chat.length ? `<div class="begin">${b("begin:explain", "chip", "Explain", "Explain")}${b("begin:write", "chip", "Write", "Write")}${b("begin:plan", "chip", "Plan", "Plan")}</div>`
      : s.chat.map(e => e.who === "you" ? `<div class="you">${e.files ? e.files.map(f => `<small>${icon.clip}${esc(f)}</small>`).join("") : ""}${esc(e.text)}</div>` : e.who === "did" ? `<div class="did">${icon[e.icon]}${esc(e.text)}</div>` : e.who === "note" ? `<div class="did">${esc(e.text)}</div>` : `<div class="reply">${rich(e.text)}</div>`).join("") + (s.doing === "Thinking" && last.who !== "nib" ? `<div class="did">Thinking</div>` : ""));
    const box = this.parts.thread; box.classList.toggle("full", !!s.chat.length); box.scrollTop = box.scrollHeight;
  }
  drawAsk() {
    const a = this.s.ask;
    this.frame("ask" + a.title + a.lines.join(), `<div class="head"><span class="nib small"></span><h5>${esc(a.title)}</h5></div><div class="card what">${a.lines.map((l, i) => `<div><u>${a.added ? "+" : `${i + 1} │`}</u> ${esc(l)}</div>`).join("")}${a.says ? `<div class="says">Claude says: ${esc(a.says)}</div>` : ""}</div><div class="row answers"><i></i>${b("deny", "pill soft", "Deny", "Deny")}${b("allow", "pill solid", "Allow", "Allow")}</div>`);
  }
  drawLook() {
    const s = this.s, k = s.look, n = s.step;
    this.frame("look", `<div class="maker"><div class="who"><span class="nib big"></span>${b("surprise", "ib soft", "Surprise me", icon.dice)}</div><div class="dress"><div data-part="top" class="top"></div><div data-part="tiles" class="tiles"></div><div data-part="foot" class="row"></div></div></div>`);
    this.part("top", n ? STEPS.slice(1).map((x, i) => b(`step:${i + 1}`, `tab${i + 1 === n ? " on" : ""}`, x, x)).join("") : "<h5>Pick a character</h5>");
    const key = ["", "shape", "eyes", "ink", "extra"][n], all = [null, Object.keys(BODY), EYES, Object.keys(INK), EXTRA][n];
    const same = p => ["shape", "eyes", "ink", "extra"].every(x => p[x] === k[x]);
    this.part("tiles", n === 0 ? PRESETS.map((p, i) => b(`wear:${i}`, `tile${same(p) ? " on" : ""}`, p.name, window.Nib.monster(p) + `<small>${p.name}</small>`, `aria-pressed="${same(p)}"`)).join("")
      : all.map(v => b(`part:${key}=${v}`, `tile${k[key] === v ? " on" : ""}`, v, key === "ink" ? `<span class="dot" style="background:${INK[v]}"></span>` : window.Nib.monster({ ...k, [key]: v }), `aria-pressed="${k[key] === v}"`)).join(""));
    this.part("foot", (n ? b(`step:${n - 1}`, "ib", STEPS[n - 1], icon.back) : "") + "<i></i>" + (n === 4 ? b("done", "pill solid", "Done", "Done") : b(`step:${n + 1}`, "pill solid", n ? "Next" : "Dress up", n ? "Next" : "Dress up")));
  }
}
const total = rows => { const m = rows.reduce((a, r) => a + r.min, 0); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim(); };
Object.assign(window.Nib, { Island, icon, wait, clock });
})();

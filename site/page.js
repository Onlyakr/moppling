// The page: one day, from 8:58 in the morning until the lights go off.
(() => {
const { PRESETS, INK, Island, monster, wear, surprise, still, wait, footers } = window.Nib;
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
$("#footer").replaceWith(footers.night());

// ---- the monster in the menu bar
const nav = new Island($("#nav-island")), bar = $(".menubar");

// ---- hero: Nib falls out of the notch and lands on the headline
const hero = $(".hero"), body = $("#hero-nib"), headline = $("#headline"), hint = $("#hint");
headline.innerHTML = "I live in your notch.".split(" ").map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="letter">${c}</span>`).join("")}</span>`).join(" ");
const letters = $$(".letter", headline);
const n = { x: 0, y: 0, vx: 0, vy: 0, size: 230, squash: 0, vs: 0, a: 0, on: false, home: false, held: null, rest: false, thrown: false };
let W = 0, H = 0, lines = [];
const pen = document.createElement("canvas").getContext("2d");
function measure() {
  const r = hero.getBoundingClientRect(); W = r.width; H = r.height; n.size = clamp(W * .19, 118, 290); body.style.setProperty("--size", `${n.size}px`);
  // Each letter is a ledge as high as its ink, so Nib sits on the word and not on the box around it.
  const css = getComputedStyle(headline); pen.font = `${css.fontSize} ${css.fontFamily}`;
  lines = letters.map(l => {
    const b = l.getBoundingClientRect(), m = pen.measureText(l.textContent), box = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    const base = b.top + (b.height - box) / 2 + m.fontBoundingBoxAscent;
    return { left: b.left - r.left, right: b.right - r.left, top: base - m.actualBoundingBoxAscent - r.top };
  });
}
const feet = () => n.y + n.size * .88;
function ledge(from) { const a = n.x + n.size * .3, b = n.x + n.size * .7; let best = H - 6; for (const l of lines) if (b > l.left && a < l.right && l.top >= from - 10 && l.top < best) best = l.top; return best; }
function thump(speed) {
  const mid = n.x + n.size / 2, r = hero.getBoundingClientRect();
  for (const l of letters) {
    const b = l.getBoundingClientRect(), far = Math.abs(b.left - r.left + b.width / 2 - mid), power = clamp(speed * 1.700 - far * .035, 0, 42);
    if (power > 1.500) l.animate([{ transform: "none" }, { transform: `translateY(${power}px) rotate(${(b.left - r.left > mid ? 1 : -1) * power * .14}deg)`, offset: .25 }, { transform: `translateY(${-power * .35}px)`, offset: .6 }, { transform: "none" }], { duration: 520, delay: far * .32, easing: "ease-out" });
  }
}
function place() { const s = n.squash; body.style.transform = `translate(${n.x}px, ${n.y}px) rotate(${n.a}deg) scale(${1 + s * .5}, ${1 - s * .5})`; hint.style.transform = `translate(${clamp(n.x + n.size * .95, 8, W - 260)}px, ${n.y + n.size * .1}px)`; }
let last = 0;
function fall(now) {
  if (!n.on) return;
  const dt = Math.min((now - last) / 16.700, 2.200) || 1; last = now;
  if (!n.held) {
    const before = feet(), floor = ledge(before);
    n.vy += .95 * dt; n.x += n.vx * dt; n.y += n.vy * dt;
    if (feet() >= floor && n.vy >= 0) {
      n.y = floor - n.size * .88;
      if (n.vy > 5) { n.vs += n.vy * .016; thump(n.vy); n.vy *= -.3; } else n.vy = 0;
      n.vx *= Math.pow(.86, dt);
    }
    if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx) * .5; } if (n.x > W - n.size) { n.x = W - n.size; n.vx = -Math.abs(n.vx) * .5; }
    n.a += (clamp(n.vx * 2.200, -26, 26) - n.a) * .16 * dt;
  }
  n.vs += -n.squash * .16 * dt; n.vs *= Math.pow(.84, dt); n.squash = clamp(n.squash + n.vs * dt, -.5, .7); place();
  const quiet = !n.held && Math.abs(n.vx) + Math.abs(n.vy) < .4 && Math.abs(n.squash) + Math.abs(n.vs) < .004;
  if (quiet) { n.on = false; if (!n.thrown) hint.style.opacity = 1; return; }
  requestAnimationFrame(fall);
}
const wake = () => { if (!n.on) { n.on = true; last = performance.now(); requestAnimationFrame(fall); } };
function jump() { n.vy = -19 - Math.random() * 5; const goal = W * (.25 + Math.random() * .5) - n.size / 2; n.vx = clamp((goal - n.x) / 38, -13, 13); n.thrown = true; hint.style.opacity = 0; wake(); }
function drop() {
  measure(); wear(body, nav.s.look, "idle"); body.classList.add("here"); n.home = false; nav.el.querySelector(".ear-nib").style.opacity = 0; nav.set({ ear: "out" });
  n.x = W / 2 - n.size / 2; n.y = -n.size; n.vx = W > 700 ? 3.400 : .4; n.vy = 2; n.squash = -.35;
  if (still.matches) { n.vx = 0; n.y = ledge(-50) - n.size * .88; n.squash = 0; place(); } else wake();
}
function goHome() { if (n.home) return; n.home = true; body.classList.remove("here"); nav.el.querySelector(".ear-nib").style.opacity = ""; nav.set({ ear: "" }); }
{
  let trail = [], moved = 0;
  body.addEventListener("pointerdown", e => { n.held = { dx: e.clientX - n.x, dy: e.clientY - n.y }; trail = [[e.clientX, e.clientY, e.timeStamp]]; moved = 0; body.setPointerCapture(e.pointerId); wear(body, nav.s.look, "oops"); n.vs = -.05; wake(); });
  body.addEventListener("pointermove", e => { if (!n.held) return; const [x, y] = trail[trail.length - 1]; moved += Math.hypot(e.clientX - x, e.clientY - y); trail.push([e.clientX, e.clientY, e.timeStamp]); trail = trail.slice(-5); n.a += ((e.clientX - x) * 1.500 - n.a) * .3; n.x = e.clientX - n.held.dx; n.y = e.clientY - n.held.dy; });
  const up = () => { if (!n.held) return; n.held = null; const a = trail[0], b = trail[trail.length - 1], t = Math.max(b[2] - a[2], 16) / 16.700; n.vx = clamp((b[0] - a[0]) / t, -34, 34); n.vy = clamp((b[1] - a[1]) / t, -34, 34); wear(body, nav.s.look, "idle"); n.thrown = true; hint.style.opacity = 0; if (moved < 6) jump(); wake(); };
  body.addEventListener("pointerup", up); body.addEventListener("pointercancel", up);
  body.addEventListener("click", e => { if (!e.detail) jump(); });
}
addEventListener("resize", () => { measure(); if (!n.home) { n.x = clamp(n.x, 0, W - n.size); wake(); } });
Promise.race([document.fonts ? document.fonts.load("100px Bagel") : 0, wait(1500)]).then(() => { measure(); setTimeout(() => scrollY < H * .6 ? drop() : (n.home = true), still.matches ? 0 : 420); });

// ---- the desktop to try it on
const FILES = [["beach.jpg", 0], ["plan.pdf", 1], ["demo.mp3", 2], ["cat.png", 0], ["invoice.pdf", 1], ["rain.wav", 2], ["map.png", 0], ["letter.txt", 1], ["idea.m4a", 2]];
const PLACES = [[3, 14, -7], [19, 96, 5], [33, 8, 9], [47, 104, -4], [60, 18, -10], [74, 92, 7], [85, 10, 4], [8, 130, 11], [88, 128, -8]];
const COLORS = [INK.Lilac, INK.Tomato, INK.Lime];
const desk = $("#desk"), screen = $("#screen"), caption = $("#caption"), sceneButtons = $$("[data-scene]");
desk.innerHTML = ["Pictures", "Papers", "Sounds"].map((h, i) => `<div class="heap" style="left:${2.500 + i * 32.500}%">${h}</div>`).join("") + FILES.map(([name, kind]) => `<div class="file" style="--c:${COLORS[kind]}"><b></b>${name}</div>`).join("");
function layFiles(sorted) {
  desk.classList.toggle("sorted", sorted); const w = desk.clientWidth, count = [0, 0, 0];
  $$(".file", desk).forEach((f, i) => { const kind = FILES[i][1], k = count[kind]++, fw = f.offsetWidth; const [px, py, a] = PLACES[i]; const slot = w * (.025 + kind * .325), gap = (w * .3 - fw) / 2;
    f.style.transform = sorted ? `translate(${slot + Math.min(gap, 58) * (k % 2) + 8}px, ${42 + k * 48}px)` : `translate(${Math.min(w * px / 100, w - fw - 4)}px, ${py}px) rotate(${a}deg)`; f.style.zIndex = k; });
}
const demo = new Island($("#demo-island"), { tell: (what, look) => { if (what === "look") { const others = Object.keys(INK).filter(i => i !== look.ink && i !== "Bone"); screen.style.setProperty("--paper", INK[others[(Object.keys(INK).indexOf(look.ink) + 1) % others.length]]); nav.set({ look: { ...look } }); if (!n.home) wear(body, look, "idle"); } } });
layFiles(false); addEventListener("resize", () => layFiles(desk.classList.contains("sorted")));
const tell = t => { caption.textContent = t; };
async function type(text, mine) { const f = () => demo.page.querySelector("input"); for (let i = 1; i <= text.length; i++) { if (mine !== demo.token) return false; if (f()) f().value = text.slice(0, i); await wait(still.matches ? 0 : 34); } await wait(260); return mine === demo.token; }
const scenes = {
  async focus(mine) {
    tell("Tell me the one thing. I start 25 minutes, then a break of 5."); demo.set({ open: true, page: "focus" }); await wait(500);
    if (!await type("Write the report", mine)) return; demo.start("Write the report"); await wait(1700); if (mine !== demo.token) return;
    tell("I'm running the clock 250 times too fast, so you can see the end."); demo.s.timer.fast = 250; await wait(6900); if (mine !== demo.token) return;
    tell("Done. The break started by itself, and the report is on today's list.");
  },
  async talk(mine) {
    tell("Any language works. Thai has no spaces between words, and I still break the lines in the right place."); demo.set({ open: true, page: "chat" }); await wait(500);
    if (!await type("ช่วยคิดชื่อร้านกาแฟหน้าฝน 3 ชื่อ", mine)) return; demo.s.chat.push({ who: "you", text: "ช่วยคิดชื่อร้านกาแฟหน้าฝน 3 ชื่อ" }); demo.page.querySelector("input").value = ""; demo.set({ doing: "Thinking", mood: "think" }); await wait(1300); if (mine !== demo.token) return;
    await demo.say("**ฝนพรำ** ร้านเล็กๆ ที่เปิดเพลงเบาๆ **หลังคาสังกะสี** เพราะเสียงฝนคือเพลงประจำร้าน และ **รอฝนหยุด** ให้คนมีข้ออ้างนั่งต่ออีกแก้ว", mine); if (mine !== demo.token) return; demo.rest();
    tell("You can write to me too. I'm honest about being only a picture here.");
  },
  async job(mine) {
    tell("That Downloads folder is a mess. Watch me ask first."); layFiles(false); demo.set({ open: true, page: "chat" }); await wait(500);
    if (!await type("Sort my Downloads by kind", mine)) return; demo.s.chat.push({ who: "you", text: "Sort my Downloads by kind", files: ["Downloads"] }); demo.page.querySelector("input").value = ""; demo.set({ doing: "Thinking", mood: "think" }); await wait(1100); if (mine !== demo.token) return;
    demo.s.chat.push({ who: "did", icon: "doc", text: "Looking through 9 files" }); demo.set({ doing: "Working", mood: "work" }); await wait(1700); if (mine !== demo.token) return;
    tell("Your turn. Nothing moves until you press Allow. Try Deny if you like.");
    const yes = await demo.question({ title: "Run this command?", lines: ["mkdir Pictures Papers Sounds", "mv *.jpg *.png Pictures", "mv *.pdf *.txt Papers", "mv *.mp3 *.wav *.m4a Sounds"], says: "Sort 9 files into 3 folders" }); if (mine !== demo.token) return;
    demo.s.chat.push(yes ? { who: "did", icon: "term", text: "Command: Sort 9 files into 3 folders" } : { who: "note", text: "You said no." }); demo.set({ doing: "Working", mood: "work" });
    if (yes) { tell("There they go."); demo.set({ open: false }); await wait(450); if (mine !== demo.token) return; layFiles(true); await wait(1700); if (mine !== demo.token) return; demo.set({ open: true }); }
    await wait(700); if (mine !== demo.token) return;
    await demo.say(yes ? "Sorted **9 files** into Pictures, Papers and Sounds." : "Okay, I left all **9 files** where they are.", mine); if (mine !== demo.token) return; demo.rest();
    tell(yes ? "One yes covers one command. The next one asks again." : "A no means no. Not one file moved.");
  },
  async dress(mine) {
    tell("Six characters, or 720 looks if you dress me part by part."); demo.set({ open: true, page: "look", step: 0 }); await wait(900);
    for (const i of [2, 4, 1]) { if (mine !== demo.token || demo.used) return; demo.set({ look: { ...demo.s.look, ...PRESETS[i] } }); demo.tell("look", demo.s.look); await wait(850); }
    if (mine === demo.token && !demo.used) tell("Now you. Whatever you choose, I wear it on the whole page.");
  },
};
function play(name) { demo.reset(); demo.used = false; const mine = ++demo.token; sceneButtons.forEach(b => b.setAttribute("aria-pressed", b.dataset.scene === name)); scenes[name](mine); }
sceneButtons.forEach(b => b.addEventListener("click", () => { play(b.dataset.scene); const r = screen.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) screen.scrollIntoView({ block: "center" }); }));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!demo.used && !demo.token) play("focus"); }, 500); } }, { threshold: .5 }).observe(screen);

// ---- the day
const day = $("#day"), sky = $(".sky"), sun = $(".sun"), moments = $$("#moments article"), pips = $(".pips");
pips.innerHTML = moments.map(() => "<i></i>").join("");
const chatDay = [{ who: "you", text: "Make a one page summary of these notes, in Thai", files: ["notes.txt", "whiteboard.jpg"] }, { who: "did", icon: "doc", text: "Reading notes.txt" }, { who: "did", icon: "doc", text: "Looking at whiteboard.jpg" }, { who: "nib", text: "Four things were decided on Monday. I'll write them to **summary.md**." }];
const today = [{ task: "Write the report", min: 75 }, { task: "Read the contract", min: 50 }, { task: "ซ้อมนำเสนอ", min: 25 }];
const MOMENTS = [
  { ground: "--lime", sun: "--butter", set: () => ({ page: "focus", mood: "idle", timer: null, today: [], chat: [], ask: null, doing: "" }) },
  { ground: "--butter", sun: "--tomato", set: t => ({ page: "focus", mood: "focus", task: "Write the report", timer: { kind: "focus", left: 1500 * (1 - clamp(t * 1.100, 0, 1)), held: true }, today: [], ask: null }) },
  { ground: "--bone", sun: "--butter", set: t => ({ page: "focus", mood: "done", timer: { kind: "break", left: 300 * (1 - t * .8), held: true }, today: [{ task: "Write the report", min: 25 }], ask: null }) },
  { ground: "--cobalt", sun: "--bone", set: t => { const k = Math.min(4, 1 + Math.floor(t * 4.200)); return { page: "chat", chat: chatDay.slice(0, k), doing: k === 1 ? "Thinking" : k < 4 ? "Working" : "Replying", mood: k === 1 ? "think" : "work", timer: null, ask: null }; } },
  { ground: "--tomato", sun: "--butter", set: () => ({ page: "chat", chat: chatDay, doing: "", mood: "ask", timer: null, ask: { title: "Write summary.md?", lines: ["# Monday, on one page", "1. เปิดตัววันที่ 12", "2. Ask two more people to test"], says: "Save the summary beside your notes" } }) },
  { ground: "--lilac", sun: "--tomato", set: () => ({ page: "focus", mood: "idle", timer: null, today, ask: null, chat: [], doing: "" }) },
];
let moment = -1, inDay = false, shown = "";
nav.reply = null;
function scrollDay(p) {
  const at = clamp(p * MOMENTS.length, 0, MOMENTS.length - .001), i = Math.floor(at), t = at - i, m = MOMENTS[i];
  if (i !== moment) { moment = i; moments.forEach((a, k) => a.classList.toggle("on", k === i)); $$("i", pips).forEach((a, k) => a.classList.toggle("on", k === i)); sky.style.setProperty("--ground", `var(${m.ground})`); sky.style.setProperty("--sun", `var(${m.sun})`); }
  const next = m.set(t), key = JSON.stringify([i, next.chat && next.chat.length, next.timer && Math.round(next.timer.left), next.doing]);
  if (key !== shown) { shown = key; nav.live = false; nav.set({ open: true, draft: "", ...next }); }
  const w = innerWidth, h = innerHeight, s = Math.min(w, h) * .34; sun.style.transform = `translate(${w * (1.020 - p * 1.040) - s / 2}px, ${h * (.62 - Math.sin(p * Math.PI) * .42) - s / 2}px)`;
}

// ---- time and the menu bar follow the page
const time = $("#clock"), marks = [[".hero", 8 * 60 + 58], [".try", 10 * 60 + 24], [".day", 8 * 60 + 58], [".tricks", 18 * 60 + 5], [".nots", 19 * 60 + 30], [".get-me", 21 * 60 + 12], [".foot", 23 * 60 + 47]].map(([q, m]) => [$(q), m]);
const dayTimes = [538, 540, 565, 690, 691, 1060];
// The menu bar takes the color of what is under it, so words that scroll by never run into it.
const grounds = [...$$("main > section"), marks[6][0]];
function groundAt() { let g = grounds[0]; for (const s of grounds) if (s.getBoundingClientRect().top <= 20) g = s; return getComputedStyle(g.id === "day" ? sky : g).backgroundColor; }
for (const s of [sky, marks[6][0]]) s.addEventListener("transitionrun", e => { if (e.target !== s) return; const end = performance.now() + 750; (function match() { bar.style.setProperty("--bar-ground", groundAt()); if (performance.now() < end) requestAnimationFrame(match); })(); });
let ticking = false;
function follow() {
  ticking = false; const mid = innerHeight * .5; let m = marks[0][1], dark = false;
  for (const [el, at] of marks) if (el.getBoundingClientRect().top <= mid) m = at;
  const d = day.getBoundingClientRect(), p = clamp(-d.top / (d.height - innerHeight), 0, 1), was = inDay;
  inDay = d.top <= innerHeight * .25 && d.bottom >= innerHeight * .75;
  if (inDay) { scrollDay(p); m = dayTimes[moment]; }
  else if (was) { moment = -1; shown = ""; nav.live = true; nav.reset({ open: false, today: [] }); }
  const foot = marks[6][0].getBoundingClientRect(); dark = foot.top < 24 && !marks[6][0].classList.contains("lit");
  bar.style.setProperty("--bar-ink", dark ? "#fff" : "#000");
  bar.style.setProperty("--bar-ground", groundAt());
  if (!inDay && !nav.s.open && !nav.used) { const mood = foot.top < mid ? "sleep" : "idle"; if (nav.s.mood !== mood) nav.set({ mood }); }
  time.textContent = `Mon ${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}`;
  if (H) { if (scrollY > H * .62) goHome(); else if (n.home && scrollY < H * .3) drop(); }
}
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(follow); } };
addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); addEventListener("lamp", queue); follow();
document.addEventListener("pointerdown", e => { if (!inDay && nav.s.open && !e.target.closest("#nav-island")) nav.set({ open: false }); });

// ---- eight notches
const bars = Array.from({ length: 11 }, (_, i) => `<i style="--n:${i}"></i>`).join("");
const TRICKS = [
  ["--tomato", "Keep time", "25 minutes on, 5 off, and a sum at the end of the day.", `<span class="time">15:30</span><span class="bar"><i></i></span>`],
  ["--butter", "Read any language", "Your words on the right, mine on the left. Long ones wrap where they should.", `<span class="bubble">แปลให้หน่อย</span><span class="answer">Of course. Which part?</span>`],
  ["--cobalt", "Take what you drop", "Text, pictures and PDFs, or a folder for Claude to work in.", `<span class="flow"><span class="tag">budget.csv</span><span class="tag">cat.png</span><span class="tag">plan.pdf</span><span class="tag">Downloads</span></span>`],
  ["--lime", "Wait for a yes", "The exact command, or the exact change. One yes covers one of them.", `<span>Edit note.txt?</span><span class="flow"><span class="tag">Deny</span><span class="tag yes">Allow</span></span>`],
  ["--lilac", "Come when called", "Record any shortcut you like. I open over whatever app you are in.", `<span class="flow"><kbd>⌃</kbd><kbd>⌥</kbd><kbd>N</kbd></span>`],
  ["--butter", "Listen", "Hold a key and talk. Your Mac turns it into words by itself.", `<span class="wave">${bars}</span>`],
  ["--tomato", "Run the music", "What Spotify plays, with back, pause and next.", `<span>Rain on a tin roof</span><span class="flow"><span class="tag">Back</span><span class="tag yes">Pause</span><span class="tag">Next</span></span>`],
  ["--cobalt", "Change clothes", "Six shapes, five pairs of eyes, six colors and a beanie.", `<span class="cast"></span>`],
];
const wall = $("#wall");
wall.innerHTML = TRICKS.map(([g, h, t, mini], i) => `<button type="button" class="trick" style="--g:var(${g})" aria-expanded="false"><span class="mini" aria-hidden="true" style="--d:${-i * .7}s"><span class="in">${mini}</span></span><b class="name">${h}</b><span class="more">${t}</span></button>`).join("");
$$(".trick", wall).forEach(t => t.addEventListener("click", () => { const on = t.classList.toggle("on"); t.setAttribute("aria-expanded", on); }));
const cast = $(".cast"); wear(cast, PRESETS[2]); if (!still.matches) setInterval(() => { const r = cast.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) wear(cast, surprise()); }, 900);

$("#shy").innerHTML = monster(PRESETS[3], "idle"); $("#shy").dataset.flip = "";
})();

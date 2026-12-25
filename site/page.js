// The page: one day, from 8:58 in the morning until the lights go off.
(() => {
const { PRESETS, INK, Island, monster, wear, surprise, still, wait, footers } = window.Nib;
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
$("#footer").replaceWith(footers.night());
const foot = $(".foot"), bar = $(".menubar"), hero = $(".hero"), body = $("#hero-nib"), stage = $("#stage"), peek = $("#peek"), screen = $("#screen");

// ---- one look for the whole page
const nav = new Island($("#nav-island"), { tell: (what, look) => { if (what === "look") choose(look); } });
const demo = new Island($("#demo-island"), { tell: (what, look) => { if (what === "look") choose(look); if (what === "taken") tell("All yours. I'll stay out of the way."); } });
const shown = new Island($("#day-island"), { live: false });
let look = PRESETS[0];
const others = ink => Object.keys(INK).filter(i => i !== ink && i !== "Bone");
function choose(next) {
  look = next;
  for (const i of [nav, demo, shown]) if (i.s.look !== next) i.set({ look: next });
  if (body.classList.contains("here")) wear(body, look, n.held ? "oops" : "idle");
  screen.style.setProperty("--paper", INK[others(look.ink)[(Object.keys(INK).indexOf(look.ink) + 3) % 4]]);
  $$("#cast button").forEach((b, i) => b.setAttribute("aria-pressed", ["shape", "eyes", "ink", "extra"].every(k => PRESETS[i][k] === look[k])));
  if (moment >= 0) dressStage();
}
const cast = $("#cast");
cast.innerHTML = PRESETS.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p.name}" title="${p.name}">${monster(p)}</button>`).join("");
cast.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; choose(PRESETS[+b.dataset.i]); if (!n.home && !still.matches) { n.vy = -13; wake(); } });

// ---- hero: Nib falls out of the notch and lands on the headline
const headline = $("#headline"), hint = $("#hint"), pen = document.createElement("canvas").getContext("2d");
headline.innerHTML = "I live in your notch.".split(" ").map(w => `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="letter">${c}</span>`).join("")}</span>`).join(" ");
const letters = $$(".letter", headline);
const n = { x: 0, y: 0, vx: 0, vy: 0, size: 230, squash: 0, vs: 0, a: 0, on: false, home: false, held: null, thrown: false };
let W = 0, H = 0, ledges = [];
function measure() {
  const r = hero.getBoundingClientRect(); W = r.width; H = r.height; n.size = clamp(Math.min(W * .19, innerHeight * .27), 112, 270); body.style.setProperty("--size", `${n.size}px`);
  // Each letter is a ledge as high as its ink, so Nib sits on the word and not on the box around it.
  const css = getComputedStyle(headline); pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  ledges = letters.map(l => {
    const b = l.getBoundingClientRect(), m = pen.measureText(l.textContent), box = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    const base = b.top + (b.height - box) / 2 + m.fontBoundingBoxAscent;
    return { left: b.left - r.left, right: b.right - r.left, top: base - m.actualBoundingBoxAscent - r.top };
  });
}
const feet = () => n.y + n.size * .88;
function ledge(from) { const a = n.x + n.size * .3, b = n.x + n.size * .7; let best = H - 6; for (const l of ledges) if (b > l.left && a < l.right && l.top >= from - 10 && l.top < best) best = l.top; return best; }
function thump(speed) {
  const mid = n.x + n.size / 2, left = hero.getBoundingClientRect().left;
  for (const l of letters) {
    const b = l.getBoundingClientRect(), at = b.left - left + b.width / 2, far = Math.abs(at - mid), power = clamp(speed * 1.5 - far * .035, 0, 34);
    if (power > 1.5) l.animate([{ transform: "none" }, { transform: `translateY(${power}px) rotate(${(at > mid ? 1 : -1) * power * .14}deg)`, offset: .25 }, { transform: `translateY(${-power * .35}px)`, offset: .6 }, { transform: "none" }], { duration: 520, delay: far * .32, easing: "ease-out" });
  }
}
function place() { const s = n.squash; body.style.transform = `translate(${n.x}px, ${n.y}px) rotate(${n.a}deg) scale(${1 + s * .5}, ${1 - s * .5})`; hint.style.transform = W < 700 ? `translate(${clamp(n.x + n.size / 2 - 85, 8, W - 178)}px, ${n.y - 18}px)` : `translate(${clamp(n.x + n.size * .98, 8, W - 190)}px, ${n.y + n.size * .16}px)`; }
function settle() { n.vx = n.vy = n.vs = n.squash = n.a = 0; n.x = clamp(n.x, 0, W - n.size); n.y = ledge(-50) - n.size * .88; place(); }
let last = 0;
function fall(now) {
  if (!n.on) return;
  const dt = Math.min((now - last) / 16.7, 2.2) || 1; last = now;
  if (!n.held) {
    const floor = ledge(feet());
    n.vy += .95 * dt; n.x += n.vx * dt; n.y += n.vy * dt;
    if (feet() >= floor && n.vy >= 0) {
      n.y = floor - n.size * .88;
      if (n.vy > 5) { n.vs += n.vy * .016; thump(n.vy); n.vy *= -.3; } else n.vy = 0;
      n.vx *= Math.pow(.86, dt);
    }
    if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx) * .5; } if (n.x > W - n.size) { n.x = W - n.size; n.vx = -Math.abs(n.vx) * .5; }
    n.a += (clamp(n.vx * 2.2, -26, 26) - n.a) * .16 * dt;
  }
  n.vs += -n.squash * .16 * dt; n.vs *= Math.pow(.84, dt); n.squash = clamp(n.squash + n.vs * dt, -.5, .7); place();
  if (!n.held && Math.abs(n.vx) + Math.abs(n.vy) < .4 && Math.abs(n.squash) + Math.abs(n.vs) < .004) { n.on = false; if (!n.thrown) hint.style.opacity = 1; return; }
  requestAnimationFrame(fall);
}
const wake = () => { if (!n.on) { n.on = true; last = performance.now(); requestAnimationFrame(fall); } };
function jump() { n.thrown = true; hint.style.opacity = 0; const goal = W * (.25 + Math.random() * .5) - n.size / 2; if (still.matches) { n.x = goal; settle(); return; } n.vy = -19 - Math.random() * 5; n.vx = clamp((goal - n.x) / 38, -13, 13); wake(); }
function drop() {
  measure(); wear(body, look, "idle"); body.classList.add("here"); n.home = false; nav.el.querySelector(".ear-nib").style.opacity = 0; nav.set({ ear: "out" });
  n.x = W / 2 - n.size / 2; n.y = -n.size; n.vx = W > 700 ? 3.4 : 0; n.vy = 2; n.squash = -.35; if (still.matches) settle(); else wake();
}
function goHome() { if (n.home) return; n.home = true; n.on = false; body.classList.remove("here"); hint.style.opacity = 0; nav.el.querySelector(".ear-nib").style.opacity = ""; nav.set({ ear: "" }); }
{
  let trail = [], moved = 0;
  body.addEventListener("pointerdown", e => { n.held = { dx: e.clientX - n.x, dy: e.clientY - n.y }; trail = [[e.clientX, e.clientY, e.timeStamp]]; moved = 0; body.setPointerCapture(e.pointerId); wear(body, look, "oops"); if (!still.matches) { n.vs = -.05; wake(); } });
  body.addEventListener("pointermove", e => { if (!n.held) return; const [x, y] = trail[trail.length - 1]; moved += Math.hypot(e.clientX - x, e.clientY - y); trail.push([e.clientX, e.clientY, e.timeStamp]); trail = trail.slice(-5); if (!still.matches) n.a += ((e.clientX - x) * 1.5 - n.a) * .3; n.x = e.clientX - n.held.dx; n.y = e.clientY - n.held.dy; if (still.matches) place(); });
  const up = () => {
    if (!n.held) return; n.held = null; wear(body, look, "idle"); n.thrown = true; hint.style.opacity = 0;
    if (moved < 6) return jump(); if (still.matches) return settle();
    const a = trail[0], b = trail[trail.length - 1], t = Math.max(b[2] - a[2], 16) / 16.7; n.vx = clamp((b[0] - a[0]) / t, -34, 34); n.vy = clamp((b[1] - a[1]) / t, -34, 34); wake();
  };
  body.addEventListener("pointerup", up); body.addEventListener("pointercancel", up);
  body.addEventListener("click", e => { if (!e.detail) jump(); });
}
addEventListener("resize", () => { measure(); if (n.home) return; if (still.matches) settle(); else { n.x = clamp(n.x, 0, W - n.size); wake(); } });
Promise.race([document.fonts ? document.fonts.load("500 100px Hanken") : 0, wait(1500)]).then(() => { measure(); setTimeout(() => scrollY < H * .6 ? drop() : goHome(), still.matches ? 0 : 420); });

// ---- the desktop to try it on
const FILES = [["beach.jpg", 0], ["plan.pdf", 1], ["demo.mp3", 2], ["cat.png", 0], ["invoice.pdf", 1], ["rain.wav", 2], ["map.png", 0], ["letter.txt", 1], ["idea.m4a", 2]];
const PLACES = [[3, 14, -7], [21, 100, 5], [33, 8, 9], [45, 104, -4], [58, 18, -10], [70, 88, 7], [80, 10, 4], [5, 118, 11], [86, 124, -8]];
const desk = $("#desk"), caption = $("#caption"), sceneButtons = $$("[data-scene]");
desk.innerHTML = ["Pictures", "Papers", "Sounds"].map((h, i) => `<div class="heap" style="left:${2.5 + i * 32.5}%">${h}</div>`).join("") + FILES.map(([name, kind]) => `<div class="file" style="--c:${[INK.Cobalt, INK.Tomato, INK.Lime][kind]}"><b></b>${name}</div>`).join("");
function layFiles(sorted) {
  desk.classList.toggle("sorted", sorted); const w = desk.clientWidth, count = [0, 0, 0];
  $$(".file", desk).forEach((f, i) => {
    const kind = FILES[i][1], k = count[kind]++, fw = f.offsetWidth, [px, py, a] = PLACES[i], slot = w * (.025 + kind * .325), gap = Math.max(w * .3 - fw - 12, 0);
    f.style.transform = sorted ? `translate(${slot + Math.min(gap, 62) * (k % 2) + 6}px, ${36 + k * 48}px)` : `translate(${Math.min(w * px / 100, w - fw - 4)}px, ${py}px) rotate(${a}deg)`; f.style.zIndex = k;
  });
}
layFiles(false); addEventListener("resize", () => layFiles(desk.classList.contains("sorted")));
const tell = t => { if (caption.textContent !== t) caption.textContent = t; };
const until = async (mine, done) => { while (mine === demo.token && !done()) await new Promise(r => setTimeout(r, 120)); return mine === demo.token; };
const pause = async (mine, ms) => { await wait(ms); return mine === demo.token; };
async function type(text, mine) { for (let i = 1; i <= text.length; i++) { const f = demo.page.querySelector("input"); if (mine !== demo.token || !f) return false; f.value = text.slice(0, i); if (!still.matches) await wait(34); } return pause(mine, 260); }
const say = (e, change) => { demo.s.chat.push(e); if (e.who === "you") demo.page.querySelector("input").value = ""; demo.set(change); };
const scenes = {
  async focus(mine) {
    tell("Tell me the one thing. I start 25 minutes, then a break of 5."); demo.set({ open: true, page: "focus" }); if (!await pause(mine, 500) || !await type("Write the report", mine)) return;
    demo.start("Write the report"); if (!await pause(mine, 1700)) return;
    tell("I'm running the clock 250 times too fast, so you can see the end."); demo.s.timer.fast = 250;
    if (await until(mine, () => !demo.s.timer || demo.s.timer.kind === "break")) tell("Done. The break started by itself, and the report is on today's list.");
  },
  async talk(mine) {
    const q = "ช่วยคิดชื่อร้านกาแฟหน้าฝน 3 ชื่อ"; tell("Any language works. Thai has no spaces between words, and the lines still break in the right place."); demo.set({ open: true, page: "chat" }); if (!await pause(mine, 500) || !await type(q, mine)) return;
    say({ who: "you", text: q }, { doing: "Thinking", mood: "think" }); if (!await pause(mine, 1300)) return;
    await demo.say("**ฝนพรำ** ร้านเล็กๆ ที่เปิดเพลงเบาๆ **หลังคาสังกะสี** เพราะเสียงฝนคือเพลงประจำร้าน และ **รอฝนหยุด** ให้คนมีข้ออ้างนั่งต่ออีกแก้ว", mine); if (mine !== demo.token) return;
    demo.rest(); tell("Write to me too, if you like. I'm honest about being only a picture here.");
  },
  async job(mine) {
    const q = "Sort my Downloads by kind"; tell("That Downloads folder is a mess. Watch me ask first."); layFiles(false); demo.set({ open: true, page: "chat" }); if (!await pause(mine, 500) || !await type(q, mine)) return;
    say({ who: "you", text: q }, { doing: "Thinking", mood: "think" }); if (!await pause(mine, 1100)) return;
    say({ who: "did", icon: "doc", text: "Looking for *" }, { doing: "Looking for *", mood: "work" }); if (!await pause(mine, 1700)) return;
    tell("Your turn. Nothing moves until you press Allow. Try Deny if you like.");
    const yes = await demo.question({ title: "Run this command?", lines: ["mkdir Pictures Papers Sounds", "mv *.jpg *.png Pictures", "mv *.pdf *.txt Papers", "mv *.mp3 *.wav *.m4a Sounds"], says: "Sort 9 files into 3 folders" }); if (mine !== demo.token) return;
    if (yes) {
      say({ who: "did", icon: "term", text: "Command: Sort 9 files into 3 folders" }, { doing: "Working", mood: "work", open: false }); tell("There they go."); if (!await pause(mine, 450)) return;
      layFiles(true); if (!await pause(mine, 1700)) return; demo.set({ open: true });
    } else say({ who: "note", text: "You said no." }, { doing: "Thinking", mood: "think" });
    if (!await pause(mine, 700)) return;
    await demo.say(yes ? "Sorted **9 files** into Pictures, Papers and Sounds." : "Okay, I left all **9 files** where they are.", mine); if (mine !== demo.token) return;
    demo.rest(); tell(yes ? "One yes covers one command. The next one asks again." : "A no means no. Not one file moved.");
  },
  async dress(mine) {
    tell("Six characters, or 720 looks if you dress me part by part."); demo.set({ open: true, page: "look", step: 0 }); if (!await pause(mine, 900)) return;
    for (const i of [2, 4, 1]) { choose(PRESETS[i]); if (!await pause(mine, 850)) return; }
    tell("Now you. Whatever you choose, I wear it on the whole page.");
  },
};
async function play(name) { demo.reset(); demo.playing = true; const mine = demo.token; sceneButtons.forEach(b => b.setAttribute("aria-pressed", b.dataset.scene === name)); await scenes[name](mine); if (mine === demo.token) demo.playing = false; }
sceneButtons.forEach(b => { b.setAttribute("aria-pressed", false); b.addEventListener("click", () => { play(b.dataset.scene); const r = screen.getBoundingClientRect(); if (r.bottom > innerHeight + 120 || r.top < 0) screen.scrollIntoView({ block: "center" }); }); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!demo.used && !demo.playing && !demo.s.open) play("focus"); }, 500); } }, { threshold: .5 }).observe(screen);

// ---- the day
const day = $("#day"), moments = $$("#moments article");
const chatDay = [{ who: "you", text: "Make a one page summary of these notes, in Thai", files: ["notes.txt", "whiteboard.jpg"] }, { who: "did", icon: "doc", text: "Reading notes.txt" }, { who: "nib", text: "Four things were decided on Monday. I'll write them to **summary.md**." }];
const today = [{ task: "Write the report", min: 75 }, { task: "Read the contract", min: 50 }, { task: "ซ้อมนำเสนอ", min: 25 }];
const blank = { page: "focus", mood: "idle", timer: null, today: [], chat: [], ask: null, doing: "" };
const MOMENTS = [
  { at: 538, ink: "Lime", set: () => blank },
  { at: 540, ink: "Butter", set: t => ({ ...blank, mood: "focus", task: "Write the report", timer: { kind: "focus", left: 1500 * (1 - clamp(t * 1.1, 0, 1)), held: true } }) },
  { at: 565, ink: "Bone", set: t => ({ ...blank, mood: "done", timer: { kind: "break", left: 300 * (1 - t * .8), held: true }, today: [{ task: "Write the report", min: 25 }] }) },
  { at: 690, ink: "Cobalt", set: t => { const k = Math.min(3, 1 + Math.floor(t * 3.6)); return { ...blank, page: "chat", chat: chatDay.slice(0, k), doing: ["", "Thinking", "Reading notes.txt", "Replying"][k], mood: k === 2 ? "work" : "think" }; } },
  { at: 691, ink: "Butter", set: () => ({ ...blank, page: "chat", chat: chatDay, mood: "ask", ask: { title: "Create summary.md?", added: true, lines: ["# สรุปวันจันทร์", "1. เปิดตัววันที่ 12", "2. หาคนลองใช้เพิ่มอีกสองคน"] } }) },
  { at: 1060, ink: "Lilac", set: () => ({ ...blank, today }) },
];
let moment = -1, drawn = "";
function dressStage() { const ink = MOMENTS[moment].ink; stage.style.setProperty("--ink", INK[ink === look.ink ? "Tomato" : ink]); wear(peek, look, shown.s.mood); }
function showDay(p) {
  const at = clamp(p * MOMENTS.length, 0, MOMENTS.length - .001), i = Math.floor(at), next = MOMENTS[i].set(at - i), key = JSON.stringify([i, next.chat.length, next.timer && Math.round(next.timer.left), next.doing]);
  if (key !== drawn) { drawn = key; shown.set({ open: true, ...next }); }
  if (i !== moment) { moment = i; moments.forEach((a, k) => { a.classList.toggle("on", k === i); a.classList.toggle("past", k < i); }); }
  dressStage();
}
shown.set({ open: true }); showDay(0);

// ---- time and the menu bar follow the page
const time = $("#clock"), marks = [[hero, 538], [$(".try"), 624], [$(".tricks"), 1085], [$(".nots"), 1170], [$(".get-me"), 1272], [foot, 1427]];
let ticking = false;
function follow() {
  ticking = false; const mid = innerHeight * .5, d = day.getBoundingClientRect(), f = foot.getBoundingClientRect(); let m = 538;
  for (const [el, at] of marks) if (el.getBoundingClientRect().top <= mid) m = at;
  if (d.top <= innerHeight && d.bottom >= 0) showDay(clamp(-d.top / (d.height - innerHeight), 0, 1));
  if (d.top <= mid && d.bottom > mid) m = MOMENTS[moment].at;
  // The menu bar takes the color of what is under it, so words that scroll by never run into it.
  const under = f.top <= 20, lit = under && foot.classList.contains("lit");
  bar.style.setProperty("--bar-ground", lit ? "#fff1b8" : under ? "#000" : "var(--ground)"); bar.style.setProperty("--bar-ink", lit ? "#000" : "#fff");
  if (!nav.s.open && !nav.s.timer && !nav.s.doing) { const mood = f.top < mid ? "sleep" : "idle"; if (nav.s.mood !== mood && nav.s.mood !== "done") nav.set({ mood }); }
  time.textContent = `Mon ${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}`;
  if (H) { if (scrollY > H * .62) goHome(); else if (n.home && scrollY < H * .3) drop(); }
}
const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(follow); } };
addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); addEventListener("lamp", queue);
document.addEventListener("pointerdown", e => { if (nav.s.open && !e.target.closest("#nav-island")) nav.set({ open: false }); });

// ---- eight tricks
const TRICKS = [
  [5, "Keep time", "25 minutes on, 5 off, and a sum at the end of the day.", `<span class="time">15:30</span><span class="bar"><i></i></span>`],
  [7, "Read any language", "Your words on the right, mine on the left. Long ones wrap where they should.", `<span class="bubble">แปลให้หน่อย</span><span class="answer">Of course. Which part?</span><span class="bubble">ย่อหน้าสุดท้ายพอ</span>`],
  [4, "Take your files", "Drop text, pictures and PDFs on me. The plus button picks a folder to work in.", `<span class="flow"><span class="tag">budget.csv</span><span class="tag">cat.png</span><span class="tag">plan.pdf</span></span>`],
  [4, "Wait for a yes", "The exact command, or the exact change. One yes covers one of them.", `<span>Edit note.txt?</span><span class="flow"><span class="tag">Deny</span><span class="tag yes">Allow</span></span>`],
  [4, "Come when called", "Record any shortcut you like. I open over whatever app you are in.", `<span class="flow">${["⌃", "⌥", "N"].map((k, i) => `<kbd style="--n:${i}">${k}</kbd>`).join("")}</span>`],
  [4, "Listen", "Hold a key and talk. Your Mac turns it into words by itself.", `<span class="wave">${Array.from({ length: 11 }, (_, i) => `<i style="--n:${i}"></i>`).join("")}</span>`],
  [3, "Run the music", "What Spotify plays, with back, pause and next.", `<span>Rain on a tin roof</span><span class="flow"><span class="tag">Back</span><span class="tag yes">Pause</span><span class="tag">Next</span></span>`],
  [5, "Change clothes", "Six shapes, five pairs of eyes, six colors, and a beanie for cold days.", `<span class="dressing"></span>`],
];
$("#wall").innerHTML = TRICKS.map(([span, h, t, mini]) => `<article class="trick" style="--span:${span}"><div class="mini" aria-hidden="true">${mini}</div><h3>${h}</h3><p>${t}</p></article>`).join("");
const dressing = $(".dressing"); wear(dressing, PRESETS[2]);
let changing; new IntersectionObserver(([e]) => { clearInterval(changing); if (e.isIntersecting && !still.matches) changing = setInterval(() => wear(dressing, surprise()), 900); }).observe(dressing);
wear($("#shy"), PRESETS[3], "idle");

// ---- what is out of view keeps still
const sleepers = new IntersectionObserver(all => all.forEach(e => e.target.classList.toggle("off", !e.isIntersecting)), { rootMargin: "80px" });
for (const el of [...$$("main > section"), foot]) sleepers.observe(el);
choose(PRESETS[0]); follow();
})();

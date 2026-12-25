// The characters, drawn from the same shapes as the app (design/character-sheet.html).
(() => {
const BODY = {
  Nub: { d: "M30 34C28 21 37 17 44 27C54 24 66 24 76 27C83 17 92 21 90 34C101 45 105 60 103 76C101 96 85 104 60 104C35 104 19 96 17 76C15 60 19 45 30 34Z", eye: 61, top: 26, x: 60, half: 43 },
  Pebble: { d: "M50 28C76 20 104 42 106 70C108 94 88 104 60 104C30 104 12 94 14 72C16 50 30 34 50 28Z", eye: 62, top: 26, x: 58, half: 45 },
  Arch: { d: "M60 20C86 20 98 40 98 64V92C98 108 77 108 76 95C75 86 45 86 44 95C43 108 22 108 22 92V64C22 40 34 20 60 20Z", eye: 52, top: 20, x: 60, half: 38 },
  Fin: { d: "M74 14C78 32 105 44 105 72C105 94 86 104 60 104C34 104 15 94 15 70C15 44 44 42 56 26C62 18 71 4 74 14Z", eye: 68, top: 22, x: 62, half: 45 },
  Crown: { d: "M24 46C17 25 33 20 41 34C46 15 74 15 79 34C87 20 103 25 96 46C106 62 105 82 98 92C89 107 31 107 22 92C15 82 14 62 24 46Z", eye: 64, top: 21, x: 60, half: 43 },
  Loaf: { d: "M38 48H82C122 48 122 104 82 104H38C-2 104 -2 48 38 48Z", eye: 72, top: 48, x: 60, half: 51 },
};
const INK = { Tomato: "#ff5a36", Butter: "#ffc93c", Lime: "#b4e033", Cobalt: "#3f7bff", Lilac: "#b79cff", Bone: "#f1eee6" };
const EYES = ["Pill", "Dot", "Wide", "Big", "One"];
const EXTRA = ["None", "Headphones", "Beanie", "Antenna"];
const PRESETS = [
  { name: "Nib", shape: "Nub", eyes: "Pill", ink: "Tomato", extra: "None" },
  { name: "Moss", shape: "Pebble", eyes: "Wide", ink: "Lime", extra: "None" },
  { name: "Otto", shape: "Arch", eyes: "Dot", ink: "Cobalt", extra: "Headphones" },
  { name: "Fig", shape: "Fin", eyes: "Pill", ink: "Lilac", extra: "None" },
  { name: "Rex", shape: "Crown", eyes: "One", ink: "Butter", extra: "None" },
  { name: "Bun", shape: "Loaf", eyes: "Dot", ink: "Bone", extra: "Beanie" },
];
const DARK = "#121212";

function eyesOf(look, mood) {
  const b = BODY[look.shape], y = b.eye, one = look.eyes === "One";
  const xs = one ? [b.x] : look.eyes === "Wide" ? [b.x - 22, b.x + 22] : [b.x - 11, b.x + 11];
  const line = d => `<path class="stroke" d="${d}" fill="none" stroke="${DARK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const r = one ? 11 : 6;
  if (mood === "done") return xs.map(x => line(`M${x - r} ${y + 3}Q${x} ${y - r - 2} ${x + r} ${y + 3}`)).join("");
  if (mood === "sleep") return xs.map(x => line(`M${x - r} ${y + 4}H${x + r}`)).join("");
  if (mood === "oops") return one
    ? line(`M${xs[0] - 8} ${y - 8}L${xs[0] + 8} ${y + 8}M${xs[0] + 8} ${y - 8}L${xs[0] - 8} ${y + 8}`)
    : line(`M${xs[0] - 5} ${y - 6}L${xs[0] + 5} ${y}L${xs[0] - 5} ${y + 6}`) + line(`M${xs[1] + 5} ${y - 6}L${xs[1] - 5} ${y}L${xs[1] + 5} ${y + 6}`);
  const k = mood === "ask" ? 1.2 : 1;
  return xs.map(x => {
    if (one || look.eyes === "Big") {
      const R = (one ? 17 : 10.5) * k, p = (one ? 8.5 : 5.5) * k;
      if (mood === "focus") return `<path class="white" d="M${x - R} ${y}H${x + R}A${R} ${R} 0 0 1 ${x - R} ${y}Z" fill="#fff"/><path d="M${x - p} ${y}H${x + p}A${p} ${p} 0 0 1 ${x - p} ${y}Z" fill="${DARK}"/>`;
      return `<circle class="white" cx="${x}" cy="${y}" r="${R}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${p}" fill="${DARK}"/>`;
    }
    const w = (look.eyes === "Pill" ? 4.3 : 4.9) * k, h = (look.eyes === "Pill" ? 9.5 : 4.9) * k * (mood === "focus" ? .42 : 1);
    return `<rect class="lid" x="${x - w}" y="${y - h}" width="${2 * w}" height="${2 * h}" rx="${Math.min(w, h)}" fill="${DARK}"/>`;
  }).join("");
}

function extraOf(look) {
  const b = BODY[look.shape], y = b.eye, w = b.half, g = "#565656";
  if (look.extra === "Headphones") return `<path d="M${b.x - w} ${y}C${b.x - w} ${b.top - 14} ${b.x + w} ${b.top - 14} ${b.x + w} ${y}" fill="none" stroke="${g}" stroke-width="6"/><rect x="${b.x - w - 8}" y="${y - 13}" width="15" height="27" rx="7.5" fill="${g}"/><rect x="${b.x + w - 7}" y="${y - 13}" width="15" height="27" rx="7.5" fill="${g}"/>`;
  if (look.extra === "Beanie") return `<g transform="translate(${b.x} ${b.top}) rotate(-7)"><path d="M-25 6C-25-26 25-26 25 6Z" fill="${g}"/><rect x="-29" y="1" width="58" height="11" rx="5.5" fill="#777"/><circle cy="-21" r="6" fill="#777"/></g>`;
  if (look.extra === "Antenna") return `<g class="skin"><path d="M${b.x} ${b.top + 3}V${b.top - 13}" stroke="${INK[look.ink]}" stroke-width="5" stroke-linecap="round"/><circle cx="${b.x}" cy="${b.top - 17}" r="6.5" fill="${INK[look.ink]}"/></g>`;
  return "";
}

/** An SVG of `look` in `mood`: idle, focus, think, work, ask, done, oops or sleep. */
function monster(look, mood = "idle") {
  const under = look.extra === "Antenna" ? extraOf(look) : "", over = under ? "" : extraOf(look);
  const blinks = ["idle", "think", "ask", "work"].includes(mood);
  return `<svg class="monster m-${mood}" viewBox="-6 -12 132 132" aria-hidden="true"><g class="bd">${under}<path class="skin" d="${BODY[look.shape].d}" fill="${INK[look.ink]}"/>${over}<g class="look"><g class="${blinks ? "blinks" : ""}">${eyesOf(look, mood)}</g></g></g></svg>`;
}

/** Puts a monster in `el`, and draws again only when it changed, so its motion goes on. */
function wear(el, look, mood = "idle") {
  const key = JSON.stringify([look.shape, look.eyes, look.ink, look.extra, mood]);
  if (el.dataset.worn === key) return;
  el.dataset.worn = key;
  el.innerHTML = monster(look, mood);
}

// Every idle pair of eyes in view follows the pointer.
const still = matchMedia("(prefers-reduced-motion: reduce)");
let px = innerWidth / 2, py = innerHeight * .8, due = false;
function lookAround() {
  due = false;
  for (const svg of document.querySelectorAll(".monster.m-idle, .monster.m-ask")) {
    const r = svg.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
    let dx = px - r.left - r.width / 2, dy = py - r.top - r.height / 2;
    if (svg.closest("[data-flip]")) { dx = -dx; dy = -dy; }
    const far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 160);
    svg.querySelector(".look").style.transform = `translate(${dx / far * 10 * k}px, ${dy / far * 7 * k}px)`;
  }
}
const ask = () => { if (!due && !still.matches) { due = true; requestAnimationFrame(lookAround); } };
addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; ask(); }, { passive: true });
addEventListener("scroll", ask, { passive: true });

const pick = a => a[Math.random() * a.length | 0];
const surprise = () => ({ shape: pick(Object.keys(BODY)), eyes: pick(EYES), ink: pick(Object.keys(INK)), extra: pick(EXTRA) });

window.Nib = { BODY, INK, EYES, EXTRA, PRESETS, monster, wear, surprise, pick, still, lookAround };
})();

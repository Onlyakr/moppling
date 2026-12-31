/** The characters, drawn from the same shapes as the app: design/character-sheet.html. */
type Shape = { d: string; eye: number; top: number; x: number; half: number };
type Eyes = "Pill" | "Dot" | "Wide" | "One";
type Extra = "None" | "Headphones" | "Beanie";
export type Look = { name: string; shape: Shape; eyes: Eyes; ink: string; extra: Extra };
export type Mood = "idle" | "focus" | "think" | "work" | "ask" | "done" | "oops" | "sleep";

const NUB: Shape = { d: "M30 34C28 21 37 17 44 27C54 24 66 24 76 27C83 17 92 21 90 34C101 45 105 60 103 76C101 96 85 104 60 104C35 104 19 96 17 76C15 60 19 45 30 34Z", eye: 61, top: 26, x: 60, half: 43 };
const PEBBLE: Shape = { d: "M50 28C76 20 104 42 106 70C108 94 88 104 60 104C30 104 12 94 14 72C16 50 30 34 50 28Z", eye: 62, top: 26, x: 58, half: 45 };
const ARCH: Shape = { d: "M60 20C86 20 98 40 98 64V92C98 108 77 108 76 95C75 86 45 86 44 95C43 108 22 108 22 92V64C22 40 34 20 60 20Z", eye: 52, top: 20, x: 60, half: 38 };
const FIN: Shape = { d: "M74 14C78 32 105 44 105 72C105 94 86 104 60 104C34 104 15 94 15 70C15 44 44 42 56 26C62 18 71 4 74 14Z", eye: 68, top: 22, x: 62, half: 45 };
const CROWN: Shape = { d: "M24 46C17 25 33 20 41 34C46 15 74 15 79 34C87 20 103 25 96 46C106 62 105 82 98 92C89 107 31 107 22 92C15 82 14 62 24 46Z", eye: 64, top: 21, x: 60, half: 43 };
const LOAF: Shape = { d: "M38 48H82C122 48 122 104 82 104H38C-2 104 -2 48 38 48Z", eye: 72, top: 48, x: 60, half: 51 };

export const CAST = {
  NIB: { name: "Nib", shape: NUB, eyes: "Pill", ink: "#ff5a36", extra: "None" },
  MOSS: { name: "Moss", shape: PEBBLE, eyes: "Wide", ink: "#b4e033", extra: "None" },
  OTTO: { name: "Otto", shape: ARCH, eyes: "Dot", ink: "#3f7bff", extra: "Headphones" },
  FIG: { name: "Fig", shape: FIN, eyes: "Pill", ink: "#b79cff", extra: "None" },
  REX: { name: "Rex", shape: CROWN, eyes: "One", ink: "#ffc93c", extra: "None" },
  BUN: { name: "Bun", shape: LOAF, eyes: "Dot", ink: "#f1eee6", extra: "Beanie" },
} satisfies Record<string, Look>;
export const PRESETS: Look[] = Object.values(CAST);
/** The character an element names in its `data-name` or `data-look`. */
export const named = (name: string) => PRESETS.find((p) => p.name === name)!;

const DARK = "#121212";
const line = (d: string) => `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`;

function eyes({ shape, eyes }: Look, mood: Mood): string {
  const y = shape.eye;
  const apart = { Pill: 11, Dot: 11, Wide: 22, One: 0 }[eyes];
  const xs = eyes === "One" ? [shape.x] : [shape.x - apart, shape.x + apart];
  const r = eyes === "One" ? 11 : 6;
  if (mood === "done") return xs.map((x) => line(`M${x - r} ${y + 3}Q${x} ${y - r - 2} ${x + r} ${y + 3}`)).join("");
  if (mood === "sleep") return xs.map((x) => line(`M${x - r} ${y + 4}H${x + r}`)).join("");
  if (mood === "oops") {
    const [a, b] = [xs[0]!, xs[xs.length - 1]!];
    if (eyes === "One") return line(`M${a - 8} ${y - 8}L${a + 8} ${y + 8}M${a + 8} ${y - 8}L${a - 8} ${y + 8}`);
    return line(`M${a - 5} ${y - 6}L${a + 5} ${y}L${a - 5} ${y + 6}`) + line(`M${b + 5} ${y - 6}L${b - 5} ${y}L${b + 5} ${y + 6}`);
  }
  const k = mood === "ask" ? 1.2 : 1;
  if (eyes === "One") return `<circle cx="${shape.x}" cy="${y}" r="${17 * k}" fill="#fff"/><circle cx="${shape.x}" cy="${y}" r="${8.5 * k}" fill="${DARK}"/>`;
  const w = (eyes === "Pill" ? 4.3 : 4.9) * k;
  const h = (eyes === "Pill" ? 9.5 : 4.9) * k * (mood === "focus" ? 0.42 : 1);
  return xs.map((x) => `<rect x="${x - w}" y="${y - h}" width="${2 * w}" height="${2 * h}" rx="${Math.min(w, h)}" fill="${DARK}"/>`).join("");
}

function extra({ shape: b, extra }: Look): string {
  const y = b.eye, w = b.half, grey = "#565656";
  if (extra === "Headphones") return `<path d="M${b.x - w} ${y}C${b.x - w} ${b.top - 14} ${b.x + w} ${b.top - 14} ${b.x + w} ${y}" fill="none" stroke="${grey}" stroke-width="6"/><rect x="${b.x - w - 8}" y="${y - 13}" width="15" height="27" rx="7.5" fill="${grey}"/><rect x="${b.x + w - 7}" y="${y - 13}" width="15" height="27" rx="7.5" fill="${grey}"/>`;
  if (extra === "Beanie") return `<g transform="translate(${b.x} ${b.top}) rotate(-7)"><path d="M-25 6C-25-26 25-26 25 6Z" fill="${grey}"/><rect x="-29" y="1" width="58" height="11" rx="5.5" fill="#777"/><circle cy="-21" r="6" fill="#777"/></g>`;
  return "";
}

export function monster(look: Look, mood: Mood = "idle"): string {
  return `<svg class="monster ${mood}" viewBox="0 0 120 108" aria-hidden="true"><g class="body"><path d="${look.shape.d}" fill="${look.ink}"/>${extra(look)}<g class="gaze"><g class="lids">${eyes(look, mood)}</g></g></g></svg>`;
}

/** The states of the app, each on another character. */
export const FACES: readonly { name: string; mood: Mood; look: Look }[] = [
  { name: "Free", mood: "idle", look: CAST.FIG },
  { name: "Focusing", mood: "focus", look: CAST.MOSS },
  { name: "Thinking", mood: "think", look: CAST.OTTO },
  { name: "Working", mood: "work", look: CAST.NIB },
  { name: "Needs you", mood: "ask", look: CAST.REX },
  { name: "Done", mood: "done", look: CAST.FIG },
  { name: "Oops", mood: "oops", look: CAST.BUN },
  { name: "Asleep", mood: "sleep", look: CAST.MOSS },
];

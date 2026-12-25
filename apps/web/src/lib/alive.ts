import { animate } from "motion";
import { monster, type Look, type Mood } from "./monster";
import { paused } from "./film";
import { gaze } from "./gaze";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const still = () => reduced.matches || paused();

const FEELS_MS = 950;
/** Pokes closer together than this add up. */
const PESTER_MS = 1200;

/** Lets a character react when it is poked. The more it is pestered, the less it likes it. */
export function alive(button: HTMLElement, look: Look, onPoke: () => void = () => {}) {
  const box = button.querySelector<HTMLElement>(".monster-box")!;
  let pokes = 0;
  let last = 0;
  let timer = 0;
  let mood: Mood = "idle";
  function be(next: Mood) {
    if (mood === next) return;
    mood = next;
    box.innerHTML = monster(look, mood);
    gaze();
  }
  function poke() {
    const now = performance.now();
    pokes = now - last < PESTER_MS ? pokes + 1 : 1;
    last = now;
    be(pokes < 3 ? "done" : pokes < 6 ? "ask" : "oops");
    clearTimeout(timer);
    timer = window.setTimeout(() => be("idle"), FEELS_MS);
    if (!still()) animate(button, { scaleY: [1, .8, 1], scaleX: [1, 1.1, 1] }, { type: "spring", visualDuration: .3, bounce: .5 });
    onPoke();
  }
  button.addEventListener("click", poke);
  return { be, get mood() { return mood; } };
}

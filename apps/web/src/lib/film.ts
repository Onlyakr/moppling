/** Plays a film while it is in view and the visitor has not paused the page. */
const root = document.documentElement;
const films = new Set<HTMLVideoElement>();
const seen = new WeakSet<HTMLVideoElement>();
const eye = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const v = target as HTMLVideoElement;
    if (isIntersecting) seen.add(v); else seen.delete(v);
    settle(v);
  }
}, { threshold: 0.3 });

/** Whether the visitor wants stillness, by the button or by the system's setting. */
export const paused = () => root.classList.contains("paused");

function settle(v: HTMLVideoElement) {
  if (seen.has(v) && films.has(v) && !paused()) v.play().catch(() => {});
  else v.pause();
}

export function film(v: HTMLVideoElement) {
  films.add(v);
  eye.observe(v);
  settle(v);
}
/** Takes a film off, so it stays still until `film` is called again. */
export function rest(v: HTMLVideoElement) {
  films.delete(v);
  settle(v);
}
/** Waits until the visitor can see `el` and has not paused the page. */
export async function ready(el: Element) {
  for (;;) {
    const box = el.getBoundingClientRect();
    if (!paused() && !document.hidden && box.bottom > 0 && box.top < innerHeight) return;
    await new Promise((r) => setTimeout(r, 300));
  }
}

/** Whether `v` can be shown. A film that does not come in time counts as missing. */
export function loaded(v: HTMLVideoElement, ms = 8000): Promise<boolean> {
  return new Promise((done) => {
    if (v.error) return done(false);
    if (v.readyState >= 2) return done(true);
    v.addEventListener("loadeddata", () => done(true), { once: true });
    v.addEventListener("error", () => done(false), { once: true });
    setTimeout(() => done(false), ms);
  });
}

function pause(on: boolean) {
  root.classList.toggle("paused", on);
  document.querySelector("#motion")?.setAttribute("aria-pressed", String(on));
  films.forEach(settle);
}

document.querySelector("#motion")?.addEventListener("click", () => pause(!paused()));
if (matchMedia("(prefers-reduced-motion: reduce)").matches) pause(true);

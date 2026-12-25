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
function pause(on: boolean) {
  root.classList.toggle("paused", on);
  for (const b of document.querySelectorAll(".motion")) b.setAttribute("aria-pressed", String(on));
  films.forEach(settle);
}

for (const b of document.querySelectorAll(".motion")) b.addEventListener("click", () => pause(!paused()));
if (matchMedia("(prefers-reduced-motion: reduce)").matches) pause(true);

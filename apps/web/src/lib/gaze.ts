/** Every pair of open eyes in view follows the pointer. */
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let x = innerWidth / 2;
let y = innerHeight / 2;
let due = false;

function look() {
  due = false;
  for (const svg of document.querySelectorAll<SVGElement>(".monster.idle")) {
    const box = svg.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
    const dx = x - box.left - box.width / 2;
    const dy = y - box.top - box.height * 0.56;
    const away = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, away / Math.max(160, box.width / 2));
    svg.querySelector<SVGElement>(".gaze")!.style.transform = `translate(${(dx / away) * 10 * reach}px, ${(dy / away) * 7 * reach}px)`;
  }
}

export function gaze() {
  if (due || reduced.matches || document.documentElement.classList.contains("paused")) return;
  due = true;
  requestAnimationFrame(look);
}
addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; gaze(); }, { passive: true });
addEventListener("scroll", gaze, { passive: true });

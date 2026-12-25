// Three ways to say good night. The page uses "night"; footers.html shows them one at a time.
(() => {
const { PRESETS, wear, surprise, still, lookAround } = window.Nib;
const links = `<nav aria-label="Footer"><a href="index.html#try">Try me</a><a href="index.html#day">My day</a><a href="index.html#tricks">Tricks</a><a href="index.html#get">Get Nib</a></nav>`;
const legal = `<small>Nib is an independent app that runs Claude Code. It is not made or endorsed by Anthropic or Apple.</small>`;
const make = (cls, html) => { const f = document.createElement("footer"); f.className = `foot ${cls}`; f.innerHTML = `<div class="base">${links}${legal}</div>${html}`; return f; };

/** Pairs of eyes in a dark room, and a cord for the lamp. */
function night() {
  const f = make("night", `<h2 class="say"></h2><div class="crowd" aria-hidden="true"></div><button type="button" class="cord" aria-label="Lamp"><b></b><span></span></button>`);
  const crowd = f.querySelector(".crowd"), cord = f.querySelector(".cord"), say = f.querySelector(".say"), tag = cord.querySelector("span"), cast = [];
  for (let row = 0; row < 3; row++) for (let i = 0, n = 6 + row; i < n; i++) {
    const el = document.createElement("div"), k = row * 6 + i;
    el.style.cssText = `--x:${(i + .5 + (row % 2 ? .3 : -.05)) / n * 100}%;--b:${42 - row * 27}%;--w:${17 - row * 1.5};--n:${i * 2 + row}`;
    cast.push({ el, look: k < 6 ? PRESETS[(k * 5) % 6] : surprise(), deep: (k * 7) % 5 === 0 }); crowd.append(el);
  }
  let lit = false;
  function lamp(on) {
    lit = on; f.classList.toggle("lit", on); cord.setAttribute("aria-pressed", on);
    cast.forEach((c, i) => wear(c.el, c.look, on ? (i % 4 === 1 ? "oops" : i % 4 === 3 ? "ask" : "idle") : c.deep ? "sleep" : "idle")); lookAround();
    say.textContent = on ? "Hey! We were asleep." : "Good night."; tag.textContent = on ? "sorry" : "pull me";
    f.dispatchEvent(new CustomEvent("lamp", { bubbles: true, detail: on }));
  }
  // The cord hangs on a spring and swings.
  let y = 0, vy = 0, hold = null, running = false, pulled = 0;
  const draw = () => { cord.style.transform = `translateY(${y}px)`; };
  function swing() { if (hold !== null) { running = false; return; } vy = (vy - y * .16) * .82; y += vy; if (Math.abs(y) + Math.abs(vy) > .2) requestAnimationFrame(swing); else { y = 0; running = false; } draw(); }
  const go = () => { if (!running && !still.matches) { running = true; requestAnimationFrame(swing); } else if (still.matches) { y = 0; draw(); } };
  cord.addEventListener("pointerdown", e => { hold = e.clientY - y; pulled = 0; cord.setPointerCapture(e.pointerId); });
  cord.addEventListener("pointermove", e => { if (hold === null) return; y = Math.max(-10, Math.min(120, (e.clientY - hold) * .7)); draw(); });
  const drop = e => { if (hold === null) return; hold = null; if (y > 34) { pulled = e.timeStamp; lamp(!lit); } go(); };
  cord.addEventListener("pointerup", drop); cord.addEventListener("pointercancel", drop);
  // A mouse sends a click after a pull, and a finger does not.
  cord.addEventListener("click", e => { if (pulled && e.timeStamp - pulled < 60) return; lamp(!lit); vy = 9; go(); });
  lamp(false);
  return f;
}

/** Everyone falls in and piles up. Any of them can be thrown. */
function pile() {
  const f = make("pile", `<h2>Everybody out!</h2><div class="pit"></div>`);
  const pit = f.querySelector(".pit"), all = []; let w = 0, h = 0, seen = false, running = false, held = null;
  const size = () => { w = pit.clientWidth; h = pit.clientHeight; wake(); };
  const wake = () => { if (!running && seen && all.length) { running = true; requestAnimationFrame(step); } };
  function fill() {
    const n = w < 600 ? 13 : 24;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("button"), r = (w < 600 ? 34 : 54) * (.75 + Math.random() * .6), look = PRESETS[i] ?? surprise();
      el.type = "button"; el.tabIndex = i < 6 ? 0 : -1; el.setAttribute("aria-label", i < 6 ? `${look.name}. Press to make it jump` : "A monster"); el.style.width = el.style.height = `${r * 2.3}px`; wear(el, look); pit.append(el);
      const m = { el, r, x: r + Math.random() * (w - 2 * r), y: -r - i * 90, vx: Math.random() * 4 - 2, vy: 0, a: 0 }; all.push(m);
      el.addEventListener("pointerdown", e => { held = { m, x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); wear(el, look, "oops"); wake(); });
      el.addEventListener("pointermove", e => { if (!held || held.m !== m) return; const b = pit.getBoundingClientRect(); m.vx = (e.clientX - held.x) * .9; m.vy = (e.clientY - held.y) * .9; held.x = e.clientX; held.y = e.clientY; m.x = e.clientX - b.left; m.y = e.clientY - b.top; });
      const up = () => { if (held && held.m === m) { held = null; wear(el, look); wake(); } }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      el.addEventListener("click", e => { if (!e.detail) { m.vy = -22; m.vx = Math.random() * 10 - 5; wake(); } });
    }
  }
  let quiet = 0;
  function step() {
    let stir = 0;
    for (const m of all) if (!held || held.m !== m) { m.vy += .9; m.x += m.vx; m.y += m.vy; m.vx *= .985; }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = a.r + b.r - d;
        if (over <= 0) continue;
        const nx = dx / d, ny = dy / d, push = over * .5; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = v * .62; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; }
      }
      for (const m of all) { if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx) * .4; } if (m.x > w - m.r) { m.x = w - m.r; m.vx = -Math.abs(m.vx) * .4; } if (m.y > h - m.r) { m.y = h - m.r; m.vy *= -.25; m.vx *= .9; if (Math.abs(m.vy) < 1) m.vy = 0; } }
    }
    for (const m of all) { m.a += (Math.max(-28, Math.min(28, m.vx * 3)) - m.a) * .12; stir = Math.max(stir, Math.hypot(m.x - (m.px ?? 1e4), m.y - (m.py ?? 1e4))); m.px = m.x; m.py = m.y; m.el.style.transform = `translate(${m.x - m.r * 1.15}px, ${m.y - m.r * 1.25}px) rotate(${m.a}deg)`; }
    // Once nobody has moved for a while there is nothing to draw.
    quiet = stir < .35 && !held ? quiet + 1 : 0;
    running = seen && quiet < 40; if (running) requestAnimationFrame(step); else quiet = 0;
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) return; if (!all.length) { w = pit.clientWidth; h = pit.clientHeight; fill(); if (still.matches) { seen = false; for (let i = 0; i < 500; i++) step(); seen = true; return; } } wake(); }, { threshold: .15 }).observe(f);
  addEventListener("resize", size);
  return f;
}

/** One very large sleeper. It wakes when the pointer moves too much. */
function giant() {
  const f = make("giant asleep", `<h2 class="say"></h2><button type="button" class="head" aria-label="Nib, very large and asleep. Press its nose"></button><i class="z" style="--n:0" aria-hidden="true">z</i><i class="z" style="--n:1" aria-hidden="true">z</i><i class="z" style="--n:2" aria-hidden="true">z</i>`);
  const head = f.querySelector(".head"), say = f.querySelector(".say"), hush = "Shhh. Close the tab quietly."; let noise = 0, state = "", last = null, calm;
  const be = (s, words) => { if (s === state) return; state = s; wear(head, PRESETS[0], s); say.textContent = words; f.classList.toggle("asleep", s === "sleep"); lookAround(); };
  const settle = () => { clearTimeout(calm); calm = setTimeout(() => { noise = 0; be("sleep", hush); }, 3200); };
  f.addEventListener("pointermove", e => { if (last) noise += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; if (state === "sleep" && noise > 2600) be("idle", "I can hear you."); settle(); });
  head.addEventListener("click", () => { be("oops", "Not the nose!"); settle(); });
  be("sleep", hush);
  return f;
}
window.Nib.footers = { night, pile, giant };
})();

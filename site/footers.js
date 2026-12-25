// Three ways to say good night. The page uses "night"; footers.html shows them side by side.
(() => {
const { PRESETS, INK, monster, wear, surprise, still, lookAround } = window.Nib;
const links = `<nav aria-label="Footer"><a href="index.html#try">Try me</a><a href="index.html#day">My day</a><a href="index.html#tricks">Tricks</a><a href="index.html#get">Get Nib</a></nav>`;
const legal = `<small>Nib is an independent app that runs Claude Code. It is not made or endorsed by Anthropic or Apple. Character shapes, colours and moods are our own.</small>`;
const make = (cls, html) => { const f = document.createElement("footer"); f.className = `foot ${cls}`; f.innerHTML = html; return f; };

/** Pairs of eyes in a dark room, and a cord for the lamp. */
function night() {
  const f = make("night", `<h2><span class="say">Good night.</span></h2><div class="base">${links}${legal}</div><button type="button" class="cord" aria-pressed="false" aria-label="Lamp"><b></b><span>pull me</span></button><div class="crowd" aria-hidden="true"></div>`);
  const crowd = f.querySelector(".crowd"), cord = f.querySelector(".cord"), say = f.querySelector(".say"), tag = cord.querySelector("span");
  const cast = [];
  for (let row = 0; row < 3; row++) for (let i = 0, n = 6 + row; i < n; i++) {
    const el = document.createElement("div"), wide = 17 - row * 1.500;
    el.style.cssText = `--x:${(i + .5 + (row % 2 ? .3 : -.05)) / n * 100}%;--b:${17 - row * 11}vh;--w:clamp(96px, ${wide}vw, 260px);--n:${i * 2 + row}`;
    const k = row * 6 + i, look = k < 6 ? PRESETS[(k * 5) % 6] : surprise();
    cast.push({ el, look, deep: (k * 7) % 5 === 0 }); crowd.append(el);
  }
  const dress = lit => cast.forEach((c, i) => wear(c.el, c.look, lit ? (i % 4 === 1 ? "oops" : i % 4 === 3 ? "ask" : "idle") : c.deep ? "sleep" : "idle"));
  let lit = false, off;
  function lamp(on) {
    lit = on; f.classList.toggle("lit", on); cord.setAttribute("aria-pressed", on); dress(on); lookAround();
    say.textContent = on ? "Hey! We were asleep." : "Good night."; tag.textContent = on ? "sorry" : "pull me";
    f.dispatchEvent(new CustomEvent("lamp", { bubbles: true, detail: on }));
    clearTimeout(off);
  }
  // The cord hangs on a spring and swings.
  let y = 0, vy = 0, hold = null, running = false, moved = 0;
  const draw = () => { cord.style.transform = `translateY(${y}px)`; };
  function swing() { if (hold !== null) { running = false; return; } vy += -y * .16; vy *= .82; y += vy; draw(); if (Math.abs(y) + Math.abs(vy) > .2) requestAnimationFrame(swing); else { y = 0; draw(); running = false; } }
  const go = () => { if (!running) { running = true; requestAnimationFrame(swing); } };
  cord.addEventListener("pointerdown", e => { hold = e.clientY - y; moved = 0; cord.setPointerCapture(e.pointerId); });
  cord.addEventListener("pointermove", e => { if (hold === null) return; moved = Math.max(moved, Math.abs(e.clientY - hold - y)); y = Math.max(-10, Math.min(120, (e.clientY - hold) * .7)); draw(); });
  const drop = () => { if (hold === null) return; hold = null; if (y > 34) { cord.dataset.pulled = 1; lamp(!lit); } go(); };
  cord.addEventListener("pointerup", drop); cord.addEventListener("pointercancel", drop);
  cord.addEventListener("click", () => { if (cord.dataset.pulled) { delete cord.dataset.pulled; return; } lamp(!lit); if (!still.matches) { vy = 9; go(); } });
  lamp(false);
  return f;
}

/** Everyone falls in and piles up. Any of them can be thrown. */
function pile() {
  const f = make("pile", `<h2>Everybody out!</h2><div class="base">${links}${legal}</div><div class="pit"></div>`);
  const pit = f.querySelector(".pit"); let all = [], w = 0, h = 0, on = false, held = null;
  const size = () => { w = pit.clientWidth; h = pit.clientHeight; };
  function fill() {
    size(); const n = w < 600 ? 14 : 26;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("button"), r = (w < 600 ? 34 : 54) * (.75 + Math.random() * .6), look = i < 6 ? PRESETS[i] : surprise();
      el.type = "button"; el.tabIndex = i < 6 ? 0 : -1; el.setAttribute("aria-label", i < 6 ? `${PRESETS[i].name}. Press to make it jump` : "A monster"); el.style.width = el.style.height = `${r * 2.300}px`; el.innerHTML = monster(look, "idle"); pit.append(el);
      const m = { el, r, x: r + Math.random() * (w - 2 * r), y: -r - i * 90, vx: Math.random() * 4 - 2, vy: 0, a: 0 }; all.push(m);
      el.addEventListener("pointerdown", e => { held = { m, dx: e.offsetX, x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); wear(el, look, "oops"); });
      el.addEventListener("pointermove", e => { if (!held || held.m !== m) return; const b = pit.getBoundingClientRect(); m.vx = (e.clientX - held.x) * .9; m.vy = (e.clientY - held.y) * .9; held.x = e.clientX; held.y = e.clientY; m.x = e.clientX - b.left; m.y = e.clientY - b.top; });
      const up = () => { if (held && held.m === m) { held = null; wear(el, look, "idle"); } }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
      el.addEventListener("click", e => { if (!e.detail) { m.vy = -22; m.vx = Math.random() * 10 - 5; } });
    }
  }
  function step() {
    for (const m of all) if (!held || held.m !== m) { m.vy += .9; m.x += m.vx; m.y += m.vy; m.vx *= .992; }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = a.r + b.r - d;
        if (over <= 0) continue;
        const nx = dx / d, ny = dy / d, push = over * .5; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = v * .62; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; }
      }
      for (const m of all) { if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx) * .4; } if (m.x > w - m.r) { m.x = w - m.r; m.vx = -Math.abs(m.vx) * .4; } if (m.y > h - m.r) { m.y = h - m.r; m.vy *= -.25; m.vx *= .9; if (Math.abs(m.vy) < 1) m.vy = 0; } }
    }
    for (const m of all) { m.a += (Math.max(-28, Math.min(28, m.vx * 3)) - m.a) * .12; m.el.style.transform = `translate(${m.x - m.r * 1.150}px, ${m.y - m.r * 1.250}px) rotate(${m.a}deg)`; }
    if (on) requestAnimationFrame(step);
  }
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { if (!all.length) fill(); if (still.matches) { on = false; for (let i = 0; i < 500; i++) step(); } else requestAnimationFrame(step); } }, { threshold: .15 }).observe(f);
  addEventListener("resize", size);
  return f;
}

/** One very large sleeper. It wakes when the pointer moves too much. */
function giant() {
  const f = make("giant asleep", `<h2 class="say">Shhh. Close the tab quietly.</h2><div class="base">${links}${legal}</div><div class="head" role="img" aria-label="Nib, very large and asleep"></div><i class="z" style="--n:0" aria-hidden="true">z</i><i class="z" style="--n:1" aria-hidden="true">z</i><i class="z" style="--n:2" aria-hidden="true">z</i>`);
  const head = f.querySelector(".head"), say = f.querySelector(".say"); let noise = 0, state = "sleep", last = null, calm;
  const be = (s, words) => { if (s === state && head.dataset.worn) return; state = s; wear(head, PRESETS[0], s); say.textContent = words; f.classList.toggle("asleep", s === "sleep"); lookAround(); };
  const settle = () => { clearTimeout(calm); calm = setTimeout(() => { noise = 0; be("sleep", "Shhh. Close the tab quietly."); }, 3200); };
  f.addEventListener("pointermove", e => { if (last) noise += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; if (state === "sleep" && noise > 2600) be("idle", "I can hear you."); settle(); });
  head.addEventListener("click", () => { be("oops", "Not the nose!"); settle(); });
  be("sleep", "Shhh. Close the tab quietly.");
  return f;
}
window.Nib.footers = { night, pile, giant };
})();

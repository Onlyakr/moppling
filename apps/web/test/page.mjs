// Opens the built site in Chrome and checks what a visitor can see and do: `pnpm build && pnpm test`.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4", ".woff2": "font/woff2" };
const PAGES = ["/", "/download", "/privacy", "/no-such-page"];
const SIZES = [[1440, 900], [1280, 620], [820, 1180], [390, 844], [360, 640], [844, 390]];
/** What the first page may weigh before anybody scrolls, and how slow it may be on this Mac. */
const BYTES_MAX = 450_000;
const PAINT_MAX_MS = 1500;

const server = createServer((ask, answer) => {
  let file = join(DIST, decodeURIComponent(new URL(ask.url, "http://x").pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = existsSync(file);
  const body = readFileSync(found ? file : join(DIST, "404.html"));
  const type = { "content-type": found ? (TYPES[extname(file)] ?? "application/octet-stream") : "text/html", "accept-ranges": "bytes" };
  const range = /bytes=(\d+)-(\d*)/.exec(ask.headers.range ?? "");
  if (!range) return answer.writeHead(found ? 200 : 404, type).end(body);
  const [from, to] = [Number(range[1]), range[2] ? Number(range[2]) : body.length - 1];
  answer.writeHead(206, { ...type, "content-range": `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: "chrome", headless: true });

let failed = 0;
const check = (what, good, saw = "") => { if (!good) { failed++; console.error("FAIL", what, saw); } };
async function visit(path, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.on("pageerror", (e) => check(`${path} has no script errors`, false, e.message));
  page.on("request", (r) => check(`${path} asks nobody else`, r.url().startsWith(base) || r.url().startsWith("data:"), r.url()));
  await page.goto(base + path);
  return page;
}
const inNotch = (p) => p.evaluate(() => { const w = document.querySelector("#notch .who"); return w.style.visibility === "hidden" ? "" : w.querySelector("path").getAttribute("fill"); });
const isOpen = (p) => p.evaluate(() => document.querySelector("#notch").classList.contains("open"));
const place = (p) => p.evaluate(() => document.querySelector("#notch .where").textContent);
const toEnd = (p) => p.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" }));
const face = (p, who) => p.evaluate((q) => document.querySelector(`${q} svg`).classList[1], who);

const tests = {
  async accessibility() {
    for (const path of PAGES) {
      const p = await visit(path);
      await p.waitForTimeout(1800);
      await p.evaluate(AXE);
      const stops = await p.evaluate(() => [...document.querySelectorAll("main > section, footer.end")].reduce((o, s) => [...o, o.at(-1) + s.offsetHeight], [0]));
      for (const y of [...stops, "menu"]) {
        if (y === "menu") await p.click(".ears"); else await p.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
        await p.waitForTimeout(400);
        const { violations } = await p.evaluate(() => axe.run());
        check(`${path} at ${y} passes axe`, !violations.length, violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`).join("; "));
      }
    }
  },
  async speed() {
    const p = await visit("/");
    await p.waitForTimeout(1500);
    const { bytes, paint, shift } = await p.evaluate(() => new Promise((done) => {
      let shift = 0, paint = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) shift += e.value; })).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => { paint = l.getEntries().at(-1).startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => done({ shift, paint, bytes: performance.getEntriesByType("resource").reduce((n, r) => n + r.encodedBodySize, 0) }), 300);
    }));
    check("the first page is light", bytes < BYTES_MAX, bytes);
    check("the first page paints fast", paint > 0 && paint < PAINT_MAX_MS, paint);
    check("nothing jumps while it loads", shift < 0.02, shift);
  },
  async sizes() {
    await Promise.all(SIZES.map(async ([width, height]) => {
      const p = await visit("/", { viewport: { width, height } });
      const missed = await p.evaluate(async () => {
        const words = [...document.querySelectorAll("h1, h2, .stage p, .face-name")], seen = new Set();
        const sections = [...document.querySelectorAll("main > section, footer.end")];
        for (let y = 0; y < document.documentElement.scrollHeight; y += 50) {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise(requestAnimationFrame);
          for (const w of words) {
            const r = w.getBoundingClientRect();
            const over = sections.filter((s) => s.getBoundingClientRect().top <= r.bottom - 2).at(-1);
            if (r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth + 1 && over?.contains(w)) seen.add(w);
          }
        }
        return words.filter((w) => !seen.has(w)).map((w) => w.textContent);
      });
      check(`everything can be read at ${width}x${height}`, !missed.length, missed);
      check(`nothing sticks out at ${width}x${height}`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }));
  },
  async notch() {
    const p = await visit("/");
    await p.waitForTimeout(2000);
    check("Nib moves in", (await inNotch(p)) === "#ff5a36");
    await p.click(".seat[data-name=Rex]");
    await p.waitForTimeout(1300);
    check("another one takes the place", (await inNotch(p)) === "#ffc93c" && (await p.evaluate(() => document.querySelectorAll(".seat.away").length)) === 1);
    await p.mouse.move(700, 600);
    await p.mouse.wheel(0, 200);
    await p.waitForTimeout(600);
    check("the bar goes into the notch", await p.evaluate(() => [...document.querySelectorAll("#notch .side")].every((s) => s.inert)));
    for (const [id, name] of [["music", "Music"], ["faces", "Faces"], ["shortcut", "Shortcut"], ["jobs", "Three jobs"]]) {
      await p.mouse.move(720, 10);
      await p.waitForTimeout(350);
      await p.mouse.click(720, 10);
      check("a click leaves open what the mouse opened", await isOpen(p));
      await p.click(`[data-id=${id}]`);
      await p.waitForFunction((n) => document.querySelector("#notch .where").textContent === n, name, { timeout: 4000 }).catch(() => {});
      await p.waitForTimeout(700);
      const top = await p.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
      check(`the notch leads to ${name}`, (await place(p)) === name && Math.abs(top) <= 3, [await place(p), top]);
    }
  },
  async keyboard() {
    const p = await visit("/#asks");
    await p.waitForTimeout(600);
    check("a link to a part lands there", (await place(p)) === "It asks");
    await toEnd(p);
    await p.waitForTimeout(300);
    await p.evaluate(() => { location.hash = "#faces"; });
    await p.waitForTimeout(900);
    check("so does an address typed later", (await place(p)) === "Faces" && (await p.evaluate(() => Math.abs(document.getElementById("faces").getBoundingClientRect().top))) <= 3);
    await p.focus(".ears");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(300);
    await p.keyboard.press("Tab");
    check("the menu opens and takes the keyboard", (await isOpen(p)) && (await p.evaluate(() => document.activeElement.dataset.id)) === "jobs");
    await p.keyboard.press("Escape");
    check("Escape closes it", !(await isOpen(p)) && (await p.evaluate(() => document.activeElement.className)) === "ears");
    await p.focus(".face-name");
    for (const key of [...Array(11).fill("Tab"), ...Array(11).fill("Shift+Tab")]) {
      await p.keyboard.press(key);
      await p.waitForTimeout(90);
      const covered = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e.closest(".faces, .stage") && !e.contains(h) ? e.getAttribute("aria-label") ?? e.textContent : ""; });
      check("what has the keyboard is in view", !covered, covered);
    }
  },
  async rings() {
    await Promise.all(PAGES.flatMap((path) => [1440, 390].map(async (width) => {
      const p = await visit(path, { viewport: { width, height: 900 }, reducedMotion: "reduce" });
      await p.waitForTimeout(600);
      for (const menu of [false, true]) {
        if (menu) { await p.click(".ears"); await p.waitForTimeout(400); }
        for (const link of await p.locator(menu ? "#menu .get" : ".get:not(#menu .get), .skip").all()) {
          if (!(await link.isVisible())) continue;
          // A key first, so that the browser shows the ring.
          await p.keyboard.press("Shift");
          await link.focus();
          await p.waitForTimeout(250);
          const r = await link.boundingBox();
          const clip = { x: Math.max(0, r.x - 7), y: Math.max(0, r.y - 7), width: r.width + 14, height: r.height + 14 };
          // Three each, because two pictures of the same thing are not always equal.
          const shots = async () => [await p.screenshot({ clip }), await p.screenshot({ clip }), await p.screenshot({ clip })];
          const ring = await shots();
          await link.evaluate((e) => { e.style.outline = "none"; });
          const bare = await shots();
          check(`${path} at ${width} shows the ring of "${await link.textContent()}"${menu ? " in the menu" : ""}`, !ring.some((a) => bare.some((b) => a.equals(b))));
        }
      }
    })));
  },
  async films() {
    const p = await visit("/#jobs");
    await p.waitForTimeout(1500);
    const playing = () => p.evaluate(() => [...document.querySelectorAll("video")].findIndex((v) => !v.paused));
    check("the first film plays", (await playing()) === 0);
    await p.focus("#tab-focus");
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(600);
    check("an arrow key picks the next", (await playing()) === 1);
    await p.click(".ears");
    await p.waitForTimeout(400);
    await p.click("#menu .motion");
    await p.waitForTimeout(200);
    check("one button stops them all", (await playing()) === -1);
    const quiet = await visit("/#jobs", { reducedMotion: "reduce" });
    await quiet.waitForTimeout(1200);
    check("Reduce Motion plays nothing", await quiet.evaluate(() => [...document.querySelectorAll("video")].every((v) => v.paused)));
  },
  async end() {
    const p = await visit("/");
    await toEnd(p);
    await p.waitForTimeout(1200);
    await p.mouse.click(720, 780);
    await p.waitForTimeout(120);
    check("a poke makes it glad", (await face(p, ".giant")) === "done");
    for (let i = 0; i < 7; i++) { await p.waitForTimeout(220); await p.mouse.click(720, 780); }
    await p.waitForTimeout(120);
    check("pestering makes it cross", (await face(p, ".giant")) === "oops");
    check("all friends came", await p.evaluate(() => !document.querySelector(".friend.hidden")));
    await p.waitForTimeout(9500);
    check("they fall asleep", (await face(p, ".giant")) === "sleep");
  },
};
const run = (name) => tests[name]().catch((e) => check(name, false, e.message.split("\n")[0]));
// Alone, or it would time the other tests as well.
await run("speed");
await Promise.all(Object.keys(tests).filter((name) => name !== "speed").map(run));
await browser.close();
server.close();
if (failed) process.exit(1);
console.log("ok: page");

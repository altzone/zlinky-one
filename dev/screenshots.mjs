// README screenshots, taken from the local preview (dev/preview.html) with a
// headless Chrome driven over the DevTools protocol — no dependency.
//
//   python dev/serve.py            (serves the repository on :8765)
//   node dev/screenshots.mjs       (writes docs/screenshots/*.png)
//
// CHROME=<path to chrome or edge> overrides the browser, PREVIEW=<url> the page,
// OUT=<folder> the destination; a JSON list of [name, query, tag, width] as the
// first argument replaces the README set (to look at another scene).
// The preview replays an anonymised snapshot: no meter identifier is drawn.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.env.OUT || join(root, "docs", "screenshots");
const PREVIEW = process.env.PREVIEW || "http://localhost:8765/dev/preview.html";
const CHROME = process.env.CHROME || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => existsSync(p));
if (!CHROME) throw new Error("No Chrome or Edge found: set CHROME=<path>");

// file name, preview query, element to frame, page width
const SHOTS = [
  ["apercu", "card=hero&theme=dark&scene=tempo&w=1120", "zlinky-hero-card", 1168],
  ["apercu-clair", "card=hero&theme=light&scene=tempo&w=1120", "zlinky-hero-card", 1168],
  ["apercu-jour-rouge", "card=hero&theme=dark&scene=rouge&w=1120", "zlinky-hero-card", 1168],
  ["apercu-mobile", "card=hero&theme=dark&scene=tempo&w=380", "zlinky-hero-card", 428],
  ["a-retenir", "card=insights&theme=dark&scene=tempo&w=1120", "zlinky-insights-card", 1168],
  ["puissance", "card=power&theme=dark&scene=tempo&w=1120", "zlinky-power-card", 1168],
  ["energie", "card=energy&theme=dark&scene=tempo&w=1120", "zlinky-energy-card", 1168],
  ["comparateur", "card=compare&theme=dark&scene=tempo&w=1120", "zlinky-compare-card", 1168],
  ["compteur", "card=meter&theme=dark&scene=rouge&w=1120", "zlinky-meter-card", 1168],
  ["phases", "card=phases&theme=dark&scene=tri-conso&w=1120", "zlinky-phases-card", 1168],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "zlinky-shots-"));
const PORT = 9333;
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--disable-gpu", "about:blank",
], { stdio: "ignore" });

async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch (err) { /* not listening yet */ }
    await sleep(200);
  }
  throw new Error("Chrome did not open its debugging port");
}

try {
  const ws = new WebSocket(await target());
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(++id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

  mkdirSync(out, { recursive: true });
  await send("Page.enable");
  for (const [name, query, tag, width] of process.argv[2] ? JSON.parse(process.argv[2]) : SHOTS) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 1400, deviceScaleFactor: 2, mobile: false });
    await send("Page.navigate", { url: `${PREVIEW}?${query}` });
    // the page is a module graph: wait until the card element is really there
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      await sleep(250);
      try { ready = await evaluate(`!!(document.querySelector(${JSON.stringify(tag)}) || {}).shadowRoot && location.search.includes(${JSON.stringify(query)})`); }
      catch (err) { /* navigation still in progress */ }
    }
    if (!ready) throw new Error(`${name}: <${tag}> never appeared`);
    // let the card fetch its history and statistics, then settle
    // the preview's own width label is not part of the card
    await evaluate(`document.querySelectorAll(".col h2").forEach((h) => { h.style.display = "none"; })`);
    await evaluate(`(async () => { const el = document.querySelector(${JSON.stringify(tag)}); if (!el) return false;
      if (typeof el._load === "function") { el._loadedAt = 0; await el._load(); } await new Promise((r) => setTimeout(r, 1200)); return true; })()`);
    const box = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(tag)}); if (!el) return null;
      const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; })()`);
    if (!box || !(box.h > 40)) throw new Error(`${name}: <${tag}> was not drawn`);
    const pad = 12;
    const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.w + 2 * pad, height: box.h + 2 * pad, scale: 1 };
    const shot = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
    writeFileSync(join(out, `${name}.png`), Buffer.from(shot.data, "base64"));
    console.log(`${name}.png  ${Math.round(box.w)} x ${Math.round(box.h)}`);
  }
  ws.close();
} finally {
  chrome.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch (err) { /* Chrome may still hold a file */ }
}

#!/usr/bin/env node
/*
  Renders the New Year video scene (scene.html) frame by frame in headless Chromium
  and pipes the frames to ffmpeg. The video is silent: it has no audio track.

    node render.js video  <width> <height> <master.mp4>
    node render.js stills <width> <height> <outdir> <t1,t2,...>
    node render.js poster <width> <height> <name> <out.png|.jpg>    (a poster from POSTERS in scene.js)

  Needs Playwright (with Chromium) and ffmpeg. See README.md in this folder.
*/
const { chromium } = require("playwright");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

// Served from tools/, so the scene can use the Christmas video's fonts (../christmas-video/fonts).
const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2" };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const file = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function openScene(browser, port, w, h, extra = "") {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("scene error:", e.message); process.exit(1); });
  await page.goto(`http://127.0.0.1:${port}/newyear-video/scene.html?w=${w}&h=${h}${extra}`);
  await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 30000 });
  return page;
}

async function grab(page, t) {
  await page.evaluate((t) => window.drawFrame(t), t);
  return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: page.viewportSize().width, height: page.viewportSize().height } });
}

async function main() {
  const [mode, ws, hs, a3, a4] = process.argv.slice(2);
  const w = +ws, h = +hs;
  const server = await serve();
  const port = server.address().port;
  const browser = await chromium.launch();
  try {
    if (mode === "stills") {
      const page = await openScene(browser, port, w, h);
      fs.mkdirSync(a3, { recursive: true });
      for (const t of a4.split(",").map(Number)) {
        const png = await grab(page, t);
        const out = path.join(a3, `still-${w}x${h}-${t.toFixed(2).padStart(6, "0")}.png`);
        fs.writeFileSync(out, png);
        console.log(out);
      }
      return;
    }
    if (mode === "poster") {
      const page = await openScene(browser, port, w, h, `&poster=${encodeURIComponent(a3)}`);
      const t = await page.evaluate(() => window.SCENE.posterT);
      await page.evaluate((t) => window.drawFrame(t), t);
      const jpg = /\.jpe?g$/i.test(a4);
      const clip = { x: 0, y: 0, width: w, height: h };
      fs.mkdirSync(path.dirname(path.resolve(a4)), { recursive: true });
      fs.writeFileSync(a4, await page.screenshot(jpg ? { type: "jpeg", quality: 92, clip } : { type: "png", clip }));
      console.log(a4);
      return;
    }
    if (mode !== "video") throw new Error("mode must be 'video', 'stills' or 'poster'");

    const workers = Math.max(1, Math.min(4, require("node:os").cpus().length - 1));
    const pages = await Promise.all(Array.from({ length: workers }, () => openScene(browser, port, w, h)));
    const { frames, FPS } = await pages[0].evaluate(() => window.SCENE);

    const ff = spawn("ffmpeg", [
      "-hide_banner", "-loglevel", "error", "-y",
      "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
      // a near-lossless, silent master; build.sh makes the files people share from it
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", "-an",
      a3,
    ], { stdio: ["pipe", "inherit", "inherit"] });
    const ffDone = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg exited " + c)))));

    // Workers draw frames out of order; frames are written to ffmpeg strictly in order.
    const ready = new Map();
    let next = 0, written = 0, wake = null;
    const started = Date.now();
    const writer = (async () => {
      while (written < frames) {
        if (!ready.has(written)) { await new Promise((r) => (wake = r)); continue; }
        const buf = ready.get(written);
        ready.delete(written);
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
        written++;
        if (written % 150 === 0 || written === frames) {
          const s = (Date.now() - started) / 1000;
          console.log(`  ${written}/${frames} frames  (${s.toFixed(0)} s, ${(written / s).toFixed(1)} fps)`);
        }
      }
      ff.stdin.end();
    })();
    await Promise.all(pages.map(async (page) => {
      while (next < frames) {
        if (ready.size > 48) { await new Promise((r) => setTimeout(r, 20)); continue; }
        const i = next++;
        ready.set(i, await grab(page, i / FPS));
        if (wake) { const wk = wake; wake = null; wk(); }
      }
    }));
    await writer;
    await ffDone;
    console.log("wrote", a3);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

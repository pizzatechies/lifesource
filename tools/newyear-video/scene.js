/* ==========================================================================
   Life Source Church Kenya — New Year 2027 video scene
   --------------------------------------------------------------------------
   drawFrame(t) paints the frame at t seconds. Every frame is a pure function of t
   (no state carried between frames), so render.js can draw frames in any order and
   in several browser tabs at once.

   The video is silent. Its pacing and every firework come from show.json, on a steady
   beat, so the words change and the fireworks burst in an even rhythm.
   The words are in WORDS below.
   ========================================================================== */
(async () => {
  "use strict";

  const params = new URLSearchParams(location.search);
  const W = +params.get("w") || 1920;
  const H = +params.get("h") || 1080;
  const VERTICAL = H > W;
  const POSTER = params.get("poster");      // a still poster instead of the video's words (see POSTERS below)
  const u = Math.min(W, H) / 1080;          // layout unit: 1 px at 1080p
  const TAU = Math.PI * 2;

  // ---- Timing (from show.json) -----------------------------------------------------------
  const SHOW = await (await fetch("show.json")).json();
  const BEAT = 60 / SHOW.bpm, BAR = 4 * BEAT;
  const DURATION = SHOW.duration, FPS = 30;
  const B = (bar, beat = 0) => SHOW.lead + (bar - 1) * BAR + beat * BEAT;   // time of a bar (1-based) and beat
  const SEC = SHOW.sections;

  // ---- Words ----------------------------------------------------------------------------
  const WORDS = {
    church: "Life Source Church Kenya",
    thanks: "Thank You, Lord, for 2026",
    thanks2: "for Your faithfulness every step of the way",
    verse: "“Those who hope in the LORD will renew their strength. They will soar on wings like eagles.”",
    verseRef: "Isaiah 40:31 (NIV)",
    countdown: "Counting down to 2027",
    happy: VERTICAL ? "Happy\nNew Year" : "Happy New Year",
    year: "2027",
    swahili: "Heri ya Mwaka Mpya",
    withLove: "With love from",
    pastors: VERTICAL ? "Rev. Sospeter\n& Millicent Kaunda" : "Rev. Sospeter & Millicent Kaunda",
    family: "and the Life Source Church family",
    blessing: "May God lift you higher in 2027",
    themeIntro: "Our theme for the year",
    themeYear: "2027",
    theme: VERTICAL ? "The Year\nof Elevation" : "The Year of Elevation",
    sunday: VERTICAL ? "Life Source Church\nJoin us every Sunday at 9:30 am" : "Life Source Church  ·  Join us every Sunday at 9:30 am",
    url: "lifesourcechurch254.co.ke",
    // the thumbnail of the sermon video (poster "thumbnail")
    sermonEyebrow: "New Year Sermon",
    sermonTitle: "The Year of Elevation",
    sermonPreacher: "with Rev. Millicent Kaunda",
  };

  // ---- Helpers ----------------------------------------------------------------------------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeIn = (x) => Math.pow(clamp(x), 3);
  const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hash = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  function rng(seed) {                       // mulberry32: the same "random" scene every render
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  const GOLD = "#e8c552", GOLD_SOFT = "#f3d98a", CREAM = "#fbf7ec", CREAM_SOFT = "#ece4cf";

  // ---- Layout -----------------------------------------------------------------------------
  const L = VERTICAL ? {
    textY: 0.52 * H, endY: 0.53 * H, maxW: 0.88 * W, ts: 1.16,
    far: 0.8 * H, mid: 0.85 * H, near: 0.925 * H,
    city: [0.04 * W, 0.96 * W], cityH: 1.2,
    acacias: [[0.05 * W, 230], [0.95 * W, 150]],
  } : {
    textY: 0.46 * H, endY: 0.45 * H, maxW: 0.66 * W, ts: 1,
    far: 0.78 * H, mid: 0.835 * H, near: 0.925 * H,
    city: [0.25 * W, 0.84 * W], cityH: 1,
    acacias: [[0.045 * W, 260], [0.15 * W, 115], [0.94 * W, 190]],
  };
  // Firework positions in show.json are for the widescreen frame; the upright frame keeps them in its sky.
  function fwXY(x, y, far) {
    if (!VERTICAL) return [x * W, y * H];
    return [W * (0.5 + (x - 0.5) * 0.92), H * (far ? 0.12 + y * 0.92 : 0.05 + y * 0.55)];
  }

  const canvas = document.getElementById("c");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  // ---- Camera: a slow push-in on the land -------------------------------------------------
  const PIVOT_Y = 0.86 * H;
  function applyCam(t, depth) {
    const z = 1 + 0.05 * easeInOut(t / DURATION) * depth;
    ctx.translate(W / 2, PIVOT_Y);
    ctx.scale(z, z);
    ctx.translate(-W / 2, -PIVOT_Y);
  }

  // ---- Sky ---------------------------------------------------------------------------------
  const CITY_X = (L.city[0] + L.city[1]) / 2;
  const sky = makeCanvas(W, H);
  {
    const g = sky.getContext("2d");
    const lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "#02020d");
    lg.addColorStop(0.35, "#05062a");
    lg.addColorStop(0.62, "#0d0c47");
    lg.addColorStop(0.8, "#1b1463");
    lg.addColorStop(1, "#28196c");
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    const r = rng(11);
    const tints = ["96,64,210", "40,50,170", "140,86,190"];
    for (let i = 0; i < 10; i++) {
      const x = r() * W, y = r() * H * 0.62, rad = (0.22 + r() * 0.3) * Math.max(W, H);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, `rgba(${tints[i % 3]},${0.04 + r() * 0.05})`);
      rg.addColorStop(1, `rgba(${tints[i % 3]},0)`);
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);
    }
    // the city's warm glow on the horizon
    g.save();
    g.translate(CITY_X, L.mid);
    g.scale(2.4, 1);
    const hg = g.createRadialGradient(0, 0, 0, 0, 0, 0.3 * Math.max(W, H));
    hg.addColorStop(0, "rgba(255,160,100,0.2)");
    hg.addColorStop(0.45, "rgba(210,110,150,0.07)");
    hg.addColorStop(1, "rgba(210,110,150,0)");
    g.fillStyle = hg;
    g.fillRect(-W, -H, 2 * W, 2 * H);
    g.restore();
  }

  // ---- Stars -------------------------------------------------------------------------------
  const STARS = [];
  {
    const r = rng(23);
    const n = Math.round(420 * (W * H) / (1920 * 1080));
    for (let i = 0; i < n; i++) {
      const y = Math.pow(r(), 1.4) * 0.8 * H - 0.03 * H;
      const big = r() < 0.03;
      STARS.push({
        x: r() * W, y,
        r: (big ? 1.4 + r() * 1.0 : 0.45 + Math.pow(r(), 2) * 1.1) * u,
        a: (big ? 0.8 : 0.3 + r() * 0.55) * clamp((0.75 * H - y) / (0.25 * H)),
        f: 0.6 + r() * 2.4, ph: r() * TAU, big,
        col: r() < 0.2 ? "#fff1cf" : r() < 0.5 ? "#dfe4ff" : "#ffffff",
      });
    }
  }

  function glowSprite(size, stops) {
    const c = makeCanvas(size, size), g = c.getContext("2d");
    const rg = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [o, col] of stops) rg.addColorStop(o, col);
    g.fillStyle = rg;
    g.fillRect(0, 0, size, size);
    return c;
  }
  const DOT = glowSprite(64, [[0, "rgba(255,246,214,1)"], [0.18, "rgba(255,226,150,0.65)"], [0.5, "rgba(240,190,90,0.16)"], [1, "rgba(240,190,90,0)"]]);
  const GLINT = (() => {
    const s = 96, c = makeCanvas(s, s), g = c.getContext("2d");
    g.drawImage(glowSprite(s, [[0, "rgba(255,255,255,0.9)"], [0.2, "rgba(220,225,255,0.25)"], [1, "rgba(220,225,255,0)"]]), 0, 0);
    g.globalCompositeOperation = "lighter";
    for (const horiz of [true, false]) {
      const lg = horiz ? g.createLinearGradient(0, 0, s, 0) : g.createLinearGradient(0, 0, 0, s);
      lg.addColorStop(0, "rgba(255,255,255,0)");
      lg.addColorStop(0.5, "rgba(255,255,255,0.9)");
      lg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = lg;
      if (horiz) g.fillRect(0, s / 2 - 0.8, s, 1.6); else g.fillRect(s / 2 - 0.8, 0, 1.6, s);
    }
    return c;
  })();
  const LOGO_GLOW = glowSprite(Math.round(700 * u), [
    [0, "rgba(255,250,230,0.95)"], [0.06, "rgba(255,232,170,0.7)"], [0.16, "rgba(248,206,110,0.3)"],
    [0.36, "rgba(230,180,90,0.09)"], [0.7, "rgba(180,130,220,0.03)"], [1, "rgba(180,130,220,0)"],
  ]);

  function drawStars(t) {
    ctx.save();
    for (const s of STARS) {
      const tw = 0.62 + 0.38 * Math.sin(t * s.f + s.ph);
      const a = s.a * tw;
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
      if (s.big) {
        const g = s.r * 14 * (0.75 + 0.25 * tw);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * 0.7;
        ctx.drawImage(GLINT, s.x - g / 2, s.y - g / 2, g, g);
        ctx.globalCompositeOperation = "source-over";
      }
    }
    ctx.restore();
  }

  // ---- Land: hills, a city on the far hills, acacias in front ----------------------------
  function ridge(base, waves, seed) {
    const r = rng(seed);
    const ws = waves.map(([a, lam]) => ({ a: a * u, lam: lam * W, ph: r() * TAU }));
    return (x) => base - ws.reduce((s, w) => s + w.a * Math.sin((TAU * x) / w.lam + w.ph), 0);
  }
  const farY = ridge(L.far, [[18, 0.9], [10, 0.37], [4, 0.13]], 3);
  const midY = ridge(L.mid, [[10, 0.7], [5, 0.29], [2, 0.11]], 5);
  const nearY = ridge(L.near, [[14, 0.6], [7, 0.23]], 9);
  const COL = { far: "#140f48", city: "#120c45", mid: "#0b0831", near: "#04031a" };

  function hillLayer(fy, color, rim) {
    const c = makeCanvas(W, H), g = c.getContext("2d");
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 3) g.lineTo(x, fy(x));
    g.lineTo(W, H);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    // rim light along the ridge: warm near the city, cool further away
    const lg = g.createLinearGradient(0, 0, W, 0);
    const cx = CITY_X / W;
    lg.addColorStop(0, `rgba(150,130,255,${rim * 0.35})`);
    lg.addColorStop(clamp(cx - 0.3), `rgba(170,140,240,${rim * 0.5})`);
    lg.addColorStop(cx, `rgba(255,200,150,${rim})`);
    lg.addColorStop(clamp(cx + 0.3), `rgba(170,140,240,${rim * 0.5})`);
    lg.addColorStop(1, `rgba(150,130,255,${rim * 0.35})`);
    g.strokeStyle = lg;
    g.lineWidth = 1.6 * u;
    g.beginPath();
    for (let x = 0; x <= W; x += 3) x === 0 ? g.moveTo(x, fy(x)) : g.lineTo(x, fy(x));
    g.stroke();
    return c;
  }

  // a city skyline: towers in the middle, lit windows, red lights on the tallest
  const TWINKLE = [], BEACONS = [];
  function city(g) {
    const r = rng(77);
    const [x0, x1] = L.city;
    let x = x0;
    while (x < x1) {
      const wB = (22 + r() * 42) * u;
      const rel = (x - x0) / (x1 - x0);
      const bell = Math.exp(-Math.pow((rel - 0.55) / 0.3, 2));
      let hB = (14 + r() * 28 + bell * (24 + r() * 70)) * u * L.cityH;
      const tower = bell > 0.35 && r() < 0.2;
      if (tower) hB += (36 + r() * 36) * u * L.cityH;
      const gy = midY(x + wB / 2) + 10 * u;
      const top = gy - hB;
      g.fillStyle = COL.city;
      g.fillRect(x, top, wB, hB + 30 * u);
      if (tower) {
        g.fillRect(x + wB / 2 - 1.2 * u, top - 30 * u, 2.4 * u, 30 * u);
        BEACONS.push({ x: x + wB / 2, y: top - 30 * u, ph: r() * TAU });
      } else if (r() < 0.3) {
        g.fillRect(x + wB * 0.2, top - 7 * u, wB * 0.6, 7 * u);
      }
      const cols = Math.max(1, Math.floor((wB - 6 * u) / (7 * u)));
      const rows = Math.max(0, Math.floor((hB - 10 * u) / (9 * u)));
      for (let ci = 0; ci < cols; ci++) {
        for (let ri = 0; ri < rows; ri++) {
          if (r() > 0.24) continue;
          const wx = x + 4 * u + ci * 7 * u, wy = top + 6 * u + ri * 9 * u;
          const warm = r() < 0.75;
          g.fillStyle = warm ? `rgba(255,214,140,${0.22 + r() * 0.4})` : `rgba(200,225,255,${0.18 + r() * 0.3})`;
          g.fillRect(wx, wy, 3 * u, 4 * u);
          if (r() < 0.04) TWINKLE.push({ x: wx + 1.5 * u, y: wy + 2 * u, f: 0.25 + r() * 0.6, ph: r() * TAU });
        }
      }
      x += wB + (r() < 0.2 ? r() * 14 * u : 0);
    }
  }

  function acacia(g, x, groundY, h, seed, color) {
    const r = rng(seed);
    g.save();
    g.fillStyle = color;
    g.strokeStyle = color;
    g.lineCap = "round";
    const lean = (r() - 0.5) * 0.25 * h;
    const forkY = groundY - h * 0.42;
    g.lineWidth = h * 0.055;
    g.beginPath();
    g.moveTo(x, groundY + 4);
    g.quadraticCurveTo(x + lean * 0.3, groundY - h * 0.2, x + lean * 0.5, forkY);
    g.stroke();
    const canopyY = groundY - h * 0.78;
    const halfW = h * (0.95 + r() * 0.25);
    for (const e of [-0.7, -0.25, 0.2, 0.65]) {
      g.lineWidth = h * (0.028 + r() * 0.012);
      g.beginPath();
      g.moveTo(x + lean * 0.5, forkY);
      g.quadraticCurveTo(x + lean * 0.5 + e * halfW * 0.35, forkY - h * 0.2, x + lean * 0.5 + e * halfW, canopyY + h * 0.04);
      g.stroke();
    }
    const cx = x + lean * 0.5;
    for (let i = 0; i < 11; i++) {
      const px = cx + (i / 10 - 0.5) * 2 * halfW * 0.92;
      const edge = 1 - Math.pow(Math.abs(i / 10 - 0.5) * 2, 2);
      g.beginPath();
      g.ellipse(px, canopyY - h * 0.04 * edge - r() * h * 0.03, halfW * (0.16 + r() * 0.08), h * (0.07 + 0.05 * edge + r() * 0.02), 0, 0, TAU);
      g.fill();
    }
    g.beginPath();
    g.ellipse(cx, canopyY - h * 0.02, halfW, h * 0.07, 0, 0, TAU);
    g.fill();
    g.restore();
  }

  const FAR = hillLayer(farY, COL.far, 0.5);
  const MID = hillLayer(midY, COL.mid, 0.3);
  city(MID.getContext("2d"));
  const NEAR = hillLayer(nearY, COL.near, 0.18);
  L.acacias.forEach(([x, h], i) => acacia(NEAR.getContext("2d"), x, nearY(x) + 6 * u, h * u, 50 + i, COL.near));

  function drawCityLights(t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const w of TWINKLE) {
      const a = 0.5 + 0.5 * Math.sin(t * w.f + w.ph);
      ctx.globalAlpha = 0.5 * a;
      ctx.drawImage(DOT, w.x - 5 * u, w.y - 5 * u, 10 * u, 10 * u);
    }
    for (const b of BEACONS) {
      const on = Math.pow(Math.max(0, Math.sin(t * 2.6 + b.ph)), 6);
      ctx.globalAlpha = on;
      ctx.drawImage(FW.red.head, b.x - 7 * u, b.y - 7 * u, 14 * u, 14 * u);
    }
    ctx.restore();
  }

  // ---- Fireworks --------------------------------------------------------------------------
  // Each burst is computed from its own seed and the time since it burst: no frame depends on the last.
  const PAL = {
    gold: ["255,246,214", "255,190,70"], white: ["255,255,255", "205,220,255"],
    magenta: ["255,226,246", "255,70,185"], cyan: ["226,252,255", "60,205,255"],
    green: ["232,255,226", "90,235,120"], red: ["255,228,218", "255,80,60"],
    purple: ["240,232,255", "150,110,255"], orange: ["255,238,210", "255,145,45"],
  };
  const FW = {};
  for (const [name, [core, mid]] of Object.entries(PAL)) {
    FW[name] = {
      stroke: `rgb(${mid})`,
      head: glowSprite(48, [[0, `rgba(${core},1)`], [0.14, `rgba(${core},0.9)`], [0.3, `rgba(${mid},0.5)`], [0.6, `rgba(${mid},0.12)`], [1, `rgba(${mid},0)`]]),
      flash: glowSprite(256, [[0, `rgba(${core},0.9)`], [0.12, `rgba(${mid},0.45)`], [0.4, `rgba(${mid},0.12)`], [1, `rgba(${mid},0)`]]),
    };
  }
  // speeds and gravity in px/s at 1080p; drag k per second; life in seconds; trail = streak length in seconds
  const TYPES = {
    peony: { n: 150, v: 560, k: 2.3, g: 120, life: [1.5, 2.2], trail: 0.11, w: 2.2, head: 10 },
    ring: { n: 76, v: 540, k: 2.3, g: 95, life: [1.4, 1.8], trail: 0.12, w: 2.2, head: 10, ring: true },
    willow: { n: 80, v: 400, k: 1.6, g: 170, life: [2.9, 3.6], trail: 0.55, w: 1.8, head: 7 },
    glitter: { n: 120, v: 520, k: 2.4, g: 110, life: [2.0, 2.6], trail: 0.07, w: 1.6, head: 9, strobe: true },
  };

  function makeFirework(e, seed) {
    const T = TYPES[e.type];
    const r = rng(1000 + seed * 7919);
    const [cx, cy] = e.at || fwXY(e.x, e.y, e.far);
    const s = e.size, sz = clamp(s, 0.55, 1.2);
    const f = {
      t: B(e.bar, e.beat), rise: e.rise, cx, cy, x0: cx + (r() - 0.5) * 50 * u, y0: H * 1.03,
      V: T.v * s * u, k: T.k, g: T.g * u * (0.6 + 0.4 * s), trail: T.trail, w: T.w * u * sz,
      head: T.head * u * sz, strobe: !!T.strobe, dim: e.far ? 0.6 : 1, small: e.far ? 0.55 : 1,
      c1: FW[e.colors[0]], c2: e.colors[1] ? FW[e.colors[1]] : null,
      R: (T.v * s * u) / T.k, parts: [], end: T.life[1], seed,
    };
    const tilt = 0.35 + r() * 0.5, rot = r() * TAU;
    const n = Math.round(T.n * (e.far ? 0.55 : 1));
    for (let j = 0; j < n; j++) {
      let dx, dy;
      if (T.ring) {
        const a = (j / n) * TAU + r() * 0.05, px = Math.cos(a), py = Math.sin(a) * tilt;
        dx = px * Math.cos(rot) - py * Math.sin(rot);
        dy = px * Math.sin(rot) + py * Math.cos(rot);
      } else {   // a sphere of stars, seen from the front
        const z = 2 * r() - 1, ph = r() * TAU, q = Math.sqrt(1 - z * z);
        dx = q * Math.cos(ph);
        dy = q * Math.sin(ph);
      }
      const life = lerp(T.life[0], T.life[1], r());
      f.parts.push({ dx, dy, sp: T.ring ? 0.97 + r() * 0.06 : 0.86 + r() * 0.22, life, sw: life * (0.42 + r() * 0.15), seed: r() * 1000 });
    }
    return f;
  }

  function partPos(f, p, tau) {
    const e = (1 - Math.exp(-f.k * tau)) / f.k;
    return [f.cx + p.dx * f.V * p.sp * e, f.cy + p.dy * f.V * p.sp * e + (f.g / f.k) * (tau - e)];
  }

  function drawBurst(f, t) {
    const tau = t - f.t;
    if (tau < 0 || tau > f.end + 0.05) return;
    if (tau < 0.5) {
      const a = Math.pow(1 - tau / 0.5, 2) * f.dim;
      const s = f.R * 3.2 * (0.7 + 0.3 * easeOut(tau / 0.2));
      ctx.globalAlpha = 0.5 * a;
      ctx.drawImage(f.c1.flash, f.cx - s / 2, f.cy - s / 2, s, s);
    }
    ctx.lineCap = "round";
    ctx.lineWidth = f.w;
    for (const p of f.parts) {
      if (tau > p.life) continue;
      let b = Math.pow(1 - tau / p.life, 1.25);
      if (tau < 0.1) b *= 1 + (0.1 - tau) * 6;
      if (f.strobe && tau > 0.45) b *= hash(p.seed + Math.floor(t * 20) * 1.37) > 0.5 ? 1.5 : 0.1;
      b *= f.dim;
      if (b < 0.02) continue;
      const col = f.c2 && tau > p.sw ? f.c2 : f.c1;
      const [x, y] = partPos(f, p, tau);
      const tr = Math.min(f.trail, tau);
      if (tr > 0.004) {
        ctx.strokeStyle = col.stroke;
        let px = x, py = y;
        for (let s = 1; s <= 3; s++) {
          const [qx, qy] = partPos(f, p, tau - (tr * s) / 3);
          ctx.globalAlpha = Math.min(1, b) * (0.6 - 0.17 * s);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(qx, qy);
          ctx.stroke();
          px = qx; py = qy;
        }
      }
      const hs = f.head * (0.55 + 0.45 * Math.min(1, b));
      ctx.globalAlpha = Math.min(1, b);
      ctx.drawImage(col.head, x - hs, y - hs, 2 * hs, 2 * hs);
    }
  }

  // the rocket climbing to its burst, shedding sparks
  function rocketPos(f, s) {
    const p = clamp(s / f.rise);
    const e = 1 - Math.pow(1 - p, 2.1);
    return [lerp(f.x0, f.cx, e) + Math.sin(s * 11 + f.seed) * 2.2 * u * (1 - p), lerp(f.y0, f.cy, e)];
  }
  function drawRocket(f, t, big = 1) {
    const s = t - (f.t - f.rise);
    if (s < 0 || s > f.rise + 0.6) return;
    const head = FW.gold.head;
    const step = 0.03;
    for (let k = Math.max(0, Math.ceil((s - 0.6) / step)); k * step <= Math.min(s, f.rise); k++) {
      const te = k * step, age = s - te;
      const [x, y] = rocketPos(f, te);
      const a = (1 - age / 0.6) * 0.7 * f.dim;
      if (a <= 0) continue;
      const jx = (hash(f.seed * 31 + k * 7.1) - 0.5) * 30 * u * age;
      const hs = (4.5 - 3 * age / 0.6) * u * f.small * big;
      ctx.globalAlpha = a;
      ctx.drawImage(head, x + jx - hs, y + 60 * u * age * age - hs, 2 * hs, 2 * hs);
    }
    if (s <= f.rise) {
      const [x, y] = rocketPos(f, s);
      const hs = 8 * u * f.small * big;
      ctx.globalAlpha = f.dim * (0.8 + 0.2 * Math.sin(s * 47));
      ctx.drawImage(head, x - hs, y - hs, 2 * hs, 2 * hs);
    }
  }

  // light from each burst on the land and the air
  function drawSkyLift(t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const D = 2.4 * Math.max(W, H);
    for (const f of FIREWORKS) {
      const tau = t - f.t;
      if (tau < 0 || tau > 0.7) continue;
      ctx.globalAlpha = 0.16 * Math.pow(1 - tau / 0.7, 2) * f.dim * f.small * clamp(f.R / (240 * u), 0.3, 1.3);
      ctx.drawImage(f.c1.flash, f.cx - D / 2, f.cy - D / 2, D, D);
    }
    ctx.restore();
  }

  // ---- Rising embers: light drifting upward, stronger once the theme is revealed ----------
  const EMBERS = [];
  {
    const r = rng(97);
    const n = Math.round(110 * Math.max(W, H) / 1920);
    for (let i = 0; i < n; i++) {
      EMBERS.push({ x: r(), y: r(), vy: (16 + r() * 34) * u, sway: (8 + r() * 22) * u, sf: 0.15 + r() * 0.35,
        ph: r() * TAU, s: (5 + Math.pow(r(), 3) * 16) * u, f: 0.8 + r() * 2.5, a: 0.2 + r() * 0.5 });
    }
  }
  function drawEmbers(t) {
    const k = 0.35 + 0.25 * smooth((t - B(SEC.newYear)) / 2) + 0.4 * smooth((t - B(SEC.theme) - 1) / 3);
    const span = H * 1.15;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const d of EMBERS) {
      const y = H * 1.05 - ((((1 - d.y) * span + d.vy * t) % span + span) % span);
      const x = d.x * W + d.sway * Math.sin(t * d.sf + d.ph);
      const a = d.a * k * (0.55 + 0.45 * Math.sin(t * d.f + d.ph)) * clamp((H * 1.02 - y) / (0.25 * H));
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(DOT, x - d.s / 2, y - d.s / 2, d.s, d.s);
    }
    ctx.restore();
  }

  // ---- Vignette -------------------------------------------------------------------------
  const VIGNETTE = (() => {
    const c = makeCanvas(W, H), g = c.getContext("2d");
    g.translate(W / 2, H / 2);
    g.scale(W / Math.max(W, H), H / Math.max(W, H));
    const R = Math.max(W, H) * 0.75;
    const rg = g.createRadialGradient(0, 0, R * 0.45, 0, 0, R);
    rg.addColorStop(0, "rgba(2,1,12,0)");
    rg.addColorStop(1, "rgba(2,1,12,0.55)");
    g.fillStyle = rg;
    g.fillRect(-R, -R, 2 * R, 2 * R);
    return c;
  })();

  // ---- Text ---------------------------------------------------------------------------------
  const S = (px) => px * u * L.ts;
  const STYLES = {
    eyebrow: { font: () => `600 ${S(24)}px Montserrat`, color: GOLD, spacing: 0.32, upper: true, lh: 1.5, gap: 24 },
    swahili: { font: () => `600 ${S(30)}px Montserrat`, color: GOLD_SOFT, spacing: 0.34, upper: true, lh: 1.4, gap: 18 },
    title: { font: () => `600 ${S(84)}px "Cormorant Garamond"`, color: CREAM, lh: 1.08, gap: 18 },
    subtitle: { font: () => `italic 500 ${S(52)}px "Cormorant Garamond"`, color: CREAM_SOFT, lh: 1.18, gap: 18 },
    quote: { font: () => `500 ${S(VERTICAL ? 66 : 64)}px "Cormorant Garamond"`, color: CREAM, lh: 1.2, gap: 30 },
    ref: { font: () => `600 ${S(22)}px Montserrat`, color: GOLD, spacing: 0.3, upper: true, lh: 1.5, gap: 18 },
    small: { font: () => `italic 500 ${S(46)}px "Cormorant Garamond"`, color: CREAM_SOFT, lh: 1.2, gap: 10 },
    name: { font: () => `600 ${S(66)}px "Cormorant Garamond"`, color: CREAM, lh: 1.1, gap: 10 },
    line: { font: () => `500 ${S(27)}px Montserrat`, color: CREAM, spacing: 0.04, lh: 1.5, gap: 10 },
    url: { font: () => `600 ${S(25)}px Montserrat`, color: GOLD, spacing: 0.08, lh: 1.5, gap: 10 },
    script: { font: () => `400 ${S(VERTICAL ? 230 : 200)}px "Great Vibes"`, color: "script", lh: VERTICAL ? 0.92 : 1.05, gap: 30 },
    year: { font: () => `600 ${S(170)}px Montserrat`, color: "year", spacing: 0.06, lh: 1.0, gap: 14 },   // lining figures
    space: { gap: 10 },
    divider: { gap: 26 },
    logo: { gap: 26 },
  };

  function greedy(text, maxW) {
    const out = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const w of para.split(" ")) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
      }
      out.push(line);
    }
    return out;
  }
  // Wrap to the frame width, then narrow the measure as far as possible without adding a line,
  // so lines come out evenly balanced.
  function wrap(text, style) {
    ctx.save();
    ctx.font = style.font();
    ctx.letterSpacing = `${(style.spacing || 0)}em`;
    const n = greedy(text, L.maxW).length;
    let lo = L.maxW * 0.3, hi = L.maxW;
    if (n > 1) {
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (greedy(text, mid).length > n) lo = mid; else hi = mid;
      }
    }
    const out = greedy(text, hi);
    ctx.restore();
    return out;
  }

  // Cards: each shows from `from` to `to`; items appear `at` seconds after `from`.
  // Per item, `px` sets the font size (in 1080p pixels before the upright version's enlargement).
  const EXIT = 0.6;
  const T = (bar, beat = 0) => B(bar, beat);
  const THEME_CODA = B(SEC.coda) - B(SEC.theme);
  const VIDEO_CARDS = [
    { from: 0.9, to: T(SEC.verse) - 0.55, items: [
      { kind: "eyebrow", text: WORDS.church, at: 0 },
      { kind: "title", text: WORDS.thanks, at: 1.5 },
      { kind: "subtitle", text: WORDS.thanks2, at: 3.4 },
    ] },
    { from: T(SEC.verse) + 0.15, to: T(SEC.countdown) - 0.55, items: [
      { kind: "quote", text: WORDS.verse, at: 0, stagger: 0.32 },
      { kind: "ref", text: WORDS.verseRef, at: 1.8 },
    ] },
    { from: T(SEC.countdown), to: T(SEC.newYear) - 0.3, exit: 0.3, countdown: true, items: [
      { kind: "eyebrow", text: WORDS.countdown, at: 0.1 },
      { kind: "space", px: 300, at: 0 },
    ] },
    { from: T(SEC.newYear), to: T(SEC.greeting) - 0.55, items: [
      { kind: "script", text: WORDS.happy, at: 0.1, dur: VERTICAL ? 1.0 : 1.5, px: VERTICAL ? 210 : 180 },
      { kind: "year", text: WORDS.year, at: 1.2, px: VERTICAL ? 200 : 168 },
      { kind: "swahili", text: WORDS.swahili, at: 2.6 },
    ] },
    { from: T(SEC.greeting) + 0.15, to: T(SEC.theme) - 1.3, items: [
      { kind: "small", text: WORDS.withLove, at: 0 },
      { kind: "name", text: WORDS.pastors, at: 0.5, stagger: 0.3 },
      { kind: "small", text: WORDS.family, at: 1.4 },
      { kind: "divider", at: 2.3 },
      { kind: "eyebrow", text: WORDS.blessing, at: 2.7 },
    ] },
    { from: T(SEC.theme), to: DURATION + 1, end: true, items: [
      { kind: "logo", at: 0, logoH: VERTICAL ? 230 : 196 },
      { kind: "eyebrow", text: WORDS.themeIntro, at: 2.0 },
      { kind: "year", text: WORDS.themeYear, at: 2.5, px: VERTICAL ? 150 : 118, gap: 8 },
      { kind: "script", text: WORDS.theme, at: 3.4, dur: VERTICAL ? 1.4 : 2.0, px: VERTICAL ? 165 : 118, gap: 24 },
      { kind: "divider", at: THEME_CODA },
      { kind: "line", text: WORDS.sunday, at: THEME_CODA + 0.35 },
      { kind: "url", text: WORDS.url, at: THEME_CODA + 0.7 },
    ] },
  ];

  // Still posters, drawn over the video's scene at time `t` (node render.js poster …): the fireworks are
  // the ones bursting at that moment. `cy` centres the words at that fraction of the height; per item, `px`
  // sets the font size, `logoH` the logo's height and `gap` the space after it (1920 × 1080 pixels).
  const POSTERS = {
    // The thumbnail of the sermon video, rendered at 1280 × 720: big words that still read when small,
    // with gold willows falling either side.
    thumbnail: { t: 53.4, cards: [{ from: 0, to: Infinity, end: true, cy: 0.425, items: [
      { kind: "logo", logoH: 150, gap: 16 },
      { kind: "eyebrow", text: WORDS.sermonEyebrow, px: 28, gap: 6 },
      { kind: "year", text: WORDS.themeYear, px: 196, gap: 0 },
      { kind: "script", text: WORDS.sermonTitle, px: 138, gap: 20 },
      { kind: "name", text: WORDS.sermonPreacher, px: 72 },
    ] }] },
  };
  if (POSTER && !POSTERS[POSTER]) throw new Error(`unknown poster: ${POSTER}`);
  const CARDS = POSTER ? POSTERS[POSTER].cards : VIDEO_CARDS;

  const LOGO_PATHS = [
    ["M893 604H968C925 650 899 695 903 760C910 850 990 930 987 1025C985 1100 940 1160 893 1213V839H739V735H893Z", "#f1eeff"],
    ["M1001 604V735H1155V839H1006C975 795 950 730 958 680C962 650 975 622 990 604Z", "#f1eeff"],
    ["M932 686C930 735 945 790 985 850C1005 880 1030 900 1041 923L1015 853C1090 880 1140 940 1141 1010C1142 1080 1100 1130 1040 1172C1068 1130 1074 1090 1066 1065C1050 1140 990 1190 907 1225C965 1160 1004 1090 1004 1010C1004 940 960 900 930 830C915 790 918 735 932 686Z", "#d9b93f"],
    ["M934 408C975 435 995 450 1020 485C1030 497 1045 504 1058 496C1075 482 1095 490 1106 509C1088 502 1078 508 1075 530C1068 565 1050 580 1010 595C975 608 960 625 952 640C962 610 985 585 1000 570C1015 552 1010 545 990 542C950 538 932 530 924 489C940 502 955 504 970 500C950 495 932 480 923 459C940 481 955 485 968 484C950 478 930 465 928 435C945 458 960 466 975 468C955 455 935 440 934 408Z", "#d9b93f"],
  ].map(([d, c]) => [new Path2D(d), c]);

  function styleFor(it) {
    let style = STYLES[it.kind];
    if (it.px) { const f = style.font; style = { ...style, font: () => f().replace(/[\d.]+px/, `${S(it.px)}px`) }; }
    return style;
  }

  function layoutCards() {
    for (const card of CARDS) {
      let total = 0;
      card.items.forEach((it, i) => {
        if (it.kind === "divider") it.h = 22 * u;
        else if (it.kind === "logo") it.h = it.logoH * u * L.ts;
        else if (it.kind === "space") it.h = it.px * u * L.ts;
        else {
          const style = styleFor(it);
          it.style = style;
          it.lines = it.kind === "script" || it.kind === "year" ? it.text.split("\n") : wrap(style.upper ? it.text.toUpperCase() : it.text, style);
          it.size = parseFloat(style.font().match(/([\d.]+)px/)[1]);
          it.lineH = it.size * style.lh;
          it.h = it.lines.length * it.lineH;
        }
        const prev = card.items[i - 1];
        it.gapBefore = i === 0 ? 0 : ((prev.gap ?? STYLES[prev.kind].gap) + (it.topGap || 0)) * u * L.ts;
        if (it.kind === "ref") it.gapBefore += 14 * u;
        total += it.gapBefore + it.h;
      });
      const mid = card.cy != null ? card.cy * H : card.end ? L.endY : L.textY;
      let y = mid - total / 2;
      for (const it of card.items) { y += it.gapBefore; it.y = y; y += it.h; }
      card.total = total;
      card.top = mid - total / 2;
    }
  }

  // Gold lettering, pre-drawn once: "script" is revealed left to right as if written in light,
  // "year" arrives with a pop and a sheen.
  function goldSprites(it) {
    it.sprites = it.lines.map((line) => {
      ctx.save();
      ctx.font = it.style.font();
      ctx.letterSpacing = `${it.style.spacing || 0}em`;
      const w = ctx.measureText(line).width;
      ctx.restore();
      const pad = it.size * 0.45;
      const c = makeCanvas(w + 2 * pad, it.lineH + 2 * pad), g = c.getContext("2d");
      g.font = it.style.font();
      g.letterSpacing = `${it.style.spacing || 0}em`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const gr = g.createLinearGradient(0, pad, 0, pad + it.lineH);
      if (it.kind === "year") {
        gr.addColorStop(0, "#fff7d8");
        gr.addColorStop(0.38, "#f3d26e");
        gr.addColorStop(0.62, "#c3922a");
        gr.addColorStop(1, "#f2d37a");
      } else {
        gr.addColorStop(0, "#fff4cc");
        gr.addColorStop(0.45, "#f0cf6a");
        gr.addColorStop(1, "#c99f2c");
      }
      g.shadowColor = "rgba(240,200,100,0.55)";
      g.shadowBlur = 26 * u;
      g.fillStyle = gr;
      const xs = c.width / 2 + (it.style.spacing || 0) * it.size / 2;
      g.fillText(line, xs, pad + it.lineH * (it.kind === "year" ? 0.5 : 0.55));
      return { c, tmp: makeCanvas(c.width, c.height), pad };
    });
  }

  // the countdown numbers
  const DIGITS = {};
  function prepareDigits() {
    const size = S(250), pad = size * 0.35;
    for (const n of [1, 2, 3, 4, 5]) {
      const c = makeCanvas(size * 0.8 + 2 * pad, size + 2 * pad), g = c.getContext("2d");
      g.font = `500 ${size}px Montserrat`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.shadowColor = "rgba(240,200,100,0.75)";
      g.shadowBlur = 34 * u;
      g.fillStyle = CREAM;
      g.fillText(String(n), c.width / 2, c.height / 2);
      DIGITS[n] = c;
    }
  }
  const COUNTS = [5, 4, 3, 2, 1].map((n, k) => ({ n, t: B(SEC.countdown, 2 + 2 * k) }));

  function itemAlpha(t, start, card) {
    const a = easeOut((t - start) / 1.0);
    const out = card.end ? 0 : easeIn((t - card.to) / (card.exit ?? EXIT));
    return { a: a * (1 - out), enter: a, out };
  }

  function drawTextLine(text, x, y, style, alpha, blur, dy) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = style.font();
    ctx.letterSpacing = `${style.spacing || 0}em`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.shadowColor = "rgba(3,2,20,0.85)";
    ctx.shadowBlur = 22 * u;
    const size = parseFloat(style.font().match(/([\d.]+)px/)[1]);
    ctx.fillStyle = style.color;
    ctx.fillText(text, x + (style.spacing || 0) * size / 2, y + dy);
    ctx.restore();
  }

  function drawItem(t, card, it) {
    const start = card.from + (it.at || 0);
    if (t < start) return;
    const cx = W / 2;
    if (it.kind === "space") { if (card.countdown) drawCountdown(t, it); return; }
    if (it.kind === "logo") { drawLogo(t, it); return; }
    if (it.kind === "divider") {
      const { a } = itemAlpha(t, start, card);
      const p = easeOut((t - start) / 1.2);
      const y = it.y + it.h / 2, half = 120 * u * p;
      ctx.save();
      ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
      g.addColorStop(0, "rgba(232,197,82,0)");
      g.addColorStop(0.5, "rgba(232,197,82,0.95)");
      g.addColorStop(1, "rgba(232,197,82,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - half, y - 0.8 * u, 2 * half, 1.6 * u);
      ctx.fillStyle = GOLD;
      ctx.translate(cx, y);
      ctx.rotate(Math.PI / 4);
      const d = 5 * u * p;
      ctx.fillRect(-d, -d, 2 * d, 2 * d);
      ctx.restore();
      return;
    }
    if (it.kind === "year") {
      const { a } = itemAlpha(t, start, card);
      const p = t - start;
      const sp = it.sprites[0];
      const sc = lerp(0.8, 1, easeOut(p / 0.9));
      const blur = (1 - easeOut(p / 0.6)) * 10 * u;
      const cy = it.y + it.lineH / 2;
      ctx.save();
      ctx.globalAlpha = a;
      if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.drawImage(sp.c, -sp.c.width / 2, -sp.c.height / 2);
      ctx.restore();
      const q = (p - 0.55) / 1.3;          // a sheen of light across the numbers
      if (q > 0 && q < 1) {
        const g = sp.tmp.getContext("2d");
        g.globalCompositeOperation = "copy";
        g.drawImage(sp.c, 0, 0);
        g.globalCompositeOperation = "source-in";
        const bx = lerp(-0.15, 1.15, easeInOut(q)) * sp.c.width, bw = sp.c.width * 0.13;
        const lg = g.createLinearGradient(bx - bw, 0, bx + bw, 0);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(0.5, "rgba(255,252,240,0.9)");
        lg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = lg;
        g.fillRect(0, 0, sp.c.width, sp.c.height);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = a * 0.85;
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.drawImage(sp.tmp, -sp.c.width / 2, -sp.c.height / 2);
        ctx.restore();
      }
      return;
    }
    if (it.kind === "script") {
      const { a } = itemAlpha(t, start, card);
      const dur = it.dur || 2;
      it.sprites.forEach((sp, k) => {
        const p = clamp((t - start - k * dur * 0.6) / dur);
        if (p <= 0) return;
        const { c, tmp, pad } = sp;
        const g = tmp.getContext("2d");
        g.globalCompositeOperation = "copy";
        g.drawImage(c, 0, 0);
        g.globalCompositeOperation = "destination-in";
        const feather = 120 * u, edge = lerp(pad - feather * 0.2, c.width - pad + feather, easeInOut(p));
        const mg = g.createLinearGradient(edge - feather, 0, edge, 0);
        mg.addColorStop(0, "rgba(0,0,0,1)");
        mg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = mg;
        g.fillRect(0, 0, c.width, c.height);
        const lineY = it.y + k * it.lineH;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.drawImage(tmp, cx - c.width / 2, lineY - pad);
        if (p < 1) {               // a spark at the tip of the "pen"
          ctx.globalCompositeOperation = "lighter";
          const ex = cx - c.width / 2 + edge - feather * 0.5;
          const ey = lineY + it.lineH * (0.5 + 0.12 * Math.sin(p * 19));
          const s = 70 * u * (0.8 + 0.2 * Math.sin(t * 23));
          ctx.globalAlpha = a * Math.sin(Math.PI * clamp(p * 1.1));
          ctx.drawImage(DOT, ex - s / 2, ey - s / 2, s, s);
          ctx.drawImage(GLINT, ex - s, ey - s, 2 * s, 2 * s);
        }
        ctx.restore();
      });
      return;
    }
    it.lines.forEach((line, i) => {
      const s = start + i * (it.stagger || 0);
      if (t < s) return;
      const { a, enter, out } = itemAlpha(t, s, card);
      if (a <= 0.003) return;
      const blur = (1 - enter) * 9 * u + out * 6 * u;
      const dy = (1 - enter) * 16 * u - out * 10 * u;
      drawTextLine(line, cx, it.y + (i + 0.5) * it.lineH, it.style, a, blur, dy);
    });
  }

  // 5, 4, 3, 2, 1: one number every two beats, each with a ring of light
  function drawCountdown(t, it) {
    const cy = it.y + it.h / 2, cx = W / 2, len = 2 * BEAT, midnight = B(SEC.newYear);
    for (const c of COUNTS) {
      const tau = t - c.t;
      if (tau < 0 || tau > len + 0.05) continue;
      const out = c.n === 1 ? smooth((t - (midnight - 0.28)) / 0.28) : smooth((tau - len + 0.3) / 0.3);
      const a = easeOut(tau / 0.16) * (1 - out);
      const sc = lerp(1.32, 1, easeOut(tau / 0.4)) * lerp(1, c.n === 1 ? 1.5 : 0.92, out);
      const rp = clamp(tau / 1.0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = (1 - rp) * 0.55;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, lerp(130, 300, easeOut(rp)) * u * L.ts, 0, TAU);
      ctx.stroke();
      ctx.restore();
      const sp = DIGITS[c.n];
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
      ctx.restore();
    }
  }

  // ---- The logo, drawn by a firework ------------------------------------------------------
  // A rocket climbs (2027, the year of elevation), bursts, and its sparks fly out, then gather into
  // the church's logo, which then glows solid.
  const LOGO = { t: B(SHOW.logo.bar, SHOW.logo.beat), rise: SHOW.logo.rise, parts: [] };
  function prepareLogo(it) {
    LOGO.cx = W / 2;
    LOGO.cy = it.y + it.h / 2;
    LOGO.h = it.h;
    // sample the logo's shape: every filled point becomes a spark's destination
    const sc = it.h / 835, w = Math.ceil(435 * sc) + 4, h = Math.ceil(it.h) + 4;
    const c = makeCanvas(w, h), g = c.getContext("2d");
    g.translate(2, 2);
    g.scale(sc, sc);
    g.translate(-730, -398);
    for (const [p, col] of LOGO_PATHS) { g.fillStyle = col; g.fill(p); }
    const data = g.getImageData(0, 0, c.width, c.height).data;
    const r = rng(2027);
    const step = Math.max(2, it.h / 62);
    for (let y = 0; y < c.height; y += step) {
      for (let x = 0; x < c.width; x += step) {
        const px = Math.min(c.width - 1, Math.round(x + (r() - 0.5) * step * 0.6));
        const py = Math.min(c.height - 1, Math.round(y + (r() - 0.5) * step * 0.6));
        const i = (py * c.width + px) * 4;
        if (data[i + 3] < 140) continue;
        const z = 2 * r() - 1, ph = r() * TAU, q = Math.sqrt(1 - z * z);
        LOGO.parts.push({
          tx: px - c.width / 2, ty: py - c.height / 2, gold: data[i + 2] < 150,
          dx: q * Math.cos(ph), dy: q * Math.sin(ph), v: (300 + r() * 380) * u,
          delay: r() * 0.3, f: 3 + r() * 6, ph: r() * TAU,
        });
      }
    }
    LOGO.rocket = { t: LOGO.t, rise: LOGO.rise, cx: LOGO.cx, cy: LOGO.cy, x0: W / 2, y0: H * 1.03, dim: 1, small: 1, seed: 7 };
    // a gold ring and a white peony burst from the same shell, around the forming logo
    FIREWORKS.push(makeFirework({ bar: SHOW.logo.bar, beat: SHOW.logo.beat, rise: 0, at: [LOGO.cx, LOGO.cy], type: "ring", colors: ["gold"], size: 1.25 }, 900));
    FIREWORKS.push(makeFirework({ bar: SHOW.logo.bar, beat: SHOW.logo.beat, rise: 0, at: [LOGO.cx, LOGO.cy], type: "peony", colors: ["white", "gold"], size: 0.8 }, 901));
  }

  function logoSparkPos(p, tau) {
    const e = (1 - Math.exp(-2.4 * tau)) / 2.4;
    const ex = LOGO.cx + p.dx * p.v * e, ey = LOGO.cy + p.dy * p.v * e + 30 * u * tau * tau;
    const w = easeInOut((tau - 0.42 - p.delay) / 1.2);
    return [lerp(ex, LOGO.cx + p.tx, w), lerp(ey, LOGO.cy + p.ty, w), w];
  }

  function drawLogo(t, it) {
    const tau = t - LOGO.t;
    if (tau < 0) return;
    const { cx, cy } = LOGO;
    const solid = smooth((tau - 1.35) / 1.1);
    const flash = Math.exp(-tau / 0.5);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = clamp(0.42 * solid * (0.9 + 0.1 * Math.sin(t * 2.2)) + 0.6 * flash);
    const gs = it.h * (2.7 + 1.6 * flash);
    ctx.drawImage(LOGO_GLOW, cx - gs / 2, cy - gs / 2, gs, gs);
    ctx.restore();
    if (solid > 0) {
      ctx.save();
      ctx.globalAlpha = solid;
      ctx.translate(cx, cy);
      const sc = it.h / 835;
      ctx.scale(sc, sc);
      ctx.translate(-947.5, -815.5);   // centre of the logo's SVG viewBox (730 398 435 835)
      ctx.shadowColor = "rgba(240,205,110,0.8)";
      ctx.shadowBlur = 44 * u;
      for (const [p, c] of LOGO_PATHS) { ctx.fillStyle = c; ctx.fill(p); }
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineWidth = 1.6 * u;
    for (const p of LOGO.parts) {
      let b = (tau < 0.15 ? 1.5 : 1) * (0.7 + 0.3 * Math.sin(t * p.f + p.ph));
      b *= 1 - 0.88 * smooth((tau - 1.6 - p.delay) / 1.0);   // melt into the solid logo, leaving a sparkle
      b *= 1 - smooth((tau - 4.5) / 1.5);
      if (b < 0.02) continue;
      const col = p.gold ? FW.gold : FW.white;
      const [x, y, w] = logoSparkPos(p, tau);
      if (tau > 0.02 && w < 0.999) {
        const [qx, qy] = logoSparkPos(p, Math.max(0, tau - 0.07));
        ctx.globalAlpha = Math.min(1, b) * 0.45;
        ctx.strokeStyle = col.stroke;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(qx, qy);
        ctx.stroke();
      }
      const hs = (w > 0.98 ? 4 : 6.5) * u;
      ctx.globalAlpha = Math.min(1, b);
      ctx.drawImage(col.head, x - hs, y - hs, 2 * hs, 2 * hs);
    }
    // now and then a glint on the logo
    if (solid > 0.5) {
      const k = Math.floor((tau - 2) / 1.7), ph = (tau - 2) / 1.7 - k;
      const p = LOGO.parts[Math.floor(hash(k + 5) * LOGO.parts.length)];
      if (p && k >= 0) {
        const s = 60 * u * Math.sin(Math.PI * ph);
        ctx.globalAlpha = 0.85 * solid;
        ctx.drawImage(GLINT, cx + p.tx - s / 2, cy + p.ty - s / 2, s, s);
      }
    }
    ctx.restore();
  }

  function cardVisibility(t, card) {
    const a = smooth((t - card.from + 0.3) / 1.0);
    const b = card.end ? 0 : smooth((t - card.to) / (card.exit ?? EXIT));
    return a * (1 - b);
  }

  function drawText(t) {
    // a soft dark pool behind the words, for legibility over the fireworks
    let vis = 0, active = null;
    for (const c of CARDS) { const v = cardVisibility(t, c); if (v > vis) { vis = v; active = c; } }
    if (vis > 0 && active) {
      const cy = active.top + active.total / 2;
      ctx.save();
      ctx.translate(W / 2, cy);
      ctx.scale(1, Math.max(0.35, (active.total + 220 * u) / (L.maxW * 1.1)));
      const R = L.maxW * 0.62;
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      rg.addColorStop(0, `rgba(4,3,24,${0.45 * vis})`);
      rg.addColorStop(0.6, `rgba(4,3,24,${0.24 * vis})`);
      rg.addColorStop(1, "rgba(4,3,24,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(-R, -R, 2 * R, 2 * R);
      ctx.restore();
    }
    for (const card of CARDS) {
      if (t < card.from || t > card.to + (card.exit ?? EXIT)) continue;
      for (const it of card.items) drawItem(t, card, it);
    }
  }

  // ---- Frame -------------------------------------------------------------------------------
  const FIREWORKS = SHOW.fireworks.map((e, i) => makeFirework(e, i));

  function drawFrame(t) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.drawImage(sky, 0, 0);
    drawStars(t);

    // fireworks first: the rockets rise from beyond the hills
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const f of FIREWORKS) { if (f.rise > 0) drawRocket(f, t); drawBurst(f, t); }
    drawRocket(LOGO.rocket, t, 1.4);
    ctx.restore();

    ctx.save(); applyCam(t, 0.5); ctx.drawImage(FAR, 0, 0); ctx.restore();
    ctx.save(); applyCam(t, 0.75); ctx.drawImage(MID, 0, 0); drawCityLights(t); ctx.restore();
    ctx.save(); applyCam(t, 1); ctx.drawImage(NEAR, 0, 0); ctx.restore();

    drawSkyLift(t);
    drawEmbers(t);
    ctx.drawImage(VIGNETTE, 0, 0);
    drawText(t);

    const black = Math.max(1 - smooth(t / 1.6), smooth((t - (DURATION - 1.2)) / 1.2));
    if (black > 0) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---- Start-up ------------------------------------------------------------------------------
  await Promise.all([
    '500 40px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"',
    '700 40px "Cormorant Garamond"', '400 40px "Great Vibes"', "500 40px Montserrat", "600 40px Montserrat",
  ].map((f) => document.fonts.load(f)));

  layoutCards();
  for (const c of CARDS) for (const it of c.items) if (it.kind === "script" || it.kind === "year") goldSprites(it);
  prepareDigits();
  prepareLogo(CARDS.find((c) => c.end).items.find((it) => it.kind === "logo"));
  window.SCENE = { W, H, FPS, DURATION, frames: Math.round(DURATION * FPS), posterT: POSTER ? POSTERS[POSTER].t : null };
  window.drawFrame = drawFrame;
  window.sceneReady = true;
  drawFrame(+params.get("t") || 0);

  if (params.has("play")) {               // live preview in a browser (click to restart)
    document.body.classList.add("play");
    let t0 = null;
    const tick = (now) => {
      if (t0 === null) t0 = now - (+params.get("t") || 0) * 1000;
      drawFrame(((now - t0) / 1000) % DURATION);
      requestAnimationFrame(tick);
    };
    document.body.addEventListener("click", () => { t0 = null; });
    requestAnimationFrame(tick);
  }
})();

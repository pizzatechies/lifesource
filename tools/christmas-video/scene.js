/* ==========================================================================
   Life Source Church Kenya — Christmas video scene
   --------------------------------------------------------------------------
   drawFrame(t) paints the frame at t seconds. Every frame is a pure function of t
   (no state carried between frames), so render.js can draw frames in any order and
   in several browser tabs at once.

   The words are in WORDS below. The timing mirrors soundtrack.py (84 bpm, 3/4 time,
   two bars of introduction), so each card changes on a musical phrase.
   ========================================================================== */
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);
  const W = +params.get("w") || 1920;
  const H = +params.get("h") || 1080;
  const VERTICAL = H > W;
  const POSTER = params.get("poster");   // a still poster instead of the video's words (see POSTERS below)
  const u = Math.min(W, H) / 1080;          // layout unit: 1 px at 1080p
  const TAU = Math.PI * 2;

  // ---- Timing (keep in step with soundtrack.py) ----------------------------------------
  const BPM = 84, BEAT = 60 / BPM, MEASURE = 3 * BEAT, INTRO = 2 * MEASURE;
  const DURATION = 58.5, FPS = 30;
  const M = (m) => INTRO + (m - 1) * MEASURE;   // start of melody bar m (1-based)

  // ---- Words ----------------------------------------------------------------------------
  const WORDS = {
    church: "Life Source Church Kenya",
    opener: "On a silent, holy night…",
    opener2: "heaven came down to earth.",
    luke: "“Today in the town of David a Saviour has been born to you; he is the Messiah, the Lord.”",
    lukeRef: "Luke 2:11 (NIV)",
    john: "“In him was life, and that life was the light of all mankind.”",
    johnRef: "John 1:4 (NIV)",
    source: "Jesus is the Source of Life.",
    source2: "This Christmas, may you find rest, healing and hope in Him.",
    merry: VERTICAL ? "Merry\nChristmas" : "Merry Christmas",
    swahili: "Heri ya Krismasi",
    withLove: "With love from",
    pastors: VERTICAL ? "Rev. Sospeter\n& Millicent Kaunda" : "Rev. Sospeter & Millicent Kaunda",
    family: "and the Life Source Church family",
    newYear: "Wishing you a blessed New Year 2027",
    brand: "Life Source Church",
    tagline: "Kenya · An Oasis of Healing",
    sunday: "Join us every Sunday at 9:30 am",
    midweek: "Tuesday Prayers & Thursday Bible Study · 8:00 pm, online",
    url: "lifesourcechurch254.co.ke",
    // The YouTube end screen for the Sunday service (poster "youtube")
    merryPoster: "Merry Christmas",
    swahiliNewYear: "Heri ya Krismasi na Mwaka Mpya 2027",
    thanks: "Thank you for worshipping with us",
    withLoveAll: "With love from Rev. Sospeter & Millicent Kaunda and the Life Source Church family",
    sundayAndUrl: "Join us every Sunday at 9:30 am  ·  lifesourcechurch254.co.ke",
    // The Christmas sermon: the YouTube channel banner (poster "banner") and the video thumbnail ("thumbnail")
    sermonEyebrow: "Christmas Sermon",
    sermonTitle: "Celebrating Christmas the Godly Way",
    sermonTitleTwoLines: "Celebrating Christmas\nthe Godly Way",
    sermonPreacher: "with Rev. Sospeter Kaunda",
    sermonChurch: "Life Source Church  ·  Sundays at 9:30 am  ·  lifesourcechurch254.co.ke",
  };

  // ---- Helpers ----------------------------------------------------------------------------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeIn = (x) => Math.pow(clamp(x), 3);
  const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  function rng(seed) {                       // mulberry32: same "random" scene every render
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w); c.height = Math.ceil(h);
    return c;
  }

  const GOLD = "#e8c552", GOLD_SOFT = "#f3d98a", CREAM = "#fbf7ec", CREAM_SOFT = "#ece4cf";

  // ---- Layout -----------------------------------------------------------------------------
  const L = VERTICAL ? {
    starX: 0.5 * W, starY: 0.19 * H, textY: 0.495 * H, maxW: 0.88 * W, ts: 1.16,
    far: 0.772 * H, mid: 0.832 * H, near: 0.918 * H, bump: 0.042 * H, bumpW: 0.3 * W,
    endY: 0.5 * H, starEnd: 0.5,
    acaciaNear: [[0.03 * W, 300]], acaciaMid: [[0.9 * W, 120]],
    village: [0.6 * W, 0.82 * W], caravan: [0.22 * W, 0.4 * W],
  } : {
    starX: 0.5 * W, starY: 0.2 * H, textY: 0.5 * H, maxW: 0.66 * W, ts: 1,
    far: 0.762 * H, mid: 0.826 * H, near: 0.92 * H, bump: 0.068 * H, bumpW: 0.15 * W,
    endY: 0.415 * H, starEnd: 0.12,
    acaciaNear: [[0.035 * W, 270]], acaciaMid: [[0.13 * W, 135], [0.205 * W, 92]],
    village: [0.67 * W, 0.84 * W], caravan: [0.275 * W, 0.405 * W],
  };

  const canvas = document.getElementById("c");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  // ---- Camera: a slow push-in with gentle parallax ----------------------------------------
  const PIVOT_Y = 0.6 * H;
  function cam(t, depth) {
    const z = 1 + 0.075 * easeInOut(t / DURATION) * depth;
    const dx = -0.014 * W * (t / DURATION - 0.5) * depth;
    return { z, dx };
  }
  function applyCam(t, depth) {
    const { z, dx } = cam(t, depth);
    ctx.translate(W / 2 + dx, PIVOT_Y);
    ctx.scale(z, z);
    ctx.translate(-W / 2, -PIVOT_Y);
  }
  function project(x, y, t, depth) {
    const { z, dx } = cam(t, depth);
    return [W / 2 + dx + (x - W / 2) * z, PIVOT_Y + (y - PIVOT_Y) * z];
  }

  // ---- Sky ---------------------------------------------------------------------------------
  const sky = makeCanvas(W, H);
  {
    const g = sky.getContext("2d");
    const lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "#02010c");
    lg.addColorStop(0.32, "#060431");
    lg.addColorStop(0.6, "#100b58");
    lg.addColorStop(0.78, "#1f157a");
    lg.addColorStop(1, "#271a7e");
    g.fillStyle = lg;
    g.fillRect(0, 0, W, H);
    const r = rng(11);
    const tints = ["96,64,210", "50,36,160", "140,86,190"];
    for (let i = 0; i < 10; i++) {
      const x = r() * W, y = r() * H * 0.62, rad = (0.22 + r() * 0.3) * Math.max(W, H);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, `rgba(${tints[i % 3]},${0.05 + r() * 0.06})`);
      rg.addColorStop(1, `rgba(${tints[i % 3]},0)`);
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);
    }
    // warm glow on the horizon, beneath the star
    g.save();
    g.translate(L.starX, L.far);
    g.scale(2.2, 1);
    const hg = g.createRadialGradient(0, 0, 0, 0, 0, 0.32 * Math.max(W, H));
    hg.addColorStop(0, "rgba(255,176,96,0.22)");
    hg.addColorStop(0.45, "rgba(214,120,120,0.08)");
    hg.addColorStop(1, "rgba(214,120,120,0)");
    g.fillStyle = hg;
    g.fillRect(-W, -H, 2 * W, 2 * H);
    g.restore();
  }

  // ---- Stars -------------------------------------------------------------------------------
  const STARS = [];
  {
    const r = rng(23);
    const n = Math.round(560 * (W * H) / (1920 * 1080));
    for (let i = 0; i < n; i++) {
      const y = Math.pow(r(), 1.35) * 0.86 * H - 0.04 * H;
      const big = r() < 0.035;
      STARS.push({
        x: -0.05 * W + r() * 1.1 * W, y,
        r: (big ? 1.5 + r() * 1.1 : 0.45 + Math.pow(r(), 2) * 1.15) * u,
        a: (big ? 0.85 : 0.35 + r() * 0.55) * clamp((0.8 * H - y) / (0.25 * H)),
        f: 0.6 + r() * 2.4, ph: r() * TAU, big,
        col: r() < 0.2 ? "#fff1cf" : r() < 0.5 ? "#dfe4ff" : "#ffffff",
      });
    }
  }

  // small glow sprite (stars, dust), drawn additively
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
  const STAR_GLOW = glowSprite(Math.round(760 * u), [
    [0, "rgba(255,252,240,1)"], [0.04, "rgba(255,238,190,0.85)"], [0.12, "rgba(250,214,130,0.38)"],
    [0.3, "rgba(232,190,90,0.13)"], [0.6, "rgba(200,150,200,0.04)"], [1, "rgba(200,150,200,0)"],
  ]);

  function drawStars(t, fade) {
    ctx.save();
    applyCam(t, 0.25);
    for (const s of STARS) {
      const tw = 0.62 + 0.38 * Math.sin(t * s.f + s.ph);
      const a = s.a * tw * fade;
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

  function drawShootingStar(t, t0, x0, y0, dx, dy) {
    const p = (t - t0) / 0.95;
    if (p < 0 || p > 1) return;
    const e = easeOut(p);
    const hx = x0 + dx * e, hy = y0 + dy * e;
    const len = Math.hypot(dx, dy), tail = 170 * u;
    const tx = hx - (dx / len) * tail, ty = hy - (dy / len) * tail;
    const a = Math.sin(Math.PI * p);
    const lg = ctx.createLinearGradient(tx, ty, hx, hy);
    lg.addColorStop(0, "rgba(255,255,255,0)");
    lg.addColorStop(1, `rgba(255,250,235,${0.85 * a})`);
    ctx.save();
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.8 * u;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = a;
    ctx.drawImage(DOT, hx - 9 * u, hy - 9 * u, 18 * u, 18 * u);
    ctx.restore();
  }

  // ---- The star of Bethlehem ------------------------------------------------------------
  function ray(x, y, angle, len, width, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, `rgba(255,251,236,${alpha})`);
    g.addColorStop(0.18, `rgba(255,236,178,${alpha * 0.6})`);
    g.addColorStop(1, "rgba(255,214,130,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -width);
    ctx.quadraticCurveTo(len * 0.2, -width * 0.22, len, 0);
    ctx.quadraticCurveTo(len * 0.2, width * 0.22, 0, width);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const BURSTS = [M(15) + 0.15, M(17) + 0.05];

  function starIntensity(t) {
    let k = smooth((t - 0.2) / 3.4);
    for (const b of BURSTS) if (t > b) k += 0.45 * Math.exp(-(t - b) / 1.1);
    const endFade = smooth((t - (M(23) - 0.4)) / 1.6);
    return k * lerp(1, L.starEnd, endFade);
  }

  function drawBigStar(t) {
    const k = starIntensity(t);
    if (k <= 0.001) return;
    const [x, y] = project(L.starX, L.starY, t, 0.35);
    const pulse = 1 + 0.035 * Math.sin(t * 1.9) + 0.02 * Math.sin(t * 3.3 + 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const gs = STAR_GLOW.width * (0.55 + 0.45 * Math.min(k, 1.2)) * pulse;
    ctx.globalAlpha = clamp(k, 0, 1.25) * 0.9;
    ctx.drawImage(STAR_GLOW, x - gs / 2, y - gs / 2, gs, gs);
    const a = clamp(k * 0.95, 0, 1);
    const sh = (i, f) => 1 + 0.06 * Math.sin(t * f + i * 1.7);
    const s = (0.6 + 0.4 * Math.min(k, 1.3)) * u;
    ray(x, y, 0, 235 * s * sh(0, 1.3), 5.5 * s, a);
    ray(x, y, Math.PI, 235 * s * sh(1, 1.1), 5.5 * s, a);
    ray(x, y, -Math.PI / 2, 190 * s * sh(2, 1.7), 5.5 * s, a);
    ray(x, y, Math.PI / 2, 430 * s * sh(3, 0.9), 6.5 * s, a);
    for (let i = 0; i < 4; i++) ray(x, y, Math.PI / 4 + i * Math.PI / 2, 92 * s * sh(i + 4, 2.1), 3.2 * s, a * 0.75);
    // a faint, slowly turning second set of thin rays for sparkle
    for (let i = 0; i < 8; i++) ray(x, y, t * 0.05 + i * Math.PI / 4 + 0.39, 130 * s * sh(i + 9, 1.5), 1.4 * s, a * 0.3);
    ctx.globalAlpha = a;
    ctx.drawImage(DOT, x - 22 * s, y - 22 * s, 44 * s, 44 * s);
    ctx.fillStyle = "#fffdf6";
    ctx.beginPath();
    ctx.arc(x, y, 4.2 * s, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ---- Landscape: hills, acacias, a little town, the stable --------------------------------
  const XPAD = 0.08 * W;                  // layer canvases are wider than the frame, for the camera drift
  function ridge(base, waves, seed, bump = 0) {
    const r = rng(seed);
    const ws = waves.map(([a, lam]) => ({ a: a * u, lam: lam * W, ph: r() * TAU }));
    return (x) => base
      - ws.reduce((s, w) => s + w.a * Math.sin((TAU * x) / w.lam + w.ph), 0)
      - bump * Math.exp(-Math.pow((x - L.starX) / L.bumpW, 2));
  }
  const farY = ridge(L.far, [[20, 0.9], [11, 0.37], [4, 0.13]], 3);
  const midY = ridge(L.mid, [[16, 0.7], [9, 0.29], [3.5, 0.11]], 5);
  const nearY = ridge(L.near, [[9, 0.6], [5, 0.23]], 9, L.bump);

  const COL = { far: "#150f4a", mid: "#0c0833", near: "#05031a" };

  function hillLayer(fy, color, rimAlpha) {
    const c = makeCanvas(W + 2 * XPAD, H), g = c.getContext("2d");
    g.save();
    g.translate(XPAD, 0);
    g.beginPath();
    g.moveTo(-XPAD, H);
    for (let x = -XPAD; x <= W + XPAD; x += 3) g.lineTo(x, fy(x));
    g.lineTo(W + XPAD, H);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    // rim light along the ridge: warm under the star, cool further away
    const lg = g.createLinearGradient(-XPAD, 0, W + XPAD, 0);
    const sx = (L.starX + XPAD) / (W + 2 * XPAD);
    lg.addColorStop(0, `rgba(150,130,255,${rimAlpha * 0.35})`);
    lg.addColorStop(clamp(sx - 0.25), `rgba(170,140,240,${rimAlpha * 0.5})`);
    lg.addColorStop(sx, `rgba(255,214,150,${rimAlpha})`);
    lg.addColorStop(clamp(sx + 0.25), `rgba(170,140,240,${rimAlpha * 0.5})`);
    lg.addColorStop(1, `rgba(150,130,255,${rimAlpha * 0.35})`);
    g.strokeStyle = lg;
    g.lineWidth = 1.6 * u;
    g.beginPath();
    for (let x = -XPAD; x <= W + XPAD; x += 3) x === -XPAD ? g.moveTo(x, fy(x)) : g.lineTo(x, fy(x));
    g.stroke();
    g.restore();
    return c;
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
    const ends = [-0.7, -0.25, 0.2, 0.65];
    for (const e of ends) {
      g.lineWidth = h * (0.028 + r() * 0.012);
      g.beginPath();
      g.moveTo(x + lean * 0.5, forkY);
      g.quadraticCurveTo(x + lean * 0.5 + e * halfW * 0.35, forkY - h * 0.2, x + lean * 0.5 + e * halfW, canopyY + h * 0.04);
      g.stroke();
    }
    // the flat, umbrella-shaped crown of an acacia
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

  // little flat-roofed houses on the middle hills, with lit windows (drawn per frame)
  const WINDOWS = [];
  function village(g, color) {
    const r = rng(41);
    const [x0, x1] = L.village;
    let x = x0;
    while (x < x1) {
      const w = (24 + r() * 30) * u, h = (18 + r() * 26) * u;
      const gy = Math.max(midY(x), midY(x + w)) + 6 * u;
      g.fillStyle = color;
      g.fillRect(x, gy - h, w, h + 8 * u);
      if (r() < 0.25) {
        g.beginPath();
        g.arc(x + w / 2, gy - h, w * 0.28, Math.PI, 0);
        g.fill();
      }
      if (r() < 0.75) {
        WINDOWS.push({ x: x + w * (0.25 + r() * 0.45), y: gy - h * (0.45 + r() * 0.25), s: (3 + r() * 2) * u, f: 0.7 + r() * 1.6, ph: r() * TAU });
      }
      x += w * (0.65 + r() * 0.6);
    }
  }

  const STABLE = (() => {
    const x = L.starX, gy = nearY(x) + 3 * u;
    return { x, gy, w: 176 * u, h: 84 * u, roof: 62 * u, doorW: 68 * u, doorH: 70 * u };
  })();

  function stableSilhouette(g, color) {
    const { x, gy, w, h, roof } = STABLE;
    g.fillStyle = color;
    g.fillRect(x - w / 2, gy - h, w, h + 10 * u);
    g.beginPath();
    g.moveTo(x - w / 2 - 18 * u, gy - h + 6 * u);
    g.lineTo(x, gy - h - roof);
    g.lineTo(x + w / 2 + 18 * u, gy - h + 6 * u);
    g.closePath();
    g.fill();
    // fence
    g.strokeStyle = color;
    g.lineWidth = 3.2 * u;
    for (let i = 0; i < 4; i++) {
      const px = x + w / 2 + (18 + i * 30) * u;
      g.beginPath();
      g.moveTo(px, nearY(px) + 4 * u);
      g.lineTo(px, nearY(px) - 30 * u);
      g.stroke();
    }
    g.lineWidth = 2.4 * u;
    for (const hgt of [12, 24]) {
      g.beginPath();
      g.moveTo(x + w / 2, gy - hgt * u);
      g.lineTo(x + w / 2 + 108 * u, nearY(x + w / 2 + 108 * u) - hgt * u);
      g.stroke();
    }
  }

  const FAR = hillLayer(farY, COL.far, 0.55);
  const MID = hillLayer(midY, COL.mid, 0.4);
  const NEAR = hillLayer(nearY, COL.near, 0.32);
  {
    const g = MID.getContext("2d");
    g.translate(XPAD, 0);
    village(g, COL.mid);
    for (const [x, h] of L.acaciaMid) acacia(g, x, midY(x) + 4 * u, h * u, Math.round(x), COL.mid);
  }
  {
    const g = NEAR.getContext("2d");
    g.translate(XPAD, 0);
    stableSilhouette(g, COL.near);
    for (const [x, h] of L.acaciaNear) acacia(g, x, nearY(x) + 6 * u, h * u, 77, COL.near);
  }

  // The wise men on their camels, crossing the far hills towards the star.
  function camel(x, gy, h, step, color) {
    const bob = Math.sin(step * 2) * 0.018;
    ctx.save();
    ctx.translate(x, gy);
    ctx.scale(h, h);
    ctx.translate(0, -bob);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath(); ctx.ellipse(0, -0.62, 0.42, 0.16, 0, 0, TAU); ctx.fill();         // body
    ctx.beginPath(); ctx.ellipse(-0.05, -0.73, 0.2, 0.16, 0, 0, TAU); ctx.fill();      // hump
    ctx.lineWidth = 0.11;
    ctx.beginPath(); ctx.moveTo(0.3, -0.63); ctx.quadraticCurveTo(0.52, -0.56, 0.58, -0.86); ctx.stroke(); // neck
    ctx.beginPath(); ctx.ellipse(0.65, -0.9, 0.1, 0.05, 0.3, 0, TAU); ctx.fill();      // head
    ctx.lineWidth = 0.055;
    for (const [lx, ph] of [[-0.3, 0], [-0.2, Math.PI], [0.2, Math.PI * 0.5], [0.3, Math.PI * 1.5]]) {
      const sw = Math.sin(step + ph) * 0.11;
      ctx.beginPath();
      ctx.moveTo(lx, -0.56);
      ctx.lineTo(lx + sw * 0.4, -0.28);
      ctx.lineTo(lx + sw, 0);
      ctx.stroke();
    }
    ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(-0.41, -0.64); ctx.quadraticCurveTo(-0.5, -0.55, -0.47, -0.44); ctx.stroke(); // tail
    // rider in a robe, with a crown
    ctx.beginPath();
    ctx.moveTo(-0.2, -0.82); ctx.lineTo(0.15, -0.82); ctx.lineTo(0.05, -1.19); ctx.lineTo(-0.08, -1.19);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.015, -1.26, 0.075, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.075, -1.3); ctx.lineTo(-0.07, -1.41); ctx.lineTo(-0.035, -1.35); ctx.lineTo(-0.01, -1.43);
    ctx.lineTo(0.015, -1.35); ctx.lineTo(0.05, -1.41); ctx.lineTo(0.045, -1.3);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawCaravan(t) {
    const [x0, x1] = L.caravan;
    const h = (VERTICAL ? 40 : 42) * u;
    for (let i = 0; i < 3; i++) {
      const x = lerp(x0, x1, t / DURATION) - i * 1.05 * h;
      const step = t * 2.4 + i * 1.9;
      camel(x, farY(x) + 2 * u, h * (1 - i * 0.04), step, COL.far);
    }
  }

  function drawStableLight(t, k) {
    const { x, gy, doorW, doorH } = STABLE;
    const flick = 1 + 0.035 * Math.sin(t * 7.3) + 0.025 * Math.sin(t * 12.1 + 1);
    const glowA = clamp(0.35 + 0.65 * k, 0, 1.2) * flick;
    ctx.save();
    // doorway
    const dg = ctx.createRadialGradient(x, gy - doorH * 0.3, 0, x, gy - doorH * 0.3, doorH);
    dg.addColorStop(0, `rgba(255,236,180,${0.98 * clamp(glowA)})`);
    dg.addColorStop(0.6, `rgba(250,178,84,${0.95 * clamp(glowA)})`);
    dg.addColorStop(1, `rgba(214,120,50,${0.9 * clamp(glowA)})`);
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(x - doorW / 2, gy);
    ctx.lineTo(x - doorW / 2, gy - doorH + doorW / 2);
    ctx.arc(x, gy - doorH + doorW / 2, doorW / 2, Math.PI, 0);
    ctx.lineTo(x + doorW / 2, gy);
    ctx.closePath();
    ctx.fill();
    // Mary, the manger and Joseph, in silhouette against the light
    const c = COL.near;
    ctx.fillStyle = c;
    ctx.strokeStyle = c;
    // manger
    ctx.beginPath();
    ctx.moveTo(x - 13 * u, gy - 15 * u); ctx.lineTo(x + 13 * u, gy - 15 * u);
    ctx.lineTo(x + 9 * u, gy - 7 * u); ctx.lineTo(x - 9 * u, gy - 7 * u);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2.2 * u;
    ctx.beginPath();
    ctx.moveTo(x - 9 * u, gy - 8 * u); ctx.lineTo(x - 12 * u, gy + 1 * u);
    ctx.moveTo(x + 9 * u, gy - 8 * u); ctx.lineTo(x + 12 * u, gy + 1 * u);
    ctx.stroke();
    // Mary, kneeling
    ctx.beginPath();
    ctx.moveTo(x - 33 * u, gy + 1 * u);
    ctx.quadraticCurveTo(x - 33 * u, gy - 18 * u, x - 25 * u, gy - 27 * u);
    ctx.quadraticCurveTo(x - 20 * u, gy - 32 * u, x - 17 * u, gy - 26 * u);
    ctx.quadraticCurveTo(x - 14 * u, gy - 16 * u, x - 16 * u, gy - 13 * u);
    ctx.lineTo(x - 13 * u, gy + 1 * u);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 21.5 * u, gy - 31 * u, 5.2 * u, 0, TAU); ctx.fill();
    // Joseph, standing with his staff
    ctx.beginPath();
    ctx.moveTo(x + 15 * u, gy + 1 * u);
    ctx.lineTo(x + 18 * u, gy - 36 * u);
    ctx.quadraticCurveTo(x + 22 * u, gy - 41 * u, x + 26 * u, gy - 36 * u);
    ctx.lineTo(x + 30 * u, gy + 1 * u);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 22 * u, gy - 44 * u, 5.4 * u, 0, TAU); ctx.fill();
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(x + 33 * u, gy + 1 * u); ctx.lineTo(x + 32 * u, gy - 52 * u);
    ctx.quadraticCurveTo(x + 32 * u, gy - 59 * u, x + 27 * u, gy - 57 * u);
    ctx.stroke();
    // the light of the child in the manger
    ctx.globalCompositeOperation = "lighter";
    const bs = (26 + 6 * Math.sin(t * 2.2)) * u;
    ctx.globalAlpha = 0.9 * clamp(k);
    ctx.drawImage(DOT, x - bs / 2, gy - 17 * u - bs / 2, bs, bs);
    // warm light spilling out of the stable
    ctx.globalAlpha = 1;
    ctx.translate(x, gy - doorH * 0.4);
    ctx.scale(1.9, 1);
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 150 * u);
    sg.addColorStop(0, `rgba(255,190,100,${0.32 * glowA})`);
    sg.addColorStop(0.4, `rgba(255,160,80,${0.12 * glowA})`);
    sg.addColorStop(1, "rgba(255,160,80,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(-150 * u, -150 * u, 300 * u, 300 * u);
    ctx.restore();
  }

  function drawWindows(t, k) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const w of WINDOWS) {
      const a = (0.55 + 0.45 * k) * (0.8 + 0.2 * Math.sin(t * w.f + w.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#ffc46b";
      ctx.fillRect(w.x - w.s / 2, w.y - w.s / 2, w.s, w.s * 1.2);
      ctx.globalAlpha = a * 0.45;
      ctx.drawImage(DOT, w.x - w.s * 3, w.y - w.s * 3, w.s * 6, w.s * 6);
    }
    ctx.restore();
  }

  // the star's light falling on the stable
  function drawBeam(t, k) {
    if (k <= 0) return;
    const [sx, sy] = project(L.starX, L.starY, t, 0.35);
    const [bx, by] = project(STABLE.x, STABLE.gy - STABLE.h, t, 1);
    const a = clamp(k) * smooth((t - 2.2) / 3.5);
    if (a <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lg = ctx.createLinearGradient(0, sy, 0, by + 40 * u);
    lg.addColorStop(0, `rgba(255,232,170,${0.13 * a})`);
    lg.addColorStop(0.55, `rgba(255,220,150,${0.06 * a})`);
    lg.addColorStop(1, `rgba(255,210,140,${0.02 * a})`);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(sx - 5 * u, sy + 12 * u);
    ctx.lineTo(sx + 5 * u, sy + 12 * u);
    ctx.lineTo(bx + 170 * u, by + 40 * u);
    ctx.lineTo(bx - 170 * u, by + 40 * u);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- Light in the air: drifting gold dust, and bursts from the star ------------------
  const DUST = [];
  {
    const r = rng(97);
    const n = Math.round(120 * Math.max(W, H) / 1920);
    for (let i = 0; i < n; i++) {
      DUST.push({ x: r(), y: r(), vy: (5 + r() * 14) * u, sway: (8 + r() * 22) * u, sf: 0.15 + r() * 0.35,
        ph: r() * TAU, s: (5 + Math.pow(r(), 3) * 16) * u, f: 0.8 + r() * 2.5, a: 0.25 + r() * 0.5 });
    }
  }
  function drawDust(t) {
    const appear = smooth((t - 1.5) / 4);
    if (appear <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const d of DUST) {
      const span = H * 1.1;
      let y = (d.y * span - d.vy * t) % span;
      if (y < 0) y += span;
      y -= 0.05 * H;
      const x = d.x * W + Math.sin(t * d.sf + d.ph) * d.sway;
      const fadeTop = clamp((y - 0.08 * H) / (0.25 * H));
      const a = d.a * appear * fadeTop * (0.5 + 0.5 * Math.sin(t * d.f + d.ph));
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(DOT, x - d.s / 2, y - d.s / 2, d.s, d.s);
    }
    ctx.restore();
  }

  function makeBurst(seed, n, minSpeed, maxSpeed) {
    const r = rng(seed), parts = [];
    for (let i = 0; i < n; i++) {
      const ang = r() * TAU, sp = (minSpeed + r() * (maxSpeed - minSpeed)) * u;
      parts.push({ vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * 0.75, s: (6 + r() * 14) * u, f: 6 + r() * 14, ph: r() * TAU, life: 2 + r() * 1.6 });
    }
    return parts;
  }
  // sparks flying out from (x, y), tau seconds after the burst; the caller sets "lighter" blending
  function drawBurstAt(parts, x0, y0, tau, alpha = 1) {
    if (tau < 0 || tau > 4) return;
    for (const p of parts) {
      if (tau > p.life) continue;
      const drag = 1.6, travel = (1 - Math.exp(-drag * tau)) / drag;
      const x = x0 + p.vx * travel, y = y0 + p.vy * travel + 22 * u * tau * tau;
      ctx.globalAlpha = alpha * Math.pow(1 - tau / p.life, 1.6) * (0.65 + 0.35 * Math.sin(tau * p.f + p.ph));
      ctx.drawImage(DOT, x - p.s / 2, y - p.s / 2, p.s, p.s);
    }
  }
  const BURST_PARTS = BURSTS.map((_, bi) => makeBurst(300 + bi, 90, 140, 660));
  const LOGO_BURST = makeBurst(400, 70, 90, 380);
  function drawBursts(t) {
    const [sx, sy] = project(L.starX, L.starY, t, 0.35);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    BURSTS.forEach((tb, bi) => drawBurstAt(BURST_PARTS[bi], sx, sy, t - tb));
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
    lineSmall: { font: () => `500 ${S(22)}px Montserrat`, color: CREAM_SOFT, spacing: 0.03, lh: 1.5, gap: 10 },
    url: { font: () => `600 ${S(25)}px Montserrat`, color: GOLD, spacing: 0.08, lh: 1.5, gap: 10 },
    brand: { font: () => `700 ${S(VERTICAL ? 92 : 96)}px "Cormorant Garamond"`, color: "brand", lh: 1.05, gap: 12 },
    script: { font: () => `400 ${S(VERTICAL ? 230 : 212)}px "Great Vibes"`, color: "script", lh: VERTICAL ? 0.92 : 1.05, gap: 34 },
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
  // so lines come out evenly balanced (no single word left on its own).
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
  const EXIT = 0.6;
  const VIDEO_CARDS = [
    { from: 0.9, to: M(3) - 0.55, items: [
      { kind: "eyebrow", text: WORDS.church, at: 0 },
      { kind: "title", text: WORDS.opener, at: 0.9, italic: true },
      { kind: "subtitle", text: WORDS.opener2, at: 2.9 },
    ] },
    { from: M(3) + 0.15, to: M(7) - 0.55, items: [
      { kind: "quote", text: WORDS.luke, at: 0, stagger: 0.32 },
      { kind: "ref", text: WORDS.lukeRef, at: 1.6 },
    ] },
    { from: M(7) + 0.15, to: M(11) - 0.55, items: [
      { kind: "quote", text: WORDS.john, at: 0, stagger: 0.32 },
      { kind: "ref", text: WORDS.johnRef, at: 1.4 },
    ] },
    { from: M(11) + 0.15, to: M(15) - 0.55, items: [
      { kind: "title", text: WORDS.source, at: 0 },
      { kind: "subtitle", text: WORDS.source2, at: 1.4, stagger: 0.3 },
    ] },
    { from: M(15) + 0.1, to: M(19) - 0.55, items: [
      { kind: "script", text: WORDS.merry, at: 0 },
      { kind: "swahili", text: WORDS.swahili, at: VERTICAL ? 3.0 : 2.4 },
    ] },
    { from: M(19) + 0.15, to: M(23) - 0.7, items: [
      { kind: "small", text: WORDS.withLove, at: 0 },
      { kind: "name", text: WORDS.pastors, at: 0.5, stagger: 0.3 },
      { kind: "small", text: WORDS.family, at: 1.4 },
      { kind: "divider", at: 2.3 },
      { kind: "eyebrow", text: WORDS.newYear, at: 2.7 },
    ] },
    { from: M(23) - 0.1, to: DURATION + 1, end: true, items: [
      { kind: "logo", at: 0.1 },
      { kind: "brand", text: WORDS.brand, at: 0.5 },
      { kind: "eyebrow", text: WORDS.tagline, at: 0.9 },
      { kind: "line", text: WORDS.sunday, at: 1.35, topGap: 10 },
      { kind: "lineSmall", text: WORDS.midweek, at: 1.55 },
      { kind: "url", text: WORDS.url, at: 1.85, topGap: 14 },
    ] },
  ];

  // Still posters, drawn over the same scene at time `t` (node render.js poster …). Optional per card:
  // `onStar` centres the first item (the logo) where the star shines, as in the video's ending, and `cy`
  // centres the card at that fraction of the height (the dark pool for legibility goes behind the first card); per item,
  // `px` sets the font size, `logoH` the logo's height, `glow` its halo and `gap` the space after it
  // (in 1920 × 1080 pixels).
  const POSTERS = {
    // The end screen for the Sunday service stream on YouTube. The words sit in the upper two thirds;
    // the lower third is scenery only, which leaves room for YouTube's end-screen boxes.
    youtube: { t: 55, cards: [{ from: 0, to: Infinity, end: true, onStar: true, items: [
      { kind: "logo", at: 0, logoH: 134, gap: 30, glow: 0.75 },
      { kind: "script", text: WORDS.merryPoster, at: 0, px: 150, gap: 26 },
      { kind: "swahili", text: WORDS.swahiliNewYear, at: 0, px: 23, gap: 22 },
      { kind: "subtitle", text: WORDS.thanks, at: 0, px: 46, gap: 12 },
      { kind: "lineSmall", text: WORDS.withLoveAll, at: 0, px: 21, gap: 20 },
      { kind: "divider", at: 0, gap: 20 },
      { kind: "line", text: WORDS.sundayAndUrl, at: 0, px: 23 },
    ] }] },

    // The YouTube channel banner, 2560 × 1440. TVs show all of it, computers only the middle band (2560 × 423)
    // and phones only the centre (1546 × 423, YouTube's "safe area"), so every word sits inside that centre,
    // which is 1160 × 317 in the 1920 × 1080 pixels used here. The logo above it shows on TVs only.
    banner: { t: 55, cards: [
      { from: 0, to: Infinity, end: true, cy: 0.5, items: [
        { kind: "eyebrow", text: WORDS.sermonEyebrow, at: 0, px: 21, gap: 12 },
        { kind: "title", text: WORDS.sermonTitle, at: 0, px: 68, gap: 10 },
        { kind: "script", text: WORDS.sermonPreacher, at: 0, px: 80, gap: 12 },
        { kind: "lineSmall", text: WORDS.sermonChurch, at: 0, px: 19 },
      ] },
      { from: 0, to: Infinity, end: true, onStar: true, items: [{ kind: "logo", at: 0, logoH: 134, glow: 0.75 }] },
    ] },

    // The thumbnail of the sermon video (render it at 1280 × 720): big words that still read when small.
    thumbnail: { t: 55, cards: [
      { from: 0, to: Infinity, end: true, cy: 0.465, items: [
        { kind: "eyebrow", text: WORDS.sermonEyebrow, at: 0, px: 27, gap: 14 },
        { kind: "title", text: WORDS.sermonTitleTwoLines, at: 0, px: 112, gap: 14 },
        { kind: "script", text: WORDS.sermonPreacher, at: 0, px: 100 },
      ] },
      { from: 0, to: Infinity, end: true, onStar: true, items: [{ kind: "logo", at: 0, logoH: 120, glow: 0.75 }] },
    ] },
  };
  if (POSTER && !POSTERS[POSTER]) throw new Error(`unknown poster: ${POSTER}`);
  const CARDS = POSTER ? POSTERS[POSTER].cards : VIDEO_CARDS;

  const LOGO_PATHS = [
    ["M893 604H968C925 650 899 695 903 760C910 850 990 930 987 1025C985 1100 940 1160 893 1213V839H739V735H893Z", "#f1eeff"],
    ["M1001 604V735H1155V839H1006C975 795 950 730 958 680C962 650 975 622 990 604Z", "#f1eeff"],
    ["M932 686C930 735 945 790 985 850C1005 880 1030 900 1041 923L1015 853C1090 880 1140 940 1141 1010C1142 1080 1100 1130 1040 1172C1068 1130 1074 1090 1066 1065C1050 1140 990 1190 907 1225C965 1160 1004 1090 1004 1010C1004 940 960 900 930 830C915 790 918 735 932 686Z", "#d9b93f"],
    ["M934 408C975 435 995 450 1020 485C1030 497 1045 504 1058 496C1075 482 1095 490 1106 509C1088 502 1078 508 1075 530C1068 565 1050 580 1010 595C975 608 960 625 952 640C962 610 985 585 1000 570C1015 552 1010 545 990 542C950 538 932 530 924 489C940 502 955 504 970 500C950 495 932 480 923 459C940 481 955 485 968 484C950 478 930 465 928 435C945 458 960 466 975 468C955 455 935 440 934 408Z", "#d9b93f"],
  ].map(([d, c]) => [new Path2D(d), c]);
  const LOGO_H = (VERTICAL ? 270 : 236) * u * L.ts;   // the church's logo mark, the centrepiece of the ending

  function layoutCards() {
    for (const card of CARDS) {
      let total = 0;
      card.items.forEach((it, i) => {
        const st = STYLES[it.kind];
        if (it.kind === "divider") it.h = 22 * u;
        else if (it.kind === "logo") it.h = it.logoH ? it.logoH * u * L.ts : LOGO_H;
        else {
          let style = st;
          if (it.italic) style = { ...style, font: () => st.font().replace(/^600/, "italic 500") };
          if (it.px) { const f = style.font; style = { ...style, font: () => f().replace(/[\d.]+px/, `${S(it.px)}px`) }; }
          it.style = style;
          it.lines = it.kind === "script" ? it.text.split("\n") : wrap(st.upper ? it.text.toUpperCase() : it.text, style);
          const size = parseFloat(style.font().match(/([\d.]+)px/)[1]);
          it.size = size;
          it.lineH = size * style.lh;
          it.h = it.lines.length * it.lineH;
        }
        const prev = card.items[i - 1];
        it.gapBefore = i === 0 ? 0 : ((prev.gap ?? STYLES[prev.kind].gap) + (it.topGap || 0)) * u * L.ts;
        if (it.kind === "ref") it.gapBefore += 14 * u;
        total += it.gapBefore + it.h;
      });
      let mid = card.end ? L.endY : L.textY;
      if (card.cy != null) mid = card.cy * H;
      if (card.onStar) mid = project(L.starX, L.starY, POSTERS[POSTER].t, 0.35)[1] - card.items[0].h / 2 + total / 2;
      let y = mid - total / 2;
      for (const it of card.items) { y += it.gapBefore; it.y = y; y += it.h; }
      card.total = total;
      card.top = mid - total / 2;
    }
  }

  // "Merry Christmas": pre-drawn in a gold gradient, then revealed left to right as if written in light
  function prepareScript(it) {
    it.sprites = it.lines.map((line) => {
      ctx.save();
      ctx.font = it.style.font();
      const w = ctx.measureText(line).width;
      ctx.restore();
      const pad = it.size * 0.45;
      const c = makeCanvas(w + 2 * pad, it.lineH + 2 * pad), g = c.getContext("2d");
      g.font = it.style.font();
      g.textAlign = "center";
      g.textBaseline = "middle";
      const gr = g.createLinearGradient(0, pad, 0, pad + it.lineH);
      gr.addColorStop(0, "#fff4cc");
      gr.addColorStop(0.45, "#f0cf6a");
      gr.addColorStop(1, "#c99f2c");
      g.shadowColor = "rgba(240,200,100,0.55)";
      g.shadowBlur = 26 * u;
      g.fillStyle = gr;
      g.fillText(line, c.width / 2, pad + it.lineH * 0.55);
      g.shadowColor = "rgba(3,2,18,0.6)";
      g.shadowBlur = 0;
      return { c, tmp: makeCanvas(c.width, c.height), pad };
    });
  }

  function itemAlpha(t, start, card) {
    const a = easeOut((t - start) / 1.0);
    const out = card.end ? 0 : easeIn((t - card.to) / EXIT);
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
    const xs = x + (style.spacing || 0) * size / 2;   // letter-spacing adds space after the last letter too
    if (style.color === "brand") {
      const w = ctx.measureText(text).width;
      const g = ctx.createLinearGradient(xs - w / 2, 0, xs + w / 2, 0);
      g.addColorStop(0, "#c2b8ff");
      g.addColorStop(1, "#ecc95a");
      ctx.fillStyle = g;
    } else ctx.fillStyle = style.color;
    ctx.fillText(text, xs, y + dy);
    ctx.restore();
  }

  function drawItem(t, card, it) {
    const start = card.from + it.at;
    if (t < start) return;
    const cx = W / 2;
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
    if (it.kind === "logo") {
      // The star's light gathers into the church's logo: it grows in with a flash and a burst of sparks,
      // then keeps a soft glow.
      const { a } = itemAlpha(t, start, card);
      const tau = t - start;
      const grow = lerp(0.82, 1, easeOut(tau / 1.8));
      const flare = Math.exp(-tau / 0.9);
      const cy = it.y + it.h / 2;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(a * ((it.glow ?? 0.5) + 0.7 * flare));
      const gs = it.h * (2.6 + 1.2 * flare);
      ctx.drawImage(STAR_GLOW, cx - gs / 2, cy - gs / 2, gs, gs);
      drawBurstAt(LOGO_BURST, cx, cy, tau, 0.9);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      const sc = (it.h / 835) * grow;
      ctx.scale(sc, sc);
      ctx.translate(-947.5, -815.5);   // centre of the logo's SVG viewBox (730 398 435 835)
      ctx.shadowColor = `rgba(240,205,110,${0.5 + 0.4 * flare})`;
      ctx.shadowBlur = (40 + 50 * flare) * u;   // in screen pixels: not affected by the scale above
      for (const [p, c] of LOGO_PATHS) { ctx.fillStyle = c; ctx.fill(p); }
      ctx.restore();
      return;
    }
    if (it.kind === "script") {
      const { a } = itemAlpha(t, start, card);
      it.sprites.forEach((sp, k) => {
        const p = clamp((t - start - k * 1.15) / (VERTICAL ? 1.5 : 2.3));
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

  function cardVisibility(t, card) {
    const a = smooth((t - card.from + 0.3) / 1.0);
    const b = card.end ? 0 : smooth((t - card.to) / EXIT);
    return a * (1 - b);
  }

  function drawText(t) {
    // a soft dark pool behind the words, for legibility over the starlight
    let vis = 0, active = null;
    for (const c of CARDS) { const v = cardVisibility(t, c); if (v > vis) { vis = v; active = c; } }
    if (vis > 0 && active) {
      const cy = active.top + active.total / 2;
      ctx.save();
      ctx.translate(W / 2, cy);
      ctx.scale(1, Math.max(0.35, (active.total + 220 * u) / (L.maxW * 1.1)));
      const R = L.maxW * 0.62;
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      rg.addColorStop(0, `rgba(4,3,24,${0.42 * vis})`);
      rg.addColorStop(0.6, `rgba(4,3,24,${0.22 * vis})`);
      rg.addColorStop(1, "rgba(4,3,24,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(-R, -R, 2 * R, 2 * R);
      ctx.restore();
    }
    for (const card of CARDS) {
      if (t < card.from || t > card.to + EXIT) continue;
      for (const it of card.items) drawItem(t, card, it);
    }
  }

  // ---- Frame -------------------------------------------------------------------------------
  function drawFrame(t) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(sky, 0, 0);
    const k = starIntensity(t);
    drawStars(t, smooth(t / 2.5) * lerp(1, 0.6, clamp(k - 0.6)));
    drawShootingStar(t, 2.4, 0.8 * W, 0.07 * H, -0.24 * W, 0.11 * H);
    drawShootingStar(t, 26.6, 0.16 * W, 0.1 * H, 0.2 * W, 0.08 * H);
    drawBigStar(t);
    drawBeam(t, Math.min(k, 1));

    ctx.save(); applyCam(t, 0.55); ctx.drawImage(FAR, -XPAD, 0); drawCaravan(t); ctx.restore();
    const lamp = smooth((t - 0.2) / 3.4);   // the stable and the town keep their light to the end
    ctx.save(); applyCam(t, 0.75); ctx.drawImage(MID, -XPAD, 0); drawWindows(t, lamp); ctx.restore();
    ctx.save(); applyCam(t, 1); ctx.drawImage(NEAR, -XPAD, 0); drawStableLight(t, lamp); ctx.restore();

    drawDust(t);
    drawBursts(t);
    ctx.drawImage(VIGNETTE, 0, 0);

    const endDim = smooth((t - M(23)) / 1.5);
    if (endDim > 0) { ctx.fillStyle = `rgba(3,2,15,${0.3 * endDim})`; ctx.fillRect(0, 0, W, H); }
    drawText(t);

    const black = Math.max(1 - smooth(t / 2.2), smooth((t - (DURATION - 1.1)) / 1.1));
    if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
  }

  // ---- Start-up ------------------------------------------------------------------------------
  const fontsReady = Promise.all([
    '500 40px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"',
    '700 40px "Cormorant Garamond"', '400 40px "Great Vibes"', "500 40px Montserrat", "600 40px Montserrat",
  ].map((f) => document.fonts.load(f)));

  fontsReady.then(() => {
    layoutCards();
    for (const c of CARDS) for (const it of c.items) if (it.kind === "script") prepareScript(it);
    window.SCENE = { W, H, FPS, DURATION, frames: Math.round(DURATION * FPS), posterT: POSTER ? POSTERS[POSTER].t : null };
    window.drawFrame = drawFrame;
    window.sceneReady = true;
    drawFrame(0);

    if (params.has("play")) {               // live preview with sound
      document.body.classList.add("play");
      const audio = new Audio(params.get("audio") || "soundtrack.wav");
      let t0 = null;
      const tick = (now) => {
        if (t0 === null) t0 = now - (+params.get("t") || 0) * 1000;
        const t = ((now - t0) / 1000) % DURATION;
        drawFrame(t);
        requestAnimationFrame(tick);
      };
      document.body.addEventListener("click", () => { audio.currentTime = 0; t0 = null; audio.play(); }, { once: false });
      requestAnimationFrame(tick);
    } else if (params.has("t")) {
      drawFrame(+params.get("t"));
    }
  });
})();

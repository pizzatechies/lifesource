# New Year 2027 video — source

This folder makes the church's New Year 2027 video. It is about 58 seconds long and **silent**: it has no
audio track, so it can be played over music in church or have music added in any editor. Everything is
generated from code, so there are no stock clips, photos or recordings and no licences to track.

`build.sh` writes two copies to `dist/`:

- `lifesource-new-year-2027-hd.mp4`: widescreen 1920 × 1080, for the projector, YouTube and Facebook.
- `lifesource-new-year-2027-vertical.mp4`: upright 1080 × 1920, for WhatsApp Status, Stories, TikTok and Reels.

It also writes the **YouTube thumbnail** for the sermon *2027, The Year of Elevation* with Rev. Millicent
Kaunda: `lifesource-2027-year-of-elevation-sermon-thumbnail.jpg`, 1280 × 720, in the same style (the logo, gold
fireworks, "2027" and the title).

`dist/` is git-ignored and **not published** on the website.

## What it shows

Fireworks over a city on Kenyan hills, with acacia trees in front:

1. *Thank You, Lord, for 2026*, for His faithfulness every step of the way.
2. Isaiah 40:31 (NIV): *those who hope in the LORD … will soar on wings like eagles.*
3. A countdown: 5, 4, 3, 2, 1.
4. Midnight: fireworks fill the sky. **Happy New Year 2027**, *Heri ya Mwaka Mpya*.
5. A greeting from Rev. Sospeter & Millicent Kaunda and the Life Source Church family: *May God lift you
   higher in 2027*.
6. The theme: a rocket climbs and bursts, and its sparks gather into the **Life Source Church logo**, with
   fireworks either side. Then **2027, The Year of Elevation**, the Sunday service time and the website.

## Files

| File | What it does |
| --- | --- |
| `scene.html` + `scene.js` | Draws every frame on a canvas: the sky, the city, the fireworks, the words and the logo. `WORDS` at the top of `scene.js` holds every line of text. It uses the Christmas video's fonts, from `../christmas-video/fonts/`. |
| `show.json` | The pacing and every firework: when it bursts (bar and beat on a steady 112 bpm), where, what kind, its colours and size. |
| `render.js` | Opens the scene in headless Chromium (Playwright), captures every frame at 30 fps and pipes them to ffmpeg. |
| `build.sh` | Renders both versions and encodes the finished, silent files into `dist/`. |

## Rebuild

You need Node.js with Playwright and its Chromium (`npm i -g playwright && npx playwright install chromium`),
and ffmpeg.

```sh
./build.sh           # about 10 minutes; prints the size of each file at the end
```

Put `WORK=/some/folder` in front of the command to keep the near-lossless masters instead of using a
temporary folder.

## Make changes

- **Words:** edit `WORDS` in `scene.js`. Long lines wrap by themselves.
- **When the words change:** `CARDS` in `scene.js`. The sections start on bars given in `show.json`
  (`sections`); bar 1 starts at `lead` seconds and each bar is 4 beats at `bpm`.
- **Fireworks:** one line per firework in `show.json`. `type` is `peony` (a sphere of stars), `ring`,
  `willow` (long, drooping gold trails) or `glitter` (twinkling stars). `colors` takes one or two of gold, white,
  magenta, cyan, green, red, purple and orange (the second is the colour they change to). `size` scales the
  burst, `rise` is how long the rocket climbs, and `far` makes a small, dim one over the distant city.
  `x` and `y` are fractions of the widescreen frame. Keep them clear of the words in the middle.
- **The sermon thumbnail:** its words are in `WORDS` (`sermonEyebrow`, `sermonTitle`, `sermonPreacher`) and its
  layout in `POSTERS.thumbnail` in `scene.js`; it is drawn over the video's frame at 53.4 s. Render it on its
  own with `node render.js poster 1280 720 thumbnail dist/lifesource-2027-year-of-elevation-sermon-thumbnail.jpg`.
- **The logo firework:** `logo` in `show.json` sets when it bursts and how long its rocket climbs.
- **Check frames without rendering the whole video:**
  `node render.js stills 1920 1080 /tmp/stills 5,26.6,46,53.5` (use `1080 1920` for the upright version).
- **Live preview in a browser:** run `python3 -m http.server` in the `tools/` folder, then open
  `http://localhost:8000/newyear-video/scene.html?play` (add `&w=1080&h=1920` for upright). Click to restart.

# Christmas video — source

This folder makes the Christmas video. Everything is generated from code, so there are no stock clips,
photos, recordings or samples, and no licences to track. `build.sh` writes:

- `../../video/`: the 720p copy that plays on the website, and its poster, thumbnail and link-preview images.
- `dist/`: full-quality copies for the church to share itself: widescreen HD 1920 × 1080 and upright
  1080 × 1920 for WhatsApp Status. It also gets three stills for YouTube, in the same style:
  - the **end screen** for the Sunday service: a 16:9 "Merry Christmas" still in 1920 × 1080 and 3840 × 2160 (4K);
  - the **channel banner** for the Christmas sermon, *Celebrating Christmas the Godly Way* with
    Rev. Sospeter Kaunda: 2560 × 1440, with every word inside YouTube's safe area for phones (1546 × 423);
  - the **thumbnail** for the sermon video, 1280 × 720.

  This folder is git-ignored and **not published**.
  The website deliberately offers no downloads, so don't move these files into the site.

| File | What it does |
| --- | --- |
| `soundtrack.py` | Composes and synthesises the music: an instrumental *Silent Night* (public domain tune) for celesta, flute, harp, strings and bass, with hall reverb. Needs only `numpy`. |
| `scene.html` + `scene.js` | Draws the picture on a canvas: the night sky, the star, the hills, acacias, the town, the stable, the wise men and all the words. `WORDS` at the top of `scene.js` holds every line of text. |
| `render.js` | Opens the scene in headless Chromium (Playwright), captures every frame at 30 fps and pipes them to ffmpeg. |
| `build.sh` | Runs everything and writes the finished files to `../../video/` and `dist/`. |
| `fonts/` | Cormorant Garamond, Great Vibes and Montserrat (SIL Open Font License; see `fonts/README.txt`). |

## Rebuild

You need Python 3 with numpy, Node.js with Playwright and its Chromium (`npm i -g playwright && npx playwright install chromium`), and ffmpeg.

```sh
./build.sh           # about 10 minutes; prints the size of each file at the end
```

Put `WORK=/some/folder` in front of the command to keep the working files (the soundtrack and
near-lossless masters) instead of using a temporary folder.

## Make changes

- **Words:** edit `WORDS` in `scene.js`. Long lines wrap by themselves.
- **Timing:** each text card is timed to the music in `VIDEO_CARDS` in `scene.js`, using `M(n)`, the start of
  bar *n* of the melody. The tempo (`BPM`) and length (`DURATION`) are set in both `scene.js` and
  `soundtrack.py`, so change them in both files. Keep the video under 60 seconds so it fits in one WhatsApp Status.
- **Next year:** change the year in `WORDS.newYear` and `NAME` in `build.sh`, then update the file names in
  `christmas.html`, the home-page band in `index.html`, and the site README.
- **YouTube stills:** each is a poster in `POSTERS` in `scene.js`, drawn over the same scene as the video
  with the logo where the star shines. Their words are in `WORDS`; `POSTERS` sets the sizes and spacing.
  `build.sh` renders all of them; to render one on its own, without rebuilding the video, run for example
  `node render.js poster 2560 1440 banner dist/lifesource-christmas-2026-youtube-banner.png`.
  - `youtube`, the end screen (1920 × 1080, or 3840 × 2160 for 4K): the words stay in the top two thirds
    and the lower third is only scenery, so YouTube's end-screen elements (subscribe button, next video)
    can sit there without covering any text.
  - `banner`, the channel banner (2560 × 1440): TVs show all of it, computers only the middle band and
    phones only the centre 1546 × 423, so every word sits inside that centre. The logo above shows on TVs only.
  - `thumbnail`, the sermon video's thumbnail (1280 × 720): the title is big enough to read in search results.
- **Check a frame without rendering the whole video:**
  `node render.js stills 1920 1080 /tmp/stills 7.5,22,41,55` (use `1080 1920` for the vertical version).
- **Live preview in a browser:** `python3 -m http.server` in this folder, then open
  `http://localhost:8000/scene.html?play` (add `&w=1080&h=1920` for vertical). Click to play with sound;
  this needs `soundtrack.wav` in this folder (`python3 soundtrack.py soundtrack.wav`).

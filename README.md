# Life Source Church Kenya — website

A fast, mobile-friendly static website for **Life Source Church Kenya — An Oasis of Healing**.
Plain HTML, CSS and JavaScript: no build step, no frameworks, and no external fonts or CDNs, so it
loads quickly even on slow mobile data and can be hosted anywhere for free. (The one web font, Great Vibes
for this year's theme title, is stored in `fonts/` on the site itself.)

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home — welcome, **next gathering** card, **this week** at a glance, the **theme for 2027**, pastors, what we're about, first-visit guide |
| `about.html` | Our name, **our pastors**, mission & vision, what we believe, values |
| `events.html` | Sunday service and midweek gatherings in detail, with **Add to calendar** buttons |
| `give.html` | **M-PESA till number** with a copy button and step-by-step instructions |
| `contact.html` | Contact details, map, and a message / prayer-request form |
| `christmas.html` | **Christmas 2026** — the Christmas video, with a WhatsApp share button (seasonal) |
| `404.html` | Friendly "page not found" page |

**Finding your way:** on computers the pages are in the menu at the top. On phones and tablets they are in a
**tab bar at the bottom of the screen** (Home, About, Events, Give, Contact), in easy reach of a thumb, and
the top shows the logo and a *Join us* button. The tab bar steps aside while a visitor types (for example in
the contact form). It is in every page's HTML, after the footer, so it works without JavaScript too; if you
add a page to the menu, add it to the tab bar as well.

**What's on now:** the home page's *Gather with us* list and the *Events* page mark the next gathering
(*Up next: tomorrow at 9:30 am*). While a gathering is on it says *Happening now*, and for the online ones
the *Join on Google Meet* button turns gold. For Sunday the home page offers *Get directions*.

## Weekly schedule

All times are East Africa Time (EAT).

| Gathering | When |
| --- | --- |
| **Sunday Service** | Every Sunday, 9:30 am – 12:30 pm: **prayers** from 9:30, **worship** 10:00 – 11:00, **sermon** 11:00 – 12:30 |
| **Tuesday Prayers** | Every Tuesday, 8:00 – 9:00 pm — **online on Google Meet** |
| **Thursday Bible Study** | Every Thursday, 8:00 – 9:00 pm — **online on Google Meet** |

The home page's "Up next / Happening now" card is calculated in Kenyan time, whatever time zone the
visitor is in. Each event has *Google Calendar* and *Apple / Outlook (.ics)* buttons that create a
**weekly recurring** event.

### Changing or adding an event

Each event appears twice, with the same `data-` values: as an `<article class="event-card" data-event ...>`
card on `events.html`, and as an `<li class="week__item" data-event ...>` row in the *Gather with us* list on
`index.html`:

```html
<article class="event-card event-card--tue" data-event
         data-title="Tuesday Prayers"
         data-day="2" data-start="20:00" data-end="21:00"
         data-desc="Shown in calendar invites">
```

- `data-day`: `0` = Sunday, `1` = Monday … `6` = Saturday
- `data-online`: present on events held online (Tuesday and Thursday). Online events get the Google Meet link as their
  calendar location and a "Join on Google Meet" button; events without it (Sunday) use the church's map location.
- `data-start` / `data-end`: 24-hour time in Kenyan time (`20:00` = 8:00 pm). Sunday Service uses `09:30` – `12:30`.

To add one, copy an existing card on `events.html` and an existing row on `index.html`, and change those
values and the visible text in both. The "next gathering" card, the *Up next* markers and the calendar
buttons pick it up automatically. Times are also written out as plain text in several places — the event
cards and chips, the *Join online* card and how-to on `events.html`, the page descriptions, the "Weekly gatherings"
list in the footer of every page, and `contact.html` — so search all the pages for the old time (for example `8:00`)
and update every match.

> **Assumptions to check**
> - Thursday Bible Study was given as "8:00 to 9:00" — shown as **8:00 – 9:00 pm**, like Tuesday.
> - No end time was given for Sunday prayers, so the service is shown as one block, **9:30 am – 12:30 pm**,
>   with prayers *starting* at 9:30 (and worship following at 10:00).

## Giving (M-PESA)

The Buy Goods **till number 157 8373** is on `give.html`. If it ever changes, search that file for `157`
and update every occurrence (the big number, the how-to step and the page description). The copy
button reads the number from the page, so it updates automatically.

The page tells givers to check the business name on the M-PESA confirmation screen before they confirm —
worth making sure your till is registered under a name your church family will recognise.

## Pastors

**Rev. Sospeter Kaunda** and **Rev. Millicent Kaunda** are listed on `about.html` (and named together as
"Rev. Sospeter and Millicent Kaunda" on the home page, the Christmas page and in the Christmas video). They
currently show monogram circles. To add photos, replace each
`<div class="avatar" aria-hidden="true">SK</div>` with
`<img class="avatar" src="img/pastor-sospeter.jpg" alt="Rev. Sospeter Kaunda">` (square photos, at least 220 px, work best).
Bios, titles (e.g. "Senior Pastor") and a short welcome message can be added to those cards too.

## Contact details

Everything lives in **`js/site-config.js`**. What's set so far:

- **Email:** `info@lifesourcechurch254.co.ke` — shown on the Contact page and in the footer of every page, and it
  powers the contact form's **Send via email** button.
- **Google Maps location:** the pin is "Life Source Church 254" (see *The map* below).
- **Google Meet link:** `meetUrl` — the link for the online Tuesday and Thursday meetings
  (`https://meet.google.com/vti-ypyp-hys`). It powers the **Join on Google Meet** buttons on the Home, Events and
  Contact pages, the join button in the home page's "Up next / Happening now" card, and the location in the
  calendar invites. It's the same link every week and must start with `https://`. To change it, edit `meetUrl` in
  `js/site-config.js` **and** search the `.html` files for the old link and replace it there too — it's also written
  into `index.html`, `events.html` and `contact.html` so the link still works for anyone whose browser doesn't run
  JavaScript. People who already saved the Tuesday/Thursday events to their calendar before the move online should
  delete the old entry and add it again from the Events page.

  > Free Google accounts may limit group video calls to about 60 minutes. The Tuesday and Thursday meetings are
  > exactly 60 minutes long, so if the host starts the call early it could end before 9:00 pm. Check which account
  > created the link, or have the host start the meeting at 8:00 pm.

Still empty: **phone**, **WhatsApp** and the **street address** text. Add them there and they appear
automatically in the footer, on the Contact page and in calendar invites. **Anything left empty is hidden**, so
the site never shows blank or broken details. The contact form opens a pre-written message in **WhatsApp**
and/or **email** (whichever are configured) — there's no server to run and no spam inbox to manage — and its
small print adjusts to match. Adding a WhatsApp number also switches on a "Send via WhatsApp" button.

> The email address only works if the mailbox exists. Make sure `info@lifesourcechurch254.co.ke` is set up with
> an email provider (many registrars include mailboxes, or use Zoho / Google Workspace) and send yourself a test
> message. If you later connect the domain to this website, keep the provider's **MX** records when adding the
> website's `A` / `CNAME` records.

### The map

`mapEmbedUrl` is the live map on the Contact page and `mapLinkUrl` is the "Get directions" link used on the
Contact, Home and Events pages, the footer and calendar invites. The embedded map currently shows Google's
**satellite** view; to show the normal road map instead, change `!5e1` to `!5e0` in the `mapEmbedUrl` value.
To change the location, use Google Maps → Share → **Embed a map** (copy only the `src="…"` address) and Share →
**Copy link**.

## Logo and colours

The logo mark in `img/` was **traced to SVG from the image supplied** (the original file wasn't
available to the build), and the name is live text in the logo's blue-to-gold gradient:

- `img/logo-mark.svg` — full colour (used on light backgrounds)
- `img/logo-mark-light.svg` — light-cross version (used in the footer and in dark mode)
- `img/favicon.svg` — browser-tab icon

To use the original artwork instead, replace those SVGs with exported versions (a transparent-background
SVG is ideal; the header expects a tall, narrow mark, about 26 × 50 px — adjust `.brand img` in
`css/styles.css` if yours differs). Brand colours are the variables at the top of `css/styles.css`
(`--brand` blue, `--accent` gold). The site follows each visitor's light / dark mode setting.

## Animations

The site uses calm, slow-settling animation, all of it decoration:

- **The church's mark (home page):** as the page opens, the logo beside the church's name comes together:
  the two arms of the cross meet, the living water pours down from it, and the dove comes down to rest on
  top while a soft light gathers behind. Then the words come in.
- **Page headers:** the words rise in one after another, and the heading comes into focus. Behind them a
  soft gold light drifts and slow ripples spread like water from a spring. The Christmas sections have
  twinkling stars and the odd shooting star instead.
- **Theme for 2027 (home page):** golden sparks rise slowly through a night sky. When a visitor reaches it,
  *2027* rises with a glint of light and *The Year of Elevation* writes itself in, as in the New Year video.
- **Scrolling:** sections and cards rise into view as you reach them, one after another, with small
  details (icons, step numbers, the Sunday timeline) settling in just after.
- **Hover (computer mouse):** cards lift a little and buttons catch a band of light.
- **Moving between pages:** a soft cross-fade in browsers that support it (Chrome, Edge, Safari), while the
  header and tab bar stay still and the highlight on the current page glides to the new one. Other browsers
  just open the page as usual.

Visitors who have turned on **"reduce motion"** in their phone or computer settings see a still site.
Without JavaScript the page headers still animate, but the scrolling effects are skipped, so nothing is
ever hidden.
The styles are in the *Motion* block at the end of `css/styles.css`. The scroll reveal and background
details are in the *Motion* part of `js/main.js`. To leave an element out of the scroll reveal, remove its
`data-reveal` attribute.

## Christmas video

A 58-second Christmas greeting video, made for this site. It plays in a Christmas band near the top of
the **home page** and on the **Christmas page** (`christmas.html`), which also has the words of the video
and a WhatsApp share button.

**The video plays by itself** as soon as it is on screen, on both pages. Browsers only allow sound once a
visitor has interacted with the site: someone who clicks through from another page of the site usually
hears it straight away, while someone who has just arrived (from WhatsApp, a search or a bookmark) sees it
play silently with a **Play with sound** button, which starts it again from the beginning with sound. The
video file is only downloaded when a visitor reaches it, so visitors who never scroll that far don't use
the data. A silent video pauses while scrolled out of view and
carries on when it comes back. At the end it shows its cover picture again and doesn't repeat. Visitors
with "reduce motion" or data saver turned on press play themselves, to spare them movement or mobile data.

**Visitors can watch the video but the site offers no way to download it.** There are no download
buttons, and the player's own download option and right-click "Save video as" are switched off. Visitors
can share the page link on WhatsApp instead. This stops casual downloading only: a video that plays in a
browser can always be captured by someone determined to.

| File in `video/` | What it's for |
| --- | --- |
| `lifesource-christmas-2026-web.mp4` | The 720p copy that plays on the home page and the Christmas page (small, kind to visitors' data) |
| `lifesource-christmas-2026-poster.jpg`, `-share.jpg` | Still frames: the players' cover image, and the WhatsApp / Facebook link preview |
| `lifesource-christmas-2026-thumb.jpg` | A small thumbnail, not used on the site at the moment |

Full-quality copies for the church's own use are **not** on the website. They are a widescreen
1920 × 1080 version (projector, YouTube, Facebook) and an upright 1080 × 1920 version (WhatsApp Status,
Stories, TikTok). `tools/christmas-video/build.sh` writes them to `tools/christmas-video/dist/`, a folder that
is never committed, so share them with church leaders directly. The same folder gets stills for YouTube in
the video's style (see `tools/christmas-video/README.md`): the 16:9 **end screen** for the Sunday service
("Merry Christmas", in 1080p and 4K), and the **channel banner** (2560 × 1440) and **video thumbnail**
(1280 × 720) for the sermon *Celebrating Christmas the Godly Way* with Rev. Sospeter Kaunda.

The video shows a starry night over Kenyan hills with acacia trees: the star of Bethlehem shines on the
stable, the wise men cross the hills, and the words appear in turn. They are Luke 2:11 and John 1:4 (NIV),
*"Jesus is the Source of Life"*, **Merry Christmas / Heri ya Krismasi**, a greeting from Rev. Sospeter &
Millicent Kaunda and the church family with a New Year 2027 wish, and an end card with the logo,
service times and the website address **lifesourcechurch254.co.ke**. The full wording is on the Christmas page, under *The words in the
video*. The music is an instrumental arrangement of **Silent Night** (Gruber, 1818), made for this video.
The tune is public domain and the video contains no recordings or samples, so the church can upload it to
YouTube or Facebook without copyright claims. It is under 60 seconds, so it fits in one WhatsApp Status.

The link preview (`og:image` on `christmas.html`) and the video details for search engines use the full
`https://pizzatechies.github.io/lifesource/` address. If you connect your own domain, update those addresses
in `christmas.html` (the old address keeps working, because GitHub redirects it).

**After the Christmas season:** the Christmas band came off the home page in January 2027, and the theme
for 2027 took its place. `christmas.html` and the `video/` folder are still online for anyone with the link
(it is no longer in the site's menus). To show the video on the home page again next Christmas, put back the
`<section class="xmas-band">` block from the Git history of `index.html`; its styles are still in
`css/styles.css`.

**Changing the words or making next year's video:** the video is generated from code in
`tools/christmas-video/`. Edit the text in `WORDS` at the top of `scene.js`, then run `build.sh`. The
folder's `README.md` explains how. If the wording changes, also update *The words in the video* on
`christmas.html`.

## Theme for 2027

Below *Gather with us*, the home page shows the church's theme for the year: **2027, The Year of
Elevation**, with Isaiah 40:31 (*"…They will soar on wings like eagles"*) and a button to share it on
WhatsApp. The title is in the same gold script as the New Year video and the sermon thumbnail.

- **The sermon button:** paste the YouTube link of Rev. Millicent Kaunda's sermon on the theme into
  `sermonUrl` in `js/site-config.js`, and a *Watch Rev. Millicent Kaunda's sermon* button appears. Left
  empty, there is no button.
- **Next year:** change the year, the title and the verse in the `<section class="theme-band">` block of
  `index.html` (it is marked with a comment), and the wording of its WhatsApp button. To take the section
  away, delete that block.

## New Year video

A silent, 58-second **Happy New Year 2027** video that ends with the church's theme for the year,
**2027, The Year of Elevation**: a rocket climbs and bursts, and its sparks gather into the church logo
amid fireworks. Before that it shows thanks for 2026, Isaiah 40:31, a countdown, and a greeting from
Rev. Sospeter & Millicent Kaunda. It has no audio track.

It is made in `tools/newyear-video/` (see the `README.md` there). `build.sh` writes a widescreen
1920 × 1080 copy and an upright 1080 × 1920 copy to `tools/newyear-video/dist/`, which is never
committed, along with the YouTube thumbnail for the sermon *2027, The Year of Elevation* with Rev. Millicent
Kaunda (1280 × 720). The video is not on the website.

## Content to review

The wording on **About** (mission, vision, statement of belief, values) and the descriptions of each
gathering are **drafts written in a general, mainstream Christian voice** — please have your pastors
review and edit them so they reflect your church's own beliefs. Scripture quotations are from the NIV.

## Not included yet (needs your input)

- **Photos** of the church, services and pastors.
- **Street address as text** (optional) — the map and "Get directions" link are already set up; add `address` in
  `js/site-config.js` if you'd also like the written address to show.
- **Link-preview image** — for WhatsApp/Facebook previews, add once the domain is known:
  `<meta property="og:image" content="https://YOUR-DOMAIN/img/preview.png">` (1200 × 630 px).

## Preview locally

```sh
python3 -m http.server 8000     # then open http://localhost:8000
```

(Or just double-click `index.html`.)

## Publishing (GitHub Pages)

The site is published with **GitHub Pages**, set to **Deploy from a branch** (the repository's default
branch, `/ (root)` folder). Live address: **https://pizzatechies.github.io/lifesource/**

**Every push to the default branch republishes the site automatically**, usually within a minute or two.
You can watch it under the repository's **Actions** tab (a run called *pages build and deployment*); a green
tick means it's live. There is nothing to build or upload by hand.

- **Seeing your changes:** after the run finishes, hard-refresh the page (Ctrl/Cmd + Shift + R, or reopen the
  tab). Browsers can hold on to the old CSS/JS for up to ~10 minutes, so edits to `js/site-config.js`
  (your contact details) may take a little longer to appear for visitors.
- **Everything in the repository's root folder is public** at the site address (and the repository itself is
  public), so never commit passwords or private information.
- The setting lives at **Settings → Pages → Build and deployment**. If you ever rename the default branch
  (for example to `main`), check that **Source** still points at the new branch name.
- **Custom domain: not connected for now.** The site runs at **https://pizzatechies.github.io/lifesource/**. When
  you're ready to use your own domain (`lifesourcechurch254.co.ke`), first make the DNS records below work at
  your domain registrar (the company you bought the domain from), and only then connect it in GitHub — doing
  it in this order avoids the site disappearing while DNS catches up:

  | Type | Name / Host | Value |
  | --- | --- | --- |
  | A | `@` (the bare domain) | `185.199.108.153` |
  | A | `@` | `185.199.109.153` |
  | A | `@` | `185.199.110.153` |
  | A | `@` | `185.199.111.153` |
  | CNAME | `www` | `pizzatechies.github.io` |

  Remove any old "parking page" or "URL forwarding" records for the same names, and make sure the domain's
  nameservers are the ones where you added the records. DNS changes can take from a few minutes up to 48
  hours. Then go to **Settings → Pages → Custom domain**, enter the domain and press **Save** (GitHub adds a
  `CNAME` file to the repository by itself). When it shows *DNS check successful*, tick **Enforce HTTPS**.
  The `github.io` address then redirects to your domain automatically. **To disconnect the domain again:**
  Settings → Pages → Custom domain → **Remove**. If GitHub's records ever change, its guide
  *"Managing a custom domain for your GitHub Pages site"* always has the current ones.

`404.html` is fully self-contained (inline logo and styles), so it displays correctly at any depth. On a
`*.github.io/<repo>/` address its "Back to the home page" button automatically points at `/<repo>/`; on a
custom domain it points at `/`.

### Other hosts

The folder is plain static files, so it also works on **Netlify** or **Cloudflare Pages** (no build
command, publish directory `/`) or by drag-and-drop.

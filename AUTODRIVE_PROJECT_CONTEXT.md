# AutoDrive Salisbury Plain — Project Context (single source of truth)

**This is the one file to read first.** It replaces the older handoff notes and is kept
current. Any Claude Code session (on Mac, phone, or the web app) should start here before
touching the site. Last verified against the live code: **2026-12-31**.

> The other markdown files in this repo are historical and superseded:
> - `Summary Website.md` — **OUTDATED**, describes an old black/industrial design that no
>   longer exists. Ignore for design decisions.
> - `HANDOFF.md` — earlier full brief; mostly still accurate but predates the two-phone
>   split, reviews section, GA4, and the $129 offer. Superseded by this file.
> - `HANDOFF_video_background.md` — still-useful tuning notes for the services video
>   background, but its file paths point to an old Mac. Knobs summarised in §9 below.

---

## 1. How to continue this work from anywhere (Mac / phone / web)

Everything that matters lives in this git repo, so you never need your own computer:

> **⚠ More than one session edits this repo (Mac + phone/web) — this has already caused one collision. Before ANY edits, `git pull` (or `git fetch` then reset to `origin/<branch>`) so you have the latest, and never run two sessions editing the same branch at the same time, or you will overwrite each other's work.**
>
> **⚠ Neither AI session can SEE the rendered website.** A local (Mac) session can `curl` the live/preview URLs to confirm the *code* deployed (correct markup, version, content) but cannot judge how it *looks*; a cloud/phone session is network-restricted and can't even fetch the site, so it is fully blind. **The owner is the visual check:** after pushing to `reviews-preview`, the owner opens the preview URL and confirms. Never claim a change is "verified" or "looks good" from an AI session — at most you confirmed the code was pushed. Ask the owner to look.

- **From the web or phone:** open the repo in Claude Code on the web
  (**claude.ai/code**), or the Claude mobile/desktop app, pick this repo
  (`stalins007/autodrive-salisbury-plain`), and just say what you want changed. Claude
  edits the files and pushes to the branch for you.
- **From your Mac:** `git pull`, edit, `git commit`, `git push` as normal — or run
  Claude Code locally in the repo folder.
- **To update this context itself:** just ask, e.g. *"open AUTODRIVE_PROJECT_CONTEXT.md and update
  the detailing prices"* — it's a normal file and gets committed like any other.
- **Auto-maintained:** the repo's `CLAUDE.md` instructs every session to read this file first
  and to update it (in the same commit) after every meaningful change, so it stays current
  without you having to remember. Bump the "Last verified" date above whenever you edit it.
The site is **plain static HTML/CSS/JS — no build step, no framework, no dependencies.**
Open `index.html` in a browser to preview, or run `python3 -m http.server 5050` from the
repo root (a launch config `autodrive-static` on port 5050 exists in `.claude/launch.json`).

### Hosting & deploy workflow (Cloudflare Pages — preview → verify → promote)

- **Host:** Cloudflare Pages, project **`autodrive-salisbury-plain`**.
- **Live / production:** **`main`** branch → auto-deploys to **autodrivesalisburyplain.com.au**.
- **Preview branch:** **`reviews-preview`** → preview at
  **https://reviews-preview.autodrive-salisbury-plain.pages.dev**
  (any branch also gets `<branch>.autodrive-salisbury-plain.pages.dev`).
- **The rule:** make every change on **`reviews-preview`** and push → owner checks the preview
  URL → **only when the owner approves, merge `reviews-preview` into `main`** to go live. Do
  **not** push to `main` directly. Keep `reviews-preview` current with `main` so previews
  reflect the true live baseline plus the pending change.
- **⚠ CSS/JS cache-busting (mandatory):** Cloudflare serves CSS/JS with a 4-hour browser
  cache and the `_headers` no-cache override does **not** stick. So **whenever you edit
  `styles.css` or `main.js`, bump the `?v=` query on their `<link>`/`<script>` tags in EVERY
  html page** (all root pages + any subpages). Current version: **`?v=107`** → next `?v=108`. (`assets/js/leadsrc.js` carries the same ?v= and is bumped with main.js.)
  (Note: this figure drifts if a session forgets to update it — always trust the actual `?v=`
  in the HTML over this note. It was at v=34 on 2026-07-22.)
  (As of 2026-07-22 the six `services/` subpages are now versioned too — previously they had
  no `?v=`; keep them in lockstep with the root pages from now on.)
  Skipping this makes returning visitors see stale styling.

---

## 2. Business facts (source of truth — keep accurate)

- **Name:** AutoDrive Salisbury Plain — Car Service & Repair Centre
- **Positioning:** Adelaide's trusted one-stop automotive care centre. Dealer-quality
  servicing at independent prices, all makes & models.
- **Phone — ONE number for everything (as of 2026-07-22):** **+61 432 520 230**
  (`0432 520 230`). Used for calls, `tel:` links, WhatsApp, SMS, and the JSON-LD `telephone`.
  - `tel:` form: `tel:+61432520230` · WhatsApp: `https://wa.me/61432520230`
  - *History:* the site previously split calls (247 691) from messages (520 230); the owner
    consolidated everything onto **520 230** on 2026-07-22. The old 247 691 number is no longer
    used anywhere. See §3.
- **Email:** autodrive5109@gmail.com
- **Address (single location — servicing, repairs, detailing AND used cars):**
  6 Lolands Rd, Salisbury Plain SA 5109
  - *Note:* the former Valley View used-car showroom (779–781 North East Road SA 5093) was
    **removed everywhere** on 2026-07-18 — the site now shows only the one address. "Showroom"
    still appears as a label (e.g. "Call the Showroom") but no longer as a separate location.
- **Hours:** Mon–Fri 9:30am–5:30pm · Sat 9:30am–3:30pm · Sun closed. **Opens 9:30 am every open day, everywhere (Jitty via owner, 2026-11-25).** Never show 8:30 or 9:00 as an opening time. LIVE 2026-11-25 (owner: "change it everywhere"), changed that day: the six `services/*` footers, the `/cars` footer, Jitty's business card on each car page ("Monday to Friday: 9:30 am to 5:30 pm" + "Saturday: 9:30 am to 3:30 pm") and the dealer terms panel on both car pages ("Monday to Friday 9:30 am to 5:30 pm, Saturday 9:30 am to 3:30 pm, closed Sunday."). **The Google Business Profile hours are the one source of truth (owner, 2026-11-25): every place on the site shows exactly these hours, closing times included.** Main page footers, the contact card and the schema already said 9:30 (since July).
- **Socials:** Instagram `@autodrive_salisburyplain` · Facebook page id `61560815001969`
- **Service areas:** Adelaide CBD, Mawson Lakes, Salisbury, Elizabeth, Munno Para,
  Playford, Angle Vale, Riverlea, Virginia, Blakeview, Gawler.

**Services (mechanical):** logbook & general servicing, standard & minor service, brakes
& suspension, diagnostics & mechanical repairs, diesel & DPF, 4WD service & upgrades, ECU
programming & electronics, air conditioning, fuel injector, radiator & cooling, exhausts
& batteries, steering & alignment.
**Detailing:** paint correction, ceramic coating, interior, pre-sale, headlight
restoration, engine bay, window tinting, cosmetic touch-ups, premium hand wash.
**Used cars:** stock ~$5,000–$40,000, workshop-inspected & road-ready (**never say "accident-free"**: owner removed it site-wide 2026-09-24 because PPSR-listed repaired cars are stocked), 3 months free
rego, optional 12–36 month warranty, roadside assistance, post-sale discounted repairs.

---

## 3. Phone number — now ONE number site-wide (520 230)

**As of 2026-07-22 the two-phone split is retired.** Every number on the site — calls,
`tel:` links, WhatsApp `wa.me` links, SMS booking, and the JSON-LD `"telephone"` — is
**+61 432 520 230**. When adding markup, use `tel:+61432520230` and `wa.me/61432520230`.

Verified consistent across all pages (root pages *and* the six `services/` subpages):
all `tel:` = 520 230, all `wa.me` = 520 230, all schema `"telephone"` = 520 230. The old
call number **247 691 is gone** — do not reintroduce it.

---

## 4. Brand & design tokens (LOCKED — keep identical)

Current design is the red/white **"garage-premium"** look. Tokens live in
`assets/css/styles.css` (root `styles.css`) under `:root`:

```
--brand-red:    #C01418   /* primary accent: CTAs, icons, numerals, highlights */
--brand-red-dk: #930E12   /* hover / pressed */
--ink-black:    #0E0E0E   /* headings, header/footer surfaces */
--charcoal:     #1C1C1E
--grey-700:     #3F3F46   /* body text on light */
--grey-500:     #6B7280
--grey-300:     #D4D4D8
--grey-100:     #ECECEE
--off-white:    #F7F7F8   /* light section backgrounds */
--white:        #FFFFFF
```

- **Fonts:** `Anton` for display/headings (uppercase, condensed, industrial); `Inter` for
  body. Loaded from Google Fonts.
- **Feel:** bold, sporty, high-contrast "garage-premium". Red is an *accent*, not a large
  fill. Generous whitespace, tight-rounded corners, soft shadows, thin red accent motif.
- The red is intentionally the darker `#C01418` (brightened *down* from `#E11B1B` at the
  owner's request). **Don't revert it.**

---

## 5. File structure

**Primary pages (the owner's canonical list, linked in the nav):**
```
autodrive-salisbury-plain/
├── index.html                 # Home
├── services.html              # Services overview
├── detailings.html            # Car Detailing
├── paint-panel.html           # Paint & Panel Repair (4th service)
├── used-cars.html             # Used cars
├── contact.html               # Contact + booking form + Google Map
├── find-my-car.html           # Car-finding programme application (Instagram bio link, unlisted, noindex)
├── cars.html                  # Cars for sale: marketplace-style stock grid, "Book a test drive" under each car (§7g)
├── book-service.html          # Ads landing page for the Google Ads service campaign (LIVE, §7h)
├── mechanic-salisbury.html, logbook-service.html, <make>-service.html   # keyword-matched ads landing pages, GENERATED from book-service.html (PREVIEW ONLY, §7h)
├── car-service-salisbury.html # Salisbury SEO page (indexable, in sitemap; linked from the homepage "Salisbury Plain" and "Salisbury" area pills). PREVIEW ONLY 2026-12-09
├── tools/make-ad-pages.py     # builds those pages; run it after any change to book-service.html
├── functions/cars/[slug].js   # Cloudflare Pages Function: each car's own page at /cars/<slug> (§7g)
├── _routes.json               # runs that function for /cars/* only; everything else stays plain static
├── assets/
│   ├── css/styles.css
│   └── js/main.js             # mobile nav, scroll reveal, form handler, video labels
├── styles.css                 # active stylesheet referenced by the root pages
├── images/                    # real photos + logos (see §6)
├── 404.html                   # "Page not found" page (LIVE 2026-12-09, SEO chat): Cloudflare serves it with a 404 status for any address with no page (before, unknown addresses showed the homepage with status 200). noindex; all paths start with "/"; header/footer copied from a service page, so refresh it when those change
├── robots.txt, sitemap.xml, _headers
├── CLAUDE.md                  # working agreement (auto-loaded each session)
└── AUTODRIVE_PROJECT_CONTEXT.md   # ← this file
```

**Also present — `services/` SEO subpages** (`logbook-servicing`, `brakes-suspension`,
`diagnostics-repairs`, `diesel-dpf`, `4wd-service`, `air-conditioning`). These are NOT in the
owner's primary nav list above. Status to confirm: still live for local-search intent, or
being retired in favour of the root service pages? They currently exist and carry correct
phone numbers. Don't delete without the owner's say-so.

Root pages reference `styles.css` / `images/...`; pages in `services/` use `../`. Asset
URLs are version-stamped (`?v=`) to defeat stale CSS/JS caching — see the cache-busting rule
in §1. Keep the `?v=` query strings when editing links, and bump them on any CSS/JS change.

---

## 6. Image mapping (LOCKED — real assets in use)

Some real-photo filenames contain spaces and **must stay URL-encoded (`%20`)** in HTML/CSS.

| Used for | File in `images/` |
|----------|-------------------|
| Header logo (light bg) | `logo-traced.svg` (inlined `<svg class="logo-svg">` per header) |
| Footer logo (dark bg) | `logo-transparent.png` (transparent, white text) |
| Favicon / og:image / JSON-LD image | `logo-autodrive.png` |
| Watermark mark (CSS backgrounds) | `logo-mark.svg` |
| Home hero background (CSS) | `1. And working on cars .jpeg` → `1.%20And%20working%20on%20cars%20.jpeg` |
| About / diesel / brakes | `2. Man working on car .jpeg`, `1. And working on cars .jpeg` |
| Diagnostics image | `3. Man working on car .jpeg` |
| Detailing + air-con | `luxury-car.png` |
| Used-cars + 4WD | `family-car-service.png` |
| Services video background | `autodrive-hero-loop.mp4` (exploded-car loop) |

- **Logo (owner-approved):** keep the EXACT original artwork — the sporty **coupe**, not a
  sedan/hatch. Header uses a potrace vector of the real logo (`logo-traced.svg`), inlined so
  each layer (`#mark`, `#word-auto`, `#word-drive`, `#sub-salisbury`, `#sub-tagline`) is
  animatable; a light band sweeps on hover (off under reduced-motion). Colours per the real
  PNG: Auto = ink, Drive = red, sub-lines = ink. A faint coupe watermark backs `.cta-band`
  and `.page-hero`. Older variants (`logo-dark.png`, `logo-crushed.png`, `logo-light.png`)
  are unused but kept.
- The hero/about/diagnostics shots are **real photos of the owner in his actual workshop** —
  the site's strongest trust asset; keep them.
- `luxury-car.png` and `family-car-service.png` are **stand-ins** — swap for real detailing
  and used-car photos when available.

---

## 7. What's been added recently (already live — preserve)

- **Hero stock swiper on the homepage (added 2026-09-20, owner request).** The hero's intro
  paragraph ("Dealer-quality servicing, repairs, diagnostics…") is **gone**, replaced in the same
  slot by `.hstock` — a one-car-at-a-time swiper in the SAME red-and-white frame as the used-cars carousel
  (`.stock-carousel`): 2 px `--brand-red` border, red top bar ("In stock · car N of 4" — live, plus "View all ›"),
  photo filling the card width (5:3 crop), white body (ink title, grey Auto pill + detail line, brand-red Anton
  price), a **neutral dark "New stock"** flag on every car's photo, an **ink-black price**, and a **green "Enquire stock →"**
  button — the ONLY green in the card.
  - **COLOUR ROLES — researched 21 Sep, do not reshuffle without reading this.** Owner liked green but felt the
    red/green mix was "off"; it was green doing three jobs (flag + price + button). What the evidence says:
    (1) **CTA = isolation, not hue.** The famous "red beat green by 21 %" HubSpot test won because red was the only red
    on a green page; a button that matches a nearby badge "reads as decoration, not an action". So green goes on the
    button and NOWHERE else in the card; a red button in a red-framed card was equally wrong (blends into the brand).
    (2) **Never a red price without a real discount.** Red says "sale"; when the discount is small/absent the mismatch
    LOWERS perceived value (PMC9712978: red font 2.68 vs green 3.40 at a 3 % discount; red 2.57 vs neutral 3.58 at 5 %).
    Our cars are not discounted → price is neutral ink (the best-scoring option), which also keeps green exclusive.
    (3) **1 in 12 men are red-green colour-blind** and our brand red vs this green differ by only **1.15:1** in luminance —
    to them they are the same colour. So hierarchy cannot rest on colour: the button also carries an arrow, a filled pill
    shape and a position cue. Red = brand/structure (frame, bar, arrows) only.
  - **Frosted-glass buttons (owner, 21 Sep), hero only** (`.hero__actions .btn`, `.hstock__nav`, `.hstock__cta`). True
    backdrop blur is used only where a photo sits behind (the two hero buttons, the arrows). "Enquire" sits on the white
    card body — nothing to frost — so it gets the glass FINISH (top-lit gradient, hairline rim, sheen) but stays solid so
    the one action keeps its weight. **Contrast is measured from rendered pixels, not assumed:** Book a Service 6.7:1,
    Enquire 5.5:1 (4.97 worst), Message Jitty 13.9:1. White-on-light-glass for Message Jitty was tried and measured
    **3.62:1 — fails 4.5:1** — so it is light material + ink text. Re-measure if tints change.
  - **⚠ TEST PHONES AT THE REAL SAFARI VIEWPORT, NOT THE DEVICE HEIGHT (learned 21 Sep from the owner's screenshot).**
    With Safari's toolbars showing, an iPhone 15/16 Pro gives **~698 px**, not 852; the site header takes ~89 and the fixed
    `.mobile-bar` ~61, leaving **~547 px for the whole hero**. Earlier "fits above the fold" checks at 844 px were wrong and
    the hero buttons + reviews chip were hidden on the owner's phone. Real visible sizes to test: 393×698 (15/16 Pro),
    440×790 (Pro Max), 390×664 (13/14), 375×548 (SE). The pass condition is: `.hero__actions` and `.rating-chip` bottoms are
    above `.mobile-bar`'s top. Current spare: 45 / 100 / 23 / 81 px.
  - **Phone hero (owner's ruling, 21 Sep): the H1 keeps its ORIGINAL three-line size — do not shrink it.** The room comes
    from a SMALLER car card plus smaller hero buttons and reviews chip (`@media (max-width:759px)` + `.hero:has(.hstock)`).
    The card width is a variable (`--hs-w`; photo height `--hs-ph` derives from it and positions the arrows/dots) with
    **height tiers**: 236 px default, 288 px when the viewport is ≥760 tall, 214 px when ≤690, and **≤610 px (iPhone SE) the
    card turns SIDEWAYS** (photo left, details + Enquire right, both arrows on the photo). **Never go below ~200 px wide:**
    at 182 px the red bar wraps to two lines and the details row overflows the card (tried, measured, reverted).
    Spare room with a 3-line H1: 15 / 68 / 13 / 56 px — the owner's phone (393×698) is near its limit, so widening the
    card again means taking height from somewhere else (each +10 px of width costs +7.5 px of height at 4:3).
    The red bar just says **"In stock"** (owner, 21 Sep — no "car N of 4" count; the dots show position) and the price
    was taken down a size.
  - **Homepage car photos are ZOOMED OUT so the whole car sits inside the frame with margin** (owner: "bigger view of the
    car is important", even in the small card). `images/home-stock/*.jpg` (900×675) are built from the ORIGINALS by taking
    the car's bounding box + ~10 % margin and the smallest 4:3 window that holds it. The Corolla original is wide enough for
    a plain crop. Rio, Civic and Polo fill their photos edge to edge, so the scene is extended sideways — edges mirrored
    (tones stay continuous at the seam) then melted into a soft blur with a feathered mask; 7 %, 8 % and 21 % of the frame
    per side. The Polo is the weak one (tall composition, nose cut by the photo itself) — a new photo shot from further
    back would fix it. Bounding boxes used (fractions of the original): rio 0.03,0.385–0.99,0.735 · polo 0,0.215–1,0.885 ·
    corolla 0.14,0.295–0.755,0.835 · civic 0,0.265–1,0.575.
  - **Phone (superseded sizes below kept for history):** one car, card 304 px wide, centred, covering the middle of the hero (owner wanted Jitty's face only
    part-visible behind it). **Desktop (≥760 px): TWO cars side by side** in a 560 px frame — one small card looked
    lost on a big screen (owner, 21 Sep).
  - **Each card deep-links to its own listing** — `used-cars#car-<slug>`; `used-cars.html` articles carry
    `id="car-civic|car-polo|car-corolla|car-rio|car-mg|car-polo18|car-golf|car-tiguan|car-rio13|car-i20|car-xv|car-dualis"` and the stock carousel opens that car on load AND on `hashchange`
    (a second #car- link while already on the page does not reload the document — that bug is handled).
    **Deep-link gotcha fixed 1 Oct:** the browser's own anchor scroll moved the clipped carousel viewport sideways on
    top of the JS transform, so `#car-xv` opened the NEXT car intermittently; `pinScroll()` in `main.js` now holds the
    native scrollLeft at 0. Test deep links in a real browser on the deployed URL, not just by checking the HTML.
  - The card is one `<a>`, so "Enquire stock" is a styled `<span>`, not a nested `<a>` (invalid HTML) — the whole
    card is the tap target. Owner said "Inquire"; the site uses Australian "Enquire" everywhere, so it matches that.
  - **Lead-photo rule (owner, 21 Sep): every car opens on its FRONT THREE-QUARTER shot, and the homepage uses that
    same shot framed ZOOMED OUT so the whole car is visible** — never a tight crop of a bonnet. Gallery order in
    `used-cars.html` now leads with `civic-02`, `polo-03`, `corolla-05`, `rio-01`, `mg-01`, `polo18-01`, `golf-01`, `tiguan-01`, `rio13-01`, `i20-01`, `xv-01`, `dualis-01`. `images/home-stock/*.jpg` are
    900×675 (4:3) and cut from the ORIGINALS, not the 607×1080 gallery copies: originals live in
    `~/Downloads/Autodrive downloads/Car images/WhatsApp Unknown 2026-07-27…/<car>/` (Rio: the chat uploads). Cars that
    span their photo's width (Rio, Civic) are a full-width 4:3 crop centred on the car; the Corolla original is a level
    landscape shot and crops cleanly; the Polo is taller than wide in its photo, so the whole car sits on a blurred
    fill of the same photo. `corolla-05.jpg` was rebuilt from that landscape original (whole car on a blurred fill, 9:16)
    — the old file was the same photo squeezed into portrait on a tilt.
  - **`height: auto` on `.hstock__media img` is load-bearing** — the img's `height` attribute is a presentational
    hint that otherwise beats `auto` and defeats `aspect-ratio`, making the card ~2× too tall.
  - Arrows/dots sit at fixed `top` values matching the photo height: originally 90/160 px phone, 84/150 px
    desktop — now 112/206 px phone, 104/190 px desktop for the 4:3 photo (card width × 3/4). If the card width changes, retune those. Narrowing below ~228 px wraps the red bar onto two lines.
  Swipe is native CSS scroll-snap; `main.js` (`[data-hstock]`) steps by ONE CARD (not one viewport, so 2-up works),
  rebuilds the dots on resize, and disables an arrow at each end. On phones the hero's gaps are tightened
  (`.hero:has(.hstock)` rules) so the taller 4:3 card still leaves the rating chip above the fixed bottom bar (y≈751 of 844).
  Thumbs are 900×675 files in `images/home-stock/` so the
  hero stays fast — don't point these at the big gallery JPEGs.
  - **REMOVED from the homepage on 2026-12-09** (owner: new top section with the search box instead). The markup can be recovered from git (commit before "Homepage top section"); styles.css and main.js `[data-hstock]` still support it. Stock now only needs updating in `used-cars.html`.
  - Titles are one line (`nowrap` + ellipsis) with the transmission pill on the detail line, so every
    card renders the same height (verified 230 px each) whatever the car is called.
  - The removed paragraph's keywords still live in the meta description, the JSON-LD description and
    the body sections, so the SEO hit is minimal.

- **Never print a review COUNT on the site (owner, 21 Sep).** Both rating chips now read "5.0 Google rating" —
  the hero chip and the `.rating-badge` above the reviews. The old "19 Google reviews" went stale every time Jitty
  gained a review, and the count is not a claim worth maintaining. There is no `aggregateRating` JSON-LD, so
  nothing else to keep in step.
- **Reviews on PHONES are a left-right swipe strip (owner, 21 Sep).** They used to stack vertically, so reaching
  "General" meant a long scroll past every category. Under `@media (max-width:759px)` `.revcats` becomes a flex
  scroll-snap strip: one category per view at 85 % width (max 340 px) so the next card peeks, category dots below
  (built by `main.js`, which tracks the centred card), and the `‹ 1/4 ›` arrows are replaced by a bottom-right
  **"… see more reviews"** button that cycles that category's reviews and wraps. `.revcat--single` (Panel & Body,
  1 review) keeps an invisible control row so card heights stay level. **Desktop is unchanged** — 4-column grid,
  arrows + count, no dots, no see-more. Categories: Servicing 4, Diagnostics 2, Panel & Body 1, General 10.
  - ⚠ Specificity trap: the base `.revcat__ctrl button` rule styles the round arrows, so it is written
    `button:not(.revcat__more)`. The see-more is now scoped `.rev-card__who .revcat__more` and lives outside that
    row, so it is clear of it — keep it that way or the text button renders as a 30 px circle.
  - The footnote under the strip is just `Tap "more" to read a review in full.` + the red **Google review →** link.
    The old "Every one is a real, verified…" claim was dropped (owner, 21 Sep).
- **Customer reviews section** near the top of the homepage — real Google reviews, grouped
  by category, shortened to ~90-char snippets with a more/less toggle.
- **Google Analytics 4** (`G-5QT9NZ63W1`) with contact-event tracking on call/WhatsApp/form.
  - **Google Search Console (2026-12-07, owner asked):** URL-prefix property `https://autodrivesalisburyplain.com.au/` on Stalin's Google login, verified by the `google-site-verification` meta tag in `index.html` <head>. **Never remove that tag** (verification drops). LIVE and verified 2026-12-07. Verifying via the GA tag failed. Linked to Google Ads 2026-12-07 (Tools > Data manager > Search Console, status Linked) for the call-asset appeal. **Sitemap submitted 2026-12-08** (owner approved): `sitemap.xml`, status Success, 12 pages found. **Clean addresses (LIVE 2026-12-09, owner approved; SEO chat):** Cloudflare 308-redirects every `.html` address to the clean one (e.g. `/services.html` -> `/services`), so every canonical tag and `sitemap.xml` now use the clean address (homepage canonical = `/`); the sitemap also gained `/paint-panel`; `/car-service-salisbury` is in the preview sitemap only, so when the Salisbury page goes live keep the preview's sitemap.xml (`/find-my-car` and the ads pages stay out, they are noindex). New pages: canonical and sitemap entry WITHOUT `.html`. First data snapshot (one day, 6 Dec) is in `~/Downloads/Autodrive downloads/GBP baseline 2026-11-08.md`. **Linked to GA4 2026-12-08** (Admin > Product links > Search Console links, web stream "AutoDrive Website").
  - **Bing Places for Business (2026-12-08, owner: "set both up"):** listing "Autodrive Salisbury Plain" created on Stalin's Google login by a one-time import from the Google Business Profile verified instantly, status "Pending publish" (Bing says 7 to 12 days). Website link carries `utm_source=bing&utm_medium=profile`, so Bing visits and bookings show in GA4 as `bing / profile` (Google profile is `google / profile`). Google profile sync is ON, weekly (owner kept it, 2026-12-09): Bing says it overrides name, categories, location and photos only, so hours or phone changes must still be repeated in Bing by hand; check the website tag survives the first sync. **Bing Webmaster Tools (2026-12-09):** AutoDrive added to Stalin's existing Bing Webmaster account by import from Search Console (owner granted the read-only Google permission); sitemap came across, status Processing, data takes up to 48 hours. **Apple Business Connect: started, waiting on the owner's Apple Account sign-in.**
  - **Salisbury SEO page `/car-service-salisbury` (built 2026-12-09, LIVE 2026-12-09):** plain first version (headline, buttons, prices, drive times + map, services, reviews, FAQ), linked from the homepage "Salisbury Plain"/"Salisbury" pills and in the preview sitemap. On 9 Dec a long redesign was mistakenly applied here; the owner meant the HOMEPAGE, so that design moved to index.html and this page went back to its first version (with the site-wide fixes: "Message us on WhatsApp", "Hi AutoDrive", Book buttons open the booking window, no bottom bar).
  - **Team devices (LIVE 2026-12-02, owner):** open any page once with `?team=on` on a phone/laptop; it stores `ad_team` in localStorage and every GA config on that device sends `traffic_type: internal` (main.js and the inline tags on book-service, book-service-videos, cars, find-my-car). `?team=off` undoes it. A banner confirms. localStorage is per site, so do it on the live site (and separately on the preview if needed). GA4 Admin > Data filters > Internal Traffic (traffic_type = internal, Exclude) set to Active 2026-12-02.
- **Three-tier service pricing** on the home + services pages (`#service-special` section,
  added 2026-07-22 from the owner's pricing graphic — this **replaced** the old single "$129
  Basic Service special"). Tiers, all "from only" + T&Cs:
  - **Basic — from $149**: oil change (up to 5L), quality oil filter, comprehensive safety
    inspection, top up fluids, tyre pressure check, reset service reminder, upfront pricing.
  - **Standard — from $229 (⭐ Most Popular, highlighted card):** everything in Basic PLUS air
    filter, battery test, brake inspection, fault-code scan, detailed safety check, reminder
    reset, full road test.
  - **Logbook Servicing — from $329 (gold accent, the top tier):** renamed from "Premium" on
    2026-10-01 (owner: the Premium service no longer exists; logbook servicing takes its slot).
    Price and feature list unchanged: everything in Standard PLUS cabin air filter, fuel system
    treatment, detailed inspection report, extensive road test, priority booking, expert care,
    peace-of-mind guarantee. Gold styling still comes from the `pt-premium` / `tier--premium`
    CSS classes (names kept on purpose). WhatsApp prefill now reads "...book the Logbook
    Servicing (from $329)", so GA `whatsapp_click` link_urls change wording from that date.
  - **Responsive display (2026-07-22): comparison table on desktop, stacked cards on mobile
    (≤820px)** — the Apple/Stripe pattern; a sticky-sidebar table was tried and rejected as too
    cramped on phones (research: ~78% of pricing pages stack cards on mobile). Both blocks are
    in the `#service-special` section: `.ptable-wrap` (table, shown >820px) and `.tiers`
    (`.tier` cards, shown ≤820px) — the CSS toggles `display` at 820px. Heading asks *"What
    Does Your Car Want Today?"* (desire framing, not "we offer…"); each tier carries a "Your car
    wants the essentials / full protection / the best" tagline. Standard is highlighted ("Most
    Popular"), Logbook Servicing gold. Every Book CTA is a WhatsApp button (`data-ctx="service"`) with a
    **tier-named prefilled message** (GA `whatsapp_click` shows which tier). Keep BOTH blocks in
    sync if prices/features change. CSS: `.ptable*` and `.tier*` at the end of `styles.css`.
  - **These prices are owner-set — confirm before changing.** Note the Basic tier is **$149**
    now (superseded the earlier $129 promo).
- **Mobile booking overhaul** — message-first flow with a qualifier, calendar, and SMS form.
- **Vehicle-info step (added 2026-07-27, `assets/js/main.js`, the `dateask` modal):** for
  **service, detailing, and paint & panel** enquiries only, after the visitor picks a date the
  modal now also asks for **car make**, **model**, **year** (mandatory, added 2026-08-14) and
  **odometer (km)** before opening WhatsApp —
  so Jitty gets an accurate-quote-ready message, e.g. *"…My car is free on Monday, 3 August.
  Car: Toyota Corolla, Odometer: 85,000 km."* Controlled by `CTX[ctx].vehicle = true/false` in
  main.js. **Used-car enquiries deliberately skip this step** (`CTX.cars.vehicle = false`) —
  a buyer browsing stock doesn't have "their car" details to give. **All three fields are
  REQUIRED (owner decision 2026-07-27):** "Continue to WhatsApp" stays blocked until make,
  model and odometer are filled — empty fields get an `is-invalid` red highlight and an
  inline error line. **The "Not sure yet? Just start the chat" skip button is REMOVED
  entirely from the modal (all steps, owner decision 2026-07-27)** — there is no bypass
  anywhere: the date is effectively mandatory too (the only way forward is picking one).
  This supersedes the earlier optional-fields choice — watch drop-off in GA
  (whatsapp_click vs vehicle_info_submitted) to judge the cost. Fires a
  `vehicle_info_submitted` GA event on success (make, model, km as separate params, plus
  `has_issue`). If adding a new WhatsApp CTA, set `vehicle: true` on its CTX entry (or via
  `data-ctx`) only if the enquiry is about the visitor's own car — not for browsing/buying
  flows.
  - **Optional issue box (added 2026-08-14, prompted by the first real lead — a customer
    hand-edited the prefilled message to describe an ABS fault):** SERVICING enquiries
    (`CTX.service.issue = true`) get an optional textarea on the vehicle step — labelled
    "In a few words, describe what's wrong (optional)" since 2026-08-14, **capped at 120
    characters** (maxlength + live 0/120 counter + submit-time clamp) so messages stay
    quick and to the point. **Since 2026-08-14 the optional box shows for ALL
    vehicle-collecting flows** — service, detailing AND paint & panel (`issue: true` on
    each CTX) — always after make/model/year/odometer; only the "Issues with my car"
    stream makes it required. Used-car flows have no vehicle step, so no box. If filled, the text is normalised by `tidy()` (collapse
    whitespace, strip space-before-punctuation, capitalise, ensure trailing full stop) and
    appended as `Issue: …` after the odometer in the WhatsApp message. Blank = omitted.
  - **"Car not running right?" stream (added 2026-08-14):** the generic Message-Jitty
    qualifier now has a FIFTH chip, directly under "General car service" — label "Car not
    running right?"; renamed 2026-08-14 to plain **"Issues with my car"**, no sub-line —
    owner wants the elaboration to happen in the follow-up questions, not on the chip.
    Its flow (`CTX.problem`): date step headed "When can we take a look?" → vehicle step
    where the issue box is **required** (`issueRequired: true`, same "In a few words,
    describe what's wrong" label without the optional tag) since describing the fault is the point of this stream. Base message:
    "Hi AutoDrive, my car is having some issues and I would like to get it checked."
  - **Voice: the customer talks to "us" (owner, 2026-12-09).** Every contact button says "Message us on WhatsApp" (never "Message/Ask Jitty"), and every pre-typed WhatsApp message starts "Hi AutoDrive," (was "Hi Jitty,"), in the HTML and in main.js. Jitty still appears as the mechanic and owner for credibility (headshot card, 14+ years), just not as the person you contact.
  - **Homepage top section redesigned (owner, 2026-12-09; LIVE same day):** `index.html` hero is now `section.sal-hero` (styles inline in index.html head, `.sal-*`): workshop photo under a dark wash, H1 "**One-stop** auto mechanic workshop", "6 Lolands Rd, Salisbury Plain", "All makes and models", the Jitty card (headshot, 14+ years, 5.0 on Google), normal size, a little lower; the three 14+/5.0/$149 tiles were removed 9 Dec as repetitive. A tried 'face band' on phones was rejected (looked staged); the photo sits as before. Then the **"What are you looking for?"** box (40-char limit, six buttons: Car service, Repairs & warning lights, Brakes, Paint & panel, Detailing, Used cars) that matches keywords to the right page (service/oil/price → `#service-special`, book → booking window, no match → "Message us on WhatsApp" with their words), then a sliding strip of 13 real Google reviews (pale see-through white cards; full width with arrows on computers). Computers: card centred alone. The old hero (H1 "Adelaide's trusted one-stop auto care centre", **In stock car carousel**, two buttons, rating chip) is gone, so the homepage no longer shows stock up top. GA: `hero_search` {match, page:"home"}. The old "What our customers say" review section (per-category `.revcat` carousels) was removed the same day so reviews don't show twice; `#reviews` now points at the hero strip. Section colours now alternate: dark hero, grey prices, white about, ….
  - **Phone rhythm pass (owner, 2026-12-09):** end of styles.css, `@media (max-width:760px)`: sections 2.6rem padding, section h2 1.8rem, compact cards / price tiers / buttons (`.btn--lg` .78rem 1.35rem) so the page below the hero matches the slimmer header; homepage on a 375 px phone went from ~11,500 px to ~9,300 px tall. Desktop unchanged. A lone inner-page hero button no longer stretches full width from 480 px up.
  - **WhatsApp lead source (owner via SEO chat; LIVE 2026-12-14, v=95, owner approved):** `assets/js/leadsrc.js` (before main.js on every page, on cars.html for /cars + /cars/<slug>, and capture-only on the entry pages find-my-car, book-service (+ every page make-ad-pages.py generates), book-service-videos, booking) keeps where the visitor came from for 90 days in localStorage `lead_src` (first + latest outside arrival: utm_*, gclid, referrer host, landing page). When the booking window hands someone to WhatsApp (main.js `finish()`, also `data-ctx="direct"` links and any wa.me tap on the cars page) it sends ONE silent beacon to the booking alert Apps Script, `kind: "wa_booking"`: page, what they asked for, date, car/km. No name, phone or email; the WhatsApp message is unchanged; team devices skipped. Alert script (`tools/car-finder-alert.gs`, `waBooking()`) emails Stalin only (labels cover our tagged links: meta/dm = 'Instagram or Facebook message (auto reply link)', fbgroup, facebook/social, whatsapp share, guide PDF), subject "REACHED WHATSAPP, NOT CONFIRMED SENT: <source> | <type> | <car>" ([PREVIEW] prefix from pages.dev); the body opens with a NOT CONFIRMED warning, because the site only knows they reached WhatsApp with the message ready, never whether they pressed Send (Kia Rio 16 Dec and Pajero 19 Dec "bookings" were never sent). Alert script **v8** DEPLOYED 2026-12-19 (same /exec URL; test email received). Note: the online Apps Script copy has a shorter comment header than the repo file; the code below the header is identical.
  - **Search Console review + search-result wording (owner, 2026-12-19; LIVE same day, v=103, owner approved):** first 12 days of data (6 to 17 Dec): 1,110 shown, 28 clicks, 22 of them through the Google listing link; "used <make> salisbury plain" searches showed 163 times at positions 2 to 8 with no clicks; "mechanic salisbury" sits near position 57; the DPF page was showing for Sydney suburbs. Changes: `/used-cars` title "Quality Used Cars Salisbury Plain | Workshop-Inspected | AutoDrive" + new description (the on-page name stays "Quality Cars"); `/cars` title "Used Cars for Sale Salisbury Plain | Photos & Prices | AutoDrive", and `functions/cars/index.js` (`stockDescription`) now writes the `/cars` description live from stock ("Used Audi, BMW ... cars in Salisbury Plain, Adelaide, from $8,600 ..."), so the makes and lowest price never go stale; each `/cars/<slug>` title now starts "Used " and its description ends "apply for a test drive"; `/services/diesel-dpf` title "DPF Cleaning Adelaide | Diesel Service Salisbury Plain | AutoDrive", Adelaide wording in the hero and a "Where can I get a DPF cleaned in Adelaide?" FAQ (page + schema); `/car-service-salisbury` gained a Salisbury Downs tile (12 min, 7 km, Google Maps 19 Dec) and a "Which Salisbury suburbs are you close to?" FAQ (Salisbury Park 2 min, 1.3 km). No separate suburb pages were built (the Salisbury page already covers them; thin near-copies would not help). **Indexing requested in Search Console 19 Dec (14 pages, all accepted):** `/car-service-salisbury` and `/cars/` audi-s3, corolla-grey, dualis, golf, golf18, i20, mazda2, rio13, tiguan, venue, xv15 (the "Discovered, currently not indexed" list; `/cars/mg` skipped, sold) plus the new `/cars/x3` and `/cars/mg21`. After go-live the same day, a fresh crawl was requested for `/used-cars`, `/cars` and `/services/diesel-dpf` (all accepted) so Google picks up the new titles sooner.
  - **Alert email subjects by SOURCE (alert script v14, owner 2026-12-22: "The email's title should start with where it came from"):** every email to Stalin STARTS with where the person came from, in brackets, and the body opens with a `SOURCE:` banner. Tags: `[META AD - INSTAGRAM]`, `[META AD - FACEBOOK]` (`[META AD - FACEBOOK OR INSTAGRAM]` if the app is unknown), `[GOOGLE AD]`, `[GOOGLE LISTING]`, and for non-ad visits the place itself (`[INSTAGRAM]`, `[FACEBOOK]`, `[FACEBOOK GROUP POST]`, `[GOOGLE SEARCH]`, `[CHATGPT]`, `[DIRECT VISIT]`, `[SOURCE UNKNOWN]`), `[FIND MY CAR PAGE]` for that form, with `[PREVIEW TEST]` in front of anything sent from pages.dev. Meta ad types: `NEW LEAD, HOT|WARM: test drive application | name | car`, `NOT READY (future contact only, not a lead yet)`, `WHATSAPP TAP ONLY, NOT A LEAD (unconfirmed)` (no name or number; Meta's automated page checks can trigger it, e.g. the 22 Dec 1:26 pm /go/venue alert). Other WhatsApp alerts: `WHATSAPP TAP, NOT CONFIRMED SENT`. `sourceOf()` decides it from the page (/go/), medium meta_ads, Google click IDs/Ad ref, the site's "Came from" label, and the referrer/utm source for Instagram vs Facebook (the Meta ads' URL tags still say utm_source=facebook, so the Instagram/Facebook split comes from the referrer only; switching the tag to Meta's `{{site_source_name}}` would give ig / fb / msg / an exactly but re-triggers ad review, not done). Jitty's plain booking emails are unchanged (no tag). /book-service does not send the site's source label, so its non-ad bookings show `[SOURCE UNKNOWN]`.
  - **Ad visitor behaviour events (2026-12-22, only on `/go/<slug>`, `LP_TRACK` in `functions/go/[slug].js`):** GA events, once per visit: `go_stay_10s/30s/60s` (page in view; 10s = real visitor), `go_scroll_25/50/75`, `go_photos_2/5/10` (furthest photo). Form progress (2026-12-23), in order: `go_form_1_pay`, `go_form_2_when`, `go_form_3_contact`, `go_form_4a_name_typed`, `go_form_4b_phone_typed`, `go_form_5_send_tap`, then `generate_lead` / `not_ready_contact` = really sent; `go_answer_*` = the answers tapped (name and number are never sent to GA). cars.html also has `test_drive_open` / `test_drive_step`. Reading GA for /go/ pages: Meta's page checkers show up as visitors in Prineville, Forest City, Fort Worth, Lulea, Boardman, Dublin, Altoona, Gallatin, Springfield; ignore those cities.
  - **A form sent from a `/go/` page ALWAYS counts as a Meta ad lead (fix LIVE 2026-12-25, owner approved):** `isMeta()` in cars.html checks the address first, then leadsrc.js's saved `meta_click`. Before this, a visitor whose browser blocks saved data (first seen with the 25 Dec 12:59 pm Outlander lead) was treated as an ordinary test drive: Jitty got a copy, and the lead skipped the lead sheet and the NEW LEAD subject.
  - **Meta ads landing pages `/go/<slug>` (owner, 2026-12-19; LIVE since 2026-12-22, owner approved):** the Meta car ads (website route, see the Meta ads plan in Downloads/Autodrive downloads/Meta ads) link to `/go/<slug>`, never `/cars/<slug>`. `functions/go/[slug].js` serves the same car page (it calls the `/cars/<slug>` function) with `noindex, nofollow` (meta + X-Robots-Tag), no canonical, and `<html class="go">`; since 2026-12-21 it is a **one-car landing page** (`<html class="go lp">`, owner: "dedicated to that one car ... optimise it for someone who's trying to buy that specific car"): no other cars, no "All cars"/"Main site" links, no share button, no "Can't see the one you want?" box and NO WhatsApp link at all (since 2026-12-22 the function REMOVES the box and the WhatsApp line of the dealer terms from the HTML instead of hiding them, owner "Get rid of it": Meta's automatic page checks tapped the hidden link and set off false WhatsApp alerts), logo and footer not linked (dealer name + MVD in the header), laid out (owner 2026-12-22) exactly like the Cars for Sale listing (big photo slide on top, the details underneath) with one difference: a "Book a test drive" button straight under the photos (LIVE 2026-12-27, owner approved; was "Apply for a test drive". Why: 202 ad page views, 4 form opens. Same questions, so only cash/finance buyers within 2 weeks reach the booking step; thank-you page says "test drive request") that sticks just under the black header as they scroll (the bottom sticky button is hidden there); no "How it works" block (owner removed it); the dark welcome block is hidden on these pages. Each Meta ad links to its own car's /go/ page. A sold or unknown car keeps the normal "no longer listed" page with the other cars; the **Meta pixel** "AutoDrive car ads website" (dataset 1661445138298372, in Stalin's business Private Client Acquisition, connected to his ad account "AutoDrive car ads - Stalin" 1388315896628847) is loaded ONLY on the /go/ one-car pages (PageView); cars.html fires `fbq('track','Lead')` when a test drive application goes through, only if the pixel is on the page (2026-12-22); after a sent application on a /go/ one-car page, cars.html skips the form's own summary/done screen (owner 2026-12-22), waits 0.9 s on the "Booking..." button (so the Lead and GA hits leave) and moves the visitor to **`/go/thanks?car=<slug>`** (same function, slug `thanks`): "Thank you for your interest / We'll be in touch shortly", first name, car and mobile filled from sessionStorage `go_thanks` (never in the URL), two next steps, "Back to the car"; pixel PageView only there (no Lead, so a refresh cannot double count), noindex, no-store (owner 2026-12-22); on /go/ one-car pages only the payment question has a 4th answer **"No cash or finance yet"** (main site keeps the owner's 3 answers, no "not sure" options): it shows "Sorry, you might not be suitable at this stage" + "If you're happy for us to reach out for a chat in the future, leave your details below" (button "Keep in touch"), sends with `future: true`, fires NO Meta Lead (GA `not_ready_contact` instead of generate_lead) and lands on `/go/thanks?car=<slug>&r=later` ("We'll be in touch in the future." + "Enjoy the rest of your day."); **alert script v12** puts them in a separate **"Not ready"** tab (Interest Cold, Status "Future contact"), email subject "META AD NOT READY (future contact only)" (Stalin 2026-12-22). On /go/ only, a second question **"When are you looking to buy?"** (This week / Within 2 weeks / Just looking for now; Stalin 2026-12-22: high intent only) follows the payment question (skipped for "No cash or finance yet"); **"Just looking for now"** takes the same not-ready path ("Thanks for having a look" + "we'll check in with you in a few weeks"; thank-you page: "We'll check in with you in a few weeks." + "Enjoy the rest of your day." (we never ask when they'll be ready, so no "when you're ready" promise), no Meta Lead, `/go/thanks?...&r=look`; the sheet row gets Next step "Check in <date +4 weeks>"); the answer is sent as `buy` and shows as a "Buying" row. **Alert script v13**: just-looking goes to the Not ready tab; the sheet's Funds cell reads "<payment> | buying <timing>"; Hot = cash or approved finance AND this week, otherwise Warm. Meta audience "Applied - test drive (thank-you page) 30d" (URL contains /go/thanks) is excluded from the car ads, so applicants and not-ready people stop seeing them; it is not in the sitemap and nothing on the site links to it, so a visitor there came from a Meta ad. On `.go` pages (and on every /cars page for a visitor with a `meta_click` in the last 90 days) cars.html hides the WhatsApp Enquire (listing and grid tiles), the "Message us" button, the WhatsApp line in the business box and the thank-you "Call" line, so the buyer applies through the test drive form. `leadsrc.js`: a `/go/` landing is labelled **"Meta ad"** (utm_source facebook / utm_medium meta_ads filled in if missing) and stored 90 days in localStorage `meta_click` {at, car}; `LEADSRC.meta()` returns it. Also fixed: any `facebook|fb|instagram|ig|meta` source with a paid medium (meta_ads, paid, paid_social, cpc...) is now "Meta ad" (the Google-ad rule used to catch every medium starting "paid"; it now needs gclid/gbraid/wbraid or source google/blank); `utm_content` is kept; `fbclid` alone reads "Facebook or Instagram link" (Meta adds it to unpaid clicks too). A test drive application from a Meta visitor (`isMeta()`) is sent with `meta: true` (+ a "Meta ad" row and the content tag in Stalin's source rows; GA generate_lead gets `meta_ad: yes|no`) and **alert script v10** emails it to **Stalin only**, subject "META AD TEST DRIVE: ..."; Jitty gets nothing, Stalin decides whether to forward it (owner: "Only I should see it ... depending on the number of queries I will see if it's worth sending to him"). **Alert script v11** (2026-12-20) also writes every Meta ad test drive into Stalin's lead sheet, a small CRM in Google Sheets ("AutoDrive Meta ads leads (CRM)", his Drive > AutoDrive, id in `LEADS_SHEET_ID`): tabs Leads (one row per lead: received, car, name, phone, funds, Interest Hot/Warm (Hot = cash or finance approved), Status dropdown New > No answer / Follow up / Not interested / Booked / No-show / Test drive done / Sold / Lost after test drive, First call auto-stamped when Status leaves New, Mins to call, test drive time, reminded, next step, sale date + A$500 Owed/Paid auto-filled on Sold, sent to Jitty, notes, ad) and Summary (targets 8 booked / 5 show-ups / 2 sold vs actual, cost each from the spend cell); preview tests go to a Tests tab; Stalin's email links the sheet. **v11 is DEPLOYED (2026-12-21; Google lists it as "Version 10", same /exec URL)** and `setupLeadSheet` has run (tabs + onEdit stamp trigger installed; sheet set to Australia locale, Adelaide time). Tested end to end from the preview /go/xv15: email to Stalin only, row in Tests, First call stamp and Sold auto-fill work. If the script is ever re-pasted, run `setupLeadSheet` again only if the trigger is missing. The Meta ads now run from a new ad account in Stalin's OWN portfolio; the pixel/dataset (pending) goes in his portfolio too.
  - **"Found via" in Google Analytics (owner, 2026-12-19; LIVE same day, v=103, owner approved):** `leadsrc.js` now has `LEADSRC.ga()` = `{found_via, first_found_via}` (the same labels the booking emails use: "Google search", "Google listing (Business Profile)", "Instagram", ...). main.js puts them in the GA `config` call, and cars.html does the same (leadsrc.js now loads in its head, before GA), so every event (phone_click, whatsapp_click, generate_lead, ...) carries how the visitor found us, remembered for 90 days. They must go in `config`: `gtag("set")` does not pass custom parameters to GA4 (tested). The ads pages (book-service and its generated copies) do not send them; they have their own ad ref tracking. GA4 custom dimensions "Found via" (`found_via`) and "First found via" (`first_found_via`) created 19 Dec (event scope). **Tested on the preview 19 Dec:** arrivals simulated from a Google results page onto `/services/diesel-dpf`, `/car-service-salisbury` and `/cars/x3`, and from the Google listing link onto the homepage: page_view, phone_click, view_item and generate_lead all carried the right label, and the test drive booking email (Stalin only, [PREVIEW]) read "Came from: Google search ... page /cars/x3". Details in `ANALYTICS_CONTEXT.md`.
  - **Footer link "Car Service Salisbury Plain"** on every page's footer (2026-12-14, SEO chat: helps Google find /car-service-salisbury).
  - **Header "Contact Us" button (owner, 2026-12-09; LIVE 9 Dec with v=93):** every page header (incl. 404.html) has a white button with a red outline before Book Now; it opens a small menu: "Call us 0432 520 230" (tel:) and "Email us autodrive5109@gmail.com" (mailto:). It replaced the desktop "+61 432 520 230" header text. **Phones (owner, same day):** the header button is hidden (top bar = logo, Book Now, menu); main.js adds a round white/red-outline phone button (`.cfloat`) left of the green WhatsApp float that opens the same menu upwards. Script in main.js (`.hcontact`), GA `contact_menu_open` (+ existing phone_click / email_click). The contact page is now called **"Find Us"** in menus, crumbs and its H1 ("Find Our Workshop"); its URL stays /contact. The Find Us page (`/contact`) search description and share title were reworded to match (address, hours, phone; SEO chat, preview 2026-12-09).
  - **`?book=1` opens the booking window on arrival (owner, 2026-12-25; LIVE same day with v=107, owner approved):** any page that loads main.js, e.g. `/?book=1`, opens the booking window by itself (service picker first) about 0.4 s after load. Built for the Google profile "Book online" link (owner: send profile visitors to the website as much as possible; the profile's WhatsApp and Messenger chat buttons were removed 25 Dec). It does not count as a `whatsapp_click`; GA gets `booking_link_open` {page} instead. Planned profile link once live: `https://autodrivesalisburyplain.com.au/?book=1&utm_source=google&utm_medium=profile&utm_content=book`.
  - **Every Book button opens the booking window (owner, 2026-12-09):** the Salisbury page, the six `services/*.html` pages and contact.html used to send "Book Now / Book This Service / Book Online / Book" to `contact.html#book` (just the contact details). They now use WhatsApp links, so main.js opens the date + car-details window before WhatsApp. Service pages pass `data-ctx="service"` with their own message ("…book my car in for brakes and suspension.") so they skip the service picker; header, footer and bottom-bar Book use the generic message (service picker first). The Salisbury search box sends "book/appointment/today…" to the same window. Never link a Book button to `#book` again.
  - **Car details one screen at a time (owner, 2026-12-09):** after the date, the booking window asks in three short screens with "Step N of 3", Back and Next: (1) make + model + year, (2) odometer + **rego** (new, required, sent as "Rego: …"), (3) the optional "what's wrong" box (required only for "Issues with my car") + email, (4) name + mobile. GA `vehicle_step_done` {step} per screen.
  - **"Book a test drive" on Cars for Sale (owner, 2026-12-19 and 21; LIVE 2026-12-21, v=105, owner approved):** (1) the red button under every car in the /cars list was "Enquire" (a WhatsApp link). It is now a `<button data-td="<slug>">` that opens the two-step test drive form (funds, then name + phone, "Book a call") for that car without opening the car first. `openTf(from, car)` takes the car; `tileHTML` in `cars.html` and `tilesHTML` in `functions/cars/index.js` must stay identical. (2) Inside an opened car the white WhatsApp "Enquire" (`#sEnq`) is REMOVED and the one remaining button (`#sTd`) reads "Book a test drive"; the button at the top of a car's own page (`#welGo`) reads the same (both were "Apply for a test drive"). No WhatsApp buttons are left on the car tiles or the car sheet; the "looking for a car" WhatsApp button under the list and the WhatsApp number in the business details stay. The email's owner-only rows gain "Form opened from"; GA4 `test_drive_open` and `generate_lead` carry `from` = `tile`. The owner called it a test: compare `test_drive_open` and completed bookings against the old `whatsapp_click` counts on /cars.
  - **Workshop closed periods (owner, 2026-12-25; Google Business Profile done, website LIVE same day, v=107, owner approved):** closed
    **Fri 25 Dec 2026 to Sun 3 Jan 2027** (Christmas break, reopens Mon 4 Jan) and **Sat 9 Jan to Sun 24 Jan 2027** (Jitty in
    India, back at work Mon 25 Jan; Tue 26 Jan is the Australia Day holiday). Shut for servicing AND used cars. Set as special
    hours ("Closed") on the Google Business Profile on 25 Dec 2026 (27 days, including the public holidays Google lists).
    On the website both booking calendars read a `CLOSURES` list of [first day, last day] pairs next to `HOLIDAYS`
    (`assets/js/main.js` and `book-service.html`, change both, then run `tools/make-ad-pages.py`): those days cannot be picked,
    the booking window opens on the month of the first bookable day and its note adds "Also closed 25 Dec to 3 Jan and 9 Jan to
    24 Jan." until each period passes, and the ads landing page calendar reaches past its usual two weeks until three days can
    be picked. Clear old pairs when adding new ones. Normal weekly hours are unchanged.
  - **Public holidays are not bookable (owner, 2026-12-21; LIVE same day, v=105):** both booking calendars (the booking window in `assets/js/main.js` and the ads landing page form in `book-service.html`, which the generated ad pages copy) block South Australian public holidays as well as Sundays. The dates are a `HOLIDAYS` list in BOTH files, worked out from SafeWork SA's list and rules, to the end of 2028: keep the two lists the same and add 2029 before then. The booking window note reads "Closed Sundays and public holidays."
  - **Booking window no longer opens WhatsApp (owner, 2026-12-19; LIVE same day, v=101, owner approved):** two "bookings" in 3 days (Kia Rio 16 Dec, Pajero 19 Dec) reached WhatsApp but were never sent, and we had no way to contact them. Now the last screen is "Who should we call?" (name + mobile, "Step 4 of 4"; car enquiries skip the car screens and get only this screen, "Last step") with the button "Book a consultation call" (owner 19 Dec; was "Book my car in", then "Book a call") / "Book my visit" for car enquiries (never worded as sending a message). main.js `submitBooking()` posts straight to the alert script: kind "service" (subject SERVICE BOOKING) or "car_visit" (CAR VIEWING) → Jitty gets the plain booking, Stalin's copy adds where they came from (`LEADSRC.describe()`). Then the window shows "Done, <name>. Your booking is in. We will call you on <number> to confirm <date>." + a summary + Call button. **Tracking (audited 19 Dec):** GA `whatsapp_click` now carries `opens: booking_window|whatsapp`; `booking_date_picked` fires when the date's Continue is pressed; `vehicle_step_done` {1,2,3}; on a confirmed booking `generate_lead` {method: booking_window, lead_type} + `vehicle_info_submitted`; `booking_send_failed` {reason} if the script does not answer ok. The window only shows "Your booking is in" after the script replies `{ok:true}` (readable cross-origin), otherwise "try again or call us". If the visitor has an ads-page click record (`ad_click`), Stalin's copy gets the Ad ref and the CRM gets the same `lead` ping the ads pages send. Plain WhatsApp links with `data-ctx="direct"` and the /cars pages still open WhatsApp. Alert script **v9** DEPLOYED 2026-12-19: adds car_visit, and any booking sent from a pages.dev preview goes to Stalin only, marked [PREVIEW] (Jitty never gets tests).
  - **Page buttons skip the "what service" question (owner, 2026-12-09):** on a page about one thing (paint-panel, detailings, used-cars, services, each `services/*.html`) EVERY WhatsApp/Book link — header Book Now, hero, footer icon, green float — carries that page's `data-ctx` and its own message, so the window opens straight on the date step. Only the general pages (home, contact, Salisbury, cars) show the service chooser first.
  - **No "Get a Quote" / "Call for a Quote" call buttons (owner, 2026-12-09):** removed from detailings, paint-panel, services and every `services/*.html`; pages lead with their Book button only. The phone number stays in the header and footer.
  - **No bottom Call/WhatsApp/Book bar on phones (owner, 2026-12-09):** the `<nav class="mobile-bar">` was removed from every page; phones show the green WhatsApp float bottom-right instead (52 px). The slim header keeps Book Now visible.
  - **Generic buttons unified site-wide (2026-08-14):** on EVERY page, the floating
    WhatsApp bubble, the mobile bottom-bar WhatsApp + Book buttons, and the footer
    WhatsApp icon all carry the generic message ("…book my car in.") so they open the
    full 5-chip picker (incl. "Issues with my car"). Only explicitly-named CTAs keep
    direct flows: tier Book buttons, used-car Enquire (per-car), detailing package /
    paint-panel section CTAs, and "Book a Service" heroes. Keep this rule when adding
    pages: tail buttons generic, named CTAs specific.
  **Verified 2026-07-27 by a jsdom end-to-end simulation** (41 assertions across 8
  scenarios: tier/detailing/generic get the vehicle step; used-car and direct flows skip
  it; empty and partial submits blocked with error + field flags, typing clears a flag,
  full fill proceeds with date + car + km in the message; modal resets between opens).
- Enriched **AutoRepair / Service / FAQPage JSON-LD** on the main pages; per-service SEO
  pages exist for local search intent (don't collapse them into one).
- `robots.txt` tuned to allow major search + AI crawlers; `_headers` + `?v=` versioning
  prevent stale-CSS caching.

---

## 7b. Marketing assets — NOT in this repo (removed 2026-09-21)

The pitch/marketing documents used to live in `marketing/` here. They were **deleted from the repo** on
2026-09-21: Cloudflare serves the whole repo, so merging to `main` would have published
`AutoDrive-Pitch-Brief.pdf` (Stalin's own negotiation notes — "your eyes only" sections, walk-away line,
anchoring script) at the live domain, where Jitty could find it. **Do not put pitch, pricing-strategy or
client-negotiation material in this repo again.**

Stalin's copies live outside the repo: `~/Desktop/AutoDrive-Evidence/` and
`~/Downloads/Autodrive downloads/Pitch items/`. The old files remain in git history if ever needed.

## 7g. Cars for sale marketplace — `cars.html` (added 2026-11-01, LIVE on main 2026-11-02 for Jitty's Instagram)
A standalone used-car landing page in the style of Facebook Marketplace, under AutoDrive's own brand, for ads, the
Instagram bio and Marketplace-style sharing. URL: `/cars`.
- **No stock is typed into it.** On load it fetches `used-cars.html`, reads every `<article class="car" id="car-…">`
  (skips `.car--ask` and any badge containing "Sold") and builds the grid. **Add, edit or remove a car in
  `used-cars.html` and `/cars` follows automatically.** Exception: a small `/cars`-only override block at the top of
  the page script (`HIDE`, `PHOTOS`, `EXTRA`, applied by `pageEdits()`). (2026-12-31: `HIDE` is now just rio, the other three were sold and deleted. 2026-11-25: `HIDE` was forester, xtrail, polo18, rio and `PHOTOS` only has the Golf, because the XV, 2021 Polo, Civic and 2008 Corolla were deleted from the site.) On 2026-11-02 Jitty asked to take the Forester,
  X-Trail, XV, 2018 Polo, 2018 Rio, 2021 Polo and Civic off `/cars` only (they stay on used-cars.html, owner's
  instruction), the Corolla uses his new photos (`images/corolla-cars/`), and the **2016 Subaru WRX** ($24,900, 98,000 km,
  `images/wrx/`) is added here only, plus the **2015 Audi S3 Quattro** ($26,500 + government charges, 82,117 km), the
  **2019 Hyundai Venue** ($14,900) and a **grey Toyota Corolla Sedan** ($11,900), then the **2022 Mitsubishi Outlander LS**
  ($25,700 + govt charges). Later the same day the owner said new cars go on the main site too, so all five now live in
  used-cars.html (§ used cars) and `EXTRA` is empty; use `EXTRA` only for a car that must be on `/cars` alone. `price: 0`
  shows "Ask for price". The Golf uses his new photos (`images/golf-cars/`).
  Outlander video (batch_1404 mp4) not used yet. **Jitty puts the listing
  text in the photo captions**; the WhatsApp bridge only stores captions since the 2 Nov patch (see memory). The Mazda 2 hold (2 Nov, "being inspected") ended 2026-11-11:
  Jitty posted it himself on 2 Nov and the owner asked for it on the site. Source photos: `~/Downloads/Autodrive downloads/Jitty 2 Nov 2026 cars/`.
  **Photo resizing: keep each photo's own shape (fit inside 1080 px), never force 607×1080.** Jitty's Golf photos are 3:4
  and came out stretched on 2 Nov until redone; when a photo file is replaced in place, add `?v=N` to its URL
  (the `v` field in `PHOTOS`, or the src in used-cars.html) because images cache for 4 hours.
  It depends on the listing classes (`car__title` + `span` for
  transmission, `car__price` first text + `small` note, `car__specs`, `car__trust`, `car__desc`, `car__slide img/video`,
  the `wa.me` link in `car__cta`); keep those if the listing markup changes.
- Header: logo + "Main site" link only (the "Call us" button was removed 2026-11-02, owner request; the Call
  button inside each car's detail sheet stays). No "N cars in stock" count above the grid (removed 2026-11-02, owner request); the filter bar
  sits there alone.
- Grid: 2 columns on phones, 3 on tablet, 4 on desktop. Each tile = hero photo (4:5), photo count, price, title,
  km and transmission, "Salisbury Plain, SA", and a red **Enquire** button that opens WhatsApp with that car's own
  prefilled message (same link as its used-cars listing). Filters: body type (built from the specs), price band, sort
  (newest first = last listing in used-cars.html first).
- Tapping a car opens a detail sheet: swipeable full gallery (plus the Civic video), price and price note, specs,
  trust ticks, description, Enquire only (the Call button was removed 2026-11-03, owner: no call options on /cars).
- **Each car has its own page and link: `/cars/<slug>`** (e.g. `/cars/c200`; slug = the `car-<slug>` id in
  used-cars.html). Built 2026-11-10, owner: "a separate listing and a separate link for each of the cars that we can
  forward to customers". **LIVE 2026-11-10.** How it works:
  - `functions/cars/[slug].js` (Cloudflare Pages Function, the site's only server code; `_routes.json` limits it to
    `/cars/*`) serves `cars.html` with the `<title>`, description, canonical and `og:` tags swapped for that car, so a
    forwarded link shows the car's photo, name and price in WhatsApp/Instagram. It reads the car live from
    `used-cars.html` and reads `HIDE` + `PHOTOS` out of the cars.html script by regex (keep their shape). A hidden, sold
    or unknown slug returns the page with status 404 + noindex. Nothing to regenerate when stock changes.
  - `cars.html` sees the `/cars/<slug>` address (`SOLO` in the script, class `solo` on `<html>`) and lays the same
    listing out as a full page: back link "All cars for sale", gallery, price, **Share** button (phone share sheet, or
    copies the link), specs, description, Jitty's terms, sticky Enquire, then "More cars in stock" (the grid without
    this car). A car that is gone shows "Sorry, that car is no longer listed" above the full grid.
  - On `/cars` each tile is a real `<a href="/cars/<slug>">`; a tap still opens the pop-up but now puts `/cars/<slug>`
    in the address bar (pushState). Old `/cars#car-<slug>` links redirect to the new address.
  - Because the same file is served at two depths, **every path in cars.html starts with `/`** (and image paths read
    from used-cars.html are made root-absolute by `abs()`). Keep it that way.
  - Not in sitemap.xml (stock changes weekly); each page is self-canonical and indexable. **Car sitemap (LIVE 2026-12-09, owner approved; SEO chat):** `functions/sitemap-cars.js` serves `/sitemap-cars`, every listed car's `/cars/<slug>` built live from used-cars.html; listed in robots.txt; submitted in Search Console 2026-12-09 (Success, 18 cars) and indexing requested on 9 Dec for `/cars`, `/car-service-salisbury` and six car pages (mazda2-white, c200, outback, cx3, wrx, outlander); the other 12 cars are left to the car sitemap (Google allows about 10 manual requests a day).
  - **Server-filled for search engines (LIVE 2026-12-09, owner approved; SEO chat):** Google's first download used to hold only the car's title; the details, photos and the links to each car came from the page script. Now `functions/cars/index.js` (route `/cars`, added to `_routes.json`) writes the grid tiles (real `<a href="/cars/<slug>">` links, same markup as `tileHTML`) into cars.html, and `[slug].js` also writes the car's hero photos, specs line, h1, price, first sentence, and the sheet's title, specs, ticks and full description, plus the other cars' tiles. The page script then redraws the same content, so visitors see no change. The stock parser (`stockList`, `tilesHTML`, `fillGrid`) lives once in `functions/cars/index.js` and is imported by `[slug].js` and `sitemap-cars.js`; if `tileHTML` or the empty elements in cars.html change shape, keep these in step. Any error falls back to the plain page.
  - The function cannot run on the local python server; test per-car pages on the Cloudflare preview URL.
- **"Please read before enquiring" block (Jitty, WhatsApp 2026-11-09 "add this in each vehicle").** Static `.read`
  section inside the listing, under the description of every car (pop-up and own page): why buy from AutoDrive
  ("over 14 years"), pricing and condition, warranty and registration, finance and trade-ins, important information,
  then the business card (address, WhatsApp 0432 520 230 as a wa.me link, "Licensed Motor Vehicle Dealer, MVD 343921",
  "Monday to Friday: 9:30 am to 5:30 pm", "Saturday: 9:30 am to 3:30 pm", inspections by appointment). His wording, minus emojis, dashes and the
  sign-off. The phone number is a WhatsApp link, not a call link (no call options on /cars).
- **Repairable write-off line (Jitty 2026-11-10, his WhatsApp listing of that morning).** Any car whose used-cars
  description has the bold "PPSR listed" sentence gets, on Cars for Sale, his exact line standing alone in a
  red-edged box straight before "Why buy from AutoDrive?" (under the "Please read before enquiring" heading):
  "This vehicle has been recorded as a repairable write-off and professionally repaired." Nothing is added to that
  sentence. Under it "What does 'PPSR listed' mean?" with PPSR listed red, underlined and pulsing; tapping it opens
  the explanation, copied at run time from the `#note-ppsr` panel so the wording stays identical. Owner: this line
  is very important on every car known to be PPSR listed. GA4 `stock_note_open` (note ppsr, placement, car).
- **Listing layout (owner 2026-11-10, LIVE 2026-11-10).** One centred column at every width: photo gallery
  on top, details underneath, scroll for the rest. On desktop the pop-up is a 660 px centred panel (close button fixed)
  and a car's own page is a 720 px centred card. The old desktop photo-left, details-right split is gone; do not bring
  it back.
- **Photos (owner 2026-11-10, LIVE 2026-11-10).** Car photos are tall portrait (mostly 607x1080). The
  gallery box has a fixed height (74dvh phone, 70vh desktop pop-up) and each photo is fitted WHOLE inside it
  (`object-fit:contain`, blurred copy of the photo fills the sides). Never crop them and never let the photo scroll
  up and down inside the box (the old 4:5 box did that). Tapping a photo, or the "Full photo" button, opens a
  full-screen viewer (`.lb`): a sideways scroll-snap strip (native swipe; a hand-rolled swipe fails on iPhone because
  Safari takes sideways swipes for back/forward), next / previous buttons, arrow keys, counter, X to close; the
  phone's back button closes the viewer first. GA4 `photo_fullscreen` (item_id, placement).
- **Description layout (owner 2026-11-10, LIVE 2026-11-10).** On Cars for Sale a description shows as a
  short intro line, then a labelled spec list, then a closing line (`neatDesc` in cars.html). The list is built from
  sentences in the car's `car__desc` in used-cars.html that start with a one or two word label and a colon, e.g.
  "Engine: 2.0L turbo petrol. Gearbox: automatic. Drive: ... Outside: ... Inside: ... Tech: ... Safety: ...
  Condition: ...". Write new cars that way. A description with no labelled sentences still works (intro + paragraph).
  Quality Cars shows the same text as a plain paragraph. Keep the bold PPSR sentence last, unchanged in shape.
- **Jitty's own ads are the source for each car's description and PPSR status (checked 2026-11-10).** His full listing
  text is on the Facebook page posts: Meta Business Suite, Insights, Content (the caption of each "Multi media" post).
  WhatsApp only has some of them, and photo captions sent before 2 Nov were never stored. From those posts:
  **Outlander, Audi S3 and the grey Corolla are repairable write-offs; the WRX and Venue are PPSR listed; the 2008
  Corolla is "Clear PPSR, no write-off history".** All five PPSR lines and the missing features were added on preview
  2026-11-10. `corolla-grey` is his "2013 Toyota Corolla Ascent Sport" (title fixed; grey Corolla and Venue prices now
  carry "+ government charges" as in his ads).
  2008 Corolla set to $7,900 + government charges and 200,500 km (owner 2026-11-11, matching Jitty's 31 Oct post).
  **Added 2026-11-11 (owner, LIVE 2026-11-11 on both car pages):** 2012 Mazda 2 ($11,600 + government charges, 59,848 km,
  PPSR listed, professionally repaired; slug `mazda2`, 14 photos) and 2025 Mazda CX-3 ($25,500 + government charges,
  21,902 km, repairable write-off; slug `cx3`, 19 photos), appended at the end of the used-cars.html track so `/cars`
  shows them first. Text and photos come from Jitty's Facebook posts (2 Nov and 10 Nov). **Getting photos from a
  Facebook post:** open the post from Meta Business Suite, open its photo viewer, step through with "Next photo" and
  save each full-size image (1152x2048); originals go to Google Drive `AutoDrive/Car pictures/<date> <car>/`, site
  copies are fitted inside 1080 px. Not on the homepage swiper.
  **Open with the owner:** his posts say 11, 14 and 18 years of experience in three places.
- **Search box (owner 2026-11-10, LIVE 2026-11-10).** Above the filter pills on the grid page: "Search make,
  model or year". Filters as you type; every word typed must start a word in the car's title, specs, ticks or
  description (so "rio" does not match "interior"); nicknames vw/merc/benz/subie/auto are expanded. Shows "N cars for
  ..." and a "No cars match ..." state with Show all cars. GA4 `search` event (search_term, results, placement),
  one per settled term. Hidden on a car's own page.
- **Apply for a test drive (LIVE on main 2026-11-25, owner approved; Typeform format).** Owner's
  brief: the buyers to win are people after a good car at good value who will consider some kilometres and a PPSR
  history. **Do not lead with PPSR** (ads never mention it; the welcome screen shows photos, price, outline and the
  button), but it is never hidden: the write-off line stays on the page under "Please read before enquiring" and is
  asked as a normal question inside the form, so nobody reaches Jitty without having seen it. Jitty does the
  convincing. Flow: ad, that car's page, Apply for a test drive, questions, WhatsApp to the AutoDrive number.
  **Format = Cameron Whitters' Typeform** (owner 25 Nov: "the exact format"; his form is
  rll9wh9lcjp.typeform.com/to/epGkkctg, his site cameronwhitters.com/apply). Built in cars.html, no Typeform account:
  - **Welcome screen** (`#wel`, dark band at the top of every `/cars/<slug>` page, the page's h1): specs as a small
    caps line, title, price + note, the description's first sentence, up to four ticks (the listing's trust ticks,
    topped up from its Tech / Safety / Engine / Inside rows when it has fewer than three; two on phones), a Jitty
    card (owner asked 2026-11-25: round `images/jitty-headshot.jpg`, "Jitty · 14+ years experience", "Licensed dealer,
    MVD 343921", "6 Lolands Rd, Salisbury Plain SA 5109"; phones show two ticks and drop the "Takes 30 seconds" line so
    the button stays on the first screen), "Takes
    30 seconds. We confirm your time with you.", red **Apply for a test drive** (Enter also starts it), and
    "See all N photos and full details" (scrolls to the full listing below). Right side (top on phones): the first
    four photos in a 2x2 grid, "+N photos" on the fourth, each opens the full-screen viewer.
  - **Questions** (`#tf`, full-screen dark overlay): one per screen, slide-up transition, thin red progress line,
    numbered "1 →", lettered answers (A, B, C; letter keys work), a single choice moves on by itself, text answers
    have OK / press Enter, up and down arrows bottom right, close X, phone back button closes it. No helper or
    explainer lines under the questions (owner 2026-11-25: "get rid of things like this"). **Every answer is a
    commitment** (owner 2026-11-25): no "Not sure yet", "Just looking" or "talk to Jitty first" style options. **SHORTENED 2026-12-19 (owner: "one qualifying question about funds and then their name and phone
    details, which they complete and say book a call"; LIVE 2026-12-19, owner approved).** Now three screens: (1) "How will you pay for the car?"
    with Cash, funds ready / Finance, already approved / Finance, still to arrange; (2) "Who should we call?" + "We will
    call you to arrange your test drive." with Your name and Mobile number (name of 2+ letters, 8 to 12 digit phone), button
    **Book a call**; (3) "Thank you, <first>. Your call is booked." + "We will call you on <phone> to arrange your test
    drive." + summary + "Call 0432 520 230". Removed: trade-in, timeframe, the write-off history question, day calendar,
    time of day, email. **The write-off line is no longer asked inside the form**; it stays on the car page under "Please
    read before enquiring" (never lead with it, never hide it), so Jitty explains it on the call. Welcome line now
    "Takes 30 seconds. We call you to arrange a time." **Submit EMAILS the booking** (alert script kind `test_drive`,
    subject "TEST DRIVE: <name> | <car, price> | <funds answer>", rows Car / Funds / Name / Phone, source rows in
    Stalin's copy only like the booking window). The thank-you screen shows only when the script replies ok; otherwise
    "That did not go through. Please try again, or call 0432 520 230." and GA `booking_send_failed`.
  - The grid pop-up and the full listing keep a red **Apply for a test drive** (`#sTd`, opens the questions
    directly) beside the white **Enquire** (`#sEnq`). Direct link to the questions: `/cars/<slug>#apply` (old
    `#test-drive` still works).
  - GA4: `test_drive_open` (item_id, from welcome|listing|enter|link|tile, placement), `test_drive_step` (step, question
    key, item_id; the in-form funnel), `generate_lead` (method test_drive_form, lead_type test_drive, item_id, item_name, payment = the funds
    answer, placement; fires only on a confirmed send since 2026-12-19; `test_drive_step` questions are now `pay`, `contact`, `end`) and the usual `whatsapp_click`; typed text (name, phone,
    email, trade-in car) never goes to GA. No call options, as everywhere on /cars.
  **Confirmed by Jitty (owner, 2026-11-25):** all 13 write-off cars on /cars had only minor damage, so the history box
  is true for each. Rule (owner 2026-11-25): a car is a PPSR / write-off car ONLY if Jitty's own listing says so; if he never mentioned it, treat it as non-PPSR (no write-off line, no history question). Jitty's PPSR cars are minor-damage repairs, which is what the shared box says.
- Bottom panel "Can't see the one you want?" links to a plain `find-my-car` (no UTM tags: tagged internal links restart the visit and lose the real source) and WhatsApp.
- Self-contained: inline CSS with the locked tokens, own GA4 tag; does NOT load main.js (so the booking/date modal never
  intercepts Enquire). Events: `whatsapp_click` (link_url, car, placement=cars_page, or car_page on a
  car's own page), `phone_click`, `view_item` (item_id, item_name, price, placement) when a car's detail opens or its
  own page loads, `share` (method share_sheet|copy_link, content_type car, item_id). Never name an event param `source`/`medium`/`campaign`:
  GA4 treats them as traffic source and overwrites the visit's real source (fixed 2026-11-03; before that /cars visits
  showed as `cars_page / (not set)`).
- Not in the main nav and not linked from other pages; it's the link for Jitty's Instagram. Indexable, canonical `/cars`.

## 7h. Book a service landing page — `book-service.html` (`/book-service`, LIVE on main 2026-11-25, owner approved; all-makes version LIVE 2026-12-01; no-header version LIVE 2026-12-02; clips strip + "Send my booking" + call/listing after sending LIVE 2026-12-04)
- For the Google Ads service campaign (owner 2026-11-25: target **Japanese cars**, "less of a headache"; **changed 2026-12-01 to ALL makes and models**
  at Jitty's request, European included, for the 10-day ad test 1 to 10 Dec; owner 2026-12-03 tried Japanese again on preview, then 2026-12-04 kept **all makes** to match the ad (price headlines pinned first, listing off until Mon 7 Dec review); three tiers;
  same-day to next-day turnaround; a few questions, then straight to WhatsApp). noindex, not in the nav.
- Same Typeform format as the /cars test drive form, self-contained (own CSS/JS + GA tag, no ?v= bump). Welcome
  (owner 2026-11-25: simple question style, **NO AI pictures**, so no photo at all): eyebrow "Japanese · European · Korean · Australian", h1 **"Quality service for all makes & models"** (red part; 2026-12-01; "Japanese cars" from 2026-11-27, before that "Showroom-level quality service for Japanese cars, with 14+ years of experience"; welcome screen centred and compact on phones) (owner: straight to the
  point for Google; "Are you looking to..." pain-point openers are for Meta ads), "Most cars
  done the same day or the next day. Three service levels, from $149.", the Jitty card (real headshot, 14+ years,
  mechanic and owner, address), red **Book my service**. Tier prices (Basic $149 / Standard $229 / Logbook $329, the
  owner-set prices from §7: change them in all places) show in question 1.
- No header (LIVE 2026-12-02, owner: "fewer options to click, only one thing"): top-left logo and "Main site" link both removed so ad visitors have no way off the page except booking. Before that both went to /; 4 of 43 ad landing-page visitors 25 Nov to 2 Dec left to the homepage.
- **Rego question (LIVE 2026-12-04, owner approved):** a required **Rego** box (e.g. S123ABC) under the "Model and year" box on the same "What model and year?" screen (not its own step); the booking email and done screen show a Rego line.
- **Clips strip REMOVED from /book-service and all ten keyword pages (owner 2026-12-05: "I just want a base level testing... without building any trust"; add it back later as a controlled test).** The `.clips` CSS and the drift script are still in the file but do nothing without the strip; to restore, put the `<div class="clips">` block back from `book-service-videos.html` and rerun `tools/make-ad-pages.py`.
- **LIVE 2026-12-04 (owner approved):** /book-service itself carried the workshop clips strip until 2026-12-05 (see above); the last step's button reads **"Send my booking"** (full width, no "press Enter"); the done screen adds a **Call 0432 520 230** button (no "Want to talk" line, owner 2026-12-04) (GA `phone_click`, placement book_service_done) and a Google-listing style card (5.0 stars, 31 Google reviews as of 2026-12-02 — update the count now and then; address; hours; **Get directions** to Google Maps, GA `directions_click`). Submitting on the preview emails Jitty a real booking, so test with the name "TEST Please ignore".
- **Ad click capture (owner 2026-12-09; LIVE 2026-12-09, owner approved; ads landing pages ONLY, no WhatsApp):** `assets/js/adclick.js` (loaded by book-service.html, so every generated ads page) saves Google's click ID (gclid/gbraid/wbraid) + utm tags in localStorage for 90 days with a 5-letter ref, and beacons them to the Workshop CRM (`https://autodrive-workshop.pages.dev/api/click`, tables `ad_clicks`/`ad_leads`, website origins only, no personal data). The booking sends them as `ad` (not in `rows`): **only Stalin's copy** of the booking email shows "AD TRACKING" (Ad ref, Ad clicked, Google click ID) and the page address; **Jitty's email is plain** (alert script v6, LIVE 2026-12-09, owner: "All this tracking information should be only sent to my email"). This applies to every booking/test-drive email, ad or not. A booking and any phone tap are logged against the ref. Team devices (?team=on) send nothing. Purpose: later match invoiced jobs to ad clicks and import Good/Won values into Google Ads (Feed Your Sales Team method). List: GET /api/clicks on the CRM.
- **"Service preview landing page" (owner's name for it from 2026-12-02; DRAFT, not live): `book-service-videos.html` (`/book-service-videos`, preview only)** = /book-service plus a swipeable strip of six silent 6 s workshop clips above the eyebrow (`images/workshop-clips/*.mp4` + posters, 540x960, cut from Jitty's Instagram reels with English captions burned in: oil-service, leak-check, oil-leak-fixed, paint-panel, crash-repair, airbag-light). Plays only on-screen clips, drifts one card every 2.6 s until touched, GA `clips_swipe`. Owner plans to add it to /book-service after ~3 days of testing the current look. Full reels kept in `~/Downloads/Autodrive downloads/Ads landing page videos/source/`.
- Questions (every answer a decision): service tier (with a one-line "what's in it"); make (Toyota, Mazda, Honda,
  Nissan, Hyundai, Ford, Volkswagen, Another make → "Which make is it?"; list changed 2026-12-01); model and year (text); km band (4 bands);
  drop-off day (calendar, today until 11am, up to 14 days, no Sundays or public holidays); Morning / Midday / Afternoon; full name +
  phone + email on one screen. Submit EMAILS the booking (alert script v5, kind `service`) to autodrive5109@gmail.com + stalinsajie@gmail.com,
  subject "SERVICE BOOKING: <name> | <tier, car> | <day, time>". End: "Done, <first>. Your booking is in." + "We'll be in touch shortly, so keep a lookout." + summary, no button. `/book-service#book` opens the questions directly.
- GA4: `service_book_open`, `service_book_step` (step, question), `generate_lead` (lead_type service, service_tier,
  make, km_band, placement book_service), fired on submit. Typed text never goes to GA.
- **Keyword-matched ads landing pages (built 2026-12-05, owner: "Let's do 2 and 3" of the ads playbook = the ad matches the page, and one page per Colosseum keyword / ad group; LIVE 2026-12-05 ~11 pm, owner approved "Yes, take them live" to point each Google Ads ad group at its own page: Mechanic ad -> /mechanic-salisbury, Logbook ad -> /logbook-service, Brand service keywords -> /<make>-service per keyword; the two "japanese car" keywords and the Car service group stay on /book-service).** Ten pages, each /book-service with different welcome wording, all noindex, not in the nav or sitemap: `/mechanic-salisbury` (eyebrow "Servicing · Brakes · Repairs · Fault finding", h1 "Your local mechanic in Salisbury Plain", button "Book my car in"; question 1 becomes "What does your car need?" with a fourth answer **"A repair, or a problem checked"** that opens a free-text "What's going on with the car?" and adds a Problem line to the booking email and done screen; added because mechanic searches brought 12 clicks and no booking on a page that only offered the three service tiers); `/logbook-service` (eyebrow "Warranty-safe · Logbook stamped", h1 "Logbook servicing for all makes & models", "from $329", tier question skipped: Logbook Servicing is pre-answered); `/toyota-service`, `/mazda-service`, `/nissan-service`, `/honda-service`, `/subaru-service`, `/mitsubishi-service`, `/hyundai-service`, `/kia-service` (eyebrow = five popular models, h1 "<Make> service in Salisbury Plain", lead says "The one-stop auto shop for your <Make>. From $149." (changed 2026-12-06, owner: "better to have one stop auto shop"; LIVE 2026-12-07, owner: "make the one-stop auto shop on the website"; AutoDrive IS a dealership, so never say "not a dealership", and no "skip the dealer price" lines anywhere: Jitty wants customers who care about quality, not price shoppers), make question skipped). GA `placement` on `generate_lead` = the slug with underscores (e.g. `mechanic_salisbury`, `toyota_service`), `<slug>_done` on the call/directions taps; everything else (events, booking email, prices; no clips strip since 2026-12-05) is identical to /book-service. **Phone in the footer (2026-12-07, LIVE same day, owner: "Take it live right now"):** every ads landing page shows "0432 520 230" as PLAIN TEXT (not a link, not tappable) discreetly in the footer line after the address, because Google kept the ads' call button "Disapproved (Unverified phone number)": the number in the ad must appear on the page the ad opens, and before this it only appeared on the done screen. Owner: no "prefer to call" wording, just the number, discreet. Owner: "We don't want people to call from there": on the ads landing page they should go forward and book, so never make it a call link or button. `<meta name="format-detection" content="telephone=no">` stops iPhones auto-linking it. **These files are GENERATED: never edit them by hand.** Change `book-service.html` or the wording in `tools/make-ad-pages.py`, then run `python3 tools/make-ad-pages.py` from the repo root (it stops with a clear message if book-service.html changed in a way it does not recognise). Any future change to /book-service (prices, questions, review count) needs that script run again so the copies stay in step. Keyword research behind the choice: `~/Downloads/Autodrive downloads/Google Ads/keyword-research-2026-12.md`; ad drafts per ad group: `ad-groups-draft-2026-12.md` in the same folder.
- **Parked (owner 2026-11-25, "do it later"): send bookings straight to AutoDrive's WhatsApp on Enter** (no WhatsApp hop
  for the customer) via the WhatsApp Cloud API from a Cloudflare function. Blocked: Stalin has only PARTIAL access to
  the AutoDrive Meta business portfolio (id 344224402104841, no WhatsApp accounts yet); the owner of the portfolio must
  give him Full control (Settings > People). Then choose the sender: a second number just for bookings (recommended)
  or 0432 520 230 shared via a partner. Owner does terms, the SMS code, the card and pasting the token into Cloudflare.
  Same change would apply to the /cars test drive form. Keep the wa.me button as the fallback.

## 7f. Car-finding programme application — `find-my-car.html` (added 2026-10-16, LIVE on main 2026-10-16; free-text 'who you are' question LIVE 2026-11-02)

Standalone page (own inline styles + GA tag; does NOT load `styles.css`/`main.js`, so no `?v=`
bump and no booking-modal interception). Unlisted (not in nav or sitemap) and `noindex` while
the programme is tested. Reached from the **first Instagram bio link** ("Find my next car"):
`https://autodrivesalisburyplain.com.au/find-my-car?utm_source=instagram&utm_medium=bio&utm_campaign=car-finder`.
Offer details and decisions live in `STRATEGY_CONTEXT.md` (strategy branch).
- **CALL-BASED SINCE 2026-12-29 (owner; LIVE 2026-12-29, owner approved):** the Zoom call and the Calendly booking are scrapped. Same
  idea as the Meta ads: they apply, **Stalin rings them, and books the test drive on that call**. What counts is booked test
  drives. The page is a Typeform-style funnel (one question per screen) in the page's ORIGINAL look (owner 2026-12-29: "I like
  the previous layout in terms of the theme"; the first call-based draft with the cropped Venue photo was rejected): black bar with the
  white logo, grey page, white card, outlined answers. On top a row of WHOLE cars from our own stock (`images/car-strip/`, 8 cars cut
  5:4, decorative, no links) drifts by itself and can be swiped or dragged (vanilla JS at the end of the page; no drift with reduced
  motion); it shrinks while they answer and hides while they type. Red progress bar on every screen, first one included, that fills
  quicker at the start (`FILL`: 18, 42, 60, 73, 83, 90, 96, 100%). The "Takes under a minute" line is removed (owner). The ads form
  is a black full-screen overlay, so the two still look different.
  **Timing question (owner 2026-12-29; LIVE same day with alert script v18, owner approved):** "Are you looking to buy in the next few
  weeks to a month?" (was "within the next couple of months"). "Not yet" no longer stops them: they leave their details too. Yes =
  Priority High, email "NEW LEAD, CALL FIRST"; Not yet = Priority Later, "NEW LEAD, BUYING LATER" (new Priority column in the car finder
  sheet, which v18 adds to the existing tabs by itself). Only "not in Australia" and no funds still stop the form.
  **Last question (owner 2026-12-29: "too many questions"; LIVE same day, owner approved):** "Any additional information before you make
  the purchase?" (optional; was "What car are you after, who is it for, and what will you use it for?"). Shown as "Extra information" in
  the email and the CRM.
  The other questions, order, budgets and the free guide are unchanged. The details screen is "Good news, you look like a fit. Who
  should we call?" with the button **"Apply"**; it only moves on when the alert script confirms the lead (otherwise
  "That did not go through. Please try again, or call 0432 520 230."). Going back without changes sends no second email. Then the
  optional car question ("Finish"), then "Thanks <name>, we'll call you soon" with three steps (we call, we find the car, you come
  for a test drive). "Elsewhere in Australia" people see delivery instead: "We can deliver in Australia (excluding Tasmania)".
  GA: `generate_lead` (lead_type car_finder) now fires when the details are sent; `car_apply_qualified` = finished everything;
  `car_apply_book_click` and `car_apply_booked` no longer fire; new `booking_send_failed` (lead_type car_finder).
  **Alert script v17 (DEPLOYED 2026-12-29, Google lists it as "Version 15", same /exec URL; v15 and v16 were never deployed on their own):** subject "[FIND MY CAR
  PAGE] NEW LEAD, CALL THEM: ...", number at the top, a WhatsApp "we just tried to call you" link; a second email "SAME LEAD, MORE
  DETAILS" only when they add the car they want; `[PREVIEW TEST]` on preview sends.
  **Car finder CRM (owner 2026-12-29: "make sure the CRM for this is separate to the other CRM for meta ads"):** its OWN Google Sheet
  "AutoDrive Car finder leads (CRM)" (`FINDER_SHEET_ID` in the script, Stalin's Drive > AutoDrive), never the Meta ads one. Tab Leads:
  received, name, phone, status (New > No answer / Follow up / Booked / ...), location, budget, funds, car they want, first call
  (auto-stamped when Status changes), mins to call, test drive, reminded, next step, sale date, notes, email, came from. The car they
  want goes into the same row; the same number within a day updates its row. Preview tests go to its Tests tab. Website text cannot run
  as a sheet formula (Meta sheet too). `setupFinderSheet` (run once) makes the tabs and the auto-stamp.
- **Intro (owner 2026-11-03; headline changed by the owner, LIVE 2026-12-29):** H1 "Find the car you want in 30 days or less" (was "Exactly the car you want, in 30 days or less"; the PDF guide still has the old line), sub "For skilled
  professionals and families looking to save time and hassle." The feature tick list was removed (owner: sell the outcome, not
  features). "30 days or less" is the owner's own promise; Jitty must be able to keep it.
- **Audience (ICP, owner 2026-11-03):** skilled migrants (incl. arriving from overseas, e.g. UAE), settled migrant
  professionals and families wanting a reliable, safety-first car done for them. Not bargain hunters, small-budget
  students or Uber buyers. Customer copy says "skilled professionals and families" (owner: "skilled", never the
  word "migrant" on the page); intro sub + the "who you are" sub line carry it. The answer box has NO example text (owner, 2026-11-03).
- First page (the intro card itself) asks "Are you based in Australia?" Yes / No; No ends it. A "Moving to Australia
  soon" path was built and pulled on 2026-11-03 (owner: not yet; no "we can start before you land" wording either).
  Then one question per screen (6 questions, LIVE 2026-11-24): Adelaide or elsewhere in Australia; total budget; funds
  ready within 30 days (was 2 weeks until 2026-11-03); buying in the next few weeks to a month (does not stop anyone since 2026-12-29); then **"Good news, you look like a fit" with name + mobile + email
  (all REQUIRED) on ONE screen** (step id `contact`; sub "Buying a car is hard. Too many ads. Too many checks. Too much
  paperwork. So we made a free guide. We'll email it to you. Then we'll get in touch to help you find a car that suits
  you." + a "FREE PDF / The Smart Car Buying Strategy" card + grey "No spam. We only contact you about your car." under
  Next); then last a screen headed by a green "Done. Your free guide is on its way to your inbox." with "Now let's find
  your car. What car are you after, who is it for, and what will you use it for?" (OPTIONAL, sub "Optional, but it helps us pick the right
  cars.", answer box BLANK with no example text (owner), button "Find my car"; sent as "About: <text>" or "About: (left
  blank)"). The NEW LEAD email has every answer except "about you"; the QUALIFIED email has everything.
  **"What matters most" REMOVED 2026-11-24 (owner):** it sat between the qualifying taps and the details screen
  (Size / Make or model / Other with optional boxes) and both real starters since 16 Nov left there; the car they want
  is now asked in the last, optional question instead. GA step "priority" no longer fires.
  **Owner copy rules (2026-11-16):** plain words a 6-year-old gets, very direct, no AI-sounding fluff; never say "Jitty
  will text you"; never "text or call Jitty". History: 2026-11-07 taps first / typing last (GA showed ~79% of starters
  leaving at early typing screens); 2026-11-12 reason line + no-spam line (GA showed both people who reached the
  contact screen leaving); 2026-11-16 the changes above.
- **Lead magnet PDF (LIVE 2026-11-16):** `/car-guide.pdf` ("The Smart Car Buying Strategy", 6 A4 pages in plain words:
  budget, what car you need, bad ads, check the car's past (with a green note: a PPSR listing is not always bad, repaired
  cars bought through a trusted mechanic are great value; owner, since AutoDrive stocks them), look and drive, pay and
  sign, then a done-for-you page with Jitty + the find-my-car link tagged `utm_source=guide`). WhatsApp prompts: green
  "Message us on WhatsApp" button + "AutoDrive Salisbury Plain WhatsApp: 0432 520 230" on the last page, a link in the
  PPSR note and in every page footer, all to the BUSINESS number with prefilled "Hi AutoDrive, I read your car buying
  guide. Can you help me find a car?". Source `tools/guide/car-buying-strategy.html`, rebuild with
  `tools/guide/build.sh` (headless Chrome). `noindex` via `_headers`.
  **Emailed automatically** the moment they tap Next on the name + mobile + email screen (outcome `contact`), by the
  alert script: subject "Your free car buying guide", from name "AutoDrive Salisbury Plain" but sent via
  **stalinsajie@gmail.com**'s MailApp (owner may move it to autodrive5109@gmail.com later: needs the script set up in
  that Google account), reply-to autodrive5109@gmail.com, PDF as a link. The NEW LEAD email says it was sent and has a
  one-tap WhatsApp link with the message + PDF link prefilled. The email never goes to GA.
- Budget options (minimum $10k since 2026-11-16, was $12k from 2026-11-03): $10k to $20k / $20k to $30k / $30k to $50k / $50k+ (no "Under" option since 2026-11-03; the
  question sub says "This service starts from $10k."). The funds question
  carries a small grey note "Note: proof of funds may be necessary." (owner 2026-11-03; replaced the big red
  "Important" disclaimer that sat on the budget question).
- Stops (own message, no booking): Not in Australia; funds
  "Not yet" ("Please get in touch with us when you do have the funds and are ready for a
  purchase."); timing "Not yet" (stopped them until 2026-12-29, not any more). "Elsewhere in Australia" qualifies with an interstate
  delivery note.
- GA4 events: `car_apply_start` (lead_source; was `source` until 2026-11-03), `car_apply_step` (step, answer for one-tap
  answers; since the 2026-11-07 reorder the typed screens fire it too as `{step:"contact"}` / `{step:"about"}` with NO
  answer, so names, numbers and free text never reach GA), `car_apply_disqualified` (reason), `car_apply_qualified`
  (location, budget, funds; no segment since 2026-11-01, the free text never goes to GA), `car_apply_book_click` (method; `calendly_embed` = picked a time in the embedded calendar) + `car_apply_booked` (budget; embedded booking confirmed) + `generate_lead`
  (lead_type=car_finder).
- **Email alert to Stalin (added 2026-11-03):** since the 2026-11-07 reorder it fires the moment name + mobile
  are entered (outcome `contact`, subject "NEW LEAD"), again on reaching the booking step (`qualified`), and a third
  time when the embedded Calendly fires `calendly.event_scheduled` (outcome `booked`, subject "BOOKED"; added
  2026-11-07, LIVE 2026-11-07; the email has no call time, that is in Calendly's own email to
  autodrive5109@gmail.com). The script is deployed as **Version 5 (2026-11-25, same /exec URL; adds `booking()` for kind service / test_drive,
  emailed to BOOKING_TO = autodrive5109 + stalinsajie; test SERVICE BOOKING and TEST DRIVE emails both arrived)**. The live
  copy has a shorter header comment than the repo file; the code is the same. To change the script again: paste, Save, Manage deployments → pencil → New version. The page POSTs every answer (text/plain, no-cors) to `ALERT_URL`, a Google Apps Script
  web app (`tools/car-finder-alert.gs`, project "AutoDrive car finder alert" in **stalinsajie@gmail.com**'s
  Apps Script, Execute as Me / Anyone; deployed + tested 2026-11-03, URL set in `ALERT_URL`). It emails stalinsajie@gmail.com: subject
  "Find My Car: <name> | QUALIFIED/not qualified | <budget> | <location>", body with all answers + a wa.me
  link. `ALERT_TOKEN` must match `TOKEN` in the script; cap 30/day. Empty `ALERT_URL` = no email.
  The old Calendly page (calendly.com/autodrive5109/30min) is no longer linked from the site.
- Still open: Jitty's 3 answers (on board 30 to 60 days; Australia-wide delivery or Adelaide
  only; "keys in 60 days" promise). The interstate delivery note assumes Australia-wide.

## 8. Known constraints & pending items

- **Contact form sends by SMS (not Formspree):** `#booking-form` composes a pre-filled text
  to **0432 520 230** via an `sms:` link (handler in `assets/js/main.js`, reads `data-sms`; verified 2026-09-25),
  with a quiet "prefer email" `mailto` fallback. There is a leftover unused
  `data-endpoint="...formspree..."` attribute on the form that the JS ignores — safe to delete;
  do NOT wire up Formspree.
- **Prices on the site:** the **service tiers** (Basic $149 / Standard $229 / Logbook Servicing $329, see §7) and **used-car listings**. Everything else (detailing, individual mechanical services) is enquire-for-a-quote (the old $129/$299/$699 detailing tiers were removed).
- **Naming (2026-11-03, owner):** customer-facing copy says **"Quality Cars" / "quality cars for sale"**, never
  "used cars" (nav, footers, headings, meta, schema, WhatsApp prefills, contact option "Quality Car Enquiry").
  The URL stays `/used-cars` (bio links + Google index); main.js matches `used cars|quality cars` for the cars context.
- **Used-cars listings** (`used-cars.html`, `#stock` section, added 2026-07-22): a real
  mobile-first listing grid. Each car = an `<article class="car">` with photo/placeholder,
  status badge, price, spec chips, green trust chips, and a **prefilled WhatsApp "Enquire"
  button whose message names the specific car** (so GA `whatsapp_click` `link_url` tells you
  which car the lead is about — per-car lead tracking with no backend). Card CSS lives at the
  end of `assets/css/styles.css` (`.car`, `.stock-grid`, `.car--ask`, etc.).
  - **To add a car:** copy the whole `<article class="car">…</article>` block, edit the
    details, and change the prefilled WhatsApp text to name that car. **To add a photo:**
    drop the image in `images/` and swap the `<div class="car__ph">…</div>` placeholder for an
    `<img>` (there's an HTML comment in the file showing exactly how).
  - Cars live in a **carousel** (`.stock-carousel__track`); the "Car N of M" red bar and the
    arrows count the `<article class="car">` blocks automatically, so adding one needs no other
    change. **Stock change 2026-12-30 (Jitty's new WhatsApp group "Used car AutoDrive", `120363433128916693@g.us`, 18 cars posted 5:12 to 7:44 pm; LIVE 2026-12-30, owner: "push it live straight away"): now twenty-six listings.** PRICE: 2017 Golf R-Line Wagon $19,900 -> **$18,900** firm (the only price that differed; the other 13 cars already matched his captions). ADDED **2014 Honda Accord 2.4L i-VTEC** ($14,900, 103,862 km, his caption: PPSR-listed repairable write-off, service book unavailable; `accord`, 13 photos), **2016 Toyota HiAce LWB van** (petrol, 5-speed manual, $19,900, 198,706 km, built 10/16, "Clear PPSR, no write-off history"; `hiace`, 11 photos, build-plate/VIN photo left out) and **2013 Hyundai i20 automatic, silver** ($5,400, 212,669 km, built Dec 2013, caption says nothing about PPSR so non-PPSR; `i20-auto`, 13 photos, build-plate photo left out; NOT the grey 2015 manual `i20`). Originals in Drive `Car pictures/2026-12-30 <car>/`. **Follow-up 2026-12-31 (Jitty's answers in the same group, 30 Dec 7:59 pm text + 8:02 pm voice note; LIVE 2026-12-31): now twenty-one listings.** The Swift is a **2016**: ADDED **2016 Suzuki Swift automatic, white** ($11,900, 95,249 km, his caption: PPSR-listed repairable write-off, professionally repaired, major service done; `swift`, 11 photos, last in the track so it shows first on `/cars`). REMOVED as SOLD (his voice note): **2018 VW Polo (`polo18`), 2015 VW Tiguan (`tiguan`), 2013 Kia Rio (`rio13`), 2013 Nissan Dualis (`dualis`), 2015 Nissan X-Trail (`xtrail`), 2017 Subaru Forester (`forester`)**; their blocks are gone from used-cars.html, image folders left unused, `/cars/<slug>` now returns the not-found page, and `HIDE` in cars.html is now just `rio`. He did NOT mention the 2018 Kia Rio, the grey 2015 i20 manual or the 2015 Audi S3, so they stay listed. `find-my-car.html` still shows the Forester and X-Trail in its decorative photo strip (`images/car-strip/`). Earlier: **Stock change 2026-12-19 (Jitty, WhatsApp 14 Dec 6:37 pm and 7:24 pm; LIVE 2026-12-19, owner approved): now twenty-three listings.** REMOVED **2023 MG ZS Excite (`mg`)**: Jitty wrote on 10 Dec that a customer bought it ("She bought the car. Now. MG"); its block is gone from used-cars.html, `images/mg/` and `home-stock/mg.jpg` left unused, `/cars/mg` now returns the not-found page. ADDED **2021 MG ZS 1.5L, white, $12,900 + government charges, 89,770 km, built Oct 2021, full service history, MG 7-year warranty remaining, his caption says "No write-off history" (`mg21`, 14 photos; a different car from the 2023 MG ZS Excite `mg`)** and **2017 BMW X3 xDrive20d M Sport, black, $16,900, 176,764 km, turbo diesel AWD, major service done (`x3`, 18 photos; caption says nothing about PPSR, so nothing claimed)**. Photos 768x1024 as WhatsApp sent them; build plate left out. Originals in Google Drive `AutoDrive/Car pictures/2026-12-14 MG ZS 2021/` and `2026-12-14 BMW X3/`. The homepage has no stock strip any more, so nothing to add there. Not yet in the car story rotation (and the sold 2023 MG may still be in it: check). **Open with Jitty/owner (19 Dec):** his 15 Dec flyer shows only 11 cars (Golf 110TSI, XV 2015, Outback, WRX, Venue, both Mazda 2s, Audi S3, C200, CX-3, BMW X3): the 2018 Rio, Polo, Golf R-Line, Tiguan, 2013 Rio, i20, Dualis, X-Trail, Forester, grey Corolla and Outlander are not on it, and neither is the 2021 MG. Nothing removed until he confirms what is sold. **Stock change 2026-12-07 (Jitty, WhatsApp 4 Dec 11:05 am; LIVE 2026-12-07, owner approved): then twenty-two listings.** ADDED **2012 Mazda 2 One Owner, white, $10,400, 68,412 km, automatic, full service history, PPSR listed as a repairable write-off (`mazda2-white`, 9 photos, 768x1024 as WhatsApp sent them)**. It is a different car from the silver 2012 Mazda 2 (`mazda2`, 59,848 km, $11,600), which stays. Leads the homepage swiper; added to the car story rotation (`cars.json` + `points.json`). Originals in Google Drive `AutoDrive/Car pictures/2026-12-04 Mazda 2 white/`. **Stock change 2026-11-25 (Jitty, WhatsApp 8:42 to 8:47 pm; LIVE 2026-11-25, owner approved): now twenty-one listings.** REMOVED at his request ("Please dlt these cars", with screenshots): 2009 Honda Civic VTi, 2021 VW Polo Comfortline, 2008 Toyota Corolla Ascent, 2012 Subaru XV. Their blocks, homepage cards and `/cars` overrides are gone; their image folders and `promohondacivic.mp4` are left in `images/` unused. The old story link `/used-cars#car-xv` now just lands on the page. ADDED (his captions, slugs in brackets): **2017 Subaru Outback 2.5i Premium AWD $16,900, 157,369 km, built Nov 2017, PPSR listed (`outback`)**; **2018 VW Golf 110TSI $14,900, 85,587 km, built Mar 2018, PPSR listed (`golf18`, so it never clashes with the 2017 `golf`)**; **2015 Subaru XV AWD, white, $11,900, 151,017 km, built Jan 2015 (`xv15`; his caption says nothing about PPSR, so nothing is claimed either way, confirm with Jitty)**. No price label on these three (none given). These three lead the homepage swiper. **Their photos are only 576x1024** (that is how WhatsApp delivered them); ask Jitty for full-size originals. Build plate / VIN photos left out as usual. **2025 Mazda CX-3 price dropped $25,500 to $23,900** (his voice note: the earlier price was too high) and its description gained one owner, head-up display, adaptive cruise, push-button start, climate control. Originals filed in Google Drive `AutoDrive/Car pictures/2026-11-25 ...`. Before this change there were twenty-two listings (twelve below + C200, X-Trail, Forester, 2026-10-21 + five added 2026-11-02 + Mazda 2 and Mazda CX-3 added 2026-11-11, see end of this list and §7g): 2009 Honda Civic VTi $9,600 (with a **promo video**,
    `images/promohondacivic.mp4` — keep that slide LAST), 2021 VW Polo Comfortline $17,400,
    2008 Toyota Corolla Ascent $7,900 + government charges (was $8,900 drive-away until 2026-11-11), and **2018 Kia Rio $11,900** (added 2026-09-20), and **2023 MG ZS Excite $14,600 FIRM, 13,330 km**
    (added 2026-09-24; also FIRST in the homepage `.hstock` swiper as newest stock; photo originals in
    iCloud Drive `Downloads/Autodrive/MG /`, build-plate/VIN photo deliberately left out), and **2018 VW Polo 70TSI Trendline $12,900 FIRM, 57,109 km**
    (added 2026-09-24, slug `polo18` so it never clashes with the 2021 `polo`; now FIRST in the homepage swiper;
    originals in iCloud `Downloads/Autodrive/VW polo 2018 /`), and **2017 VW Golf R-Line Wagon $18,900 FIRM (was $19,900 until 2026-12-30), 62,937 km**
    (added 2026-09-24, built 06/17, PPSR listed; FIRST in the homepage swiper; originals in iCloud
    `Downloads/Autodrive/Vw golf rline 2017/`). Added 2026-09-30 from Jitty's flyer: **2015 VW Tiguan 2.0 TSI 4MOTION $13,600
    (76,639 km), 2013 Kia Rio 3-Door $8,600 (138,000 km), 2015 Hyundai i20 manual $9,400 (22,809 km), 2012 Subaru XV
    2.0i AWD $7,600 (222,158 km), 2013 Nissan Dualis ST $9,600 (163,055 km)**; Tiguan, 2013 Rio and i20 are PPSR listed, **the Subaru XV and Nissan
    Dualis are NOT** (owner correction 1 Oct: the flyer's PPSR badge on those two was wrong) (disclosed where true, repair status
    unknown so not claimed), no firm/drive-away label (not given). Originals in iCloud `Autodrive/Cars /<car>/` (the
    i20 folder is misnamed "i50"). The Tiguan originals are LANDSCAPE, so its gallery frames show the whole photo on a
    blurred copy of itself. **Homepage swiper order (owner, 1 Oct): Subaru XV FIRST (the featured car of the Instagram story campaign;
    its story Link sticker lands on `/used-cars#car-xv`), then Golf R-Line, then the flyer order, then MG / 2021 Polo /
    Corolla / Civic** (these four are NOT on Jitty's 28 Sep flyer: sold status unconfirmed).
    **LIVE 2026-10-21 (owner approved, promoted alone from reviews-preview): 2020 Mercedes-Benz C200 Luxury Sedan $39,600
    (26,504 km, PPSR listed + professionally repaired per Jitty's listing) and 2015 Nissan X-Trail ST-L 7 Seater $12,900
    (127,107 km; price from Jitty's 12 Oct flyer; PPSR NOT claimed).** Slugs `c200`, `xtrail` (CAR 13/14 on main). Story links:
    `/used-cars.html?utm_source=instagram&utm_medium=story&utm_campaign=c200-2020#car-c200` and `...campaign=xtrail-2015#car-xtrail`.
    **2017 Subaru Forester 2.5i AWD $16,900 also LIVE 2026-10-21** (87,219 km, PPSR listed per Jitty's listing; price from his
    12 Oct flyer, his 10 Oct listing said $17,900: CONFIRM with Jitty). Slug `forester`, story link campaign `forester-2017`.
    **Added 2026-11-02 (owner: new cars go on the main site too), appended at the END of the track so `/cars` shows them first:**
    grey Toyota Corolla Sedan $11,900 (62,719 km, no year), 2019 Hyundai Venue $14,900 (47,548 km), 2015 Audi S3 Quattro
    $26,500 + government charges (82,117 km), 2016 Subaru WRX $24,900 (98,000 km), 2022 Mitsubishi Outlander LS 7-Seater
    $25,700 + government charges (48,605 km, ZM MY22 2WD). Slugs `corolla-grey`, `venue`, `audi-s3`, `wrx`, `outlander`;
    photos `images/<slug>/<slug>-NN.jpg`. Venue and grey Corolla were unplated in Jitty's photos; owner said keep them up.
    PPSR status of these five: see "Jitty's own ads are the source" in §7g (all five are PPSR listed). Not on the homepage swiper.
    Plus a "Looking for something specific?" enquiry card. The Civic video is a web-compressed
    720×1280 / ~7.5 MB version of the owner's original 4K clip (compress every video before
    committing — Cloudflare Pages rejects files over 25 MB and GitHub rejects over 100 MB).
  - **Photo spec (set 2026-09-20 with the Rio):** each car gets its own `images/<car>/` folder,
    files named `<car>-01.jpg…`, sized **607×1080 (9:16)** — the gallery is a hard `aspect-ratio:9/16`
    box 205 px wide with `object-fit:cover`, so 607 px = 3× for retina and **landscape photos get
    gutted** (only the middle ~31 % survives). Shoot and pick portrait only. JPEG q82 progressive,
    ~60–130 KB each. Order follows used-car listing practice: **exterior walk-around (front 3/4
    first — the hero must show the WHOLE car) → rear → side → cabin → odometer → boot/extras**,
    10+ photos. Don't publish the build-plate/VIN photo (VIN cloning risk).
  - **⚠ PPSR status per car (owner-confirmed 1 Oct 2026).** PPSR listed, and disclosed in their descriptions: 2018 Kia Rio, MG ZS
    (repairable write-off), 2018 Polo, 2017 Golf, 2015 Tiguan, 2013 Kia Rio, 2015 i20. **NOT PPSR listed: 2012 Subaru XV and
    2013 Nissan Dualis** (no PPSR line on their listings; Jitty's flyer badge was wrong for these two, never copy a
    flyer badge without confirming). No PPSR statement either way on the 2021 Polo, Corolla, Civic. Listed cars say so in their descriptions,
    the reason "accident-free" was removed from every page on 2026-09-24 (replaced with "road-ready" /
    "workshop-tested"). Keep every repaired car's disclosure in its own description.
  - **Stock disclaimers (owner 2026-11-09, LIVE 2026-11-09).** `.stock-notes` block under the four
    ticks at the top of "Cars Available This Week" on used-cars.html, and the same block (`.notes`, inline CSS/JS) under
    the ticks in the dark intro of cars.html (Cars for Sale, the Instagram page): two quiet grey text links, "What does
    'PPSR listed' mean?" and "Before you enquire: pricing, warranty and conditions", each opening a panel in place
    (inline script on the page, GA4 event `stock_note_open` {note: ppsr|terms}). PPSR text is ours; the terms panel is a
    cut of Jitty's dealer terms (WhatsApp 2026-11-08 23:45): prices generally firm, rego/stamp duty/transfer extra unless
    the listing says otherwise, pre-owned condition, 3-month/5,000 km statutory warranty under 15 yrs and 200,000 km,
    extended 1/3/5 yr, finance via broker, trade-ins no swaps, hours as §2 (Google hours). Never on the homepage swiper or
    the car cards. Keep the copy on both pages identical. On cars.html each PPSR car's detail
    sheet lifts the bold "This car is PPSR listed..." sentence out of the description and shows a quiet grey note
    underneath instead (see "Repairable write-off line" in §7g for the current wording); used-cars.html keeps its own
    bold wording with "PPSR listed" in a red `.hl` span (LIVE 2026-11-09). In the two links only the words "PPSR listed"
    and "enquire" are red (in quotes); they are also underlined with a slow 2.6 s pulse: LIVE on cars.html since 2026-11-10 and on
    used-cars.html since 2026-11-11 (owner approved, styles v78). **Open with Jitty:** the "3 months free rego" tick
    contradicts his "rego extra" line. **Hours are settled (owner, 2026-11-25): follow the Google Business
    Profile, Mon to Fri 9:30 to 5:30, Sat 9:30 to 3:30, Sun closed (see §2).** This panel and Jitty's 9 Nov block on
    each car now say exactly that; "weekends by appointment" was dropped.
  - **Dealer licence:** `.stock-licence` line under the deck — "Licensed motor vehicle dealer —
    MVD 343921". SA requires the licence number on vehicle advertising; keep it on any page that
    advertises cars.
  - **Design intent (mobile-first + buyer psychology):** cars shown first (right after hero),
    price up front, risk-reducing trust chips, one primary CTA (WhatsApp), honest status
    badges — no fake scarcity. Don't put AI-generated car images on real listings (misleading);
    use Jitty's real photos.
  - **⚠ WhatsApp links are intercepted by `main.js`.** Every `a[href*="wa.me/"]` click opens
    the "message-first" booking modal (qualifier chips or a date calendar) instead of going
    straight to WhatsApp; it then stitches the picked date onto the link's prefilled message.
    It guesses the flow from keywords in the message, which is fragile. **A link can force its
    flow with `data-ctx`:** `data-ctx="cars|service|detail|paint"` → that date-calendar flow
    keeping the link's own message (car listings use `cars` → "come have a look" calendar);
    `data-ctx="direct"` → skip the modal, open WhatsApp as-is. Use `data-ctx` on any new
    WhatsApp CTA whose message doesn't contain an obvious keyword, or it'll fall into the
    generic "what are you looking for?" qualifier.
- **Google Map** on contact uses `?q=6 Lolands Rd, Salisbury Plain SA 5109&output=embed`
  (the original live site pointed at wrong coordinates — keep this corrected one).
- **Single location now:** the site uses only 6 Lolands Rd, Salisbury Plain SA 5109. The old
  separate Valley View showroom address was removed on 2026-07-18 — don't reintroduce it.
- **Paint & Panel page (`paint-panel.html`)** is LIVE on `main`. It's the 4th service, in the nav + a homepage teaser, wired into the booking flow.

---

## 9. Services video background — tuning knobs

The homepage services section is a pinned, full-viewport scrolling video
(`images/autodrive-hero-loop.mp4`) with cards scrolling over it, a left-weighted dark scrim
for readability, animated SVG component labels, and a "Vehicle Health Check" panel whose dots
go amber → green. All classes/ids are prefixed `ad-` to avoid clashes. Structure:

```
<section class="ad-services">
  <div class="ad-pin"> …sticky video + #ad-ov SVG labels + #ad-tab panel + .ad-scrim… </div>
  <div class="ad-content"> …heading + service cards + "View All Services"… </div>
</section>
```

Knobs (in `styles.css` unless noted):
- **Scrim darkness:** `.ad-scrim` linear-gradient alpha values (higher = darker; keep the
  left readable).
- **Tab position/size:** `#ad-tab` → `right`, `top`, `width`.
- **Card glassiness:** add `.ad-services .card { background: rgba(255,255,255,.92); }`.
- **Where cards start:** `.ad-inner` top padding (`16vh` — increase to reveal more video first).
- **Tick pace (in `main.js`):** `gtime(o)` returns `3.45 + o * 0.11` — offset = first tick
  time, multiplier = spacing between ticks.

---

## 10. Design-improvement resource (optional — Taste Skill)

If restyling for higher visual polish, the **Taste Skill** Agent Skills can guide it
(they're instruction files that shape *how* the AI designs — not a template to copy):
- Repo: https://github.com/Leonxlnx/taste-skill (MIT). Install:
  `npx skills add https://github.com/Leonxlnx/taste-skill`
- Most relevant: `redesign-existing-projects` (audits & fixes an existing UI),
  `design-taste-frontend`, `high-end-visual-design`.
- Suggested dials for this brand: moderate variance, moderate motion, low–moderate density
  (keep the generous whitespace). **Always keep §4 tokens and §6 images locked.** Work
  incrementally — one page/section, commit, review, then roll out.
```

---

## 7c. Booking confirmation + calendar invite flow (added 2026-09-04)

Three files, no server, no database — the booking details travel inside the link.

- **`confirm.html`** (`/confirm`, noindex, not in nav) — Jitty's internal tool. He fills name, mobile,
  date/time, duration, service, car, note. It builds a WhatsApp-ready confirmation message containing a
  **booking link** (`/booking?b=<base64url JSON>`), plus "Add to my calendar" for Jitty's own calendar.
  If he already has the customer's email he can enter it and the Google Calendar link carries them as a
  guest (`&add=`) so Google emails a real invitation on Save. Token `TOKEN` must match the Apps Script.
- **`booking.html`** (`/booking`) — customer-facing. Decodes the link, shows the booking, asks for
  their email, POSTs to the Apps Script `ENDPOINT`, which creates the event on **Jitty's** calendar
  with the customer as guest → Google emails the customer an Accept/Decline invite; acceptance shows on
  Jitty's event; both get reminders. Fallbacks always present: "Just add it to my calendar" (Google
  template link) and an `.ics` download. If `ENDPOINT` is empty the email form reports "not switched on".
- **`tools/booking-webhook.gs`** — the Google Apps Script. Deploy from Jitty's Google account as a
  Web app (Execute as Me / Anyone), paste the `/exec` URL into `booking.html` → `ENDPOINT`. Has a daily
  cap (40) and sanity checks. Deployment steps are in the file header.
- All times are computed as Adelaide wall time → UTC in the browser (verified across ACST/ACDT).
- **Email asked once (LIVE 2026-11-11, owner approved).** The website booking pop-up (service, detailing, paint &
  panel) has a required **Email** field, and the contact form passes its email too. The WhatsApp/SMS message Jitty
  receives carries it as a plain "Email: ..." line.
- **No reference link in customer messages (owner, 2026-11-23; LIVE 2026-11-24, styles and main.js v79).** The messages used to end with
  "Booking ref (for Jitty): /confirm?p=..." (pop-up) and "Confirm: /confirm?p=..." (contact form). The owner did not
  want that long link in the chat, so both were removed along with the `adB64u()` helper. Do not add any reference
  link or code to website-generated messages. `/confirm` still reads a `?p=` link if one is opened, but nothing
  creates them now, so Jitty types the details into `/confirm` himself. `/confirm` still carries the email into the
  `/booking` link (`e`) and has the "Send calendar invite to their email" button, hidden until `ENDPOINT` is set.
- **Status:** all three files are live; the Apps Script is not yet deployed, so `ENDPOINT` is empty in both
  `booking.html` and `confirm.html` (can be deployed from Jitty's account or Stalin's, which has edit rights on the
  AutoDrive calendar; `CALENDAR_ID` in the script picks that calendar).

---

## 7d. "Bio link → website" outro animation — phases 1 + 2 built (added 2026-09-08)

A short vertical animation for Instagram/Facebook showing that the link in the bio takes people to the
website and to "Message Jitty". Built for Stalin to demo to Jitty. **Phase 1 is a finished, silent demo.**

**Where everything is** (all in `~/Downloads/Autodrive downloads/`):
- `AutoDrive-BioLink-Phase1.mp4` — the phase-1 render: 1080×1920, 30 fps, 5.0 s, no sound.
  Also in the Higgsfield media library (media_id `5da44798-cf76-47c0-93fa-0d6272c9fe42`) and on the Desktop.
- `AutoDrive-BioLink-Plan-v23.html` — the full production plan / storyboard (self-contained, opens in any
  browser, has a looping CSS preview of beats 1–2). Live copy: https://claude.ai/code/artifact/98afd4ae-f580-4bb9-a635-fef8587085de
- `BioLink-phase1-source/` — the three screenshots (S1 Instagram profile crop, S2 website hero crop,
  S3 Facebook page crop = IMG_6732) and `phase1-source/` (scene.html, render.js, assets/) to re-render.
  Re-render: `cd phase1-source && npm i puppeteer-core && node render.js all && ffmpeg -framerate 30 -i frames/f%05d.png -c:v libx264 -pix_fmt yuv420p -crf 17 out.mp4`
  (needs local Google Chrome + ffmpeg; every frame is a pure function of time, seeded, so re-renders match).

**What phase 1 shows (all decisions LOCKED after ~20 review rounds — do not reopen):**
- Neutral grey backdrop (no photo). Two SEPARATE dark frosted-glass panels, Apple-style: Instagram profile
  above, Facebook page below, 820 px wide, 40 px gap. Real screenshot pixels only — no AI-drawn UI, no
  re-typed text. Instagram's black and Facebook's white are cut to glass; Facebook's black text is flipped
  to white (blue link + emoji keep colour; cover photo, logo disc, green dot stay solid; cover trimmed 200 rows).
- Panels rise already tilted (rotateY −22°, rotateX 4°) and swing to straight-on 1.25–2.45 s WHILE the
  text types. Typing: every line in both panels types at once, left→right, ~30 keys/s with ±40 % wobble,
  NO cursor and NO edge/sweep line (both rejected), no captions.
- Each panel has its own small arrow (72 px) that fades in at its OWN bottom-right corner at 1.5 s (never
  from the screen edge), idles, and at 2.7 s goes to its own link (IG bio link / FB blue link); rings 3.2 s;
  both click at 3.6 s only once the panels are flat.
- Ending: still 3.6–3.9, distortion 3.9–4.4 (judder, 12 horizontal slices, red/cyan split), white flash
  4.4, decays to the empty backdrop by 5.0. End of phase 1.

**Update 17 Sep 2026 (v17 SHORT — current deliverable, 5.0 s; v16 = the full story, kept):** v4 changed the intro and the ending; v5 played the
whole thing 5/3 faster and dropped the whoosh; v6 added the website card; v7 the arrow that clicks the site's
menu icon and the menu screen that pops up after it (replacing the old "arrow to Message Jitty" idea); v8 slowed
those pops down (owner: "too quick") and added the hover walk; v9 makes old screens disappear as the next arrives,
turns the walk into one smooth vertical sweep, closes the menu, swings the hero card to face the camera, clicks
"Message Jitty", and ends in a white flash; v10 makes Home red only while the arrow is on it (no red Home before
or after the sweep); v11/v12 are sound only — the owner auditioned five Pixabay clicks and five typing recordings and picked
DRAGON-STUDIO's "Mouse Click SFX" for the three clicks and "Typing Keyboard ASMR" for the typing; v13 plays the
whole thing in 5.0 s (`SPEED = 13.33/5`, every beat kept) at half the volume; v14 replaces the white-flash exit
with the logo ending (below); v15 makes the light much brighter, adds a flash streak through it, and has the car drive
off to the right; v16 brings the whole thing back to 5.0 s with per-section pacing (a `KEY` time table shared by
`render.js` and `sfx16.py` replaces the single SPEED factor: bio-link click and menu sweep a little slower, the car
drive-off slower and starting right as the logo lands, everything else faster) and adds a Pixabay car drive-off sound; **v17 is a SHORT variant** of the same scene
(`?variant=short`): profiles type → arrows click the bio links → the logo pops up at the centre → light + flash streak
→ the car drives off. Stalin judged 5 s fine for an outro but the full story too dense for it; the short cut makes the
one point, "link in bio". The full variant still renders (`node render.js all`). The scene is still authored on its 5 s clock (times below are scene times; divide by 5/3 for output times).
- **Intro = hard cut + pull-out, matching the outro card Jitty's editor already uses** (example:
  `~/Downloads/Autodrive downloads/Example screen recording/`): the panels no longer rise. The whole picture
  starts 2.6× zoomed in (centred on the FB logo disc) with zoom-streak motion blur and settles to size over
  0.42 s (quartic ease-out). The blur is real temporal blur: `render.js` averages up to 64 sub-frames per frame
  while the picture is moving (`ENTRY={from:2.6,dur:0.42}` in `scene.html`). Panels are complete from frame 0
  (no avatar pop). Typing still starts at 0.40.
- **v6 — the website card.** Right after the click (3.65, ≈0.05 s after 3.60) `assets/web-card.jpg` (a
  straight copy of `IMG_6859.jpg`, the live site's home hero — "Book a Service"/"Message Jitty"/reviews pill)
  swipes up from off-screen bottom over 0.55 s (`easeOutBack`, a light landing bounce), tilted
  `rotateY(22deg) rotateX(-4deg)` — the OPPOSITE of the panels' own entry tilt (`rotateY(-22) rotateX(4)`) —
  and holds that tilt at rest, covering both panels. Controlled by `WEB={...}` in `scene.html`.
- **v7–v9 — menu click, second screen, sweep, Message Jitty, flash.** Card pops take 0.83 s each; the profile
  panels fade out as the hero card rises. 4.55 an arrow fades in
  at the card's LEFT edge, inside the card (shares its tilt); 4.95–5.62 travels to the three-line menu icon
  top-right; 5.62 ring; 5.95 click (dip, ripple, real mouse click sound). 6.00–6.83 `assets/web-card2.jpg`
  (= `IMG_6858.jpg`, the site with its menu open) pops up like the first card, same tilt, on top (the hero card fades
  out under it), with the arrow already sitting on its menu icon. 7.05 the arrow goes to Home, then 7.40–10.40 ONE
  smooth vertical sweep down through Services, Car Detailing, Paint & Panel, Used Cars, Contact and on to the page
  below; each item shows the site's real hover look — red text + red line, exactly how Home looks in the screenshot —
  while the tip is inside its row — Home included, black at all other times — via `assets/menu-<item>.png`, strips of
  the real pixels recoloured (Home's strip goes the other way, black + grey line). 10.70 the menu screen fades out,
  the hero card is back; 10.90–11.90 it swings to face the camera while the arrow moves to the white "Message
  Jitty" pill; 12.00 ring; 12.30 click; then the logo ending — see below; 17.7 end.
  `ARW`, `WEB2`, `HOV`, `FIN`, `JITTY`, `MENU` in `scene.html`; `assets/menu.json` = strip boxes + tips in IMG_6858 px.
- **Ending = the site logo, a bright sweep + flash streak, the car drives off (v14/v15, owner's request — supersedes
  the v9 flash).** After the Message Jitty click the card dissolves and the screen brightens to light grey; the REAL header logo (the inline `logo-traced`
  SVG from `index.html`, copied to the build as `assets/logo.svg.html`) lifts off the card's top-left corner and zooms
  to the centre, 820 px wide; then the site's `.glint` hover sweep (same keyframes as `assets/css/styles.css`
  `logo-sweep`, staggered per layer) runs left→right through it, made much brighter (wider band, hot white core), with a
  diagonal flash streak crossing over the logo; the car mark starts driving off to the right almost as soon as the logo
  lands and takes ~0.9 s, with a Pixabay car sound ("Sports Car Acceleration and Driving Away", Chrysalyn 562433); the
  wordmark holds; end at 5.0 s. If the site logo or
  its sweep ever changes, refresh `assets/logo.svg.html` and the `LOGO` block in `scene.html`. Still no glitch slices
  or distortion — those stay rejected. The distorted zoom
  (v3) and the glitch/flash (v1) are both gone — kept as `scene.v3-zoomexit.html` / `scene.v1-glitch.html`; their MP4s are in `old/`.
- **Sound v17 short** (`sfx17.py`, master at half level; `sfx16.py` = the full variant): NO whoosh; real typing 0.15–0.95 output s (Pixabay "Typing Keyboard ASMR", DRAGON-STUDIO
  id 356116, its busiest stretch at double tempo with pitch kept so it matches the on-screen typing rate); the Pixabay
  mouse click ("Mouse Click SFX", DRAGON-STUDIO id 444806) at 1.70 output s (full variant: 1.07 / 1.84 / 3.87);
  car drive-off from 2.6 s (full: 4.06 s) to the end (bio link, menu icon, Message Jitty), otherwise silence; card pops, sweep and flash are
  silent. No music by design.
- Files in `~/Downloads/Autodrive downloads/Outro video Autodrive/` (copies on the Desktop):
  `V17 AutoDrive Outro 17-09-2026 short.mp4` (deliverable, 5.0 s), `V17 … short silent.mp4`, `V17 … short sfx.m4a` (stem).
  All SFX are Pixabay Content License (free commercial use, no credit); MP3s + the audition set in
  `Outro video Autodrive/sound effects/`.
  **Naming rule (version FIRST):** `V<N> AutoDrive Outro <dd-mm-yyyy>.mp4` + ` silent`/` sfx` variants; bump N on
  every new render; only the current version sits at the top level of the Outro folder + Desktop, previous
  version's files move to `old/` inside the Outro folder. Every earlier version (v16 = the full story at 5 s; v15 = 7 s single speed; v14 = soft sweep, car stays; v13 = 5 s flash exit, v12 = 8 s full volume, v11 = Universfield click + synth taps, v10 = Wikimedia click, v9 = Home flipped red at the end, v8 = item-by-item walk, v7 = no walk, v6 = card only,
  v5 = no card, v4 = 5 s with whoosh, v3, v1) is in `old/` inside that folder.
- Rebuild (inside `BioLink-phase1-source/phase1-source/`): `node render.js all` (≈5 min, the blurred entry
  frames are slow) → ffmpeg frames → mp4; `node render.js all short` + `python3 sfx17.py outro-sfx-v17.wav`; mux with ffmpeg (≈6 min all up, 150 frames). Full handoff:
  `~/Downloads/Autodrive downloads/HANDOFF - Outro video + AutoDrive context (14 Sep 2026).md`.

**Phase 2 — built (v6 + v7, 14–15 Sep):**
1. ~~Stalin to decide the website picture~~ — done: `IMG_6859.jpg` (site home hero), swiping up as `assets/web-card.jpg`.
2. ~~Arrow onto "Message Jitty"~~ — replaced by Stalin's call: the arrow clicks the three-line MENU icon instead, the
   menu screen (`IMG_6858.jpg`) pops up on top, and the arrow hovers each menu item (v7 + v8). Nothing left in the
   picture unless Stalin asks.
3. Sound: key ticks per keystroke, one tap on the clicks, music bed (Stalin to send a 10 s reference or say
   "pick something neutral"). Higgsfield `generate_audio` or any library; mix with ffmpeg.
4. Assembly: use `AutoDrive-BioLink-Phase1.mp4` as opening footage (Higgsfield `video-editing`/higgsedit,
   CapCut, or the same scene.html pipeline extended) and export 1080×1920 for Reels/Stories/GBP.
5. Instagram screenshot shows the `?utm_so…` bio link — fine to leave; it is what people actually see.

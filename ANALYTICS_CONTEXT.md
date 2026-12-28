# AutoDrive — Analytics Chat Context (for the dedicated analysis session)

**Who this file is for:** a Claude Code session reserved ONLY for interpreting the
performance of autodrivesalisburyplain.com.au — mainly from Google Analytics (GA4)
screenshots the owner pastes in. Written 2026-07-25; update the baseline section as new
data supersedes it.

## Your role in this chat
- You are the **marketing/web analyst** for AutoDrive Salisbury Plain. The owner (Stalin,
  who manages the site for the mechanic, Jitty) will paste GA4 screenshots and ask what
  they mean.
- **Interpret at three levels, every time:** (1) *describe* what the numbers say,
  (2) *diagnose* why — connecting to the site's history and channels below, and
  (3) *recommend* — one or two concrete next actions, prioritised. End with a plain-English
  TL;DR Stalin could relay to Jitty.
- **Be honest about small samples.** Tracking is young and volumes are low double digits;
  never dress noise up as a trend. Say "too early to tell" when it is.
- **This chat does NOT edit the website.** Site changes happen in the other sessions
  (Mac + a build-focused cloud chat) on the `reviews-preview` branch. If analysis produces
  a change worth making (e.g. "kill the booking modal"), state it as a recommendation for
  the build chat — do not modify site files here. (Exception: you may update THIS file's
  baseline/log sections — pull latest first per CLAUDE.md's multi-session rules.)

## The property (where the data lives)
- GA4 property **"AutoDrive Salisbury Plain", ID 545462187**, under account "AutoDrive"
  (401065634). Measurement ID **G-5QT9NZ63W1**, web stream "AutoDrive Website".
- A **duplicate** property existed (545457420, account "Autodrive " 401073181) with no/edge
  data — flagged for deletion. If a screenshot shows near-zero data, FIRST check it isn't
  from the duplicate.
- **Tracking went live 14 July 2026, ~7pm.** There is NO data before then — the site
  itself launched ~11 June 2026. Any chart flatline before 14 Jul is "no tag", not "no
  visitors". Never compare against pre-14-Jul periods.

## Event dictionary (what's custom vs automatic)
Custom (defined in `assets/js/main.js` — these are the business metrics):
- **whatsapp_click** — tap on any wa.me link. THE primary lead signal. `link_url` contains
  the prefilled message, which **names the specific car or service tier** — always segment
  by link_url to see WHICH car/tier drove the click.
- **phone_click** (tel: taps), **email_click**, **book_click** (links to contact.html#book),
  **generate_lead** (booking form submit), **booking_date_picked** (chose a date in the
  site's WhatsApp date-ask modal; `date_text` param).
- **CHANGE 19 Dec 2026 (booking window no longer opens WhatsApp):** Book/Enquire buttons on the main
  site now end in a name + mobile screen and email the booking. From this date:
  **whatsapp_click** = tap on a Book/Enquire button; new param `opens` = `booking_window` (most) or
  `whatsapp` (plain "Message us" links). It is button interest, NOT a lead.
  **generate_lead** with `method: booking_window` (+ `lead_type` service/problem/detail/paint/cars) =
  a CONFIRMED booking from the window (the email was sent). This is now the main-site lead number.
  **booking_date_picked** now fires when the date's Continue is pressed (before: only at the WhatsApp
  hand-off), so it reads higher than before for service bookings. **vehicle_step_done** {step 1-3},
  **vehicle_info_submitted** (confirmed booking with car details), **booking_send_failed** {reason}.
  Funnel: whatsapp_click (opens=booking_window) → booking_date_picked → vehicle_step_done 1,2,3 → generate_lead.
Automatic GA4: page_view, session_start, first_visit, user_engagement, scroll (90%), click
(outbound). Sessions ≈ visits; Total users ≈ people.
- **CHANGE 21 Dec 2026 (LIVE that evening): no WhatsApp buttons on the Cars for Sale cars.** The button under each car in the /cars list was "Enquire" (WhatsApp, counted as `whatsapp_click` with placement cars_page and the car slug); it is now "Book a test drive" and opens the test drive form, so those taps are `test_drive_open` with `from` = `tile`, and a completed form is `generate_lead` with `from` = `tile`. The white "Enquire" inside an opened car is removed too (one button, "Book a test drive", `from` = `listing` or `welcome`). Expect `whatsapp_click` on /cars and /cars/<slug> to fall to near zero from 21 Dec: that is the button change, not fewer buyers. The owner's test question: do more people finish the form than used to reach WhatsApp. Also from 21 Dec, public holidays cannot be picked in either booking calendar.
- **Test drive form on /cars shortened 19 Dec 2026 (live the same day):** one funds question, then name + phone, button "Book a call". `test_drive_step` now has only `pay`, `contact`, `end` (old steps trade, when, hist, day, slot are gone, so step counts before and after are not comparable). `generate_lead` lead_type test_drive now carries method `test_drive_form` and `payment` = Cash, funds ready / Finance, already approved / Finance, still to arrange, and fires only when the booking email is confirmed. Failed sends: `booking_send_failed` with lead_type test_drive.

- **CHANGE 19 Dec 2026 (how each lead found us, inside GA4; LIVE 19 Dec about 2:45 pm, so the fields fill from then):**
  every event now carries two extra parameters from the site's own 90-day memory (`leadsrc.js`):
  `found_via` (latest outside arrival) and `first_found_via` (how they first found us). Values are plain
  labels: "Google search", "Google listing (Business Profile)", "Google ad", "Instagram", "Facebook",
  "ChatGPT", "Search (bing.com)", "Another website (<host>)", "Typed the address, a saved link or an app
  (no referrer)". Custom dimensions **Found via** and **First found via** (event scope). Use them to split
  `phone_click`, `whatsapp_click` and `generate_lead` by the way people found us; unlike GA4's own session
  source, they survive a return visit days later. Sent from every main-site page and the `/cars` pages; the
  ads pages (book-service and its copies) do not send them.
- **Search Console baseline, 6 to 17 Dec 2026 (first 12 days of data), taken before the 19 Dec wording
  changes (live 19 Dec about 2:45 pm):** 1,110 shown, 28 clicks, CTR 2.5%, average position 19.3. Google listing link 447 shown / 22
  clicks; `/used-cars` 160 shown / 0 clicks / position 9.4; `/cars` 76 / 1 / 10.7; `/services/diesel-dpf`
  77 / 2 / 47.7; `/services/air-conditioning` 89 / 0 / 22.3; "used <make> salisbury plain" searches 163
  shown / 0 clicks; "mechanic salisbury" + "mechanic sailsbury" 62 shown / position about 57;
  "dpf cleaning adelaide" position 40.9. 18 pages indexed, 13 found but not indexed. Compare the same
  figures about four weeks after the changes go live.

- **Where leads came from, 21 Nov to 18 Dec 2026 (GA4 Traffic acquisition, session source / medium; key
  events = call taps, WhatsApp taps, date picked, confirmed bookings; taken 19 Dec before the wording changes):**
  450 sessions, 101 key events. `google / profile` (Google listing) 75 sessions, 29 key events (20% of
  sessions); `google / organic` 29 sessions, 13 key events (24%); `instagram / bio` 36 / 14 (22%);
  `(direct)` 119 / 10 (4%); `google / cpc` 92 / 8 (4%; the campaign is paused since); `meta / dm` 34 / 1;
  `facebook.com / referral` 14 / 2; `m.facebook.com / referral` 11 / 1; Unassigned 11 / 19; AI assistants 5 / 3
  (smaller rows not read).

- **Leads NOT from Google Ads (owner 19 Dec 2026: the figure he needs to show Jitty; count leads, leave ads out):**
  GA4 21 Nov to 18 Dec by session source / medium: `phone_click` 14 in all, 12 not from `google / cpc`
  (profile 3, instagram bio 2, organic 2, facebook.com 1, m.facebook.com 1, smaller rows 3);
  `whatsapp_click` (a Book or WhatsApp button tap, not a sent message) 67 in all, 65 not from ads
  (profile 20, instagram bio 10, organic 8, direct 8, meta dm 1, facebook.com 1, smaller rows 17);
  `generate_lead` 6 in all, 3 from ads. Completed booking window then WhatsApp (emails to Stalin, tracked
  from 14 Dec): 4 in 16 to 19 Dec, none from ads (3 Google listing, 1 Instagram bio).
  **Google listing itself (Performance panel, read 19 Dec, period Jul to Dec 2026):** 743 interactions =
  calls 102 + direction requests 424 + website clicks 217. Calls by month: Jul 16, Aug 14, Sep 19, Oct 16,
  Nov 17, Dec 20 (part month). Directions Nov 92, Dec 56 (part). Website clicks Nov 49, Dec 36 (part).

- **SEO scorecard (owner 19 Dec 2026: "SEO optimisation efforts need to be quantified"; same rows every time):**
  SEO = unpaid Google only: the Google listing (maps) and Google search. Rows: (1) listing calls, direction
  requests, website clicks (Performance panel, by month); (2) Search Console shown, clicks, average position,
  pages indexed; (3) website leads whose `found_via` is "Google search" or "Google listing": call taps and
  confirmed bookings. Compare each month with the **baseline = Aug to Oct 2026 monthly average, before the SEO
  work started (2 to 9 Dec): calls 16, directions 79, website clicks 32** (file `GBP baseline 2026-11-08.md`
  in Autodrive downloads). Read 19 Dec: Nov calls 17 / directions 92 / website clicks 49; Dec to about 17 Dec
  20 / 56 / 36. Search Console shown per day 78 (6 to 11 Dec) then 107 (12 to 17 Dec); clicks 16 then 12;
  18 pages indexed, 14 more requested. Website leads from the two Google sources, 21 Nov to 18 Dec: 5 call
  taps, 28 Book or WhatsApp taps, 3 completed bookings (16 to 19 Dec). **Caveat to state every time:** Google
  Ads ran 24 Nov to 11 Dec, so listing activity in those weeks is not all SEO; the first ad-free full month is
  January 2027 if ads stay paused.

## Known caveats that WILL skew screenshots
1. **Owner/dev testing inflates early numbers.** Much of the first week's whatsapp_click
   volume (85 by 20 Jul) was Stalin/Claude testing buttons. Treat early absolute counts
   as ceilings, not truths. Jitty reports **zero real WhatsApp bookings** as of ~25 Jul.
2. **The date-ask modal adds friction:** every wa.me tap opens a qualifier/calendar modal
   before WhatsApp. 85 whatsapp_clicks vs only 14 booking_date_picked suggests heavy
   drop-off inside the modal. (Candidate fix lives with the build chat.)
3. **whatsapp_click fires on TAP, not on a message actually being sent.** Clicks ≠
   conversations. The gap is normal but keep it in mind when Jitty says "nobody messaged".
4. **Phone history:** calls used +61 432 247 691 until **22 Jul 2026**, when EVERYTHING
   (calls + WhatsApp + schema) was unified on **+61 432 520 230**. phone_click link_urls
   before/after that date differ accordingly. The Google Business Profile still shows the
   old 247 691 (fix pending with Jitty).
5. **`(direct)` traffic hides social.** Instagram/FB in-app clicks often log as Direct.
   The Instagram bio link is UTM-tagged (`utm_source=instagram&utm_medium=bio` → shows as
   `instagram / bio`, live since ~21 Jul). GBP and Facebook Page links are tagged since
   ~13 Aug (see dictionary below) — before that date their clicks landed in Direct/referral
   rows, so pre-/post-13-Aug source mixes aren't comparable. Community-group posts remain
   untagged until Jitty starts using the fbgroup link.

## Official UTM link dictionary (the canonical tagged links)
Always use THESE exact links when placing the site URL on an external platform, so each
channel gets its own clean row in Traffic acquisition:
- Instagram bio (LIVE since ~21 Jul): `https://autodrivesalisburyplain.com.au/?utm_source=instagram&utm_medium=bio`
- Google Business Profile website field (LIVE since ~13 Aug — GBP access resolved): `https://autodrivesalisburyplain.com.au/?utm_source=google&utm_medium=profile`
- Facebook Page website field (LIVE since ~13 Aug — Page access granted; bio text keeps the plain domain on purpose): `https://autodrivesalisburyplain.com.au/?utm_source=facebook&utm_medium=social`
- Facebook community-group posts (owner plans to start ~week of 18 Aug):
  `https://autodrivesalisburyplain.com.au/?utm_source=fbgroup&utm_medium=post`
  — optionally add `&utm_campaign=<group-or-post>` (e.g. `adelaide-indian-community`,
  `civic-2009`) to split by group/post. Deep links work too, e.g.
  `/used-cars.html?utm_source=fbgroup&utm_medium=post&utm_campaign=civic-2009`.
- Instagram Stories — used cars (link sticker, added 2026-10-10). General CARS link:
  `https://autodrivesalisburyplain.com.au/used-cars.html?utm_source=instagram&utm_medium=story&utm_campaign=cars#stock`
  Per-car stories: same source/medium, `utm_campaign=<model>-<year>` and `#car-<id>` anchor so the tap
  lands on that car, e.g. `/used-cars.html?utm_source=instagram&utm_medium=story&utm_campaign=polo-2021#car-polo`.
  Slugs in use: civic-2009, polo-2021, corolla-2008, rio-2018, mgzs-2023, polo-2018, golf-2017,
  tiguan-2015, rio-2013, i20-2015, xv-2012, dualis-2013. Shows in GA as `instagram / story`.
- Meta auto reply (Business Suite Inbox > Automations > "Auto reply", ON for Messenger AND Instagram since 2026-11-03;
  Meta allows only ONE auto reply, so both apps share one message). Links: `/cars?utm_source=meta&utm_medium=dm` and
  `/?utm_source=meta&utm_medium=dm`. Shows in GA as `meta / dm` = someone tapped a link in the first-message auto reply
  (no Facebook vs Instagram split possible). Sent only on a person's FIRST message to the Page/account.
- WhatsApp/SMS shares by Jitty (OPTIONAL, lowest priority — only useful if Jitty saves it
  as a canned message; makes word-of-mouth forwards visible instead of landing in Direct):
  `https://autodrivesalisburyplain.com.au/?utm_source=whatsapp&utm_medium=share`
- Instagram bio link #1, car-finding programme application (added 2026-10-16):
  `https://autodrivesalisburyplain.com.au/find-my-car?utm_source=instagram&utm_medium=bio&utm_campaign=car-finder`
  Funnel events on that page: car_apply_start (lead_source param; `source` until 3 Nov 2026), car_apply_step, car_apply_disqualified
  (reason), car_apply_qualified, car_apply_book_click, generate_lead (lead_type=car_finder).
  From the embedded Calendly (live 2026-11-03): car_apply_book_click method=calendly_embed fires when a
  time is picked; car_apply_booked + generate_lead fire only on a CONFIRMED booking (before: generate_lead fired on the button tap).
  Call-based page (built 2026-12-29, date it goes live is in AUTODRIVE_PROJECT_CONTEXT.md 7f): no Calendly, so car_apply_book_click and
  car_apply_booked stop; generate_lead (car_finder) fires when name + mobile + email are sent. Do not compare its count with the Calendly period.
- `/cars` stock page (Marketplace-style grid, added 2026-11-02), the PRIMARY offer:
  Facebook Page bio/link: `https://autodrivesalisburyplain.com.au/cars?utm_source=facebook&utm_medium=social&utm_campaign=cars`
  Instagram: `https://autodrivesalisburyplain.com.au/cars?utm_source=instagram&utm_medium=bio&utm_campaign=cars`
  (Jitty's Instagram was first given the untagged `/cars` on 2 Nov, so early clicks may sit in Direct.)
  Page events (all with `placement: "cars_page"`; until 3 Nov 2026 the param was `source`, which GA4 read as a traffic source, so 2–3 Nov /cars visits partly show as `cars_page / (not set)`): view_item (car opened, item_id = car slug), whatsapp_click (Enquire,
  `car` param), phone_click.
Rules: lowercase everything; never tag internal links on the site itself; one source
name per platform (don't invent variants).

## Business reality (interpret against this, not against e-commerce norms)
- Jitty's customers come mainly from **Facebook local community groups** (e.g. Adelaide
  Indian Community) and **word-of-mouth referrals + direct calls**. The website's role is
  **closer/validator** (people check him out after a referral or group post), not primary
  lead source. Judge it on: engagement quality, which-car/which-tier interest, and whether
  tagged channels grow — not on raw booking volume.
- Trust assets: **5.0 stars from 20 Google reviews**, 150+ repeat local clients.
- Site conversion paths: WhatsApp buttons everywhere (per-car and per-tier prefilled
  messages), tel: links, an SMS-based booking form on contact.html.
- Prices on site: service tiers **Basic $149 / Standard $229 (pushed as Most Popular) /
  Premium $329** (since 22 Jul; before that a single "$129/$149 Basic" offer — don't be
  surprised by pre-22-Jul screenshots differing). Used-car listings carry real prices
  (e.g. 2009 Honda Civic $9,600; 2021 VW Polo $17,400).

## Week-one baseline (14–20 Jul 2026) — compare future periods against this
- 33 users / 61 sessions / 219 page_views; engagement rate 62.3%; avg engagement 1m14s.
- Events: whatsapp_click 85 (13 users), book_click 32, booking_date_picked 14,
  phone_click 8, scroll 26. (Testing-inflated — see caveat 1.)
- Sources: Direct 35 sessions (57%), google/organic 15 (25%), ig/social 10 (16%, 90%
  engagement — best quality), m.facebook.com/referral 1. Launch spike peaked 17 Jul
  (~19 sessions), settling to low single digits/day after.

## What "good" looks like next (so recommendations have direction)
- `instagram / bio` row growing; a `google / profile` row appearing once the GBP link is
  tagged; fbgroup-tagged links once Jitty starts using them in community posts.
- whatsapp_click per listing/tier (via link_url) identifying which cars/services pull.
- Review count climbing past 20; GBP phone fixed to 520 230.
- Steady organic sessions (5–15/week is realistic for a young local trade site) with
  engagement holding >50%.

## Evidence run 2026-09-11 (for the 12 Sep pitch) — numbers, not images

Pivot date (owner): the week of **6 Jul 2026** (video direction given to Jitty). Equal windows:
**Before = 30 Apr → 5 Jul**, **After = 6 Jul → 11 Sep** (67 days each). Screenshots live in
`~/Desktop/AutoDrive-Evidence/` on the Mac.

### Viral reel — "Best 7-seater cars in Australia?" (posted ~8 Sep 2026, crossposted IG + FB)
Source: Instagram app → Professional dashboard → the reel → **Reel insights** (Overview /
Engagement / Audience tabs), captured 11 Sep 23:49 (3 days after posting).
- **Views 125,477** (Instagram 69,044 + Facebook 56,433) · **Viewers 57,686** · avg watch time **28 s**
  on a 1:25 reel · views still climbing on 11 Sep (IG curve: ~55K by 9 Sep, ~65K by 10 Sep, 69K by 11 Sep;
  "your typical reel" baseline is flat at ~0 — i.e. this is >50× a normal post).
- **Actions after viewing: 1.9K profile visits · 643 follows · 43 bio-link clicks.**
- Interactions: likes 780 (IG 553 / FB 227) · comments 77 (49 / 28) · shares **513** · saves 182 · reposts 11.
- Instagram's own benchmarks ("what affects your views"): skip rate 32.1% (**lower** than typical), share
  rate 0.9%, like rate 1.0%, save rate 0.3%, comment rate 0.1% (all **higher** than typical).
- Audience: **99% non-followers** (1% followers) → pure discovery. Sources of views: Reels tab 64.0%,
  Feed 25.3%, Explore 8.7%, Profile 1.1%, Stories 0.2%. Countries: Australia 51.8%, UK 11.2%,
  India 8.6%, NZ 8.1%, Canada 5.1% (half the audience is local-ish; the rest is the diaspora effect).
- Retention curve: ~50% still watching at ~10 s, ~15% at the end.
- Pitch framing: 643 follows in 3 days vs 485 followers total on 7 Sep (profile screenshot) → the one reel
  roughly **doubled the account's following**; 43 bio-link clicks from a single post is more than the
  whole `instagram / bio` GA row produced in a typical week.

### Google Business Profile (captured 12 Sep 2026, 00:05, via Google Search → "Your business on Google" manager panel)
Where it lives: signed in as the manager account, google.com → search "Autodrive Salisbury Plain" → the
"Your business on Google" card at the top of the results → **Performance** (opens as an overlay; Time
period defaults to the last 6 months, Apr 2026–Sept 2026; tabs Overview / Calls / Bookings / Directions /
Website clicks).
- **459 Business Profile interactions, Apr–Sep 2026** (6-month total), exact monthly values read from
  the chart tooltips (Apr derived from the total):

  | GBP metric (Apr–11 Sep 2026) | Apr | May | Jun | **Jul** | **Aug** | Sep 1–11 | Total |
  |---|---|---|---|---|---|---|---|
  | **People who viewed the profile (Search + Maps)** | 265 | 511 | 592 | **825** | **1,115** | 129 (to 10 Sep) | 3,437 |
  | Profile interactions | 63 | 87 | 84 | 91 | **121** | 13 | 459 |
  | Calls from the profile | 5 | 5 | 3 | **16** | **14** | 1 | 44 |
  | Website clicks from the profile | 12 | 20 | 13 | **37** | 24 | 6 | 112 |
  | Direction requests | 46 | 62 | 68 | 38 | **83** | 6 | 303 |
  | Bookings via the profile button | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

  **Before vs after the 6 Jul pivot (monthly averages, Apr–Jun vs Jul–Aug):** interactions 78 → 106/mo
  (+36%); **calls 4.3 → 15/mo (3.5×)**; website clicks 15 → 30.5/mo (2×); directions 59 → 61/mo (flat —
  people already knew where the shop was; the pivot changed *contact*, not *navigation*). September's
  11 days are on pace for a quieter month on GBP while the viral reel pulls attention to Instagram.
- **Profile views** (Performance → below the fold, "How people discovered you", read one month at a time by Stalin on 12 Sep): Apr–Jun avg 456/mo → Jul–Aug avg 970/mo = **2.1×**. The 3,437 on the Maps card is this six-month total, not a lifetime counter. 1,115 in August = Search + Maps views (not "saw in search").
- **1,115 people viewed the profile in August 2026** (Search + Maps; the "View your 2026 record" card).
- Reviews: 26 × 5.0★ (was 20 in late July). **Do not present as a marketing result** — Jitty asked those customers himself at Stalin's request; removed from the pitch documents on 12 Sep.
- Phone on the profile is now **0432 520 230** (the 247 691 fix landed). Stale 247 691 / 0433 247 691
  still appear in the Instagram bio snippet Google indexed and in a 5-month-old Indians In Adelaide group
  post — off-site clean-up items, not GBP.
- Website button on the card carries the tagged link `?utm_source=google&utm_medium=profile` (confirmed
  in the page source).
- GBP posts cadence ("Latest from the owner"): 17, 20, 22, 24, 27 Jul; 5, 11, 13, 17 Aug; and one 3 days
  ago (used-cars post, ~9 Sep) — **10 posts since 17 Jul**, none visible before that. Post-pivot behaviour.
- Google's own "profile strength" card is not full: interior photo, products, offer still suggested.

### Meta Business Suite — Facebook Page + Instagram (compiled 11 Sep 2026 by the Chrome-extension session; data ends 10 Sep)
Where it lives: business.facebook.com → **Insights → Results** (reach charts; the Overview date picker is
locked), **Insights → Content** (sort by reach), **Insights → Audience** (followers, top cities — lifetime
only, no date filter), **Content → Posts & reels → open a post** (per-post performance incl. FB region /
country of 3-second viewers). Full text: `~/Desktop/AutoDrive-Evidence/02-Meta-Business-Suite-evidence.txt`.

| Before (1 Jan–5 Jul, 186 d) vs after (6 Jul–10 Sep, 67 d) | Before | After | Change |
|---|---|---|---|
| Posts per week (FB+IG, funkytales tags excluded) | 3.6 (8 reels total, 8% of output) | 6.5 (37 reels, 60% of output) | 1.8× posts, 4.6× reels |
| Average reach per post | 44 | 1,211 (430 with the viral reel removed) | 10× on an ordinary post |
| Facebook reach (daily viewer sums) | 2,869 | 58,588 | 20× |
| Instagram reach (daily sums) | 3,084 | 92,452 | 30× |
| Facebook follows | +8 | +271 (246 on 8 Sep) | page now 459 followers |
| Instagram follows | +55 | +811 (546 on 8 Sep) | account now 1,162 followers |

- Peak day both platforms: **Tue 8 Sep** (FB 43,342 viewers, IG 47,822 reach) — the "Family Car" reel.
- Every AutoDrive post in the year's top 10 by reach is a reel; the best photo post of the year reached 450.
- **Viral reel "Are You Looking For A Family Car?" (8 Sep 2:33 pm, crossposted):** 125,532 views
  (FB 56,444 / IG 69,088); FB 46,899 viewers + IG 56,733 reach; 1,619 interactions; likes 780; comments 77;
  **shares 520**; saves 231; **643 IG follows**; avg watch 28 s; 98.7% of watch time from Recommendations
  (i.e. the algorithm, not followers). It delivered 87% of all FB follows and 63% of all IG follows this
  year. ≈114× the post-pivot average reach.
- **Local reach — honest read.** Follower base is Adelaide-first on both platforms (**Adelaide #1 city:
  FB 16.6%, IG 20.3%**; Australia 42.5% FB / 56.4% IG; then the Kerala/UK/Gulf diaspora). The everyday
  reels reach South Australia as a top-5 region and often #1 (18 Aug BMW reel: SA 32 of ~157 viewers, #1;
  3 Sep New Van: SA 54 of ~574, top 5). The viral reel is a different animal: national + diaspora (FB
  viewers UK 7.5K, Australia 6.7K ≈ 20%, SA below the top-10 regions). Pitch framing: **the viral reel
  built brand and followers; the weekly reels are what reach Adelaide — and they only happen with
  consistency.** A small boosted post radius-targeted on Salisbury Plain would give an exact local figure.
- Audience: ~90% men, 25–44 (IG) / 35–44 (FB) — the buyer profile for used family cars and servicing.

### GA4 website data, 14 Jul → 12 Sep 2026 (compiled by the Chrome-extension session; full text `~/Desktop/AutoDrive-Evidence/03-GA4-evidence.txt`)
Where it lives: Reports → Acquisition → Traffic acquisition (source/medium, + secondary dimension City);
Reports → Engagement → Events (+ City / page path as secondary dimension — the whatsapp_click detail page
only offers a Country card, no link_url); Reports → Engagement → Pages and screens; Reports → User →
Demographic details (City / Region); Reports → Tech. Reports snapshot is an unconfigured template on this
property, so daily users came from session_start × Date.
- **Totals:** 639 sessions, 482 users, 54% engagement rate, 77% mobile. Sources: instagram / bio 239
  sessions (37%), (direct) 189, google / organic 105, google / profile 31, ig / social 24, facebook.com
  referral 16, facebook / social 4. Bot noise: (direct) Council Bluffs, Iowa — 22 sessions, 0 s.
- **Where visitors are:** Adelaide 139 users (29% of all; South Australia 142 = 29.5%), then England 103,
  Victoria 37, Kerala 36. **Google traffic is local** (organic 64% Adelaide, profile 87% Adelaide);
  **Instagram bio traffic is not** (15% Adelaide; London 26, Brisbane 15, Melbourne 15, Trivandrum 13).
- **Contact events:** whatsapp_click 272 taps / **77 users (16% of visitors)**; phone_click 27 / 17 users;
  booking_date_picked 46 / 19 users; vehicle_info_submitted 13 / 9; generate_lead 5 / 5.
  WhatsApp by city: **Adelaide 124 taps / 36 users** (47% of tapping users), Melbourne 27/7, Mount Gambier
  8/1, (not set) 51/8. By page: home 152/58, services 32/11, used-cars 34/11, contact 18/2, detailing 14/7.
  No per-car link_url is captured → "which car" is not answerable from GA4 (tracking gap to fix).
- **Pages:** home 703 views; /used-cars 146 (+15 on the .html alias) with the highest engagement time
  (1m31s/user); /services 136; /contact 117.
- **Daily users:** avg ≈ 55/week. Top days 24 Jul 38, **9 Sep 31**, 23 Jul 26, 28 Jul 26, **8 Sep 25**.
- **The 8 Sep reel on the website — honest:** a two-day spike (25 + 31 users, the 2nd-highest day of the
  period), landing on the home page and leaving (engagement 18 s vs 28 s the week before); used-cars
  views flat (10 vs 11), WhatsApp taps down (7 vs 14), phone taps 0 vs 3. The reel drove awareness and
  follows, not website enquiries — consistent with its national/diaspora audience. Not used in the
  Jitty-facing document (owner asked to drop September data).

/**
 * AutoDrive — Find My Car email alert (Google Apps Script)
 * --------------------------------------------------------
 * find-my-car.html POSTs here the moment someone leaves their name + mobile (outcome "contact"), and again if they then
 * say what car they want (outcome "qualified"). This emails every answer to ALERT_TO, so Stalin can ring them.
 *
 * Version 5 (2026-11-25): also takes BOOKINGS from the website's two Typeform-style forms
 * (kind "service" from /book-service, kind "test_drive" from /cars/<slug>). Those are emailed to
 * BOOKING_TO the moment the customer submits, so nobody has to open WhatsApp.
 *
 * Version 6 (2026-12-09, owner): Jitty gets the PLAIN booking. Stalin gets his own copy with the ad tracking
 * lines (d.ad: "Ad ref", "Ad clicked", "Google click ID" from the ads landing page's click capture) and the
 * page address. Owner: "All this tracking information should be only sent to my email."
 *
 * Version 18 (2026-12-29, owner: "next few weeks to a month ... we'll prioritise the people that say yes to that. We'll still talk to the
 * other ones"): the timing question no longer stops anyone. Yes = Priority High, subject "NEW LEAD, CALL FIRST"; Not yet = Priority
 * Later, subject "NEW LEAD, BUYING LATER". The car finder sheet gets a Priority column (added to the existing tabs by itself).
 * The last question is now "Any additional information before you make the purchase?", so "Car they want" became "Extra information".
 * Version 17 (2026-12-29, owner: "everyone who comes through there will go into a bit of a CRM as well", "make sure the CRM for
 * this is separate to the other CRM for meta ads"): every Find My Car applicant is also a row in its OWN Google Sheet,
 * "AutoDrive Car finder leads (CRM)" (FINDER_SHEET_ID, tab Leads). Nothing from the car finder goes in the Meta ads sheet. The car
 * they want is added to the same row, not a new one; the same number again within a day updates its row. Preview tests go to its
 * Tests tab. Typed text can never run as a sheet formula. After pasting: run setupFinderSheet once (tabs + auto-stamp), then
 * deploy a new version. Needs no new Google permission.
 * Version 16 (2026-12-29, owner): Find My Car is CALL-BASED, same as the Meta ads: they apply, Stalin rings them and books the
 * test drive on that call. No Zoom, no Calendly. Emails say CALL THEM with the number first, and a second email only comes
 * when they add what car they want. Preview site tests are marked. Needs no new Google permission. (v15, the Google Calendar
 * look-up for Zoom calls, was never deployed and is removed.)
 *
 * Version 14 (2026-12-22, owner): EVERY email to Stalin starts with its SOURCE in brackets, so each lead's origin is
 * visible in the inbox at a glance, starting with WHERE they came from: [META AD - INSTAGRAM], [META AD - FACEBOOK], [GOOGLE AD],
 * [GOOGLE LISTING], [INSTAGRAM], [FACEBOOK], [GOOGLE SEARCH], [DIRECT VISIT], [SOURCE UNKNOWN], [FIND MY CAR PAGE], plus [PREVIEW TEST]. The body opens with a SOURCE banner. Meta ads emails are
 * split by type: NEW LEAD (Hot/Warm), NOT READY, and WHATSAPP TAP ONLY (no name or number, NOT a lead). The source is
 * decided here from the page and tracking (a /go/ page or medium meta_ads = Meta ads), not only from the site's label.
 * Jitty's plain booking emails are unchanged.
 * Version 13 (2026-12-22, owner): /go/ form asks "When are you looking to buy?" (sent as d.buy: This week / Within 2 weeks /
 * Just looking for now). "Just looking for now" is treated like no cash or finance (Not ready tab, future contact).
 * Lead sheet Funds cell shows both answers; Hot = cash or approved finance AND buying this week, otherwise Warm.
 * Just-looking rows get Next step "Check in <date 4 weeks on>" (they are told "we'll check in with you in a few weeks").
 * Version 12 (2026-12-22, owner): Meta ad visitors with NO cash or finance ("No cash or finance yet" on the /go/ form,
 * sent with future: true) are told politely they may not be suitable at this stage and can leave details for a future chat.
 * Those go to their own "Not ready" tab (Interest Cold, Status "Future contact"), never into Leads, and the email to Stalin
 * says META AD NOT READY. Owner: "create a batch in the CRM dedicated to these unqualified people".
 * Version 11 (2026-12-20, owner): Meta ad LEAD SHEET (a small CRM). Every Meta ad test drive is also written as a row
 * in Stalin's Google Sheet (LEADS_SHEET_ID): received, car, name, phone, funds, interest (Hot = cash or finance approved),
 * status, first call time (stamped automatically when Status leaves "New"), minutes to call, and so on. Preview tests go
 * to a "Tests" tab instead. Stalin's email gets a link to the sheet. Jitty still gets nothing for Meta leads.
 * AFTER PASTING v11: choose setupLeadSheet in the function menu at the top, click Run once and Allow (it builds the
 * Leads + Summary tabs and the auto-stamp), THEN Deploy -> Manage deployments -> edit -> New version -> Deploy.
 * Version 10 (2026-12-19, owner): Meta ad leads. A test drive sent with meta: true (the buyer came through a /go/<slug>
 * page, which only Meta ads link to) goes to STALIN ONLY, subject "META AD TEST DRIVE: ...". Stalin decides whether
 * to pass it on to Jitty. Nothing else changes.
 * Version 9 (2026-12-19, owner): kind "car_visit" (CAR VIEWING subject) for the main-site booking window, which now
 * emails the booking instead of opening WhatsApp; bookings sent from a preview page (pages.dev) go to Stalin only.
 * Version 8 (2026-12-19, owner): WhatsApp email subject/top now say REACHED WHATSAPP, NOT CONFIRMED SENT (the site cannot see Send).
 * Version 7 (2026-12-14, owner): WhatsApp bookings from the main website (kind "wa_booking", sent by main.js the moment
 * the customer is handed to WhatsApp). No name, phone or email in it: just the page, what they asked for, the date, the
 * car and WHERE THEY CAME FROM (latest + first visit). Emailed to Stalin ONLY; Jitty gets nothing new. Own daily cap.
 *
 * UPDATING an existing deployment keeps the same /exec URL: paste the new code, Save, then
 * Deploy -> Manage deployments -> pencil (edit) -> Version: New version -> Deploy.
 *
 * DEPLOY (5 minutes), signed in to Stalin's personal Google account (stalinsajie@gmail.com):
 *   1. Go to https://script.google.com  →  New project
 *   2. Delete the sample code, paste this whole file, and click Save (name it "AutoDrive car finder alert")
 *   3. Deploy  →  New deployment  →  type: Web app
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      → Deploy → Authorise (Google will warn "unverified app" — Advanced → Go to project) → Allow
 *   4. Copy the Web app URL (ends in /exec)
 *   5. Paste that URL into find-my-car.html  →  var ALERT_URL = "…";  and push the site.
 *
 * The TOKEN below must match the one in find-my-car.html. It is a light abuse deterrent,
 * not a secret — the real protection is the daily cap and the length limits.
 */

var TOKEN       = "ad-find-2026";
var ALERT_TO    = "stalinsajie@gmail.com";
var BOOKING_TO  = "autodrive5109@gmail.com";   // service + test drive bookings: Jitty, plain (v6)
var OWNER_TO    = "stalinsajie@gmail.com";     // Stalin: the same booking + ad tracking + page address (v6)
var MAX_PER_DAY = 30;
var GUIDE_URL   = "https://autodrivesalisburyplain.com.au/car-guide.pdf";
var LEADS_SHEET_ID = "1iI_4vLtKIFaGQCjZwIhoq4mPjITcHdUy7PqNE3iK5To";   // v11: Stalin's Meta ad lead sheet (his Drive > AutoDrive)
var FINDER_SHEET_ID = "1ITU-Lv_3OA53amdfgSzUNO8kyh4SNc3pdIssnbDkyhY";  // v17: the Find My Car lead sheet, its own file (same folder)


var LABELS = {
  name: "Name", mobile: "Mobile", email: "Email", location: "Location", about: "Extra information", budget: "Budget",
  funds: "Funds", timing: "Buying in the next few weeks to a month", priority: "Matters most", source: "Lead source"
};

// v14: one source for every email, decided from the page and the tracking the site sent.
// d.page = page address; d.src_last = latest arrival (WhatsApp records); d.ad = ad tracking rows (bookings).
function sourceOf(d) {
  var last = d.src_last || {}, page = String(d.page || ""), how = String(last.how || "");
  var rows = Array.isArray(d.ad) ? d.ad : [], ad = JSON.stringify(rows).toLowerCase();
  var row = function (k) { for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i][0] === k) return String(rows[i][1] || ""); return ""; };
  if (!how && row("Came from") && !/^not a google ad/i.test(row("Came from"))) how = row("Came from").replace(/\s*\([^)]*\)\s*$/, "");
  // Which app: Instagram or Facebook (referrer or utm source; bookings send them in the "Details" row).
  var trail = (String(last.ref || "") + " " + String(last.utm_source || "") + " " + row("Details") + " " + how).toLowerCase();
  var app = /instagram|(^|[\s|])ig([\s|]|$)/.test(trail) ? "INSTAGRAM" : /facebook|messenger|fb\.com|(^|[\s|])fb([\s|]|$)/.test(trail) ? "FACEBOOK" : "";
  var med = String(last.utm_medium || "").toLowerCase();
  var preview = /pages\.dev/.test(page);
  var tag, banner, meta = false;
  if (d.meta === true || /\/go\//.test(page) || last.go || med === "meta_ads" || /^meta ad/i.test(how) || /meta_ads|"meta ad"/.test(ad)) {
    meta = true;
    tag = "META AD - " + (app || "FACEBOOK OR INSTAGRAM");
    banner = "SOURCE: META AD on " + (app ? app.charAt(0) + app.slice(1).toLowerCase() : "Facebook or Instagram (app not known)") + " (the AutoDrive car ads campaign)";
  } else if (last.gclid || last.gbraid || last.wbraid || /^google ad/i.test(how) || /google click id|gclid|"ad ref"/.test(ad)) {
    tag = "GOOGLE AD"; banner = "SOURCE: GOOGLE AD (clicked a Google search or Maps ad)";
  } else if (/^google listing/i.test(how)) {
    tag = "GOOGLE LISTING"; banner = "SOURCE: GOOGLE LISTING (the Google Business Profile), not an ad";
  } else if (!how || how === "Unknown") {
    tag = "SOURCE UNKNOWN"; banner = "SOURCE: not known (the website could not tell where they came from)";
  } else {
    // Not an ad: start with the place itself, e.g. INSTAGRAM, FACEBOOK GROUP POST, GOOGLE SEARCH, CHATGPT.
    var place = /^typed the address/i.test(how) ? "DIRECT VISIT" : how.replace(/\s*\(.*$/, "").toUpperCase().slice(0, 40);
    tag = place; banner = "SOURCE: " + how.slice(0, 100) + " (not an ad)";
  }
  return { tag: (preview ? "[PREVIEW TEST] " : "") + "[" + tag + "] ", banner: banner + (preview ? "\nPREVIEW TEST: sent from the preview site, not a real customer." : ""), meta: meta, preview: preview };
}

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.token !== TOKEN) return out({ ok: false, error: "bad token" });
    if (d.kind === "service" || d.kind === "test_drive" || d.kind === "car_visit") return booking(d);
    if (d.kind === "wa_booking") return waBooking(d);
    if (!d.name || !d.mobile) return out({ ok: false, error: "missing contact" });
    if (!underDailyCap()) return out({ ok: false, error: "daily cap" });

    var clip = function (v) { return String(v || "").replace(/[\r\n]+/g, " ").slice(0, 400); };
    // v16: "contact" = new lead, ring them. "qualified" = the same person added what car they want.
    // "booked" only comes from an old copy of the page still open in someone's browser.
    var isNew = d.outcome === "contact", more = d.outcome === "qualified" || d.outcome === "booked";
    var later = /^Not yet/i.test(String(d.timing || ""));   // v18: not buying within a month
    var tag = isNew ? (later ? "NEW LEAD, BUYING LATER" : "NEW LEAD, CALL FIRST") : more ? "SAME LEAD, MORE DETAILS" : "not qualified (" + clip(d.reason) + ")";
    var preview = /pages\.dev|localhost/.test(String(d.page || ""));
    var mobile = clip(d.mobile).replace(/[^\d+]/g, "");
    var wa = "https://wa.me/" + mobile.replace(/^\+/, "").replace(/^0/, "61");
    var lines = ["SOURCE: FIND MY CAR PAGE (the done-for-you car finder form)"];
    if (preview) lines.push("PREVIEW TEST: sent from the preview site, not a real customer.");
    lines.push("");
    if (isNew) lines.push(later ? "PRIORITY: LATER (not buying in the next few weeks to a month). Still call them, after the High ones." : "PRIORITY: HIGH (wants to buy in the next few weeks to a month).",
      "CALL THEM: " + mobile, "They were told we'll call soon. Goal of the call: " + (/^Elsewhere/.test(String(d.location || "")) ? "agree on the car and talk through delivery (they are not in Adelaide)." : "book a test drive."), "");
    else if (more) lines.push("You already have this person's NEW LEAD email. This one adds the extra information they typed.", "Call them: " + mobile, "");
    else lines.push("They were stopped by the form, but left their details.", "");
    Object.keys(LABELS).forEach(function (k) { if (d[k]) lines.push(LABELS[k] + ": " + clip(d[k])); });
    lines.push("", "WhatsApp them: " + wa);
    if (isNew) lines.push("", "No answer? WhatsApp them (one tap, message ready): " + wa + "?text=" + encodeURIComponent(
      "Hi " + clip(d.name).split(" ")[0] + ", it's AutoDrive Salisbury Plain. We just tried to call you about finding your car. When's a good time to talk?"));

    // Lead magnet: the first time they leave their details, email them the free strategy PDF.
    var email = clip(d.email).trim();
    if (d.outcome === "contact" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      try { sendGuide(email, clip(d.name).split(" ")[0]); lines.push("", "Free strategy PDF emailed to " + email + "."); }
      catch (gErr) { lines.push("", "Could NOT email them the strategy PDF (" + gErr + "). Send them this link: " + GUIDE_URL); }
    }

    // v17: into the lead sheet too. A sheet problem never stops the email.
    var logged = false;
    try { logged = logFinderLead(d, preview, isNew, more); } catch (sErr) { logged = false; }
    lines.push("", logged ? "Car finder lead sheet: https://docs.google.com/spreadsheets/d/" + FINDER_SHEET_ID + "/edit"
                          : "Lead sheet: COULD NOT LOG THIS ONE, add it by hand");

    MailApp.sendEmail({
      to: ALERT_TO,
      subject: (preview ? "[PREVIEW TEST] " : "") + "[FIND MY CAR PAGE] " + tag + ": " + clip(d.name) +
               " | " + clip(d.budget || "no budget") + " | " + clip(d.location || ""),
      body: lines.join("\n"),
      name: "AutoDrive website"
    });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

// A booking from /book-service or a car page: every answer in the email, subject says what and when.
function booking(d) {
  var clip = function (v, n) { return String(v || "").replace(/[\r\n]+/g, " ").slice(0, n || 200); };
  if (!d.name || !d.phone) return out({ ok: false, error: "missing contact" });
  if (!underDailyCap()) return out({ ok: false, error: "daily cap" });
  var rows = Array.isArray(d.rows) ? d.rows.slice(0, 20) : [];
  var lines = rows.map(function (r) { return clip(r && r[0], 40) + ": " + clip(r && r[1]); });
  var phone = clip(d.phone, 30).replace(/[^\d+]/g, "");
  lines.push("", "Call them: " + phone,
             "WhatsApp them: https://wa.me/" + phone.replace(/^\+/, "").replace(/^0/, "61"));
  var mine = lines.slice();   // Stalin's copy: + where it came from (Jitty's stays plain)
  var ad = Array.isArray(d.ad) ? d.ad.slice(0, 6) : [];
  if (ad.length) mine.push("", "AD TRACKING (only in Stalin's copy)", ad.map(function (r) { return clip(r && r[0], 40) + ": " + clip(r && r[1]); }).join("\n"));
  if (d.page) mine.push("", "Sent from: " + clip(d.page, 300));
  var subject = d.kind === "service"
    ? "SERVICE BOOKING: " + clip(d.name, 60) + " | " + clip(d.what, 60) + " | " + clip(d.when, 60)
    : d.kind === "car_visit"
    ? "CAR VIEWING: " + clip(d.name, 60) + " | " + clip(d.what, 80) + " | " + clip(d.when, 60)
    : "TEST DRIVE: " + clip(d.name, 60) + " | " + clip(d.what, 80) + " | " + clip(d.when, 60);
  // v10: Meta ad leads go to Stalin only; he forwards them to Jitty if he wants to.
  var meta = d.kind === "test_drive" && (d.meta === true || /\/go\//.test(String(d.page || "")));
  var plain = subject;   // v14: Jitty's copy keeps the plain subject
  var src = sourceOf({ page: d.page, ad: d.ad, meta: meta });
  if (meta) {   // v14: Meta ads leads say NEW LEAD, the heat and the car up front
    var hot = /cash|approved/i.test(String(d.when || "")) && (!d.buy || /this week/i.test(String(d.buy)));
    subject = "NEW LEAD, " + (hot ? "HOT" : "WARM") + ": test drive application | " + clip(d.name, 60) + " | " + clip(d.what, 80);
  }
  // v12: no cash or finance yet -> future contact only, own tab in the lead sheet.
  var look = /^Just looking/i.test(String(d.buy || ""));   // v13
  var later = meta && (d.future === true || look || /^No cash or finance/i.test(String(d.when || "")));
  if (later) {
    subject = "NOT READY (future contact only, not a lead yet): " + clip(d.name, 60) + " | " + clip(d.what, 80);
    mine.unshift((look ? "NOT READY YET: just looking for now. They were told we will check in with them in a few weeks (Next step date in the sheet)." : "NOT SUITABLE YET: no cash or finance. They are happy for us to contact them in the future."),
                 "Logged in the 'Not ready' tab of the lead sheet, not in Leads.", "");
  }
  // v9: a booking sent from a preview page (pages.dev) goes to Stalin only, marked [PREVIEW]; Jitty never gets tests.
  var preview = src.preview;
  subject = src.tag + subject;
  mine.unshift(src.banner, "");
  var mail = { to: BOOKING_TO, subject: plain, body: lines.join("\n"), name: "AutoDrive website" };
  var email = clip(d.email, 120).trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) mail.replyTo = email;   // Reply goes straight to the customer
  // v11: Meta ad leads are also logged in Stalin's lead sheet. A sheet problem never stops the email.
  if (meta) {
    var logged = false;
    try { logged = logMetaLead(d, preview); } catch (err) { logged = false; }
    mine.push("", logged ? "Lead sheet: https://docs.google.com/spreadsheets/d/" + LEADS_SHEET_ID + "/edit"
                         : "Lead sheet: COULD NOT LOG THIS ONE, add it by hand");
  }
  if (!preview && !meta) MailApp.sendEmail(mail);
  var copy = { to: OWNER_TO, subject: subject, body: mine.join("\n"), name: "AutoDrive website" };
  if (mail.replyTo) copy.replyTo = mail.replyTo;
  MailApp.sendEmail(copy);
  return out({ ok: true });
}

// A WhatsApp booking from the main website: where it came from, to Stalin only (v7).
function waBooking(d) {
  var clip = function (v, n) { return String(v == null ? "" : v).replace(/[\r\n]+/g, " ").slice(0, n || 200); };
  if (!underDailyCap("wa_", 60)) return out({ ok: false, error: "daily cap" });
  var CTX = { service: "Car service", problem: "Car problem / repair", detail: "Detailing", paint: "Paint and panel", cars: "Car for sale enquiry", direct: "WhatsApp link" };
  var last = d.src_last || {}, first = d.src_first || {};
  var src = function (t) {
    var bits = [];
    ["utm_source", "utm_medium", "utm_campaign", "ref", "page", "when"].forEach(function (k) { if (t[k]) bits.push(k.replace("utm_", "") + " " + clip(t[k], 120)); });
    if (t.gclid || t.gbraid || t.wbraid) bits.push("Google click ID " + clip(t.gclid || t.gbraid || t.wbraid, 120));
    return bits.join(" | ");
  };
  var how = clip(last.how || "Unknown", 80);
  var at = clip(last.when || "", 40);
  // Owner 19 Dec 2026: two "bookings" in 3 days never arrived. The site only knows they reached
  // WhatsApp with the message ready, NOT that they pressed Send. Say so first, loudly.
  var S = sourceOf(d);   // v14
  var lines = [
    S.banner,
    S.meta ? "NOT A LEAD: no name or number. They tapped a WhatsApp link on an ad page instead of applying. Automated checks by Meta can also set this off." : "",
    "",
    "NOT CONFIRMED: they reached WhatsApp with their message ready" + (at ? " at " + at : "") + ".",
    "The website cannot see if they pressed Send. If no new chat shows in WhatsApp Business",
    "from about that time, they did NOT send it and we have no way to contact them.",
    "",
    "Came from: " + how,
    "  details: " + src(last),
    "First found us via: " + clip(first.how || "Unknown", 80) + (first.when && first.when !== last.when ? " (" + clip(first.when, 40) + ")" : ""),
    "",
    "Asked for: " + clip(CTX[d.ctx] || d.ctx || "", 60),
    "Their message started: " + clip(d.what, 200),
    "Date picked: " + clip(d.date || "none", 60),
    "Car: " + clip(d.car || "not given", 80) + (d.km ? ", " + clip(d.km, 20) + " km" : ""),
    "Page: " + clip(d.page, 300),
    "",
    "(Only you get this email. Nothing was added to their WhatsApp message.)"
  ];
  var page = String(d.page || ""), gocar = (page.match(/\/go\/([a-z0-9-]+)/) || [])[1];
  var car = d.car || (gocar && gocar !== "thanks" ? gocar + " ad page" : "") || "no car given";
  MailApp.sendEmail({ to: OWNER_TO, name: "AutoDrive website",
    subject: S.tag + (S.meta ? "WHATSAPP TAP ONLY, NOT A LEAD (unconfirmed): " : "WHATSAPP TAP, NOT CONFIRMED SENT: ") + clip(CTX[d.ctx] || d.ctx, 40) + " | " + clip(car, 60),
    body: lines.filter(function (l, i, a) { return l !== "" || a[i - 1] !== ""; }).join("\n") });
  return out({ ok: true });
}

function sendGuide(to, first) {
  // Owner style rule: short, plain, direct words. No phone number.
  var esc = function (v) { return String(v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var text = "Hi " + first + ",\n\nHere's your free car buying guide:\n" + GUIDE_URL +
    "\n\nIt shows you 6 simple steps to buy a good car and not get ripped off.\n\n" +
    "We'll get in touch soon to help you find a car that suits you.\n\nAutoDrive Salisbury Plain\n6 Lolands Rd, Salisbury Plain SA 5109";
  var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#222;max-width:520px">' +
    "<p>Hi " + esc(first) + ",</p><p>Here's your free car buying guide:</p>" +
    '<p><a href="' + GUIDE_URL + '" style="display:inline-block;background:#C01418;color:#fff;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">' +
    "Download the guide (PDF)</a></p>" +
    "<p>It shows you 6 simple steps to buy a good car and not get ripped off.</p>" +
    "<p>We'll get in touch soon to help you find a car that suits you.</p>" +
    "<p>AutoDrive Salisbury Plain<br>6 Lolands Rd, Salisbury Plain SA 5109</p></div>";
  MailApp.sendEmail({ to: to, subject: "Your free car buying guide", body: text, htmlBody: html,
    name: "AutoDrive Salisbury Plain", replyTo: "autodrive5109@gmail.com" });
}

// ---------- v11: Meta ad lead sheet (a small CRM in Google Sheets) ----------
var LEAD_COLS = ["Received", "Car", "Name", "Phone", "Funds", "Interest", "Status", "First call",
  "Mins to call", "Test drive (day, time)", "Reminded", "Next step", "Sale date", "A$500", "Sent to Jitty", "Notes", "Ad"];
var LEAD_STATUS = ["New", "No answer", "Follow up", "Not interested", "Booked", "No-show", "Test drive done", "Sold", "Lost after test drive"];
var LC = {}; LEAD_COLS.forEach(function (h, i) { LC[h] = i + 1; });   // column numbers by heading

function logMetaLead(d, preview) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return false;
  try {
    var ss = SpreadsheetApp.openById(LEADS_SHEET_ID);
    ensureLeadSheet(ss);
    var buy = String(d.buy == null ? "" : d.buy).replace(/[\r\n]+/g, " ").slice(0, 40), look = /^Just looking/i.test(buy);   // v13
    var later = d.future === true || look || /^No cash or finance/i.test(String(d.when || ""));   // v12
    var sh = leadTab(ss, preview ? "Tests" : later ? "Not ready" : "Leads");
    var clip = function (v, n) { return cellText(String(v == null ? "" : v).replace(/[\r\n]+/g, " ").slice(0, n || 200)); };   // v17: cellText
    var ad = Array.isArray(d.ad) ? d.ad : [], find = function (k) {
      for (var i = 0; i < ad.length; i++) if (ad[i] && ad[i][0] === k) return String(ad[i][1] || "");
      return "";
    };
    var content = (find("Details").match(/content (\S+)/) || [])[1] || (find("Meta ad").match(/\/go\/([a-z0-9-]+)/) || [])[1] || "";
    var funds = clip(d.when, 60);
    var hot = /cash|approved/i.test(funds) && (!buy || /this week/i.test(buy));   // v13: no buy answer = older page
    if (buy) funds += " | buying " + buy.toLowerCase();
    var r = sh.getLastRow() + 1;
    var row = [];
    row[LC["Received"] - 1] = new Date();
    row[LC["Car"] - 1] = clip(d.what, 120);
    row[LC["Name"] - 1] = clip(d.name, 80);
    row[LC["Phone"] - 1] = clip(d.phone, 30).replace(/[^\d+ ]/g, "");
    row[LC["Funds"] - 1] = funds;
    row[LC["Interest"] - 1] = later ? "Cold" : hot ? "Hot" : "Warm";
    row[LC["Status"] - 1] = later ? "Future contact" : "New";
    row[LC["Mins to call"] - 1] = '=IF(H' + r + '="","",ROUND((H' + r + '-A' + r + ')*1440))';
    row[LC["Notes"] - 1] = (preview ? "PREVIEW TEST. " : "") + (later ? (look ? "Just looking for now. Told we will check in in a few weeks." : "Not suitable yet (no cash or finance). OK to contact in future.") : "");
    row[LC["Ad"] - 1] = clip(content, 60);
    if (look) row[LC["Next step"] - 1] = "Check in " + Utilities.formatDate(new Date(Date.now() + 28 * 864e5), "Australia/Adelaide", "EEE d MMM");   // v13
    for (var i = 0; i < LEAD_COLS.length; i++) if (row[i] === undefined) row[i] = "";
    sh.getRange(r, 1, 1, row.length).setValues([row]);
    return true;
  } finally { lock.releaseLock(); }
}

// ---------- v17: Find My Car applicants, their own sheet (FINDER_SHEET_ID) ----------
var FINDER_COLS = ["Received", "Name", "Phone", "Status", "Priority", "Location", "Budget", "Funds", "Extra information", "First call",
  "Mins to call", "Test drive (day, time)", "Reminded", "Next step", "Sale date", "Notes", "Email", "Came from"];
var FC = {}; FINDER_COLS.forEach(function (h, i) { FC[h] = i + 1; });

// Text typed on the website must stay text: a leading = + - or @ would otherwise run as a formula in the sheet.
function cellText(v) { return /^\s*[=+\-@]/.test(v) ? "'" + v : v; }

function logFinderLead(d, preview, isNew, more) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return false;
  try {
    var sh = finderTab(SpreadsheetApp.openById(FINDER_SHEET_ID), preview ? "Tests" : "Leads");
    var clip = function (v, n) { return cellText(String(v == null ? "" : v).replace(/[\r\n]+/g, " ").trim().slice(0, n || 200)); };
    var key = function (v) { return String(v).replace(/\D/g, "").replace(/^(61|0)+/, ""); };
    var about = /^\(left blank\)$/i.test(String(d.about || "").trim()) ? "" : clip(d.about, 400);
    var facts = { "Name": clip(d.name, 80), "Phone": clip(String(d.mobile).replace(/[^\d+ ]/g, ""), 30), "Location": clip(d.location, 60),
      "Priority": /^Not yet/i.test(String(d.timing || "")) ? "Later" : "High",   // v18
      "Budget": clip(d.budget, 60), "Funds": clip(d.funds, 60), "Extra information": about, "Email": clip(d.email, 120), "Came from": clip(d.source, 120) };
    // Same number within the last day = the same application: fill in its row, keep Status, calls and notes as they are.
    var last = sh.getLastRow(), mine = key(d.mobile);
    if (last > 1 && mine) {
      var old = sh.getRange(2, 1, last - 1, FC["Phone"]).getValues();
      for (var i = old.length - 1; i >= 0; i--) {
        if (key(old[i][FC["Phone"] - 1]) !== mine || !(Date.now() - new Date(old[i][0]).getTime() < 864e5)) continue;
        Object.keys(facts).forEach(function (h) { if (facts[h]) sh.getRange(i + 2, FC[h]).setValue(facts[h]); });
        return true;
      }
    }
    var r = last + 1, call = String.fromCharCode(64 + FC["First call"]) + r;
    facts["Received"] = new Date();
    facts["Status"] = isNew || more ? "New" : "Future contact";
    facts["Mins to call"] = "=IF(" + call + '="","",ROUND((' + call + "-A" + r + ")*1440))";
    if (!isNew && !more) facts["Notes"] = clip("Stopped by the form: " + (d.reason || ""), 200);
    sh.getRange(r, 1, 1, FINDER_COLS.length).setValues([FINDER_COLS.map(function (h) { return facts[h] === undefined ? "" : facts[h]; })]);
    return true;
  } finally { lock.releaseLock(); }
}

function finderTab(ss, name) {
  var sh = ss.getSheetByName(name);
  if (sh) {   // v18: a tab made by v17 gets the Priority column, rows keep their place
    var cars = sh.getRange(1, FC["Extra information"] - (String(sh.getRange(1, FC["Priority"]).getValue()) === "Priority" ? 0 : 1));
    if (String(cars.getValue()) === "Car they want") cars.setValue("Extra information");   // the last question changed on 29 Dec 2026
    if (String(sh.getRange(1, FC["Priority"]).getValue()) === "Priority") return sh;
    if (String(sh.getRange(1, FC["Status"]).getValue()) !== "Status") return sh;
    sh.insertColumnAfter(FC["Status"]);
  } else sh = ss.insertSheet(name, ss.getNumSheets());
  sh.getRange(1, 1, 1, FINDER_COLS.length).setValues([FINDER_COLS]).setFontWeight("bold").setBackground("#0E0E0E").setFontColor("#FFFFFF");
  sh.setFrozenRows(1);
  var col = function (h) { return sh.getRange(2, FC[h], 999, 1); };
  col("Received").setNumberFormat("ddd d mmm, h:mm am/pm");
  col("First call").setNumberFormat("ddd d mmm, h:mm am/pm");
  col("Sale date").setNumberFormat("d mmm yyyy");
  col("Phone").setNumberFormat("@");
  var list = function (vals) { return SpreadsheetApp.newDataValidation().requireValueInList(vals, true).setAllowInvalid(true).build(); };
  col("Status").setDataValidation(list(LEAD_STATUS.concat("Future contact")));
  col("Priority").setDataValidation(list(["High", "Later"]));
  col("Reminded").setDataValidation(list(["Y", "N"]));
  col("Sale date").setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true).build());
  sh.setConditionalFormatRules([["New", "#FFF3C4"], ["Booked", "#DCEBFF"], ["Test drive done", "#DCEBFF"], ["Sold", "#D6F2DC"]].map(function (c) {
    return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(c[0]).setBackground(c[1]).setRanges([col("Status")]).build();
  }).concat(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("High").setBackground("#F8D7D8").setRanges([col("Priority")]).build()));
  [["Received", 140], ["Name", 130], ["Phone", 110], ["Status", 120], ["Priority", 75], ["Location", 150], ["Funds", 160], ["Extra information", 260],
   ["Next step", 200], ["Notes", 240], ["Email", 190], ["Came from", 170]].forEach(function (w) { sh.setColumnWidth(FC[w[0]], w[1]); });
  return sh;
}

// Run ONCE from the editor after pasting v11 (function menu -> setupLeadSheet -> Run -> Allow).
// Builds the tabs and installs the auto-stamp. Safe to run again.
function setupLeadSheet() {
  var ss = SpreadsheetApp.openById(LEADS_SHEET_ID);
  ensureLeadSheet(ss);
  var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "onLeadEdit" && t.getTriggerSourceId() === LEADS_SHEET_ID; });
  if (!has) ScriptApp.newTrigger("onLeadEdit").forSpreadsheet(ss).onEdit().create();
}

// Run ONCE from the editor after pasting v17. Safe to run again.
function setupFinderSheet() {
  var ss = SpreadsheetApp.openById(FINDER_SHEET_ID);
  ss.setSpreadsheetLocale("en_AU"); ss.setSpreadsheetTimeZone("Australia/Adelaide");
  finderTab(ss, "Leads"); finderTab(ss, "Tests");
  ss.getSheets().forEach(function (sh) { if (/^Sheet ?1$/.test(sh.getName()) && sh.getLastRow() === 0) ss.deleteSheet(sh); });   // the empty default tab
  var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "onLeadEdit" && t.getTriggerSourceId() === FINDER_SHEET_ID; });
  if (!has) ScriptApp.newTrigger("onLeadEdit").forSpreadsheet(ss).onEdit().create();
}

function leadTab(ss, name) {
  var sh = ss.getSheetByName(name);
  if (sh) return sh;
  sh = ss.insertSheet(name);
  sh.getRange(1, 1, 1, LEAD_COLS.length).setValues([LEAD_COLS]).setFontWeight("bold").setBackground("#0E0E0E").setFontColor("#FFFFFF");
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);
  var n = 999;
  sh.getRange(2, LC["Received"], n, 1).setNumberFormat("ddd d mmm, h:mm am/pm");
  sh.getRange(2, LC["First call"], n, 1).setNumberFormat("ddd d mmm, h:mm am/pm");
  sh.getRange(2, LC["Sale date"], n, 1).setNumberFormat("d mmm yyyy");
  sh.getRange(2, LC["Phone"], n, 1).setNumberFormat("@");
  var list = function (vals) { return SpreadsheetApp.newDataValidation().requireValueInList(vals, true).setAllowInvalid(true).build(); };
  sh.getRange(2, LC["Interest"], n, 1).setDataValidation(list(["Hot", "Warm", "Cold"]));
  sh.getRange(2, LC["Status"], n, 1).setDataValidation(list(LEAD_STATUS));
  sh.getRange(2, LC["Reminded"], n, 1).setDataValidation(list(["Y", "N"]));
  sh.getRange(2, LC["Sent to Jitty"], n, 1).setDataValidation(list(["Y", "N"]));
  sh.getRange(2, LC["A$500"], n, 1).setDataValidation(list(["Owed", "Paid"]));
  sh.getRange(2, LC["Sale date"], n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true).build());
  var col = function (c) { return sh.getRange(2, c, n, 1); };
  var cf = function (range, text, bg) { return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(text).setBackground(bg).setRanges([range]).build(); };
  sh.setConditionalFormatRules([
    cf(col(LC["Interest"]), "Hot", "#F8D7D8"),
    cf(col(LC["Status"]), "New", "#FFF3C4"),
    cf(col(LC["Status"]), "Booked", "#DCEBFF"),
    cf(col(LC["Status"]), "Test drive done", "#DCEBFF"),
    cf(col(LC["Status"]), "Sold", "#D6F2DC"),
    cf(col(LC["A$500"]), "Owed", "#F8D7D8"),
    cf(col(LC["A$500"]), "Paid", "#D6F2DC")
  ]);
  sh.setColumnWidth(LC["Received"], 140); sh.setColumnWidth(LC["Car"], 220); sh.setColumnWidth(LC["Name"], 130);
  sh.setColumnWidth(LC["Funds"], 170); sh.setColumnWidth(LC["Next step"], 200); sh.setColumnWidth(LC["Notes"], 240);
  return sh;
}

function ensureLeadSheet(ss) {
  if (ss.getSheetByName("Leads") && ss.getSheetByName("Summary")) return;
  var leads = leadTab(ss, "Leads");
  ss.setActiveSheet(leads); ss.moveActiveSheet(1);
  if (!ss.getSheetByName("Summary")) {
    var s = ss.insertSheet("Summary");
    ss.setActiveSheet(s); ss.moveActiveSheet(2);
    var st = "Leads!G2:G", any = function (vals) { return "SUM(" + vals.map(function (v) { return 'COUNTIF(' + st + ',"' + v + '")'; }).join(",") + ")"; };
    var booked = any(["Booked", "No-show", "Test drive done", "Sold", "Lost after test drive"]);
    var showed = any(["Test drive done", "Sold", "Lost after test drive"]);
    s.getRange(1, 1, 14, 5).setValues([
      ["AutoDrive Meta car ads test: 14 days, A$350 cap", "", "", "", ""],
      ["Ad spend so far (A$)", 350, "<- update from Ads Manager", "", ""],
      ["", "Target", "Actual", "Cost each (A$)", "Rate"],
      ["Leads", "", "=COUNTA(Leads!C2:C)", '=IFERROR(ROUND($B$2/C4),"")', ""],
      ["Hot leads (cash or finance approved)", "", '=COUNTIF(Leads!F2:F,"Hot")', "", '=IFERROR(TEXT(C5/C4,"0%")&" of leads","")'],
      ["Booked test drives", 8, "=" + booked, '=IFERROR(ROUND($B$2/C6),"")', '=IFERROR(TEXT(C6/C4,"0%")&" of leads","")'],
      ["Showed up", 5, "=" + showed, '=IFERROR(ROUND($B$2/C7),"")', '=IFERROR(TEXT(C7/C6,"0%")&" of booked","")'],
      ["Sold", 2, '=COUNTIF(' + st + ',"Sold")', '=IFERROR(ROUND($B$2/C8),"")', '=IFERROR(TEXT(C8/C7,"0%")&" of show-ups","")'],
      ["Not called yet (Status New)", "", '=COUNTIF(' + st + ',"New")', "", ""],
      ["Average minutes to call (aim 5-10)", "", '=IFERROR(ROUND(AVERAGE(Leads!I2:I)),"")', "", ""],
      ["A$500 owed (not yet paid)", "", '=COUNTIF(Leads!N2:N,"Owed")*500', "", ""],
      ["A$500 paid", "", '=COUNTIF(Leads!N2:N,"Paid")*500', "", ""],
      ["", "", "", "", ""],
      ["Day 7: if under 4 booked, change the ads or the cars. Do not just raise the spend.", "", "", "", ""]
    ]);
    s.getRange("A1").setFontWeight("bold"); s.getRange("A3:E3").setFontWeight("bold");
    s.setColumnWidth(1, 260); s.setColumnWidth(3, 90);
  }
  // Remove the empty placeholder tab made on 20 Dec (headings in row 12, no leads under them).
  ss.getSheets().forEach(function (sh) {
    var n = sh.getName();
    if (n === "Leads" || n === "Summary" || n === "Tests" || n === "Not ready") return;
    if (sh.getLastRow() <= 12 && String(sh.getRange("A12").getValue()) === "Date applied") ss.deleteSheet(sh);
  });
}

// Installed by setupLeadSheet. Changing Status from "New" stamps First call (so Mins to call fills itself);
// setting "Sold" fills Sale date (today) and A$500 = Owed if they are empty.
function onLeadEdit(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet(), name = sh.getName(), finder = sh.getParent().getId() === FINDER_SHEET_ID;   // v17: both sheets share this
  if (name !== "Leads" && name !== "Tests") return;
  var C = finder ? FC : LC;
  var r0 = e.range.getRow(), c0 = e.range.getColumn(), rows = e.range.getNumRows(), cols = e.range.getNumColumns();
  if (C["Status"] < c0 || C["Status"] > c0 + cols - 1) return;
  for (var r = Math.max(2, r0); r < r0 + rows; r++) {
    var status = String(sh.getRange(r, C["Status"]).getValue());
    if (!status) continue;
    var first = sh.getRange(r, C["First call"]);
    if (status !== "New" && status !== "Future contact" && !first.getValue()) first.setValue(new Date());
    if (status === "Sold") {
      var sd = sh.getRange(r, C["Sale date"]);
      if (!sd.getValue()) sd.setValue(new Date());
      if (finder) continue;   // the A$500 per car is only for the Meta ads
      var fee = sh.getRange(r, C["A$500"]);
      if (!fee.getValue()) fee.setValue("Owed");
    }
  }
}

function underDailyCap(prefix, max) {
  var props = PropertiesService.getScriptProperties();
  var key = (prefix || "n_") + Utilities.formatDate(new Date(), "Australia/Adelaide", "yyyyMMdd");
  var n = Number(props.getProperty(key) || 0);
  if (n >= (max || MAX_PER_DAY)) return false;
  props.setProperty(key, String(n + 1));
  return true;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

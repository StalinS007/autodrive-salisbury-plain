/**
 * AutoDrive — Find My Car email alert (Google Apps Script)
 * --------------------------------------------------------
 * find-my-car.html POSTs here the moment someone leaves their name + mobile (outcome "contact",
 * even if they never finish), again when they reach the booking step (outcome "qualified"), and
 * again when they confirm a time in the embedded Calendly (outcome "booked").
 * This emails every answer to ALERT_TO, so leads who drop out or never book can still be followed up.
 *
 * Version 5 (2026-11-25): also takes BOOKINGS from the website's two Typeform-style forms
 * (kind "service" from /book-service, kind "test_drive" from /cars/<slug>). Those are emailed to
 * BOOKING_TO the moment the customer submits, so nobody has to open WhatsApp.
 *
 * Version 6 (2026-12-09, owner): Jitty gets the PLAIN booking. Stalin gets his own copy with the ad tracking
 * lines (d.ad: "Ad ref", "Ad clicked", "Google click ID" from the ads landing page's click capture) and the
 * page address. Owner: "All this tracking information should be only sent to my email."
 *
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

var LABELS = {
  name: "Name", mobile: "Mobile", email: "Email", location: "Location", about: "About them", budget: "Budget",
  funds: "Funds", timing: "Buying in next couple of months", priority: "Matters most", source: "Lead source"
};

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.token !== TOKEN) return out({ ok: false, error: "bad token" });
    if (d.kind === "service" || d.kind === "test_drive" || d.kind === "car_visit") return booking(d);
    if (d.kind === "wa_booking") return waBooking(d);
    if (!d.name || !d.mobile) return out({ ok: false, error: "missing contact" });
    if (!underDailyCap()) return out({ ok: false, error: "daily cap" });

    var clip = function (v) { return String(v || "").replace(/[\r\n]+/g, " ").slice(0, 400); };
    var outcome = d.outcome === "booked" ? "BOOKED (confirmed a call time in Calendly)" :
                  d.outcome === "qualified" ? "QUALIFIED" :
                  d.outcome === "contact" ? "NEW LEAD (left their details, still finishing the form)" :
                  "Not qualified (" + clip(d.reason) + ")";
    var tag = d.outcome === "booked" ? "BOOKED" : d.outcome === "qualified" ? "QUALIFIED" : d.outcome === "contact" ? "NEW LEAD" : "not qualified";

    var lines = ["Outcome: " + outcome, ""];
    Object.keys(LABELS).forEach(function (k) { if (d[k]) lines.push(LABELS[k] + ": " + clip(d[k])); });
    var mobile = clip(d.mobile).replace(/[^\d+]/g, "");
    var wa = "https://wa.me/" + mobile.replace(/^\+/, "").replace(/^0/, "61");
    lines.push("", "WhatsApp them: " + wa);
    // The page promises the free strategy PDF by text: one tap opens WhatsApp with the message ready.
    if (d.outcome === "contact" || d.outcome === "qualified") {
      var first = clip(d.name).split(" ")[0];
      lines.push("", "WhatsApp them the guide too (one tap, message ready): " + wa + "?text=" + encodeURIComponent(
        "Hi " + first + ", it's Jitty from AutoDrive Salisbury Plain. Here's your free car buying guide (we emailed it too): " +
        GUIDE_URL + " We'd love to help you find a car that suits you. When's a good time to talk?"));
    }
    lines.push("", d.outcome === "booked"
      ? "They booked their call. The time and Zoom link are in the Calendly email to autodrive5109@gmail.com."
      : d.outcome === "qualified"
      ? "They were shown the booking calendar. If no BOOKED email follows soon, they didn't pick a time: message them."
      : d.outcome === "contact"
      ? "They passed every question and left their name and number. If no QUALIFIED email follows soon, they stopped at the last step: message them."
      : "They were stopped by the form, but left their details.");

    // Lead magnet: the first time they leave their details, email them the free strategy PDF.
    var email = clip(d.email).trim();
    if (d.outcome === "contact" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      try { sendGuide(email, clip(d.name).split(" ")[0]); lines.push("", "Free strategy PDF emailed to " + email + "."); }
      catch (gErr) { lines.push("", "Could NOT email them the strategy PDF (" + gErr + "). Send it by WhatsApp below."); }
    }

    MailApp.sendEmail({
      to: ALERT_TO,
      subject: "Find My Car: " + clip(d.name) + " | " + tag +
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
  if (meta) subject = "META AD " + subject;
  // v9: a booking sent from a preview page (pages.dev) goes to Stalin only, marked [PREVIEW]; Jitty never gets tests.
  var preview = /pages\.dev/.test(String(d.page || ""));
  if (preview) subject = "[PREVIEW] " + subject;
  var mail = { to: BOOKING_TO, subject: subject, body: lines.join("\n"), name: "AutoDrive website" };
  var email = clip(d.email, 120).trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) mail.replyTo = email;   // Reply goes straight to the customer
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
  var lines = [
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
  var preview = /pages\.dev/.test(String(d.page || "")) ? "[PREVIEW] " : "";
  MailApp.sendEmail({ to: OWNER_TO, name: "AutoDrive website",
    subject: preview + "REACHED WHATSAPP, NOT CONFIRMED SENT: " + how + " | " + clip(CTX[d.ctx] || d.ctx, 40) + " | " + clip(d.car || "no car given", 60),
    body: lines.join("\n") });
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

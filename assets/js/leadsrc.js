/* Lead source capture: loaded on every main-site page (before main.js) and on /cars + /cars/<slug>
   (there in the <head>, before Google Analytics starts, so GA can carry LEADSRC.ga() on every event).
   main.js finish() and the cars page call window.LEADSRC.send(...) when a customer is handed to WhatsApp.
   Changing this file needs the same ?v= bump as main.js. */
// Lead source (owner, 14 Dec 2026): remember where each visitor came from, on every page, for 90 days.
// "first" = how they first found us, "last" = the latest outside arrival (ad, listing, Instagram, Google...).
// A WhatsApp booking then sends ONE silent record (no name, phone or email) to the booking alert script,
// which emails Stalin only. Nothing is added to the customer's WhatsApp message; Jitty sees nothing new.
// Team devices (?team=on) are skipped.
(function () {
  var KEY = "lead_src", DAYS = 90, HOST = location.hostname;
  function now() { return Date.now(); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && o.first && now() - o.first.at < DAYS * 864e5) return o; } catch (e) {} return null; }
  function label(t) {
    if (!t) return "Unknown";
    var s = (t.utm_source || "").toLowerCase(), m = (t.utm_medium || "").toLowerCase(), r = (t.ref || "").toLowerCase();
    // Meta ad (owner 19 Dec 2026): a /go/<slug> landing, or a Facebook/Instagram/Meta source with a paid medium.
    // Checked BEFORE the Google rule, which used to read any "paid..." medium as a Google ad.
    if (t.go || (/^(facebook|fb|instagram|ig|meta)$/.test(s) && /^(meta_ads|paid|paid_social|paidsocial|cpc|ppc|ads?)$/.test(m))) return "Meta ad";
    if (t.gclid || t.gbraid || t.wbraid || (/^(cpc|ppc|paid)/.test(m) && (!s || s === "google"))) return "Google ad";
    if (s === "google" && /profile|gbp|business|maps/.test(m)) return "Google listing (Business Profile)";
    if (s === "meta" && m === "dm") return "Instagram or Facebook message (auto reply link)";   // one shared auto-reply link for both
    if (s === "fbgroup") return "Facebook group post";
    if (s === "facebook" && m === "social") return "Facebook page link";
    if (s === "whatsapp") return "WhatsApp shared link";
    if (s === "guide") return "Car buying guide (PDF link)";
    if (/instagram|^ig$/.test(s)) return "Instagram" + (m ? " " + m : "");
    if (/facebook|^fb$|meta/.test(s)) return "Facebook" + (m ? " " + m : "");
    if (/chatgpt|openai/.test(s) || /chatgpt\.com|openai\.com/.test(r)) return "ChatGPT";
    if (s) return s + (m ? " / " + m : "");
    if (t.fbclid) return "Facebook or Instagram link";   // Meta adds fbclid to ordinary (unpaid) clicks too, so this is NOT an ad
    if (/(^|\.)google\./.test(r)) return "Google search";
    if (/bing\.com|duckduckgo|yahoo\./.test(r)) return "Search (" + r + ")";
    if (/instagram\.com/.test(r)) return "Instagram";
    if (/facebook\.com|fb\.com|messenger\.com/.test(r)) return "Facebook";
    if (/perplexity|gemini|copilot|claude\.ai/.test(r)) return "AI assistant (" + r + ")";
    if (r) return "Another website (" + r + ")";
    return "Typed the address, a saved link or an app (no referrer)";
  }
  var team = false; try { team = localStorage.getItem("ad_team") === "1"; } catch (e) {}
  var o = load();
  try {
    var q = new URLSearchParams(location.search), t = { at: now(), page: location.pathname }, outside = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "gclid", "gbraid", "wbraid"].forEach(function (k) { var v = q.get(k); if (v) { t[k] = v.slice(0, 120); outside = true; } });
    if (q.get("fbclid")) { t.fbclid = "yes"; outside = true; }
    // /go/<slug> is only linked from Meta ads (functions/go/[slug].js): always an ad arrival, remembered 90 days in "meta_click".
    var go = location.pathname.match(/^\/go\/([a-z0-9-]+)/);
    if (go) {
      t.go = go[1]; outside = true;
      if (!t.utm_source) t.utm_source = "facebook";
      if (!t.utm_medium) t.utm_medium = "meta_ads";
      try { localStorage.setItem("meta_click", JSON.stringify({ at: now(), car: go[1] })); } catch (e) {}
    }
    var rh = ""; try { rh = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (rh && rh !== HOST && !/autodrive-salisbury-plain\.pages\.dev$|autodrivesalisburyplain\.com\.au$/.test(rh)) { t.ref = rh; outside = true; }
    if (!o) { o = { first: t, last: t }; }
    else if (outside) { o.last = t; }
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  } catch (e) {}
  function pack(t) { if (!t) return null; var x = { how: label(t) }; for (var k in t) if (k !== "at") x[k] = t[k]; x.when = new Date(t.at).toLocaleString("en-AU", { timeZone: "Australia/Adelaide" }); return x; }
  window.LEADSRC = {
    get: function () { return load(); },
    // The latest Meta ad landing ({at, car}) if within 90 days, else null. A test drive application from such a
    // visitor is sent with meta: true, so the alert script emails it to Stalin only.
    meta: function () { try { var m = JSON.parse(localStorage.getItem("meta_click") || "null"); return m && m.at && now() - m.at < DAYS * 864e5 ? m : null; } catch (e) { return null; } },
    // For Google Analytics: how this visitor found us (latest and first), in the same words the booking emails use.
    ga: function () { var s = load() || o || {}; return { found_via: label(s.last).slice(0, 100), first_found_via: label(s.first).slice(0, 100) }; },
    // Readable first + latest source, for the booking window's email (Stalin's copy only).
    describe: function () { var s = load() || o || {}; return { last: pack(s.last), first: pack(s.first) }; },
    // Fire-and-forget record of a WhatsApp booking. Never delays the hand-off to WhatsApp.
    send: function (rec) {
      if (team) return;
      try {
        var s = load() || o || {};
        rec.token = "ad-find-2026"; rec.page = location.href.split("#")[0].slice(0, 300);
        rec.src_last = pack(s.last); rec.src_first = pack(s.first);
        var body = JSON.stringify(rec), url = "https://script.google.com/macros/s/AKfycbyi59OWP3JmG8kkcP8NTnY43CtMJU1BXX1RMByJ3f_vbACxki3rBnOmqRBhyBZzihjvHA/exec";
        if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }))) return;
        fetch(url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: body });
      } catch (e) {}
    }
  };
}());

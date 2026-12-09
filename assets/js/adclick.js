/* Ad click capture (owner, 9 Dec 2026).
 * When someone arrives from a Google ad, the address carries Google's click ID (gclid / gbraid / wbraid)
 * and any utm_ tags. This file saves them on the visitor's phone for 90 days with a short reference
 * (e.g. "K7Q2X") and sends one copy to the AutoDrive Workshop CRM (autodrive-workshop.pages.dev /api/click).
 * When that person sends the booking form, the reference and click ID go into the booking email ("Ad ref" and
 * "Google click ID" rows) and the CRM log, so a paid job can be traced back to the exact ad click and reported
 * to Google Ads. Phone taps are logged against the reference too. (No WhatsApp: the ads page has none, owner 9 Dec 2026.)
 * Nothing personal is sent: only the click ID, tags, page and time. Team devices (?team=on) are skipped.
 * Used by: the ads landing pages only (book-service.html, so every page tools/make-ad-pages.py generates).
 */
(function () {
  var KEY = "ad_click", DAYS = 90, API = "https://autodrive-workshop.pages.dev/api/click";
  var ABC = "ACDEFGHJKMNPQRTUVWXY34679";
  function team() { try { return localStorage.getItem("ad_team") === "1"; } catch (e) { return false; } }
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || "null");
      if (c && c.ref && Date.now() - c.at < DAYS * 864e5) return c;
    } catch (e) {}
    return null;
  }
  function send(o) {
    if (team()) return;
    try {
      var s = JSON.stringify(o);
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([s], { type: "text/plain" }))) return;
      fetch(API, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: s });
    } catch (e) {}
  }
  function makeRef() {
    var r = "", b = new Uint8Array(5);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 5; i++) b[i] = Math.random() * 256; }
    for (var j = 0; j < 5; j++) r += ABC.charAt(b[j] % ABC.length);
    return r;
  }

  var c = read();
  try {
    var q = new URLSearchParams(location.search), got = {}, keys = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
    keys.forEach(function (k) { var v = q.get(k); if (v) got[k] = v.slice(0, 300); });
    var isAd = got.gclid || got.gbraid || got.wbraid || /^(cpc|ppc|paid)/i.test(got.utm_medium || "");
    var id = got.gclid || got.gbraid || got.wbraid || "";
    if (isAd && !(c && id && (c.gclid || c.gbraid || c.wbraid) === id)) {   // a new ad click (a reload of the same click is ignored)
      c = { ref: makeRef(), at: Date.now(), landing: location.pathname };
      keys.forEach(function (k) { if (got[k]) c[k] = got[k]; });
      try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
      var o = { t: "click", referrer: (document.referrer || "").slice(0, 200) };
      for (var k in c) o[k] = c[k];
      send(o);
    }
  } catch (e) {}

  window.ADCLICK = {
    ref: function () { var x = read(); return x ? x.ref : ""; },
    get: read,
    // type: "booking" | "call_tap"
    lead: function (type) { var x = read(); if (x) send({ t: "lead", ref: x.ref, type: type, page: location.pathname }); }
  };

  // Phone taps anywhere on the page
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) window.ADCLICK.lead("call_tap");
  }, true);
}());

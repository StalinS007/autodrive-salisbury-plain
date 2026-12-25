/* AutoDrive Salisbury Plain — interactions */
(function () {
  "use strict";

  // Google Analytics 4 (gtag) — loads GA and tracks pageviews
  (function () {
    var GA_ID = "G-5QT9NZ63W1";
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    var adTeam = false;   // team devices: open any page once with ?team=on (undo with ?team=off); their visits are tagged internal and filtered out of GA (owner 2026-12-02)
    try {
      var q = location.search;
      if (/[?&]team=on\b/.test(q)) localStorage.setItem("ad_team", "1");
      if (/[?&]team=off\b/.test(q)) localStorage.removeItem("ad_team");
      adTeam = localStorage.getItem("ad_team") === "1";
      if (/[?&]team=(on|off)\b/.test(q)) document.addEventListener("DOMContentLoaded", function () {
        var n = document.createElement("div");
        n.textContent = adTeam ? "This device is now marked as AutoDrive team. Your visits won't count in Analytics." : "Team mark removed. This device counts as a normal visitor again.";
        n.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#111;color:#fff;border:2px solid #C01418;border-radius:10px;padding:12px 14px;font:600 14px/1.4 system-ui,sans-serif;text-align:center";
        document.body.appendChild(n); setTimeout(function () { n.remove(); }, 6000);
      });
    } catch (e) {}
    // How this visitor found us (leadsrc.js, kept 90 days): sent with every event as found_via / first_found_via,
    // so GA4 can show calls and bookings by the way people found us (owner 2026-12-19).
    // Must go in the config call: gtag("set") does not pass custom parameters on to GA4 (tested 19 Dec).
    var cfg = adTeam ? { traffic_type: "internal" } : {};
    try { if (window.LEADSRC && window.LEADSRC.ga) { var via = window.LEADSRC.ga(); cfg.found_via = via.found_via; cfg.first_found_via = via.first_found_via; } } catch (e0) {}
    gtag("config", GA_ID, cfg);
  }());

  // Track customer contact actions as GA4 events (phone, WhatsApp, booking, email)
  (function () {
    function track(name, params) {
      if (typeof window.gtag === "function") window.gtag("event", name, params || {});
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.indexOf("tel:") === 0) track("phone_click", { link_url: href });
      // Since 19 Dec 2026 most of these buttons open the booking window, not WhatsApp: `opens` says which.
      else if (a.hasAttribute("data-autobook")) return; // ?book=1 opening the window by itself is not a tap
      else if (/wa\.me|whatsapp/i.test(href)) track("whatsapp_click", { link_url: href, opens: /wa\.me\//i.test(href) && a.getAttribute("data-ctx") !== "direct" ? "booking_window" : "whatsapp" });
      else if (href.indexOf("mailto:") === 0) track("email_click", { link_url: href });
      else if (/#book\b/.test(href)) track("book_click", { link_url: href });
    });
    var form = document.getElementById("booking-form");
    if (form) form.addEventListener("submit", function () { track("generate_lead", { method: "booking_form" }); });
  }());

  // Date-ask: before opening WhatsApp, qualify the enquiry. Generic buttons ask
  // "what service?" then "what date?"; section buttons (detailing/used cars/$129)
  // already know the service, so they just ask the date. Since 19 Dec 2026 the last
  // screen asks for a name and mobile and the booking is emailed to the workshop (no WhatsApp).
  (function () {
    var modal = null, pendingUrl = "", mode = "date", chosenSvc = null, pendingDate = ""; var vStep = 1;
    // Wording for the date step, tailored to what the visitor is actually booking.
    // `vehicle: true` means: after the date, also ask for make/model + odometer —
    // used for service/detailing/paint (it's THEIR car). Used-car enquiries (cars)
    // skip this — the visitor doesn't have "their car" details to give.
    var CTX = {
      service: { head: "When would you like your service?", copy: "Pick a date and we will contact you back.", phrase: "My car is free on ", vehicle: true, issue: true },
      problem: { head: "When can we take a look?", copy: "Pick a date and we will contact you back.", phrase: "My car is free on ", vehicle: true, issue: true, issueRequired: true },
      detail: { head: "When would you like your detailing?", copy: "Pick a date and we will contact you back.", phrase: "My car is free on ", vehicle: true, issue: true },
      cars: { head: "When can you come by?", copy: "Pick a day to come and have a look and we will contact you back.", phrase: "I am available to come have a look on ", vehicle: false },
      paint: { head: "When would you like your repair?", copy: "Pick a date and we will contact you back.", phrase: "My car is free on ", vehicle: true, issue: true }
    };
    var curCtx = CTX.service;
    // Top-level enquiry categories for the generic button.
    var services = [
      { label: "General car service", base: "Hi AutoDrive, I would like to book my car in for a service.", ctx: "service" },
      { label: "Issues with my car", base: "Hi AutoDrive, my car is having some issues and I would like to get it checked.", ctx: "problem" },
      { label: "Car detailing", base: "Hi AutoDrive, I would like to book my car in for car detailing.", ctx: "detail" },
      { label: "Quality car enquiry", base: "Hi AutoDrive, I am interested in looking at your quality cars.", ctx: "cars" },
      { label: "Paint &amp; panel repair", base: "Hi AutoDrive, I would like to book my car in for paint and panel repair.", ctx: "paint" }
    ];
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var viewY = today.getFullYear(), viewM = today.getMonth(), selISO = "";
    var DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    function el(sel) { return modal.querySelector(sel); }
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function isoOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    // South Australian public holidays: not bookable (owner, 21 Dec 2026). From SafeWork SA's list and rules, to the end of 2028.
    // The same list is in book-service.html (the ads landing page calendar): change both, and add 2029 before then.
    var HOLIDAYS = ["2026-12-25","2026-12-26","2026-12-28","2027-01-01","2027-01-26","2027-03-08","2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-25","2027-06-14","2027-10-04","2027-12-25","2027-12-26","2027-12-27","2027-12-28","2028-01-01","2028-01-03","2028-01-26","2028-03-13","2028-04-14","2028-04-15","2028-04-16","2028-04-17","2028-04-25","2028-06-12","2028-10-02","2028-12-25","2028-12-26"];
    // Workshop closed periods (first day, last day): not bookable, and named under the calendar until they pass.
    // From the Google Business Profile special hours (owner, 25 Dec 2026: Christmas break, then Jitty away 9 to 24 Jan).
    // The same list is in book-service.html: change both, and clear old ones when you add new ones.
    var CLOSURES = [["2026-12-25", "2027-01-03"], ["2027-01-09", "2027-01-24"]];
    function shut(iso) { return CLOSURES.some(function (c) { return iso >= c[0] && iso <= c[1]; }); }
    function closureNote() {
      var now = isoOf(new Date()), mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      function dm(v) { return +v.slice(8) + " " + mon[+v.slice(5, 7) - 1]; }
      var live = CLOSURES.filter(function (c) { return c[1] >= now; }).map(function (c) { return dm(c[0]) + " to " + dm(c[1]); });
      return live.length ? " Also closed " + live.join(" and ") + "." : "";
    }
    function fmt(v) { return new Date(v + "T00:00:00").toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" }); }
    function build() {
      modal = document.createElement("div");
      modal.className = "dateask";
      var chips = services.map(function (s, i) {
        var inner = s.label + (s.sub ? '<span class="dateask__svcsub">' + s.sub + "</span>" : "");
        return '<button type="button" class="dateask__svc" data-i="' + i + '">' + inner + "</button>";
      }).join("");
      modal.innerHTML =
        '<div class="dateask__backdrop"></div>' +
        '<div class="dateask__card" role="dialog" aria-modal="true" aria-labelledby="dateask-h">' +
        '<button type="button" class="dateask__close" aria-label="Close">&times;</button>' +
        '<h3 id="dateask-h"></h3>' +
        '<p class="dateask__copy"></p>' +
        '<div class="dateask__services" hidden>' + chips + "</div>" +
        '<div class="dateask__datewrap" hidden>' +
          '<div class="dateask__locs">' +
            "<div><strong>Where to Find Us</strong>6 Lolands Rd, Salisbury Plain SA 5109</div>" +
          "</div>" +
          '<div class="dateask__cal"></div>' +
          '<p class="dateask__note">Closed Sundays and public holidays.' + closureNote() + '</p>' +
          '<button type="button" class="btn btn--lg btn--block dateask__go" hidden>Continue</button>' +
        "</div>" +
        '<div class="dateask__vehiclewrap" hidden>' +
          // One short question screen at a time (owner, 9 Dec 2026): 1) make/model/year, 2) odometer + rego, 3) issue + email.
          '<p class="dateask__vcount"></p>' +
          '<div class="dateask__vstep" data-v="1">' +
            '<div class="field"><label for="dateask-make">Car make</label><input type="text" id="dateask-make" placeholder="e.g. Toyota" autocomplete="off" /></div>' +
            '<div class="dateask__vrow">' +
              '<div class="field"><label for="dateask-model">Model</label><input type="text" id="dateask-model" placeholder="e.g. Corolla" autocomplete="off" /></div>' +
              '<div class="field dateask__year"><label for="dateask-year">Year</label><input type="text" inputmode="numeric" id="dateask-year" placeholder="e.g. 2009" maxlength="4" autocomplete="off" /></div>' +
            '</div>' +
          '</div>' +
          '<div class="dateask__vstep" data-v="2" hidden>' +
            '<div class="field"><label for="dateask-km">Odometer (km)</label><input type="text" inputmode="numeric" id="dateask-km" placeholder="e.g. 85,000" autocomplete="off" /></div>' +
            '<div class="field"><label for="dateask-rego">Rego</label><input type="text" id="dateask-rego" placeholder="e.g. S123ABC" maxlength="9" autocomplete="off" autocapitalize="characters" /></div>' +
          '</div>' +
          '<div class="dateask__vstep" data-v="3" hidden>' +
            '<div class="field dateask__issuefield"><label for="dateask-issue">In a few words, describe what&rsquo;s wrong <span class="dateask__opt">(optional)</span></label><textarea id="dateask-issue" rows="2" maxlength="120" placeholder="e.g. ABS light flashing on the dashboard while driving"></textarea><span class="dateask__count">0/120</span></div>' +
            '<div class="field"><label for="dateask-email">Email</label><input type="email" id="dateask-email" inputmode="email" autocomplete="email" placeholder="e.g. you@gmail.com" /></div>' +
          '</div>' +
          // Owner 19 Dec 2026: no more hand-off to WhatsApp (customers stopped there without pressing Send).
          // The last screen takes a name and mobile, and the booking goes straight to the workshop by email.
          '<div class="dateask__vstep" data-v="4" hidden>' +
            '<div class="field"><label for="dateask-name">Your name</label><input type="text" id="dateask-name" autocomplete="name" placeholder="e.g. Sam Smith" /></div>' +
            '<div class="field"><label for="dateask-phone">Mobile number</label><input type="tel" id="dateask-phone" inputmode="tel" autocomplete="tel" placeholder="e.g. 0412 345 678" /></div>' +
          '</div>' +
          '<p class="dateask__verr" hidden></p>' +
          '<div class="dateask__vnav"><button type="button" class="dateask__vback">&lsaquo; Back</button><button type="button" class="btn btn--lg dateask__vgo">Next</button></div>' +
        "</div>" +
        '<div class="dateask__done" hidden></div>' +
        "</div>";
      document.body.appendChild(modal);
      el(".dateask__backdrop").addEventListener("click", close);
      el(".dateask__close").addEventListener("click", close);
      modal.querySelectorAll(".dateask__svc").forEach(function (b) {
        b.addEventListener("click", function () { chosenSvc = services[+b.getAttribute("data-i")]; curCtx = CTX[chosenSvc.ctx]; showDate(); });
      });
      el(".dateask__cal").addEventListener("click", function (e) {
        var nav = e.target.closest(".cal__nav");
        if (nav && !nav.disabled) {
          viewM += parseInt(nav.getAttribute("data-d"), 10);
          if (viewM < 0) { viewM = 11; viewY--; }
          if (viewM > 11) { viewM = 0; viewY++; }
          renderCal();
          return;
        }
        var day = e.target.closest(".cal__day");
        if (day && !day.disabled) {
          selISO = day.getAttribute("data-iso");
          renderCal();
          el(".dateask__go").hidden = false;
        }
      });
      el(".dateask__go").addEventListener("click", function () {
        if (!selISO) return;
        var dateText = fmt(selISO);
        pendingDate = dateText;
        if (typeof window.gtag === "function") window.gtag("event", "booking_date_picked", { date_text: dateText });
        if (curCtx.vehicle) showVehicle(); else showContactOnly();
      });
      // Car details, one screen at a time. Each screen must be filled before the next
      // (the issue box is optional unless the context requires it).
      function vInputs(n) {
        if (n === 1) return [el("#dateask-make"), el("#dateask-model"), el("#dateask-year")];
        if (n === 2) return [el("#dateask-km"), el("#dateask-rego")];
        if (n === 4) return [el("#dateask-name"), el("#dateask-phone")];
        var list = [];
        if (curCtx.issue && curCtx.issueRequired) list.push(el("#dateask-issue"));
        list.push(el("#dateask-email"));
        return list;
      }
      el(".dateask__vgo").addEventListener("click", function () {
        var missing = false;
        vInputs(vStep).forEach(function (inp) {
          var bad = !inp.value.trim();
          inp.classList.toggle("is-invalid", bad);
          if (bad) missing = true;
        });
        var err = el(".dateask__verr");
        if (missing) {
          err.textContent = vStep === 4 ? "Please add your name and mobile so we can call you." : vStep === 3 ? "Please add your email so we can send your quote." : "Please fill these in so we can quote you accurately.";
          err.hidden = false; return;
        }
        if (vStep < 3) { if (typeof window.gtag === "function") window.gtag("event", "vehicle_step_done", { step: vStep }); showVStep(vStep + 1); return; }
        if (vStep === 3) {
          var emailEl = el("#dateask-email"), email = emailEl.value.trim();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            emailEl.classList.add("is-invalid");
            err.textContent = "That email doesn\u2019t look right. Check it and try again.";
            err.hidden = false; return;
          }
          if (typeof window.gtag === "function") window.gtag("event", "vehicle_step_done", { step: 3 });
          showVStep(4); return;
        }
        var phoneEl = el("#dateask-phone"), digits = phoneEl.value.replace(/\D/g, "");
        if (digits.length < 8 || digits.length > 12) {
          phoneEl.classList.add("is-invalid");
          err.textContent = "That number doesn\u2019t look right. Check it and try again.";
          err.hidden = false; return;
        }
        if (!curCtx.vehicle) { submitBooking(pendingDate, null); return; }
        submitBooking(pendingDate, {
          make: el("#dateask-make").value.trim(),
          model: el("#dateask-model").value.trim(),
          year: el("#dateask-year").value.trim(),
          km: el("#dateask-km").value.trim(),
          rego: el("#dateask-rego").value.trim().toUpperCase(),
          issue: curCtx.issue ? el("#dateask-issue").value.slice(0, 120) : "",
          email: el("#dateask-email").value.trim()
        });
      });
      el(".dateask__vback").addEventListener("click", function () {
        if (vStep > 1 && curCtx.vehicle) showVStep(vStep - 1); else showDate();
      });
      el(".dateask__vehiclewrap").addEventListener("keydown", function (e) {
        if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); el(".dateask__vgo").click(); }
      });
      el(".dateask__vehiclewrap").addEventListener("input", function (e) {
        if (e.target && e.target.classList) e.target.classList.remove("is-invalid");
        if (e.target && e.target.id === "dateask-issue") {
          el(".dateask__count").textContent = e.target.value.length + "/120";
        }
      });
    }
    function renderCal() {
      var first = new Date(viewY, viewM, 1);
      var startCol = (first.getDay() + 6) % 7; // Monday-first grid
      var total = new Date(viewY, viewM + 1, 0).getDate();
      var canPrev = viewY > today.getFullYear() || (viewY === today.getFullYear() && viewM > today.getMonth());
      var h = '<div class="cal__head">' +
        '<button type="button" class="cal__nav" data-d="-1" aria-label="Previous month"' + (canPrev ? "" : " disabled") + ">&lsaquo;</button>" +
        "<strong>" + first.toLocaleDateString("en-AU", { month: "long", year: "numeric" }) + "</strong>" +
        '<button type="button" class="cal__nav" data-d="1" aria-label="Next month">&rsaquo;</button>' +
        '</div><div class="cal__grid">';
      DOW.forEach(function (d) { h += '<span class="cal__dow">' + d + "</span>"; });
      for (var i = 0; i < startCol; i++) h += "<span></span>";
      for (var day = 1; day <= total; day++) {
        var dt = new Date(viewY, viewM, day);
        var s = isoOf(dt);
        var off = dt.getDay() === 0 || dt < today || HOLIDAYS.indexOf(s) >= 0 || shut(s); // Sundays, public holidays and closed periods off, no past dates
        h += '<button type="button" class="cal__day' + (off ? " is-off" : "") + (s === selISO ? " is-sel" : "") +
             '" data-iso="' + s + '"' + (off ? " disabled" : "") + ">" + day + "</button>";
      }
      el(".dateask__cal").innerHTML = h + "</div>";
    }
    function resetDate() {
      selISO = ""; pendingDate = "";
      // Open on the month of the first bookable day, so a closed period at month end does not show a dead month
      var fd = new Date(today);
      for (var n = 0; n < 62 && (fd.getDay() === 0 || HOLIDAYS.indexOf(isoOf(fd)) >= 0 || shut(isoOf(fd))); n++) fd.setDate(fd.getDate() + 1);
      viewY = fd.getFullYear(); viewM = fd.getMonth();
      if (modal) {
        renderCal();
        el(".dateask__go").hidden = true;
        ["#dateask-make", "#dateask-model", "#dateask-year", "#dateask-km", "#dateask-rego", "#dateask-issue", "#dateask-email", "#dateask-name", "#dateask-phone"].forEach(function (id) {
          var inp = el(id); inp.value = ""; inp.classList.remove("is-invalid");
        });
        el(".dateask__verr").hidden = true;
        el(".dateask__count").textContent = "0/120";
        el(".dateask__done").hidden = true; el(".dateask__done").innerHTML = "";
        el("#dateask-h").hidden = false; el(".dateask__copy").hidden = false;
      }
    }
    function showService() {
      el("#dateask-h").textContent = "What service are you looking for?";
      el(".dateask__copy").textContent = "Pick one so we can help you faster.";
      el(".dateask__services").hidden = false;
      el(".dateask__datewrap").hidden = true;
      el(".dateask__vehiclewrap").hidden = true;
    }
    function showDate() {
      el("#dateask-h").textContent = curCtx.head;
      el(".dateask__copy").textContent = curCtx.copy;
      el(".dateask__services").hidden = true;
      el(".dateask__datewrap").hidden = false;
      el(".dateask__vehiclewrap").hidden = true;
      renderCal();
    }
    function showVehicle() {
      el(".dateask__datewrap").hidden = true;
      el(".dateask__vehiclewrap").hidden = false;
      // The issue box only appears for contexts that want it; for the "car not
      // running right" stream it is the whole point, so it becomes required.
      el(".dateask__issuefield").hidden = !curCtx.issue;
      el(".dateask__issuefield label").innerHTML = curCtx.issueRequired
        ? "In a few words, describe what&rsquo;s wrong"
        : 'In a few words, describe what&rsquo;s wrong <span class="dateask__opt">(optional)</span>';
      showVStep(1);
    }
    var V_HEAD = {
      1: ["Tell us about your car", "Make, model and year."],
      2: ["Odometer and rego", "So we can give you an accurate quote."],
      3: ["Almost done", "Add your email and we will send your quote."],
      4: ["Who should we call?", "We will call you to confirm the time."]
    };
    function showContactOnly() {
      el(".dateask__datewrap").hidden = true;
      el(".dateask__vehiclewrap").hidden = false;
      showVStep(4);
    }
    function showVStep(n) {
      vStep = n;
      el("#dateask-h").textContent = V_HEAD[n][0];
      el(".dateask__copy").textContent = (n === 3 && curCtx.issue) ? "Tell us what is wrong if you like, then add your email." : V_HEAD[n][1];
      el(".dateask__vcount").textContent = curCtx.vehicle ? "Step " + n + " of 4" : "Last step";
      modal.querySelectorAll(".dateask__vstep").forEach(function (d) { d.hidden = +d.getAttribute("data-v") !== n; });
      el(".dateask__verr").hidden = true;
      el(".dateask__vgo").textContent = n === 4 ? (curCtx === CTX.cars ? "Book my visit" : "Book a consultation call") : "Next";
      var first = modal.querySelector('.dateask__vstep[data-v="' + n + '"] input:not([hidden]), .dateask__vstep[data-v="' + n + '"] textarea');
      if (first && window.matchMedia("(min-width: 760px)").matches) first.focus();
    }
    function close() { if (modal) modal.classList.remove("open"); pendingUrl = ""; chosenSvc = null; }
    // Normalise customer-typed text for the WhatsApp message: collapse whitespace,
    // no space before punctuation ("driving ." -> "driving."), capitalise, end with ".".
    function tidy(s) {
      s = (s || "").replace(/\s+/g, " ").trim();
      if (!s) return "";
      s = s.replace(/\s+([.,!?;:])/g, "$1");
      s = s.charAt(0).toUpperCase() + s.slice(1);
      if (!/[.!?]$/.test(s)) s += ".";
      return s;
    }
    // Send the booking straight to the workshop (owner 19 Dec 2026). Jitty gets the plain booking by email;
    // Stalin's copy also says where the visitor came from. Nothing opens WhatsApp.
    var ALERT_URL = "https://script.google.com/macros/s/AKfycbyi59OWP3JmG8kkcP8NTnY43CtMJU1BXX1RMByJ3f_vbACxki3rBnOmqRBhyBZzihjvHA/exec";
    function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function submitBooking(dateText, vehicle) {
      var base = pendingUrl, svc = chosenSvc, v = vehicle || {};
      var ctxName = svc ? svc.ctx : ""; if (!ctxName) for (var ck in CTX) if (CTX[ck] === curCtx) ctxName = ck;
      var what = svc ? svc.base : "";
      if (!what) { try { what = decodeURIComponent((base.split("?text=")[1] || "").replace(/\+/g, " ")); } catch (e2) {} }
      what = String(what || "Booking").replace(/^Hi AutoDrive,?\s*/i, "").slice(0, 200);
      var name = el("#dateask-name").value.replace(/\s+/g, " ").trim().slice(0, 80);
      var phone = el("#dateask-phone").value.trim().slice(0, 30);
      var car = [v.year, v.make, v.model].filter(Boolean).join(" ");
      var issue = tidy(v.issue);
      var rows = [["Asked for", what], ["Date picked", dateText || "none"]];
      if (car) rows.push(["Car", car]);
      if (v.km) rows.push(["Odometer", v.km + " km"]);
      if (v.rego) rows.push(["Rego", v.rego]);
      if (issue) rows.push(["Issue", issue]);
      rows.push(["Name", name], ["Phone", phone]);
      if (v.email) rows.push(["Email", v.email]);
      // Where they came from: Stalin's copy only (sent as `ad`; the script leaves it out of Jitty's).
      var src = [], ls = window.LEADSRC && window.LEADSRC.describe ? window.LEADSRC.describe() : null;
      if (ls && ls.last) src.push(["Came from", ls.last.how + (ls.last.when ? " (" + ls.last.when + ")" : "")]);
      if (ls && ls.last) src.push(["Details", ["utm_source", "utm_medium", "utm_campaign", "ref", "page"].filter(function (k) { return ls.last[k]; }).map(function (k) { return k.replace("utm_", "") + " " + ls.last[k]; }).join(" | ") || "none"]);
      if (ls && ls.first && ls.first.when !== (ls.last && ls.last.when)) src.push(["First found us via", ls.first.how + " (" + ls.first.when + ")"]);
      if (ls && ls.last && (ls.last.gclid || ls.last.gbraid || ls.last.wbraid)) src.push(["Google click ID", ls.last.gclid || ls.last.gbraid || ls.last.wbraid]);
      var ac = null; try { ac = JSON.parse(localStorage.getItem("ad_click") || "null"); if (!(ac && ac.ref && Date.now() - ac.at < 90 * 864e5)) ac = null; } catch (e4) { ac = null; }
      if (ac) src.push(["Ad ref", ac.ref], ["Ad clicked", new Date(ac.at).toLocaleString("en-AU", { timeZone: "Australia/Adelaide" })]);
      if (!src.length) src.push(["Came from", "Unknown"]);
      var kind = ctxName === "cars" ? "car_visit" : "service";
      // Subject label: the picked service, else the button's own words ("diagnostics and repairs", "the Basic Service (from $149)").
      var short = String(what).replace(/^(I would like to|I'd like to|I am interested in|I'm interested in)\s+/i, "").replace(/^book\s+(my car in for|my car in|the)\s*/i, "").split(/[.?!](\s|$)/)[0].replace(/^the\s+/i, "").trim();
      if (short.length < 3 || /^book/i.test(short)) short = "";
      var label = svc ? svc.label.replace("&amp;", "&") : (short ? short.charAt(0).toUpperCase() + short.slice(1) : ({ service: "Car service", problem: "Car problem / repair", detail: "Detailing", paint: "Paint and panel", cars: "Car enquiry" }[ctxName] || "Booking"));
      var go = el(".dateask__vgo"), err = el(".dateask__verr");
      go.disabled = true; go.textContent = "Booking\u2026"; err.hidden = true;
      var body = JSON.stringify({ token: "ad-find-2026", kind: kind, name: name, phone: phone, email: v.email || "",
        what: (label + (car ? ", " + car : "")).slice(0, 120), when: dateText || "no date picked", rows: rows, ad: src, page: location.href.split("#")[0] });
      function done() {
        if (typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", { method: "booking_window", lead_type: ctxName, placement: "booking_window" });
          if (vehicle) window.gtag("event", "vehicle_info_submitted", { make: v.make, model: v.model, year: v.year, km: v.km, has_issue: issue ? "yes" : "no" });
        }
        // Tie the booking to its Google ad click in the CRM log (same record the ads pages send).
        var isTeam = false; try { isTeam = localStorage.getItem("ad_team") === "1"; } catch (e5) {}
        if (window.ADCLICK && window.ADCLICK.lead) window.ADCLICK.lead("booking");
        else if (ac && !isTeam) { try {
          var lb = JSON.stringify({ t: "lead", ref: ac.ref, type: "booking", page: location.pathname }), api = "https://autodrive-workshop.pages.dev/api/click";
          if (!(navigator.sendBeacon && navigator.sendBeacon(api, new Blob([lb], { type: "text/plain" })))) fetch(api, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: lb });
        } catch (e6) {} }
        el("#dateask-h").hidden = true; el(".dateask__copy").hidden = true;
        el(".dateask__vehiclewrap").hidden = true;
        var d = el(".dateask__done");
        d.innerHTML = '<h3>Done, ' + esc(name.split(" ")[0]) + '. Your booking is in.</h3>' +
          '<p>We will call you on <strong>' + esc(phone) + '</strong> to confirm ' + (dateText ? esc(dateText) : "a time") + '.</p>' +
          '<ul class="dateask__sum">' + rows.filter(function (r) { return r[0] !== "Name" && r[0] !== "Phone"; }).map(function (r) { return "<li><b>" + esc(r[0]) + ":</b> " + esc(r[1]) + "</li>"; }).join("") + "</ul>" +
          '<a class="btn btn--lg btn--block" href="tel:+61432520230">Call 0432 520 230</a>' +
          '<button type="button" class="dateask__skip dateask__doneclose">Close</button>';
        d.hidden = false;
        d.querySelector(".dateask__doneclose").addEventListener("click", close);
      }
      function fail() {
        go.disabled = false; go.textContent = curCtx === CTX.cars ? "Book my visit" : "Book a consultation call";
        err.textContent = "That didn\u2019t go through. Check your connection and try again, or call us on 0432 520 230.";
        err.hidden = false;
      }
      try {
        // The script answers {"ok":true} once the emails are sent. Anything else shows "try again or call us".
        fetch(ALERT_URL, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok) { go.disabled = false; done(); }
            else { if (typeof window.gtag === "function") window.gtag("event", "booking_send_failed", { reason: String(j && j.error || "no ok").slice(0, 60) }); fail(); }
          }, function () { if (typeof window.gtag === "function") window.gtag("event", "booking_send_failed", { reason: "network" }); fail(); });
      } catch (e3) { fail(); }
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
      if (!a) return;
      e.preventDefault();
      // A link can declare its own flow via data-ctx, overriding the keyword guess:
      //   data-ctx="cars|service|detail|paint" -> go straight to that date flow, keeping
      //   the link's own prefilled message (e.g. a specific car listing);
      //   data-ctx="direct" -> skip the modal entirely and open WhatsApp as-is.
      var forced = a.getAttribute("data-ctx");
      if (forced === "direct") { if (window.LEADSRC) window.LEADSRC.send({ kind: "wa_booking", ctx: "direct", what: decodeURIComponent((a.href.split("?text=")[1] || "")).slice(0, 200) }); window.location.href = a.href; return; }
      pendingUrl = a.href;
      chosenSvc = null;
      var txt = "";
      try { txt = decodeURIComponent((a.href.split("?text=")[1] || "")); } catch (err) { txt = a.href; }
      if (forced && CTX[forced]) {
        mode = "date"; curCtx = CTX[forced];
      } else {
        mode = /detailing|used cars|quality cars|\$129|for a service|paint and panel/i.test(txt) ? "date" : "service";
        curCtx = /used cars|quality cars/i.test(txt) ? CTX.cars : (/detailing/i.test(txt) ? CTX.detail : (/paint and panel/i.test(txt) ? CTX.paint : CTX.service));
      }
      if (!modal) build();
      resetDate();
      if (mode === "service") showService(); else showDate();
      modal.classList.add("open");
    });
    // ?book=1 opens the booking window on arrival (service picker first), for the Google profile
    // "Book online" link (owner, 25 Dec 2026). GA: booking_link_open {page}.
    if (/[?&]book=1(&|$)/.test(location.search)) {
      var auto = document.createElement("a");
      auto.href = "https://wa.me/61432520230?text=" + encodeURIComponent("Hi AutoDrive, I would like to book my car in.");
      auto.setAttribute("data-autobook", "");
      auto.hidden = true;
      document.body.appendChild(auto);
      setTimeout(function () {
        auto.click();
        auto.remove();
        if (typeof window.gtag === "function") window.gtag("event", "booking_link_open", { page: location.pathname });
      }, 400);
    }
  }());

  // Mobile nav toggle
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      header.classList.toggle("open");
    });
    header.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { header.classList.remove("open"); });
    });
  }

  // Scroll reveal
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 80 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // Hero stock swiper — one car at a time in the homepage hero.
  // Swipe is native (CSS scroll-snap); the arrows just scroll the track by one
  // card and the dots follow whatever the track is actually showing.
  document.querySelectorAll("[data-hstock]").forEach(function (root) {
    var track = root.querySelector(".hstock__track");
    var cars = root.querySelectorAll(".hstock__car");
    var prev = root.querySelector(".hstock__nav--prev");
    var next = root.querySelector(".hstock__nav--next");
    var dots = root.querySelector(".hstock__dots");
    if (!track || cars.length < 2) { if (dots) dots.style.display = "none"; return; }

    function buildDots() {
      if (!dots) return;
      dots.innerHTML = "";
      for (var n = 0; n <= lastIndex(); n++) dots.appendChild(document.createElement("i"));
    }
    buildDots();

    function cardW() { return cars[0].getBoundingClientRect().width || 1; }
    function perView() { return Math.max(1, Math.round(track.clientWidth / cardW())); }
    function lastIndex() { return Math.max(0, cars.length - perView()); }
    function index() {
      return Math.max(0, Math.min(lastIndex(), Math.round(track.scrollLeft / cardW())));
    }
    function sync() {
      var i = index();
      if (dots) {
        dots.querySelectorAll("i").forEach(function (d, n) { d.classList.toggle("on", n === i); });
      }
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i >= lastIndex();
    }
    function go(step) {
      var i = Math.max(0, Math.min(lastIndex(), index() + step));
      track.scrollTo({ left: i * cardW(), behavior: "smooth" });
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    var tick;
    track.addEventListener("scroll", function () {
      clearTimeout(tick);
      tick = setTimeout(sync, 60);
    }, { passive: true });
    window.addEventListener("resize", function () { buildDots(); sync(); });
    sync();
  });

  // Booking form — packages the details into a pre-filled SMS to the workshop.
  // The customer's messages app opens with everything filled in; they just hit send.
  var form = document.getElementById("booking-form");
  if (form) {
    var status = form.querySelector(".form-status");
    function bookingLines() {
      function val(name) {
        var el = form.querySelector('[name="' + name + '"]');
        return el && el.value ? el.value.trim() : "";
      }
      var lines = ["Booking request - AutoDrive website"];
      if (val("name")) lines.push("Name: " + val("name"));
      if (val("phone")) lines.push("Phone: " + val("phone"));
      if (val("email")) lines.push("Email: " + val("email"));
      if (val("vehicle")) lines.push("Vehicle: " + val("vehicle"));
      if (val("service")) lines.push("Service: " + val("service"));
      if (val("preferred_date")) lines.push("Preferred date: " + val("preferred_date"));
      if (val("message")) lines.push("Notes: " + val("message"));
      return lines.join("\n");
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var smsNumber = form.getAttribute("data-sms") || "+61432520230";
      if (status) {
        status.className = "form-status ok";
        status.textContent = "Opening your messages app with the details filled in - just tap send!";
      }
      window.location.href = "sms:" + smsNumber + "?body=" + encodeURIComponent(bookingLines());
    });
    var emailBtn = document.getElementById("email-fallback");
    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        var to = form.getAttribute("data-email") || "autodrive5109@gmail.com";
        if (typeof window.gtag === "function") window.gtag("event", "email_click", { link_url: "mailto:" + to, method: "booking_form_fallback" });
        window.location.href = "mailto:" + to +
          "?subject=" + encodeURIComponent("Booking request - AutoDrive website") +
          "&body=" + encodeURIComponent(bookingLines());
      });
    }
  }

  // Phones: a round Contact button beside the WhatsApp float, reusing the header menu's links
  (function () {
    var wa = document.querySelector(".wa-float"), src = document.querySelector(".site-header .hcontact__menu");
    if (!wa || !src) return;
    var box = document.createElement("div");
    box.className = "hcontact cfloat";
    box.innerHTML = '<button type="button" class="hcontact__btn cfloat__btn" aria-expanded="false" aria-haspopup="true" aria-label="Call or email us">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>';
    var menu = src.cloneNode(true); menu.hidden = true;
    box.appendChild(menu);
    wa.parentNode.insertBefore(box, wa);
  })();

  // "Contact Us" menus (header on computers, round button on phones): Call us / Email us (owner, 9 Dec 2026)
  (function () {
    var wraps = document.querySelectorAll(".hcontact");
    if (!wraps.length) return;
    function closeAll(except) {
      wraps.forEach(function (w) {
        if (w === except) return;
        w.querySelector(".hcontact__menu").hidden = true;
        w.querySelector(".hcontact__btn").setAttribute("aria-expanded", "false");
      });
    }
    wraps.forEach(function (w) {
      var btn = w.querySelector(".hcontact__btn"), menu = w.querySelector(".hcontact__menu");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = menu.hidden;
        closeAll(w);
        menu.hidden = !open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (open && typeof window.gtag === "function") window.gtag("event", "contact_menu_open");
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".hcontact")) closeAll(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  })();

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Reviews — per-category carousels: prev/next cycles the cards, tap a card to expand
  (function () {
    var cats = document.querySelectorAll(".revcat");
    if (!cats.length) return;
    cats.forEach(function (cat) {
      var cards = Array.prototype.slice.call(cat.querySelectorAll(".rev-card"));
      if (!cards.length) return;
      var prev = cat.querySelector(".revcat__prev");
      var next = cat.querySelector(".revcat__next");
      var count = cat.querySelector(".revcat__count");
      var i = 0;
      function show(n) {
        cards[i].classList.remove("is-active", "is-open");
        i = (n + cards.length) % cards.length;
        cards[i].classList.add("is-active");
        if (count) count.textContent = (i + 1) + " / " + cards.length;
      }
      if (prev) prev.addEventListener("click", function (e) { e.stopPropagation(); show(i - 1); });
      if (next) next.addEventListener("click", function (e) { e.stopPropagation(); show(i + 1); });

      // "… see more reviews" — sits INSIDE each card, bottom-right, level with "Google review"
      // (owner, 21 Sep). Cycles forward through this category's reviews and wraps. One button per
      // card because only the active card is displayed. Categories with one review don't get it.
      if (cards.length > 1) {
        cards.forEach(function (card) {
          var who = card.querySelector(".rev-card__who");
          if (!who || who.querySelector(".revcat__more")) return;
          var more = document.createElement("button");
          more.type = "button";
          more.className = "revcat__more";
          more.innerHTML = "&hellip; see more reviews";
          more.addEventListener("click", function (e) { e.stopPropagation(); show(i + 1); });
          who.appendChild(more);
        });
      }
    });
  }());

  // Reviews — on phones the categories become ONE left-right swipe strip (CSS does the
  // snapping; this just tracks which category is centred and lights the matching dot).
  (function () {
    var strip = document.querySelector(".revcats");
    if (!strip) return;
    var cats = Array.prototype.slice.call(strip.querySelectorAll(".revcat"));
    if (cats.length < 2) return;
    var dots = document.createElement("div");
    dots.className = "revcats__dots";
    dots.setAttribute("aria-hidden", "true");
    cats.forEach(function () { dots.appendChild(document.createElement("i")); });
    strip.parentNode.insertBefore(dots, strip.nextSibling);
    function sync() {
      var mid = strip.scrollLeft + strip.clientWidth / 2, best = 0, bd = Infinity;
      cats.forEach(function (c, n) {
        var d = Math.abs((c.offsetLeft + c.offsetWidth / 2) - mid);
        if (d < bd) { bd = d; best = n; }
      });
      dots.querySelectorAll("i").forEach(function (d, n) { d.classList.toggle("on", n === best); });
    }
    var t;
    strip.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(sync, 60); }, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }());

  // Reviews — shorten long review text to a snippet with a "more/less" toggle
  (function () {
    var LIMIT = 90;
    function setup() {
      document.querySelectorAll(".rev-card p").forEach(function (p) {
        if (p.querySelector(".rc-more")) return;
        var raw = (p.textContent || "").trim();
        var quoted = raw.length > 1 && raw.charAt(0) === '"' && raw.charAt(raw.length - 1) === '"';
        var inner = quoted ? raw.slice(1, -1) : raw;
        if (inner.length <= LIMIT) return;
        var cut = inner.slice(0, LIMIT);
        var sp = cut.lastIndexOf(" ");
        if (sp > 55) cut = cut.slice(0, sp);
        cut = cut.replace(/[\s.,;:!?"]+$/, "");
        var shortSpan = document.createElement("span");
        shortSpan.className = "rc-short";
        shortSpan.textContent = (quoted ? '"' : "") + cut + "… ";
        var fullSpan = document.createElement("span");
        fullSpan.className = "rc-fulltext";
        fullSpan.textContent = raw;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rc-more";
        btn.setAttribute("aria-label", "Show full review");
        var card = p.closest(".rev-card");
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          if (card) card.classList.toggle("is-open");
        });
        p.textContent = "";
        p.appendChild(shortSpan);
        p.appendChild(fullSpan);
        p.appendChild(btn);
      });
    }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(setup); }
    else { setup(); }
  }());

  // Services exploded-car video (diagram, labels + health-check panel are baked in).
  // Just make sure it plays — muted autoplay, with a nudge on first interaction as a fallback.
  (function () {
    var V = document.getElementById('ad-vid');
    if (!V) return;
    function play() { var p = V.play(); if (p && p.catch) p.catch(function () {}); }
    if (V.readyState >= 2) play();
    ['loadeddata', 'canplay'].forEach(function (ev) { V.addEventListener(ev, play); });
    ['touchstart', 'pointerdown', 'scroll'].forEach(function (ev) {
      window.addEventListener(ev, function once() { play(); window.removeEventListener(ev, once); }, { once: true, passive: true });
    });
  }());

  // Used-cars photo + video gallery: arrows, dots, swipe, keyboard.
  // The video plays only when it's the active slide (and pauses when you leave it).
  (function () {
    var galleries = document.querySelectorAll('[data-gallery]');
    Array.prototype.forEach.call(galleries, function (g) {
      var track = g.querySelector('.car__gallery-track');
      if (!track) return;
      var slides = track.querySelectorAll('.car__slide');
      var n = slides.length;
      if (!n) return;
      var prev = g.querySelector('.car__nav--prev');
      var next = g.querySelector('.car__nav--next');
      var dotsWrap = g.querySelector('.car__dots');
      var i = 0;

      // Only one slide? Hide the controls — nothing to navigate.
      if (n < 2) {
        if (prev) prev.hidden = true;
        if (next) next.hidden = true;
      }

      var dots = [];
      if (dotsWrap && n > 1) {
        for (var k = 0; k < n; k++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Go to item ' + (k + 1));
          (function (idx) { b.addEventListener('click', function () { go(idx); }); })(k);
          dotsWrap.appendChild(b);
          dots.push(b);
        }
      }

      function syncVideo() {
        Array.prototype.forEach.call(track.querySelectorAll('video'), function (vid) {
          var onActive = slides[i].contains(vid);
          if (onActive) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
          else { try { vid.pause(); vid.currentTime = 0; } catch (e) {} }
        });
      }
      function render() {
        track.style.transform = 'translateX(' + (-i * 100) + '%)';
        for (var d = 0; d < dots.length; d++) { dots[d].classList.toggle('is-active', d === i); }
        syncVideo();
      }
      function go(idx) { i = (idx % n + n) % n; render(); }

      if (next) next.addEventListener('click', function () { go(i + 1); });
      if (prev) prev.addEventListener('click', function () { go(i - 1); });

      g.setAttribute('tabindex', '0');
      g.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      });

      // Swipe (ignore near-vertical drags so page scrolling still works)
      var x0 = null, y0 = null;
      g.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      g.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        var dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(i + (dx < 0 ? 1 : -1)); }
        x0 = y0 = null;
      }, { passive: true });

      render();
    });
  }());

  // Stock carousel: step between whole car listings. One car per page on phone,
  // two per page on desktop. The red-bar count auto-derives from the car count.
  (function () {
    var sc = document.querySelector('[data-stock]');
    if (!sc) return;
    var track = sc.querySelector('.stock-carousel__track');
    if (!track) return;
    var cars = Array.prototype.filter.call(track.children, function (el) {
      return el.classList && el.classList.contains('car');
    });
    var total = cars.length;
    if (!total) return;
    var countEl = sc.querySelector('.stock-carousel__count');
    var prev = sc.querySelector('.stock-carousel__arrow--prev');
    var next = sc.querySelector('.stock-carousel__arrow--next');
    var page = 0;

    // The track moves by transform only. A #car- link also makes the browser scroll the
    // clipped viewport sideways to the anchor, which stacks on the transform and shows the
    // WRONG car (story link to #car-xv opened the Dualis). Pin the native scroll at 0.
    var vp = track.parentElement;
    function pinScroll() {
      if (vp && vp.scrollLeft) vp.scrollLeft = 0;
      if (sc.scrollLeft) sc.scrollLeft = 0;
    }
    if (vp) vp.addEventListener('scroll', pinScroll);
    sc.addEventListener('scroll', pinScroll);

    function perView() { return window.matchMedia('(min-width:760px)').matches ? 2 : 1; }
    function pageCount() { return Math.ceil(total / perView()); }

    function updateLabel() {
      if (!countEl) return;
      var pv = perView();
      var first = page * pv + 1;
      var last = Math.min(total, page * pv + pv);
      if (last > first) countEl.innerHTML = 'Cars <b>' + first + '–' + last + '</b> of <b>' + total + '</b> available';
      else countEl.innerHTML = 'Car <b>' + first + '</b> of <b>' + total + '</b> available';
    }
    function syncVideos() {
      var pv = perView();
      cars.forEach(function (car, idx) {
        var visible = (idx >= page * pv && idx < page * pv + pv);
        if (!visible) {
          Array.prototype.forEach.call(car.querySelectorAll('video'), function (v) {
            try { v.pause(); } catch (e) {}
          });
        }
      });
    }
    function render() {
      var maxPage = pageCount() - 1;
      if (page > maxPage) page = maxPage;
      if (page < 0) page = 0;
      track.style.transform = 'translateX(' + (-page * 100) + '%)';
      pinScroll();
      updateLabel();
      if (prev) prev.disabled = (page <= 0);
      if (next) next.disabled = (page >= maxPage);
      syncVideos();
    }
    function go(d) { page += d; render(); }

    if (next) next.addEventListener('click', function () { go(1); });
    if (prev) prev.addEventListener('click', function () { go(-1); });

    sc.setAttribute('tabindex', '0');
    sc.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    // Swipe to change cars — but only when the gesture does NOT start on a photo
    // gallery (so the on-photo swipe still flips photos, no clash).
    var x0 = null, y0 = null, ignore = false;
    sc.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY;
      ignore = !!(e.target.closest && e.target.closest('[data-gallery]'));
    }, { passive: true });
    sc.addEventListener('touchend', function (e) {
      if (x0 === null || ignore) { x0 = y0 = null; return; }
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); }
      x0 = y0 = null;
    }, { passive: true });

    // Layout can switch between 1-up and 2-up on resize — reset to a valid page.
    var lastPV = perView();
    window.addEventListener('resize', function () {
      var pv = perView();
      if (pv !== lastPV) { lastPV = pv; page = 0; }
      render();
    });

    // Deep link from the homepage swiper: /used-cars#car-rio opens that car.
    // Also handles hash changes, because arriving at a second #car- link while
    // already on this page does NOT reload the document.
    function openFromHash(scroll) {
      var id = (location.hash || "").replace("#", "");
      if (!id) return false;
      for (var i = 0; i < cars.length; i++) {
        if (cars[i].id === id) {
          page = Math.floor(i / perView());
          render();
          if (scroll) sc.scrollIntoView({ behavior: "smooth", block: "center" });
          return true;
        }
      }
      return false;
    }
    window.addEventListener("hashchange", function () { openFromHash(true); });

    render();
    if (openFromHash(false)) {
      // let layout settle, then bring the deck into view
      setTimeout(function () { sc.scrollIntoView({ block: "center" }); }, 60);
    }
  }());
})();

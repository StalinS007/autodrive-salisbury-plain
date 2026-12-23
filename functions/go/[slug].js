// /go/<slug> : the Meta ads copy of a car's page (owner, 19 Dec 2026). Only Meta ads link here.
//
// Same page as /cars/<slug> (functions/cars/[slug].js builds it from used-cars.html, so price, photos and
// "sold" stay in step), with three differences:
//   - never indexed (noindex meta + X-Robots-Tag), not in the sitemap, nothing on the site links here,
//     so anyone who lands here came from a Meta ad;
//   - <html class="go">: cars.html hides the WhatsApp / call buttons, so the buyer applies through the form;
//   - a page for THAT ONE CAR only (owner 21 Dec 2026: "dedicated to that one car ... optimise it for someone
//     who's trying to buy that specific car"): <html class="go lp"> hides the other cars, the "All cars" and
//     "Main site" links and the share button, and REMOVES the "Can't see the one you want?" box and every WhatsApp link; the logo and footer do
//     not link out. Layout (owner 22 Dec 2026): the same listing as Cars for Sale (photo slide on top, details
//     underneath) plus a sticky "Apply for a test drive" button under the photos. The dark welcome block is hidden here.
//     A sold or unknown car keeps the normal "no longer listed" page with the other cars (no lp class);
//   - leadsrc.js sees the /go/ path, labels the visitor "Meta ad" and remembers it for 90 days, and cars.html
//     sends the test drive application with meta: true -> the alert script emails it to STALIN ONLY
//     ("META AD TEST DRIVE: ..."). Stalin decides whether to pass it to Jitty.
import { onRequest as carPage } from "../cars/[slug].js";

export async function onRequest(ctx) {
  const slug = String(ctx.params.slug || "").toLowerCase().replace(/\.html$/, "");
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return Response.redirect(new URL("/cars", ctx.request.url).href, 302);
  if (ctx.params.slug !== slug) return Response.redirect(new URL("/go/" + slug + new URL(ctx.request.url).search, ctx.request.url).href, 301);
  if (slug === "thanks") return thanksPage(ctx);
  const res = await carPage(ctx);
  if (res.status >= 300 && res.status < 400) return res;   // the car page could not be built: same fallback as /cars/<slug>
  let html = await res.text();
  html = html.replace(/<link rel="canonical"[^>]*>/, "").replace(/<meta name="robots"[^>]*>/, "");
  const solo = res.status === 200;
  html = html.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex, nofollow" />\n<script>document.documentElement.className += " go' + (solo ? " lp" : "") + '";</script>');
  if (solo) html = onlyThisCar(html);
  return new Response(ctx.request.method === "HEAD" ? null : html, {
    status: res.status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate", "x-robots-tag": "noindex, nofollow" }
  });
}

// The one-car landing page: nothing on it leads away from this car.
const LP_CSS = `<style>/* /go/<slug> one-car landing page (functions/go/[slug].js) */
html.lp .top__links,html.lp .solo__back,html.lp .solo__h,html.lp #grid,html.lp .bar,html.lp #empty,html.lp .more,html.lp #sShare{display:none!important}
html.lp .top .wrap{justify-content:space-between}
.lp-dealer{color:#a1a1aa;font-size:12.5px;font-weight:600;text-align:right;line-height:1.3}
.lp-dealer b{display:block;color:#fff;font-size:13.5px}
html.lp .sheet__cta{grid-template-columns:1fr}
html.lp main.wrap{padding-bottom:28px}
/* Owner 22 Dec 2026: same layout as the Cars for Sale listing (photo slide on top, details underneath). The only
   difference is the "Apply for a test drive" button under the photos, which sticks just under the black header
   while they scroll. The dark welcome block and the bottom sticky button are not used on these pages. */
html.lp .wel{display:none!important}
html.lp .sheet__cta{display:none!important}
.lp-apply{position:sticky;top:64px;z-index:15;background:#fff;padding:12px 18px;border-bottom:1px solid var(--g100)}
.lp-apply .enq{font-size:17px;padding:15px 10px}
html.lp-stuck .lp-apply{box-shadow:0 6px 12px -8px rgba(0,0,0,.25)}
@media(min-width:860px){.lp-apply{padding:14px 28px}}
</style>`;

// Straight under the photos: the one button that starts the application (same form as the rest of the page).
// It is sticky, so it stays just under the header while they scroll through the details (owner 22 Dec 2026).
const LP_APPLY = `<div class="lp-apply" id="lpApply"><button class="enq" type="button" onclick="document.getElementById('welGo').click()">Apply for a test drive</button></div>
<script>(function(){var a=document.getElementById("lpApply"),h=document.documentElement;window.addEventListener("scroll",function(){h.classList.toggle("lp-stuck",a.getBoundingClientRect().top<=65&&scrollY>200);},{passive:true});})();</script>`;

// Meta pixel "AutoDrive car ads website" (dataset 1661445138298372, in Stalin's business Private Client Acquisition,
// connected to ad account 1388315896628847). Loaded ONLY on these /go/ pages: PageView here, Lead in cars.html when a
// test drive application goes through.
const META_PIXEL = "1661445138298372";
const PIXEL = `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL}');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${META_PIXEL}&ev=PageView&noscript=1"/></noscript>`;

// How ad visitors behave on the page (owner 22 Dec 2026): GA events sent ONLY from /go/ one-car pages. The answer is in
// the event NAME, so no GA custom dimension is needed. Each fires once per visit:
//   go_stay_10s / _30s / _60s  seconds with the page in view (Meta's own page checkers leave almost at once, so
//                              go_stay_10s is the "real visitor" count)
//   go_scroll_25 / _50 / _75   how far down they read (GA's own "scroll" event = 90%)
//   go_photos_2 / _5 / _10     furthest photo they swiped to
// How far they get in the application (owner 23 Dec 2026: "clear about how far they get in the apply part"):
//   go_form_1_pay > go_form_2_when > go_form_3_contact > go_form_4a_name_typed > go_form_4b_phone_typed > go_form_5_send_tap
//   go_answer_*                the answers they tapped. The name and number themselves are NEVER sent to GA.
// Sent for real = generate_lead (or not_ready_contact) in cars.html, which also has test_drive_open / test_drive_step.
const LP_TRACK = `<script>/* /go/ visitor behaviour */(function(){
var sent={},t=0,g=document.getElementById("gTrack");
function ev(n){ if(sent[n]) return; sent[n]=1; if(typeof gtag==="function") gtag("event",n,{placement:"go_page"}); }
var iv=setInterval(function(){ if(document.visibilityState!=="visible") return; t++; if(t===10||t===30||t===60) ev("go_stay_"+t+"s"); if(t>=60) clearInterval(iv); },1000);
window.addEventListener("scroll",function(){ var h=document.documentElement.scrollHeight-innerHeight; if(h<200||scrollY<40) return; var p=scrollY/h*100; [25,50,75].forEach(function(k){ if(p>=k) ev("go_scroll_"+k); }); },{passive:true});
if(g) g.addEventListener("scroll",function(){ var i=Math.round(g.scrollLeft/Math.max(g.clientWidth,1))+1; [2,5,10].forEach(function(k){ if(i>=k) ev("go_photos_"+k); }); },{passive:true});
var A={"Cash, funds ready":"cash","Finance, already approved":"finance_approved","Finance, still to arrange":"finance_to_arrange","No cash or finance yet":"no_funds","This week":"this_week","Within 2 weeks":"2_weeks","Just looking for now":"just_looking"},st=document.getElementById("tfStage");
function send(){ if(document.getElementById("tfPhone")) ev("go_form_5_send_tap"); }
if(st){
new MutationObserver(function(){ if(document.getElementById("tfPhone")) ev("go_form_3_contact"); else if(st.querySelector('[data-v="This week"]')) ev("go_form_2_when"); else if(st.querySelector('[data-v="Cash, funds ready"]')) ev("go_form_1_pay"); }).observe(st,{childList:true,subtree:true});
document.addEventListener("click",function(e){ if(!e.target.closest||!st.contains(e.target)) return; var b=e.target.closest("[data-v]"); if(b&&A[b.getAttribute("data-v")]) ev("go_answer_"+A[b.getAttribute("data-v")]); if(e.target.closest("[data-ok]")) send(); },true);
st.addEventListener("keydown",function(e){ if(e.key==="Enter"&&e.target.id==="tfPhone") send(); },true);
st.addEventListener("input",function(e){ var v=e.target.value||""; if(e.target.id==="tfIn"&&v.trim().length>1) ev("go_form_4a_name_typed"); if(e.target.id==="tfPhone"&&v.replace(/[^0-9]/g,"").length>7) ev("go_form_4b_phone_typed"); });
}
})();</script>`;

function onlyThisCar(html) {
  html = html.replace(/<\/body>/i, () => LP_TRACK + "\n</body>");
  html = html.replace(/<\/head>/i, LP_CSS + "\n" + PIXEL + "\n</head>");
  // Logo stays, but is not a link to the main site; dealer details where the links were.
  html = html.replace(/<a class="top__logo" href="\/">([\s\S]*?)<\/a>/, (_, img) =>
    '<span class="top__logo">' + img + '</span><span class="lp-dealer"><b>AutoDrive Salisbury Plain</b>Licensed dealer, MVD 343921</span>');
  // Footer keeps the address and hours, drops the website link.
  html = html.replace(/\s*<span><a href="\/">autodrivesalisburyplain\.com\.au<\/a><\/span>/, "");
  // Hidden WhatsApp links are taken out of the page, not just hidden (owner 22 Dec 2026): Meta's automatic page
  // checks tapped the hidden "Can't see the one you want?" Message us link and set off false WhatsApp alert emails.
  // So the "more" box and the WhatsApp line in the dealer terms are removed; no wa.me link is left on these pages.
  html = html.replace(/\n  <section class="more">[\s\S]*?<\/section>/, "");
  html = html.replace(/\s*<span>WhatsApp <a href="https:\/\/wa\.me\/[^"]*"[^>]*>[^<]*<\/a><\/span>/, "");
  // Layout (owner 22 Dec 2026): the same listing as Cars for Sale (big photo slide on top, the details underneath),
  // with one difference: an "Apply for a test drive" button straight under the photos that sticks under the header
  // as they scroll. The dark welcome block is hidden on these pages.
  html = html.replace(/(\n    <div class="gal">[\s\S]*?\n    <\/div>)(\n    <div class="sheet__body">)/, "$1\n    " + LP_APPLY + "$2");
  html = html.replace(/(<button class="enq" id="sTd" type="button">)Book a test drive(<\/button>)/, "$1Apply for a test drive$2");
  return html;
}

// /go/thanks : the thank-you page a Meta ad visitor lands on after the test drive application goes through
// (owner 2026-12-22: "Thank you for your interest, we'll be in touch shortly"). cars.html sends them here from a
// /go/<slug> page once the alert script confirms the application (the pixel Lead fires there, before the move).
// ?car=<slug> (+ r=later for "no cash or finance yet", r=look for "just looking for now": they still land here, so the ads exclusion audience
// "URL contains /go/thanks" covers them too) only: the first name, car and mobile come from sessionStorage (never in the URL). Pixel PageView only,
// no Lead here, so a refresh cannot count a second lead. Nothing links away from the car.
function thanksPage(ctx) {
  const car = String(new URL(ctx.request.url).searchParams.get("car") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
  const back = car ? "/go/" + car : "";
  // r=later: no cash or finance yet (cars.html), details kept for a future chat; no test drive steps.
  // r=look: "Just looking for now" on the buying-time question (owner 2026-12-22), same not-ready path.
  const r = new URL(ctx.request.url).searchParams.get("r");
  const look = r === "look", later = r === "later" || look;
  const html = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Thank you | AutoDrive Salisbury Plain</title>
<link rel="icon" href="/favicon.ico" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style>
  :root{--red:#C01418;--ink:#0E0E0E;--g700:#3F3F46;--g500:#6B7280;--bg:#F7F7F8}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5}
  .wrap{max-width:640px;margin:0 auto;padding:0 16px}
  .top{background:var(--ink)}
  .top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px;max-width:1180px}
  .top img{height:46px;width:auto;display:block}
  .dealer{color:#a1a1aa;font-size:12.5px;font-weight:600;text-align:right;line-height:1.3}
  .dealer b{display:block;color:#fff;font-size:13.5px}
  main.wrap{padding:28px 16px 36px}
  .card{background:#fff;border-radius:14px;padding:28px 20px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 4px 14px rgba(0,0,0,.05);text-align:center}
  .tick{width:64px;height:64px;border-radius:50%;background:var(--red);display:grid;place-items:center;margin:0 auto 16px}
  h1{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.3px;font-size:30px;line-height:1.05;margin:0 0 10px}
  .lead{font-size:18px;font-weight:600;margin:0 0 6px}
  .sub{color:var(--g700);margin:0}
  ol{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:14px;text-align:left;counter-reset:s}
  li{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:start;counter-increment:s}
  li:before{content:counter(s);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--red);color:#fff;font-weight:800}
  li b{display:block}
  li span{color:var(--g700);font-size:15px;line-height:1.4}
  .back{display:inline-block;margin-top:24px;color:var(--ink);font-weight:700;text-decoration:underline}
  .foot{color:var(--g500);font-size:13.5px;text-align:center;padding:0 0 32px}
  .foot strong{display:block;color:var(--ink)}
</style>
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL}');fbq('track','PageView');</script>
</head>
<body>
<header class="top"><div class="wrap">
  <img src="/images/logo-dark.png" alt="AutoDrive Salisbury Plain" width="46" height="46" onerror="this.onerror=null;this.src='/images/logo-autodrive.png'">
  <span class="dealer"><b>AutoDrive Salisbury Plain</b>Licensed dealer, MVD 343921</span>
</div></header>
<main class="wrap">
  <div class="card">
    <div class="tick" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <h1 id="h">${look ? "Thanks for having a look" : "Thank you for your interest"}</h1>
${later ? `<p class="lead">${look ? "We'll check in with you in a few weeks." : "We'll be in touch in the future."}</p>
    <p class="sub">Enjoy the rest of your day.</p>` : `<p class="lead">We'll be in touch shortly.</p>
    <p class="sub" id="sub">We have your test drive application and will call you to book a time that suits you.</p>
    <ol>
      <li><div><b>We call you</b><span>We answer your questions about the car and pick a test drive time.</span></div></li>
      <li><div><b>Test drive it</b><span>At our workshop, 6 Lolands Rd, Salisbury Plain. Bring your driver's licence.</span></div></li>
    </ol>`}
    ${back ? `<a class="back" href="${back}">Back to the car</a>` : ""}
  </div>
</main>
<footer class="foot"><div class="wrap">
  <strong>AutoDrive Salisbury Plain</strong>
  6 Lolands Rd, Salisbury Plain SA 5109<br>Mon to Fri 9:30am to 5:30pm &middot; Sat 9:30am to 3:30pm &middot; Sun closed
</div></footer>
<script>
try {
  var t = JSON.parse(sessionStorage.getItem("go_thanks") || "null");
  if (t) {
    var esc = function(s){ return String(s || "").replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    if (t.name) document.getElementById("h").textContent = (${look ? '"Thanks for looking, "' : '"Thank you, "'}) + t.name;
    if ((t.car || t.phone) && document.getElementById("sub")) document.getElementById("sub").innerHTML = "We have your test drive application" + (t.car ? " for the <b>" + esc(t.car) + "</b>" : "") +
      ". We will call you" + (t.phone ? " on <b>" + esc(t.phone) + "</b>" : "") + " to book a time that suits you.";
  }
} catch (e) {}
</script>
</body>
</html>`;
  return new Response(ctx.request.method === "HEAD" ? null : html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" }
  });
}

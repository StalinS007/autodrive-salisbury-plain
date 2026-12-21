// /go/<slug> : the Meta ads copy of a car's page (owner, 19 Dec 2026). Only Meta ads link here.
//
// Same page as /cars/<slug> (functions/cars/[slug].js builds it from used-cars.html, so price, photos and
// "sold" stay in step), with three differences:
//   - never indexed (noindex meta + X-Robots-Tag), not in the sitemap, nothing on the site links here,
//     so anyone who lands here came from a Meta ad;
//   - <html class="go">: cars.html hides the WhatsApp / call buttons, so the buyer applies through the form;
//   - a page for THAT ONE CAR only (owner 21 Dec 2026: "dedicated to that one car ... optimise it for someone
//     who's trying to buy that specific car"): <html class="go lp"> hides the other cars, the "All cars" and
//     "Main site" links, the share button and the "Can't see the one you want?" box; the logo and footer do
//     not link out; a short "How it works" block with its own Apply button sits between the top and the details.
//     A sold or unknown car keeps the normal "no longer listed" page with the other cars (no lp class);
//   - leadsrc.js sees the /go/ path, labels the visitor "Meta ad" and remembers it for 90 days, and cars.html
//     sends the test drive application with meta: true -> the alert script emails it to STALIN ONLY
//     ("META AD TEST DRIVE: ..."). Stalin decides whether to pass it to Jitty.
import { onRequest as carPage } from "../cars/[slug].js";

export async function onRequest(ctx) {
  const slug = String(ctx.params.slug || "").toLowerCase().replace(/\.html$/, "");
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return Response.redirect(new URL("/cars", ctx.request.url).href, 302);
  if (ctx.params.slug !== slug) return Response.redirect(new URL("/go/" + slug + new URL(ctx.request.url).search, ctx.request.url).href, 301);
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
.lp-how{background:#fff;border-radius:14px;padding:20px 18px;margin:18px 0 20px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 4px 14px rgba(0,0,0,.05)}
@media(min-width:760px){.lp-how{max-width:720px;margin:24px auto}}
.lp-how h2{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.3px;font-size:24px;line-height:1.05;margin:0 0 14px}
.lp-how ol{list-style:none;padding:0;margin:0 0 18px;display:grid;gap:14px;counter-reset:s}
.lp-how li{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:start;counter-increment:s}
.lp-how li:before{content:counter(s);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--red);color:#fff;font-weight:800;font-size:16px}
.lp-how li b{display:block;font-size:16px}
.lp-how li span{color:var(--g700);font-size:15px;line-height:1.4}
.lp-how .enq{font-size:16px;padding:14px 10px}
.lp-how p{margin:10px 0 0;color:var(--g500);font-size:13.5px;text-align:center}
</style>`;

const LP_HOW = `<section class="lp-how" aria-labelledby="lpHowH">
  <h2 id="lpHowH">How it works</h2>
  <ol>
    <li><div><b>Apply in 30 seconds</b><span>Tell us how you plan to pay, then your name and mobile.</span></div></li>
    <li><div><b>We call you</b><span>We answer your questions about this car and pick a time that suits you.</span></div></li>
    <li><div><b>Test drive it</b><span>At our workshop, 6 Lolands Rd, Salisbury Plain. Bring your driver's licence.</span></div></li>
  </ol>
  <button class="enq" type="button" onclick="document.getElementById('welGo').click()">Apply for a test drive</button>
  <p>Independent inspections welcome. Every car is inspected in our own workshop.</p>
</section>`;

// Meta pixel "AutoDrive car ads website" (dataset 1661445138298372, in Stalin's business Private Client Acquisition,
// connected to ad account 1388315896628847). Loaded ONLY on these /go/ pages: PageView here, Lead in cars.html when a
// test drive application goes through.
const META_PIXEL = "1661445138298372";
const PIXEL = `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL}');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${META_PIXEL}&ev=PageView&noscript=1"/></noscript>`;

function onlyThisCar(html) {
  html = html.replace(/<\/head>/i, LP_CSS + "\n" + PIXEL + "\n</head>");
  // Logo stays, but is not a link to the main site; dealer details where the links were.
  html = html.replace(/<a class="top__logo" href="\/">([\s\S]*?)<\/a>/, (_, img) =>
    '<span class="top__logo">' + img + '</span><span class="lp-dealer"><b>AutoDrive Salisbury Plain</b>Licensed dealer, MVD 343921</span>');
  // Footer keeps the address and hours, drops the website link.
  html = html.replace(/\s*<span><a href="\/">autodrivesalisburyplain\.com\.au<\/a><\/span>/, "");
  // "How it works" between the top of the page and the full details.
  html = html.replace(/(<div class="solo-only" id="solo">)/, LP_HOW + "\n  $1");
  return html;
}

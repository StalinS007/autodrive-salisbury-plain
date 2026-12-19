// /go/<slug> : the Meta ads copy of a car's page (owner, 19 Dec 2026). Only Meta ads link here.
//
// Same page as /cars/<slug> (functions/cars/[slug].js builds it from used-cars.html, so price, photos and
// "sold" stay in step), with three differences:
//   - never indexed (noindex meta + X-Robots-Tag), not in the sitemap, nothing on the site links here,
//     so anyone who lands here came from a Meta ad;
//   - <html class="go">: cars.html hides the WhatsApp / call buttons, so the buyer applies through the form;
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
  html = html.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex, nofollow" />\n<script>document.documentElement.className += " go";</script>');
  return new Response(ctx.request.method === "HEAD" ? null : html, {
    status: res.status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate", "x-robots-tag": "noindex, nofollow" }
  });
}

// /sitemap-cars : a sitemap of every car's own page (/cars/<slug>), built live from used-cars.html,
// so it follows stock changes with nothing to update by hand. Listed in robots.txt and submitted to
// Google Search Console next to sitemap.xml (which holds the fixed pages).
import { stockList } from "./cars/index.js";

const SITE = "https://autodrivesalisburyplain.com.au";

async function asset(env, request, path) {
  let res = await env.ASSETS.fetch(new Request(new URL(path, request.url)));
  const to = res.headers.get("location");
  if (res.status >= 301 && res.status <= 308 && to) res = await env.ASSETS.fetch(new Request(new URL(to, request.url)));
  if (!res.ok) throw new Error(path + " " + res.status);
  return res.text();
}

export async function onRequest({ request, env }) {
  let urls = [];
  try {
    const [page, stock] = await Promise.all([asset(env, request, "/cars"), asset(env, request, "/used-cars")]);
    urls = stockList(stock, page).map((c) => SITE + "/cars/" + c.id);
  } catch (e) {
    return new Response("Sitemap unavailable", { status: 503 });
  }
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => "  <url><loc>" + u + "</loc><priority>0.6</priority></url>").join("\n") + "\n</urlset>\n";
  return new Response(request.method === "HEAD" ? null : xml, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" }
  });
}

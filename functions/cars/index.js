// /cars : the "Cars for sale" grid.
//
// Serves cars.html with the grid already filled in (a plain link to every car's own page), so search
// engines see the cars and their links in the page Google first downloads, before any script runs.
// The script in cars.html still builds the grid itself and replaces this one; visitors see no change.
// Same stock rules as the script: read live from used-cars.html, skip the "ask" card, sold cars and
// the HIDE list in cars.html. If anything goes wrong, the plain cars.html is served unchanged.
// [slug].js and ../sitemap-cars.js import stockList / tilesHTML / fillGrid from here: one copy of the parsing.

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = (s) => String(s || "").replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/<[^>]+>/g, " ")
  .replace(/&rsquo;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const absPath = (u) => (!u || /^([a-z]+:)?\/\//i.test(u) || u.charAt(0) === "/" ? u : "/" + u);

// Every car listed on /cars, newest first (the same order the page script uses).
function stockList(stock, page) {
  const hidden = ((page.match(/var HIDE = \[([^\]]*)\]/) || [])[1] || "").match(/[a-z0-9-]+/g) || [];
  const out = [];
  for (const m of stock.matchAll(/<article class="car([^"]*)" id="car-([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    const [, cls, id, a] = m;
    if (/car--ask/.test(cls) || hidden.indexOf(id) >= 0) continue;
    if (/sold/i.test(strip((a.match(/<span class="car__badge[^"]*">([\s\S]*?)<\/span>/) || [])[1]))) continue;
    const h = (a.match(/<h3 class="car__title">([\s\S]*?)<\/h3>/) || [])[1] || "";
    const trans = strip((h.match(/<span>([\s\S]*?)<\/span>/) || [])[1]);
    const title = strip(h.replace(/<span>[\s\S]*?<\/span>/, ""));
    if (!title) continue;
    const pr = (a.match(/<div class="car__price">([\s\S]*?)<\/div>/) || [])[1] || "";
    const priceText = strip(pr.replace(/<small>[\s\S]*?<\/small>/, "")) || "Enquire";
    const note = strip((pr.match(/<small>([\s\S]*?)<\/small>/) || [])[1]);
    const li = (cls2) => Array.from((((a.match(new RegExp('<ul class="' + cls2 + '">([\\s\\S]*?)</ul>')) || [])[1]) || "")
      .matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)).map((x) => strip(x[1])).filter(Boolean);
    const specs = li("car__specs");
    let photos = Array.from(a.matchAll(/<div class="car__slide"><img([^>]*)>/g)).map((x) => ({
      src: absPath((x[1].match(/src="([^"]+)"/) || [])[1] || ""),
      alt: strip((x[1].match(/alt="([^"]*)"/) || [])[1]) || title
    })).filter((p) => p.src);
    // /cars-only replacement photos (the PHOTOS block in cars.html)
    const p = page.match(new RegExp('[\\s{,]"?' + id + '"?\\s*:\\s*\\{\\s*dir:\\s*"([^"]+)"([^}]*)\\}'));
    if (p) {
      const n = +((p[2].match(/\bn:\s*(\d+)/) || [])[1] || 0), v = (p[2].match(/\bv:\s*(\d+)/) || [])[1];
      const alt = (p[2].match(/\balt:\s*"([^"]*)"/) || [])[1] || title;
      if (n) photos = Array.from({ length: n }, (_, i) => ({ src: p[1] + (i < 9 ? "0" : "") + (i + 1) + ".jpg" + (v ? "?v=" + v : ""), alt: alt + ", photo " + (i + 1) }));
    }
    const video = /<div class="car__slide">\s*<video/.test(a);
    const desc = strip((a.match(/<p class="car__desc">([\s\S]*?)<\/p>/) || [])[1]);
    const wa = ((a.match(/<div class="car__cta">([\s\S]*?)<\/div>/) || [])[1] || "").match(/href="(https:\/\/wa\.me[^"]*)"/);
    out.push({ id, title, trans, priceText, note, specs, trust: li("car__trust"), photos, video, desc,
      wa: wa ? wa[1].replace(/&amp;/g, "&") : "https://wa.me/61432520230?text=" + encodeURIComponent("Hi AutoDrive, I'm interested in the " + title + ". Is it still available?"),
      km: specs.filter((s) => /km$/i.test(s))[0] || "" });
  }
  return out.reverse();
}

// The same tile the page script draws (tileHTML in cars.html), so nothing jumps when the script takes over.
function tilesHTML(list, page) {
  const icon = (name) => (page.match(new RegExp("var " + name + " = '([^']*)'")) || [])[1] || "";
  const CAM = icon("CAM_ICON"), WA = icon("WA_ICON");
  return list.map((c) => {
    const n = c.photos.length + (c.video ? 1 : 0), hero = c.photos[0];
    const meta = [c.km, c.trans].filter(Boolean).join(" · ");
    return '<article class="tile" data-id="' + esc(c.id) + '">' +
      '<a class="tile__open" href="/cars/' + esc(c.id) + '" data-open="' + esc(c.id) + '" aria-label="See photos and details: ' + esc(c.title) + '">' +
        '<div class="tile__ph">' + (hero ? '<img src="' + esc(hero.src) + '" alt="' + esc(hero.alt) + '" loading="lazy">' : "") +
          (n > 1 ? '<span class="tile__n">' + CAM + n + "</span>" : "") + "</div>" +
        '<div class="tile__info"><div class="tile__price">' + esc(c.priceText) + "</div>" +
          '<div class="tile__title">' + esc(c.title) + "</div>" +
          '<div class="tile__meta">' + esc(meta) + "<br>Salisbury Plain, SA</div></div>" +
      "</a>" +
      '<div class="tile__cta"><a class="enq" href="' + esc(c.wa) + '" data-car="' + esc(c.id) + '" target="_blank" rel="noopener">' + WA + "Enquire</a></div>" +
    "</article>";
  }).join("");
}

function fillGrid(html, tiles) {
  return html.replace(/(<div class="grid" id="grid">)[\s\S]*?(<\/div>\s*<div class="state" id="empty")/, (_, a, b) => a + tiles + b);
}

// "Used Audi, BMW and Mazda cars in Salisbury Plain, from $8,600. ..." from the cars in stock right now.
function stockDescription(list) {
  const makes = [], prices = [];
  for (const c of list) {
    const mk = (String(c.title).replace(/^\s*(19|20)\d\d\s+/, "").split(/\s+/)[0] || "").trim();
    if (mk && makes.indexOf(mk) < 0) makes.push(mk);
    const n = parseInt(String(c.priceText || "").replace(/[^0-9]/g, ""), 10);
    if (n > 0) prices.push(n);
  }
  if (!makes.length) return "";
  makes.sort((a, b) => a.localeCompare(b));
  const names = makes.length > 1 ? makes.slice(0, -1).join(", ") + " and " + makes[makes.length - 1] : makes[0];
  const from = prices.length ? ", from $" + Math.min.apply(null, prices).toLocaleString("en-AU") : "";
  return "Used " + names + " cars in Salisbury Plain, Adelaide" + from + ". Photos and prices on every car, each one inspected in our own workshop.";
}

async function asset(env, request, path) {
  let res = await env.ASSETS.fetch(new Request(new URL(path, request.url)));
  const to = res.headers.get("location");
  if (res.status >= 301 && res.status <= 308 && to) res = await env.ASSETS.fetch(new Request(new URL(to, request.url)));
  if (!res.ok) throw new Error(path + " " + res.status);
  return res.text();
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
  let html;
  try {
    const [page, stock] = await Promise.all([asset(env, request, "/cars"), asset(env, request, "/used-cars")]);
    const list = stockList(stock, page);
    html = fillGrid(page, tilesHTML(list, page));
    // Search result description: the makes in stock and the lowest price, read live, so it never goes stale.
    try {
      const d = stockDescription(list);
      if (d) {
        html = html.replace(/(<meta name="description" content=")[^"]*(")/, (_, a, b) => a + esc(d) + b);
        html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, (_, a, b) => a + esc(d) + b);
      }
    } catch (e) { /* keep the description typed in cars.html */ }
  } catch (e) {
    return env.ASSETS.fetch(request);
  }
  return new Response(request.method === "HEAD" ? null : html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" }
  });
}

export { stockList, tilesHTML, fillGrid, esc };

#!/usr/bin/env python3
"""
Builds the keyword-matched ads landing pages from book-service.html.

Why: one ads landing page per Colosseum keyword / ad group (ads playbook, rule 2 and rule 5), so the page
a person lands on says the same thing as the search they typed. Every page is /book-service with different
welcome wording and, where it helps, one question already answered.

    python3 tools/make-ad-pages.py        (run from the repo root)

book-service.html is the ONLY source. Never edit the generated pages by hand: change book-service.html
(or the wording below) and run this again. The script stops if book-service.html has changed in a way it
does not recognise, rather than writing a broken page.
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "book-service.html"
SITE = "https://autodrivesalisburyplain.com.au"

# ---- the exact pieces of book-service.html that get swapped (each must appear the stated number of times) ----
A_TITLE = "<title>Quality Service for All Makes &amp; Models | AutoDrive Salisbury Plain</title>"
A_DESC = ('<meta name="description" content="Book a service for any make or model (Japanese, European, Korean and more) at AutoDrive '
          'Salisbury Plain. Basic from $149, Standard from $229, Logbook Servicing from $329. Most cars done same day or next day." />')
A_CANON = '<link rel="canonical" href="https://autodrivesalisburyplain.com.au/book-service" />'
A_OGURL = '<meta property="og:url" content="https://autodrivesalisburyplain.com.au/book-service" />'
A_OGTITLE = '<meta property="og:title" content="Quality service for all makes &amp; models | AutoDrive" />'
A_OGDESC = '<meta property="og:description" content="Basic from $149, Standard from $229, Logbook Servicing from $329. Most cars done same day or next day." />'
A_COMMENT = "<!--\n  4 Dec 2026 (owner):"
A_EYE = '<p class="wel__eye">Japanese · European · Korean · Australian</p>'
A_H1 = "<h1>Quality service for <span>all makes &amp; models</span></h1>"
A_LEAD = '<p class="wel__lead">Most cars done <b>the same day or the next day</b>.<br>Three service levels, from $149.</p>'
A_BTN = '<button class="tf-btn" id="welGo" type="button">Book my service</button>'
A_TIER_STEP = '    { k: "tier", q: "Which service does your car need?", ch: TIERS },\n'
A_MAKE_STEPS = ('    { k: "make", q: "What make is your car?", ch: ["Toyota", "Mazda", "Honda", "Nissan", "Hyundai", "Ford", "Volkswagen", "Another make"] },\n'
                '    { k: "otherMake", q: "Which make is it?", text: true, ph: "e.g. Subaru", max: 30, when: function(){ return A.make === "Another make"; } },\n')
A_RESET = "A = {}; seen = {}; busy = false; sent = false;"
A_ROWS = 'return [["Service", A.tier], ["Car", make() + ", " + A.model], ["Rego", A.rego],'
A_PLACE = 'placement: "book_service" });'
A_PLACE_DONE = 'placement: "book_service_done" }'

LOGBOOK_TIER = "Logbook Servicing (from $329)"   # must match a TIERS value in book-service.html
REPAIR = "A repair or a problem checked"

DAY = "Most cars done <b>the same day or the next day</b>."

PAGES = [
    {   # ad group: Mechanic ("mechanic salisbury", "mechanic near me", "car mechanic near me")
        "slug": "mechanic-salisbury",
        "title": "Mechanic in Salisbury Plain | Servicing, Brakes &amp; Repairs | AutoDrive",
        "desc": "Local mechanic at 6 Lolands Rd, Salisbury Plain. Servicing, brakes, repairs and fault finding for all makes and models. "
                "Most cars done same day or next day. Servicing from $149.",
        "og_title": "Your local mechanic in Salisbury Plain | AutoDrive",
        "og_desc": "Servicing, brakes, repairs and fault finding for all makes. Most cars done same day or next day.",
        "eye": "Servicing · Brakes · Repairs · Fault finding",
        "h1": "Your local mechanic in <span>Salisbury Plain</span>",
        "lead": DAY + "<br>Servicing from $149. Repairs quoted before any work starts.",
        "btn": "Book my car in",
        "repair": True,
    },
    {   # ad group: Logbook ("logbook service", "log book service near me")
        "slug": "logbook-service",
        "title": "Logbook Service Salisbury Plain | Warranty-Safe | AutoDrive",
        "desc": "Warranty-safe logbook servicing in Salisbury Plain for all makes and models, from $329. Done to the manufacturer's "
                "schedule and your logbook stamped. Most cars done same day or next day.",
        "og_title": "Logbook servicing for all makes &amp; models | AutoDrive",
        "og_desc": "Warranty-safe, logbook stamped, from $329. Most cars done same day or next day.",
        "eye": "Warranty-safe · Logbook stamped",
        "h1": "Logbook servicing for <span>all makes &amp; models</span>",
        "lead": DAY + "<br>Done to the manufacturer's schedule, from $329.",
        "btn": "Book my logbook service",
        "tier": LOGBOOK_TIER,
    },
]

# ad group: Brand service ("toyota service", "mazda service near me"...). One page per make, make already answered.
MAKES = [
    ("Toyota", "Corolla · Camry · RAV4 · HiLux · Kluger"),
    ("Mazda", "Mazda2 · Mazda3 · CX-3 · CX-5 · BT-50"),
    ("Nissan", "X-Trail · Qashqai · Navara · Pulsar · Dualis"),
    ("Honda", "Civic · Jazz · CR-V · HR-V · Accord"),
    ("Subaru", "Forester · Outback · XV · Impreza · Liberty"),
    ("Mitsubishi", "Lancer · ASX · Outlander · Triton · Pajero"),
    ("Hyundai", "i30 · Tucson · Kona · Accent · Santa Fe"),
    ("Kia", "Cerato · Sportage · Rio · Seltos · Carnival"),
]
for make, models in MAKES:
    PAGES.append({
        "slug": make.lower() + "-service",
        "title": make + " Service Salisbury Plain | AutoDrive",
        "desc": make + " servicing at AutoDrive Salisbury Plain, done by the mechanic who owns the workshop. "
                "Basic from $149, Standard from $229, Logbook Servicing from $329. Most cars done same day or next day.",
        "og_title": make + " service in Salisbury Plain | AutoDrive",
        "og_desc": "Serviced by the mechanic who owns the workshop. Basic from $149, Standard from $229, Logbook Servicing from $329.",
        "eye": models,
        "h1": make + " service in <span>Salisbury Plain</span>",
        "lead": DAY + "<br>Your " + make + " serviced by the mechanic who owns the workshop. From $149.",
        "btn": "Book my " + make + " in",
        "make": make,
    })


def swap(html, old, new, times=1):
    found = html.count(old)
    if found != times:
        sys.exit("STOPPED: expected %d of this in book-service.html but found %d:\n  %s\n"
                 "book-service.html has changed. Update the matching A_ line in tools/make-ad-pages.py." % (times, found, old[:110]))
    return html.replace(old, new)


def build(src, p):
    slug, url = p["slug"], SITE + "/" + p["slug"]
    h = src
    h = swap(h, A_TITLE, "<title>" + p["title"] + "</title>")
    h = swap(h, A_DESC, '<meta name="description" content="' + p["desc"] + '" />')
    h = swap(h, A_CANON, '<link rel="canonical" href="' + url + '" />')
    h = swap(h, A_OGURL, '<meta property="og:url" content="' + url + '" />')
    h = swap(h, A_OGTITLE, '<meta property="og:title" content="' + p["og_title"] + '" />')
    h = swap(h, A_OGDESC, '<meta property="og:description" content="' + p["og_desc"] + '" />')
    h = swap(h, A_COMMENT, "<!--\n  GENERATED FILE: /" + slug + " is built from book-service.html by tools/make-ad-pages.py. Do not edit it by hand;\n"
             "  change book-service.html (or the wording in that script) and run the script again.\n  4 Dec 2026 (owner):")
    h = swap(h, A_EYE, '<p class="wel__eye">' + p["eye"] + "</p>")
    h = swap(h, A_H1, "<h1>" + p["h1"] + "</h1>")
    h = swap(h, A_LEAD, '<p class="wel__lead">' + p["lead"] + "</p>")
    h = swap(h, A_BTN, '<button class="tf-btn" id="welGo" type="button">' + p["btn"] + "</button>")
    place = slug.replace("-", "_")
    h = swap(h, A_PLACE, 'placement: "' + place + '" });')
    h = swap(h, A_PLACE_DONE, 'placement: "' + place + '_done" }')

    preset = {}
    if p.get("tier"):          # the page is about one service level: answer that question for them
        if ('v: "' + p["tier"] + '"') not in src:
            sys.exit("STOPPED: the tier '%s' is no longer in book-service.html (prices changed?). Update LOGBOOK_TIER." % p["tier"])
        h = swap(h, A_TIER_STEP, "")
        preset["tier"] = p["tier"]
    if p.get("make"):          # the page is about one make: answer that question for them
        h = swap(h, A_MAKE_STEPS, "")
        preset["make"] = p["make"]
    if p.get("repair"):        # mechanic searches are often a problem, not a service: let them say so
        h = swap(h, A_TIER_STEP,
                 '    { k: "tier", q: "What does your car need?", ch: TIERS.concat([{ v: "' + REPAIR + '", t: "A repair, or a problem checked", '
                 'sub: "Brakes, noises, warning lights, leaks. Jitty quotes before any work starts" }]) },\n'
                 '    { k: "issue", q: "What\'s going on with the car?", text: true, ph: "e.g. grinding noise when braking", max: 140, '
                 'when: function(){ return A.tier === "' + REPAIR + '"; } },\n')
        h = swap(h, A_ROWS, 'return [["Service", A.tier]].concat(A.tier === "' + REPAIR + '" && A.issue ? [["Problem", A.issue]] : [])'
                 '.concat([["Car", make() + ", " + A.model], ["Rego", A.rego],')
        # the original array closes with "]];" two lines later; the concat needs one more bracket
        h = swap(h, '["Name", A.name], ["Phone", A.phone], ["Email", A.email]];', '["Name", A.name], ["Phone", A.phone], ["Email", A.email]]);')
    if preset:
        js = "{ " + ", ".join('%s: "%s"' % kv for kv in preset.items()) + " }"
        h = swap(h, A_RESET, "A = " + js + "; seen = {}; busy = false; sent = false;")
    return h


def main():
    src = SRC.read_text(encoding="utf-8")
    for p in PAGES:
        out = ROOT / (p["slug"] + ".html")
        out.write_text(build(src, p), encoding="utf-8")
        print("wrote /" + p["slug"])


if __name__ == "__main__":
    main()

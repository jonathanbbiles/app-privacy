"""Writes the three pages from one template. After editing: python3 build.py && node geo.test.js"""
import html, pathlib
HERE = pathlib.Path(__file__).parent
SITE = "https://jonathanbbiles.github.io/app-privacy/backyard/"
e = html.escape
# LA's own list (dbs.lacity.gov/adu/approved-standard-plans), read 2026-12-26. ADU61, 67 and 68 are left
# out: two copies of the city's page disagreed on whether they had expired.
LA = """YOU-ADU|City of Los Angeles (free)|455|1 bed
ADU33|Cottage|748|2 bed
ADU34|Complete Package Drafting|600|1 bed
ADU35|Villa Homes|750|2 bed
ADU36|Plús Hús|320|Studio
ADU37|Cottage|500|1 bed
ADU38|YD Group|497|1 bed
ADU39|Villa Homes|569|1 bed
ADU42|Jennifer Bonner/MALL|502|1 bed, 2 story
ADU43|Lytemods|275|Studio
ADU44|Lytemods|453|1 bed
ADU45|Lytemods|1200|3 bed
ADU46|Lytemods|603|1 bed
ADU47|Lytemods|792|3 bed
ADU48|Lytemods|907|2 bed
ADU49|Lytemods|336|Loft
ADU54|neXt Dwelling|600|1 bed
ADU57|Tom Marble Architecture|847|1 bed
ADU58|Complete Package Drafting|1197|3 bed, 2 story
ADU59|Modal|351|Studio
ADU60|Modal|432|1 bed
ADU62|ERW Design|248|1 bed
ADU63|neXt Dwelling|400|1 bed
ADU64|neXt Dwelling|400|1 bed
ADU65|neXt Dwelling|400|1 bed
ADU66|neXt Dwelling|600|1 bed
ADU70|Infinity Concept Inc.|438|1 bed
ADU71|Plús Hús|438|1 bed
ADU72|Infinity Concept Inc.|1080|3 bed
ADU74|Bright Space LLC|750|1 or 2 bed
ADU75|YD Group|1180|3 bed, 2 story
ADU76|Mei Li Homes LLC|400|1 bed
ADU77|Cover|870|2 bed
ADU78|Cover|571|1 bed
ADU79|Cover|512|1 bed
ADU80|YD Group|900|2 bed
ADU81|HOMEIO|600|1 bed
ADU82|ERW Design|695|1 bed
ADU83|YD Group|743|1 bed
ADU84|Buildoly|497|1 bed
ADU85|Buildoly|497|1 bed
ADU86|Swift Lee Office|467|1 bed with loft
ADU87|Moore Land Co. LLC|401|Studio, 2 story
ADU88|ARA-la Studio|628|Ask the firm
ADU89|ADU Garage Designs|280|Studio
ADU90|ADU Garage Designs|400|Studio
ADU91|ADU Garage Designs|400|1 bed
ADU92|Butterfly Dwellings|702|2 bed
ADU93|Butterfly Dwellings|702|1 bed
ADU94|Butterfly Dwellings|1044|3 bed
ADU95|Butterfly Dwellings|696|1 bed
ADU96|Castleblock Inc.|430|2 bed"""
rows = sorted((r.split("|") for r in LA.splitlines()), key=lambda r: int(r[2]))

la_plans = f'''<h2>Los Angeles pre-approved plans</h2>
<p>The city lists these as approved. The YOU-ADU is free. You buy the others from the firm that drew them.</p>
<p class="small" id="howmany">Showing all {len(rows)}.</p>
<table><thead><tr><th>Size</th><th>Rooms</th><th>Drawn by</th><th>Plan</th></tr></thead><tbody>
''' + "\n".join(f'<tr data-sf="{r[2]}"><td>{int(r[2]):,} sq ft</td><td>{e(r[3])}</td><td>{e(r[1])}</td><td>{e(r[0])}</td></tr>' for r in rows) + '''
</tbody></table>
<div class="note"><strong>Check the status before you pay.</strong> Approvals expire, and our copy may be behind. The <a href="https://dbs.lacity.gov/adu/approved-standard-plans">city's own list</a> is the one that counts.</div>'''


def lb(name, sf, rooms, no, more, pic):
    return f'''<article class="plan"><h3>{name}</h3><p class="facts">{sf} sq ft, {rooms}, one story</p>
<p>Designed by Olfati Design Group, Long Beach. City plan {no}.{more}</p>
<div class="act"><a class="main" data-call href="tel:+15626196768">Call the designer</a><a href="http://www.olfatidesign.com" rel="noopener">Website</a><a href="{pic}" rel="noopener">See the picture</a></div></article>
'''


lb_plans = '''<h2>Long Beach pre-approved plans</h2>
<p>These are the two on the city's page. You buy the drawings from the designer, who sets the price.</p>
''' + lb("The Casita", 415, "1 bedroom, 1 bath", "PAADU-02", "", "https://longbeach.gov/link/a2e473386fa64a89b08d253603db138a.aspx") \
  + lb("The Sevila", 800, "2 bedrooms, 2 baths", "PAADU-01", " Slab or raised foundation, with or without a 250 sq ft patio cover.", "https://longbeach.gov/link/c51742cd5f874be583ca65000a2cc18f.aspx") + '''
<div class="note"><strong>Ask this before you pay:</strong> "Is this plan's city approval current?" A city page for the Sevila shows its approval ending 12/31/2025. It's still listed, so it may have been renewed. We couldn't confirm either way.</div>'''

PDF = "https://www.dpw.lacounty.gov/building-and-safety/docs/ADU_"
county_plans = f'''<h2>Free county plans</h2>
<p>Los Angeles County gives away three plans. They have to be built as drawn.</p>
<table><thead><tr><th>Size</th><th>Rooms</th><th>Plan</th></tr></thead><tbody>
<tr><td>800 sq ft</td><td>1 bed, 1 bath</td><td><a href="{PDF}C_800.pdf">Plan C (PDF)</a></td></tr>
<tr><td>1,200 sq ft</td><td>2 bed, 1 bath</td><td><a href="{PDF}B_1200.pdf">Plan B (PDF)</a></td></tr>
<tr><td>1,200 sq ft</td><td>3 bed, 1 bath</td><td><a href="{PDF}A_1200.pdf">Plan A (PDF)</a></td></tr>
</tbody></table>'''
other = '''<h2>Pre-approved plans in <span id="othercity">your city</span></h2>
<p>State law tells every California city to run a pre-approved plan program and post the plans on its website. We haven't collected this city's yet. Search for the city's name and "pre-approved ADU plans", or call its building department.</p>'''
SECTIONS = {"lb": lb_plans, "la": la_plans, "county": county_plans, "other": other}
AREAS = (("", "LA County"), ("los-angeles/", "Los Angeles"), ("long-beach/", "Long Beach"))


def page(path, town, title, desc, h1, lead, first):
    up = "" if path == "" else "../"
    secs = "\n".join(f'<section data-city="{k}"{"" if k == first else " hidden"}>\n{v}\n</section>' for k, v in SECTIONS.items())
    nav = "".join(f'<a href="{(up + p) or "./"}"{" aria-current=page" if p == path else ""}>{n}</a>' for p, n in AREAS)
    out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="stylesheet" href="{up}style.css?v=3">
</head>
<body data-town="{town}">
<header class="top"><main>
<nav aria-label="Areas">{nav}</nav>
<h1>{h1}</h1>
<p>{lead}</p>
<form id="f"><label for="a">Street address and city</label>
<input id="a" name="a" autocomplete="street-address" placeholder="Number, street, city" required maxlength="120">
<button id="go">Check my lot</button></form>
<div id="msg" role="status" aria-live="polite"></div>
<p class="small" style="margin:6px 0 0">Your address goes to the U.S. Census address finder, and its map location to county and city map services. We don't store it.</p>
</main></header>
<main>
<section id="result" hidden>
<h2 id="where" style="margin-top:0" tabindex="-1"></h2>
<p id="sure"></p>
<svg id="map" role="img" aria-label="Your lot and its buildings, drawn to scale, with a movable backyard home"></svg>
<p id="verdict"></p><p id="vnote"></p>
<div class="size" role="group" aria-label="Your own size">
<p><strong id="sqft"></strong> <span id="fits" role="status"></span></p>
<label for="w">Length <span id="wv"></span></label><input id="w" type="range" min="10" max="60" step="1">
<label for="d">Width <span id="dv"></span></label><input id="d" type="range" min="10" max="60" step="1">
<div class="picks"><button type="button" class="pick" id="turn">Turn it</button><button type="button" class="pick" id="find">Find a spot</button></div>
</div>
<p class="small">This is a first look, not a survey. It uses 2023 building outlines, keeps 4 feet from lot lines and allows 6 feet between buildings. It can't see pools, trees, slopes, power lines or easements. The block shows size, not a real plan's shape.</p>
<dl id="facts"></dl>
</section>
{secs}
<section><h2>What to do next</h2>
<ol>
<li><strong>Call your city's planning desk</strong> with the address. Ask what a new detached ADU can be on your lot.</li>
<li><strong>Pick a plan</strong> your city has pre-approved, if one fits. State law gives those a 30-day answer once your application is complete.</li>
<li><strong>Hire a licensed contractor.</strong> Look up the license at <a href="https://www.cslb.ca.gov" rel="noopener">cslb.ca.gov</a> first, and get more than one bid.</li>
</ol></section>
<section><h2>What it costs</h2>
<p>As a rough guide, one Los Angeles company <a href="https://cali-adu.com/blog/cost-to-build-adu/" rel="noopener">estimates $165,000 to $420,000</a> to build a new detached backyard home, depending on size. Your lot, utilities and finishes change the number.</p></section>
</main>
<footer><div class="in">
<p><strong>This is an independent site.</strong> It isn't run by any city or county, and nobody pays to be listed here.</p>
<p class="small">Public maps can be out of date, so treat this as a starting point and not a zoning decision. Lots and buildings come from Los Angeles County. Zoning comes from the City of Los Angeles and the City of Long Beach. Plan lists were read December 26, 2026. We count page visits without cookies.</p>
</div></footer>
<script src="{up}app.js?v=3"></script>
<script async src="https://chordloop-studio.onrender.com/v.js"></script>
</body>
</html>
'''
    (HERE / path).mkdir(exist_ok=True)
    (HERE / path / "index.html").write_text(out)


page("", "Los Angeles", "Will a backyard home fit on your lot? Free check for LA County",
     "Type any Los Angeles County address. See your lot and buildings drawn to scale, and whether a backyard home (ADU) looks like it fits.",
     "Will a backyard home fit on your lot?",
     "Type any address in Los Angeles County. We'll draw your lot and its buildings to scale and look for room.", "other")
page("los-angeles/", "Los Angeles", "Los Angeles pre-approved ADU plans, and a check for your lot",
     f"See {len(rows)} backyard home (ADU) plans Los Angeles lists as pre-approved, by size, then check whether one looks like it fits your lot.",
     "Which Los Angeles backyard home fits your lot?",
     "Type your address. We'll draw your lot and its buildings, look for room, and narrow the city's pre-approved plans to the sizes that fit.", "la")
page("long-beach/", "Long Beach", "Long Beach pre-approved ADU plans, and a check for your lot",
     "Type a Long Beach address. See whether a backyard home (ADU) looks like it fits, with zoning, coastal and historic checks and the city's pre-approved plans.",
     "What could you build in your Long Beach backyard?",
     "Type your address. We'll draw your lot and its buildings, look for room, and check the city's maps.", "lb")
(HERE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + "".join(f"<url><loc>{SITE}{p}</loc></url>" for p, _ in AREAS) + "</urlset>\n")
print("built", len(rows), "LA plans")

"""Board HubTowersUniversity → public/scenes/jobs-city-{ar,en}.svg (theme variables, sign wrappers). Run from the repo root: python scripts/build-jobs-city.py

The board stays the source of the composition. A detail pass (detail(), below) adds finish on top of it
without moving anything: floor bands, window heads, mullions and sills, parapets and rooftop kit, a mast on
Jobs, defined people (thobe and shemagh, abaya, shirt and trousers), the bridge's transom, braces and column
feet, the university entrance, varied rain with splashes, and the umbrella's ribs, finial and J handle. A character pass (character()) then gives each building its own
facade: Jobs fins and a louvred crown, an Incubator honeycomb screen, Rihlati stone and mashrabiya, Seerah
louvres, office balconies, fins, a cradle and a water tank, the university's clock, frieze, rawshan, arcade,
flag and roof garden, crowns on the pale skyline, a varied lit-window pattern, and three birds."""
import re, sys, xml.etree.ElementTree as ET

SRC = "docs/design/canvas/HubTowersUniversity.dc.html"
OUT = "public/scenes/jobs-city-{}.svg"
NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", NS)

html = open(SRC, encoding="utf8").read()
start = html.index('<svg class="scene"')
# matching </svg>, counting nested <svg
depth, i = 0, start
while True:
    o = html.find("<svg", i)
    c = html.find("</svg>", i)
    if o != -1 and o < c:
        depth += 1
        i = o + 4
    else:
        depth -= 1
        i = c + 6
        if depth == 0:
            break
svg = html[start:i]
svg = svg.replace('<svg class="scene"', f'<svg xmlns="{NS}" class="scene"', 1)
root = ET.fromstring(svg)

HEX = re.compile(r"#([0-9A-Fa-f]{6})\b")
used = set()

def colour(v):
    def rep(m):
        h = m.group(1).upper()
        used.add(h)
        return f"var(--jc-{h.lower()})"
    return HEX.sub(rep, v)

# Product names and the university label, per language
WORDS = {
    "en": {"الوظائف": "Jobs", "سيرة": "Seerah", "الحاضنة": "Incubator", "رحلاتي": "Rihlati", "الجامعة": "University", "سحابة": "Cloud"},
}

tag = lambda e: e.tag.split("}")[-1]

def has_text(e):
    return any(tag(x) == "text" for x in e.iter())

def wrap(parent, children):
    """Move children into a new <g class="sign"> at the first child's place."""
    idx = list(parent).index(children[0])
    g = ET.Element(f"{{{NS}}}g", {"class": "sign"})
    for ch in children:
        parent.remove(ch)
        g.append(ch)
    parent.insert(idx, g)

def mark_signs(e):
    for ch in list(e):
        mark_signs(ch)
    if tag(e) != "g" or not any(tag(c) == "text" for c in e):
        return
    kids = list(e)
    if not any(tag(c) == "rect" for c in kids):
        if not (len(kids) == 1 and kids[0].get("class") == "sign"):
            wrap(e, kids)
        return
    run = []
    for c in kids + [None]:
        if c is not None and (tag(c) == "text" or (tag(c) == "g" and has_text(c))):
            run.append(c)
        else:
            if run:
                wrap(e, run)
            run = []

# ---- Detail pass (added on top of the board; nothing in the board moves) ----
K = 0.42  # tan(22.78deg), the isometric slope of every face

def f1(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s

def el(name, **a):
    return ET.Element(f"{{{NS}}}{name}", {k.replace("_", "-"): str(v) for k, v in a.items()})

def pts(p):
    return [tuple(float(n) for n in xy.split(",")) for xy in p.split()]

def lum(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

PALE = {"#E4DCCD", "#DDD3C1"}
SKEW = re.compile(r"translate\(([-\d.]+) ([-\d.]+)\) skewY\((-?[\d.]+)\)")

def parents(r):
    return {c: p for p in r.iter() for c in p}

def detail_buildings(r):
    par = parents(r)
    polys = [e for e in r.iter() if tag(e) == "polygon" and (e.get("points") or "").count(",1100") == 2]
    faces = {}  # (x, y) of the face origin -> (polygon, width)
    buildings = []
    for i, p in enumerate(polys):
        a, b = pts(p.get("points"))[:2]
        if b[0] < a[0]:
            faces[(b[0], b[1])] = (p, a[0] - b[0])
            q = polys[i + 1] if i + 1 < len(polys) else None
            if q is not None and pts(q.get("points"))[0] == a:
                buildings.append((p, q, a, a[0] - b[0]))
        else:
            faces[(a[0], a[1])] = (p, b[0] - a[0])
    # 1. Window faces: floor bands, a recess at the head of every window, mullions and sills.
    for g in list(r.iter()):
        m = SKEW.fullmatch(g.get("transform") or "")
        if tag(g) != "g" or not m:
            continue
        wins = [w for w in g if tag(w) == "rect"]
        if len(wins) < 6:
            continue
        x0, y0 = float(m.group(1)), float(m.group(2))
        poly, width = faces.get((x0, y0), (None, None))
        if poly is None:
            continue
        fill = poly.get("fill")
        dark = lum(fill) < 140
        line, lo = ("#E6DBC7", ".07") if dark else ("#1F1D1A", ".07")
        ys = sorted({float(w.get("y")) for w in wins})
        diffs = [b - a for a, b in zip(ys, ys[1:])]
        step = min(diffs) if diffs else 26
        hgt = float(wins[0].get("height"))
        gap = (step - hgt) / 2
        rows, y = [], ys[0]
        while y <= ys[-1] + step + 0.1:
            rows.append(y)
            y += step
        bands = "".join(f"M0 {f1(y - gap)}H{f1(width)}" for y in rows if y - gap > 4)
        g.insert(0, el("path", d=bands, stroke=line, stroke_width="1.3", opacity=lo))
        g.insert(0, el("rect", x="0", y="0", width=f1(width), height="3.2", fill=line, opacity=".12" if dark else ".1"))
        head, mull, sill = [], [], []
        for w in wins:
            x, y, ww, hh = (float(w.get(k)) for k in ("x", "y", "width", "height"))
            head.append(f"M{f1(x)} {f1(y)}h{f1(ww)}v2.4h-{f1(ww)}z")
            if ww >= 10:
                mull.append(f"M{f1(x + ww / 2)} {f1(y)}v{f1(hh)}")
            sill.append(f"M{f1(x - 0.8)} {f1(y + hh + 0.7)}h{f1(ww + 1.6)}")
        at = max(i for i, c in enumerate(g) if tag(c) == "rect") + 1
        g.insert(at, el("path", d="".join(sill), stroke=("#1F1D1A" if not dark else "#E6DBC7"), stroke_width="1.2", opacity=".22" if not dark else ".14"))
        if mull:
            g.insert(at, el("path", d="".join(mull), stroke=fill, stroke_width="1.3"))
        g.insert(at, el("path", d="".join(head), fill="#1F1D1A", opacity=".16"))
    # 2. Pale towers: faint floor lines only.  Main buildings: parapet lip, rooftop kit.
    for p in polys:
        if p.get("fill") in PALE:
            a, b = pts(p.get("points"))[:2]
            left = b[0] < a[0]
            ox, oy = (b if left else a)
            wdt = abs(a[0] - b[0])
            d = "".join(f"M0 {y}H{f1(wdt)}" for y in range(30, int(1100 - oy), 26))
            g = el("g", transform=f"translate({f1(ox)} {f1(oy)}) skewY({'-' if left else ''}22.78)")
            g.append(el("path", d=d, stroke="#1F1D1A", stroke_width="1", opacity=".045"))
            pp = par[p]
            pp.insert(list(pp).index(p) + 1, g)
    for lp, rp, (ax, ay), W in buildings:
        if lp.get("fill") in PALE:
            continue
        pp = par[lp]
        i = list(pp).index(lp)
        lf, rf = lp.get("fill"), rp.get("fill")
        kit = []
        def box(cx, w, rise, h=30):
            ridge = ay + abs(cx - ax) * K
            t = ridge - rise
            kit.append(el("polygon", points=f"{f1(cx)},{f1(t)} {f1(cx - w)},{f1(t + w * K)} {f1(cx - w)},{f1(t + w * K + h)} {f1(cx)},{f1(t + h)}", fill=lf))
            kit.append(el("polygon", points=f"{f1(cx)},{f1(t)} {f1(cx + w)},{f1(t + w * K)} {f1(cx + w)},{f1(t + w * K + h)} {f1(cx)},{f1(t + h)}", fill=rf))
            kit.append(el("path", d=f"M{f1(cx - w)} {f1(t + w * K)}L{f1(cx)} {f1(t)}L{f1(cx + w)} {f1(t + w * K)}", fill="none", stroke="var(--jc-hi)", stroke_width="1", opacity=".45"))
        if abs(ax - 1235) < 1:  # the university: its hexagon sign stands on the roof
            box(ax - W * 0.5, 5, 7)
            box(ax + W * 0.62, 4.5, 6)
        elif W >= 60:
            box(ax + W * 0.12, W * 0.3, 12)
            box(ax - W * 0.55, 5, 7)
            box(ax - W * 0.42, 4, 5)
            box(ax + W * 0.66, 4.5, 6)
        elif W >= 40:
            box(ax - W * 0.3, 6, 7)
            box(ax + W * 0.45, 4, 5)
        if abs(ax - 295) < 1 and abs(ay - 210) < 1:  # the Jobs tower carries a mast
            mx = ax + W * 0.12
            top = ay + W * 0.12 * K - 12
            kit.append(el("path", d=f"M{f1(mx)} {f1(top)}V{f1(top - 46)}M{f1(mx - 5)} {f1(top - 22)}H{f1(mx + 5)}M{f1(mx - 3.5)} {f1(top - 34)}H{f1(mx + 3.5)}", stroke="var(--jc-mast)", stroke_width="2", stroke_linecap="round"))
            kit.append(el("circle", cx=f1(mx), cy=f1(top - 48), r="2.4", fill="var(--jc-mast)"))
        for k, e in enumerate(kit):
            pp.insert(i + k, e)
        # parapet: a lit lip on the top edges and a shadow band under it
        lx = ax - W
        rx = ax + W
        yl = ay + W * K
        lip = el("polygon", points=f"{f1(lx)},{f1(yl)} {f1(ax)},{f1(ay)} {f1(rx)},{f1(yl)} {f1(rx)},{f1(yl + 2)} {f1(ax)},{f1(ay + 2)} {f1(lx)},{f1(yl + 2)}", fill="var(--jc-hi)", opacity=".55")
        sh = el("polygon", points=f"{f1(ax)},{f1(ay + 2)} {f1(rx)},{f1(yl + 2)} {f1(rx)},{f1(yl + 6)} {f1(ax)},{f1(ay + 6)}", fill="#1F1D1A", opacity=".14")
        j = list(pp).index(rp)
        # after the faces' window groups (they follow the right polygon); before the sign groups
        after = j + 1
        while after < len(pp) and tag(pp[after]) == "g" and SKEW.fullmatch(pp[after].get("transform") or ""):
            after += 1
        pp.insert(after, sh)
        pp.insert(after, lip)
        # corner line where the two faces meet
        pp.insert(after, el("path", d=f"M{f1(ax)} {f1(ay)}V1100", stroke="var(--jc-hi)", stroke_width="1", opacity=".3"))

# ---- People: thobe and shemagh, abaya and headscarf, shirt and trousers ----
SKIN, SKIN2, HAIR, SHOE = "#C9B897", "#B8A684", "#1F1D1A", "#1F1D1A"
TH, TH2, TH_EDGE = "var(--jc-p-thobe)", "var(--jc-p-thobe2)", "#A29D93"
AB, AB2 = "var(--jc-p-abaya)", "var(--jc-p-abaya2)"
RED = "#B0524A"

def leg(cls, x, fill, shoe, long=False):
    g = el("g", **{"class": f"leg {cls}"})
    g.append(el("rect", x=f1(x), y="-14", width="4.6", height="12.5", rx="1.6", fill=fill))
    # shoe, toe forward (the figure faces -x)
    g.append(el("path", d=f"M{f1(x + 4.6)} -3.2V0H{f1(x - 2.2)}Q{f1(x - 2.2)} -3.2 {f1(x + 0.8)} -3.2Z", fill=shoe))
    return g

def figure(kind, colour=None, shemagh=None, bag=False):
    """A walker drawn around its feet at (0, 0), 50 units tall, facing -x."""
    out = []
    if kind == "shirt":
        trousers = "#3A3631"
        out += [leg("l1", -6, trousers, SHOE), leg("l2", 1.4, trousers, SHOE)]
        if bag:
            out.append(el("rect", x="5.2", y="-37", width="5.4", height="13", rx="2", fill="#4A463F"))
        out.append(el("path", d="M-7 -38.5Q-8.4 -38.5 -8.4 -36.4L-7.4 -14H7.4L8.4 -36.4Q8.4 -38.5 7 -38.5Z", fill=colour))
        out.append(el("rect", x="-7.4", y="-16", width="14.8", height="3", fill=trousers))
        out.append(el("rect", x="-1.5", y="-16", width="3", height="3", fill="#8C877D"))
        out.append(el("path", d="M-2.6 -38.5L0 -35.2L2.6 -38.5Z", fill=SKIN))
        out.append(el("path", d="M0 -35V-17", stroke="#1F1D1A", stroke_width=".7", opacity=".25"))
        out.append(el("path", d="M-9.6 -36.2Q-9.8 -38 -7.6 -38L-6.4 -22.5H-9.4Z", fill=colour))
        out.append(el("path", d="M-6.4 -36V-22.5", stroke="#1F1D1A", stroke_width=".8", opacity=".28"))
        out.append(el("circle", cx="-7.9", cy="-21.3", r="1.9", fill=SKIN))
        out.append(el("rect", x="-2", y="-42.5", width="4", height="4.5", fill=SKIN2))
        out.append(el("circle", cx="0", cy="-47.5", r="6.4", fill=SKIN))
        out.append(el("path", d="M-6.5 -48.5Q-6.2 -55.2 0.4 -55Q7.2 -54.8 6.8 -47.4L6.4 -43.6Q4.6 -45 4.6 -48.2Q0 -51.4 -6.5 -48.5Z", fill=HAIR))
        out.append(el("circle", cx="3.4", cy="-47", r="1.3", fill=SKIN2))
    elif kind == "thobe":
        out += [leg("l1", -6, TH2, "#3A3631"), leg("l2", 1.4, TH2, "#3A3631")]
        out.append(el("path", d="M-7.2 -38.5Q-8.6 -38.5 -8.7 -36.4L-9.6 -3.8H9.6L8.7 -36.4Q8.6 -38.5 7.2 -38.5Z", fill=TH, stroke=TH_EDGE, stroke_width=".7"))
        out.append(el("path", d="M3.6 -38.4H7.2Q8.6 -38.4 8.7 -36.4L9.6 -3.8H5Z", fill=TH2))
        out.append(el("path", d="M0 -37.5V-27", stroke=TH_EDGE, stroke_width=".8"))
        out.append(el("path", d="M-9.8 -36.2Q-10 -38 -7.6 -38L-6.4 -22H-9.6Z", fill=TH, stroke=TH_EDGE, stroke_width=".6"))
        out.append(el("circle", cx="-8", cy="-20.8", r="1.9", fill=SKIN))
        sh = shemagh or TH
        edge = {} if shemagh else {"stroke": TH_EDGE, "stroke-width": ".7"}
        out.append(el("path", d="M-7.6 -47Q-8.4 -56.6 0 -56.6Q8.6 -56.6 8 -47L9.6 -35.4L3.4 -37.4Q5.4 -42 5 -47Z", fill=sh, **edge))
        out.append(el("circle", cx="-0.6", cy="-46.8", r="5.6", fill=SKIN))
        out.append(el("path", d="M-6.2 -45.4Q-5.4 -40.2 -0.6 -40.2Q3.8 -40.2 4.8 -44.6Q2.4 -42.6 -0.6 -42.8Q-4.4 -43 -6.2 -45.4Z", fill=HAIR))
        out.append(el("path", d="M-7 -48.4Q-7.6 -55.8 0 -55.8Q7.4 -55.8 6.8 -48Q0 -51.6 -7 -48.4Z", fill=sh, **edge))
        if shemagh:
            out.append(el("path", d="M-5.6 -54.4L4.6 -48.8M-1 -55.8L6.4 -51.6M-6.8 -51L0.6 -50", stroke="var(--jc-p-thobe)", stroke_width=".6", opacity=".55"))
        out.append(el("path", d="M-6.6 -51.8Q0 -55.2 6.6 -51.8", fill="none", stroke="#1F1D1A", stroke_width="1.6", stroke_linecap="round"))
    else:  # abaya
        out += [leg("l1", -5.6, AB, "#1F1D1A"), leg("l2", 1.2, AB, "#1F1D1A")]
        out.append(el("path", d="M-6.8 -38.5Q-8.6 -38.5 -8.9 -36L-10.6 -2.6H10.6L8.9 -36Q8.6 -38.5 6.8 -38.5Z", fill=AB))
        out.append(el("path", d="M3.2 -38.4L5.4 -2.6", stroke=AB2, stroke_width=".8"))
        out.append(el("path", d="M-10.4 -35Q-10.4 -38.2 -7.4 -38L-6 -21.5H-10.4Z", fill=AB))
        out.append(el("path", d="M-6.4 -36.4L-6 -21.5M-10.4 -21.5H-6", stroke=AB2, stroke_width=".8"))
        out.append(el("circle", cx="-8.2", cy="-20.2", r="1.8", fill=SKIN))
        out.append(el("path", d="M-8.4 -36Q-9.6 -45 -7.4 -51Q-4.6 -57 0.4 -57Q6 -57 7.8 -50.6Q9.6 -44.6 8.4 -36Z", fill=AB))
        out.append(el("ellipse", cx="-1.6", cy="-46.6", rx="4.3", ry="5.2", fill=SKIN))
        out.append(el("path", d="M-6.2 -48.6Q-5 -53 -1.4 -53Q2.4 -53 3 -48.8", fill="none", stroke=AB2, stroke_width=".8"))
    return out

def detail_people(r):
    walkers = [g for g in r.iter() if "walker" in (g.get("class") or "").split()]
    cast = {
        "uni": [("thobe", None, RED), ("shirt", "#8C877D", None), ("abaya", None, None), ("shirt", "#5B8A66", "bag"), ("thobe", None, None)],
        "foot": [("thobe", None, None), ("abaya", None, None), ("shirt", "#8C877D", None), ("thobe", None, RED), ("abaya", None, None), ("shirt", "#B8A684", "bag")],
    }
    seen = {"uni": 0, "foot": 0}
    for g in walkers:
        grp = "uni" if "uni" in g.get("class").split() else "foot"
        kind, colour, extra = cast[grp][seen[grp] % len(cast[grp])]
        seen[grp] += 1
        head = next(c for c in g if tag(c) == "circle")
        l1 = next(c for c in g if "l1" in (c.get("class") or ""))
        cx = float(head.get("cx"))
        ground = float(l1.get("y")) + float(l1.get("height"))
        m = re.search(r"--fx:(-?[\d.]+)px", g.get("style") or "")
        fx = float(m.group(1)) if m else -1
        for c in list(g):
            g.remove(c)
        inner = el("g", transform=f"translate({f1(cx)} {f1(ground)})" + (" scale(-1 1)" if fx > 0 else ""))
        for e in figure(kind, colour, shemagh=extra if extra == RED else None, bag=extra == "bag"):
            inner.append(e)
        g.append(inner)

# ---- The big bridge: transom, ceiling reveal, knee braces and column feet ----
def detail_bridge(r):
    par = parents(r)
    city = next(g for g in r.iter() if (g.get("class") or "") == "city")
    kids = list(city)
    bars = [e for e in kids if tag(e) == "rect" and e.get("width") == "2" and e.get("height") == "64"]
    if bars:
        i = kids.index(bars[-1]) + 1
        city.insert(i, el("rect", x="372", y="706", width="756", height="3", fill="#E2DACB", opacity=".9"))
        city.insert(i, el("rect", x="372", y="724", width="756", height="1.6", fill="#E2DACB"))
    caps = [e for e in list(city) if tag(e) == "rect" and e.get("width") == "18" and e.get("height") == "8"]
    for cap in caps:
        cx = float(cap.get("x")) + 9
        i = list(city).index(cap)
        add = [
            el("polygon", points=f"{f1(cx - 30)},782 {f1(cx - 24)},782 {f1(cx - 4)},806 {f1(cx - 4)},814", fill="#3A3631"),
            el("polygon", points=f"{f1(cx + 30)},782 {f1(cx + 24)},782 {f1(cx + 4)},806 {f1(cx + 4)},814", fill="#3A3631"),
            el("rect", x=f1(cx - 1), y="790", width="2", height="110", fill="#1F1D1A", opacity=".22"),
            el("rect", x=f1(cx - 8), y="878", width="16", height="5", rx="1", fill="#1F1D1A"),
            el("rect", x=f1(cx - 11), y="883", width="22", height="17", fill="#3A3631"),
            el("rect", x=f1(cx - 11), y="883", width="22", height="2", fill="var(--jc-hi)", opacity=".35"),
        ]
        for k, e in enumerate(add):
            city.insert(i + 1 + k, e)
    # bolts along the deck girder
    deck = next((e for e in city if tag(e) == "rect" and e.get("y") == "770" and e.get("width") == "768"), None)
    if deck is not None:
        d = "".join(f"M{x} 776h.1" for x in range(382, 1122, 30))
        city.insert(list(city).index(deck) + 1, el("path", d=d, stroke="var(--jc-hi)", stroke_width="2.4", stroke_linecap="round", opacity=".4"))
        city.insert(list(city).index(deck) + 1, el("rect", x="366", y="770", width="768", height="2", fill="var(--jc-hi)", opacity=".18"))

# ---- The university: an entrance on the near face, pilasters and a cornice ----
def detail_university(r):
    for g in r.iter():
        t = g.get("transform") or ""
        if t not in ("translate(1105 654.6) skewY(-22.78)", "translate(1235 600) skewY(22.78)"):
            continue
        near = t.startswith("translate(1105")
        at = max(i for i, c in enumerate(g) if tag(c) == "rect") + 1
        low = "208" if near else "420"
        add = [el("path", d=f"M43.4 12V{low}M86.7 12V{low}", stroke="var(--jc-hi)", stroke_width="3.2", opacity=".45"),
               el("rect", x="0", y="8", width="130", height="4", fill="#A8977A", opacity=".55")]
        if near:
            for w in [c for c in g if tag(c) == "rect" and c.get("x") == "55.5" and float(c.get("y")) >= 200]:
                g.remove(w)
            at = max(i for i, c in enumerate(g) if tag(c) == "rect") + 1
            door = el("g")
            for e in [
                el("rect", x="38", y="214", width="54", height="120", fill="#5E5A52"),
                el("rect", x="42", y="226", width="46", height="110", fill="#3A3631"),
                el("rect", x="45", y="230", width="12", height="100", fill="#A8977A"),
                el("rect", x="59", y="230", width="12", height="100", fill="#A8977A"),
                el("rect", x="73", y="230", width="12", height="100", fill="#A8977A"),
                el("path", d="M51 230V330M65 230V330M79 230V330", stroke="#3A3631", stroke_width="1"),
                el("rect", x="32", y="208", width="66", height="7", fill="#4A463F"),
                el("rect", x="32", y="208", width="66", height="2", fill="var(--jc-hi)", opacity=".5"),
                el("rect", x="38", y="215", width="3", height="120", fill="var(--jc-hi)", opacity=".5"),
                el("rect", x="89", y="215", width="3", height="120", fill="var(--jc-hi)", opacity=".5"),
            ]:
                door.append(e)
            add.append(door)
        for k, e in enumerate(add):
            g.insert(at + k, e)

# ---- Rain: slanted drops of different lengths, splashes on the roofs and the umbrella ----
import random
def detail_rain(r):
    rnd = random.Random(7)
    for rain in [g for g in r.iter() if (g.get("class") or "") == "rain"]:
        for c in list(rain):
            rain.remove(c)
        for i in range(15):
            x = 22 + i * 10 + rnd.uniform(-3, 3)
            y = 44 + rnd.uniform(0, 14)
            ln = rnd.choice((9, 12, 14, 17, 20))
            rain.append(el("line", **{"class": "drop", "style": f"animation-delay:{rnd.uniform(0, .6):.2f}s;animation-duration:{rnd.choice(('.5', '.6', '.7'))}s"},
                           x1=f1(x), y1=f1(y), x2=f1(x - ln * 0.3), y2=f1(y + ln), stroke="#8C877D", stroke_width=rnd.choice(("2", "2.4", "2.8")), stroke_linecap="round",
                           opacity=rnd.choice(("1", ".8", ".6"))))

def splash(x, y, delay):
    return el("path", **{"class": "splash", "style": f"animation-delay:{delay:.2f}s"},
              d=f"M{f1(x - 2)} {f1(y - 1)}L{f1(x - 6)} {f1(y - 6)}M{f1(x)} {f1(y - 2)}V{f1(y - 8)}M{f1(x + 2)} {f1(y - 1)}L{f1(x + 6)} {f1(y - 6)}",
              stroke="#8C877D", stroke_width="1.6", stroke_linecap="round", fill="none")

def detail_splashes(r, buildings_tops):
    rnd = random.Random(3)
    city = next(g for g in r.iter() if (g.get("class") or "") == "city")
    g = el("g", **{"class": "splashes"})
    for (ax, ay, W) in buildings_tops:
        for t in (-0.6, -0.15, 0.35, 0.75):
            x = ax + t * W
            g.append(splash(x, ay + abs(x - ax) * K, rnd.uniform(0, .6)))
    for x in range(400, 1110, 70):
        g.append(splash(x + rnd.uniform(-10, 10), 690, rnd.uniform(0, .6)))
    city.append(g)
    umb = next(e for e in r.iter() if (e.get("class") or "") == "bigumb")
    ug = el("g", **{"class": "splashes"})
    for i in range(16):
        t = (i + 0.5) / 16
        x = 120 + t * 1200
        # the canopy's top line: from the tip (720,150) down to the hem ends
        y = 150 + abs(x - 720) / 640 * 204.8
        ug.append(splash(x, y, rnd.uniform(0, .6)))
    umb.append(ug)

def detail_umbrella(r):
    umb = next(e for e in r.iter() if (e.get("class") or "") == "bigumb")
    kids = list(umb)
    panels = [e for e in kids if tag(e) == "path" and (e.get("d") or "").startswith("M720 150 L")]
    tipline = next(e for e in kids if (e.get("d") or "") == "M720 150 V124")
    handle = next(e for e in kids if (e.get("d") or "").startswith("M720 354.8 V"))
    xs = [80 + i * 1280 / 6 for i in range(7)]
    i = kids.index(panels[-1]) + 1
    add = []
    # a darker fold on one half of every panel (flat), then the seams along the ribs, the hem trim and the rib tips
    for a, b in zip(xs, xs[1:]):
        m = (a + b) / 2
        add.append(el("path", d=f"M720 150L{f1(m)} 335.6Q{f1((m + b) / 2)} 335.6 {f1(b)} 354.8Z", fill="#0B0A09", opacity=".16"))
    add.append(el("path", d="".join(f"M720 150L{f1(x)} 354.8" for x in xs[1:-1]), stroke="var(--jc-umb-rib)", stroke_width="1.6", opacity=".7"))
    add.append(el("path", d="".join(f"M{f1(a)} {354.8 - 5}Q{f1((a + b) / 2)} {316.4 - 5} {f1(b)} {354.8 - 5}" for a, b in zip(xs, xs[1:])), fill="none", stroke="var(--jc-umb-trim)", stroke_width="1.4", opacity=".55"))
    for x in xs:
        add.append(el("circle", cx=f1(x), cy="355.6", r="3.2", fill="var(--jc-umb-rib)"))
    for k, e in enumerate(add):
        umb.insert(i + k, e)
    # tip: a collar and a finial
    j = list(umb).index(tipline)
    umb.remove(tipline)
    for k, e in enumerate([
        el("path", d="M720 150V128", stroke="var(--jc-umb-1f1d1a)", stroke_width="4", stroke_linecap="round"),
        el("rect", x="713", y="143", width="14", height="6", rx="2.5", fill="var(--jc-umb-1f1d1a)"),
        el("path", d="M720 112Q726.5 120 720 128Q713.5 120 720 112Z", fill="var(--jc-umb-1f1d1a)"),
    ]):
        umb.insert(j + k, e)
    # handle: the shaft, a ferrule, and a curved J grip
    j = list(umb).index(handle)
    umb.remove(handle)
    for k, e in enumerate([
        el("path", d="M720 354.8V552", stroke="var(--jc-umb-1f1d1a)", stroke_width="5", stroke_linecap="round"),
        el("rect", x="715.5", y="360", width="9", height="10", rx="2", fill="var(--jc-umb-1f1d1a)"),
        el("path", d="M720 556V580Q720 606 696 606Q682 606 682 592", fill="none", stroke="var(--jc-umb-grip)", stroke_width="10", stroke_linecap="round"),
        el("rect", x="713.5", y="546", width="13", height="10", rx="2", fill="var(--jc-umb-1f1d1a)"),
    ]):
        umb.insert(j + k, e)

# ---- Character pass: each building gets its own facade (added on top; nothing moves) ----
# Jobs: a curtain wall with vertical fins and a louvred crown. Incubator: a grid with a hexagon
# screen near the top. Rihlati: stone cladding, deep punched windows and a mashrabiya band.
# Seerah: banded facade with horizontal louvres. Offices: fins, balconies, a cleaning cradle,
# a water tank. University: clock, frieze, rawshan screens, an arcade, a flag and a roof garden.
# Pale skyline: a stepped crown and a spire. Lit windows: a varied, deliberate pattern.
INK = "#1F1D1A"

def face_group(r, ox, oy):
    for g in r.iter():
        m = SKEW.fullmatch(g.get("transform") or "")
        if tag(g) == "g" and m and abs(float(m.group(1)) - ox) < .05 and abs(float(m.group(2)) - oy) < .05:
            return g
    return None

def put(g, items, at=None):
    """Into a face group: above windows and their trims, below any sign."""
    if at is None:
        at = next((i for i, c in enumerate(g) if tag(c) == "g" and has_text(c)), len(g))
    for k, e in enumerate(items):
        g.insert(at + k, e)

def wins(g):
    return [c for c in g if tag(c) == "rect" and c.get("height") in ("13", "14") and float(c.get("y")) >= 20]

LIT = {  # unlit fill -> (unlit variable, lit fill, lit variable)
    "#4A463F": ("var(--jc-win-k)", "#D8C9AE", "var(--jc-lit-k)"),
    "#5A554D": ("var(--jc-win-k2)", "#D8C9AE", "var(--jc-lit-k)"),
    "#EDE4D4": (None, "#F5F2EC", "var(--jc-lit-s)"),
    "#B3AEA4": (None, "#ECE6DA", "var(--jc-lit-g)"),
    "#C2BDB3": (None, "#ECE6DA", "var(--jc-lit-g)"),
}

def relight(r):
    """Replace the board's every-other-row lit column with a varied pattern: a few whole floors
    lit late, scattered single offices, and runs of two. Seeded, so the city is the same every build."""
    for g in list(r.iter()):
        m = SKEW.fullmatch(g.get("transform") or "")
        if tag(g) != "g" or not m:
            continue
        ws = wins(g)
        if len(ws) < 6:
            continue
        fills = {}
        for w in ws:
            fills[w.get("fill")] = fills.get(w.get("fill"), 0) + 1
        base = max(fills, key=fills.get)
        if base not in LIT:
            continue
        unlit_v, lit_hex, lit_v = LIT[base]
        rnd = random.Random(f"{m.group(1)},{m.group(2)}")
        rows = {}
        for w in ws:
            rows.setdefault(float(w.get("y")), []).append(w)
        for y in sorted(rows):
            row = sorted(rows[y], key=lambda w: float(w.get("x")))
            p = rnd.random()
            if p < .09:
                lit = set(range(len(row)))
            elif p < .3:
                lit = {rnd.randrange(len(row))}
            elif p < .42:
                s = rnd.randrange(len(row) - 1)
                lit = {s, s + 1}
            else:
                lit = set()
            for i, w in enumerate(row):
                if i in lit:
                    w.set("fill", lit_v)
                elif unlit_v:
                    w.set("fill", unlit_v)
                else:
                    w.set("fill", base)

def defs(r):
    d = el("defs")
    # honeycomb (pointy hexagons, 8 wide), a mashrabiya lattice, a frieze of lozenges, ashlar joints
    for pid, scale, stroke, sw in (("jc-hex", 1, "var(--jc-fin)", 1.1), ("jc-hex-s", .55, "var(--jc-fin)", 1.6)):
        p = el("pattern", id=pid, width="8", height="13.86", patternUnits="userSpaceOnUse", patternTransform=f"scale({scale})")
        p.append(el("path", d="M4 0L8 2.31V6.93L4 9.24L0 6.93V2.31ZM4 9.24V13.86", fill="none", stroke=stroke, stroke_width=sw))
        d.append(p)
    for pid, stroke in (("jc-mash", "#C2BDB3"), ("jc-mash-u", "#E6DBC7")):
        p = el("pattern", id=pid, width="5", height="5", patternUnits="userSpaceOnUse")
        p.append(el("path", d="M0 2.5L2.5 0L5 2.5L2.5 5Z", fill="none", stroke=stroke, stroke_width=".8"))
        p.append(el("rect", x="2", y="2", width="1", height="1", fill=stroke))
        d.append(p)
    p = el("pattern", id="jc-frieze", width="9", height="8", patternUnits="userSpaceOnUse")
    p.append(el("path", d="M4.5 1L8 4L4.5 7L1 4Z", fill="#A8977A"))
    d.append(p)
    p = el("pattern", id="jc-stone", width="22", height="14", patternUnits="userSpaceOnUse")
    p.append(el("path", d="M0 .5H22M0 7.5H22M5.5 .5V7.5M16.5 7.5V14.5", fill="none", stroke=INK, stroke_width=".7"))
    d.append(p)
    r.insert(0, d)

def ridge(ax, ay, x):
    return ay + abs(x - ax) * K

def before(r, poly_pts):
    """Parent and index of a building's first polygon: things placed there hide their foot behind the faces."""
    par = parents(r)
    p = next(e for e in r.iter() if tag(e) == "polygon" and (e.get("points") or "").startswith(poly_pts))
    pp = par[p]
    return pp, list(pp).index(p)

def insert_at(r, poly_pts, items):
    pp, i = before(r, poly_pts)
    for k, e in enumerate(items):
        pp.insert(i + k, e)

def fins(xs, top, colour, hi=True, w=2.4, bottom=1000):
    out = [el("path", d="".join(f"M{f1(x)} {top}V{bottom}" for x in xs), stroke=colour, stroke_width=w)]
    if hi:
        out.append(el("path", d="".join(f"M{f1(x - w / 2 + .4)} {top}V{bottom}" for x in xs), stroke="var(--jc-hi)", stroke_width=".7", opacity=".22"))
    return out

def character(r):
    defs(r)
    # Jobs: fins between the columns and at the corners, a louvred crown above the top floor.
    for ox, oy, face, fin in ((195, 252.0, "#3A3631", "var(--jc-fin)"), (295, 210, "#1F1D1A", "#3A3631")):
        g = face_group(r, ox, oy)
        put(g, fins((1.6, 33.35, 66.7, 98.4), 22, fin))
        put(g, [
            el("rect", x="0", y="3.5", width="100", height="17", fill="#0B0A09", opacity=".55"),
            el("path", d="".join(f"M{x} 4V20" for x in range(3, 100, 4)), stroke=fin, stroke_width="1.6"),
            el("rect", x="0", y="20.5", width="100", height="2.4", fill="var(--jc-hi)", opacity=".28"),
        ])
    # Incubator: a fine grid (thin pilasters, a heavier slab every sixth floor) and a hexagon screen at the top.
    for ox, oy, left in ((385, 342.0, True), (485, 300, False)):
        g = face_group(r, ox, oy)
        put(g, fins((33.35, 66.7), 22, "var(--jc-fin)", hi=False, w=1.2))
        start = 30 if left else 160
        slabs = "".join(f"M0 {f1(y - 7)}h100v3.2h-100z" for y in range(start + 28 * 5, 1000, 28 * 6))
        put(g, [el("path", d=slabs, fill="var(--jc-fin)")])
        put(g, [el("rect", x="0", y="3.5", width="100", height="18", fill="#0B0A09"),
                el("rect", x="0", y="3.5", width="100", height="18", fill="url(#jc-hex-s)"),
                el("rect", x="0", y="21.5", width="100", height="2", fill="var(--jc-hi)", opacity=".25")])
        if left:  # the top two floors behind a deep honeycomb screen
            for w in [w for w in wins(g) if float(w.get("y")) < 80]:
                g.remove(w)
            put(g, [el("rect", x="4", y="26", width="92", height="52", fill="#0B0A09"),
                    el("rect", x="4", y="26", width="92", height="52", fill="url(#jc-hex)"),
                    el("path", d="M4 26h92", stroke="#0B0A09", stroke_width="3"),
                    el("path", d="M4 78.5h92", stroke="var(--jc-hi)", stroke_width="1.2", opacity=".3")])
    # Rihlati: ashlar joints under the windows, deep reveals, a mashrabiya band.
    for ox, oy in ((581, 485.28), (665, 450)):
        g = face_group(r, ox, oy)
        g.insert(0, el("rect", x="0", y="22", width="84", height="900", fill="url(#jc-stone)", opacity=".07"))
        ws = wins(g)
        rev = "".join(f"M{f1(float(w.get('x')))} {f1(float(w.get('y')))}h2.2v{w.get('height')}h-2.2z" for w in ws)
        frame = "".join(f"M{f1(float(w.get('x')) - 1.6)} {f1(float(w.get('y')) - 1.6)}h{f1(float(w.get('width')) + 3.2)}v{f1(float(w.get('height')) + 3.2)}h-{f1(float(w.get('width')) + 3.2)}z" for w in ws)
        put(g, [el("path", d=frame, fill="none", stroke="var(--jc-hi)", stroke_width=".9", opacity=".3"),
                el("path", d=rev, fill=INK, opacity=".2")])
        put(g, [el("rect", x="3", y=str(MASH[0]), width="78", height=str(MASH[1] - MASH[0]), fill="#5E5A52", opacity=".75"),
                el("rect", x="3", y=str(MASH[0]), width="78", height=str(MASH[1] - MASH[0]), fill="url(#jc-mash)", opacity=".8"),
                el("path", d=f"M1.5 {MASH[0] - 1}h81M1.5 {MASH[1] + 1}h81", stroke="var(--jc-hi)", stroke_width="1.6", opacity=".5"),
                el("path", d=f"M29 {MASH[0]}V{MASH[1]}M55 {MASH[0]}V{MASH[1]}", stroke="#A29D93", stroke_width="2")])
    # Seerah: a continuous sunshade fin over every floor and two louvre slats across each window.
    for ox, oy, start in ((31, 505.28, 30), (115, 470, 160)):
        g = face_group(r, ox, oy)
        ys = sorted({float(w.get("y")) for w in wins(g)})
        bands = "".join(f"M0 {f1(y - 3.6)}h84v2.2h-84z" for y in ys)
        shade = "".join(f"M0 {f1(y - 1.4)}h84v1.6h-84z" for y in ys)
        slats = "".join(f"M{x} {f1(y + 4.6)}h12.3M{x} {f1(y + 9.2)}h12.3" for y in ys for x in (7.8, 35.8, 63.8))
        put(g, [el("path", d=shade, fill=INK, opacity=".08"),
                el("path", d=bands, fill="var(--jc-hi)", opacity=".7"),
                el("path", d=slats, stroke="#A8977A", stroke_width="1", opacity=".6")])
    # Office west (dark): fins and a cleaning cradle hanging from a roof gantry.
    for ox, oy, fin in ((4, 443.52, "var(--jc-fin2)"), (60, 420, "var(--jc-fin)")):
        g = face_group(r, ox, oy)
        put(g, fins((18.6, 37.3), 22, fin, w=1.4))
    g = face_group(r, 60, 420)
    put(g, [el("path", d="M14 -4V58M30 -4V58", stroke="#8C877D", stroke_width=".6", opacity=".8"),
            el("rect", x="10", y="58", width="24", height="6", fill="#8C877D"),
            el("rect", x="10", y="58", width="24", height="1.4", fill="var(--jc-hi)", opacity=".5")])
    insert_at(r, "60,420 4,", [
        el("path", d=f"M72 {f1(ridge(60, 420, 72) + 4)}V{f1(ridge(60, 420, 72) - 12)}L95 {f1(ridge(60, 420, 95) - 12)}", fill="none", stroke="#8C877D", stroke_width="1.8", stroke_linejoin="round"),
        el("rect", x="68", y=f1(ridge(60, 420, 72) - 4), width="8", height="6", fill="#5E5A52"),
    ])
    # Office in the middle (sand): balconies on every floor of the near face.
    g = face_group(r, 470, 581.0)
    ys = sorted({float(w.get("y")) for w in wins(g)})
    slab = "".join(f"M0 {f1(y + 14)}h50v2.4h-50z" for y in ys)
    rail = "".join(f"M0 {f1(y + 9)}h50v5h-50z" for y in ys)
    posts = "".join(f"M{x} {f1(y + 9)}v5" for y in ys for x in (0.6, 17, 33.5, 49.4))
    put(g, [el("path", d=rail, fill="var(--jc-hi)", opacity=".35"),
            el("path", d=posts, stroke="#8C877D", stroke_width=".8"),
            el("path", d="".join(f"M0 {f1(y + 9)}h50" for y in ys), stroke="#8C877D", stroke_width=".9"),
            el("path", d=slab, fill="var(--jc-hi)", opacity=".85"),
            el("path", d="".join(f"M0 {f1(y + 16.4)}h50v1.4h-50z" for y in ys), fill=INK, opacity=".12")])
    # Office south-west (grey): a water tank on legs.
    tx, ty = 74, ridge(60, 730, 74)
    insert_at(r, "60,730 14,", [
        el("path", d=f"M{tx - 6} {f1(ty)}V{f1(ty - 8)}M{tx + 6} {f1(ty + 4)}V{f1(ty - 6)}", stroke="#5E5A52", stroke_width="1.4"),
        el("rect", x=f1(tx - 8), y=f1(ty - 22), width="16", height="15", fill="#8C877D"),
        el("rect", x=f1(tx), y=f1(ty - 22), width="8", height="15", fill="#5E5A52"),
        el("ellipse", cx=f1(tx), cy=f1(ty - 22), rx="8", ry="3", fill="#C2BDB3"),
        el("path", d=f"M{tx - 8} {f1(ty - 15)}h16", stroke="var(--jc-hi)", stroke_width=".8", opacity=".4"),
    ])
    # Small dark office: a sunshade over each window. Small sand office: vertical fins and a recessed top floor.
    for ox, oy in ((678, 835.64), (720, 818)):
        g = face_group(r, ox, oy)
        put(g, [el("path", d="".join(f"M{f1(float(w.get('x')) - 1.5)} {f1(float(w.get('y')) - 2.5)}h{f1(float(w.get('width')) + 3)}v1.8h-{f1(float(w.get('width')) + 3)}z" for w in wins(g)), fill="#8C877D")])
    for ox, oy in ((912, 826.16), (960, 806)):
        g = face_group(r, ox, oy)
        put(g, fins((16.5, 32.5), 22, "#CFC0A3", w=1.6))
        put(g, [el("rect", x="0", y="4", width="48", height="14", fill=INK, opacity=".1"),
                el("path", d="M2 4V18M14 4V18M26 4V18M38 4V18", stroke="#CFC0A3", stroke_width="1.2")])
    university(r)
    skyline(r)
    birds(r)

def arch(x, w, top, bottom):
    s = top + w * .55
    return f"M{f1(x)} {f1(bottom)}V{f1(s)}Q{f1(x)} {f1(top + 2)} {f1(x + w / 2)} {f1(top)}Q{f1(x + w)} {f1(top + 2)} {f1(x + w)} {f1(s)}V{f1(bottom)}Z"

MASH = (192, 244)  # Rihlati's screened floors, in face units

def rihlati_pre(r):
    for ox, oy in ((581, 485.28), (665, 450)):
        g = face_group(r, ox, oy)
        for w in wins(g):
            y = float(w.get("y"))
            if y + 14 > MASH[0] - 3 and y < MASH[1] + 3:
                g.remove(w)

def university_pre(r):
    """Before the trims: clear the windows the clock and the arcade take."""
    near, far = face_group(r, 1105, 654.6), face_group(r, 1235, 600)
    for w in wins(near):
        x, y = float(w.get("x")), float(w.get("y"))
        if (x == 55.5 and y < 60) or y >= 214:
            near.remove(w)
    for w in wins(far):
        if float(w.get("y")) >= 228:
            far.remove(w)

def university(r):
    near, far = face_group(r, 1105, 654.6), face_group(r, 1235, 600)
    # a frieze under the cornice, both faces
    for g in (near, far):
        put(g, [el("rect", x="0", y="13", width="130", height="8", fill="url(#jc-frieze)", opacity=".8"),
                el("path", d="M0 21.5h130", stroke="#A8977A", stroke_width="1", opacity=".6")])
    # the clock on the near face
    put(near, [
        el("circle", cx="65", cy="44", r="14.5", fill="#A8977A"),
        el("circle", cx="65", cy="44", r="12", fill="#EDE4D4"),
        el("path", d="M65 34v2.6M65 51.4v2.6M55 44h2.6M72.4 44h2.6", stroke=INK, stroke_width="1.4"),
        el("path", d="M65 44V37M65 44l5 3", stroke=INK, stroke_width="1.8", stroke_linecap="round"),
        el("circle", cx="65", cy="44", r="1.4", fill=INK),
    ])
    # rawshan: a screened bay window over the middle column of the far face
    ws = [w for w in wins(far) if w.get("x") == "55.5" and float(w.get("y")) < 200]
    if ws:
        y0 = min(float(w.get("y")) for w in ws) - 5
        y1 = max(float(w.get("y")) for w in ws) + 18
        put(far, [el("rect", x="50", y=f1(y0), width="30", height=f1(y1 - y0), fill="#A8977A"),
                  el("rect", x="52.5", y=f1(y0 + 3), width="25", height=f1(y1 - y0 - 6), fill="#8C7A5C"),
                  el("rect", x="52.5", y=f1(y0 + 3), width="25", height=f1(y1 - y0 - 6), fill="url(#jc-mash-u)"),
                  el("path", d="".join(f"M50 {f1(float(w.get('y')) - 4.5)}h30" for w in ws[1:]), stroke="#A8977A", stroke_width="2.4"),
                  el("rect", x="48", y=f1(y0 - 3), width="34", height="3", fill="var(--jc-hi)", opacity=".6"),
                  el("rect", x="48", y=f1(y1), width="34", height="3", fill="#A8977A")])
    # the arcade along the base (the door keeps its place in the middle of the near face)
    a = [arch(4, 24, 218, 420), arch(102, 24, 218, 420)]
    put(near, [el("path", d="".join(a), fill="#BCAC8E"),
               el("path", d="".join(arch(x + 3, 18, 224, 420) for x in (4, 102)), fill="#A8977A"),
               el("path", d="M0 214.5h32M98 214.5h32", stroke="#A8977A", stroke_width="2.4")])
    a = [arch(5 + i * 25, 20, 236, 420) for i in range(5)]
    put(far, [el("path", d="".join(a), fill="#BCAC8E"),
              el("path", d="".join(arch(7.5 + i * 25, 15, 242, 420) for i in range(5)), fill="#A8977A"),
              el("path", d="M0 231h130", stroke="#A8977A", stroke_width="2.4"),
              el("path", d="M0 228.5h130", stroke="var(--jc-hi)", stroke_width="1.2", opacity=".5")])
    # a flag on the roof
    fx = 1150
    fy = ridge(1235, 600, fx)
    insert_at(r, "1235,600 1105,", [
        el("path", d=f"M{fx} {f1(fy + 4)}V{f1(fy - 46)}", stroke="#5E5A52", stroke_width="1.8", stroke_linecap="round"),
        el("circle", cx=str(fx), cy=f1(fy - 47), r="1.8", fill="#5E5A52"),
        el("path", d=f"M{fx + 1} {f1(fy - 45)}Q{fx + 8} {f1(fy - 48)} {fx + 14} {f1(fy - 45)}T{fx + 27} {f1(fy - 45)}V{f1(fy - 30)}Q{fx + 20} {f1(fy - 33)} {fx + 14} {f1(fy - 30)}T{fx + 1} {f1(fy - 30)}Z", fill="#467352"),
        el("path", d=f"M{fx + 7} {f1(fy - 35.6)}Q{fx + 14} {f1(fy - 36.6)} {fx + 21} {f1(fy - 35.4)}", fill="none", stroke="#E6DBC7", stroke_width="1", opacity=".9"),
    ])
    # the low wing: ribbon windows and a roof garden with two date palms
    for ox, oy, side in ((1310, 683.6, -1), (1390, 650, 1)):
        g = el("g", transform=f"translate({ox} {oy}) skewY({'-' if side < 0 else ''}22.78)")
        for y in range(26, 300, 30):
            g.append(el("rect", x="6", y=str(y), width="68", height="11", fill="#E3D6BE"))
        g.append(el("path", d="".join(f"M{x} 26V300" for x in range(14, 74, 10)), stroke="#EDE4D4" if side < 0 else "#E6DBC7", stroke_width="1.6"))
        g.append(el("path", d="".join(f"M4 {y + 12.5}h72" for y in range(26, 300, 30)), stroke="var(--jc-hi)", stroke_width="1.2", opacity=".7"))
        pp, i = before(r, "1390,650 1310,")
        pp.insert(i + 2, g)
    hedge = f"M1314 {f1(ridge(1390, 650, 1314) - 2)}L1390 648L1466 {f1(ridge(1390, 650, 1466) - 2)}"
    items = [el("path", d=hedge, fill="none", stroke="#5B8A66", stroke_width="5", stroke_linejoin="round", opacity=".8")]
    for px, h in ((1352, 26), (1428, 20)):
        py = ridge(1390, 650, px) - 2
        tx, ty = px + 2, py - h
        items.append(el("path", d=f"M{px} {f1(py)}Q{px - 1} {f1(py - h / 2)} {tx} {f1(ty)}", fill="none", stroke="#8C7A5C", stroke_width="2.4", stroke_linecap="round"))
        fr = "".join(f"M{tx} {f1(ty)}Q{f1(tx + dx * .5)} {f1(ty - 6)} {f1(tx + dx)} {f1(ty + dy)}" for dx, dy in ((-12, 5), (-8, 9), (12, 5), (8, 9), (-5, -4), (5, -4)))
        items.append(el("path", d=fr, fill="none", stroke="#467352", stroke_width="2.2", stroke_linecap="round"))
    insert_at(r, "1390,650 1310,", items)

def skyline(r):
    """Faint crowns on three pale towers: stepped, a spire, and a fin crown."""
    def block(cx, top, hw, h):
        return [el("polygon", points=f"{f1(cx)},{f1(top)} {f1(cx - hw)},{f1(top + hw * K)} {f1(cx - hw)},{f1(top + hw * K + h)} {f1(cx)},{f1(top + h)}", fill="#E4DCCD"),
                el("polygon", points=f"{f1(cx)},{f1(top)} {f1(cx + hw)},{f1(top + hw * K)} {f1(cx + hw)},{f1(top + hw * K + h)} {f1(cx)},{f1(top + h)}", fill="#DDD3C1")]
    # stepped (400,180, half-width 64)
    insert_at(r, "400,180 336,", block(400, 162, 40, 30) + block(400, 148, 20, 20))
    # spire (590,260, half-width 72)
    insert_at(r, "590,260 518,", block(590, 246, 30, 20) + [
        el("polygon", points="590,196 587,240 590,246 593,240", fill="#DDD3C1"),
        el("polygon", points="590,196 587,240 590,246", fill="#E4DCCD")])
    # fin crown (210,330, half-width 70)
    pp, i = before(r, "210,330 140,")
    j = i + 2
    d = "".join(f"M{x} {f1(ridge(210, 330, x) + 2)}V{f1(ridge(210, 330, x) - 9)}" for x in range(146, 276, 8))
    pp.insert(j, el("path", d=d, stroke="#DDD3C1", stroke_width="2"))

def birds(r):
    cl = next(g for g in r.iter() if (g.get("class") or "") == "clouds")
    d = "M0 0Q3.2 -3.6 6.4 0Q9.6 -3.6 12.8 0"
    g = el("g", **{"aria-hidden": "true"})
    for x, y, s in ((640, 128, 1), (662, 116, .8), (676, 132, .7)):
        g.append(el("path", transform=f"translate({x} {y}) scale({s})", d=d, fill="none", stroke="#8C877D", stroke_width="1.6", stroke_linecap="round", stroke_linejoin="round"))
    cl.append(g)


def detail(r):
    tops = []
    for p in [e for e in r.iter() if tag(e) == "polygon" and (e.get("points") or "").count(",1100") == 2]:
        a, b = pts(p.get("points"))[:2]
        if b[0] > a[0] and p.get("fill") not in PALE and p.get("fill") != "#EDE4D4" and p.get("fill") != "#E6DBC7":
            tops.append((a[0], a[1], b[0] - a[0]))
    relight(r)
    university_pre(r)
    rihlati_pre(r)
    detail_university(r)  # first: it takes out the windows behind the entrance
    detail_buildings(r)
    detail_people(r)
    detail_bridge(r)
    detail_rain(r)
    detail_splashes(r, tops)
    detail_umbrella(r)
    character(r)

detail(root)

PAD = 180
SIDE_TOWERS = [(-120, 300, 70), (-40, 520, 56), (1530, 420, 70), (1610, 560, 60)]

def build(lang):
    r = ET.fromstring(ET.tostring(root))
    for k in ("width", "height", "style"):
        r.attrib.pop(k, None)
    # Wider than the board (1440): pale towers continue the skyline on both sides, so a
    # screen-high hero can show the whole city on wide screens; narrower boxes crop the sides back.
    r.set("viewBox", f"{-PAD} 0 {1440 + 2 * PAD} 900")
    r.set("preserveAspectRatio", "xMidYMax slice")
    for e in r.iter():
        if tag(e) == "rect" and e.get("width") == "1440" and e.get("height") == "900":
            e.set("x", str(-PAD)); e.set("width", str(1440 + 2 * PAD))
            break
    towers = next(g for g in r.iter() if (g.get("class") or "") == "towers")
    for i, (cx, top, hw) in enumerate(SIDE_TOWERS):
        for j, (side, fill) in enumerate(((-1, "var(--jc-e4dccd)"), (1, "var(--jc-ddd3c1)"))):
            pts = f"{cx},{top} {cx + side * hw},{top + hw * 0.42:.1f} {cx + side * hw},1100 {cx},1100"
            towers.insert(2 * i + j, ET.Element(f"{{{NS}}}polygon", {"points": pts, "fill": fill}))
    # The clouds are buttons (keyboard and screen readers reach them); only the drawing around them is hidden.
    r.attrib.pop("aria-hidden", None)
    r.set("role", "group")
    r.set("aria-label", "مدينة وظائف موك هب: اضغط سحابة لتمطر" if lang == "ar" else "The MockHub Jobs city: press a cloud to make it rain")
    for e in r.iter():
        for a in ("fill", "stroke", "style", "stop-color"):
            if a in e.attrib:
                e.set(a, colour(e.get(a)))
        if tag(e) == "text":
            e.set("font-family", "var(--font-plex-arabic), var(--font-plex), sans-serif")
            if lang in WORDS and e.text and e.text.strip() in WORDS[lang]:
                e.text = WORDS[lang][e.text.strip()]
                if len(e.text) > 10:
                    e.set("font-size", "12.5")
        if e.get("aria-label") and lang in WORDS:
            e.set("aria-label", WORDS[lang].get(e.get("aria-label"), e.get("aria-label")))
        if "cloud" in (e.get("class") or "").split():
            e.set("aria-label", "سحابة: اضغط لتمطر" if lang == "ar" else "Cloud: press to make it rain")
    # The umbrella gets its own colours, so dark mode can make it sand (as the hub towers' umbrella).
    for g in r.iter():
        if (g.get("class") or "") == "bigumb":
            for e in g.iter():
                for a in ("fill", "stroke"):
                    v = e.get(a)
                    if v and v.startswith("var(--jc-") and not v.startswith("var(--jc-umb-"):
                        e.set(a, "var(--jc-umb-" + v[9:-1] + ")")
    for g in r.iter():
        if (g.get("class") or "") in ("city", "bigumb") or (tag(g) == "rect" and g.get("width") == str(1440 + 2 * PAD)):
            g.set("aria-hidden", "true")
    mark_signs(r)
    out = ET.tostring(r, encoding="unicode")
    out = re.sub(r">\s+<", "><", out)
    open(OUT.format(lang), "w", encoding="utf8").write(out)
    return len(out)

import os
os.makedirs("public/scenes", exist_ok=True)
for lang in ("ar", "en"):
    print(lang, build(lang))
print("colours:", " ".join(sorted(used)))

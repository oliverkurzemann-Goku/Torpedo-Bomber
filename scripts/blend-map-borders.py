"""Build 337: woods no longer end in a dead straight line at a map tile border.

Both maps are cut from Overture land cover tile by tile (4 km). A wood polygon that covers a whole tile carries no usable
shape (its clearings were lost in the cut, see fetch_overture.py) and was dropped, so its neighbours kept a wood that stops
exactly on the tile border. On the Rhine that was a third of all borders. This step gives every such edge an irregular course:
the wood retreats from the border in some places and reaches across it in others, never into farmland, water or an airfield.
The true edge is unknown; this one is invented, like the spacing of the trees.

    python3 scripts/blend-map-borders.py --report     measure only
    python3 scripts/blend-map-borders.py              rewrite terrain-system/real/data/osm/*.json and okinawa/data.js once
"""
import glob, json, math, os, re, sys
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
from shapely.validation import make_valid

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S = 4000.0
MARK = 'woodBorders'


def hash2(x, z, salt):
    v = math.sin(x * 12.9898 + z * 78.233 + salt * 37.719) * 43758.5453
    return v - math.floor(v)


def noise1(t, salt):
    i = math.floor(t); f = t - i; f = f * f * (3 - 2 * f)
    return hash2(i, salt, 3) * (1 - f) + hash2(i + 1, salt, 3) * f


def polys(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']


def area_of(rings):
    out = []
    for r in rings:
        if len(r) < 4: continue
        p = Polygon(r)
        out += polys(p if p.is_valid else make_valid(p))
    return unary_union(out) if out else Polygon()


def edge_runs(a, b, axis):
    """Stretches of the border where wood stands on A's side only (+1) or on B's side only (-1)."""
    line = (lambda d: LineString([(d, 0), (d, S)])) if axis == 'x' else (lambda d: LineString([(0, d), (S, d)]))
    k = 1 if axis == 'x' else 0
    def spans(g, d):
        hit = g.intersection(line(d))
        out = []
        for h in ([hit] if hit.geom_type == 'LineString' else getattr(hit, 'geoms', [])):
            if h.geom_type == 'LineString' and not h.is_empty:
                c = sorted(p[k] for p in h.coords); out.append((c[0], c[-1]))
        return LineSet(out)
    wa, wb = spans(a, S - 1.5), spans(b, 1.5)
    return [(s, e, 1) for s, e in wa.minus(wb)] + [(s, e, -1) for s, e in wb.minus(wa)]


class LineSet:
    def __init__(self, spans):
        spans = sorted(spans); self.s = []
        for a, b in spans:
            if self.s and a <= self.s[-1][1] + .01: self.s[-1] = (self.s[-1][0], max(b, self.s[-1][1]))
            else: self.s.append((a, b))

    def minus(self, other):
        out = []
        for a, b in self.s:
            for c, d in other.s:
                if d <= a or c >= b: continue
                if c > a: out.append((a, c))
                a = max(a, d)
                if a >= b: break
            if a < b: out.append((a, b))
        return out


def strips(s, e, seed):
    """Course of the new edge along [s, e]: offsets across the border, positive = the wood reaches into the other tile."""
    L = e - s; amp = min(560, 40 + L * .30); n = max(6, int(L / 22)); pts = []
    for i in range(n + 1):
        t = s + L * i / n; ends = min(1, min(t - s, e - t) / min(260, L * .45))
        v = (noise1(t / 610, seed) - .5) * 1.5 + (noise1(t / 230, seed + 1) - .5) * .8 + (noise1(t / 75, seed + 2) - .5) * .32
        pts.append((t, max(-1, min(1, v)) * amp * math.sqrt(max(0, ends))))
    return pts


def blend(tiles, woods, keep_out, report):
    """tiles: {(x, z): dict of ring lists}. Returns metres of straight edge before."""
    shape = {k: area_of(t.get(woods) or []) for k, t in tiles.items()}
    cut = {k: [] for k in tiles}; add = {k: [] for k in tiles}; total = 0
    for (x, z), t in tiles.items():
        for axis, key in (('x', (x + 1, z)), ('z', (x, z + 1))):
            if key not in tiles: continue
            for s, e, side in edge_runs(shape[(x, z)], shape[key], axis):
                if e - s < 30: continue
                total += e - s
                if report: continue
                own, other = ((x, z), key) if side > 0 else (key, (x, z))
                pts = strips(s, e, hash2(x * 2 + (axis == 'z'), z, s) * 900)
                own_edge, other_edge = (S, 0) if side > 0 else (0, S)
                sign = 1 if side > 0 else -1
                for into, target, edge in ((False, cut[own], own_edge), (True, add[other], other_edge)):
                    course = [(edge + sign * max(0, d), c) if into else (edge + sign * min(0, d), c) for c, d in pts]
                    out = edge - sign * 3 if into else edge + sign * 3
                    ring = [(out, s)] + course + [(out, e)]
                    p = Polygon(ring if axis == 'x' else [(b, a) for a, b in ring])
                    if not p.is_valid: p = make_valid(p)
                    target += polys(p)
    if report: return total
    tile_box = box(0, 0, S, S); r3 = lambda c: [round(c[0], 1), round(c[1], 1)]
    for k, t in tiles.items():
        if cut[k]:
            gone = unary_union(cut[k]); rings = []
            for ring in t.get(woods) or []:
                g = area_of([ring])
                if g.is_empty or not g.intersects(gone): rings.append(ring); continue
                rings += [[r3(c) for c in p.exterior.coords] for p in polys(g.difference(gone)) if p.area > 300]
            t[woods] = rings
        if add[k]:
            no = unary_union([area_of(t.get(n) or []) for n in keep_out])
            new = unary_union(add[k]).intersection(tile_box).difference(no.buffer(6))
            t[woods] = (t.get(woods) or []) + [[r3(c) for c in p.exterior.coords] for p in polys(new) if p.area > 900]
    return total


def main():
    report = '--report' in sys.argv
    files = sorted(glob.glob(os.path.join(ROOT, 'terrain-system/real/data/osm/*_*.json')))
    rhine = {tuple(map(int, os.path.basename(f)[:-5].split('_'))): json.load(open(f)) for f in files}
    done = any(MARK in t for t in rhine.values())
    if done and not report: sys.exit('Already blended; restore the files from git first.')
    print('Rhine: %.1f km of wood edge on tile borders' % (blend(rhine, 'forests', ['farmland', 'lakes', 'airfields'], report) / 1000))
    path = os.path.join(ROOT, 'okinawa/data.js'); text = open(path).read(); at = text.index('={') + 1; end = text.rindex('}') + 1
    oki = json.loads(text[at:end]); tiles = {(t['x'], t['z']): t for t in oki['tiles']}
    print('Okinawa: %.1f km' % (blend(tiles, 'forest' if 'forest' in oki['tiles'][0] else 'forests', ['fields', 'farmland', 'water', 'lakes'], report) / 1000))
    if report: return
    for (x, z), t in rhine.items():
        t[MARK] = 337
        json.dump(t, open(os.path.join(ROOT, 'terrain-system/real/data/osm/%d_%d.json' % (x, z)), 'w'), separators=(',', ':'))
    open(path, 'w').write(text[:at] + json.dumps(oki, separators=(',', ':')) + text[end:])


if __name__ == '__main__': main()

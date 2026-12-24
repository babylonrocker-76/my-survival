"""Rifugi e bivacchi reali della Lombardia, da OpenStreetMap (ODbL), per la guida del gioco.

Uso: python3 tools/build_rifugi.py   (scrive web/js/rifugi_dati.js; serve la rete, ma solo qui: il gioco usa il file già pronto)
Prende tourism=alpine_hut (rifugi, capanne, baite) e tourism=wilderness_hut (bivacchi e ricoveri), più il confine della regione.
"""
import json, math, os, re, urllib.parse, urllib.request

API = os.environ.get('OVERPASS', 'https://overpass.openstreetmap.fr/api/interpreter')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'js', 'rifugi_dati.js')
AREA = 'area["ISO3166-2"="IT-25"]->.a;'


def ask(q):
    with urllib.request.urlopen(API, urllib.parse.urlencode({'data': '[out:json][timeout:55];' + q}).encode(), timeout=60) as r:
        return json.load(r)['elements']


def dist(a, b):  # metri
    return math.hypot((a[1] - b[1]) * 111320 * math.cos(math.radians(a[0])), (a[0] - b[0]) * 110570)


def clean(n):
    n = re.sub(r'\s*\(?\bm\.?\s?\d{3,4}\)?$', '', n.replace('"', '').strip()).strip()  # «Baita Nembrini m.1771»
    return n[:1].upper() + n[1:]


def beds(t):
    for k in ('beds', 'capacity'):
        m = re.match(r'\d+', t.get(k, ''))
        if m and 0 < int(m[0]) < 300: return int(m[0])
    return 0


def huts():
    out = []
    els = ask(AREA + 'nwr["tourism"~"^(alpine_hut|wilderness_hut)$"](area.a);out center tags;')
    # prima chi ha la sagoma dell'edificio: tra due voci doppie resta quella col punto più preciso
    for e in sorted(els, key=lambda e: (e['type'] == 'node', e['id'])):
        t, c = e['tags'], e.get('center', e)
        if not t.get('name') or 'yes' in (t.get('ruins'), t.get('disused'), t.get('abandoned')): continue
        p, n = (round(c['lat'], 5), round(c['lon'], 5)), clean(t['name'])
        if any(dist(p, (h[1], h[2])) < (400 if h[0].lower() == n.lower() else 45) for h in out): continue
        biv = t['tourism'] == 'wilderness_hut'
        shut = t.get('locked') == 'yes' or t.get('access') in ('private', 'no', 'permit')
        ele = re.match(r'\d+', re.sub(r'[.,](?=\d{3}\b)', '', t.get('ele', '')))
        f = 'x' if shut else 'a' if biv or t.get('locked') == 'no' or t.get('opening_hours') == '24/7' or t.get('winter_room') == 'yes' else ''
        if t.get('fireplace', 'no') != 'no' or t.get('stove', 'no') != 'no' or t.get('heating', 'no') != 'no': f += 'c'
        if t.get('drinking_water') == 'yes': f += 'q'
        out.append([n, p[0], p[1], int(ele[0]) if ele else 0, 'b' if biv else 'r', beds(t), f])
    return sorted(out, key=lambda h: (h[0].lower(), h[1]))


def simplify(p, tol):  # Douglas-Peucker
    keep, todo = {0, len(p) - 1}, [(0, len(p) - 1)]
    while todo:
        a, b = todo.pop()
        (x0, y0), (x1, y1) = p[a], p[b]; l = math.hypot(x1 - x0, y1 - y0); best, bi = 0, None
        for i in range(a + 1, b):
            x, y = p[i]; d = abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / l if l else math.hypot(x - x0, y - y0)
            if d > best: best, bi = d, i
        if best > tol: keep.add(bi); todo += [(a, bi), (bi, b)]
    return [p[i] for i in sorted(keep)]


def border():
    rel = ask('rel["ISO3166-2"="IT-25"]["boundary"="administrative"];out geom;')[0]
    ways = [[(g['lat'], g['lon']) for g in m['geometry']] for m in rel['members'] if m['type'] == 'way' and m['role'] == 'outer']
    best = []
    while ways:
        ring = ways.pop()
        while ring[0] != ring[-1]:
            i = next((i for i, w in enumerate(ways) if ring[-1] in (w[0], w[-1])), None)
            if i is None: break
            w = ways.pop(i); ring += (w if w[0] == ring[-1] else w[::-1])[1:]
        if len(ring) > len(best): best = ring
    return [[round(a, 3), round(b, 3)] for a, b in simplify(best, 0.006)]


if __name__ == '__main__':
    H, B = huts(), border()
    row = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('// Generato da tools/build_rifugi.py: non modificare a mano. Dati © OpenStreetMap contributors, ODbL.\n'
                '// [nome, lat, lon, quota (0: ignota), r rifugio | b bivacco, posti letto (0: ignoti), a sempre aperto · x chiuso a chiave · c camino o stufa · q acqua]\n')
        f.write('export const DATI = [\n' + ''.join('  ' + row(h) + ',\n' for h in H) + '];\n')
        f.write('// il confine della Lombardia, semplificato: [lat, lon]\nexport const CONFINE = ' + row(B) + ';\n')
    print(len(H), 'rifugi e bivacchi,', len(B), 'punti di confine')

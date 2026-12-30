"""I paesi veri del Nord Italia (e dei bordi della mappa), da OpenStreetMap (ODbL), per i nomi sulle mappe del gioco.

Uso: python3 tools/build_paesi.py   (scrive web/js/paesi_dati.js; serve la rete, ma solo qui: il gioco usa il file già pronto)
Prende place=city|town|village; un villaggio che dà il nome al suo comune conta più di una frazione.
"""
import json, math, os, re, urllib.parse, urllib.request

API = os.environ.get('OVERPASS', 'https://overpass.openstreetmap.fr/api/interpreter')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'js', 'paesi_dati.js')
BOX = '(43.6,6.6,47.0,13.9)'  # la mappa principale di server/build_map.py


def ask(q):
    with urllib.request.urlopen(API, urllib.parse.urlencode({'data': '[out:json][timeout:150];' + q}).encode(), timeout=170) as r:
        return json.load(r)['elements']


def dist(a, b):  # km
    return math.hypot((a[1] - b[1]) * 111.32 * math.cos(math.radians(a[0])), (a[0] - b[0]) * 110.57)


def clean(t):  # un nome solo, in italiano dove c'è: «Sulden - Solda» è Solda, «Aosta - Aoste» è Aosta
    n = t['name'].strip()
    if re.search(r' [-–/] |/', n): n = t.get('name:it') or re.split(r' [-–/] |/', n)[0]
    n = re.sub(r'\s+[A-Z]{2}$|\s*\(.*\)$', '', n.strip())  # «Roveredo GR»
    return n.replace('"', '').strip()


def pop(t):
    m = re.match(r'\d+', re.sub(r"[.,' ](?=\d{3}\b)", '', t.get('population', '')))
    return int(m[0]) if m else 0


def paesi():
    P = []
    for e in ask(f'node["place"~"^(city|town|village)$"]["name"]{BOX};out tags center qt;'):
        t, c = e['tags'], e.get('center', e)
        n = clean(t)
        if n and 'yes' not in (t.get('abandoned'), t.get('disused')): P.append([n, c['lat'], c['lon'], {'city': 3, 'town': 2}.get(t['place'], 0), pop(t)])
    per = {}
    for p in P: per.setdefault(p[0].lower(), []).append(p)
    for e in ask(f'rel["boundary"="administrative"]["admin_level"="8"]["name"]{BOX};out tags center;'):
        c = (e['center']['lat'], e['center']['lon'])
        L = [p for p in per.get(clean(e['tags']).lower(), []) if dist(p[1:3], c) < 12]
        if not L: continue
        p = min(L, key=lambda p: (-p[3], dist(p[1:3], c)))
        p[3] = max(p[3], 1); p[4] = max(p[4], pop(e['tags']))
    P.sort(key=lambda p: (-p[3], -p[4], p[0], p[1]))  # prima i più grandi: a parità di spazio il nome è il loro
    out = []
    visti = {}
    for p in P:  # doppioni: stesso nome a meno di 2 km
        if any(dist(p[1:3], q[1:3]) < 2 for q in visti.get(p[0].lower(), [])): continue
        visti.setdefault(p[0].lower(), []).append(p); out.append(p)
    return out


if __name__ == '__main__':
    P = paesi()
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('// Generato da tools/build_paesi.py: non modificare a mano. Dati © OpenStreetMap contributors, ODbL.\n'
                '// Una riga per livello (3 città, 2 cittadine, 1 capoluoghi di comune, 0 frazioni), dal più popoloso: nome|lat|lon in decimillesimi di grado;…\n'
                'export const DATI = {\n')
        for l in (3, 2, 1, 0):
            f.write(f'  {l}: "' + ';'.join(f'{p[0]}|{round(p[1] * 1e4)}|{round(p[2] * 1e4)}' for p in P if p[3] == l) + '",\n')
        f.write('};\n')
    print(*(f'livello {l}: {sum(p[3] == l for p in P)}' for l in (3, 2, 1, 0)), os.path.getsize(OUT), 'byte')

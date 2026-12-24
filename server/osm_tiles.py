"""La mappa di dettaglio reale ovunque: scarica a pezzi (quadrati di 2 km) edifici, strade e sentieri, acque,
uso del suolo e attività dai dati aperti Overture Maps (derivati da OpenStreetMap, ODbL) e li converte nel
formato del gioco (coordinate in metri, 1 casella = 1 m), come tools/build_real.py fa per i dintorni di casa.

Overture pubblica file GeoParquet su S3, ordinati per zona: la prima volta si legge l'indice (il riquadro di ogni
blocco di righe di ogni file, un paio di minuti, poi resta in cache); dopo, per ogni pezzo si scaricano solo i
blocchi che lo toccano. Tutto finisce in <cache>/osm/ e non si scarica più.
Uso da riga di comando, per provare: python3 server/osm_tiles.py <cache> <tx> <ty>
"""
import io, json, math, os, re, sys, threading, time
import urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

TILE = 2000                                   # lato del pezzo, in metri
LAT0, LON0 = 45.6979, 9.3129                  # origine della proiezione (world.js) per il personaggio di Casatenovo
# un altro personaggio ha la sua origine (la sua casa): ogni richiesta la imposta per il suo thread
_tl = threading.local()
def origin(): return getattr(_tl, 'o', (LAT0, LON0))
def _kx(): return 111.32 * math.cos(math.radians(origin()[0])) * 1000
KY = 110.57 * 1000
BASE = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
TYPES = {  # nome: (tema, tipo, colonne)
    'buildings': ('buildings', 'building', ['geometry', 'bbox', 'subtype', 'class', 'names']),
    'segments': ('transportation', 'segment', ['geometry', 'bbox', 'subtype', 'class', 'road_flags', 'rail_flags']),
    'water': ('base', 'water', ['geometry', 'bbox', 'subtype', 'class', 'source_tags']),
    'landuse': ('base', 'land_use', ['geometry', 'bbox', 'subtype', 'class']),
    'places': ('places', 'place', ['geometry', 'bbox', 'names', 'basic_category']),
    'infra': ('base', 'infrastructure', ['geometry', 'bbox', 'subtype', 'class', 'source_tags']),
}
def P(lon, lat): la, lo = origin(); return (round((lon - lo) * _kx(), 1), round((la - lat) * KY, 1))
def LL(x, y): la, lo = origin(); return (lo + x / _kx(), la - y / KY)
_lock = threading.Lock()
_busy = {}


def _get(url, rng=None, timeout=90):
    req = urllib.request.Request(url, headers={'Range': f'bytes={rng[0]}-{rng[1]}'} if rng else {})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception:
            if i == 3: raise
            time.sleep(1.5 * (i + 1))


class _Remote(io.RawIOBase):  # un file su S3 letto a pezzi (HTTP range)
    def __init__(s, url, size): s.url, s.size, s.pos = url, size, 0
    def readable(s): return True
    def seekable(s): return True
    def tell(s): return s.pos
    def seek(s, o, wh=0): s.pos = o if wh == 0 else s.pos + o if wh == 1 else s.size + o; return s.pos
    def readinto(s, b):
        n = min(len(b), s.size - s.pos)
        if n <= 0: return 0
        d = _get(s.url, (s.pos, s.pos + n - 1)); b[:len(d)] = d; s.pos += len(d); return len(d)


def _pf(key, size):
    import pyarrow.parquet as pq
    return pq.ParquetFile(io.BufferedReader(_Remote(BASE + key, size), buffer_size=1 << 20))


def _listing(prefix, delim=False):
    out, tok = [], None
    while True:
        u = BASE + f'?list-type=2&prefix={prefix}' + ('&delimiter=/' if delim else '') + (f'&continuation-token={urllib.parse.quote(tok)}' if tok else '')
        t = _get(u, timeout=60).decode()
        out += re.findall('<Prefix>([^<]*)</Prefix>', t)[1:] if delim else list(zip(re.findall('<Key>([^<]*)</Key>', t), map(int, re.findall('<Size>([^<]*)</Size>', t))))
        m = re.search('<NextContinuationToken>([^<]*)', t)
        if not m: return out
        tok = m.group(1)


_idx, _idx_lock = None, threading.Lock()


def _index(cache):
    """Per ogni tipo: [file, dimensione, [[blocco, xmin, ymin, xmax, ymax], ...]]. Si fa una volta sola."""
    global _idx
    with _idx_lock:
        if _idx is None: _idx = _make_index(cache)
        return _idx


def _make_index(cache):
    p = os.path.join(cache, 'osm', 'index.json')
    if os.path.exists(p) and time.time() - os.path.getmtime(p) < 45 * 86400:  # Overture cancella le versioni vecchie dopo un paio di mesi
        idx = json.load(open(p))
        if all(k in idx for k in TYPES): return idx  # un indice di prima, senza i moli: si rifà
    try:
        return _build_index(p)
    except Exception:
        if os.path.exists(p): return json.load(open(p))  # senza rete: l'indice vecchio, i pezzi già scaricati restano
        raise


def _build_index(p):
    rels = sorted(r for r in _listing('release/', True) if re.match(r'release/\d{4}-\d\d-\d\d', r))
    rel = rels[-1]
    idx = {'release': rel}
    for name, (theme, typ, _) in TYPES.items():
        files = [(k, s) for k, s in _listing(f'{rel}theme={theme}/type={typ}/') if k.endswith('.parquet')]
        def stats(ks):
            md = _pf(*ks).metadata; sch = md.schema; col = {sch.column(i).path: i for i in range(md.num_columns)}; rgs = []
            for r in range(md.num_row_groups):
                rg = md.row_group(r); v = lambda c, f: getattr(rg.column(col[c]).statistics, f)
                rgs.append([r, v('bbox.xmin', 'min'), v('bbox.ymin', 'min'), v('bbox.xmax', 'max'), v('bbox.ymax', 'max')])
            return [ks[0], ks[1], rgs]
        with ThreadPoolExecutor(12) as ex:
            idx[name] = list(ex.map(stats, files))
        print(f'osm: indice {name}: {len(files)} file', flush=True)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(idx, open(p + '.tmp', 'w')); os.replace(p + '.tmp', p)
    return idx


# i blocchi di righe letti da poco: i quadri vicini usano quasi sempre gli stessi (3-5 MB l'uno; edifici e attività, più pesanti, no)
_blocchi, _blocchi_lock, BLOCCHI = {}, threading.Lock(), 24


def _blocco(name, key, size, r):
    k = (key, r)
    with _blocchi_lock:
        e = _blocchi.pop(k, None) or [threading.Lock(), None]; _blocchi[k] = e  # in fondo: usato adesso
        while len(_blocchi) > BLOCCHI: _blocchi.pop(next(iter(_blocchi)))
    with e[0]:  # chi chiede lo stesso blocco aspetta la prima lettura
        if e[1] is None:
            f = _pf(key, size); t = f.read_row_groups([r], columns=[c for c in TYPES[name][2] if c in f.schema_arrow.names])
            bb = t.column('bbox').combine_chunks(); e[1] = (t, [bb.field(c).to_numpy(zero_copy_only=False) for c in ('xmin', 'ymin', 'xmax', 'ymax')])
        return e[1]


def _rows_cache(idx, name, W, S, E, N):
    """Come _rows, ma tiene in memoria i blocchi letti."""
    import pyarrow as pa
    import numpy as np
    jobs = [(name, key, size, r) for key, size, rgs in idx.get(name, []) for r, x0, y0, x1, y1 in rgs if x0 <= E and x1 >= W and y0 <= N and y1 >= S]
    def read(j):
        t, (x0, y0, x1, y1) = _blocco(*j); return t.take(pa.array(np.nonzero((x0 <= E) & (x1 >= W) & (y0 <= N) & (y1 >= S))[0], type=pa.int64()))
    with ThreadPoolExecutor(6) as ex:
        ts = [t for t in ex.map(read, jobs) if t.num_rows]
    return pa.concat_tables(ts, promote_options='default').to_pylist() if ts else []


def _rows(idx, name, W, S, E, N):
    import pyarrow as pa
    cols = TYPES[name][2]; jobs = []
    for key, size, rgs in idx.get(name, []):  # un indice vecchio, tenuto perché manca la rete, può non avere tutto
        sel = [r for r, x0, y0, x1, y1 in rgs if x0 <= E and x1 >= W and y0 <= N and y1 >= S]
        if sel: jobs.append((key, size, sel))
    def read(j):
        f = _pf(j[0], j[1]); t = f.read_row_groups(j[2], columns=[c for c in cols if c in f.schema_arrow.names])
        bb = t.column('bbox').to_pylist()
        # il tipo va detto: con una lista vuota (nessun oggetto nel pezzo) take() dava errore e l'intero pezzo restava senza mappa vera
        return t.take(pa.array([i for i, b in enumerate(bb) if b['xmin'] <= E and b['xmax'] >= W and b['ymin'] <= N and b['ymax'] >= S], type=pa.int64()))
    with ThreadPoolExecutor(6) as ex:
        ts = [t for t in ex.map(read, jobs) if t.num_rows]
    return pa.concat_tables(ts, promote_options='default').to_pylist() if ts else []


# ---------- conversione, come tools/build_real.py ----------
VERSION = 5  # 2: ponti e gallerie (road_flags); 4: niente acque intubate, isole nei fiumi, larghezze; 5: moli. I pezzi in cache di una versione più vecchia si rifanno
WATER_W = {'river': 6, 'canal': 5, 'stream': 2.5}  # larghezza (m) dei corsi d'acqua disegnati come linee; fossi e rogge 1,5


def water_items(r, g, P, clip=None):
    """Un'acqua di Overture nel formato del gioco: ['area', contorno, [isole]] oppure [classe, larghezza, linea].
    Le acque sotto terra (rogge intubate, tombini sotto le strade) non si vedono e non bloccano: si saltano."""
    from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString
    tags = dict(r.get('source_tags') or [])
    if tags.get('tunnel', 'no') != 'no' or tags.get('covered') == 'yes' or tags.get('location') == 'underground': return []  # non 'level': tanti torrenti all'aperto hanno layer=-1
    polys = lambda g: [g] if isinstance(g, Polygon) else list(g.geoms) if isinstance(g, MultiPolygon) else []
    lines = [g] if isinstance(g, LineString) else list(g.geoms) if isinstance(g, MultiLineString) else []
    out = []
    for p in polys(g):
        if clip is not None and p.area > clip.area * 0.3: p = p.intersection(clip)  # laghi e fiumi grandi: solo il pezzo che serve
        for q in polys(p):
            q = q.simplify(0.000005); e = ['area', [P(x, y) for x, y in q.exterior.coords]]
            if q.interiors: e.append([[P(x, y) for x, y in h.coords] for h in q.interiors])
            out.append(e)
    try: w = min(40, max(1, float(tags['width'])))
    except (KeyError, ValueError): w = WATER_W.get(r['class'], 1.5)
    return out + [[r['class'], w, [P(x, y) for x, y in l.coords]] for l in lines]


MOLI = {'pier': 0, 'breakwater': 1, 'quay': 1}  # 0 di legno, 1 di pietra
MOLO_W = 3  # larghezza (m) dei moli disegnati come linee, se non è scritta: ci passa anche un cavallo


def pier_items(r, g, P):
    """Un molo di Overture nel formato del gioco: ['area', pietra, contorno] oppure ['linea', pietra, linea, larghezza]."""
    from shapely.geometry import Polygon, LineString
    pietra, out = MOLI[r['class']], []
    try: w = min(12, max(MOLO_W, float(dict(r.get('source_tags') or [])['width'])))
    except (KeyError, ValueError): w = MOLO_W
    for q in getattr(g, 'geoms', [g]):
        if isinstance(q, Polygon): out.append(['area', pietra, [P(x, y) for x, y in q.exterior.coords]])
        elif isinstance(q, LineString): out.append(['linea', pietra, [P(x, y) for x, y in q.coords], w])
    return out


def tile_piers(cache, tx, ty):
    from shapely import wkb
    pad = 0.0004; W, N = LL(tx * TILE, ty * TILE); E, S = LL((tx + 1) * TILE, (ty + 1) * TILE)
    return [q for r in _rows(_index(cache), 'infra', W - pad, S - pad, E + pad, N + pad) if r['class'] in MOLI for q in pier_items(r, wkb.loads(r['geometry']), P)]


def build_or_update(cache, tx, ty):
    """Un pezzo della versione 4 in cache è già buono: gli mancano solo i moli, e così non si riscarica tutto."""
    try: d = json.load(open(tile_path(cache, tx, ty)))
    except (OSError, ValueError): d = {}
    if d.get('v') != 4: return build(cache, tx, ty)
    return {**d, 'v': VERSION, 'piers': tile_piers(cache, tx, ty)}


def split_flags(g, flags):
    """Divide una strada nei tratti a terra, sui ponti ('b') e in galleria ('t')."""
    from shapely.geometry import LineString, MultiLineString
    from shapely.ops import substring
    ls = [g] if isinstance(g, LineString) else list(g.geoms) if isinstance(g, MultiLineString) else []
    rng = []
    for fl in flags or []:
        v = fl.get('values') or []; k = 'b' if 'is_bridge' in v else 't' if 'is_tunnel' in v else None
        if not k: continue
        a, b = (fl.get('between') or [0, 1]) if fl.get('between') else (0, 1)
        rng.append((a, b, k))
    if not rng or len(ls) != 1: return [(l, None) for l in ls]
    l = ls[0]; cuts = sorted({0.0, 1.0, *[x for a, b, _ in rng for x in (a, b)]}); out = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < 1e-6: continue
        m = (a + b) / 2; k = next((kk for x0, x1, kk in rng if x0 <= m <= x1), None)
        piece = substring(l, a, b, normalized=True)
        if isinstance(piece, LineString) and len(piece.coords) >= 2: out.append((piece, k))
    return out

WID = {'motorway': 9, 'trunk': 8, 'primary': 7, 'secondary': 7, 'tertiary': 6, 'residential': 5, 'unclassified': 5, 'living_street': 4, 'service': 3.5, 'unknown': 4,
       'track': 3, 'path': 1.5, 'footway': 1.5, 'cycleway': 2, 'steps': 2, 'pedestrian': 4, 'bridleway': 2, 'standard_gauge': 4}
PK = {'bar': 'bar', 'restaurant': 'bar', 'coffee_shop': 'bar', 'casual_eatery': 'bar', 'bank_or_credit_union': 'banca', 'primary_care_or_general_clinic': 'ambulatorio',
      'dental_clinic': 'ambulatorio', 'outpatient_care_facility': 'ambulatorio', 'specialized_health_care': 'ambulatorio', 'automotive_service': 'officina', 'vehicle_service': 'officina',
      'vehicle_dealer': 'officina', 'hardware_home_and_garden_store': 'ferramenta', 'food_and_beverage_store': 'alimentari', 'farm': 'cascina', 'agricultural_service': 'agrario',
      'manufacturer': 'capannone', 'electronics_store': 'elettronica', 'pharmacy': 'farmacia', 'supermarket': 'supermercato', 'grocery_store': 'alimentari', 'gym': 'sport',
      'animal_or_pet_service': 'veterinario', 'bakery': 'panetteria', 'butcher_shop': 'macelleria', 'post_office': 'posta', 'clothing_store': 'abbigliamento'}


def build(cache, tx, ty):
    from shapely import wkb
    from shapely.geometry import Polygon, MultiPolygon, box
    from shapely.strtree import STRtree
    x0, y0 = tx * TILE, ty * TILE
    W, N = LL(x0, y0); E, S = LL(x0 + TILE, y0 + TILE)
    pad = 0.0004
    idx = _index(cache)
    clip = box(W - pad, S - pad, E + pad, N + pad)
    polys = lambda g: [g] if isinstance(g, Polygon) else list(g.geoms) if isinstance(g, MultiPolygon) else []
    ring = lambda p: [P(x, y) for x, y in p.exterior.coords]
    out = {'v': VERSION, 'tile': [tx, ty], 'size': TILE, 'release': idx['release'], 'roads': [], 'water': [], 'piers': [], 'areas': [], 'buildings': []}
    for r in _rows(idx, 'segments', W - pad, S - pad, E + pad, N + pad):
        g = wkb.loads(r['geometry']); c = r['class'] or 'unknown'
        if r['subtype'] == 'rail': c = 'rail'
        elif r['subtype'] == 'water': continue
        for l, f in split_flags(g, (r.get('road_flags') or []) + (r.get('rail_flags') or [])):
            e = [c, WID.get(r['class'], 4), [P(x, y) for x, y in l.simplify(0.000005).coords]]
            if f: e.append(f)  # 'b' ponte, 't' galleria: un ponte passa sopra l'acqua, una galleria non si vede
            out['roads'].append(e)
    for r in _rows(idx, 'water', W - pad, S - pad, E + pad, N + pad):
        out['water'] += water_items(r, wkb.loads(r['geometry']), P, clip)
    out['piers'] = tile_piers(cache, tx, ty)
    lu = []
    for r in _rows(idx, 'landuse', W - pad, S - pad, E + pad, N + pad):
        g = wkb.loads(r['geometry'])
        for p in polys(g):
            if p.area > clip.area * 0.3: p = p.intersection(clip)
            for q in polys(p):
                lu.append((r['class'], q)); out['areas'].append([r['class'], ring(q.simplify(0.000005)), round(q.area * _kx() * KY)])
    out['areas'].sort(key=lambda a: -a[2])
    places = []
    for r in _rows(idx, 'places', W, S, E, N):
        n = ((r['names'] or {}).get('primary') or '').lower()
        k = 'maneggio' if 'horse' in n or 'cavall' in n or 'maneggio' in n or 'equestr' in n else PK.get(r['basic_category'])
        if k: places.append((k, wkb.loads(r['geometry'])))
    lu_tree = STRtree([p for _, p in lu]) if lu else None
    def landuse_at(pt):
        if not lu_tree: return None
        for i in lu_tree.query(pt):
            if lu[i][1].contains(pt): return lu[i][0]
        return None
    for r in _rows(idx, 'buildings', W, S, E, N):
        ps = polys(wkb.loads(r['geometry']))
        if not ps: continue
        p = max(ps, key=lambda q: q.area); a = p.area * _kx() * KY
        c = p.representative_point()
        if a < 6 or not (W <= c.x < E and S < c.y <= N): continue  # ogni edificio in un pezzo solo
        cls, nm = r['class'], (((r['names'] or {}).get('primary')) or '').lower()
        ctx = landuse_at(c); k = None
        for pk, pg in places:
            if p.buffer(0.00004).contains(pg): k = pk; break
        if cls in ('church', 'chapel', 'cathedral') or r['subtype'] == 'religious' or 'chiesa' in nm: k = 'chiesa'
        elif cls in ('school', 'kindergarten') or r['subtype'] == 'education': k = 'scuola'
        elif cls == 'greenhouse': k = 'vivaio'
        elif k: pass
        elif cls in ('stable',) or 'maneggio' in nm: k = 'maneggio'
        elif 'ristorante' in nm or 'osteria' in nm or 'trattoria' in nm: k = 'bar'
        elif 'rifugio' in nm or cls in ('hut', 'cabin', 'alpine_hut'): k = 'rifugio'
        elif 'cascina' in nm or 'mulino' in nm or cls in ('farm', 'farm_auxiliary', 'barn'): k = 'cascina' if a > 120 else 'fienile'
        elif cls in ('industrial', 'warehouse') or r['subtype'] == 'industrial': k = 'capannone'
        elif cls == 'apartments': k = 'condominio'
        elif cls in ('garages', 'garage', 'shed', 'transformer_tower', 'roof'): k = 'box'
        elif a < 30: k = 'box'
        elif ctx in ('farmyard', 'farmland', 'meadow'): k = 'cascina' if a > 120 else 'fienile'
        elif ctx == 'industrial': k = 'capannone'
        elif a > 600: k = 'capannone' if ctx not in ('residential', 'garden') else 'condominio'
        elif a > 330: k = 'condominio' if cls != 'house' else 'villa'
        elif a > 150: k = 'villa'
        else: k = 'casa'
        out['buildings'].append([k, ring(p.simplify(0.000004)), round(a)])
    return out


# ---------- la carta a grandi linee: quadri da 8 km senza edifici, per disegnare le zone lontane dal giocatore ----------
CARTA = 8000
CARTA_V = 1
CARTA_ROADS = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'track', 'path'}
CARTA_AREAS = {'residential', 'industrial', 'farmland', 'meadow', 'grass', 'orchard', 'park', 'farmyard'}


def build_carta(cache, qx, qy):
    from shapely import wkb
    from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, box
    W, N = LL(qx * CARTA, qy * CARTA); E, S = LL((qx + 1) * CARTA, (qy + 1) * CARTA)
    idx = _index(cache); clip = box(W, S, E, N); tol = 0.00006  # circa 6 m: a questa scala non si nota
    polys = lambda g: [g] if isinstance(g, Polygon) else [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon)]
    lines = lambda g: [g] if isinstance(g, LineString) else [l for l in getattr(g, 'geoms', []) if isinstance(l, LineString)]
    pt = lambda x, y: [round(v) for v in P(x, y)]
    ring = lambda p: [pt(x, y) for x, y in p.exterior.coords]
    m2 = _kx() * KY
    out = {'v': CARTA_V, 'q': [qx, qy], 'size': CARTA, 'roads': [], 'water': [], 'areas': []}
    with ThreadPoolExecutor(3) as ex:
        seg, wat, lu = ex.map(lambda n: _rows_cache(idx, n, W, S, E, N), ['segments', 'water', 'landuse'])
    for r in seg:
        rail = r['subtype'] == 'rail'; c = 'rail' if rail else r['class']
        if r['subtype'] == 'water' or not rail and c not in CARTA_ROADS: continue
        for l, f in split_flags(wkb.loads(r['geometry']), (r.get('road_flags') or []) + (r.get('rail_flags') or [])):
            if f == 't': continue
            for q in lines(l.intersection(clip)):
                q = q.simplify(tol)
                if len(q.coords) < 2: continue
                if c in ('track', 'path') and q.length < 0.0008: continue
                out['roads'].append([c, 0, [pt(x, y) for x, y in q.coords]])
    for r in wat:
        g = wkb.loads(r['geometry'])
        if not g.is_valid: g = g.buffer(0)
        g = g.intersection(clip).simplify(tol)  # il taglio può lasciare geometrie vuote o miste (un lago che tocca il bordo)
        for e in [e for part in getattr(g, 'geoms', [g]) if not part.is_empty for e in water_items(r, part, P)]:
            if e[0] == 'area':
                xs, ys = zip(*e[1])
                if (max(xs) - min(xs)) * (max(ys) - min(ys)) < 1500: continue
            elif r['class'] not in ('river', 'canal', 'stream'): continue
            out['water'].append(e)
    for r in lu:
        if r['class'] not in CARTA_AREAS: continue
        g = wkb.loads(r['geometry'])
        if not g.is_valid: g = g.buffer(0)
        for q in polys(g.intersection(clip)):
            a = q.area * m2
            if a > 4000: out['areas'].append([r['class'], ring(q.simplify(tol)), round(a)])
    out['areas'].sort(key=lambda a: -a[2])
    return out


def get_carta(cache, qx, qy, o=None):
    """Un quadro della carta a grandi linee, dalla cache o scaricato. Restituisce il percorso o None."""
    _set_origin(o)
    p = os.path.join(os.path.dirname(tile_path(cache, 0, 0)), f'carta_{qx}_{qy}.json')
    return _once(p, CARTA_V, lambda: build_carta(cache, qx, qy), f'quadro {qx},{qy}')


def tile_path(cache, tx, ty):
    o = origin()
    sub = '' if o == (LAT0, LON0) else f'o{o[0]:.5f}_{o[1]:.5f}'
    return os.path.join(cache, 'osm', sub, f'{tx}_{ty}.json') if sub else os.path.join(cache, 'osm', f'{tx}_{ty}.json')


def get_tile(cache, tx, ty, o=None):
    """Il pezzo dalla cache, oppure lo scarica (una richiesta alla volta per pezzo). Restituisce il percorso o None.
    o = (lat, lon) dell'origine del personaggio, se non è quello di Casatenovo."""
    _set_origin(o)
    return _once(tile_path(cache, tx, ty), VERSION, lambda: build_or_update(cache, tx, ty), f'pezzo {tx},{ty}')


def _set_origin(o): _tl.o = (round(o[0], 5), round(o[1], 5)) if o else (LAT0, LON0)


def _once(p, version, make, name):
    """Il file p dalla cache se è di questa versione; altrimenti lo fa make(), una volta sola anche con più richieste insieme."""
    if os.path.exists(p):
        with open(p) as fh: head = fh.read(16)
        if f'"v":{version},' in head: return p  # pezzi vecchi (senza ponti e gallerie): si rifanno
    with _lock:
        ev = _busy.get(p); mine = ev is None
        if mine: ev = _busy[p] = threading.Event()
    if not mine:
        ev.wait(600); return p if os.path.exists(p) else None
    try:
        t0 = time.time(); d = make()
        os.makedirs(os.path.dirname(p), exist_ok=True)
        json.dump(d, open(p + '.tmp', 'w'), separators=(',', ':')); os.replace(p + '.tmp', p)
        print(f'osm: {name}: {len(d.get("buildings", []))} edifici, {len(d["roads"])} strade, {len(d["water"])} acque in {time.time() - t0:.0f} s', flush=True)
        return p
    except Exception as e:
        print(f'osm: {name} non riuscito: {e}', flush=True)
        return p if os.path.exists(p) else None  # senza rete: meglio il pezzo di una versione più vecchia che niente
    finally:
        with _lock: _busy.pop(p, None)
        ev.set()


if __name__ == '__main__':
    t0 = time.time(); print(get_tile(sys.argv[1], int(sys.argv[2]), int(sys.argv[3])), f'{time.time() - t0:.0f} s')

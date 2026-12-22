"""Prepara la mappa di dettaglio reale della zona di partenza (edifici, strade, uso del suolo, acque)
dai dati aperti Overture Maps (derivati da OpenStreetMap, ODbL). Uso: python3 tools/build_real.py <cartella parquet>
Scrive web/data/real_start.json con le geometrie già proiettate nelle caselle del gioco (1 casella = 1 m)."""
import sys, json, math, pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Point, Polygon, MultiPolygon, LineString, MultiLineString
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/osm'
LAT0, LON0 = 45.6979, 9.3129                      # origine della proiezione (world.js)
KX, KY = 111.32 * math.cos(math.radians(LAT0)) * 1000, 110.57 * 1000
P = lambda lon, lat: (round((lon - LON0) * KX, 1), round((LAT0 - lat) * KY, 1))
HOME = (9.35003, 45.672141); STABLE = (9.348698, 45.672803)
ARMERIA = (9.365004, 45.657746)                    # l'armeria della storia: un edificio a circa 2 km da casa
W, S, E, N = 9.338, 45.656, 9.368, 45.682
def rd(n): return pq.read_table(f'{SRC}/{n}.parquet').to_pylist()
def ring(poly): return [P(x, y) for x, y in poly.exterior.coords]
def polys(g):
    if isinstance(g, Polygon): return [g]
    if isinstance(g, MultiPolygon): return list(g.geoms)
    return []
def lines(g):
    if isinstance(g, LineString): return [g]
    if isinstance(g, MultiLineString): return list(g.geoms)
    return []
def inb(g): b = g.bounds; return b[0] <= E and b[2] >= W and b[1] <= N and b[3] >= S
out = {'src': 'Overture Maps / OpenStreetMap (ODbL)', 'bbox': [*P(W, N), *P(E, S)], 'roads': [], 'water': [], 'areas': [], 'buildings': []}
# strade e ferrovia
WID = {'motorway': 9, 'trunk': 8, 'primary': 7, 'secondary': 7, 'tertiary': 6, 'residential': 5, 'unclassified': 5, 'living_street': 4, 'service': 3.5, 'unknown': 4,
       'track': 3, 'path': 1.5, 'footway': 1.5, 'cycleway': 2, 'steps': 2, 'pedestrian': 4, 'bridleway': 2, 'standard_gauge': 4}
for r in rd('segments'):
    g = wkb.loads(r['geometry'])
    if not inb(g): continue
    c = r['class'] or 'unknown'
    if r['subtype'] == 'rail': c = 'rail'
    for l in lines(g.simplify(0.000005)): out['roads'].append([c, WID.get(r['class'], 4), [P(x, y) for x, y in l.coords]])
# acque
for r in rd('water'):
    g = wkb.loads(r['geometry'])
    if not inb(g): continue
    for p in polys(g): out['water'].append(['area', ring(p.simplify(0.000005))])
    for l in lines(g): out['water'].append([r['class'], 3 if r['class'] in ('stream', 'river') else 1.5, [P(x, y) for x, y in l.coords]])
# uso del suolo
lu = []
for r in rd('landuse'):
    g = wkb.loads(r['geometry'])
    if not inb(g): continue
    for p in polys(g):
        lu.append((r['class'], p)); out['areas'].append([r['class'], ring(p.simplify(0.000005)), round(p.area * KX * KY)])
out['areas'].sort(key=lambda a: -a[2])
# attività commerciali (solo il tipo, senza nomi)
PK = {'bar': 'bar', 'restaurant': 'bar', 'coffee_shop': 'bar', 'casual_eatery': 'bar', 'bank_or_credit_union': 'banca', 'primary_care_or_general_clinic': 'ambulatorio',
      'dental_clinic': 'ambulatorio', 'outpatient_care_facility': 'ambulatorio', 'specialized_health_care': 'ambulatorio', 'automotive_service': 'officina', 'vehicle_service': 'officina',
      'vehicle_dealer': 'officina', 'hardware_home_and_garden_store': 'ferramenta', 'food_and_beverage_store': 'alimentari', 'farm': 'cascina', 'agricultural_service': 'agrario',
      'manufacturer': 'capannone', 'electronics_store': 'elettronica', 'pharmacy': 'farmacia', 'supermarket': 'supermercato', 'grocery_store': 'alimentari', 'gym': 'sport',
      'animal_or_pet_service': 'veterinario', 'bakery': 'panetteria', 'butcher_shop': 'macelleria', 'post_office': 'posta', 'clothing_store': 'abbigliamento'}
places = []
for r in rd('places'):
    g = wkb.loads(r['geometry']); n = ((r['names'] or {}).get('primary') or '').lower()
    k = 'maneggio' if 'horse' in n or 'cavall' in n or 'maneggio' in n or 'dressage' in n else PK.get(r['basic_category'])
    if k: places.append((k, g))
# edifici
home_pt, stable_pt, arm_pt = Point(*HOME), Point(*STABLE), Point(*ARMERIA)
blds = []
for r in rd('buildings'):
    g = wkb.loads(r['geometry'])
    if not inb(g): continue
    ps = polys(g)
    if not ps: continue
    p = max(ps, key=lambda q: q.area); a = p.area * KX * KY
    if a < 6: continue
    blds.append([r, p, a])
def landuse_at(pt):
    for c, p in lu:
        if p.contains(pt): return c
    return None
home_i = min(range(len(blds)), key=lambda i: blds[i][1].distance(home_pt))
arm_i = min(range(len(blds)), key=lambda i: blds[i][1].distance(arm_pt))
stable_near = sorted(range(len(blds)), key=lambda i: blds[i][1].distance(stable_pt))
for i, (r, p, a) in enumerate(blds):
    cls, nm = r['class'], (((r['names'] or {}).get('primary')) or '').lower()
    ctx = landuse_at(p.representative_point())
    k = None
    for pk, pg in places:
        if p.buffer(0.00004).contains(pg): k = pk; break
    if cls in ('church', 'chapel') or r['subtype'] == 'religious' or 'chiesa' in nm: k = 'chiesa'
    elif cls in ('school', 'kindergarten') or r['subtype'] == 'education': k = 'scuola'
    elif cls == 'greenhouse': k = 'vivaio'
    elif k: pass
    elif 'ristorante' in nm or 'osteria' in nm: k = 'bar'
    elif 'cascina' in nm or 'mulino' in nm: k = 'cascina'
    elif 'tessitura' in nm or cls in ('industrial', 'warehouse') or r['subtype'] == 'industrial': k = 'capannone'
    elif cls == 'apartments': k = 'condominio'
    elif cls in ('garages', 'garage', 'shed', 'transformer_tower'): k = 'box'
    elif a < 30: k = 'box'
    elif ctx in ('farmyard', 'farmland', 'meadow'): k = 'cascina' if a > 120 else 'fienile'
    elif ctx == 'industrial': k = 'capannone'
    elif a > 600: k = 'capannone' if ctx not in ('residential', 'garden') else 'condominio'
    elif a > 330: k = 'condominio' if cls != 'house' else 'villa'
    elif a > 150: k = 'villa'
    else: k = 'casa'
    if i == home_i: k = 'casa_tua'
    elif i == arm_i: k = 'armeria'
    elif i in stable_near[:3] and blds[i][1].distance(stable_pt) < 0.0006 and a > 40: k = 'maneggio'
    out['buildings'].append([k, ring(p.simplify(0.000004)), round(a)])
json.dump(out, open('web/data/real_start.json', 'w'), separators=(',', ':'))
from collections import Counter
print('casa_tua m2', blds[home_i][2]); print(Counter(b[0] for b in out['buildings']), len(out['roads']), len(out['areas']), len(out['water']))

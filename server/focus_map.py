"""La mappa satellitare di dettaglio (ESA WorldCover 10 m e altimetria Copernicus) attorno alla casa di un
personaggio diverso da quello di Casatenovo: un riquadro di circa 40 x 40 km, scaricato la prima volta e poi
tenuto in cache come focus_<lat>_<lon>.png e focus_<lat>_<lon>_dem.png.
Uso da riga di comando: python3 server/focus_map.py <cache> <lat> <lon>"""
import json, os, sys, threading
from PIL import Image

HALF_LON, HALF_LAT, RES = 0.27, 0.19, 0.0004   # ~42 x 42 km, ~30 m per pixel
# il Nord Italia della mappa principale: fuori non si gioca
BOUNDS = (6.6, 43.6, 13.9, 47.0)
_lock = threading.Lock()
_busy = {}


def get_focus(cache, lat, lon):
    w0, s0, e0, n0 = BOUNDS
    if not (w0 + .05 < lon < e0 - .05 and s0 + .05 < lat < n0 - .05):
        return None
    key = f"{lat:.4f}_{lon:.4f}"
    meta_p = os.path.join(cache, f"focus_{key}.json")
    if os.path.exists(meta_p):
        return json.load(open(meta_p))
    with _lock:
        ev = _busy.get(key); mine = ev is None
        if mine: ev = _busy[key] = threading.Event()
    if not mine:
        ev.wait(900); return json.load(open(meta_p)) if os.path.exists(meta_p) else None
    try:
        import build_map
        r = RES
        w = max(w0, round((lon - HALF_LON) / r) * r); e = min(e0, round((lon + HALF_LON) / r) * r)
        s = max(s0, round((lat - HALF_LAT) / r) * r); n = min(n0, round((lat + HALF_LAT) / r) * r)
        w, e, s, n = (round(v, 4) for v in (w, e, s, n))
        print(f"focus: scarico la mappa di dettaglio attorno a {lat:.4f}, {lon:.4f}", flush=True)
        arr = build_map.read_layer(w, s, e, n, r)
        Image.fromarray(arr, "L").save(os.path.join(cache, f"focus_{key}.png"))
        meta = {"name": f"focus_{key}", "w": w, "s": s, "e": e, "n": n, "res": r, "width": arr.shape[1], "height": arr.shape[0], "dem": False}
        try:
            Image.fromarray(build_map.read_dem(w, s, e, n, r), "RGB").save(os.path.join(cache, f"focus_{key}_dem.png"))
            meta["dem"] = True
        except Exception as ex:
            print(f"focus: altimetria non scaricata ({ex}): uso quella della mappa principale", flush=True)
        json.dump(meta, open(meta_p + ".tmp", "w")); os.replace(meta_p + ".tmp", meta_p)
        return meta
    finally:
        with _lock: _busy.pop(key, None)
        ev.set()


if __name__ == "__main__":
    print(get_focus(sys.argv[1], float(sys.argv[2]), float(sys.argv[3])))

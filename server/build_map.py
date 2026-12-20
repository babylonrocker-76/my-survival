"""Scarica la mappa reale (ESA WorldCover 2021, 10 m, da satellite) e la mette in cache.

Eseguito all'avvio del container: se la cache esiste gia' non fa nulla.
Produce due raster in scala di grigi dove il valore del pixel e' la classe WorldCover:
  0 mare/nessun dato, 10 alberi, 20 arbusti, 30 prato, 40 coltivi, 50 edificato,
  60 suolo nudo/roccia, 70 neve/ghiaccio, 80 acqua, 90 zona umida, 100 muschi/licheni
Per ogni layer produce anche l'altimetria (Copernicus DEM GLO-90) in "<layer>_dem.png":
quota in metri a 16 bit: rosso = byte alto, verde = byte basso.
"""
import json, math, os, shutil, sys, time, warnings
warnings.filterwarnings('ignore', category=DeprecationWarning)
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from PIL import Image

URL = ("/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/"
       "v200/2021/map/ESA_WorldCover_10m_2021_v200_N{lat:02d}E{lon:03d}_Map.tif")

# Mappa principale: Nord Italia. Mappa di dettaglio: Brianza attorno a Casatenovo.
DEM_URL = ("/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/"
           "Copernicus_DSM_COG_30_N{lat:02d}_00_E{lon:03d}_00_DEM/Copernicus_DSM_COG_30_N{lat:02d}_00_E{lon:03d}_00_DEM.tif")

LAYERS = {
    "main":  dict(w=6.6, s=43.6, e=13.9, n=47.0, res=0.0025),   # ~200-280 m per pixel
    "focus": dict(w=8.8, s=45.3, e=9.9,  n=46.1, res=0.0004),   # ~30-45 m per pixel
}


def read_layer(w, s, e, n, res):
    W, H = round((e - w) / res), round((n - s) / res)
    out = np.zeros((H, W), np.uint8)
    for la in range(int(s // 3 * 3), math.ceil(n), 3):
        for lo in range(int(w // 3 * 3), math.ceil(e), 3):
            iw, ie, is_, in_ = max(w, lo), min(e, lo + 3), max(s, la), min(n, la + 3)
            if iw >= ie or is_ >= in_:
                continue
            c0, c1 = round((iw - w) / res), round((ie - w) / res)
            r0, r1 = round((n - in_) / res), round((n - is_) / res)
            t = time.time()
            with rasterio.open(URL.format(lat=la, lon=lo)) as d:
                win = from_bounds(iw, is_, ie, in_, d.transform)
                out[r0:r1, c0:c1] = d.read(1, window=win, out_shape=(r1 - r0, c1 - c0),
                                           resampling=Resampling.mode)
            print(f"  tile N{la}E{lo:03d} {c1-c0}x{r1-r0} in {time.time()-t:.1f}s", flush=True)
    return out


def read_dem(w, s, e, n, res):
    """Quota in metri, a tasselli di 1 grado (le tessere in mare non esistono: restano a 0)."""
    W, H = round((e - w) / res), round((n - s) / res)
    out = np.zeros((H, W), np.float32)
    ok = 0
    for la in range(int(math.floor(s)), math.ceil(n)):
        for lo in range(int(math.floor(w)), math.ceil(e)):
            iw, ie, is_, in_ = max(w, lo), min(e, lo + 1), max(s, la), min(n, la + 1)
            if iw >= ie or is_ >= in_:
                continue
            c0, c1 = round((iw - w) / res), round((ie - w) / res)
            r0, r1 = round((n - in_) / res), round((n - is_) / res)
            try:
                with rasterio.open(DEM_URL.format(lat=la, lon=lo)) as d:
                    win = from_bounds(iw, is_, ie, in_, d.transform)
                    out[r0:r1, c0:c1] = d.read(1, window=win, out_shape=(r1 - r0, c1 - c0), resampling=Resampling.bilinear)
                print(f"  dem N{la}E{lo:03d}", flush=True)
                ok += 1
            except Exception as ex:  # mare aperto: nessuna tessera
                print(f"  dem N{la}E{lo:03d} assente ({type(ex).__name__})", flush=True)
    if not ok:
        raise RuntimeError("altimetria non raggiungibile")
    z = np.clip(np.round(out), 0, 65535).astype(np.uint16)
    return np.dstack([(z >> 8).astype(np.uint8), (z & 255).astype(np.uint8), np.zeros_like(z, np.uint8)])


def main(dest):
    os.makedirs(dest, exist_ok=True)
    meta_path = os.path.join(dest, "meta.json")
    if os.path.exists(meta_path) and "--force" not in sys.argv:
        meta = json.load(open(meta_path))
        if not meta.get("dem") and "--no-dem" not in sys.argv:  # cache vecchia: aggiunge solo l'altimetria
            add_dem_safe(dest, meta); json.dump(meta, open(meta_path, "w"), indent=1)
        print("Cache mappa gia' presente:", dest)
        return
    meta = {"source": "ESA WorldCover 10m 2021 v200 (CC BY 4.0)", "built": time.strftime("%Y-%m-%d %H:%M"), "layers": {}}
    for name, b in LAYERS.items():
        print(f"Scarico layer '{name}'...", flush=True)
        arr = read_layer(**b)
        Image.fromarray(arr, "L").save(os.path.join(dest, f"{name}.png"))
        meta["layers"][name] = dict(b, width=arr.shape[1], height=arr.shape[0])
    add_dem_safe(dest, meta)
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=1)
    print("Cache mappa pronta.")


def add_dem(dest, meta):
    for name, b in LAYERS.items():
        print(f"Scarico altimetria '{name}'...", flush=True)
        Image.fromarray(read_dem(**b), "RGB").save(os.path.join(dest, f"{name}_dem.png"))
    meta["built"] = str(meta.get("built", "")) + " +dem"
    meta["dem"] = {"source": "Copernicus DEM GLO-90 (ESA, licenza Copernicus)", "encoding": "rg16"}


FALLBACK = os.environ.get("MAP_FALLBACK", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "fallback"))


def add_dem_safe(dest, meta):
    """Se l'altimetria non si scarica, la mappa satellitare gia' scaricata resta: si usa l'altimetria
    di riserva inclusa nell'immagine (stessi riquadri), altrimenti si va avanti senza rilievo."""
    try:
        add_dem(dest, meta)
        return
    except Exception as ex:
        print(f"Altimetria non scaricata ({type(ex).__name__}: {ex}): uso quella di riserva.", flush=True)
    try:
        fb = json.load(open(os.path.join(FALLBACK, "meta.json")))
        for name in LAYERS:
            a, b = fb["layers"][name], meta["layers"][name]
            if (a["width"], a["height"]) != (b["width"], b["height"]):
                raise ValueError(f"layer {name} con dimensioni diverse")
        for name in LAYERS:
            shutil.copyfile(os.path.join(FALLBACK, f"{name}_dem.png"), os.path.join(dest, f"{name}_dem.png"))
        meta["built"] = str(meta.get("built", "")) + " +dem di riserva"
        meta["dem"] = dict(fb["dem"], fallback=True)
    except Exception as ex:
        print(f"Altimetria di riserva non usabile ({ex}): mappa senza rilievo.", flush=True)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "/cache")

"""Scarica la mappa reale (ESA WorldCover 2021, 10 m, da satellite) e la mette in cache.

Eseguito all'avvio del container: se la cache esiste gia' non fa nulla.
Produce due raster in scala di grigi dove il valore del pixel e' la classe WorldCover:
  0 mare/nessun dato, 10 alberi, 20 arbusti, 30 prato, 40 coltivi, 50 edificato,
  60 suolo nudo/roccia, 70 neve/ghiaccio, 80 acqua, 90 zona umida, 100 muschi/licheni
"""
import json, math, os, sys, time, warnings
warnings.filterwarnings('ignore', category=DeprecationWarning)
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from PIL import Image

URL = ("/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/"
       "v200/2021/map/ESA_WorldCover_10m_2021_v200_N{lat:02d}E{lon:03d}_Map.tif")

# Mappa principale: Nord Italia. Mappa di dettaglio: Brianza attorno a Casatenovo.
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


def main(dest):
    os.makedirs(dest, exist_ok=True)
    meta_path = os.path.join(dest, "meta.json")
    if os.path.exists(meta_path) and "--force" not in sys.argv:
        print("Cache mappa gia' presente:", dest)
        return
    meta = {"source": "ESA WorldCover 10m 2021 v200 (CC BY 4.0)", "built": time.strftime("%Y-%m-%d %H:%M"), "layers": {}}
    for name, b in LAYERS.items():
        print(f"Scarico layer '{name}'...", flush=True)
        arr = read_layer(**b)
        Image.fromarray(arr, "L").save(os.path.join(dest, f"{name}.png"))
        meta["layers"][name] = dict(b, width=arr.shape[1], height=arr.shape[0])
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=1)
    print("Cache mappa pronta.")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "/cache")

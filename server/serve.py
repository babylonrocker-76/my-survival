"""Server statico del gioco: /  -> web/,  /cache/ -> cache della mappa,
/osm/<tx>_<ty>.json -> un pezzo da 2 km della mappa di dettaglio reale (scaricato la prima volta, poi in cache),
/osm/carta_<qx>_<qy>.json -> un quadro da 8 km della carta a grandi linee, per le zone lontane,
/audio/pacco.bin -> tutte le registrazioni dei suoni in una richiesta sola (tranne i nastri dello stereo)."""
import functools, hashlib, http.server, json, os, re, socketserver, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

WEB = os.environ.get("WEB_ROOT", "/app/web")
CACHE = os.environ.get("MAP_CACHE", "/cache")
PORT = int(os.environ.get("PORT", "8080"))
OSM = os.environ.get("OSM_CACHE", CACHE)


@functools.lru_cache(1)
def pacco():
    """4 byte con la lunghezza dell'indice, l'indice JSON {nome: [inizio, lunghezza]}, poi i file uno dopo l'altro."""
    base, idx, dati = os.path.join(WEB, "audio"), {}, b""
    for d in ("", "armi"):
        for f in sorted(os.listdir(os.path.join(base, d))):
            if f.endswith(".mp3"):
                b = open(os.path.join(base, d, f), "rb").read()
                idx[(d + "/" if d else "") + f[:-4]] = [len(dati), len(b)]; dati += b
    testa = json.dumps(idx).encode()
    tutto = len(testa).to_bytes(4, "big") + testa + dati
    return tutto, '"' + hashlib.md5(tutto).hexdigest() + '"'


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path, _, qs = self.path.partition("?")
        if path == "/audio/pacco.bin":
            return self.suoni()
        f = re.fullmatch(r"/focus/(-?\d+\.\d+)_(-?\d+\.\d+)\.json", path)
        if f:
            return self.focus(float(f.group(1)), float(f.group(2)))
        m = re.fullmatch(r"/osm/(carta_)?(-?\d+)_(-?\d+)\.json", path)
        if not m:
            return super().do_GET()
        o = re.search(r"(?:^|&)o=(-?\d+\.\d+),(-?\d+\.\d+)", qs)
        try:
            import osm_tiles
            p = (osm_tiles.get_carta if m.group(1) else osm_tiles.get_tile)(OSM, int(m.group(2)), int(m.group(3)), (float(o.group(1)), float(o.group(2))) if o else None)
        except Exception as e:  # senza pyarrow/shapely o senza rete: il gioco resta sulla mappa satellitare
            print("osm:", e, flush=True); p = None
        if not p:
            self.send_error(404, "pezzo di mappa non disponibile"); return
        data = open(p, "rb").read()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def suoni(self):
        data, tag = pacco()
        if self.headers.get("If-None-Match") == tag:
            self.send_response(304); self.send_header("ETag", tag); self.end_headers(); return
        self.send_response(200); self.send_header("Content-Type", "application/octet-stream"); self.send_header("ETag", tag); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def focus(self, lat, lon):
        """La mappa satellitare di dettaglio attorno alla casa di un altro personaggio (la prima volta la scarica)."""
        try:
            import focus_map
            meta = focus_map.get_focus(CACHE, lat, lon)
        except Exception as e:
            print("focus:", e, flush=True); meta = None
        if not meta:
            self.send_error(404, "mappa di dettaglio non disponibile"); return
        data = json.dumps(meta).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def translate_path(self, path):
        p = path.split("?", 1)[0].split("#", 1)[0]
        if p.startswith("/cache/"):
            rel = os.path.normpath(p[len("/cache/"):]).lstrip("/")
            if rel.startswith(".."):
                return os.path.join(CACHE, "__none__")
            return os.path.join(CACHE, rel)
        return super().translate_path(path)

    def send_response(self, code, message=None):
        self.stato = code
        super().send_response(code, message)

    def end_headers(self):
        # i caratteri non cambiano mai: il browser non li richiede per una settimana. Il resto si controlla ogni volta
        fermo = self.path.endswith(".woff2") and self.stato in (200, 304)
        self.send_header("Cache-Control", "max-age=604800" if fermo else "no-cache")
        super().end_headers()


socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True
socketserver.ThreadingTCPServer.request_queue_size = 64  # il browser chiede decine di file insieme: con la coda di 5 qualcuno poteva restare fuori
with socketserver.ThreadingTCPServer(("", PORT), functools.partial(Handler, directory=WEB)) as srv:
    print(f"My Survival in ascolto su http://localhost:{PORT}", flush=True)
    srv.serve_forever()

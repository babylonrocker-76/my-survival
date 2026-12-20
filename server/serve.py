"""Server statico del gioco: /  -> web/,  /cache/ -> cache della mappa."""
import functools, http.server, os, socketserver

WEB = os.environ.get("WEB_ROOT", "/app/web")
CACHE = os.environ.get("MAP_CACHE", "/cache")
PORT = int(os.environ.get("PORT", "8080"))


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split("?", 1)[0].split("#", 1)[0]
        if p.startswith("/cache/"):
            rel = os.path.normpath(p[len("/cache/"):]).lstrip("/")
            if rel.startswith(".."):
                return os.path.join(CACHE, "__none__")
            return os.path.join(CACHE, rel)
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


socketserver.ThreadingTCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(("", PORT), functools.partial(Handler, directory=WEB)) as srv:
    print(f"My Survival in ascolto su http://localhost:{PORT}", flush=True)
    srv.serve_forever()

#!/bin/sh
# 1) crea la cache della mappa reale (solo al primo avvio, poi resta nel volume)
# 2) se non c'e' rete usa la mappa di riserva inclusa nell'immagine
# 3) avvia il server web del gioco
set -e
CACHE=${MAP_CACHE:-/cache}
if ! python /app/server/build_map.py "$CACHE"; then
  echo "Download non riuscito: uso la mappa di riserva inclusa."
  mkdir -p "$CACHE"
  cp /app/web/fallback/main.png /app/web/fallback/focus.png /app/web/fallback/meta.json "$CACHE"/
fi
exec python /app/server/serve.py

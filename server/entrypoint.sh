#!/bin/sh
# 1) crea la cache della mappa reale (solo al primo avvio, poi resta nel volume)
# 2) se non c'e' rete usa la mappa di riserva inclusa nell'immagine
# 3) avvia il server web del gioco
set -e
CACHE=${MAP_CACHE:-/cache}
# la mappa c'e' gia', altimetria compresa: parti subito, senza lasciare il gioco senza server mentre si controlla
if grep -q '"dem"' "$CACHE/meta.json" 2>/dev/null; then
  exec python /app/server/serve.py
fi
if ! python /app/server/build_map.py "$CACHE"; then
  if [ -f "$CACHE/meta.json" ]; then
    # non sovrascrivere una mappa reale gia' scaricata con quella di riserva
    echo "Aggiornamento della cache non riuscito: tengo la mappa gia' presente."
    exec python /app/server/serve.py
  fi
  echo "Download non riuscito: uso la mappa di riserva inclusa."
  mkdir -p "$CACHE"
  cp /app/web/fallback/*.png /app/web/fallback/meta.json "$CACHE"/
fi
exec python /app/server/serve.py

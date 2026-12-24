# i moduli in web/js diventano un solo game.js: una richiesta all'avvio invece di una cinquantina
FROM node:22-slim AS js
RUN npm install -g esbuild@0.25.12
COPY web/js/ /src/
RUN esbuild /src/game.js --bundle --format=esm --minify-whitespace --minify-syntax --charset=utf8 --log-level=error --outfile=/out/game.js

FROM python:3.12
# rasterio include GDAL: serve a leggere la mappa satellitare a pezzi (HTTP range)
# pyarrow e shapely: la mappa di dettaglio reale scaricata a pezzi dove vai (Overture Maps / OpenStreetMap)
RUN pip install --no-cache-dir rasterio==1.4.3 pillow numpy pyarrow==18.1.0 shapely==2.0.6
WORKDIR /app
COPY server/ /app/server/
COPY web/ /app/web/
RUN rm -r /app/web/js
COPY --from=js /out/ /app/web/js/
ENV MAP_CACHE=/cache PORT=8080 GDAL_DISABLE_READDIR_ON_OPEN=EMPTY_DIR GDAL_HTTP_MULTIRANGE=YES GDAL_HTTP_MERGE_CONSECUTIVE_RANGES=YES
VOLUME /cache
EXPOSE 8080
CMD ["/app/server/entrypoint.sh"]

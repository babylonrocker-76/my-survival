FROM python:3.12
# rasterio include GDAL: serve a leggere la mappa satellitare a pezzi (HTTP range)
# pyarrow e shapely: la mappa di dettaglio reale scaricata a pezzi dove vai (Overture Maps / OpenStreetMap)
RUN pip install --no-cache-dir rasterio==1.4.3 pillow numpy pyarrow==18.1.0 shapely==2.0.6
WORKDIR /app
COPY server/ /app/server/
COPY web/ /app/web/
ENV MAP_CACHE=/cache PORT=8080 GDAL_DISABLE_READDIR_ON_OPEN=EMPTY_DIR GDAL_HTTP_MULTIRANGE=YES GDAL_HTTP_MERGE_CONSECUTIVE_RANGES=YES
VOLUME /cache
EXPOSE 8080
CMD ["/app/server/entrypoint.sh"]

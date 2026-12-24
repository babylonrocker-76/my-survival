// Geografia, esagoni, mappa reale in cache, radiazioni.
import { START, STRIKES, WIND_BEARING, TOWNS, LAND, EMP_KM, WORLD } from './data.js';

// ---------- proiezione (km, origine Casatenovo, y verso sud) ----------
export const LAT0 = START.lat, LON0 = START.lon;
const KX = 111.32 * Math.cos(LAT0 * Math.PI / 180), KY = 110.57;
export const toKm = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KY];
export const toLL = (x, y) => [LON0 + x / KX, LAT0 - y / KY];

// ---------- esagoni (flat-top, coordinate assiali) ----------
export const BIG = 20;   // lato esagono mappa principale (km)
export const SUB = 1;    // lato esagono mappa secondaria (km)
export const TILE = 0.001; // lato di una casella della schermata di gioco (km) = 1 m
const S3 = Math.sqrt(3);
export const hexCenter = (q, r, s) => [s * 1.5 * q, s * S3 * (r + q / 2)];
export function hexRound(fq, fr) {
  const fs = -fq - fr;
  let q = Math.round(fq), r = Math.round(fr), s = Math.round(fs);
  const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - fs);
  if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
  return [q, r];
}
export const pixToHex = (x, y, s) => hexRound((2 / 3 * x) / s, (-1 / 3 * x + S3 / 3 * y) / s);
export const hexCorners = (cx, cy, s) => [...Array(6)].map((_, i) => [cx + s * Math.cos(i * Math.PI / 3), cy + s * Math.sin(i * Math.PI / 3)]);
export const HEX_DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
export const hexDist = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[0] + a[1] - b[0] - b[1]) + Math.abs(a[1] - b[1])) / 2;
export const key = (q, r) => q + ',' + r;

// ---------- hash deterministico ----------
export function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function rng(seed) { // generatore semplice
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

// ---------- mappa reale: caricamento + cache ----------
export const map = { layers: {}, dem: {}, meta: null };

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('my-survival-map', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
// La copia nel browser è solo una comodità: se non risponde entro pochi secondi si fa senza, e si riscarica dal server
const IDB_MAX = 4000; let idbKo = false;
function entro(p) {
  if (idbKo) return Promise.resolve(null);
  let t; const stop = new Promise(r => { t = setTimeout(() => { idbKo = true; console.warn('la cache del browser non risponde: ne faccio a meno'); r(null); }, IDB_MAX); });
  return Promise.race([p().catch(() => null), stop]).finally(() => clearTimeout(t));
}
const idbGet = k => entro(async () => { const db = await idb(); return new Promise(r => { const t = db.transaction('files').objectStore('files').get(k); t.onsuccess = () => r(t.result); t.onerror = () => r(null); }); });
const idbPut = (k, v) => entro(async () => { const db = await idb(); db.transaction('files', 'readwrite').objectStore('files').put(v, k); });

// Fra il browser e il server può esserci un tunnel o un proxy che limita le richieste (errore 429). Allora si aspetta
// quanto chiede lui (Retry-After) o, se non lo dice, sempre di più; da lì in poi i pezzi di mappa si chiedono uno al secondo.
export const freno = {
  fino: 0, prossima: 0, passo: 0, colpi: 0, ultimo: -1e9,
  libero() { const n = performance.now(); if (n < this.fino || n < this.prossima) return false; this.prossima = n + this.passo; return true; },
  colpito(res) { // ritorna i millisecondi da aspettare
    const n = performance.now(); if (n >= this.fino) this.colpi = n - this.ultimo > 300000 ? 1 : this.colpi + 1; // più 429 insieme contano per uno
    const h = res.headers.get('Retry-After'), s = h ? (+h || (Date.parse(h) - Date.now()) / 1000) : 0;
    const ms = Math.max(1000, s > 0 ? s * 1000 : Math.min(15000 * 2 ** (this.colpi - 1), 60000));
    this.ultimo = n; this.passo = 1000; this.fino = Math.max(this.fino, n + ms); return ms;
  },
};
// fetch che non aspetta per sempre: se per un po' non arriva niente interrompe e riprova; l'errore dice quale file (e.file)
export async function insisti(url, leggi, fermo = 20000, volte = 3) {
  for (let i = 1, piano = 0; ; i++) {
    const ac = new AbortController(); let t; const vivo = () => { clearTimeout(t); t = setTimeout(() => ac.abort(), fermo); };
    try {
      vivo(); const res = await fetch(url, { signal: ac.signal }); 
      if (res.status === 429 && piano++ < 8) { // non è un guasto: si aspetta e non conta come tentativo
        clearTimeout(t); i--; const ms = freno.colpito(res);
        globalThis.avvio?.passo(`troppe richieste insieme (errore 429), aspetto ${Math.ceil(ms / 1000)} secondi`);
        await new Promise(r => setTimeout(r, ms)); continue;
      }
      if (!res.ok) throw new Error(url + ' ' + res.status);
      return await leggi(res, vivo);
    } catch (e) {
      if (i >= volte) throw Object.assign(ac.signal.aborted ? new Error(`il server non risponde (${url})`) : e, { file: url });
      await new Promise(r => setTimeout(r, 500 * i));
    } finally { clearTimeout(t); }
  }
}

async function fetchProgress(url, onBytes) {
  let n = 0; // i byte già contati: se si riprova da capo non si contano due volte
  return insisti(url, async (res, vivo) => {
    const reader = res.body.getReader(), parts = []; let m = 0;
    for (; ;) { const { done, value } = await reader.read(); if (done) break; vivo(); parts.push(value); m += value.length; if (m > n) { onBytes(m - n); n = m; } }
    return new Blob(parts, { type: 'image/png' });
  });
}

// Carica la mappa (dalla cache del browser se è già stata scaricata e non è cambiata)
export async function loadMap(onProgress) {
  const meta = await insisti('cache/meta.json', r => r.json());
  map.meta = meta;
  let got = 0;
  const cached = await idbGet('meta');
  const fresh = cached && cached.built === meta.built;
  const files = Object.keys(meta.layers).flatMap(n => meta.dem ? [n, n + '_dem'] : [n]);
  for (const name of files) {
    const blob = fresh ? await idbGet(name) : null;
    let bmp = blob ? await createImageBitmap(blob).catch(() => null) : null; // una copia rovinata si riscarica
    if (bmp) { got += blob.size; onProgress(got, true); }
    else {
      const b2 = await fetchProgress('cache/' + name + '.png', b => { got += b; onProgress(got, false); });
      bmp = await createImageBitmap(b2); await idbPut(name, b2);
    }
    const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    const px = g.getImageData(0, 0, bmp.width, bmp.height).data;
    const isDem = name.endsWith('_dem');
    const cls = isDem ? new Uint16Array(bmp.width * bmp.height) : new Uint8Array(bmp.width * bmp.height);
    if (isDem) for (let i = 0; i < cls.length; i++) cls[i] = px[i * 4] * 256 + px[i * 4 + 1];
    else for (let i = 0; i < cls.length; i++) cls[i] = px[i * 4];
    if (name.endsWith('_dem')) { map.dem[name.slice(0, -4)] = { ...meta.layers[name.slice(0, -4)], z: cls, W: bmp.width, H: bmp.height }; continue; }
    map.layers[name] = { ...meta.layers[name], cls, W: bmp.width, H: bmp.height };
  }
  await idbPut('meta', meta);
  if (WORLD) await loadFocus(onProgress, got);
}
// un altro personaggio: la mappa di dettaglio dal satellite attorno alla sua casa (il server la scarica la prima volta)
async function loadFocus(onProgress, got) {
  try {
    onProgress(got, false, 'focus');
    // il server può metterci un paio di minuti la prima volta; oltre, si gioca con la mappa meno dettagliata
    const fm = await insisti(`focus/${WORLD.home.lat.toFixed(4)}_${WORLD.home.lon.toFixed(4)}.json`, r => r.json(), 180000, 1);
    for (const dem of fm.dem ? [false, true] : [false]) {
      const name = fm.name + (dem ? '_dem' : '');
      let blob = await idbGet(name);
      if (!blob) { blob = await fetchProgress('cache/' + name + '.png', b => { got += b; onProgress(got, false, 'focus'); }); await idbPut(name, blob); }
      const bmp = await createImageBitmap(blob), c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
      const px = g.getImageData(0, 0, bmp.width, bmp.height).data, n = bmp.width * bmp.height;
      if (dem) { const z = new Uint16Array(n); for (let i = 0; i < n; i++) z[i] = px[i * 4] * 256 + px[i * 4 + 1]; map.dem.focus = { ...fm, z, W: bmp.width, H: bmp.height }; }
      else { const cls = new Uint8Array(n); for (let i = 0; i < n; i++) cls[i] = px[i * 4]; map.layers.focus = { ...fm, cls, W: bmp.width, H: bmp.height }; }
    }
    if (!fm.dem) delete map.dem.focus;
  } catch (e) { delete map.layers.focus; delete map.dem.focus; console.warn('mappa di dettaglio non disponibile', e); }
}

function sampleLayer(L, lon, lat) {
  const c = Math.floor((lon - L.w) / L.res), r = Math.floor((L.n - lat) / L.res);
  if (c < 0 || r < 0 || c >= L.W || r >= L.H) return -1;
  return L.cls[r * L.W + c];
}
// quota (m) interpolata in un punto (km); 0 se l'altimetria non è disponibile
function sampleDem(D, lon, lat) {
  const fc = (lon - D.w) / D.res - .5, fr = (D.n - lat) / D.res - .5;
  const c = Math.floor(fc), r = Math.floor(fr);
  if (c < 0 || r < 0 || c >= D.W - 1 || r >= D.H - 1) return -1;
  const u = fc - c, v = fr - r, i = r * D.W + c, z = D.z;
  return (z[i] * (1 - u) + z[i + 1] * u) * (1 - v) + (z[i + D.W] * (1 - u) + z[i + D.W + 1] * u) * v;
}
export function elevAt(x, y) {
  const [lon, lat] = toLL(x, y);
  let v = map.dem.focus ? sampleDem(map.dem.focus, lon, lat) : -1;
  if (v < 0) v = map.dem.main ? sampleDem(map.dem.main, lon, lat) : -1;
  return Math.max(0, v);
}
// pendenza (dz/dx, dz/dy in m/m) attorno a un punto (km)
export function slopeAt(x, y, d = 0.03) {
  return [(elevAt(x + d, y) - elevAt(x - d, y)) / (2000 * d), (elevAt(x, y + d) - elevAt(x, y - d)) / (2000 * d)];
}
// neve di dicembre (inverno nucleare): copre tutto sopra i ~1100 m, a chiazze già da 800 m
export const snowLine = 1100;

// classe di suolo in un punto (km). Usa il dettaglio della Brianza dove disponibile.
export function landAt(x, y) {
  const [lon, lat] = toLL(x, y);
  let v = map.layers.focus ? sampleLayer(map.layers.focus, lon, lat) : -1;
  if (v < 0) v = map.layers.main ? sampleLayer(map.layers.main, lon, lat) : -1;
  if (v < 0) return 0;
  return v === 95 ? 90 : v;
}

// Composizione del suolo dentro un esagono (campionata su griglia)
export function hexComposition(cx, cy, s, step) {
  const cnt = {}; let n = 0;
  for (let y = cy - s; y <= cy + s; y += step) for (let x = cx - s; x <= cx + s; x += step) {
    const [q, r] = pixToHex(x - cx, y - cy, s);
    if (q || r) continue;
    const c = landAt(x, y); cnt[c] = (cnt[c] || 0) + 1; n++;
  }
  const list = Object.entries(cnt).map(([c, k]) => [+c, k / n]).sort((a, b) => b[1] - a[1]);
  return { list, dom: list[0] ? list[0][0] : 0, frac: c => (cnt[c] || 0) / (n || 1) };
}

// ---------- attacco: distruzione e radiazioni ----------
export const strikesKm = STRIKES.map(s => ({ ...s, xy: toKm(s.lon, s.lat) }));
// dentro il raggio dell'impulso elettromagnetico? (x, y in km)
export const empAt = (x, y) => strikesKm.some(s => Math.hypot(x - s.xy[0], y - s.xy[1]) < EMP_KM);
const WB = WIND_BEARING * Math.PI / 180, WX = Math.sin(WB), WY = -Math.cos(WB);

// 0..1: quanto è distrutta la zona
export function destructionAt(x, y) {
  let d = 0;
  for (const s of strikesKm) {
    const k = Math.cbrt(s.kt / 100);
    const dist = Math.hypot(x - s.xy[0], y - s.xy[1]) / k;
    d = Math.max(d, dist < 3 ? 1 : dist < 14 ? 1 - (dist - 3) / 14 : dist < 22 ? 0.2 * (22 - dist) / 8 : 0);
  }
  return Math.min(1, d);
}
// mSv/h all'aperto, al giorno 1 alle 7:00 (prima del decadimento)
export function radBaseAt(x, y) {
  let r = 0.02;
  for (const s of strikesKm) {
    const k = Math.cbrt(s.kt / 100);
    const dx = x - s.xy[0], dy = y - s.xy[1];
    const along = dx * WX + dy * WY, across = -dx * WY + dy * WX;
    const dist = Math.hypot(dx, dy);
    r += 60 * k * Math.exp(-dist / (4 * k));                     // area dell'esplosione
    if (along > -6) {                                             // pennacchio di ricaduta
      const sig = 6 + Math.max(0, along) * 0.28;
      r += 30 * k * Math.exp(-(across * across) / (2 * sig * sig)) * Math.exp(-Math.max(0, along) / (90 * k)) * (along < 0 ? Math.exp(along / 3) : 1);
    }
  }
  return r;
}
// decadimento t^-1.2 (regola di Way-Wigner); hours = ore dall'esplosione
export const decay = hours => Math.pow(Math.max(hours, 7) / 7, -1.2);

export function nearestTown(x, y, maxKm, minRank = 1) {
  let best = null, bd = maxKm;
  for (const [n, lat, lon, rank] of TOWNS) {
    if (rank < minRank) continue;
    const [tx, ty] = toKm(lon, lat); const d = Math.hypot(tx - x, ty - y) - rank * 2;
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
export const townsKm = TOWNS.map(([n, lat, lon, rank]) => ({ n, rank, xy: toKm(lon, lat) }));
export const landName = c => (LAND[c] || LAND[0]).n;
export const landColor = c => (LAND[c] || LAND[0]).c;

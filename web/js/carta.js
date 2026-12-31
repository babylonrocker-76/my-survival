// Segnaposti delle carte: dove sei, dove stai andando e dove potresti andare. Li usano la carta della zona,
// la mappa dell'esagono e la mappa principale, così un simbolo vuol dire la stessa cosa dappertutto.
const FONT = '"IBM Plex Sans",sans-serif';
export const COL = { goal: '#ff7a1a', meta: '#22313f', elenco: '#46627a', armi: '#5d6b1f', miss: '#a5670a', tu: '#1a5fb4', carta: '#fff8e6', scuro: '#14181c' };

export const coloreDi = id => /^miss:/.test(id || '') ? COL.miss : id === 'armeria' || /^armi:/.test(id || '') ? COL.armi : ''; // i posti dove si trovano armi hanno un colore loro

// disegni a tratto in un quadrato 24×24: gli stessi sulla carta (Path2D) e nell'elenco (svg)
const ICONE = {
  casa: 'M4 11l8-7 8 7M6.5 9.5V20h11V9.5M10 20v-6h4v6',
  albero: 'M12 21v-6M5 15h14l-3.5-5H17l-5-7-5 7h1.5z',
  barca: 'M3 14h18l-3 6H6zM7 14V9h8l2 5M11 9V5',
  cavallo: 'M7 20v-2C4 14 4 4 12 4s8 10 5 14v2M5.5 20h4M14.5 20h4',
  armi: 'M12 2v6M12 16v6M2 12h6M16 12h6M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12',
  monte: 'M2 20l7-13 4 7 2-3 7 9z',
  tenda: 'M3 20L12 5l9 15zM12 12l-4 8M12 12l4 8',
  bandiera: 'M6 21V4h12l-3 4 3 4H6',
  radio: 'M5 10h14v10H5zM8 10l8-6M9 15h.01M13 14h3M13 17h3',
  chiesa: 'M12 2v6M9.5 4.5h5M6 21v-8l6-5 6 5v8zM10.5 21v-4h3v4',
  strada: 'M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3',
  cascina: 'M4 21V10l8-6 8 6v11zM8 21v-8h8v8M8 13l8 8M16 13l-8 8',
  martello: 'M4 5h10l5 3v2h-5V9H4zM8 9h3v12H8z',
  tazza: 'M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 5V3M12 5V3',
  chiave: 'M20 6a5 5 0 0 1-7 6L7 20l-3-3 8-6a5 5 0 0 1 6-7l-3 3 2 2z',
  scudo: 'M12 2.5l8 3V11c0 5-3.5 8.5-8 10.5-4.5-2-8-5.5-8-10.5V5.5zM8.5 11.5l2.5 2.5 4.5-5',
  aereo: 'M12 3v18M3 12l9-4 9 4M9 20l3-2 3 2',
  missione: 'M12 4v10M12 19v.8',
  punto: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
};
const ICONA_DI = { miss: 'missione', faz: 'bandiera', banda: 'bandiera', lealisti: 'bandiera', casa: 'casa', barconi: 'barca', lago: 'barca', lagonord: 'barca', isola: 'casa', castello: 'casa', kayak: 'barca', pilota: 'aereo', hangar: 'aereo', aereo: 'aereo', campovolo: 'aereo', barca: 'barca', animali: 'cavallo', maneggio: 'cavallo', armeria: 'armi', rifugio: 'monte', nord: 'monte', centro: 'tenda', grande: 'tenda', campo: 'tenda', perche: 'tenda', elia: 'tenda', confine: 'bandiera', bk: 'bandiera', riparo: 'monte', staffetta: 'radio', piazza: 'chiesa', provinciale: 'strada', cascina: 'cascina', ferramenta: 'martello', bar: 'tazza', officina: 'chiave' };
export const iconaDi = id => ICONA_DI[String(id).split(':')[0]] || (/^armi:/.test(id || '') ? /carabinieri/.test(id) ? 'scudo' : 'armi' : '') || (/^capt:/.test(id || '') ? 'radio' : /^al/.test(id || '') ? 'albero' : 'punto');
export const iconaSvg = (ic, col = COL.elenco) => `<svg class="ico" viewBox="0 0 24 24" style="background:${col}" aria-hidden="true"><path d="${ICONE[ic]}"/></svg>`;
const tracciati = {};
function icona(c, ic, x, y, lato, col) {
  c.save(); c.translate(x - lato / 2, y - lato / 2); c.scale(lato / 24, lato / 24);
  c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.stroke(tracciati[ic] ||= new Path2D(ICONE[ic])); c.restore();
}

// segnaposto a goccia: la punta è il posto. Restituisce il centro della testa
function goccia(c, x, y, r, fill, bordo) {
  const cy = y - r * 1.75;
  c.beginPath(); c.arc(x, cy, r, Math.PI * .84, Math.PI * .16); c.lineTo(x, y); c.closePath();
  c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = bordo; c.stroke(); c.fillStyle = fill; c.fill();
  return cy;
}
function simbolo(c, m, x, y, lato, col) {
  if (m.num === undefined) return icona(c, m.ic, x, y, lato, col);
  c.font = `700 ${lato}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(m.num, x, y + 1);
}
const corto = (t, n = 30) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
const tocca = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// targhetta piena, leggibile su qualunque fondo; cerca un posto libero attorno al segnaposto
function targhetta(c, W, H, t, sub, x, y, r, presi, forte) {
  c.font = `700 ${forte ? 14 : 12}px ${FONT}`; const w1 = c.measureText(t).width; let w2 = 0;
  if (sub) { c.font = `500 ${forte ? 13 : 11}px ${FONT}`; w2 = c.measureText(sub).width; }
  const h = (forte ? 22 : 18) + (sub ? (forte ? 16 : 13) : 0), w = Math.max(w1, w2) + 14, top = y - r * 1.75 - h / 2;
  const posti = [[x + r + 6, top], [x - r - 6 - w, top], [x - w / 2, y + 7], [x - w / 2, y - r * 2.75 - h - 6]].map(([a, b]) => ({ x: a, y: b, w, h }));
  const dentro = b => b.x >= 4 && b.y >= 4 && b.x + b.w <= W - 4 && b.y + b.h <= H - 4;
  let b = posti.find(b => dentro(b) && !presi.some(p => tocca(p, b)));
  if (!b) { if (!forte) return; b = posti.find(dentro) || { ...posti[0], x: Math.max(4, Math.min(W - w - 4, posti[0].x)), y: Math.max(4, Math.min(H - h - 4, top)) }; }
  presi.push(b); c.beginPath(); c.roundRect(b.x, b.y, w, h, 4); c.fillStyle = forte ? COL.scuro : 'rgba(255,250,236,.95)'; c.fill();
  c.lineWidth = forte ? 2 : 1; c.strokeStyle = forte || 'rgba(34,49,63,.45)'; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = forte ? '#fff4dc' : COL.meta; c.font = `700 ${forte ? 14 : 12}px ${FONT}`; c.fillText(t, b.x + 7, b.y + (forte ? 12 : 9.5));
  if (sub) { c.fillStyle = forte ? '#ffc48f' : '#5b5648'; c.font = `500 ${forte ? 13 : 11}px ${FONT}`; c.fillText(sub, b.x + 7, b.y + h - (forte ? 10 : 8)); }
}

// o: { X, Y: da coordinate a pixel; me: [x, y] in pixel; mete: [{ id, n, ic, x, y, km }]; goal; sel; margini; frecce: anche le mete fuori vista }
// Restituisce i segnaposti disegnati [{ m, x, y, r }], per sapere su quale si clicca.
export function drawMete(c, W, H, o) {
  const { goal, sel, me } = o, M = { l: 24, t: 24, r: 24, b: 24, ...o.margini }, presi = [...o.presi || []], hit = [];
  const vede = (x, y) => x > 6 && y > 20 && x < W - 6 && y < H - 4;
  const P = m => [o.X(m.x), o.Y(m.y)];
  // dove il raggio verso un posto fuori vista esce dal riquadro utile
  const bordo = (x, y) => { const cx = (M.l + W - M.r) / 2, cy = (M.t + H - M.b) / 2, dx = x - cx, dy = y - cy, k = Math.min((W - M.r - M.l) / 2 / Math.max(1e-6, Math.abs(dx)), (H - M.b - M.t) / 2 / Math.max(1e-6, Math.abs(dy))); return [cx + dx * k, cy + dy * k, Math.atan2(dy, dx)]; };
  const freccia = (x, y, a, r, fill, m) => {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, r, .62, 6.283 - .62); c.lineTo(r * 1.6, 0); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = COL.carta; c.stroke(); c.fillStyle = fill; c.fill(); c.restore();
    if (m) simbolo(c, m, x, y, r * 1.25, fill === COL.goal ? COL.scuro : '#fff');
  };
  c.save(); c.setLineDash([]);
  for (const m of new Set([...o.mete, goal, sel])) if (m?.r) { // un posto che non sai dov'è: il cerchio in cui cercarlo
    const [x, y] = P(m), r = Math.abs(o.X(m.x + m.r) - x), g = m === goal; if (r < 8) continue;
    c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fillStyle = g ? 'rgba(255,122,26,.16)' : 'rgba(34,49,63,.1)'; c.fill();
    c.lineWidth = 5; c.strokeStyle = 'rgba(255,248,230,.75)'; c.stroke(); c.setLineDash([12, 8]); c.lineWidth = 2.5; c.strokeStyle = g ? COL.goal : COL.meta; c.stroke(); c.setLineDash([]);
  }
  if (goal) { // la linea da te all'obiettivo, col bordo chiaro per staccarsi da strade e sentieri
    const [x, y] = P(goal); c.lineCap = 'round'; c.beginPath(); c.moveTo(...me); c.lineTo(x, y);
    c.strokeStyle = 'rgba(20,24,28,.75)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = COL.goal; c.lineWidth = 4; c.stroke();
  }
  if (sel && sel !== goal) { const [x, y] = P(sel); c.setLineDash([3, 8]); c.lineCap = 'round'; c.beginPath(); c.moveTo(...me); c.lineTo(x, y); c.strokeStyle = COL.carta; c.lineWidth = 6; c.stroke(); c.strokeStyle = COL.meta; c.lineWidth = 3; c.stroke(); c.setLineDash([]); }
  // prima si prende il posto l'obiettivo, poi la scelta, poi le mete dalla più vicina (quelle già visitate per ultime): chi non ci sta diventa un puntino
  const altre = o.mete.filter(m => m !== goal && m !== sel).sort((a, b) => !!a.visto - !!b.visto || a.km - b.km), fila = [goal, sel !== goal && sel, ...altre].filter(Boolean), pieni = [], punti = [], fuori = [];
  for (const m of fila) {
    const [x, y] = P(m), r = m === goal ? 17 : m === sel ? 14 : 11, top = m === goal || m === sel;
    if (!vede(x, y)) { if (top || o.frecce) fuori.push([m, x, y]); continue; }
    if (!top && pieni.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 3)) { punti.push([m, x, y]); continue; }
    pieni.push({ m, x, y, r });
  }
  for (const [m, x, y] of punti) { c.beginPath(); c.arc(x, y, 4.5, 0, 6.283); c.lineWidth = 3; c.strokeStyle = COL.carta; c.stroke(); c.fillStyle = m.col || COL.meta; c.fill(); hit.push({ m, x, y, r: 8 }); }
  for (const q of pieni) presi.push({ x: q.x - q.r, y: q.y - q.r * 2.75, w: q.r * 2, h: q.r * 2.75 });
  presi.push({ x: me[0] - 14, y: me[1] - 14, w: 28, h: 28 });
  for (const q of [...pieni].sort((a, b) => (a.m === goal) - (b.m === goal) || a.y - b.y)) {
    const g = q.m === goal;
    if (g) { c.beginPath(); c.ellipse(q.x, q.y, 15, 8, 0, 0, 6.283); c.fillStyle = 'rgba(255,122,26,.3)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = COL.goal; c.stroke(); }
    const cy = goccia(c, q.x, q.y, q.r, g ? COL.goal : q.m.col || COL.meta, g ? COL.scuro : q.m === sel ? '#ffd84a' : COL.carta);
    simbolo(c, q.m, q.x, cy, q.r * 1.3, g ? COL.scuro : '#fff'); hit.push({ m: q.m, x: q.x, y: cy, r: q.r + 3 });
  }
  const usati = [];
  for (const [m, x, y] of fuori) {
    const [ex, ey, a] = bordo(x, y), g = m === goal, r = g ? 16 : m === sel ? 13 : 12;
    if (!g && m !== sel && usati.some(u => Math.hypot(u[0] - ex, u[1] - ey) < u[2] + r + 8)) continue;
    usati.push([ex, ey, r]); freccia(ex, ey, a, r, g ? COL.goal : m.col || COL.meta, m); hit.push({ m, x: ex, y: ey, r: r + 4 });
    presi.push({ x: ex - r - 4, y: ey - r - 4, w: r * 2 + 8, h: r * 2 + 8 }); if (g || m === sel) targhetta(c, W, H, corto(m.n), m.dist, ex, ey + r * 1.75, r + 8, presi, g ? COL.goal : '#ffd84a');
  }
  for (const q of pieni) { const g = q.m === goal, s = q.m === sel; targhetta(c, W, H, corto(q.m.n, g || s ? 34 : 24), g || s ? q.m.dist : '', q.x, q.y, q.r, presi, g ? COL.goal : s ? '#ffd84a' : ''); }
  if (!vede(...me)) { const [ex, ey, a] = bordo(...me); freccia(ex, ey, a, 12, COL.tu); c.font = `700 11px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('Tu', ex, ey + .5); }
  c.restore();
  return hit;
}
// tu: con la bussola (dir) una freccia che dice dove guardi, senza solo più o meno dove sei
export function drawTu(c, x, y, dir, incerto = 12, con = 0) { // con: quanti viaggiano con te, un puntino ciascuno
  for (let i = 0; i < con; i++) { const a = (dir ?? 0) + Math.PI + (i - (con - 1) / 2) * .62; c.beginPath(); c.arc(x + Math.cos(a) * 25, y + Math.sin(a) * 25, 4.5, 0, 6.283); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#b5432f'; c.fill(); }
  c.save(); c.translate(x, y); c.setLineDash([]);
  c.beginPath(); c.arc(0, 0, dir === null ? Math.max(12, incerto) : 19, 0, 6.283); c.fillStyle = 'rgba(26,95,180,.2)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(26,95,180,.7)'; c.stroke();
  c.beginPath(); if (dir === null) c.arc(0, 0, 6, 0, 6.283); else { c.rotate(dir); c.moveTo(15, 0); c.lineTo(-9, -9.5); c.lineTo(-4.5, 0); c.lineTo(-9, 9.5); c.closePath(); }
  c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = COL.tu; c.fill(); c.restore();
}
export function metaSotto(hit, x, y) { let b = null, bd = 1e9; for (const h of hit) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r && d < bd) { bd = d; b = h.m; } } return b; }

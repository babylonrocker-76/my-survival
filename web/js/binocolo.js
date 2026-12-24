// Il binocolo: fin dove arriva, cosa copre la vista e il disegno delle due lenti. Chi c'è da vedere lo decide game.js.

const TAU = Math.PI * 2, N = 2400; // direzioni in cui si guarda: a 400 m una ogni metro circa
// range: metri, di giorno col cielo limpido · dark: di notte, dove non c'è luce · px: pixel per metro · pan: metri al secondo · albero: quanto più in alto sei sul rifugio · read: secondi per riconoscere, poi per i dettagli
export const BINO = { range: 400, dark: 25, near: 12, px: 20, zmin: .6, zmax: 2.4, pan: 75, read: [.5, 2.4], eye: 1.65, horse: 1, albero: 8, life: 180 };

// L'orizzonte attorno a un punto: per ogni direzione, metro per metro, quanto in alto bisogna guardare per scavalcare quello che c'è prima.
// Contano la quota vera del terreno, i muri, gli alberi e le siepi: da una collina (o da cavallo) si vede oltre.
// tile(x, y) -> [altezza dell'ostacolo in m, a cosa appartiene]; elev(x, y) -> quota in m
export function horizon(x0, y0, eye, tile, elev) {
  const R = BINO.range + 20, rays = new Map(), z0 = elev(x0, y0) + eye;
  const idx = a => ((Math.round(a / TAU * N) % N) + N) % N;
  function cast(i) {
    const c = Math.cos(i / N * TAU), s = Math.sin(i / N * TAU), hor = new Float32Array(R + 2), vis = new Uint8Array(R + 2);
    let top = -1e9, za = z0 - eye, zb = elev(x0 + c * 8, y0 + s * 8), last = null, seen = 1, run = 0;
    vis[0] = 1; hor[0] = -1e9;
    for (let d = 1; d <= R; d++) {
      const k = d & 7; if (!k) { za = zb; zb = elev(x0 + c * (d + 8), y0 + s * (d + 8)); }
      const z = za + (zb - za) * k / 8, [h, of] = tile(Math.floor(x0 + c * d), Math.floor(y0 + s * d));
      hor[d] = top;
      const v = (z + Math.max(.9, h) - z0) / d >= top;
      run = of && of === last ? run + 1 : 0;
      vis[d] = seen = v || run && seen && (typeof of !== 'string' || run < 4) ? 1 : 0; // di un edificio che spunta si vede tutto il tetto, di un bosco solo i primi alberi
      last = of;
      top = Math.max(top, (z + (d > 1 ? h : 0) - z0) / d); // ciò che hai proprio davanti lo scosti o ti sporgi
    }
    const r = { hor, vis }; rays.set(i, r); return r;
  }
  return {
    x: x0, y: y0, eye,
    ray: (a, make = true) => rays.get(idx(a)) || (make ? cast(idx(a)) : null),
    // una casella: 1 si vede, 0 è coperta, -1 non ancora guardata
    at(x, y, make) { const d = Math.round(Math.hypot(x - x0, y - y0)); if (d > R) return 0; const r = this.ray(Math.atan2(y - y0, x - x0), make); return r ? r.vis[d] : -1; },
    // qualcosa alto h metri
    sees(x, y, h) { const d = Math.hypot(x - x0, y - y0); if (d < 2) return true; if (d > R) return false; return (elev(x, y) + h - z0) / d >= this.ray(Math.atan2(y - y0, x - x0)).hor[Math.round(d)] - .0005; },
  };
}

// dove stanno le lenti sullo schermo: due cerchi di raggio R, coi centri a distanza a dal mezzo
export function lenses(W, H) { const R = Math.min(H * .4, W * .3); return { cx: W / 2, cy: H * .45, R, a: R * .58 }; }
export const inLens = (g, x, y, k = 1) => Math.min(Math.hypot(x - g.cx + g.a, y - g.cy), Math.hypot(x - g.cx - g.a, y - g.cy)) < g.R * k;
function outline(c, g, grow = 0) {
  const R = g.R + grow, f = Math.acos(g.a / R);
  c.arc(g.cx - g.a, g.cy, R, f, TAU - f); c.arc(g.cx + g.a, g.cy, R, Math.PI + f, 3 * Math.PI - f); c.closePath();
}

// quello che da qui non si vede: più scuro, a macchie morbide
let shC = null;
export function drawHidden(c, hz, W, H, s, ox, oy, budget) {
  const x0 = Math.floor(ox / s) - 1, y0 = Math.floor(oy / s) - 1, w = Math.ceil(W / s) + 3, h = Math.ceil(H / s) + 3;
  shC ||= document.createElement('canvas'); if (shC.width !== w || shC.height !== h) { shC.width = w; shC.height = h; }
  const x = shC.getContext('2d', { willReadFrequently: true }), im = x.createImageData(w, h), D = im.data, t0 = performance.now();
  let make = true;
  for (let j = 0, i = 3; j < h; j++) { if (make && performance.now() - t0 > budget) make = false; // il resto al prossimo fotogramma
    for (let k = 0; k < w; k++, i += 4) if (hz.at(x0 + k + .5, y0 + j + .5, make) < 1) { D[i - 3] = 9; D[i - 2] = 11; D[i - 1] = 15; D[i] = 175; } }
  x.putImageData(im, 0, 0);
  c.save(); c.imageSmoothingEnabled = true; c.drawImage(shC, x0 * s - ox, y0 * s - oy, w * s, h * s); c.restore();
}

function label(c, txt, x, y, col, size = 13, al = 'center') {
  c.font = `600 ${size}px "IBM Plex Sans", sans-serif`; c.textAlign = al; c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(0,0,0,.85)';
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
}
// o: { W, H, k: 0..1 alzato, marks: [{ x, y, r, col, n, p: 0..1, sel }], hints: [{ a, col }], info: { t, l: [], col } | null, dist, dir, mag, ang, dots: [{ a, d, col }], range }
export function drawBino(c, o) {
  const g = lenses(o.W, o.H), { cx, cy, R, a } = g;
  c.save(); c.lineCap = 'round';
  for (const m of o.marks) { // chi vedi: angoli attorno, e un cerchio che si chiude mentre lo riconosci
    if (!inLens(g, m.x, m.y)) continue; const q = m.r, l = q * .4;
    for (const [w, st] of [[4, 'rgba(0,0,0,.55)'], [m.sel ? 2.4 : 1.6, m.col]]) { c.lineWidth = w; c.strokeStyle = st; c.beginPath();
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(m.x + i * q, m.y + j * (q - l)); c.lineTo(m.x + i * q, m.y + j * q); c.lineTo(m.x + i * (q - l), m.y + j * q); } c.stroke(); }
    if (m.p < 1) { c.lineWidth = 3; c.strokeStyle = m.col; c.beginPath(); c.arc(m.x, m.y, q + 9, -Math.PI / 2, -Math.PI / 2 + TAU * m.p); c.stroke(); }
    if (m.n) label(c, m.n, m.x, m.y - q - 8, m.col, 12);
  }
  // le tacche del reticolo
  c.strokeStyle = 'rgba(12,12,12,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 60, cy); c.lineTo(cx - 9, cy); c.moveTo(cx + 9, cy); c.lineTo(cx + 60, cy); c.moveTo(cx, cy + 9); c.lineTo(cx, cy + 40);
  for (let i = 1; i <= 4; i++) for (const q of [-1, 1]) { c.moveTo(cx + q * i * 14, cy - 4); c.lineTo(cx + q * i * 14, cy + 4); } c.stroke();
  // il nero attorno alle lenti
  for (const [gr, al] of [[-16, .2], [-10, .25], [-5, .35], [0, 1]]) { c.fillStyle = `rgba(5,6,7,${al})`; c.beginPath(); c.rect(-2, -2, o.W + 4, o.H + 4); outline(c, g, gr); c.fill('evenodd'); }
  c.strokeStyle = 'rgba(170,180,190,.16)'; c.lineWidth = 2; c.beginPath(); outline(c, g, 1); c.stroke();
  // qualcosa si muove fuori dall'inquadratura: una punta sul bordo, da quella parte
  for (const h of o.hints) { const ux = Math.cos(h.a), uy = Math.sin(h.a); let r = 0; while (inLens(g, cx + ux * (r + 4), cy + uy * (r + 4))) r += 4;
    c.save(); c.translate(cx + ux * (r + 16), cy + uy * (r + 16)); c.rotate(h.a); c.fillStyle = h.col; c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -8); c.lineTo(-6, 8); c.fill(); c.restore(); }
  // direzione, distanza e ingrandimento
  label(c, `${o.dist} m verso ${o.dir}`, cx, cy - R - 12 > 16 ? cy - R - 12 : 18, '#e8e2d6', 15);
  label(c, `${o.mag}×`, cx + a + R * .72, cy + R * .86, '#a9a294', 12);
  // dove stai guardando, visto dall'alto
  const qx = Math.max(62, cx - a - R - 8), qy = 62, qr = 46, P = d => Math.min(1, d / o.range) * qr;
  c.fillStyle = 'rgba(15,18,19,.92)'; c.beginPath(); c.arc(qx, qy, qr, 0, TAU); c.fill(); c.strokeStyle = 'rgba(200,205,200,.35)'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(qx, qy, qr / 2, 0, TAU); c.stroke();
  c.fillStyle = 'rgba(232,210,122,.28)'; c.beginPath(); c.moveTo(qx, qy); c.arc(qx, qy, qr, o.ang - .16, o.ang + .16); c.fill();
  for (const d of o.dots) { c.fillStyle = d.col; c.beginPath(); c.arc(qx + Math.cos(d.a) * P(d.d), qy + Math.sin(d.a) * P(d.d), 3, 0, TAU); c.fill(); }
  c.fillStyle = '#e8d27a'; c.beginPath(); c.arc(qx + Math.cos(o.ang) * P(o.dist), qy + Math.sin(o.ang) * P(o.dist), 2.5, 0, TAU); c.fill();
  c.fillStyle = '#4da3ff'; c.beginPath(); c.arc(qx, qy, 3.5, 0, TAU); c.fill(); label(c, 'N', qx, qy - qr + 12, '#cfc8b8', 11);
  // cosa hai riconosciuto
  if (o.info) {
    c.font = '600 16px "IBM Plex Sans", sans-serif'; let w = c.measureText(o.info.t).width; c.font = '13px "IBM Plex Sans", sans-serif'; for (const l of o.info.l) w = Math.max(w, c.measureText(l).width);
    const h = 32 + o.info.l.length * 18, y = Math.min(cy + R - h * .35, o.H - 150 - h); w = Math.min(o.W - 20, w + 32);
    c.fillStyle = 'rgba(15,16,18,.93)'; c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; c.beginPath(); c.roundRect(cx - w / 2, y, w, h, 8); c.fill(); c.stroke();
    c.textAlign = 'center'; c.fillStyle = o.info.col; c.font = '600 16px "IBM Plex Sans", sans-serif'; c.fillText(o.info.t, cx, y + 22, w - 20);
    c.fillStyle = '#d8d2c4'; c.font = '13px "IBM Plex Sans", sans-serif'; o.info.l.forEach((l, i) => c.fillText(l, cx, y + 41 + i * 18, w - 20));
  }
  if (o.k < 1) { c.fillStyle = `rgba(5,6,7,${1 - o.k})`; c.fillRect(0, 0, o.W, o.H); } // lo porti agli occhi
  c.restore();
}

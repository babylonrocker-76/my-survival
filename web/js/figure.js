// Figura del personaggio vista di fronte, per la schermata dell'equipaggiamento.
// eq: { testa, viso, intimo, vestiti, esterno, corazza, mani, piedi, schiena } con l'id dell'oggetto indossato (o null)
const SKIN = '#d8a98a', SKIN_D = '#b08066', HAIR = '#2f231b';

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
// colori dei capi: maglia/maglione e pantaloni
const TOPS = { abiti_lavoro: ['#3d4757', '#2a2e36'], vestiti_inv: ['#6a5140', '#3b4033'], mimetica: ['#5d6340', '#4d5336'] };
const EXTS = { giacca: '#4e5a3a', giacca_lavoro: '#4a4d53', tuta: '#c9ab2e', tuta_ignifuga: '#a4844a', tuta_nbc: '#5b6345', poncho: '#3c4836', mantello_lupo: '#6b625a' };

export function drawFigure(c, W, H, eq, wield) {
  const u = H / 100, cx = W / 2, X = v => cx + v * u, Y = v => v * u;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // ---- strumenti di disegno ----
  // tracciato morbido chiuso (Catmull-Rom) attraverso i punti
  const blob = (pts, k = 1) => () => {
    const n = pts.length, P = i => pts[(i + n) % n];
    c.moveTo(X(pts[0][0]), Y(pts[0][1]));
    for (let i = 0; i < n; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t = k / 6;
      c.bezierCurveTo(X(p1[0] + (p2[0] - p0[0]) * t), Y(p1[1] + (p2[1] - p0[1]) * t), X(p2[0] - (p3[0] - p1[0]) * t), Y(p2[1] - (p3[1] - p1[1]) * t), X(p2[0]), Y(p2[1]));
    }
    c.closePath();
  };
  const bounds = pts => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } return [a, b, d, e]; };
  // riempimento con luce da sinistra in alto, ombra a destra e in basso, bordo scuro sottile
  const shadeFill = (path, col, bx, opt = {}) => {
    const [x0, x1, y0, y1] = bx;
    c.beginPath(); path(); c.fillStyle = col; c.fill();
    c.save(); c.clip();
    const g = c.createLinearGradient(X(x0), 0, X(x1), 0);
    g.addColorStop(0, `rgba(255,236,214,${opt.hi ?? .2})`); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(0,0,12,.18)'); g.addColorStop(1, `rgba(0,0,12,${opt.lo ?? .45})`);
    c.fillStyle = g; c.fillRect(X(x0) - 2, Y(y0) - 2, (x1 - x0) * u + 4, (y1 - y0) * u + 4);
    const v = c.createLinearGradient(0, Y(y0), 0, Y(y1));
    v.addColorStop(0, 'rgba(255,255,255,.07)'); v.addColorStop(.6, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${opt.foot ?? .22})`);
    c.fillStyle = v; c.fillRect(X(x0) - 2, Y(y0) - 2, (x1 - x0) * u + 4, (y1 - y0) * u + 4);
    if (opt.after) opt.after();
    c.restore();
    c.beginPath(); path(); c.strokeStyle = 'rgba(8,7,6,.6)'; c.lineWidth = (opt.lw ?? .4) * u; c.stroke();
  };
  const shape = (pts, col, opt) => shadeFill(blob(pts, opt?.k ?? 1), col, bounds(pts), opt);
  // arto: linea centrale con spessori, chiusa con estremità arrotondate
  const limbPts = pts => {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r = pts[i][2];
      L.push([pts[i][0] + nx * r, pts[i][1] + ny * r]); R.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
    }
    const e = pts[pts.length - 1], f = pts[pts.length - 2], el = Math.hypot(e[0] - f[0], e[1] - f[1]), s0 = pts[0], s1 = pts[1], sl = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]);
    return [...L, [e[0] + (e[0] - f[0]) / el * e[2] * .7, e[1] + (e[1] - f[1]) / el * e[2] * .7], ...R.reverse(), [s0[0] - (s1[0] - s0[0]) / sl * s0[2] * .5, s0[1] - (s1[1] - s0[1]) / sl * s0[2] * .5]];
  };
  const stroke = (pts, col, w, close) => { c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i]; if (a.length) c.quadraticCurveTo(X(a[0]), Y(a[1]), X(b[0]), Y(b[1])); else c.lineTo(X(a), Y(b)); } if (close) c.closePath(); c.strokeStyle = col; c.lineWidth = w * u; c.stroke(); };
  const curve = (x0, y0, qx, qy, x1, y1, col, w) => { c.beginPath(); c.moveTo(X(x0), Y(y0)); c.quadraticCurveTo(X(qx), Y(qy), X(x1), Y(y1)); c.strokeStyle = col; c.lineWidth = w * u; c.stroke(); };
  const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r * u, 0, 6.283); c.fill(); };
  const oval = (x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(X(x), Y(y), rx * u, ry * u, rot, 0, 6.283); c.fill(); };
  // compatibilità con drawWeapon
  const poly = pts => () => { c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) c.lineTo(X(pts[i][0]), Y(pts[i][1])); c.closePath(); };
  const rrect = (x, y, w, h, r) => () => c.roundRect(X(x), Y(y), w * u, h * u, r * u);
  const paint = (path, col, x0 = -16, x1 = 16) => shadeFill(path, col, [x0, x1, 0, 100], { lw: .3 });
  const line = (pts, col, w) => stroke(pts, col, w);

  // ---- cosa indossa ----
  const ext = eq.esterno, suit = ext === 'tuta' || ext === 'tuta_ignifuga' || ext === 'tuta_nbc', puffer = ext === 'giacca', soft = ext === 'giacca_lavoro', jacket = puffer || soft;
  const EXT = EXTS[ext];
  const [topC, pantsC0] = eq.vestiti ? (TOPS[eq.vestiti] || ['#4b5160', '#2e3442']) : eq.intimo ? ['#7a8491', null] : [null, null];
  const pantsC = suit ? EXT : pantsC0 || (eq.intimo ? '#6c7582' : null);
  const bulk = puffer ? 1.8 : suit ? 1.2 : soft ? .9 : eq.vestiti ? .5 : 0;
  const sleeveC = suit || jacket ? EXT : topC;

  // ombra a terra
  const sg = c.createRadialGradient(X(0), Y(95.5), 0, X(0), Y(95.5), 18 * u); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; c.save(); c.translate(0, Y(95.5)); c.scale(1, .16); c.translate(0, -Y(95.5)); c.beginPath(); c.arc(X(0), Y(95.5), 18 * u, 0, 6.283); c.fill(); c.restore();

  // zaino: si vede dietro le spalle e ai fianchi
  if (eq.schiena) { shape([[-13 - bulk, 22], [-9, 17.6], [9, 17.6], [13 + bulk, 22], [14.2 + bulk, 44], [12 + bulk, 49], [-12 - bulk, 49], [-14.2 - bulk, 44]], '#4a5536', { k: .7 });
    shape([[-8, 18.4], [-6.5, 15.4], [6.5, 15.4], [8, 18.4]], '#3c4630', { k: .6 }); }
  // cappuccio della tuta, dietro la testa
  if (suit) shape([[-8.4, 16], [-9, 7], [-6, 1.2], [0, 0], [6, 1.2], [9, 7], [8.4, 16], [0, 19]], shade(EXT, .82), { k: 1 });

  // ---- gambe ----
  const legPts = s => [[s * 5, 53, 5.2], [s * 5.5, 62, 4.8], [s * 5.6, 70, 4], [s * 5.5, 75, 3.7], [s * 5.3, 83, 3.3], [s * 5.1, 89.5, 2.8]];
  for (const s of [-1, 1]) {
    const lp = limbPts(legPts(s));
    if (pantsC) shape(lp, pantsC, { k: .9, lo: .5 });
    else { shape(lp, SKIN, { k: .9 }); shape([[s * .2, 52], [s * 10.4, 52], [s * 10.6, 59], [s * 1, 59.5]], '#2a2c33', { k: .5 }); }
  }
  if (pantsC) { // pieghe: ginocchia, cavallo, piega del tessuto sulla scarpa
    for (const s of [-1, 1]) { curve(s * 3.6, 73.5, s * 5.4, 74.6, s * 7.2, 73.4, 'rgba(0,0,0,.3)', .35); curve(s * 4, 86.5, s * 5.2, 87.6, s * 6.6, 86.8, 'rgba(0,0,0,.28)', .3); curve(s * 6.6, 60, s * 6, 66, s * 6.3, 71, 'rgba(255,255,255,.05)', .5); }
    curve(0, 53.5, -.3, 55.6, -.8, 57.6, 'rgba(0,0,0,.35)', .35);
    if (eq.vestiti === 'vestiti_inv' && !suit) for (const s of [-1, 1]) shape([[s * 8.6, 62], [s * 10.6, 62], [s * 10.6, 67.4], [s * 8.4, 67.4]], shade(pantsC, 1.08), { k: .3, lw: .3 }); // tasche laterali
  }
  if (ext === 'tuta_ignifuga') for (const s of [-1, 1]) { stroke([[s * 1.6, 80], [s * 8.8, 80]], 'rgba(220,225,215,.85)', 1); }

  // ---- scarpe ----
  const shoe = { scarponi: ['#4a3626', 1], scarpe_trek: ['#6a5a42', .6], scarpe_citta: ['#1d1b1a', 0] }[eq.piedi] || (eq.piedi ? ['#2c2a28', .3] : null);
  for (const s of [-1, 1]) {
    if (!shoe) { shape([[s * 2.8, 89], [s * 7.4, 89], [s * 8.2, 94.6], [s * 2.2, 94.6]], SKIN, { k: .6 }); continue; }
    const top = 89 - shoe[1] * 4.5;
    shape([[s * 2.4, top], [s * 7.8, top], [s * 8.4, 91.5], [s * 9, 94.4], [s * 1.8, 94.4], [s * 2, 91.5]], shoe[0], { k: .6, hi: .26 });
    c.fillStyle = eq.piedi === 'scarpe_citta' ? '#0e0d0c' : '#2a2520'; c.fillRect(X(Math.min(s * 1.8, s * 9)), Y(94), 7.2 * u, .9 * u); // suola
    if (shoe[1] > .5) for (let y = top + 1; y < 91; y += 1.4) curve(s * 3.6, y, s * 5.1, y + .5, s * 6.6, y, 'rgba(225,210,180,.5)', .22); // lacci
    if (eq.piedi === 'scarpe_citta') oval(s * 4.2, 92.4, 1.6, .45, 'rgba(255,255,255,.18)');
  }

  // ---- busto: maglia o maglione ----
  const torso = (w, bot, sh = 0) => [[-3.6, 19.2], [-w + 1.2, 20.6 + sh], [-w - .6, 24], [-w + .5, 31], [-w + 2.4, 43], [-w + 1.6, bot - 2], [-w + 3, bot], [0, bot + .5], [w - 3, bot], [w - 1.6, bot - 2], [w - 2.4, 43], [w - .5, 31], [w + .6, 24], [w - 1.2, 20.6 + sh], [3.6, 19.2]];
  if (topC) {
    shape(torso(12.4 + bulk * .4, 56), topC, { k: .9 });
    if (eq.vestiti) { // girocollo a coste, orlo, pieghe del tessuto
      shape([[-4.2, 19.2], [0, 22.6], [4.2, 19.2], [4.6, 20.4], [0, 24.4], [-4.6, 20.4]], shade(topC, 1.15), { k: .5, lw: .3 });
      stroke([[-9.4, 54.2], [9.4, 54.2]], 'rgba(0,0,0,.3)', .35);
      curve(-6, 30, -3, 33, -5.8, 39, 'rgba(0,0,0,.16)', .45); curve(6.4, 29, 4, 34, 6, 40, 'rgba(0,0,0,.2)', .45); curve(-7, 47, 0, 49.5, 7, 47, 'rgba(0,0,0,.14)', .4);
      if (eq.vestiti === 'vestiti_inv') for (const x of [-6, -2, 2, 6]) stroke([[x, 26], [x * 1.05, 53]], 'rgba(255,255,255,.05)', .7); // trecce della lana
    } else for (let y = 27; y < 54; y += 3) stroke([[-10, y], [10, y]], 'rgba(255,255,255,.06)', .4);
  } else { // a torso nudo
    shape(torso(11.6, 54), SKIN, { k: .9 }); curve(-6.5, 30, -3, 32.5, -0.4, 30.6, 'rgba(90,50,30,.25)', .4); curve(6.5, 30, 3, 32.5, .4, 30.6, 'rgba(90,50,30,.25)', .4);
  }
  // ---- strato esterno ----
  if (puffer) { // giaccone imbottito: trapuntature curve, zip, collo alto, tasche
    const pts = torso(14.4, 62, -.4); shape(pts, EXT, { k: .9 });
    c.save(); c.beginPath(); blob(pts, .9)(); c.clip();
    for (const y of [27, 34, 41, 48, 55]) { curve(-15, y, -7, y + 1.4, -.4, y + .4, 'rgba(0,0,0,.28)', .4); curve(.4, y + .4, 7, y + 1.4, 15, y, 'rgba(0,0,0,.28)', .4); curve(-14, y - 3, -7, y - 2, -1, y - 2.6, 'rgba(255,255,255,.07)', 1.4); curve(1, y - 2.6, 7, y - 2, 14, y - 3, 'rgba(255,255,255,.04)', 1.4); }
    c.restore();
    stroke([[0, 21.5], [0, 61.6]], '#22281a', .55); stroke([[.5, 21.5], [.5, 61.6]], 'rgba(200,200,180,.25)', .2);
    shape([[-6, 17.4], [0, 19], [6, 17.4], [6.6, 22.4], [0, 24.4], [-6.6, 22.4]], shade(EXT, 1.06), { k: .5 });
    for (const s of [-1, 1]) { shape([[s * 4, 50], [s * 10.6, 49.4], [s * 10.8, 56.6], [s * 4.2, 57]], shade(EXT, .92), { k: .3, lw: .3 }); stroke([[s * 4.4, 50.8], [s * 10.2, 50.3]], 'rgba(0,0,0,.4)', .3); }
    shape([[-12.2, 59.6], [12.2, 59.6], [12, 62.4], [-12, 62.4]], shade(EXT, .82), { k: .3, lw: .3 });
  }
  if (soft) { // giacca da mezza stagione aperta sul maglione
    for (const s of [-1, 1]) {
      const pts = [[s * 3.8, 19.4], [s * 11.9, 20.6], [s * 13.6, 24], [s * 13.3, 31], [s * 11.4, 43], [s * 11.6, 57], [s * 10.6, 59.4], [s * 1.6, 59.8], [s * 2.6, 40], [s * 4.6, 25]];
      shape(pts, EXT, { k: .7 });
      shape([[s * 3.8, 19.2], [s * 7.4, 19.6], [s * 6.8, 27], [s * 4.4, 30]], shade(EXT, 1.12), { k: .5, lw: .3 }); // bavero
      shape([[s * 5, 47], [s * 10, 46.6], [s * 10.1, 52.6], [s * 5.2, 53]], shade(EXT, .9), { k: .25, lw: .25 });
      stroke([[s * 2.3, 31], [s * 1.8, 59.4]], 'rgba(170,170,165,.45)', .3); // zip aperta
    }
  }
  if (suit) {
    shape(torso(13.4, 57), EXT, { k: .9 }); stroke([[0, 22], [0, 56]], 'rgba(0,0,0,.45)', .45);
    curve(-8, 30, -4, 34, -7, 42, 'rgba(0,0,0,.2)', .6); curve(8, 30, 4.4, 35, 7.6, 43, 'rgba(0,0,0,.22)', .6); curve(-9, 52, 0, 54.5, 9, 52, 'rgba(0,0,0,.25)', .5);
    if (ext === 'tuta_ignifuga') stroke([[-11.4, 38], [11.4, 38]], 'rgba(220,225,215,.85)', 1.1);
    shape([[-11.2, 53.4], [11.2, 53.4], [11.2, 55.8], [-11.2, 55.8]], shade(EXT, .72), { k: .3, lw: .3 });
  }
  // giubbotto antiproiettile
  if (eq.corazza) {
    const v = eq.corazza === 'cotta_maglia' ? '#858c93' : '#363b2e';
    shape([[-10.8, 23], [-6.8, 21], [0, 26.6], [6.8, 21], [10.8, 23], [11.3, 37], [11, 50], [0, 51.6], [-11, 50], [-11.3, 37]], v, { k: .6 });
    for (const x of [-8.8, -3, 2.8]) { shape([[x, 40], [x + 5.6, 40], [x + 5.6, 47.4], [x, 47.4]], shade(v, 1.12), { k: .25, lw: .3 }); stroke([[x + .3, 41.6], [x + 5.3, 41.6]], 'rgba(0,0,0,.45)', .35); }
    for (let y = 26; y < 38; y += 2.2) stroke([[-7.4, y + 4], [7.4, y + 4]], 'rgba(0,0,0,.25)', .25);
  }
  // poncho: copre busto e braccia
  if (ext === 'poncho' || ext === 'mantello_lupo') {
    shape([[-4.2, 19], [-12, 20.8], [-18.6, 30], [-21.8, 58], [-11, 62], [0, 63], [11, 62], [21.8, 58], [18.6, 30], [12, 20.8], [4.2, 19]], EXT, { k: .7 });
    for (const x of [-15, -6, 6, 15]) curve(x * .35, 24, x * .8, 40, x, 60, 'rgba(0,0,0,.22)', .5);
    shape([[-5, 18.8], [0, 21.8], [5, 18.8], [5.2, 21], [0, 23.8], [-5.2, 21]], shade(EXT, .8), { k: .5, lw: .3 });
  }
  // spallacci dello zaino
  if (eq.schiena && ext !== 'poncho' && ext !== 'mantello_lupo') {
    for (const s of [-1, 1]) { shape([[s * 5.8, 19.6], [s * 9.4, 19.8], [s * 9.6, 30], [s * 9, 44.6], [s * 6.6, 44.6], [s * 7, 30]], '#2e3723', { k: .6, lw: .3 }); shape([[s * 7.1, 38.6], [s * 9.2, 38.6], [s * 9.2, 40.6], [s * 7.1, 40.6]], '#151515', { k: .2, lw: .2 }); }
    stroke([[-7.6, 33], [7.6, 33]], '#1f2618', .8); shape([[-1.2, 32.2], [1.2, 32.2], [1.2, 33.8], [-1.2, 33.8]], '#111', { k: .2, lw: .2 });
  }

  // ---- braccia e mani ----
  const handC = eq.mani ? '#262628' : SKIN;
  const handAt = s => [s * (15.7 + bulk * .45), 55.6];
  if (ext !== 'poncho' && ext !== 'mantello_lupo') for (const s of [-1, 1]) {
    const b = bulk * .45, ap = [[s * (11.6 + b * .5), 23.6, 3.3 + bulk * .5], [s * (13.6 + b), 31, 3 + bulk * .45], [s * (14.6 + b), 39.5, 2.7 + bulk * .4], [s * (15.3 + b), 46.5, 2.45 + bulk * .35], [s * (15.6 + b), 51.4, 2.2 + bulk * .3]];
    if (sleeveC) {
      shape(limbPts(ap), sleeveC, { k: .9, hi: s < 0 ? .24 : .1, lo: s < 0 ? .3 : .5 });
      curve(s * (13.6 + b), 38.4, s * (14.8 + b), 40.4, s * (16.2 + b), 39, 'rgba(0,0,0,.28)', .35); // piega del gomito
      if (puffer) for (const y of [30, 37, 44]) curve(s * (11.6 + b), y, s * (14 + b), y + 1, s * (16.8 + b), y - .4, 'rgba(0,0,0,.25)', .35);
      if (ext === 'tuta_ignifuga') stroke([[s * (12.6 + b), 44], [s * (17.8 + b), 44]], 'rgba(220,225,215,.85)', .9);
      shape([[s * (13.2 + b), 50.2], [s * (18 + b), 50.2], [s * (18 + b), 52.6], [s * (13.2 + b), 52.6]], shade(sleeveC, .78), { k: .4, lw: .3 }); // polsino
    } else shape(limbPts(ap.map(p => [p[0], p[1], p[2] * .85])), SKIN, { k: .9 });
    const [hx, hy] = handAt(s);
    shape([[hx - 2.1, 52.6], [hx + 2.1, 52.6], [hx + 2.4, 56], [hx + 1.6, 58.6], [hx, 59.4], [hx - 1.6, 58.6], [hx - 2.4, 56]], handC, { k: 1, hi: .25 });
    shape([[hx - s * 1.8, 54], [hx - s * 3, 55.6], [hx - s * 2.6, 57.2], [hx - s * 1.5, 56.4]], shade(handC, .92), { k: 1, lw: .25 }); // pollice
    for (const d of [-.7, .4, 1.4]) curve(hx + d * s, 57, hx + d * s, 58.2, hx + d * s * 1.1, 58.9, 'rgba(0,0,0,.28)', .2);
  } else for (const s of [-1, 1]) { const hx = s * 13.5; shape([[hx - 2, 60.6], [hx + 2, 60.6], [hx + 2.2, 63.4], [hx, 64.6], [hx - 2.2, 63.4]], handC, { k: 1 }); }

  // ---- collo e testa ----
  shape([[-3.2, 14.5], [3.2, 14.5], [3.4, 19.4], [0, 21.4], [-3.4, 19.4]], SKIN_D, { k: .8, hi: .1 });
  if (!suit) oval(0, 19.6, 3.4, 1.1, 'rgba(60,35,20,.25)');
  for (const s of [-1, 1]) shape([[s * 5.6, 8.6], [s * 7, 8.4], [s * 7.2, 11.6], [s * 6.2, 13.8], [s * 5.5, 13]], s < 0 ? SKIN : SKIN_D, { k: 1, lw: .3 });
  const headPts = [[0, 2.6], [4.6, 3.6], [6, 7.6], [5.9, 12], [4.6, 15.6], [2.2, 17.6], [0, 18], [-2.2, 17.6], [-4.6, 15.6], [-5.9, 12], [-6, 7.6], [-4.6, 3.6]];
  shape(headPts, SKIN, { k: 1, hi: .22, lo: .38, foot: .12, after: () => { // guance, barba di qualche giorno
    oval(-3.6, 13.2, 1.8, 1.2, 'rgba(200,90,70,.10)'); oval(3.6, 13.2, 1.8, 1.2, 'rgba(200,90,70,.08)');
    const bg = c.createLinearGradient(0, Y(12.5), 0, Y(18)); bg.addColorStop(0, 'rgba(40,30,25,0)'); bg.addColorStop(1, 'rgba(40,30,25,.32)');
    c.fillStyle = bg; c.fillRect(X(-6), Y(12.5), 12 * u, 6 * u);
  } });
  const face = eq.viso, masked = face === 'maschera' || face === 'maschera_nbc' || face === 'autorespiratore';
  if (!masked) {
    // sopracciglia, occhi, naso, bocca
    for (const s of [-1, 1]) {
      stroke([[s * 1.2, 8.6], [[s * 2.6, 7.7], [s * 4.3, 8.4]]], '#2e2219', .62);
      c.fillStyle = 'rgba(60,35,25,.22)'; c.beginPath(); c.ellipse(X(s * 2.7), Y(10.1), 1.7 * u, .9 * u, 0, 3.14, 6.283); c.fill(); // incavo dell'occhio
      oval(s * 2.7, 10.6, 1.25, .6, '#efe6da'); dot(s * 2.6, 10.6, .5, '#4a3a2a'); dot(s * 2.6, 10.6, .22, '#120d0a'); dot(s * 2.45, 10.4, .12, 'rgba(255,255,255,.8)');
      curve(s * 1.4, 10.4, s * 2.7, 9.5, s * 4, 10.4, 'rgba(30,20,15,.75)', .3);
    }
    if (face !== 'maschera_impro') {
      c.fillStyle = 'rgba(110,60,40,.28)'; c.beginPath(); c.moveTo(X(.3), Y(10.8)); c.quadraticCurveTo(X(1.4), Y(13.4), X(1.2), Y(14.1)); c.lineTo(X(.2), Y(14.2)); c.closePath(); c.fill(); // ombra del naso
      curve(-1.2, 14, 0, 14.6, 1.2, 14, 'rgba(90,50,35,.6)', .3); dot(-.6, 14, .18, 'rgba(60,30,20,.6)'); dot(.6, 14, .18, 'rgba(60,30,20,.6)');
      curve(-1.9, 16.1, 0, 15.8, 1.9, 16.1, '#6e3f33', .42); curve(-1.3, 16.5, 0, 17, 1.3, 16.5, 'rgba(160,90,75,.4)', .3);
    }
  }
  // capelli corti, con un po' di volume
  if (!eq.testa && !suit) {
    shape([[-6.3, 9.2], [-6.6, 5.6], [-5, 2.4], [-2, .9], [1.6, .8], [4.8, 2], [6.5, 5], [6.3, 9.2], [5.6, 7], [4.4, 5.6], [1, 5.2], [-2.6, 5.4], [-5, 6.6]], HAIR, { k: .9, hi: .14 });
    for (const [x0, x1] of [[-4, -1], [-1.6, 1.6], [1, 4.2]]) curve(x0, 2.6, (x0 + x1) / 2, 1.8, x1, 3, 'rgba(255,255,255,.08)', .3);
  }
  if (face === 'maschera_impro') { shape([[-5.9, 12.4], [0, 11.8], [5.9, 12.4], [5.4, 16.8], [2.6, 19], [0, 19.3], [-2.6, 19], [-5.4, 16.8]], '#b7ab93', { k: .9 }); for (const y of [14, 16]) stroke([[-4.8, y], [4.8, y]], 'rgba(0,0,0,.12)', .3); stroke([[-5.8, 13], [-7, 11.2]], '#ddd', .25); stroke([[5.8, 13], [7, 11.2]], '#ddd', .25); }
  if (masked) {
    shape([[-6.2, 7.6], [0, 5.6], [6.2, 7.6], [6.4, 13], [3.4, 18.8], [0, 19.6], [-3.4, 18.8], [-6.4, 13]], '#2c2e2a', { k: .9 });
    for (const s of [-1, 1]) { shape([[s * 1, 9.2], [s * 4.6, 9.2], [s * 4.8, 12.6], [s * 1, 12.6]], '#181917', { k: 1, lw: .3 }); const g = c.createRadialGradient(X(s * 2.9 - .6), Y(10.3), 0, X(s * 2.9), Y(10.9), 2 * u); g.addColorStop(0, '#dcecf3'); g.addColorStop(1, '#4f7488'); c.fillStyle = g; c.beginPath(); c.ellipse(X(s * 2.9), Y(10.9), 1.6 * u, 1.4 * u, 0, 0, 6.283); c.fill(); }
    shape([[-3.2, 15.2], [3.2, 15.2], [3.4, 18.6], [0, 20.4], [-3.4, 18.6]], face === 'autorespiratore' ? '#3a3d39' : '#575b52', { k: 1 }); oval(0, 17.8, 1.5, 1.3, '#1b1c1a');
    if (face === 'autorespiratore') stroke([[2.6, 19], [[6, 23], [11, 25]]], '#1e1e1e', 1.2);
  }
  // copricapo
  const head = eq.testa;
  if (head === 'berretto') {
    shape([[-6.5, 7.6], [-6.4, 3.4], [-3.6, .4], [0, -.4], [3.6, .4], [6.4, 3.4], [6.5, 7.6]], '#86302a', { k: .8 });
    shape([[-6.9, 5.4], [6.9, 5.4], [6.9, 8.4], [-6.9, 8.4]], '#6f2621', { k: .4, lw: .3 });
    for (let x = -5.8; x <= 5.8; x += 1.3) stroke([[x, 5.8], [x, 8]], 'rgba(0,0,0,.2)', .25);
    oval(0, -.3, 1.8, 1.5, '#a9443a');
  } else if (head === 'elmetto' || head === 'elmetto_bal') {
    shape([[-8, 8.4], [-7.6, 2.6], [-4, -.8], [0, -1.6], [4, -.8], [7.6, 2.6], [8, 8.4]], '#56613f', { k: .8 });
    shape([[-8.8, 7.2], [8.8, 7.2], [8.8, 9.2], [-8.8, 9.2]], '#465134', { k: .4, lw: .3 });
    stroke([[-6.2, 9], [[-5, 16], [0, 18.6]], [[5, 16], [6.2, 9]]], 'rgba(25,25,20,.7)', .4);
  } else if (head === 'elmo_cavaliere') {
    shape([[-8.2, 17.5], [-8.4, 7], [-7, 1.4], [-3.4, -1.6], [0, -2.2], [3.4, -1.6], [7, 1.4], [8.4, 7], [8.2, 17.5], [4.4, 20], [2, 11.5], [0, 10.6], [-2, 11.5], [-4.4, 20]], '#a9b0b6', { k: .6 });
    shape([[-7, 7.6], [7, 7.6], [7, 9], [-7, 9]], '#23272b', { k: .3, lw: .2 }); curve(0, -2, 5, -9, 11, -4, '#a3282a', 2.2);
  } else if (head === 'cappello') {
    oval(0, 6.8, 10.6, 2.3, '#5e4f35'); oval(0, 6.4, 10, 1.7, '#6b5a3c');
    shape([[-5.7, 6.8], [-5.6, 2], [-3, .2], [0, -.2], [3, .2], [5.6, 2], [5.7, 6.8]], '#7b6848', { k: .8 });
    shape([[-5.7, 4.6], [5.7, 4.6], [5.7, 6.2], [-5.7, 6.2]], '#463a27', { k: .3, lw: .25 });
  }
  if (suit && !head) { // cappuccio sulla testa, attorno al volto
    c.save(); c.beginPath(); blob([[-8.6, 16], [-9, 7], [-6, 1], [0, -.4], [6, 1], [9, 7], [8.6, 16], [6, 17], [6, 8], [3.6, 4.4], [0, 4], [-3.6, 4.4], [-6, 8], [-6, 17]], .9)(); c.fillStyle = EXT; c.fill();
    c.strokeStyle = 'rgba(8,7,6,.6)'; c.lineWidth = .4 * u; c.stroke(); c.restore();
    curve(-6, 8, 0, 3.6, 6, 8, 'rgba(0,0,0,.35)', .5);
  }

  // luce di contorno da sinistra, appena accennata
  c.save(); c.globalCompositeOperation = 'source-atop';
  const rim = c.createLinearGradient(X(-20), 0, X(-6), 0); rim.addColorStop(0, 'rgba(255,220,180,.10)'); rim.addColorStop(1, 'rgba(255,220,180,0)');
  c.fillStyle = rim; c.fillRect(0, 0, W, H); c.restore();

  // arma nella mano destra (a sinistra per chi guarda)
  const [whx, why] = handAt(-1);
  drawWeapon(c, X, Y, u, whx, why, wield, paint, poly, rrect, line);
  c.restore();
}
function drawWeapon(c, X, Y, u, hx, hy, w, paint, poly, rrect, line) {
  if (!w || w === 'pugni') return;
  const LONG = ['fucile', 'carabina', 'fucile_ass', 'balestra', 'pompa'], AXE = ['ascia', 'tomahawk', 'piccozza', 'ascia_pietra'], BLADE = ['machete', 'spada_castellano', 'coltello'];
  if (w === 'pistola') { paint(poly([[hx - 1, hy - 1.4], [hx - 7.6, hy - 1.4], [hx - 7.6, hy + .8], [hx - 1, hy + .8]]), '#232323', hx - 8, hx); paint(rrect(hx - 1.6, hy - .6, 2.2, 4, .5), '#2d2a27', hx - 2, hx + 1); return; }
  if (w === 'arco_compound') { c.beginPath(); c.moveTo(X(hx - 2), Y(hy - 17)); c.quadraticCurveTo(X(hx - 8), Y(hy), X(hx - 2), Y(hy + 17)); c.strokeStyle = '#2b2f2b'; c.lineWidth = 1.7 * u; c.stroke(); line([[hx - 2, hy - 17], [hx - 2, hy + 17]], '#d8d0c0', .25); for (const k of [-17, 17]) paint(rrect(hx - 3.4, hy + k - 1.4, 2.8, 2.8, 1.4), '#6a6f73', hx - 4, hx); return; }
  if (w === 'arco') { c.beginPath(); c.moveTo(X(hx - 2), Y(hy - 22)); c.quadraticCurveTo(X(hx - 9), Y(hy), X(hx - 2), Y(hy + 22)); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.2 * u; c.stroke(); line([[hx - 2, hy - 22], [hx - 2, hy + 22]], '#d8d0c0', .25); return; }
  if (LONG.includes(w)) { // portato in diagonale lungo il fianco
    c.save(); c.translate(X(hx), Y(hy)); c.rotate(-0.42); c.translate(-X(0), 0);
    paint(rrect(-1.1, -30, 2.2, 26, .5), '#252525', -1, 1); paint(rrect(-1.8, -6, 3.6, 13, 1.2), w === 'carabina' || w === 'fucile_ass' || w === 'pompa' ? '#2b2b2b' : '#5a3d24', -2, 2);
    if (w === 'balestra') paint(rrect(-7, -28, 14, 1.6, .6), '#3a3a3a', -7, 7);
    c.restore(); return;
  }
  c.save(); c.translate(X(hx), Y(hy)); c.rotate(-0.12); c.translate(-X(0), 0);
  if (AXE.includes(w)) { paint(rrect(-.9, -22, 1.8, 28, .6), '#7a5530', -1, 1); paint(poly([[-1, -22], [-7, -24.5], [-7.4, -16.5], [-1, -18.4]]), w === 'ascia_pietra' ? '#6d6a62' : '#9aa1a8', -7, -1); }
  else if (BLADE.includes(w)) { paint(rrect(-1, -1, 2, 5, .5), '#2a2420', -1, 1); paint(poly([[-1.1, -1], [1.1, -1], [1.6, w === 'coltello' ? -9 : -20], [-.4, w === 'coltello' ? -10.5 : -22]]), '#b9c0c6', -1, 2); }
  else if (w === 'lancia') { paint(rrect(-.8, -34, 1.6, 44, .5), '#7a5530', -1, 1); paint(poly([[-1.3, -34], [1.3, -34], [0, -40]]), '#8d9297', -1.5, 1.5); }
  else paint(rrect(-1.3, -20, 2.6, 25, 1), w === 'spranga' ? '#6d7277' : w === 'pala_pieghevole' ? '#3d4a3a' : '#6b4a2e', -1.4, 1.4);
  c.restore();
}

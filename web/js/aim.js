// Tiro a distanza sulla mappa: portate, tempi e disegno del mirino. La logica (chi vedi, chi colpisci) sta in game.js.

// portata in metri dell'arma impugnata, e quanti metri aggiunge l'ottica di precisione
export const REACH = { tomahawk: 7, pompa: 25, fucile: 35, carabina: 60, fucile_ass: 70, pistola: 25, balestra: 35, arco_compound: 40, arco: 30 };
export const SCOPE = { carabina: 40, fucile_ass: 30, balestra: 15 };
// steady: secondi per avere la mira ferma · cd: secondi fra un colpo e l'altro · fall: precisione persa al limite della portata · weak: danno perso al limite della portata
export const AIM = {
  pistola: { steady: .8, cd: .7, fall: .5, weak: .15 }, pompa: { steady: .8, cd: 1.1, fall: .35, weak: .65 }, fucile: { steady: 1, cd: 1.3, fall: .4, weak: .5 },
  fucile_ass: { steady: 1.1, cd: .45, fall: .45, weak: .1 },
  carabina: { steady: 1.6, cd: 1.8, fall: .35, weak: 0 }, balestra: { steady: 1.4, cd: 4, fall: .4, weak: .1 }, arco_compound: { steady: 1.3, cd: 1.7, fall: .4, weak: .1 },
  arco: { steady: 1.4, cd: 1.6, fall: .5, weak: .15 }, tomahawk: { steady: .7, cd: 1.2, fall: .4, weak: 0 },
};
// La mano con le armi: ogni famiglia si allena da sola, sparando con quelle armi (contro un bersaglio o sul serio).
// Stessi livelli delle abilità (LEVELS in skills.js): per livello +3% di centrare, mira ferma il 6% prima, ricarica il 5% più svelta.
export const FAMILIES = { archi: 'Archi', balestre: 'Balestre', pistole: 'Pistole', fucili: 'Fucili a cartucce', carabine: 'Carabine e fucili d\'assalto', lancio: 'Tomahawk' };
export const FAMILY_OF = { arco: 'archi', arco_compound: 'archi', balestra: 'balestre', pistola: 'pistole', fucile: 'fucili', pompa: 'fucili', carabina: 'carabine', fucile_ass: 'carabine', tomahawk: 'lancio' };
export const MANO = { acc: .03, steady: .06, cd: .05 };
// quanto si impara da un colpo d'allenamento: di più da lontano, poco sbagliando, quasi niente a bruciapelo o dopo troppi colpi nello stesso giorno
export function practiceXp(hit, d, reach, shotsToday) {
  if (d < 4) return .1;
  const far = Math.min(1, (d - 4) / Math.max(1, reach * .8 - 4));
  return (hit ? .7 + 1.5 * far : .3) * (shotsToday < 30 ? 1 : shotsToday < 60 ? .5 : .2);
}
// punti sul bersaglio di paglia: da 5 (bordo) a 10 (centro); con la mira buona i colpi si raccolgono al centro
export const ringPoints = p => Math.max(5, 10 - Math.floor(Math.random() * 7 * (1.25 - p)));
// frecce, dardi e tomahawk piantati in un bersaglio, dalla parte da cui hai tirato (a). x, y: il centro della casella, in px
export function drawStuck(c, x, y, s, a, n) {
  c.save(); c.translate(x, y); c.lineCap = 'round';
  for (let i = 0, m = Math.min(n, 7); i < m; i++) {
    c.save(); c.rotate(a + (i - (m - 1) / 2) * .2); const r0 = s * .2, r1 = s * (.85 + (i % 3) * .08);
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = Math.max(2.4, s * .11); c.beginPath(); c.moveTo(r0, 0); c.lineTo(r1, 0); c.stroke();
    c.strokeStyle = '#e2cf9f'; c.lineWidth = Math.max(1.2, s * .055); c.beginPath(); c.moveTo(r0, 0); c.lineTo(r1, 0); c.stroke();
    c.strokeStyle = '#d8573f'; c.lineWidth = Math.max(1.6, s * .1); c.beginPath(); c.moveTo(r1 - s * .16, 0); c.lineTo(r1, 0); c.stroke(); // l'impennaggio
    c.restore();
  }
  c.restore();
}
// quelli caduti a terra: distesi, un po' sparsi
export function drawFallen(c, x, y, s, a, n) {
  c.save(); c.translate(x, y); c.lineCap = 'round';
  for (let i = 0, m = Math.min(n, 5); i < m; i++) {
    c.save(); c.translate((i - (m - 1) / 2) * s * .16, ((i * 2) % 3 - 1) * s * .12 * (m > 1)); c.rotate(a + i * .55); const l = s * .55;
    for (const [w, col, x0, x1] of [[.17, 'rgba(0,0,0,.6)', -l, l], [.075, '#f3e2b0', -l, l], [.12, '#cfd6da', -l, -l * .8], [.15, '#ff5a3c', l * .62, l]]) { c.strokeStyle = col; c.lineWidth = Math.max(w * 14, s * w); c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke(); }
    c.restore();
  }
  c.restore();
}
const GIALLO = '#ffd84a';
// il segno su quello che hai tirato e devi riprendere. o: { n: quanti, a, giu: a terra, now, mira: stai mirando (più discreto) }
export function drawTiroMark(c, x, y, s, o) {
  const q = Math.max(s, 20) * (o.mira ? .7 : 1), k = .5 + .5 * Math.sin(o.now / 330), r = q * (.85 + .1 * k); // mentre miri è più piccolo: non deve coprire il bersaglio
  c.save(); if (o.giu) drawFallen(c, x, y, q, o.a, o.n);
  c.globalAlpha = o.mira ? .6 : .75 + .25 * k;
  for (const [w, col] of o.mira ? [[1.6, GIALLO]] : [[4.5, 'rgba(0,0,0,.55)'], [2.2, GIALLO]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke(); }
  c.globalAlpha = 1; if (o.n > 1 && !o.mira) label(c, `×${o.n}`, x + r + 9, y - r * .55, GIALLO, 13);
  c.restore();
}
export function drawTiroEdge(c, x, y, W, H, txt) {
  const a = Math.atan2(y - H / 2, x - W / 2), ex = Math.max(70, Math.min(W - 70, x)), ey = Math.max(60, Math.min(H - 140, y));
  c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = GIALLO; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(13, 0); c.lineTo(-7, -9); c.lineTo(-3, 0); c.lineTo(-7, 9); c.closePath(); c.stroke(); c.fill(); c.restore();
  label(c, txt, ex, ey + 26, GIALLO);
}
// probabilità di centrare. o: { d, reach, acc, skill, dodge, speed (m/s del bersaglio), steady 0..1, wind, bow, moving, horse, tired }
export function aimChance(id, o) {
  const A = AIM[id];
  let p = .92 + o.acc + .04 * o.skill - A.fall * Math.pow(Math.min(1, o.d / o.reach), 1.5) - o.dodge - Math.min(.2, o.speed * .03);
  if (o.bow) p -= .12 * o.wind;
  if (o.horse) p -= .12;
  if (o.tired) p -= .1;
  return Math.max(.03, Math.min(.97, p * (.4 + .6 * o.steady)));
}
export const aimDamage = (id, dmg, d, reach) => dmg * (1 - AIM[id].weak * Math.min(1, d / reach));

const COL = { foe: '#ff6b4a', calm: '#e8d27a', off: '#9b978c' };
function label(c, txt, x, y, col, size = 13) {
  c.font = `600 ${size}px "IBM Plex Sans", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(0,0,0,.85)';
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
}
// o: { W, H, me: [x, y], at: [x, y], s (px per metro), reach, marks: [{ x, y, d, foe, far, sel }], ok, steady, reload 0..1, line1, line2, lens: canvas | null, R, dpr }
export function drawAim(c, o) {
  const { me, at, s } = o;
  c.save(); c.lineCap = 'round';
  // fin dove arriva l'arma
  c.strokeStyle = 'rgba(232,210,122,.38)'; c.lineWidth = 1.5; c.setLineDash([7, 8]); c.beginPath(); c.arc(me[0], me[1], o.reach * s, 0, 6.283); c.stroke();
  // la linea di tiro
  const a = Math.atan2(at[1] - me[1], at[0] - me[0]), dist = Math.hypot(at[0] - me[0], at[1] - me[1]), r = o.lens ? o.R : 13 + (1 - o.steady) * 17;
  if (dist > r + s) { c.strokeStyle = o.ok ? 'rgba(255,107,74,.5)' : 'rgba(200,196,184,.3)'; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(me[0] + Math.cos(a) * s * .9, me[1] + Math.sin(a) * s * .9); c.lineTo(at[0] - Math.cos(a) * r, at[1] - Math.sin(a) * r); c.stroke(); }
  c.setLineDash([]);
  // i bersagli che vedi: angoli attorno a ognuno, una freccia al bordo per chi è fuori dallo schermo
  for (const m of o.marks) {
    const col = m.far ? COL.off : m.foe ? COL.foe : COL.calm;
    if (m.x < 0 || m.y < 0 || m.x > o.W || m.y > o.H) {
      const b = Math.atan2(m.y - o.H / 2, m.x - o.W / 2), ex = Math.max(26, Math.min(o.W - 26, m.x)), ey = Math.max(26, Math.min(o.H - 110, m.y));
      c.save(); c.translate(ex, ey); c.rotate(b); c.fillStyle = col; c.beginPath(); c.moveTo(11, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.fill(); c.restore();
      label(c, `${Math.round(m.d)} m`, ex, ey + 22, col, 11); continue;
    }
    if (m.sel && o.lens) continue;
    const q = Math.max(9, s * .75), l = q * .45;
    for (const [w, st] of [[4, 'rgba(0,0,0,.6)'], [2, col]]) { c.lineWidth = w; c.strokeStyle = st; c.beginPath();
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(m.x + i * q, m.y + j * (q - l)); c.lineTo(m.x + i * q, m.y + j * q); c.lineTo(m.x + i * (q - l), m.y + j * q); } c.stroke(); }
    if (!m.sel) label(c, `${Math.round(m.d)} m`, m.x, m.y + q + 14, col, 11);
  }
  // il mirino
  const [x, y] = at, col = o.ok ? COL.foe : '#efe7d6';
  if (o.lens) { // attraverso l'ottica: il bersaglio ingrandito
    c.save(); c.beginPath(); c.arc(x, y, o.R, 0, 6.283); c.clip(); c.drawImage(o.lens, x - o.R, y - o.R, o.R * 2, o.R * 2);
    const g = c.createRadialGradient(x, y, o.R * .72, x, y, o.R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); c.fillStyle = g; c.fillRect(x - o.R, y - o.R, o.R * 2, o.R * 2);
    c.strokeStyle = 'rgba(10,10,10,.85)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - o.R, y); c.lineTo(x + o.R, y); c.moveTo(x, y - o.R); c.lineTo(x, y + o.R); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); for (const [i, j] of [[-1, 0], [1, 0], [0, 1]]) { c.moveTo(x + i * o.R, y + j * o.R); c.lineTo(x + i * o.R * .55, y + j * o.R * .55); } c.stroke();
    c.restore();
    c.lineWidth = 6; c.strokeStyle = '#0d0e0f'; c.beginPath(); c.arc(x, y, o.R, 0, 6.283); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(232,226,210,.45)'; c.beginPath(); c.arc(x, y, o.R + 3.5, 0, 6.283); c.stroke();
    c.lineWidth = 2; c.strokeStyle = col; c.beginPath(); c.arc(x, y, 7 + (1 - o.steady) * 26, 0, 6.283); c.stroke();
  } else for (const [w, st] of [[5, 'rgba(0,0,0,.6)'], [2.2, col]]) {
    c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
    c.beginPath(); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { c.moveTo(x + i * (r - 5), y + j * (r - 5)); c.lineTo(x + i * (r + 8), y + j * (r + 8)); } c.stroke();
  }
  c.fillStyle = col; c.beginPath(); c.arc(x, y, 2.2, 0, 6.283); c.fill();
  if (o.reload > 0) { c.lineWidth = 3.5; c.strokeStyle = '#6fa3c9'; c.beginPath(); c.arc(x, y, r + (o.lens ? 9 : 13), -Math.PI / 2, -Math.PI / 2 + 6.283 * (1 - o.reload)); c.stroke(); } // sta ricaricando
  const below = y + r + 62 < o.H - 140, ty = below ? y + r + 30 : y - r - 34;
  if (o.line1) label(c, o.line1, Math.max(120, Math.min(o.W - 120, x)), ty, o.ok ? '#ffd9c9' : '#efe7d6', 15);
  if (o.line2) label(c, o.line2, Math.max(120, Math.min(o.W - 120, x)), ty + 18, '#cfc8b8', 12);
  c.restore();
}
// il colpo che parte: una scia fino al bersaglio e lo sbuffo dove arriva
export function drawShots(c, shots, toS, now) {
  for (const f of shots) {
    const k = (now - f.t) / f.ms, [x0, y0] = toS(f.x0, f.y0), [x1, y1] = toS(f.x1, f.y1);
    c.save(); c.lineCap = 'round';
    if (k < 1) { const h = Math.min(1, k * 1.15), b = Math.max(0, h - f.len); c.strokeStyle = f.quiet ? 'rgba(232,222,196,.95)' : 'rgba(255,226,150,.95)'; c.lineWidth = f.quiet ? 2.5 : 2;
      c.beginPath(); c.moveTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); c.lineTo(x0 + (x1 - x0) * h, y0 + (y1 - y0) * h); c.stroke(); }
    else { const p = Math.min(1, (now - f.t - f.ms) / 450); c.globalAlpha = 1 - p; c.fillStyle = f.hit && !f.fixed ? '#b8322a' : '#b9ab90';
      for (let i = 0; i < 7; i++) { const q = i * .9 + f.x1; c.beginPath(); c.arc(x1 + Math.cos(q) * (3 + p * 13), y1 + Math.sin(q) * (3 + p * 13), 2.6 * (1 - p) + .6, 0, 6.283); c.fill(); } }
    c.restore();
  }
}

// Le trappole: numeri e disegno. Ingredienti e descrizioni stanno in data.js (scheda «Trappole» di Crea), la logica in game.js.
// who: chi la fa scattare: s piccoli animali, m cani, lupi e capre, l orsi, maiali, mucche e cavalli, u uomini
// game: probabilità in 8 ore di prendere selvaggina piccola; big: di prendere un capriolo, una volpe o un cinghiale mentre sei lontano
// dmg: danni; hold: [secondi, minuti di gioco] per cui trattiene; area: raggio di ciò che esplode o brucia
// spot: probabilità che un uomo la veda in tempo; ground: dove si può mettere (terra, riva, fuori); r: a che distanza scatta
// arm: cosa serve per ricaricarla; shots: colpi prima di doverla ricaricare; once: usarla la distrugge; multi: resta sempre pronta
// brk: probabilità di rompersi scattando; you: ferisce anche te, se ci corri sopra
export const TRAPS = {
  laccio: { who: 's', game: .3, ground: 'fuori', brk: .2, mins: 5 },
  pietra: { who: 's', game: .4, ground: 'fuori', mins: 8 },
  trappola: { who: 's', game: .55, ground: 'fuori', mins: 8 },
  nassa: { who: '', game: .5, fish: 1, ground: 'riva', mins: 8 },
  gabbia: { who: 'sm', game: .7, hold: [900, 2880], ground: 'fuori', mins: 5, soft: 1 },
  cappio: { who: 'smu', big: .1, dmg: [2, 5], hold: [28, 240], spot: .4, ground: 'fuori', brk: .2, mins: 10, soft: 1 },
  frusta: { who: 'smlu', big: .06, dmg: [26, 40], spot: .4, mins: 12, brk: .15, you: 1 },
  frusta_lama: { who: 'smlu', big: .08, dmg: [48, 68], spot: .4, mins: 12, you: 1 },
  fossa: { who: 'mlu', big: .16, dmg: [35, 55], hold: [45, 600], spot: .25, ground: 'terra', mins: 25, you: 1 },
  tagliola: { who: 'mlu', big: .14, dmg: [22, 34], hold: [60, 480], spot: .3, mins: 5, limp: 1, you: 1 },
  chiodi: { who: 'mlu', dmg: [10, 18], spot: .3, limp: 1, multi: 1, you: 1 },
  rete_strappo: { who: 'mu', hold: [45, 360], spot: .3, mins: 15, soft: 1 },
  filo_barattoli: { who: 'smlu', alarm: 14, spot: .25, multi: 1, r: 1.1 },
  allarme_filo: { who: 'smlu', alarm: 30, scare: 1, light: 40, spot: .2, multi: 1, r: 1.2 },
  filo_arco: { who: 'mlu', gun: 'arco', dmg: [30, 42], arm: { frecce: 1 }, spot: .3, mins: 10, r: 1, you: 1, q: 1 },
  filo_balestra: { who: 'mlu', gun: 'balestra', dmg: [45, 62], arm: { dardi: 1 }, spot: .3, mins: 10, r: 1, you: 1, q: 1 },
  filo_pistola: { who: 'mlu', gun: 'pistola', dmg: [35, 50], arm: { mun9: 3 }, shots: 3, noise: 45, spot: .25, mins: 10, r: 1, you: 1 },
  filo_fucile: { who: 'mlu', gun: 'fucile', dmg: [65, 90], arm: { cartucce: 2 }, shots: 2, noise: 45, spot: .25, mins: 10, r: 1, you: 1 },
  filo_pompa: { who: 'mlu', gun: 'pompa', dmg: [68, 95], arm: { cartucce: 4 }, shots: 4, noise: 45, spot: .25, mins: 10, r: 1, you: 1 },
  filo_carabina: { who: 'mlu', gun: 'carabina', dmg: [60, 80], arm: { mun_carabina: 3 }, shots: 3, noise: 45, spot: .25, mins: 10, r: 1, you: 1 },
  filo_molotov: { who: 'mlu', dmg: [32, 45], area: 2.2, bomb: 'molotov', once: 1, noise: 40, spot: .3, r: 1, you: 1 },
  filo_granata: { who: 'mlu', dmg: [80, 100], area: 3.5, bomb: 'granata', once: 1, noise: 150, spot: .25, r: 1, you: 1 },
  filo_carica: { who: 'mlu', dmg: [90, 120], area: 4, bomb: 'carica', once: 1, noise: 150, spot: .2, r: 1, you: 1 },
};
export const TRAP_GROUPS = ['Selvaggina', 'Animali grossi e uomini', 'Allarmi', 'Armi a filo'];
const CLASS = { lepre: 's', volpe: 's', capriolo: 'm', camoscio: 'm', gatto: 's', gallina: 's', papera: 's', cigno: 'm', cane: 'm', branco: 'm', lupo: 'm', capra: 'm', agente: 'u', civile: 'u', bandito: 'u' };
export const trapClass = type => CLASS[type] || 'l';
// le esche: la verdura e il pane per la selvaggina, la carne per cani, lupi, volpi e orsi
export const BAIT = { game: ['mela', 'verdura', 'erbe', 'castagne', 'bacche', 'cracker', 'pane'], big: ['carne', 'pesce', 'carne_cotta', 'carne_salata'] };
export const baitFor = T => T.fish ? ['pane', 'carne', 'cracker'] : [...(T.game ? BAIT.game : []), ...(T.big || T.who.includes('m') && T.hold ? BAIT.big : [])];
// quanta selvaggina passa, secondo il terreno (classi di copertura del suolo)
export const GAME_LAND = { 10: 1.25, 20: 1.2, 30: 1, 40: 1, 90: 1.1, 95: 1.1, 100: .8, 60: .4, 70: .3, 50: .5 };
// le prede: [nome, peso relativo, cosa se ne ricava]
const SMALL = [['una lepre magra', 5, { carne: 2, pelle: 1 }], ['un coniglio selvatico', 6, { carne: 1, pelle: 1 }], ['un fagiano', 4, { carne: 1 }], ['una nutria', 2, { carne: 2, pelle: 1 }]];
const FISH = [['un cavedano', 5, { pesce: 1 }], ['due persici', 3, { pesce: 2 }], ['una trota', 2, { pesce: 2 }]];
const BIG = [['una volpe', 4, { carne: 1, pelle: 1 }], ['un capriolo', 4, { carne: 6, pelle: 2 }], ['un cinghiale', 3, { carne: 9, pelle: 1 }]];
function pick(L, R) { let r = R() * L.reduce((a, [, w]) => a + w, 0); for (const p of L) if ((r -= p[1]) <= 0) return { n: p[0], out: { ...p[2] } }; return { n: L[0][0], out: { ...L[0][2] } }; }
// un'ora di attesa: la preda presa, o null. o: { cls, skill, bait, crowd: altre trappole lì attorno, near: tu sei lì }
export function trapHour(id, o, R = Math.random) {
  const T = TRAPS[id], p8 = Math.min(.95, (T.game || T.big || 0) * (T.fish ? 1 : GAME_LAND[o.cls] ?? .6) * (1 + .15 * o.skill) * (o.bait ? 1.6 : 1) * (o.near ? .3 : 1) / Math.sqrt(1 + (o.crowd || 0)));
  if (!p8 || R() >= 1 - Math.pow(1 - p8, 1 / 8)) return null;
  const p = pick(T.fish ? FISH : T.game ? SMALL : BIG, R);
  if (T.game && !T.fish && o.skill >= 3 && R() < .3) { p.n = 'due conigli selvatici'; p.out = { carne: 2, pelle: 2 }; }
  return p;
}
// un uomo vede la trappola in tempo? Di notte e di corsa molto meno; chi le sa fare le nasconde meglio
export const spotChance = (T, { skill, night, run }) => (T.spot ?? .4) * (1 - .12 * skill) * (night ? .5 : 1) * (run ? .5 : 1);

// ---------- disegno ----------
// s0: lo stato della trappola ({ on, prey, esca }); senza stato (l'anteprima mentre la piazzi) è armata
export function drawTrap(c, id, px, py, s, s0) {
  const T = TRAPS[id], on = !s0 || s0.on !== false, q = s / 24, X = v => px + v * q, Y = v => py + v * q;
  const line = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w * q; c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); for (let i = 2; i < p.length; i += 2) c.lineTo(X(p[i]), Y(p[i + 1])); c.stroke(); };
  const dot = (col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r * q, 0, 6.283); c.fill(); };
  const ring = (col, w, x, y, r) => { c.strokeStyle = col; c.lineWidth = w * q; c.beginPath(); c.arc(X(x), Y(y), r * q, 0, 6.283); c.stroke(); };
  const spike = (x, y, a, l, col = '#d9c08e') => { const dx = Math.cos(a), dy = Math.sin(a); c.fillStyle = col; c.beginPath(); c.moveTo(X(x + dx * l), Y(y + dy * l)); c.lineTo(X(x - dy * 1.2), Y(y + dx * 1.2)); c.lineTo(X(x + dy * 1.2), Y(y - dx * 1.2)); c.fill(); };
  const wood = '#7a5a38', dark = '#4a3624', rope = '#c9b27c', steel = '#9aa0a6';
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (T.gun || T.bomb || T.alarm) { // il filo teso fra due paletti
    line('rgba(0,0,0,.25)', 1, 2, 14, 22, 14); line(on ? '#d8cfb4' : 'rgba(216,207,180,.45)', .7, ...(on ? [2, 12, 22, 12] : [2, 12, 8, 17, 14, 15]));
    dot(dark, 2, 12, 1.8); dot(dark, 22, 12, 1.8);
  }
  switch (id) {
    case 'laccio': line(wood, 2, 4, 20, 9, 5); line(rope, .9, 9, 5, 14, 10); on ? ring(rope, 1.1, 15, 14, 4.5) : line(rope, 1, 14, 10, 17, 18, 13, 19); break;
    case 'pietra': dot('rgba(0,0,0,.3)', 13, 14, 8); c.fillStyle = '#8b8780'; c.beginPath(); c.ellipse(X(12), Y(on ? 11 : 12.5), 8.5 * q, (on ? 6 : 7.5) * q, .3, 0, 6.283); c.fill(); c.fillStyle = '#a5a099'; c.beginPath(); c.ellipse(X(10.5), Y(9), 4.5 * q, 2.5 * q, .3, 0, 6.283); c.fill();
      if (on) { line(wood, 1.6, 11, 21, 13, 14); line(wood, 1.4, 7, 19, 16, 18); } break;
    case 'trappola': case 'gabbia': { const g = id === 'gabbia', col = g ? steel : wood; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(X(4), Y(5), 17 * q, 16 * q);
      for (let k = 0; k <= 5; k++) { line(col, g ? .7 : 1.5, 4 + k * 3.2, 4, 4 + k * 3.2, 20); if (g || k % 2 === 0) line(col, g ? .7 : 1.5, 4, 4 + k * 3.2, 20, 4 + k * 3.2); }
      line(g ? '#c4c9ce' : dark, 2, ...(on ? [20, 4, 23, 1] : [20, 4, 20, 20])); break; }
    case 'nassa': c.fillStyle = 'rgba(60,90,105,.5)'; c.beginPath(); c.ellipse(X(12), Y(12), 11 * q, 7 * q, 0, 0, 6.283); c.fill(); for (let k = 0; k < 6; k++) { c.strokeStyle = wood; c.lineWidth = q; c.beginPath(); c.ellipse(X(5 + k * 2.8), Y(12), 1.4 * q, (6 - k * .7) * q, 0, 0, 6.283); c.stroke(); }
      line(wood, 1.2, 5, 6, 20, 10); line(wood, 1.2, 5, 18, 20, 14); line(rope, .9, 20, 12, 23, 22); break;
    case 'cappio': line(wood, 2.4, 3, 21, 4, 9, ...(on ? [11, 4] : [2, 1])); if (on) { line(rope, 1, 11, 4, 14, 9); ring(rope, 1.3, 15, 15, 5.5); } else line(rope, 1, 2, 1, 6, 8, 5, 13); break;
    case 'frusta': case 'frusta_lama': { const a = on ? -.35 : .75, bx = 3, by = 18, L = 19, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L * (on ? 1 : -1);
      dot(dark, bx, by, 2.4); line('rgba(0,0,0,.3)', 3, bx + 1, by + 1, ex + 1, ey + 1); line(wood, 2.4, bx, by, ex, ey);
      const an = Math.atan2(ey - by, ex - bx), n = id === 'frusta' ? 5 : 1;
      for (let k = 0; k < n; k++) { const f = id === 'frusta' ? .45 + k * .13 : .92; spike(bx + (ex - bx) * f, by + (ey - by) * f, an + 1.57, id === 'frusta' ? 5 : 8.5, id === 'frusta' ? undefined : '#dfe4e8'); }
      if (id === 'frusta_lama') line(rope, 1.6, ex - 2.5, ey + 1.5, ex + .5, ey - 1);
      if (on) line(rope, .8, ex, ey, 21, 21, 6, 22); break; }
    case 'fossa': if (on) { c.fillStyle = '#5a4a33'; c.beginPath(); c.ellipse(X(12), Y(12), 11.5 * q, 11 * q, 0, 0, 6.283); c.fill(); for (let k = 0; k < 5; k++) line(wood, 1.2, 2 + k, 4 + k * 4, 22 - k, 5 + k * 3.6); for (let k = 0; k < 9; k++) dot(k % 2 ? '#7d6b3e' : '#66713f', 4 + (k * 7) % 17, 4 + (k * 5) % 17, 2); }
      else { dot('#6b5638', 12, 12, 12); dot('#1d1610', 12, 12, 10); for (let k = 0; k < 6; k++) spike(6 + (k % 3) * 5.5, 9 + (k / 3 | 0) * 8, -1.57, 5.5); } break;
    case 'tagliola': line('#6d6f72', 1, 12, 12, 22, 22); if (on) { ring(steel, 1.8, 12, 12, 8); for (let k = 0; k < 12; k++) spike(12 + Math.cos(k * .5236) * 8, 12 + Math.sin(k * .5236) * 8, k * .5236 + 3.1416, 3, '#c9ced3'); dot('#6d6f72', 12, 12, 2.8); }
      else { for (const y of [11, 13]) line(steel, 1.8, 4, y, 20, y); for (let k = 0; k < 6; k++) { spike(5.5 + k * 2.7, 11, 1.57, 3, '#c9ced3'); spike(6.5 + k * 2.7, 13, -1.57, 3, '#c9ced3'); } } break;
    case 'chiodi': c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X(3), Y(6), 20 * q, 15 * q); for (const y of [4, 12]) { c.fillStyle = '#8b6a44'; c.fillRect(X(2), Y(y), 20 * q, 7 * q); for (let k = 0; k < 10; k++) { const x = 4 + (k % 5) * 4, yy = y + 2 + (k / 5 | 0) * 3.2; line('rgba(0,0,0,.5)', .8, x, yy, x + 1.5, yy + 1.2); dot('#d7dbdf', x, yy, .8); } } break;
    case 'rete_strappo': c.globalAlpha *= on ? .75 : 1; for (let k = 0; k <= 6; k++) { line(rope, .7, 2 + k * 3.3, on ? 2 : 5, 2 + k * 3.3, on ? 22 : 19); line(rope, .7, 2, 2 + k * 3.3, 22, 2 + k * 3.3); } for (const [x, y] of [[2, 2], [22, 2], [2, 22], [22, 22]]) dot(on ? dark : '#77736c', x, y, 2); break;
    case 'filo_barattoli': for (const x of [7, 12, 17]) { c.fillStyle = '#a9adb0'; c.fillRect(X(x - 1.6), Y(12.5), 3.2 * q, 4.5 * q); c.fillStyle = '#b0463a'; c.fillRect(X(x - 1.6), Y(14), 3.2 * q, 1.5 * q); } break;
    case 'allarme_filo': { const lit = s0?.until > 0 && s0.lit; c.fillStyle = '#2f3338'; c.fillRect(X(8), Y(3), 8 * q, 6 * q); dot(lit ? '#fff3b0' : '#8d8a6a', 12, 6, 2.4); line('#b8322a', .8, 16, 6, 20, 9, 22, 12); break; }
    case 'filo_molotov': c.fillStyle = '#5d7a4a'; c.fillRect(X(9), Y(3), 6 * q, 8 * q); c.fillRect(X(11), Y(0), 2 * q, 4 * q); dot('#e8c84a', 12, 1, 1.6); break;
    case 'filo_granata': dot('#4b5a34', 12, 7, 4); line('#c9ced3', 1.2, 12, 3, 16, 5, 15, 12); break;
    case 'filo_carica': c.fillStyle = '#8a5a3a'; c.fillRect(X(6), Y(3), 12 * q, 7 * q); line('#2a2622', 1, 10, 3, 10, 10); line('#2a2622', 1, 14, 3, 14, 10); line('#b8322a', .9, 18, 6, 21, 8, 22, 12); break;
  }
  if (T.gun) { // l'arma legata al cavalletto, puntata lungo il filo
    line(wood, 1.8, 6, 9, 9, 1); line(wood, 1.8, 18, 9, 15, 1);
    if (T.gun === 'arco') { c.strokeStyle = '#6e4a2c'; c.lineWidth = 1.8 * q; c.beginPath(); c.arc(X(12), Y(1), 9 * q, .35, 2.79); c.stroke(); line(rope, .7, 3.5, 4, 12, on ? 1 : 4, 20.5, 4); if (on) line('#e2cf9f', 1, 12, 0, 12, 11); }
    else if (T.gun === 'balestra') { line('#3b2c1e', 2.6, 12, 0, 12, 10); line(steel, 1.6, 4, 6, 12, 9, 20, 6); if (on) line('#e2cf9f', .9, 12, 3, 12, 12); }
    else if (T.gun === 'pistola') { line('#26282b', 3, 12, 3, 12, 9); line('#3a3d41', 2.6, 12, 3, 15, 3); }
    else { line('#5b3f29', 3.2, 12, 0, 12, 4); line('#26282b', T.gun === 'fucile' ? 2.6 : 1.8, 12, 4, 12, 11.5); if (T.gun === 'pompa') line('#5b3f29', 2.8, 12, 7, 12, 9); }
  }
  if (s0?.esca && on) dot('#b8453a', 13, 14, 1.8);
  if (s0?.prey) { c.fillStyle = T.fish ? '#8fa3ad' : '#8a6d4c'; c.beginPath(); c.ellipse(X(12), Y(13), 6 * q, 3.4 * q, .3, 0, 6.283); c.fill(); if (T.fish) spike(6, 11, 3.5, 4, '#8fa3ad'); else { dot('#75593b', 17.5, 14.5, 2.4); line('#75593b', 1.2, 18, 13, 16, 9.5); } }
  c.restore();
}
// quello che si vede sopra chi è preso: la rete, le sbarre, la corda
export function drawHeld(c, id, x, y, s, now) {
  const w = Math.sin(now / 130) * s * .03; c.save(); c.translate(x + w, y); c.lineCap = 'round';
  if (id === 'rete_strappo' || id === 'gabbia') { c.strokeStyle = id === 'gabbia' ? 'rgba(170,176,182,.9)' : 'rgba(214,192,138,.9)'; c.lineWidth = Math.max(1, s * .035); const R = s * .7;
    for (let k = -3; k <= 3; k++) { const d = R * k / 3.5, h = id === 'gabbia' ? R * .9 : Math.sqrt(R * R - d * d); c.beginPath(); c.moveTo(d, -h); c.lineTo(d, h); c.moveTo(-h, d); c.lineTo(h, d); c.stroke(); } }
  else if (id === 'cappio') { c.strokeStyle = '#d2bb84'; c.lineWidth = Math.max(1.5, s * .06); c.beginPath(); c.ellipse(0, 0, s * .34, s * .26, .4, 0, 6.283); c.moveTo(s * .3, s * .1); c.lineTo(s * .75, s * .5); c.stroke(); }
  c.restore();
}

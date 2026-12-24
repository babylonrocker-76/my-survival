// La corrente: chi la produce, chi la tiene da parte, chi la consuma, e come si disegna.
// Qui i numeri, il bilancio di un impianto minuto per minuto e il disegno; chi è collegato a cosa e i pannelli stanno in game.js.
// Potenze in watt, energia in wattora (Wh), benzina in litri.

export const CAVO = 15; // metri: fin dove arriva una prolunga, fra un apparecchio e l'altro o fino alla porta di un edificio

// sorgenti. Generatori: w potenza, tank serbatoio, idle/full litri all'ora a vuoto e a pieno carico.
// Pannelli: sun watt col sole pieno. Batterie: store capienza, out quanto danno, chg quanto accettano in carica
export const SRC = {
  generatore_p: { w: 2000, tank: 5, idle: .25, full: .9 },
  generatore: { w: 1000, tank: 4, idle: .25, full: .75 },
  pannello_p: { sun: 100 },
  solare: { sun: 150, store: 350, out: 200, chg: 150 },
  accumulo: { store: 1000, out: 1000, chg: 500 },
  accu_auto: { store: 400, out: 200, chg: 120 },
};
// utenze, dalla prima che si salva all'ultima se la corrente non basta per tutte. piastra: consuma solo quando cucini (cook, Wh)
export const LOAD = {
  allarme: { w: 5 }, casa: { w: 60 }, luci: { w: 20 }, generatore: { w: 10 }, solare: { w: 15 }, cb: { w: 15 }, pompa: { w: 300 }, stufetta: { w: 700 }, piastra: { w: 0, cook: 150 },
};
const ORDER = Object.keys(LOAD);
export const isEnergy = id => !!(SRC[id] || LOAD[id]);
export const POMPA = { tank: 20, mins: 10 }; // litri nel serbatoio della pompa, minuti per litro
export const RIC = { drone: { wh: 60, mins: 45 }, powerbank: { wh: 75, mins: 60 }, batteria: { wh: 20, mins: 60 }, auto: { wh: 400, mins: 90 } };

// quanto rende un pannello: altezza del sole (gradi), nuvole, nebbia, e il fumo che da dicembre oscura il cielo. 0-1
export function sunK(elev, w) {
  if (elev <= 0) return 0;
  return Math.min(1, .15 + elev / 24) * (1 - .7 * w.cloud) * (1 - .5 * w.fog) * (1 - .3 * w.precip) * .85;
}
// cenere e neve si posano sul vetro (0 pulito, 1 coperto): quanto si sporca in un minuto
export const dirtRate = (w, day) => (day <= 4 ? .012 : .003) / 60 + (w.phase === 'neve' ? .35 : w.phase === 'nevischio' ? .1 : 0) * w.precip / 60;
export const panelW = (s, sun) => (SRC[s.id].sun || 0) * (s.inn ? 0 : sun) * (1 - .92 * (s.dirt || 0));

const isGen = s => !!SRC[s.id]?.tank;
export const genOn = s => isGen(s) && !!s.on && s.fuel > 0;
export const litersH = (s, k, eco = 1) => { const d = SRC[s.id]; return (d.idle + (d.full - d.idle) * Math.min(1, k)) * eco; };
const batts = net => net.src.filter(s => SRC[s.id].store);
export const stored = net => batts(net).reduce((a, s) => a + (s.wh || 0), 0);
export const capOf = net => batts(net).reduce((a, s) => a + SRC[s.id].store, 0);
export const genW = net => net.src.reduce((a, s) => a + (genOn(s) ? SRC[s.id].w : 0), 0);
export const loadW = l => l.id === 'pompa' && l.s.l >= POMPA.tank ? 0 : l.s.led || LOAD[l.id].w; // led: un impianto a basso consumo dice da sé quanti watt vuole

// un minuto di un impianto. net: { src: [strutture], loads: [{ id, s }] }. Le utenze volute (s.on) si accendono (s.lit) finché ce n'è:
// prima il sole, poi i generatori accesi, poi le batterie; quello che avanza le ricarica
export function gridMin(net, sun, eco = 1) {
  const solar = net.src.reduce((a, s) => a + panelW(s, sun), 0), gen = genW(net), B = batts(net);
  for (const b of B) { if (!(b.wh > 0)) b.low = 1; else if (b.wh >= SRC[b.id].store * .04) delete b.low; } // una batteria a terra non riparte al primo filo di sole
  const out = B.reduce((a, b) => a + (b.low ? 0 : Math.min(SRC[b.id].out, b.wh * 60)), 0);
  let left = solar + gen + out, need = 0, want = 0; const cut = [];
  for (const l of net.loads.slice().sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))) {
    if (l.id === 'piastra') { l.s.lit = false; continue; }
    const w = loadW(l), was = !!l.s.lit, wanted = l.id === 'generatore' ? genOn(l.s) : !!l.s.on; if (wanted) want += w;
    // chi è rimasto senza corrente non riparte al primo filo di carica, o andrebbe a singhiozzo: aspetta il sole, un generatore o le batterie al 20%
    const ok = !l.s.giu || w <= solar + gen - need || stored(net) >= capOf(net) * .2;
    l.s.lit = wanted && ok && w <= left && left > 0; if (l.s.lit) { left -= w; need += w; }
    if (l.s.lit || !wanted) delete l.s.giu; else if (was) { l.s.giu = 1; cut.push(l); }
  }
  // da dove viene
  let rest = Math.max(0, need - solar); const fromGen = Math.min(rest, gen); rest -= fromGen;
  for (const b of B) { if (rest <= 0) break; if (b.low) continue; const w = Math.min(rest, SRC[b.id].out, b.wh * 60); b.wh = Math.max(0, b.wh - w / 60); rest -= w; }
  // l'avanzo va nelle batterie (un decimo si perde)
  let spare = Math.max(0, solar - need) + gen - fromGen, chg = 0;
  if (fromGen + Math.min(solar, need) >= need - .01) for (const b of B) { const w = Math.min(spare, SRC[b.id].chg, (SRC[b.id].store - (b.wh || 0)) / .9 * 60); if (w <= 0) continue; b.wh = Math.min(SRC[b.id].store, (b.wh || 0) + w * .9 / 60); spare -= w; chg += w; }
  // benzina
  const genLoad = Math.min(gen, fromGen + Math.max(0, chg - Math.max(0, solar - need))), dry = [];
  for (const s of net.src) if (genOn(s)) { s.fuel = Math.max(0, s.fuel - litersH(s, gen ? genLoad / gen : 0, eco) / 60); if (s.fuel <= 0) { s.on = false; dry.push(s); } }
  net.f = { solar, gen, genLoad, need, want, chg };
  return { cut, dry };
}
// energia chiesta tutta in una volta: una pentola sulla piastra, una ricarica
export const canGive = (net, wh) => !!net && (genW(net) > 0 || stored(net) >= wh);
export function give(net, wh, eco = 1) {
  const g = net.src.find(genOn); if (g) { g.fuel = Math.max(0, g.fuel - wh / 1000 * .45 * eco); if (!g.fuel) g.on = false; return; }
  for (const b of batts(net)) { const q = Math.min(wh, b.wh || 0); b.wh -= q; wh -= q; }
}
// chi è collegato a chi. nodi: [{ k, s, x, y, bk }] (bk: l'edificio in cui sta, o a cui arriva il suo cavo); fra due nodi all'aperto conta la distanza
export function makeNets(nodes, reach, houses = {}) {
  const up = {}, find = a => up[a] === undefined || up[a] === a ? a : (up[a] = find(up[a])), join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; };
  nodes.forEach((n, i) => { if (n.bk) join('n' + i, 'b' + n.bk); if (!n.s.inn) for (let j = 0; j < i; j++) if (!nodes[j].s.inn && Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y) <= reach) join('n' + i, 'n' + j); });
  const by = new Map();
  nodes.forEach((n, i) => { const r = find('n' + i); let t = by.get(r); if (!t) by.set(r, t = { nodes: [], src: [], loads: [], bks: new Set(), f: null }); t.nodes.push(n); if (n.bk) t.bks.add(n.bk); if (SRC[n.s.id]) t.src.push(n.s); if (LOAD[n.s.id]) t.loads.push({ id: n.s.id, s: n.s, k: n.k }); });
  for (const t of by.values()) for (const bk of t.bks) if (houses[bk]?.wired) t.loads.push({ id: 'casa', s: houses[bk], k: bk });
  return [...by.values()];
}

// ---------- disegno ----------
// ogni apparecchio visto dall'alto, in una casella di lato s
export function drawEnergy(c, id, px, py, s) {
  const q = s / 24, R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x * q, py + y * q, w * q, h * q); }, rr = (col, x, y, w, h, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(px + x * q, py + y * q, w * q, h * q, r * q); c.fill(); }, O = (col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(px + x * q, py + y * q, r * q, 0, 7); c.fill(); };
  switch (id) {
    case 'generatore_p':
      rr('rgba(0,0,0,.32)', 3, 5, 21, 17, 2); rr('#1d1f21', 1.5, 3, 21, 17, 2); // telaio di tubo
      rr('#b3261e', 3, 4.5, 11, 14, 2); rr('#cf3a30', 3.5, 5, 10, 6, 1.5); O('#1b1b1b', 8.5, 8, 2); O('#5c5c5c', 8.5, 8, 1); // serbatoio e tappo
      R('#3a3d40', 14.5, 5, 6.5, 6); for (let k = 0; k < 4; k++) R('#6a6f73', 15, 5.7 + k * 1.4, 5.5, .6); // alette del motore
      R('#85898c', 14.5, 12.5, 6.5, 5.5); O('#2b2b2b', 20, 15.5, 1.6); R('#e9e2d0', 4, 13, 9, 4.5); O('#222', 6, 15.2, 1.2); O('#222', 9.5, 15.2, 1.2); break;
    case 'pannello_p':
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px + 2 * q, py + 4 * q, 22 * q, 19 * q); R('#20242a', .5, 2, 23, 19);
      for (let k = 0; k < 2; k++) { const x = 1.5 + k * 11.2; const g = c.createLinearGradient(px + x * q, py + 3 * q, px + (x + 9.8) * q, py + 20 * q); g.addColorStop(0, '#27466f'); g.addColorStop(.5, '#1b3152'); g.addColorStop(1, '#2b4d79'); c.fillStyle = g; c.fillRect(px + x * q, py + 3 * q, 9.8 * q, 17 * q);
        for (let j = 1; j < 5; j++) R('rgba(190,210,235,.35)', x, 3 + j * 3.4, 9.8, .4); R('rgba(190,210,235,.35)', x + 4.7, 3, .4, 17); }
      R('#c96a2a', 11.2, 2, 1.5, 19); break;
    case 'accumulo':
      rr('rgba(0,0,0,.32)', 4, 6, 19, 16, 2); rr('#3d4a3a', 2, 3, 20, 16, 2); rr('#52634d', 3, 4, 18, 6, 1.5); R('#1f241d', 8, 5.5, 8, 2); R('#14181a', 4, 11.5, 9, 5.5); O('#c33', 16, 14, 1.5); O('#222', 19, 14, 1.5); break;
    case 'accu_auto':
      R('rgba(0,0,0,.3)', 5, 7, 17, 14); R('#26282b', 3, 5, 17, 13); R('#34373b', 4, 6, 15, 5); O('#c33', 6.5, 13.5, 1.8); O('#2f5fb0', 16.5, 13.5, 1.8); break;
    case 'luci':
      c.strokeStyle = '#26221d'; c.lineWidth = Math.max(1, q); c.beginPath(); c.moveTo(px + 3 * q, py + 20 * q); c.quadraticCurveTo(px + 4 * q, py + 10 * q, px + 12 * q, py + 11 * q); c.stroke();
      O('rgba(0,0,0,.3)', 13, 13, 6); O('#4a4e52', 12, 11, 5.5); O('#8f959a', 12, 11, 4.5); O('#e8e2d2', 12, 11, 2.8); break;
    case 'stufetta':
      R('rgba(0,0,0,.3)', 3, 9, 20, 10); rr('#d4d0c6', 1.5, 6.5, 20.5, 10, 1.5); for (let k = 0; k < 7; k++) R('#8d8a83', 3 + k * 2.6, 8, 1.2, 7); R('#33363a', 18, 5.5, 3, 2); break;
    case 'piastra':
      R('rgba(0,0,0,.3)', 3, 6, 20, 15); rr('#e2e4e2', 1.5, 4, 20.5, 15, 1.5); O('#2a2c2e', 7.5, 11, 4.3); O('#2a2c2e', 16.5, 11.5, 3.2); O('#55595c', 7.5, 11, 1); R('#c33', 11, 5, 2, 1.2); break;
    case 'pompa':
      O('rgba(0,0,0,.3)', 14, 14, 10); O('#3f6f8f', 12, 11.5, 9.5); O('#5a8dae', 12, 11.5, 8); O('#23404f', 12, 11.5, 2.5); R('#2d6b45', 15, 14, 8, 6); R('#1f4a30', 15, 16, 8, 1); R('#9a9fa3', 5, 17, 2, 6); break;
    case 'cb':
      R('#7a5a3c', 1, 3, 22, 18); R('rgba(0,0,0,.35)', 4, 7, 17, 11); rr('#43464a', 3, 5.5, 17, 11, 1); R('#c8b678', 5, 7.5, 7, 3); O('#22242a', 15.5, 9, 1.8); O('#22242a', 15.5, 13, 1.5); R('#1c1d20', 5, 12, 7, 3); O('#111', 19, 19, 2); break;
    case 'allarme':
      O('rgba(0,0,0,.3)', 13, 13, 7); O('#8a1f18', 12, 12, 6.5); O('#c8392e', 12, 12, 5); O('#f0a59c', 10.5, 10.5, 1.6); R('#4a4e52', 10, 18, 4, 4); break;
    case 'solare':
      R('rgba(0,0,0,.3)', 3, 4, 21, 20); R('#c9cdd0', .5, 1, 22.5, 20.5); { const g = c.createLinearGradient(px, py, px + s, py + s); g.addColorStop(0, '#2a4a76'); g.addColorStop(.5, '#1a2f50'); g.addColorStop(1, '#2d507e'); c.fillStyle = g; c.fillRect(px + 1.5 * q, py + 2 * q, 20.5 * q, 18.5 * q); }
      for (let k = 1; k < 4; k++) R('rgba(190,210,235,.4)', 1.5 + k * 5.1, 2, .5, 18.5); for (let k = 1; k < 4; k++) R('rgba(190,210,235,.4)', 1.5, 2 + k * 4.6, 20.5, .5); break;
    case 'generatore':
      R('rgba(0,0,0,.3)', 3, 5, 21, 18); R('#5a4632', 1, 3, 22, 18); R('#b8892c', 3, 5, 9, 14); O('#33363a', 16.5, 9.5, 4.5); O('#8a8f94', 16.5, 9.5, 2.5); R('#26282b', 13, 15, 8, 4.5); O('#c33', 14.5, 17, 1); break;
  }
}
// quello che si vede solo quando funziona: il fumo dello scarico, le spie, la resistenza rossa, la cenere sul vetro. x, y: centro della casella
export function drawEnergyFx(c, n, x, y, s, now, wind = 0) {
  const v = n.s, q = s / 24, led = (col, dx, dy) => { c.fillStyle = col; c.beginPath(); c.arc(x + dx * q, y + dy * q, 1.3 * q, 0, 7); c.fill(); };
  if (genOn(v)) {
    const ph = now / 1000; for (let i = 0; i < 6; i++) { const a = (ph * .55 + i / 6) % 1; c.fillStyle = `rgba(150,150,150,${.26 * (1 - a)})`; c.beginPath(); c.arc(x + 9 * q + a * s * (.5 + wind * 1.2) + Math.sin(i * 3 + ph) * q * 2, y + 3 * q - a * s * .9, (2 + a * 8) * q, 0, 7); c.fill(); }
    led('#7fe07a', -8, 7.5);
  }
  if (v.dirt > .05 && SRC[v.id]?.sun) { c.fillStyle = `rgba(196,196,192,${Math.min(.9, v.dirt)})`; c.fillRect(x - 11 * q, y - 10 * q, 22 * q, 19 * q); }
  if (v.id === 'accumulo') { const k = (v.wh || 0) / SRC.accumulo.store; for (let i = 0; i < 4; i++) { c.fillStyle = k > i / 4 + .02 ? (k < .2 ? '#e8a03a' : '#7fe07a') : '#30352f'; c.fillRect(x + (-7.3 + i * 2.1) * q, y + 1.5 * q, 1.5 * q, 2.5 * q); } }
  if (v.lit) {
    if (v.id === 'stufetta') { c.fillStyle = `rgba(255,96,32,${.55 + .1 * Math.sin(now / 300)})`; c.fillRect(x - 9 * q, y - 3.5 * q, 18 * q, 6 * q); }
    if (v.id === 'luci') { c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x, y - q, 4 * q, 0, 7); c.fill(); }
    if (v.id === 'cb') { c.fillStyle = '#ffd98a'; c.fillRect(x - 7 * q, y - 4.5 * q, 7 * q, 3 * q); }
    if (v.id === 'allarme') led(now % 1600 < 200 ? '#ff6a5a' : '#5a1a14', 0, 0);
    if (v.id === 'pompa') led('#7fe07a', 9, 5);
  }
}
// le prolunghe stese per terra: da a verso b, con un po' di lasco
export function drawCable(c, ax, ay, bx, by, s) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); if (d < s * .4) return; const l = Math.min(s * 1.1, d * .16), mx = (ax + bx) / 2 - dy / d * l, my = (ay + by) / 2 + dx / d * l;
  c.lineCap = 'round'; for (const [col, w, o] of [['rgba(0,0,0,.35)', .13, .05], ['#c8641e', .085, 0], ['rgba(255,190,120,.5)', .025, -.02]]) { c.strokeStyle = col; c.lineWidth = Math.max(1, s * w); c.beginPath(); c.moveTo(ax + o * s, ay + o * s); c.quadraticCurveTo(mx + o * s, my + o * s, bx + o * s, by + o * s); c.stroke(); }
}

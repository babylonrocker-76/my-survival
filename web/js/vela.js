// La vela: che vento c'è sul lago, quanto spinge una vela a ogni andatura, come si regola la scotta, e il disegno di vele e indicatore.
// Angoli in radianti sulla mappa (x verso est, y verso sud: il nord è -90°). «da» = da dove viene il vento. Le andature sono in gradi: 0 = prua al vento, 180 = vento in poppa.
import { hash } from './world.js';
import { wxSits, wxNext } from './weather.js';

const G = Math.PI / 180, cl = (a, b, x) => Math.max(a, Math.min(b, x));
export const diff = (a, b) => ((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
// ---------- il vento ----------
// da dove soffia con ogni situazione (gradi bussola), più uno scarto diverso ogni volta
const DA = { sereno: 340, nuvoloso: 210, perturbazione: 165, vento: 350, nebbia: 100, gelo: 25, bufera: 355, cenere: 215 };
// Le brezze del Lario col bel tempo. Il TIVANO scende dalla Valtellina: si leva circa tre ore dopo il tramonto, è al massimo fra l'alba e le nove
// e cade verso le 10:30, sui 5 m/s, tutto l'anno. La BREVA sale da sud (Brivio, l'Adda) quando il Tivano è caduto e dura fino al tramonto, sui 7-8 m/s da marzo
// a settembre; d'inverno il sole scalda poco: parte più tardi e soffia la metà. Fonti: portolago.com, lagodicomo.com, globekiter.net, tettamantire.it.
const BREZZA = { sereno: 1, nuvoloso: .45, nebbia: .15, cenere: .45, gelo: .35 }, GUASTO = ['perturbazione', 'vento', 'bufera'];
const TIV = 18, BRE = 27, TIV0 = 3, TIV1 = 10.5;
export function orari(t) { // [stagione 0..1, tramonto, inizio della Breva], ore solari
  const dec = -23.44 * Math.cos(2 * Math.PI * (353 + t / 1440 + 10) / 365.24), est = cl(0, 1, (dec + 23.44) / 21);
  return [est, 12.4 + Math.acos(-Math.tan(45.9 * G) * Math.tan(dec * G)) / G / 15, 11.6 - .8 * est];
}
export function brezza(t) { // [Breva, Tivano] in km/h, col cielo sereno. Mai insieme: fra l'uno e l'altra il lago si ferma
  const h = t / 60 % 24, [est, tr, b0] = orari(t), su = (x, a, b) => cl(0, 1, (x - a) / (b - a));
  const n = h < 12 ? h + 24 : h, t0 = tr + TIV0; // la notte del Tivano: dalla sera a domattina
  return [BRE * (.5 + .5 * est) * su(h, b0, b0 + 1.5) * (1 - su(h, tr - 1.2, tr)), TIV * (.6 * su(n, t0, t0 + 2) + .4 * su(n, 27, 30)) * (1 - su(n, 24 + TIV1 - 1.5, 24 + TIV1))];
}
// il vento si incanala fra i monti: su ogni ramo segue l'asse dell'acqua. [da dove viene il Tivano, da dove la Breva, forza del Tivano, della Breva]
const LECCO = [335, 155, 1, 1], ALTO = [25, 205, .85, 1], COMO = [35, 215, .85, .65], FUORI = [5, 185, .7, .65];
export const sulLario = (lat, lon) => lat > 45.74 && lat < 46.24 && lon > 9.02 && lon < 9.48;
export function ramo(lat, lon) { // i due rami si uniscono davanti a Bellagio: lì il vento gira piano, in un paio di km
  if (!sulLario(lat, lon)) return FUORI; const r = lon > 9.255 ? LECCO : COMO, k = cl(0, 1, (lat - 45.975) / .03), da = r === LECCO ? r[0] - 360 : r[0];
  const d = da + (ALTO[0] - da) * k; return [(d + 360) % 360, (d + 180) % 360, r[2] + (ALTO[2] - r[2]) * k, r[3] + (ALTO[3] - r[3]) * k];
}
// se entro mezza giornata il tempo si guasta, il Tivano non si leva: i pescatori lo sanno
export const tivanoManca = (seed, t, w) => { const n = w.sit.i >= 0 && wxNext(seed, t); return !!n && GUASTO.includes(n.type) && n.t0 - t < 720; };
const ROSA = ['Tramontana', 'Grecale', 'Levante', 'Scirocco', 'Ostro', 'Libeccio', 'Ponente', 'Maestrale'], VERSI = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'];
export function ventoLago(seed, t, w, lat = 45.856, lon = 9.385) { // w: il tempo di adesso (wxAt); lat, lon: dove sei
  const s = w.sit, verso = q => (DA[q.type] ?? 340) + (hash(q.i, seed % 9973, 1301) - .5) * 40;
  let x = 0, y = 0; const piu = (g, v) => { x += Math.sin(g * G) * v; y -= Math.cos(g * G) * v; };
  const prev = s.i > 0 ? wxSits(seed, t)[s.i - 1] : null, k = prev ? Math.min(1, (t - s.t0) / 180) : 1; // gira piano da una situazione all'altra
  const bk = (BREZZA[s.type] || 0) * k + (prev ? (BREZZA[prev.type] || 0) * (1 - k) : 0), [gt, gb, ft, fb] = ramo(lat, lon), [b0, t0] = brezza(t);
  const breva = b0 * fb * bk, tivano = t0 * ft * bk * (t0 && tivanoManca(seed, t, w) ? .15 : 1), bv = breva + tivano;
  const gen = w.wind * 75 * (1 - .7 * bk); // col bel tempo il vento generale passa alto sopra i monti: fra una brezza e l'altra c'è bonaccia
  piu(verso(s), gen * k); if (prev) piu(verso(prev), gen * (1 - k)); piu(breva ? gb : gt, bv);
  const da = Math.atan2(y, x) + (6 * Math.sin(t * .09) + 4 * Math.sin(t * .031 + 2)) * G, kmh = Math.hypot(x, y);
  const g = (Math.atan2(Math.cos(da), -Math.sin(da)) / G + 360) % 360, i = Math.round(g / 45) % 8; // bussola
  const nome = kmh < 3 ? 'Bonaccia' : bv > gen && bv > 3 ? sulLario(lat, lon) ? breva ? 'Breva' : 'Tivano' : breva ? 'Brezza di valle' : 'Brezza di monte' : ROSA[i];
  return { da, kmh, nome, verso: VERSI[i] };
}
const oraTxt = h => { const q = Math.round((h % 24) * 2) / 2 % 24; return `${Math.floor(q)}${q % 1 ? ':30' : ''}`; };
// che cosa aspettarsi dalle brezze: la frase per il pannello della barca
export function brezzePoi(seed, t, w, lat, lon) {
  if (!sulLario(lat, lon)) return ''; const h = t / 60 % 24, [est, tr, b0] = orari(t), bk = BREZZA[w.sit.type] || 0;
  if (!bk) return 'Finché il tempo è guasto, niente Tivano e niente Breva.';
  if (bk < .2) return 'Con questa nebbia le brezze non si levano.';
  const fiacca = bk < .6 ? ', fiacca con questo cielo' : '', B = `la Breva da sud, dalle ${oraTxt(b0)} circa al tramonto${fiacca || (est < .5 ? ', più debole che d\'estate' : '')}`, T = `il Tivano da nord, dalle ${oraTxt(tr + TIV0)} circa fino alle 10:30 di mattina${fiacca}`;
  return h >= TIV1 && h < b0 ? `Fra poco: ${B}.` : tivanoManca(seed, t, w) ? 'Il Tivano stavolta manca: il tempo sta per guastarsi.' : h >= b0 && h < tr + TIV0 ? `Poi: ${T}.` : `Poi: ${B}.`;
}
// ---------- la fisica ----------
export const MORTO = 38; // sotto quest'angolo la vela sbatte e basta: controvento non si va
// l'abilità Vela, lv 0..5: si stringe di più il vento, si va più svelti, la barca regge più vento (skills.js lo racconta: se cambi qui, cambia anche là)
export const morto = (lv = 0) => MORTO - (lv >= 4 ? 6 : lv >= 2 ? 3 : 0);
export const regge = (d, lv = 0) => d.vela.h * (1 + .06 * lv);
const POLARE = [[0, 0], [30, 0], [MORTO, .3], [45, .62], [60, .82], [75, .93], [90, 1], [115, 1.05], [135, 1], [150, .88], [165, .75], [180, .66]];
export function polare(a, m = MORTO) { if (m < MORTO && a < 60) a = a <= m ? 30 : MORTO + (a - m) / (60 - m) * (60 - MORTO); for (let i = 1; i < POLARE.length; i++) if (a <= POLARE[i][0]) { const [x0, y0] = POLARE[i - 1], [x1, y1] = POLARE[i]; return y0 + (y1 - y0) * (a - x0) / (x1 - x0); } return .66; }
export const andatura = (a, m = MORTO) => a < m ? 'Controvento' : a < 56 ? 'Bolina stretta' : a < 78 ? 'Bolina larga' : a < 102 ? 'Traverso' : a < 138 ? 'Lasco' : a < 162 ? 'Gran lasco' : 'Vento in poppa';
export const scottaGiusta = a => cl(8, 85, 10 + (a - 40) / 130 * 75); // apertura del boma: poca di bolina, tutta in poppa
// d: la barca (vela: { v: km/h massimi, w: quanto vento le serve, h: vento a cui si sdraia }); a: andatura; sc: scotta; o: { terz, rotta, lv: abilità }
export function spinta(d, a, vento, sc, o = {}) {
  const V = d.vela, m = morto(o.lv), area = (o.terz ? .6 : 1) * (o.rotta ? .45 : 1), ok = scottaGiusta(a), d1 = sc - ok;
  const reg = d1 > 0 ? cl(0, 1, 1 - Math.pow(d1 / 42, 1.5)) : cl(.3, 1, 1 - Math.pow(-d1 / 70, 1.3)); // lascata troppo: sbatte; cazzata troppo: strozza il vento
  const kmh = V.v * (1 + .03 * (o.lv || 0)) * (1 - Math.exp(-vento * area / V.w)) * polare(a, m) * reg;
  const heel = vento * area / regge(d, o.lv) * Math.sin(Math.max(a, m) * G) * (d1 > 0 ? cl(0, 1, 1 - d1 / 38) : 1 + Math.min(.35, -d1 / 100)) * (a < m ? cl(0, 1, (a - m + 18) / 18) : 1);
  return { kmh, reg, heel, ok, sbatte: a < m || d1 > 16 };
}
export function scottaAuto(d, a, vento, o) { // la regola una mano esperta: giusta, o più lasca se il vento sdraia la barca
  const ok = scottaGiusta(a), h = spinta(d, a, vento, ok, o).heel; return h > .85 ? Math.min(90, ok + 38 * (1 - .85 / h)) : ok;
}
export const BOLINA = 48; // l'angolo a cui il timoniere stringe il vento
// verso dove mettere la prua per arrivare a (dx, dy): dritto se si può, se no bordeggiando. S tiene le mure fra una chiamata e l'altra; libero(ang) dice se di là c'è acqua
export function rotta(S, dx, dy, da, libero, dt, lv = 0) {
  const BOL = BOLINA - MORTO + morto(lv);
  const D = Math.hypot(dx, dy), b = Math.atan2(dy, dx), r = diff(b, da); S.cd = Math.max(0, (S.cd || 0) - dt);
  if (Math.abs(r) / G >= BOL - 2) { S.mura = 0; return { ang: b, bordo: false }; }
  const lat = D * Math.sin(r), largo = cl(9, 60, D * .22); // quanto la meta sta di lato rispetto alla linea del vento
  if (!S.mura) { S.mura = Math.sign(r) || 1; if (!libero(da + S.mura * BOL * G)) S.mura *= -1; S.cd = 2; }
  const ang = m => da + m * BOL * G;
  if (S.cd <= 0) {
    const via = -S.mura * lat > largo, muro = !libero(ang(S.mura)); // sei andato abbastanza di lato, o davanti c'è la riva
    if (via || muro && libero(ang(-S.mura))) { S.mura *= -1; S.cd = 2.5; }
  }
  return { ang: ang(S.mura), bordo: true };
}

// ---------- disegno ----------
// le vele, sopra lo scafo. lato: da che parte sta il boma (±1), ap: apertura (gradi), sb: sbattono, heel: sbandamento
export function drawVele(c, d, px, py, s, ang, q) {
  const V = d.vela, l = d.l * s, t = performance.now() / 1000, mx = V.albero * l, boma = V.boma * l;
  c.save(); c.translate(px, py); c.rotate(ang); c.lineJoin = c.lineCap = 'round';
  const alza = q.su ? cl(0, 1.2, q.heel || 0) * s * .9 * q.lato : 0; // sbandata: la testa dell'albero va sottovento
  if (!q.su) { // ammainata: raccolta sul boma, coi matafioni
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = s * .3; c.beginPath(); c.moveTo(mx + s * .08, s * .1); c.lineTo(mx - boma + s * .08, s * .1); c.stroke();
    c.strokeStyle = '#e6e0d0'; c.lineWidth = s * .26; c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx - boma, 0); c.stroke();
    c.strokeStyle = '#8a7a58'; c.lineWidth = s * .06; for (let i = 1; i < 5; i++) { const x = mx - boma * i / 5; c.beginPath(); c.moveTo(x, -s * .14); c.lineTo(x, s * .14); c.stroke(); }
  } else {
    const vela = (x0, y0, L, a, pancia, col) => { // una vela vista dall'alto: il bordo è la base, la pancia è gonfia sottovento
      c.save(); c.translate(x0, y0); c.rotate(Math.PI - q.lato * a * G); const sb = q.sb ? Math.sin(t * 17) * .5 : 1, B = -q.lato * pancia * L * sb; // -lato: dopo la rotazione il sottovento è dall'altra parte
      c.save(); c.translate(s * .25, s * .3); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .4, B * 2.4, L, 0); c.closePath(); c.fill(); c.restore();
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .2, B * 1.9, L * .65, B * 1.7 + (q.sb ? Math.sin(t * 23) * s * .12 : 0), L, 0); c.quadraticCurveTo(L * .5, B * .35, 0, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,64,52,.6)'; c.lineWidth = Math.max(1, s * .035); c.stroke();
      c.strokeStyle = 'rgba(120,112,95,.4)'; for (const k of [.3, .55, .8]) { c.beginPath(); c.moveTo(L * k, B * .2); c.lineTo(L * (k - .04), B * 1.15); c.stroke(); } // stecche
      c.restore(); };
    const ap = q.sb && q.a < q.m ? Math.sin(t * 5) * 6 + 3 : q.ap;
    if (V.fiocco) vela(l * .47, 0, (.47 - V.albero) * l * 1.05, Math.min(60, ap * .7 + 8), .27, 'rgba(238,234,222,.92)');
    vela(mx, 0, boma, ap, q.terz ? .17 : .27, q.rotta ? 'rgba(196,186,164,.92)' : 'rgba(247,243,232,.93)');
    const bx = mx - Math.cos(ap * G) * boma, by = Math.sin(ap * G) * boma * q.lato;
    c.strokeStyle = '#7d6640'; c.lineWidth = Math.max(1.5, s * .08); c.beginPath(); c.moveTo(mx, 0); c.lineTo(bx, by); c.stroke();
    c.strokeStyle = '#d9cda6'; c.lineWidth = Math.max(1, s * .035); c.beginPath(); c.moveTo((mx + bx) / 2 - boma * .2, by * .7); c.lineTo(-l * .34, 0); c.stroke(); // la scotta
    c.strokeStyle = 'rgba(200,190,165,.9)'; c.lineWidth = Math.max(1.5, s * .09); c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx, alza); c.stroke();
  }
  c.fillStyle = '#d8d2c2'; c.strokeStyle = '#3a342a'; c.lineWidth = Math.max(1, s * .03); c.beginPath(); c.arc(mx, alza, s * .1, 0, 7); c.fill(); c.stroke();
  c.restore();
}
// raffiche sull'acqua: striature che corrono col vento. bagnato(x, y): lì c'è acqua
const RAFF = [...Array(46)].map((_, i) => [hash(i, 31), hash(i, 32), hash(i, 33)]);
export function drawRaffiche(c, W, H, s, rox, roy, vento, now, bagnato) {
  if (vento.kmh < 3) return; const k = cl(.15, 1, vento.kmh / 45), dx = -Math.cos(vento.da), dy = -Math.sin(vento.da), P = 60 * s; c.save(); c.lineCap = 'round';
  for (const [a, b, z] of RAFF) { const f = (now / 1000 * (.25 + k * .45) * (.7 + z * .6) + z * 9) % 1, m = (v, M) => ((v % M) + M) % M, x = m(a * P * 1.6 + dx * f * s * 9 - rox, P * 1.6) - s * 4, y = m(b * P + dy * f * s * 9 - roy, P) - s * 4;
    if (x > W || y > H || !bagnato((x + rox) / s, (y + roy) / s) || !bagnato((x + rox) / s + dx * 2, (y + roy) / s + dy * 2)) continue;
    const L = s * (.8 + z * 1.6) * (.6 + k); c.strokeStyle = `rgba(214,232,240,${Math.sin(f * Math.PI) * (.12 + k * .3)})`; c.lineWidth = Math.max(1, s * .06); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * L / 2 - dy * s * .15, y + dy * L / 2 + dx * s * .15, x + dx * L, y + dy * L); c.stroke(); }
  c.restore();
}
// cosa c'è sotto il mouse nell'indicatore: 'scotta' (la barra, da trascinare), 'auto' (la scritta), 'altro', o null se è fuori
export const sullIndicatore = (mx, my, x, y) => mx < x || my < y || mx > x + 262 || my > y + 190 ? null : mx > x + 50 && my > y + 142 && my < y + 161 ? 'scotta' : mx > x + 138 && my > y + 126 && my <= y + 142 ? 'auto' : 'altro';
export const scottaDaMouse = (mx, x) => cl(8, 90, (mx - x - 62) / 186 * 90);
// l'indicatore: la barca vista dall'alto col nord in alto, come sulla mappa; il vento, la zona morta, la regolazione della vela
export function drawIndicatore(c, x, y, q) { // x, y: angolo in alto a sinistra; 262 x 190. giu: la vela è ammainata
  const cx = x + 72, cy = y + 80, R = 50, F = (px, w = 500) => `${w} ${px}px "IBM Plex Sans",sans-serif`; c.save(); c.textBaseline = 'middle'; c.lineCap = 'round';
  c.fillStyle = 'rgba(16,24,30,.86)'; c.strokeStyle = 'rgba(232,210,122,.45)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, 262, 190, 9); c.fill(); c.stroke();
  c.fillStyle = 'rgba(60,96,118,.55)'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  c.fillStyle = 'rgba(200,78,54,.5)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, q.da - q.m * G, q.da + q.m * G); c.closePath(); c.fill(); // di qui non si va
  c.strokeStyle = 'rgba(230,238,242,.5)'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  if (q.meta != null) { c.fillStyle = '#e8a23a'; c.beginPath(); c.arc(cx + Math.cos(q.meta) * R, cy + Math.sin(q.meta) * R, 4.5, 0, 7); c.fill(); }
  c.save(); c.translate(cx, cy); c.rotate(q.da); c.fillStyle = '#9fd4ee'; c.beginPath(); c.moveTo(R - 8, 0); c.lineTo(R + 14, -8); c.lineTo(R + 9, 0); c.lineTo(R + 14, 8); c.closePath(); c.fill(); c.restore(); // la freccia del vento, che entra
  c.save(); c.translate(cx, cy); c.rotate(q.ang); c.fillStyle = '#e9e2cf'; c.beginPath(); c.moveTo(27, 0); c.quadraticCurveTo(10, -12, -20, -8); c.lineTo(-20, 8); c.quadraticCurveTo(10, 12, 27, 0); c.fill();
  if (!q.giu) { c.strokeStyle = q.sb ? '#e07a5a' : '#2d4654'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 0); c.lineTo(8 - Math.cos(q.ap * G) * 28, Math.sin(q.ap * G) * 28 * q.lato); c.stroke(); } c.restore();
  c.textAlign = 'left'; const tx = x + 142; c.fillStyle = q.a < q.m ? '#f09a7c' : '#f3ecd9'; c.font = F(14, 600); c.fillText(q.nome, tx, y + 22);
  c.fillStyle = '#f3ecd9'; c.font = F(22, 600); const v = q.kmh.toFixed(1).replace('.', ','); c.fillText(v, tx, y + 48); const vw = c.measureText(v).width; c.font = F(12); c.fillText('km/h', tx + vw + 5, y + 51);
  c.fillStyle = '#9fd4ee'; c.fillText(`${q.vento.nome}`, tx, y + 74); c.fillText(q.vento.kmh < 3 ? 'niente vento' : `da ${q.vento.verso}`, tx, y + 90); c.fillText(`${Math.round(q.vento.kmh)} km/h`, tx, y + 106);
  if (!q.giu) { c.fillStyle = q.man ? '#e8d27a' : '#c9c2b0'; const t = q.man ? 'Scotta a mano' : 'Scotta da sola'; c.fillText(t, tx, y + 134); c.fillRect(tx, y + 141, c.measureText(t).width, 1); } // si clicca: a mano o da sola
  if (q.terz) { c.fillStyle = '#e8d27a'; c.fillText('Vela ridotta', tx, y + 120); }
  if (q.giu) { c.fillStyle = '#c9c2b0'; c.fillText('V, o un clic qui: issa la vela', x + 12, y + 160); c.restore(); return; }
  // la scotta: a sinistra cazzata, a destra lascata; la tacca verde è dove rende di più
  const bx = x + 62, bw = 186, by = y + 150, at = g => bx + cl(0, 1, g / 90) * bw; c.fillStyle = '#c9c2b0'; c.fillText('Scotta', x + 12, by);
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw, by); c.stroke();
  c.strokeStyle = '#6fa05a'; c.beginPath(); c.moveTo(at(Math.max(0, q.ok - 7)), by); c.lineTo(at(q.ok + 7), by); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(at(q.sc), by, 7, 0, 7); c.fill();
  const hy = y + 172, h = cl(0, 1, q.heel / 1.2); c.fillStyle = '#c9c2b0'; c.fillText('Sbanda', x + 12, hy); c.strokeStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(bx, hy); c.lineTo(bx + bw, hy); c.stroke();
  if (h > .01) { c.strokeStyle = q.heel > 1 ? '#e0523a' : q.heel > .85 ? '#e8b04a' : '#7fb0c8'; c.beginPath(); c.moveTo(bx, hy); c.lineTo(bx + h * bw, hy); c.stroke(); }
  c.restore();
}

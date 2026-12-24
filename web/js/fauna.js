// La montagna: salendo la gente si dirada fino a sparire, e al suo posto ci sono gli animali selvatici delle Prealpi e delle Alpi.
// Qui numeri, scelta delle specie, testi e disegni; la logica sta in game.js (cerca «LA MONTAGNA»).

export const VALLE = 500, VUOTO = 850; // metri: sotto VALLE la gente è quella di sempre, da VUOTO in su niente bande né viavai
// quanta gente gira a questa quota, da 1 a 0
export const gente = z => Math.max(0, Math.min(1, (VUOTO - z) / (VUOTO - VALLE)));

// dom: innocui, scappano e nessuno li tratta da nemici. wild: selvatici, non si nutrono né si addomesticano. shy: metri a cui scappano
export const SELVATICI = {
  capriolo: { n: 'Capriolo', p: 'caprioli', hp: 28, speed: 2, run: 9.5, sight: 34, shy: 17, size: .85 },
  cervo: { n: 'Cervo', p: 'cervi', hp: 90, speed: 2, run: 9, sight: 36, shy: 19, size: 1.45 },
  camoscio: { n: 'Camoscio', p: 'camosci', hp: 40, speed: 2, run: 8.5, sight: 38, shy: 20, size: .95 },
  stambecco: { n: 'Stambecco', p: 'stambecchi', hp: 80, speed: 1.6, run: 7, sight: 28, shy: 10, size: 1.2 },
  cinghiale: { n: 'Cinghiale', p: 'cinghiali', hp: 75, speed: 1.8, run: 7.5, sight: 22, shy: 11, size: 1 },
  volpe: { n: 'Volpe', p: 'volpi', hp: 18, speed: 2.4, run: 8.5, sight: 28, shy: 13, size: .65 },
  lepre: { n: 'Lepre', p: 'lepri', hp: 8, speed: 2.2, run: 10, sight: 22, shy: 9, size: .42 },
};
for (const d of Object.values(SELVATICI)) Object.assign(d, { animal: true, dom: true, wild: true, flee: 1 });
export const CARNE = { capriolo: [3, 4], cervo: [8, 11], camoscio: [3, 5], stambecco: [7, 9], cinghiale: [6, 9], volpe: [1, 1], lepre: [1, 1] };

// dove vivono: [quota minima, massima, peso nel bosco, peso allo scoperto, di giorno, di notte, da quanti, a quanti]
const DOVE = {
  capriolo: [0, 1600, 3, 2, 1, .7, 1, 3],
  cervo: [600, 2200, 2.2, 1.2, .8, 1, 1, 4],
  camoscio: [850, 2900, 1.6, 3, 1, .3, 2, 6],
  stambecco: [1700, 3300, 0, 3, 1, .3, 2, 5],
  cinghiale: [0, 1400, 2, .8, .3, 1.6, 2, 5],
  volpe: [0, 2700, 1, 1, .5, 1.6, 1, 1],
  lepre: [0, 2800, .9, 1.4, .7, 1.4, 1, 1],
};
// chi si può incontrare qui: [specie, quanti, il resto], o null (paesi, acqua)
export function selvatico(z, cls, notte, R = Math.random) {
  if (cls === 50 || cls === 80 || cls === 0) return null;
  const L = []; let tot = 0;
  for (const [k, [lo, hi, bosco, aperto, g, n]] of Object.entries(DOVE)) { const p = z < lo || z > hi ? 0 : (cls === 10 ? bosco : aperto) * (notte ? n : g); if (p) { tot += p; L.push([k, p]); } }
  let r = R() * tot; const s = L.find(([, p]) => (r -= p) < 0) || L[0]; if (!s) return null;
  const [, , , , , , a, b] = DOVE[s[0]];
  return [s[0], a + Math.floor(R() * (b - a + 1)), s[0] === 'lepre' ? { coat: z > 1300 ? .9 : .2 } : {}]; // in alto la lepre variabile, d'inverno bianca
}

export const INCONTRO = {
  capriolo: 'Un capriolo alza la testa e resta immobile, le orecchie dritte. Ancora un passo e scappa.',
  cervo: 'Un cervo, enorme e silenzioso. Il fiato gli esce a nuvole nell\'aria fredda.',
  camoscio: 'Camosci. Scuri nel pelo d\'inverno, passano dove tu non metteresti un piede.',
  stambecco: 'Uno stambecco ti guarda dall\'alto delle sue corna. Non sembra avere paura di te.',
  cinghiale: 'Cinghiali che grufolano nel terreno gelato. Ti sentono, sbuffano, e tengono le distanze.',
  volpe: 'Una volpe attraversa davanti a te, si ferma un istante a guardarti e tira dritto.',
  lepre: 'Una lepre schizza via da sotto un cespuglio.',
  cigno: 'Due cigni, bianchissimi sull\'acqua scura. Vanno sempre in coppia, uno accanto all\'altro, come se non fosse successo niente.',
};
export const DA_LONTANO = {
  capriolo: 'Brucano, pronti a scappare.', cervo: 'Si muove piano, fiutando l\'aria.', camoscio: 'A loro agio sul ripido. Al primo rumore spariscono.', stambecco: 'Tranquillo: si lascia avvicinare più degli altri.',
  cinghiale: 'Scavano in cerca di ghiande e radici.', volpe: 'Caccia topi, da sola.', lepre: 'Accucciata, quasi invisibile.',
  cigno: 'Nuotano piano, uno accanto all\'altro.', papera: 'Papere da cortile, senza più un cortile. Con del cibo si lasciano avvicinare.',
};

// ---------- il disegno, dall'alto, col muso verso destra ----------
const PELO = { capriolo: [['#8b7a66', '#5c4f41'], ['#7d6a55', '#4f4235']], cervo: [['#7c634a', '#4c3a2a'], ['#6e5842', '#42321f']], camoscio: [['#4a3a2c', '#241b14'], ['#3b2e24', '#1b1410']], stambecco: [['#85745e', '#55483a'], ['#6f5f4c', '#453a2e']],
  cinghiale: [['#4a423a', '#26211d'], ['#5a4c3e', '#2e2620']], volpe: [['#c4682c', '#7d3f1a'], ['#b55c28', '#6b3516']], lepre: [['#93805f', '#5f523c'], ['#f1efe9', '#c3c0b8']] };
export function drawSelvatico(c, x, y, s, n) {
  const t = n.type, u = s * SELVATICI[t].size, P = PELO[t], [col, dark] = P[Math.min(P.length - 1, Math.floor((n.coat ?? 0) * P.length))], lw = n.moving ? Math.sin((n.walk || 0) * 6) : 0;
  c.save(); c.translate(x, y); c.rotate(n.dir); c.lineCap = 'round';
  const E = (ex, ey, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(ex * u, ey * u, rx * u, ry * u, rot, 0, 6.283); c.fill(); };
  const Q = (f, w, x0, y0, x1, y1, x2, y2) => { c.strokeStyle = f; c.lineWidth = Math.max(1, w * u); c.beginPath(); c.moveTo(x0 * u, y0 * u); c.quadraticCurveTo(x1 * u, y1 * u, x2 * u, y2 * u); c.stroke(); };
  const due = f => { f(-1); f(1); };
  E(.04, .06, .54, .26, 'rgba(0,0,0,.26)');
  if (t === 'lepre') {
    E(-.2, -.17, .2 + lw * .05, .09, dark); E(-.2, .17, .2 + lw * .05, .09, dark); // le zampe posteriori
    E(-.08, 0, .42, .24, dark); E(-.05, 0, .38, .2, col); E(-.48, 0, .09, .08, '#f4f1ea');
    E(.38, 0, .17, .13, col); due(q => { E(.2, q * .1, .22, .05, col, -q * .2); E(.04, q * .13, .05, .035, '#2a2420'); }); due(q => E(.44, q * .1, .025, .025, '#111'));
    c.restore(); return;
  }
  const W = { capriolo: .15, cervo: .18, camoscio: .19, stambecco: .21, cinghiale: .24, volpe: .12 }[t], len = t === 'volpe' ? .36 : .42;
  for (const [lx, ly, p] of [[.28, -W * .8, lw], [.28, W * .8, -lw], [-.28, -W * .8, -lw], [-.28, W * .8, lw]]) E(lx + p * .1, ly, .06, .04, t === 'volpe' ? '#2a1a12' : dark);
  if (t === 'volpe') { const w = lw * .06; Q(col, .17, -.34, 0, -.55, w, -.74, w * 1.6); E(-.86, w * 1.8, .09, .07, '#f2ebdd'); }
  const g = c.createLinearGradient(0, -W * u, 0, W * u); g.addColorStop(0, dark); g.addColorStop(.5, col); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, len * u, W * u, 0, 0, 6.283); c.fill();
  if (t === 'capriolo') E(-.38, 0, .08, .1, '#f2eee4'); // lo specchio bianco
  if (t === 'cervo') { E(-.39, 0, .07, .11, '#c9a878'); E(.26, 0, .16, .17, dark); }
  if (t === 'camoscio' || t === 'cinghiale') Q(dark, .07, -.36, 0, 0, 0, .3, 0); // la criniera sulla schiena
  if (t === 'cinghiale') E(.2, 0, .2, .23, dark);
  const hx = t === 'volpe' ? .42 : t === 'cinghiale' ? .5 : .52;
  if (t !== 'cinghiale' && t !== 'volpe') E(.42, 0, .14, .085, col); // il collo
  E(hx, 0, t === 'cinghiale' ? .19 : .13, t === 'cinghiale' ? .13 : .095, t === 'camoscio' ? '#d8c7a4' : col);
  due(q => E(hx - .09, q * .13, .085, .04, dark, -q * .9)); // le orecchie
  if (t === 'camoscio') { due(q => Q('#1b1410', .035, hx - .08, q * .06, hx + .02, q * .075, hx + .11, q * .03)); due(q => Q('#0f0c0a', .03, hx - .04, q * .035, hx - .02, q * .09, hx - .13, q * .1)); }
  if (t === 'stambecco') due(q => { Q('#4b4033', .075, hx - .02, q * .05, hx - .2, q * .16, hx - .55, q * .24); Q('#8d7c66', .025, hx - .03, q * .05, hx - .2, q * .16, hx - .52, q * .235); });
  if (t === 'cervo' && (n.coat ?? 0) > .45) due(q => { Q('#c9b48c', .035, hx - .05, q * .05, hx - .1, q * .34, hx + .1, q * .42); Q('#c9b48c', .028, hx - .05, q * .17, hx + .06, q * .16, hx + .12, q * .2); Q('#c9b48c', .028, hx - .05, q * .29, hx - .16, q * .36, hx - .16, q * .43); }); // i maschi
  if (t === 'cinghiale') { E(hx + .2, 0, .07, .06, '#6d5a50'); due(q => Q('#e9e2cf', .025, hx + .12, q * .07, hx + .16, q * .12, hx + .2, q * .11)); }
  if (t === 'volpe') { due(q => E(hx + .05, q * .06, .07, .035, '#f2ebdd')); E(hx + .16, 0, .07, .035, col); }
  E(hx + (t === 'cinghiale' ? .26 : t === 'volpe' ? .22 : .12), 0, .025, .025, '#111');
  due(q => E(hx + .02, q * .08, .018, .018, '#111'));
  c.restore();
}

// Il sasquatch: una creatura che vive nei boschi di montagna. Compare di rado, lontano tra gli alberi, e sparisce appena ti avvicini.
// Non è un animale come gli altri: non si può mirare, combattere, addomesticare né segnare sulla carta. Quando compare lo decide game.js.
import { hash } from './world.js';

export const SASQ = {
  quota: 700,          // metri: più in basso non scende
  primo: [60, 150],    // secondi passati nei boschi di montagna prima di vederlo la prima volta
  poi: [240, 600],     // e tra un avvistamento e il successivo
  dist: [14, 34],      // a che distanza compare
  bino: [45, 220],     // e a che distanza lo si può scorgere col binocolo
  vicino: 11,          // metri: sotto questa distanza sparisce comunque
  passo: 4,            // metri: di quanto puoi avvicinarti prima che se ne accorga
  urlo: [[40, 110], [180, 420]], // secondi di notte in montagna prima del primo urlo, e tra uno e l'altro
  sguardo: 1.4,        // secondi al centro delle lenti prima che si senta osservato
};
const APRE = .5, CHIUDE = .55, PASSO = 1.9; // secondi per comparire e sparire, metri al secondo
const INTORNO = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const tra = ([a, b]) => a + Math.random() * (b - a);
export const attesa = n => tra(n ? SASQ.poi : SASQ.primo);

export const attesaUrlo = n => tra(SASQ.urlo[n ? 1 : 0]);

export const FRASI = [
  'Laggiù, tra gli alberi, qualcosa di alto e scuro. In piedi, su due gambe. Un attimo dopo non c\'è più.',
  'Un\'ombra enorme tra i tronchi. Sbatti le palpebre: solo rami che dondolano.',
  'Ti senti osservato. Ti giri, e una sagoma pelosa scivola dietro un albero, senza un rumore.',
  'Di nuovo quella figura, lontana, le braccia lunghe fino alle ginocchia. Il bosco la inghiotte.',
  'Per un istante hai creduto che fosse un uomo. Ma nessun uomo è così grande.',
];
export const URLA = [ // {da}: la direzione
  'Un urlo nella notte, da {da}. Comincia basso, sale, dura troppo a lungo. Non è un lupo, e non è un uomo. L\'eco lo rimanda da un versante all\'altro.',
  'Di nuovo quell\'urlo, da {da}. Poi tutto il bosco tace, anche gli allocchi.',
  'Un grido lungo e roco, lontano, verso {da}. Ti si rizzano i capelli sulla nuca.',
];
export const DIARIO = [
  [1, 'Nei boschi in quota ho visto qualcosa. Alto più di due metri, scuro, in piedi su due gambe. Non era un orso. Appena ho fatto un passo è sparito.'],
  [3, 'L\'ho visto ancora, sempre lontano, sempre tra gli alberi. Da ragazzo leggevo di una creatura così: la chiamavano sasquatch. Non mi segue e non mi attacca. Vuole solo che stia lontano.'],
];

// Un posto accanto a un tronco, di lato rispetto a chi guarda, così la chioma lo copre a metà.
// o: { x, y } chi guarda; cx, cy, R: dove cercare; dist: [min, max]; albero(x, y), libero(x, y), vede(x, y)
export function cerca(o) {
  for (let k = 0; k < 150; k++) {
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * o.R, tx = Math.floor(o.cx + Math.cos(a) * r), ty = Math.floor(o.cy + Math.sin(a) * r);
    if (!o.albero(tx, ty)) continue;
    const via = Math.atan2(ty + .5 - o.y, tx + .5 - o.x), lato = Math.random() < .5 ? 1 : -1;
    const x = tx + .5 - Math.sin(via) * lato * 1.25 + Math.cos(via) * .3, y = ty + .5 + Math.cos(via) * lato * 1.25 + Math.sin(via) * .3, d = Math.hypot(x - o.x, y - o.y);
    if (d < o.dist[0] || d > o.dist[1] || !o.libero(x, y) || !o.vede(x, y)) continue;
    let coperto = false; // un solo tronco davanti: fra troppe chiome non si vedrebbe niente
    for (const [a, b] of INTORNO) { const X = Math.floor(x + a), Y = Math.floor(y + b); if ((X !== tx || Y !== ty) && (o.albero(X, Y) || !o.libero(X, Y))) { coperto = true; break; } }
    if (coperto) continue;
    const S = { x, y, d0: d, t: 0, k: 0, passi: 0, moving: false, via: 0, visto: 0, tana: [tx + .5 + Math.cos(via) * .5, ty + .5 + Math.sin(via) * .5], dir: Math.atan2(o.y - y, o.x - x), dura: tra([2.5, 5]) };
    // metà delle volte sta fermo a guardarti, l'altra metà attraversa da un albero all'altro
    if (Math.random() < .5) for (let j = 0; j < 30; j++) {
      const b = Math.random() * 6.283, q = 3 + Math.random() * 5, ax = Math.floor(x + Math.cos(b) * q), ay = Math.floor(y + Math.sin(b) * q), l = Math.hypot(ax + .5 - x, ay + .5 - y);
      if (!o.albero(ax, ay) || Math.hypot(ax + .5 - o.x, ay + .5 - o.y) < d - 1) continue;
      let ok = true; for (let i = .5; i < l - .9 && ok; i += .5) ok = o.libero(x + (ax + .5 - x) * i / l, y + (ay + .5 - y) * i / l);
      if (ok) { S.tana = [ax + .5, ay + .5]; S.va = true; S.dura = 12; break; }
    }
    return S;
  }
  return null;
}
export const fugge = S => { if (!S.via) S.via = 1e-6; };
// un passo avanti nel tempo; vero quando è sparito del tutto
export function muovi(S, dt, px, py) {
  S.t += dt;
  const d = Math.hypot(S.x - px, S.y - py); if (d < SASQ.vicino || d < S.d0 - SASQ.passo || S.t > S.dura) fugge(S);
  const [ax, ay] = S.tana, dx = ax - S.x, dy = ay - S.y, l = Math.hypot(dx, dy);
  S.moving = !!(S.via || S.va && S.t > .7) && l > .1;
  if (S.moving) {
    const q = Math.min(l, dt * (S.via ? 6 : PASSO)); S.x += dx / l * q; S.y += dy / l * q; S.passi += q;
    const da = Math.atan2(dy, dx) - S.dir; S.dir += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 6);
    if (S.va && l < .9) fugge(S);
  }
  if (S.via) S.via += dt;
  S.k = Math.max(0, Math.min(1, S.t / APRE) * (S.via ? 1 - S.via / CHIUDE : 1));
  return S.via > CHIUDE;
}

// visto dall'alto: spalle larghissime, testa a punta, braccia lunghe, pelo arruffato
function pelo(c, x, y, rx, ry, n, col, seme) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283, r = i & 1 ? .86 : 1 + hash(i, seme, 41) * .16; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); }
  c.closePath(); c.fill();
}
export function drawSasquatch(c, S, x, y, s) {
  const u = s * 2.15, ph = S.moving ? Math.sin(S.passi * 3) : 0, gira = S.moving ? 0 : Math.sin(S.t * 1.3) * .22;
  c.save(); c.globalAlpha *= S.k * .92; c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(u * .1, u * .13, u * .46, u * .4, 0, 0, 7); c.fill();
  c.rotate(S.dir);
  for (const l of [-1, 1]) pelo(c, l * ph * u * .16, l * u * .13, u * .15, u * .08, 7, '#1c140f', l + 5); // piedi
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const l of [-1, 1]) { // braccia
    const m = -l * ph * u * .2; c.strokeStyle = '#241a13'; c.lineWidth = u * .15; c.beginPath(); c.moveTo(-u * .02, l * u * .3); c.quadraticCurveTo(u * .06 + m * .4, l * u * .43, u * .2 + m, l * u * .38); c.stroke();
    pelo(c, u * .23 + m, l * u * .37, u * .075, u * .07, 6, '#17100c', l + 9);
  }
  pelo(c, -u * .02, 0, u * .23, u * .39, 19, '#2c2018', 1); pelo(c, -u * .04, 0, u * .17, u * .31, 15, '#3b2b20', 2); pelo(c, -u * .07, 0, u * .09, u * .2, 11, '#4a3728', 3);
  c.strokeStyle = 'rgba(20,13,9,.5)'; c.lineWidth = Math.max(.6, u * .012); c.beginPath(); // ciocche
  for (let i = 0; i < 22; i++) { const a = hash(i, 3, 42) * 6.283, r = .3 + hash(i, 4, 42) * .6, px = Math.cos(a) * u * .2 * r, py = Math.sin(a) * u * .36 * r; c.moveTo(px, py); c.lineTo(px - u * .06, py + (hash(i, 5, 42) - .5) * u * .05); }
  c.stroke();
  c.translate(u * .13, 0); c.rotate(gira);
  pelo(c, 0, 0, u * .16, u * .135, 12, '#241a13', 4); pelo(c, -u * .03, 0, u * .09, u * .07, 9, '#4a3728', 6); // la cresta sulla testa
  c.fillStyle = '#5a4536'; c.beginPath(); c.ellipse(u * .12, 0, u * .045, u * .075, 0, 0, 7); c.fill(); // il muso
  c.restore();
}

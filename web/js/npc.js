// Personaggi ostili: pattuglie dell'esercito (catturano) e bande di predoni (attaccano e derubano).
import { G, groundBlocks, blocks, tileAt, buildingAt } from './local.js';

export const NPC_DEF = {
  soldato: { n: 'Soldato', hp: 90, speed: 3.4, run: 5.2, sight: 15, body: '#4d5a3a', head: '#3b4430' },
  bandito: { n: 'Predone', hp: 60, speed: 3.2, run: 5.6, sight: 13, body: '#4a2a26', head: '#1d1a19' },
};
export const DROPS = {
  soldato: [['mun9', .6, 6, 20], ['razione', .5, 1, 2], ['ioduro', .3, 1, 2], ['maschera', .15, 1, 1], ['walkie', .15, 1, 1], ['elmetto', .2, 1, 1], ['pistola', .12, 1, 1], ['torcia', .3, 1, 1], ['bende', .3, 1, 2]],
  bandito: [['coltello', .4, 1, 1], ['mazza', .25, 1, 1], ['sigarette', .3, 1, 1], ['cracker', .3, 1, 2], ['fagioli', .3, 1, 2], ['acqua_sporca', .3, 1, 1], ['cartucce', .2, 2, 8], ['oro', .15, 1, 2], ['stoffa', .4, 1, 3], ['benzina', .15, 1, 2]],
};

let nextId = 1;
export const npcs = [];

function free(x, y, soldier, mods) {
  const tx = Math.floor(x), ty = Math.floor(y), t = tileAt(tx, ty, mods);
  if (groundBlocks(t.g) || blocks(t.o)) return false;
  if (soldier && buildingAt(tx, ty, mods)) return false; // i soldati non entrano negli edifici
  return true;
}
function collideN(n, x, y, mods) {
  const r = 0.3, s = n.type === 'soldato';
  for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!free(x + a, y + b, s, mods)) return true;
  return false;
}
// linea di vista libera da muri
export function lineOfSight(x0, y0, x1, y1, mods) {
  const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.ceil(d * 2);
  for (let i = 1; i < steps; i++) {
    const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
    const o = tileAt(Math.floor(x), Math.floor(y), mods).o;
    if (o === 1 || o === 4 || o === 10 || o === 8 || o === 13) return false; // muri, alberi, siepi, auto, fieno
  }
  return true;
}

export function spawnGroup(type, x, y, n, R) {
  const group = nextId;
  for (let i = 0; i < n; i++) {
    const d = NPC_DEF[type];
    npcs.push({ id: nextId++, group, type, x: x + (R() - 0.5) * 2, y: y + (R() - 0.5) * 2, hp: d.hp, max: d.hp, dir: R() * 6.28, state: 'wander', tx: x, ty: y, t: 0, cd: 0, lost: 0, moving: false });
  }
}

// aggiorna i PNG. api: { st, mods, playerVisible(n) -> detection factor, onCapture(n), onHit(n), onShout(n) }
export function updateNpcs(dt, api) {
  const { st, mods } = api;
  for (const n of npcs) {
    if (n.hp <= 0) continue;
    const d = NPC_DEF[n.type];
    const dx = st.x - n.x, dy = st.y - n.y, dist = Math.hypot(dx, dy);
    n.cd = Math.max(0, n.cd - dt);
    // percezione
    const sees = dist < d.sight * api.visibility(n) && lineOfSight(n.x, n.y, st.x, st.y, mods);
    if (sees) {
      if (n.state !== 'chase') { n.state = 'chase'; api.onSpot(n); }
      n.lost = 0; n.lx = st.x; n.ly = st.y;
    } else if (n.state === 'chase') {
      n.lost += dt;
      if (n.lost > 6) { n.state = 'wander'; n.t = 0; api.onLose(n); }
    }
    if (n.type === 'bandito' && n.hp < n.max * 0.3 && n.state === 'chase') n.state = 'flee';
    // movimento
    let tx, ty, sp = d.speed;
    if (n.state === 'chase') { tx = sees ? st.x : n.lx; ty = sees ? st.y : n.ly; sp = d.run; }
    else if (n.state === 'flee') { tx = n.x - dx * 3; ty = n.y - dy * 3; sp = d.run; if (dist > 30) n.state = 'wander'; }
    else {
      n.t -= dt;
      if (n.t <= 0 || Math.hypot(n.tx - n.x, n.ty - n.y) < 1) { n.tx = n.x + (Math.random() - 0.5) * 30; n.ty = n.y + (Math.random() - 0.5) * 30; n.t = 4 + Math.random() * 6; }
      tx = n.tx; ty = n.ty; sp = d.speed * 0.6;
    }
    const mx = tx - n.x, my = ty - n.y, ml = Math.hypot(mx, my);
    n.moving = false;
    if (ml > 0.8) {
      const ux = mx / ml, uy = my / ml;
      n.dir = Math.atan2(uy, ux);
      const nx = n.x + ux * sp * dt, ny = n.y + uy * sp * dt;
      let moved = false;
      if (!collideN(n, nx, n.y, mods)) { n.x = nx; moved = true; }
      if (!collideN(n, n.x, ny, mods)) { n.y = ny; moved = true; }
      n.moving = moved;
      if (!moved && n.state === 'wander') n.t = 0;
    }
    // contatto
    if (n.state === 'chase' && dist < 1.05) {
      if (n.type === 'soldato') { api.onCapture(n); return; }
      if (n.cd <= 0) { n.cd = 1.3; api.onHit(n); }
    }
  }
  // rimuovi morti e lontani
  for (let i = npcs.length - 1; i >= 0; i--) { const n = npcs[i]; if (n.hp <= 0 || Math.hypot(n.x - st.x, n.y - st.y) > 110) npcs.splice(i, 1); }
}

export function drawNpcs(c, ox, oy, s, st, mods, inB) {
  for (const n of npcs) {
    const x = n.x * s - ox, y = n.y * s - oy;
    if (x < -40 || y < -40 || x > c.canvas.width + 40 || y > c.canvas.height + 40) continue;
    const b = buildingAt(Math.floor(n.x), Math.floor(n.y), mods);
    if (b && (!inB || b.x0 !== inB.x0 || b.y0 !== inB.y0)) continue; // dentro un altro edificio: nascosto dal tetto
    const d = NPC_DEF[n.type], t = performance.now() / 110, bob = n.moving ? Math.sin(t + n.id) * 2 : 0;
    c.save(); c.translate(x, y); c.rotate(n.dir);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(3, 4, s * .5, s * .42, 0, 0, 7); c.fill();
    c.fillStyle = '#1e1c1a'; c.fillRect(-s * .1 + bob, -s * .32, s * .26, s * .18); c.fillRect(-s * .1 - bob, s * .14, s * .26, s * .18);
    c.fillStyle = d.body; c.beginPath(); c.ellipse(0, 0, s * .3, s * .42, 0, 0, 7); c.fill();
    if (n.type === 'soldato') { c.fillStyle = '#2b2b2b'; c.fillRect(s * .1, s * .12, s * .5, s * .08); } // fucile
    else { c.fillStyle = '#6b5b4b'; c.fillRect(s * .15, -s * .3, s * .38, s * .07); } // spranga
    c.fillStyle = d.head; c.beginPath(); c.arc(s * .04, 0, s * .2, 0, 7); c.fill();
    if (n.type === 'soldato') { c.strokeStyle = '#5f6b48'; c.lineWidth = 2; c.beginPath(); c.arc(s * .04, 0, s * .2, 0, 7); c.stroke(); c.lineWidth = 1; }
    else { c.fillStyle = '#8a2b22'; c.fillRect(-s * .05, -s * .2, s * .12, s * .4); } // bandana
    c.restore();
    if (n.state === 'chase') { c.fillStyle = n.type === 'soldato' ? '#e8d27a' : '#d04a3a'; c.font = '800 18px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText('!', x, y - s * .7); }
    if (n.hp < n.max) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - 12, y + s * .55, 24, 4); c.fillStyle = '#c9524a'; c.fillRect(x - 12, y + s * .55, 24 * n.hp / n.max, 4); }
  }
}
export function clearNpcs() { npcs.length = 0; }
export { G };

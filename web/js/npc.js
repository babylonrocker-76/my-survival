// Personaggi ostili: carabinieri e polizia (fermano) e bande di predoni (attaccano e derubano).
import { G, O, groundBlocks, blocks, isDoor, tileAt, buildingAt, vehOcc } from './local.js';
import { isPocket, geo } from './interiors.js';
import { drawCharacter, npcLook } from './character.js';
import { SELVATICI, CARNE, drawSelvatico } from './fauna.js';
import { LAGO, drawLago } from './lago.js';

export const NPC_DEF = {
  agente: { n: 'Agente', p: 'agenti', hp: 80, speed: 3.3, run: 5.2, sight: 15, body: '#1d2333', head: '#151821' },
  // gli altri sopravvissuti: onesti, diffidenti, disperati, delinquenti (le statistiche vere arrivano da people.js)
  civile: { n: 'Sopravvissuto', p: 'sopravvissuti', hp: 50, speed: 2.6, run: 5.2, sight: 11, flee: .6, body: '#3a3d44', head: '#1d1a19' },
  bandito: { n: 'Predone', p: 'predoni', hp: 60, speed: 3.2, run: 5.6, sight: 13, flee: 0.3, body: '#4a2a26', head: '#1d1a19' },
  // animali: non aprono le porte chiuse, sentono l'odore (vedono meglio al buio), corrono più di te
  cane: { n: 'Cane randagio', p: 'cani randagi', animal: true, hp: 35, speed: 2.6, run: 7, sight: 11, flee: 0.35, dmg: [4, 8], size: .8 },
  branco: { n: 'Cane inselvatichito', p: 'cani inselvatichiti', animal: true, hp: 40, speed: 3, run: 7.2, sight: 14, flee: 0.25, dmg: [4, 8], size: .85 },
  lupo: { n: 'Lupo', p: 'lupi', animal: true, hp: 50, speed: 3, run: 7.6, sight: 16, flee: 0.4, dmg: [8, 14], size: .95, night: true },
  // animali domestici rimasti chiusi in case, stalle e cascine, o scappati nei campi
  gatto: { n: 'Gatto', p: 'gatti', animal: true, dom: true, hp: 12, speed: 1.8, run: 7, sight: 9, shy: 4, flee: 1, size: .5 },
  gallina: { n: 'Gallina', p: 'galline', animal: true, dom: true, hp: 6, speed: 1.2, run: 4, sight: 6, shy: 2.5, flee: 1, size: .38 },
  capra: { n: 'Capra', p: 'capre', animal: true, dom: true, hp: 30, speed: 1.6, run: 6, sight: 8, shy: 3, flee: 1, size: .85 },
  maiale: { n: 'Maiale', p: 'maiali', animal: true, dom: true, hp: 70, speed: 1.4, run: 4.5, sight: 7, shy: 0, flee: 1, size: 1.0 },
  mucca: { n: 'Mucca', p: 'mucche', animal: true, dom: true, hp: 140, speed: 1.1, run: 4, sight: 8, shy: 0, flee: 1, size: 1.6 },
  cavallo: { n: 'Cavallo', p: 'cavalli', animal: true, dom: true, hp: 120, speed: 1.6, run: 9, sight: 10, shy: 2.5, flee: 1, size: 1.6 },
  ...LAGO, // le papere e i cigni (lago.js)
  ...SELVATICI, // la selvaggina dei boschi e della montagna (fauna.js)
  orso: { n: 'Orso', p: 'orsi', animal: true, hp: 220, speed: 2.2, run: 8, sight: 9, flee: 0.45, dmg: [22, 38], size: 1.7 },
};
export const ZOPPO = .55; // chi è finito su una tagliola o sui chiodi va poco più che al passo
export const DROPS = {
  agente: [['mun9', .6, 6, 20], ['razione', .5, 1, 2], ['ioduro', .3, 1, 2], ['maschera', .15, 1, 1], ['walkie', .15, 1, 1], ['radio_mil', .05, 1, 1], ['elmetto', .2, 1, 1], ['pistola', .12, 1, 1], ['torcia', .3, 1, 1], ['bende', .3, 1, 2]],
  ...Object.fromEntries(Object.entries(CARNE).map(([k, [a, b]]) => [k, [['carne', 1, a, b]]])),
  civile: [], cane: [], branco: [], gatto: [], gallina: [['carne', 1, 1, 1]], papera: [['carne', 1, 1, 1]], cigno: [['carne', 1, 2, 3]], capra: [['carne', 1, 3, 4]], maiale: [['carne', 1, 6, 9]], mucca: [['carne', 1, 10, 14]], cavallo: [['carne', 1, 10, 14]], lupo: [['carne', 1, 2, 3]], orso: [['carne', 1, 6, 10]],
  bandito: [['coltello', .4, 1, 1], ['mazza', .25, 1, 1], ['sigarette', .3, 1, 1], ['cracker', .3, 1, 2], ['fagioli', .3, 1, 2], ['acqua_sporca', .3, 1, 1], ['cartucce', .2, 2, 8], ['oro', .15, 1, 2], ['stoffa', .4, 1, 3], ['benzina', .15, 1, 2]],
};

let nextId = 1;
export const npcs = [];

function free(x, y, soldier, mods, animal, swims) {
  const tx = Math.floor(x), ty = Math.floor(y), t = tileAt(tx, ty, mods);
  if (groundBlocks(t.g) && !(swims && t.g === G.WATER)) return false;
  if (vehOcc.size && vehOcc.has(tx + ',' + ty)) return false;
  if (blocks(t.o) && !(t.o === 3 && !soldier && !animal)) return false; // i predoni aprono le porte non chiuse a chiave, gli animali no
  if (t.o === O.USCITA || (isDoor(t.o) && !isPocket(tx))) return false; // dalle porte degli edifici passa solo chi ti insegue
  if (soldier && buildingAt(tx, ty, mods)) return false; // gli agenti non entrano negli edifici
  return true;
}
function collideN(n, x, y, mods) {
  const r = n.type === 'orso' ? 0.42 : 0.3, s = n.type === 'agente', an = NPC_DEF[n.type].animal, sw = n.state === 'friend' || n.follow || NPC_DEF[n.type].acqua; // chi ti segue passa anche l'acqua, e così papere e cigni; tutti gli altri si fermano sulla riva
  for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!free(x + a, y + b, s, mods, an, sw)) return true;
  return false;
}
// quando sei sul rifugio sull'albero guardi dall'alto: siepi, auto, fieno e chiome basse non coprono più, i muri sì
let alto = null; export const setAlto = p => { alto = p; };
// linea di vista libera da muri
export function lineOfSight(x0, y0, x1, y1, mods) {
  const su = alto && (Math.hypot(x0 - alto[0], y0 - alto[1]) < 4 || Math.hypot(x1 - alto[0], y1 - alto[1]) < 4);
  const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.ceil(d * 2);
  for (let i = 1; i < steps; i++) {
    const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
    const o = tileAt(Math.floor(x), Math.floor(y), mods).o;
    if (su) { if (o === 1 || o === O.SBARRATA) return false; continue; }
    if (o === 1 || o === 4 || o === 10 || o === 8 || o === 13 || o === O.SBARRATA) return false; // muri, alberi, siepi, auto, fieno, porte barricate
  }
  return true;
}

export function spawnGroup(type, x, y, n, R, extra = {}) {
  const group = nextId, out = [];
  for (let i = 0; i < n; i++) {
    const d = NPC_DEF[type];
    const m = { id: nextId++, group, type, x: x + (n > 1 ? (R() - 0.5) * 2 : 0), y: y + (n > 1 ? (R() - 0.5) * 2 : 0), hp: d.hp, max: d.hp, dir: R() * 6.28, state: 'wander', tx: x, ty: y, t: 0, cd: 0, lost: 0, moving: false, coat: R(), ...extra };
    npcs.push(m); out.push(m);
  }
  return out;
}
// non ce l'ha con te: gente non ostile, la banda a cui hai pagato o che ti ha concesso una tregua, gli agenti che hanno lasciato il posto.
// Finché non sei tu ad attaccare (provocato, game.js) non ti insegue, e il tuo cane lo lascia stare: con loro si parla
export const pacifico = n => !n.provocato && (n.type === 'civile' ? !n.hostile : !!(n.pass || n.sbandato));
const groupSize = n => npcs.filter(m => m.group === n.group && m.hp > 0).length;

// quello che un uomo ha deciso di fare (la scelta la prende game.js, con cervello.js)
export const PIANI = new Set(['via', 'arretra', 'tratta', 'resa']);
function pianoStep(n, dt, api, d) {
  const { st, mods } = api, dx = st.x - n.x, dy = st.y - n.y, dist = Math.hypot(dx, dy), near = dist < 40;
  const guarda = () => { if (near) n.dir = Math.atan2(dy, dx); };
  if (n.state === 'resa') { n.moving = false; return guarda(); }
  if (n.state === 'tratta') { // si ferma a qualche metro, senza darti le spalle
    if (near && dist > 5) move(n, st.x, st.y, d.speed, dt, mods); else if (dist < 2.2) move(n, n.x - dx * 3, n.y - dy * 3, d.speed * .7, dt, mods); else n.moving = false;
    return guarda();
  }
  const back = n.state === 'arretra', sp = back ? d.speed * .55 : n.passo ? d.speed * 1.2 : d.run;
  if (back && (n.pianoT -= dt) <= 0) { n.state = 'via'; n.passo = 1; }
  if (isPocket(n.x)) { // dentro un edificio: segue le stanze fino alla porta, girando alla larga da te
    if (tileAt(Math.floor(n.x), Math.floor(n.y), mods).o === O.USCITA) return api.viaOut(n);
    if ((n.viaT = (n.viaT || 0) - dt) <= 0 || !n.via?.length) { n.viaT = .5; n.via = api.viaRoute(n); if (!n.via) { n.moving = false; return api.onAngolo(n); } }
    const w = n.via[0]; if (!w) { n.moving = false; return; }
    const ex = w[0] - n.x, ey = w[1] - n.y, dd = Math.hypot(ex, ey), k = Math.min(dd, sp * dt);
    if (dd < .15) { n.via.shift(); return; }
    api.openDoor(w[0], w[1]); n.dir = Math.atan2(ey, ex); n.x += ex / dd * k; n.y += ey / dd * k; n.moving = true; n.speedNow = sp;
  } else { // all'aperto: sceglie la direzione che lo allontana di più senza finire contro un muro
    const px = api.px, py = api.py, away = Math.atan2(n.y - py, n.x - px), D = Math.hypot(n.x - px, n.y - py);
    n.viaA = (n.viaA || 0) + dt; if (D > (api.playerInside() ? 25 : 48) || n.viaA > 60 && D > 25) { n.sheltered = true; return; } // sparito
    if ((n.viaK = (n.viaK ?? 3) - dt) <= 0) { n.viaK = 3; if (D < (n.viaB || 0) + 2) { n.viaD = away + (Math.random() < .5 ? 1.6 : -1.6) + Math.random() - .5; n.viaT = 2.5; n.bump = false; } n.viaB = D; } // chiuso in un angolo: aggira l'ostacolo
    if ((n.viaT = (n.viaT || 0) - dt) <= 0 || n.bump) { n.viaT = .6; let best = -1e9;
      for (let i = 0; i < 16; i++) { const a = i * .3927, c = Math.cos(a), s = Math.sin(a); let f = 0; while (f < 6 && !collideN(n, n.x + c * (f + .5), n.y + s * (f + .5), mods)) f += .5;
        const v = f + Math.cos(a - away) * 5 + Math.cos(a - (n.viaD ?? away)) * 1.5; if (f > .4 && v > best) { best = v; n.viaN = a; } }
      n.viaD = n.viaN ?? away; }
    move(n, n.x + Math.cos(n.viaD) * 3, n.y + Math.sin(n.viaD) * 3, sp, dt, mods);
  }
  if (back) guarda();
}

// aggiorna i PNG. api: { st, mods, playerVisible(n) -> detection factor, onCapture(n), onHit(n), onShout(n) }
export function updateNpcs(dt, api) {
  const { st, mods } = api;
  const night = api.night;
  for (const n of npcs) {
    if (n.hp <= 0) continue;
    let d = n.ov ? { ...NPC_DEF[n.type], ...n.ov } : NPC_DEF[n.type]; if (n.zoppo) d = { ...d, speed: d.speed * .7, run: d.run * ZOPPO };
    const dx = st.x - n.x, dy = st.y - n.y, dist = Math.hypot(dx, dy);
    n.cd = Math.max(0, n.cd - dt);
    if (n.calm) n.calm = Math.max(0, n.calm - dt);
    if (n.held > 0 || n.ferito) { n.moving = false; continue; } // preso in una trappola (game.js: trapStep), o a terra dopo uno scontro
    // i tuoi animali legati restano fermi; il cavallo che porti per le redini ti segue
    if (n.call && api.callStep?.(n, dt)) continue; // hai fischiato: sta arrivando
    if (n.hname && api.pascoloStep?.(n, dt)) continue; // al pascolo: bruca e beve nei paraggi
    { const G = api.guardiaDi?.(n); if (G) { guardStep(n, dt, api, G, dist); continue; } } // il compagno di guardia in un posto
    if (n.lead && api.leadStep?.(n, dt)) continue; // il cavallo da trasporto, alla corda del principale
    if (n.tied) { n.moving = false; continue; }
    if (n.fila) { filaStep(n, dt, api, dist, d); continue; } // le tue papere, in fila dietro di te
    if (n.follow) { followStep(n, dt, api, dist, d); continue; }
    // il tuo cane: ti segue, ringhia e difende
    if (n.state === 'friend') { friendStep(n, dt, api, dist); continue; }
    // un animale che hai liberato: esce dalla porta aperta e se ne va per la sua strada
    if (n.freed) { freedStep(n, dt, api, d); continue; }
    // l'allevatore esperto: gli animali da cortile che ha nutrito gli vanno dietro, nei dintorni
    if (api.tameFollow && n.tame && d.dom && !d.acqua && !n.hname && n.state === 'wander' && n.type !== 'cavallo' && dist > 3.5 && dist < 25) { move(n, st.x, st.y, dist > 8 ? d.run * .6 : d.speed * 1.3, dt, mods); if (n.moving) continue; }
    if (api.guerra?.(n, dt)) continue; // ha un nemico davanti, e non sei tu (game.js: guerra)
    // percezione (gli animali fiutano: al buio vedono quasi come di giorno)
    // dentro un edificio sei nascosto: chi è fuori non ti vede (e chi si nasconde in casa non vede la strada)
    const hid = api.hiddenFrom?.(n);
    // la pioggia radioattiva: tutti, agenti compresi, corrono dentro l'edificio più vicino. Chi resta fuori muore
    const out = !n.bldKey && !n.chiuso && !n.tame && !d.acqua && api.rain0; // gli uccelli del lago si infilano nel canneto (game.js: lagoStep)
    if (out && !api.raining && api.t > api.rain1 && api.t < api.rain1 + 600 && (n.born ?? api.t) < api.rain0 + 30) { n.hp = 0; api.rainDeath?.(n); continue; } // era fuori durante il temporale (anche se tu dormivi)
    if (out && !api.raining && n.shelter) { n.shelter = null; n.state = 'wander'; n.calm = 0; }
    if (out && api.raining) {
      if (!n.shelter) { const car = n.cp && api.cpCar?.(n.cp); n.inCar = !!car; n.shelter = car || api.findShelter(n) || 'none'; n.state = 'shelter'; n.calm = 999; api.onShelter?.(n); } // gli agenti del posto di blocco scappano in macchina
      if (api.rainDeadly) { n.doomT ??= api.rain0 + 8 + Math.random() * 45; if (api.t >= n.doomT) { n.hp = 0; api.rainDeath?.(n); continue; } }
      if (n.shelter !== 'none') {
        const ds = Math.hypot(n.shelter[0] - n.x, n.shelter[1] - n.y);
        if (ds < (n.inCar ? 2.6 : 1.4)) { n.sheltered = true; api.onSheltered?.(n); continue; }
        // bloccato (muri, auto, recinzioni): dopo qualche secondo trova comunque un modo di entrare da qualche parte
        if (ds > (n.shBest ?? 1e9) - .05) { if ((n.shStuck = (n.shStuck || 0) + dt) > 6) { n.sheltered = true; api.onSheltered?.(n); continue; } } else { n.shBest = ds; n.shStuck = 0; }
        move(n, n.shelter[0], n.shelter[1], d.run * .85, dt, mods);
      }
      else move(n, n.x - dx, n.y - dy, d.run * .85, dt, mods);
      continue;
    }
    if (PIANI.has(n.state)) { pianoStep(n, dt, api, d); continue; } // ha già deciso: scappa, indietreggia, tratta o si arrende
    if (n.state === 'chase' && pacifico(n)) { n.state = 'wary'; n.lost = 0; } // un rumore o uno spavento non bastano a farne un nemico
    const vis = hid ? 0 : d.animal ? Math.max(api.visibility(n), (d.night && night ? 1 : 0.7) * (api.smell ?? 0.7) / 0.7) : api.visibility(n); // l'olfatto: nascosto ti fiutano solo da vicino
    const sees = dist < d.sight * (n.state === 'allerta' ? 1.2 : 1) * vis && lineOfSight(n.x, n.y, st.x, st.y, mods);
    if (sees && !n.calm && n.state !== 'flee' && n.state !== 'leave') {
      let mood = reaction(n, d, dist, api); if (mood === 'wary' && n.state === 'allerta' && d.animal && n.hp < n.max) mood = 'chase'; // ferito, trova chi è stato
      if (mood === 'flee') { n.state = 'flee'; if (d.wild) for (const m of npcs) if (m.group === n.group && m.hp > 0) m.state = 'flee'; } // scappa uno, scappa il branco
      else if (mood === 'chase') { if (n.state !== 'chase') { n.state = 'chase'; api.onSpot(n); } }
      else if (mood === 'wary' && n.state !== 'chase') { if (n.state !== 'wary') { n.state = 'wary'; api.onWary?.(n); } }
      n.lost = 0; n.lx = st.x; n.ly = st.y;
    } else if (n.state === 'chase' || n.state === 'wary') {
      n.lost += dt;
      if (n.lost > (api.su ? 18 : hid ? 2 : d.animal ? 9 : 6)) { const was = n.state; n.state = 'wander'; n.t = 0; if (was === 'chase') api.onLose(n); }
    }
    if (n.state === 'allerta' && (n.allT -= dt) <= 0) { n.state = 'wander'; n.t = 0; api.onCalma?.(n); }
    if (n.home && n.cp && n.state === 'chase' && Math.hypot(n.x - n.home[0], n.y - n.home[1]) > 40) { n.state = 'wander'; n.t = 0; n.calm = 8; api.onLose(n); } // non lasciano il posto di blocco
    if (d.flee && n.hp < n.max * d.flee && n.state === 'chase') { n.state = 'flee'; api.onFlee?.(n); }
    // movimento
    let tx, ty, sp = d.speed;
    if (n.state === 'chase' && api.su) { const a = n.id * 2.4 + n.lost * .35, r = 2.6 + n.id % 3 * .7; tx = st.x + Math.cos(a) * r; ty = st.y + Math.sin(a) * r; sp = dist > 6 ? d.run : d.speed; } // sei sull'albero: ti girano attorno, là sotto
    else if (n.state === 'chase') { tx = sees ? st.x : n.lx; ty = sees ? st.y : n.ly; sp = d.run * (n.esita ? .25 : 1);
      if (n.fianco && sees && dist > 3.2) { const k = Math.min(5, dist * .7) * n.fianco; tx -= dy / dist * k; ty += dx / dist * k; } } // si allargano per prenderti ai lati
    else if (n.state === 'flee' && n.type === 'civile' && n.home) { // chi è in casa scappa in un'altra stanza, non fuori
      tx = n.home[0] - dx / (dist || 1) * 4; ty = n.home[1] - dy / (dist || 1) * 4; sp = d.run;
      if ((n.fleeT = (n.fleeT || 0) + dt) > 6) { n.fleeT = 0; n.state = 'wander'; n.calm = 3; }
    }
    else if (n.state === 'flee' || n.state === 'leave') { tx = n.x - dx * 3; ty = n.y - dy * 3; sp = n.state === 'leave' ? (api.raining ? d.run * .8 : d.speed * 1.3) : d.run; if (api.raining && n.state === 'leave' && dist > 28) n.sheltered = true; if (dist > (d.dom ? (d.wild ? d.shy + (d.acqua ? 7 : 24) : n.hp < n.max ? 25 : (d.shy || 3) + 4) : 30)) { n.state = 'wander'; n.calm = n.type === 'orso' ? 120 : d.dom ? 3 : 30; } }
    else if (n.state === 'wary') { // tiene la distanza, gira attorno, abbaia o ringhia
      const keep = n.type === 'civile' ? (d.keep ?? 4) : n.type === 'orso' ? 6 : n.type === 'lupo' ? 9 : 5, k = dist < keep ? -1 : dist > keep + 3 ? 1 : 0, side = (n.id % 2 ? 1 : -1) * 0.6;
      tx = n.x + (dx / (dist || 1)) * k * 3 - (dy / (dist || 1)) * side * 3; ty = n.y + (dy / (dist || 1)) * k * 3 + (dx / (dist || 1)) * side * 3; sp = d.speed;
      if (n.home && Math.hypot(tx - n.home[0], ty - n.home[1]) > (n.presidio ? 2.5 : 7)) { tx = n.home[0]; ty = n.home[1]; } // chi è in casa non esce
      if (d.animal && n.type !== 'orso' && Math.random() < dt * 0.25) api.onBark?.(n);
    } else if (n.state === 'allerta') { // colpito da chissà dove: corre da un punto all'altro lì attorno, si ferma e guarda in giro
      n.t -= dt;
      if (n.t <= 0 || n.allGo && Math.hypot(n.tx - n.x, n.ty - n.y) < 1) {
        n.allGo = !n.allGo; const r = n.home ? 4 : 8, a = Math.random() * 6.283, k = r * (.4 + Math.random() * .6);
        if (n.allGo) { n.tx = n.allX + Math.cos(a) * k; n.ty = n.allY + Math.sin(a) * k; n.t = 2.5; } else n.t = 1 + Math.random() * 1.5;
      }
      if (!n.allGo) { n.moving = false; n.dir += dt * 2 * (n.id % 2 ? 1 : -1); continue; }
      tx = n.tx; ty = n.ty; sp = d.run * .7;
    } else if (d.acqua) { acquaStep(n, dt, api, d); continue; }
    else {
      n.t -= dt;
      if (n.t <= 0 || Math.hypot(n.tx - n.x, n.ty - n.y) < 1) {
        // i membri di un branco restano vicini al capo
        const lead = npcs.find(m => m.group === n.group && m.hp > 0);
        const rr0 = n.cp ? 2.5 : 5, cx = n.home ? n.home[0] : lead && lead !== n ? lead.x : n.x, cy = n.home ? n.home[1] : lead && lead !== n ? lead.y : n.y, rr = n.home ? rr0 : lead && lead !== n ? 6 : d.wild ? 24 : d.dom ? 10 : 30;
        n.tx = cx + (Math.random() - 0.5) * rr; n.ty = cy + (Math.random() - 0.5) * rr; n.t = 4 + Math.random() * 6;
      }
      tx = n.tx; ty = n.ty; sp = d.speed * (n.chiuso ? 0.3 : d.dom ? 0.5 : 0.6);
    }
    move(n, tx, ty, sp, dt, mods);
    // contatto
    if (n.state === 'chase' && !hid && dist < (n.type === 'orso' ? 1.35 : 1.05)) {
      if (api.onContact) { api.onContact(n); return; } // il contatto apre il combattimento a turni
      if (n.type === 'agente') { api.onCapture(n); return; }
      if (n.cd <= 0) {
        n.cd = n.type === 'orso' ? 1.8 : d.animal ? 1.5 : 1.3; n.swingT = performance.now(); api.onHit(n);
        // l'orso non caccia l'uomo: dopo una o due zampate se ne va
        if (n.type === 'orso' && (n.hits = (n.hits || 0) + 1) >= 1 + (Math.random() < 0.4 ? 1 : 0)) { n.state = 'leave'; api.onLeave?.(n); }
      }
    }
  }
  // rimuovi morti e lontani (il tuo cane resta con te)
  for (let i = npcs.length - 1; i >= 0; i--) { const n = npcs[i]; if (n.hp <= 0 && (n.hname || n.state === 'friend')) api.onPetDead?.(n); if (n.hp <= 0 || n.sheltered || (n.state !== 'friend' && !n.follow && !n.fila && !n.cp && !(n.ass && !n.fuori) && Math.hypot(geo(n.x) - geo(st.x), geo(n.y) - geo(st.y)) > 110)) npcs.splice(i, 1); }
}
export function move(n, tx, ty, sp, dt, mods) {
  const mx = tx - n.x, my = ty - n.y, ml = Math.hypot(mx, my);
  n.moving = false; n.bump = false;
  if (ml > 0.8) {
    const ux = mx / ml, uy = my / ml;
    n.dir = Math.atan2(uy, ux);
    const nx = n.x + ux * sp * dt, ny = n.y + uy * sp * dt;
    let moved = false;
    if (!collideN(n, nx, n.y, mods)) { n.x = nx; moved = true; } else n.bump = true;
    if (!collideN(n, n.x, ny, mods)) { n.y = ny; moved = true; } else n.bump = true;
    n.moving = moved; n.speedNow = sp;
    if (!moved && n.state === 'wander') n.t = 0;
  }
}
// come reagisce un animale (o un uomo) quando ti vede
function reaction(n, d, dist, api) {
  if (n.sbandato) return 'none'; // un agente che ha lasciato il posto: non ferma più nessuno
  if (n.pass) return 'wary'; // la banda a cui hai pagato il pedaggio
  if (n.type === 'civile') return n.person?.child ? (dist < 4 ? 'flee' : 'wary') : n.hostile ? 'chase' : n.scared && dist < 5 ? 'flee' : 'wary';
  if (!d.animal) return 'chase';
  if (d.dom) return d.shy && dist < d.shy && !n.tame ? 'flee' : 'none';
  const day = api.day, night = api.night, pack = groupSize(n);
  if (n.lost) return dist < 5 ? 'flee' : 'wary'; // smarriti e spaventati: scappano se ti avvicini troppo in fretta
  if (n.type === 'cane') { // fame e paura: più passano i giorni, più sono aggressivi
    const aggr = (n.aggr ?? 0.2) + (api.hasMeatSmell ? 0.15 : 0);
    return dist < 3 && Math.random() < aggr ? 'chase' : aggr > 0.6 ? 'chase' : 'wary';
  }
  if (n.type === 'branco') return pack >= 3 || night || dist < 4 ? 'chase' : 'wary'; // non hanno paura dell'uomo
  if (n.trust && (n.type === 'lupo' || n.type === 'orso')) return 'wary'; // ti sta dando fiducia: si tiene a distanza, non attacca
  if (n.type === 'lupo') return night && (pack >= 2 || day >= 6) || pack >= 4 || dist < 3 ? 'chase' : 'wary';
  if (n.type === 'orso') return dist < 4.5 && !n.calm ? 'chase' : 'wary'; // incontro ravvicinato: carica
  return 'wary';
}
// ---------- i tuoi animali non restano indietro ----------
const STUCK_T = 5, LOST_D = 60; // secondi passati a sbattere contro un ostacolo senza raggiungerti; metri oltre i quali ti ha perso
// un posto accanto al personaggio, dalla sua stessa parte di muri e recinzioni: si allarga da lui casella per casella
export function besideSpot(n, api) {
  const { st, mods } = api, sx = Math.floor(st.x), sy = Math.floor(st.y), min = st.drive ? 4 : st.boat ? 3 : 1, R = min + 5; // se guidi, fuori dalla sagoma del mezzo
  const bx = st.x - Math.cos(st.dir) * (min + .5), by = st.y - Math.sin(st.dir) * (min + .5); // meglio alle spalle: non ti taglia la strada
  const q = [[sx, sy]], seen = new Set([sx + ',' + sy]); let best = null, bd = 1e9;
  for (const [x, y] of q) {
    const cx = x + .5, cy = y + .5, d = Math.hypot(cx - bx, cy - by);
    if (d < bd && Math.hypot(cx - st.x, cy - st.y) >= min && !collideN(n, cx, cy, mods) && (n.type !== 'cavallo' || api.horseFits(cx, cy)) && !npcs.some(m => m !== n && m.hp > 0 && Math.hypot(m.x - cx, m.y - cy) < .8)) { bd = d; best = [cx, cy]; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + a, ny = y + b, k = nx + ',' + ny;
      if (seen.has(k) || Math.hypot(nx - sx, ny - sy) > R || !free(nx, ny, false, mods, true, true)) continue;
      seen.add(k); q.push([nx, ny]);
    }
  }
  return best;
}
// dove può passare un tuo animale (guada e nuota, non apre le porte)
export const petFree = (tx, ty, mods) => free(tx, ty, false, mods, true, true);
function rejoin(n, api) { // riappare di fianco a te; se lì non c'è posto riprova più tardi
  n.stuckT = 0;
  const sp = besideSpot(n, api); if (!sp) return false;
  [n.x, n.y] = sp; n.dir = api.st.dir; n.moving = false; return true;
}
// da chiamare dopo ogni passo verso di te. Il conto si azzera solo quando ti raggiunge: così vale anche per chi
// scivola avanti e indietro lungo un muro, o gira in un cortile chiuso, senza mai arrivare
function unstick(n, dt, api) {
  if (n.bump) n.stuckT = (n.stuckT || 0) + dt;
  if (n.stuckT > STUCK_T && rejoin(n, api)) api.onRejoin?.(n);
}
function sciaStep(n, dt, api, dist, d) { // in fila sparsa dietro di te. n.scia: [di lato, più indietro]
  if (dist > LOST_D && rejoin(n, api)) return;
  const { st, mods } = api, c = Math.cos(st.dir), s = Math.sin(st.dir), b = 1.7 + n.scia[1], x = st.x - c * b - s * n.scia[0], y = st.y - s * b + c * n.scia[0];
  if (dist > 3.4 + n.scia[1]) { move(n, x, y, dist > 9 ? 7 : dist > 5.5 ? 5 : 3.9, dt, mods); unstick(n, dt, api); } else { n.moving = false; n.stuckT = 0; }
}
function followStep(n, dt, api, dist, d) {
  const { st, mods } = api;
  if (n.scia) return sciaStep(n, dt, api, dist, d); // la tua famiglia: entra anche nelle case
  if (api.playerInside?.()) { n.moving = false; n.stuckT = 0; return; } // ti aspetta fuori
  if (dist > LOST_D && rejoin(n, api)) return;
  const back = st.drive ? 4.5 : st.boat ? 3.6 : 2; // dietro al mezzo, non sotto
  if (dist > back + 1) { move(n, st.x - Math.cos(st.dir) * back, st.y - Math.sin(st.dir) * back, dist > 8 ? d.run * .6 : d.speed * 1.8, dt, mods); unstick(n, dt, api); }
  else { n.moving = false; n.stuckT = 0; }
}
// papere e cigni: si spostano, si fermano un po', ripartono. Il secondo cigno della coppia nuota sempre accanto al primo
function acquaStep(n, dt, api, d) {
  const lead = n.type === 'cigno' && npcs.find(m => m.group === n.group && m.hp > 0);
  if (lead && lead !== n) {
    const q = lead.dir + 1.9, x = lead.x + Math.cos(q) * 2.1, y = lead.y + Math.sin(q) * 2.1, r = Math.hypot(x - n.x, y - n.y);
    if (r > 1) move(n, x, y, r > 4 ? d.speed * 1.8 : d.speed * (.5 + r * .15), dt, api.mods); else { n.moving = false; n.dir += Math.atan2(Math.sin(lead.dir - n.dir), Math.cos(lead.dir - n.dir)) * Math.min(1, dt * 1.5); }
    return;
  }
  if (n.sosta > 0) { n.sosta -= dt; n.moving = false; return; }
  n.t -= dt;
  if (!n.meta || n.t <= 0 || Math.hypot(n.meta[0] - n.x, n.meta[1] - n.y) < 1) {
    const prima = !n.meta; n.meta = api.lagoMeta(n); n.t = 14;
    if (!prima) { n.sosta = (api.night ? 14 : 1) + Math.random() * (api.night ? 30 : n.type === 'cigno' ? 4 : 7); n.moving = false; return; }
  }
  move(n, n.meta[0], n.meta[1], d.speed * (n.type === 'cigno' ? .6 : .7), dt, api.mods);
}
// in fila indiana: la prima dietro a te, ognuna dietro alla precedente
function filaStep(n, dt, api, dist, d) {
  const { st, mods } = api;
  if (api.playerInside?.()) { n.moving = false; n.stuckT = 0; return; } // ti aspettano fuori
  if (dist > LOST_D && rejoin(n, api)) return;
  const F = npcs.filter(m => m.fila && m.hp > 0), i = F.indexOf(n), p = i > 0 ? F[i - 1] : st, gap = i > 0 ? .85 : st.drive ? 4.5 : st.boat ? 3 : st.horse ? 2.2 : 1.4, r = Math.hypot(p.x - n.x, p.y - n.y);
  if (r > gap) { move(n, p.x, p.y, Math.min(7, Math.max(d.speed, (r - gap) * 3)), dt, mods); unstick(n, dt, { ...api, onRejoin: null }); }
  else { n.moving = false; n.stuckT = 0; }
}
function freedStep(n, dt, api, d) {
  const { mods } = api;
  if (tileAt(Math.floor(n.x), Math.floor(n.y), mods).o === O.USCITA) { n.route = null; api.goOutside?.(n); } // sulla soglia: è fuori
  if (!buildingAt(Math.floor(n.x), Math.floor(n.y), mods) && !n.route?.length) { // è fuori: d'ora in poi è un animale libero
    api.onFreedOut?.(n); n.freed = false; n.chiuso = false; n.home = null; n.bldKey = null; n.state = 'leave'; n.calm = 20; return; }
  if (!n.route?.length) { // cerca la strada verso una porta aperta; se è tutto chiuso aspetta e riprova
    if ((n.routeT = (n.routeT || 0) - dt) > 0) { n.moving = false; return; }
    n.routeT = 2; n.route = api.exitRoute?.(n) || null; n.stuckT = 0;
    if (!n.route) { n.moving = false; return; }
  }
  // la strada è già stata scelta libera (porte aperte, sopra o sotto i mobili): la segue senza impuntarsi sugli spigoli
  const [wx, wy] = n.route[0], dd = Math.hypot(wx - n.x, wy - n.y);
  if (dd < 0.2) { n.route.shift(); return; }
  const sp = Math.min(dd, d.speed * 1.1 * dt); n.dir = Math.atan2(wy - n.y, wx - n.x); n.x += Math.cos(n.dir) * sp; n.y += Math.sin(n.dir) * sp; n.moving = true; n.speedNow = d.speed * 1.1;
}
const pal = m => m.pass || m.person?.kind === 'militare' || m.sbandato || m.follow || m.tied || m.tame || m.freed || m.hname || NPC_DEF[m.type].dom || m.type === 'cavallo' || m.type === 'gatto' && m.state !== 'chase' || PIANI.has(m.state); // né chi si è arreso, tratta o se ne va
// di guardia: gira attorno al suo posto. Avverte di chiunque arrivi entro 26 m; affronta solo chi è pericoloso, senza allontanarsi
const GIRO = 7, SENTE = 26, INSEGUE = 14;
function guardStep(n, dt, api, G, dist) {
  const { mods } = api, d = NPC_DEF[n.type], dG = m => Math.hypot(m.x - G.x, m.y - G.y), dN = m => Math.hypot(m.x - n.x, m.y - n.y); n.moving = false; n.tied = true; n.foe = 0;
  if (dist > 110) return; // sei lontano: resta lì
  n.cd = Math.max(0, n.cd - dt); const cattivo = m => m.type !== 'agente' && (m.state === 'chase' || m.hostile || m.type !== 'civile');
  const L = npcs.filter(m => m !== n && m.hp > 0 && m.state !== 'friend' && m.state !== 'flee' && !pal(m) && !m.chiuso && !isPocket(m.x) && dG(m) < (cattivo(m) ? SENTE : 12)).sort((a, b) => dN(a) - dN(b));
  const via = L.find(m => m.group !== n.warned); if (via) { n.warned = via.group; api.onGuardia?.(n, via); }
  const foe = n.hp > n.max * .25 && L.find(m => cattivo(m) && m.state !== 'flee' && dG(m) < INSEGUE);
  if (foe) {
    n.foe = foe.id; foe.lx = n.x; foe.ly = n.y; move(n, foe.x, foe.y, d.run, dt, mods);
    if (dN(foe) < 1.1 && n.cd <= 0) { n.cd = 1.1; n.swingT = performance.now(); api.friendBite(n, foe, d.dmg[0] + Math.random() * (d.dmg[1] - d.dmg[0]) + 4); }
    return;
  }
  if (L[0]) { n.dir = Math.atan2(L[0].y - n.y, L[0].x - n.x); if (dG(n) < GIRO + 2) return; } // fermo, lo punta
  const g = n.giro ||= { t: 0 };
  if (dG(n) > GIRO + 1) { move(n, G.x, G.y, d.speed * 1.6, dt, mods); if ((g.fuori = (g.fuori || 0) + dt) > 12) { n.x = G.x; n.y = G.y; g.fuori = 0; } g.x = null; return; } // torna al posto, comunque
  g.fuori = 0;
  if (g.x == null) { if ((g.t -= dt) > 0) return; const a = Math.random() * 6.283, r = Math.random() * GIRO; g.x = G.x + Math.cos(a) * r; g.y = G.y + Math.sin(a) * r; g.t = 8; }
  move(n, g.x, g.y, d.speed * .6, dt, mods);
  if (n.bump || !n.moving || (g.t -= dt) <= 0) { g.x = null; g.t = 3 + Math.random() * 9; } // si ferma ad ascoltare
}
function friendStep(n, dt, api, dist) {
  const { st, mods } = api, d = NPC_DEF[n.type];
  // cerca un nemico vicino. Non sono nemici il tuo cavallo, gli animali che hai addomesticato o liberato,
  // né gli animali da cortile e da stalla: il cane li conosce e li lascia stare (e non ringhia contro di loro).
  // Agli sconosciuti che non ti hanno fatto niente ringhia da lontano, ma non li morde
  const foe = npcs.filter(m => m !== n && m.hp > 0 && m.state !== 'friend' && m.type !== 'agente' && !pal(m) && !pacifico(m) && (m.state === 'chase' || Math.hypot(m.x - st.x, m.y - st.y) < 5))
    .sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[0];
  if (n.heel) n.heel = Math.max(0, n.heel - dt); // richiamato: per qualche secondo ti sta accanto e lascia perdere i nemici
  const near = npcs.find(m => m !== n && m.hp > 0 && m.state !== 'friend' && !pal(m) && Math.hypot(m.x - st.x, m.y - st.y) < 22);
  if (near && near.group !== n.warned) { n.warned = near.group; api.onFriendWarn?.(n, near); }
  n.foe = foe && !n.heel ? foe.id : 0;
  if (foe && !n.heel && dist <= LOST_D && Math.hypot(foe.x - n.x, foe.y - n.y) < 12 && n.hp > n.max * 0.25) {
    move(n, foe.x, foe.y, d.run, dt, mods);
    if (dist > 2.2) unstick(n, dt, api); else n.stuckT = 0; // un nemico dietro un muro non lo tiene inchiodato lì
    if (Math.hypot(foe.x - n.x, foe.y - n.y) < 1.1 && n.cd <= 0) { n.cd = 1.1; n.swingT = performance.now(); api.friendBite(n, foe, d.dmg[0] + Math.random() * (d.dmg[1] - d.dmg[0]) + 4); }
    return;
  }
  if (dist > LOST_D) { if (!rejoin(n, api)) { n.x = st.x; n.y = st.y; } return; } // ti ritrova sempre
  const back = st.drive ? 4.5 : st.boat ? 3 : 1.2; // dietro al mezzo, non sotto
  if (dist > back + 1) { move(n, st.x - Math.cos(st.dir) * back, st.y - Math.sin(st.dir) * back, dist > 6 ? d.run : d.speed * 1.6, dt, mods); unstick(n, dt, api); }
  else { n.moving = false; n.stuckT = 0; }
}

export function drawNpcs(c, ox, oy, s, st, mods, inB, list) { // list: solo questi (chi si vede nel binocolo)
  for (const n of list || npcs) { if (n.stiva) continue; // nella stiva dell'aereo
    const x = n.x * s - ox, y = n.y * s - oy;
    if (x < -40 || y < -40 || x > c.canvas.width + 40 || y > c.canvas.height + 40) continue;
    const b = buildingAt(Math.floor(n.x), Math.floor(n.y), mods);
    if (b && (!inB || b.x0 !== inB.x0 || b.y0 !== inB.y0)) continue; // dentro un altro edificio: nascosto dal tetto
    n.walk = (n.walk || 0) + (n.moving ? 0.03 : 0);
    const swing = n.swingT && performance.now() - n.swingT < 250 ? 1 - (performance.now() - n.swingT) / 250 : 0;
    if (NPC_DEF[n.type].animal) { n.walk += n.moving ? 0.05 * (n.speedNow || 3) / 3 : 0; drawAnimal(c, x, y, s, n, swing); }
    else { n.look = n.look || npcLook(n.type, n.id, n.corps, n.person, n.fascia); drawCharacter(c, x, y, n.alt ? s * n.alt : n.person?.child ? s * .7 : s, n.dir, n.look, { walk: n.walk, moving: n.moving, swing }); }
    if (n.ferito) { c.font = '700 13px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText('ferito', x, y - s * .75); c.fillStyle = '#e8a08a'; c.fillText('ferito', x, y - s * .75); }
    if (n.state === 'friend') { c.strokeStyle = 'rgba(143,179,106,.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, s * .55, s * .4, 0, 0, 6.283); c.stroke(); }
    if (n.state === 'allerta' || n.state === 'wary' && NPC_DEF[n.type].animal) { c.fillStyle = '#e8d27a'; c.font = '800 16px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText('?', x, y - s * .7); }
    if (n.state === 'chase') { c.fillStyle = n.type === 'agente' ? '#e8d27a' : '#d04a3a'; c.font = '800 18px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.fillText('!', x, y - s * .7); }
    const lab = { resa: ['si arrende', '#e8e2d6'], tratta: ['vuole parlare', '#e8d27a'], arretra: ['indietreggia', '#e8d27a'], via: [n.passo ? 'se ne va' : 'scappa', '#8fb36a'] }[n.state];
    if (n.state === 'resa') { c.fillStyle = '#d9a98a'; for (const sd of [-1, 1]) { const a = n.dir + sd * .75; c.beginPath(); c.arc(x + Math.cos(a) * s * .5, y + Math.sin(a) * s * .5, Math.max(2, s * .1), 0, 6.283); c.fill(); } } // le mani alzate
    if (lab) { c.font = '700 13px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(lab[0], x, y - s * .75); c.fillStyle = lab[1]; c.fillText(lab[0], x, y - s * .75); }
    if (n.hp < n.max) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - 12, y + s * .55, 24, 4); c.fillStyle = '#c9524a'; c.fillRect(x - 12, y + s * .55, 24 * n.hp / n.max, 4); }
  }
}
// animali visti dall'alto
const COATS = { cane: [['#8a6a45', '#5e4630'], ['#2a2522', '#4a403a'], ['#c9b38a', '#8f7b58'], ['#6e4a2e', '#c9b38a'], ['#9a8f84', '#4a4440']],
  branco: [['#5e5246', '#3a332c'], ['#3a332c', '#6a5c4c'], ['#7a6650', '#4a3c2e']], lupo: [['#857f74', '#4f4b44']], orso: [['#3d2a1c', '#24180f']] };
function drawAnimal(c, x, y, s, n, swing) {
  if (NPC_DEF[n.type].acqua) return drawLago(c, x, y, s, n, tileAt(Math.floor(n.x), Math.floor(n.y)).g === G.WATER);
  if (NPC_DEF[n.type].wild) return drawSelvatico(c, x, y, s, n);
  if (DOM_DRAW[n.type]) return drawDomestic(c, x, y, s, n, swing);
  const t = n.type, d = NPC_DEF[t], u = s * d.size, cs = COATS[t][Math.floor(n.coat * COATS[t].length)], [col, dark] = cs;
  const bear = t === 'orso', wolf = t === 'lupo', ph = n.walk * 6, lw = n.moving ? Math.sin(ph) : 0;
  c.save(); c.translate(x, y); c.rotate(n.dir + (swing ? Math.sin(swing * 3) * 0.15 : 0));
  // ombra
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(u * .04, u * .06, u * .55, u * (bear ? .38 : .24), 0, 0, 6.283); c.fill();
  // zampe
  c.fillStyle = dark;
  const L = (lx, ly, ph2) => { c.beginPath(); c.ellipse(lx + ph2 * u * .1, ly, u * (bear ? .12 : .08), u * (bear ? .09 : .055), 0, 0, 6.283); c.fill(); };
  const bw = bear ? .3 : .16;
  L(u * .26, -u * bw, lw); L(u * .26, u * bw, -lw); L(-u * .26, -u * bw, -lw); L(-u * .26, u * bw, lw);
  // coda
  c.strokeStyle = wolf ? col : dark; c.lineCap = 'round';
  if (!bear) { const wag = Math.sin(performance.now() / (n.state === 'friend' ? 90 : 260) + n.id) * (n.state === 'friend' ? .5 : .2);
    c.lineWidth = u * (wolf ? .14 : t === 'branco' ? .08 : .07); c.beginPath(); c.moveTo(-u * .4, 0); c.quadraticCurveTo(-u * .58, wag * u * .3, -u * (wolf ? .7 : .66), wag * u * .5 + (n.state === 'chase' ? 0 : u * .05)); c.stroke(); }
  // corpo
  const g = c.createLinearGradient(0, -u * .3, 0, u * .3); g.addColorStop(0, dark); g.addColorStop(.5, col); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, u * (bear ? .5 : .44), u * (bear ? .36 : .19), 0, 0, 6.283); c.fill();
  if (wolf) { c.fillStyle = 'rgba(40,38,34,.45)'; c.beginPath(); c.ellipse(-u * .05, 0, u * .32, u * .06, 0, 0, 6.283); c.fill(); } // sella scura del lupo
  if (t === 'cane' && n.coat > .55) { c.fillStyle = cs[1]; c.beginPath(); c.ellipse(-u * .1, -u * .06, u * .13, u * .09, .4, 0, 6.283); c.fill(); } // pezzature
  if (bear) { c.fillStyle = shadeA(col, .85); c.beginPath(); c.ellipse(u * .12, 0, u * .2, u * .3, 0, 0, 6.283); c.fill(); } // gobba
  // testa
  const hx = u * (bear ? .5 : .46);
  c.fillStyle = col; c.beginPath(); c.ellipse(hx, 0, u * (bear ? .2 : .14), u * (bear ? .2 : .12), 0, 0, 6.283); c.fill();
  c.fillStyle = bear ? '#5a4030' : wolf ? '#a29b8e' : shadeA(col, 1.15); c.beginPath(); c.ellipse(hx + u * (bear ? .17 : .14), 0, u * (bear ? .09 : .085), u * (bear ? .08 : .055), 0, 0, 6.283); c.fill(); // muso
  c.fillStyle = '#111'; c.beginPath(); c.arc(hx + u * (bear ? .25 : .21), 0, u * .03, 0, 6.283); c.fill(); // naso
  // orecchie
  c.fillStyle = dark;
  if (bear) { c.beginPath(); c.arc(hx - u * .06, -u * .16, u * .06, 0, 6.283); c.arc(hx - u * .06, u * .16, u * .06, 0, 6.283); c.fill(); }
  else for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx - u * .06, sd * u * .06); c.lineTo(hx - u * (wolf ? .14 : .1), sd * u * (wolf ? .17 : .15)); c.lineTo(hx + u * .02, sd * u * .1); c.fill(); }
  // occhi che brillano al buio quando ti puntano
  if (n.state === 'chase' || n.state === 'wary') { c.fillStyle = 'rgba(255,220,120,.9)'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(hx + u * .07, sd * u * .055, u * .022, 0, 6.283); c.fill(); } }
  if (n.state === 'friend') { c.fillStyle = '#b33'; c.fillRect(hx - u * .13, -u * .12, u * .035, u * .24); } // collare
  c.restore();
}
const DOM_DRAW = { gatto: 1, gallina: 1, capra: 1, maiale: 1, mucca: 1, cavallo: 1 };
export const DCOAT = { gatto: [['#d08a3c', '#8a5a26'], ['#2a2626', '#111'], ['#9a9590', '#5a5550'], ['#e8e2d6', '#b8a890']], gallina: [['#b5652c', '#7a3f1c'], ['#ece6da', '#bdb4a4'], ['#3a3330', '#1e1a18']],
  capra: [['#e6e0d2', '#a8a090'], ['#6e5440', '#3a2c20'], ['#b89a70', '#7a6040']], maiale: [['#e8b4a8', '#c48a80'], ['#d9a292', '#a87266']], mucca: [['#f0ece4', '#2a2624'], ['#8a5a3a', '#e8e2d8'], ['#3a2a20', '#f0ece4']],
  cavallo: [['#6a4026', '#2a1a10'], ['#2a2220', '#111'], ['#c9b08a', '#7a6040'], ['#9a9894', '#4a4846']] };
export function drawMount(c, x, y, s, dir, coat, moving, walk) { drawDomestic(c, x, y, s, { type: 'cavallo', dir, coat, moving, walk, id: 1 }, 0); }
export function drawDomestic(c, x, y, s, n, swing) {
  const t = n.type, d = NPC_DEF[t], u = s * d.size, [col, dark] = DCOAT[t][Math.floor(n.coat * DCOAT[t].length)];
  const lw = n.moving ? Math.sin(n.walk * 6) : 0;
  c.save(); c.translate(x, y); c.rotate(n.dir + (swing ? Math.sin(swing * 3) * 0.15 : 0)); c.lineCap = 'round';
  const E = (ex, ey, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(ex, ey, rx, ry, rot, 0, 6.283); c.fill(); };
  E(u * .04, u * .06, u * .55, u * .3, 'rgba(0,0,0,.26)');
  if (t === 'gallina') {
    E(-u * .1, 0, u * .4, u * .3, dark); E(0, 0, u * .36, u * .28, col);
    E(-u * .42, 0, u * .14, u * .2, dark);
    E(u * .32, 0, u * .16, u * .14, col); E(u * .47, 0, u * .07, u * .04, '#e2a82c');
    E(u * .3, 0, u * .08, u * .035, '#c8312a');
    c.restore(); return;
  }
  const big = t === 'mucca' || t === 'cavallo';
  const leg = big ? .09 : t === 'maiale' ? .08 : .06, bw = t === 'mucca' ? .24 : t === 'cavallo' ? .17 : t === 'maiale' ? .22 : .14;
  const legc = t === 'cavallo' ? '#1a120c' : t === 'mucca' ? '#3a332e' : dark;
  for (const [lx, ly, p] of [[.3, -bw, lw], [.3, bw, -lw], [-.3, -bw, -lw], [-.3, bw, lw]]) E(u * lx + p * u * .1, u * ly, u * leg, u * leg * .7, legc);
  c.strokeStyle = dark;
  if (t === 'gatto') { const wag = Math.sin(performance.now() / 400 + n.id) * .5; c.lineWidth = u * .08; c.beginPath(); c.moveTo(-u * .34, 0); c.quadraticCurveTo(-u * .62, wag * u * .4, -u * .76, wag * u * .2 - u * .1); c.stroke(); }
  if (t === 'cavallo') { c.lineWidth = u * .12; c.beginPath(); c.moveTo(-u * .48, 0); c.quadraticCurveTo(-u * .62, Math.sin(performance.now() / 500 + n.id) * u * .08, -u * .78, 0); c.stroke(); }
  if (t === 'mucca') { c.lineWidth = u * .03; c.beginPath(); c.moveTo(-u * .5, 0); c.lineTo(-u * .7, u * .05); c.stroke(); E(-u * .71, u * .05, u * .04, u * .03, dark); }
  if (t === 'maiale') { c.lineWidth = u * .03; c.beginPath(); c.arc(-u * .5, 0, u * .05, 0, 5); c.stroke(); }
  if (t === 'capra') E(-u * .4, 0, u * .06, u * .04, dark);
  const bl = t === 'mucca' ? .52 : t === 'cavallo' ? .5 : t === 'maiale' ? .45 : t === 'gatto' ? .34 : .4, bwid = t === 'mucca' ? .3 : t === 'cavallo' ? .2 : t === 'maiale' ? .28 : t === 'gatto' ? .14 : .18;
  const g = c.createLinearGradient(0, -u * bwid, 0, u * bwid); g.addColorStop(0, t === 'mucca' ? col : dark); g.addColorStop(.5, col); g.addColorStop(1, t === 'mucca' ? col : dark);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, u * bl, u * bwid, 0, 0, 6.283); c.fill();
  if (t === 'mucca') { let k = n.id * 977 + 1; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; c.save(); c.beginPath(); c.ellipse(0, 0, u * bl, u * bwid, 0, 0, 6.283); c.clip(); for (let i = 0; i < 4; i++) E((R() - .5) * u * .8, (R() - .5) * u * .4, u * (.1 + R() * .1), u * (.07 + R() * .08), dark, R() * 3); c.restore(); }
  if (t === 'cavallo') { c.strokeStyle = '#1a120c'; c.lineWidth = u * .08; c.beginPath(); c.moveTo(u * .05, 0); c.lineTo(u * .55, 0); c.stroke(); }
  if (t === 'gatto' && n.coat < .25) { c.strokeStyle = dark; c.lineWidth = u * .03; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * u * .09, -u * .13); c.lineTo(i * u * .09 + u * .02, u * .13); c.stroke(); } }
  if (n.load) { // il carico legato sulla schiena del cavallo da trasporto: coperta, fagotti, corde. Più è carico, più è largo
    const w = .2 + .12 * n.load, h = .15 + .08 * n.load;
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.roundRect(-u * (.08 + w), -u * .17, u * w * 2, u * .34, u * .05); c.fill();
    for (const sd of [-1, 1]) E(-u * .08, sd * u * h * .75, u * w * .85, u * .08, '#57523c');
    E(-u * .08, 0, u * w * .95, u * .12, '#6e6a4e');
    c.strokeStyle = '#c8a86a'; c.lineWidth = u * .02; for (const lx of [-.5, .5]) { c.beginPath(); c.moveTo(u * (w * lx - .08), -u * (h * .75 + .07)); c.lineTo(u * (w * lx - .08), u * (h * .75 + .07)); c.stroke(); }
  }
  if (n.giu > 0 && t === 'cavallo') { // a testa bassa: il collo si accorcia e il muso va da un ciuffo all'altro; nell'acqua fa i cerchi
    const T = performance.now(), k = n.giu; if (n.beve) for (let i = 0; i < 2; i++) { const q = (T / 1400 + i / 2) % 1; c.strokeStyle = `rgba(205,228,240,${(1 - q) * .7 * k})`; c.lineWidth = u * .025; c.beginPath(); c.arc(u * .72, 0, u * (.08 + q * .26), 0, 6.283); c.stroke(); }
    c.translate(u * .4, 0); c.rotate((n.beve ? .04 : .3) * Math.sin(T / 520 + n.id) * k); c.scale(1 - .3 * k, 1 - .1 * k); c.translate(-u * .4 + Math.sin(T / 130) * u * .012 * k, 0);
  }
  const hx = u * (t === 'cavallo' ? .62 : t === 'mucca' ? .58 : t === 'maiale' ? .5 : t === 'gatto' ? .38 : .46);
  const hr = t === 'cavallo' ? [.2, .1] : t === 'mucca' ? [.16, .14] : t === 'maiale' ? [.15, .16] : t === 'gatto' ? [.12, .12] : [.13, .1];
  E(hx, 0, u * hr[0], u * hr[1], col);
  if (t === 'maiale') { E(hx + u * .14, 0, u * .06, u * .08, '#d48a88'); E(hx + u * .17, -u * .025, u * .012, u * .012, '#5a2a2a'); E(hx + u * .17, u * .025, u * .012, u * .012, '#5a2a2a'); }
  if (t === 'mucca') { E(hx + u * .12, 0, u * .07, u * .1, '#d8a8a0'); c.strokeStyle = '#d8d0b8'; c.lineWidth = u * .035; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx - u * .06, sd * u * .1); c.quadraticCurveTo(hx - u * .02, sd * u * .24, hx + u * .06, sd * u * .24); c.stroke(); } }
  if (t === 'cavallo') E(hx + u * .16, 0, u * .07, u * .075, shadeA(col, .8));
  if (t === 'capra') { c.strokeStyle = '#7a7060'; c.lineWidth = u * .035; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx - u * .04, sd * u * .05); c.quadraticCurveTo(hx - u * .18, sd * u * .1, hx - u * .2, sd * u * .03); c.stroke(); } E(hx + u * .12, 0, u * .05, u * .03, '#d8d0c0'); }
  c.fillStyle = t === 'maiale' ? '#d48a88' : dark;
  for (const sd of [-1, 1]) { c.beginPath(); if (t === 'gatto') { c.moveTo(hx - u * .04, sd * u * .05); c.lineTo(hx - u * .02, sd * u * .16); c.lineTo(hx + u * .05, sd * u * .07); } else c.ellipse(hx - u * .06, sd * u * (hr[1] + .03), u * .05, u * .03, sd * .6, 0, 6.283); c.fill(); }
  if (n.tame) { c.fillStyle = '#b33'; c.fillRect(hx - u * .1, -u * hr[1] * .9, u * .03, u * hr[1] * 1.8); }
  c.restore();
}
function shadeA(hex, k) { const v = parseInt(hex.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(x * k))); return `rgb(${f(v >> 16)},${f((v >> 8) & 255)},${f(v & 255)})`; }
export function clearNpcs() { npcs.length = 0; }
// ritratto per il pannello di combattimento
export function drawNpcPortrait(c, n, x, y, s, swing = 0) {
  const fake = { ...n, x: 0, y: 0, dir: Math.PI / 2, moving: false };
  if (NPC_DEF[n.type].animal) drawAnimal(c, x, y, s, fake, swing);
  else drawCharacter(c, x, y, s, Math.PI / 2, n.look || (n.look = npcLook(n.type, n.id, n.corps, n.person, n.fascia)), { swing });
}
export { G };

// Disegno della schermata di gioco dall'alto.
import { drawTenda, drawCamion } from './centro.js';
import { G, O, L, getLot, STRUCT_IDS, blocks } from './local.js';
import { TRAPS, drawTrap } from './trappole.js';
import { drawEnergy } from './energia.js';
import { drawCharacter } from './character.js';
import { drawBarricata } from './barricate.js';
import { drawArredi, drawIngresso, isArredo } from './arredi.js';
import { drawHangar } from './volo.js';
import { drawBuildingTop, drawRealSign, drawCanopy, shade } from './buildings.js';
import { drawAia, drawStalla } from './stalla.js';
// colore dei muri secondo l'edificio
const WALLC = { capannone: '#8c8f92', fienile: '#7a6248', cascina: '#a08a6a', chiesa: '#c8bca6', ospedale: '#c9c5bc', condominio: '#a39b8e', supermercato: '#9a9c9a', carabinieri: '#a8977c', pompieri: '#9c8f84', municipio: '#b5a88e', casa_tua: '#a8957a' };
import { realRoadsIn, realWaterIn, realMoliIn, roadHasWalk } from './real.js';
import { drawMoli } from './moli.js';
import { hash, hexCenter, hexCorners, SUB, TILE, pixToHex } from './world.js';
import { VEH as VEHD } from './vehicles.js';
import { drawMount } from './npc.js';
import { drawBoat, drawSagoma } from './barche.js';
import { grande, drawTronco } from './casetta.js';
import { drawBargeObj } from './barcone.js';
import { drawGrammofono, rifatta, suRecinto, suIsola, centro } from './isola.js';
import { SPECIALI, TESORO, restaurato, drawRovine, drawSpeciale, drawPavimento, drawArredoCastello } from './castello.js';
import { innevato, drawAbeteInnevato, drawNeveChioma, drawNeveTerra } from './neve.js';

const GROUND = {
  [G.GRASS]: ['#59633a', '#636d40', '#4f5934'], [G.FIELD]: ['#7a6a48', '#6f5f40', '#84734f'], [G.ROAD]: ['#3e3f41', '#434446', '#3a3b3d'],
  [G.WALK]: ['#8a8781', '#827f79', '#918e88'], [G.WOOD]: ['#6e5038', '#77573d', '#684a33'], [G.TILES]: ['#a8a49a', '#9f9b91', '#b0aca2'],
  [G.CONC]: ['#76767a', '#6f6f73', '#7c7c80'], [G.WATER]: ['#27597a', '#2a5f81', '#245373'], [G.SNOW]: ['#d8dcdf', '#cfd4d8', '#e2e5e7'],
  [G.GRAVEL]: ['#8b8476', '#837c6e', '#958e80'], [G.MARSH]: ['#4a5a44', '#44543f', '#52624b'], [G.ASH]: ['#4b4a47', '#55534f', '#423f3c'],
  [G.SEA]: ['#1f3646', '#223a4b', '#1c3342'], [G.DIRT]: ['#6a5539', '#5f4c33', '#735e40'], [G.CARPET]: ['#6e3434', '#743838', '#683131'],
};
let T = 24, sprites = {};
const NAT = new Set([G.GRASS, G.FIELD, G.DIRT, G.MARSH, G.ASH, G.SNOW, G.GRAVEL]), DX4 = [0, 1, 0, -1], DY4 = [-1, 0, 1, 0];
// sfumatura del colore del vicino lungo un lato della casella (0 nord, 1 est, 2 sud, 3 ovest), con un margine irregolare
function edgeSprites(g, cols) {
  return [0, 1, 2, 3].map(d => [0, 1, 2].map(v => mk(T, (c, s) => {
    for (let i = 0; i < s; i++) {
      const depth = s * (.28 + .22 * Math.sin(i * .7 + v * 2.1 + g) * Math.sin(i * .23 + v));
      for (let j = 0; j < depth; j++) { const a = .62 * (1 - j / depth) ** 1.4; if (a < .03) break;
        c.fillStyle = cols[(i + j + v) % 3]; c.globalAlpha = a;
        const x = d === 1 ? s - 1 - j : d === 3 ? j : i, y = d === 0 ? j : d === 2 ? s - 1 - j : i; c.fillRect(x, y, 1, 1); }
    }
    c.globalAlpha = 1;
  })));
}

function mk(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; fn(c.getContext('2d'), size); return c; }

export function buildSprites(size) {
  T = size; sprites = {};
  for (const g of NAT) sprites['e' + g] = edgeSprites(g, GROUND[g]);
  for (const [g, cols] of Object.entries(GROUND)) {
    sprites['g' + g] = [0, 1, 2, 3].map(v => mk(T, (c, s) => {
      c.fillStyle = cols[0]; c.fillRect(0, 0, s, s);
      for (let k = 0; k < 14; k++) { const r = hash(+g, v, k); c.fillStyle = cols[1 + (k & 1)]; const w = 1 + (r * 4 | 0); c.fillRect((hash(k, v, +g) * s) | 0, (r * s) | 0, w, w); }
      if (+g === G.ROAD) { // crepe e rattoppi
        if (v === 1) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(s * .1, s * .3); c.lineTo(s * .35, s * .42); c.lineTo(s * .5, s * .38); c.lineTo(s * .8, s * .6); c.stroke(); }
        if (v === 2) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(s * .2, s * .25, s * .5, s * .4); }
        for (let k = 0; k < 10; k++) { c.fillStyle = k & 1 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.fillRect(hash(k, v, 71) * s, hash(v, k, 72) * s, 1, 1); }
      }
      if (+g === G.GRASS || +g === G.MARSH) { // fili d'erba
        for (let k = 0; k < 16; k++) { const bx = hash(k, v, 81) * s, by = hash(v, k, 82) * s; c.strokeStyle = k % 3 ? 'rgba(120,135,70,.45)' : 'rgba(30,40,20,.35)'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (hash(k, 3, v) - .5) * 3, by - s * .14); c.stroke(); }
      }
      if (+g === G.WALK) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 0, s, 1); c.fillRect(0, 0, 1, s); c.fillRect(s / 2, 0, 1, s); c.fillRect(0, s / 2, s, 1); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(1, 1, s - 2, 1); }
      if (+g === G.CONC) { c.fillStyle = 'rgba(0,0,0,.1)'; if (v & 1) c.fillRect(0, 0, s, 1); else c.fillRect(0, 0, 1, s); }
      if (+g === G.SNOW) { // dune di neve e cristalli
        c.strokeStyle = 'rgba(150,170,195,.35)'; c.beginPath(); const yy = s * (.25 + v * .15); c.moveTo(0, yy); c.quadraticCurveTo(s * .5, yy - s * .18, s, yy + s * .05); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(0, yy - 1); c.quadraticCurveTo(s * .5, yy - s * .18 - 1, s, yy + s * .05 - 1); c.stroke();
        for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(hash(k, v, 95) * s, hash(v, k, 96) * s, 1, 1); }
      }
      if (+g === G.GRAVEL) for (let k = 0; k < 18; k++) { c.fillStyle = k & 1 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.15)'; c.beginPath(); c.arc(hash(k, v, 91) * s, hash(v, k, 92) * s, 1 + hash(k, k, v), 0, 7); c.fill(); }
      if (+g === G.FIELD) { c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 2; y < s; y += 6) c.fillRect(0, y, s, 2); }
      if (+g === G.WOOD) { c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < s; y += s / 4) c.fillRect(0, y, s, 1); c.fillRect((v * 7) % s, 0, 1, s / 4); }
      if (+g === G.TILES) { c.strokeStyle = 'rgba(0,0,0,.15)'; c.strokeRect(.5, .5, s / 2, s / 2); c.strokeRect(s / 2 + .5, s / 2 + .5, s / 2, s / 2); }
      if (+g === G.WATER || +g === G.SEA) { c.strokeStyle = 'rgba(160,190,210,.18)'; c.beginPath(); c.moveTo(s * .2, s * (.3 + v * .1)); c.quadraticCurveTo(s * .4, s * .2, s * .6, s * (.3 + v * .1)); c.stroke(); }
    }));
  }
}


function drawObj(c, o, px, py, tx, ty, lot) {
  const s = T, h = hash(tx, ty, 4);
  switch (o) {
    case O.WALL: { // muro: intonaco sopra, spigoli scuri
      wallTile(c, px, py, s, tx, ty, lot);
      if (h < .2) { c.fillStyle = 'rgba(60,50,40,.18)'; c.fillRect(px + h * s * 3, py + s * .3, s * .25, s * .3); } break; }
    case O.WINDOW: {
      const hz = doorHoriz(tx, ty, lot), broken = lot.destr > 0.1 && h < .3 + lot.destr;
      wallTile(c, px, py, s, tx, ty, lot);
      const gx = hz ? px + s * .12 : px + s * .32, gy = hz ? py + s * .32 : py + s * .12, gw = hz ? s * .76 : s * .36, gh = hz ? s * .36 : s * .76;
      c.fillStyle = '#e8e4dc'; c.fillRect(gx - 1.5, gy - 1.5, gw + 3, gh + 3); // telaio
      if (broken) { c.fillStyle = '#1e2326'; c.fillRect(gx, gy, gw, gh); c.strokeStyle = 'rgba(170,200,215,.7)'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gw * .4, gy + gh * .6); c.lineTo(gx + gw * .2, gy + gh); c.moveTo(gx + gw, gy); c.lineTo(gx + gw * .6, gy + gh * .5); c.stroke(); }
      else { const gr = c.createLinearGradient(gx, gy, gx + gw, gy + gh); gr.addColorStop(0, '#9fb8c4'); gr.addColorStop(.5, '#5f7c8b'); gr.addColorStop(1, '#3d5563'); c.fillStyle = gr; c.fillRect(gx, gy, gw, gh);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(gx + (hz ? gw * .15 : 1), gy + (hz ? 1 : gh * .15), hz ? gw * .1 : gw - 2, hz ? gh - 2 : gh * .1); }
      c.fillStyle = '#e8e4dc'; if (hz) c.fillRect(gx + gw / 2 - .5, gy, 1, gh); else c.fillRect(gx, gy + gh / 2 - .5, gw, 1);
      break; }
    case O.DOOR: case O.DOOR_LOCKED: drawDoor(c, px, py, s, tx, ty, lot, 'closed', o === O.DOOR_LOCKED && doorKnown(tx, ty)); break;
    case O.DOOR_OPEN: drawDoor(c, px, py, s, tx, ty, lot, 'open'); break;
    case O.DOOR_BROKEN: drawDoor(c, px, py, s, tx, ty, lot, 'broken'); break;
    case O.TREE: case O.DEADTREE: {
      if (o === O.TREE && grande(tx, ty)) { drawTronco(c, px, py, s, tx, ty); break; } // la chioma la disegna il gioco, sopra a chi ci passa sotto
      const r = s * (0.7 + h * 0.35);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(px + s / 2 + 4, py + s / 2 + 5, r, 0, 7); c.fill();
      if (o === O.DEADTREE) { c.strokeStyle = '#2a221c'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = k * 1.3 + h * 6; c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.lineTo(px + s / 2 + Math.cos(a) * r, py + s / 2 + Math.sin(a) * r); c.stroke(); } c.lineWidth = 1; break; }
      drawTree(c, px + s / 2, py + s / 2, r, lot.alpine ? .8 + h * .2 : lot.elev > 700 && h > .45 ? .8 : h, tx, ty, innevato(lot));
      break;
    }
    case O.BUSH: { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(px + s * .6, py + s * .62, s * .42, s * .36, 0, 0, 7); c.fill();
      for (let k = 0; k < 5; k++) { const a = k * 1.26 + h * 6, d = s * .16; c.fillStyle = k & 1 ? '#3a4d2d' : '#435a33'; c.beginPath(); c.arc(px + s / 2 + Math.cos(a) * d, py + s / 2 + Math.sin(a) * d, s * .24, 0, 7); c.fill(); }
      c.fillStyle = '#56703f'; c.beginPath(); c.arc(px + s * .42, py + s * .4, s * .16, 0, 7); c.fill();
      if (innevato(lot)) drawNeveChioma(c, px + s / 2, py + s / 2, s * .38, tx, ty); break; }
    case O.HEDGE: c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px + s * .2, py + s * .25, s, s - 2);
      c.fillStyle = '#30432a'; c.fillRect(px, py + 1, s, s - 2);
      for (let k = 0; k < 4; k++) { c.fillStyle = k & 1 ? '#3b5331' : '#46603a'; c.beginPath(); c.arc(px + s * (.2 + k * .22), py + s * (.42 + hash(tx, ty, k) * .16), s * .22, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(160,180,110,.25)'; c.fillRect(px + s * .2, py + s * .25, s * .3, s * .1); break;
    case O.ROCK: c.fillStyle = '#6c6a66'; c.beginPath(); c.ellipse(px + s / 2, py + s / 2, s * .42, s * .34, h, 0, 7); c.fill(); c.fillStyle = '#85827d'; c.beginPath(); c.ellipse(px + s * .42, py + s * .42, s * .2, s * .14, h, 0, 7); c.fill(); break;
    case O.RUBBLE: for (let k = 0; k < 6; k++) { c.fillStyle = k & 1 ? '#6b625a' : '#837a70'; const a = hash(tx, ty, k); c.fillRect(px + a * s * .7, py + hash(ty, tx, k) * s * .7, s * .3, s * .25); } break;
    case O.STUMP: c.fillStyle = '#5a4330'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .25, 0, 7); c.fill(); c.strokeStyle = '#3a2a1e'; c.stroke(); break;
    case O.FENCE: if (suRecinto(tx, ty)) break; c.fillStyle = '#5c544c'; c.fillRect(px, py + s / 2 - 1, s, 3); break;
    case O.PUMP: c.fillStyle = '#a23b2e'; c.fillRect(px + 3, py + 2, s - 6, s - 4); c.fillStyle = '#ddd'; c.fillRect(px + 6, py + 5, s - 12, 5); break;
    case O.TROUGH: c.fillStyle = '#6f7378'; c.fillRect(px + 1, py + s * .2, s - 2, s * .6); c.fillStyle = '#3d6f8f'; c.fillRect(px + 3, py + s * .28, s - 6, s * .44); c.fillStyle = 'rgba(200,225,240,.35)'; c.fillRect(px + 4, py + s * .32, s * .35, s * .08); break;
    case O.HAY: c.fillStyle = '#b8984f'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .46, 0, 7); c.fill(); c.strokeStyle = '#8f7337'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .25, 0, 7); c.stroke(); break;
    case O.REED: c.strokeStyle = '#7c7a4c'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(px + 3 + k * 4, py + s); c.lineTo(px + 1 + k * 4 + h * 4, py + 2); c.stroke(); } break;
    case O.BAG: c.fillStyle = '#6b5a3e'; c.beginPath(); c.ellipse(px + s / 2, py + s * .55, s * .36, s * .3, 0, 0, 7); c.fill(); c.fillStyle = '#4b3f2b'; c.fillRect(px + s * .42, py + s * .18, s * .16, s * .16); break;
    case O.TENDONE: break; // intere, dopo gli oggetti: drawTenda
    case O.SACCHI: drawStruct(c, 'sacchi', px, py, s); break;
    case O.CAR: break; // disegnate a parte
    default: drawFurniture(c, o, px, py, s, tx, ty);
  }
}

// muro continuo: bordo scuro solo dove il muro finisce
const WALLISH = new Set([1, 2, 3, 17, 18, 19]);
function wallTile(c, px, py, s, tx, ty, lot) {
  const at = (x, y) => { const lx = x - lot.lx * L, ly = y - lot.ly * L; return lx < 0 || ly < 0 || lx >= L || ly >= L ? 1 : lot.o[ly * L + lx]; };
  c.fillStyle = WALLC[lot.kind] || '#8a8073'; c.fillRect(px, py, s, s);
  const e = Math.max(1.5, s * .08);
  c.fillStyle = '#2e2924';
  if (!WALLISH.has(at(tx, ty - 1))) c.fillRect(px, py, s, e); if (!WALLISH.has(at(tx, ty + 1))) c.fillRect(px, py + s - e, s, e);
  if (!WALLISH.has(at(tx - 1, ty))) c.fillRect(px, py, e, s); if (!WALLISH.has(at(tx + 1, ty))) c.fillRect(px + s - e, py, e, s);
}
function box(c, px, py, s, col, inset = 2, top) { c.fillStyle = col; c.fillRect(px + inset, py + inset, s - inset * 2, s - inset * 2); if (top) { c.fillStyle = top; c.fillRect(px + inset + 2, py + inset + 2, s - inset * 2 - 4, (s - inset * 2) / 3); } }
let doorKnown = () => false;
export const setDoorKnown = f => { doorKnown = f; };
let barrOf = () => null; // la barricata su una casella (game.js)
let shutOf = () => false; // l'ingresso di questo interno è chiuso con il chiavistello (game.js)
let stallaOf = () => null; export const setStallaLookup = f => { stallaOf = f; }; // edificio -> { nome, teste } se è una stalla di cavalli
export const setShutLookup = f => { shutOf = f; };
export const setBarrLookup = f => { barrOf = f; };
// orientamento della porta: muri a destra/sinistra => porta orizzontale
function doorHoriz(tx, ty, lot) {
  const L0 = lot.lx * 30, T0 = lot.ly * 30, get = (x, y) => { const lx = x - L0, ly = y - T0; return lx < 0 || ly < 0 || lx >= 30 || ly >= 30 ? 0 : lot.o[ly * 30 + lx]; };
  const w = v => v === 1 || v === 2 || (v >= 3 && v <= 3) || v === 17 || v === 18 || v === 19;
  return w(get(tx - 1, ty)) || w(get(tx + 1, ty));
}
function drawDoor(c, px, py, s, tx, ty, lot, st, locked) {
  const h = doorHoriz(tx, ty, lot);
  // stipiti
  c.fillStyle = '#4a433d';
  if (h) { c.fillRect(px, py, 3, s); c.fillRect(px + s - 3, py, 3, s); } else { c.fillRect(px, py, s, 3); c.fillRect(px, py + s - 3, s, 3); }
  if (st === 'closed') {
    c.fillStyle = '#5b3f29'; if (h) c.fillRect(px + 3, py + s * .35, s - 6, s * .3); else c.fillRect(px + s * .35, py + 3, s * .3, s - 6);
    c.fillStyle = 'rgba(0,0,0,.25)'; if (h) c.fillRect(px + 3, py + s * .6, s - 6, 2); else c.fillRect(px + s * .6, py + 3, 2, s - 6);
    c.fillStyle = '#c9a66b'; if (h) c.fillRect(px + s - 8, py + s * .44, 3, 3); else c.fillRect(px + s * .44, py + s - 8, 3, 3);
    if (locked) { c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(px + s / 2, py + s / 2 - 2, 3, Math.PI, 0); c.lineWidth = 2; c.strokeStyle = '#e1c43c'; c.stroke(); c.lineWidth = 1; c.fillRect(px + s / 2 - 4, py + s / 2 - 1, 8, 6); }
  } else if (st === 'open') {
    // anta ruotata di 90 gradi
    c.fillStyle = '#5b3f29'; if (h) c.fillRect(px + 3, py + 2, s * .16, s - 4); else c.fillRect(px + 2, py + 3, s - 4, s * .16);
    c.strokeStyle = 'rgba(201,166,107,.35)'; c.beginPath(); if (h) c.arc(px + 3, py + s / 2, s - 6, -1.2, 1.2); else c.arc(px + s / 2, py + 3, s - 6, 0.37, 2.77); c.stroke();
  } else {
    c.fillStyle = '#5b3f29'; c.save(); c.translate(px + s / 2, py + s / 2); c.rotate(0.6); c.fillRect(-s * .4, -s * .1, s * .8, s * .2); c.restore();
    c.fillStyle = '#7d6a55'; c.fillRect(px + 4, py + s - 8, 4, 3); c.fillRect(px + s - 9, py + 5, 3, 4);
  }
}
let structLookup = () => null;
export const setStructLookup = f => { structLookup = f; };
let trapLookup = () => null; // lo stato di una trappola: armata, scattata, con la preda
export const setTrapLookup = f => { trapLookup = f; };
let backLookup = () => 0; // da che parte sta il muro dietro a un camino o a una stufa: 0 in alto, 1 a destra, 2 in basso, 3 a sinistra
export const setBackLookup = f => { backLookup = f; };
function drawFurniture(c, o, px, py, s, tx, ty) {
  const h = hash(tx, ty, 8), q = s / 24;
  const sh = (x, y, w, hh) => { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 2 * q, y + 2 * q, w, hh); };
  switch (o) {
    case O.ARMADIO: sh(px + q, py + q, s - 2 * q, s - 2 * q); box(c, px, py, s, '#5b412c', 1); c.fillStyle = '#6c4e36'; c.fillRect(px + 2 * q, py + 2 * q, s / 2 - 3 * q, s - 4 * q); c.fillRect(px + s / 2 + q, py + 2 * q, s / 2 - 3 * q, s - 4 * q);
      c.fillStyle = '#c9a66b'; c.fillRect(px + s / 2 - 3 * q, py + s / 2 - 2 * q, 1.5 * q, 4 * q); c.fillRect(px + s / 2 + 1.5 * q, py + s / 2 - 2 * q, 1.5 * q, 4 * q); break;
    case O.FRIGO: sh(px + 2 * q, py + 2 * q, s - 4 * q, s - 4 * q); box(c, px, py, s, '#d6d9d7', 2); c.fillStyle = '#bfc3c1'; c.fillRect(px + 2 * q, py + s * .38, s - 4 * q, q); c.fillStyle = '#8d9290'; c.fillRect(px + s - 6 * q, py + 5 * q, 2 * q, 5 * q); c.fillRect(px + s - 6 * q, py + s * .5, 2 * q, 6 * q); break;
    case O.DISPENSA: box(c, px, py, s, '#7a5a3a', 2); c.fillStyle = '#5d432a'; c.fillRect(px + 3 * q, py + s / 2 - q / 2, s - 6 * q, q);
      for (let k = 0; k < 4; k++) { c.fillStyle = ['#c9a64a', '#b5503c', '#e6e2d6', '#6a8a4a'][(k + h * 4 | 0) % 4]; c.fillRect(px + (4 + k * 4.2) * q, py + 4 * q, 3 * q, 6 * q); c.fillRect(px + (4 + k * 4.2) * q, py + 14 * q, 3 * q, 5 * q); } break;
    case O.CASSETTO: sh(px + 3 * q, py + 3 * q, s - 6 * q, s - 6 * q); box(c, px, py, s, '#6b4b33', 3); c.fillStyle = 'rgba(0,0,0,.25)'; for (const y of [.36, .62]) c.fillRect(px + 3 * q, py + s * y, s - 6 * q, q);
      c.fillStyle = '#c9a66b'; for (const y of [.22, .48, .74]) c.fillRect(px + s / 2 - 2 * q, py + s * y, 4 * q, 1.5 * q); if (h < .5) { c.fillStyle = '#e8e0c8'; c.fillRect(px + 5 * q, py + 4 * q, 4 * q, 3 * q); } break;
    case O.BAGNO: box(c, px, py, s, '#d9dcd8', 2); c.fillStyle = '#eef0ee'; c.beginPath(); c.ellipse(px + s / 2, py + s * .56, s * .28, s * .22, 0, 0, 7); c.fill(); c.fillStyle = '#9fb5bd'; c.beginPath(); c.ellipse(px + s / 2, py + s * .58, s * .18, s * .13, 0, 0, 7); c.fill(); c.fillStyle = '#8d9290'; c.fillRect(px + s / 2 - q, py + 3 * q, 2 * q, 5 * q); break;
    case O.WC: c.fillStyle = '#e8eae8'; c.fillRect(px + 5 * q, py + 2 * q, s - 10 * q, 5 * q); c.beginPath(); c.ellipse(px + s / 2, py + s * .6, s * .27, s * .32, 0, 0, 7); c.fill(); c.fillStyle = '#c9cfd0'; c.beginPath(); c.ellipse(px + s / 2, py + s * .62, s * .15, s * .19, 0, 0, 7); c.fill(); break;
    case O.SCAFFALE: { box(c, px, py, s, '#6d6e70', 1); const cols = ['#b5503c', '#c9a64a', '#3e6e8e', '#e6e2d6', '#6a8a4a', '#8a4a6a'];
      for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 4; k++) { if (hash(tx * 7 + k, ty * 3 + r2, 9) < .25) continue; c.fillStyle = cols[(hash(tx + k, ty + r2, 3) * 6) | 0]; c.fillRect(px + (3 + k * 4.6) * q, py + (3 + r2 * 6.5) * q, 3.6 * q, 5 * q); }
      c.fillStyle = 'rgba(0,0,0,.3)'; for (let r2 = 1; r2 < 3; r2++) c.fillRect(px + q, py + (2.2 + r2 * 6.5) * q, s - 2 * q, .8 * q); break; }
    case O.FARMACIA: box(c, px, py, s, '#e4e7e3', 1); for (let k = 0; k < 6; k++) { c.fillStyle = ['#ffffff', '#d9e6f2', '#f2e2d9'][k % 3]; c.fillRect(px + (3 + (k % 3) * 6) * q, py + (4 + (k / 3 | 0) * 8) * q, 5 * q, 6 * q); }
      c.fillStyle = '#2f8a4c'; c.fillRect(px + s - 7 * q, py + s - 9 * q, 5 * q, 1.6 * q); c.fillRect(px + s - 5.3 * q, py + s - 10.7 * q, 1.6 * q, 5 * q); break;
    case O.ATTREZZI: box(c, px, py, s, '#4c5a63', 1); c.fillStyle = '#c34a2c'; c.fillRect(px + 3 * q, py + 4 * q, s - 6 * q, 4 * q); c.fillStyle = '#aab0b4'; c.fillRect(px + 4 * q, py + 11 * q, 9 * q, 1.5 * q); c.fillStyle = '#6b4a2c'; c.fillRect(px + 14 * q, py + 10 * q, 2 * q, 9 * q); c.fillStyle = '#8d9296'; c.fillRect(px + 12 * q, py + 10 * q, 6 * q, 3 * q); c.fillStyle = '#e1c43c'; c.fillRect(px + 4 * q, py + 15 * q, 6 * q, 3 * q); break;
    case O.BANCALE: box(c, px, py, s, '#a5865a', 1); c.fillStyle = '#7d6442'; for (let k = 3 * q; k < s; k += 6 * q) c.fillRect(px + q, py + k, s - 2 * q, 2 * q); if (h < .6) { c.fillStyle = '#b8a07a'; c.fillRect(px + 4 * q, py + 4 * q, s - 8 * q, s - 8 * q); c.strokeStyle = '#7d6442'; c.lineWidth = Math.max(1, q); c.strokeRect(px + 4 * q, py + 4 * q, s - 8 * q, s - 8 * q); c.beginPath(); c.moveTo(px + 4 * q, py + s / 2); c.lineTo(px + s - 4 * q, py + s / 2); c.stroke(); } break;
    case O.SCRIVANIA: sh(px + 2 * q, py + 2 * q, s - 4 * q, s - 4 * q); box(c, px, py, s, '#6e5a44', 2); c.fillStyle = '#eee8da'; c.save(); c.translate(px + 8 * q, py + 8 * q); c.rotate(h - .5); c.fillRect(-3 * q, -4 * q, 7 * q, 9 * q); c.restore(); c.fillStyle = '#2b2b2b'; c.fillRect(px + s - 9 * q, py + 4 * q, 6 * q, 4 * q); c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(px + s - 6 * q, py + s - 7 * q, 2.4 * q, 0, 7); c.fill(); break;
    case O.SACRESTIA: box(c, px, py, s, '#4a3424', 1, '#a28a4a'); break;
    case O.RIFUGIO: box(c, px, py, s, '#546049', 1); c.fillStyle = '#3e4836'; c.fillRect(px + s / 2 - q / 2, py + 2 * q, q, s - 4 * q); c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .16, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .06, 0, 7); c.fill(); break;
    case O.BED: { sh(px + q, py + q, s - 2 * q, s - 2 * q); box(c, px, py, s, '#5f4632', 1); c.fillStyle = '#d8d2c4'; c.fillRect(px + 2 * q, py + 2 * q, s - 4 * q, s - 4 * q);
      const bl = ['#6b7fa0', '#8a4a4a', '#5f7a52', '#9a8a5a'][(h * 4) | 0]; c.fillStyle = bl; c.fillRect(px + 2 * q, py + s * .42, s - 4 * q, s * .52); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(px + 2 * q, py + s * .42, s - 4 * q, 2 * q);
      c.fillStyle = '#f1ede4'; c.beginPath(); c.roundRect(px + 4 * q, py + 3.5 * q, s - 8 * q, s * .22, 2 * q); c.fill(); break; }
    case O.TABLE: sh(px + 3 * q, py + 3 * q, s - 6 * q, s - 6 * q); c.fillStyle = '#5a4230'; for (const [a2, b2] of [[.5, .04], [.5, .96], [.04, .5], [.96, .5]]) { c.fillRect(px + s * a2 - 3 * q, py + s * b2 - 2 * q, 6 * q, 4 * q); } box(c, px, py, s, '#7a5a3c', 4); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(px + 4 * q, py + s / 2, s - 8 * q, .8 * q);
      if (h < .5) { c.fillStyle = '#e6e2d6'; c.beginPath(); c.arc(px + s * .4, py + s * .45, 2.5 * q, 0, 7); c.fill(); } break;
    case O.SOFA: { const col = ['#5d4a6a', '#6a5040', '#46586a'][(h * 3) | 0]; sh(px + q, py + q, s - 2 * q, s - 2 * q); box(c, px, py, s, col, 1); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px + q, py + q, s - 2 * q, 5 * q); c.fillRect(px + q, py + q, 4 * q, s - 2 * q); c.fillRect(px + s - 5 * q, py + q, 4 * q, s - 2 * q);
      c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(px + 5 * q, py + 7 * q, s / 2 - 6 * q, s - 10 * q); c.fillRect(px + s / 2 + q, py + 7 * q, s / 2 - 6 * q, s - 10 * q); break; }
    case O.PEW: c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px + 2 * q, py + s / 3 + 2 * q, s, s / 3); c.fillStyle = '#5b3f29'; c.fillRect(px, py + s / 3, s, s / 3); c.fillStyle = '#6e4c31'; c.fillRect(px, py + s / 3, s, 2 * q); break;
    case O.COUNTER: box(c, px, py, s, '#8a7a66', 0, '#a8977f'); if (h < .3) { c.fillStyle = '#2b2b2b'; c.fillRect(px + 5 * q, py + 6 * q, 10 * q, 7 * q); c.fillStyle = '#7fbf8f'; c.fillRect(px + 6 * q, py + 7 * q, 8 * q, 2 * q); } break;
    case O.ALTAR: box(c, px, py, s, '#d8d2c4', 1); c.fillStyle = '#8a2b22'; c.fillRect(px + 2 * q, py + s / 2 - 2 * q, s - 4 * q, 4 * q); c.fillStyle = '#b08d3a'; c.fillRect(px + s / 2 - q, py + 3 * q, 2 * q, s - 6 * q); c.fillRect(px + 5 * q, py + 8 * q, s - 10 * q, 2 * q); break;
    case O.STOVE: box(c, px, py, s, '#9a9c9e', 2); c.fillStyle = '#333'; for (const [a2, b2] of [[.3, .3], [.7, .3], [.3, .66], [.7, .66]]) { c.beginPath(); c.arc(px + s * a2, py + s * b2, s * .12, 0, 7); c.fill(); }
      c.fillStyle = '#ccc'; for (let k = 0; k < 4; k++) c.fillRect(px + (5 + k * 4) * q, py + s - 5 * q, 2 * q, 2 * q); break;
    default:
      if (o >= O.STRUCT) { let id = STRUCT_IDS[o - O.STRUCT]; if (id === 'fuoco' && !structLookup(tx, ty)) id = 'fuoco_spento'; if (id === 'camino' || id === 'stufa') drawFocolare(c, id, px, py, s, !!structLookup(tx, ty), backLookup(tx, ty), tx); else if (TRAPS[id]) drawTrap(c, id, px, py, s, trapLookup(tx, ty)); else drawStruct(c, id, px, py, s, tx, ty); }
  }
}

let flick = 0;
// camini e stufe a legna, con la schiena al muro. d: da che parte sta il muro
function drawFocolare(c, id, px, py, s, lit, d = 0, seed = 0) {
  const R = (x, y, w, h, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.roundRect(x * s, y * s, w * s, h * s, r * s); c.fill(); }, T = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x * s, y * s, r * s, 0, 7); c.fill(); };
  const t = flick + seed * 1.7, f = .85 + Math.sin(t * 11) * .08 + Math.sin(t * 6.7) * .07;
  c.save(); c.translate(px + s / 2, py + s / 2); c.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][d]); // y: dal muro (-.5) alla stanza (.5)
  if (id === 'camino') {
    R(-.44, -.4, 1, .94, 'rgba(0,0,0,.3)', .04); R(-.5, .16, 1, .32, '#6d675f', .04); R(-.46, .2, .92, .24, '#7f786e', .03); // la lastra davanti
    R(-.5, -.5, 1, .74, '#8f877b', .03); // la cappa e le spalle in pietra
    [[-.5, -.5, .3, .2], [-.18, -.5, .36, .2], [.2, -.5, .3, .2], [-.5, -.28, .19, .25], [.31, -.28, .19, .25], [-.5, -.01, .19, .25], [.31, -.01, .19, .25]].forEach(([x, y, w, h], i) => R(x + .012, y + .012, w - .024, h - .024, ['#a39a8c', '#989083', '#ada496', '#8b8376'][(i * 3 + 1) % 4], .03));
    R(-.29, -.26, .58, .5, '#1a1412', .03); R(-.29, -.26, .58, .1, '#2c2320'); // la bocca
    c.save(); c.translate(0, .02 * s); for (const [y, a, col] of [[-.02, .12, '#5b3d27'], [.08, -.16, '#6b4a30']]) { c.save(); c.translate(0, y * s); c.rotate(a); R(-.22, -.045, .44, .09, lit ? '#3a2016' : col, .04); c.restore(); } c.restore();
    if (lit) { T(0, .05, .22 * f, 'rgba(214,72,24,.85)'); for (let i = 0; i < 4; i++) T(-.15 + i * .1, .02 + Math.sin(t * 8 + i * 2) * .035, (.09 + Math.sin(t * 9 + i * 1.7) * .02), '#f08a2c'); T(0, .05, .1 * f, '#fbd566'); T(-.08, .07, .05 * f, '#fff0b8'); for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; T(Math.sin(i * 5 + t) * .16, .22 - k * .4, .014, `rgba(255,190,90,${1 - k})`); } }
    else R(-.22, .12, .44, .07, '#4a4541', .03); // cenere
    R(-.36, .22, .72, .035, '#2b2826', .01);
  } else {
    R(-.36, -.36, .84, .84, 'rgba(0,0,0,.32)', .08); R(-.46, -.5, .92, .96, '#6f6a64', .03); // il piano sotto la stufa
    T(0, -.44, .1, '#4b4d50'); R(-.07, -.5, .14, .16, '#5a5c60'); // il tubo che entra nel muro
    R(-.38, -.36, .76, .7, '#26272a', .07); R(-.34, -.32, .68, .58, '#37393d', .05);
    for (const [x, r] of [[-.16, .13], [.16, .13]]) { T(x, -.06, r, '#1d1e20'); T(x, -.06, r * .8, lit ? `rgba(150,50,28,${.55 + f * .2})` : '#2e3033'); T(x, -.06, r * .3, '#1d1e20'); }
    R(-.24, .27, .48, .12, '#17181a', .03); // lo sportello
    if (lit) { R(-.19, .29, .38, .07, '#e0641f', .02); R(-.12 * f, .3, .24 * f, .045, '#fbc750', .02); } else R(-.19, .29, .38, .07, '#2d2a28', .02);
    T(.29, .33, .025, '#b9bcc0');
  }
  c.restore();
}
export function drawStruct(c, id, px, py, s, tx = 0, ty = 0) {
  if (drawArredoCastello(c, id, px, py, s, tx, ty)) return;
  if (TRAPS[id]) return drawTrap(c, id, px, py, s);
  switch (id) {
    case 'fuoco': {
      c.fillStyle = '#3a2f29'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .45, 0, 7); c.fill();
      for (let k = 0; k < 6; k++) { c.fillStyle = '#6b6560'; c.beginPath(); c.arc(px + s / 2 + Math.cos(k) * s * .42, py + s / 2 + Math.sin(k) * s * .42, 3, 0, 7); c.fill(); }
      const f = 0.8 + Math.sin(flick * 13) * 0.1 + Math.sin(flick * 7.3) * 0.08;
      c.fillStyle = '#e0702a'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .3 * f, 0, 7); c.fill();
      c.fillStyle = '#f6c24a'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .16 * f, 0, 7); c.fill(); break;
    }
    case 'fuoco_spento': c.fillStyle = '#2d2724'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .4, 0, 7); c.fill(); break;
    case 'giaciglio': c.fillStyle = '#6a5a42'; c.fillRect(px + 1, py + 3, s - 2, s - 6); c.fillStyle = '#8b7a5c'; c.fillRect(px + 3, py + 5, s / 3, s - 10); break;
    case 'letto': box(c, px, py, s, '#6b4a33', 1); c.fillStyle = '#b9b2a0'; c.fillRect(px + 3, py + 3, s - 6, s - 6); c.fillStyle = '#e8e4da'; c.fillRect(px + 3, py + 3, s - 6, s / 3); break;
    case 'banco': box(c, px, py, s, '#8b6a44', 0); c.fillStyle = '#555'; c.fillRect(px + 4, py + 4, s / 3, 3); c.fillStyle = '#b33'; c.fillRect(px + s / 2, py + s / 2, 6, 3); break;
    case 'cassa': box(c, px, py, s, '#8a6a42', 2); c.strokeStyle = '#5a4329'; c.strokeRect(px + 4.5, py + 4.5, s - 9, s - 9); c.beginPath(); c.moveTo(px + 4, py + 4); c.lineTo(px + s - 4, py + s - 4); c.stroke(); break;
    case 'barricata': c.fillStyle = '#7d5f3c'; for (let k = 0; k < 3; k++) c.fillRect(px, py + 3 + k * (s / 3), s, s / 5); c.fillStyle = '#5a4329'; c.fillRect(px + 3, py, 3, s); c.fillRect(px + s - 6, py, 3, s); break;
    case 'muro_legno': c.fillStyle = '#7a5a38'; c.fillRect(px, py, s, s); c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < s; k += s / 4) c.fillRect(px + k, py, 1, s); break;
    case 'sacchi': for (let k = 0; k < 4; k++) { c.fillStyle = k & 1 ? '#a8946a' : '#b9a57a'; c.beginPath(); c.ellipse(px + (k % 2 ? .7 : .3) * s, py + (k < 2 ? .3 : .7) * s, s * .26, s * .2, 0, 0, 7); c.fill(); } break;
    case 'raccoglitore': c.fillStyle = '#5a4329'; c.fillRect(px + 2, py + 2, 3, 3); c.fillRect(px + s - 5, py + 2, 3, 3); c.fillRect(px + 2, py + s - 5, 3, 3); c.fillRect(px + s - 5, py + s - 5, 3, 3); c.fillStyle = 'rgba(120,160,190,.7)'; c.fillRect(px + 4, py + 4, s - 8, s - 8); break;
    case 'stufa': case 'camino': drawFocolare(c, id, px, py, s, false); break;
    case 'grammofono': drawGrammofono(c, px, py, s); break;
    case 'orto': c.fillStyle = '#4a3a28'; c.fillRect(px + 1, py + 1, s - 2, s - 2); c.fillStyle = '#5f8a3a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(px + 6 + (k % 2) * (s - 12), py + 6 + (k >> 1) * (s - 12), 3, 0, 7); c.fill(); } break;
    case 'rifugio': c.fillStyle = '#5e5a4a'; c.fillRect(px, py, s, s); c.fillStyle = '#e1c43c'; c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 0, 1.05); c.fill(); c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 2.1, 3.15); c.fill(); c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 4.2, 5.25); c.fill(); break;
    case 'tenda': c.fillStyle = '#5d7a4a'; c.beginPath(); c.moveTo(px + 1, py + s - 2); c.lineTo(px + s / 2, py + 1); c.lineTo(px + s - 1, py + s - 2); c.closePath(); c.fill(); c.fillStyle = '#3e5532'; c.fillRect(px + s / 2 - 1, py + 3, 2, s - 5); break;
    case 'muro_mattoni': c.fillStyle = '#8e4b36'; c.fillRect(px, py, s, s); c.fillStyle = '#b8a998'; for (let y = 0; y < s; y += s / 4) { c.fillRect(px, py + y, s, 1); for (let x = ((y / (s / 4)) % 2) * s / 4; x < s; x += s / 2) c.fillRect(px + x, py + y, 1, s / 4); } break;
    case 'bersaglio': c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(px + s * .56, py + s * .58, s * .47, 0, 7); c.fill();
      for (const [r, col] of [[.48, '#8f7337'], [.44, '#d2b46c'], [.34, '#e9e2d0'], [.25, '#2f3b46'], [.16, '#b8322a'], [.07, '#e8c84a']]) { c.fillStyle = col; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * r, 0, 7); c.fill(); } break;
    case 'filo': c.strokeStyle = '#9a9a9a'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= s; x += 3) c.lineTo(px + x, py + 5 + k * (s / 3) + ((x / 3) % 2) * 3); c.stroke(); } break;
    default: drawEnergy(c, id, px, py, s); // generatori, pannelli, batterie e quello che ci si attacca
  }
}

function drawCar(c, car, px, py, s) {
  const W = car.w * s, H = car.h * s, horiz = car.w > car.h;
  c.save(); c.translate(px + W / 2, py + H / 2); c.rotate(car.ang ?? (horiz ? 0 : Math.PI / 2));
  if (car.type === 'militare') { drawCamion(c, (horiz ? W : H) - s * .3, (horiz ? H : W) - s * .55, s); return c.restore(); }
  const L2 = (horiz ? W : H) - s * .3, B = (horiz ? H : W) - s * .55, x = -L2 / 2, y = -B / 2, van = car.type === 'ambulanza' || car.type === 'pompieri';
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.roundRect(x + s * .15, y + s * .2, L2, B, s * .3); c.fill();
  c.fillStyle = '#151515'; for (const [a, b] of [[.18, 0], [.18, 1], [.78, 0], [.78, 1]]) c.fillRect(x + L2 * a - s * .3, y + (b ? B - s * .08 : -s * .08), s * .6, s * .16); // ruote
  const col = car.burnt ? '#2e2a27' : car.c;
  const gr = c.createLinearGradient(0, y, 0, y + B); gr.addColorStop(0, shadeC(col, .18)); gr.addColorStop(.5, col); gr.addColorStop(1, shadeC(col, -.25));
  c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, L2, B, s * .35); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
  if (!car.burnt) {
    const ws = van ? .12 : .26, we = van ? .88 : .74;
    c.fillStyle = '#1f2a31'; c.beginPath(); c.moveTo(x + L2 * ws, y + B * .12); c.lineTo(x + L2 * (ws + .12), y + B * .2); c.lineTo(x + L2 * (ws + .12), y + B * .8); c.lineTo(x + L2 * ws, y + B * .88); c.closePath(); c.fill(); // lunotto
    c.beginPath(); c.moveTo(x + L2 * we, y + B * .1); c.lineTo(x + L2 * (we - .14), y + B * .2); c.lineTo(x + L2 * (we - .14), y + B * .8); c.lineTo(x + L2 * we, y + B * .9); c.closePath(); c.fill(); // parabrezza
    c.fillStyle = 'rgba(160,190,205,.25)'; c.fillRect(x + L2 * (we - .1), y + B * .25, L2 * .04, B * .3);
    c.fillStyle = shadeC(col, .1); c.fillRect(x + L2 * (ws + .12), y + B * .2, L2 * (we - ws - .26), B * .6); // tetto
    c.fillStyle = '#f3efd8'; c.fillRect(x + L2 - s * .1, y + B * .1, s * .1, B * .18); c.fillRect(x + L2 - s * .1, y + B * .72, s * .1, B * .18); // fari
    c.fillStyle = '#9b1c1c'; c.fillRect(x, y + B * .1, s * .08, B * .18); c.fillRect(x, y + B * .72, s * .08, B * .18);
    c.fillStyle = shadeC(col, -.3); c.fillRect(x + L2 * (we - .16), y - s * .1, s * .2, s * .12); c.fillRect(x + L2 * (we - .16), y + B - s * .02, s * .2, s * .12); // specchietti
    if (car.type) {
      const band = { ambulanza: ['#e8a31c', '#1e5fa8'], carabinieri: ['#b0262a', '#b0262a'], pompieri: ['#f0f0f0', '#f0f0f0'] }[car.type];
      c.fillStyle = band[0]; c.fillRect(x + L2 * .05, y + B * .02, L2 * .9, B * .1); c.fillRect(x + L2 * .05, y + B * .88, L2 * .9, B * .1);
      c.fillStyle = '#1e4fd8'; c.fillRect(x + L2 * (we - .2), y + B * .3, s * .22, B * .4); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + L2 * (we - .2), y + B * .48, s * .22, B * .04); // lampeggianti
      if (car.type === 'ambulanza') { c.fillStyle = '#d32f2f'; c.fillRect(x + L2 * .38, y + B * .42, L2 * .16, B * .16); c.fillRect(x + L2 * .43, y + B * .28, L2 * .06, B * .44); }
      if (car.type === 'pompieri') { c.strokeStyle = '#c9c9c9'; c.lineWidth = 2; c.strokeRect(x + L2 * .14, y + B * .3, L2 * .5, B * .4); c.beginPath(); for (let k = .2; k < .64; k += .07) { c.moveTo(x + L2 * k, y + B * .3); c.lineTo(x + L2 * k, y + B * .7); } c.stroke(); c.lineWidth = 1; }
    }
  } else { c.fillStyle = '#141211'; c.fillRect(x + L2 * .2, y + B * .15, L2 * .6, B * .7); c.fillStyle = 'rgba(110,60,30,.55)'; c.fillRect(x + L2 * .05, y + B * .05, L2 * .2, B * .3); c.fillRect(x + L2 * .7, y + B * .6, L2 * .2, B * .3); }
  c.restore();
}
function shadeC(hex, f) { return shade(hex, f); }

// albero a chioma lobata, oppure conifera
function drawTree(c, cx, cy, r, h, tx, ty, snow) {
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(cx + r * .45, cy + r * .55, r * 1.02, r * .9, 0, 0, 7); c.fill();
  if (h > .72) { // conifera
    if (snow) return drawAbeteInnevato(c, cx, cy, r, tx, ty);
    const n = 9; c.fillStyle = '#243a26'; c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.283, d = k & 1 ? r * .55 : r; k ? c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : c.moveTo(cx + d, cy); } c.closePath(); c.fill();
    c.fillStyle = '#2f4b30'; c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.283 + .3, d = k & 1 ? r * .32 : r * .65; k ? c.lineTo(cx - r * .1 + Math.cos(a) * d, cy - r * .1 + Math.sin(a) * d) : c.moveTo(cx - r * .1 + d, cy - r * .1); } c.closePath(); c.fill();
    c.fillStyle = '#3d5d39'; c.beginPath(); c.arc(cx - r * .12, cy - r * .12, r * .14, 0, 7); c.fill();
  } else {
    const base = h < .36 ? ['#2c4325', '#3a5630', '#4f6d3c'] : ['#334a29', '#44602f', '#5b7a3f'];
    for (let k = 0; k < 7; k++) { const a = k * .9 + h * 9, d = r * .42; c.fillStyle = base[0]; c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * .55, 0, 7); c.fill(); }
    for (let k = 0; k < 5; k++) { const a = k * 1.25 + h * 5, d = r * .3; c.fillStyle = base[1]; c.beginPath(); c.arc(cx - r * .12 + Math.cos(a) * d, cy - r * .12 + Math.sin(a) * d, r * .4, 0, 7); c.fill(); }
    c.fillStyle = base[2]; c.beginPath(); c.arc(cx - r * .3, cy - r * .3, r * .26, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(cx + Math.cos(k * 1.6 + h) * r * .35, cy + Math.sin(k * 1.6 + h) * r * .35, r * .08, 0, 7); c.fill(); }
  }
  if (snow) return drawNeveChioma(c, cx, cy, r * .9, tx, ty);
  c.fillStyle = 'rgba(130,120,100,.28)'; c.beginPath(); c.arc(cx + r * .2, cy - r * .3, r * .22, 0, 7); c.fill(); // cenere sulle foglie
}

function drawRoof(c, b, ox, oy, s, destr) {
  const x = b.x0 * s - ox, y = b.y0 * s - oy, w = (b.x1 - b.x0 + 1) * s, h = (b.y1 - b.y0 + 1) * s;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 6, y + 8, w, h);
  c.fillStyle = b.roof; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,.07)';
  if (w >= h) { c.fillRect(x, y, w, h / 2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + h / 2 - 1, w, 2); }
  else { c.fillRect(x, y, w / 2, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + w / 2 - 1, y, 2, h); }
  // tegole
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let k = y + 4; k < y + h; k += 6) c.fillRect(x, k, w, 1);
  // buchi nel tetto
  const holes = Math.floor(destr * 8 * (w * h) / (s * s * 100));
  for (let k = 0; k < holes; k++) {
    const hx = x + hash(b.x0, b.y0, k) * (w - s * 2), hy = y + hash(b.y0, b.x0, k) * (h - s * 2);
    c.fillStyle = 'rgba(20,16,14,.85)'; c.beginPath(); c.ellipse(hx + s, hy + s, s * (0.7 + hash(k, b.x0) * 1.2), s * (0.6 + hash(b.y0, k) * 1), 0, 0, 7); c.fill();
  }
  if (b.kind === 'chiesa') { c.fillStyle = '#e8e0cf'; c.fillRect(x + w / 2 - 2, y + 8, 4, 18); c.fillRect(x + w / 2 - 7, y + 13, 14, 4); }
  if (b.kind === 'municipio') { c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(x + w / 2, y + h / 2, s * .9, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(x + w / 2, y + h / 2, s * .3, 0, 7); c.fill(); }
}

// Disegna la scena. cam = centro in caselle (float). Ritorna nulla.
const eAcqua = g => g === G.WATER;
// tela in memoria (willReadFrequently), come quella del buio: su alcune schede video le tele nascoste così grandi arrivano vuote, e il lago restava nero. Se è vuota lo stesso, false: si va casella per casella
const lottoAcqua = k => sprites['lago' + k] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = T * L; const x = c.getContext('2d', { willReadFrequently: true }); if (!x) return false; for (let v = 0; v < L; v++) for (let u = 0; u < L; u++) x.drawImage(sprites['g' + G.WATER][hash(u + k * L, v, 2) * 4 | 0], u * T, v * T); return x.getImageData(T * L >> 1, T * L >> 1, 1, 1).data[3] > 200 && c; })();
export function drawLocal(c, W, H, st, mods, extra) {
  flick = performance.now() / 1000;
  const s = T, camX = st.x, camY = st.y, [vx, vy] = extra.cam || [camX, camY]; // la vista può spostarsi dal personaggio (mentre prende la mira)
  const q = extra.snap || 1, ox = Math.round((vx * s - W / 2) * q) / q, oy = Math.round((vy * s - H / 2) * q) / q;
  const tx0 = Math.floor(ox / s) - 1, ty0 = Math.floor(oy / s) - 1, tx1 = Math.ceil((ox + W) / s) + 1, ty1 = Math.ceil((oy + H) / s) + 1;
  const lx0 = Math.floor(tx0 / L), ly0 = Math.floor(ty0 / L), lx1 = Math.floor(tx1 / L), ly1 = Math.floor(ty1 / L);
  const lotsV = [];
  for (let ly = ly0 - 1; ly <= ly1 + 1; ly++) for (let lx = lx0 - 1; lx <= lx1 + 1; lx++) lotsV.push(getLot(lx, ly, mods));
  const pocket = extra.inBuilding?.pocket ? extra.inBuilding : null; // sei in un interno: intorno non c'è niente, solo buio
  if (pocket) { c.fillStyle = '#0c0b0c'; c.fillRect(0, 0, W, H); }
  // terreno
  if (!pocket) for (const lot of lotsV) {
    const bx = lot.lx * L, by = lot.ly * L, PB = polyBlds(lot);
    const lago = T <= 30 && !lot.shade && !PB.length && lot.g.every(eAcqua) && lottoAcqua(hash(lot.lx, lot.ly, 2) * 4 | 0); if (lago) { // in mezzo al lago: un lotto tutto d'acqua è un disegno solo invece di 900, e la vista larga in barca resta fluida
      if (bx < tx1 && bx + L > tx0 && by < ty1 && by + L > ty0) c.drawImage(lago, bx * s - ox, by * s - oy);
      continue; }
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) {
      const i = (y - by) * L + (x - bx), pb = PB.length ? polyAt(PB, x, y) : null, g = pb ? outGround(pb, mods) : lot.g[i]; // sotto la sagoma vera: il terreno di fuori (il pavimento lo disegna l'interno)
      const v = hash(x, y, 2) * 4 | 0;
      const px = x * s - ox, py = y * s - oy;
      c.drawImage(sprites['g' + g][v], px, py);
      if (lot.shade) { // rilievo: versanti illuminati da nord-ovest, ombre bluastre
        const N = L / 3 + 1, fx = (x - bx + .5) / 3, fy = (y - by + .5) / 3, i0 = Math.min(N - 2, fx | 0), j0 = Math.min(N - 2, fy | 0), u = fx - i0, v = fy - j0, sh = lot.shade, q = j0 * N + i0;
        const il = (sh[q] * (1 - u) + sh[q + 1] * u) * (1 - v) + (sh[q + N] * (1 - u) + sh[q + N + 1] * u) * v;
        if (il > .02) { c.fillStyle = `rgba(255,250,235,${il * .22})`; c.fillRect(px, py, s, s); } else if (il < -.02) { c.fillStyle = `rgba(25,35,70,${-il * .4})`; c.fillRect(px, py, s, s); }
      }
      if (g === G.SNOW) { const n = vnoise(x / 5, y / 5); c.fillStyle = n > .5 ? `rgba(255,255,255,${(n - .5) * .35})` : `rgba(120,140,170,${(.5 - n) * .22})`; c.fillRect(px, py, s, s); }
      if (g === G.GRASS || g === G.FIELD || g === G.ASH) { // variazione di colore su larga scala
        const n = vnoise(x / 7, y / 7), m = vnoise(x / 23 + 50, y / 23);
        c.fillStyle = n > .5 ? `rgba(150,140,70,${(n - .5) * .22})` : `rgba(10,25,10,${(.5 - n) * .3})`; c.fillRect(px, py, s, s);
        if (m > .6) { c.fillStyle = `rgba(120,100,60,${(m - .6) * .3})`; c.fillRect(px, py, s, s); }
      } else if (g === G.WALK) { // cordolo verso la strada
        const nb = (dx, dy) => { const xx = x + dx - bx, yy = y + dy - by; return xx >= 0 && yy >= 0 && xx < L && yy < L ? lot.g[yy * L + xx] : groundAt(x + dx, y + dy, mods); };
        c.fillStyle = '#b4b1a9';
        if (nb(0, -1) === G.ROAD) c.fillRect(px, py, s, s * .14); if (nb(0, 1) === G.ROAD) c.fillRect(px, py + s * .86, s, s * .14);
        if (nb(-1, 0) === G.ROAD) c.fillRect(px, py, s * .14, s); if (nb(1, 0) === G.ROAD) c.fillRect(px + s * .86, py, s * .14, s);
        c.fillStyle = 'rgba(0,0,0,.25)';
        if (nb(0, -1) === G.GRASS) c.fillRect(px, py, s, 1.5); if (nb(0, 1) === G.GRASS) c.fillRect(px, py + s - 1.5, s, 1.5);
        if (nb(-1, 0) === G.GRASS) c.fillRect(px, py, 1.5, s); if (nb(1, 0) === G.GRASS) c.fillRect(px + s - 1.5, py, 1.5, s);
      }
    }
    // bordi morbidi tra prato, campo, sterrato, neve...: niente scalini netti fra le caselle
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) {
      const g = lot.g[(y - by) * L + (x - bx)]; if (!NAT.has(g)) continue;
      for (let d = 0; d < 4; d++) { const xx = x + DX4[d], yy = y + DY4[d], inl = xx >= bx && yy >= by && xx < bx + L && yy < by + L, n = inl ? lot.g[(yy - by) * L + (xx - bx)] : groundAt(xx, yy, mods);
        if (n !== g && NAT.has(n) && sprites['e' + n]) c.drawImage(sprites['e' + n][d][hash(x, y, 9 + d) * 3 | 0], x * s - ox, y * s - oy); }
    }
    if (lot.roads) roadMarks(c, lot, ox, oy, s, mods, tx0, ty0, tx1, ty1);
  }
  if (!pocket) for (const lot of lotsV) if (innevato(lot)) { // in montagna, sotto gli alberi innevati: chiazze di neve su prati e sentieri
    const bx = lot.lx * L, by = lot.ly * L;
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) { const g = lot.g[(y - by) * L + (x - bx)]; if (NAT.has(g)) drawNeveTerra(c, x * s - ox, y * s - oy, s, x, y, lot.elev, g === G.SNOW); }
  }
  if (!pocket) drawRealRoads(c, lotsV, ox, oy, s, mods, tx0, ty0, tx1, ty1);
  ponti = pocket ? [] : trovaPonti(lotsV, mods, tx0, ty0, tx1, ty1);
  if (extra.snow > 0) drawSnowCover(c, W, H, extra.snow, ox, oy, s); // la neve caduta copre prati, campi e strade
  // interni degli edifici reali: pavimenti continui, muri dritti lungo la sagoma vera, tramezzi sottili
  const vecB = extra.inBuilding && extra.inBuilding.poly ? extra.inBuilding : null;
  if (vecB) drawInterior(c, vecB, ox, oy, s, mods);
  if (!pocket) for (const b of stalle(lotsV, tx0, ty0, tx1, ty1)) drawAia(c, b, doorPose(b), ox, oy, s);
  // bordo dell'esagono secondario (1 km)
  if (!pocket) drawSubHexEdges(c, ox, oy, W, H, s);
  extra.sotto?.(c, { ox, oy, s }); // sotto le chiome degli alberi
  // oggetti
  for (const lot of lotsV) {
    const bx = lot.lx * L, by = lot.ly * L, PB = polyBlds(lot);
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) {
      const o = lot.o[(y - by) * L + (x - bx)];
      if (o && (o === O.WALL || o === O.WINDOW || o === O.DOOR || o === O.DOOR_OPEN || o === O.DOOR_LOCKED || o === O.DOOR_BROKEN) && PB.length && polyAt(PB, x, y)) continue; // muri veri: dentro li disegna l'interno, fuori il tetto
      if (pocket && (o <= O.WINDOW || o === O.USCITA || o === O.SBARRATA || isArredo(o))) continue; // già disegnati con l'interno
      if (o === O.QUADRO || o === O.MOTORE) drawBargeObj(c, o, O, x * s - ox, y * s - oy, s, performance.now());
      else if (o) drawObj(c, o, x * s - ox, y * s - oy, x, y, lot);
    }
    for (const t of lot.tents || []) if (bx + t.x + t.w >= tx0 && bx + t.x <= tx1 && by + t.y + t.h >= ty0 && by + t.y <= ty1) drawTenda(c, t, (bx + t.x) * s - ox, (by + t.y) * s - oy, s);
    for (const car of lot.cars) {
      const cx = bx + car.x, cy = by + car.y;
      if (cx + car.w < tx0 || cx > tx1 || cy + car.h < ty0 || cy > ty1) continue;
      if (car.x >= 0 && car.y >= 0 && lot.o[car.y * L + car.x] !== O.CAR) continue;
      drawCar(c, car, cx * s - ox, cy * s - oy, s);
    }
  }
  if (extra.ghost) { c.globalAlpha = .55; drawStruct(c, extra.ghost.id, extra.ghost.x * s - ox, extra.ghost.y * s - oy, s); c.globalAlpha = 1; c.strokeStyle = extra.ghost.ok ? '#e8d27a' : '#d04a3a'; c.strokeRect(extra.ghost.x * s - ox + .5, extra.ghost.y * s - oy + .5, s - 1, s - 1); }
  if (!pocket && Math.hypot(camX - centro()[0], camY - centro()[1]) < 110) { const [a, d] = centro(); drawPavimento(c, x => (x + a) * s - ox, y => (y + d) * s - oy, s); } // il molo
  if (extra.inBuilding?.kind === 'castello' && extra.inBuilding.pocket) { const b = extra.inBuilding, [a, d] = TESORO.porta, [x0, y0, x1, y1] = TESORO.r; if (tileAtR(b.x0 + a, b.y0 + d, mods).o >= O.STRUCT) { c.fillStyle = '#15120f'; c.fillRect((b.x0 + x0) * s - ox, (b.y0 + y0) * s - oy, (x1 - x0 + 1) * s, (y1 - y0 + 1) * s); } }
  if (extra.ground) extra.ground(c, { ox, oy, s }); // cavi stesi per terra, spie e fumo dei generatori: sotto il giocatore e sotto i tetti
  // giocatore
  if (extra.dest) { const a = 1 - (performance.now() - extra.dest.t) / 700; if (a > 0) { c.strokeStyle = `rgba(232,210,122,${a})`; c.lineWidth = 2; c.beginPath(); c.arc((extra.dest.x + .5) * s - ox, (extra.dest.y + .5) * s - oy, s * (.6 - a * .3), 0, 7); c.stroke(); c.lineWidth = 1; } }
  if (extra.path && extra.path.length) { c.fillStyle = 'rgba(232,210,122,.35)'; for (let i = 0; i < extra.path.length; i += 2) { const [px, py] = extra.path[i]; c.beginPath(); c.arc((px + .5) * s - ox, (py + .5) * s - oy, 2 / Math.min(1, extra.zoom || 1), 0, 7); c.fill(); } }
  for (const v of extra.vehicles || []) drawVehicle(c, v, v.x * s - ox, v.y * s - oy, s);
  const R = { ox, oy, s }, boats = extra.boats || [], mia = boats.find(([, o]) => o.crew);
  const io = () => {
    if (!extra.driving) {
      if (extra.mount) extra.mount(c, camX * s - ox, camY * s - oy, s);
      drawCharacter(c, (camX + (extra.io?.[0] || 0)) * s - ox, (camY + (extra.io?.[1] || 0)) * s - oy, s * (extra.mount ? 0.92 : 1), st.dir, extra.look, extra.anim);
      if (extra.water) drawInWater(c, camX * s - ox, camY * s - oy, s, st.dir, extra.water, !!extra.mount, extra.moving);
    }
    if (extra.crew) extra.crew(c, camX * s - ox, camY * s - oy, s);
  };
  const barca = ([b, o]) => drawBoat(c, b, b.x * s - ox, b.y * s - oy, s, o), basso = !!(mia || extra.water); // basso: sei al livello dell'acqua
  sottoPonti(c, R, () => { for (const q of boats) if (q[1].sotto) barca(q); if (basso) io(); });
  ombraPonti(c, R);
  if (mia && ponti.length) { // la tua barca sotto il ponte non si vede: resta un contorno tratteggiato, per sapere dove sei
    c.save(); c.beginPath(); for (const q of ponti) pontePath(c, q, R); c.clip(); drawSagoma(c, mia[0], mia[0].x * s - ox, mia[0].y * s - oy, s); c.restore(); }
  for (const q of boats) if (!q[1].sotto) barca(q);
  if (!basso) io();
  // tetti (nascosti per l'edificio in cui si trova il giocatore)
  const inB = extra.inBuilding;
  const seenB = new Set();
  if (!pocket) for (const lot of lotsV) for (const b of lot.blds) {
    if (seenB.has(b)) continue; seenB.add(b);
    if (b.x1 + 4 < tx0 || b.x0 - 4 > tx1 || b.y1 + 4 < ty0 || b.y0 - 4 > ty1) continue;
    if (b.canopy) drawCanopy(c, b, ox, oy, s, [camX * s - ox, camY * s - oy]);
    if (b.kind === 'bunker') continue; // la roccia col portale è già disegnata (drawBunker)
    if ((b.noRoof && b.kind !== 'cantiere') || b === inB || (inB && b.x0 === inB.x0 && b.y0 === inB.y0)) continue;
    if (b.poly) { // edifici reali: il tetto segue la sagoma vera
      if (b.volo) { drawHangar(c, b, ox, oy, s, innevato(lot) || extra.snow > .2); roofDoors(c, b, ox, oy, s, mods); continue; }
      if (SPECIALI.has(b.kind)) { drawSpeciale(c, b, centro(), ox, oy, s, innevato(lot) || extra.snow > .2); roofDoors(c, b, ox, oy, s, mods); continue; }
      c.save(); c.beginPath(); b.poly.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); c.clip();
      drawBuildingTop(c, b, ox, oy, s, lot.destr, innevato(lot) || extra.snow > .2); c.restore();
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = Math.max(1, s * .06); c.beginPath(); b.poly.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); c.stroke();
      roofDoors(c, b, ox, oy, s, mods); if (b.kind === 'armeria') drawRealSign(c, b, ox, oy, s);
    } else { drawBuildingTop(c, b, ox, oy, s, lot.destr, innevato(lot) || extra.snow > .2); if (!b.noRoof) roofDoors(c, b, ox, oy, s, mods); }
  }
  if (!pocket) for (const b of stalle(lotsV, tx0, ty0, tx1, ty1)) if (b !== inB) drawStalla(c, b, doorPose(b), stallaOf(b), ox, oy, s, performance.now()); // sopra tutti i tetti
  if (inB && !pocket) { // oscura l'esterno
    c.fillStyle = 'rgba(10,8,8,.45)';
    if (inB.poly) { c.beginPath(); c.rect(0, 0, W, H); inB.poly.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); c.fill('evenodd'); }
    else {
    const x = inB.x0 * s - ox, y = inB.y0 * s - oy, w = (inB.x1 - inB.x0 + 1) * s, h = (inB.y1 - inB.y0 + 1) * s;
    c.fillRect(0, 0, W, y); c.fillRect(0, y + h, W, H - y - h); c.fillRect(0, y, x, h); c.fillRect(x + w, y, W - x - w, h); }
  }
  if (extra.hover) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.strokeRect(extra.hover[0] * s - ox + 1, extra.hover[1] * s - oy + 1, s - 2, s - 2); c.lineWidth = 1; }
  // evidenzia la casella davanti
  if (extra.target) { c.strokeStyle = 'rgba(232,210,122,.8)'; c.lineWidth = 2; c.strokeRect(extra.target[0] * s - ox + 1, extra.target[1] * s - oy + 1, s - 2, s - 2); c.lineWidth = 1; }
  return { ox, oy, s };
}

// edifici con la sagoma vera: le loro caselle non si disegnano a quadretti (niente scalini fuori dal tetto)
function polyBlds(lot) { return lot.polyB || (lot.polyB = lot.blds.filter(b => b.poly && b.inside)); }
function polyAt(PB, x, y) { for (const b of PB) if (x >= b.x0 - 1 && x <= b.x1 + 1 && y >= b.y0 - 1 && y <= b.y1 + 1 && b.inside(x, y)) return b; return null; }
function outGround(b, mods) {
  if (b.outG) return b.outG;
  const cnt = {};
  for (let y = b.y0 - 2; y <= b.y1 + 2; y++) for (let x = b.x0 - 2; x <= b.x1 + 2; x++) { if (b.inside(x, y)) continue;
    const g = groundAt(x, y, mods); if (g === G.ROAD || g === G.WATER) continue; cnt[g] = (cnt[g] || 0) + 1; }
  let best = G.GRASS, n = 0; for (const [g, k] of Object.entries(cnt)) if (k > n) { n = k; best = +g; }
  return (b.outG = best);
}
// le stalle di cavalli nell'inquadratura, una volta sola anche se stanno su più lotti
function stalle(lots, tx0, ty0, tx1, ty1) { return [...new Set(lots.flatMap(l => l.blds))].filter(b => b.door && !b.noRoof && b.x1 + 6 >= tx0 && b.x0 - 6 <= tx1 && b.y1 + 6 >= ty0 && b.y0 - 6 <= ty1 && stallaOf(b)); }
// dove sta la porta sul filo della facciata: il centro della soglia, la direzione verso l'esterno, quanto muro c'è ai lati
export function doorPose(b) {
  const [dx, dy, w = 1] = b.door, hz = b.facing === 'top' || b.facing === 'bottom', cx = dx + (hz ? w : 1) / 2, cy = dy + (hz ? 1 : w) / 2;
  let [x, y, a] = { top: [cx, dy, -Math.PI / 2], bottom: [cx, dy + 1, Math.PI / 2], left: [dx, cy, Math.PI], right: [dx + 1, cy, 0] }[b.facing] || [cx, cy, Math.PI / 2], ends = [[b.x0, b.y0], [b.x1 + 1, b.y1 + 1]];
  if (b.poly) { const ne = nearestEdge(bgeom(b).E, x, y); if (ne && Math.hypot(ne.px - x, ne.py - y) < 1.6) { const e = Math.atan2(-ne.e.ny, -ne.e.nx); x = ne.px; y = ne.py; if (Math.cos(e - a) > .6) { a = e; ends = [[ne.e.ax, ne.e.ay], [ne.e.bx, ne.e.by]]; } } } // dritta lungo la facciata vera
  const side = ends.map(([ex, ey]) => (ex - x) * Math.sin(a) - (ey - y) * Math.cos(a));
  return { x, y, a, w, lo: Math.min(...side), hi: Math.max(...side) };
}
// le porte viste da fuori: un battente sul bordo del tetto e la soglia davanti
function roofDoors(c, b, ox, oy, s, mods) {
  if (!b.door) return;
  const [dx, dy] = b.door, { x, y, a, w } = doorPose(b);
  const o = tileAtR(dx, dy, mods).o, st = o === O.DOOR_OPEN ? 'aperta' : o === O.DOOR_BROKEN ? 'rotta' : o === O.DOOR_LOCKED && doorKnown(dx, dy) ? 'serratura' : 'chiusa';
  drawIngresso(c, x * s - ox, y * s - oy, a, w, s * 1.3, b, st);
}
// rumore a valori interpolato (0..1)
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, 61), b = hash(xi + 1, yi, 61), c = hash(xi, yi + 1, 61), d = hash(xi + 1, yi + 1, 61);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function groundAt(x, y, mods) { const lx = Math.floor(x / L), ly = Math.floor(y / L), lot = getLot(lx, ly, mods); return lot.g[(y - ly * L) * L + (x - lx * L)]; }
// ---------- interni realistici ----------
// orientamento dell'edificio (lato più lungo) e lati con la normale verso l'interno
function bgeom(b) {
  if (b.geo) return b.geo;
  const P = b.poly, E = []; let area = 0, best = 0, ang = 0;
  for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; area += x1 * y2 - x2 * y1; }
  const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], l = Math.hypot(bx - ax, by - ay); if (l < .05) continue;
    const ux = (bx - ax) / l, uy = (by - ay) / l; E.push({ ax, ay, bx, by, ux, uy, nx: -uy * sg, ny: ux * sg, l }); if (l > best) { best = l; ang = Math.atan2(uy, ux); } }
  return (b.geo = { E, ang });
}
function nearestEdge(E, x, y) { let best = null, bd = 1e9;
  for (const e of E) { const t = Math.max(0, Math.min(e.l, (x - e.ax) * e.ux + (y - e.ay) * e.uy)), px = e.ax + e.ux * t, py = e.ay + e.uy * t, d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = { e, px, py, t }; } }
  return best; }
// motivi dei pavimenti, in metri: parquet a doghe sfalsate, piastrelle con fughe, cemento
const floorPats = {};
function floorPat(c, g) {
  const k = g + '_' + T; if (floorPats[k] !== undefined) return floorPats[k];
  const s = T, cv = document.createElement('canvas'), x = cv.getContext('2d');
  if (g === G.WOOD) { cv.width = s * 2.4; cv.height = s * 1.2; const pw = s * .2;
    for (let r = 0; r * pw < cv.height; r++) { const off = (r * 0.37 % 1) * cv.width;
      for (let k2 = -1; k2 < 3; k2++) { const x0 = off + k2 * s * 1.2, hh = hash(r, k2 + 9, 77); x.fillStyle = `rgb(${120 + hh * 26 | 0},${84 + hh * 18 | 0},${52 + hh * 12 | 0})`; x.fillRect(((x0 % cv.width) + cv.width) % cv.width, r * pw, s * 1.2, pw); x.fillRect(((x0 % cv.width) + cv.width) % cv.width - cv.width, r * pw, s * 1.2, pw);
        x.fillStyle = 'rgba(40,24,12,.5)'; x.fillRect(((x0 % cv.width) + cv.width) % cv.width, r * pw, 1, pw); }
      x.fillStyle = 'rgba(40,24,12,.45)'; x.fillRect(0, r * pw, cv.width, 1);
      x.fillStyle = 'rgba(255,230,190,.06)'; x.fillRect(0, r * pw + 1, cv.width, 1); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(60,35,18,${.05 + hash(i, 2, 78) * .08})`; x.fillRect(hash(i, 3, 78) * cv.width, hash(i, 4, 78) * cv.height, s * (.2 + hash(i, 5, 78) * .5), 1); } }
  else if (g === G.TILES) { cv.width = cv.height = s; const n = 2, q = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const hh = hash(i, j, 79); x.fillStyle = `rgb(${196 + hh * 14 | 0},${192 + hh * 12 | 0},${182 + hh * 10 | 0})`; x.fillRect(i * q, j * q, q, q); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i * q + 1, j * q + 1, q - 2, 1); }
    x.fillStyle = 'rgba(90,85,78,.55)'; for (let i = 0; i <= n; i++) { x.fillRect(i * q - .5, 0, 1, s); x.fillRect(0, i * q - .5, s, 1); } }
  else if (g === G.CONC) { cv.width = cv.height = s * 3; x.fillStyle = '#7a7a7c'; x.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${hash(i, 1, 80) > .5 ? '255,255,255' : '0,0,0'},${.03 + hash(i, 2, 80) * .05})`; x.beginPath(); x.arc(hash(i, 3, 80) * cv.width, hash(i, 4, 80) * cv.height, 1 + hash(i, 5, 80) * s * .4, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, cv.width, 1); x.fillRect(0, 0, 1, cv.height); }
  else return (floorPats[k] = null);
  return (floorPats[k] = c.createPattern(cv, 'repeat'));
}
const WALL_IN = { castello: '#b9b1a1', barcone: '#a9794c', capannone: '#9a9c9e', box: '#9a9c9e', fienile: '#8a7055', maneggio: '#8a7055', chiesa: '#d8cfbd' };
function drawInterior(c, b, ox, oy, s, mods) {
  const { E, ang } = bgeom(b), P = b.poly;
  const poly = () => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); };
  const tAt = (x, y) => tileAtR(x, y, mods);
  c.save(); poly(); c.clip();
  // 1. pavimenti: motivo continuo, ruotato come l'edificio
  const deg = ang * 180 / Math.PI, M = new DOMMatrix().translate(b.x0 * s - ox, b.y0 * s - oy).rotate(b.pocket ? 0 : deg);
  for (let y = b.y0 - 1; y <= b.y1 + 1; y++) for (let x = b.x0 - 1; x <= b.x1 + 1; x++) {
    if (!b.inside(x, y)) continue;
    const t = tAt(x, y); let g = t.g;
    if (t.o === O.WALL || t.o === O.WINDOW || (t.o >= O.DOOR && t.o <= O.DOOR && 0)) { // sotto i muri: il pavimento della stanza accanto
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = tAt(x + dx, y + dy); if (b.inside(x + dx, y + dy) && u.o !== O.WALL && u.o !== O.WINDOW) { g = u.g; break; } } }
    const pt = floorPat(c, g);
    if (pt) { pt.setTransform(M); c.fillStyle = pt; } else c.fillStyle = (GROUND[g] || GROUND[G.WOOD])[0];
    c.fillRect(x * s - ox - .5, y * s - oy - .5, s + 1, s + 1);
  }
  // 2. ombra morbida lungo i muri (luce che arriva meno negli angoli)
  for (const [w, a] of [[3.2, .1], [2.4, .12], [1.8, .16]]) { poly(); c.lineWidth = w * s; c.strokeStyle = `rgba(20,14,10,${a})`; c.lineJoin = 'round'; c.stroke(); }
  // 2b. arredi che non ingombrano: tappeti, sedie attorno ai tavoli, piante, roba sparsa (cassetti svuotati in fretta)
  drawDecor(c, b, ox, oy, s, tAt);
  if (b.pocket) { drawPocket(c, b, ox, oy, s, tAt); c.restore(); c.lineWidth = 1; c.lineCap = 'butt'; c.lineJoin = 'miter'; return; }
  // 3. tramezzi: muri sottili che uniscono i centri delle caselle di muro interne
  const inner = (x, y) => b.inside(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => b.inside(x + dx, y + dy));
  const isW = o => o === O.WALL || o === O.WINDOW;
  const isD = o => o === O.DOOR || o === O.DOOR_OPEN || o === O.DOOR_LOCKED || o === O.DOOR_BROKEN;
  const wcol = WALL_IN[b.stalla ? 'maneggio' : b.kind] || '#e3dbcc', segs = [], doors = [];
  for (let y = b.y0 - 1; y <= b.y1 + 1; y++) for (let x = b.x0 - 1; x <= b.x1 + 1; x++) {
    if (!inner(x, y)) continue; const o = tAt(x, y).o;
    if (isD(o)) { doors.push([x, y, o, false]); continue; }
    if (o !== O.WALL) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const n = tAt(x + dx, y + dy).o; if (!b.inside(x + dx, y + dy)) continue;
      if (isW(n) || isD(n)) { if (dx > 0 || dy > 0 || !inner(x + dx, y + dy)) segs.push([x + .5, y + .5, x + .5 + dx * (inner(x + dx, y + dy) ? 1 : 1.2), y + .5 + dy * (inner(x + dx, y + dy) ? 1 : 1.2), isD(n) ? .5 : 1]); } }
    segs.push([x + .5, y + .5, x + .5, y + .5, 1]);
  }
  c.lineCap = 'square';
  for (const [k, col, wd] of [[0, 'rgba(40,32,26,.55)', .5], [1, wcol, .36]]) { c.strokeStyle = col; c.lineWidth = wd * s;
    c.beginPath(); for (const [x1, y1, x2, y2, f] of segs) { const ex = x1 + (x2 - x1) * f, ey = y1 + (y2 - y1) * f; c.moveTo(x1 * s - ox, y1 * s - oy); c.lineTo(ex * s - ox + (ex === x1 && ey === y1 ? .01 : 0), ey * s - oy); } c.stroke(); }
  // 4. muro perimetrale: spesso, dritto lungo la sagoma vera
  poly(); c.lineJoin = 'miter'; c.lineWidth = 2.1 * s; c.strokeStyle = '#4a4038'; c.stroke();
  poly(); c.lineWidth = 1.85 * s; c.strokeStyle = wcol; c.stroke();
  poly(); c.lineWidth = .5 * s; c.strokeStyle = 'rgba(0,0,0,.08)'; c.stroke();
  // 5. finestre e porte sul perimetro, allineate al lato più vicino
  for (let y = b.y0 - 1; y <= b.y1 + 1; y++) for (let x = b.x0 - 1; x <= b.x1 + 1; x++) {
    if (!b.inside(x, y) || inner(x, y)) continue; const o = tAt(x, y).o;
    if (o !== O.WINDOW && !isD(o)) continue;
    const ne = nearestEdge(E, x + .5, y + .5); if (!ne) continue;
    const { e } = ne, cx = ne.px + e.nx * .47, cy = ne.py + e.ny * .47;
    c.save(); c.translate(cx * s - ox, cy * s - oy); c.rotate(Math.atan2(e.uy, e.ux));
    if (o === O.WINDOW) { const L2 = 1.1 * s, T2 = .95 * s, broken = hash(x, y, 4) < .15;
      c.fillStyle = '#efeae0'; c.fillRect(-L2 / 2 - 2, -T2 / 2, L2 + 4, T2);
      const gr = c.createLinearGradient(0, -T2 / 2, 0, T2 / 2); gr.addColorStop(0, '#a9c6d4'); gr.addColorStop(1, '#58798a');
      c.fillStyle = gr; c.fillRect(-L2 / 2 + 2, -T2 * .18, L2 - 4, T2 * .36); if (broken) { c.fillStyle = 'rgba(20,26,30,.55)'; c.fillRect(-L2 * .1, -T2 * .18, L2 * .4, T2 * .36); c.strokeStyle = 'rgba(230,240,245,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-L2 * .1, -T2 * .18); c.lineTo(L2 * .05, 0); c.lineTo(-L2 * .05, T2 * .18); c.moveTo(L2 * .05, 0); c.lineTo(L2 * .3, -T2 * .1); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.45)'; if (!broken) c.fillRect(-L2 / 2 + 4, -T2 * .14, L2 * .25, 2);
      c.fillStyle = '#efeae0'; c.fillRect(-1, -T2 * .18, 2, T2 * .36);
      c.fillStyle = '#b9b0a2'; c.fillRect(-L2 / 2 - 2, T2 * .3, L2 + 4, T2 * .12); // davanzale interno
    } else drawDoorV(c, s, o, x, y, true);
    c.restore();
  }
  // porte interne, orientate sul tramezzo
  for (const [x, y, o] of doors) { const hz = isW(tAt(x - 1, y).o) || isW(tAt(x + 1, y).o);
    c.save(); c.translate((x + .5) * s - ox, (y + .5) * s - oy); if (!hz) c.rotate(Math.PI / 2); drawDoorV(c, s, o, x, y, false); c.restore(); }
  c.restore();
  c.lineWidth = 1; c.lineCap = 'butt'; c.lineJoin = 'miter';
}
// gli interni a sé: muri pieni quanto la casella (quello che vedi è quello che ti ferma), arredi, finestre, porte e l'uscita
const DOORS = new Set([O.DOOR, O.DOOR_OPEN, O.DOOR_LOCKED, O.DOOR_BROKEN, O.SBARRATA]);
const NOME_O = Object.fromEntries(Object.entries(O).map(([k, v]) => [v, k])), nomeDi = o => o >= O.STRUCT ? STRUCT_IDS[o - O.STRUCT] : NOME_O[o] || null; // come si chiama quello che c'è su una casella
function drawPocket(c, b, ox, oy, s, tAt) {
  const isW = (x, y) => { if (!b.inside(x, y)) return true; const o = tAt(x, y).o; return o === O.WALL || o === O.WINDOW; }, wcol = WALL_IN[b.stalla ? 'maneggio' : b.kind] || '#e3dbcc', X = x => x * s - ox, Y = y => y * s - oy;
  const each = f => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) f(x, y, tAt(x, y).o); };
  // l'ombra dei muri sul pavimento
  each((x, y, o) => { if (o === O.WALL || o === O.WINDOW) return;
    if (isW(x, y - 1)) { const g = c.createLinearGradient(0, Y(y), 0, Y(y) + s * .6); g.addColorStop(0, 'rgba(15,10,6,.42)'); g.addColorStop(1, 'rgba(15,10,6,0)'); c.fillStyle = g; c.fillRect(X(x), Y(y), s + .5, s * .6); }
    if (isW(x - 1, y)) { const g = c.createLinearGradient(X(x), 0, X(x) + s * .4, 0); g.addColorStop(0, 'rgba(15,10,6,.32)'); g.addColorStop(1, 'rgba(15,10,6,0)'); c.fillStyle = g; c.fillRect(X(x), Y(y), s * .4, s + .5); } });
  drawArredi(c, b, ox, oy, s, tAt, (o, s2, tx, ty) => drawFurniture(c, o, 0, 0, s2, tx, ty));
  if (b.kind === 'castello') drawRovine(c, b, X, Y, s, (x, y) => nomeDi(tAt(x, y).o), isW);
  // muri
  each((x, y, o) => { if (o !== O.WALL && o !== O.WINDOW && !(DOORS.has(o))) return; if (DOORS.has(o)) return; c.fillStyle = wcol; c.fillRect(X(x) - .5, Y(y) - .5, s + 1, s + 1); });
  if (b.kind === 'castello') each((x, y, o) => { if (o === O.WALL && [-1, 0, 1].every(i => [-1, 0, 1].every(j => isW(x + i, y + j)))) { c.fillStyle = '#15120f'; c.fillRect(X(x) - .5, Y(y) - .5, s + 1, s + 1); } }); // la roccia fra il castello e i sotterranei
  each((x, y, o) => { if (o !== O.WALL && o !== O.WINDOW) return; const e = Math.max(1.5, s * .09);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { if (isW(x + dx, y + dy)) continue; c.fillStyle = '#4a4038';
      if (dy) c.fillRect(X(x) - .5, dy < 0 ? Y(y) : Y(y) + s - e, s + 1, e); else c.fillRect(dx < 0 ? X(x) : X(x) + s - e, Y(y) - .5, e, s + 1); } });
  // finestre: nello spessore del muro, dritte lungo la parete
  const sani = b.kind === 'isola' && rifatta('infissi');
  each((x, y, o) => { if (o !== O.WINDOW) return; const hz = isW(x - 1, y) && isW(x + 1, y), broken = b.kind === 'castello' ? !restaurato('infissi') && hash(x & 4095, y & 4095, 4) < .8 : !sani && hash(x & 4095, y & 4095, 4) < .15;
    c.save(); c.translate(X(x) + s / 2, Y(y) + s / 2); if (!hz) c.rotate(Math.PI / 2); c.fillStyle = '#f4efe4'; c.fillRect(-s / 2 - .5, -s * .3, s + 1, s * .6);
    const g = c.createLinearGradient(0, -s * .2, 0, s * .2); g.addColorStop(0, '#b3cedb'); g.addColorStop(1, '#5f8294'); c.fillStyle = g; c.fillRect(-s * .46, -s * .2, s * .92, s * .4); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-s * .4, -s * .14, s * .2, s * .28); c.fillStyle = '#f4efe4'; c.fillRect(-s * .025, -s * .2, s * .05, s * .4);
    if (broken) { c.fillStyle = 'rgba(18,24,28,.7)'; c.beginPath(); c.moveTo(-s * .3, -s * .2); c.lineTo(s * .3, -s * .15); c.lineTo(s * .1, s * .2); c.lineTo(-s * .15, s * .1); c.fill(); }
    c.restore(); });
  if (b.kind === 'castello') drawRovine(c, b, X, Y, s, null, isW, true);
  // porte interne
  const isEx = (x, y) => { const o = tAt(x, y).o; return o === O.USCITA || o === O.SBARRATA && !!barrOf(x, y)?.ex; };
  each((x, y, o) => { if (!DOORS.has(o) || isEx(x, y)) return; if (o === O.SBARRATA) o = O.DOOR; const hz = isW(x - 1, y) || isW(x + 1, y); c.save(); c.translate(X(x) + s / 2, Y(y) + s / 2); if (!hz) c.rotate(Math.PI / 2); drawDoorV(c, s, o, x, y, true); c.restore(); });
  // l'uscita: il vano aperto sulla luce di fuori, lo zerbino e una freccia
  const [ex, ey] = b.door; let ew = 1; while (isEx(ex + ew, ey)) ew++;
  const gx = X(ex), gy = Y(ey), gw = ew * s; c.fillStyle = '#2c241d'; c.fillRect(gx, gy, gw, s);
  { const g = c.createLinearGradient(0, gy, 0, gy + s); g.addColorStop(0, '#7c8a90'); g.addColorStop(1, '#dfe9ec'); c.fillStyle = g; c.fillRect(gx + s * .1, gy + s * .1, gw - s * .2, s * .95); }
  if (!shutOf(b)) { const g = c.createLinearGradient(0, gy, 0, gy - s * 2.2); g.addColorStop(0, 'rgba(225,238,242,.34)'); g.addColorStop(1, 'rgba(225,238,242,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(gx + s * .1, gy); c.lineTo(gx + gw - s * .1, gy); c.lineTo(gx + gw + s * .5, gy - s * 2.2); c.lineTo(gx - s * .5, gy - s * 2.2); c.fill(); }
  c.fillStyle = '#6a4a30'; c.fillRect(gx - s * .04, gy, s * .14, s); c.fillRect(gx + gw - s * .1, gy, s * .14, s);
  c.fillStyle = '#6b3a2c'; c.fillRect(gx + s * .08, gy - s * .72, gw - s * .16, s * .56); c.strokeStyle = '#c9a36a'; c.lineWidth = Math.max(1, s * .05); c.strokeRect(gx + s * .16, gy - s * .64, gw - s * .32, s * .4);
  c.fillStyle = '#2a5a3a'; c.beginPath(); c.moveTo(gx + gw / 2 - s * .22, gy + s * .35); c.lineTo(gx + gw / 2 + s * .22, gy + s * .35); c.lineTo(gx + gw / 2, gy + s * .72); c.fill();
  if (shutOf(b)) { // chiusa: niente luce da fuori, i battenti e il chiavistello tirato
    c.fillStyle = '#2c241d'; c.fillRect(gx + s * .1, gy, gw - s * .2, s); c.fillStyle = '#7a5334'; c.fillRect(gx + s * .1, gy + s * .12, gw - s * .2, s * .4);
    c.fillStyle = 'rgba(255,220,170,.2)'; c.fillRect(gx + s * .1, gy + s * .12, gw - s * .2, s * .06);
    if (ew > 1) { c.fillStyle = '#3e2a1a'; c.fillRect(gx + gw / 2 - s * .02, gy + s * .12, s * .04, s * .4); }
    c.fillStyle = '#c9ced1'; c.fillRect(gx + gw / 2 - s * .26, gy + s * .26, s * .52, s * .11); c.fillStyle = '#7d868b'; c.fillRect(gx + gw / 2 - s * .3, gy + s * .21, s * .09, s * .21); c.fillRect(gx + gw / 2 + s * .21, gy + s * .21, s * .09, s * .21); }
  // le barricate: una per ogni tratto di porta
  each((x, y, o) => { if (o !== O.SBARRATA) return; const r = barrOf(x, y); if (!r) return;
    const sb = (a, d) => tAt(a, d).o === O.SBARRATA, vert = !(isW(x - 1, y) || isW(x + 1, y)) && !sb(x - 1, y) && !sb(x + 1, y), [dx, dy] = vert ? [0, 1] : [1, 0];
    if (sb(x - dx, y - dy)) return; let w = 1; while (sb(x + dx * w, y + dy * w)) w++;
    c.save(); c.translate(X(x) + (vert ? 1 : w) * s / 2, Y(y) + (vert ? w : 1) * s / 2); if (vert) c.rotate(Math.PI / 2); drawBarricata(c, w, s, r, performance.now()); c.restore(); });
}
function drawDecor(c, b, ox, oy, s, tAt) {
  const free = (x, y) => b.inside(x, y) && tAt(x, y).o === 0;
  const px = x => x * s - ox, py = y => y * s - oy;
  const rug = (x0, y0, w, h, col, col2) => { const X = px(x0), Y = py(y0), W = w * s, H = h * s;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(X + 2, Y + 3, W, H);
    c.fillStyle = col; c.fillRect(X, Y, W, H); c.strokeStyle = col2; c.lineWidth = s * .12; c.strokeRect(X + s * .18, Y + s * .18, W - s * .36, H - s * .36);
    c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.12)'; c.strokeRect(X + s * .32, Y + s * .32, W - s * .64, H - s * .64);
    c.fillStyle = 'rgba(240,230,210,.5)'; for (let i = 0; i < W; i += 3) { c.fillRect(X + i, Y - 2, 1, 2); c.fillRect(X + i, Y + H, 1, 2); } };
  const chair = (x, y, a) => { c.save(); c.translate(px(x + .5), py(y + .5)); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-s * .2 + 2, -s * .2 + 2, s * .4, s * .4);
    c.fillStyle = '#6e4c31'; c.fillRect(-s * .2, -s * .2, s * .4, s * .4); c.fillStyle = '#5a3d27'; c.fillRect(-s * .2, -s * .26, s * .4, s * .1); c.restore(); };
  const plant = (x, y) => { const X = px(x + .5), Y = py(y + .5); c.fillStyle = '#7a4a2e'; c.beginPath(); c.arc(X, Y, s * .2, 0, 7); c.fill();
    for (let k = 0; k < 7; k++) { const a = k * .9 + hash(x, y, 7), r = s * (.22 + hash(k, x, 8) * .12); c.fillStyle = k % 2 ? '#3f6b35' : '#56853f'; c.beginPath(); c.ellipse(X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .6, r * .55, r * .25, a, 0, 7); c.fill(); } };
  const junk = (x, y, k) => { const X = px(x + hash(x, y, 31) * .7 + .15), Y = py(y + hash(x, y, 32) * .7 + .15), a = hash(x, y, 33) * 6;
    c.save(); c.translate(X, Y); c.rotate(a);
    if (k < .4) { c.fillStyle = '#e9e5da'; c.fillRect(-s * .12, -s * .16, s * .24, s * .32); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 4; i++) c.fillRect(-s * .08, -s * .1 + i * s * .06, s * .16, 1); } // fogli
    else if (k < .7) { c.fillStyle = ['#5b6d86', '#8a3a32', '#6a6a52'][Math.floor(k * 30) % 3]; c.beginPath(); c.ellipse(0, 0, s * .3, s * .16, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-s * .2, -1, s * .4, 2); } // vestiti
    else { c.fillStyle = '#8a7a62'; c.fillRect(-s * .18, -s * .12, s * .36, s * .24); c.strokeStyle = '#5c4f3e'; c.lineWidth = 1; c.strokeRect(-s * .18, -s * .12, s * .36, s * .24); } // scatola
    c.restore(); };
  for (const r of b.rooms || []) {
    if (b.kind === 'castello' && r.t === 'trono') { rug((r.x0 + r.x1 + 1) / 2 - 1.5, r.y0 + .4, 3, r.y1 - r.y0 + .6, ...restaurato('trono') ? ['#8c2430', '#d9b15a'] : ['#54332f', '#6f5f40']); continue; }
    if (b.kind === 'castello' && r.t === 'cortile') { // quattro prati, e l'acciottolato fra l'uno e l'altro
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const w = 4.6, h = 4.4, x = r.x0 + .3 + i * (r.x1 - r.x0 + .4 - w), y = r.y0 + .3 + j * (r.y1 - r.y0 + .4 - h); c.fillStyle = '#8f8a7e'; c.fillRect(px(x) - s * .12, py(y) - s * .12, (w + .24) * s, (h + .24) * s); c.fillStyle = '#4f6e36'; c.fillRect(px(x), py(y), w * s, h * s);
        for (let k = 0; k < 60; k++) { c.fillStyle = k % 9 ? k & 1 ? '#5d7f40' : '#456230' : ['#e9e2c4', '#d98a94', '#c9b13f'][k % 3]; c.fillRect(px(x + .1 + hash(k, i * 2 + j, 1412) * (w - .3)), py(y + .1 + hash(k, i * 2 + j, 1413) * (h - .3)), s * .1, s * (k % 9 ? .2 : .1)); } }
      continue; }
    if (b.kind === 'castello' && (r.t === 'biblioteca' || r.t === 'cappella')) rug((r.x0 + r.x1 + 1) / 2 - 1, r.y0 + 2, 2, r.y1 - r.y0 - 2, r.t === 'cappella' ? '#3b3f6b' : '#6a2f2a', '#c9a36a');
    const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
    let tb = null; for (let y = r.y0; y <= r.y1 && !tb; y++) for (let x = r.x0; x <= r.x1; x++) if (tAt(x, y).o === O.TABLE && b.inside(x, y)) { tb = [x, y]; break; }
    if ((r.t === 'soggiorno' || r.t === 'camera') && w >= 4 && h >= 4) {
      const rw = Math.min(r.t === 'camera' ? 3 : 4, w - 2), rh = Math.min(3, h - 2), cx = tb ? tb[0] + .5 : (r.x0 + r.x1 + 1) / 2, cy = tb ? tb[1] + .5 : (r.y0 + r.y1 + 1) / 2;
      const pal = [['#7a2f2a', '#c9a36a'], ['#2f4a63', '#d8c9a8'], ['#5a4a33', '#b07a3a']][Math.floor(hash(r.x0, r.y0, 12) * 3)];
      rug(cx - rw / 2, cy - rh / 2, rw, rh, pal[0], pal[1]);
    }
    if (r.t === 'bagno') { for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (free(x, y) && hash(x, y, 13) < .2) { rug(x + .15, y + .2, .7, .5, '#7d97a8', '#e8eef2'); y = r.y1 + 1; break; } }
    if (!b.pocket && tb && (r.t === 'soggiorno' || r.t === 'cucina')) for (const [dx, dy, a] of [[-1, 0, -Math.PI / 2], [1, 0, Math.PI / 2], [0, -1, 0], [0, 1, Math.PI]]) if (free(tb[0] + dx, tb[1] + dy)) chair(tb[0] + dx, tb[1] + dy, a + Math.PI);
    if (!b.pocket && (r.t === 'soggiorno' || r.t === 'ufficio')) { const cs = [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]]; const [x, y] = cs[Math.floor(hash(r.x0, r.y1, 14) * 4)]; if (free(x, y)) plant(x, y); }
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const k = hash(x, y, 15); if (k < .09 && b.kind !== 'barcone' && !SPECIALI.has(b.kind) && !(b.kind === 'isola' && rifatta('sgombero')) && free(x, y) && !(tb && Math.abs(x - tb[0]) + Math.abs(y - tb[1]) <= 1)) junk(x, y, k / .09); }
  }
}
// porta vista dall'alto, nel sistema del muro (asse x lungo il muro, y attraverso)
function drawDoorV(c, s, o, x, y, outer) {
  const L2 = 1.0 * s, T2 = (outer ? .95 : .5) * s;
  const fl = floorPat(c, G.WOOD); c.fillStyle = '#6a4a30'; c.fillRect(-L2 / 2, -T2 / 2, L2, T2); // soglia
  c.fillStyle = '#3e332b'; c.fillRect(-L2 / 2 - 3, -T2 / 2, 3, T2); c.fillRect(L2 / 2, -T2 / 2, 3, T2); // stipiti
  if (o === O.DOOR || o === O.DOOR_LOCKED) {
    c.fillStyle = '#6b4a2f'; c.fillRect(-L2 / 2, -s * .06, L2, s * .12); c.fillStyle = 'rgba(255,220,170,.18)'; c.fillRect(-L2 / 2, -s * .06, L2, 2);
    c.fillStyle = '#d2b071'; c.beginPath(); c.arc(L2 / 2 - s * .12, 0, s * .045, 0, 7); c.fill();
    if (o === O.DOOR_LOCKED && doorKnown(x, y)) { c.fillStyle = '#e1c43c'; c.fillRect(-s * .1, -s * .12, s * .2, s * .16); c.strokeStyle = '#e1c43c'; c.lineWidth = 2; c.beginPath(); c.arc(0, -s * .12, s * .07, Math.PI, 0); c.stroke(); }
  } else if (o === O.DOOR_OPEN) {
    c.fillStyle = '#6b4a2f'; c.fillRect(-L2 / 2, s * .02, s * .1, L2 * .92);
    c.strokeStyle = 'rgba(210,176,113,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(-L2 / 2, 0, L2 * .92, 0, Math.PI / 2); c.stroke();
  } else { c.fillStyle = '#6b4a2f'; c.save(); c.rotate(.5); c.fillRect(-L2 * .4, -s * .06, L2 * .8, s * .12); c.restore(); c.fillStyle = '#8a7660'; c.fillRect(-L2 * .3, s * .2, 4, 3); c.fillRect(L2 * .2, -s * .25, 3, 4); }
}
function tileAtR(x, y, mods) { const lx = Math.floor(x / L), ly = Math.floor(y / L), lot = getLot(lx, ly, mods), i = (y - ly * L) * L + (x - lx * L); return { g: lot.g[i], o: lot.o[i] }; }
// strade reali disegnate come linee continue sopra le caselle: niente più gradini sulle strade oblique.
// Le caselle restano quelle del gioco (dove si cammina); il disegno copre i loro bordi a scaletta.
const pats = {};
function pat(c, g, ox, oy) {
  const k = 'p' + g + '_' + T; if (!pats[k]) pats[k] = c.createPattern(sprites['g' + g][0], 'repeat');
  pats[k].setTransform(new DOMMatrix().translate(-ox, -oy)); return pats[k];
}
// nell'acqua: un velo sopra il corpo (dove è alta restano fuori la testa e il collo, del cavallo la groppa) e i cerchi che si allargano
export function drawInWater(c, x, y, s, dir, depth, horse, moving) {
  const deep = depth > 1, u = s * 1.4, t = performance.now() / 1000;
  c.save(); c.translate(x, y); c.rotate(dir);
  const rx = horse ? u * 1.25 : u * .62, ry = horse ? u * .5 : u * .5;
  c.fillStyle = `rgba(39,89,122,${deep ? (horse ? .5 : .78) : .32})`;
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.283); c.ellipse(horse ? 0 : u * .02, 0, horse ? u * .34 : u * .19, horse ? u * .3 : u * .19, 0, 0, 6.283); c.fill('evenodd');
  c.lineWidth = Math.max(1, s * .05);
  for (let i = 0; i < 3; i++) { const k = (t * (moving ? .9 : .4) + i / 3) % 1; c.strokeStyle = `rgba(200,225,235,${(1 - k) * .45})`; c.beginPath(); c.ellipse(moving ? -rx * .3 * k : 0, 0, rx * (.8 + k * .8), ry * (.8 + k * .8), 0, 0, 6.283); c.stroke(); }
  c.restore();
}
// ponti: i pezzi di strada che passano sull'acqua, come quadrilateri in caselle. Li prepara drawLocal a ogni scena.
let ponti = [], ombre = []; // ombre: la striscia d'acqua lungo il bordo in ombra di ogni ponte
function trovaPonti(lotsV, mods, tx0, ty0, tx1, ty1) {
  ombre = []; const M = new Map(); for (const l of lotsV) if (l.over) M.set(l.lx + ',' + l.ly, l); if (!M.size) return [];
  const over = (x, y) => { const lx = Math.floor(x / L), ly = Math.floor(y / L); return !!M.get(lx + ',' + ly)?.over[(Math.floor(y) - ly * L) * L + Math.floor(x) - lx * L]; }, out = [];
  for (const r of realRoadsIn(tx0 - 8, ty0 - 8, tx1 + 8, ty1 + 8)) { if (r.f === 't') continue; const [cls, wd, p] = r;
    for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k]; if (Math.max(a[0], b[0]) < tx0 - 8 || Math.min(a[0], b[0]) > tx1 + 8 || Math.max(a[1], b[1]) < ty0 - 8 || Math.min(a[1], b[1]) > ty1 + 8) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, n = Math.ceil(l), o = wd / 2 + 1;
      const gAt = q => groundAt(Math.floor((a[0] + b[0]) / 2 - uy * q), Math.floor((a[1] + b[1]) / 2 + ux * q), mods), h = wd / 2 + (roadHasWalk(cls) && (gAt(o) === G.WALK || gAt(-o) === G.WALK) ? 2.45 : 1.25), lato = ux - uy * .7 > 0 ? 1 : -1; // con i marciapiedi il ponte è più largo
      let j0 = -1;
      for (let j = 0; j <= n; j++) { const t = (j + .5) / n * l, x = a[0] + ux * t, y = a[1] + uy * t, on = j < n && [0, .42, -.42].some(q => over(x - uy * wd * q, y + ux * wd * q)); if (on && j0 < 0) j0 = j; if (on || j0 < 0) continue;
        const t0 = j0 / n * l, t1 = j / n * l, quad = L => L.map(([t, q]) => [a[0] + ux * t - uy * q, a[1] + uy * t + ux * q]); j0 = -1;
        out.push(quad([[t0 - .8, h], [t1 + .8, h], [t1 + .8, -h], [t0 - .8, -h]])); // un po' di margine, come i parapetti
        const om = quad([[t0, lato * h], [t1, lato * h], [t1, lato * (h + 1.1)], [t0, lato * (h + 1.1)]]); ombre.push(lato > 0 ? om : om.reverse()); } } }
  return out;
}
const pontePath = (c, q, r) => { q.forEach(([x, y], i) => i ? c.lineTo(x * r.s - r.ox, y * r.s - r.oy) : c.moveTo(x * r.s - r.ox, y * r.s - r.oy)); c.closePath(); };
// disegna quello che sta al livello dell'acqua: dove c'è un ponte resta coperto. r: { ox, oy, s }
export function sottoPonti(c, r, fn) {
  if (!ponti.length) return fn();
  c.save(); for (const q of ponti) { c.beginPath(); c.rect(-1e5, -1e5, 2e5, 2e5); pontePath(c, q, r); c.clip('evenodd'); }
  fn(); c.restore();
}
function ombraPonti(c, r) { // l'ombra del ponte sull'acqua e su chi ci passa sotto: fa vedere che il ponte sta più in alto
  if (ponti.length) sottoPonti(c, r, () => { c.fillStyle = 'rgba(8,16,26,.34)'; c.beginPath(); for (const q of ombre) pontePath(c, q, r); c.fill(); });
}
function drawRealRoads(c, lotsV, ox, oy, s, mods, tx0, ty0, tx1, ty1) {
  const roads = realRoadsIn(tx0 - 8, ty0 - 8, tx1 + 8, ty1 + 8), moli = realMoliIn(tx0 - 8, ty0 - 8, tx1 + 8, ty1 + 8); if (!roads.length && !moli.length) return;
  const vis = roads.filter(r => r.f !== 't' && r.box[2] + 12 > tx0 && r.box[0] - 12 < tx1 && r.box[3] + 12 > ty0 && r.box[1] - 12 < ty1); // le gallerie non si vedono
  const path = p => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); };
  const seg = (a, b) => { c.beginPath(); c.moveTo(a[0] * s - ox, a[1] * s - oy); c.lineTo(b[0] * s - ox, b[1] * s - oy); };
  const gAt = (x, y) => groundAt(Math.floor(x), Math.floor(y), mods);
  c.save();
  // gli edifici restano fuori dal disegno delle strade
  c.beginPath(); c.rect(0, 0, c.canvas.width * 4, c.canvas.height * 4); // con la vista allargata (in auto, dal terrazzo) l'area è più grande dello schermo
  const seenB = new Set();
  for (const lot of lotsV) for (const b of lot.blds) if (b.poly && !seenB.has(b)) { seenB.add(b); b.poly.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); }
  c.clip('evenodd');
  c.lineCap = 'round'; c.lineJoin = 'round';
  // 0. acque: prima tutte le sponde, poi l'acqua, così le linee di mezzo di un fiume largo non lasciano righe sull'acqua
  const waters = realWaterIn(tx0 - 8, ty0 - 8, tx1 + 8, ty1 + 8).filter(w => w.box[2] + 10 > tx0 && w.box[0] - 10 < tx1 && w.box[3] + 10 > ty0 && w.box[1] - 10 < ty1);
  const wPath = w => { if (w[0] !== 'area') return path(w[2]); c.beginPath(); for (const p of [w[1], ...(w[2] || [])]) { p.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); c.closePath(); } };
  for (const [col, wide] of [['rgba(58,66,34,.55)', 2.6], ['rgba(96,82,54,.8)', 1.7], ['#4d7f8e', 1.1]]) for (const w of waters) { // erba umida, riva di terra, acqua bassa sul bordo
    wPath(w); c.strokeStyle = col; c.lineWidth = ((w[0] === 'area' ? 0 : w[1]) + wide) * s; c.stroke(); }
  c.strokeStyle = c.fillStyle = pat(c, G.WATER, ox, oy);
  for (const w of waters) { wPath(w); if (w[0] === 'area') c.fill('evenodd'); else { c.lineWidth = w[1] * s; c.stroke(); } }
  // ponti: dove la strada passa sull'acqua, parapetti di cemento ai lati (di legno per i sentieri)
  const overAt = (x, y) => { const lx = Math.floor(x / L), ly = Math.floor(y / L), lot = lotsV.find(l => l.lx === lx && l.ly === ly); return !!lot?.over?.[(Math.floor(y) - ly * L) * L + Math.floor(x) - lx * L]; };
  if (lotsV.some(l => l.over)) { c.lineCap = 'butt';
    for (const [cls, wd, p] of vis) { const small = cls === 'path' || cls === 'footway' || cls === 'track' || cls === 'bridleway' || cls === 'cycleway' || cls === 'steps';
      for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k]; if (Math.max(a[0], b[0]) < tx0 || Math.min(a[0], b[0]) > tx1 || Math.max(a[1], b[1]) < ty0 || Math.min(a[1], b[1]) > ty1) continue;
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l)), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; let j0 = -1;
        for (let j = 0; j <= n; j++) { const on = j < n && overAt(...at((j + .5) / n)); if (on && j0 < 0) j0 = j; if (!on && j0 >= 0) {
          const e = .8 / (l || 1), q = [at(Math.max(0, j0 / n - e)), at(Math.min(1, j / n + e))];
          seg(...q); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = (wd + 3) * s; c.stroke(); seg(...q); c.strokeStyle = small ? '#7a5f3e' : '#a19d92'; c.lineWidth = (wd + 2.5) * s; c.stroke(); j0 = -1; } } } }
    c.lineCap = 'round'; }
  drawMoli(c, moli, ox, oy, s);
  // 1. marciapiedi: solo dove il gioco li ha messi (centri abitati), tratto per tratto
  const walkSegs = [];
  for (const r of vis) { const [cls, wd, p] = r; if (!roadHasWalk(cls)) continue;
    for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, o = wd / 2 + 1;
      if (gAt(mx + nx * o, my + ny * o) === G.WALK || gAt(mx - nx * o, my - ny * o) === G.WALK) walkSegs.push([a, b, wd]); } }
  c.strokeStyle = 'rgba(0,0,0,.35)'; for (const [a, b, wd] of walkSegs) { seg(a, b); c.lineWidth = (wd + 2 * 1.6 + 1.7) * s; c.stroke(); }
  c.strokeStyle = pat(c, G.WALK, ox, oy); for (const [a, b, wd] of walkSegs) { seg(a, b); c.lineWidth = (wd + 2 * 1.6 + 1.4) * s; c.stroke(); }
  c.strokeStyle = '#b6b2a8'; for (const [a, b, wd] of walkSegs) { seg(a, b); c.lineWidth = (wd + 1.75) * s; c.stroke(); } // cordolo
  // 2. sterrati e sentieri
  for (const r of vis) { const [cls, wd, p] = r; if (cls !== 'track' && cls !== 'path' && cls !== 'bridleway' && cls !== 'footway' && cls !== 'cycleway') continue;
    const dirt = cls === 'track' || cls === 'path' || cls === 'bridleway';
    path(p); c.strokeStyle = pat(c, dirt ? G.DIRT : G.GRAVEL, ox, oy); c.lineWidth = (wd + 1) * s; c.stroke();
    if (cls === 'track') { c.strokeStyle = 'rgba(40,28,18,.28)'; c.lineWidth = s * .35; c.setLineDash([s * 1.2, s * .5]);
      for (const sg of [-1, 1]) { c.beginPath(); p.forEach(([x, y], i) => { const q = p[Math.min(p.length - 1, i + 1)], o = p[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, X = (x - dy / l * sg * wd * .28) * s - ox, Y = (y + dx / l * sg * wd * .28) * s - oy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); }
      c.setLineDash([]); } }
  // 3. asfalto: prima un bordo scuro, poi la carreggiata, così gli incroci si fondono
  const asph = vis.filter(r => !['track', 'path', 'bridleway', 'footway', 'cycleway', 'steps', 'rail'].includes(r[0]));
  c.strokeStyle = 'rgba(20,20,22,.5)'; for (const [, wd, p] of asph) { path(p); c.lineWidth = (wd + 1.75) * s; c.stroke(); }
  c.strokeStyle = pat(c, G.ROAD, ox, oy); for (const [, wd, p] of asph) { path(p); c.lineWidth = (wd + 1.45) * s; c.stroke(); }
  // 4. segnaletica: mezzeria tratteggiata e linee di margine, interrotte vicino agli incroci (i tratti finiscono sempre a un incrocio)
  const trim = (p, cut, off = 0) => { // polilinea accorciata di 'cut' metri ai due capi e spostata di 'off' a lato
    let tot = 0; const Ls = []; for (let k = 1; k < p.length; k++) { const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); Ls.push(l); tot += l; }
    if (tot < cut * 2 + 2) return null;
    const out = []; let acc = 0;
    for (let k = 1; k < p.length; k++) { const l = Ls[k - 1], a = p[k - 1], b = p[k], ux = (b[0] - a[0]) / (l || 1), uy = (b[1] - a[1]) / (l || 1);
      const t0 = Math.max(0, cut - acc), t1 = Math.min(l, tot - cut - acc);
      if (t1 > t0) { if (!out.length) out.push([a[0] + ux * t0 - uy * off, a[1] + uy * t0 + ux * off]); out.push([a[0] + ux * t1 - uy * off, a[1] + uy * t1 + ux * off]); }
      acc += l; }
    return out.length > 1 ? out : null; };
  c.strokeStyle = 'rgba(226,222,204,.75)'; c.lineCap = 'butt';
  for (const [cls, wd, p] of asph) { if (wd < 5.5 || cls === 'service') continue;
    const m = trim(p, wd * .9 + 2); if (m) { path(m); c.lineWidth = s * .12; c.setLineDash([s * 3, s * 3]); c.stroke(); c.setLineDash([]); }
    if (cls === 'tertiary' || cls === 'secondary' || cls === 'primary') for (const sg of [-1, 1]) { const e = trim(p, wd * .9 + 4, sg * (wd / 2 + .2)); if (e) { path(e); c.lineWidth = s * .08; c.stroke(); } } }
  c.restore();
}
// segnaletica orizzontale: mezzeria tratteggiata, linee di margine, strisce pedonali
function roadMarks(c, lot, ox, oy, s, mods, tx0, ty0, tx1, ty1) {
  const { rt, rl, dirt } = lot.roads; if (dirt) return;
  const bx = lot.lx * L, by = lot.ly * L, urban = lot.cls === 50, g = (x, y) => groundAt(x, y, mods);
  c.fillStyle = 'rgba(225,222,205,.72)';
  if (rt && by + 4 >= ty0 && by <= ty1) for (let x = Math.max(bx, tx0); x < Math.min(bx + L, tx1 + 1); x++) {
    if (g(x, by - 1) === G.ROAD || g(x, by + 5) === G.ROAD || g(x, by + 2) !== G.ROAD) continue; // incrocio
    const px = x * s - ox, py = by * s - oy;
    if ((x & 3) < 2) c.fillRect(px, py + s * 2.45, s, s * .1);
    c.fillRect(px, py + s * .25, s, s * .07); c.fillRect(px, py + s * 4.68, s, s * .07);
  }
  if (rl && bx + 4 >= tx0 && bx <= tx1) for (let y = Math.max(by, ty0); y < Math.min(by + L, ty1 + 1); y++) {
    if (g(bx - 1, y) === G.ROAD || g(bx + 5, y) === G.ROAD || g(bx + 2, y) !== G.ROAD) continue;
    const px = bx * s - ox, py = y * s - oy;
    if ((y & 3) < 2) c.fillRect(px + s * 2.45, py, s * .1, s);
    c.fillRect(px + s * .25, py, s * .07, s); c.fillRect(px + s * 4.68, py, s * .07, s);
  }
  if (!urban) return;
  c.fillStyle = 'rgba(230,228,215,.8)';
  if (rt && rl) { // zebre appena fuori dall'incrocio
    for (let k = 0; k < 5; k++) { if (g(bx + 5, by + k) === G.ROAD) c.fillRect((bx + 5.2) * s - ox, (by + k + .25) * s - oy, s * 1.6, s * .5); if (g(bx + k, by + 5) === G.ROAD) c.fillRect((bx + k + .25) * s - ox, (by + 5.2) * s - oy, s * .5, s * 1.6); }
  }
}

function drawSubHexEdges(c, ox, oy, W, H, s) {
  const pxPerKm = s / TILE;
  const ckm = [(ox + W / 2) / pxPerKm, (oy + H / 2) / pxPerKm];
  const [q, r] = pixToHex(ckm[0], ckm[1], SUB);
  c.strokeStyle = 'rgba(232,210,122,.35)'; c.setLineDash([10, 8]); c.lineWidth = 2;
  for (const [dq, dr] of [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]) {
    const [hx, hy] = hexCenter(q + dq, r + dr, SUB);
    const cs = hexCorners(hx, hy, SUB);
    c.beginPath(); cs.forEach(([x, y], i) => { const X = x * pxPerKm - ox, Y = y * pxPerKm - oy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.stroke();
  }
  c.setLineDash([]); c.lineWidth = 1;
}

// buio + luci
let darkC;
let darkX = null;
export function drawDarkness(c, W, H, dark, lights, view) {
  if (dark <= 0.01) return;
  // tela del buio in memoria (willReadFrequently = disegnata dalla CPU): su alcune schede video le tele nascoste
  // grandi come lo schermo arrivavano vuote e di notte la mappa restava in piena luce. Se il contesto si perde, la rifà.
  if (!darkC || darkX.isContextLost?.()) { darkC = document.createElement('canvas'); darkX = darkC.getContext('2d', { willReadFrequently: true }); }
  // il buio si calcola a un terzo della risoluzione e poi si allarga: costa poco e i bordi della luce vengono morbidi da soli
  const q = 3, dw = Math.ceil(W / q), dh = Math.ceil(H / q);
  if (darkC.width !== dw || darkC.height !== dh) { darkC.width = dw; darkC.height = dh; }
  const d = darkX;
  d.setTransform(1 / q, 0, 0, 1 / q, 0, 0);
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
  d.fillStyle = `rgba(6,8,14,${dark})`; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  for (const l of lights) {
    const gr = d.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r), k = l.k ?? 1;
    if (l.poly) { // fascio della torcia: illumina fino in fondo e si ferma contro muri e ostacoli
      gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(0.55, `rgba(0,0,0,${k * .92})`); gr.addColorStop(0.85, `rgba(0,0,0,${k * .55})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      // bordo morbido: la luce sfuma di qualche decimetro oltre il bordo del poligono (penombra, non un taglio netto)
      d.save(); if (l.soft) d.filter = `blur(${Math.max(1, l.soft / q).toFixed(1)}px)`; d.beginPath(); l.poly.forEach(([x, y], i) => i ? d.lineTo(x, y) : d.moveTo(x, y)); d.closePath(); d.fillStyle = gr; d.fill(); d.restore(); continue; }
    gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(0.6, `rgba(0,0,0,${.7 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = gr; d.beginPath(); d.arc(l.x, l.y, l.r, 0, 7); d.fill();
  }
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(darkC, 0, 0, dw * q, dh * q); c.restore();
  // tinta calda della torcia: dove il fascio è più forte la luce è leggermente gialla
  for (const l of lights) if (l.poly && l.tint) { c.save(); c.beginPath(); l.poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
    const g2 = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .8); g2.addColorStop(0, `rgba(255,236,190,${.1 * dark})`); g2.addColorStop(1, 'rgba(255,236,190,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g2; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); c.restore(); }
  // bagliore caldo dei fuochi
  for (const l of lights) if (l.warm && l.poly) { // un camino: il bagliore riempie la stanza e sfuma sui muri (sulla tela piccola del buio, già usata)
    d.save(); d.clearRect(0, 0, W, H); d.globalCompositeOperation = 'source-over'; if (l.soft) d.filter = `blur(${Math.max(1, l.soft / q).toFixed(1)}px)`;
    const gr = d.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .8); gr.addColorStop(0, `rgba(255,140,50,${l.glow ?? .18})`); gr.addColorStop(1, 'rgba(255,140,50,0)'); d.fillStyle = gr;
    d.beginPath(); l.poly.forEach(([x, y], i) => i ? d.lineTo(x, y) : d.moveTo(x, y)); d.closePath(); d.fill(); d.restore();
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(darkC, 0, 0, dw * q, dh * q); c.restore(); }
  for (const l of lights) if (l.warm && !l.poly) { const gr = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .7); gr.addColorStop(0, 'rgba(255,140,50,.18)'); gr.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = gr; c.beginPath(); c.arc(l.x, l.y, l.r, 0, 7); c.fill(); }
}

// cenere radioattiva che cade
const flakes = [...Array(90)].map((_, i) => ({ x: hash(i, 1), y: hash(i, 2), z: 0.4 + hash(i, 3) * 0.8 }));
export function drawAsh(c, W, H, dt, amount) {
  if (amount <= 0) return;
  c.fillStyle = 'rgba(200,195,185,.55)';
  const n = Math.min(flakes.length, Math.round(flakes.length * amount));
  for (let i = 0; i < n; i++) {
    const f = flakes[i];
    f.y += dt * 0.03 * f.z; f.x += dt * 0.012 * f.z * Math.sin(f.y * 20 + i);
    if (f.y > 1) { f.y = 0; f.x = hash(i, f.x * 1000); }
    c.fillRect(((f.x % 1) + 1) % 1 * W, f.y * H, 2 * f.z, 2 * f.z);
  }
}
// pioggia: righe oblique grigio-azzurre, e un velo scuro
const drops = [...Array(260)].map((_, i) => ({ x: hash(i, 11), y: hash(i, 12), z: 0.5 + hash(i, 13) * 0.9 }));
export function drawRain(c, W, H, dt, k, wind = 0) {
  if (k <= 0) return;
  c.fillStyle = `rgba(18,22,28,${0.22 * k})`; c.fillRect(0, 0, W, H);
  const n = Math.round(drops.length * k);
  c.lineWidth = 1.2; c.strokeStyle = `rgba(160,175,190,${0.18 + 0.3 * k})`; c.beginPath();
  for (let i = 0; i < n; i++) {
    const d = drops[i];
    d.y += dt * 1.6 * d.z; d.x += dt * (0.25 + wind * 0.9) * d.z;
    if (d.y > 1) { d.y -= 1; d.x = hash(i, d.x * 1000 | 0); }
    const x = ((d.x % 1) + 1) % 1 * W, y = d.y * H, L = 14 * d.z;
    c.moveTo(x, y); c.lineTo(x - L * (0.16 + wind * 0.6), y - L);
  }
  c.stroke();
}
// pozzanghera: una macchia d'acqua scura e un riflesso giallo-verde, appena malato
export function drawPuddle(c, x, y, s, h, k) {
  const rx = s * (0.7 + h * 0.6) * (0.55 + 0.45 * k), ry = rx * (0.5 + h * 0.2), a = h * 3.1;
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = 'rgba(52,60,64,.55)'; c.beginPath(); c.ellipse(0, 0, rx * 1.08, ry * 1.12, 0, 0, 6.283); c.fill(); // bordo bagnato
  c.fillStyle = 'rgba(78,88,92,.75)'; c.beginPath(); c.ellipse(rx * .05, 0, rx * .9, ry * .85, 0, 0, 6.283); c.fill();
  c.fillStyle = 'rgba(112,124,126,.45)'; c.beginPath(); c.ellipse(-rx * .2, -ry * .15, rx * .45, ry * .3, 0, 0, 6.283); c.fill(); // il cielo grigio riflesso
  c.strokeStyle = 'rgba(176,196,104,.45)'; c.lineWidth = Math.max(1, s * .06); c.beginPath(); c.ellipse(rx * .1, ry * .1, rx * .6, ry * .45, 0, 0.3, 2.2); c.stroke(); // velo oleoso
  c.restore();
}
export const tileSize = () => T;
export { blocks };

// neve per terra: un velo bianco-azzurro, appena irregolare (cumuli e tracce)
export function drawSnowCover(c, W, H, a, ox = 0, oy = 0, s = 16) {
  c.fillStyle = `rgba(232,237,242,${a})`; c.fillRect(0, 0, W, H);
  c.fillStyle = `rgba(190,202,215,${a * .35})`;
  const g = 3 * s, x0 = Math.floor(ox / g), y0 = Math.floor(oy / g);
  for (let y = y0; y <= y0 + H / g + 1; y++) for (let x = x0; x <= x0 + W / g + 1; x++) { const h = hash(x, y, 77); if (h > .35) continue; c.beginPath(); c.ellipse(x * g - ox + h * g, y * g - oy + hash(y, x, 78) * g, g * (.3 + h), g * (.12 + h * .3), h * 6, 0, 6.283); c.fill(); }
}
// neve che cade: fiocchi lenti, spinti dal vento
const snowF = [...Array(420)].map((_, i) => ({ x: hash(i, 21), y: hash(i, 22), z: 0.4 + hash(i, 23) * 0.9 }));
export function drawSnow(c, W, H, dt, k, wind = 0) {
  if (k <= 0) return;
  c.fillStyle = `rgba(200,206,214,${0.12 * k + wind * 0.12})`; c.fillRect(0, 0, W, H); // la neve fitta toglie luce e orizzonte
  c.fillStyle = 'rgba(245,248,252,.85)';
  const n = Math.round(snowF.length * Math.min(1, k * (1 + wind)));
  for (let i = 0; i < n; i++) {
    const f = snowF[i];
    f.y += dt * (0.08 + 0.1 * wind) * f.z; f.x += dt * (0.02 * Math.sin(f.y * 9 + i) + wind * 0.5) * f.z;
    if (f.y > 1) { f.y -= 1; f.x = hash(i, f.x * 1000 | 0); }
    const r = 1 + 1.6 * f.z;
    c.fillRect(((f.x % 1) + 1) % 1 * W, f.y * H, r, r);
  }
}
// nebbia: chiara intorno a te, un muro lattiginoso oltre poche decine di metri
export function drawFog(c, W, H, f, s, dark = 0, x = W / 2, y = H / 2) {
  if (f <= 0) return;
  const r0 = s * 6, r1 = s * (40 - 28 * f), col = dark > .5 ? '40,44,48' : '196,200,204';
  const gr = c.createRadialGradient(x, y, r0, x, y, Math.max(r0 + 1, r1));
  gr.addColorStop(0, `rgba(${col},${0.1 * f})`); gr.addColorStop(1, `rgba(${col},${0.88 * f})`);
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
}

// un veicolo visto dall'alto, centrato in (px, py), lungo l'asse ang
const VSHAPE = { // [cofano davanti, inizio tetto, fine tetto, tipo]
  utilitaria: [.2, .32, .8], berlina: [.24, .36, .76], fuoristrada: [.18, .3, .9], furgone: [.16, .24, .97], camper: [.12, .22, .98], roulotte: [0, .04, .96], trattore: [0, 0, 0], ape: [0, 0, 0], motorino: [0, 0, 0],
};
export function drawVehicle(c, v, px, py, s) {
  const d = VEHD[v.type]; if (!d) return;
  const Lp = d.l * s, Wp = d.w * s, x = -Lp / 2, y = -Wp / 2, col = v.c || '#888';
  c.save(); c.translate(px, py); c.rotate(v.ang);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(x + s * .12, y + s * .16, Lp, Wp, s * .3); c.fill();
  const wheel = (wx, wy, l = .7, w = .28) => { c.fillStyle = '#141414'; c.fillRect(wx - l * s / 2, wy - w * s / 2, l * s, w * s); };
  if (v.type === 'motorino') {
    wheel(x + Lp * .15, 0, .5, .14); wheel(x + Lp * .85, 0, .5, .14);
    c.fillStyle = col; c.beginPath(); c.roundRect(x + Lp * .2, y + Wp * .2, Lp * .6, Wp * .6, s * .15); c.fill();
    c.fillStyle = '#222'; c.fillRect(x + Lp * .3, y + Wp * .3, Lp * .3, Wp * .4); c.fillStyle = '#999'; c.fillRect(x + Lp * .78, y, s * .08, Wp); // manubrio
    c.restore(); return;
  }
  if (v.type === 'trattore') {
    wheel(x + Lp * .25, y + s * .1, 1.3, .55); wheel(x + Lp * .25, y + Wp - s * .1, 1.3, .55); wheel(x + Lp * .82, y + s * .25, .8, .35); wheel(x + Lp * .82, y + Wp - s * .25, .8, .35);
    c.fillStyle = col; c.beginPath(); c.roundRect(x + Lp * .45, y + Wp * .3, Lp * .52, Wp * .4, s * .15); c.fill(); // cofano
    c.fillStyle = shade(col, -.25); c.fillRect(x + Lp * .08, y + Wp * .18, Lp * .4, Wp * .64); // cabina
    c.fillStyle = 'rgba(30,40,45,.85)'; c.fillRect(x + Lp * .14, y + Wp * .26, Lp * .28, Wp * .48);
    c.fillStyle = '#333'; c.fillRect(x + Lp * .62, y + Wp * .44, s * .18, s * .18); // marmitta
    c.restore(); return;
  }
  if (v.type === 'ape') {
    wheel(x + Lp * .85, 0, .5, .18); wheel(x + Lp * .18, y + s * .05, .55, .2); wheel(x + Lp * .18, y + Wp - s * .05, .55, .2);
    c.fillStyle = col; c.beginPath(); c.roundRect(x + Lp * .58, y + Wp * .12, Lp * .4, Wp * .76, s * .35); c.fill();
    c.fillStyle = '#1f2a31'; c.fillRect(x + Lp * .86, y + Wp * .22, Lp * .08, Wp * .56);
    c.fillStyle = '#6b5b44'; c.fillRect(x + Lp * .02, y + Wp * .05, Lp * .54, Wp * .9); c.strokeStyle = '#4a3f30'; c.strokeRect(x + Lp * .02, y + Wp * .05, Lp * .54, Wp * .9); // cassone
    c.restore(); return;
  }
  if (v.type === 'rimorchio') { // la metà davanti ha il tetto, dietro è aperto: si vedono la paglia e le groppe
    for (const k of [.4, .58]) { wheel(x + Lp * k, y, .6, .24); wheel(x + Lp * k, y + Wp, .6, .24); }
    c.strokeStyle = '#4a4a48'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(x + Lp, y + Wp * .25); c.lineTo(x + Lp + s * .6, 0); c.lineTo(x + Lp, y + Wp * .75); c.stroke(); // timone a V
    c.fillStyle = shade(col, -.3); c.beginPath(); c.roundRect(x, y, Lp, Wp, [s * .08, s * .5, s * .5, s * .08]); c.fill();
    const ix = x + s * .14, iy = y + s * .12, iw = Lp - s * .5, ih = Wp - s * .24;
    c.fillStyle = '#b59a5c'; c.fillRect(ix, iy, iw, ih);
    c.strokeStyle = '#d8c283'; c.lineWidth = Math.max(1, s * .03); for (let k = 0; k < 26; k++) { const a = k * 2.4, sx = ix + iw * ((k * .381) % 1) * .94, sy = iy + ih * ((k * .618) % 1) * .94; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * s * .16, sy + Math.sin(a) * s * .1); c.stroke(); }
    c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip(); (v.hc || []).forEach((coat, k) => drawMount(c, x + Lp * .47, Wp * (k ? .22 : -.22), s * 1.3, 0, coat, false, 0)); c.restore();
    c.fillStyle = '#6a6a66'; c.fillRect(ix, -s * .04, iw, s * .08); // il battifianco fra i due posti
    const gr = c.createLinearGradient(0, y, 0, y + Wp); gr.addColorStop(0, shade(col, .12)); gr.addColorStop(.5, shade(col, .2)); gr.addColorStop(1, shade(col, -.2));
    c.fillStyle = gr; c.beginPath(); c.roundRect(x + Lp * .52, y, Lp * .48, Wp, [0, s * .5, s * .5, 0]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.16)'; for (const k of [.62, .73, .84]) { c.beginPath(); c.moveTo(x + Lp * k, y + s * .06); c.lineTo(x + Lp * k, y + Wp - s * .06); c.stroke(); }
    c.fillStyle = 'rgba(40,50,58,.7)'; for (const q of [.2, .58]) c.fillRect(x + Lp * .66, y + Wp * q, Lp * .12, Wp * .22); // le botole sul tetto
    c.fillStyle = shade(col, -.15); c.fillRect(x - s * .06, y + Wp * .04, s * .16, Wp * .92); // la rampa, chiusa
    c.fillStyle = '#8b1c1c'; c.fillRect(x - s * .08, y + Wp * .06, s * .08, Wp * .12); c.fillRect(x - s * .08, y + Wp * .82, s * .08, Wp * .12);
    c.restore(); return;
  }
  const [hood, r0, r1] = VSHAPE[v.type] || [.2, .3, .8];
  if (!d.trailer) for (const [a, b] of [[.18, 0], [.18, 1], [.8, 0], [.8, 1]]) wheel(x + Lp * a, b ? y + Wp : y);
  else { wheel(x + Lp * .5, y); wheel(x + Lp * .5, y + Wp); c.strokeStyle = '#555'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(x + Lp, 0); c.lineTo(x + Lp + s * .7, 0); c.stroke(); }
  const gr = c.createLinearGradient(0, y, 0, y + Wp); gr.addColorStop(0, shade(col, .15)); gr.addColorStop(.5, col); gr.addColorStop(1, shade(col, -.22));
  c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, Lp, Wp, s * (v.type === 'fuoristrada' ? .15 : .35)); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke();
  // tetto e vetri (il davanti è verso +x)
  const fx = x + Lp * (1 - hood), rx0 = x + Lp * (1 - r1), rx1 = x + Lp * (1 - r0);
  c.fillStyle = '#1f2a31';
  if (!d.trailer) { c.beginPath(); c.moveTo(rx1, y + Wp * .14); c.lineTo(fx, y + Wp * .1); c.lineTo(fx, y + Wp * .9); c.lineTo(rx1, y + Wp * .86); c.closePath(); c.fill(); } // parabrezza
  c.fillStyle = shade(col, .08); c.fillRect(rx0, y + Wp * .14, rx1 - rx0, Wp * .72); // tetto
  if (v.type === 'camper' || d.trailer) { c.fillStyle = 'rgba(40,50,58,.8)'; c.fillRect(rx0 + Lp * .2, y + Wp * .3, Lp * .14, Wp * .4); c.fillStyle = shade(col, -.12); c.fillRect(x + Lp * .1, y + Wp * .02, Lp * .5, Wp * .07); } // oblò e tendalino
  if (v.type === 'fuoristrada') { c.fillStyle = '#2a2a2a'; c.fillRect(x - s * .15, y + Wp * .3, s * .2, Wp * .4); c.strokeStyle = 'rgba(0,0,0,.35)'; for (let k = .2; k < .8; k += .15) { c.beginPath(); c.moveTo(rx0, y + Wp * k); c.lineTo(rx1, y + Wp * k); c.stroke(); } } // ruota di scorta e portapacchi
  if (!d.trailer) { c.fillStyle = v.on ? '#fff6c8' : '#d8d4c0'; c.fillRect(x + Lp - s * .1, y + Wp * .1, s * .1, Wp * .16); c.fillRect(x + Lp - s * .1, y + Wp * .74, s * .1, Wp * .16); } // fari
  c.fillStyle = '#8b1c1c'; c.fillRect(x, y + Wp * .1, s * .08, Wp * .16); c.fillRect(x, y + Wp * .74, s * .08, Wp * .16);
  if (v.ecu === 0 && !v.old) { c.fillStyle = 'rgba(120,110,100,.18)'; c.fillRect(x, y, Lp, Wp); } // polvere e cenere: ferma da giorni
  c.restore();
}

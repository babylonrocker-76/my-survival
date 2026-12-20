// Disegno della schermata di gioco dall'alto.
import { G, O, L, getLot, STRUCT_IDS, blocks } from './local.js';
import { hash, hexCenter, hexCorners, SUB, TILE, pixToHex } from './world.js';

const GROUND = {
  [G.GRASS]: ['#59633a', '#636d40', '#4f5934'], [G.FIELD]: ['#7a6a48', '#6f5f40', '#84734f'], [G.ROAD]: ['#3e3f41', '#434446', '#3a3b3d'],
  [G.WALK]: ['#8a8781', '#827f79', '#918e88'], [G.WOOD]: ['#6e5038', '#77573d', '#684a33'], [G.TILES]: ['#a8a49a', '#9f9b91', '#b0aca2'],
  [G.CONC]: ['#76767a', '#6f6f73', '#7c7c80'], [G.WATER]: ['#2c4a5e', '#2f5064', '#29465a'], [G.SNOW]: ['#d8dcdf', '#cfd4d8', '#e2e5e7'],
  [G.GRAVEL]: ['#8b8476', '#837c6e', '#958e80'], [G.MARSH]: ['#4a5a44', '#44543f', '#52624b'], [G.ASH]: ['#4b4a47', '#55534f', '#423f3c'],
  [G.SEA]: ['#1f3646', '#223a4b', '#1c3342'], [G.DIRT]: ['#6a5539', '#5f4c33', '#735e40'], [G.CARPET]: ['#6e3434', '#743838', '#683131'],
};
let T = 24, sprites = {};

function mk(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; fn(c.getContext('2d'), size); return c; }

export function buildSprites(size) {
  T = size; sprites = {};
  for (const [g, cols] of Object.entries(GROUND)) {
    sprites['g' + g] = [0, 1, 2, 3].map(v => mk(T, (c, s) => {
      c.fillStyle = cols[0]; c.fillRect(0, 0, s, s);
      for (let k = 0; k < 14; k++) { const r = hash(+g, v, k); c.fillStyle = cols[1 + (k & 1)]; const w = 1 + (r * 4 | 0); c.fillRect((hash(k, v, +g) * s) | 0, (r * s) | 0, w, w); }
      if (+g === G.ROAD && v === 0) { c.fillStyle = 'rgba(200,200,190,.25)'; c.fillRect(s * .45, s * .1, s * .1, s * .35); }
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
    case O.WALL: c.fillStyle = '#4a433d'; c.fillRect(px, py, s, s); c.fillStyle = '#5a524b'; c.fillRect(px + 2, py + 2, s - 4, s - 4); break;
    case O.WINDOW: c.fillStyle = '#4a433d'; c.fillRect(px, py, s, s); c.fillStyle = lot.destr > 0.1 ? '#2b3236' : '#7d97a5'; c.fillRect(px + 3, py + 3, s - 6, s - 6);
      if (lot.destr > 0.1) { c.strokeStyle = '#9ab'; c.beginPath(); c.moveTo(px + 4, py + 4); c.lineTo(px + s - 5, py + s - 6); c.stroke(); } break;
    case O.DOOR: c.fillStyle = '#3b2a1d'; c.fillRect(px + 2, py + 2, s - 4, s - 4); c.fillStyle = '#c9a66b'; c.fillRect(px + s - 7, py + s / 2 - 1, 3, 3); break;
    case O.TREE: case O.DEADTREE: {
      const r = s * (0.7 + h * 0.35);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(px + s / 2 + 4, py + s / 2 + 5, r, 0, 7); c.fill();
      if (o === O.DEADTREE) { c.strokeStyle = '#2a221c'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = k * 1.3 + h * 6; c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.lineTo(px + s / 2 + Math.cos(a) * r, py + s / 2 + Math.sin(a) * r); c.stroke(); } c.lineWidth = 1; break; }
      c.fillStyle = h < 0.5 ? '#2f4527' : '#36502c'; c.beginPath(); c.arc(px + s / 2, py + s / 2, r, 0, 7); c.fill();
      c.fillStyle = h < 0.5 ? '#3d5a31' : '#466636'; c.beginPath(); c.arc(px + s / 2 - r * .25, py + s / 2 - r * .25, r * .6, 0, 7); c.fill();
      c.fillStyle = 'rgba(120,110,90,.35)'; c.beginPath(); c.arc(px + s / 2 + r * .2, py + s / 2 - r * .3, r * .25, 0, 7); c.fill(); // cenere sulle foglie
      break;
    }
    case O.BUSH: c.fillStyle = '#3e5130'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .42, 0, 7); c.fill(); c.fillStyle = '#4c6239'; c.beginPath(); c.arc(px + s * .4, py + s * .4, s * .22, 0, 7); c.fill(); break;
    case O.HEDGE: c.fillStyle = '#334729'; c.fillRect(px, py + 1, s, s - 2); c.fillStyle = '#3f5632'; c.fillRect(px + 2, py + 3, s - 4, s - 8); break;
    case O.ROCK: c.fillStyle = '#6c6a66'; c.beginPath(); c.ellipse(px + s / 2, py + s / 2, s * .42, s * .34, h, 0, 7); c.fill(); c.fillStyle = '#85827d'; c.beginPath(); c.ellipse(px + s * .42, py + s * .42, s * .2, s * .14, h, 0, 7); c.fill(); break;
    case O.RUBBLE: for (let k = 0; k < 6; k++) { c.fillStyle = k & 1 ? '#6b625a' : '#837a70'; const a = hash(tx, ty, k); c.fillRect(px + a * s * .7, py + hash(ty, tx, k) * s * .7, s * .3, s * .25); } break;
    case O.STUMP: c.fillStyle = '#5a4330'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .25, 0, 7); c.fill(); c.strokeStyle = '#3a2a1e'; c.stroke(); break;
    case O.FENCE: c.fillStyle = '#5c544c'; c.fillRect(px, py + s / 2 - 1, s, 3); break;
    case O.PUMP: c.fillStyle = '#a23b2e'; c.fillRect(px + 3, py + 2, s - 6, s - 4); c.fillStyle = '#ddd'; c.fillRect(px + 6, py + 5, s - 12, 5); break;
    case O.HAY: c.fillStyle = '#b8984f'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .46, 0, 7); c.fill(); c.strokeStyle = '#8f7337'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .25, 0, 7); c.stroke(); break;
    case O.REED: c.strokeStyle = '#7c7a4c'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(px + 3 + k * 4, py + s); c.lineTo(px + 1 + k * 4 + h * 4, py + 2); c.stroke(); } break;
    case O.BAG: c.fillStyle = '#6b5a3e'; c.beginPath(); c.ellipse(px + s / 2, py + s * .55, s * .36, s * .3, 0, 0, 7); c.fill(); c.fillStyle = '#4b3f2b'; c.fillRect(px + s * .42, py + s * .18, s * .16, s * .16); break;
    case O.CAR: break; // disegnate a parte
    default: drawFurniture(c, o, px, py, s, tx, ty);
  }
}

function box(c, px, py, s, col, inset = 2, top) { c.fillStyle = col; c.fillRect(px + inset, py + inset, s - inset * 2, s - inset * 2); if (top) { c.fillStyle = top; c.fillRect(px + inset + 2, py + inset + 2, s - inset * 2 - 4, (s - inset * 2) / 3); } }
let structLookup = () => null;
export const setStructLookup = f => { structLookup = f; };
function drawFurniture(c, o, px, py, s, tx, ty) {
  switch (o) {
    case O.ARMADIO: box(c, px, py, s, '#5b412c', 1, '#6c4e36'); c.fillStyle = '#c9a66b'; c.fillRect(px + s / 2 - 1, py + s / 2, 2, 4); break;
    case O.FRIGO: box(c, px, py, s, '#cfd2d0', 2, '#e6e8e6'); break;
    case O.DISPENSA: box(c, px, py, s, '#7a5a3a', 2, '#8d6a46'); break;
    case O.CASSETTO: box(c, px, py, s, '#6b4b33', 3); c.fillStyle = '#c9a66b'; c.fillRect(px + s / 2 - 2, py + s / 3, 4, 2); c.fillRect(px + s / 2 - 2, py + s * 2 / 3, 4, 2); break;
    case O.BAGNO: box(c, px, py, s, '#d9dcd8', 3, '#9fb5bd'); break;
    case O.WC: c.fillStyle = '#e8eae8'; c.beginPath(); c.ellipse(px + s / 2, py + s / 2, s * .3, s * .38, 0, 0, 7); c.fill(); break;
    case O.SCAFFALE: box(c, px, py, s, '#6d6e70', 1); for (let k = 0; k < 3; k++) { c.fillStyle = ['#b5503c', '#c9a64a', '#3e6e8e'][k]; c.fillRect(px + 3 + k * (s - 6) / 3, py + 4, (s - 8) / 3, s - 8); } break;
    case O.FARMACIA: box(c, px, py, s, '#e4e7e3', 1); c.fillStyle = '#2f8a4c'; c.fillRect(px + s / 2 - 2, py + 4, 4, s - 8); c.fillRect(px + 4, py + s / 2 - 2, s - 8, 4); break;
    case O.ATTREZZI: box(c, px, py, s, '#4c5a63', 1); c.fillStyle = '#c34a2c'; c.fillRect(px + 4, py + 5, s - 8, 4); c.fillStyle = '#999'; c.fillRect(px + 5, py + s - 9, s - 10, 3); break;
    case O.BANCALE: box(c, px, py, s, '#a5865a', 1); c.fillStyle = '#7d6442'; for (let k = 3; k < s; k += 6) c.fillRect(px + 1, py + k, s - 2, 2); break;
    case O.SCRIVANIA: box(c, px, py, s, '#6e5a44', 2); c.fillStyle = '#eee'; c.fillRect(px + 5, py + 5, 7, 5); break;
    case O.SACRESTIA: box(c, px, py, s, '#4a3424', 1, '#a28a4a'); break;
    case O.RIFUGIO: box(c, px, py, s, '#546049', 1); c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(px + s / 2, py + s / 2, s * .18, 0, 7); c.fill(); break;
    case O.BED: box(c, px, py, s, '#8b8f9a', 1); c.fillStyle = '#e8e4da'; c.fillRect(px + 3, py + 3, s - 6, s / 3); break;
    case O.TABLE: box(c, px, py, s, '#7a5a3c', 3); break;
    case O.SOFA: box(c, px, py, s, '#5d4a6a', 1); c.fillStyle = '#6f5a7d'; c.fillRect(px + 4, py + 6, s - 8, s - 10); break;
    case O.PEW: c.fillStyle = '#5b3f2a'; c.fillRect(px, py + s / 3, s, s / 3); break;
    case O.COUNTER: box(c, px, py, s, '#8a7a66', 0, '#a8977f'); break;
    case O.ALTAR: box(c, px, py, s, '#d8d2c4', 1); c.fillStyle = '#b08d3a'; c.fillRect(px + s / 2 - 1, py + 3, 2, s - 6); c.fillRect(px + 5, py + 8, s - 10, 2); break;
    case O.STOVE: box(c, px, py, s, '#9a9c9e', 2); c.fillStyle = '#333'; for (const [a, b] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) { c.beginPath(); c.arc(px + s * a, py + s * b, s * .12, 0, 7); c.fill(); } break;
    default:
      if (o >= O.STRUCT) { let id = STRUCT_IDS[o - O.STRUCT]; if (id === 'fuoco' && !structLookup(tx, ty)) id = 'fuoco_spento'; drawStruct(c, id, px, py, s); }
  }
}

let flick = 0;
export function drawStruct(c, id, px, py, s) {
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
    case 'stufa': box(c, px, py, s, '#3b3b3d', 1); c.fillStyle = '#e0702a'; c.fillRect(px + 6, py + s - 9, s - 12, 4); c.fillStyle = '#555'; c.beginPath(); c.arc(px + s / 2, py + 7, 4, 0, 7); c.fill(); break;
    case 'trappola': c.strokeStyle = '#7a6a4a'; c.lineWidth = 2; c.strokeRect(px + 4, py + 4, s - 8, s - 8); c.beginPath(); c.moveTo(px + 4, py + 4); c.lineTo(px + s - 4, py + s - 4); c.moveTo(px + s - 4, py + 4); c.lineTo(px + 4, py + s - 4); c.stroke(); c.lineWidth = 1; break;
    case 'orto': c.fillStyle = '#4a3a28'; c.fillRect(px + 1, py + 1, s - 2, s - 2); c.fillStyle = '#5f8a3a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(px + 6 + (k % 2) * (s - 12), py + 6 + (k >> 1) * (s - 12), 3, 0, 7); c.fill(); } break;
    case 'rifugio': c.fillStyle = '#5e5a4a'; c.fillRect(px, py, s, s); c.fillStyle = '#e1c43c'; c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 0, 1.05); c.fill(); c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 2.1, 3.15); c.fill(); c.beginPath(); c.moveTo(px + s / 2, py + s / 2); c.arc(px + s / 2, py + s / 2, s * .35, 4.2, 5.25); c.fill(); break;
    case 'tenda': c.fillStyle = '#5d7a4a'; c.beginPath(); c.moveTo(px + 1, py + s - 2); c.lineTo(px + s / 2, py + 1); c.lineTo(px + s - 1, py + s - 2); c.closePath(); c.fill(); c.fillStyle = '#3e5532'; c.fillRect(px + s / 2 - 1, py + 3, 2, s - 5); break;
    case 'muro_mattoni': c.fillStyle = '#8e4b36'; c.fillRect(px, py, s, s); c.fillStyle = '#b8a998'; for (let y = 0; y < s; y += s / 4) { c.fillRect(px, py + y, s, 1); for (let x = ((y / (s / 4)) % 2) * s / 4; x < s; x += s / 2) c.fillRect(px + x, py + y, 1, s / 4); } break;
    case 'filo': c.strokeStyle = '#9a9a9a'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= s; x += 3) c.lineTo(px + x, py + 5 + k * (s / 3) + ((x / 3) % 2) * 3); c.stroke(); } break;
    case 'solare': c.fillStyle = '#263d5e'; c.fillRect(px + 1, py + 1, s - 2, s - 2); c.strokeStyle = '#7f9bc0'; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(px + k * s / 3, py + 1); c.lineTo(px + k * s / 3, py + s - 1); c.moveTo(px + 1, py + k * s / 3); c.lineTo(px + s - 1, py + k * s / 3); c.stroke(); } break;
    case 'generatore': box(c, px, py, s, '#b8892c', 1); c.fillStyle = '#333'; c.fillRect(px + 5, py + 5, s - 10, s - 10); c.fillStyle = '#e1c43c'; c.fillRect(px + s / 2 - 2, py + 7, 4, s - 14); break;
  }
}

function drawCar(c, car, px, py, s) {
  const w = car.w * s, h = car.h * s;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px + 4, py + 5, w - 4, h - 4);
  c.fillStyle = car.burnt ? '#2e2a27' : car.c; c.beginPath(); c.roundRect(px + 2, py + 2, w - 4, h - 4, 6); c.fill();
  c.fillStyle = car.burnt ? '#1b1918' : 'rgba(30,40,48,.85)';
  if (car.w > car.h) { c.fillRect(px + w * .22, py + 5, w * .16, h - 10); c.fillRect(px + w * .62, py + 5, w * .14, h - 10); }
  else { c.fillRect(px + 5, py + h * .22, w - 10, h * .16); c.fillRect(px + 5, py + h * .62, w - 10, h * .14); }
  if (car.burnt) { c.fillStyle = 'rgba(90,60,40,.5)'; c.fillRect(px + 6, py + 6, w - 12, h - 12); }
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
export function drawLocal(c, W, H, st, mods, extra) {
  flick = performance.now() / 1000;
  const s = T, camX = st.x, camY = st.y;
  const ox = Math.round(camX * s - W / 2), oy = Math.round(camY * s - H / 2);
  const tx0 = Math.floor(ox / s) - 1, ty0 = Math.floor(oy / s) - 1, tx1 = Math.ceil((ox + W) / s) + 1, ty1 = Math.ceil((oy + H) / s) + 1;
  const lx0 = Math.floor(tx0 / L), ly0 = Math.floor(ty0 / L), lx1 = Math.floor(tx1 / L), ly1 = Math.floor(ty1 / L);
  const lotsV = [];
  for (let ly = ly0 - 1; ly <= ly1 + 1; ly++) for (let lx = lx0 - 1; lx <= lx1 + 1; lx++) lotsV.push(getLot(lx, ly, mods));
  // terreno
  for (const lot of lotsV) {
    const bx = lot.lx * L, by = lot.ly * L;
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) {
      const i = (y - by) * L + (x - bx), g = lot.g[i];
      const v = hash(x, y, 2) * 4 | 0;
      c.drawImage(sprites['g' + g][v], x * s - ox, y * s - oy);
    }
  }
  // bordo dell'esagono secondario (1 km)
  drawSubHexEdges(c, ox, oy, W, H, s);
  // oggetti
  for (const lot of lotsV) {
    const bx = lot.lx * L, by = lot.ly * L;
    for (let y = Math.max(ty0, by); y < Math.min(ty1, by + L); y++) for (let x = Math.max(tx0, bx); x < Math.min(tx1, bx + L); x++) {
      const o = lot.o[(y - by) * L + (x - bx)];
      if (o) drawObj(c, o, x * s - ox, y * s - oy, x, y, lot);
    }
    for (const car of lot.cars) {
      const cx = bx + car.x, cy = by + car.y;
      if (cx + car.w < tx0 || cx > tx1 || cy + car.h < ty0 || cy > ty1) continue;
      if (lot.o[car.y * L + car.x] !== O.CAR) continue;
      drawCar(c, car, cx * s - ox, cy * s - oy, s);
    }
  }
  if (extra.ghost) { c.globalAlpha = .55; drawStruct(c, extra.ghost.id, extra.ghost.x * s - ox, extra.ghost.y * s - oy, s); c.globalAlpha = 1; c.strokeStyle = extra.ghost.ok ? '#e8d27a' : '#d04a3a'; c.strokeRect(extra.ghost.x * s - ox + .5, extra.ghost.y * s - oy + .5, s - 1, s - 1); }
  // giocatore
  drawPlayer(c, camX * s - ox, camY * s - oy, s, st.dir, extra.moving);
  // tetti (nascosti per l'edificio in cui si trova il giocatore)
  const inB = extra.inBuilding;
  for (const lot of lotsV) for (const b of lot.blds) {
    if (b.noRoof || b === inB || (inB && b.x0 === inB.x0 && b.y0 === inB.y0)) continue;
    if (b.x1 < tx0 || b.x0 > tx1 || b.y1 < ty0 || b.y0 > ty1) continue;
    drawRoof(c, b, ox, oy, s, lot.destr);
  }
  if (inB) { // oscura l'esterno
    c.fillStyle = 'rgba(10,8,8,.45)';
    const x = inB.x0 * s - ox, y = inB.y0 * s - oy, w = (inB.x1 - inB.x0 + 1) * s, h = (inB.y1 - inB.y0 + 1) * s;
    c.fillRect(0, 0, W, y); c.fillRect(0, y + h, W, H - y - h); c.fillRect(0, y, x, h); c.fillRect(x + w, y, W - x - w, h);
  }
  // evidenzia la casella davanti
  if (extra.target) { c.strokeStyle = 'rgba(232,210,122,.8)'; c.lineWidth = 2; c.strokeRect(extra.target[0] * s - ox + 1, extra.target[1] * s - oy + 1, s - 2, s - 2); c.lineWidth = 1; }
  return { ox, oy, s };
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

function drawPlayer(c, x, y, s, dir, moving) {
  const t = performance.now() / 120, bob = moving ? Math.sin(t) * 2 : 0;
  c.save(); c.translate(x, y); c.rotate(dir);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(3, 4, s * .5, s * .42, 0, 0, 7); c.fill();
  // gambe/piedi
  c.fillStyle = '#2b2622'; c.fillRect(-s * .1 + bob, -s * .32, s * .26, s * .18); c.fillRect(-s * .1 - bob, s * .14, s * .26, s * .18);
  // corpo (giaccone)
  c.fillStyle = '#6b5a3a'; c.beginPath(); c.ellipse(0, 0, s * .3, s * .42, 0, 0, 7); c.fill();
  // zaino
  c.fillStyle = '#4b5640'; c.fillRect(-s * .38, -s * .24, s * .2, s * .48);
  // testa con cappuccio
  c.fillStyle = '#3f4a38'; c.beginPath(); c.arc(s * .04, 0, s * .2, 0, 7); c.fill();
  c.fillStyle = '#c8a888'; c.beginPath(); c.arc(s * .12, 0, s * .1, 0, 7); c.fill();
  c.restore();
}

// buio + luci
let darkC;
export function drawDarkness(c, W, H, dark, lights, view) {
  if (dark <= 0.01) return;
  if (!darkC) darkC = document.createElement('canvas');
  if (darkC.width !== W || darkC.height !== H) { darkC.width = W; darkC.height = H; }
  const d = darkC.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
  d.fillStyle = `rgba(6,8,14,${dark})`; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  for (const l of lights) {
    const gr = d.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = gr; d.beginPath(); d.arc(l.x, l.y, l.r, 0, 7); d.fill();
  }
  c.drawImage(darkC, 0, 0);
  // bagliore caldo dei fuochi
  for (const l of lights) if (l.warm) { const gr = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .7); gr.addColorStop(0, 'rgba(255,140,50,.18)'); gr.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = gr; c.beginPath(); c.arc(l.x, l.y, l.r, 0, 7); c.fill(); }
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
export const tileSize = () => T;
export { blocks };

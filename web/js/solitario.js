// Il solitario con le carte da gioco (Klondike, il classico): regole, disegno delle carte e tavolo.
// Quando si può giocare, il tempo che passa e il relax stanno in game.js.

// una carta è un numero da 0 a 51: seme = c / 13, valore = c % 13 (0 asso ... 12 re)
export const SUITS = ['cuori', 'quadri', 'fiori', 'picche'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NAMES = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove', 'Dieci', 'Fante', 'Donna', 'Re'];
const suit = c => c / 13 | 0, rank = c => c % 13, red = c => c < 26;
export const cardName = c => `${NAMES[rank(c)]} di ${SUITS[suit(c)]}`;

// ---------- regole ----------
// G: { s: mazzo coperto, w: scarti scoperti, f: quante carte su ogni seme, t: 7 colonne { d: coperte, u: scoperte }, n: mosse }
export function deal(R = Math.random) {
  const D = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
  const t = []; for (let i = 0; i < 7; i++) { const p = D.splice(0, i + 1); t.push({ d: p.slice(0, -1), u: p.slice(-1) }); }
  return { s: D, w: [], f: [0, 0, 0, 0], t, n: 0 };
}
export const won = G => G.f.every(n => n === 13);
// tutte scoperte: da qui il solitario è riuscito, basta mettere a posto le carte
export const solved = G => !won(G) && G.t.every(p => !p.d.length);
// from: 'w' scarti, 'f0'..'f3' semi, 't0'..'t6' colonne; i: da quale carta scoperta della colonna in giù. Restituisce le carte prese
export function pick(G, from, i) {
  if (from === 'w') return G.w.slice(-1);
  const k = +from[1]; if (from[0] === 'f') return G.f[k] ? [k * 13 + G.f[k] - 1] : [];
  return i >= 0 ? G.t[k].u.slice(i) : [];
}
export function legal(G, from, i, to) {
  const C = pick(G, from, i), k = +to[1]; if (!C.length || from === to) return false;
  if (to[0] === 'f') return C.length === 1 && from[0] !== 'f' && suit(C[0]) === k && rank(C[0]) === G.f[k];
  const p = G.t[k], top = p.u[p.u.length - 1];
  return top === undefined ? !p.d.length && rank(C[0]) === 12 : red(top) !== red(C[0]) && rank(top) === rank(C[0]) + 1;
}
export function move(G, from, i, to) {
  if (!legal(G, from, i, to)) return false;
  const C = pick(G, from, i);
  if (from === 'w') G.w.pop(); else if (from[0] === 'f') G.f[+from[1]]--;
  else { const p = G.t[+from[1]]; p.u.length = i; if (!i && p.d.length) p.u.push(p.d.pop()); }
  if (to[0] === 'f') G.f[+to[1]]++; else G.t[+to[1]].u.push(...C);
  G.n++; return true;
}
export function draw(G) { // gira una carta; finito il mazzo, gli scarti tornano coperti
  if (G.s.length) G.w.push(G.s.pop()); else if (G.w.length) G.s = G.w.splice(0).reverse(); else return false;
  G.n++; return true;
}
// dove va una carta se ci fai clic: sul seme se può, se no sulla prima colonna adatta (un re che è già in fondo non si sposta)
export function best(G, from, i) {
  const C = pick(G, from, i); if (!C.length || from[0] === 'f') return null;
  const f = 'f' + suit(C[0]); if (legal(G, from, i, f)) return f;
  const base = from[0] === 't' && i === 0 && !G.t[+from[1]].d.length, T = [0, 1, 2, 3, 4, 5, 6].map(k => 't' + k).filter(t => legal(G, from, i, t));
  return T.find(t => G.t[+t[1]].u.length) || (base ? null : T[0]) || null;
}
// c'è ancora una mossa che serve a qualcosa? (anche fra le carte del mazzo, che si può rigirare quante volte vuoi)
export function stuck(G) {
  if (won(G) || solved(G)) return false;
  for (const c of [...G.s, ...G.w]) if (best({ ...G, w: [c] }, 'w')) return false;
  return !G.t.some((p, k) => p.u.some((c, i) => {
    const b = best(G, 't' + k, i); if (!b) return false;
    return b[0] === 'f' || i === 0 || rank(p.u[i - 1]) === G.f[suit(p.u[i - 1])]; // spostare mezza colonna serve solo se libera una carta per i semi
  }));
}

// ---------- disegno delle carte ----------
const PIP = ['<path d="M12 21.5C5 15.5 2 11.8 2 7.9A5.3 5.3 0 0 1 12 5.6 5.3 5.3 0 0 1 22 7.9C22 11.8 19 15.5 12 21.5Z"/>', '<path d="M12 1.5 20 12 12 22.5 4 12Z"/>',
  '<circle cx="12" cy="6.9" r="4.8"/><circle cx="6.6" cy="13.8" r="4.8"/><circle cx="17.4" cy="13.8" r="4.8"/><path d="M11 10h2l2.4 12.4H8.6Z"/>',
  '<path d="M12 1.5C12 1.5 2.4 9.6 2.4 14.6A4.7 4.7 0 0 0 11 17.2L8.8 22.4h6.4L13 17.2a4.7 4.7 0 0 0 8.6-2.6C21.6 9.6 12 1.5 12 1.5Z"/>'];
const INK = '#23262b', RED = '#a8322a', GOLD = '#c2963c', SKIN = '#e6c9a4';
const pip = (s, x, y, z, flip) => `<g transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${z / 24}) translate(-12 -12)">${PIP[s]}</g>`;
const [L, M, R] = [35, 50, 65], Y = [38, 59.3, 80.7, 102], four = [[L, 38], [R, 38], [L, 102], [R, 102]];
const SPOTS = [[], [[M, 38], [M, 102]], [[M, 38], [M, 70], [M, 102]], four, [...four, [M, 70]], [...four, [L, 70], [R, 70]], [...four, [L, 70], [R, 70], [M, 54]], [...four, [L, 70], [R, 70], [M, 54], [M, 86]],
  [...Y.flatMap(y => [[L, y], [R, y]]), [M, 70]], [...Y.flatMap(y => [[L, y], [R, y]]), [M, 48.6], [M, 91.4]]];
function court(r, s) { // mezza figura, ripetuta capovolta
  const col = s < 2 ? RED : INK, alt = s < 2 ? INK : RED;
  const head = r === 12 ? `<path d="M41 53q9 17 18 0v-6H41Z" fill="#8d8478"/><circle cx="50" cy="48" r="7.6" fill="${SKIN}"/><path d="M42.5 51q7.500 6 15 0 0 8-7.500 11-7.500-3-7.500-11Z" fill="#8d8478"/><path d="M40 42V31l5 5 5-7 5 7 5-5v11Z" fill="${GOLD}"/>`
    : r === 11 ? `<path d="M39 62V46q0-10 11-10t11 10v16Z" fill="#6b4a2c"/><circle cx="50" cy="48" r="7.4" fill="${SKIN}"/><path d="M42 40.500l1.500-7 4 3.500 2.500-5 2.500 5 4-3.500 1.500 7Z" fill="${GOLD}"/>`
      : `<path d="M41 57V44h18v13Z" fill="#8a5a30"/><circle cx="50" cy="48" r="7.4" fill="${SKIN}"/><path d="M39 43q2-10 13-10 8 0 9 10Z" fill="${col}"/><path d="M57 35q8-7 11-4-3 6-9 8Z" fill="${GOLD}"/>`;
  return `<path d="M27 70q2-12 15-13l8 6 8-6q13 1 15 13Z" fill="${col}"/><path d="M45 59.500 50 70l5-10.500-5 3.500Z" fill="${GOLD}"/><path d="M33 70l3-10M67 70l-3-10" stroke="${alt}" stroke-width="2.500"/>${head}<circle cx="47.300" cy="47.500" r=".9" fill="${INK}"/><circle cx="52.700" cy="47.500" r=".9" fill="${INK}"/>`;
}
function face(c) {
  const s = suit(c), r = rank(c), col = red(c) ? RED : INK;
  const idx = `<text x="${r === 9 ? 5 : 7}" y="22" font-size="21" font-weight="700"${r === 9 ? ' textLength="22" lengthAdjust="spacingAndGlyphs"' : ''}>${RANKS[r]}</text>${pip(s, r === 9 ? 36 : 31, 14.500, 14)}`;
  const mid = !r ? pip(s, 50, 70, 44) : r < 10 ? SPOTS[r].map(([x, y]) => pip(s, x, y, 17, y > 71)).join('')
    : `<rect x="24" y="27" width="52" height="86" rx="3" fill="#e6dabd" stroke="${col}" stroke-opacity=".5"/>${court(r, s)}<g transform="rotate(180 50 70)">${court(r, s)}</g>`;
  return `<svg viewBox="0 0 100 140" aria-hidden="true" fill="${col}">${idx}<g transform="rotate(180 50 70)">${idx}</g>${mid}</svg>`;
}
const FACES = []; const faceOf = c => FACES[c] ||= face(c);

// ---------- il tavolo ----------
// root: dove disegnarlo · G: la partita · on: { step(tipo): dopo ogni mossa ('move' | 'draw' | 'auto'), win(), fresh(): una partita nuova, foot(): il testo in fondo, close(), sound() }
export function table(root, G, on) {
  let undo = [], drag = null, noClick = false, auto = 0, dead = false;
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = '<div class="soli"><div class="sboard"></div><p class="need sfoot" role="status"></p><div class="row"><button data-b="undo">Annulla mossa</button><button data-b="auto" class="pri">Metti a posto le ultime</button><button data-b="new">Mescola e ricomincia</button><button data-b="close">Metti via le carte</button></div></div>';
  const bd = root.querySelector('.sboard'), foot = root.querySelector('.sfoot'), btn = k => root.querySelector(`[data-b="${k}"]`);
  const up = (c, from, i, st = '') => `<button class="card" data-c="${c}" data-from="${from}" data-i="${i}" aria-label="${cardName(c)}" style="${st}">${faceOf(c)}</button>`;
  const rects = () => new Map([...bd.querySelectorAll('.card[data-c]')].map(e => [e.dataset.c, e.getBoundingClientRect()]));
  function render(old) {
    const foc = document.activeElement?.dataset?.c, cs = getComputedStyle(bd), wide = bd.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), cw = Math.floor(Math.max(34, Math.min(88, (wide - 6 * 4) / 7, innerHeight * .105))), ch = Math.round(cw * 1.4), room = Math.max(ch * 1.6, innerHeight * .86 - ch * 2 - 210);
    bd.style.setProperty('--cw', cw + 'px'); bd.style.setProperty('--ch', ch + 'px');
    const w = G.w.slice(-2), slot = (k, h, inner) => `<div class="slot" data-to="${k}" style="${h}">${inner}</div>`;
    const stock = `<button class="slot stock${G.s.length ? ' back' : ''}" data-stock aria-label="${G.s.length ? `Gira una carta: ne restano ${G.s.length}` : G.w.length ? 'Rigira il mazzo' : 'Mazzo finito'}">${G.s.length ? `<span>${G.s.length}</span>` : G.w.length ? '↻' : ''}</button>`;
    const waste = slot('w', '', w.map((c, j) => j === w.length - 1 ? up(c, 'w', -1) : `<div class="card" data-c="${c}">${faceOf(c)}</div>`).join(''));
    const fs = G.f.map((n, s) => slot('f' + s, `color:${s < 2 ? '#8f4038' : '#5d6660'}`, `<svg class="ghost" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PIP[s]}</svg>${n > 1 ? `<div class="card" data-c="${s * 13 + n - 2}">${faceOf(s * 13 + n - 2)}</div>` : ''}${n ? up(s * 13 + n - 1, 'f' + s, -1) : ''}`)).join('');
    const cols = G.t.map((p, k) => {
      const dn = Math.round(ch * .1), o = Math.min(ch * .27, (room - p.d.length * dn) / Math.max(1, p.u.length - 1));
      const H = ch + p.d.length * dn + Math.max(0, p.u.length - 1) * o;
      return slot('t' + k, `height:${Math.round(H)}px`, p.d.map((c, j) => `<div class="card back" style="top:${j * dn}px"></div>`).join('') + p.u.map((c, i) => up(c, 't' + k, i, `top:${Math.round(p.d.length * dn + i * o)}px`)).join(''));
    }).join('');
    bd.innerHTML = `<div class="stop">${stock}${waste}<div></div>${fs}</div><div class="scols" style="min-height:${ch * 3}px">${cols}</div>${won(G) ? '<div class="swin"><b>Riuscito!</b><span>Tutte e quattro le scale, dall\'asso al re.</span></div>' : ''}`;
    btn('undo').disabled = !undo.length || won(G); btn('auto').hidden = !solved(G);
    foot.textContent = `${on.foot()}${stuck(G) ? ' Non vedi più mosse utili: annulla qualcosa, o mescola e ricomincia.' : ''}`;
    if (foc) bd.querySelector(`.card[data-c="${foc}"]`)?.focus({ preventScroll: true });
    if (old && !calmMotion) for (const e of bd.querySelectorAll('.card[data-c]')) { // ogni carta scivola da dov'era a dove va
      const a = old.get(e.dataset.c), b = e.getBoundingClientRect(); if (!a) { if (e.tagName === 'BUTTON') e.animate([{ transform: 'scaleX(.1)' }, { transform: 'none' }], 130); continue; }
      if (Math.hypot(a.x - b.x, a.y - b.y) > 2) { e.style.zIndex = 60 + (+e.dataset.i || 0); e.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }).onfinish = () => { e.style.zIndex = ''; }; }
    }
  }
  function act(kind, f) { // una mossa: ricorda com'era prima, disegna, e fa passare il tempo
    if (dead) return;
    const was = JSON.stringify(G), old = rects(); if (!f()) return render(old);
    undo.push(was); if (undo.length > 200) undo.shift();
    on.sound(); on.step(kind); if (dead) return; // il tempo che passa può interrompere la partita
    if (won(G)) { clearTimeout(auto); auto = 0; on.win(); } render(old);
  }
  function finish() { // l'ultima parte va da sé: una carta alla volta sui semi, girando il mazzo quando serve
    if (dead || !solved(G)) { auto = 0; return; }
    let m = best(G, 'w'); m = m?.[0] === 'f' ? ['w', -1, m] : null;
    for (let k = 0; k < 7 && !m; k++) { const i = G.t[k].u.length - 1, b = i >= 0 && best(G, 't' + k, i); if (b && b[0] === 'f') m = ['t' + k, i, b]; }
    act('auto', () => m ? move(G, ...m) : draw(G)); if (!dead && !won(G)) auto = setTimeout(finish, 70);
  }
  bd.onclick = e => {
    if (noClick) { noClick = false; return; } if (auto || won(G)) return;
    if (e.target.closest('[data-stock]')) return act('draw', () => draw(G));
    const c = e.target.closest('button.card'); if (!c) return;
    const { from, i } = c.dataset, to = best(G, from, +i); if (to) act('move', () => move(G, from, +i, to));
    else if (from[0] !== 'f' && !calmMotion) c.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 140);
  };
  bd.onpointerdown = e => {
    noClick = false; const c = e.target.closest('button.card'); if (!c || e.button || auto || won(G) || drag) return;
    const { from, i } = c.dataset; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from, i: +i, els: from[0] === 't' ? [...bd.querySelectorAll(`button.card[data-from="${from}"]`)].filter(x => +x.dataset.i >= +i) : [c], on: false };
  };
  const mv = e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.hypot(dx, dy) < 6) return; drag.on = true; }
    drag.els.forEach((x, j) => { x.style.transform = `translate(${dx}px,${dy}px)`; x.style.zIndex = 80 + j; x.classList.add('held'); });
  };
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return;
    noClick = true; setTimeout(() => { noClick = false; }, 0); // il clic che segue il rilascio non conta
    const r = d.els[0].getBoundingClientRect(); let to = null, area = 0; // la pila legale che la carta copre di più
    if (e.type === 'pointerup') for (const s of bd.querySelectorAll('[data-to]')) { const q = s.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * Math.max(0, Math.min(r.bottom, q.bottom + 30) - Math.max(r.top, q.top)); if (a > area && s.dataset.to !== 'w' && legal(G, d.from, d.i, s.dataset.to)) { area = a; to = s.dataset.to; } }
    act('move', () => !!to && move(G, d.from, d.i, to));
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  const rs = () => { if (!drag) render(); }; addEventListener('resize', rs);
  const load = o => { for (const k of Object.keys(G)) delete G[k]; Object.assign(G, o); };
  btn('undo').onclick = () => { if (auto || !undo.length) return; const old = rects(); load(JSON.parse(undo.pop())); render(old); };
  btn('auto').onclick = () => { if (!auto) finish(); };
  btn('new').onclick = () => { clearTimeout(auto); auto = 0; undo.push(JSON.stringify(G)); load(deal()); on.sound(); on.fresh(); render(); };
  btn('close').onclick = () => on.close();
  render();
  return { render, stop() { dead = true; clearTimeout(auto); removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); removeEventListener('resize', rs); } };
}

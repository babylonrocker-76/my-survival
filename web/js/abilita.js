// Pannello delle abilità (K): a sinistra l'albero, a destra tutto quello che c'è da sapere sull'abilità scelta.
// Qui c'è solo il disegno. C, il contesto che arriva da game.js: { sk(id) livello o -1 se bloccata, xp(id), recipes, recipeName(r), itemName(k), read(manuale), extra(id) }
import { SKILLS, BRANCHES, LEVELS, LEVEL_NAMES, MANUALS } from './skills.js';

const IDS = Object.keys(SKILLS), COL = Object.fromEntries(BRANCHES.map(([b, , c]) => [b, c])), BN = Object.fromEntries(BRANCHES.map(([b, n]) => [b, n]));
const col = id => `--bc:${COL[SKILLS[id].b]}`;
const hex = id => `<span class="skhex"><svg viewBox="0 0 24 24" aria-hidden="true">${SKILLS[id].ic}</svg></span>`;
const punti = n => n === 1 ? '1 punto' : `${n} punti`;
// quanto manca al prossimo livello: { l: livello, pct: strada fatta, left: punti mancanti }
function prog(C, id) {
  const l = Math.max(0, C.sk(id)), a = LEVELS[l], b = LEVELS[l + 1];
  return l >= 5 ? { l, pct: 100, left: 0 } : { l, pct: Math.max(0, Math.min(100, (C.xp(id) - a) / (b - a) * 100)), left: Math.max(1, Math.ceil(b - C.xp(id))) };
}
const pips = (l, pct) => `<div class="skpips">${[0, 1, 2, 3, 4].map(i => `<i><u style="width:${i < l ? 100 : i === l ? Math.round(pct) : 0}%"></u></i>`).join('')}</div>`;
// le abilità più vicine a salire di livello
const nearest = C => IDS.filter(id => { const l = C.sk(id); return l >= 0 && l < 5 && C.xp(id) > LEVELS[l]; }).sort((a, b) => prog(C, b).pct - prog(C, a).pct).slice(0, 3);
export const skillStart = C => nearest(C)[0] || IDS[0];

function node(C, id, sel) {
  const d = SKILLS[id], lv = C.sk(id), { l, pct } = prog(C, id), miss = (d.req || []).filter(([r, n]) => C.sk(r) < n);
  return `<button class="sknode ${lv < 0 ? 'locked' : 'lv' + l}${id === sel ? ' sel' : ''}" data-id="${id}" data-skill="${id}" aria-pressed="${id === sel}" style="grid-area:${d.at[1] + 1}/${d.at[0] + 1}">${hex(id)}
    <span><b>${d.n}</b>${lv < 0 ? `<small>Serve ${miss.map(([r, n]) => `${SKILLS[r].n}&nbsp;${n}`).join(' e ')}</small>` : `${pips(l, pct)}<small>${LEVEL_NAMES[l]}</small>`}</span></button>`;
}
export function skillsHtml(C, sel) {
  const known = IDS.filter(id => C.sk(id) >= 0), near = nearest(C);
  let h = `<div class="sktop"><span>Le abilità crescono facendo le cose. Scegline una per vedere a cosa serve e come allenarla.</span><span><b>${known.length}</b> sbloccate su ${IDS.length}</span>
    ${near.length ? `<div class="sknear"><span>Più vicine a salire:</span>${near.map(id => `<button class="skchip" data-skill="${id}" style="${col(id)}">${SKILLS[id].n} <small>${prog(C, id).left === 1 ? 'manca' : 'mancano'} ${punti(prog(C, id).left)}</small></button>`).join('')}</div>` : ''}</div>
    <div class="sktree"><svg class="sklinks" aria-hidden="true"></svg>`;
  for (const [b, n, c] of BRANCHES) {
    const list = IDS.filter(id => SKILLS[id].b === b), cols = Math.max(...list.map(id => SKILLS[id].at[0])) + 1;
    h += `<section class="skbr" style="--bc:${c};--n:${cols}"><h4>${n}<span>${list.reduce((a, id) => a + Math.max(0, C.sk(id)), 0)} livelli su ${list.length * 5}</span></h4><div class="skgrid">`;
    for (const id of list) {
      h += node(C, id, sel);
      // il requisito sta in un altro ramo: un rimando al posto del collegamento
      for (const [r] of SKILLS[id].req || []) if (SKILLS[r].b !== b) h += `<button class="skghost" data-ghost="${id}" data-skill="${r}" style="grid-area:${SKILLS[id].at[1] + 1}/${SKILLS[id].at[0]}">da ${SKILLS[r].n}</button>`;
    }
    h += '</div></section>';
  }
  return h + `</div><section class="skdet" aria-label="Dettagli dell'abilità">${skillDetail(C, sel)}</section>`;
}
// i collegamenti fra le schede: il numero è il livello che serve per sbloccare quella dopo
export function skillLinks(tree, C) {
  const svg = tree.querySelector('.sklinks'), R = tree.getBoundingClientRect(), at = e => { const r = e.getBoundingClientRect(); return { l: r.left - R.left + tree.scrollLeft, r: r.right - R.left + tree.scrollLeft, y: (r.top + r.bottom) / 2 - R.top + tree.scrollTop }; };
  let out = '';
  for (const id of IDS) for (const [r, n] of SKILLS[id].req || []) {
    const same = SKILLS[r].b === SKILLS[id].b; if (same && SKILLS[id].at[0] - SKILLS[r].at[0] !== 1) continue; // già compreso in quello prima
    const a = tree.querySelector(same ? `[data-id="${r}"]` : `[data-ghost="${id}"]`), c = tree.querySelector(`[data-id="${id}"]`); if (!a || !c) continue;
    const A = at(a), B = at(c), m = (A.r + B.l) / 2;
    out += `<g class="${C.sk(r) >= n ? 'ok' : ''}"><path d="M${A.r},${A.y}H${m}V${B.y}H${B.l}"/><circle cx="${m}" cy="${B.y}" r="9"/><text x="${m}" y="${B.y + 4}">${n}</text></g>`;
  }
  svg.innerHTML = out;
}

function lockedHtml(C, id) {
  const man = Object.entries(MANUALS).filter(([, l]) => l.includes(id)).map(([k]) => C.itemName(k));
  return `<div class="skreq"><p><b>Ancora bloccata.</b> Per sbloccarla porta:</p>${SKILLS[id].req.map(([r, n]) => `<button data-skill="${r}" class="${C.sk(r) >= n ? 'ok' : ''}">${SKILLS[r].n} al livello ${n}<span>${C.sk(r) >= n ? 'fatto' : C.sk(r) < 0 ? 'bloccata' : `sei al ${C.sk(r)}`}</span></button>`).join('')}
    ${man.length ? `<p>Oppure trova e leggi: ${man.join(', ')}. La impari subito.</p>` : ''}</div>`;
}
// i numeri dell'abilità: adesso, al prossimo livello e al massimo
function table(id, lv) {
  const cur = Math.max(0, lv), cols = [...new Set(lv < 0 ? [0, 5] : [cur, Math.min(5, cur + 1), 5])];
  const head = l => lv < 0 ? (l ? 'Livello 5' : 'All\'inizio') : l === cur ? 'Adesso' : `Livello ${l}`;
  return `<table class="sktab"><tr><th></th>${cols.map(l => `<th>${head(l)}</th>`).join('')}</tr>${SKILLS[id].st.map(([n, v]) => `<tr><td>${n}</td>${cols.map((l, i) => `<td class="${i === 0 ? 'now' : v[l] !== v[cols[i - 1]] ? 'up' : ''}">${v[l]}</td>`).join('')}</tr>`).join('')}</table>`;
}
export function skillDetail(C, id) {
  const d = SKILLS[id], lv = C.sk(id), on = lv >= 0, { l, pct, left } = prog(C, id);
  const rec = i => C.recipes.filter(r => r.skill?.[0] === id && r.skill[1] === i).map(C.recipeName);
  const opens = IDS.flatMap(k => (SKILLS[k].req || []).filter(([r]) => r === id).map(([, n]) => [k, n]));
  const books = Object.entries(MANUALS).filter(([k, v]) => v.includes(id) && !C.read(k)).map(([k]) => C.itemName(k));
  const times = p => { const n = Math.ceil(left / p); return on && l < 5 && p > 0 ? `<small>${n === 1 ? 'ancora una volta' : `ancora ${n} volte`} per il livello ${l + 1}</small>` : ''; };
  return `<div class="${on ? 'lv' + l : 'locked'}" style="${col(id)}">
    <div class="skhead">${hex(id)}<div><h4>${d.n}</h4><span>${BN[d.b]} · ${on ? `livello ${l} su 5, ${LEVEL_NAMES[l]}` : 'bloccata'}</span></div></div>
    <p>${d.d}</p>
    ${on ? `<div class="skprog">${pips(l, pct)}${l >= 5 ? '<b>Sei al massimo livello.</b>' : `${left === 1 ? 'Manca' : 'Mancano'} <b>${punti(left)}</b> al livello ${l + 1}, ${LEVEL_NAMES[l + 1]}`}</div>` : lockedHtml(C, id)}
    <p class="sktip"><b>Consiglio.</b> ${d.tip}</p>
    <h5>Cosa cambia</h5>${table(id, lv)}
    <h5>Come si allena</h5><ul class="skhow">${d.how.map(([n, p]) => `<li><div>${n}${times(+p)}</div><b>+${p}</b></li>`).join('')}</ul>
    ${on && books.length ? `<p class="k" style="margin-top:8px">Leggere un manuale vale 12 punti: ${books.join(', ')}.</p>` : ''}
    <h5>Livello per livello</h5><ol class="sklad">${d.fx.map((f, i) => { const r = rec(i); return `<li class="${on && l >= i ? 'got' : ''}${on && l === i ? ' cur' : ''}${on && l + 1 === i ? ' next' : ''}"><i>${i}</i><div>${on && l === i ? '<em>Sei qui.</em> ' : on && l + 1 === i ? '<em>Il prossimo.</em> ' : ''}${f}${r.length ? `<small>Nuovo in Crea (C): ${r.join(', ')}</small>` : ''}</div></li>`; }).join('')}</ol>
    ${opens.length ? `<h5>Apre la strada a</h5><div class="skgo">${opens.map(([k, n]) => `<button class="skchip" data-skill="${k}" style="${col(k)}">${SKILLS[k].n} <small>${C.sk(k) >= 0 ? 'già sbloccata' : `al livello ${n}`}</small></button>`).join('')}</div>` : ''}
    ${C.extra(id)}</div>`;
}

// Genera docs/catalogo-edifici-e-oggetti.md dai dati del gioco: node tools/catalogo.mjs
import { ITEMS, LOOT, BUILDINGS, RECIPES, IN_ALT, STRUCTS } from '../web/js/data.js';
import { TROVA } from '../web/js/stereo.js';
import { writeFileSync } from 'node:fs';
const n = id => ITEMS[id]?.n || id;
const tbl = t => LOOT[t].map(([id, p, a, b]) => `${n(id)} (${Math.round(p * 100)}%${b > 1 ? `, ${a}-${b}` : ''})`).join(' · ');
let md = `# The Last Winter: catalogo di edifici e oggetti\n\nGenerato dai dati del gioco (\`web/js/data.js\`). Le percentuali sono la probabilità che un oggetto sia nel contenitore.\n\n## Variabilità\n\n- Circa un edificio su quattro è già stato saccheggiato: le probabilità scendono al 30%.\n- Nelle zone devastate dall'esplosione il bottino cala ancora.\n- Ogni contenitore varia del ±25% e ha il 20% di probabilità di contenere un oggetto "fuori posto" preso da un'altra tabella.\n- Il 2,5% dei contenitori nasconde una rarità (contatore Geiger, radio, pistola, sacco a pelo, ioduro...).\n- Lo stereo a pile e le musicassette si aggiungono a parte (stereo, cassetta): ${Object.entries(TROVA).map(([t, [a, b]]) => `${t} ${+(a * 100).toFixed(1)}%, ${+(b * 100).toFixed(1)}%`).join(' · ')}.\n- Casa tua fa eccezione: niente oggetti fuori posto, rarità, strumenti musicali, stereo o cassette. C'è la tua roba e quello che si tiene in una casa normale.\n\n## Edifici speciali\n\n`;
for (const [k, b] of Object.entries(BUILDINGS)) {
  md += `### ${b.n}\n\n${b.d}\nAl coperto non si assorbono radiazioni (solo se il tetto è crollato ne entra un po').\n\n`;
  for (const [, [t, name]] of Object.entries(b.loot)) md += `- **${name}**: ${tbl(t)}\n`;
  md += '\n';
}
md += `## Edifici comuni\n\n`;
for (const t of ['armadio', 'frigo', 'dispensa', 'cassetto', 'bagno', 'scaffale', 'farmacia', 'attrezzi', 'bancale', 'scrivania', 'sacrestia', 'rifugio', 'cassa_auto']) md += `- **${t}**: ${tbl(t)}\n`;
md += `\n## Oggetti\n\n| Oggetto | Categoria | Peso | Note |\n|---|---|---|---|\n`;
for (const [, it] of Object.entries(ITEMS)) md += `| ${it.n} | ${it.cat} | ${it.w} kg | ${(it.d || '').replace(/\|/g, '/')} |\n`;
md += `\n## Ricette\n\n`;
for (const r of RECIPES) {
  const out = r.label || (r.struct ? STRUCTS[r.struct].n : Object.entries(r.out).map(([k, q]) => `${q > 1 ? q + '× ' : ''}${n(k)}`).join(', '));
  md += `- **${out}** (${r.cat}): ${Object.entries(r.in).map(([k, q]) => `${q} ${[k, ...(IN_ALT[k] || [])].map(n).join(' o ')}`).join(', ')}${r.tools ? `; attrezzi: ${r.tools.map(n).join(', ')}` : ''}${r.any ? `; serve: ${r.any.map(n).join(' o ')}` : ''}${r.near ? `; vicino a: ${r.near}` : ''}\n`;
}
writeFileSync(new URL('../docs/catalogo-edifici-e-oggetti.md', import.meta.url), md);
console.log('ok', md.length);

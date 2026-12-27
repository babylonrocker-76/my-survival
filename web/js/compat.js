// Compatibilità con browser meno recenti: alcuni non hanno ctx.roundRect (Firefox prima della 112,
// Safari prima della 16, Chrome prima della 99). Senza, il disegno si interrompe a metà fotogramma:
// figura dell'equipaggiamento vuota, buio che non viene disegnato, schermata iniziale rovinata.
function roundRect(x, y, w, h, r = 0) {
  let [tl, tr, br, bl] = Array.isArray(r) ? (r.length === 1 ? [r[0], r[0], r[0], r[0]] : r.length === 2 ? [r[0], r[1], r[0], r[1]] : r.length === 3 ? [r[0], r[1], r[2], r[1]] : r) : [r, r, r, r];
  [tl, tr, br, bl] = [tl, tr, br, bl].map(v => Math.max(0, Math.min(typeof v === 'object' ? v.x || 0 : +v || 0, Math.abs(w) / 2, Math.abs(h) / 2)));
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
  this.moveTo(x + tl, y);
  this.lineTo(x + w - tr, y); this.arcTo(x + w, y, x + w, y + tr, tr);
  this.lineTo(x + w, y + h - br); this.arcTo(x + w, y + h, x + w - br, y + h, br);
  this.lineTo(x + bl, y + h); this.arcTo(x, y + h, x, y + h - bl, bl);
  this.lineTo(x, y + tl); this.arcTo(x, y, x + tl, y, tl);
  this.closePath();
}
for (const C of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D, globalThis.Path2D])
  if (C && !C.prototype.roundRect) C.prototype.roundRect = roundRect;

// Contesto per i disegni dei pannelli (carte, guida ai rifugi, figura dell'equipaggiamento, ritratti, schizzi). willReadFrequently li fa
// disegnare alla CPU: su alcune schede video queste tele arrivavano vuote o senza lo sfondo, come succedeva al buio (render.js).
export const ctxPannello = cv => cv.getContext('2d', { willReadFrequently: true });

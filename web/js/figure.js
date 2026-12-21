// Figura del personaggio vista di fronte, per la schermata dell'equipaggiamento.
// eq: { testa, viso, intimo, vestiti, esterno, corazza, mani, piedi, schiena } con l'id dell'oggetto indossato (o null)
const SKIN = '#d9b08f', SKIN_D = '#b98d6c', HAIR = '#3b2a1f', LINE = 'rgba(12,10,8,.55)';

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
}
export function drawFigure(c, W, H, eq, wield) {
  const u = H / 100, cx = W / 2, X = v => cx + v * u, Y = v => v * u;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // riempie un tracciato con un gradiente da sinistra (luce) a destra (ombra) e un bordo scuro
  const paint = (path, col, x0 = -16, x1 = 16) => {
    const g = c.createLinearGradient(X(x0), 0, X(x1), 0);
    g.addColorStop(0, shade(col, 1.18)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, .72));
    c.beginPath(); path(); c.fillStyle = g; c.fill(); c.strokeStyle = LINE; c.lineWidth = .45 * u; c.stroke();
  };
  const poly = pts => () => { c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) c.lineTo(X(pts[i][0]), Y(pts[i][1])); c.closePath(); };
  const ell = (x, y, rx, ry) => () => c.ellipse(X(x), Y(y), rx * u, ry * u, 0, 0, 6.283);
  const rrect = (x, y, w, h, r) => () => c.roundRect(X(x), Y(y), w * u, h * u, r * u);
  const line = (pts, col, w) => { c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (const [a, b] of pts.slice(1)) c.lineTo(X(a), Y(b)); c.strokeStyle = col; c.lineWidth = w * u; c.stroke(); };

  const ext0 = eq.esterno, ext = ext0 === 'giacca_lavoro' ? 'giacca' : ext0, suit = ext === 'tuta' || ext === 'tuta_ignifuga'; // la giacca da mezza stagione si disegna come il giaccone, in grigio
  const EXT = { giacca: '#56613f', giacca_lavoro: '#4f5258', tuta: '#c8ae34', tuta_ignifuga: '#a9874c', poncho: '#3f4b37' }[ext0];
  const top = eq.vestiti ? '#4b5160' : eq.intimo ? '#5f6d7e' : '#8a8f96';
  const pants = suit ? EXT : eq.vestiti ? '#2e3442' : '#3d4b63';
  const sleeve = suit || ext === 'giacca' ? EXT : top;
  const bulk = ext === 'giacca' ? 1.6 : suit ? 1.2 : eq.vestiti ? .6 : 0;

  // ombra a terra
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X(0), Y(96), 17 * u, 2.6 * u, 0, 0, 6.283); c.fill();
  // zaino dietro le spalle
  if (eq.schiena) { paint(rrect(-15 - bulk, 18, 30 + bulk * 2, 30, 5), '#4a5536'); paint(rrect(-10, 15.5, 20, 6, 3), '#3e4830'); }
  // cappuccio della tuta dietro la testa
  if (suit) paint(ell(0, 13, 8.6, 9.6), shade(EXT, .9));

  // gambe
  const leg = s => poly([[s * 1, 54], [s * 10.2, 54], [s * 9.4, 72], [s * 8.4, 90], [s * 2.6, 90], [s * 2.2, 72]]);
  paint(leg(-1), pants, -11, -1); paint(leg(1), pants, 1, 11);
  line([[-5.6, 72], [-5.2, 74]], 'rgba(0,0,0,.25)', .5); line([[5.6, 72], [5.2, 74]], 'rgba(0,0,0,.25)', .5);
  // scarpe
  const BOOT = { scarponi: '#4d3828', scarpe_trek: '#6b5b42' }[eq.piedi] || '#23211f';
  const boot = s => () => { c.moveTo(X(s * 2.2), Y(87.5)); c.lineTo(X(s * 9), Y(87.5)); c.quadraticCurveTo(X(s * 10.6), Y(92), X(s * 10.4), Y(95)); c.lineTo(X(s * 1.8), Y(95)); c.closePath(); };
  paint(boot(-1), BOOT, -11, -1); paint(boot(1), BOOT, 1, 11);
  if (eq.piedi === 'scarponi') { line([[-8.6, 90], [-2.6, 90]], '#2a1e14', .5); line([[2.6, 90], [8.6, 90]], '#2a1e14', .5); }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(X(-10.4), Y(94.2), 8.6 * u, .8 * u); c.fillRect(X(1.8), Y(94.2), 8.6 * u, .8 * u);

  // braccia (spalla, gomito, polso)
  const armW = 5.6 + bulk;
  const arm = s => { const p = [[s * 12.5, 23], [s * (15.5 + bulk * .4), 38], [s * (16.2 + bulk * .4), 51]];
    c.beginPath(); c.moveTo(X(p[0][0]), Y(p[0][1])); c.quadraticCurveTo(X(p[1][0] + s * .6), Y(p[1][1]), X(p[2][0]), Y(p[2][1]));
    c.strokeStyle = LINE; c.lineWidth = (armW + .9) * u; c.stroke();
    const g = c.createLinearGradient(X(s * 10), 0, X(s * 20), 0); g.addColorStop(0, shade(sleeve, s < 0 ? 1.15 : .95)); g.addColorStop(1, shade(sleeve, s < 0 ? .9 : .7));
    c.strokeStyle = g; c.lineWidth = armW * u; c.stroke(); };
  arm(-1); arm(1);
  // polsini e mani
  const hand = eq.mani ? '#2b2b2e' : SKIN;
  for (const s of [-1, 1]) { const hx = s * (16.2 + bulk * .4);
    if (ext === 'giacca') paint(rrect(hx - 3.4, 49.5, 6.8, 2.6, 1), shade(EXT, .8));
    paint(ell(hx, 54.5, 2.9, 3.6), hand, hx - 3, hx + 3);
    if (eq.mani) line([[hx - 2.2, 52.4], [hx + 2.2, 52.4]], '#45454a', .7); }

  // busto
  const torso = (w, y1) => () => { c.moveTo(X(-3.5), Y(19.6)); c.quadraticCurveTo(X(-w - 1), Y(20.5), X(-w - .5), Y(25)); c.lineTo(X(-w + 2.4), Y(y1 - 4)); c.quadraticCurveTo(X(-w + 2.4), Y(y1), X(-w + 4), Y(y1));
    c.lineTo(X(w - 4), Y(y1)); c.quadraticCurveTo(X(w - 2.4), Y(y1), X(w - 2.4), Y(y1 - 4)); c.lineTo(X(w + .5), Y(25)); c.quadraticCurveTo(X(w + 1), Y(20.5), X(3.5), Y(19.6)); c.closePath(); };
  paint(torso(12.5 + bulk * .5, 56), top);
  // cintura
  if (!suit && ext !== 'giacca' && ext !== 'poncho') { paint(rrect(-10, 53.2, 20, 2.4, .6), '#2a2320'); paint(rrect(-1.6, 53.4, 3.2, 2, .4), '#a89a6a'); }
  if (eq.intimo && !eq.vestiti && !ext) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = .5 * u; for (let y = 27; y < 52; y += 3) line([[-10, y], [10, y]], 'rgba(255,255,255,.08)', .5); }
  if (eq.vestiti && !ext) { paint(poly([[-3.5, 19.8], [0, 24], [3.5, 19.8], [3, 22], [0, 26], [-3, 22]]), shade(top, 1.2)); line([[0, 24], [0, 34]], 'rgba(0,0,0,.35)', .4); }
  if (ext === 'giacca') { // giaccone imbottito: cuciture orizzontali, zip, colletto, tasche
    paint(torso(14.2, 62), EXT);
    for (const y of [32, 40, 48, 56]) line([[-11.4, y], [11.4, y]], 'rgba(0,0,0,.18)', .4);
    line([[0, 22], [0, 61.6]], '#2c3122', .6);
    paint(rrect(-10.5, 49, 6.5, 6.5, 1), shade(EXT, .9)); paint(rrect(4, 49, 6.5, 6.5, 1), shade(EXT, .9));
    paint(poly([[-5.4, 18.6], [0, 23], [5.4, 18.6], [6.2, 23], [0, 27], [-6.2, 23]]), shade(EXT, 1.1));
  }
  if (suit) { paint(torso(13.4, 57), EXT); line([[0, 21], [0, 56]], 'rgba(0,0,0,.45)', .5); paint(rrect(-11, 53, 22, 2.6, .6), shade(EXT, .75)); }
  if (ext === 'poncho') {
    paint(() => { c.moveTo(X(-4), Y(19.5)); c.quadraticCurveTo(X(-20), Y(20), X(-22), Y(60)); c.quadraticCurveTo(X(0), Y(63), X(22), Y(60)); c.quadraticCurveTo(X(20), Y(20), X(4), Y(19.5)); c.closePath(); }, EXT, -22, 22);
    for (const x of [-12, 0, 12]) line([[x * .4, 24], [x, 60]], 'rgba(0,0,0,.18)', .4);
    for (const s of [-1, 1]) paint(ell(s * 16.2, 61.5, 2.9, 3.4), hand, s * 16 - 3, s * 16 + 3);
  }
  // giubbotto antiproiettile
  if (eq.corazza) {
    const v = '#363b2e';
    paint(() => { c.moveTo(X(-10.5), Y(23)); c.lineTo(X(-6.5), Y(21.5)); c.quadraticCurveTo(X(0), Y(28), X(6.5), Y(21.5)); c.lineTo(X(10.5), Y(23)); c.lineTo(X(11), Y(50)); c.quadraticCurveTo(X(0), Y(52.5), X(-11), Y(50)); c.closePath(); }, v, -11, 11);
    for (const x of [-8.6, -3, 2.6]) { paint(rrect(x, 40, 5.4, 7, .8), shade(v, 1.12)); line([[x + .4, 41.6], [x + 5, 41.6]], 'rgba(0,0,0,.4)', .35); }
    line([[-11, 35], [11, 35]], 'rgba(0,0,0,.3)', .5);
  }
  // spallacci dello zaino
  if (eq.schiena) for (const s of [-1, 1]) { paint(poly([[s * 6.2, 20], [s * 9.6, 20.4], [s * 9.4, 44], [s * 6.6, 44]]), '#2f3824', s * 6, s * 10); paint(rrect(s * 8 - 1.6, 37, 3.2, 1.8, .4), '#1c1c1c'); }
  if (eq.schiena) line([[-8, 33], [8, 33]], '#1f2618', .9);

  // collo e testa
  paint(rrect(-3.1, 16.5, 6.2, 5, 1.2), SKIN_D, -3, 3);
  paint(ell(-6.1, 11.6, 1.4, 2.2), SKIN, -7, -5); paint(ell(6.1, 11.6, 1.4, 2.2), SKIN_D, 5, 7); // orecchie
  paint(() => { c.moveTo(X(-5.8), Y(8)); c.bezierCurveTo(X(-6.2), Y(16), X(-3.2), Y(19), X(0), Y(19)); c.bezierCurveTo(X(3.2), Y(19), X(6.2), Y(16), X(5.8), Y(8)); c.bezierCurveTo(X(5.6), Y(2.6), X(-5.6), Y(2.6), X(-5.8), Y(8)); c.closePath(); }, SKIN, -6, 6);
  // capelli
  if (!eq.testa) paint(() => { c.moveTo(X(-6), Y(9.6)); c.bezierCurveTo(X(-6.6), Y(2.4), X(6.6), Y(2.4), X(6), Y(9.6)); c.quadraticCurveTo(X(4.6), Y(6.4), X(1), Y(6.8)); c.quadraticCurveTo(X(-3.6), Y(6.2), X(-6), Y(9.6)); c.closePath(); }, HAIR, -6, 6);
  // volto
  const face = eq.viso;
  if (face !== 'maschera' && face !== 'autorespiratore') {
    line([[-3.6, 9.4], [-1.6, 9.1]], '#3a2a1f', .55); line([[1.6, 9.1], [3.6, 9.4]], '#3a2a1f', .55);
    for (const s of [-1, 1]) { c.fillStyle = '#f3ede4'; c.beginPath(); c.ellipse(X(s * 2.6), Y(11), 1.15 * u, .7 * u, 0, 0, 6.283); c.fill(); c.fillStyle = '#3b3328'; c.beginPath(); c.arc(X(s * 2.5), Y(11), .55 * u, 0, 6.283); c.fill(); }
    if (face !== 'maschera_impro') { line([[0, 11.6], [-.6, 14], [.4, 14.3]], 'rgba(120,80,60,.6)', .4); line([[-1.6, 16.3], [1.6, 16.3]], '#8a5a4a', .5); c.fillStyle = 'rgba(60,45,35,.18)'; c.beginPath(); c.ellipse(X(0), Y(16.6), 4 * u, 2.2 * u, 0, 0, 3.14); c.fill(); }
  }
  if (face === 'maschera_impro') { paint(() => { c.moveTo(X(-5.9), Y(12.6)); c.quadraticCurveTo(X(0), Y(12), X(5.9), Y(12.6)); c.quadraticCurveTo(X(5.4), Y(19.6), X(0), Y(19.8)); c.quadraticCurveTo(X(-5.4), Y(19.6), X(-5.9), Y(12.6)); c.closePath(); }, '#b9ae97', -6, 6); line([[-4.6, 15], [4.6, 15]], 'rgba(0,0,0,.15)', .4); }
  if (face === 'maschera' || face === 'autorespiratore') {
    paint(() => { c.moveTo(X(-6.2), Y(8)); c.bezierCurveTo(X(-6.6), Y(16), X(-3), Y(19.4), X(0), Y(19.4)); c.bezierCurveTo(X(3), Y(19.4), X(6.6), Y(16), X(6.2), Y(8)); c.quadraticCurveTo(X(0), Y(5.6), X(-6.2), Y(8)); c.closePath(); }, '#2e302c', -6, 6);
    for (const s of [-1, 1]) { paint(ell(s * 2.7, 11, 2.2, 2), '#1a1b19', s * 2.7 - 2, s * 2.7 + 2); const g = c.createRadialGradient(X(s * 2.7 - .6), Y(10.4), 0, X(s * 2.7), Y(11), 1.8 * u); g.addColorStop(0, '#d9ecf5'); g.addColorStop(1, '#5d8296'); c.fillStyle = g; c.beginPath(); c.ellipse(X(s * 2.7), Y(11), 1.7 * u, 1.5 * u, 0, 0, 6.283); c.fill(); }
    paint(ell(0, 17.6, 3.2, 2.9), face === 'autorespiratore' ? '#3a3d39' : '#5a5e55', -3, 3); paint(ell(0, 17.6, 1.6, 1.4), '#202220', -2, 2);
    line([[-6, 8.6], [-6.6, 7]], '#1c1c1a', .6); line([[6, 8.6], [6.6, 7]], '#1c1c1a', .6);
    if (face === 'autorespiratore') line([[2.6, 19], [7, 24], [11, 25]], '#222', 1.2);
  }
  // copricapo
  const head = eq.testa;
  if (head === 'berretto') {
    paint(() => { c.moveTo(X(-6.4), Y(7.6)); c.bezierCurveTo(X(-6.8), Y(-.8), X(6.8), Y(-.8), X(6.4), Y(7.6)); c.closePath(); }, '#8a2e27', -7, 7);
    paint(rrect(-6.9, 5.6, 13.8, 3, 1.2), '#74241f', -7, 7);
    for (let x = -5.5; x <= 5.5; x += 1.4) line([[x, 5.9], [x, 8.3]], 'rgba(0,0,0,.18)', .3);
    paint(ell(0, .6, 1.9, 1.7), '#b0463c', -2, 2);
  } else if (head === 'elmetto') {
    paint(() => { c.moveTo(X(-8), Y(8.4)); c.bezierCurveTo(X(-8.4), Y(-1.6), X(8.4), Y(-1.6), X(8), Y(8.4)); c.closePath(); }, '#55613f', -8, 8);
    paint(rrect(-8.8, 7.4, 17.6, 2, 1), '#475234', -9, 9);
    line([[-6.4, 9], [-5, 16], [0, 19.2], [5, 16], [6.4, 9]], 'rgba(30,30,25,.7)', .45);
  } else if (head === 'cappello') {
    paint(ell(0, 6.6, 10.4, 2.2), '#6b5a3c', -10, 10);
    paint(() => { c.moveTo(X(-5.6), Y(6.8)); c.bezierCurveTo(X(-5.8), Y(.2), X(5.8), Y(.2), X(5.6), Y(6.8)); c.closePath(); }, '#7d6a4a', -6, 6);
    paint(rrect(-5.6, 4.6, 11.2, 1.6, .4), '#4a3c28', -6, 6);
  }
  if (suit && !head) paint(() => { c.moveTo(X(-7.6), Y(10)); c.bezierCurveTo(X(-8), Y(1), X(8), Y(1), X(7.6), Y(10)); c.quadraticCurveTo(X(5.8), Y(5.4), X(0), Y(5.2)); c.quadraticCurveTo(X(-5.8), Y(5.4), X(-7.6), Y(10)); c.closePath(); }, EXT, -8, 8);

  // arma nella mano destra (a sinistra per chi guarda)
  drawWeapon(c, X, Y, u, -(16.2 + bulk * .4), 54.5, wield, paint, poly, rrect, line);
  c.restore();
}
function drawWeapon(c, X, Y, u, hx, hy, w, paint, poly, rrect, line) {
  if (!w || w === 'pugni') return;
  const LONG = ['fucile', 'carabina', 'balestra'], AXE = ['ascia', 'tomahawk', 'piccozza', 'ascia_pietra'], BLADE = ['machete', 'coltello'];
  if (w === 'pistola') { paint(poly([[hx - 1, hy - 1.4], [hx - 7.6, hy - 1.4], [hx - 7.6, hy + .8], [hx - 1, hy + .8]]), '#232323', hx - 8, hx); paint(rrect(hx - 1.6, hy - .6, 2.2, 4, .5), '#2d2a27', hx - 2, hx + 1); return; }
  if (w === 'arco') { c.beginPath(); c.moveTo(X(hx - 2), Y(hy - 22)); c.quadraticCurveTo(X(hx - 9), Y(hy), X(hx - 2), Y(hy + 22)); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.2 * u; c.stroke(); line([[hx - 2, hy - 22], [hx - 2, hy + 22]], '#d8d0c0', .25); return; }
  if (LONG.includes(w)) { // portato in diagonale lungo il fianco
    c.save(); c.translate(X(hx), Y(hy)); c.rotate(-0.42); c.translate(-X(0), 0);
    paint(rrect(-1.1, -30, 2.2, 26, .5), '#252525', -1, 1); paint(rrect(-1.8, -6, 3.6, 13, 1.2), w === 'carabina' ? '#2b2b2b' : '#5a3d24', -2, 2);
    if (w === 'balestra') paint(rrect(-7, -28, 14, 1.6, .6), '#3a3a3a', -7, 7);
    c.restore(); return;
  }
  c.save(); c.translate(X(hx), Y(hy)); c.rotate(-0.12); c.translate(-X(0), 0);
  if (AXE.includes(w)) { paint(rrect(-.9, -22, 1.8, 28, .6), '#7a5530', -1, 1); paint(poly([[-1, -22], [-7, -24.5], [-7.4, -16.5], [-1, -18.4]]), w === 'ascia_pietra' ? '#6d6a62' : '#9aa1a8', -7, -1); }
  else if (BLADE.includes(w)) { paint(rrect(-1, -1, 2, 5, .5), '#2a2420', -1, 1); paint(poly([[-1.1, -1], [1.1, -1], [1.6, w === 'coltello' ? -9 : -20], [-.4, w === 'coltello' ? -10.5 : -22]]), '#b9c0c6', -1, 2); }
  else if (w === 'lancia') { paint(rrect(-.8, -34, 1.6, 44, .5), '#7a5530', -1, 1); paint(poly([[-1.3, -34], [1.3, -34], [0, -40]]), '#8d9297', -1.5, 1.5); }
  else paint(rrect(-1.3, -20, 2.6, 25, 1), w === 'spranga' ? '#6d7277' : w === 'pala_pieghevole' ? '#3d4a3a' : '#6b4a2e', -1.4, 1.4);
  c.restore();
}

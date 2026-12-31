// Personaggi visti dall'alto, disegnati in base all'equipaggiamento.
// Sistema locale: +x è la direzione in cui il personaggio guarda.

const TWO_HANDED = new Set(['fucile', 'carabina', 'fucile_ass', 'lancia', 'balestra', 'arco', 'mazza', 'ascia', 'pompa', 'arco_compound']);

function cap(c, x0, y0, x1, y1, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function rr(c, x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// arma tenuta in mano, disegnata a partire dalla mano (hx,hy) verso +x
function drawWeapon(c, w, hx, hy, u) {
  switch (w) {
    case 'fucile': case 'carabina': case 'fucile_ass':
      rr(c, hx - u * .22, hy - u * .045, u * .3, u * .09, u * .03, '#5a3e27'); // calcio
      rr(c, hx + u * .05, hy - u * .035, u * .62, u * .07, u * .02, '#232323'); // canna
      if (w === 'carabina') rr(c, hx + u * .12, hy - u * .06, u * .18, u * .04, u * .01, '#111'); // ottica
      break;
    case 'pompa':
      rr(c, hx - u * .22, hy - u * .045, u * .28, u * .09, u * .03, '#1f1f1f'); // calcio
      rr(c, hx + u * .05, hy - u * .035, u * .55, u * .07, u * .02, '#2c2c2c'); // canna
      rr(c, hx + u * .24, hy - u * .055, u * .18, u * .11, u * .03, '#3a3a3a'); // astina
      break;
    case 'arco_compound': c.strokeStyle = '#2b2f2b'; c.lineWidth = u * .06; c.beginPath(); c.arc(hx - u * .05, hy, u * .28, -1.1, 1.1); c.stroke();
      for (const k of [-1, 1]) { c.fillStyle = '#6a6f73'; c.beginPath(); c.arc(hx + u * .08, hy + k * u * .25, u * .05, 0, 7); c.fill(); }
      cap(c, hx + u * .08, hy - u * .25, hx + u * .08, hy + u * .25, 1, '#ddd'); break;
    case 'pistola': rr(c, hx - u * .02, hy - u * .04, u * .24, u * .08, u * .02, '#1f1f1f'); break;
    case 'spada_castellano': rr(c, hx - u * .12, hy - u * .03, u * .14, u * .06, u * .02, '#5a2a22'); rr(c, hx + u * .02, hy - u * .14, u * .05, u * .28, u * .02, '#c9a24a'); c.fillStyle = '#dfe4e7'; c.beginPath(); c.moveTo(hx + u * .07, hy - u * .045); c.lineTo(hx + u * .78, hy - u * .03); c.lineTo(hx + u * .86, hy); c.lineTo(hx + u * .78, hy + u * .03); c.lineTo(hx + u * .07, hy + u * .045); c.fill(); c.fillStyle = 'rgba(60,70,80,.45)'; c.fillRect(hx + u * .1, hy - u * .008, u * .62, u * .016); break;
    case 'machete': rr(c, hx - u * .06, hy - u * .03, u * .1, u * .06, u * .02, '#2a2a2a'); c.fillStyle = '#c3c7c9'; c.beginPath(); c.moveTo(hx + u * .04, hy - u * .04); c.lineTo(hx + u * .5, hy - u * .06); c.quadraticCurveTo(hx + u * .56, hy, hx + u * .48, hy + u * .05); c.lineTo(hx + u * .04, hy + u * .03); c.fill(); break;
    case 'coltello': rr(c, hx - u * .04, hy - u * .025, u * .08, u * .05, u * .015, '#3b2a1d'); c.fillStyle = '#d0d3d5'; c.beginPath(); c.moveTo(hx + u * .04, hy - u * .025); c.lineTo(hx + u * .24, hy); c.lineTo(hx + u * .04, hy + u * .025); c.fill(); break;
    case 'ascia': case 'ascia_pietra':
      cap(c, hx - u * .1, hy, hx + u * .5, hy, u * .05, '#6b4a2c');
      c.fillStyle = w === 'ascia' ? '#8d9296' : '#7d776d'; c.beginPath(); c.moveTo(hx + u * .4, hy - u * .02); c.lineTo(hx + u * .5, hy - u * .17); c.lineTo(hx + u * .56, hy - u * .02); c.fill(); break;
    case 'mazza': c.fillStyle = '#b58a55'; c.beginPath(); c.moveTo(hx - u * .1, hy - u * .025); c.lineTo(hx + u * .58, hy - u * .055); c.lineTo(hx + u * .58, hy + u * .055); c.lineTo(hx - u * .1, hy + u * .025); c.fill(); break;
    case 'lancia': cap(c, hx - u * .35, hy, hx + u * .75, hy, u * .045, '#6b4a2c'); c.fillStyle = '#9aa0a4'; c.beginPath(); c.moveTo(hx + u * .72, hy - u * .05); c.lineTo(hx + u * .9, hy); c.lineTo(hx + u * .72, hy + u * .05); c.fill(); break;
    case 'arco': c.strokeStyle = '#6b4a2c'; c.lineWidth = u * .05; c.beginPath(); c.arc(hx - u * .05, hy, u * .32, -1.1, 1.1); c.stroke(); cap(c, hx + u * .09, hy - u * .29, hx + u * .09, hy + u * .29, 1, '#ddd'); break;
    case 'balestra': cap(c, hx - u * .15, hy, hx + u * .4, hy, u * .07, '#3b2f25'); c.strokeStyle = '#2a2a2a'; c.lineWidth = u * .05; c.beginPath(); c.arc(hx + u * .25, hy, u * .26, -1.2, 1.2); c.stroke(); break;
    case 'tomahawk':
      cap(c, hx - u * .08, hy, hx + u * .34, hy, u * .04, '#3a2a1e');
      c.fillStyle = '#7f8589'; c.beginPath(); c.moveTo(hx + u * .26, hy - u * .02); c.lineTo(hx + u * .3, hy - u * .15); c.lineTo(hx + u * .38, hy - u * .14); c.lineTo(hx + u * .35, hy + u * .01); c.fill();
      c.beginPath(); c.moveTo(hx + u * .3, hy + u * .01); c.lineTo(hx + u * .33, hy + u * .1); c.lineTo(hx + u * .35, hy + u * .01); c.fill(); break;
    case 'pala_pieghevole':
      cap(c, hx - u * .08, hy, hx + u * .42, hy, u * .04, '#2b2d2f');
      c.fillStyle = '#4f5a46'; c.beginPath(); c.moveTo(hx + u * .4, hy - u * .1); c.lineTo(hx + u * .58, hy - u * .08); c.lineTo(hx + u * .62, hy); c.lineTo(hx + u * .58, hy + u * .08); c.lineTo(hx + u * .4, hy + u * .1); c.fill(); break;
    case 'spranga': cap(c, hx - u * .05, hy, hx + u * .5, hy, u * .05, '#6e6a64'); break;
  }
}

// chitarra classica vista dall'alto: (0,0) è la buca, il manico va verso -y
function drawGuitar(c, u) {
  c.save(); c.lineWidth = Math.max(1, u * .02); c.strokeStyle = 'rgba(40,20,8,.8)';
  rr(c, -u * .035, -u * .62, u * .07, u * .56, u * .01, '#3a2416'); rr(c, -u * .055, -u * .74, u * .11, u * .14, u * .02, '#5a3820'); // manico e paletta
  c.fillStyle = '#c58a45'; c.beginPath(); c.moveTo(0, -u * .14); c.bezierCurveTo(u * .19, -u * .15, u * .17, u * .02, u * .125, u * .06); c.bezierCurveTo(u * .24, u * .1, u * .23, u * .36, 0, u * .36);
  c.bezierCurveTo(-u * .23, u * .36, -u * .24, u * .1, -u * .125, u * .06); c.bezierCurveTo(-u * .17, u * .02, -u * .19, -u * .15, 0, -u * .14); c.fill(); c.stroke();
  c.fillStyle = '#2a170c'; c.beginPath(); c.arc(0, 0, u * .055, 0, 7); c.fill(); rr(c, -u * .08, u * .2, u * .16, u * .03, u * .01, '#4a2c18'); // buca e ponte
  c.strokeStyle = 'rgba(245,235,215,.55)'; c.lineWidth = Math.max(.5, u * .008); for (const k of [-.02, 0, .02]) { c.beginPath(); c.moveTo(u * k, -u * .62); c.lineTo(u * k, u * .21); c.stroke(); }
  c.restore();
}

// look: { jacket, pants, skin, hair, hat, mask, vest, pack, roll, weapon, gloves, torch }
// anim: { walk: 0..1 fase, moving, swing: 0..1 (attacco), flash }
export function drawCharacter(c, x, y, s, dir, look, anim = {}) {
  const u = s * 1.4 * (anim.crouch ? 0.86 : 1); // accucciato quando è furtivo
  const ph = anim.moving ? Math.sin(anim.walk * 6.283) * (anim.crouch ? 0.5 : 1) : 0;
  c.save(); c.translate(x, y);
  if (anim.hidden) { c.globalAlpha = 0.5; c.strokeStyle = 'rgba(143,179,106,.7)'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.arc(0, 0, u * .6, 0, 7); c.stroke(); c.setLineDash([]); }
  // ombra
  c.fillStyle = 'rgba(0,0,0,.33)'; c.beginPath(); c.ellipse(u * .08, u * .1, u * .42, u * .36, 0, 0, 7); c.fill();
  c.rotate(dir);
  // piedi / scarponi
  const boot = look.boots || '#2b2520';
  rr(c, -u * .08 + ph * u * .14, -u * .2, u * .22, u * .12, u * .05, boot);
  rr(c, -u * .08 - ph * u * .14, u * .08, u * .22, u * .12, u * .05, boot);
  // zaino (dietro)
  if (look.pack === 'zaino') {
    rr(c, -u * .46, -u * .22, u * .3, u * .44, u * .07, '#4b5a3f');
    rr(c, -u * .44, -u * .17, u * .12, u * .34, u * .04, '#3c4833'); // tasca
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-u * .4, -u * .2, u * .02, u * .4);
    if (look.roll) { rr(c, -u * .54, -u * .26, u * .12, u * .52, u * .06, '#7a3e32'); c.fillStyle = 'rgba(0,0,0,.25)'; for (const k of [-.14, 0, .14]) c.fillRect(-u * .54, u * k, u * .12, u * .02); }
  } else if (look.pack === 'borsa') {
    rr(c, -u * .3, u * .06, u * .2, u * .22, u * .04, look.packCol || '#2f2a27');
  }
  if (look.guitar && anim.play !== 'chitarra') { c.save(); c.translate(-u * (look.pack === 'zaino' ? .42 : .24), u * .04); c.rotate(.5); c.scale(.8, .8); drawGuitar(c, u); c.restore(); } // a tracolla sulla schiena
  // braccia (dietro il busto se non armate)
  const two = look.weapon && TWO_HANDED.has(look.weapon);
  const sw = anim.swing || 0;
  const armCol = look.jacket, hand = look.gloves ? '#2a2a2a' : look.skin;
  const armW = u * .14;
  let rh, lh; // mani
  if (look.weapon) {
    if (two) { rh = [u * .3 + sw * u * .12, u * .06]; lh = [u * .38 + sw * u * .1, -u * .02]; }
    else { rh = [u * .34 + sw * u * .18, u * .16 - sw * u * .14]; lh = [u * .06 - ph * u * .1, -u * .3]; }
  } else { rh = [u * .08 + ph * u * .14, u * .3]; lh = [u * .08 - ph * u * .14, -u * .3]; }
  if (look.torch && !two) lh = [u * .3, -u * .2];
  if (anim.play === 'chitarra') { rh = [u * (.3 + .035 * Math.sin(anim.beat * 6.283)), u * .1]; lh = [u * .27, -u * (.34 + .07 * Math.sin(anim.beat * .8))]; } // una mano sulle corde, l'altra sul manico
  if (anim.play === 'armonica') { const k = Math.sin(anim.beat * 3.1) * .05; rh = [u * .27, u * (.12 + k)]; lh = [u * .27, u * (-.12 + k)]; } // mani attorno alla bocca
  if (anim.play === 'canna') { rh = [u * .3, u * .07]; lh = [u * .36, -u * .05]; } // tutte e due sulla canna
  cap(c, 0, u * .24, rh[0], rh[1], armW + 2, 'rgba(0,0,0,.45)'); cap(c, 0, -u * .24, lh[0], lh[1], armW + 2, 'rgba(0,0,0,.45)');
  cap(c, 0, u * .24, rh[0], rh[1], armW, shade(armCol, .85));
  cap(c, 0, -u * .24, lh[0], lh[1], armW, shade(armCol, .85));
  // busto
  rr(c, -u * .19, -u * .32, u * .38, u * .64, u * .15, 'rgba(0,0,0,.45)');
  rr(c, -u * .18, -u * .31, u * .36, u * .62, u * .14, armCol);
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.roundRect(-u * .14, -u * .27, u * .14, u * .54, u * .08); c.fill(); // luce sulle spalle
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(u * .17, -u * .12); c.lineTo(u * .17, u * .12); c.stroke(); // cerniera
  if (look.pack === 'zaino') { c.fillStyle = '#3c4833'; c.fillRect(-u * .16, -u * .26, u * .3, u * .06); c.fillRect(-u * .16, u * .2, u * .3, u * .06); } // spallacci
  if (look.pack === 'borsa') { c.strokeStyle = '#1e1a18'; c.lineWidth = u * .04; c.beginPath(); c.moveTo(-u * .16, -u * .26); c.lineTo(u * .14, u * .24); c.stroke(); }
  if (look.vest) { rr(c, -u * .12, -u * .22, u * .3, u * .44, u * .06, look.vestCol || '#2f3328'); c.fillStyle = look.vestCol ? shade(look.vestCol, 1.2) : '#3d4234'; c.fillRect(u * .04, -u * .16, u * .1, u * .12); c.fillRect(u * .04, u * .04, u * .1, u * .12); }
  if (look.hood && !look.hat) rr(c, -u * .26, -u * .17, u * .14, u * .34, u * .07, shade(armCol, .8)); // cappuccio abbassato
  if (look.fascia) { c.save(); c.translate(u * .04, u * .24); c.fillStyle = look.fascia; c.fillRect(-u * .05, -u * .09, u * .1, u * .18); c.restore(); c.fillStyle = look.fascia; c.fillRect(-u * .01, -u * .33, u * .1, u * .18); }
  if (look.badge) { c.fillStyle = look.badge; c.fillRect(-u * .02, u * .2, u * .08, u * .06); }
  if (anim.play === 'chitarra') { c.save(); c.translate(u * .28, u * .1); c.rotate(.12); drawGuitar(c, u * .92); c.restore(); }
  if (anim.play === 'armonica') rr(c, u * .2, (rh[1] + lh[1]) / 2 - u * .17, u * .075, u * .34, u * .02, '#c9ced2');
  // mani
  for (const [hx, hy] of [rh, lh]) { c.fillStyle = hand; c.beginPath(); c.arc(hx, hy, u * .07, 0, 7); c.fill(); }
  // torcia nella sinistra
  if (look.torch && !two) { rr(c, lh[0], lh[1] - u * .035, u * .16, u * .07, u * .02, '#3a3a3a'); c.fillStyle = look.torchOn ? '#fff2b0' : '#888'; c.fillRect(lh[0] + u * .15, lh[1] - u * .035, u * .03, u * .07); }
  // arma
  if (look.weapon) {
    c.save();
    if (!two && sw) { c.translate(rh[0], rh[1]); c.rotate(-sw * 1.2); c.translate(-rh[0], -rh[1]); }
    drawWeapon(c, look.weapon, rh[0], rh[1], u);
    if (anim.flash) { c.fillStyle = 'rgba(255,220,120,.9)'; c.beginPath(); c.arc(rh[0] + u * (two ? .72 : .28), rh[1], u * .1, 0, 7); c.fill(); }
    c.restore();
  }
  // testa
  const hx = u * .03;
  if (look.scarf) rr(c, -u * .1, -u * .15, u * .26, u * .3, u * .1, look.scarf);
  if (look.chioma && look.chioma !== 'corti') { c.fillStyle = shade(look.hair, .9); c.beginPath(); // capelli lunghi, visti dall'alto: ricadono sulla schiena
    if (look.chioma === 'lunghi') c.roundRect(-u * .24, -u * .13, u * .26, u * .26, u * .09); else if (look.chioma === 'coda') c.ellipse(-u * .2, ph * u * .03, u * .13, u * .05, 0, 0, 7); else { c.ellipse(-u * .14, u * .12, u * .11, u * .04, -.5, 0, 7); c.ellipse(-u * .14, -u * .12, u * .11, u * .04, .5, 0, 7); } c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(hx, 0, u * .155, 0, 7); c.fill();
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, 0, u * .14, 0, 7); c.fill();
  c.fillStyle = shade(look.skin, .85); c.beginPath(); c.arc(hx + u * .14, 0, u * .03, 0, 7); c.fill(); // naso
  if (look.hat === 'elmetto') {
    c.fillStyle = look.helm || '#4f5a3c'; c.beginPath(); c.arc(hx - u * .01, 0, u * .19, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(hx - u * .01, 0, u * .19, 0, 7); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.arc(hx - u * .05, -u * .05, u * .08, 0, 7); c.fill();
  } else if (look.hat === 'berretto') {
    c.fillStyle = look.hatCol || '#7a3a2f'; c.beginPath(); c.arc(hx - u * .035, 0, u * .135, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(hx - u * .15, k * u * .045); c.lineTo(hx + u * .06, k * u * .045); c.stroke(); }
    c.fillStyle = shade(look.hatCol || '#7a3a2f', 1.3); c.beginPath(); c.arc(hx - u * .06, 0, u * .04, 0, 7); c.fill(); // pon pon
  } else if (look.hat === 'cappuccio') {
    c.fillStyle = shade(look.jacket, .9); c.beginPath(); c.arc(hx - u * .03, 0, u * .18, Math.PI * .35, Math.PI * 1.65); c.fill();
  } else if (look.hat === 'bandana') {
    c.fillStyle = look.hair; c.beginPath(); c.arc(hx - u * .04, 0, u * .14, Math.PI * .5, Math.PI * 1.5); c.fill();
    c.fillStyle = '#8a2b22'; c.fillRect(hx - u * .03, -u * .15, u * .06, u * .3);
  } else if (look.hat === 'tesa') { // cappello da trekking a tesa larga
    c.fillStyle = shade(look.hatCol || '#6b5a3e', .8); c.beginPath(); c.arc(hx - u * .03, 0, u * .215, 0, 7); c.fill();
    c.fillStyle = look.hatCol || '#6b5a3e'; c.beginPath(); c.arc(hx - u * .03, 0, u * .125, 0, 7); c.fill();
    c.strokeStyle = '#2d241a'; c.lineWidth = u * .025; c.beginPath(); c.arc(hx - u * .03, 0, u * .125, 0, 7); c.stroke();
  } else if (look.hat === 'cap') {
    c.fillStyle = look.hatCol || '#2d2f33'; c.beginPath(); c.arc(hx - u * .02, 0, u * .155, 0, 7); c.fill(); rr(c, hx + u * .08, -u * .1, u * .12, u * .2, u * .05, shade(look.hatCol || '#2d2f33', .8));
  } else { c.fillStyle = look.hair; c.beginPath(); c.arc(hx - u * .03, 0, u * .14, Math.PI * .45, Math.PI * 1.55); c.fill(); }
  if (look.mask === 'gas' || look.mask === 'resp') {
    c.fillStyle = '#26282a'; c.beginPath(); c.arc(hx + u * .1, 0, u * .1, -1.6, 1.6); c.fill();
    c.fillStyle = look.mask === 'resp' ? '#b8892c' : '#545a5e'; c.beginPath(); c.arc(hx + u * .2, 0, u * .05, 0, 7); c.fill();
  } else if (look.mask === 'cloth') { c.fillStyle = '#6a6458'; c.beginPath(); c.arc(hx + u * .07, 0, u * .12, -1.3, 1.3); c.fill(); }
  c.restore();
}

// aspetto del protagonista ricavato dall'inventario
export function playerLook(inv, weapon, torchOn) {
  const has = k => (inv[k] || 0) > 0;
  const jacket = has('tuta_nbc') ? '#5b6345' : has('tuta') ? '#c9b23a' : has('tuta_ignifuga') ? '#a8874a' : has('giacca') ? '#55603f' : has('poncho') ? '#3e4a36' : has('mimetica') ? '#565d3c' : has('vestiti_inv') ? '#4a4f5c' : '#3d4654';
  return {
    jacket, skin: '#d2ad8c', hair: '#3a2a1f',
    hat: has('elmetto') || has('elmetto_bal') ? 'elmetto' : has('cappello') ? 'tesa' : has('berretto') ? 'berretto' : null,
    hood: has('giacca') || has('poncho'),
    mask: has('autorespiratore') ? 'resp' : has('maschera') || has('maschera_nbc') ? 'gas' : has('maschera_impro') ? 'cloth' : null,
    vest: has('giubbotto') || has('giubbotto_tattico'), pack: has('zaino') ? 'zaino' : 'borsa', roll: has('sacco_pelo') || has('sacco_pelo_n') || has('coperta'),
    weapon, guitar: has('chitarra'), gloves: has('guanti'), boots: has('scarponi') ? '#4a3626' : has('scarpe_trek') ? '#5a4a36' : '#1e1c1b',
    torch: has('torcia') || has('lampada') || has('telefono'), torchOn,
  };
}
export function npcLook(type, id, corps, p, fascia) { // fascia: il colore della banda, portato al braccio
  if (type === 'civile' && p?.kind === 'militare') { // faz: lealista (fascia bianca) o reazionario (fascia ruggine, senza gradi né elmetto), vedi fazioni.js
    const m = { jacket: '#5a6340', skin: ['#d2ad8c', '#b98d6a', '#8a6248'][p.pid % 3], hair: '#2a2420', hat: 'elmetto', helm: '#4f5a3c', vest: true, vestCol: '#474e33', weapon: 'carabina', gloves: true, boots: '#1d1a17', badge: '#e6e2d6' }, k = p.pid % 3;
    return p.faz === 'r' ? { ...m, jacket: ['#6b5638', '#5b5a48', '#4d4a45'][k], hat: k ? 'cap' : 'berretto', hatCol: '#3b352c', helm: undefined, vestCol: '#3a382f', badge: undefined, fascia: '#c07a3a' } : p.faz === 'l' ? { ...m, fascia: '#e4dfcf' } : m; }
  if (type === 'civile' && p) { // gente comune: piumini, giacconi, sciarpe; le armi si vedono solo se le tengono in mano
    const k = p.kind, j = { onesto: ['#2f4a6a', '#7a2f2f', '#b8a582', '#4a5a3a', '#5a5f66', '#8a5a7a'], diffidente: ['#4a4a32', '#3b3f2c', '#5a4632', '#2f3a3a'], disperato: ['#55504a', '#4a4540', '#6a5f52'], delinquente: ['#1e1e22', '#2a2a30', '#3a2a26', '#24303a'] }[k];
    return {
      jacket: j[(p.pid >>> 3) % j.length], skin: ['#e0bc9c', '#d2ad8c', '#c49a78', '#9a7254', '#7a5640'][(p.pid >>> 5) % 5], hair: p.role === 'pensionato' || p.role === 'pensionata' || p.role === 'nonna' ? '#c8c4bc' : ['#1d1a19', '#5a3a22', '#7a6a5a', '#a07a4a'][(p.pid >>> 7) % 4],
      hat: k === 'delinquente' ? ['cappuccio', null, 'cap'][p.pid % 3] : k === 'diffidente' ? ['tesa', 'berretto', 'cap'][p.pid % 3] : p.child ? 'berretto' : ['berretto', null, null][p.pid % 3], hatCol: ['#7a3a2f', '#2d3e5a', '#3a4a2a', '#5a5a5a'][(p.pid >>> 9) % 4],
      hood: !p.child && p.pid % 2 === 0, mask: k === 'delinquente' && p.pid % 4 === 0 ? 'cloth' : null,
      pack: p.child ? null : k === 'diffidente' ? 'zaino' : p.pid % 3 === 0 ? 'borsa' : null, packCol: '#3a332c',
      weapon: p.armed && !p.hideArm ? (p.gun ? (k === 'diffidente' ? 'fucile' : 'pistola') : ['spranga', 'coltello', 'mazza'][p.pid % 3]) : null,
      boots: k === 'disperato' ? '#4a4038' : '#2a2420',
      ...(p.ex ? { jacket: p.ex === 'ps' ? '#22304a' : '#171a22', hat: null, badge: p.ex === 'ps' ? '#e8eef6' : '#c8302c' } : {}), // chi portava la divisa ha ancora addosso la giacca
    };
  }
  if (type === 'agente') { // carabinieri: nero e banda rossa; polizia: blu con il giubbotto azzurro
    const cc = corps !== 'ps';
    return { jacket: cc ? '#171a22' : '#22304a', skin: ['#d2ad8c', '#b98d6a', '#8a6248'][id % 3], hair: '#2a2420', hat: 'cap', hatCol: cc ? '#101218' : '#1b2436', vest: true, vestCol: cc ? '#22252e' : '#3d5f86', pack: null, weapon: id % 3 === 0 ? 'carabina' : 'pistola', gloves: true, boots: '#121212', badge: cc ? '#c8302c' : '#e8eef6' };
  }
  const jackets = ['#3a2a26', '#2d3035', '#4a3b2a', '#3b3f2c', '#5a2f2b'];
  const weapons = ['mazza', 'machete', 'spranga', 'coltello', 'lancia', 'ascia'];
  return {
    jacket: jackets[id % jackets.length], skin: ['#d2ad8c', '#c49a78', '#9a7254'][id % 3], hair: ['#1d1a19', '#5a3a22', '#7a6a5a'][id % 3],
    hat: ['bandana', 'cappuccio', 'cap', null][id % 4], hatCol: '#2d2f33', mask: id % 3 === 0 ? 'cloth' : null,
    pack: id % 2 ? 'borsa' : null, weapon: weapons[id % weapons.length], boots: '#2a2420', fascia,
  };
}

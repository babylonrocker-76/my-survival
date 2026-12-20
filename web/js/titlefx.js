// Schermata iniziale: una scena animata che ricorda i momenti chiave del gioco.
// Sera d'inverno su un paese della pianura con le Alpi sullo sfondo: i missili in cielo, le esplosioni in quota
// sulle città lontane, il blackout, gli incendi, la cenere, un posto di blocco e i sopravvissuti in cammino.
// Ciclo di 34 secondi. Con "riduci movimento" la scena resta ferma su un'immagine dopo l'attacco.
const CYCLE = 34;
const R = s => { let x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);

export function startTitleFx(cv, onFlash) {
  const c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1, layers = null, raf = 0, t0 = performance.now(), lastFlash = -1;
  const ash = [], embers = [];
  function resize() {
    dpr = Math.min(1.5, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    layers = buildLayers(W, H, dpr);
    ash.length = 0; for (let i = 0; i < 160; i++) ash.push({ x: R(i) * W, y: R(i + 9) * H, v: 10 + R(i + 3) * 22, s: .6 + R(i + 5) * 1.8, p: R(i + 7) * 6 });
    embers.length = 0;
  }
  resize(); addEventListener('resize', resize);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (cv.offsetParent === null && getComputedStyle(cv.parentElement).display === 'none') return;
    if (cv.closest('[hidden]')) return;
    const T = window.__titleT ?? (still ? 24 : ((now - t0) / 1000) % CYCLE), dt = 1 / 60;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(c, W, H, T, dt, layers, ash, embers, still);
    const fl = T > 11 && T < 11.6 ? 1 : 0;
    if (fl && lastFlash !== Math.floor((now - t0) / 1000 / CYCLE)) { lastFlash = Math.floor((now - t0) / 1000 / CYCLE); onFlash?.(); }
  }
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
}

// ---------- livelli fissi: montagne, colline, paese ----------
function buildLayers(W, H, dpr) {
  const mk = () => { const k = document.createElement('canvas'); k.width = Math.round(W * dpr); k.height = Math.round(H * dpr); const g = k.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [k, g]; };
  const hz = H * .7;
  // Alpi
  const [alps, a] = mk();
  const ridge = []; for (let x = -10; x <= W + 10; x += 6) { const n = Math.sin(x * .004) * 40 + Math.sin(x * .011 + 2) * 26 + Math.sin(x * .031 + 1) * 10 + (R(x) - .5) * 8; ridge.push([x, hz - 120 - n - Math.max(0, Math.sin(x * .0023 + .8)) * 70]); }
  let gr = a.createLinearGradient(0, hz - 260, 0, hz); gr.addColorStop(0, '#3a4660'); gr.addColorStop(1, '#1b2232');
  a.fillStyle = gr; a.beginPath(); a.moveTo(-10, hz); ridge.forEach(([x, y]) => a.lineTo(x, y)); a.lineTo(W + 10, hz); a.closePath(); a.fill();
  a.fillStyle = 'rgba(220,228,240,.32)'; // neve sulle cime
  for (let i = 1; i < ridge.length - 1; i++) { const [x, y] = ridge[i]; if (y < hz - 185 && ridge[i - 1][1] > y && ridge[i + 1][1] >= y - 2) { a.beginPath(); a.moveTo(x, y); a.lineTo(x - 22, y + 26); a.lineTo(x - 8, y + 20); a.lineTo(x + 4, y + 30); a.lineTo(x + 20, y + 22); a.closePath(); a.fill(); } }
  // colline e boschi
  const [hills, h] = mk();
  gr = h.createLinearGradient(0, hz - 60, 0, hz + 10); gr.addColorStop(0, '#161c22'); gr.addColorStop(1, '#0e1216');
  h.fillStyle = gr; h.beginPath(); h.moveTo(-10, hz + 10);
  for (let x = -10; x <= W + 10; x += 4) h.lineTo(x, hz - 30 - Math.sin(x * .006 + 1) * 18 - Math.sin(x * .02) * 6 - (R(x * .3) > .7 ? 4 : 0));
  h.lineTo(W + 10, hz + 10); h.closePath(); h.fill();
  // paese: case, condomini, il campanile, i pioppi, i tralicci
  const [town, tw] = mk(), wins = [];
  const tx0 = W * .44, tx1 = W * .93;
  tw.fillStyle = '#0b0e11';
  for (let x = tx0, i = 0; x < tx1; i++) {
    const w = 26 + R(i) * 50, hgt = 22 + R(i + 40) * (R(i + 3) > .8 ? 60 : 30), y = hz - hgt + 6;
    tw.fillRect(x, y, w, hgt + 30);
    if (R(i + 7) > .35) { tw.beginPath(); tw.moveTo(x - 3, y); tw.lineTo(x + w / 2, y - 10 - R(i + 2) * 6); tw.lineTo(x + w + 3, y); tw.fill(); } // tetto
    for (let wy = y + 6; wy < hz - 2; wy += 11) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (R(wx * 7 + wy) > .55) wins.push([wx, wy, R(wx + wy * 3)]);
    x += w + 2 + R(i + 11) * 10;
  }
  const cx = W * .64; // campanile
  tw.fillRect(cx, hz - 120, 18, 130); tw.beginPath(); tw.moveTo(cx - 3, hz - 120); tw.lineTo(cx + 9, hz - 150); tw.lineTo(cx + 21, hz - 120); tw.fill();
  tw.fillStyle = '#151a1f'; tw.fillRect(cx + 5, hz - 112, 8, 12);
  tw.fillStyle = '#0b0e11';
  for (const px of [W * .4, W * .42, W * .95, W * .975]) { tw.beginPath(); tw.ellipse(px, hz - 40, 7, 40, 0, 0, 6.283); tw.fill(); tw.fillRect(px - 1, hz - 4, 2, 10); } // pioppi
  tw.strokeStyle = '#0b0e11'; tw.lineWidth = 2; // tralicci e fili
  const poles = [W * .02, W * .16, W * .3];
  for (const px of poles) { tw.beginPath(); tw.moveTo(px - 10, hz + 4); tw.lineTo(px, hz - 70); tw.lineTo(px + 10, hz + 4); tw.moveTo(px - 14, hz - 60); tw.lineTo(px + 14, hz - 60); tw.stroke(); }
  tw.lineWidth = 1; for (let k = 0; k < poles.length - 1; k++) for (const o of [-12, 12]) { tw.beginPath(); tw.moveTo(poles[k] + o, hz - 60); tw.quadraticCurveTo((poles[k] + poles[k + 1]) / 2 + o, hz - 44, poles[k + 1] + o, hz - 60); tw.stroke(); }
  // primo piano: il campo, la strada, il fosso
  const [fg, f] = mk();
  // campo con un velo di neve sporca di cenere: piu' chiaro del cielo notturno, cosi' le sagome si leggono
  gr = f.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, '#1f232a'); gr.addColorStop(.12, '#2e333b'); gr.addColorStop(.45, '#272c33'); gr.addColorStop(1, '#14171c');
  f.fillStyle = gr; f.fillRect(0, hz + 4, W, H);
  // solchi dei campi che convergono verso l'orizzonte
  f.lineWidth = 1;
  for (let i = -14; i <= 14; i++) { const x0 = W * .3 + i * W * .006, x1 = W * .3 + i * W * .09; f.strokeStyle = `rgba(12,14,18,${.32 - Math.abs(i) * .008})`; f.beginPath(); f.moveTo(x0, hz + 6); f.lineTo(x1, H); f.stroke(); }
  // chiazze di neve
  for (let i = 0; i < 70; i++) { const y = hz + 8 + Math.pow(R(i + 300), 1.6) * (H - hz), x = R(i + 400) * W, w = 8 + (y - hz) * .25 * (.5 + R(i + 500));
    f.fillStyle = `rgba(200,206,214,${.03 + R(i + 600) * .04})`; f.beginPath(); f.ellipse(x, y, w, w * .12, 0, 0, 6.283); f.fill(); }
  // la provinciale: asfalto, bordi innevati, mezzeria
  const rx0 = W * .755, rx1 = W * .79;
  f.fillStyle = '#16191e'; f.beginPath(); f.moveTo(rx0, hz + 4); f.lineTo(rx1, hz + 4); f.lineTo(W * 1.25, H); f.lineTo(W * .98, H); f.closePath(); f.fill();
  f.strokeStyle = 'rgba(215,220,228,.35)'; f.lineWidth = 1.5;
  f.beginPath(); f.moveTo(rx0, hz + 4); f.lineTo(W * .98, H); f.moveTo(rx1, hz + 4); f.lineTo(W * 1.25, H); f.stroke();
  f.strokeStyle = 'rgba(230,225,200,.45)'; f.setLineDash([14, 22]); f.lineWidth = 2; f.beginPath(); f.moveTo(W * .772, hz + 6); f.lineTo(W * 1.12, H); f.stroke(); f.setLineDash([]);
  // dosso in primo piano dove camminano i sopravvissuti
  f.fillStyle = '#050607'; f.beginPath(); f.moveTo(0, H); f.lineTo(0, H * .9);
  for (let x = 0; x <= W; x += 8) f.lineTo(x, H * .9 - Math.sin(x / W * 3.1) * H * .02 - (R(x) - .5) * 2);
  f.lineTo(W, H); f.closePath(); f.fill();
  for (let x = 4; x < W; x += 5 + R(x) * 8) { const y = H * .9 - Math.sin(x / W * 3.1) * H * .02; f.strokeStyle = '#050607'; f.beginPath(); f.moveTo(x, y + 2); f.lineTo(x + (R(x + 1) - .5) * 6, y - 4 - R(x + 2) * 8); f.stroke(); } // erba secca
  // foschia bassa all'orizzonte: fonde il campo con le colline
  gr = f.createLinearGradient(0, hz - 14, 0, hz + 40); gr.addColorStop(0, 'rgba(40,44,52,0)'); gr.addColorStop(.4, 'rgba(46,50,58,.55)'); gr.addColorStop(1, 'rgba(40,44,52,0)');
  f.fillStyle = gr; f.fillRect(0, hz - 14, W, 54);
  const stars = []; for (let i = 0; i < 140; i++) stars.push([R(i * 3) * W, R(i * 5) * hz * .75, R(i * 7)]);
  return { alps, hills, town, fg, wins, stars, hz, poles };
}

// ---------- disegno di un fotogramma ----------
const TARGETS = [[.3, 11], [.86, 13.2], [.58, 15.6]]; // dove cadono (in frazione di larghezza) e quando esplodono
function draw(c, W, H, T, dt, L, ash, embers, still) {
  const hz = L.hz;
  const after = clamp((T - 11) / 3), dusk = 1 - clamp(T / 8) * .35;
  // cielo
  const g = c.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, '#05070c'); g.addColorStop(.6, `rgb(${18 + 20 * dusk | 0},${22 + 12 * dusk | 0},${40 + 10 * dusk | 0})`);
  g.addColorStop(1, `rgb(${60 + 70 * after | 0},${40 + 18 * after | 0},${46 - 10 * after | 0})`);
  c.fillStyle = g; c.fillRect(0, 0, W, hz + 10);
  for (const [x, y, b] of L.stars) { c.fillStyle = `rgba(230,235,255,${(.25 + .5 * b) * (1 - after * .7) * (.7 + .3 * Math.sin(T * 2 + b * 9))})`; c.fillRect(x, y, 1.3, 1.3); }
  // bagliore delle città colpite all'orizzonte
  for (const [fx, te] of TARGETS) { const k = clamp((T - te) / 2.5); if (k <= 0) continue;
    const x = fx * W, gr = c.createRadialGradient(x, hz - 20, 0, x, hz - 20, W * .35);
    gr.addColorStop(0, `rgba(255,120,40,${.45 * k})`); gr.addColorStop(.4, `rgba(160,50,20,${.22 * k})`); gr.addColorStop(1, 'rgba(60,20,10,0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, hz + 10); }
  // funghi atomici lontani
  for (const [fx, te] of TARGETS) mushroom(c, fx * W, hz - 70, T - te, W, H);
  c.drawImage(L.alps, 0, 0, W, H);
  // missili: scie che salgono da sud e piombano sulle città lontane
  if (!still) for (let m = 0; m < TARGETS.length; m++) missile(c, W, H, hz, T, m);
  c.drawImage(L.hills, 0, 0, W, H);
  // finestre accese che si spengono col blackout
  for (const [x, y, r] of L.wins) { const off = T > 11.2 + r * 2.4; if (off) continue; c.fillStyle = `rgba(255,${200 + r * 40 | 0},${120 + r * 60 | 0},${.75 - r * .3})`; c.fillRect(x, y, 4, 5); }
  c.drawImage(L.town, 0, 0, W, H);
  // incendi in paese dopo l'onda d'urto
  if (T > 12.5) for (let i = 0; i < 4; i++) { const x = W * (.47 + R(i + 50) * .43), k = clamp((T - 12.5 - i * .8) / 2); if (k <= 0) continue;
    const fl = .75 + .25 * Math.sin(T * 13 + i * 3) * Math.sin(T * 7.3 + i);
    const gr = c.createRadialGradient(x, hz - 6, 0, x, hz - 6, 60 * k); gr.addColorStop(0, `rgba(255,150,60,${.55 * k * fl})`); gr.addColorStop(1, 'rgba(255,80,20,0)');
    c.fillStyle = gr; c.fillRect(x - 70, hz - 80, 140, 100);
    for (let j = 0; j < 5; j++) { const fx = x + (j - 2) * 6, ph = Math.sin(T * (9 + j * 2.3) + i * 5 + j) * .5 + .5, hh = (16 + R(i * 7 + j) * 20) * (.7 + .3 * ph) * k;
      const gf = c.createLinearGradient(0, hz, 0, hz - hh); gf.addColorStop(0, `rgba(255,${120 + 40 * fl | 0},40,${.95 * k})`); gf.addColorStop(.55, `rgba(255,${170 + 60 * ph | 0},70,${.8 * k})`); gf.addColorStop(1, 'rgba(255,230,150,0)');
      c.fillStyle = gf; c.beginPath(); c.moveTo(fx - 5, hz); c.quadraticCurveTo(fx - 6 + ph * 3, hz - hh * .55, fx + (ph - .5) * 6, hz - hh); c.quadraticCurveTo(fx + 6, hz - hh * .45, fx + 5, hz); c.closePath(); c.fill(); }
    for (let s = 0; s < 5; s++) { const p = ((T * .12 + s * .2 + i * .13) % 1), sx = x + p * 50 + Math.sin(T + s) * 6, sy = hz - 20 - p * 160; c.fillStyle = `rgba(40,36,34,${.35 * (1 - p) * k})`; c.beginPath(); c.arc(sx, sy, 10 + p * 34, 0, 6.283); c.fill(); }
    if (!still && Math.random() < .3 * k) embers.push({ x, y: hz - 10, vx: (Math.random() - .3) * 20, vy: -30 - Math.random() * 40, l: 1 }); }
  c.drawImage(L.fg, 0, 0, W, H);
  // riflesso degli incendi sulla neve del campo
  if (T > 12.5) { const k = clamp((T - 12.5) / 3), gr = c.createRadialGradient(W * .68, hz + 4, 0, W * .68, hz + 4, W * .38);
    gr.addColorStop(0, `rgba(255,120,50,${.22 * k})`); gr.addColorStop(1, 'rgba(255,90,30,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(0, hz + 4, W, H - hz); c.restore(); }
  // posto di blocco sulla provinciale: lampeggianti blu
  if (T > 16) { const x = W * .8, y = hz + 22, ph = (T * 1.25) % 1, on1 = ph < .13 || (ph > .2 && ph < .33), on2 = (ph > .5 && ph < .63) || (ph > .7 && ph < .83);
    const S = Math.min(W, H) / 900;
    for (const [on, dx] of [[on1, -4], [on2, 4]]) if (on) { c.save(); c.globalCompositeOperation = 'lighter'; // luce blu sull'asfalto
      const gr = c.createRadialGradient(x + dx, y + 4, 0, x + dx, y + 4, 90 * S); gr.addColorStop(0, 'rgba(70,120,255,.35)'); gr.addColorStop(1, 'rgba(30,60,200,0)');
      c.fillStyle = gr; c.beginPath(); c.ellipse(x + dx, y + 4, 90 * S, 22 * S, 0, 0, 6.283); c.fill(); c.restore(); }
    c.fillStyle = '#0a0c10'; // l'auto di servizio messa di traverso
    c.beginPath(); c.roundRect(x - 24 * S, y - 9 * S, 48 * S, 10 * S, 3 * S); c.fill();
    c.beginPath(); c.moveTo(x - 13 * S, y - 9 * S); c.lineTo(x - 8 * S, y - 17 * S); c.lineTo(x + 9 * S, y - 17 * S); c.lineTo(x + 15 * S, y - 9 * S); c.fill();
    c.fillStyle = 'rgba(200,60,60,.55)'; c.fillRect(x - 24 * S, y - 5 * S, 48 * S, 1.5 * S); // striscia rossa
    for (const cx of [x - 44 * S, x + 40 * S, x + 58 * S]) { c.fillStyle = '#d96a2a'; c.beginPath(); c.moveTo(cx - 3.5 * S, y + 1 * S); c.lineTo(cx, y - 9 * S); c.lineTo(cx + 3.5 * S, y + 1 * S); c.fill(); c.fillStyle = 'rgba(235,235,235,.8)'; c.fillRect(cx - 2 * S, y - 5 * S, 4 * S, 1.5 * S); } // coni
    for (const [on, dx] of [[on1, -4], [on2, 4]]) { const lx = x + dx * S, ly = y - 19 * S;
      c.fillStyle = on ? '#bcd4ff' : '#1b2a55'; c.fillRect(lx - 2.5 * S, ly, 5 * S, 2.5 * S);
      if (on) { const gr = c.createRadialGradient(lx, ly, 0, lx, ly, 70 * S); gr.addColorStop(0, 'rgba(150,190,255,.9)'); gr.addColorStop(.15, 'rgba(60,110,255,.35)'); gr.addColorStop(1, 'rgba(30,60,200,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(lx - 80 * S, ly - 80 * S, 160 * S, 160 * S); c.restore(); } }
  }
  // sopravvissuti in cammino sul dosso
  survivors(c, W, H, T);
  // braci e cenere
  for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 6 * dt; e.l -= dt * .5; if (e.l <= 0) { embers.splice(i, 1); continue; } c.fillStyle = `rgba(255,${150 + e.l * 80 | 0},60,${e.l})`; c.fillRect(e.x, e.y, 2, 2); }
  const ashK = clamp((T - 13) / 4) * (T > CYCLE - 2 ? clamp((CYCLE - T) / 2) : 1);
  if (ashK > 0) for (const a of ash) { if (!still) { a.y += a.v * dt; a.x += (8 + Math.sin(T + a.p) * 10) * dt; if (a.y > H) { a.y = -5; a.x = Math.random() * W; } if (a.x > W) a.x = 0; }
    c.fillStyle = `rgba(200,196,188,${.5 * ashK})`; c.fillRect(a.x, a.y, a.s, a.s); }
  // il lampo: la vampata in quota illumina tutto il cielo (breve e non a piena intensità)
  for (const [fx, te] of TARGETS) { const d = T - te; if (d < 0 || d > 1.4) continue;
    const k = d < .08 ? d / .08 : Math.exp(-(d - .08) * 3.2), x = fx * W;
    const gr = c.createRadialGradient(x, hz - 170, 0, x, hz - 170, Math.max(W, H)); gr.addColorStop(0, `rgba(255,250,235,${.6 * k})`); gr.addColorStop(.3, `rgba(255,230,200,${.3 * k})`); gr.addColorStop(1, `rgba(255,200,160,${.08 * k})`);
    c.fillStyle = gr; c.fillRect(0, 0, W, H); }
  // vignetta, grana, dissolvenza a fine ciclo
  const v = c.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .3, W / 2, H * .55, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.65)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (!still) { c.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 60; i++) c.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
  const fade = Math.max(clamp((T - (CYCLE - 1.5)) / 1.5), 1 - clamp(T / 1.2));
  if (fade > 0 && !still) { c.fillStyle = `rgba(5,6,8,${fade})`; c.fillRect(0, 0, W, H); }
}
function missile(c, W, H, hz, T, m) {
  const [fx, te] = TARGETS[m], t1 = te - 6.5 + m * .3, k = (T - t1) / (te - t1);
  if (k < 0 || k > 1.02) return;
  const sx = W * (.95 - m * .35), sy = H * 1.05, ex = fx * W, ey = hz - 170, peak = H * .04;
  const P = u => { const x = sx + (ex - sx) * u, y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * peak + u * u * ey; return [x, y]; };
  const u = Math.min(1, k);
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = Math.max(0, u - i * .012), b = Math.max(0, u - (i + 1) * .012); if (a <= 0) break;
    const [x1, y1] = P(a), [x2, y2] = P(b); c.strokeStyle = `rgba(230,225,215,${.4 * (1 - i / 26)})`; c.lineWidth = 1 + i * .25; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  const [hx, hy] = P(u), gr = c.createRadialGradient(hx, hy, 0, hx, hy, 14); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.3, 'rgba(255,160,60,.6)'); gr.addColorStop(1, 'rgba(255,100,30,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(hx, hy, 14, 0, 6.283); c.fill();
}
function mushroom(c, x, y, d, W, H) {
  if (d < 0) return;
  const grow = ease(clamp(d / 9)), S = Math.min(W, H) / 900, fade = 1;
  // palla di fuoco che sale e si apre in una cappella, con il gambo
  const capY = y - (40 + grow * 190) * S, capR = (20 + grow * 95) * S;
  const hot = clamp(1 - d / 6);
  // gambo
  const gr = c.createLinearGradient(0, capY, 0, y + 120 * S); gr.addColorStop(0, `rgba(${110 + 130 * hot | 0},${70 + 80 * hot | 0},${55 + 40 * hot | 0},${.8 * fade})`); gr.addColorStop(1, 'rgba(70,45,38,0)');
  c.fillStyle = gr; c.beginPath(); c.moveTo(x - capR * .18, capY + capR * .4); c.quadraticCurveTo(x - capR * .3, y + 30 * S, x - capR * .6, y + 120 * S); c.lineTo(x + capR * .6, y + 120 * S); c.quadraticCurveTo(x + capR * .3, y + 30 * S, x + capR * .18, capY + capR * .4); c.closePath(); c.fill();
  // cappella: tanti sbuffi illuminati da sotto
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + d * .05, rx = Math.cos(a) * capR * .75, ry = Math.sin(a) * capR * .28, r = capR * (.38 + R(i) * .18);
    const g2 = c.createRadialGradient(x + rx, capY + ry + r * .3, 0, x + rx, capY + ry, r);
    g2.addColorStop(0, `rgba(${170 + 85 * hot | 0},${105 + 100 * hot | 0},${80 + 70 * hot | 0},${.8 * fade})`); g2.addColorStop(.6, `rgba(${100 + 100 * hot | 0},${68 + 40 * hot | 0},${60 + 10 * hot | 0},${.55 * fade})`); g2.addColorStop(1, 'rgba(60,40,40,0)');
    c.fillStyle = g2; c.beginPath(); c.arc(x + rx, capY + ry, r, 0, 6.283); c.fill(); }
  if (hot > 0) { const g3 = c.createRadialGradient(x, capY, 0, x, capY, capR * .7); g3.addColorStop(0, `rgba(255,240,190,${hot})`); g3.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g3; c.beginPath(); c.arc(x, capY, capR * .7, 0, 6.283); c.fill(); }
  // anello di condensa
  if (d > 1 && d < 7) { c.strokeStyle = `rgba(220,215,210,${.25 * (1 - (d - 1) / 6)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, capY + capR * .5, capR * 1.4, capR * .25, 0, 0, 6.283); c.stroke(); }
}
// tre figure in controluce: un adulto con lo zaino, un ragazzo, un cane. Camminano lente verso destra
function survivors(c, W, H, T) {
  const k = clamp((T - 17) / 2) * (T > CYCLE - 2 ? clamp((CYCLE - T) / 2) : 1); if (k <= 0) return;
  const base = (T - 17) * W * .016 + W * .5;
  const ground = x => H * .9 - Math.sin(x / W * 3.1) * H * .02;
  const S = Math.min(W, H) / 900;
  c.save(); c.globalAlpha = k; c.fillStyle = '#030304'; c.strokeStyle = '#030304'; c.lineCap = 'round';
  const person = (x, h, pack, ph, lamp) => {
    const y = ground(x), sw = Math.sin(ph) * 8 * S * h, u = h * S;
    c.lineWidth = 6 * u; c.beginPath(); c.moveTo(x, y - 46 * u); c.lineTo(x - sw, y); c.moveTo(x, y - 46 * u); c.lineTo(x + sw, y); c.stroke(); // gambe
    c.lineWidth = 13 * u; c.beginPath(); c.moveTo(x, y - 48 * u); c.lineTo(x + 2 * u, y - 86 * u); c.stroke(); // busto
    c.beginPath(); c.arc(x + 3 * u, y - 97 * u, 7.5 * u, 0, 6.283); c.fill(); // testa
    c.beginPath(); c.arc(x + 3 * u, y - 99 * u, 8.5 * u, Math.PI, 0); c.fill(); // berretto
    if (pack) { c.beginPath(); c.roundRect(x - 13 * u, y - 88 * u, 11 * u, 30 * u, 3 * u); c.fill(); c.beginPath(); c.roundRect(x - 13 * u, y - 60 * u, 13 * u, 6 * u, 3 * u); c.fill(); } // zaino e sacco a pelo
    c.lineWidth = 4.5 * u; c.beginPath(); c.moveTo(x + 2 * u, y - 82 * u); c.lineTo(x + 2 * u - sw * .6, y - 54 * u); c.stroke(); // braccio
    if (lamp) { const lx = x + 2 * u + sw * .6, ly = y - 56 * u; c.beginPath(); c.moveTo(x + 2 * u, y - 82 * u); c.lineTo(lx, ly); c.stroke();
      const gr = c.createRadialGradient(lx, ly, 0, lx, ly, 26 * u); gr.addColorStop(0, 'rgba(255,215,150,.7)'); gr.addColorStop(1, 'rgba(255,180,100,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(lx - 30 * u, ly - 30 * u, 60 * u, 60 * u); c.restore(); c.fillStyle = '#030304'; }
  };
  const dog = (x, ph) => { const y = ground(x), u = S, sw = Math.sin(ph) * 5 * u;
    c.beginPath(); c.ellipse(x, y - 20 * u, 16 * u, 7 * u, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(x + 16 * u, y - 27 * u, 6 * u, 5 * u, -.3, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(x + 18 * u, y - 31 * u); c.lineTo(x + 16 * u, y - 37 * u); c.lineTo(x + 13 * u, y - 31 * u); c.fill();
    c.lineWidth = 3 * u; c.beginPath(); for (const [lx, s] of [[-11, 1], [-7, -1], [8, -1], [12, 1]]) { c.moveTo(x + lx * u, y - 16 * u); c.lineTo(x + lx * u + sw * s, y); } c.moveTo(x - 15 * u, y - 22 * u); c.quadraticCurveTo(x - 24 * u, y - 30 * u, x - 22 * u, y - 18 * u); c.stroke(); };
  person(base, 1, true, T * 3.2, false);
  person(base - 46 * S, .78, false, T * 3.6 + 1, false);
  dog(base + 52 * S, T * 6);
  person(base - 120 * S, 1.02, true, T * 3 + 2, true);
  c.restore();
}

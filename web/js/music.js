// Colonna sonora generativa (Web Audio): niente file audio, tutto sintetizzato in tempo reale.
// Strati: tappeto d'archi scuro, basso, vento, campane/pianoforte sparsi (la scoperta),
// battito e tremolo acuto (la tensione). Il gioco comunica lo stato con update(); i momenti
// importanti con sting().
// gli effetti sonori (sfx.js) usano lo stesso contesto audio, con un volume a parte
let sfxComp = null; const sfxReady = [];
export function onAudio(f) { if (A && sfxComp) f(A, sfxComp); else sfxReady.push(f); }
let A = null, an = null, out, padBus, bellBus, tensBus, windGain, windFilt, rev, dly, pulseT = 0;
let on = localStorage.getItem('music') !== 'off', vol = +(localStorage.getItem('musicVol') || 0.6);
const S = { danger: 0, night: 0, inside: false, fire: false, alt: 0, hp: 100, mood: 'explore' };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// progressioni (note MIDI) per stato d'animo, in re eolio / frigio
const PROG = {
  explore: [[50, 57, 62, 65, 69], [46, 53, 62, 65, 69], [41, 53, 60, 64, 69], [48, 55, 62, 64, 67]], // Dm(9) Bbmaj7 Fmaj7 Csus2
  night: [[50, 57, 62, 65], [43, 55, 62, 67, 70], [39, 55, 62, 67, 70], [50, 57, 60, 65]],        // Dm  Gm  Eb  Dm7
  danger: [[50, 57, 62, 65], [51, 58, 63, 67], [50, 57, 62, 65], [49, 56, 61, 64]],                // Dm  Eb  Dm  C#dim
  shelter: [[41, 57, 60, 64, 69], [50, 57, 60, 65], [46, 57, 62, 65, 69], [48, 55, 64, 67]],       // Fmaj7 Dm7 Bbmaj7 C
};
const SCALE = { explore: [62, 64, 65, 67, 69, 72, 74, 76, 77, 81], night: [62, 63, 65, 67, 69, 70, 74, 75], danger: [62, 63, 66, 67, 70, 74], shelter: [60, 62, 64, 65, 67, 69, 72, 74, 76] };

function impulse(sec, decay) {
  const n = A.sampleRate * sec, b = A.createBuffer(2, n, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function noiseBuf(sec) { const n = A.sampleRate * sec, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } return b; }

export function initMusic() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = A.createGain(); out.gain.value = on ? vol : 0;
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  out.connect(comp).connect(A.destination);
  sfxComp = comp; sfxReady.forEach(f => f(A, comp)); sfxReady.length = 0;
  an = A.createAnalyser(); an.fftSize = 2048; comp.connect(an);
  rev = A.createConvolver(); rev.buffer = impulse(3.6, 2.6); const revG = A.createGain(); revG.gain.value = 0.55; rev.connect(revG).connect(out);
  dly = A.createDelay(2); dly.delayTime.value = 0.48; const fb = A.createGain(); fb.gain.value = 0.38; const dlf = A.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 2400;
  dly.connect(dlf).connect(fb).connect(dly); const dlyOut = A.createGain(); dlyOut.gain.value = 0.35; dlf.connect(dlyOut).connect(out); dlyOut.connect(rev);
  padBus = A.createGain(); padBus.gain.value = 0.22; padBus.connect(out); padBus.connect(rev);
  bellBus = A.createGain(); bellBus.gain.value = 0.2; bellBus.connect(out); bellBus.connect(rev); bellBus.connect(dly);
  tensBus = A.createGain(); tensBus.gain.value = 0; tensBus.connect(out); tensBus.connect(rev);
  // vento: rumore marrone filtrato, con raffiche
  const wn = A.createBufferSource(); wn.buffer = noiseBuf(6); wn.loop = true;
  windFilt = A.createBiquadFilter(); windFilt.type = 'bandpass'; windFilt.frequency.value = 500; windFilt.Q.value = 0.7;
  windGain = A.createGain(); windGain.gain.value = 0;
  const lfo = A.createOscillator(); lfo.frequency.value = 0.07; const lfoG = A.createGain(); lfoG.gain.value = 260; lfo.connect(lfoG).connect(windFilt.frequency); lfo.start();
  wn.connect(windFilt).connect(windGain).connect(out); windGain.connect(rev); wn.start();
  // tremolo acuto della tensione: archi stretti e dissonanti
  for (const [m, det] of [[74, -7], [75, 5], [81, 0]]) {
    const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det;
    const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
    const g = A.createGain(); g.gain.value = 0.02; const tr = A.createOscillator(); tr.frequency.value = 6.5 + Math.random(); const trG = A.createGain(); trG.gain.value = 0.018; tr.connect(trG).connect(g.gain); tr.start();
    o.connect(f).connect(g).connect(tensBus); o.start();
  }
  setInterval(tick, 200);
}

let chordIx = 0, nextChord = 0, nextBeat = 0, motif = [], motifPos = 0, beat = 0;
function padChord(notes, t, dur, mood) {
  const cut = { explore: 1100, night: 600, danger: 1500, shelter: 900 }[mood];
  notes.forEach((m, i) => {
    const g = A.createGain(), f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut * 0.6, t); f.frequency.linearRampToValueAtTime(cut, t + dur * 0.5); f.frequency.linearRampToValueAtTime(cut * 0.7, t + dur); f.Q.value = 0.8;
    const lvl = (i === 0 ? 0.5 : 0.28) / notes.length * 2.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 3.5); g.gain.setValueAtTime(lvl, t + dur - 1); g.gain.linearRampToValueAtTime(0, t + dur + 4);
    f.connect(g).connect(padBus);
    for (const det of i === 0 ? [0] : [-7, 6]) {
      const o = A.createOscillator(); o.type = i === 0 ? 'triangle' : 'sawtooth'; o.frequency.value = mtof(i === 0 ? m - 12 : m); o.detune.value = det;
      o.connect(f); o.start(t); o.stop(t + dur + 4.5);
    }
  });
}
function bell(m, t, v = 1, len = 3.2) {
  const f = mtof(m), g = A.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  g.connect(bellBus);
  for (const [mul, a] of [[1, 1], [2.01, .35], [3.98, .12], [0.5, .25]]) { const o = A.createOscillator(); o.type = mul === 1 ? 'triangle' : 'sine'; o.frequency.value = f * mul; const og = A.createGain(); og.gain.value = a; o.connect(og).connect(g); o.start(t); o.stop(t + len + .1); }
}
function heartbeat(t, v) {
  for (const [dt, a] of [[0, 1], [0.28, 0.6]]) {
    const o = A.createOscillator(), g = A.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(95, t + dt); o.frequency.exponentialRampToValueAtTime(42, t + dt + 0.22);
    g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(0.55 * a * v, t + dt + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.35);
    o.connect(g).connect(out); o.start(t + dt); o.stop(t + dt + 0.4);
  }
}
function moodOf() {
  if (S.danger > 0.45) return 'danger';
  if (S.inside && (S.fire || S.danger < 0.1) && S.night < 0.5) return 'shelter';
  if (S.fire) return 'shelter';
  return S.night > 0.5 ? 'night' : 'explore';
}
function tick() {
  if (!A || A.state !== 'running' || !on) return;
  const now = A.currentTime, mood = S.mood = moodOf();
  // livelli continui
  const wind = S.inside ? 0.015 : 0.05 + Math.min(0.12, S.alt / 20000) + S.night * 0.03;
  windGain.gain.setTargetAtTime(wind, now, 2);
  tensBus.gain.setTargetAtTime(Math.max(0, S.danger - 0.2) * 0.9 + (S.hp < 30 ? 0.15 : 0), now, S.danger > 0.5 ? 0.5 : 3);
  padBus.gain.setTargetAtTime(mood === 'danger' ? 0.26 : 0.2, now, 2);
  if (now >= nextChord - 0.1) {
    const prog = PROG[mood], dur = mood === 'danger' ? 7 : 13 + Math.random() * 5;
    padChord(prog[chordIx % prog.length], Math.max(now, nextChord), dur, mood);
    chordIx++; nextChord = Math.max(now, nextChord) + dur;
    if (chordIx % 4 === 0) motif = []; // nuovo tema ogni giro
  }
  // battito: accelera col pericolo
  if (S.danger > 0.35 && now >= pulseT) { heartbeat(now + 0.05, Math.min(1, S.danger)); pulseT = now + 60 / (62 + S.danger * 55); }
  // campane: un tema breve che torna e cambia
  if (now >= nextBeat - 0.1) {
    const t = Math.max(now, nextBeat), step = mood === 'danger' ? 0.4 : 0.62; nextBeat = t + step; beat++;
    const p = { explore: .3, night: .13, danger: .06, shelter: .22 }[mood];
    if (Math.random() < p) {
      const sc = SCALE[mood];
      if (motif.length < 5) { motif.push(sc[(Math.random() * sc.length) | 0]); bell(motif[motif.length - 1], t, 0.8); }
      else { let m = motif[motifPos++ % motif.length]; if (Math.random() < 0.25) m = sc[(Math.random() * sc.length) | 0]; bell(m, t, 0.55 + Math.random() * 0.4); if (Math.random() < 0.15) bell(m + 7, t + step / 2, 0.35); }
    }
  }
}

// stato del gioco, chiamato più volte al secondo
export function update(o) { Object.assign(S, o); }
// momenti: discover, danger, level, home, death
export function sting(kind) {
  if (!A || !on || A.state !== 'running') return;
  const t = A.currentTime + 0.05;
  if (kind === 'discover') [62, 69, 74, 76].forEach((m, i) => bell(m, t + i * 0.16, 0.7, 4));
  else if (kind === 'level') [69, 76, 81].forEach((m, i) => bell(m, t + i * 0.12, 0.6, 3));
  else if (kind === 'home') [57, 62, 65, 69, 72].forEach((m, i) => bell(m, t + i * 0.3, 0.7, 5));
  else if (kind === 'death') [69, 65, 62, 57, 50].forEach((m, i) => bell(m, t + i * 0.45, 0.8, 6));
  else if (kind === 'danger') {
    const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + 3); g.connect(out); g.connect(rev);
    const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.8); f.connect(g);
    for (const m of [38, 39, 45]) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.connect(f); o.start(t); o.stop(t + 3.1); }
    heartbeat(t, 1);
  }
}
export function toggleMusic() { on = !on; localStorage.setItem('music', on ? 'on' : 'off'); initMusic(); if (out) out.gain.setTargetAtTime(on ? vol : 0, A.currentTime, 0.4); return on; }
export function setVolume(v) { vol = v; localStorage.setItem('musicVol', v); if (out && on) out.gain.setTargetAtTime(v, A.currentTime, 0.2); }
export const musicOn = () => on;
export const musicVol = () => vol;
// per i test: stato e livello del segnale in uscita
export function musicDebug() { if (!an) return { running: false }; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let r = 0; for (const v of d) r += v * v; return { running: A.state, mood: S.mood, danger: S.danger, rms: Math.sqrt(r / d.length) }; }

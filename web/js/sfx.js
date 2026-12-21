// Effetti sonori: passi, porte, pioggia, vento sintetizzati (Web Audio); i versi degli animali, i rami e i fruscii
// sono registrazioni vere (CC0, da Freesound: vedi web/audio/CREDITI.md), con la sintesi come ripiego se non caricano.
// e i rumori della notte. Nei campi e nei boschi, al buio, si sentono allocchi e civette, volpi che urlano,
// rami che si spezzano, fruscii tra i cespugli, cani lontani. In paese cani, lamiere, qualche sparo lontano.
// Di giorno i corvi. Al chiuso tutto arriva attutito.
import { onAudio } from './music.js';

let A = null, bus = null, rev = null, noise = null, rainG = null, rainF = null, windG = null, windF = null;
let on = localStorage.getItem('sfx') !== 'off', vol = +(localStorage.getItem('sfxVol') || 0.8);
const S = { night: 0, cls: 50, inside: false, rain: 0, day: 0, urban: true, moving: false, wild: false };
let nextT = {}, lastLog = 0, logFn = null;

onAudio((ctx, comp) => {
  A = ctx; bus = A.createGain(); bus.gain.value = on ? vol : 0; bus.connect(comp);
  rev = A.createConvolver(); const n = A.sampleRate * 3.2, b = A.createBuffer(2, n, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  rev.buffer = b; const rg = A.createGain(); rg.gain.value = 0.5; rev.connect(rg).connect(bus);
  const nb = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = nb;
  // pioggia: rumore bianco filtrato, continuo
  const rs = A.createBufferSource(); rs.buffer = noise; rs.loop = true; rainF = A.createBiquadFilter(); rainF.type = 'highpass'; rainF.frequency.value = 900;
  const rl = A.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 7000; rainG = A.createGain(); rainG.gain.value = 0;
  rs.connect(rainF).connect(rl).connect(rainG).connect(bus); rs.start();
  // vento sui campi: rumore lento, filtrato, che sale e scende
  const ws = A.createBufferSource(); ws.buffer = noise; ws.loop = true; windF = A.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 380; windF.Q.value = 3;
  windG = A.createGain(); windG.gain.value = 0; const lfo = A.createOscillator(); lfo.frequency.value = 0.05; const lg = A.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(windF.frequency); lfo.start();
  ws.connect(windF).connect(windG).connect(bus); ws.start();
  loadClips();
  setInterval(tick, 250);
});

// ---------- registrazioni vere ----------
// più varianti per ogni verso, scelte a caso; si caricano in sottofondo all'avvio dell'audio
const CLIPS = { allocco: 3, civetta: 2, volpe: 3, cane: 3, lupo: 3, corvo: 2, ramo: 4, fruscio: 3 };
const CLIP_GAIN = { allocco: .55, civetta: .4, volpe: .5, cane: .5, lupo: .55, corvo: .35, ramo: .7, fruscio: .5 };
const BUF = {};
function loadClips() {
  for (const [k, n] of Object.entries(CLIPS)) for (let i = 1; i <= n; i++)
    fetch(`audio/${k}-${i}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => A.decodeAudioData(b)).then(buf => (BUF[k] ||= []).push(buf)).catch(() => {});
}
// suona una registrazione, se c'è, e ne restituisce la durata: 0 se non è (ancora) caricata
function clip(k, pan, dist) {
  const l = BUF[k]; if (!l || !l.length) return 0;
  const s = A.createBufferSource(); s.buffer = l[Math.random() * l.length | 0]; s.playbackRate.value = R(.96, 1.04);
  s.connect(voice(pan, dist, CLIP_GAIN[k])); s.start(A.currentTime + .05); return s.buffer.duration;
}
function sound(k, pan, dist) { const d = clip(k, pan, dist); if (!d) SND[k](pan, dist); return d; }

// una voce posizionata: pan (-1..1), distanza (0 vicino .. 1 lontanissimo), al chiuso attutita
function voice(pan, dist, gain = 1) {
  const g = A.createGain(), p = A.createStereoPanner(), f = A.createBiquadFilter();
  p.pan.value = Math.max(-1, Math.min(1, pan)); f.type = 'lowpass'; f.frequency.value = (S.inside ? 900 : 9000) * (1 - dist * 0.75);
  g.gain.value = gain * (1 - dist * 0.8) * (S.inside ? 0.45 : 1);
  const wet = A.createGain(); wet.gain.value = 0.25 + dist * 0.6;
  g.connect(f).connect(p).connect(bus); p.connect(wet).connect(rev);
  return g;
}
const R = (a, b) => a + Math.random() * (b - a);
function osc(type, t, dur, dest, f0, f1, env = [0.02, 0.4]) {
  const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(env[1], t + env[0]); g.gain.setValueAtTime(env[1], t + Math.max(env[0], dur - 0.08)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05); return o;
}
function burst(t, dur, dest, type, freq, q, lvl, attack = 0.003) {
  const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 3); s.stop(t + dur + 0.05);
}

// ---------- i suoni sintetizzati (per gli animali: solo ripiego) ----------
const SND = {
  // l'allocco: «huu... hu-hu-huuuu», con un leggero vibrato
  allocco(pan, dist) { const v = voice(pan, dist, .55), t = A.currentTime + .05;
    const hoot = (t0, d, f) => { const o = osc('sine', t0, d, v, f, f * 0.93, [0.06, 0.5]); const vib = A.createOscillator(), vg = A.createGain(); vib.frequency.value = 7; vg.gain.value = 6; vib.connect(vg).connect(o.frequency); vib.start(t0); vib.stop(t0 + d); };
    hoot(t, .7, 420); hoot(t + 1.7, .12, 400); hoot(t + 1.95, .12, 400); hoot(t + 2.25, 1.1, 430); },
  // la civetta: un «chiù» acuto, ripetuto
  civetta(pan, dist) { const v = voice(pan, dist, .35), t = A.currentTime + .05; for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) osc('sine', t + i * 1.4, .35, v, 1250, 950, [0.02, 0.45]); },
  // la volpe: un urlo roco, quasi umano. La cosa più inquietante della notte nei campi
  volpe(pan, dist) { const v = voice(pan, dist, .5), t = A.currentTime + .05;
    for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) { const t0 = t + i * R(.9, 1.4), f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 2; f.connect(v);
      osc('sawtooth', t0, .55, f, R(900, 1100), R(600, 700), [0.04, 0.35]); burst(t0, .5, f, 'bandpass', 1600, 3, .25); } },
  // cani lontani: latrati secchi, l'eco tra le case
  cane(pan, dist) { const v = voice(pan, dist, .6), t = A.currentTime + .05;
    for (let i = 0; i < 2 + (Math.random() * 4 | 0); i++) { const t0 = t + i * R(.35, .7), f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.2; f.connect(v);
      osc('sawtooth', t0, .16, f, R(380, 460), 260, [0.01, 0.5]); burst(t0, .14, f, 'bandpass', 900, 1, .4); } },
  // l'ululato del lupo
  lupo(pan, dist) { const v = voice(pan, dist, .5), t = A.currentTime + .05, f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(v);
    for (const [det, lv] of [[0, .4], [7, .2]]) { const o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.detune.value = det; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(520, t + .8); o.frequency.setValueAtTime(520, t + 2.2); o.frequency.linearRampToValueAtTime(360, t + 3.4);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + .5); g.gain.setValueAtTime(lv, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 3.5); o.connect(g).connect(f); o.start(t); o.stop(t + 3.6);
      const vib = A.createOscillator(), vg = A.createGain(); vib.frequency.value = 5; vg.gain.value = 8; vib.connect(vg).connect(o.frequency); vib.start(t); vib.stop(t + 3.6); } },
  // un ramo che si spezza: due, tre schiocchi secchi
  ramo(pan, dist) { const v = voice(pan, dist, .9), t = A.currentTime + .05; for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) burst(t + i * R(.04, .12), .05, v, 'highpass', 1800, .7, .8); },
  // fruscio tra i cespugli: qualcosa si muove
  fruscio(pan, dist) { const v = voice(pan, dist, .5), t = A.currentTime + .05, d = R(.6, 1.3), s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .8; g.gain.setValueAtTime(0, t);
    for (let k = 0; k < 8; k++) g.gain.linearRampToValueAtTime(Math.random() * .5, t + d * k / 8); g.gain.linearRampToValueAtTime(0, t + d);
    s.connect(f).connect(g).connect(v); s.start(t, Math.random() * 3); s.stop(t + d + .05); },
  // i corvi, di giorno, sui campi
  corvo(pan, dist) { const v = voice(pan, dist, .4), t = A.currentTime + .05;
    for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) { const t0 = t + i * R(.4, .6), f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 4; f.connect(v); osc('sawtooth', t0, .28, f, 620, 480, [0.02, 0.6]); } },
  // una lamiera che sbatte nel vento, in paese
  lamiera(pan, dist) { const v = voice(pan, dist, .45), t = A.currentTime + .05;
    for (const [fr, a] of [[180, .5], [413, .3], [767, .2], [1290, .12]]) { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = fr * R(.97, 1.03); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(g).connect(v); o.start(t); o.stop(t + 1.7); }
    burst(t, .08, v, 'bandpass', 2500, 1, .5); },
  // uno sparo lontano, con l'eco che rimbalza
  sparo(pan, dist) { const v = voice(pan, Math.max(.6, dist), 1), t = A.currentTime + .05; burst(t, .35, v, 'lowpass', 900, .7, 1, .001); burst(t + .45, .6, v, 'lowpass', 500, .7, .3, .01); },
  // un grido lontano, di notte in paese
  grido(pan, dist) { const v = voice(pan, Math.max(.7, dist), .35), t = A.currentTime + .05, f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = 3; f.connect(v); osc('sawtooth', t, 1.1, f, 700, 520, [0.15, 0.5]); },
};
// passi: cambiano col terreno
const STEP = {
  soft(t, v) { burst(t, .12, v, 'lowpass', 700, .7, .35, .01); },                       // prato, campo, terra
  hard(t, v) { burst(t, .06, v, 'bandpass', 1500, 1.2, .3); burst(t, .05, v, 'lowpass', 300, .7, .25); }, // asfalto, marciapiede
  wood(t, v) { burst(t, .08, v, 'lowpass', 420, 1.5, .4); if (Math.random() < .12) osc('triangle', t + .02, .25, v, R(180, 240), R(150, 200), [0.05, 0.05]); }, // pavimento di legno, che scricchiola
  tile(t, v) { burst(t, .05, v, 'bandpass', 2200, 2, .25); },                           // piastrelle
  crunch(t, v) { for (let i = 0; i < 4; i++) burst(t + i * .015, .03, v, 'highpass', 2500, .7, .22); }, // ghiaia, neve, cenere
  water(t, v) { burst(t, .25, v, 'bandpass', 1100, .8, .35, .02); },
};
let stepSide = 1;
export function step(kind, running) {
  if (!A || !on || A.state !== 'running') return;
  const v = A.createGain(); v.gain.value = (running ? .55 : .38); const p = A.createStereoPanner(); p.pan.value = (stepSide = -stepSide) * .12; v.connect(p).connect(bus);
  (STEP[kind] || STEP.soft)(A.currentTime + .01, v);
}
export function door(open) { if (!A || !on || A.state !== 'running') return; const v = voice(0, 0, .5), t = A.currentTime + .02;
  if (open) { const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6; f.connect(v); const o = osc('sawtooth', t, .55, f, R(140, 180), R(230, 300), [0.05, 0.25]); const w = A.createOscillator(), wg = A.createGain(); w.frequency.value = 22; wg.gain.value = 25; w.connect(wg).connect(o.frequency); w.start(t); w.stop(t + .6); }
  else { burst(t, .15, v, 'lowpass', 250, 1, .9, .002); burst(t, .05, v, 'bandpass', 1800, 2, .3); } }
export function rummage() { if (!A || !on || A.state !== 'running') return; const v = voice(R(-.2, .2), 0, .4), t = A.currentTime;
  for (let i = 0; i < 6; i++) burst(t + i * R(.06, .14), .08, v, i % 2 ? 'bandpass' : 'highpass', R(1500, 4000), 1, R(.2, .4)); }
// suono singolo dal gioco (es. il lupo che ulula, un cane che abbaia vicino), con direzione
export function play(kind, pan = 0, dist = .3) { if (!A || !on || A.state !== 'running' || !SND[kind]) return; sound(kind, pan, dist); }

// ---------- la notte ----------
// probabilità al secondo di ogni rumore, per ambiente
function rates() {
  const n = S.night, wild = S.wild, urban = S.urban, r = {};
  if (S.rain > 0.1) return r; // sotto il temporale si sente solo la pioggia
  if (n > 0.5) {
    if (wild) Object.assign(r, { allocco: 1 / 22, civetta: 1 / 35, volpe: 1 / 70, ramo: 1 / 28, fruscio: 1 / 20, cane: 1 / 60, lupo: S.day >= 2 ? 1 / 140 : 0 });
    else if (urban) Object.assign(r, { cane: 1 / 25, lamiera: 1 / 60, allocco: 1 / 70, ramo: 1 / 90, fruscio: 1 / 70, sparo: S.day >= 2 ? 1 / 160 : 0, grido: S.day >= 1 ? 1 / 220 : 0 });
    else Object.assign(r, { allocco: 1 / 40, cane: 1 / 45, ramo: 1 / 50, fruscio: 1 / 40, volpe: 1 / 120 });
  } else {
    if (wild) Object.assign(r, { corvo: 1 / 30, cane: 1 / 120, fruscio: 1 / 90, ramo: 1 / 120 });
    else Object.assign(r, { corvo: 1 / 80, cane: 1 / 70, lamiera: 1 / 120, sparo: S.day >= 3 ? 1 / 400 : 0 });
  }
  if (S.inside) for (const k in r) r[k] *= k === 'ramo' || k === 'fruscio' ? 0.2 : 0.6; // al chiuso: pochi rumori, attutiti
  return r;
}
// alcune frasi, rare, per dare corpo ai rumori più paurosi
const LINES = {
  volpe: 'Un urlo nel buio, roco, quasi umano. Poi un altro. È una volpe... probabilmente.',
  ramo: 'Un ramo si spezza, vicino. Poi più niente. Trattieni il fiato.',
  fruscio: 'Qualcosa si muove tra i cespugli, a pochi metri. Si ferma quando ti fermi tu.',
  allocco: 'Un allocco chiama dal bosco. Un altro gli risponde, più lontano.',
  sparo: 'Uno sparo, lontano. L\'eco rimbalza tra le case. Poi il silenzio.',
  grido: 'Un grido, da qualche parte nel paese. Dura un attimo.',
  lupo: 'Un ululato lungo, dalle colline. Il sangue ti si gela.',
};
function tick() {
  if (!A || A.state !== 'running') return;
  const now = A.currentTime, live = performance.now() - (S.at || 0) < 1500; // solo mentre si gioca (non nel menu o sulla mappa)
  if (!live) { rainG.gain.setTargetAtTime(0, now, .5); windG.gain.setTargetAtTime(0, now, .5); return; }
  rainG.gain.setTargetAtTime(on ? S.rain * (S.inside ? .18 : .45) : 0, now, 1.5);
  rainF.frequency.setTargetAtTime(S.inside ? 300 : 900, now, 1);
  windG.gain.setTargetAtTime(on ? (S.inside ? .03 : (S.wild ? .16 : .08) * (0.6 + S.night * 0.6)) : 0, now, 3);
  if (!on) return;
  for (const [k, p] of Object.entries(rates())) {
    if (!p || now < (nextT[k] || 0)) continue;
    if (Math.random() < p * 0.25) {
      const near = k === 'ramo' || k === 'fruscio' ? R(0, .35) : k === 'sparo' || k === 'grido' ? R(.6, .95) : R(.2, .8);
      const d = sound(k, R(-1, 1), near); nextT[k] = now + Math.max(6, d + 3); // mai due versi uguali sovrapposti
      if (LINES[k] && logFn && S.night > 0.5 && now - lastLog > 90 && Math.random() < .35) { lastLog = now; logFn(LINES[k]); }
    }
  }
}
// stato dal gioco: { night, cls, inside, rain, day }
export function sfxUpdate(o) { Object.assign(S, o); S.at = performance.now(); S.wild = S.cls === 10 || S.cls === 20 || S.cls === 30 || S.cls === 40 || S.cls === 90 || S.cls === 100; S.urban = S.cls === 50; }
export function sfxLog(f) { logFn = f; }
export function toggleSfx() { on = !on; localStorage.setItem('sfx', on ? 'on' : 'off'); if (bus) bus.gain.setTargetAtTime(on ? vol : 0, A.currentTime, .3); return on; }
export const sfxOn = () => on;
export function sfxDebug() { return { ready: !!A, on, S, rates: rates(), clips: Object.fromEntries(Object.entries(BUF).map(([k, l]) => [k, l.length])) }; }

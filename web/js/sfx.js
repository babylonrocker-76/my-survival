// Effetti sonori: passi, porte, pioggia, vento sintetizzati (Web Audio); i versi degli animali, i rami e i fruscii
// sono registrazioni vere (CC0, da Freesound: vedi web/audio/CREDITI.md), con la sintesi come ripiego se non caricano.
// e i rumori della notte. Nei campi e nei boschi, al buio, si sentono allocchi e civette, volpi che urlano,
// rami che si spezzano, fruscii tra i cespugli, cani lontani. In paese cani, lamiere, qualche sparo lontano.
// Di giorno i corvi. Al chiuso tutto arriva attutito.
import { onAudio } from './music.js';

let A = null, bus = null, amb = null, rev = null, noise = null, brown = null, rainIn = null, rainOut = null, rainInd = null, rainNoise = null, windG = null, windF = null;
let on = localStorage.getItem('sfx') !== 'off', vol = +(localStorage.getItem('sfxVol') || 0.8);
const S = { night: 0, cls: 50, inside: false, rain: 0, day: 0, urban: true, moving: false, wild: false };
let nextT = {}, lastLog = 0, logFn = null, inside = false, insideAt = 0;

onAudio((ctx, comp) => {
  A = ctx; bus = A.createGain(); bus.gain.value = on ? vol : 0; bus.connect(comp);
  rev = A.createConvolver(); const n = A.sampleRate * 3.2, b = A.createBuffer(2, n, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  rev.buffer = b; const rg = A.createGain(); rg.gain.value = 0.5; rev.connect(rg).connect(bus);
  const nb = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = nb;
  { const bb = A.createBuffer(1, A.sampleRate * 6, A.sampleRate), d2 = bb.getChannelData(0); let l = 0; for (let i = 0; i < d2.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d2[i] = l * 3.5; } brown = bb; }
  // pioggia e tuoni: un'uscita a parte, che non passa dal compressore della musica. Prima i passi lo facevano
  // «pompare» e la pioggia sfarfallava a ogni passo, soprattutto in casa
  amb = A.createGain(); amb.gain.value = on ? vol : 0; amb.connect(A.destination);
  // la pioggia: una sola sorgente (la registrazione vera, se c'è; se no rumore filtrato) e due ascolti che si
  // incrociano piano: fuori, scrosciante e chiara; dentro, cupa, sul tetto e sui vetri
  rainIn = A.createGain();
  const rs = A.createBufferSource(); rs.buffer = noise; rs.loop = true; rainNoise = A.createGain(); rainNoise.gain.value = 1;
  const nh = A.createBiquadFilter(); nh.type = 'highpass'; nh.frequency.value = 800; const nl = A.createBiquadFilter(); nl.type = 'lowpass'; nl.frequency.value = 6500;
  rs.connect(nh).connect(nl).connect(rainNoise).connect(rainIn); rs.start();
  rainOut = A.createGain(); rainOut.gain.value = 0; rainIn.connect(rainOut).connect(amb);
  const il = A.createBiquadFilter(); il.type = 'lowpass'; il.frequency.value = 700; il.Q.value = 0.5; const ip = A.createBiquadFilter(); ip.type = 'peaking'; ip.frequency.value = 220; ip.gain.value = 5;
  rainInd = A.createGain(); rainInd.gain.value = 0; rainIn.connect(il).connect(ip).connect(rainInd).connect(amb);
  // vento sui campi: rumore lento, filtrato, che sale e scende
  const ws = A.createBufferSource(); ws.buffer = noise; ws.loop = true; windF = A.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 380; windF.Q.value = 3;
  windG = A.createGain(); windG.gain.value = 0; const lfo = A.createOscillator(); lfo.frequency.value = 0.05; const lg = A.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(windF.frequency); lfo.start();
  ws.connect(windF).connect(windG).connect(bus); ws.start();
  loadClips();
  setInterval(tick, 250);
});

// ---------- registrazioni vere ----------
// più varianti per ogni verso, scelte a caso; si caricano in sottofondo all'avvio dell'audio
const CLIPS = { allocco: 3, civetta: 2, volpe: 3, cane: 3, lupo: 3, corvo: 2, ramo: 4, fruscio: 3, 'tuono-vicino': 3, 'tuono-lontano': 3, pioggia: 2 };
const CLIP_GAIN = { allocco: .55, civetta: .4, volpe: .5, cane: .5, lupo: .55, corvo: .35, ramo: .7, fruscio: .5 };
const BUF = {};
function loadClips() {
  for (const [k, n] of [...Object.entries(CLIPS), ...Object.entries(ARMI).map(([k, a]) => ['armi/' + k, a[0]])]) for (let i = 1; i <= n; i++)
    fetch(`audio/${k}-${i}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => A.decodeAudioData(b)).then(buf => { (BUF[k] ||= []).push(buf); if (k === 'pioggia' && BUF[k].length === 1) rainRec(buf); }).catch(() => {});
}
// la pioggia registrata, in loop, al posto del rumore: due copie sfasate per non sentire la cucitura
function rainRec(buf) {
  for (const off of [0, buf.duration / 2]) { const s = A.createBufferSource(), g = A.createGain(); s.buffer = buf; s.loop = true; g.gain.value = .6; s.connect(g).connect(rainIn); s.start(A.currentTime + .1, off); }
  rainNoise.gain.setTargetAtTime(0, A.currentTime, 2);
}
// il tuono: dist 0 (sopra la testa) .. 1 (lontanissimo). Registrazioni vere se ci sono; se no, un brontolio sintetico
export function thunder(dist, pan = 0) {
  if (!A || !on || A.state !== 'running') return;
  const near = dist < .3, l = BUF[near ? 'tuono-vicino' : 'tuono-lontano'] || BUF['tuono-lontano'] || BUF['tuono-vicino'];
  const t = A.currentTime + .03, g = A.createGain(), f = A.createBiquadFilter(), p = A.createStereoPanner();
  f.type = 'lowpass'; f.frequency.value = (inside ? 900 : 12000) * (1 - dist * .7); p.pan.value = pan * .6;
  g.gain.value = (1.1 - dist * .75) * (inside ? .6 : 1); g.connect(f).connect(p).connect(amb);
  const wet = A.createGain(); wet.gain.value = .3 + dist * .5; p.connect(wet).connect(rev);
  if (l && l.length) { const s = A.createBufferSource(); s.buffer = l[Math.random() * l.length | 0]; s.playbackRate.value = R(.9, 1.05) - dist * .1; s.connect(g); s.start(t); return; }
  if (near) { burst(t, .25, g, 'highpass', 1800, .5, .9, .002); burst(t + .02, .6, g, 'lowpass', 900, .7, .8, .004); }
  const len = R(4, 8) * (.7 + dist * .6), n = 3 + (Math.random() * 4 | 0);
  for (let i = 0; i < n; i++) { const s = A.createBufferSource(), lf = A.createBiquadFilter(), gg = A.createGain(), t0 = t + (near ? .1 : R(0, .4)) + i * len / n * R(.6, 1.1);
    s.buffer = brown; lf.type = 'lowpass'; lf.frequency.value = R(90, 220) * (1 - dist * .4); gg.gain.setValueAtTime(0, t0); gg.gain.linearRampToValueAtTime(R(.5, 1) * (i ? .7 : 1), t0 + R(.05, .4)); gg.gain.exponentialRampToValueAtTime(.001, t0 + R(1.5, 3.5));
    s.connect(lf).connect(gg).connect(g); s.start(t0, Math.random() * 3); s.stop(t0 + 4); }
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
  // l'urlo del sasquatch: parte da un lamento basso, sale, si regge roco e ricade; poi la valle lo rimanda indietro due volte
  sasquatch(pan, dist) { const v = voice(pan, dist, 1), t = A.currentTime + .05, d = R(3.8, 5), k = R(.92, 1.06), gola = A.createGain(), out = A.createGain(), env = A.createGain();
    const nota = p => { p.setValueAtTime(135 * k, t); p.exponentialRampToValueAtTime(390 * k, t + d * .3); p.linearRampToValueAtTime(425 * k, t + d * .5); p.linearRampToValueAtTime(350 * k, t + d * .72); p.exponentialRampToValueAtTime(120 * k, t + d); };
    for (const [type, mul, lv] of [['sawtooth', 1, .5], ['sawtooth', 1.012, .35], ['square', .5, .22]]) { const o = A.createOscillator(), m = A.createGain(), g = A.createGain(); o.type = type; m.gain.value = lv; nota(o.frequency); o.detune.value = 1200 * Math.log2(mul);
      const tr = A.createOscillator(), tg = A.createGain(); tr.frequency.value = 5.5; tg.gain.setValueAtTime(0, t); tg.gain.linearRampToValueAtTime(11, t + d * .5); tr.connect(tg).connect(o.frequency); tr.start(t); tr.stop(t + d + .1);
      o.connect(m).connect(g).connect(gola); o.start(t); o.stop(t + d + .1); }
    const rs = A.createOscillator(), rg = A.createGain(); rs.type = 'triangle'; rs.frequency.value = 31; rg.gain.setValueAtTime(.08, t); rg.gain.linearRampToValueAtTime(.4, t + d * .55); rs.connect(rg).connect(gola.gain); gola.gain.value = .7; rs.start(t); rs.stop(t + d + .1); // la raucedine
    const s = A.createBufferSource(), sg = A.createGain(); s.buffer = noise; s.loop = true; sg.gain.value = .3; s.connect(sg).connect(gola); s.start(t); s.stop(t + d + .1); // il fiato
    for (const [f0, f1, q, lv] of [[380, 720, 4, 1.5], [850, 1250, 6, 1], [2400, 2700, 7, .35]]) { const f = A.createBiquadFilter(), g = A.createGain(); f.type = 'bandpass'; f.Q.value = q; g.gain.value = lv; // la bocca che si apre e si richiude
      f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + d * .4); f.frequency.setValueAtTime(f1, t + d * .65); f.frequency.linearRampToValueAtTime(f0, t + d); gola.connect(f).connect(g).connect(env); }
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.5, t + d * .18); env.gain.linearRampToValueAtTime(1, t + d * .4); env.gain.setValueAtTime(1, t + d * .66); env.gain.linearRampToValueAtTime(0, t + d);
    env.connect(out).connect(v);
    for (const [rit, lv, hz] of [[1.1, .3, 900], [2.3, .13, 600]]) { const dl = A.createDelay(3), f = A.createBiquadFilter(), g = A.createGain(); dl.delayTime.value = rit; f.type = 'lowpass'; f.frequency.value = hz; g.gain.value = lv; env.connect(dl).connect(f).connect(g).connect(v); } },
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
  // ripiego per le armi (le registrazioni vere sono più sotto): sparo, sparo col moderatore, corda di arco e balestra
  colpo(pan) { const v = voice(pan, 0, 1), t = A.currentTime + .005; burst(t, .07, v, 'highpass', 1400, .7, 1, .001); burst(t, .3, v, 'lowpass', 700, .8, 1, .001); burst(t + .3, .7, v, 'lowpass', 420, .7, .25, .02); },
  soffocato(pan) { const v = voice(pan, 0, .5), t = A.currentTime + .005; burst(t, .09, v, 'bandpass', 900, .9, .8, .001); burst(t + .05, .04, v, 'highpass', 2600, 1, .3); },
  scocco(pan) { const v = voice(pan, 0, .5), t = A.currentTime + .005; osc('triangle', t, .14, v, 210, 120, [.004, .5]); burst(t + .02, .16, v, 'bandpass', 2400, 1.2, .3, .02); },
  // il fischio con le dita: due note, la seconda sale e poi cade, con un po' di soffio
  fischio(pan) { const v = voice(pan, 0, .4), t = A.currentTime + .02;
    osc('sine', t, .2, v, 1700, 2500, [.02, .45]); osc('sine', t + .27, .24, v, 1900, 3100, [.02, .55]); osc('sine', t + .5, .3, v, 3100, 2000, [.01, .5]);
    burst(t, .2, v, 'bandpass', 2400, 5, .22, .02); burst(t + .27, .5, v, 'bandpass', 2700, 5, .25, .02); },
  // il nitrito: parte acuto, trema e scende
  nitrito(pan, dist) { const v = voice(pan, dist, .5), t = A.currentTime + .05, f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.1; f.connect(v);
    const o = osc('sawtooth', t, 1.3, f, 1150, 420, [.06, .5]), vib = A.createOscillator(), vg = A.createGain(); vib.frequency.setValueAtTime(15, t); vib.frequency.linearRampToValueAtTime(9, t + 1.3); vg.gain.value = 130; vib.connect(vg).connect(o.frequency); vib.start(t); vib.stop(t + 1.3);
    burst(t + 1.25, .35, v, 'bandpass', 650, 1.2, .35, .03); },
  // una carta posata sul tavolo: uno strofinio e un colpetto
  carta(pan) { const v = voice(pan, 0, .3), t = A.currentTime + .005; burst(t, .07, v, 'bandpass', R(2800, 3600), 1, .3, .01); burst(t + .06, .04, v, 'lowpass', 900, .8, .5, .002); },
  // il drone che si alza: un ronzio che sale di tono e si allontana
  drone(pan) { const v = voice(pan, 0, .1), t = A.currentTime + .02, f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + 5); f.connect(v);
    for (const k of [1, 1.03, 1.52]) osc('sawtooth', t, 5, f, 150 * k, 215 * k, [.4, .22]); },
  // il crepitio di un incendio: scoppiettii secchi sopra un soffio basso
  incendio(pan, dist) { const v = voice(pan, dist, .8), t = A.currentTime + .02; burst(t, 2.4, v, 'lowpass', 380, .7, .35, .5); for (let i = 0; i < 9; i++) burst(t + R(0, 2.2), .03, v, 'bandpass', R(1400, 4200), 1.5, R(.2, .6), .001); },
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
// martellate sui chiodi (n colpi) e colpi contro una porta barricata: il legno è sordo, la lamiera rimbomba
export function hammer(n = 5) { if (!A || !on || A.state !== 'running') return; const v = voice(0, 0, .5), t = A.currentTime + .02;
  for (let i = 0; i < n; i++) { const a = t + i * .26 + R(0, .04); burst(a, .05, v, 'bandpass', 2600, 4, .7, .001); burst(a, .08, v, 'lowpass', 420, 1, .5, .001); } }
export function bang(metal, pan = 0, dist = .1) { if (!A || !on || A.state !== 'running') return; const v = voice(pan, dist, .8), t = A.currentTime + .02;
  burst(t, .22, v, 'lowpass', 160, 1.5, 1.2, .002); if (metal) { burst(t, .55, v, 'bandpass', R(380, 460), 9, 1, .002); burst(t, .35, v, 'bandpass', R(900, 1100), 8, .5, .002); } else burst(t, .1, v, 'bandpass', 700, 2, .6, .002); }
export function rummage() { if (!A || !on || A.state !== 'running') return; const v = voice(R(-.2, .2), 0, .4), t = A.currentTime;
  for (let i = 0; i < 6; i++) burst(t + i * R(.06, .14), .08, v, i % 2 ? 'bandpass' : 'highpass', R(1500, 4000), 1, R(.2, .4)); }
// ---------- le armi ----------
// registrazioni vere (web/audio/armi/): [quante varianti, volume, suono sintetico di ripiego se il file non c'è]
const ARMI = {
  pistola: [1, .8, 'colpo'], pompa: [1, .8, 'colpo'], fucile: [1, 1.15, 'colpo'], fucile_ass: [1, .8, 'colpo'], carabina: [1, 1.1, 'colpo'],
  'pistola-silenziata': [1, .4, 'soffocato'], 'carabina-silenziata': [1, .5, 'soffocato'],
  arco: [2, .5, 'scocco'], arco_compound: [1, .55, 'scocco'], balestra: [1, .7, 'scocco'],
  otturatore: [1, .35], cartuccia: [1, .3], 'balestra-carica': [1, .3], vuoto: [1, .4],
  'freccia-legno': [2, .5, 'ramo'], 'accetta-legno': [2, .7, 'ramo'],
  lama: [3, .7, 'urto'], corpo: [2, .75, 'urto'], pugno: [3, .7, 'urto'], pala: [1, .55, 'urto'], fendente: [3, .5, 'aria'],
  esplosione: [2, 1.1, 'colpo'], molotov: [1, 1, 'colpo'], fumogeno: [1, .35], spray: [1, .4],
};
SND.urto = pan => { const v = voice(pan, 0, .6), t = A.currentTime + .005; burst(t, .16, v, 'lowpass', 240, 1, 1, .002); burst(t, .05, v, 'bandpass', 1300, 1, .4, .001); };
SND.aria = pan => { const v = voice(pan, 0, .4), t = A.currentTime + .005; burst(t, .28, v, 'bandpass', 700, 1.2, .5, .09); };
// dove: { pan, dist (0..1), fuori (tu sei al chiuso e il suono viene da fuori, o viceversa: arriva cupo), dopo (secondi) }.
// Il tuo colpo in casa non è attutito come i rumori di fuori: rimbomba di più
function arma(k, { pan = 0, dist = 0, fuori = false, dopo = 0 } = {}, vol = 1, rate = 1) {
  if (!A || !on || A.state !== 'running') return;
  const [, lvl, alt] = ARMI[k], l = BUF['armi/' + k];
  if (!l?.length) { if (alt) setTimeout(() => SND[alt](pan, dist), dopo * 1000); return; }
  const s = A.createBufferSource(), g = A.createGain(), f = A.createBiquadFilter(), p = A.createStereoPanner(), wet = A.createGain();
  s.buffer = l[Math.random() * l.length | 0]; s.playbackRate.value = rate * R(.96, 1.04);
  g.gain.value = lvl * vol * (1 - dist * .8) * (fuori ? .5 : 1); f.type = 'lowpass'; f.frequency.value = (fuori ? 900 : 18000) * (1 - dist * .75);
  p.pan.value = Math.max(-1, Math.min(1, pan)); wet.gain.value = (S.inside ? .3 : .12) + dist * .5;
  s.connect(g).connect(f).connect(p).connect(bus); p.connect(wet).connect(rev); s.start(A.currentTime + .005 + dopo);
}
// uno sparo, una freccia che parte, un tomahawk lanciato. mia: { left } se l'arma è la tua, con i colpi rimasti: allora si sente anche la ricarica
let canne = 0;
export function sfxShot(id, hushed, dove = {}, mia = null) {
  if (id === 'tomahawk') return arma('fendente', dove, 1, 1.15);
  arma(hushed && ARMI[id + '-silenziata'] ? id + '-silenziata' : ARMI[id] ? id : 'pistola', dove);
  if (!mia?.left) return;
  const t = (dove.dopo || 0);
  if (id === 'carabina') arma('otturatore', { ...dove, dopo: t + .75 });
  else if (id === 'balestra') arma('balestra-carica', { ...dove, dopo: t + .9 });
  else if (id === 'fucile' && ++canne % 2 === 0) for (const d of [.8, 1.15]) arma('cartuccia', { ...dove, dopo: t + d }); // la doppietta si ricarica ogni due colpi
}
// frecce, dardi e tomahawk che arrivano: nel legno (o nella paglia, più sordo) o addosso a qualcuno
export function sfxImpact(id, cosa, dove) {
  if (cosa === 'corpo') return arma('lama', dove, .8, id === 'tomahawk' ? .85 : 1.2);
  arma(id === 'tomahawk' ? 'accetta-legno' : 'freccia-legno', dove, cosa === 'paglia' ? .6 : 1, cosa === 'paglia' ? .7 : 1);
}
// corpo a corpo: [i suoni del colpo a segno con volume e tono, tono del fendente nell'aria (basso = arma pesante)]
const MISCHIA = {
  pugni: [[['pugno', 1, 1]], 1.25], coltello: [[['lama', .8, 1.15]], 1.4], machete: [[['lama', 1.1, .95]], 1.1], lancia: [[['lama', 1, .9]], 1.05],
  piccozza: [[['lama', .8, 1.1], ['corpo', .5, 1.2]], 1.1], tomahawk: [[['lama', .9, .95], ['corpo', .5, 1.1]], 1.15],
  ascia: [[['lama', .9, .8], ['corpo', .9, .9]], .85], ascia_pietra: [[['corpo', 1.1, .9], ['lama', .4, .75]], .85],
  mazza: [[['corpo', 1.2, .85], ['accetta-legno', .35, .8]], .9], pala_pieghevole: [[['pala', 1, 1.1], ['corpo', .7, 1]], .95],
  calcio: [[['corpo', 1, 1], ['vuoto', .5, .8]], .95], manganello: [[['corpo', 1, 1.2]], 1.2],
};
export function sfxMelee(id, hit, dove = {}) {
  const [colpi, aria] = MISCHIA[id] || MISCHIA.pugni, dopo = dove.dopo || 0;
  arma('fendente', dove, hit ? .6 : 1, aria);
  if (hit) for (const [k, v, r] of colpi) arma(k, { ...dove, dopo: dopo + .13 }, v, r);
}
// bombe (molotov, granata, carica), fumogeno, spray, scatto a vuoto
export function sfxBomb(id, dove = {}) {
  if (id !== 'molotov') return arma('esplosione', dove, id === 'carica' ? 1.1 : 1, id === 'carica' ? .85 : 1);
  arma('molotov', dove); if (A && on && A.state === 'running') setTimeout(() => SND.incendio(dove.pan || 0, dove.dist || 0), 500 + (dove.dopo || 0) * 1000);
}
export const sfxTool = (k, dove) => arma(k, dove);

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
  if (!live) { rainOut.gain.setTargetAtTime(0, now, .5); rainInd.gain.setTargetAtTime(0, now, .5); windG.gain.setTargetAtTime(0, now, .5); return; }
  // dentro o fuori cambia solo dopo un attimo che ci sei: sulla soglia la pioggia non va avanti e indietro
  if (S.inside !== inside) { if (!insideAt) insideAt = now; else if (now - insideAt > .6) { inside = S.inside; insideAt = 0; } } else insideAt = 0;
  rainOut.gain.setTargetAtTime(S.rain * (inside ? 0 : .5), now, .9);
  rainInd.gain.setTargetAtTime(S.rain * (inside ? .55 : 0), now, .9);
  const wk = S.wind || 0; // il vento del meteo: più forte, più acuto; da dentro si sente contro le imposte
  windG.gain.setTargetAtTime(on ? (S.inside ? .03 + wk * .08 : (S.wild ? .16 : .08) * (0.6 + S.night * 0.6) + wk * wk * .45) : 0, now, 3);
  windF.Q.setTargetAtTime(3 + wk * 4, now, 3);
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
export function toggleSfx() { on = !on; localStorage.setItem('sfx', on ? 'on' : 'off'); if (bus) { bus.gain.setTargetAtTime(on ? vol : 0, A.currentTime, .3); amb.gain.setTargetAtTime(on ? vol : 0, A.currentTime, .3); } return on; }
// il volume scelto dal giocatore (0..1): a zero gli effetti sono spenti, sopra lo zero si riaccendono
// keep: il volume a cui tornare riaccendendo (trascinando a zero non deve restare l'ultimo 5%)
export function setSfxVol(v, keep = vol) {
  on = v > 0; vol = on ? v : keep;
  try { localStorage.setItem('sfx', on ? 'on' : 'off'); localStorage.setItem('sfxVol', vol); } catch { }
  if (bus) for (const g of [bus, amb]) g.gain.setTargetAtTime(on ? vol : 0, A.currentTime, .05);
}
export const sfxOn = () => on;
export const sfxVol = () => vol;
// chi suona uno strumento: il contesto audio e un'uscita con un po' di stanza attorno (più eco al chiuso). null se l'audio non c'è
export function stage(room) { if (!A || A.state !== 'running') return null; const g = A.createGain(), wet = A.createGain(); wet.gain.value = room ? .3 : .1; g.connect(bus); g.connect(wet).connect(rev); return { A, dest: g }; }
export function sfxDebug() { return { ready: !!A, on, vol, bus: bus?.gain.value, amb: amb?.gain.value, S, inside, rainOut: rainOut?.gain.value, rainInd: rainInd?.gain.value, rates: rates(), clips: Object.fromEntries(Object.entries(BUF).map(([k, l]) => [k, l.length])) }; }
// il motore di un mezzo: due oscillatori a dente di sega (scoppi e ronzio), filtrati; il giro sale con la velocità.
// I mezzi vecchi e i trattori battono più bassi e irregolari, il motorino è acuto
let eng = null;
const ENG = { utilitaria: [32, .8], berlina: [28, .6], fuoristrada: [24, .9], furgone: [22, .8], camper: [20, .8], trattore: [14, 1.1], ape: [38, 1], motorino: [55, .9], gommone: [48, .9], lancia: [36, .9], generatore: [27, .7], barcone: [13, 1.1] };
export function sfxEngine(type, load = 0, vol = 1) {
  if (!A || A.state !== 'running') return;
  if (!type) { if (eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.lfo.stop(); } catch {} }, 800); } return; }
  if (!eng || eng.type !== type) {
    sfxEngine(null);
    const o1 = A.createOscillator(), o2 = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 2; g.gain.value = 0;
    lfo.frequency.value = 9; lg.gain.value = 3; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    const g2 = A.createGain(); g2.gain.value = .35; o1.connect(f); o2.connect(g2).connect(f); f.connect(g).connect(bus);
    o1.start(); o2.start(); lfo.start(); eng = { type, o1, o2, f, g, lfo };
  }
  const [base, rough] = ENG[type] || [30, .8], now = A.currentTime, r = Math.max(0, Math.min(1.2, load));
  eng.o1.frequency.setTargetAtTime(base * (1 + r * 2.2), now, .25); eng.o2.frequency.setTargetAtTime(base * .5 * (1 + r * 2.2) + 1.3, now, .25);
  eng.lfo.frequency.setTargetAtTime(base / 4 * (1 + r), now, .3); eng.f.frequency.setTargetAtTime(300 + r * 900 * rough, now, .3);
  eng.g.gain.setTargetAtTime(on ? (.16 + r * .12) * vol : 0, now, .2);
}

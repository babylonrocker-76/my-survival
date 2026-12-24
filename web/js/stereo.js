// Lo stereo portatile anni 90 e le musicassette: quali cassette esistono, dove si trovano, e come suonano.
// Due tipi di cassette:
//  - quelle «registrate dalla radio» aprono il lettore ufficiale di TuneIn su vere radio web, dal classic rock agli anni 90 (serve internet);
//  - quelle dei gruppi suonano brani originali, scritti per il gioco: gruppi e titoli sono inventati. Le note stanno in
//    tools/brani.mjs, che li incide in web/audio/nastri/.
// Perché TuneIn e non un flusso qualsiasi: SomaFM vieta l'uso nei videogiochi e laut.fm vieta di incorporare i suoi flussi in altri
// siti. TuneIn dà un lettore fatto apposta per essere incorporato, che va lasciato visibile e così com'è.
// Qui non c'è niente dello stato del gioco: chi ascolta, le pile e chi ti sente stanno in game.js.

export const PILE = 4, PILE_ORE = 10; // quante batterie servono, e quante ore di ascolto danno
export const VOLUMI = { basso: { n: 'Basso', r: 6, g: .4 }, alto: { n: 'Alto', r: 20, g: 1 } }; // r: metri entro cui ti sentono
// lati: due per cassetta. radio: il numero della stazione su TuneIn. brano: un nastro in web/audio/nastri
export const CASSETTE = {
  mc_radio80: { n: 'Cassetta «Dalla radio, anni 80»', anni: 80, col: '#e0567a', lati: [{ n: 'Radio 80', radio: 's74100', d: 'I successi degli anni 80' }, { n: 'Radio Italo Disco Net', radio: 's339124', d: 'Italo disco' }] },
  mc_radio90: { n: 'Cassetta «Dalla radio, anni 90»', anni: 90, col: '#4aa3c9', lati: [{ n: 'RauteMusik 90s', radio: 's238406', d: 'I successi degli anni 90' }, { n: 'Decibel EuroDance', radio: 's309351', d: 'Eurodance' }] },
  mc_radiorock: { n: 'Cassetta «Dalla radio, rock anni 70»', anni: 70, col: '#b5472f', lati: [{ n: 'Rock Antenne 70er Rock', radio: 's309509', d: 'Il rock degli anni 70' }, { n: 'Arrow Classic Rock', radio: 's6702', d: 'I classici del rock' }] },
  mc_radiohard: { n: 'Cassetta «Dalla radio, rock anni 80»', anni: 80, col: '#7a86c9', lati: [{ n: 'Rock Antenne 80er Rock', radio: 's309386', d: 'Il rock degli anni 80' }, { n: 'The Lynx Classic Rock', radio: 's281642', d: 'I classici del rock' }] },
  mc_ghisa: { n: 'Cassetta degli Altoforno, «Ghisa»', anni: 70, chi: 'Altoforno', col: '#a8552c', lati: [{ n: 'Ghisa', brano: 'ghisa', d: 'Hard rock con l\'organo' }, { n: 'Fino alle ultime file', brano: 'file', d: 'Rock da grande palco' }] },
  mc_valico: { n: 'Cassetta dei Lupi del Brennero, «Oltre il valico»', anni: 80, chi: 'Lupi del Brennero', col: '#5f7fa8', lati: [{ n: 'Oltre il valico', brano: 'valico', d: 'Hard rock al galoppo' }, { n: 'Autogrill', brano: 'grill', d: 'Rock da strada' }] },
  mc_neon: { n: 'Cassetta dei Vetrosabbia, «Notti al neon»', anni: 80, chi: 'Vetrosabbia', col: '#c86adf', lati: [{ n: 'Lungolago \'84', brano: 'lungolago', d: 'Italo disco' }, { n: 'Cabina telefonica', brano: 'cabina', d: 'Ballata synth-pop' }] },
  mc_fabbrica: { n: 'Cassetta dei Pendolari del Nord, «Turno di notte»', anni: 80, chi: 'I Pendolari del Nord', col: '#d8963c', lati: [{ n: 'Turno di notte', brano: 'turno', d: 'New wave' }, { n: 'Cuore di latta', brano: 'latta', d: 'Rock da stadio' }] },
  mc_onda: { n: 'Cassetta di DJ Brinata, «Onda 94»', anni: 90, chi: 'DJ Brinata', col: '#58b86a', lati: [{ n: 'Tangenziale Est', brano: 'tangenziale', d: 'Eurodance' }, { n: 'Ore piccole', brano: 'ore', d: 'House col pianoforte' }] },
  mc_garage: { n: 'Cassetta dei Cantina Quattordici, «Garage»', anni: 90, chi: 'Cantina Quattordici', col: '#9c8f7a', lati: [{ n: 'Motorino', brano: 'motorino', d: 'Rock alternativo' }, { n: 'Cemento e brina', brano: 'cemento', d: 'Trip hop' }] },
};
export const MC = Object.keys(CASSETTE), MC_RADIO = MC.filter(k => CASSETTE[k].lati[0].radio);
// dove si trovano: [stereo, una cassetta], probabilità per contenitore. Lo stereo è fra le cose rare del gioco, e ha sempre una cassetta dentro
export const TROVA = { armadio: [.02, .03], cassetto: [0, .03], scrivania: [0, .025], scaffale: [.004, .01], attrezzi: [.02, .02], elettronica: [.03, .05], sacrestia: [.03, .05], cassa_auto: [0, .06], baita: [.03, .05], rifugio_armadio: [.04, .06], posta: [.01, .02] };
export const embedUrl = id => `https://tunein.com/embed/player/${id}/?autoplay=true`;

// il meccanismo dello stereo: gli altoparlanti piccoli, il fruscio del nastro, la velocità che cala quando le pile finiscono
export function mangianastri(A, dest) {
  const eq = (type, f, db = 0, q = .7) => { const x = A.createBiquadFilter(); x.type = type; x.frequency.value = f; x.gain.value = db; x.Q.value = q; return x; };
  const inp = A.createGain(), out = A.createGain(); [eq('highpass', 95), eq('peaking', 190, 3), eq('peaking', 2600, 2.5), eq('lowpass', 9500), out].reduce((a, x) => (a.connect(x), x), inp); out.gain.value = 0; out.connect(dest);
  const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hs = A.createBufferSource(), hg = A.createGain(); hs.buffer = nb; hs.loop = true; hg.gain.value = .006; hs.connect(eq('highpass', 3000)).connect(hg).connect(inp); hs.start();
  let src = null, vel = 1, pos = 0, last = 0, giri = null;
  const conta = () => { if (src) { const n = A.currentTime; pos += Math.max(0, n - last) * vel; last = n; } return pos; };
  const clac = () => { const s = A.createBufferSource(), g = A.createGain(), t = A.currentTime; s.buffer = nb; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); s.connect(eq('lowpass', 1800)).connect(g).connect(out); s.start(t); s.stop(t + .07); };
  const stacca = () => { if (src) { src.onended = null; try { src.stop(); } catch { } src.disconnect(); src = null; giri?.stop(); giri = null; } };
  return {
    clac, get pos() { return conta(); }, get suona() { return !!src; }, volume(v) { out.gain.setTargetAtTime(v, A.currentTime, .08); },
    metti(buf, da, finito) {
      stacca(); pos = da; last = A.currentTime; src = A.createBufferSource(); src.buffer = buf; src.playbackRate.value = vel; src.connect(inp); src.onended = () => { src = null; finito(); }; src.start(0, da);
      giri = A.createOscillator(); const wg = A.createGain(); giri.frequency.value = .7; wg.gain.value = .0018; giri.connect(wg).connect(src.playbackRate); giri.start(); // il nastro non gira mai perfettamente
    },
    velocita(v) { if (Math.abs(v - vel) < .004) return; conta(); vel = v; src?.playbackRate.setTargetAtTime(v, A.currentTime, .4); },
    chiudi() { stacca(); out.gain.setTargetAtTime(0, A.currentTime, .04); setTimeout(() => { hs.stop(); out.disconnect(); }, 300); },
  };
}
// lo stereo, visto dall'alto: due casse, lo sportello della cassetta, il manico
export function drawStereo(c, x, y, s, col = '#c86adf', beat = 0) {
  c.save(); c.translate(x, y); const w = s * .62, h = s * .3, k = 1 + .06 * Math.max(0, Math.sin(beat * 6.283));
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, h * .55, w * .55, h * .35, 0, 0, 7); c.fill();
  c.strokeStyle = '#6d7276'; c.lineWidth = s * .035; c.strokeRect(-w * .34, -h * .8, w * .68, h * .5);
  c.fillStyle = '#2b2e32'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, s * .05); c.fill(); c.strokeStyle = '#8b9196'; c.lineWidth = s * .015; c.stroke();
  for (const q of [-1, 1]) { c.fillStyle = '#121416'; c.beginPath(); c.arc(q * w * .33, 0, h * .36 * k, 0, 7); c.fill(); c.fillStyle = '#4b5157'; c.beginPath(); c.arc(q * w * .33, 0, h * .14 * k, 0, 7); c.fill(); }
  c.fillStyle = col; c.fillRect(-w * .13, -h * .22, w * .26, h * .34); c.fillStyle = '#d6352b'; c.fillRect(-w * .12, h * .24, w * .05, h * .1); c.restore();
}

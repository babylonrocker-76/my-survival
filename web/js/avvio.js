// Sorveglia l'avvio: se il caricamento è lento o fallisce lo dice sulla schermata del titolo, con il motivo e il
// pulsante per riprovare. Non è un modulo e non importa niente: deve funzionare anche quando game.js non parte.
window.avvio = (() => {
  const LENTO = 10000; // ms senza passi avanti prima di avvisare
  let fase = 'scarico i file del gioco', ultimo = performance.now(), finito = false, fallito = false;
  const box = document.getElementById('loadmsg');
  function mostra(testo) {
    if (!box.firstChild) {
      const b = document.createElement('button'); b.textContent = 'Riprova'; b.onclick = () => location.reload();
      box.append(document.createElement('p'), b);
    }
    if (box.firstChild.textContent !== testo) box.firstChild.textContent = testo;
    box.hidden = false;
  }
  const timer = setInterval(() => {
    const fermo = performance.now() - ultimo;
    if (!fallito && fermo > LENTO) mostra(`Ci sta mettendo più del solito: ${fase} (fermo da ${Math.round(fermo / 1000)} secondi). Le partite salvate non si perdono.`);
  }, 1000);
  const api = {
    // un passo avanti; con f cambia anche quello che si sta facendo
    passo(f) { if (f) fase = f; ultimo = performance.now(); if (!fallito) box.hidden = true; },
    errore(perche) {
      if (finito || fallito) return; fallito = true;
      document.getElementById('loadtxt').textContent = 'Caricamento non riuscito.';
      mostra(`Il gioco non è partito: ${perche}. Le partite salvate non si perdono. Controlla che il container sia acceso e riprova.`);
    },
    pronto() { finito = true; clearInterval(timer); box.hidden = true; },
  };
  addEventListener('error', e => { if (e.message) api.errore(e.message); });
  return api;
})();

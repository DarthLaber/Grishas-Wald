/* START: Hintergrund zeichnen, Titel zeigen, Offline-Modus (Service Worker) einrichten. */
drawBG();
renderTitle();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  /* Neue Version aktiv: außerhalb eines Kampfes sofort neu laden, sonst beim nächsten Start. */
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    if (!C) { reloading = true; location.reload(); }
    else toast('Neue Version geladen – sie startet beim nächsten Öffnen.');
  });
}

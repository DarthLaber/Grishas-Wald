/* START: eigene Bilder laden, Hintergrund zeichnen, Titel zeigen, Offline-Modus (Service Worker) einrichten. */
loadImages().then(() => { drawBG(); renderTitle(); });

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let reg = null;
  /* Beim allerersten Öffnen gibt es noch keinen Service Worker – dann nicht unnötig neu laden. */
  const hadController = !!navigator.serviceWorker.controller;
  const checkUpdate = () => { if (reg) reg.update().catch(() => {}); };
  window.addEventListener('load', async () => {
    /* updateViaCache 'none': sw.js und version.js immer frisch vom Server holen, nicht aus dem Browser-Zwischenspeicher. */
    try { reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }); checkUpdate(); } catch (e) {}
  });
  /* Bei Rückkehr aus dem Hintergrund (iPhone setzt Web-Apps oft nur fort) erneut nach Updates suchen. */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
  /* Neue Version aktiv: außerhalb eines Kampfes sofort neu laden, sonst beim nächsten Start. */
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !hadController) return;
    if (!C) { reloading = true; location.reload(); }
    else toast('Neue Version geladen – sie startet beim nächsten Öffnen.');
  });
}

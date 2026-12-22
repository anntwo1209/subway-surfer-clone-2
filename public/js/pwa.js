'use strict';
/* Offline support and the install button. */
if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
(() => {
  const button = document.getElementById('install'), sheet = document.getElementById('ios');
  const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let prompt = null;
  if (installed) return;
  if (apple) button.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; button.hidden = false; });
  addEventListener('appinstalled', () => { button.hidden = true; });
  button.onclick = async () => {
    if (!prompt) { sheet.hidden = false; return; }
    const p = prompt; prompt = null; button.hidden = true;
    await p.prompt();
  };
  document.getElementById('iosok').onclick = () => { sheet.hidden = true; };
})();

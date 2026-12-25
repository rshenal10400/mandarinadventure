/* ---------- platform: web app install, offline cache, Android app (Capacitor) ---------- */
const APPV = window.__APPV__ || 'dev';
const CAP = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() ? Capacitor : null;
const PLUG = n => CAP && CAP.Plugins && CAP.Plugins[n];
let _inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); _inst = e; const x = $('ins'); if (x) x.hidden = false });
const standalone = () => CAP || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function installBtn() { const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone();
  return standalone() ? '' : `<button class="snd" id="ins" ${_inst || ios ? '' : 'hidden'}>📲 Install app</button>` }
function wireInstall() { const x = $('ins'); if (!x) return; x.onclick = async () => { if (_inst) { _inst.prompt(); const r = await _inst.userChoice; _inst = null; x.hidden = true; if (r.outcome === 'accepted') toast('Installed! Find 你好中国 on your home screen.') }
  else toast('On iPhone: tap Share ⬆️, then “Add to Home Screen”.', 5000) } }
if (!CAP && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
if (CAP) {
  document.documentElement.classList.add('native');
  const SB = PLUG('StatusBar'); if (SB) { try { SB.setOverlaysWebView({ overlay: false }); SB.setBackgroundColor({ color: '#120d17' }); SB.setStyle({ style: 'DARK' }) } catch (e) { } }
  const AP = PLUG('App');
  if (AP) AP.addListener('backButton', () => {
    if ($('ctitle').classList.contains('on')) return $('ctitle').click();
    if ($('book').classList.contains('on')) { closeSheet(); if (i < 0) home(); return }
    if (i >= 0) return pauseMenu();
    AP.exitApp();
  });
}

/* =====================================================================
   Install as an app (PWA) — service worker for offline start-up and an
   «ثبّت التطبيق» entry. Android/Chrome/Edge use the browser's install
   prompt; iPhone/iPad get short "Add to Home Screen" instructions.
   Works only over http(s) (GitHub Pages); opening the file directly skips it.
   ===================================================================== */
const PWA = {
  deferred:null,
  standalone(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; },
  ios(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
  /** Show the install entry when the browser can install, or on iOS Safari where it's manual. */
  canOffer(){ return /^https?:$/.test(location.protocol) && !this.standalone() && (!!this.deferred || this.ios()); }
};
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(e => console.warn('service worker', e)); });
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.deferred = e; try { renderHeader(); } catch(_){} });
window.addEventListener('appinstalled', () => { PWA.deferred = null; toast(T('اتثبّت التطبيق على جهازك'), 'ok'); try { renderHeader(); } catch(_){} });
ACT.installApp = async () => {
  document.querySelectorAll('.menu').forEach(m => m.remove());
  if (PWA.deferred){ const p = PWA.deferred; PWA.deferred = null; p.prompt(); try { await p.userChoice; } catch(_){} renderHeader(); return; }
  modal(`<h3>${T('ثبّت التطبيق على الآيفون')}</h3><ol class="legal-ol"><li>${T('افتح الموقع من متصفح سفاري.')}</li><li>${T('اضغط زرار المشاركة (المربع اللي طالع منه سهم) تحت الشاشة.')}</li><li>${T('اختار «إضافة إلى الشاشة الرئيسية» وبعدين «إضافة».')}</li></ol><div class="row end"><button class="btn primary" data-act="closeModal">${T('تمام')}</button></div>`);
};
Object.assign(EN, {
  'ثبّت التطبيق':'Install the app', 'اتثبّت التطبيق على جهازك':'The app was installed on your device', 'ثبّت التطبيق على الآيفون':'Install the app on iPhone',
  'افتح الموقع من متصفح سفاري.':'Open the site in Safari.', 'اضغط زرار المشاركة (المربع اللي طالع منه سهم) تحت الشاشة.':'Tap the Share button (the square with an arrow) at the bottom of the screen.',
  'اختار «إضافة إلى الشاشة الرئيسية» وبعدين «إضافة».':'Choose "Add to Home Screen", then "Add".', 'تمام':'OK'
});

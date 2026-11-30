/* Service worker: the app opens offline after the first visit.
   Own files: network first (always the newest version online), cache as fallback.
   Google Fonts: served from cache, refreshed in the background. */
const CACHE = 'antikat-v19';
const SHELL = [
  './', 'index.html', 'css/app.css', 'manifest.webmanifest',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-maskable-512.png', 'assets/apple-touch-icon.png',
  'js/i18n-en-dict.js', 'js/core.js', 'js/offers-chat-viewings.js', 'js/consignment-wanted-experts.js', 'js/discounts-shipping-banners.js',
  'js/chat-photos.js', 'js/installments-alerts-finance.js', 'js/brand.js', 'js/i18n-en.js', 'js/ui-shell.js', 'js/ui-buyer.js', 'js/ui-seller.js',
  'js/ui-admin.js', 'js/ui-offers-chat-viewings.js', 'js/ui-consignment-wanted-experts.js', 'js/ui-discounts-shipping-banners.js', 'js/ui-chat-dock.js',
  'js/ui-installments-alerts-finance.js', 'js/trust-features.js', 'js/ui-trust-features.js', 'js/ui-tour.js', 'js/pwa.js', 'js/boot.js'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin){
    e.respondWith(fetch(req).then(res => { if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch:true }).then(r => r || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => { const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit); return hit || net; })));
  }
});

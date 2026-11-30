/* =====================================================================
   Guided tour — «جرّب الموقع في دقيقتين»
   Walks a first-time visitor through the buyer, seller and admin views.
   Each step can switch the demo account, open a screen and spotlight one
   element. The spotlight never blocks clicks, so visitors can try things.
   ===================================================================== */
const TOUR_ROLES = { u_b1:'مشتري', u_s1:'تاجر', u_admin:'إدارة المنصة' };
const TOUR_STEPS = [
  { title:'أهلًا بيك في أنتيكات ماركت', body:'في دقيقتين هنوريك الموقع من تلات زوايا: المشتري، والتاجر، وإدارة المنصة. كل البيانات تجريبية، فجرّب أي حاجة براحتك.' },
  { route:'/', user:null, sel:'.hero-search', title:'ابحث بالعامية', body:'اكتب زي ما بتتكلم، مثلًا «نجفة كريستال تحت 50 ألف في القاهرة»، والبحث بيفهم السعر والمحافظة ونوع البيع.' },
  { route:'/p/p9', user:'u_b1', sel:'[data-act="addCart"]', up:'.row', title:'اشتري بسعر ثابت', body:'أضف القطعة للسلة أو اشتريها على طول. فلوسك بتفضل محجوزة لحد ما تستلم وتفحص القطعة، وبعدها بس تتحول للتاجر.' },
  { route:'/p/p9', user:'u_b1', sel:'[data-act="makeOffer"]', up:'.row', title:'اتفاوض واسأل واحجز معاينة', body:'قدّم عرض سعر، أو اسأل التاجر في محادثة أرقام التليفون فيها بتتخفى تلقائي، أو احجز معاينة في المحل، أو اطلب رأي خبير مستقل.' },
  { route:'/passport/p9', user:'u_b1', sel:'.rp > .row', title:'جواز القطعة', body:'كل قطعة ليها سجل موثق: مصدرها، ومستنداتها، وتقارير الخبراء، ومرات بيعها على المنصة، مع كود تحقق يتمسح بالموبايل.' },
  { route:() => { const a = tourAuction(); return a ? '/a/' + a.id + '/live' : '/auctions'; }, user:() => tourBidder(tourAuction()), sel:'.lr-bid', alt:'.lr-stage', title:'مزاد لايف', body:'جرّب: اضغط على مبلغ من الأزرار السريعة وبعدين «زايد الآن». أي مزايدة في آخر دقيقتين بتمدّ المزاد، وسجل المزايدات ماينفعش يتعدّل.' },
  { route:'/seller', user:'u_s1', sel:'.kpis', title:'لوحة التاجر', body:'التاجر بيشوف في شاشة واحدة مبيعاته، والطلبات اللي محتاجة تجهيز، والرصيد المتاح للتسوية، وتقييمه.' },
  { route:'/seller/offers', user:'u_s1', sel:'.tablewrap', title:'عروض الأسعار', body:'التاجر يقبل العرض، أو يرد بعرض مضاد، أو يرفض. ونفس الفكرة في الرسايل والمعاينات والطلبات.' },
  { route:'/admin/moderation', user:'u_admin', sel:'[data-act="mod"]', up:'.card', title:'المراجعة القانونية', body:'أي قطعة حساسة بتعدّي على المراجعة قبل النشر، ولكل قطعة درجة مخاطر محسوبة. القطع الأثرية المحمية بالقانون ممنوعة.' },
  { end:true, title:'خلصت الجولة', body:'كمّل تصفح براحتك. تقدر ترجّع بيانات التجربة لأولها في أي وقت من قائمة الحساب.' }
];
/** A live auction with time left (so the step doesn't land on one that just ended). */
function tourAuction(){ const live = db.auctions.filter(a => a.status === 'live').sort((x, y) => y.endAt - x.endAt); return live.find(a => a.endAt - now() > 5 * MIN) || live[0] || null; }
/** A verified buyer already registered in that auction who isn't the current leader, so the bid button is usable. */
function tourBidder(a){ if (!a) return 'u_b1'; const ok = u => u && u.bidderVerified && !u.biddingBanned && !u.storeId && u.status === 'active'; const p = a.participants.map(getUser).find(u => ok(u) && u.id !== a.leaderId); return p ? p.id : 'u_b1'; }
const Tour = {
  i:-1, timer:null,
  active(){ return this.i >= 0; },
  start(){ PREFS.tourSeen = true; savePrefs(); closeInvite(); this.i = 0; this.show(); },
  stop(){ this.i = -1; clearInterval(this.timer); this.timer = null; const r = document.getElementById('tour'); if (r) r.remove(); },
  go(k){ const n = this.i + k; if (n < 0 || n >= TOUR_STEPS.length) return; this.i = n; this.show(); },
  login(uid){ const u = me(); if (uid === null){ if (u) Auth.logout(); return; } if (u && u.id === uid && session.mfaOk) return; Auth.login(uid); session.mfaOk = true; session.otp = null; saveSession(); },
  show(){
    const st = TOUR_STEPS[this.i];
    closeModal();
    this.user = undefined;
    if (st.route !== undefined){
      const route = typeof st.route === 'function' ? st.route() : st.route; this.user = typeof st.user === 'function' ? st.user() : st.user;
      this.login(this.user);
      const want = '#' + route; if (location.hash !== want) location.hash = want; else render();
    }
    this.paint(null);
    clearInterval(this.timer);
    let tries = 0;
    this.timer = setInterval(() => {
      const el = this.target(); tries++;
      if (el && tries < 4){ if (window.innerWidth < 640){ const y = el.getBoundingClientRect().top + window.scrollY - 76; window.scrollTo(0, Math.max(0, y)); } else el.scrollIntoView({ block:'center', behavior:'instant' }); }
      this.paint(el);
    }, 250);
  },
  target(){ const st = TOUR_STEPS[this.i]; if (!st || !st.sel) return null; let el = document.querySelector(st.sel) || (st.alt ? document.querySelector(st.alt) : null); if (el && st.up) el = el.closest(st.up) || el; return el; },
  paint(el){
    let root = document.getElementById('tour');
    if (!root){ root = document.createElement('div'); root.id = 'tour'; root.innerHTML = '<div class="tour-spot"></div><div class="tour-card" role="dialog" aria-live="polite"></div>'; document.body.appendChild(root); }
    const st = TOUR_STEPS[this.i]; const spot = root.querySelector('.tour-spot'); const card = root.querySelector('.tour-card');
    const n = TOUR_STEPS.length; const who = st.route !== undefined ? (this.user ? T(TOUR_ROLES[this.user] || 'مشتري') : T('زائر')) : '';
    const html = `<div class="row between small"><span class="muted">${fmtNum(this.i + 1)} / ${fmtNum(n)}</span>${who ? `<span class="pill gold">${T('بتشوف الشاشة كـ')}: ${esc(who)}</span>` : ''}</div>
      <h3>${esc(T(st.title))}</h3><p>${esc(T(st.body))}</p>
      ${st.end ? `<div class="tour-actions"><button class="btn primary" data-act="tourBrowse">${T('كمّل كمشتري')}</button><button class="btn" data-act="tourReset">${T('رجّع البيانات لأولها')}</button><button class="btn" data-act="tourStop">${T('إغلاق')}</button></div>`
        : `<div class="tour-actions"><button class="btn" data-act="tourStop">${T('إنهاء الجولة')}</button><span style="flex:1"></span>${this.i ? `<button class="btn" data-act="tourPrev">${T('السابق')}</button>` : ''}<button class="btn primary" data-act="tourNext">${T(this.i ? 'التالي' : 'يلا نبدأ')}</button></div>`}`;
    if (card.dataset.step !== String(this.i) || card.dataset.lang !== LANG){ card.innerHTML = html; card.dataset.step = String(this.i); card.dataset.lang = LANG; }
    const narrow = window.innerWidth < 640;
    if (!el){ spot.style.display = 'none'; root.classList.add('tour-center'); card.style.cssText = ''; return; }
    root.classList.remove('tour-center');
    const r = el.getBoundingClientRect(), pad = 8;
    Object.assign(spot.style, { display:'block', top:(r.top - pad) + 'px', left:(r.left - pad) + 'px', width:(r.width + pad * 2) + 'px', height:(r.height + pad * 2) + 'px' });
    if (narrow){ card.style.cssText = ''; return; }
    const cw = Math.min(360, window.innerWidth - 32), ch = card.offsetHeight || 220;
    let top = r.bottom + 16; if (top + ch > window.innerHeight - 12) top = Math.max(12, r.top - ch - 16);
    let left = Math.min(Math.max(16, r.left + r.width / 2 - cw / 2), window.innerWidth - cw - 16);
    card.style.cssText = `top:${top}px;left:${left}px;width:${cw}px`;
  }
};
ACT.tourStart = () => Tour.start();
ACT.tourNext = () => Tour.go(1);
ACT.tourPrev = () => Tour.go(-1);
ACT.tourStop = () => Tour.stop();
ACT.tourBrowse = () => { Tour.stop(); Tour.login('u_b1'); location.hash = '#/'; render(); };
ACT.tourReset = () => { Tour.stop(); resetDemo(); Auth.logout(); location.hash = '#/'; render(); toast(T('رجعت بيانات التجربة لأولها'), 'ok'); };
ACT.demoReset = () => confirmBox(T('هترجع كل بيانات التجربة لأولها وتتمسح أي حاجة جرّبتها. متابعة؟'), () => { resetDemo(); Auth.logout(); location.hash = '#/'; render(); toast(T('رجعت بيانات التجربة لأولها'), 'ok'); });
document.addEventListener('keydown', e => { if (!Tour.active()) return; if (e.key === 'Escape') Tour.stop(); else if (e.key === 'ArrowLeft') Tour.go(LANG === 'ar' ? 1 : -1); else if (e.key === 'ArrowRight') Tour.go(LANG === 'ar' ? -1 : 1); });

/* first visit: a small invitation card on the home page */
function closeInvite(){ const el = document.getElementById('tour-invite'); if (el) el.remove(); }
function maybeInvite(){
  if (PREFS.tourSeen || Tour.active() || me() || (CURRENT.path || '/') !== '/' || document.getElementById('tour-invite')) return;
  const el = document.createElement('div'); el.id = 'tour-invite'; el.setAttribute('role', 'dialog');
  el.innerHTML = `<div><b>${T('أول مرة هنا؟')}</b><div class="small">${T('جولة سريعة في دقيقتين تعرّفك على الموقع كمشتري وتاجر وإدارة.')}</div></div><div class="row" style="flex-wrap:nowrap;gap:6px"><button class="btn gold sm" data-act="tourStart">${T('ابدأ الجولة')}</button><button class="btn sm" data-act="inviteLater">${T('لاحقًا')}</button></div>`;
  document.body.appendChild(el);
}
ACT.inviteLater = () => { PREFS.tourSeen = true; savePrefs(); closeInvite(); };
const _renderV6 = render;
render = function(){ _renderV6(); try { if (Tour.active()) Tour.paint(Tour.target()); else setTimeout(maybeInvite, 600); if ((CURRENT.path || '/') !== '/' || me()) closeInvite(); } catch(e){ console.error(e); } };
window.addEventListener('resize', () => { if (Tour.active()) Tour.paint(Tour.target()); });

Object.assign(EN, {
  'مشتري':'Buyer', 'تاجر':'Seller', 'إدارة المنصة':'Platform admin', 'زائر':'Visitor', 'بتشوف الشاشة كـ':'Viewing as',
  'أهلًا بيك في أنتيكات ماركت':'Welcome to Antikat Market', 'في دقيقتين هنوريك الموقع من تلات زوايا: المشتري، والتاجر، وإدارة المنصة. كل البيانات تجريبية، فجرّب أي حاجة براحتك.':'In two minutes we\'ll show you the site from three angles: buyer, seller and platform admin. All data is demo data, so try anything you like.',
  'ابحث بالعامية':'Search naturally', 'اكتب زي ما بتتكلم، مثلًا «نجفة كريستال تحت 50 ألف في القاهرة»، والبحث بيفهم السعر والمحافظة ونوع البيع.':'Type the way you talk, e.g. "crystal chandelier under 50k in Cairo" — search understands price, governorate and sale type.',
  'اشتري بسعر ثابت':'Buy at a fixed price', 'أضف القطعة للسلة أو اشتريها على طول. فلوسك بتفضل محجوزة لحد ما تستلم وتفحص القطعة، وبعدها بس تتحول للتاجر.':'Add the piece to your cart or buy it right away. Your money is held until you receive and inspect the piece; only then is the seller paid.',
  'اتفاوض واسأل واحجز معاينة':'Negotiate, ask and book a viewing', 'قدّم عرض سعر، أو اسأل التاجر في محادثة أرقام التليفون فيها بتتخفى تلقائي، أو احجز معاينة في المحل، أو اطلب رأي خبير مستقل.':'Make an offer, ask the seller in a chat that hides phone numbers automatically, book an in-store viewing, or request an independent expert opinion.',
  'جواز القطعة':'Piece passport', 'كل قطعة ليها سجل موثق: مصدرها، ومستنداتها، وتقارير الخبراء، ومرات بيعها على المنصة، مع كود تحقق يتمسح بالموبايل.':'Every piece has a documented record: provenance, documents, expert reports and sales on the platform, with a verification code you can scan.',
  'مزاد لايف':'Live auction', 'جرّب: اضغط على مبلغ من الأزرار السريعة وبعدين «زايد الآن». أي مزايدة في آخر دقيقتين بتمدّ المزاد، وسجل المزايدات ماينفعش يتعدّل.':'Try it: tap a quick amount, then "Bid now". Any bid in the last two minutes extends the auction, and the bid log can\'t be edited.',
  'لوحة التاجر':'Seller dashboard', 'التاجر بيشوف في شاشة واحدة مبيعاته، والطلبات اللي محتاجة تجهيز، والرصيد المتاح للتسوية، وتقييمه.':'Sellers see their sales, orders to prepare, payout balance and rating on one screen.',
  'عروض الأسعار':'Offers', 'التاجر يقبل العرض، أو يرد بعرض مضاد، أو يرفض. ونفس الفكرة في الرسايل والمعاينات والطلبات.':'The seller accepts, counters or declines. Messages, viewings and orders work the same way.',
  'المراجعة القانونية':'Legal review', 'أي قطعة حساسة بتعدّي على المراجعة قبل النشر، ولكل قطعة درجة مخاطر محسوبة. القطع الأثرية المحمية بالقانون ممنوعة.':'Sensitive pieces are reviewed before publishing, and every piece has a computed risk score. Antiquities protected by law are prohibited.',
  'خلصت الجولة':'Tour complete', 'كمّل تصفح براحتك. تقدر ترجّع بيانات التجربة لأولها في أي وقت من قائمة الحساب.':'Keep browsing as you like. You can reset the demo data any time from the account menu.',
  'كمّل كمشتري':'Continue as a buyer', 'رجّع البيانات لأولها':'Reset demo data', 'إنهاء الجولة':'End tour', 'السابق':'Back', 'التالي':'Next', 'يلا نبدأ':'Let\'s go',
  'رجعت بيانات التجربة لأولها':'Demo data has been reset', 'هترجع كل بيانات التجربة لأولها وتتمسح أي حاجة جرّبتها. متابعة؟':'This resets all demo data and erases anything you tried. Continue?',
  'أول مرة هنا؟':'First time here?', 'جولة سريعة في دقيقتين تعرّفك على الموقع كمشتري وتاجر وإدارة.':'A quick two-minute tour of the site as a buyer, seller and admin.', 'ابدأ الجولة':'Start the tour',
  'جرّب الموقع في دقيقتين':'Try the site in two minutes', 'رجّع بيانات التجربة':'Reset demo data'
});

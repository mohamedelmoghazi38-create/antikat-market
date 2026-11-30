/* =====================================================================
   ANTIKAT MARKET — v2 business rules: offers, masked chat, viewings,
   proxy bidding, piece stories, store profile, monthly reports.
   ===================================================================== */
const OFFER_STATUS = { pending:['بانتظار رد التاجر','warn'], countered:['عرض مضاد من التاجر','info'], accepted:['مقبول — ادفع قبل انتهاء المهلة','ok'], rejected:['مرفوض','bad'], expired:['منتهي','' ], withdrawn:['مسحوب',''], used:['تم الشراء','ok'] };
const VIEWING_STATUS = { requested:['بانتظار تأكيد التاجر','warn'], confirmed:['مؤكد','ok'], declined:['مرفوض','bad'], cancelled:['ملغي',''], done:['تمت المعاينة','info'], no_show:['لم يحضر','bad'], expired:['منتهي',''] };
const WEEKDAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

/* ---------- migration (keeps existing data, adds v2 structures) ---------- */
const STORIES = {
  p1:'وصل هذا الفوتيه إلى القاهرة مع أثاث إحدى فيلات جاردن سيتي في أربعينيات القرن الماضي، وظل في صالون الأسرة حتى انتقلت ملكيته إلى المحل عام 2019 بفاتورة شراء. أُعيد تنجيده بقماش جوبلان مع الحفاظ على التذهيب الأصلي للهيكل.',
  p2:'صُنع البوفيه في ورشة بحي الجمالية بتكليف من أسرة تجار بالموسكي، ويحمل على ظهره ختم الورشة محفورًا. التطعيم بالصدف يدوي بالكامل، والقطعة لم تُعرض للبيع من قبل.',
  p3:'كانت هذه النجفة تضيء قاعة الاستقبال في عمارة بوسط البلد حتى تجديدها. فُككت قطعة قطعة وتم تنظيف الكريستال واستبدال الأسلاك فقط مع الإبقاء على الهيكل النحاسي.',
  p6:'طقم شاي ورثته سيدة سكندرية عن جدتها، وكان يُستخدم في المناسبات فقط، لذلك حالته شبه كاملة. الختم الأخضر أسفل كل قطعة واضح ومصوّر.',
  p8:'ساعة حائط اشتراها مهندس مصري خلال بعثته في ألمانيا، وظلت تعمل في بيته بشبرا لعقود. صيانتها الأخيرة كانت لدى ساعاتي بالعتبة، وفاتورة الصيانة مرفقة.',
  p9:'ساعة جيب كانت هدية تخرج لطبيب في ثلاثينيات القرن الماضي، وعلى غطائها الداخلي إهداء محفور بالفرنسية. مرفق معها رأي خبير ساعات مستقل.',
  p11:'صينية فضة بدمغة مصلحة الدمغة المصرية، كانت ضمن جهاز عروس في الخمسينيات. نُظفت بعناية دون تلميع آلي حفاظًا على نقوشها.',
  p13:'لوحة رسمها فنان مصري من رواد الواقعية، وكانت معلقة في مكتب محاماة بالمنيل منذ السبعينيات. التوقيع واضح أسفل اليمين، ومرفق رأي ناقد فني.',
  p18:'مشربية فُكت من بيت قديم بحي الخليفة قبل هدمه بتصريح، وكان مالك البيت قد باعها بعقد مرفق. الخشب خرط يدوي ويحتاج طبقة حماية فقط.',
  p25:'جنيه ذهب من عهد الملك فؤاد ضمن مجموعة جامع عملات سكندري، موثق بشهادة فحص من خبير عملات مستقل ومرفق صورة منها.'
};
function migrate(d){
  let ch = false;
  ['offers','threads','viewings','proxies'].forEach(k => { if (!Array.isArray(d[k])){ d[k] = []; ch = true; } });
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  d.stores.forEach((s, i) => {
    if (s.viewingEnabled === undefined){ Object.assign(s, { viewingEnabled:true, viewingDays:[6,0,1,2,3,4], viewingFrom:11, viewingTo:20, viewingCapacity:1 }); ch = true; }
    if (s.story_ar === undefined){ s.story_ar = ''; s.sinceYear = ''; s.specialties = ''; s.pickOfWeek = ''; ch = true; }
  });
  if (!d.v2){
    const S = { s1:['بدأ الحاج عبد الله الصيرفي المحل في شارع 26 يوليو عام 1978 بثلاث قطع أثاث فرنسي اشتراها من مزاد قصر قديم. اليوم يديره ابنه مجدي، ويحتفظ بسجل ورقي لكل قطعة مرت على المحل منذ افتتاحه.','1978','الأثاث الفرنسي والإيطالي، النجف الكريستال','p3'],
      s2:['دار مقتنيات سكندرية عائلية تخصصت في الساعات الأوروبية والبورسلين، ولها ورشة صيانة ساعات ملحقة بالمحل.','1991','الساعات القديمة، البورسلين الأوروبي','p9'],
      s3:['يجمع المحل بين الفضيات المصرية المدموغة واللوحات لفنانين مصريين، ويتعاون مع نقاد فنيين لإعداد آراء موثقة للوحات.','2004','الفضيات، اللوحات الزيتية','p13'],
      s4:['محل صغير في قلب شارع المعز متخصص في النحاسيات والمشغولات الخشبية التراثية المسموح بتداولها.','1985','النحاسيات، الصدف، الأرابيسك','p18'],
      s6:['متجر للمجمّعين وهواة العملات والطوابع، يعرض القطع مع صور واضحة للوجهين وشهادات الفحص المتاحة.','2010','العملات، الطوابع','p25'] };
    Object.entries(S).forEach(([id, [story, since, spec, pick]]) => { const s = d.stores.find(x => x.id === id); if (s){ s.story_ar = story; s.sinceYear = since; s.specialties = spec; s.pickOfWeek = pick; } });
    Object.entries(STORIES).forEach(([pid, st]) => { const p = d.products.find(x => x.id === pid); if (p){ p.story_ar = st; } });
    d.products.forEach(p => { if (p.acceptOffers === undefined) p.acceptOffers = p.saleType === 'fixed'; });
    const T0 = now();
    d.offers.push({ id:'of_seed1', productId:'p1', storeId:'s1', buyerId:'u_b2', amount:38000, status:'pending', history:[{ by:'buyer', amount:38000, t:T0 - 3 * HOUR, note:'هل يمكن 38 ألف مع الشحن؟' }], t:T0 - 3 * HOUR, expiresAt:T0 + 45 * HOUR, payBy:null, counterAmount:null });
    d.offers.push({ id:'of_seed2', productId:'p11', storeId:'s3', buyerId:'u_b1', amount:21000, status:'countered', counterAmount:24000, history:[{ by:'buyer', amount:21000, t:T0 - 20 * HOUR }, { by:'seller', amount:24000, t:T0 - 5 * HOUR, note:'أقل سعر 24 ألف' }], t:T0 - 20 * HOUR, expiresAt:T0 + 43 * HOUR, payBy:null });
    d.threads.push({ id:'th_seed1', productId:'p3', storeId:'s1', buyerId:'u_b1', t:T0 - 6 * HOUR, readBuyer:T0 - 5 * HOUR, readSeller:T0 - 6 * HOUR, messages:[
      { by:'u_b1', text:'هل الكريستال كله أصلي من نفس الطقم؟ وهل فيه قطع ناقصة؟', t:T0 - 6 * HOUR, masked:false },
      { by:'u_s1', text:'كل القطع من نفس الطقم ما عدا 3 حبات بديلة موضحة في الصورة الرابعة. ممكن تحجز معاينة من صفحة القطعة.', t:T0 - 5.5 * HOUR, masked:false },
      { by:'u_b1', text:'تمام، ممكن رقمك نتكلم واتساب؟ [مخفي — التواصل يتم داخل المنصة]', t:T0 - 5 * HOUR, masked:true } ] });
    const tomorrow = new Date(T0 + DAY); const ds = tomorrow.toISOString().slice(0, 10);
    d.viewings.push({ id:'vw_seed1', productId:'p1', storeId:'s1', buyerId:'u_b4', date:ds, slot:'13:00', status:'requested', note:'سأحضر مع مهندس ديكور', t:T0 - 2 * HOUR });
    d.v2 = true; ch = true;
  }
  return ch;
}

/* ---------- proxy (automatic) bidding ---------- */
function appendBidAuto(d, a, userId, amount){ const b = appendBid(d, a, userId, amount, now()); b.auto = true; return b; }
function resolveProxies(d, a){
  if (!d.settings.proxyBiddingEnabled) return;
  const inc = incOf(a); const px = () => (d.proxies || []).filter(p => p.auctionId === a.id && p.active);
  const capBuyNow = v => { if (a.buyNow && v >= a.buyNow) v = a.currentPrice + Math.floor((a.buyNow - 1 - a.currentPrice) / inc) * inc; return v; };
  const grid = v => a.currentPrice + Math.floor((v - a.currentPrice) / inc) * inc;
  for (let guard = 0; guard < 60; guard++){
    const leader = a.leaderId; const lp = px().find(p => p.userId === leader); const leaderMax = lp ? lp.max : a.currentPrice;
    const comps = px().filter(p => p.userId !== leader && p.max >= a.currentPrice + inc).sort((x, y) => y.max - x.max || x.t - y.t);
    if (!comps.length) break;
    const c = comps[0];
    const competitorWins = c.max > leaderMax || (c.max === leaderMax && (!lp || c.t < lp.t));
    if (competitorWins){
      const price = capBuyNow(grid(Math.max(a.currentPrice + inc, Math.min(c.max, leaderMax + inc))));
      if (price < a.currentPrice + inc) break;
      appendBidAuto(d, a, c.userId, price);
      if (leader && leader !== c.userId) notify(d, leader, 'تم تجاوز مزايدتك (أو حدك الآلي) في «' + productTitle(d, a) + '». السعر الحالي ' + price + ' ج.م', '#/a/' + a.id);
    } else {
      const effMax = c.max === leaderMax ? c.max - inc : c.max;
      const cp = capBuyNow(grid(effMax));
      if (cp >= a.currentPrice + inc) appendBidAuto(d, a, c.userId, cp);
      const resp = capBuyNow(grid(Math.min(leaderMax, a.currentPrice + inc)));
      if (resp >= a.currentPrice + inc) appendBidAuto(d, a, leader, resp);
      notify(d, c.userId, 'وصل المزاد على «' + productTitle(d, a) + '» إلى حدك الأقصى الآلي وتم تجاوزه. ارفع الحد إن أردت.', '#/a/' + a.id);
      if (a.leaderId !== leader) break;
    }
  }
}
Auctions.myProxy = (aid) => { const u = me(); return u ? (db.proxies || []).find(p => p.auctionId === aid && p.userId === u.id && p.active) : null; };
Auctions.setProxy = function(aid, maxRaw){
  const u = requireLogin(); const max = Math.round(+maxRaw);
  if (!db.settings.proxyBiddingEnabled) fail('المزايدة الآلية غير مفعلة حاليًا.');
  if (!Number.isFinite(max) || max <= 0) fail('أدخل حدًا أقصى صحيحًا.');
  return tx(d => {
    const a = d.auctions.find(x => x.id === aid); if (!a) fail('المزاد غير موجود.');
    const t = now(); if (a.status !== 'live' || t >= a.endAt) fail('المزاد غير مفتوح للمزايدة الآن.');
    if (!a.participants.includes(u.id)) fail('سجّل في المزاد أولًا.');
    const x = d.users.find(y => y.id === u.id); if (x.biddingBanned) fail('المزايدة موقوفة على حسابك.');
    if (Auctions.relatedToSeller(d, a, x)) fail('غير مسموح للتاجر بالمزايدة على مزاده.');
    const min = a.leaderId === u.id ? a.currentPrice + incOf(a) : (a.bidCount ? a.currentPrice + incOf(a) : a.startPrice);
    if (max < min) fail('الحد الأقصى يجب ألا يقل عن ' + min.toLocaleString() + ' ج.م.');
    let p = d.proxies.find(y => y.auctionId === a.id && y.userId === u.id && y.active);
    if (p && max <= p.max) fail('لا يمكن تخفيض الحد الأقصى. حدك الحالي ' + p.max.toLocaleString() + ' ج.م.');
    if (p){ p.max = max; p.t = t; } else { p = { id:uid('px'), auctionId:a.id, userId:u.id, max, t, active:true }; d.proxies.push(p); }
    const prevLeader = a.leaderId;
    if (a.leaderId !== u.id){
      const first = a.bidCount ? a.currentPrice + incOf(a) : a.startPrice;
      appendBidAuto(d, a, u.id, a.buyNow && first >= a.buyNow ? fail('الحد الأدنى يساوي سعر الشراء الفوري؛ استخدم الشراء الفوري.') : first);
    }
    resolveProxies(d, a);
    if (prevLeader && prevLeader !== u.id && a.leaderId !== prevLeader) notify(d, prevLeader, 'تم تجاوز مزايدتك في «' + productTitle(d, a) + '». السعر الحالي ' + a.currentPrice + ' ج.م', '#/a/' + a.id);
    let extended = false; if (a.endAt - t < d.settings.antiSnipeSeconds * 1000){ a.endAt = t + d.settings.antiSnipeExtendSeconds * 1000; a.extensions++; extended = true; }
    audit(d, 'proxy_set', 'auction', a.id, x.name + ' — حد أقصى (سري)');
    return { leader: a.leaderId === u.id, price: a.currentPrice, extended };
  });
};

/* ---------- offers (make an offer / counter-offer) ---------- */
const Offers = {
  minFor(p){ return Math.ceil(p.price * db.settings.offerMinPercent / 100 / 50) * 50; },
  mine(){ const u = me(); return u ? db.offers.filter(o => o.buyerId === u.id).sort((a, b) => b.t - a.t) : []; },
  forStore(storeId){ return db.offers.filter(o => o.storeId === storeId).sort((a, b) => b.t - a.t); },
  make(pid, amountRaw, note){
    const u = requireLogin(); if (!can('buy')) fail('هذا الحساب لا يملك صلاحية الشراء.');
    if (!db.settings.offersEnabled) fail('عروض الأسعار غير مفعلة حاليًا.');
    const amount = Math.round(+amountRaw); if (!(amount > 0)) fail('أدخل مبلغًا صحيحًا.');
    return tx(d => {
      const p = d.products.find(x => x.id === pid && !x.deleted); if (!p || !isPublicIn(d, p) || p.saleType !== 'fixed' || p.stock < 1) fail('القطعة غير متاحة لعروض الأسعار.');
      if (!p.acceptOffers) fail('التاجر لا يقبل عروض أسعار على هذه القطعة.');
      if (u.storeId && u.storeId === p.storeId) fail('لا يمكنك تقديم عرض على قطعة من متجرك.');
      const min = Math.ceil(p.price * d.settings.offerMinPercent / 100 / 50) * 50;
      if (amount < min) fail('أقل عرض مقبول على هذه القطعة ' + min.toLocaleString() + ' ج.م (' + d.settings.offerMinPercent + '% من السعر).');
      if (amount >= p.price) fail('العرض يجب أن يكون أقل من السعر المعلن. يمكنك الشراء مباشرة.');
      if (d.offers.some(o => o.productId === pid && o.buyerId === u.id && ['pending','countered','accepted'].includes(o.status))) fail('لديك عرض قائم على هذه القطعة.');
      const today = d.offers.filter(o => o.productId === pid && o.buyerId === u.id && now() - o.t < DAY).length;
      if (today >= d.settings.offersPerDay) fail('وصلت للحد اليومي لعروض الأسعار على هذه القطعة.');
      const o = { id:uid('of'), productId:pid, storeId:p.storeId, buyerId:u.id, amount, status:'pending', history:[{ by:'buyer', amount, t:now(), note:(note || '').slice(0, 200) }], t:now(), expiresAt:now() + d.settings.offerHours * HOUR, payBy:null, counterAmount:null };
      d.offers.push(o); notifyStore(d, p.storeId, 'عرض سعر جديد ' + amount + ' ج.م على «' + p.title_ar + '»', '#/seller/offers');
      audit(d, 'offer_make', 'offer', o.id, p.title_ar + ' — ' + amount); return o;
    });
  },
  sellerRespond(id, action, val){
    requirePerm('seller.orders'); const st = myStore();
    return tx(d => {
      const o = d.offers.find(x => x.id === id && x.storeId === st.id); if (!o) fail('العرض غير موجود.');
      if (o.status !== 'pending') fail('العرض لم يعد بانتظار ردك.');
      const p = d.products.find(x => x.id === o.productId);
      const cmin = p.consignmentId ? ((d.consignments || []).find(x => x.id === p.consignmentId) || {}).agreedMinPrice || 0 : 0;
      if ((action === 'accept' && o.amount < cmin) || (action === 'counter' && +val < cmin)) fail('القطعة أمانة، ولا يجوز البيع بأقل من الحد المتفق عليه مع المالك (' + cmin + ' ج.م).');
      if (action === 'accept'){ o.status = 'accepted'; o.finalPrice = o.amount; o.payBy = now() + d.settings.offerPayHours * HOUR; notify(d, o.buyerId, 'قبل التاجر عرضك ' + o.amount + ' ج.م على «' + p.title_ar + '». أكمل الشراء خلال ' + d.settings.offerPayHours + ' ساعة.', '#/offers'); }
      else if (action === 'reject'){ o.status = 'rejected'; o.history.push({ by:'seller', amount:null, t:now(), note:val || '' }); notify(d, o.buyerId, 'رفض التاجر عرضك على «' + p.title_ar + '»' + (val ? ': ' + val : ''), '#/offers'); }
      else if (action === 'counter'){ const c = Math.round(+val); if (!(c > o.amount && c < p.price)) fail('العرض المضاد يجب أن يكون أعلى من عرض المشتري وأقل من السعر المعلن.');
        o.status = 'countered'; o.counterAmount = c; o.expiresAt = now() + d.settings.offerHours * HOUR; o.history.push({ by:'seller', amount:c, t:now() }); notify(d, o.buyerId, 'عرض مضاد من التاجر: ' + c + ' ج.م على «' + p.title_ar + '»', '#/offers'); }
      else fail('إجراء غير معروف.');
      audit(d, 'offer_' + action, 'offer', o.id, String(val || o.amount));
    });
  },
  buyerRespond(id, action){
    const u = requireLogin();
    return tx(d => {
      const o = d.offers.find(x => x.id === id && x.buyerId === u.id); if (!o) fail('العرض غير موجود.');
      const p = d.products.find(x => x.id === o.productId);
      if (action === 'accept' && o.status === 'countered'){ o.status = 'accepted'; o.finalPrice = o.counterAmount; o.payBy = now() + d.settings.offerPayHours * HOUR; o.history.push({ by:'buyer', amount:o.counterAmount, t:now(), note:'قبول العرض المضاد' }); notifyStore(d, o.storeId, 'قبل المشتري عرضك المضاد على «' + p.title_ar + '»', '#/seller/offers'); }
      else if (action === 'reject' && o.status === 'countered'){ o.status = 'rejected'; notifyStore(d, o.storeId, 'رفض المشتري العرض المضاد على «' + p.title_ar + '»', '#/seller/offers'); }
      else if (action === 'withdraw' && o.status === 'pending'){ o.status = 'withdrawn'; }
      else fail('الإجراء غير متاح في حالة العرض الحالية.');
      audit(d, 'offer_buyer_' + action, 'offer', o.id, '');
    });
  },
  addToCart(id){
    const u = requireLogin();
    return tx(d => {
      const o = d.offers.find(x => x.id === id && x.buyerId === u.id); if (!o || o.status !== 'accepted') fail('العرض غير مقبول.');
      if (now() > o.payBy) fail('انتهت مهلة الشراء بالسعر المتفق عليه.');
      const p = d.products.find(x => x.id === o.productId); if (!p || !isPublicIn(d, p) || p.stock < 1) fail('القطعة لم تعد متاحة.');
      const c = d.carts[u.id] = (d.carts[u.id] || []).filter(i => i.productId !== o.productId);
      c.push({ productId:o.productId, qty:1, offerId:o.id, offerPrice:o.finalPrice });
    });
  }
};

/* ---------- masked in-platform chat ---------- */
const LEAK_WORDS = ['واتس','واتساب','وتساب','whatsapp','تليجرام','telegram','انستا','instagram','فيسبوك','facebook','كلمني على','رقمي','رقم تليفون','رقم موبايل','ابعتلي رقم','خارج المنصه','من بره'];
function maskContact(text){
  const conv = String(text).replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
  const ranges = [];
  const add = re => { let m; re.lastIndex = 0; while ((m = re.exec(conv))) ranges.push([m.index, m.index + m[0].length]); };
  add(/(?:\+?\d[\s\-\.‏‎]*){8,}/g);
  add(/[\w.+-]+@[\w-]+\.[\w.]+/g);
  add(/(?:https?:\/\/|www\.)\S+|(?:wa\.me|t\.me|instagram\.com|facebook\.com|fb\.com|m\.me|tiktok\.com)\/?\S*/gi);
  add(/(?:^|\s)@[A-Za-z0-9_.]{3,}/g);
  if (!ranges.length) return { text, masked:false };
  ranges.sort((a, b) => a[0] - b[0]); let out = '', last = 0;
  ranges.forEach(([s, e]) => { if (s < last) { last = Math.max(last, e); return; } out += text.slice(last, s) + ' [مخفي — التواصل يتم داخل المنصة] '; last = e; });
  out += text.slice(last);
  return { text:out.replace(/\s{2,}/g, ' ').trim(), masked:true };
}
const Chat = {
  myThreads(){ const u = me(); if (!u) return []; return db.threads.filter(t => t.buyerId === u.id || (u.storeId && t.storeId === u.storeId)).sort((a, b) => lastT(b) - lastT(a)); },
  open(pid){
    const u = requireLogin();
    return tx(d => { const p = d.products.find(x => x.id === pid && !x.deleted); if (!p) fail('القطعة غير موجودة.');
      if (u.storeId === p.storeId) fail('لا يمكنك مراسلة متجرك.');
      let t = d.threads.find(x => x.productId === pid && x.buyerId === u.id);
      if (!t){ t = { id:uid('th'), productId:pid, storeId:p.storeId, buyerId:u.id, t:now(), readBuyer:now(), readSeller:0, messages:[] }; d.threads.push(t); }
      return t.id; });
  },
  canAccess(t, u){ return t.buyerId === u.id || (u.storeId && u.storeId === t.storeId && can('seller.orders', u)) || can('disputes.manage', u); },
  send(id, raw){
    const u = requireLogin(); const text = String(raw || '').trim(); if (!text) fail('اكتب الرسالة.'); if (text.length > 1000) fail('الرسالة طويلة جدًا (الحد 1000 حرف).');
    return tx(d => {
      const t = d.threads.find(x => x.id === id); if (!t || !this.canAccess(t, u)) fail('غير مسموح.');
      const bought = d.orders.some(o => o.buyerId === t.buyerId && o.storeId === t.storeId && o.payment.status === 'paid' && !['cancelled','returned'].includes(o.status));
      let m = { text, masked:false };
      if (d.settings.chatMasking && !bought) m = maskContact(text);
      const hint = LEAK_WORDS.some(w => normAr(text).includes(normAr(w)));
      if ((m.masked || hint) && !bought){ const x = d.users.find(y => y.id === u.id); x.leakAttempts = (x.leakAttempts || 0) + 1;
        if (x.leakAttempts >= d.settings.leakAttemptsToReport) addReport(d, 'user', u.id, 'محاولات متكررة لمشاركة بيانات تواصل خارج المنصة (' + x.leakAttempts + ')'); }
      t.messages.push({ by:u.id, text:m.text, t:now(), masked:m.masked });
      if (t.buyerId === u.id){ t.readBuyer = now(); notifyStore(d, t.storeId, 'رسالة جديدة من مشترٍ بخصوص «' + productTitle(d, { productId:t.productId }) + '»', '#/messages/' + t.id); }
      else { t.readSeller = now(); notify(d, t.buyerId, 'رد التاجر على استفسارك بخصوص «' + productTitle(d, { productId:t.productId }) + '»', '#/messages/' + t.id); }
      return m.masked;
    });
  },
  markRead(id){ const u = me(); if (!u) return; const t = db.threads.find(x => x.id === id); if (!t) return; const side = t.buyerId === u.id ? 'readBuyer' : (u.storeId === t.storeId ? 'readSeller' : null); if (!side || !t.messages.some(m => m.by !== u.id && m.t > (t[side] || 0))) return; try { tx(d => { const x = d.threads.find(y => y.id === id); x[side] = now(); }); } catch(e){} }
};
function lastT(t){ return t.messages.length ? t.messages[t.messages.length - 1].t : t.t; }

/* ---------- viewing appointments ---------- */
function slotTime(date, slot){ return new Date(date + 'T' + slot + ':00').getTime(); }
const Viewings = {
  openDates(store){ const out = []; const base = new Date(); base.setHours(0, 0, 0, 0);
    for (let i = 0; i <= db.settings.viewingDaysAhead; i++){ const dt = new Date(base.getTime() + i * DAY); if ((store.viewingDays || []).includes(dt.getDay())){ const ds = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); if (this.slots(store, ds).length) out.push(ds); } }
    return out; },
  slots(store, date){ const out = []; for (let h = +store.viewingFrom; h < +store.viewingTo; h++){ const s = String(h).padStart(2, '0') + ':00'; if (slotTime(date, s) <= now() + HOUR) continue;
      const taken = db.viewings.filter(v => v.storeId === store.id && v.date === date && v.slot === s && ['requested','confirmed'].includes(v.status)).length; if (taken < (+store.viewingCapacity || 1)) out.push(s); } return out; },
  mine(){ const u = me(); return u ? db.viewings.filter(v => v.buyerId === u.id).sort((a, b) => slotTime(b.date, b.slot) - slotTime(a.date, a.slot)) : []; },
  request(pid, date, slot, note){
    const u = requireLogin();
    return tx(d => {
      const p = d.products.find(x => x.id === pid && !x.deleted); if (!p || !isPublicIn(d, p)) fail('القطعة غير متاحة.');
      const st = d.stores.find(s => s.id === p.storeId); if (!st.viewingEnabled) fail('المتجر لا يستقبل حجوزات معاينة حاليًا.');
      if (u.storeId === st.id) fail('لا يمكنك حجز معاينة في متجرك.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:00$/.test(slot || '')) fail('اختر اليوم والموعد.');
      const tm = slotTime(date, slot); if (tm <= now() + HOUR) fail('الموعد يجب أن يكون بعد ساعة على الأقل من الآن.');
      if (tm > now() + (d.settings.viewingDaysAhead + 1) * DAY) fail('الحجز متاح خلال ' + d.settings.viewingDaysAhead + ' يومًا فقط.');
      if (!(st.viewingDays || []).includes(new Date(tm).getDay())) fail('المتجر لا يستقبل معاينات في هذا اليوم.');
      const h = +slot.slice(0, 2); if (h < +st.viewingFrom || h >= +st.viewingTo) fail('الموعد خارج ساعات المعاينة.');
      const taken = d.viewings.filter(v => v.storeId === st.id && v.date === date && v.slot === slot && ['requested','confirmed'].includes(v.status)).length;
      if (taken >= (+st.viewingCapacity || 1)) fail('هذا الموعد محجوز. اختر موعدًا آخر.');
      const active = d.viewings.filter(v => v.buyerId === u.id && ['requested','confirmed'].includes(v.status)).length;
      if (active >= d.settings.viewingMaxActive) fail('لديك ' + active + ' مواعيد قائمة. الحد ' + d.settings.viewingMaxActive + '.');
      if (d.viewings.some(v => v.buyerId === u.id && v.productId === pid && ['requested','confirmed'].includes(v.status))) fail('لديك موعد قائم لهذه القطعة.');
      const v = { id:uid('vw'), productId:pid, storeId:st.id, buyerId:u.id, date, slot, status:'requested', note:(note || '').slice(0, 200), t:now() };
      d.viewings.push(v); notifyStore(d, st.id, 'طلب معاينة «' + p.title_ar + '» يوم ' + date + ' الساعة ' + slot, '#/seller/viewings');
      audit(d, 'viewing_request', 'viewing', v.id, date + ' ' + slot); return v;
    });
  },
  update(id, action, reason){
    const u = requireLogin();
    return tx(d => {
      const v = d.viewings.find(x => x.id === id); if (!v) fail('غير موجود.');
      const p = d.products.find(x => x.id === v.productId); const isBuyer = v.buyerId === u.id; const isSeller = u.storeId === v.storeId && can('seller.orders');
      const tm = slotTime(v.date, v.slot);
      if (action === 'cancel' && isBuyer && ['requested','confirmed'].includes(v.status)){ v.status = 'cancelled'; notifyStore(d, v.storeId, 'ألغى المشتري موعد معاينة «' + p.title_ar + '»', '#/seller/viewings'); }
      else if (action === 'confirm' && isSeller && v.status === 'requested'){ v.status = 'confirmed'; notify(d, v.buyerId, 'تم تأكيد موعد معاينة «' + p.title_ar + '» يوم ' + v.date + ' الساعة ' + v.slot, '#/viewings'); }
      else if (action === 'decline' && isSeller && v.status === 'requested'){ if (!reason) fail('اكتب السبب أو اقترح موعدًا آخر.'); v.status = 'declined'; v.reason = reason; notify(d, v.buyerId, 'اعتذر التاجر عن موعد المعاينة: ' + reason, '#/viewings'); }
      else if ((action === 'done' || action === 'no_show') && isSeller && v.status === 'confirmed'){ if (now() < tm) fail('لا يمكن التسجيل قبل الموعد.'); v.status = action;
        if (action === 'no_show'){ const b = d.users.find(x => x.id === v.buyerId); b.noShows = (b.noShows || 0) + 1; if (b.noShows >= d.settings.noShowsToReport) addReport(d, 'user', b.id, 'عدم حضور مواعيد معاينة متكرر (' + b.noShows + ')'); } }
      else fail('الإجراء غير متاح.');
      audit(d, 'viewing_' + action, 'viewing', v.id, reason || '');
    });
  }
};

/* ---------- v2 background tick ---------- */
const V2 = {
  tick(){
    const t = now();
    const due = db.offers.some(o => (['pending','countered'].includes(o.status) && (t > o.expiresAt || !isPublic(getProduct(o.productId) || {}))) || (o.status === 'accepted' && t > o.payBy)) ||
      db.viewings.some(v => v.status === 'requested' && slotTime(v.date, v.slot) < t);
    if (!due) return;
    try { tx(d => {
      d.offers.forEach(o => { const p = d.products.find(x => x.id === o.productId); const avail = p && isPublicIn(d, p) && p.stock > 0;
        if ((['pending','countered'].includes(o.status) && (t > o.expiresAt || !avail)) || (o.status === 'accepted' && (t > o.payBy || !avail))){ o.status = 'expired'; notify(d, o.buyerId, 'انتهت صلاحية عرض السعر على «' + (p ? p.title_ar : '') + '»', '#/offers');
          d.carts[o.buyerId] = (d.carts[o.buyerId] || []).filter(i => i.offerId !== o.id); } });
      d.viewings.forEach(v => { if (v.status === 'requested' && slotTime(v.date, v.slot) < t){ v.status = 'expired'; notify(d, v.buyerId, 'انتهى طلب المعاينة دون تأكيد من التاجر.', '#/viewings'); } });
    }); } catch(e){}
  }
};

/* ---------- monthly report data ---------- */
function monthlyReport(ym){
  const [y, m] = ym.split('-').map(Number); const from = new Date(y, m - 1, 1).getTime(); const to = new Date(y, m, 1).getTime() - 1;
  const f = { from, to }; const k = Analytics.kpis(f);
  const os = Analytics.filterOrders(f);
  const aucs = db.auctions.filter(a => a.endAt >= from && a.endAt <= to);
  const legal = db.audit.filter(a => a.t >= from && a.t <= to && /^moderate_|^kyc_/.test(a.action));
  return { ym, from, to, k, orders:os, byStore:Analytics.groupBy(f, o => o.storeId), byCat:Analytics.groupBy(f, o => { const c = rootCat(o.items[0].catId); return c ? c.name_ar : '—'; }), byGov:Analytics.groupBy(f, o => o.address.gov),
    auctions:{ total:aucs.length, sold:aucs.filter(a => a.status === 'ended').length, noBids:aucs.filter(a => a.status === 'no_bids').length, reserve:aucs.filter(a => a.status === 'reserve_not_met').length, cancelled:aucs.filter(a => a.status === 'cancelled').length, bids:db.bids.filter(b => b.t >= from && b.t <= to).length, unpaid:os.filter(o => o.status === 'unpaid').length },
    legal:{ approved:legal.filter(a => a.action === 'moderate_approve').length, rejected:legal.filter(a => a.action === 'moderate_reject').length, docs:legal.filter(a => a.action === 'moderate_docs').length, suspended:legal.filter(a => a.action === 'moderate_suspend').length, kyc:legal.filter(a => /^kyc_/.test(a.action)).length, pendingNow:db.products.filter(p => p.status === 'pending_review' && !p.deleted).length },
    disputes:{ opened:db.disputes.filter(x => x.t >= from && x.t <= to).length, open:db.disputes.filter(x => x.status === 'open').length },
    payouts:db.payouts.filter(p => p.t >= from && p.t <= to), offers:db.offers.filter(o => o.t >= from && o.t <= to), viewings:db.viewings.filter(v => v.t >= from && v.t <= to),
    reports:db.reports.filter(r => r.t >= from && r.t <= to) };
}

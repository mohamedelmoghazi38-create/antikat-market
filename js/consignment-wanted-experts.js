/* =====================================================================
   ANTIKAT MARKET — v3 business rules: consignment, wanted & saved
   searches, follows, piece passport, inspection period, experts,
   catalog auction events, bulk upload, listing risk score.
   ===================================================================== */
ALL_PERMS['expert.reports'] = 'تقارير الخبراء';
const CONSIGN_STATUS = { lead:['طلب جديد من مالك','warn'], received:['تم الاستلام — لم تُعرض بعد','info'], listed:['معروضة للبيع','gold'], sold:['بيعت — بانتظار التسوية مع المالك','warn'], settled:['تمت التسوية مع المالك','ok'], returned:['أعيدت للمالك',''], declined:['اعتذر المتجر','bad'] };
const EXPERT_STATUS = { requested:['بانتظار الدفع','warn'], paid:['مدفوع — بانتظار الخبير','info'], in_progress:['قيد الفحص','info'], completed:['صدر التقرير','ok'], cancelled:['ملغي',''] };
const OPINIONS = { consistent:['متسقة مع الوصف','ok'], inconsistent:['غير متسقة مع الوصف','bad'], inconclusive:['غير قاطع — يلزم فحص إضافي','warn'] };
const EVENT_STATUS = { scheduled:['قادم','info'], live:['جارٍ الآن','bad'], ended:['انتهى','ok'] };

/* ---------- migration v3 ---------- */
const _migrateV2 = migrate;
migrate = function(d){
  let ch = _migrateV2(d);
  ['consignments','wanted','savedSearches','follows','experts','expertRequests','events'].forEach(k => { if (!Array.isArray(d[k])){ d[k] = []; ch = true; } });
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  if (!d.roles.some(r => r.id === 'expert')){ d.roles.push({ id:'expert', name_ar:'خبير تقييم مستقل', name_en:'Independent Expert', perms:['expert.reports'] }); ch = true; }
  if (!d.v3){
    const T0 = now();
    const ex = [['ex1','د. سامح الشاذلي','خبير ساعات وآلات دقيقة — 25 عامًا في الصيانة والتقييم',['c4','c9'],600],['ex2','أ. منى رضوان','خبيرة فضيات ودمغات — عضو سابق بلجنة فحص',['c6','c12'],500],['ex3','د. عادل فهمي','ناقد وخبير لوحات وأعمال فنية حديثة',['c5'],900],['ex4','م. هاني جاد','خبير عملات وطوابع — مجمّع ومقيّم',['c7'],450]];
    ex.forEach(([id, name, bio, cats, fee], i) => { const uidv = 'u_' + id; d.experts.push({ id, userId:uidv, name, bio, cats, fee, rating:4.6 + (i % 3) / 10, active:true });
      if (!d.users.some(u => u.id === uidv)) d.users.push({ id:uidv, name, email:id + '@experts.eg', phone:'0115555000' + i, gov:'القاهرة', roles:['expert'], status:'active', phoneVerified:true, idVerified:true, bidderVerified:false, mfa:false, strikes:0, storeId:null, createdAt:T0 - 100 * DAY }); });
    d.consignments.push({ id:'cs_seed1', storeId:'s1', ownerName:'السيدة/ ليلى عبد الحميد', ownerPhone:'01019998877', pieceDesc:'شمعدان كريستال باكارا زوج — من مقتنيات الأسرة', agreedMinPrice:18000, commissionPct:20, status:'received', productId:null, docs:['إقرار ملكية موقّع.pdf'], t:T0 - 2 * DAY, receivedAt:T0 - 2 * DAY, ownerDue:0, settledRef:'' });
    d.consignments.push({ id:'cs_seed2', storeId:'s3', ownerName:'أ/ مراد كامل', ownerPhone:'01112223344', pieceDesc:'لوحة مائية لمنظر ريفي موقعة', agreedMinPrice:7000, commissionPct:25, status:'lead', productId:null, docs:[], t:T0 - 5 * HOUR, receivedAt:null, ownerDue:0, settledRef:'', fromPublic:true });
    d.wanted.push({ id:'wt_seed1', buyerId:'u_b2', text:'ساعة جيب فضة سويسرية تعمل، يفضل بغطاء محفور', catId:'c4', maxPrice:20000, gov:'', status:'open', responses:[], t:T0 - 1 * DAY, expiresAt:T0 + 29 * DAY });
    d.follows.push({ id:uid('fl'), userId:'u_b1', kind:'store', targetId:'s1', t:T0 - 10 * DAY }, { id:uid('fl'), userId:'u_b1', kind:'cat', targetId:'c4', t:T0 - 10 * DAY });
    d.expertRequests.push({ id:'er_seed1', productId:'p9', requesterId:'u_s2', role:'seller', expertId:'ex1', fee:600, status:'completed', t:T0 - 20 * DAY, paidAt:T0 - 20 * DAY, report:{ summary:'فحص الآلية والعلامات الداخلية والدمغة. الآلية سويسرية بعيار فضة 800 مطابق للدمغة. الإهداء المحفور متسق مع الطراز والفترة.', opinion:'consistent', t:T0 - 18 * DAY, ref:'EXR-0091' } });
    // catalog event with 3 lots
    const lots = [['p5', 12000, 500], ['p12', 9000, 500], ['p16', 3000, 100]];
    const start = T0 + 25 * MIN; const dur = 10 * MIN; const ev = { id:'ev_seed1', title:'مزاد الشتاء للتحف المنزلية والفضيات', desc:'كتالوج مختار من ثلاث متاجر موثقة. القطع تُعرض بالتتابع، كل قطعة 10 دقائق بمؤقت موحد.', startAt:start, lotMinutes:10, status:'scheduled', lots:[], createdBy:'u_auc', t:T0 - DAY };
    lots.forEach(([pid, sp, inc], i) => { const p = d.products.find(x => x.id === pid); if (!p || !['active'].includes(p.status)) return; const a = { id:'a_ev' + (i + 1), productId:pid, storeId:p.storeId, startPrice:sp, minIncrement:inc, reserve:0, buyNow:0, startAt:start + i * dur, endAt:start + (i + 1) * dur, originalEndAt:start + (i + 1) * dur, status:'scheduled', currentPrice:sp, leaderId:null, bidCount:0, participants:[], winnerId:null, orderId:null, extensions:0, createdAt:T0 - DAY, cancelReason:'', eventId:ev.id, lotNo:i + 1 };
      d.auctions.push(a); p.saleType = 'auction'; p.status = 'in_auction'; ev.lots.push(a.id); });
    if (ev.lots.length) d.events.push(ev);
    d.products.forEach(p => { if (p.fragile === undefined) p.fragile = ['c3','c10','c5'].includes((rootCatIn(d, p.catId) || {}).id); });
    d.v3scan = d.products.filter(p => isPublicIn(d, p)).map(p => p.id);
    d.v3 = true; ch = true;
  }
  return ch;
};
function rootCatIn(d, id){ let c = d.categories.find(x => x.id === id); while (c && c.parentId) c = d.categories.find(x => x.id === c.parentId); return c; }

/* ---------- 9. listing risk score ---------- */
function riskScore(d, p, store, flags = []){
  const parts = []; const add = (n, why) => { parts.push([n, why]); };
  const text = normAr([p.title_ar, p.desc_ar, p.provenance, p.story_ar].join(' '));
  if (BANNED_TERMS.some(t => text.includes(normAr(t)))) add(40, 'عبارات محظورة أو حساسة في النص');
  const c = d.categories.find(x => x.id === p.catId); const r = rootCatIn(d, p.catId); if ((c && c.risk === 'high') || (r && r.risk === 'high')) add(25, 'تصنيف عالي المخاطر');
  if (flags.some(f => f.includes('يتجاوز'))) add(25, 'العمر المذكور يتجاوز حد المراجعة القانونية');
  if (p.possibleAntiquity) add(30, 'التاجر أشار إلى احتمال كونها أثرية');
  if (!p.docs || !p.docs.length){ add(10, 'لا توجد مستندات'); if (p.price > 50000) add(10, 'سعر مرتفع بدون مستندات'); }
  if (store.kyc !== 'verified') add(15, 'التاجر غير موثق');
  if (now() - store.createdAt < 30 * DAY) add(5, 'متجر حديث (أقل من 30 يومًا)');
  const os = d.orders.filter(o => o.storeId === store.id); const issues = os.filter(o => ['returned','disputed'].includes(o.status)).length;
  if (os.length >= 5 && issues / os.length > 0.08) add(10, 'نسبة مرتجعات/نزاعات مرتفعة لدى التاجر');
  const ids = d.categories.filter(x => x.id === (r && r.id) || x.parentId === (r && r.id)).map(x => x.id);
  const prices = d.products.filter(x => x.id !== p.id && ids.includes(x.catId) && x.price > 0).map(x => x.price).sort((a, b) => a - b);
  if (prices.length >= 4 && p.price > 0){ const med = prices[Math.floor(prices.length / 2)]; if (p.price < med * 0.4) add(15, 'السعر أقل كثيرًا من متوسط القسم (احتمال تقليد أو مصدر غير مشروع)'); else if (p.price > med * 3) add(5, 'السعر أعلى كثيرًا من متوسط القسم'); }
  if (flags.some(f => f.includes('تكرار'))) add(20, 'اشتباه إعلان أو صورة مكررة');
  if (p.authStatus === 'expert') add(-15, 'رأي خبير موثق');
  const score = Math.max(0, Math.min(100, sum(parts, x => x[0])));
  return { score, level: score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low', parts, t:now() };
}
const _assessV1 = assessProduct;
assessProduct = function(d, p, store){
  const flags = _assessV1(d, p, store);
  p.risk = riskScore(d, p, store, flags);
  if (p.risk.score >= d.settings.riskHoldScore && !flags.length) flags.push('درجة مخاطر مرتفعة (' + p.risk.score + ') — تتطلب مراجعة');
  return flags;
};
function riskOf(p){ const st = getStore(p.storeId); return p.risk && now() - p.risk.t < 10 * MIN ? p.risk : riskScore(db, p, st, p.legalFlags || []); }
const RISK_LVL = { low:['منخفضة','ok'], medium:['متوسطة','warn'], high:['مرتفعة','bad'] };

/* ---------- 1. consignment ---------- */
const Consign = {
  forStore(){ const st = myStore(); return st ? db.consignments.filter(c => c.storeId === st.id).sort((a, b) => b.t - a.t) : []; },
  publicRequest({ storeId, ownerName, ownerPhone, pieceDesc, expectedPrice, accept }){
    if (!ownerName || ownerName.trim().length < 3) fail('اكتب الاسم بالكامل.');
    if (!/^01[0125]\d{8}$/.test(ownerPhone || '')) fail('رقم الموبايل غير صحيح.');
    if (!pieceDesc || pieceDesc.trim().length < 10) fail('صف القطعة بشكل أوضح.');
    if (!accept) fail('يجب الإقرار بملكية القطعة وأنها ليست أثرًا محميًا.');
    return tx(d => { const st = d.stores.find(s => s.id === storeId && s.status === 'active' && s.kyc === 'verified'); if (!st) fail('اختر متجرًا موثقًا.');
      const c = { id:uid('cs'), storeId:st.id, ownerName:ownerName.trim(), ownerPhone, pieceDesc:pieceDesc.trim(), agreedMinPrice:+expectedPrice || 0, commissionPct:0, status:'lead', productId:null, docs:[], t:now(), receivedAt:null, ownerDue:0, settledRef:'', fromPublic:true, userId:(me() || {}).id || null };
      d.consignments.push(c); notifyStore(d, st.id, 'طلب بيع بالأمانة جديد من ' + c.ownerName, '#/seller/consign'); audit(d, 'consign_lead', 'consignment', c.id, c.pieceDesc); return c; });
  },
  receive(data){
    requirePerm('seller.products'); const st = myStore();
    const pct = +data.commissionPct, min = +data.agreedMinPrice;
    if (!data.ownerName || !/^01[0125]\d{8}$/.test(data.ownerPhone || '')) fail('بيانات المالك (الاسم والموبايل) مطلوبة.');
    if (!data.pieceDesc) fail('وصف القطعة مطلوب.');
    if (!(min > 0)) fail('حدد أقل سعر بيع متفق عليه مع المالك.');
    if (!(pct >= db.settings.consignMinCommission && pct <= db.settings.consignMaxCommission)) fail('نسبة المتجر بين ' + db.settings.consignMinCommission + '% و' + db.settings.consignMaxCommission + '%.');
    if (!data.ownerDeclaration) fail('يلزم إقرار المالك بالملكية وعدم خضوع القطعة لقانون الآثار.');
    return tx(d => { let c = data.id ? d.consignments.find(x => x.id === data.id && x.storeId === st.id) : null;
      if (c && !['lead','received'].includes(c.status)) fail('لا يمكن تعديل أمانة معروضة أو مباعة.');
      if (!c){ c = { id:uid('cs'), storeId:st.id, t:now(), productId:null, ownerDue:0, settledRef:'' }; d.consignments.push(c); }
      Object.assign(c, { ownerName:data.ownerName.trim(), ownerPhone:data.ownerPhone, pieceDesc:data.pieceDesc.trim(), agreedMinPrice:min, commissionPct:pct, docs:data.docs || c.docs || [], status:'received', receivedAt:c.receivedAt || now(), receiptNo:c.receiptNo || ('AM-CS-' + String(d.consignments.length).padStart(5, '0')) });
      audit(d, 'consign_receive', 'consignment', c.id, c.ownerName + ' — حد أدنى ' + min + ' — ' + pct + '%'); return c; });
  },
  decline(id, reason){ requirePerm('seller.products'); const st = myStore(); if (!reason) fail('اكتب السبب.');
    return tx(d => { const c = d.consignments.find(x => x.id === id && x.storeId === st.id); if (!c || c.status !== 'lead') fail('غير متاح.'); c.status = 'declined'; c.reason = reason; if (c.userId) notify(d, c.userId, 'اعتذر المتجر عن استلام قطعتك بالأمانة: ' + reason); audit(d, 'consign_decline', 'consignment', id, reason); }); },
  createProduct(id){ requirePerm('seller.products'); const st = myStore();
    return tx(d => { const c = d.consignments.find(x => x.id === id && x.storeId === st.id); if (!c || c.status !== 'received') fail('سجّل استلام القطعة أولًا.');
      const p = { id:uid('p'), storeId:st.id, catId:'', title_ar:c.pieceDesc.slice(0, 80), title_en:'', desc_ar:'', desc_en:'', price:c.agreedMinPrice, saleType:'fixed', stock:1, condition:'good', material:'', age:'', origin:'', dims:'', weight:'', provenance:'بيع بالأمانة لصالح مالك خاص عبر المتجر', docs:c.docs.slice(), authStatus:c.docs.length ? 'seller_docs' : 'none', images:[], video:'', status:'draft', legalFlags:[], declaration:false, featured:false, views:0, priceHistory:[], createdAt:now(), updatedAt:now(), deleted:false, consignmentId:c.id, acceptOffers:true, story_ar:'', fragile:false };
      d.products.push(p); c.productId = p.id; audit(d, 'consign_product', 'consignment', id, p.id); return p.id; }); },
  settle(id, ref){ requirePerm('seller.finance'); const st = myStore(); if (!ref) fail('أدخل رقم إيصال أو مرجع التحويل للمالك.');
    return tx(d => { const c = d.consignments.find(x => x.id === id && x.storeId === st.id); if (!c || c.status !== 'sold') fail('القطعة لم تُبع بعد أو تمت تسويتها.');
      c.status = 'settled'; c.settledRef = ref; c.settledAt = now(); ledger(d, 'consign_owner', st.id, c.orderId, -c.ownerDue, 'تسوية مالك الأمانة ' + c.ownerName + ' — ' + ref); audit(d, 'consign_settle', 'consignment', id, c.ownerDue + ' — ' + ref); }); },
  giveBack(id, note){ requirePerm('seller.products'); const st = myStore();
    return tx(d => { const c = d.consignments.find(x => x.id === id && x.storeId === st.id); if (!c || !['received','listed'].includes(c.status)) fail('غير متاح.');
      const p = c.productId && d.products.find(x => x.id === c.productId); if (p && p.status === 'in_auction') fail('القطعة في مزاد جارٍ.'); if (p){ p.deleted = true; p.deletedAt = now(); }
      c.status = 'returned'; c.returnNote = note || ''; c.returnedAt = now(); audit(d, 'consign_return', 'consignment', id, note || ''); }); }
};

/* ---------- 2/3. wanted, saved searches, follows ---------- */
const Wanted = {
  open(){ return db.wanted.filter(w => w.status === 'open' && w.expiresAt > now()).sort((a, b) => b.t - a.t); },
  mine(){ const u = me(); return u ? db.wanted.filter(w => w.buyerId === u.id).sort((a, b) => b.t - a.t) : []; },
  post({ text, catId, maxPrice, gov }){
    const u = requireLogin(); if (!text || text.trim().length < 8) fail('صف القطعة المطلوبة بشكل أوضح.');
    return tx(d => { if (d.wanted.filter(w => w.buyerId === u.id && w.status === 'open').length >= 5) fail('الحد الأقصى 5 طلبات مفتوحة.');
      const w = { id:uid('wt'), buyerId:u.id, text:text.trim().slice(0, 300), catId:catId || '', maxPrice:+maxPrice || 0, gov:gov || '', status:'open', responses:[], t:now(), expiresAt:now() + d.settings.wantedDays * DAY };
      d.wanted.push(w);
      const root = catId ? rootCatIn(d, catId) : null;
      d.stores.filter(s => s.status === 'active' && (!root || d.products.some(p => p.storeId === s.id && !p.deleted && rootCatIn(d, p.catId) === root))).forEach(s => notifyStore(d, s.id, 'مشترٍ يبحث عن: ' + w.text.slice(0, 60), '#/seller/wanted'));
      audit(d, 'wanted_post', 'wanted', w.id, w.text); return w; });
  },
  respond(id, productId, note){
    requirePerm('seller.products'); const st = myStore();
    return tx(d => { const w = d.wanted.find(x => x.id === id && x.status === 'open'); if (!w) fail('الطلب مغلق.');
      const p = d.products.find(x => x.id === productId && x.storeId === st.id && isPublicIn(d, x)); if (!p) fail('اختر قطعة منشورة من متجرك.');
      if (w.responses.some(r => r.storeId === st.id && r.productId === productId)) fail('رشحت هذه القطعة من قبل.');
      if (w.responses.filter(r => r.storeId === st.id).length >= 3) fail('الحد 3 ترشيحات لكل متجر على الطلب.');
      w.responses.push({ storeId:st.id, productId, note:(note || '').slice(0, 200), t:now() }); notify(d, w.buyerId, L(st, 'name') + ' رشّح قطعة لطلبك «' + w.text.slice(0, 40) + '»', '#/wanted'); audit(d, 'wanted_respond', 'wanted', id, productId); });
  },
  close(id){ const u = requireLogin(); return tx(d => { const w = d.wanted.find(x => x.id === id && x.buyerId === u.id); if (!w) fail('غير موجود.'); w.status = 'closed'; }); }
};
const Saved = {
  mine(){ const u = me(); return u ? db.savedSearches.filter(s => s.userId === u.id) : []; },
  save(q, filters){ const u = requireLogin(); if (!q && !Object.values(filters || {}).some(Boolean)) fail('ابحث أو اختر فلاتر أولًا.');
    const seen = Catalog.list(Object.assign({ q }, filters)).list.map(p => p.id);
    return tx(d => { if (d.savedSearches.filter(s => s.userId === u.id).length >= 10) fail('الحد 10 عمليات بحث محفوظة.'); const s = { id:uid('ss'), userId:u.id, q:q || '', filters:filters || {}, seen, t:now(), hits:0 }; d.savedSearches.push(s); return s; }); },
  remove(id){ const u = requireLogin(); return tx(d => { d.savedSearches = d.savedSearches.filter(s => !(s.id === id && s.userId === u.id)); }); }
};
const Follow = {
  is(kind, id){ const u = me(); return !!(u && db.follows.some(f => f.userId === u.id && f.kind === kind && f.targetId === id)); },
  toggle(kind, id){ const u = requireLogin(); return tx(d => { const i = d.follows.findIndex(f => f.userId === u.id && f.kind === kind && f.targetId === id); if (i >= 0){ d.follows.splice(i, 1); return false; } d.follows.push({ id:uid('fl'), userId:u.id, kind, targetId:id, t:now() }); return true; }); },
  count(kind, id){ return db.follows.filter(f => f.kind === kind && f.targetId === id).length; },
  mine(){ const u = me(); return u ? db.follows.filter(f => f.userId === u.id) : []; }
};

/* ---------- 4. piece passport ---------- */
function passportCode(p){ return 'AMP-' + hashStr(p.id + '|' + p.createdAt).slice(0, 10).toUpperCase(); }
function passportData(p){
  const st = getStore(p.storeId);
  const events = [];
  events.push({ t:p.createdAt, k:'إدراج القطعة على المنصة', d:L(st, 'name') });
  db.audit.filter(a => a.entityId === p.id && /^moderate_|product_submit/.test(a.action)).forEach(a => events.push({ t:a.t, k:{ moderate_approve:'اعتماد بعد المراجعة', moderate_expert:'تسجيل رأي خبير', moderate_docs:'طلب مستندات', moderate_suspend:'تعليق مؤقت', moderate_reject:'رفض', product_submit:'إرسال للنشر' }[a.action] || a.action, d:'' }));
  db.expertRequests.filter(r => r.productId === p.id && r.status === 'completed' && r.role === 'seller').forEach(r => events.push({ t:r.report.t, k:'تقرير خبير مستقل', d:(db.experts.find(e => e.id === r.expertId) || {}).name + ' — ' + OPINIONS[r.report.opinion][0] + ' (' + r.report.ref + ')' }));
  db.auctions.filter(a => a.productId === p.id).forEach(a => events.push({ t:a.endAt, k:'مزاد', d:lbl(AUCTION_STATUS, a.status) + ' — ' + fmtNum(a.bidCount) + ' مزايدة' }));
  const sales = db.orders.filter(o => o.items.some(i => i.productId === p.id) && o.payment.status === 'paid');
  sales.forEach(o => events.push({ t:o.paidAt || o.createdAt, k:'بيع عبر المنصة', d:'الطلب ' + o.id + ' — ' + ORDER_STATUS[o.status][0] }));
  if (p.consignmentId) events.push({ t:(db.consignments.find(c => c.id === p.consignmentId) || {}).receivedAt, k:'استلام بالأمانة من مالك خاص', d:'إيصال أمانة موثق' });
  events.sort((a, b) => a.t - b.t);
  const core = [p.id, p.title_ar, p.storeId, p.material, p.dims, p.authStatus, (p.docs || []).join(','), events.map(e => e.t + e.k).join('|')].join('#');
  return { code:passportCode(p), store:st, events, sales:sales.length, fingerprint:hashStr(core) + hashStr(core, 7) };
}

/* ---------- 5. inspection period ---------- */
BuyerSvc.acceptDelivery = id => { const u = requireLogin(); return tx(d => { const o = d.orders.find(x => x.id === id && x.buyerId === u.id); if (!o || o.status !== 'delivered') fail('التأكيد متاح بعد التسليم.'); if (o.acceptedAt) fail('أكدت الاستلام من قبل.');
  o.acceptedAt = now(); o.acceptedBy = 'buyer'; notifyStore(d, o.storeId, 'أكد المشتري استلام الطلب ' + o.id + ' وقبوله', '#/seller/orders'); audit(d, 'delivery_accept', 'order', id, 'المشتري'); }); };

/* ---------- 6. experts ---------- */
const Experts = {
  forCat(catId){ const r = rootCat(catId); return db.experts.filter(e => e.active && r && e.cats.includes(r.id)); },
  request(pid, expertId){
    const u = requireLogin();
    return tx(d => { const p = d.products.find(x => x.id === pid && !x.deleted); if (!p) fail('القطعة غير موجودة.'); const e = d.experts.find(x => x.id === expertId && x.active); if (!e) fail('اختر خبيرًا.');
      if (!e.cats.includes((rootCatIn(d, p.catId) || {}).id)) fail('الخبير غير متخصص في هذا القسم.');
      const role = u.storeId === p.storeId ? 'seller' : 'buyer'; if (role === 'buyer' && !isPublicIn(d, p)) fail('القطعة غير متاحة.');
      if (d.expertRequests.some(r => r.productId === pid && r.requesterId === u.id && ['requested','paid','in_progress'].includes(r.status))) fail('لديك طلب قائم على هذه القطعة.');
      const r = { id:uid('er'), productId:pid, requesterId:u.id, role, expertId:e.id, fee:e.fee, status:'requested', t:now(), report:null };
      d.expertRequests.push(r); audit(d, 'expert_request', 'expert', r.id, e.name + ' — ' + p.title_ar); return r; });
  },
  pay(id){ const u = requireLogin(); return tx(d => { const r = d.expertRequests.find(x => x.id === id && x.requesterId === u.id); if (!r || r.status !== 'requested') fail('غير متاح للدفع.');
    r.status = 'paid'; r.paidAt = now(); const e = d.experts.find(x => x.id === r.expertId); const share = round2(r.fee * d.settings.expertPlatformShare / 100);
    ledger(d, 'expert_fee', null, null, r.fee, 'رسوم رأي خبير ' + e.name + ' (حصة المنصة ' + share + ')'); notify(d, e.userId, 'طلب تقييم جديد مدفوع', '#/expert'); audit(d, 'expert_paid', 'expert', id, r.fee); }); },
  start(id){ requirePerm('expert.reports'); const u = me(); return tx(d => { const r = d.expertRequests.find(x => x.id === id); const e = d.experts.find(x => x.id === r.expertId); if (!r || e.userId !== u.id || r.status !== 'paid') fail('غير متاح.'); r.status = 'in_progress'; r.startedAt = now(); }); },
  submit(id, { summary, opinion }){
    requirePerm('expert.reports'); const u = me(); if (!summary || summary.trim().length < 30) fail('اكتب ملخص الفحص (30 حرفًا على الأقل).'); if (!OPINIONS[opinion]) fail('اختر نتيجة الرأي.');
    return tx(d => { const r = d.expertRequests.find(x => x.id === id); const e = r && d.experts.find(x => x.id === r.expertId); if (!r || e.userId !== u.id || !['paid','in_progress'].includes(r.status)) fail('غير متاح.');
      r.status = 'completed'; r.report = { summary:summary.trim(), opinion, t:now(), ref:'EXR-' + String(d.expertRequests.filter(x => x.report).length + 100).padStart(4, '0') };
      const p = d.products.find(x => x.id === r.productId);
      if (r.role === 'seller' && opinion === 'consistent' && p){ p.authStatus = 'expert'; p.risk = null; }
      notify(d, r.requesterId, 'صدر تقرير الخبير على «' + (p ? p.title_ar : '') + '»: ' + OPINIONS[opinion][0], r.role === 'seller' ? '#/seller/experts' : '#/experts/mine');
      audit(d, 'expert_report', 'expert', id, opinion + ' — ' + r.report.ref); });
  },
  toggle(id){ requirePerm('legal.review'); return tx(d => { const e = d.experts.find(x => x.id === id); e.active = !e.active; audit(d, 'expert_toggle', 'expert', id, String(e.active)); }); },
  add({ name, bio, cats, fee, email }){ requirePerm('legal.review'); if (!name || !(+fee > 0) || !cats || !cats.length) fail('الاسم والتخصص والرسوم مطلوبة.');
    return tx(d => { const id = uid('ex'); const userId = 'u_' + id; d.users.push({ id:userId, name, email:email || id + '@experts.eg', phone:'', gov:'القاهرة', roles:['expert'], status:'active', phoneVerified:false, idVerified:true, bidderVerified:false, mfa:false, strikes:0, storeId:null, createdAt:now() });
      d.experts.push({ id, userId, name, bio:bio || '', cats, fee:+fee, rating:0, active:true }); audit(d, 'expert_add', 'expert', id, name); }); }
};

/* ---------- 7. catalog auction events ---------- */
const Events = {
  list(){ return db.events.slice().sort((a, b) => a.startAt - b.startAt); },
  state(ev){ const as = ev.lots.map(getAuction).filter(Boolean); if (!as.length) return 'scheduled'; if (as.every(a => !['live','scheduled'].includes(a.status))) return 'ended'; if (as.some(a => a.status === 'live') || now() >= ev.startAt) return 'live'; return 'scheduled'; },
  create({ title, desc, startAt, lotMinutes }){ requirePerm('auctions.manage'); const st = new Date(startAt).getTime(); const lm = +lotMinutes;
    if (!title || title.length < 5) fail('عنوان المزاد مطلوب.'); if (!(st > now() + 10 * MIN)) fail('موعد البدء يجب أن يكون بعد 10 دقائق على الأقل.'); if (!(lm >= 3 && lm <= 120)) fail('مدة القطعة بين 3 و120 دقيقة.');
    return tx(d => { const ev = { id:uid('ev'), title, desc:desc || '', startAt:st, lotMinutes:lm, status:'scheduled', lots:[], createdBy:me().id, t:now() }; d.events.push(ev); audit(d, 'event_create', 'event', ev.id, title); d.stores.forEach(s => notifyStore(d, s.id, 'مزاد كتالوج جديد يقبل الترشيحات: ' + title, '#/seller/auction/new')); return ev; }); },
  open(){ return db.events.filter(e => Events.state(e) === 'scheduled' && e.startAt > now() + 5 * MIN); }
};
/** Seller adds a lot to an upcoming catalog event (the lot gets the next sequential slot). */
SellerSvc.addToEvent = function({ eventId, productId, startPrice, minIncrement, reserve }){
  requirePerm('seller.auctions'); const store = myStore(); startPrice = +startPrice; minIncrement = +minIncrement; reserve = +reserve || 0;
  if (!(startPrice > 0) || !(minIncrement > 0)) fail('السعر الافتتاحي والحد الأدنى للزيادة مطلوبان.'); if (reserve && reserve < startPrice) fail('السعر الاحتياطي لا يقل عن الافتتاحي.');
  return tx(d => { const ev = d.events.find(e => e.id === eventId); if (!ev || ev.startAt <= now() + 5 * MIN) fail('المزاد مغلق أمام الترشيحات.');
    const st = d.stores.find(s => s.id === store.id); const plan = d.settings.plans.find(x => x.id === st.plan);
    const p = d.products.find(x => x.id === productId && x.storeId === st.id && !x.deleted); if (!p || p.status !== 'active') fail('القطعة يجب أن تكون معتمدة ونشطة.');
    const live = d.auctions.filter(a => a.storeId === st.id && ['live','scheduled'].includes(a.status)).length; if (live >= plan.maxAuctions) fail('وصلت للحد الأقصى للمزادات في باقتك.');
    const i = ev.lots.length; const dur = ev.lotMinutes * MIN; const startAt = ev.startAt + i * dur;
    const a = { id:uid('a'), productId:p.id, storeId:st.id, startPrice, minIncrement, reserve, buyNow:0, startAt, endAt:startAt + dur, originalEndAt:startAt + dur, status:'scheduled', currentPrice:startPrice, leaderId:null, bidCount:0, participants:[], winnerId:null, orderId:null, extensions:0, createdAt:now(), cancelReason:'', eventId:ev.id, lotNo:i + 1 };
    d.auctions.push(a); ev.lots.push(a.id); p.saleType = 'auction'; p.status = 'in_auction';
    audit(d, 'event_lot_add', 'event', ev.id, p.title_ar + ' — قطعة رقم ' + a.lotNo); return a; });
};

/* ---------- 8. bulk upload (CSV) ---------- */
const BULK_COLS = ['title_ar','title_en','category','price','stock','condition','material','age','origin','dims','weight','provenance','desc_ar','story_ar','fragile'];
function parseCSV(text){
  text = text.replace(/^﻿/, ''); const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++){ const ch = text[i];
    if (q){ if (ch === '"'){ if (text[i + 1] === '"'){ cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ',' || ch === ';' || ch === '\t'){ row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r'){ if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch; }
  if (cell !== '' || row.length){ row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim() !== ''));
}
const COND_ALIASES = { 'ممتازه':'excellent','ممتاز':'excellent','excellent':'excellent','جيده جدا':'very_good','جيد جدا':'very_good','very good':'very_good','very_good':'very_good','جيده':'good','جيد':'good','good':'good','تحتاج ترميم':'restoration','ترميم':'restoration','restoration':'restoration' };
const Bulk = {
  template(){ return [BULK_COLS, ['طقم فناجين بورسلين ألماني 6 قطع','German porcelain cups, 6 pcs','البورسلين والخزف','4500','1','جيدة جدًا','بورسلين','حوالي 60 سنة','ألمانيا','—','1 كجم','من مقتنيات خاصة','وصف مختصر للقطعة','','نعم']]; },
  validate(rows){
    const st = myStore(); const plan = planOf(st); let header = rows[0].map(h => normAr(h).replace(/\s+/g, '_'));
    const idx = {}; BULK_COLS.forEach(c => idx[c] = header.indexOf(c));
    if (idx.title_ar < 0 || idx.category < 0 || idx.price < 0) fail('الملف يجب أن يحتوي على الأعمدة: title_ar و category و price على الأقل (استخدم القالب).');
    const used = db.products.filter(p => p.storeId === st.id && !p.deleted && !['sold','rejected'].includes(p.status)).length;
    return rows.slice(1, 501).map((r, n) => { const g = c => idx[c] >= 0 ? String(r[idx[c]] || '').trim() : ''; const errs = [];
      const catName = normAr(g('category')); const cat = db.categories.find(c => c.id === g('category') || normAr(c.name_ar) === catName || normAr(c.name_en) === catName);
      const price = +g('price').replace(/[,،\s]/g, '').replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
      const cond = COND_ALIASES[normAr(g('condition')).replace(/\s+/g, ' ')] || (g('condition') ? null : 'good');
      if (g('title_ar').length < 4) errs.push('الاسم العربي قصير أو فارغ'); if (!cat) errs.push('التصنيف غير معروف: ' + g('category')); if (!(price > 0)) errs.push('السعر غير صالح'); if (!cond) errs.push('الحالة غير معروفة'); if (!g('material')) errs.push('الخامة مطلوبة');
      if (used + n + 1 > plan.maxProducts) errs.push('يتجاوز حد المنتجات في باقتك');
      const p = { id:'_bulk' + n, storeId:st.id, title_ar:g('title_ar'), title_en:g('title_en'), catId:cat ? cat.id : '', price, stock:Math.max(1, parseInt(g('stock')) || 1), condition:cond || 'good', material:g('material'), age:g('age'), origin:g('origin'), dims:g('dims'), weight:g('weight'), provenance:g('provenance'), desc_ar:g('desc_ar'), story_ar:g('story_ar'), fragile:/نعم|yes|1|true/i.test(g('fragile')), docs:[], authStatus:'none', images:[], createdAt:now() };
      const flags = cat ? _assessV1(db, p, st) : []; const risk = cat ? riskScore(db, p, st, flags) : null;
      return { n:n + 2, p, errs, flags, risk }; });
  },
  import(rows){
    requirePerm('seller.products'); const st = myStore(); const ok = rows.filter(r => !r.errs.length); if (!ok.length) fail('لا توجد صفوف صالحة للاستيراد.');
    return tx(d => { ok.forEach(r => { const cat = d.categories.find(c => c.id === r.p.catId); const p = Object.assign({}, r.p, { id:uid('p'), images:['art:' + ((rootCatIn(d, cat.id) || cat).icon || 'vase') + ':' + (d.products.length % 6)], video:'', status:'draft', legalFlags:[], declaration:false, featured:false, views:0, priceHistory:[{ t:now(), price:r.p.price }], updatedAt:now(), deleted:false, acceptOffers:true, saleType:'fixed', bulk:true });
      d.products.push(p); }); audit(d, 'bulk_import', 'store', st.id, ok.length + ' صف'); return ok.length; });
  }
};

/* ---------- v3 background tick: consignment sales, inspection auto-accept, new-listing alerts ---------- */
const V3 = {
  tick(){
    const t = now();
    const newIds = db.products.filter(p => isPublic(p) && !(db.v3scan || []).includes(p.id)).map(p => p.id);
    const autoAcc = db.orders.some(o => o.status === 'delivered' && o.inspectionUntil && !o.acceptedAt && o.inspectionUntil < t);
    const csSold = db.consignments.some(c => c.status === 'listed' && db.orders.some(o => o.status === 'delivered' && o.items.some(i => i.productId === c.productId)));
    const csListed = db.consignments.some(c => c.status === 'received' && c.productId && db.products.some(p => p.id === c.productId && isPublic(p)));
    if (!newIds.length && !autoAcc && !csSold && !csListed) return;
    try { tx(d => {
      d.orders.forEach(o => { if (o.status === 'delivered' && o.inspectionUntil && !o.acceptedAt && o.inspectionUntil < t){ o.acceptedAt = t; o.acceptedBy = 'auto'; } });
      d.consignments.forEach(c => {
        const p = c.productId && d.products.find(x => x.id === c.productId);
        if (c.status === 'received' && p && isPublicIn(d, p)) c.status = 'listed';
        if (c.status === 'listed'){ const o = d.orders.find(x => x.status === 'delivered' && x.items.some(i => i.productId === c.productId)); if (o){ const it = o.items.find(i => i.productId === c.productId); const net = it.price * it.qty * (1 - o.commissionRate / 100);
          c.status = 'sold'; c.orderId = o.id; c.salePrice = it.price; c.ownerDue = round2(net * (1 - c.commissionPct / 100)); c.storeShare = round2(net - c.ownerDue); notifyStore(d, c.storeId, 'بيعت قطعة أمانة (' + c.ownerName + '). مستحق المالك ' + c.ownerDue + ' ج.م', '#/seller/consign'); } }
      });
      const scan = d.v3scan = d.v3scan || [];
      newIds.forEach(pid => { const p = d.products.find(x => x.id === pid); if (!p || scan.includes(pid)) return; scan.push(pid); const st = d.stores.find(s => s.id === p.storeId); const root = rootCatIn(d, p.catId);
        const notified = new Set();
        d.follows.forEach(f => { if (notified.has(f.userId) || f.userId === st.ownerId) return; if ((f.kind === 'store' && f.targetId === st.id) || (f.kind === 'cat' && root && f.targetId === root.id)){ notified.add(f.userId); notify(d, f.userId, 'قطعة جديدة ' + (f.kind === 'store' ? 'من ' + st.name_ar : 'في ' + root.name_ar) + ': ' + p.title_ar, '#/p/' + p.id); } });
        d.savedSearches.forEach(s => { if (notified.has(s.userId) || s.seen.includes(pid)) return; const hit = Catalog.list(Object.assign({ q:s.q }, s.filters)).list.some(x => x.id === pid); if (hit){ s.seen.push(pid); s.hits++; notified.add(s.userId); notify(d, s.userId, 'قطعة جديدة تطابق بحثك المحفوظ «' + (s.q || 'فلاتر') + '»: ' + p.title_ar, '#/p/' + p.id); } });
      });
    }); } catch(e){}
  }
};

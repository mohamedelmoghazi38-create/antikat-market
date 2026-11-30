/* =====================================================================
   ANTIKAT MARKET — v4 rules (نسخة 9): discounts & coupons, shipping &
   waybills, invoices, seller monthly report, bid deposits, auction
   watchlist & reminders, calendar, sale-price archive, collections,
   trust badges, support tickets, paid banners, journal.
   ===================================================================== */
ALL_PERMS['content.edit'] = 'مجلة المنصة';
const CARRIERS = [['aramex','أرامكس'],['bosta','بوسطة'],['egpost','البريد المصري'],['mylerz','مايلرز'],['jt','J&T'],['store','مندوب المتجر']];
const SHIP_EVENTS = { picked:'استلمتها شركة الشحن', in_transit:'في الطريق', at_hub:'في مركز التوزيع', out_for_delivery:'خرجت للتسليم', failed_attempt:'محاولة تسليم لم تنجح' };
const TICKET_STATUS = { open:['مفتوحة','warn'], pending:['بانتظار ردك','info'], resolved:['تم الحل','ok'] };
const BANNER_STATUS = { pending:['بانتظار الموافقة','warn'], active:['نشط','ok'], rejected:['مرفوض','bad'], expired:['انتهى',''] };
const DEPOSIT_STATUS = { held:['محجوز','info'], released:['أُعيد','ok'], applied:['خُصم من قيمة الفوز','gold'], forfeited:['مُصادر لعدم السداد','bad'] };

/* ---------- migration ---------- */
const _migrateV3 = migrate;
migrate = function(d){
  let ch = _migrateV3(d);
  ['discounts','watchlist','collection','tickets','banners','articles','deposits'].forEach(k => { if (!Array.isArray(d[k])){ d[k] = []; ch = true; } });
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  if (d.seq.invoice === undefined){ d.seq.invoice = 0; d.seq.ticket2 = 1000; ch = true; }
  ['super_admin','platform_manager','content_moderator'].forEach(r => { const x = d.roles.find(y => y.id === r); if (x && !x.perms.includes('content.edit')){ x.perms.push('content.edit'); ch = true; } });
  if (!d.v4){
    const T0 = now();
    d.discounts.push({ id:'dc_seed1', storeId:'s2', kind:'sale', code:'', scope:'category', targetId:'c3', type:'percent', value:10, minOrder:0, startsAt:T0 - DAY, endsAt:T0 + 10 * DAY, maxUses:0, uses:0, active:true, title:'خصم الشتاء على البورسلين' });
    d.discounts.push({ id:'dc_seed2', storeId:'s1', kind:'coupon', code:'ZAMALEK500', scope:'store', targetId:'', type:'fixed', value:500, minOrder:5000, startsAt:T0 - DAY, endsAt:T0 + 30 * DAY, maxUses:100, uses:3, active:true, title:'كوبون عملاء الزمالك' });
    d.stores.forEach((s, i) => { if (s.taxId === undefined){ s.taxId = s.kyc === 'verified' ? String(300100200 + i * 1117) : ''; s.commercialReg = s.kyc === 'verified' ? 'س.ت ' + (54000 + i * 37) : ''; s.vatRegistered = i < 2; } });
    d.watchlist.push({ id:uid('wl'), userId:'u_b1', auctionId:'a3', remindStart:true, remindEnd:true, sentStart:false, sentEnd:false, lastPrice:0, lastNotified:0, t:T0 });
    d.collection.push({ id:uid('cl'), userId:'u_b1', title:'ساعة مكتب فرنسية رخام', catId:'c4', material:'رخام ونحاس', age:'حوالي 100 سنة', acquiredAt:T0 - 400 * DAY, acquiredPrice:9000, notes:'اشتريتها من مزاد في الإسكندرية', images:['art:clock:3'], productId:null, orderId:null, t:T0 - 300 * DAY });
    d.banners.push({ id:'bn_seed1', storeId:'s1', slot:'home_top', catId:'', productId:'p3', title:'نجف بوهيمي أصلي من مقتنيات القاهرة الخديوية', subtitle:'أنتيكات الزمالك — منذ 1978', startsAt:T0 - DAY, endsAt:T0 + 6 * DAY, days:7, fee:2100, status:'active', clicks:12, t:T0 - DAY });
    d.ledger.push({ id:uid('lg'), t:T0 - DAY, type:'banner', storeId:'s1', orderId:null, amount:2100, note:'بانر الرئيسية 7 أيام' });
    d.tickets.push({ id:'ST-1001', userId:'u_b2', subject:'كيف أوثّق حسابي للمزايدة؟', category:'account', priority:'normal', status:'resolved', assignedTo:'u_sup', t:T0 - 5 * DAY, messages:[{ by:'u_b2', text:'حاولت أوثّق الحساب ومش واضح الخطوات.', t:T0 - 5 * DAY }, { by:'u_sup', text:'من «حسابي» اضغط «إرسال الرمز» ثم أدخل الرمز المرسل لهاتفك. تم توثيق حسابك الآن.', t:T0 - 5 * DAY + 2 * HOUR }] });
    d.tickets.push({ id:'ST-1002', userId:'u_b3', subject:'الشحنة متأخرة عن الموعد', category:'order', priority:'high', status:'open', assignedTo:null, t:T0 - 6 * HOUR, messages:[{ by:'u_b3', text:'الطلب خرج من المتجر من ٤ أيام ولسه موصلش، ورقم التتبع مش بيتحدث.', t:T0 - 6 * HOUR }] });
    d.seq.ticket2 = 1002;
    const A = [
      ['كيف تميّز الفضة المصرية المدموغة؟','دليل مختصر لقراءة دمغات مصلحة الدمغة والموازين المصرية على الفضيات، وما الذي تعنيه أرقام العيار والرموز.','c6','tray',['تحمل الفضيات المصرية المصنّعة محليًا دمغة رسمية تبيّن العيار وجهة الدمغ. أكثر الأعيرة شيوعًا في المقتنيات 800 و900، وتظهر الأرقام داخل إطار صغير بجوار رمز الجهة.','لا تعتمد على الدمغة وحدها في الحكم؛ فبعض القطع أعيد دمغها أو أُضيفت إليها أجزاء لاحقًا. افحص تناسق الصنعة، ووجود لحامات حديثة، ووزن القطعة مقارنة بحجمها.','عند الشراء عبر أنتيكات ماركت، راجع حالة التوثيق في صفحة القطعة، واطلب رأي خبير فضيات مستقل للقطع مرتفعة القيمة قبل الدفع.']],
      ['ساعات الحائط الألمانية: ماذا تفحص قبل الشراء؟','البندول والآلية والصندوق الخشبي: نقاط عملية تحميك من شراء ساعة تحتاج إصلاحًا مكلفًا.','c4','clock',['اطلب من التاجر فيديو قصيرًا للساعة وهي تعمل، واسأل عن آخر صيانة واسم الساعاتي الذي أجراها.','قارن أرقام الآلية بالطراز المذكور؛ استبدال الآلية بآلية حديثة يقلل قيمة القطعة كثيرًا حتى لو كان الصندوق قديمًا.','افحص الصندوق من الخلف: آثار الدهان الحديث أو المسامير الجديدة تدل على ترميم، وهو ليس عيبًا إذا ذُكر بوضوح في الوصف.']],
      ['القانون 117 لسنة 1983: ما الذي يُسمح بتداوله؟','شرح مبسط للفرق بين المقتنيات المسموح بتداولها والآثار المحمية، ولماذا تُعلّق بعض الإعلانات للمراجعة.','c11','mashrabiya',['يحظر قانون حماية الآثار تداول الآثار المحمية، ويعتبر المنصة ملزمة بعدم عرض أي قطعة يُشتبه في خضوعها له.','لذلك تمر القطع عالية المخاطر — كالعملات القديمة والمخطوطات وبعض المقتنيات التراثية — بمراجعة قانونية، ويُطلب من التاجر مستندات الملكية والمصدر.','هذا المقال للتوعية العامة وليس استشارة قانونية؛ القرار النهائي في أي حالة يعود للجهات المختصة.']]
    ];
    A.forEach(([title, excerpt, catId, art, body], i) => d.articles.push({ id:'ar' + (i + 1), title, excerpt, catId, cover:'art:' + art + ':' + (i * 2 % 6), body, author:'فريق تحرير أنتيكات', status:'published', t:T0 - (10 - i * 3) * DAY, views:120 + i * 40 }));
    d.v4 = true; ch = true;
  }
  return ch;
};

/* ---------- discounts & coupons ---------- */
function discountApplies(dc, p){ if (dc.scope === 'store') return true; if (dc.scope === 'product') return dc.targetId === p.id; if (dc.scope === 'category'){ const r = rootCat(p.catId); return p.catId === dc.targetId || (r && r.id === dc.targetId); } return false; }
function activeDiscount(dc){ const t = now(); return dc.active && t >= dc.startsAt && t <= dc.endsAt && (!dc.maxUses || dc.uses < dc.maxUses); }
function bestSale(p){
  if (!p || p.saleType !== 'fixed') return null;
  const cmin = p.consignmentId ? ((db.consignments || []).find(c => c.id === p.consignmentId) || {}).agreedMinPrice || 0 : 0;
  let best = null;
  (db.discounts || []).filter(dc => dc.kind === 'sale' && dc.storeId === p.storeId && activeDiscount(dc) && discountApplies(dc, p)).forEach(dc => {
    const v = dc.type === 'percent' ? Math.round(p.price * (1 - dc.value / 100)) : Math.max(0, p.price - dc.value);
    if (v >= cmin && v < p.price && (!best || v < best.price)) best = { price:v, dc };
  });
  return best;
}
function salePrice(p){ const b = bestSale(p); return b ? b.price : p.price; }
const _priceNowV1 = priceNow;
priceNow = function(p){ return p.saleType === 'fixed' ? salePrice(p) : _priceNowV1(p); };
function couponFor(store, code, subtotal, items){
  code = String(code || '').trim().toUpperCase(); if (!code) return null;
  const dc = (db.discounts || []).find(x => x.kind === 'coupon' && x.storeId === store.id && x.code.toUpperCase() === code);
  if (!dc) return { ok:false, msg:'' };
  if (!activeDiscount(dc)) return { ok:false, code, msg:'الكوبون منتهي أو غير مفعل' };
  const eligible = sum(items.filter(i => !i.offerId && !i.agreementId && discountApplies(dc, i.p)), i => i.price * i.qty);
  if (!eligible) return { ok:false, code, msg:'الكوبون لا ينطبق على قطع السلة' };
  if (dc.minOrder && subtotal < dc.minOrder) return { ok:false, code, msg:'الحد الأدنى للطلب ' + dc.minOrder };
  const amount = Math.min(eligible, dc.type === 'percent' ? Math.round(eligible * dc.value / 100) : dc.value);
  return { ok:true, code:dc.code, amount, msg:dc.title || '' };
}
const Discounts = {
  forStore(){ const st = myStore(); return st ? db.discounts.filter(x => x.storeId === st.id).sort((a, b) => b.startsAt - a.startsAt) : []; },
  save(data){
    requirePerm('seller.products'); const st = myStore();
    const v = +data.value; const startsAt = new Date(data.startsAt).getTime(); const endsAt = new Date(data.endsAt).getTime() + DAY - 1;
    if (!['sale','coupon'].includes(data.kind)) fail('اختر نوع الخصم.');
    if (!(v > 0)) fail('قيمة الخصم مطلوبة.');
    if (data.type === 'percent' && v > db.settings.maxDiscountPercent) fail('أقصى خصم مسموح ' + db.settings.maxDiscountPercent + '%.');
    if (!(endsAt > startsAt)) fail('تاريخ النهاية يجب أن يكون بعد البداية.');
    if (data.scope !== 'store' && !data.targetId) fail('اختر القسم أو القطعة.');
    const code = String(data.code || '').trim().toUpperCase();
    if (data.kind === 'coupon' && !/^[A-Z0-9]{4,16}$/.test(code)) fail('كود الكوبون من 4 إلى 16 حرفًا إنجليزيًا أو رقمًا.');
    return tx(d => {
      if (data.kind === 'coupon' && d.discounts.some(x => x.id !== data.id && x.storeId === st.id && x.kind === 'coupon' && x.code.toUpperCase() === code)) fail('الكود مستخدم من قبل.');
      let x = data.id ? d.discounts.find(y => y.id === data.id && y.storeId === st.id) : null;
      if (!x){ x = { id:uid('dc'), storeId:st.id, uses:0 }; d.discounts.push(x); }
      Object.assign(x, { kind:data.kind, code, scope:data.scope, targetId:data.scope === 'store' ? '' : data.targetId, type:data.type, value:v, minOrder:+data.minOrder || 0, startsAt, endsAt, maxUses:+data.maxUses || 0, active:data.active !== false, title:(data.title || '').trim() });
      audit(d, 'discount_save', 'discount', x.id, (x.kind === 'coupon' ? x.code : x.title) + ' — ' + v + (x.type === 'percent' ? '%' : ' ج.م'));
      return x;
    });
  },
  toggle(id){ requirePerm('seller.products'); const st = myStore(); return tx(d => { const x = d.discounts.find(y => y.id === id && y.storeId === st.id); x.active = !x.active; audit(d, 'discount_toggle', 'discount', id, String(x.active)); }); }
};

/* ---------- shipping & waybills ---------- */
SellerSvc.shipOrder = function(orderId, { carrier, weight, pieces, tracking }){
  requirePerm('seller.orders'); const st = myStore();
  if (!CARRIERS.some(c => c[0] === carrier)) fail('اختر شركة الشحن.');
  const trk = (tracking || '').trim() || (carrier.toUpperCase().slice(0, 3) + '-' + hashStr(orderId + now()).slice(0, 9).toUpperCase());
  SellerSvc.updateOrder(orderId, 'ship', { tracking:trk, carrier });
  return tx(d => { const o = d.orders.find(x => x.id === orderId && x.storeId === st.id); o.shipment = { carrier, weight:+weight || 0, pieces:+pieces || 1, tracking:trk, events:[{ t:now(), s:'picked', note:'' }] }; return trk; });
};
SellerSvc.shipEvent = function(orderId, s, note){
  requirePerm('seller.orders'); const st = myStore(); if (!SHIP_EVENTS[s]) fail('اختر الحالة.');
  return tx(d => { const o = d.orders.find(x => x.id === orderId && x.storeId === st.id); if (!o || o.status !== 'shipped') fail('الطلب ليس في مرحلة الشحن.');
    o.shipment = o.shipment || { carrier:o.carrier || 'store', tracking:o.tracking, events:[] }; o.shipment.events.push({ t:now(), s, note:(note || '').slice(0, 120) });
    notify(d, o.buyerId, 'تحديث الشحنة ' + o.tracking + ': ' + SHIP_EVENTS[s], '#/order/' + o.id); audit(d, 'ship_event', 'order', o.id, s); });
};

/* ---------- bid deposits ---------- */
function depositFor(a){ if (!a || a.startPrice < db.settings.depositMinStart) return 0; return Math.min(db.settings.depositMax, Math.ceil(a.startPrice * db.settings.depositPercent / 100 / 50) * 50); }
function myDeposit(aid){ const u = me(); return u ? db.deposits.find(x => x.auctionId === aid && x.userId === u.id && ['held','applied'].includes(x.status)) : null; }
const _registerV1 = Auctions.register.bind(Auctions);
Auctions.register = function(aid){
  const a = getAuction(aid); const need = depositFor(a);
  if (need && !myDeposit(aid)) fail('هذا المزاد يتطلب تأمين مزايدة ' + need.toLocaleString() + ' ج.م قبل التسجيل.');
  return _registerV1(aid);
};
Auctions.payDeposit = function(aid){
  const u = requireLogin(); const a = getAuction(aid); const need = depositFor(a); if (!need) fail('المزاد لا يتطلب تأمينًا.');
  if (myDeposit(aid)) return _registerV1(aid);
  tx(d => { const x = d.users.find(y => y.id === u.id); if (d.settings.requireBidderVerification && !x.bidderVerified) fail('وثّق حسابك أولًا قبل دفع التأمين.');
    if (Auctions.relatedToSeller(d, d.auctions.find(y => y.id === aid), x)) fail('لا يمكن للتاجر المزايدة على مزاده.');
    d.deposits.push({ id:uid('dp'), auctionId:aid, userId:u.id, amount:need, status:'held', t:now() }); ledger(d, 'deposit_in', null, null, need, 'تأمين مزايدة — ' + productTitle(d, d.auctions.find(y => y.id === aid))); audit(d, 'deposit_hold', 'auction', aid, need); });
  return _registerV1(aid);
};

/* ---------- watchlist & reminders ---------- */
const Watch = {
  get(aid){ const u = me(); return u ? db.watchlist.find(w => w.userId === u.id && w.auctionId === aid) : null; },
  mine(){ const u = me(); return u ? db.watchlist.filter(w => w.userId === u.id) : []; },
  toggle(aid){ const u = requireLogin(); return tx(d => { const i = d.watchlist.findIndex(w => w.userId === u.id && w.auctionId === aid); if (i >= 0){ d.watchlist.splice(i, 1); return false; }
    const a = d.auctions.find(x => x.id === aid); d.watchlist.push({ id:uid('wl'), userId:u.id, auctionId:aid, remindStart:true, remindEnd:true, sentStart:false, sentEnd:false, lastPrice:a ? a.currentPrice : 0, lastNotified:now(), t:now() }); return true; }); }
};

/* ---------- price archive ---------- */
function soldArchive({ cat = '', q = '', source = '' } = {}){
  const out = [];
  db.orders.filter(o => o.payment.status === 'paid' && !['cancelled','returned','unpaid'].includes(o.status)).forEach(o => o.items.forEach(i => {
    const c = getCat(i.catId); const r = rootCat(i.catId);
    out.push({ title:i.title, catId:r ? r.id : i.catId, catName:c ? c.name_ar : '', price:i.price, t:o.paidAt || o.createdAt, source:o.source, store:o.storeId, art:i.art, productId:i.productId });
  }));
  let list = out;
  if (cat) list = list.filter(x => x.catId === cat);
  if (source) list = list.filter(x => x.source === source);
  if (q){ const n = normAr(q); list = list.filter(x => normAr(x.title).includes(n)); }
  return list.sort((a, b) => b.t - a.t);
}

/* ---------- my collection ---------- */
const Collection = {
  mine(){ const u = me(); return u ? db.collection.filter(c => c.userId === u.id).sort((a, b) => b.t - a.t) : []; },
  save(data){ const u = requireLogin(); if (!data.title || data.title.trim().length < 3) fail('اكتب اسم القطعة.');
    return tx(d => { let c = data.id ? d.collection.find(x => x.id === data.id && x.userId === u.id) : null; if (!c){ c = { id:uid('cl'), userId:u.id, t:now(), images:[] }; d.collection.push(c); }
      Object.assign(c, { title:data.title.trim(), catId:data.catId || '', material:data.material || '', age:data.age || '', acquiredAt:data.acquiredAt ? new Date(data.acquiredAt).getTime() : c.acquiredAt || now(), acquiredPrice:+data.acquiredPrice || 0, notes:(data.notes || '').slice(0, 500), images:data.images && data.images.length ? data.images : (c.images.length ? c.images : ['art:' + ((getCat(data.catId) || {}).icon || 'vase') + ':' + (d.collection.length % 6)]) }); return c; }); },
  fromOrder(orderId){ const u = requireLogin();
    return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o || o.status !== 'delivered') fail('الإضافة متاحة للطلبات المسلّمة.');
      let n = 0; o.items.forEach(i => { if (d.collection.some(c => c.userId === u.id && c.orderId === o.id && c.productId === i.productId)) return; const p = d.products.find(x => x.id === i.productId) || {};
        d.collection.push({ id:uid('cl'), userId:u.id, title:i.title, catId:i.catId, material:p.material || '', age:p.age || '', acquiredAt:o.deliveredAt || o.createdAt, acquiredPrice:i.price, notes:'من طلب ' + o.id, images:[i.art], productId:i.productId, orderId:o.id, t:now() }); n++; });
      if (!n) fail('القطع موجودة في مجموعتك بالفعل.'); return n; }); },
  remove(id){ const u = requireLogin(); return tx(d => { d.collection = d.collection.filter(c => !(c.id === id && c.userId === u.id)); }); },
  estimate(c){ const g = c.catId ? AI.priceGuide(c.catId) : null; return g; }
};

/* ---------- trust badges ---------- */
function storeTrust(storeId){
  const s = getStore(storeId); const os = db.orders.filter(o => o.storeId === storeId); const del = os.filter(o => o.status === 'delivered').length; const r = storeRating(storeId);
  const issues = os.length ? os.filter(o => ['returned','disputed'].includes(o.status)).length / os.length * 100 : 0; const st = db.settings;
  if (s.kyc !== 'verified') return { lvl:'new', label:'متجر جديد', cls:'' };
  if (del >= st.trustGoldOrders && r.avg >= st.trustGoldRating && issues <= st.trustMaxIssueRate) return { lvl:'gold', label:'تاجر ذهبي', cls:'gold' };
  if (del >= st.trustSilverOrders && issues <= st.trustMaxIssueRate * 1.5) return { lvl:'silver', label:'تاجر فضي', cls:'info' };
  return { lvl:'bronze', label:'تاجر برونزي', cls:'' };
}
function buyerTrust(userId){
  const u = getUser(userId); if (!u) return { lvl:'new', label:'', cls:'' };
  if (u.biddingBanned || (u.strikes || 0) >= 1 || (u.noShows || 0) >= 2) return { lvl:'watch', label:'تحت المتابعة', cls:'bad' };
  const paid = db.orders.filter(o => o.buyerId === userId && o.payment.status === 'paid').length;
  if (u.bidderVerified && paid >= 3) return { lvl:'trusted', label:'مشترٍ موثوق', cls:'ok' };
  return { lvl:'new', label:'مشترٍ جديد', cls:'' };
}

/* ---------- support tickets ---------- */
const TICKET_CATS = { order:'طلب أو شحن', payment:'دفع أو استرداد', auction:'المزادات', account:'الحساب والتوثيق', seller:'المتاجر والاشتراكات', other:'أخرى' };
const Tickets = {
  mine(){ const u = me(); return u ? db.tickets.filter(t => t.userId === u.id).sort((a, b) => b.t - a.t) : []; },
  open({ subject, category, text, priority }){ const u = requireLogin(); if (!subject || subject.trim().length < 5) fail('اكتب عنوانًا واضحًا للمشكلة.'); if (!text || text.trim().length < 10) fail('اشرح المشكلة بتفصيل أكثر.');
    return tx(d => { const t = { id:'ST-' + (++d.seq.ticket2), userId:u.id, subject:subject.trim(), category:TICKET_CATS[category] ? category : 'other', priority:priority === 'high' ? 'high' : 'normal', status:'open', assignedTo:null, t:now(), messages:[{ by:u.id, text:text.trim(), t:now() }] }; d.tickets.push(t); audit(d, 'ticket_open', 'ticket', t.id, t.subject); return t; }); },
  reply(id, text){ const u = requireLogin(); if (!text || !text.trim()) fail('اكتب الرد.');
    return tx(d => { const t = d.tickets.find(x => x.id === id); if (!t) fail('غير موجودة.'); const staff = can('disputes.manage'); if (t.userId !== u.id && !staff) fail('غير مسموح.');
      t.messages.push({ by:u.id, text:text.trim(), t:now() });
      if (staff && t.userId !== u.id){ t.status = 'pending'; t.assignedTo = t.assignedTo || u.id; notify(d, t.userId, 'رد فريق الدعم على تذكرتك ' + t.id, '#/support/' + t.id); } else t.status = 'open'; }); },
  resolve(id){ requirePerm('disputes.manage'); return tx(d => { const t = d.tickets.find(x => x.id === id); t.status = 'resolved'; notify(d, t.userId, 'تم إغلاق تذكرتك ' + t.id + ' كمحلولة', '#/support/' + t.id); audit(d, 'ticket_resolve', 'ticket', id, ''); }); },
  reopen(id){ const u = requireLogin(); return tx(d => { const t = d.tickets.find(x => x.id === id && x.userId === u.id); if (!t) fail('غير موجودة.'); t.status = 'open'; }); }
};

/* ---------- paid banners ---------- */
const Banners = {
  fee(slot, days){ return days * (slot === 'home_top' ? db.settings.bannerHomeDayFee : db.settings.bannerCatDayFee); },
  live(slot, catId){ const t = now(); return db.banners.filter(b => b.status === 'active' && b.slot === slot && (slot !== 'category' || b.catId === catId) && t >= b.startsAt && t <= b.endsAt); },
  book({ slot, catId, productId, title, subtitle, days, startsAt }){
    requirePerm('seller.products'); const st = myStore(); days = parseInt(days);
    if (!['home_top','category'].includes(slot)) fail('اختر مكان الإعلان.'); if (slot === 'category' && !catId) fail('اختر القسم.');
    if (!(days >= 1 && days <= db.settings.bannerMaxDays)) fail('المدة من يوم إلى ' + db.settings.bannerMaxDays + ' يومًا.');
    if (!title || title.trim().length < 8) fail('اكتب عنوانًا جذابًا للإعلان (8 أحرف على الأقل).');
    const s0 = startsAt ? new Date(startsAt).getTime() : now(); if (s0 < now() - DAY) fail('تاريخ البداية في الماضي.');
    return tx(d => { const p = d.products.find(x => x.id === productId && x.storeId === st.id && isPublicIn(d, x)); if (!p) fail('اختر قطعة منشورة من متجرك.');
      const fee = Banners.fee(slot, days); const b = { id:uid('bn'), storeId:st.id, slot, catId:slot === 'category' ? catId : '', productId, title:title.trim().slice(0, 90), subtitle:(subtitle || '').trim().slice(0, 80), startsAt:s0, endsAt:s0 + days * DAY, days, fee, status:'pending', clicks:0, t:now() };
      d.banners.push(b); ledger(d, 'banner', st.id, null, fee, 'حجز بانر ' + (slot === 'home_top' ? 'الرئيسية' : 'قسم') + ' ' + days + ' يوم'); audit(d, 'banner_book', 'banner', b.id, fee); return b; });
  },
  review(id, ok, reason){ requirePerm('products.moderate'); if (!ok && !reason) fail('اكتب سبب الرفض.');
    return tx(d => { const b = d.banners.find(x => x.id === id); if (!b || b.status !== 'pending') fail('غير متاح.'); b.status = ok ? 'active' : 'rejected'; b.reason = reason || '';
      if (!ok) ledger(d, 'refund', b.storeId, null, -b.fee, 'رد رسوم بانر مرفوض');
      notifyStore(d, b.storeId, ok ? 'تمت الموافقة على إعلانك «' + b.title + '»' : 'رُفض إعلانك ورُدت الرسوم: ' + reason, '#/seller/banners'); audit(d, 'banner_' + (ok ? 'approve' : 'reject'), 'banner', id, reason || ''); }); },
  click(id){ try { tx(d => { const b = d.banners.find(x => x.id === id); if (b) b.clicks++; }); } catch(e){} }
};

/* ---------- journal ---------- */
const Journal = {
  published(){ return db.articles.filter(a => a.status === 'published').sort((a, b) => b.t - a.t); },
  save(data){ requirePerm('content.edit'); if (!data.title || data.title.length < 8) fail('العنوان قصير.'); const body = String(data.body || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean); if (!body.length) fail('اكتب نص المقال.');
    return tx(d => { let a = data.id ? d.articles.find(x => x.id === data.id) : null; if (!a){ a = { id:uid('ar'), t:now(), views:0, author:me().name }; d.articles.push(a); }
      Object.assign(a, { title:data.title.trim(), excerpt:(data.excerpt || body[0]).slice(0, 220), catId:data.catId || '', cover:a.cover || 'art:' + ((getCat(data.catId) || {}).icon || 'vase') + ':' + (d.articles.length % 6), body, status:data.status === 'published' ? 'published' : 'draft' });
      audit(d, 'article_save', 'article', a.id, a.title + ' — ' + a.status); return a; }); },
  view(id){ try { tx(d => { const a = d.articles.find(x => x.id === id); if (a) a.views++; }); } catch(e){} }
};

/* ---------- seller monthly report ---------- */
function sellerMonthly(storeId, ym){
  const [y, m] = ym.split('-').map(Number); const from = new Date(y, m - 1, 1).getTime(); const to = new Date(y, m, 1).getTime() - 1;
  const os = db.orders.filter(o => o.storeId === storeId && o.createdAt >= from && o.createdAt <= to); const paid = os.filter(o => o.payment.status === 'paid');
  const prods = db.products.filter(p => p.storeId === storeId && !p.deleted).sort((a, b) => b.views - a.views).slice(0, 5);
  return { from, to, orders:os.length, paid:paid.length, gmv:sum(paid, o => o.total), net:sum(paid, o => o.sellerNet), commission:sum(paid, o => o.commission), discounts:sum(paid, o => o.discount || 0),
    returns:os.filter(o => ['returned','return_requested'].includes(o.status)).length, disputes:db.disputes.filter(x => x.storeId === storeId && x.t >= from && x.t <= to).length,
    payouts:db.payouts.filter(p => p.storeId === storeId && p.t >= from && p.t <= to), offers:db.offers.filter(o => o.storeId === storeId && o.t >= from && o.t <= to), viewings:db.viewings.filter(v => v.storeId === storeId && v.t >= from && v.t <= to),
    reviews:db.reviews.filter(r => r.type === 'store' && r.targetId === storeId && r.t >= from && r.t <= to), topViewed:prods, auctions:db.auctions.filter(a => a.storeId === storeId && a.endAt >= from && a.endAt <= to),
    ledger:db.ledger.filter(l => l.storeId === storeId && l.t >= from && l.t <= to && ['subscription','featured','banner'].includes(l.type)) };
}

/* ---------- v4 background tick ---------- */
const V4 = {
  tick(){
    const t = now(); const rm = db.settings.reminderMinutes * MIN;
    const needInv = db.orders.some(o => o.payment.status === 'paid' && !o.invoiceNo);
    const needWatch = db.watchlist.some(w => { const a = getAuction(w.auctionId); if (!a) return false; return (w.remindStart && !w.sentStart && a.status === 'scheduled' && a.startAt - t <= rm) || (w.remindEnd && !w.sentEnd && a.status === 'live' && a.endAt - t <= rm) || (a.status === 'live' && a.currentPrice !== w.lastPrice && t - w.lastNotified > db.settings.watchNotifyMinutes * MIN); });
    const needDep = db.deposits.some(dp => { const a = getAuction(dp.auctionId); if (!a) return false; if (dp.status === 'held' && !['live','scheduled'].includes(a.status)) return true; if (dp.status === 'applied'){ const o = db.orders.find(x => x.id === dp.orderId); return o && o.status === 'unpaid'; } return false; });
    const needBn = db.banners.some(b => b.status === 'active' && b.endsAt < t);
    if (!needInv && !needWatch && !needDep && !needBn) return;
    try { tx(d => {
      d.orders.filter(o => o.payment.status === 'paid' && !o.invoiceNo).sort((a, b) => (a.paidAt || a.createdAt) - (b.paidAt || b.createdAt)).forEach(o => { o.invoiceNo = 'INV-' + new Date(o.paidAt || o.createdAt).getFullYear() + '-' + String(++d.seq.invoice).padStart(5, '0'); });
      d.watchlist.forEach(w => { const a = d.auctions.find(x => x.id === w.auctionId); if (!a) return; const ttl = productTitle(d, a);
        if (w.remindStart && !w.sentStart && a.status === 'scheduled' && a.startAt - t <= rm){ w.sentStart = true; notify(d, w.userId, 'تذكير: مزاد «' + ttl + '» يبدأ خلال ' + d.settings.reminderMinutes + ' دقائق', '#/a/' + a.id); }
        if (w.remindEnd && !w.sentEnd && a.status === 'live' && a.endAt - t <= rm){ w.sentEnd = true; notify(d, w.userId, 'تذكير: مزاد «' + ttl + '» ينتهي خلال ' + d.settings.reminderMinutes + ' دقائق — السعر الحالي ' + a.currentPrice + ' ج.م', '#/a/' + a.id); }
        if (a.status === 'live' && a.currentPrice !== w.lastPrice && t - w.lastNotified > d.settings.watchNotifyMinutes * MIN){ if (w.lastPrice && a.leaderId !== w.userId) notify(d, w.userId, 'تحرّك السعر في «' + ttl + '» إلى ' + a.currentPrice + ' ج.م', '#/a/' + a.id); w.lastPrice = a.currentPrice; w.lastNotified = t; } });
      d.deposits.forEach(dp => { const a = d.auctions.find(x => x.id === dp.auctionId); if (!a) return;
        if (dp.status === 'held' && !['live','scheduled'].includes(a.status)){
          if (a.status === 'ended' && a.winnerId === dp.userId && a.orderId){ dp.status = 'applied'; dp.orderId = a.orderId; const o = d.orders.find(x => x.id === a.orderId); if (o) o.depositCredit = dp.amount; }
          else { dp.status = 'released'; ledger(d, 'deposit_out', null, null, -dp.amount, 'إعادة تأمين مزايدة'); notify(d, dp.userId, 'أُعيد تأمين المزايدة ' + dp.amount + ' ج.م على «' + productTitle(d, a) + '»', '#/a/' + a.id); } }
        else if (dp.status === 'applied'){ const o = d.orders.find(x => x.id === dp.orderId); if (o && o.status === 'unpaid'){ dp.status = 'forfeited'; ledger(d, 'deposit_forfeit', a.storeId, o.id, dp.amount, 'مصادرة تأمين لعدم السداد — تعويض للتاجر'); notify(d, dp.userId, 'صودر تأمين المزايدة لعدم سداد قيمة الفوز في المهلة.', '#/order/' + o.id); } } });
      d.banners.forEach(b => { if (b.status === 'active' && b.endsAt < t) b.status = 'expired'; });
    }); } catch(e){}
  }
};

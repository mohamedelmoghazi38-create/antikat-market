/* =====================================================================
   ANTIKAT MARKET — trust & story features (نسخة 19)
   1 pinned photo questions · 2 written agreements · 3 voice notes
   4 fair-price range · 5 scam warnings · 6 stories in the owner's voice
   8 viewing day · 9 daily price guess.
   Business rules only; screens live in ui-trust-features.js.
   ===================================================================== */
const _migrateV8 = migrate;
migrate = function(d){ let ch = _migrateV8(d); if (!Array.isArray(d.agreements)){ d.agreements = []; ch = true; } return ch; };

/* ---------- shared chat helpers ---------- */
function chatThread(d, id, u){ const t = d.threads.find(x => x.id === id); if (!t || !Chat.canAccess(t, u)) fail('غير مسموح.'); return t; }
/** Hide contact details before purchase and count off-platform attempts (same rule as text messages). */
function maskInThread(d, t, u, text){
  const bought = threadBought(d, t); let m = { text, masked:false };
  if (d.settings.chatMasking && !bought) m = maskContact(text);
  if (m.masked && !bought){ const x = d.users.find(y => y.id === u.id); x.leakAttempts = (x.leakAttempts || 0) + 1; if (x.leakAttempts >= d.settings.leakAttemptsToReport) addReport(d, 'user', u.id, 'محاولات متكررة لمشاركة بيانات تواصل خارج المنصة (' + x.leakAttempts + ')'); }
  return m;
}

/* ---------- 5) scam warnings ---------- */
const SCAM_WORDS = ['فودافون كاش', 'اتصالات كاش', 'اورنج كاش', 'وي باي', 'انستاباي', 'انستا باي', 'instapay', 'vodafone cash', 'عربون', 'حول الفلوس', 'حوللي', 'حولي الفلوس', 'ابعت الفلوس', 'ابعتلي الفلوس', 'ادفع بره', 'ادفع برا', 'الدفع بره', 'بره المنصه', 'برا المنصه', 'خارج المنصه', 'تحويل بنكي', 'رقم الحساب', 'ويسترن', 'western union', 'رقم المحفظه', 'كود التحقق', 'رمز التحقق', 'ابعتلي الكود', 'لينك دفع', 'رابط دفع', 'ادفع مقدم', 'دفع مقدم'];
function scamHit(text){ const n = normAr(text || ''); return !!n && SCAM_WORDS.some(w => n.includes(normAr(w))); }
const _chatSendBase = Chat.send.bind(Chat);
Chat.send = function(id, raw){
  const r = _chatSendBase(id, raw);
  if (scamHit(raw)){ const u = me(); try { tx(d => { const t = d.threads.find(x => x.id === id); const m = t && t.messages[t.messages.length - 1]; if (m && m.by === u.id) m.scam = true; addReport(d, 'user', u.id, 'طلب دفع أو عربون خارج المنصة في محادثة'); }); } catch(e){} }
  return r;
};

/* ---------- 1) question pinned on a spot of a product photo ---------- */
Chat.sendPin = function(id, { img, x, y, text }){
  const u = requireLogin(); text = String(text || '').trim();
  if (!text) fail('اكتب سؤالك عن التفصيلة.'); if (text.length > 500) fail('السؤال طويل (الحد 500 حرف).');
  x = +x; y = +y; if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) fail('اختار مكان على الصورة.');
  return tx(d => { const t = chatThread(d, id, u); const p = d.products.find(z => z.id === t.productId); if (!p || !(p.images || []).includes(img)) fail('الصورة مش من صور القطعة.');
    const m = maskInThread(d, t, u, text); pushThreadMsg(d, t, u, { id:uid('mg'), kind:'pin', img, x:round2(x), y:round2(y), text:m.text, masked:m.masked }); return true; });
};
/** Reply that quotes an earlier message (used to answer a pinned question on the same spot). */
Chat.reply = function(id, raw, replyTo){
  const r = Chat.send(id, raw); const u = me();
  try { tx(d => { const t = d.threads.find(x => x.id === id); const m = t && t.messages[t.messages.length - 1]; if (m && m.by === u.id && t.messages.some(z => z.id === replyTo)) m.replyTo = replyTo; }); } catch(e){}
  return r;
};

/* ---------- 3) voice notes (reviewed before delivery, like photos) ---------- */
Chat.sendVoice = function(id, ref, dur){
  const u = requireLogin(); if (!IMG.isRef(ref)) fail('التسجيل مش موجود.');
  dur = Math.round(+dur || 0); if (dur < 1) fail('التسجيل قصير جدًا.'); if (dur > 61) fail('أقصى مدة للرسالة الصوتية دقيقة.');
  return tx(d => {
    const t = chatThread(d, id, u);
    const today = d.threads.reduce((n, x) => n + x.messages.filter(m => m.kind === 'voice' && m.by === u.id && now() - (m.sentAt || m.t) < DAY).length, 0);
    if (today >= d.settings.chatImagesPerDay) fail('وصلت للحد اليومي للرسايل الصوتية (' + d.settings.chatImagesPerDay + ').');
    const bought = threadBought(d, t); const needReview = d.settings.chatImageReview && (!bought || d.settings.chatImageReviewAfterPurchase);
    const sender = d.users.find(x => x.id === u.id);
    const m = { id:uid('mg'), by:u.id, t:now(), sentAt:now(), kind:'voice', img:ref, dur, text:'', review:needReview ? 'pending' : 'approved', priority:((sender.leakAttempts || 0) > 0 || !bought) ? 'high' : 'normal' };
    t.messages.push(m); if (t.buyerId === u.id) t.readBuyer = now(); else t.readSeller = now();
    if (needReview) audit(d, 'chat_voice_submit', 'thread', t.id, m.id); else deliverNotify(d, t, u.id, 'voice');
    return { pending:needReview };
  });
};

/* ---------- 4) fair-price range from real sales ---------- */
/** Typical range for pieces like this one: sold prices in the same category within a sensible band of the listed price. */
function fairRange(p){
  const root = rootCat(p.catId); const ref = p.price || priceNow(p);
  const prices = soldArchive({ cat:root ? root.id : '' }).map(x => x.price).filter(v => v >= ref * 0.35 && v <= ref * 2.5).sort((a, b) => a - b);
  if (prices.length < 5){ const g = AI.priceGuide(p.catId); return g ? { low:g.low, high:g.high, median:g.median, n:g.n, basis:'guide', ref } : null; }
  const q = k => prices[Math.min(prices.length - 1, Math.floor(k * (prices.length - 1)))];
  return { low:q(.25), high:q(.75), median:q(.5), n:prices.length, basis:'sold', ref };
}
/** Plain verdict for an offered amount: below minimum / low / typical / high. */
function fairVerdict(p, amount){
  const r = fairRange(p); const min = Offers.minFor(p); amount = +amount || 0;
  let cls = '', key = '';
  if (amount && amount < min){ cls = 'bad'; key = 'below_min'; }
  else if (r && amount < r.low){ cls = 'warn'; key = 'low'; }
  else if (r && amount <= r.high){ cls = 'ok'; key = 'fair'; }
  else if (r){ cls = 'info'; key = 'high'; }
  return { r, min, cls, key, pct:p.price ? Math.round((1 - amount / p.price) * 100) : 0 };
}

/* ---------- 2) written agreement from the chat ---------- */
const AGR_STATUS = { proposed:['بانتظار موافقة الطرف التاني','warn'], agreed:['متفق عليه — اشتري قبل انتهاء المهلة','ok'], used:['اتنفّذ في طلب','info'], cancelled:['اتلغى',''], expired:['انتهت صلاحيته',''] };
const Agreements = {
  get(id){ return (db.agreements || []).find(a => a.id === id); },
  forThread(tid){ return (db.agreements || []).filter(a => a.threadId === tid); },
  propose(tid, f){
    const u = requireLogin(); const price = Math.round(+f.price);
    return tx(d => {
      const t = chatThread(d, tid, u); const side = t.buyerId === u.id ? 'buyer' : (u.storeId === t.storeId ? 'seller' : null);
      if (!side) fail('الاتفاق بين المشتري والتاجر بس.');
      const p = d.products.find(x => x.id === t.productId); if (!p || !isPublicIn(d, p) || p.saleType !== 'fixed' || p.stock < 1) fail('القطعة مش متاحة لاتفاق دلوقتي.');
      if (!(price > 0)) fail('اكتب السعر المتفق عليه.'); if (price > p.price) fail('السعر المتفق عليه مايزيدش عن السعر المعلن.');
      const cmin = p.consignmentId ? ((d.consignments || []).find(c => c.id === p.consignmentId) || {}).agreedMinPrice || 0 : 0;
      if (price < cmin) fail('القطعة أمانة، ومينفعش تتباع بأقل من الحد المتفق عليه مع المالك (' + cmin + ' ج.م).');
      if (!['ship', 'pickup'].includes(f.delivery)) fail('اختار طريقة الاستلام.');
      if (!['standard', 'as_is'].includes(f.returns)) fail('اختار شروط الإرجاع.');
      const clean = s => maskInThread(d, t, u, String(s || '').trim().slice(0, 600)).text;
      d.agreements.filter(a => a.threadId === t.id && a.status === 'proposed').forEach(a => { a.status = 'cancelled'; a.cancelledBy = u.id; });
      const a = { id:uid('ag'), threadId:t.id, productId:p.id, storeId:t.storeId, buyerId:t.buyerId, price, delivery:f.delivery, payer:f.delivery === 'ship' ? (f.payer === 'seller' ? 'seller' : 'buyer') : null,
        defects:clean(f.defects), returns:f.returns, notes:clean(f.notes), by:u.id, side, status:'proposed', accepted:{ [side]:now() }, t:now(), expiresAt:now() + d.settings.offerHours * HOUR, payBy:null };
      d.agreements.push(a);
      pushThreadMsg(d, t, u, { id:uid('mg'), kind:'agreement', ref:a.id, text:'' });
      audit(d, 'agreement_propose', 'agreement', a.id, p.title_ar + ' — ' + price);
      return a;
    });
  },
  accept(id){
    const u = requireLogin();
    return tx(d => {
      const a = d.agreements.find(x => x.id === id); if (!a) fail('الاتفاق مش موجود.');
      const t = chatThread(d, a.threadId, u); const side = t.buyerId === u.id ? 'buyer' : (u.storeId === t.storeId ? 'seller' : null);
      if (!side || side === a.side) fail('الموافقة من الطرف التاني بس.');
      if (a.status !== 'proposed' || now() > a.expiresAt) fail('الاتفاق ده مش مستني موافقة.');
      a.accepted[side] = now(); a.status = 'agreed'; a.payBy = now() + d.settings.offerPayHours * HOUR;
      const title = productTitle(d, { productId:a.productId });
      if (side === 'seller') notify(d, a.buyerId, 'التاجر وافق على الاتفاق المكتوب على «' + title + '». اشتري قبل ما المهلة تخلص.', '#/messages/' + t.id);
      else notifyStore(d, a.storeId, 'المشتري وافق على الاتفاق المكتوب على «' + title + '»', '#/messages/' + t.id);
      audit(d, 'agreement_accept', 'agreement', a.id, side);
    });
  },
  cancel(id){
    const u = requireLogin();
    return tx(d => { const a = d.agreements.find(x => x.id === id); if (!a) fail('الاتفاق مش موجود.'); chatThread(d, a.threadId, u);
      if (!['proposed', 'agreed'].includes(a.status)) fail('الاتفاق ده مينفعش يتلغى دلوقتي.');
      a.status = 'cancelled'; a.cancelledBy = u.id; d.carts[a.buyerId] = (d.carts[a.buyerId] || []).filter(i => i.agreementId !== a.id);
      audit(d, 'agreement_cancel', 'agreement', a.id, ''); });
  },
  addToCart(id){
    const u = requireLogin();
    return tx(d => { const a = d.agreements.find(x => x.id === id);
      if (!a || a.buyerId !== u.id || a.status !== 'agreed') fail('الاتفاق مش متفق عليه.'); if (now() > a.payBy) fail('مهلة الشراء بالاتفاق خلصت.');
      const p = d.products.find(x => x.id === a.productId); if (!p || !isPublicIn(d, p) || p.stock < 1) fail('القطعة لم تعد متاحة.');
      const c = d.carts[u.id] = (d.carts[u.id] || []).filter(i => i.productId !== a.productId); c.push({ productId:a.productId, qty:1, agreementId:a.id, offerPrice:a.price }); });
  }
};
/** Cart hook: 'pickup' (no shipping/packaging) or 'seller' (seller pays shipping). */
function agreementShipping(id){ if (!id) return null; const a = Agreements.get(id); if (!a) return null; return a.delivery === 'pickup' ? 'pickup' : (a.payer === 'seller' ? 'seller' : null); }
/** Checkout hook: snapshot the agreed terms onto the order (reference for disputes). */
function attachAgreement(d, o){
  o.items.forEach(i => { if (!i.agreementId) return; const a = d.agreements.find(x => x.id === i.agreementId); if (!a) return;
    a.status = 'used'; a.orderId = o.id;
    o.agreement = { id:a.id, price:a.price, delivery:a.delivery, payer:a.payer, defects:a.defects, returns:a.returns, notes:a.notes, acceptedBuyer:a.accepted.buyer, acceptedSeller:a.accepted.seller }; });
}
setInterval(() => {
  if (!db || !db.agreements) return; const t = now();
  const over = a => (a.status === 'proposed' && t > a.expiresAt) || (a.status === 'agreed' && t > a.payBy);
  if (!db.agreements.some(over)) return;
  try { tx(d => d.agreements.forEach(a => { if (over(a)){ a.status = 'expired'; d.carts[a.buyerId] = (d.carts[a.buyerId] || []).filter(i => i.agreementId !== a.id); } })); } catch(e){}
}, 5000);

/* ---------- 6) the piece's story in the owner's voice ---------- */
SellerSvc.setStoryAudio = function(pid, ref, dur){
  requirePerm('seller.products'); const st = myStore();
  if (ref && !IMG.isRef(ref)) fail('التسجيل مش موجود.');
  return tx(d => { const p = d.products.find(x => x.id === pid && x.storeId === st.id && !x.deleted); if (!p) fail('القطعة مش موجودة.');
    const old = p.storyAudio; p.storyAudio = ref || ''; p.storyAudioDur = ref ? Math.min(600, Math.round(+dur || 0)) : 0;
    if (old && old !== ref) setTimeout(() => IMG.del(old), 0);
    audit(d, 'story_audio', 'product', pid, ref ? 'تسجيل ' + p.storyAudioDur + ' ث' : 'حذف'); });
};

/* ---------- 8) viewing day: several shops in one area, one trip ---------- */
const slotHour = s => +String(s).slice(0, 2);
/** Greedy plan: shops in order of opening hour, each at its first free slot at least an hour after the previous one. */
Viewings.planDay = function(storeIds, date){
  const stores = storeIds.map(getStore).filter(Boolean).sort((a, b) => (+a.viewingFrom) - (+b.viewingFrom));
  let next = 0; return stores.map(s => { const slot = Viewings.slots(s, date).find(x => slotHour(x) >= next) || null; if (slot) next = slotHour(slot) + 1; return { store:s, slot }; });
};
Viewings.requestDay = function(date, plan, note){
  const u = requireLogin();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) fail('اختار اليوم.');
  if (!plan.length) fail('اختار قطعة واحدة على الأقل.');
  return tx(d => {
    const active = d.viewings.filter(v => v.buyerId === u.id && ['requested', 'confirmed'].includes(v.status));
    if (active.length + plan.length > d.settings.viewingMaxActive) fail('عندك ' + active.length + ' مواعيد قائمة، والحد ' + d.settings.viewingMaxActive + '. قلّل المحلات في اليوم.');
    let last = -1; const made = [];
    plan.forEach(it => {
      const st = d.stores.find(s => s.id === it.storeId); if (!st || st.status !== 'active' || !st.viewingEnabled) fail('محل في الخطة مش بيستقبل معاينات.');
      if (u.storeId === st.id) fail('مينفعش تحجز معاينة في محلك.');
      if (!/^\d{2}:00$/.test(it.slot || '')) fail('فيه محل مالوش ميعاد متاح في اليوم ده.');
      const tm = slotTime(date, it.slot), h = slotHour(it.slot);
      if (tm <= now() + HOUR) fail('المواعيد لازم تبقى بعد ساعة على الأقل من دلوقتي.');
      if (tm > now() + (d.settings.viewingDaysAhead + 1) * DAY) fail('الحجز متاح خلال ' + d.settings.viewingDaysAhead + ' يومًا بس.');
      if (!(st.viewingDays || []).includes(new Date(tm).getDay()) || h < +st.viewingFrom || h >= +st.viewingTo) fail('ميعاد «' + st.name_ar + '» برّه أيام أو ساعات المعاينة.');
      if (h <= last) fail('المواعيد لازم تبقى ورا بعض بفرق ساعة.'); last = h;
      const taken = d.viewings.filter(v => v.storeId === st.id && v.date === date && v.slot === it.slot && ['requested', 'confirmed'].includes(v.status)).length;
      if (taken >= (+st.viewingCapacity || 1)) fail('ميعاد «' + st.name_ar + '» اتحجز. حدّث الصفحة واختار تاني.');
      const pieces = (it.pieceIds || []).map(id => d.products.find(p => p.id === id)).filter(p => p && p.storeId === st.id && isPublicIn(d, p));
      if (!pieces.length) fail('اختار قطع متاحة من «' + st.name_ar + '».');
      if (d.viewings.some(v => v.buyerId === u.id && ['requested', 'confirmed'].includes(v.status) && (v.pieceIds || [v.productId]).some(id => pieces.some(p => p.id === id)))) fail('عندك ميعاد قائم لقطعة من القطع دي.');
      const v = { id:uid('vw'), productId:pieces[0].id, pieceIds:pieces.map(p => p.id), storeId:st.id, buyerId:u.id, date, slot:it.slot, status:'requested', note:String(note || '').slice(0, 200), dayPlan:true, t:now() };
      d.viewings.push(v); made.push(v);
      notifyStore(d, st.id, 'يوم معاينة: ' + pieces.length + ' قطعة يوم ' + date + ' الساعة ' + it.slot, '#/seller/viewings');
    });
    audit(d, 'viewing_day', 'viewing', made.map(v => v.id).join(','), date + ' — ' + made.length + ' محلات');
    return made;
  });
};

/* ---------- 9) guess the price of a piece that really sold ---------- */
const Guess = {
  dayKey(t = now()){ const x = new Date(t); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); },
  /** Sales before today only, in a stable order, so today's piece doesn't change during the day. */
  pool(){ const s0 = new Date(); s0.setHours(0, 0, 0, 0); return soldArchive({}).filter(x => x.price > 0 && x.art && x.t < s0.getTime()).sort((a, b) => a.t - b.t || a.price - b.price); },
  daily(){ const pool = this.pool(); return pool.length ? pool[parseInt(hashStr(this.dayKey()).slice(0, 8), 16) % pool.length] : null; },
  practice(not){ const pool = this.pool().filter(x => !not || x.t !== not.t || x.title !== not.title); return pool[Math.floor(Math.random() * pool.length)] || null; },
  range(item){ const ps = soldArchive({ cat:item.catId }).map(x => x.price).sort((a, b) => a - b); const lo = ps[0] || item.price, hi = ps[ps.length - 1] || item.price;
    const step = hi > 20000 ? 500 : hi > 5000 ? 100 : 50;
    return { min:Math.max(step, Math.floor(lo * 0.5 / step) * step), max:Math.ceil(hi * 1.5 / step) * step, step, median:ps[Math.floor(ps.length / 2)] || item.price, n:ps.length, lo, hi }; },
  score(guess, actual){ const err = Math.abs(guess - actual) / actual * 100; return { err:Math.round(err), score:Math.max(0, Math.round(100 - err)) }; },
  state(){ PREFS.guess = PREFS.guess || { days:{} }; return PREFS.guess; },
  today(){ return this.state().days[this.dayKey()] || null; },
  record(guess, item){ const s = this.state(), k = this.dayKey(); if (s.days[k]) return s.days[k]; const r = this.score(guess, item.price); s.days[k] = { guess, actual:item.price, score:r.score, err:r.err }; savePrefs(); return s.days[k]; },
  streak(){ const s = this.state(); let n = 0; for (let i = 0; i < 400; i++){ const k = this.dayKey(now() - i * DAY); if (s.days[k]) n++; else if (i === 0) continue; else break; } return n; }
};

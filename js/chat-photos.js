/* =====================================================================
   ANTIKAT MARKET — v5 rules (نسخة 11): chat upgrades — images in chat,
   seller quick replies, offers & viewings from inside the conversation,
   read receipts, typing indicator, floating chat dock.
   ===================================================================== */
const DEFAULT_QUICK = ['القطعة متاحة ويمكنك الشراء الآن.', 'السعر نهائي، والقطعة تستحقه.', 'يسعدنا معاينتك للقطعة في المحل — احجز موعدًا من هنا.', 'نرسل لك صورًا إضافية للتفاصيل حالًا.', 'الشحن مؤمّن ومغلف لحماية القطعة.', 'شكرًا لاهتمامك، تحت أمرك في أي سؤال.'];
const _migrateV4 = migrate;
migrate = function(d){
  let ch = _migrateV4(d);
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  d.stores.forEach(s => { if (!Array.isArray(s.quickReplies)){ s.quickReplies = DEFAULT_QUICK.slice(); ch = true; } });
  if (!d.v5){
    const t = d.threads.find(x => x.id === 'th_seed1');
    if (t && !t.messages.some(m => m.kind === 'image')){ t.messages.push({ by:'u_s1', kind:'image', img:'art:clock:3', text:'صورة الختم خلف الساعة', t:(t.messages.length ? t.messages[t.messages.length - 1].t : now()) + 60000 }); }
    d.v5 = true; ch = true;
  }
  return ch;
};

/* thread lookup helper */
function threadSide(t, u){ if (!t || !u) return null; if (t.buyerId === u.id) return 'buyer'; if (u.storeId && u.storeId === t.storeId) return 'seller'; return can('disputes.manage', u) ? 'staff' : null; }
function threadBought(d, t){ return d.orders.some(o => o.buyerId === t.buyerId && o.storeId === t.storeId && o.payment.status === 'paid' && !['cancelled','returned'].includes(o.status)); }
function pushThreadMsg(d, t, u, m){
  t.messages.push(Object.assign({ by:u.id, t:now() }, m));
  const title = productTitle(d, { productId:t.productId });
  if (t.buyerId === u.id){ t.readBuyer = now(); notifyStore(d, t.storeId, 'رسالة جديدة من مشترٍ بخصوص «' + title + '»', '#/messages/' + t.id); }
  else { t.readSeller = now(); notify(d, t.buyerId, 'رسالة من التاجر بخصوص «' + title + '»', '#/messages/' + t.id); }
}

/* 1) images */

/* 2) quick replies */
const QuickReplies = {
  mine(){ const st = myStore(); return st ? (st.quickReplies || DEFAULT_QUICK) : []; },
  save(list){ requirePerm('seller.orders'); const st = myStore();
    const clean = (list || []).map(x => String(x || '').trim()).filter(Boolean).map(x => x.slice(0, 200));
    if (clean.length > 12) fail('الحد 12 ردًا جاهزًا.');
    if (clean.some(x => maskContact(x).masked)) fail('الردود الجاهزة لا يجوز أن تحتوي على أرقام هواتف أو روابط تواصل خارجية.');
    return tx(d => { d.stores.find(s => s.id === st.id).quickReplies = clean; audit(d, 'quick_replies', 'store', st.id, String(clean.length)); }); }
};

/* 3) offers & viewings from inside the chat */
Chat.offer = function(id, amount, note){
  const u = requireLogin(); const t = db.threads.find(x => x.id === id); if (!t || t.buyerId !== u.id) fail('العرض يقدمه المشتري فقط.');
  const of = Offers.make(t.productId, amount, note);
  tx(d => { const th = d.threads.find(x => x.id === id); pushThreadMsg(d, th, u, { kind:'offer', ref:of.id, text:'' }); });
  return of;
};
Chat.viewing = function(id, date, slot, note){
  const u = requireLogin(); const t = db.threads.find(x => x.id === id); if (!t || t.buyerId !== u.id) fail('حجز المعاينة يطلبه المشتري فقط.');
  const v = Viewings.request(t.productId, date, slot, note);
  tx(d => { const th = d.threads.find(x => x.id === id); pushThreadMsg(d, th, u, { kind:'viewing', ref:v.id, text:'' }); });
  return v;
};
Chat.event = function(id, kind, ref){ const u = requireLogin(); return tx(d => { const t = d.threads.find(x => x.id === id); if (!t || !Chat.canAccess(t, u)) return; pushThreadMsg(d, t, u, { kind, ref, text:'' }); }); };

/* 4) read receipts */
function msgReceipt(t, m, u){ if (m.by !== u.id) return ''; const otherRead = t.buyerId === u.id ? t.readSeller : t.readBuyer; return (otherRead || 0) >= m.t ? 'read' : 'sent'; }

/* 5) typing indicator — transient, kept out of the database */
const Typing = {
  key(id){ return 'antika_typing_' + id; },
  ping(id){ const u = me(); if (!u) return; const v = JSON.stringify({ by:u.id, until:now() + db.settings.typingSeconds * 1000 });
    try { localStorage.setItem(this.key(id), v); } catch(e){}
    try { if (!Typing.bc) Typing.bc = new BroadcastChannel('antika_typing'); Typing.bc.postMessage({ id, v }); } catch(e){} },
  stop(id){ try { localStorage.removeItem(this.key(id)); } catch(e){} try { Typing.bc && Typing.bc.postMessage({ id, v:null }); } catch(e){} },
  other(id){ const u = me(); if (!u) return false; try { const x = JSON.parse(localStorage.getItem(this.key(id)) || 'null'); return !!(x && x.by !== u.id && x.until > now()); } catch(e){ return false; } }
};

/* ===================== image review before delivery (نسخة 12) ===================== */
const IMG_REVIEW_STATUS = { pending:['قيد المراجعة','warn'], approved:['تمت الموافقة','ok'], rejected:['مرفوضة','bad'] };
const IMG_REJECT_REASONS = { contact:'تحتوي على بيانات تواصل (رقم، حساب، QR، لينك)', inappropriate:'محتوى غير لائق أو مسيء', unrelated:'لا علاقة لها بالقطعة', document:'مستند شخصي أو بيانات حساسة', other:'سبب آخر' };
const _migrateV5a = migrate;
migrate = function(d){ let ch = _migrateV5a(d);
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  d.threads.forEach(t => t.messages.forEach(m => { if (m.kind === 'image'){ if (!m.id){ m.id = uid('mg'); ch = true; } if (!m.review || m.review === true || m.review === false){ m.review = 'approved'; m.reviewedAt = m.t; ch = true; } } }));
  return ch; };
/* who may see an image message */
function imgVisible(m, u, t){ if ((m.kind !== 'image' && m.kind !== 'voice') || !m.review || m.review === 'approved') return true; if (!u) return false; if (m.by === u.id) return true; return can('disputes.manage', u); }
function visibleMsgs(t, u){ return t.messages.filter(m => !((m.kind === 'image' || m.kind === 'voice') && m.review === 'rejected' && u && m.by !== u.id && !can('disputes.manage', u))); }
Chat.unread = function(){ const u = me(); if (!u) return 0; return db.threads.filter(t => { const side = t.buyerId === u.id ? 'buyer' : (u.storeId === t.storeId ? 'seller' : null); if (!side) return false; const r = side === 'buyer' ? t.readBuyer : t.readSeller; return t.messages.some(m => m.by !== u.id && m.t > (r || 0) && imgVisible(m, u, t) && m.review !== 'rejected'); }).length; };
function unreadIn(t, u){ const r = t.buyerId === u.id ? t.readBuyer : t.readSeller; return t.messages.filter(m => m.by !== u.id && m.t > (r || 0) && imgVisible(m, u, t) && m.review !== 'rejected').length; }

Chat.sendImage = function(id, dataUrl, caption){
  const u = requireLogin();
  if (!IMG.isRef(dataUrl) && !/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl || '')) fail('الملف ليس صورة.');
  if (!IMG.isRef(dataUrl) && dataUrl.length * 0.75 / 1024 > db.settings.chatImageMaxKB) fail('حجم الصورة كبير بعد الضغط. جرّب صورة أصغر.');
  return tx(d => { const t = d.threads.find(x => x.id === id); if (!t || !Chat.canAccess(t, u)) fail('غير مسموح.');
    const today = d.threads.reduce((n, x) => n + x.messages.filter(m => m.kind === 'image' && m.by === u.id && now() - (m.sentAt || m.t) < DAY).length, 0);
    if (today >= d.settings.chatImagesPerDay) fail('وصلت للحد اليومي للصور في المحادثات (' + d.settings.chatImagesPerDay + ').');
    const bought = threadBought(d, t); let cap = String(caption || '').trim().slice(0, 200); let masked = false;
    if (cap && d.settings.chatMasking && !bought){ const m = maskContact(cap); cap = m.text; masked = m.masked; }
    const needReview = d.settings.chatImageReview && (!bought || d.settings.chatImageReviewAfterPurchase);
    const sender = d.users.find(x => x.id === u.id);
    const priority = (masked || (sender.leakAttempts || 0) > 0 || !bought) ? 'high' : 'normal';
    const m = { id:uid('mg'), by:u.id, t:now(), sentAt:now(), kind:'image', img:dataUrl, text:cap, masked, review:needReview ? 'pending' : 'approved', priority };
    t.messages.push(m);
    if (t.buyerId === u.id) t.readBuyer = now(); else t.readSeller = now();
    if (needReview) audit(d, 'chat_image_submit', 'thread', t.id, m.id + (priority === 'high' ? ' (أولوية)' : ''));
    else deliverNotify(d, t, u.id);
    return { masked, pending:needReview }; });
};
function deliverNotify(d, t, byId, kind){ const title = productTitle(d, { productId:t.productId }); const voice = kind === 'voice';
  if (t.buyerId === byId) notifyStore(d, t.storeId, (voice ? 'رسالة صوتية جديدة من مشترٍ بخصوص «' : 'صورة جديدة من مشترٍ بخصوص «') + title + '»', '#/messages/' + t.id);
  else notify(d, t.buyerId, (voice ? 'رسالة صوتية من التاجر بخصوص «' : 'صورة من التاجر بخصوص «') + title + '»', '#/messages/' + t.id); }

const ChatImages = {
  all(){ const out = []; db.threads.forEach(t => t.messages.forEach(m => { if ((m.kind === 'image' || m.kind === 'voice') && m.review && m.id) out.push({ t, m }); })); return out; },
  queue(status = 'pending'){ const l = this.all().filter(x => x.m.review === status);
    return status === 'pending' ? l.sort((a, b) => (a.m.priority === 'high' ? 0 : 1) - (b.m.priority === 'high' ? 0 : 1) || a.m.sentAt - b.m.sentAt) : l.sort((a, b) => (b.m.reviewedAt || 0) - (a.m.reviewedAt || 0)); },
  pendingCount(){ return this.all().filter(x => x.m.review === 'pending').length; },
  overdue(){ const lim = db.settings.chatImageSlaMinutes * MIN; return this.all().filter(x => x.m.review === 'pending' && now() - x.m.sentAt > lim).length; },
  review(msgId, ok, reason, note){
    const u = requirePerm('disputes.manage');
    if (!ok && !IMG_REJECT_REASONS[reason]) fail('اختر سبب الرفض.');
    if (!ok && reason === 'other' && !(note || '').trim()) fail('اكتب سبب الرفض.');
    return tx(d => { let t = null, m = null; d.threads.some(th => { const x = th.messages.find(y => y.id === msgId); if (x){ t = th; m = x; return true; } return false; });
      if (!m) fail('الصورة غير موجودة.'); if (m.review !== 'pending') fail('تمت مراجعة هذه الصورة بالفعل.');
      const rid = (me() || {}).id; m.reviewedBy = rid; m.reviewedAt = now();
      if (ok){ m.review = 'approved'; m.t = now(); deliverNotify(d, t, m.by, m.kind); audit(d, 'chat_image_approve', 'thread', t.id, m.id); }
      else { m.review = 'rejected'; m.rejectReason = reason; m.rejectNote = (note || '').slice(0, 200); const oldImg = m.img; m.img = ''; setTimeout(() => IMG.del(oldImg), 0);
        notify(d, m.by, 'لم تُرسل صورتك في محادثة «' + productTitle(d, { productId:t.productId }) + '»: ' + IMG_REJECT_REASONS[reason] + (m.rejectNote ? ' — ' + m.rejectNote : ''), '#/messages/' + t.id);
        if (reason === 'contact'){ const x = d.users.find(y => y.id === m.by); x.leakAttempts = (x.leakAttempts || 0) + 1; if (x.leakAttempts >= d.settings.leakAttemptsToReport) addReport(d, 'user', x.id, 'محاولات متكررة لمشاركة بيانات تواصل خارج المنصة (' + x.leakAttempts + ')'); }
        audit(d, 'chat_image_reject', 'thread', t.id, m.id + ' — ' + reason); }
    }); }
};

/* =====================================================================
   ANTIKAT MARKET — UI v5 (نسخة 11): chat upgrades & floating dock
   ===================================================================== */
ICON.send = '<path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>';
ICON.back = '<path d="M9 6l6 6-6 6"/>';
ICON.close = '<path d="M6 6l12 12M18 6 6 18"/>';
ICON.cal = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>';
ICON.expand = '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>';

function lastPreview(m, t){ if (!m) return ''; const u = me(); if (m.kind === 'voice') return '🎤 ' + T(m.review === 'pending' ? 'رسالة صوتية قيد المراجعة' : 'رسالة صوتية'); if (m.kind === 'pin') return '📍 ' + (m.text || ''); if (m.kind === 'agreement') return '📝 ' + T('اتفاق مكتوب'); if (m.kind === 'image'){ if (m.review === 'pending') return '🛡️ ' + T(u && m.by === u.id ? 'صورتك قيد المراجعة' : 'صورة قيد المراجعة'); if (m.review === 'rejected') return '⛔ ' + T('صورة مرفوضة'); return '📷 ' + T('صورة') + (m.text ? ' — ' + m.text : ''); } if (m.kind === 'offer') return '💰 ' + T('عرض سعر'); if (m.kind === 'viewing') return '📅 ' + T('طلب معاينة'); return m.text; }
function threadList(active, mode){
  const u = me(); const list = Chat.myThreads();
  return list.map(t => { const p = db.products.find(x => x.id === t.productId) || {}; const other = t.buyerId === u.id ? L(getStore(t.storeId), 'name') : maskName((getUser(t.buyerId) || {}).name); const vis = visibleMsgs(t, u); const last = vis[vis.length - 1];
    const unread = unreadIn(t, u);
    const typing = Typing.other(t.id);
    const attrs = mode === 'dock' ? `href="javascript:void 0" data-act="dockOpen" data-id="${t.id}"` : `href="#/messages/${t.id}"`;
    return `<a ${attrs} class="th-item ${active === t.id ? 'on' : ''}"><span class="thumb">${imgHTML((p.images || [])[0])}</span><div class="th-txt"><div class="row between"><b class="small">${esc(other)}</b><span class="th-time">${last ? fmtTimeAgo(last.t) : ''}</span></div><div class="small muted ell">${esc(L(p, 'title') || '')}</div><div class="small ell ${unread ? 'th-unread' : 'muted'}" data-typing-preview="${t.id}">${typing ? `<i class="gold">${T('يكتب الآن…')}</i>` : esc(lastPreview(last) || '')}</div></div>${unread ? `<span class="th-badge">${fmtNum(unread)}</span>` : ''}</a>`; }).join('') || `<div class="muted small" style="padding:14px">${T('لا توجد محادثات بعد. اضغط «راسل التاجر» في صفحة أي قطعة.')}</div>`;
};
function fmtTimeAgo(t){ const d = now() - t; if (d < 60000) return T('الآن'); if (d < HOUR) return fmtNum(Math.floor(d / 60000)) + ' ' + T('د'); if (d < DAY) return new Date(t).toLocaleTimeString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { hour:'2-digit', minute:'2-digit' }); return fmtD(t); }

function receiptHTML(t, m, u){ if (m.kind === 'image' && m.review && m.review !== 'approved') return ''; const r = msgReceipt(t, m, u); if (!r) return ''; return r === 'read' ? `<span class="rcpt read" title="${T('اتقرت')}">✓✓</span>` : `<span class="rcpt" title="${T('اتبعتت')}">✓</span>`; }
function offerCard(t, m, u){
  const o = db.offers.find(x => x.id === m.ref); if (!o) return `<div class="muted small">${T('عرض غير متاح')}</div>`;
  const side = threadSide(t, u); let act = '';
  if (side === 'seller' && o.status === 'pending') act = `<button class="btn sm primary" data-act="ofS" data-a="accept" data-id="${o.id}">${T('قبول')}</button><button class="btn sm" data-act="ofCounter" data-id="${o.id}">${T('عرض مضاد')}</button><button class="btn sm danger" data-act="ofS" data-a="reject" data-id="${o.id}">${T('رفض')}</button>`;
  if (side === 'buyer' && o.status === 'countered') act = `<button class="btn sm primary" data-act="ofB" data-a="accept" data-id="${o.id}">${T('قبول')} ${fmtEGP(o.counterAmount)}</button><button class="btn sm danger" data-act="ofB" data-a="reject" data-id="${o.id}">${T('رفض')}</button>`;
  if (side === 'buyer' && o.status === 'pending') act = `<button class="btn sm" data-act="ofB" data-a="withdraw" data-id="${o.id}">${T('سحب العرض')}</button>`;
  if (side === 'buyer' && o.status === 'accepted') act = `<button class="btn sm primary" data-act="ofCart" data-id="${o.id}">${T('أضف للسلة بالسعر المتفق عليه')}</button>`;
  return `<div class="chat-card"><div class="cc-h">💰 ${T('عرض سعر')}</div><div class="cc-amt">${fmtEGP(o.amount)}</div>${o.counterAmount ? `<div class="small">${T('العرض المضاد')}: <b>${fmtEGP(o.counterAmount)}</b></div>` : ''}${o.history && o.history[0] && o.history[0].note ? `<div class="small muted">${esc(o.history[0].note)}</div>` : ''}<div>${pill(OFFER_STATUS, o.status)}</div>${act ? `<div class="cc-act">${act}</div>` : ''}</div>`;
}
function viewingCard(t, m, u){
  const v = db.viewings.find(x => x.id === m.ref); if (!v) return `<div class="muted small">${T('موعد غير متاح')}</div>`;
  const side = threadSide(t, u); const tm = slotTime(v.date, v.slot); let act = '';
  if (side === 'seller' && v.status === 'requested') act = `<button class="btn sm primary" data-act="vw" data-a="confirm" data-id="${v.id}">${T('تأكيد الموعد')}</button><button class="btn sm danger" data-act="vwDecline" data-id="${v.id}">${T('اعتذار')}</button>`;
  if (side === 'buyer' && ['requested','confirmed'].includes(v.status)) act = `<button class="btn sm danger" data-act="vw" data-a="cancel" data-id="${v.id}">${T('إلغاء الموعد')}</button>`;
  const st = getStore(v.storeId);
  return `<div class="chat-card"><div class="cc-h">📅 ${T('طلب معاينة في المحل')}</div><div class="cc-amt">${T(WEEKDAYS[new Date(tm).getDay()])} ${fmtD(tm)} — ${v.slot}</div><div class="small muted">${esc(LS(st, 'address') || '')}${SEP()}${esc(govName(st.gov))}</div>${v.note ? `<div class="small">${esc(v.note)}</div>` : ''}${v.reason ? `<div class="small bad">${esc(v.reason)}</div>` : ''}<div>${pill(VIEWING_STATUS, v.status)}</div>${act ? `<div class="cc-act">${act}</div>` : ''}</div>`;
}
function msgHTML(t, m, u){
  const mine = m.by === u.id; const who = mine ? 'u' : 'a';
  let body;
  if (m.kind === 'image'){
    if (m.review === 'rejected') body = `<div class="img-hold bad">⛔ ${T('لم تُرسل الصورة')}<div class="small">${esc(T(IMG_REJECT_REASONS[m.rejectReason] || ''))}${m.rejectNote ? ' — ' + esc(m.rejectNote) : ''}</div></div>`;
    else if (!imgVisible(m, u, t)) body = `<div class="img-hold">🛡️ ${T('صورة قيد المراجعة')}<div class="small">${T('تظهر هنا بعد مراجعة فريق المنصة لحماية الطرفين.')}</div></div>`;
    else body = `<button type="button" class="chat-img" data-act="chatImgView" data-src="${esc(m.img)}">${imgHTML(m.img, T('صورة'))}</button>${m.text ? `<div class="cap">${esc(m.text)}</div>` : ''}${m.review === 'pending' ? `<div class="img-flag">🛡️ ${T(m.by === u.id ? 'قيد المراجعة — لم تصل للطرف الآخر بعد' : 'قيد المراجعة')}</div>` : ''}`; }
  else if (typeof TF_KINDS !== 'undefined' && TF_KINDS[m.kind]) body = TF_KINDS[m.kind](t, m, u);
  else if (m.kind === 'offer') body = offerCard(t, m, u);
  else if (m.kind === 'viewing') body = viewingCard(t, m, u);
  else body = esc(m.text);
  if (m.replyTo && typeof replyQuote === 'function') body = replyQuote(t, m.replyTo) + body;
  const card = m.kind === 'offer' || m.kind === 'viewing' || m.kind === 'agreement';
  return `<div class="m ${who}${card ? ' card-m' : ''}${m.kind === 'image' ? ' img-m' : ''}${m.kind === 'pin' ? ' pin-m' : ''}${m.kind === 'voice' ? ' voice-m' : ''}">${body}<div class="meta">${new Date(m.t).toLocaleTimeString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { hour:'2-digit', minute:'2-digit' })}${m.masked ? ' • ' + T('تم إخفاء بيانات تواصل') : ''}${receiptHTML(t, m, u)}</div></div>${typeof scamBanner === 'function' ? scamBanner(t, m, u) : ''}`;
}
function dayLabel(t){ const a = new Date(t); a.setHours(0, 0, 0, 0); const b = new Date(); b.setHours(0, 0, 0, 0); const diff = (b - a) / DAY; return diff === 0 ? T('اليوم') : diff === 1 ? T('أمس') : fmtD(t); }
function msgsHTML(t, u){
  if (!visibleMsgs(t, u).length) return `<div class="muted small chat-empty">${T('ابدأ المحادثة بسؤالك عن القطعة.')}</div>`;
  let lastDay = ''; return visibleMsgs(t, u).map(m => { const dl = dayLabel(m.t); const sep = dl !== lastDay ? `<div class="day-sep"><span>${dl}</span></div>` : ''; lastDay = dl; return sep + msgHTML(t, m, u); }).join('');
}
function composerHTML(t, u, pre){
  const side = threadSide(t, u); const p = db.products.find(x => x.id === t.productId) || {}; const st = getStore(t.storeId);
  const quick = side === 'seller' ? `<div class="qr-row">${QuickReplies.mine().map(q => T(q)).map((q, i) => `<button type="button" class="chip" data-act="qrUse" data-i="${i}" data-pre="${pre}" title="${esc(q)}">${esc(q.length > 34 ? q.slice(0, 32) + '…' : q)}</button>`).join('')}<button type="button" class="chip ghost" data-act="qrEdit">✎ ${T('تعديل الردود')}</button></div>` : '';
  const buyerTools = side === 'buyer' ? `<div class="qr-row">${db.settings.offersEnabled && p.saleType === 'fixed' && p.acceptOffers && p.stock > 0 && isPublic(p) ? `<button type="button" class="chip" data-act="chatOffer" data-tid="${t.id}">💰 ${T('قدّم عرض سعر')}</button>` : ''}${st && st.viewingEnabled && isPublic(p) ? `<button type="button" class="chip" data-act="chatViewing" data-tid="${t.id}">📅 ${T('احجز معاينة')}</button>` : ''}</div>` : '';
  return `${quick}${buyerTools}${typeof tfComposerExtras === 'function' ? tfComposerExtras(t, u, pre) : ''}<form data-form="chatSend" data-after="chatBind" class="composer"><input type="hidden" name="id" value="${t.id}">
    <label class="iconbtn attach" title="${T('أرسل صورة')}">${ic('camera', 20)}<input type="file" accept="image/*" hidden data-change="chatImg" data-id="${t.id}"></label>
    <button type="button" class="iconbtn attach" data-act="voiceRec" data-id="${t.id}" title="${T('سجّل رسالة صوتية')}" aria-label="${T('سجّل رسالة صوتية')}">${ic('mic', 20)}</button>
    <input class="input" id="${pre}-in" name="text" maxlength="1000" autocomplete="off" placeholder="${T('اكتب رسالتك…')}" data-tid="${t.id}">
    <button class="btn primary send" aria-label="${T('إرسال')}">${ic('send', 18)}</button></form>`;
}
function threadView(t, u, pre){
  const p = db.products.find(x => x.id === t.productId) || {}; const side = threadSide(t, u);
  const other = side === 'buyer' ? L(getStore(t.storeId), 'name') : maskName((getUser(t.buyerId) || {}).name);
  return `<div class="chat-head"><a href="#/p/${p.id}" class="row" style="min-width:0"><span class="thumb">${imgHTML((p.images || [])[0])}</span><div style="min-width:0"><b class="small ell" style="display:block">${esc(other)}</b><span class="small muted ell" style="display:block">${esc(L(p, 'title') || '')} • ${fmtEGP(p.price)}</span></div></a></div>
    <div class="msgs" id="${pre}-msgs">${msgsHTML(t, u)}<div class="typing" data-typing="${t.id}" hidden><span></span><span></span><span></span> <em>${T('يكتب الآن…')}</em></div></div>
    ${composerHTML(t, u, pre)}`;
}
function messagesPage(id){
  const u = me(); const t = id ? db.threads.find(x => x.id === id) : null; if (t) guard(Chat.canAccess(t, u)); if (t) setTimeout(() => Chat.markRead(t.id), 300);
  return `<div class="msg-layout ${t ? 'has-thread' : ''}"><div class="card th-list">${threadList(id)}</div>
    ${t ? `<div class="chat">${threadView(t, u, 'th')}</div>` : `<div class="card empty">${T('اختر محادثة')}</div>`}</div>
    <p class="small muted" style="margin-top:10px">${T('لحماية الطرفين، تُخفى أرقام الهواتف والروابط والبريد الإلكتروني تلقائيًا قبل إتمام الشراء، وتُرصد محاولات التواصل خارج المنصة.')}</p>`;
};

/* ---------- actions ---------- */
FORMS.chatSend = (d, form) => { const rt = typeof REPLY_TO !== 'undefined' ? REPLY_TO[d.id] : null; const masked = rt ? Chat.reply(d.id, d.text, rt) : Chat.send(d.id, d.text); if (rt){ delete REPLY_TO[d.id]; } Typing.stop(d.id); if (masked) toast(T('تم إخفاء بيانات التواصل من رسالتك. التواصل والدفع يتمان داخل المنصة لحماية حقك.'), 'bad');
  setTimeout(() => { document.querySelectorAll('.composer input[name=text]').forEach(i => { if (i.dataset.tid === d.id){ i.value = ''; } }); const f = document.querySelector(`.composer input[data-tid="${d.id}"]`); if (f) f.focus(); scrollChats(); }, 20); };
ACT.chatImg = async el => { const f = el.files && el.files[0]; if (!f) return; try { const data = await compressImage(f, 720, 0.72); const cap = ''; if (data.length * 0.75 / 1024 > db.settings.chatImageMaxKB) throw new AppError('حجم الصورة كبير بعد الضغط. جرّب صورة أصغر.'); const ref = await IMG.put(data); let r; try { r = Chat.sendImage(el.dataset.id, ref, cap); } catch(e){ IMG.del(ref); throw e; } toast(T(r.pending ? 'أُرسلت الصورة للمراجعة، وستظهر للطرف الآخر بعد الموافقة' : 'أُرسلت الصورة'), r.pending ? '' : 'ok'); setTimeout(scrollChats, 30); } catch(e){ handleErr(e); } finally { el.value = ''; } };
ACT.chatImgView = el => modal(`<div class="img-view">${imgHTML(el.dataset.src)}</div><div class="row end" style="margin-top:10px"><button class="btn" data-act="closeModal">${T('إغلاق')}</button></div>`);
ACT.qrUse = el => { const q = T(QuickReplies.mine()[+el.dataset.i]); const i = el.closest('.chat, .dock-panel').querySelector('.composer input[name=text]'); if (i){ i.value = q; i.focus(); } };
ACT.qrEdit = () => modal(`<h3>${T('الردود الجاهزة')}</h3><p class="small muted">${T('رد في كل سطر — حتى 12 ردًا. تظهر كأزرار سريعة في كل محادثاتك.')}</p><form data-form="qrSave"><textarea class="input" name="list" rows="9">${esc(QuickReplies.mine().join('\n'))}</textarea><div class="row end" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('حفظ')}</button></div></form>`);
FORMS.qrSave = d => { QuickReplies.save(String(d.list || '').split('\n')); closeModal(); toast(T('تم حفظ الردود الجاهزة'), 'ok'); };
ACT.chatOffer = el => { const t = db.threads.find(x => x.id === el.dataset.tid); ACT.makeOffer({ dataset:{ id:t.productId } }); const f = document.querySelector('form[data-form="offer"]'); if (f){ f.dataset.form = 'chatOffer'; f.insertAdjacentHTML('afterbegin', `<input type="hidden" name="tid" value="${t.id}">`); } };
FORMS.chatOffer = d => { Chat.offer(d.tid, d.amount, d.note); closeModal(); toast(T('تم إرسال عرضك للتاجر داخل المحادثة'), 'ok'); setTimeout(scrollChats, 30); };
ACT.chatViewing = el => { const t = db.threads.find(x => x.id === el.dataset.tid); ACT.bookViewing({ dataset:{ id:t.productId } }); const f = document.querySelector('form[data-form="viewing"]'); if (f){ f.dataset.form = 'chatViewing'; f.insertAdjacentHTML('afterbegin', `<input type="hidden" name="tid" value="${t.id}">`); } };
FORMS.chatViewing = d => { Chat.viewing(d.tid, d.date, d.slot, d.note); closeModal(); toast(T('تم إرسال طلب المعاينة داخل المحادثة'), 'ok'); setTimeout(scrollChats, 30); };
function scrollChats(){ document.querySelectorAll('.msgs').forEach(b => { b.scrollTop = b.scrollHeight; }); }
AFTER.chatBind = form => { const i = form.querySelector('input[name=text]'); if (!i || i.dataset.bound) return; i.dataset.bound = '1'; let last = 0;
  i.addEventListener('input', () => { if (!i.value){ Typing.stop(i.dataset.tid); return; } if (now() - last > 1500){ last = now(); Typing.ping(i.dataset.tid); } });
  const box = form.parentElement.querySelector('.msgs'); if (box && !box.dataset.scrolled){ box.scrollTop = box.scrollHeight; box.dataset.scrolled = '1'; } };

/* ---------- typing poll ---------- */
setInterval(() => { try {
  document.querySelectorAll('[data-typing]').forEach(el => { const on = Typing.other(el.dataset.typing); if (el.hidden === on){ el.hidden = !on; if (on){ const b = el.closest('.msgs'); if (b) b.scrollTop = b.scrollHeight; } } });
  document.querySelectorAll('[data-typing-preview]').forEach(el => { const on = Typing.other(el.dataset.typingPreview); const has = !!el.querySelector('i'); if (on !== has){ const t = db.threads.find(x => x.id === el.dataset.typingPreview); el.innerHTML = on ? `<i class="gold">${T('يكتب الآن…')}</i>` : esc(lastPreview(t && visibleMsgs(t, me()).slice(-1)[0]) || ''); } });
} catch(e){} }, 700);

/* ---------- floating chat dock ---------- */
const DOCK = (() => { try { return JSON.parse(sessionStorage.getItem('antika_dock') || '{}'); } catch(e){ return {}; } })();
function saveDock(){ try { sessionStorage.setItem('antika_dock', JSON.stringify(DOCK)); } catch(e){} }
let __dockHTML = ''; let __dockAnim = false;
function renderDock(){
  let host = document.getElementById('chat-dock'); if (!host){ host = document.createElement('div'); host.id = 'chat-dock'; document.body.appendChild(host); }
  const u = me(); const path = CURRENT.path || '';
  const hide = !u || /^\/(messages|seller\/messages|login|register|invoice|waybill)/.test(path) || /^\/admin/.test(path) && !Chat.myThreads().length;
  let html = '';
  if (!hide){
    const n = Chat.unread();
    if (!DOCK.open) html = `<button class="dock-fab" data-act="dockToggle" aria-label="${T('المحادثات')}">${ic('chat', 24)}${n ? `<span class="dock-badge">${fmtNum(n)}</span>` : ''}</button>`;
    else { const t = DOCK.tid ? db.threads.find(x => x.id === DOCK.tid && Chat.canAccess(x, u)) : null;
      if (t && unreadIn(t, u)) setTimeout(() => Chat.markRead(t.id), 400);
      html = `<div class="dock-panel${__dockAnim ? ' anim' : ''}" role="dialog" aria-label="${T('المحادثات')}"><div class="dock-top">${t ? `<button class="iconbtn" data-act="dockBack" aria-label="${T('رجوع')}">${ic('back', 18)}</button>` : ''}<b>${T('المحادثات')}</b>${n ? `<span class="pill gold">${fmtNum(n)}</span>` : ''}<span style="flex:1"></span><a class="iconbtn" href="#/messages${t ? '/' + t.id : ''}" data-act="dockFull" aria-label="${T('فتح في صفحة كاملة')}">${ic('expand', 16)}</a><button class="iconbtn" data-act="dockToggle" aria-label="${T('إغلاق')}">${ic('close', 18)}</button></div>
        ${t ? `<div class="chat dock-chat">${threadView(t, u, 'dock')}</div>` : `<div class="dock-list">${threadList(null, 'dock')}</div>`}</div>`; }
  }
  if (html === __dockHTML) return; __dockHTML = html;
  const ae = document.activeElement; const keep = ae && host.contains(ae) && ae.id ? { id:ae.id, v:ae.value, s:ae.selectionStart } : null;
  const box = host.querySelector('.msgs'); const atBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 40; const st = box ? box.scrollTop : 0;
  host.innerHTML = html; __dockAnim = false;
  if (keep){ const el = document.getElementById(keep.id); if (el){ el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch(e){} } }
  host.querySelectorAll('[data-after]').forEach(el => { const f = AFTER[el.dataset.after]; if (f) run(() => f(el)); });
  const nb = host.querySelector('.msgs'); if (nb) nb.scrollTop = atBottom ? nb.scrollHeight : st;
}
ACT.dockToggle = () => { DOCK.open = !DOCK.open; __dockAnim = DOCK.open; saveDock(); renderDock(); };
ACT.dockOpen = el => { DOCK.tid = el.dataset.id; saveDock(); renderDock(); setTimeout(() => { const i = document.getElementById('dock-in'); if (i) i.focus(); }, 30); };
ACT.dockBack = () => { DOCK.tid = null; saveDock(); renderDock(); };
ACT.dockFull = el => { DOCK.open = false; saveDock(); location.hash = el.getAttribute('href'); };
ACT.askSeller = el => { needLoginAct(); const id = Chat.open(el.dataset.id); if (window.innerWidth >= 760){ DOCK.open = true; DOCK.tid = id; saveDock(); renderDock(); setTimeout(() => { const i = document.getElementById('dock-in'); if (i) i.focus(); }, 30); } else location.hash = '#/messages/' + id; };
const _renderV4 = render;
render = function(){ _renderV4(); try { renderDock(); } catch(e){ console.error(e); } };

/* ---------- admin: chat image review ---------- */
function waitedLabel(ms){ const m = Math.floor(ms / 60000); return m < 60 ? fmtNum(m) + ' ' + T('دقيقة') : fmtNum(Math.floor(m / 60)) + ' ' + T('ساعة'); }
route('/admin/chat-images', (_, q) => { adminGuard('disputes.manage'); const tab = q.tab || 'pending'; const list = ChatImages.queue(tab); const sla = db.settings.chatImageSlaMinutes * MIN;
  const cards = list.map(({ t, m }) => { const p = db.products.find(x => x.id === t.productId) || {}; const sender = getUser(m.by) || {}; const fromSeller = m.by !== t.buyerId; const waited = now() - m.sentAt;
    return `<div class="card ir-card ${m.priority === 'high' && tab === 'pending' ? 'hi' : ''}">
      ${m.kind === 'voice' ? `<div class="ir-img ir-voice">${m.img ? `🎤 <audio controls preload="none" data-idb="${esc(m.img)}"></audio><span class="small muted">${fmtNum(m.dur || 0)} ${T('ثانية')}</span>` : `<div class="muted small">${T('اتمسح التسجيل بعد الرفض')}</div>`}</div>` : `<button type="button" class="ir-img" data-act="chatImgView" data-src="${esc(m.img)}">${m.img ? imgHTML(m.img) : `<div class="muted small" style="padding:30px">${T('حُذفت الصورة بعد الرفض')}</div>`}</button>`}
      <div class="ir-body"><div class="row between"><b class="small">${esc(sender.name || '')}</b>${tab === 'pending' ? (m.priority === 'high' ? `<span class="pill bad">${T('أولوية')}</span>` : '') : pill(IMG_REVIEW_STATUS, m.review)}</div>
        <div class="small muted">${T(fromSeller ? 'من التاجر إلى المشتري' : 'من المشتري إلى التاجر')} • <a href="#/p/${p.id}">${esc(L(p, 'title') || '')}</a></div>
        ${m.text ? `<div class="small">«${esc(m.text)}»${m.masked ? ` <span class="pill bad">${T('أُخفي رقم من التعليق')}</span>` : ''}</div>` : ''}
        ${(sender.leakAttempts || 0) ? `<div class="small bad">${T('محاولات تواصل خارجي سابقة')}: ${fmtNum(sender.leakAttempts)}</div>` : ''}
        <div class="small ${tab === 'pending' && waited > sla ? 'bad' : 'muted'}">${tab === 'pending' ? T('في الانتظار منذ') + ' ' + waitedLabel(waited) : fmtDT(m.reviewedAt) + ' — ' + esc((getUser(m.reviewedBy) || {}).name || '')}${m.rejectReason ? ' • ' + esc(T(IMG_REJECT_REASONS[m.rejectReason])) : ''}</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${tab === 'pending' ? `<button class="btn sm primary" data-act="irOk" data-id="${m.id}">${T('موافقة وإرسال')}</button><button class="btn sm danger" data-act="irNo" data-id="${m.id}">${T('رفض')}</button>` : ''}<a class="btn sm" href="#/messages/${t.id}">${T('فتح المحادثة')}</a></div></div></div>`; }).join('');
  const counts = { pending:ChatImages.queue('pending').length, approved:ChatImages.queue('approved').length, rejected:ChatImages.queue('rejected').length };
  return portal('admin', 'admin/chat-images', `<h1>${T('مراجعة صور الرسائل')}</h1>
    <p class="small muted">${T('لا تصل أي صورة للطرف الآخر قبل موافقة المراجع. افحص الصورة كاملة: أرقام هواتف مكتوبة أو مصوّرة، أكواد QR، أسماء حسابات التواصل، شعارات محافظ الدفع، أو مستندات شخصية. هدف المراجعة')}: ${fmtNum(db.settings.chatImageSlaMinutes)} ${T('دقيقة')}.</p>
    ${ChatImages.overdue() ? `<div class="notice bad small">${T('صور تجاوزت مدة المراجعة المستهدفة')}: ${fmtNum(ChatImages.overdue())}</div>` : ''}
    <div class="tabs">${[['pending','بانتظار المراجعة'],['approved','تمت الموافقة'],['rejected','مرفوضة']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/admin/chat-images?tab=${k}">${T(l)} (${fmtNum(counts[k])})</button>`).join('')}</div>
    ${cards ? `<div class="ir-grid">${cards}</div>` : `<div class="card empty">${T(tab === 'pending' ? 'لا توجد صور بانتظار المراجعة' : 'لا توجد صور')}</div>`}`); }, { live:true });
ACT.irOk = el => { ChatImages.review(el.dataset.id, true); toast(T('تمت الموافقة وأُرسلت الصورة'), 'ok'); };
ACT.irNo = el => modal(`<h3>${T('رفض الصورة')}</h3><form data-form="irReject"><input type="hidden" name="id" value="${el.dataset.id}"><div class="field"><label class="f">${T('السبب')}</label><select class="input" name="reason">${Object.entries(IMG_REJECT_REASONS).map(([k, v]) => `<option value="${k}">${T(v)}</option>`).join('')}</select></div><div class="field"><label class="f">${T('ملاحظة للمرسل (اختياري)')}</label><input class="input" name="note" maxlength="200"></div><div class="notice small">${T('تُحذف الصورة نهائيًا بعد الرفض، ويُبلَّغ المرسل بالسبب. الرفض بسبب بيانات التواصل يُحتسب ضمن محاولات التواصل الخارجي.')}</div><div class="row end" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn danger">${T('رفض')}</button></div></form>`);
FORMS.irReject = d => { ChatImages.review(d.id, false, d.reason, d.note); closeModal(); toast(T('رُفضت الصورة'), 'ok'); };

/* =====================================================================
   v2 UI: offers, messages, viewings, store profile, monthly report
   ===================================================================== */
function offerRow(o, side){
  const p = db.products.find(x => x.id === o.productId) || {}; const b = getUser(o.buyerId) || {};
  const last = o.history[o.history.length - 1];
  let actions = '';
  if (side === 'buyer'){
    if (o.status === 'countered') actions = `<button class="btn sm primary" data-act="ofB" data-a="accept" data-id="${o.id}">${T('قبول')} ${fmtEGP(o.counterAmount)}</button> <button class="btn sm danger" data-act="ofB" data-a="reject" data-id="${o.id}">${T('رفض')}</button>`;
    else if (o.status === 'pending') actions = `<button class="btn sm" data-act="ofB" data-a="withdraw" data-id="${o.id}">${T('سحب العرض')}</button>`;
    else if (o.status === 'accepted') actions = `<button class="btn sm gold" data-act="ofCart" data-id="${o.id}">${T('اشترِ بالسعر المتفق عليه')}</button>`;
  } else if (o.status === 'pending') actions = `<button class="btn sm primary" data-act="ofS" data-a="accept" data-id="${o.id}">${T('قبول')}</button> <button class="btn sm" data-act="ofCounter" data-id="${o.id}">${T('عرض مضاد')}</button> <button class="btn sm danger" data-act="ofS" data-a="reject" data-id="${o.id}">${T('رفض')}</button>`;
  const deadline = ['pending','countered'].includes(o.status) ? `<span class="small muted">${T('ينتهي خلال')} <b data-end="${o.expiresAt}"></b></span>` : o.status === 'accepted' ? `<span class="small muted">${T('مهلة الشراء')} <b data-end="${o.payBy}"></b></span>` : '';
  return [`<span class="thumb">${imgHTML((p.images || [])[0])}</span>`, `<a href="#/p/${p.id}"><b>${esc(L(p, 'title') || '')}</b></a><div class="small muted">${T('السعر المعلن')} ${fmtEGP(p.price)}${side === 'seller' ? ' • ' + esc(maskName(b.name)) : ''}</div>`,
    `${fmtEGP(o.amount)}${o.counterAmount ? `<div class="small">${T('مضاد')}: ${fmtEGP(o.counterAmount)}</div>` : ''}${last && last.note ? `<div class="small muted">«${esc(last.note)}»</div>` : ''}`, pill(OFFER_STATUS, o.status) + '<div>' + deadline + '</div>', actions];
}
route('/offers', () => { needLogin(); const list = Offers.mine();
  return `<div class="container"><h1>${T('عروض الأسعار')}</h1><p class="muted small">${T('عند قبول التاجر لعرضك تظهر القطعة في سلتك بالسعر المتفق عليه، وتُحجز لك حتى انتهاء مهلة الشراء.')}</p>${table(['','القطعة','عرضك','الحالة',''], list.map(o => offerRow(o, 'buyer')), 'لا توجد عروض أسعار')}</div>`; }, { live:true });
ACT.makeOffer = el => { needLoginAct(); const p = getProduct(el.dataset.id); const min = Offers.minFor(p);
  modal(`<h3>${T('قدّم عرض سعر')}</h3><p class="small muted">${esc(L(p, 'title'))} — ${T('السعر المعلن')} ${fmtEGP(p.price)}. ${T('أقل عرض مقبول')} ${fmtEGP(min)}. ${T('يرد التاجر خلال')} ${fmtNum(db.settings.offerHours)} ${T('ساعة')}.</p>
  <form data-form="offer"><input type="hidden" name="pid" value="${p.id}"><div class="field"><label class="f">${T('المبلغ المعروض')}</label><input class="input" type="number" name="amount" min="${min}" max="${p.price - 1}" step="50" value="${Math.round((p.price * 0.85) / 50) * 50}" required></div>
  <div class="field"><label class="f">${T('رسالة للتاجر (اختياري)')}</label><input class="input" name="note" maxlength="200"></div><div class="notice small">${T('العرض ملزم لك إذا قبله التاجر خلال المهلة.')}</div>
  <div class="row end" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('إرسال العرض')}</button></div></form>`); };
FORMS.offer = d => { Offers.make(d.pid, d.amount, d.note); closeModal(); toast(T('تم إرسال عرضك للتاجر'), 'ok'); };
ACT.ofB = el => { const a = el.dataset.a; confirmBox(T(a === 'accept' ? 'قبول العرض المضاد؟ سيُحجز لك السعر لمدة محدودة.' : a === 'reject' ? 'رفض العرض المضاد؟' : 'سحب عرضك؟'), () => { Offers.buyerRespond(el.dataset.id, a); toast(T('تم'), 'ok'); }); };
ACT.ofCart = el => { Offers.addToCart(el.dataset.id); toast(T('أضيفت إلى السلة بالسعر المتفق عليه'), 'ok'); location.hash = '#/cart'; };
ACT.ofS = el => { const a = el.dataset.a; confirmBox(T(a === 'accept' ? 'قبول العرض؟ سيُتاح للمشتري الشراء بهذا السعر خلال المهلة.' : 'رفض العرض؟'), v => { Offers.sellerRespond(el.dataset.id, a, v); toast(T('تم'), 'ok'); }, { input: a === 'reject' ? T('السبب (اختياري)') : null, danger:a === 'reject' }); };
ACT.ofCounter = el => { const o = db.offers.find(x => x.id === el.dataset.id); const p = getProduct(o.productId);
  modal(`<h3>${T('عرض مضاد')}</h3><p class="small muted">${T('عرض المشتري')} ${fmtEGP(o.amount)} — ${T('السعر المعلن')} ${fmtEGP(p.price)}</p><form data-form="counter"><input type="hidden" name="id" value="${o.id}"><input class="input" type="number" name="amount" min="${o.amount + 50}" max="${p.price - 1}" step="50" value="${Math.round(((o.amount + p.price) / 2) / 50) * 50}"><div class="row end" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('إرسال')}</button></div></form>`); };
FORMS.counter = d => { Offers.sellerRespond(d.id, 'counter', d.amount); closeModal(); toast(T('تم إرسال العرض المضاد'), 'ok'); };
route('/seller/offers', (_, q) => { sellerGuard('seller.orders'); const tab = q.tab || 'pending'; const all = Offers.forStore(myStore().id);
  const g = { pending:o => o.status === 'pending', countered:o => o.status === 'countered', accepted:o => ['accepted','used'].includes(o.status), closed:o => ['rejected','expired','withdrawn'].includes(o.status) };
  return portal('seller', 'seller/offers', `<h1>${T('عروض الأسعار')}</h1><p class="small muted">${T('أقل عرض مسموح')} ${fmtNum(db.settings.offerMinPercent)}% ${T('من السعر. يمكنك إيقاف العروض لأي قطعة من شاشة تعديلها.')}</p>
    <div class="tabs">${[['pending','بانتظار ردك'],['countered','عروض مضادة'],['accepted','مقبولة'],['closed','مغلقة']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/seller/offers?tab=${k}">${T(l)} (${fmtNum(all.filter(g[k]).length)})</button>`).join('')}</div>
    ${table(['','القطعة','العرض','الحالة',''], all.filter(g[tab]).map(o => offerRow(o, 'seller')), 'لا توجد عروض')}`); }, { live:true });

/* ---------- messages ---------- */
route('/messages', () => { needLogin(); return `<div class="container"><h1>${T('الرسائل')}</h1>${messagesPage(null)}</div>`; }, { live:true });
route('/messages/:id', ({ id }) => { needLogin(); return `<div class="container"><h1>${T('الرسائل')}</h1>${messagesPage(id)}</div>`; }, { live:true });
route('/seller/messages', () => { sellerGuard('seller.chat'); return portal('seller', 'seller/messages', `<h1>${T('الرسائل')}</h1>${messagesPage(null)}`); }, { live:true });

/* ---------- viewings ---------- */
ACT.bookViewing = el => { needLoginAct(); const p = getProduct(el.dataset.id); const st = getStore(p.storeId); const dates = Viewings.openDates(st);
  if (!dates.length) throw new AppError('لا توجد مواعيد متاحة حاليًا لدى المتجر.');
  modal(`<h3>${T('احجز معاينة في المحل')}</h3><p class="small muted">${esc(L(p, 'title'))} — ${esc(L(st, 'name'))}${SEP()}${esc(LS(st, 'address'))}${SEP()}${esc(govName(st.gov))}</p>
  <form data-form="viewing"><input type="hidden" name="pid" value="${p.id}"><div class="grid g2"><div class="field"><label class="f">${T('اليوم')}</label><select class="input" name="date" id="vw-date" data-change="vwDate">${dates.map(ds => `<option value="${ds}">${T(WEEKDAYS[new Date(ds + 'T12:00').getDay()])} ${fmtD(new Date(ds + 'T12:00').getTime())}</option>`).join('')}</select></div>
  <div class="field"><label class="f">${T('الموعد')}</label><select class="input" name="slot" id="vw-slot">${Viewings.slots(st, dates[0]).map(s => `<option>${s}</option>`).join('')}</select></div></div>
  <div class="field"><label class="f">${T('ملاحظة للمحل (اختياري)')}</label><input class="input" name="note" maxlength="200"></div>
  <div class="notice small">${T('يؤكد التاجر الموعد وتصلك رسالة. عدم الحضور المتكرر دون إلغاء يؤثر على حسابك.')}</div>
  <div class="row end" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('طلب الموعد')}</button></div></form>`); };
ACT.vwDate = el => { const pid = el.form.pid.value; const st = getStore(getProduct(pid).storeId); document.getElementById('vw-slot').innerHTML = Viewings.slots(st, el.value).map(s => `<option>${s}</option>`).join(''); };
FORMS.viewing = d => { Viewings.request(d.pid, d.date, d.slot, d.note); closeModal(); toast(T('تم إرسال طلب المعاينة للتاجر'), 'ok'); };
function viewingRows(list, side){ return list.map(v => { const p = db.products.find(x => x.id === v.productId) || {}; const tm = slotTime(v.date, v.slot);
  let act = '';
  if (side === 'buyer' && ['requested','confirmed'].includes(v.status)) act = `<button class="btn sm danger" data-act="vw" data-a="cancel" data-id="${v.id}">${T('إلغاء الموعد')}</button>`;
  if (side === 'seller'){ if (v.status === 'requested') act = `<button class="btn sm primary" data-act="vw" data-a="confirm" data-id="${v.id}">${T('تأكيد')}</button> <button class="btn sm danger" data-act="vwDecline" data-id="${v.id}">${T('اعتذار')}</button>`;
    else if (v.status === 'confirmed' && now() >= tm) act = `<button class="btn sm" data-act="vw" data-a="done" data-id="${v.id}">${T('تمت المعاينة')}</button> <button class="btn sm danger" data-act="vw" data-a="no_show" data-id="${v.id}">${T('لم يحضر')}</button>`; }
  return [`<b>${T(WEEKDAYS[new Date(tm).getDay()])}</b> ${fmtD(tm)}<div class="small">${v.slot}</div>`, `<a href="#/p/${p.id}">${esc(L(p, 'title') || '')}</a>`, side === 'seller' ? esc((getUser(v.buyerId) || {}).name) + '<div class="small muted">' + esc((getUser(v.buyerId) || {}).phone || '') + '</div>' : esc(L(getStore(v.storeId), 'name')) + '<div class="small muted">' + esc(getStore(v.storeId).address) + '</div>', esc(v.note || v.reason || ''), pill(VIEWING_STATUS, v.status), act]; }); }
route('/viewings', () => { needLogin(); return `<div class="container"><h1>${T('مواعيد المعاينة')}</h1>${table(['الموعد','القطعة','المتجر','ملاحظة','الحالة',''], viewingRows(Viewings.mine(), 'buyer'), 'لا توجد مواعيد')}</div>`; });
route('/seller/viewings', () => { sellerGuard('seller.orders'); const st = myStore(); const list = db.viewings.filter(v => v.storeId === st.id).sort((a, b) => slotTime(a.date, a.slot) - slotTime(b.date, b.slot));
  return portal('seller', 'seller/viewings', `<h1>${T('مواعيد المعاينة')}</h1><p class="small muted">${T(st.viewingEnabled ? 'الحجز مفعل' : 'الحجز موقوف')} • ${T('أيام الاستقبال')}: ${(st.viewingDays || []).map(d => T(WEEKDAYS[d])).join(SEP())} • ${fmtNum(st.viewingFrom)}:00–${fmtNum(st.viewingTo)}:00 • <a class="gold" href="#/seller/store">${T('تعديل الإعدادات')}</a></p>
    ${table(['الموعد','القطعة','المشتري','ملاحظة','الحالة',''], viewingRows(list, 'seller'), 'لا توجد مواعيد')}`); });
ACT.vw = el => { Viewings.update(el.dataset.id, el.dataset.a); toast(T('تم'), 'ok'); };
ACT.vwDecline = el => confirmBox(T('اكتب سبب الاعتذار أو اقترح موعدًا آخر'), v => { Viewings.update(el.dataset.id, 'decline', v); }, { input:T('السبب'), danger:true });

/* ---------- store profile (public) ---------- */
route('/store/:id', ({ id }) => { const s = getStore(id); if (!s) return notFound(); const r = storeRating(s.id); const { list } = Catalog.list({ storeId:s.id });
  const rv = db.reviews.filter(x => x.type === 'store' && x.targetId === s.id && x.status === 'published').sort((a, b) => b.t - a.t).slice(0, 6);
  const pick = s.pickOfWeek ? getProduct(s.pickOfWeek) : null; const pickOk = pick && isPublic(pick);
  const sold = db.orders.filter(o => o.storeId === s.id && o.payment.status === 'paid' && ['delivered','shipped','processing','paid'].includes(o.status)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  const auctions = db.auctions.filter(a => a.storeId === s.id); const live = auctions.filter(a => a.status === 'live');
  const deliveredN = db.orders.filter(o => o.storeId === s.id && o.status === 'delivered').length;
  return `<div class="container">
  <section style="border-radius:22px;overflow:hidden;background:linear-gradient(135deg,#7A2230 0%,#24070D 85%);color:#F6EDE0;padding:34px 30px;position:relative">
    <div style="position:absolute;inset:0;opacity:.07;background-image:repeating-linear-gradient(45deg,#fff 0 1px,transparent 1px 14px)"></div>
    <div class="row" style="position:relative;align-items:flex-end"><div style="width:96px;height:96px;border-radius:24px;background:#24070D;border:2px solid var(--gold-2);display:flex;align-items:center;justify-content:center;color:var(--gold-2);font-family:var(--serif);font-size:2.6rem">${esc(L(s, 'name')[0])}</div>
      <div style="flex:1"><h1 style="margin:0;color:#fff">${esc(L(s, 'name'))} ${s.kyc === 'verified' ? `<span class="pill ok">${T('تاجر موثق')}</span>` : `<span class="pill warn">${T('قيد التوثيق')}</span>`}</h1>
        <div style="margin:4px 0" class="row">${followBtn('store', s.id, true)}${trustPill(storeTrust(s.id))}</div><div style="color:#E4D3C0">${s.sinceYear ? T('منذ') + ' ' + esc(s.sinceYear) + ' • ' : ''}${esc(govName(s.gov))} — ${esc(LS(s, 'address'))}</div>${s.specialties ? `<div class="small" style="color:var(--gold-2);margin-top:4px">${T('التخصص')}: ${esc(LS(s, 'specialties'))}</div>` : ''}</div>
      <div class="row">${[[fmtNum(r.avg) + ' ★', fmtNum(r.count) + ' ' + T('تقييم')], [fmtNum(deliveredN), T('طلب مُسلَّم')], [fmtNum(list.length), T('قطعة معروضة')], [fmtNum(auctions.length), T('مزاد')]].map(([v, l]) => `<div style="background:rgba(0,0,0,.35);border:1px solid rgba(212,176,106,.3);border-radius:12px;padding:8px 14px;text-align:center"><b style="font-family:var(--serif);font-size:1.2rem;color:var(--gold-2)">${v}</b><div class="small" style="color:#E4D3C0">${l}</div></div>`).join('')}</div></div></section>
  ${s.status !== 'active' ? `<div class="notice bad" style="margin-top:12px">${T('المتجر موقوف مؤقتًا.')}</div>` : ''}
  <div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:16px">
    <div class="card"><h2>${T('حكاية المحل')}</h2><p style="font-family:var(--serif);font-size:1.1rem;line-height:2;margin:0">${esc(L(s, 'story') || L(s, 'desc') || '—')}</p></div>
    ${pickOk ? `<a href="#/p/${pick.id}" class="card" style="display:grid;grid-template-columns:140px 1fr;gap:14px;align-items:center;border-color:var(--gold)"><div style="aspect-ratio:1;border-radius:12px;overflow:hidden">${imgHTML(pick.images[0])}</div><div><span class="pill gold">${T('قطعة الأسبوع')}</span><h3 style="margin:6px 0">${esc(L(pick, 'title'))}</h3><div class="gold" style="font-family:var(--serif);font-size:1.3rem">${fmtEGP(priceNow(pick))}</div>${pick.story_ar ? `<p class="small muted" style="margin:4px 0 0">${esc(L(pick, 'story').slice(0, 110))}…</p>` : ''}</div></a>` : `<div class="card small"><b>${T('سياسة الإرجاع')}</b><p>${esc(LS(s, 'returnPolicy') || '—')}</p><b>${T('الشحن')}</b><p>${esc(LS(s, 'shipping') || '—')}</p></div>`}
  </div>
  ${pickOk ? `<div class="grid g2" style="margin-top:12px"><div class="card small"><b>${T('سياسة الإرجاع')}</b><p style="margin:4px 0 0">${esc(LS(s, 'returnPolicy') || '—')}</p></div><div class="card small"><b>${T('الشحن والمعاينة')}</b><p style="margin:4px 0 0">${esc(LS(s, 'shipping') || '—')}${s.viewingEnabled ? ' — ' + T('المعاينة متاحة بالحجز') + ': ' + (s.viewingDays || []).map(d => T(WEEKDAYS[d])).join(SEP()) + ' ' + fmtNum(s.viewingFrom) + ':00–' + fmtNum(s.viewingTo) + ':00' : ''}</p></div></div>` : ''}
  ${live.length ? `<section class="section"><h2>${T('مزادات جارية للمحل')}</h2><div class="grid products">${live.map(a => productCard(getProduct(a.productId))).join('')}</div></section>` : ''}
  ${s.status === 'active' ? `<section class="section"><h2>${T('القطع المعروضة')}</h2>${list.length ? `<div class="grid products">${list.map(productCard).join('')}</div>` : `<div class="card empty">${T('لا توجد قطع معروضة.')}</div>`}</section>` : ''}
  ${sold.length ? `<section class="section"><h2>${T('بيعت مؤخرًا')}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${sold.map(o => `<div class="card" style="padding:0;overflow:hidden;opacity:.9"><div style="aspect-ratio:1;overflow:hidden;filter:grayscale(.35)">${imgHTML(o.items[0].art)}</div><div style="padding:8px 10px" class="small"><b>${esc(T(o.items[0].title))}</b><div class="muted">${T('بيعت')} ${fmtD(o.createdAt)}</div></div></div>`).join('')}</div></section>` : ''}
  <section class="section"><h2>${T('آراء المشترين')}</h2>${rv.map(x => `<div class="card" style="margin-bottom:8px">${stars(x.rating)} <b>${esc(maskName((getUser(x.userId) || {}).name))}</b> <span class="small muted">${fmtD(x.t)}</span><p style="margin:4px 0 0">${esc(x.text)}</p></div>`).join('') || `<div class="muted">${T('لا توجد تقييمات بعد.')}</div>`}</section></div>`; });

/* ---------- monthly printable report ---------- */
route('/admin/report', (_, q) => { adminGuard('admin.dashboard'); const d0 = new Date(); const ym = q.m || (d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0'));
  const R = monthlyReport(ym); const k = R.k; const fin = can('finance.view');
  const months = []; for (let i = 0; i < 6; i++){ const x = new Date(d0.getFullYear(), d0.getMonth() - i, 1); months.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); }
  const monthName = new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { month:'long', year:'numeric' }).format(new Date(R.from));
  const sec = (t, b) => `<section class="rp-sec"><h3>${T(t)}</h3>${b}</section>`;
  return portal('admin', 'admin/report', `<div class="row between no-print"><h1>${T('التقرير الشهري')}</h1><div class="row"><select class="input" style="width:auto" data-change="rpMonth">${months.map(m => `<option value="${m}" ${m === ym ? 'selected' : ''}>${m}</option>`).join('')}</select><button class="btn primary" data-act="print">${T('طباعة / حفظ PDF')}</button></div></div>
  <p class="small muted no-print">${T('اختر «حفظ بصيغة PDF» من نافذة الطباعة. التقرير مصمم على مقاس A4.')}</p>
  <div class="card rp" id="report">
    <div class="row between" style="border-bottom:2px solid var(--gold);padding-bottom:10px;margin-bottom:14px"><div class="row"><span class="doc-logo">${LOGO}</span><div><span class="doc-wm">${wordmarkMono('#5A1420')}</span><div class="small muted">${T('تقرير الأداء الشهري للمنصة')}</div></div></div><div style="text-align:end"><b>${esc(monthName)}</b><div class="small muted">${T('تاريخ الإصدار')}: ${fmtDT(now())}</div></div></div>
    ${sec('ملخص تنفيذي', `<div class="kpis">${kpi('GMV', fmtEGP(k.gmv))}${fin ? kpi('إيرادات المنصة', fmtEGP(k.revenue)) : ''}${kpi('عدد الطلبات', fmtNum(k.orders))}${kpi('متوسط قيمة الطلب', fmtEGP(Math.round(k.aov)))}${fin ? kpi('عمولات مباشرة', fmtEGP(k.commDirect)) + kpi('عمولات مزادات', fmtEGP(k.commAuction)) + kpi('اشتراكات', fmtEGP(k.subs)) + kpi('إعلانات مميزة', fmtEGP(k.feat)) : ''}</div>`)}
    ${sec('أداء التجار', table(['التاجر','الطلبات','GMV','العمولة'], R.byStore.map(x => [esc(L(getStore(x.k), 'name')), fmtNum(x.orders), fmtEGP(x.gmv), fmtEGP(x.commission)])))}
    <div class="grid g2">${sec('حسب التصنيف', table(['التصنيف','الطلبات','GMV'], R.byCat.map(x => [esc(T(x.k)), fmtNum(x.orders), fmtEGP(x.gmv)])))}${sec('حسب المحافظة', table(['المحافظة','الطلبات','GMV'], R.byGov.slice(0, 10).map(x => [esc(govName(x.k)), fmtNum(x.orders), fmtEGP(x.gmv)])))}</div>
    <div class="grid g2">${sec('المزادات', table(['البند','العدد'], [['مزادات انتهت خلال الشهر', R.auctions.total], ['تم البيع', R.auctions.sold], ['بلا مزايدات', R.auctions.noBids], ['لم يبلغ الاحتياطي', R.auctions.reserve], ['ملغاة', R.auctions.cancelled], ['إجمالي المزايدات', R.auctions.bids], ['حالات عدم السداد', R.auctions.unpaid]].map(([a, b]) => [T(a), fmtNum(b)])))}
      ${sec('الامتثال والمراجعة القانونية', table(['البند','العدد'], [['قطع معتمدة بعد المراجعة', R.legal.approved], ['قطع مرفوضة', R.legal.rejected], ['طلبات مستندات', R.legal.docs], ['إعلانات معلّقة', R.legal.suspended], ['قرارات توثيق تجار', R.legal.kyc], ['قيد المراجعة حاليًا', R.legal.pendingNow], ['حالات اشتباه مسجلة', R.reports.length]].map(([a, b]) => [T(a), fmtNum(b)])))}</div>
    <div class="grid g2">${sec('خدمة العملاء', table(['البند','العدد'], [['نزاعات فُتحت', R.disputes.opened], ['نزاعات مفتوحة حاليًا', R.disputes.open], ['عروض أسعار', R.offers.length], ['عروض مقبولة', R.offers.filter(o => ['accepted','used'].includes(o.status)).length], ['طلبات معاينة', R.viewings.length]].map(([a, b]) => [T(a), fmtNum(b)])))}
      ${fin ? sec('التسويات المالية', table(['الرقم','المتجر','المبلغ','الحالة'], R.payouts.map(p => [p.id, esc(L(getStore(p.storeId), 'name')), fmtEGP(p.amount), esc(T({ requested:'مطلوبة', approved:'معتمدة', paid:'محوّلة', rejected:'مرفوضة' }[p.status]))]), 'لا توجد تسويات خلال الشهر')) : ''}</div>
    <div class="small muted" style="border-top:1px solid var(--line);padding-top:8px;margin-top:10px">${T('مصدر البيانات: سجلات المنصة. القيم المالية تشمل الطلبات المدفوعة فقط. أُعد آليًا ويُعتمد من الإدارة المختصة.')}</div>
  </div>`); });
ACT.rpMonth = el => { location.hash = '#/admin/report?m=' + el.value; };
ACT.print = () => window.print();

/* =====================================================================
   ANTIKAT SELLER — seller portal
   ===================================================================== */
function storeOrders(){ const st = myStore(); return db.orders.filter(o => o.storeId === st.id); }
function downloadCSV(name, rows){
  const csv = '﻿' + rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

route('/seller', () => { sellerGuard('seller.dashboard'); const st = myStore(); const os = storeOrders(); const paid = os.filter(o => o.payment.status === 'paid');
  const last30 = paid.filter(o => now() - o.createdAt < 30 * DAY); const b = balances(st.id); const r = storeRating(st.id);
  const prods = db.products.filter(p => p.storeId === st.id && !p.deleted); const toShip = os.filter(o => ['paid','processing'].includes(o.status));
  const alerts = [];
  if (st.kyc !== 'verified') alerts.push(['warn', T('المتجر غير موثق بعد — القطع تحتاج مراجعة قبل النشر.'), '#/seller/store']);
  prods.filter(p => p.status === 'needs_docs').forEach(p => alerts.push(['warn', T('مطلوب مستندات') + ': ' + L(p, 'title') + ' — ' + (p.reviewNote || ''), '#/seller/product/' + p.id]));
  prods.filter(p => p.status === 'rejected').forEach(p => alerts.push(['bad', T('مرفوض') + ': ' + L(p, 'title') + ' — ' + (p.reviewNote || ''), '#/seller/product/' + p.id]));
  os.filter(o => o.status === 'return_requested').forEach(o => alerts.push(['warn', T('طلب إرجاع على') + ' ' + o.id, '#/seller/orders?tab=returns']));
  db.disputes.filter(d => d.storeId === st.id && d.status === 'open').forEach(d => alerts.push(['bad', T('نزاع مفتوح') + ' ' + d.id + ' — ' + d.reason, '#/order/' + d.orderId]));
  if (st.planExpires - now() < 7 * DAY) alerts.push(['warn', T('الاشتراك ينتهي في') + ' ' + fmtD(st.planExpires), '#/seller/plan']);
  const daily = Analytics.daily({ storeId:st.id }, 30);
  return portal('seller', 'seller', `<div class="row between"><h1>${T('لوحة المتجر')}</h1><a class="btn primary" href="#/seller/product/new">${ic('plus', 16)} ${T('إضافة قطعة')}</a></div>
    <div class="kpis">${kpi('مبيعات آخر 30 يومًا', fmtEGP(sum(last30, o => o.total)))}${kpi('طلبات تحتاج تجهيز', fmtNum(toShip.length), toShip.length > 0)}${kpi('قطع نشطة', fmtNum(prods.filter(p => p.status === 'active').length))}${kpi('مزادات جارية', fmtNum(db.auctions.filter(a => a.storeId === st.id && a.status === 'live').length))}${kpi('الرصيد المتاح للتسوية', fmtEGP(b.available))}${kpi('مستحقات معلّقة', fmtEGP(b.pending))}${kpi('التقييم', fmtNum(r.avg) + ' ★ (' + fmtNum(r.count) + ')')}${kpi('قيد المراجعة', fmtNum(prods.filter(p => p.status === 'pending_review').length))}</div>
    ${alerts.length ? `<div class="card stack" style="margin-top:14px"><h3>${T('تنبيهات')}</h3>${alerts.map(([k, t, h]) => `<a class="notice ${k === 'bad' ? 'bad' : ''}" href="${h}">${esc(t)}</a>`).join('')}</div>` : ''}
    <div class="card" style="margin-top:14px"><h3>${T('المبيعات اليومية — آخر 30 يومًا')}</h3>${lineChart(daily.map(x => ({ label:new Date(x.t).getDate() + '/' + (new Date(x.t).getMonth() + 1), v:x.gmv })))}</div>
    <div class="card" style="margin-top:14px"><h3>${T('أحدث الطلبات')}</h3>${table(['الطلب','التاريخ','المشتري','الإجمالي','الحالة'], os.sort((a, b) => b.createdAt - a.createdAt).slice(0, 6).map(o => [`<a href="#/order/${o.id}"><b>${o.id}</b></a>`, fmtD(o.createdAt), esc(o.address.name), fmtEGP(o.total), pill(ORDER_STATUS, o.status)]))}</div>`);
});

/* ---------- products ---------- */
route('/seller/products', (_, q) => { sellerGuard('seller.products'); const st = myStore(); const tab = q.tab || 'all';
  let list = db.products.filter(p => p.storeId === st.id && !p.deleted).sort((a, b) => b.updatedAt - a.updatedAt);
  if (tab !== 'all') list = list.filter(p => p.status === tab);
  const plan = planOf(st); const used = db.products.filter(p => p.storeId === st.id && !p.deleted && !['sold','rejected'].includes(p.status)).length;
  return portal('seller', 'seller/products', `<div class="row between"><h1>${T('المنتجات')}</h1><a class="btn primary" href="#/seller/product/new">${ic('plus', 16)} ${T('إضافة قطعة')}</a></div>
    <p class="small muted">${T('المستخدم من الباقة')}: ${fmtNum(used)} / ${fmtNum(plan.maxProducts)}</p>
    <div class="tabs">${['all','active','pending_review','needs_docs','draft','in_auction','sold','rejected','suspended'].map(k => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/seller/products?tab=${k}">${k === 'all' ? T('الكل') : esc(lbl(PRODUCT_STATUS, k))}</button>`).join('')}</div>
    ${table(['','القطعة','السعر','المخزون','البيع','الحالة','ملاحظات المراجعة',''], list.map(p => [`<span class="thumb">${imgHTML(p.images[0])}</span>`, `<a href="#/p/${p.id}"><b>${esc(L(p, 'title'))}</b></a><div class="small muted">${fmtNum(p.views)} ${T('مشاهدة')}</div>`, fmtEGP(p.price), fmtNum(p.stock), T(p.saleType === 'auction' ? 'مزاد' : 'سعر ثابت'), pill(PRODUCT_STATUS, p.status) + (p.featured ? ' <span class="pill gold">' + T('مميز') + '</span>' : ''),
      `<span class="small">${esc(p.reviewNote || (p.legalFlags || []).map(x => T(x)).join(' • '))}</span>`,
      `<div class="row" style="gap:4px">${!['in_auction','sold'].includes(p.status) ? `<a class="btn sm" href="#/seller/product/${p.id}">${T('تعديل')}</a>` : ''}${p.status === 'active' && !p.featured ? `<button class="btn sm" data-act="featureP" data-id="${p.id}">${T('تمييز')}</button>` : ''}${p.status === 'active' ? `<a class="btn sm" href="#/seller/auction/new?pid=${p.id}">${T('طرح بمزاد')}</a>` : ''}${p.status !== 'in_auction' ? `<button class="btn sm danger" data-act="delP" data-id="${p.id}">${T('حذف')}</button>` : ''}</div>`]), 'لا توجد منتجات')}`);
});
ACT.featureP = el => { const plan = planOf(myStore()); confirmBox(T('تمييز القطعة يظهرها في «قطع مختارة». يُخصم من رصيد الباقة إن وجد، وإلا تُحتسب رسوم') + ' ' + fmtEGP(db.settings.featuredListingFee) + '.', () => { const fee = SellerSvc.featureProduct(el.dataset.id); toast(fee ? T('تم التمييز برسوم') + ' ' + fmtEGP(fee) : T('تم التمييز ضمن رصيد الباقة'), 'ok'); }); };
ACT.delP = el => confirmBox(T('حذف القطعة؟ (حذف منطقي مع الاحتفاظ بالسجل)'), () => { SellerSvc.deleteProduct(el.dataset.id); toast(T('تم الحذف')); }, { danger:true });

let PF = { pid:null, images:[], aHash:null, docs:[] };
route('/seller/product/:id', ({ id }) => { sellerGuard('seller.products'); const st = myStore();
  const p = id === 'new' ? null : db.products.find(x => x.id === id && x.storeId === st.id && !x.deleted);
  if (id !== 'new' && !p) return portal('seller', 'seller/products', `<div class="card empty">${T('غير موجود')}</div>`);
  if (PF.pid !== id){ PF = { pid:id, images:p ? p.images.slice() : [], aHash:p ? p.aHash : null, docs:p ? p.docs.slice() : [] }; }
  const v = (k, d = '') => esc(p ? (p[k] ?? d) : d);
  const cats = db.categories.filter(c => c.active).sort((a, b) => a.order - b.order);
  return portal('seller', 'seller/products', `<h1>${T(p ? 'تعديل قطعة' : 'إضافة قطعة جديدة')}</h1>
  ${p && p.reviewNote ? `<div class="notice" style="margin-bottom:12px">${T('ملاحظة المراجعة')}: ${esc(p.reviewNote)}</div>` : ''}
  <form id="pform" class="grid" style="grid-template-columns:1.4fr 1fr" onsubmit="return false">
  <div class="stack">
    <div class="card"><h3>${T('البيانات الأساسية')}</h3>
      <div class="field"><label class="f">${T('اسم القطعة (عربي)')} *</label><input class="input" name="title_ar" id="pf-title" value="${v('title_ar')}" required></div>
      <div class="field"><label class="f">${T('اسم القطعة (إنجليزي)')}</label><input class="input" name="title_en" value="${v('title_en')}"></div>
      <div class="grid g2"><div class="field"><label class="f">${T('التصنيف')} * <button type="button" class="btn sm" data-act="aiCat">${ic('ai', 13)} ${T('اقتراح')}</button></label><select class="input" name="catId" id="pf-cat">${cats.map(c => `<option value="${c.id}" ${p && p.catId === c.id ? 'selected' : ''}>${c.parentId ? '— ' : ''}${esc(L(c, 'name'))}${c.risk === 'high' ? ' ⚠' : ''}</option>`).join('')}</select></div>
        <div class="field"><label class="f">${T('الحالة')} *</label><select class="input" name="condition" id="pf-cond">${Object.keys(CONDITIONS).map(k => `<option value="${k}" ${p && p.condition === k ? 'selected' : ''}>${esc(lbl(CONDITIONS, k))}</option>`).join('')}</select></div></div>
      <div class="grid g2"><div class="field"><label class="f">${T('الخامة')} *</label><input class="input" name="material" value="${v('material')}"></div><div class="field"><label class="f">${T('بلد المنشأ (إن كان موثقًا)')}</label><input class="input" name="origin" value="${v('origin')}"></div></div>
      <div class="grid g2"><div class="field"><label class="f">${T('الأبعاد')}</label><input class="input" name="dims" value="${v('dims')}" placeholder="${T('الطول × العرض × الارتفاع')}"></div><div class="field"><label class="f">${T('الوزن')}</label><input class="input" name="weight" value="${v('weight')}"></div></div>
      <div class="field"><label class="f">${T('العمر التقريبي (إن كان معروفًا)')}</label><input class="input" name="age" value="${v('age')}" placeholder="${T('مثال: حوالي 70 سنة / 1950')}"></div>
    </div>
    <div class="card"><h3>${T('الوصف')} <button type="button" class="btn sm" data-act="aiDesc">${ic('ai', 13)} ${T('اكتب وصفًا احترافيًا')}</button></h3>
      <div class="field"><label class="f">${T('الوصف (عربي)')}</label><textarea class="input" name="desc_ar" id="pf-desc" style="min-height:140px">${v('desc_ar')}</textarea></div>
      <div class="field"><label class="f">${T('الوصف (إنجليزي)')}</label><textarea class="input" name="desc_en">${v('desc_en')}</textarea></div></div>
    <div class="card"><h3>${T('حكاية القطعة')} <button type="button" class="btn sm" data-act="aiStory">${ic('ai', 13)} ${T('صياغة مقترحة')}</button></h3><p class="small muted">${T('من أين جاءت القطعة؟ من كان يملكها؟ ما الذي يميزها؟ اكتب ما تعرفه فعلًا ولديك ما يدعمه.')}</p><textarea class="input" name="story_ar" id="pf-story" style="min-height:110px">${v('story_ar')}</textarea></div>
    <div class="card"><h3>${T('الصور والفيديو')}</h3><p class="small muted">${T('حتى 8 صور. تُضغط تلقائيًا. الصورة الأولى هي الغلاف.')}</p>
      <div id="pf-imgs" class="row">${pfImgs()}</div><input type="file" accept="image/*" multiple class="input" style="margin-top:8px" data-change="pfAddImgs">
      <div class="field" style="margin-top:10px"><label class="f">${T('رابط فيديو (اختياري)')}</label><input class="input" name="video" value="${v('video')}" placeholder="https://"></div>
      <p class="small muted">${T('في الإنتاج: الصور والفيديو تُرفع إلى Object Storage مع فحص النوع والحجم وإزالة بيانات EXIF.')}</p></div>
  </div>
  <div class="stack">
    <div class="card"><h3>${T('البيع')}</h3>
      <div class="field"><label class="f">${T('طريقة البيع')}</label><select class="input" name="saleType"><option value="fixed" ${!p || p.saleType === 'fixed' ? 'selected' : ''}>${T('سعر ثابت')}</option><option value="auction" ${p && p.saleType === 'auction' ? 'selected' : ''}>${T('مزاد (تُطرح بعد الاعتماد)')}</option></select></div>
      <div class="grid g2"><div class="field"><label class="f">${T('السعر')} (${T('ج.م')})</label><input class="input" type="number" min="0" name="price" value="${v('price')}"></div><div class="field"><label class="f">${T('المخزون')}</label><input class="input" type="number" min="0" name="stock" value="${v('stock', 1)}"></div></div>
      <label class="check" style="margin-bottom:8px"><input type="checkbox" name="fragile" ${p && p.fragile ? 'checked' : ''}> <span>${T('قطعة قابلة للكسر (تُضاف رسوم تغليف خاص)')}</span></label>
      ${p && p.consignmentId ? `<div class="notice small" style="margin-bottom:8px">${T('قطعة أمانة — أقل سعر متفق عليه مع المالك')}: ${fmtEGP((db.consignments.find(c => c.id === p.consignmentId) || {}).agreedMinPrice || 0)}</div>` : ''}
      <label class="check" style="margin-bottom:8px"><input type="checkbox" name="acceptOffers" ${!p || p.acceptOffers !== false ? 'checked' : ''}> <span>${T('أقبل عروض الأسعار على هذه القطعة')}</span></label>
      <button type="button" class="btn sm" data-act="aiPrice">${ic('ai', 13)} ${T('سعر استرشادي')}</button><div id="ai-price" class="small" style="margin-top:6px"></div></div>
    <div class="card"><h3>${T('المصدر والمستندات')}</h3>
      <div class="field"><label class="f">${T('مصدر القطعة')}</label><input class="input" name="provenance" value="${v('provenance')}" placeholder="${T('مثال: من مقتنيات أسرة / فاتورة شراء من مزاد')}"></div>
      <div class="field"><label class="f">${T('المستندات المتاحة')}</label><div id="pf-docs" class="small">${pfDocs()}</div><input type="file" multiple class="input" accept=".pdf,image/*" data-change="pfAddDocs"></div>
      <label class="check"><input type="checkbox" name="possibleAntiquity" ${p && p.possibleAntiquity ? 'checked' : ''}> <span>${T('قد تكون القطعة أثرية أو عمرها يتجاوز 100 عام (ستُحال للمراجعة القانونية)')}</span></label>
      <label class="check" style="margin-top:8px"><input type="checkbox" name="declaration" ${p && p.declaration ? 'checked' : ''}> <span>${T('أقر بأن القطعة ليست أثرًا محميًا وفق القانون 117 لسنة 1983، وأن ملكيتي لها مشروعة، وأن البيانات صحيحة.')} *</span></label></div>
    <div class="notice small">${T('لا تكتب أن القطعة «أصلية» أو تحدد عمرها كحقيقة دون مستند. القطع عالية المخاطر أو المشتبه بها تُعلق لحين التحقق.')}</div>
    <div class="row"><button type="button" class="btn" data-act="saveProd" data-submit="0">${T('حفظ كمسودة')}</button><button type="button" class="btn primary" data-act="saveProd" data-submit="1">${T('إرسال للنشر')}</button></div>
  </div></form>`);
}, { static:true });
function pfImgs(){ return PF.images.map((im, i) => `<div style="position:relative;width:84px;height:84px;border-radius:10px;overflow:hidden;border:1px solid var(--line)">${imgHTML(im)}<button type="button" class="btn sm" style="position:absolute;top:2px;inset-inline-end:2px;padding:0 6px" data-act="pfRmImg" data-i="${i}">×</button>${i === 0 ? `<span class="pill gold" style="position:absolute;bottom:2px;inset-inline-start:2px">${T('غلاف')}</span>` : ''}</div>`).join('') || `<span class="muted small">${T('لا توجد صور')}</span>`; }
function pfDocs(){ return PF.docs.map((d, i) => `<span class="pill" style="margin:2px">${esc(d)} <a href="#" data-act="pfRmDoc" data-i="${i}">×</a></span>`).join('') || `<span class="muted">${T('لا توجد مستندات')}</span>`; }
ACT.pfAddImgs = async el => { const files = [...el.files].slice(0, 8 - PF.images.length); for (const f of files){ const url = await compressImage(f); if (!PF.aHash){ const h = await AI.aHash(url); if (h) PF.aHash = h.hash; } PF.images.push(await IMG.put(url)); } el.value = ''; document.getElementById('pf-imgs').innerHTML = pfImgs(); };
ACT.pfRmImg = el => { PF.images.splice(+el.dataset.i, 1); document.getElementById('pf-imgs').innerHTML = pfImgs(); };
ACT.pfAddDocs = el => { [...el.files].forEach(f => PF.docs.push(f.name)); el.value = ''; document.getElementById('pf-docs').innerHTML = pfDocs(); };
ACT.pfRmDoc = el => { PF.docs.splice(+el.dataset.i, 1); document.getElementById('pf-docs').innerHTML = pfDocs(); };
ACT.aiCat = () => { const f = formData(document.getElementById('pform')); const r = AI.suggestCategory(f.title_ar + ' ' + f.desc_ar + ' ' + f.material); if (!r) throw new AppError('لم أستطع اقتراح تصنيف. أضف كلمات أوضح في الاسم.'); document.getElementById('pf-cat').value = r.catId; toast(T('التصنيف المقترح') + ': ' + L(getCat(r.catId), 'name') + ' (' + Math.round(r.confidence * 100) + '%)'); };
ACT.aiDesc = () => { const f = formData(document.getElementById('pform')); if (!f.title_ar) throw new AppError('اكتب اسم القطعة أولًا.'); document.getElementById('pf-desc').value = AI.describe(f); toast(T('تمت كتابة وصف مقترح — راجعه وعدّله قبل النشر')); };
ACT.aiPrice = () => { const f = formData(document.getElementById('pform')); const g = AI.priceGuide(f.catId, f.condition); document.getElementById('ai-price').innerHTML = g ? `${T('نطاق استرشادي')}: <b>${fmtEGP(g.low)} – ${fmtEGP(g.high)}</b> (${T('الوسيط')} ${fmtEGP(g.median)})<br><span class="muted">${T('مبني على')} ${fmtNum(g.n)} ${T('سعرًا من المنصة منها')} ${fmtNum(g.soldN)} ${T('بيعًا فعليًا. ليس تقييمًا للقطعة.')}</span>` : `<span class="muted">${T('لا توجد بيانات كافية في هذا القسم.')}</span>`; };
ACT.saveProd = el => { const f = formData(document.getElementById('pform')); Object.assign(f, { id: PF.pid === 'new' ? null : PF.pid, images:PF.images, docs:PF.docs, aHash:PF.aHash });
  const p = SellerSvc.saveProduct(f, el.dataset.submit === '1'); PF.pid = p.id;
  toast(el.dataset.submit === '1' ? (p.status === 'active' ? T('تم النشر') : T('أُرسلت للمراجعة') + (p.legalFlags.length ? ': ' + p.legalFlags[0] : '')) : T('تم الحفظ كمسودة'), p.status === 'active' ? 'ok' : '');
  location.hash = '#/seller/products'; };

/* ---------- auctions ---------- */
route('/seller/auctions', () => { sellerGuard('seller.auctions'); const st = myStore(); const list = db.auctions.filter(a => a.storeId === st.id).sort((a, b) => b.createdAt - a.createdAt);
  return portal('seller', 'seller/auctions', `<div class="row between"><h1>${T('المزادات')}</h1><a class="btn primary" href="#/seller/auction/new">${ic('plus', 16)} ${T('مزاد جديد')}</a></div>
    <p class="small muted">${T('المزادات المتزامنة المسموحة في باقتك')}: ${fmtNum(planOf(st).maxAuctions)} • ${T('عمولة المزاد')} ${fmtNum(effectiveCommission(st, 'auction'))}%</p>
    ${table(['القطعة','الافتتاحي','الحالي','المزايدات','الاحتياطي','الحالة','الوقت',''], list.map(a => { const p = db.products.find(x => x.id === a.productId); return [`<a href="#/a/${a.id}"><b>${esc(L(p, 'title'))}</b></a>`, fmtEGP(a.startPrice), fmtEGP(a.currentPrice), fmtNum(a.bidCount), a.reserve ? fmtEGP(a.reserve) + (a.currentPrice >= a.reserve && a.bidCount ? ' ✓' : '') : '—', pill(AUCTION_STATUS, a.status),
      a.status === 'live' ? `<b data-end="${a.endAt}"></b>` : a.status === 'scheduled' ? T('يبدأ') + ' ' + fmtDT(a.startAt) : fmtDT(a.endAt),
      ['live','scheduled'].includes(a.status) && a.bidCount === 0 ? `<button class="btn sm danger" data-act="sCancelAuc" data-id="${a.id}">${T('إلغاء')}</button>` : (a.orderId ? `<a class="btn sm" href="#/order/${a.orderId}">${T('الطلب')}</a>` : '')]; }), 'لا توجد مزادات')}`); }, { live:true });
ACT.sCancelAuc = el => confirmBox(T('سبب إلغاء المزاد'), v => { Auctions.cancel(el.dataset.id, v); toast(T('تم الإلغاء')); }, { input:T('السبب'), danger:true });
route('/seller/auction/new', (_, q) => { sellerGuard('seller.auctions'); const st = myStore(); const prods = db.products.filter(p => p.storeId === st.id && p.status === 'active' && !p.deleted);
  return portal('seller', 'seller/auctions', `<h1>${T('إنشاء مزاد')}</h1>${prods.length ? `<form class="card" data-form="newAuction" style="max-width:720px">
    <div class="field"><label class="f">${T('القطعة (يجب أن تكون معتمدة ونشطة)')}</label><select class="input" name="productId">${prods.map(p => `<option value="${p.id}" ${q.pid === p.id ? 'selected' : ''}>${esc(L(p, 'title'))} — ${fmtEGP(p.price)}</option>`).join('')}</select></div>
    <div class="grid g2"><div class="field"><label class="f">${T('السعر الافتتاحي')}</label><input class="input" type="number" min="1" name="startPrice" required></div><div class="field"><label class="f">${T('الحد الأدنى لزيادة المزايدة')}</label><input class="input" type="number" min="1" name="minIncrement" required></div></div>
    <div class="grid g2"><div class="field"><label class="f">${T('السعر الاحتياطي (سري — اختياري)')}</label><input class="input" type="number" min="0" name="reserve"></div><div class="field"><label class="f">${T('سعر الشراء الفوري (اختياري)')}</label><input class="input" type="number" min="0" name="buyNow"></div></div>
    <div class="grid g2"><div class="field"><label class="f">${T('البداية')}</label><select class="input" name="startIn"><option value="0">${T('فورًا')}</option><option value="${10 * MIN}">${T('بعد 10 دقائق')}</option><option value="${HOUR}">${T('بعد ساعة')}</option><option value="${DAY}">${T('غدًا')}</option></select></div>
      <div class="field"><label class="f">${T('المدة')}</label><select class="input" name="duration"><option value="${10 * MIN}">${T('10 دقائق (للتجربة)')}</option><option value="${HOUR}">${T('ساعة')}</option><option value="${6 * HOUR}">${T('6 ساعات')}</option><option value="${DAY}" selected>${T('يوم')}</option><option value="${3 * DAY}">${T('3 أيام')}</option><option value="${7 * DAY}">${T('7 أيام')}</option></select></div></div>
    <div class="notice small">${T('بعد بدء المزاد لا يمكن تعديل الأسعار. لا يمكن إلغاء مزاد عليه مزايدات إلا من إدارة المزادات.')}</div>
    <button class="btn primary" style="margin-top:12px">${T('إنشاء المزاد')}</button></form>
    ${Events.open().length ? `<form class="card" data-form="evLot" style="max-width:720px;margin-top:14px;border-color:var(--gold)"><h3>${T('أو رشّح القطعة لمزاد كتالوج')}</h3><div class="field"><label class="f">${T('مزاد الكتالوج')}</label><select class="input" name="eventId">${Events.open().map(e => `<option value="${e.id}">${esc(LS(e, 'title'))} — ${fmtDT(e.startAt)} (${fmtNum(e.lots.length)} ${T('قطعة')})</option>`).join('')}</select></div><div class="field"><label class="f">${T('القطعة')}</label><select class="input" name="productId">${prods.map(p => `<option value="${p.id}">${esc(L(p, 'title'))}</option>`).join('')}</select></div><div class="grid g3"><div class="field"><label class="f">${T('السعر الافتتاحي')}</label><input class="input" type="number" min="1" name="startPrice"></div><div class="field"><label class="f">${T('الحد الأدنى للزيادة')}</label><input class="input" type="number" min="1" name="minIncrement"></div><div class="field"><label class="f">${T('السعر الاحتياطي (اختياري)')}</label><input class="input" type="number" min="0" name="reserve"></div></div><button class="btn gold">${T('ترشيح للكتالوج')}</button></form>` : ''}` : `<div class="card empty">${T('لا توجد قطع نشطة متاحة للمزاد. أضف قطعة وانتظر اعتمادها.')}</div>`}`); }, { static:true });
FORMS.newAuction = d => { const a = SellerSvc.createAuction(d); toast(T('تم إنشاء المزاد'), 'ok'); location.hash = '#/a/' + a.id; };

/* ---------- orders ---------- */
route('/seller/orders', (_, q) => { sellerGuard('seller.orders'); const tab = q.tab || 'todo';
  const groups = { todo:o => ['paid','processing'].includes(o.status), shipped:o => o.status === 'shipped', returns:o => ['return_requested','returned','disputed'].includes(o.status), done:o => ['delivered'].includes(o.status), pending:o => ['pending_payment'].includes(o.status), closed:o => ['cancelled','unpaid'].includes(o.status), all:() => true };
  const all = storeOrders(); const list = all.filter(groups[tab]).sort((a, b) => b.createdAt - a.createdAt);
  const act = o => {
    if (o.status === 'paid') return `<button class="btn sm primary" data-act="sOrd" data-a="process" data-id="${o.id}">${T('بدء التجهيز')}</button>`;
    if (o.status === 'processing') return `<button class="btn sm primary" data-act="sShip" data-id="${o.id}">${T('تسجيل الشحن')}</button>`;
    if (o.status === 'shipped') return `<button class="btn sm" data-act="sOrd" data-a="deliver" data-id="${o.id}">${T('تأكيد التسليم')}</button> <button class="btn sm" data-act="sShipEv" data-id="${o.id}">${T('تحديث الشحنة')}</button> <a class="btn sm" href="#/waybill/${o.id}">${T('البوليصة')}</a>`;
    if (o.status === 'return_requested') return `<button class="btn sm" data-act="sOrd" data-a="approve_return" data-id="${o.id}">${T('قبول الإرجاع')}</button> <button class="btn sm danger" data-act="sRejRet" data-id="${o.id}">${T('رفض')}</button>`;
    return ''; };
  return portal('seller', 'seller/orders', `<div class="row between"><h1>${T('الطلبات')}</h1><button class="btn sm" data-act="ordCsv">${T('تصدير CSV')}</button></div>
    <div class="tabs">${[['todo','تحتاج تجهيز'],['shipped','تم الشحن'],['returns','مرتجعات ونزاعات'],['done','مكتملة'],['pending','بانتظار الدفع'],['closed','ملغاة'],['all','الكل']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/seller/orders?tab=${k}">${T(l)} (${fmtNum(all.filter(groups[k]).length)})</button>`).join('')}</div>
    ${table(['الطلب','التاريخ','المشتري','المحافظة','القطع','الإجمالي','الدفع','الحالة','إجراء'], list.map(o => [`<a href="#/order/${o.id}"><b>${o.id}</b></a>${o.source === 'auction' ? ' <span class="pill gold">' + T('مزاد') + '</span>' : ''}`, fmtD(o.createdAt), esc(o.address.name) + ' ' + trustPill(buyerTrust(o.buyerId)), esc(govName(o.address.gov)), esc(o.items.map(i => T(i.title)).join(SEP())), fmtEGP(o.total), esc(lbl(PAY_METHODS, o.payment.method)), pill(ORDER_STATUS, o.status), act(o)]), 'لا توجد طلبات')}`); });
ACT.sOrd = el => { SellerSvc.updateOrder(el.dataset.id, el.dataset.a); toast(T('تم تحديث الطلب'), 'ok'); };
ACT.sRejRet = el => confirmBox(T('سبب رفض الإرجاع'), v => { SellerSvc.updateOrder(el.dataset.id, 'reject_return', { reason:v }); }, { input:T('السبب'), danger:true });
ACT.ordCsv = () => downloadCSV('orders-' + myStore().id + '.csv', [['Order','Date','Buyer','Gov','Items','Subtotal','Shipping','Total','Commission %','Commission','Net','Payment','Status']].concat(storeOrders().map(o => [o.id, new Date(o.createdAt).toISOString(), o.address.name, o.address.gov, o.items.map(i => i.title).join(' | '), o.subtotal, o.shipping, o.total, o.commissionRate, o.commission, o.sellerNet, o.payment.method + '/' + o.payment.status, o.status])));

/* ---------- finance ---------- */
route('/seller/finance', () => { sellerGuard('seller.finance'); const st = myStore(); const b = balances(st.id);
  const pays = db.payouts.filter(p => p.storeId === st.id).sort((a, b) => b.t - a.t); const led = db.ledger.filter(l => l.storeId === st.id).sort((a, b) => b.t - a.t);
  const paidOrders = storeOrders().filter(o => o.payment.status === 'paid');
  return portal('seller', 'seller/finance', `<div class="row between"><h1>${T('المالية والتسويات')}</h1><div class="row"><button class="btn sm" data-act="ledCsv">${T('تصدير السجل المالي')}</button><button class="btn primary" data-act="payoutReq">${T('طلب تسوية')}</button></div></div>
    <div class="kpis">${kpi('متاح للتسوية', fmtEGP(b.available))}${kpi('معلّق (قبل انتهاء مدة الإرجاع)', fmtEGP(b.pending))}${kpi('تم تحويله', fmtEGP(b.paidOut))}${kpi('صافي المبيعات منذ البداية', fmtEGP(b.lifetime))}${kpi('إجمالي العمولات', fmtEGP(sum(paidOrders, o => o.commission)))}</div>
    <p class="small muted" style="margin-top:8px">${T('يصبح صافي الطلب متاحًا للتسوية بعد التسليم بمدة')} ${fmtNum(Math.max(db.settings.payoutHoldDays, db.settings.returnDays))} ${T('يومًا (مدة الإرجاع). الحد الأدنى للتسوية')} ${fmtEGP(db.settings.payoutMin)}.</p>
    <div class="notice info small" style="margin-top:8px">${T('صافي الطلب = تمن القطع بعد الخصم − عمولة المنصة + رسوم الشحن والتغليف (لأنك انت اللي بتشحن). رسوم تأمين الشحنة للمنصة لأنها هي اللي بتأمّن الشحنة.')}</div>
    <div class="card" style="margin-top:12px"><h3>${T('طلبات التسوية')}</h3>${table(['الرقم','التاريخ','المبلغ','الحالة','مرجع التحويل'], pays.map(p => [p.id, fmtD(p.t), fmtEGP(p.amount), `<span class="pill ${p.status === 'paid' ? 'ok' : p.status === 'rejected' ? 'bad' : 'warn'}">${T({ requested:'مطلوبة', approved:'معتمدة', paid:'محوّلة', rejected:'مرفوضة' }[p.status])}</span>`, esc(p.ref || '—')]), 'لا توجد طلبات تسوية')}</div>
    <div class="card" style="margin-top:12px"><h3>${T('السجل المالي للمتجر')}</h3>${table(['التاريخ','النوع','الطلب','المبلغ','البيان'], led.slice(0, 60).map(l => [fmtDT(l.t), esc(T(LEDGER_TYPES[l.type] || l.type)), esc(l.orderId || '—'), fmtEGP(l.amount), esc(T(l.note))]))}</div>`); });
const LEDGER_TYPES = { payment_in:'تحصيل', commission:'عمولة', refund:'رد مبلغ', payout:'تسوية للتاجر', subscription:'اشتراك', featured:'إعلان مميز' };
ACT.payoutReq = () => { const b = balances(myStore().id); confirmBox(T('طلب تسوية بالرصيد المتاح') + ' ' + fmtEGP(b.available) + T('؟ يُحوّل لحساب المتجر البنكي المسجل بعد مراجعة المالية.'), () => { const p = SellerSvc.requestPayout(); toast(T('تم إرسال طلب التسوية') + ' ' + p.id, 'ok'); }); };
ACT.ledCsv = () => downloadCSV('ledger-' + myStore().id + '.csv', [['Date','Type','Order','Amount','Note']].concat(db.ledger.filter(l => l.storeId === myStore().id).map(l => [new Date(l.t).toISOString(), l.type, l.orderId || '', l.amount, l.note])));

/* ---------- reviews ---------- */
route('/seller/reviews', () => { sellerGuard('seller.dashboard'); const st = myStore(); const pids = db.products.filter(p => p.storeId === st.id).map(p => p.id);
  const rv = db.reviews.filter(r => (r.type === 'store' && r.targetId === st.id) || (r.type === 'product' && pids.includes(r.targetId))).sort((a, b) => b.t - a.t); const r = storeRating(st.id);
  const dist = [5, 4, 3, 2, 1].map(n => ({ label:'★'.repeat(n), v:rv.filter(x => x.type === 'store' && x.rating === n).length }));
  return portal('seller', 'seller/reviews', `<h1>${T('التقييمات')}</h1><div class="grid g2"><div class="card"><div style="font-size:2.4rem;font-family:var(--serif)">${fmtNum(r.avg)} ${stars(r.avg)}</div><div class="muted">${fmtNum(r.count)} ${T('تقييم للمتجر')}</div></div><div class="card">${barRows(dist, { money:false })}</div></div>
    <div style="margin-top:12px">${rv.map(x => `<div class="card" style="margin-bottom:8px">${stars(x.rating)} <span class="pill">${T(x.type === 'store' ? 'المتجر' : 'قطعة')}</span> <b>${esc(maskName((getUser(x.userId) || {}).name))}</b> <span class="small muted">${fmtD(x.t)}</span><p style="margin:4px 0 0">${esc(x.text)}</p></div>`).join('') || `<div class="card empty">${T('لا توجد تقييمات')}</div>`}</div>`); });

/* ---------- seller AI ---------- */
route('/seller/ai', () => { sellerGuard('seller.products'); const st = myStore(); const rep = AI.sellerReport(st.id); const tr = AI.trends().slice(0, 6);
  return portal('seller', 'seller/ai', `<h1>${ic('ai', 24)} ${T('مساعد التاجر الذكي')}</h1>
    <div class="kpis">${kpi('إجمالي الطلبات', fmtNum(rep.orders))}${kpi('قيمة المبيعات', fmtEGP(rep.gmv))}${kpi('متوسط أيام الشحن', rep.avgShipDays == null ? '—' : fmtNum(rep.avgShipDays))}${kpi('مرتجعات ونزاعات', fmtNum(rep.issues), rep.issues > 0)}</div>
    <div class="card" style="margin-top:12px"><h3>${T('توصيات لتحسين الأداء')}</h3><ul>${rep.tips.map(t => `<li>${esc(T(t))}</li>`).join('')}</ul></div>
    <div class="card" style="margin-top:12px"><h3>${T('اتجاهات الطلب على المنصة')}</h3>${table(['القسم','المشاهدات','المفضلة','المزايدات','طلبات 30 يومًا','النمو'], tr.map(x => [esc(L(x.cat, 'name')), fmtNum(x.views), fmtNum(x.favs), fmtNum(x.bids), fmtNum(x.recent), `<span class="pill ${x.growth >= 0 ? 'ok' : 'bad'}">${x.growth >= 0 ? '+' : ''}${fmtNum(x.growth)}%</span>`]))}</div>
    <p class="small muted">${T('التحليلات مبنية على بيانات المنصة فقط، وهي استرشادية.')}</p>`); });

/* ---------- store & KYC ---------- */
route('/seller/store', () => { sellerGuard('seller.store'); const st = myStore();
  return portal('seller', 'seller/store', `<h1>${T('بيانات المتجر والتوثيق')}</h1><div class="grid g2">
  <form class="card" data-form="storeSave"><h3>${T('بيانات المتجر')}</h3>
    <div class="grid g2"><div class="field"><label class="f">${T('الاسم (عربي)')}</label><input class="input" name="name_ar" value="${esc(st.name_ar)}"></div><div class="field"><label class="f">${T('الاسم (إنجليزي)')}</label><input class="input" name="name_en" value="${esc(st.name_en)}"></div></div>
    <div class="field"><label class="f">${T('الوصف')}</label><textarea class="input" name="desc_ar">${esc(st.desc_ar)}</textarea></div>
    <div class="grid g2"><div class="field"><label class="f">${T('المحافظة')}</label><select class="input" name="gov">${GOVS.map(g => `<option value="${g[0]}" ${g[0] === st.gov ? 'selected' : ''}>${esc(govName(g[0]))}</option>`).join('')}</select></div><div class="field"><label class="f">${T('العنوان')}</label><input class="input" name="address" value="${esc(LS(st, 'address'))}"></div></div>
    <div class="grid g2"><div class="field"><label class="f">${T('الهاتف')}</label><input class="input" name="phone" value="${esc(st.phone)}"></div><div class="field"><label class="f">${T('البريد')}</label><input class="input" name="email" value="${esc(st.email)}"></div></div>
    <div class="grid g3"><div class="field"><label class="f">${T('السجل التجاري')}</label><input class="input" name="commercialReg" value="${esc(st.commercialReg || '')}"></div><div class="field"><label class="f">${T('رقم التسجيل الضريبي')}</label><input class="input" name="taxId" value="${esc(st.taxId || '')}"></div><div class="field"><label class="f">&nbsp;</label><label class="check"><input type="checkbox" name="vatRegistered" ${st.vatRegistered ? 'checked' : ''}> ${T('مسجل في ضريبة القيمة المضافة')}</label></div></div>
    <div class="field"><label class="f">${T('حكاية المحل')}</label><textarea class="input" name="story_ar" style="min-height:110px">${esc(st.story_ar || '')}</textarea></div>
    <div class="grid g2"><div class="field"><label class="f">${T('سنة التأسيس')}</label><input class="input" name="sinceYear" value="${esc(st.sinceYear || '')}" inputmode="numeric"></div><div class="field"><label class="f">${T('التخصص')}</label><input class="input" name="specialties" value="${esc(LS(st, 'specialties') || '')}"></div></div>
    <div class="field"><label class="f">${T('قطعة الأسبوع')}</label><select class="input" name="pickOfWeek"><option value="">${T('— بدون —')}</option>${db.products.filter(p => p.storeId === st.id && isPublic(p)).map(p => `<option value="${p.id}" ${st.pickOfWeek === p.id ? 'selected' : ''}>${esc(L(p, 'title'))}</option>`).join('')}</select></div>
    <div class="card flat" style="background:var(--surface-2);margin-bottom:12px"><b>${T('حجز المعاينة في المحل')}</b>
      <label class="check" style="margin:6px 0"><input type="checkbox" name="viewingEnabled" ${st.viewingEnabled ? 'checked' : ''}> ${T('أستقبل حجوزات المعاينة')}</label>
      <div class="row small">${WEEKDAYS.map((w, i) => `<label class="check"><input type="checkbox" name="viewingDays[]" value="${i}" ${(st.viewingDays || []).includes(i) ? 'checked' : ''}> ${T(w)}</label>`).join('')}</div>
      <div class="grid g3" style="margin-top:8px"><div class="field"><label class="f">${T('من الساعة')}</label><input class="input" type="number" min="0" max="23" name="viewingFrom" value="${esc(st.viewingFrom)}"></div><div class="field"><label class="f">${T('إلى الساعة')}</label><input class="input" type="number" min="1" max="24" name="viewingTo" value="${esc(st.viewingTo)}"></div><div class="field"><label class="f">${T('زائر لكل موعد')}</label><input class="input" type="number" min="1" max="10" name="viewingCapacity" value="${esc(st.viewingCapacity || 1)}"></div></div></div>
    <div class="field"><label class="f">${T('سياسة الإرجاع')}</label><textarea class="input" name="returnPolicy">${esc(LS(st, 'returnPolicy'))}</textarea></div>
    <div class="field"><label class="f">${T('سياسة الشحن')}</label><textarea class="input" name="shipping">${esc(LS(st, 'shipping'))}</textarea></div>
    <button class="btn primary">${T('حفظ')}</button></form>
  <div class="card stack"><h3>${T('توثيق التاجر')}</h3><div>${T('الحالة')}: <span class="pill ${st.kyc === 'verified' ? 'ok' : st.kyc === 'rejected' ? 'bad' : 'warn'}">${T({ verified:'موثق', pending:'قيد المراجعة', rejected:'مرفوض' }[st.kyc])}</span></div>
    ${st.kycNote ? `<div class="notice">${esc(st.kycNote)}</div>` : ''}<div class="small">${T('المستندات المرفوعة')}: ${(st.kycDocs || []).map(x => esc(T(x))).join(SEP()) || '—'}</div>
    ${st.kyc !== 'verified' ? `<form data-form="kyc"><div class="field"><label class="f">${T('ارفع: بطاقة الرقم القومي، السجل التجاري، البطاقة الضريبية')}</label><input class="input" type="file" multiple id="kyc-files" accept=".pdf,image/*"></div><button class="btn">${T('إرسال للمراجعة')}</button></form>` : `<p class="small muted">${T('تظهر شارة «تاجر موثق» على متجرك وقطعك.')}</p>`}
    <p class="small muted">${T('في الإنتاج: المستندات تُشفر وتُحفظ في تخزين خاص بصلاحيات محدودة، ولا تظهر للمشترين.')}</p></div></div>`); }, { static:true });
FORMS.storeSave = d => { d.viewingDays = (d.viewingDays || []).map(Number); ['viewingFrom','viewingTo','viewingCapacity'].forEach(k => d[k] = +d[k]); if (!(d.viewingFrom >= 0 && d.viewingTo > d.viewingFrom && d.viewingTo <= 24)) throw new AppError('ساعات المعاينة غير صحيحة.'); SellerSvc.saveStore(d); toast(T('تم الحفظ'), 'ok'); render(); };
ACT.aiStory = () => { const f = formData(document.getElementById('pform')); const parts = []; if (f.provenance) parts.push('وصلت هذه القطعة إلى المحل ' + f.provenance + '.'); if (f.origin) parts.push('بلد منشئها وفق المستندات المتاحة: ' + f.origin + '.'); if (f.age) parts.push('عمرها التقريبي حسب تقديرنا: ' + f.age + '.'); if (f.material) parts.push('صُنعت من ' + f.material + '، ' + (CONDITIONS[f.condition] ? 'وحالتها ' + CONDITIONS[f.condition][0] : '') + '.'); parts.push('[أضف هنا ما تعرفه عن مالكها السابق أو مناسبة استخدامها أو ما يميز صنعتها، بشرط أن يكون لديك ما يدعمه.]');
  if (!f.provenance && !f.material) throw new AppError('أكمل حقلي «مصدر القطعة» و«الخامة» أولًا.'); document.getElementById('pf-story').value = parts.join(' '); toast(T('صياغة مبدئية — استكملها بمعلوماتك الحقيقية')); };
FORMS.kyc = () => { const f = document.getElementById('kyc-files'); SellerSvc.submitKyc([...f.files].map(x => x.name)); toast(T('أُرسلت المستندات للمراجعة'), 'ok'); render(); };

/* ---------- team ---------- */
FORMS.addEmp = d => { SellerSvc.addEmployee(d); toast(T('تمت الإضافة'), 'ok'); };
ACT.rmEmp = el => confirmBox(T('إزالة الموظف وإيقاف حسابه؟'), () => SellerSvc.removeEmployee(el.dataset.id), { danger:true });

/* ---------- plan ---------- */
route('/seller/plan', () => { sellerGuard('seller.plan'); const st = myStore(); const cur = planOf(st);
  const used = db.products.filter(p => p.storeId === st.id && !p.deleted && !['sold','rejected'].includes(p.status)).length; const liveA = db.auctions.filter(a => a.storeId === st.id && ['live','scheduled'].includes(a.status)).length; const feat = db.products.filter(p => p.storeId === st.id && p.featured && !p.deleted).length;
  return portal('seller', 'seller/plan', `<h1>${T('الاشتراك')}</h1><div class="card"><div class="row between"><div><b style="font-size:1.3rem">${esc(L(cur, 'name'))}</b> <span class="muted">(${T(st.planCycle === 'yearly' ? 'سنوي' : 'شهري')})</span><div class="small muted">${T('ينتهي في')} ${fmtD(st.planExpires)}</div></div>
    <div class="small">${T('المنتجات')}: ${fmtNum(used)}/${fmtNum(cur.maxProducts)} • ${T('المزادات')}: ${fmtNum(liveA)}/${fmtNum(cur.maxAuctions)} • ${T('الإعلانات المميزة')}: ${fmtNum(feat)}/${fmtNum(cur.featuredSlots)}</div></div></div>
    <div class="grid g3" style="margin-top:12px">${db.settings.plans.map(p => `<div class="card stack" style="${p.id === cur.id ? 'border-color:var(--gold)' : ''}"><h3 style="margin:0">${esc(L(p, 'name'))} ${p.id === cur.id ? `<span class="pill gold">${T('الحالية')}</span>` : ''}</h3><div class="gold" style="font-size:1.4rem;font-family:var(--serif)">${fmtEGP(p.priceMonthly)} <span class="small muted">/ ${T('شهريًا')}</span></div>
      <ul class="small" style="padding-inline-start:18px;margin:0"><li>${fmtNum(p.maxProducts)} ${T('منتج')}</li><li>${fmtNum(p.maxAuctions)} ${T('مزاد متزامن')}</li><li>${fmtNum(p.featuredSlots)} ${T('إعلان مميز')}</li><li>${T('خصم عمولة')} ${fmtNum(p.commissionDiscount)}%</li><li>${fmtNum(p.team)} ${T('أعضاء فريق')}</li></ul>
      <div class="row"><button class="btn sm" data-act="plan" data-id="${p.id}" data-c="monthly">${T('شهري')}</button><button class="btn sm primary" data-act="plan" data-id="${p.id}" data-c="yearly">${T('سنوي')} ${fmtEGP(p.priceYearly)}</button></div></div>`).join('')}</div>`); });
ACT.plan = el => { const p = db.settings.plans.find(x => x.id === el.dataset.id); const fee = el.dataset.c === 'yearly' ? p.priceYearly : p.priceMonthly; confirmBox(T('الاشتراك في باقة') + ' ' + p.name_ar + ' ' + T('بمبلغ') + ' ' + fmtEGP(fee) + T('؟ (دفع محاكى)'), () => { SellerSvc.changePlan(p.id, el.dataset.c); toast(T('تم تفعيل الباقة'), 'ok'); }); };

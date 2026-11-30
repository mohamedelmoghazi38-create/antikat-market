/* =====================================================================
   ANTIKAT MARKET — UI v6 (نسخة 14)
   ===================================================================== */
function overrideRoute(pattern, fn, opts){ const re = new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/]+)') + '$').source; const r = ROUTES.find(x => x.re.source === re); if (r){ r.fn = fn; if (opts) r.opts = opts; } else route(pattern, fn, opts); }
function miniBars(series, w = 120, h = 30, hi){ const mx = Math.max(1, ...series); const bw = w / series.length;
  return `<svg class="minibars" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${series.map((v, i) => { const bh = Math.max(1, v / mx * (h - 2)); return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="1.5" fill="${i === series.length - 1 || hi === i ? 'var(--gold)' : 'var(--brown-2)'}" opacity="${i === series.length - 1 ? 1 : .75}"/>`; }).join('')}</svg>`; }

/* ---------- product page extras: installments + price alert ---------- */
function pdpExtras(p, own){
  if (p.saleType !== 'fixed' || p.status !== 'active') return '';
  const price = priceNow(p); const u = me(); const al = u ? PriceAlerts.of(p.id) : null;
  return `<div class="pdp-extra">${installmentOk(price) ? `<div class="inst-line">${ic('money', 15)} ${T('أو قسّطها من')} <b>${fmtEGP(installmentFrom(price))}</b> ${perMonth()} <span class="small muted">(${Object.values(INSTALL_PROVIDERS).map(x => T(x)).join(' • ')})</span> <a href="javascript:void 0" data-act="instInfo" data-v="${price}" class="gold small">${T('التفاصيل')}</a></div>` : ''}
    ${own ? '' : `<div class="small">${al ? `${ic('bell', 13)} ${T('هننبهك لما السعر يوصل')} <b>${fmtEGP(al.target)}</b> <a href="javascript:void 0" class="gold" data-act="paDel" data-id="${al.id}">${T('إلغاء')}</a>` : `<a href="javascript:void 0" class="gold" data-act="priceAlert" data-id="${p.id}">${ic('bell', 13)} ${T('حدد سعرك ونبّهني لما يوصله')}</a>`}</div>`}</div>`;
}
ACT.instInfo = el => { const v = +el.dataset.v;
  modal(`<h3>${T('التقسيط')}</h3><p class="small muted">${T('القيم التالية تقسيم مبدئي للسعر بدون فوائد. التكلفة النهائية والمصاريف الإدارية والفوائد تحددها شركة التمويل عند الموافقة، وتظهر لك قبل التأكيد.')}</p>
    ${table(['المدة','القسط التقريبي'], [6, 12, 18, 24].filter(m => m <= db.settings.installmentMaxMonths).map(m => [fmtNum(m) + ' ' + T('شهر'), fmtEGP(Math.ceil(v / m))]))}
    <p class="small">${T('الشركات المتاحة')}: ${Object.values(INSTALL_PROVIDERS).map(x => T(x)).join(SEP())}. ${T('التاجر يستلم كامل المبلغ من شركة التمويل، والقسط بينك وبين الشركة.')}</p><div class="row end"><button class="btn" data-act="closeModal">${T('إغلاق')}</button></div>`); };
ACT.priceAlert = el => { needLoginAct(); const p = getProduct(el.dataset.id); const cur = priceNow(p); const sug = Math.round(cur * 0.9 / 50) * 50;
  modal(`<h3>${T('نبّهني لما السعر يوصل')}</h3><p class="small muted">${T('السعر الحالي')}: <b>${fmtEGP(cur)}</b>. ${T('هيوصلك إشعار أول ما التاجر ينزّل السعر للرقم ده أو أقل، أو لو عمل خصم.')}</p><form data-form="priceAlert"><input type="hidden" name="pid" value="${p.id}"><div class="field"><label class="f">${T('السعر اللي يناسبك')}</label><input class="input" name="target" type="number" min="1" max="${cur - 1}" value="${sug}"></div><div class="row end"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('فعّل التنبيه')}</button></div></form>`); };
FORMS.priceAlert = d => { PriceAlerts.set(d.pid, d.target); closeModal(); toast(T('تم تفعيل تنبيه السعر'), 'ok'); };
ACT.paDel = el => { PriceAlerts.remove(el.dataset.id); toast(T('أُلغي التنبيه'), 'ok'); };

/* ---------- checkout installment box ---------- */
function installmentBox(total){ if (!db.settings.installmentsEnabled || !installmentOk(total)) return '';
  return `<div class="inst-box"><div class="grid g2"><div class="field"><label class="f">${T('شركة التقسيط')}</label><select class="input" name="provider">${Object.entries(INSTALL_PROVIDERS).map(([k, v]) => `<option value="${k}">${esc(T(v))}</option>`).join('')}</select></div>
    <div class="field"><label class="f">${T('المدة')}</label><select class="input" name="months">${[6, 12, 18, 24].filter(m => m <= db.settings.installmentMaxMonths).map(m => `<option value="${m}" ${m === 12 ? 'selected' : ''}>${fmtNum(m)} ${T('شهر')} — ${fmtEGP(Math.ceil(total / m))} ${T('تقريبًا')}</option>`).join('')}</select></div></div>
    <div class="small muted">${T('هتتحول لصفحة شركة التمويل للموافقة. الفوائد والمصاريف الإدارية تحددها الشركة وتظهر لك قبل التأكيد.')}</div></div>`; }

/* ---------- alerts page ---------- */
route('/alerts', () => { const u = needLogin(); const pa = PriceAlerts.mine().slice().sort((a, b) => (a.firedAt ? 1 : 0) - (b.firedAt ? 1 : 0) || b.t - a.t); const ss = Saved.mine();
  return `<div class="container" style="max-width:980px"><h1>${T('تنبيهاتي')}</h1>
  <div class="card"><h3>${T('تنبيهات الأسعار')}</h3>${pa.length ? table(['القطعة','السعر الحالي','السعر المطلوب','الحالة',''], pa.map(a => { const p = getProduct(a.productId) || db.products.find(x => x.id === a.productId) || {}; return [`<a href="#/p/${p.id}" class="row" style="gap:8px"><span class="thumb-s">${imgHTML((p.images || [])[0])}</span>${esc(L(p, 'title') || '')}</a>`, p.id ? fmtEGP(priceNow(p)) : '—', fmtEGP(a.target), a.firedAt ? (a.cancelled ? `<span class="pill">${T('القطعة لم تعد متاحة')}</span>` : `<span class="pill ok">${T('وصل للسعر')} ${fmtEGP(a.firedPrice)}</span>`) : `<span class="pill warn">${T('في الانتظار')}</span>`, `<button class="btn sm danger" data-act="paDel" data-id="${a.id}">${T('حذف')}</button>`]; })) : `<p class="muted small">${T('افتح أي قطعة بسعر ثابت واختار «حدد سعرك ونبّهني».')}</p>`}</div>
  <div class="card" style="margin-top:14px"><h3>${T('عمليات البحث المحفوظة')}</h3><p class="small muted">${T('بيوصلك إشعار لما تنزل قطعة جديدة تطابق بحثك.')}</p>${ss.length ? table(['البحث','الفلاتر','نتائج جديدة منذ الحفظ',''], ss.map(s => { const qs = new URLSearchParams(Object.assign({ q:s.q }, s.filters)).toString(); return [`<a class="gold" href="#/search?${qs}">${esc(s.q || T('بدون كلمات'))}</a>`, esc(Object.entries(s.filters || {}).filter(([, v]) => v).map(([k, v]) => k + ': ' + v).join(SEP()) || '—'), fmtNum(s.hits || 0), `<button class="btn sm danger" data-act="ssDel2" data-id="${s.id}">${T('حذف')}</button>`]; })) : `<p class="muted small">${T('ابحث عن أي حاجة واضغط «احفظ البحث».')}</p>`}</div></div>`; }, { live:true });
ACT.ssDel2 = el => { Saved.remove(el.dataset.id); toast(T('تم الحذف'), 'ok'); };

/* ---------- increment table ---------- */
ACT.incTable = () => { let prev = 0; const rows = INC_BANDS_DEFAULT.map(([lim, inc]) => { const r = [lim ? fmtEGP(prev) + ' – ' + fmtEGP(lim - 1) : T('من') + ' ' + fmtEGP(prev) + ' ' + T('فأكثر'), fmtEGP(inc)]; prev = lim; return r; });
  modal(`<h3>${T('جدول زيادة المزايدة')}</h3><p class="small muted">${T('أقل زيادة بتكبر مع سعر القطعة، زي دور المزادات العالمية. المزايدة لازم تكون مضاعفات الزيادة.')}${db.settings.incrementTable ? '' : ' <b>' + T('الجدول غير مفعّل حاليًا — كل مزاد له زيادة ثابتة يحددها التاجر.') + '</b>'}</p>${table(['السعر الحالي','أقل زيادة'], rows)}<div class="row end"><button class="btn" data-act="closeModal">${T('إغلاق')}</button></div>`); };

/* ---------- live auction room ---------- */
function bidderTag(a, b, u){ if (u && b.userId === u.id) return T('أنت'); const order = [...new Set(Auctions.bidsOf(a.id).slice().reverse().map(x => x.userId))]; return T('مزايد') + ' ' + fmtNum(order.indexOf(b.userId) + 1); }
route('/a/:id/live', ({ id }) => { const a = getAuction(id); if (!a) return notFound(); const p = db.products.find(x => x.id === a.productId) || {}; const u = me(); const bids = Auctions.bidsOf(a.id);
  const bidders = new Set(bids.map(b => b.userId)).size; const watchers = (db.watchlist || []).filter(w => w.auctionId === a.id).length; const leader = u && a.leaderId === u.id;
  const registered = u && a.participants.includes(u.id); const inc = incOf(a); const min = Auctions.minNext(a);
  let ctl = '';
  if (a.status === 'live'){
    if (!u) ctl = `<a class="btn gold block" href="#/login">${T('سجّل الدخول للمزايدة')}</a>`;
    else if (u.storeId === a.storeId) ctl = `<div class="lr-note">${T('أنت تابع للمتجر صاحب المزاد؛ المزايدة غير مسموحة.')}</div>`;
    else if (!registered) ctl = `<button class="btn gold block" data-act="aucRegister" data-id="${a.id}">${T('سجّل في المزاد')}</button>`;
    else ctl = `<form data-form="bid" class="lr-bid"><input type="hidden" name="aid" value="${a.id}"><div class="lr-quick">${[1, 2, 5].map(k => { const v = (a.bidCount ? a.currentPrice : a.startPrice - inc) + inc * k; return `<button type="button" class="lr-q" data-act="bidQuick" data-v="${v}">${fmtEGP(v)}</button>`; }).join('')}</div>
      <div class="lr-row"><input class="input" id="bid-in" name="amount" type="number" min="${min}" step="${inc}" value="${min}"><button class="btn gold lr-go" ${leader ? 'disabled' : ''}>${T(leader ? 'أنت الأعلى' : 'زايد الآن')}</button></div></form>`;
  } else if (a.status === 'scheduled') ctl = `<div class="lr-note">${T('المزاد لم يبدأ بعد.')}</div>${u && !registered && u.storeId !== a.storeId ? `<button class="btn gold block" data-act="aucRegister" data-id="${a.id}">${T('سجّل في المزاد')}</button>` : ''}`;
  else if (a.status === 'ended') ctl = u && a.winnerId === u.id ? `<div class="lr-win">🏆 ${T('مبروك! أنت الفائز.')}</div><a class="btn gold block" href="#/pay/${a.orderId}">${T('ادفع الآن')}</a>` : `<div class="lr-note">${T('انتهى المزاد وتم البيع بسعر')} ${fmtEGP(a.currentPrice)}</div>`;
  else ctl = `<div class="lr-note">${esc(lbl(AUCTION_STATUS, a.status))}</div>`;
  return `<div class="lr"><div class="lr-top"><a href="#/a/${a.id}" class="lr-back">${T('صفحة المزاد')}</a><b class="lr-title">${esc(L(p, 'title'))}</b>${a.status === 'live' ? `<span class="lr-live"><i></i>${LANG === 'en' ? 'Live' : T('مباشر')}</span>` : pill(AUCTION_STATUS, a.status)}<span class="lr-stat">${ic('users', 14)} ${fmtNum(bidders)} ${LANG === 'en' ? (bidders === 1 ? 'bidder' : 'bidders') : T('مزايد')}</span><span class="lr-stat">${ic('eye', 14)} ${fmtNum(watchers)} ${T('متابع')}</span></div>
    <div class="lr-grid">
      <div class="lr-lot"><div class="lr-img">${imgHTML((p.images || [])[0])}</div><div class="lr-meta"><div>${esc(lbl(CONDITIONS, p.condition))} • ${esc(TX(p.material || ''))}</div><div>${esc(TX(p.age || ''))}${p.origin ? ' • ' + esc(TX(p.origin)) : ''}</div><div>${esc(L(getStore(a.storeId), 'name'))} ${trustPill(storeTrust(a.storeId))}</div><a class="gold small" href="#/passport/${p.id}">${T('جواز القطعة')} ${passportCode(p)}</a></div></div>
      <div class="lr-stage"><div class="lr-lbl">${T(a.bidCount ? 'أعلى مزايدة' : 'السعر الافتتاحي')}</div><div class="lr-price ${bids[0] && now() - bids[0].t < 3000 ? 'pulse' : ''}">${fmtEGP(a.currentPrice)}</div>
        <div class="lr-lead">${a.bidCount ? (leader ? `<span class="ok-t">✓ ${T('مزايدتك الأعلى')}</span>` : u && bids.some(b => b.userId === u.id) ? `<span class="bad-t">${T('تم تجاوز مزايدتك')}</span>` : T('الأعلى') + ': ' + bidderTag(a, bids[0], u)) : T('لا توجد مزايدات بعد')}</div>
        ${a.status === 'live' ? `<div class="lr-cd"><span class="lr-lbl">${T('ينتهي خلال')}</span><div class="countdown" data-end="${a.endAt}"></div></div>` : a.status === 'scheduled' ? `<div class="lr-cd"><span class="lr-lbl">${T('يبدأ خلال')}</span><div class="countdown" data-end="${a.startAt}"></div></div>` : ''}
        <div class="lr-info">${T('أقل زيادة')} ${fmtEGP(inc)} • <a href="javascript:void 0" data-act="incTable">${T('جدول الزيادة')}</a> • ${!a.reserve ? T('بدون سعر احتياطي') : (a.bidCount && a.currentPrice >= a.reserve ? T('تم بلوغ السعر الاحتياطي') : T('لم يُبلغ السعر الاحتياطي'))}</div>
        ${ctl}<div class="lr-fine">${T('أي مزايدة في آخر')} ${fmtNum(db.settings.antiSnipeSeconds / 60)} ${T('دقيقة تمدد المزاد تلقائيًا. المزايدة ملزمة.')}</div></div>
      <div class="lr-feed"><div class="lr-lbl">${T('المزايدات')} (${fmtNum(a.bidCount)})</div><div class="lr-list">${bids.slice(0, 30).map((b, i) => `<div class="lr-b ${i === 0 ? 'top' : ''} ${now() - b.t < 4000 ? 'fresh' : ''}"><span>${esc(bidderTag(a, b, u))}${b.auto ? ` <em>${T('آلية')}</em>` : ''}</span><b>${fmtEGP(b.amount)}</b><span class="t">${new Date(b.t).toLocaleTimeString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { hour:'2-digit', minute:'2-digit', second:'2-digit' })}</span></div>`).join('') || `<div class="lr-note">${T('كن أول من يزايد.')}</div>`}</div></div>
    </div></div>`; }, { live:true });

/* ---------- auction catalog (PDF) ---------- */
function catalogLots(lots, title, sub){
  const items = lots.map((a, i) => { const p = db.products.find(x => x.id === a.productId) || {}; const st = getStore(a.storeId) || {};
    return `<div class="cat-lot"><div class="cat-img">${imgHTML((p.images || [])[0])}</div><div class="cat-body"><div class="cat-no">${T('القطعة')} ${fmtNum(i + 1)}</div><b class="cat-t">${esc(L(p, 'title') || '')}</b>
      <dl class="cat-dl"><dt>${T('القسم')}</dt><dd>${esc(L(db.categories.find(c => c.id === p.catId) || {}, 'name') || '—')}</dd><dt>${T('الحالة')}</dt><dd>${esc(lbl(CONDITIONS, p.condition))}</dd><dt>${T('الخامة')}</dt><dd>${esc(TX(p.material || '—'))}</dd><dt>${T('العمر التقريبي')}</dt><dd>${esc(TX(p.age || '—'))}</dd><dt>${T('الأبعاد')}</dt><dd>${esc(TX(p.dims || '—'))}</dd><dt>${T('المتجر')}</dt><dd>${esc(L(st, 'name') || '')}</dd></dl>
      <div class="cat-price"><span>${T('السعر الافتتاحي')}: <b>${fmtEGP(a.startPrice)}</b></span><span>${T('السعر الاحتياطي')}: ${a.reserve ? T('يوجد') : T('لا يوجد')}</span>${depositFor(a) ? `<span>${T('تأمين المزايدة')}: ${fmtEGP(depositFor(a))}</span>` : ''}</div>
      <div class="cat-foot"><span>${fmtDT(a.startAt)}</span><span>${T('جواز')} ${passportCode(p)}</span></div></div></div>`; }).join('');
  return `<div class="container doc" style="max-width:980px">${printBar('#/auctions')}<div class="card rp">${docHead(title, '', fmtD(now()), sub)}
    ${items ? `<div class="cat-grid">${items}</div>` : `<div class="empty">${T('لا توجد مزادات في هذا الكتالوج.')}</div>`}
    <div class="cat-terms"><b>${T('شروط المزايدة')}</b><ul><li>${T('المزايدة ملزمة، وتُسجل بختم زمني من الخادم وسلسلة تحقق لا تقبل التعديل.')}</li><li>${T('أي مزايدة في آخر')} ${fmtNum(db.settings.antiSnipeSeconds / 60)} ${T('دقيقة تمدد المزاد تلقائيًا.')}</li><li>${T('أقل زيادة حسب جدول الزيادة المعلن على المنصة.')}</li><li>${T('القطع التي يبلغ سعرها الافتتاحي')} ${fmtEGP(db.settings.depositMinStart)} ${T('أو أكثر تتطلب تأمين مزايدة')} ${fmtNum(db.settings.depositPercent)}% ${T('يُرد لغير الفائزين.')}</li><li>${T('الفائز يسدد خلال')} ${fmtNum(db.settings.auctionPaymentHours)} ${T('ساعة.')}</li><li>${T('البيانات الواردة في الكتالوج مقدمة من التجار؛ المنصة وسيط وليست جهة اعتماد للأصالة.')}</li></ul></div></div></div>`;
}
route('/events/:id/catalog', ({ id }) => { const ev = db.events.find(e => e.id === id); if (!ev) return notFound(); return catalogLots(ev.lots.map(getAuction).filter(Boolean), T('كتالوج المزاد'), LS(ev, 'title') + ' — ' + fmtDT(ev.startAt)); });
route('/auctions/catalog', () => catalogLots(db.auctions.filter(a => ['live','scheduled'].includes(a.status)).sort((a, b) => a.startAt - b.startAt), T('كتالوج المزادات'), T('المزادات الجارية والقادمة')));

/* ---------- one-step payment after winning ---------- */
function savedCard(u){ const o = db.orders.filter(x => x.buyerId === u.id && x.payment.method === 'card' && x.payment.status === 'paid').sort((a, b) => b.createdAt - a.createdAt)[0]; return o ? { last4:String(4417 + (hashStr(u.id).charCodeAt(0) % 500)).slice(-4) } : null; }
function oneClickPay(pending){ const u = me(); if (!u || !pending.length) return ''; const c = savedCard(u); const auc = pending.find(o => o.source === 'auction');
  const due = Math.min(...pending.map(o => o.dueAt || Infinity));
  return `<div class="oneclick">${auc ? `<div class="small">${T('مهلة سداد المزاد')}: <b class="cd-inline" data-end="${due}">${cdText(due)}</b></div>` : ''}${c ? `<button class="btn gold block lg" data-act="pay1" data-ids="${pending.map(o => o.id).join(',')}">${T('ادفع الآن بالبطاقة المحفوظة')} <bdi dir="ltr">•••• ${c.last4}</bdi></button><div class="small muted" style="text-align:center">${T('خطوة واحدة — محاكاة لبوابة الدفع')}</div>` : ''}</div>`; }
ACT.pay1 = el => { const ids = el.dataset.ids.split(','); Payments.callback(ids, true); toast(T('تم الدفع بنجاح'), 'ok'); location.hash = '#/order/' + ids[0]; };
let __winHTML = '';
function renderWinBar(){ let host = document.getElementById('win-bar'); if (!host){ host = document.createElement('div'); host.id = 'win-bar'; document.body.appendChild(host); }
  const u = me(); let html = '';
  if (u && !/^\/(pay|login|invoice|waybill)/.test(CURRENT.path || '')){ const o = db.orders.find(x => x.buyerId === u.id && x.source === 'auction' && x.status === 'pending_payment' && (x.dueAt || 0) > now());
    if (o) html = `<div class="winbar">🏆 <span>${T('فزت بمزاد')} «${esc(T((o.items[0] || {}).title) || '')}» — ${T('ادفع خلال')} <b class="cd-inline" data-end="${o.dueAt}">${cdText(o.dueAt)}</b></span><a class="btn gold sm" href="#/pay/${o.id}">${T('ادفع الآن')}</a></div>`; }
  if (html !== __winHTML){ __winHTML = html; host.innerHTML = html; } }
const _renderV5 = render;
render = function(){ _renderV5(); try { renderWinBar(); } catch(e){ console.error(e); } };

/* ---------- seller: per-piece insights ---------- */
route('/seller/insights', (_, q) => { sellerGuard('seller.products'); const st = myStore(); const prods = db.products.filter(p => p.storeId === st.id && !p.deleted);
  const rows = prods.map(p => ({ p, s:pieceStats(p) })); const sort = q.sort || 'v30'; rows.sort((a, b) => (b.s[sort] || 0) - (a.s[sort] || 0));
  const tot = rows.reduce((t, r) => ({ v30:t.v30 + r.s.v30, interest:t.interest + r.s.interest, chats:t.chats + r.s.chats, offers:t.offers + r.s.offers }), { v30:0, interest:0, chats:0, offers:0 });
  const sel = q.p ? rows.find(r => r.p.id === q.p) : null;
  const th = (k, l) => `<a href="#/seller/insights?sort=${k}" class="${sort === k ? 'gold' : ''}">${T(l)}</a>`;
  const tips = r => { const s = r.s; const t = []; if (r.p.status === 'active' && s.v30 === 0) t.push('مفيش مشاهدات آخر 30 يوم: حسّن العنوان والصورة الأولى، أو ميّزها في الصفحة الرئيسية.');
    if (s.v30 >= 40 && s.interest === 0) t.push('مشاهدات كتير من غير أي اهتمام: غالبًا السعر أعلى من المتوقع أو الصور مش كفاية. راجع أرشيف أسعار البيع.');
    if (s.alerts >= 1) t.push(s.alerts + ' مشترٍ حاطط تنبيه سعر على القطعة — خصم بسيط ممكن يبيعها.');
    if (s.offers >= 2) t.push('القطعة عليها عروض أسعار متكررة: فكّر في عرض مضاد قريب من السعر.');
    if (s.chats >= 2 && !s.sold) t.push('أسئلة كتير في الرسائل: ضيف التفاصيل اللي بتتسأل عليها في الوصف.');
    return t.length ? t : ['أداء القطعة طبيعي.']; };
  return portal('seller', 'seller/insights', `<h1>${T('إحصائيات القطع')}</h1><p class="small muted">${T('المشاهدات تُحسب مرة لكل زيارة لصفحة القطعة. «الاهتمام» = مفضلة + متابعة + سلة + رسائل + عروض + معاينات.')}</p>
    <div class="kpis">${kpi('مشاهدات آخر 30 يوم', fmtNum(tot.v30))}${kpi('إجمالي الاهتمام', fmtNum(tot.interest))}${kpi('محادثات', fmtNum(tot.chats))}${kpi('عروض أسعار', fmtNum(tot.offers))}</div>
    ${sel ? `<div class="card" style="margin:14px 0"><div class="row between"><h3 style="margin:0">${esc(L(sel.p, 'title'))}</h3><a href="#/seller/insights?sort=${sort}">${T('إغلاق')}</a></div><div class="small muted">${T('المشاهدات اليومية — آخر 14 يوم')}</div>${miniBars(sel.s.series, 560, 90)}
      <div class="grid g4 small" style="margin-top:8px"><div>${T('مفضلة')}: <b>${fmtNum(sel.s.favs)}</b></div><div>${T('متابعة سعر')}: <b>${fmtNum(sel.s.watch)}</b></div><div>${T('في السلة')}: <b>${fmtNum(sel.s.carts)}</b></div><div>${T('تنبيهات سعر')}: <b>${fmtNum(sel.s.alerts)}</b></div></div>
      <ul class="small" style="margin:10px 0 0">${tips(sel).map(t => `<li>${T(t)}</li>`).join('')}</ul></div>` : ''}
    <div class="tablewrap"><table><tr><th>${T('القطعة')}</th><th>${th('v7', 'مشاهدات 7 أيام')}</th><th>${th('v30', 'مشاهدات 30 يوم')}</th><th>${T('آخر 14 يوم')}</th><th>${th('favs', 'مفضلة')}</th><th>${th('carts', 'سلة')}</th><th>${th('chats', 'رسائل')}</th><th>${th('offers', 'عروض')}</th><th>${th('rate', 'نسبة الاهتمام')}</th></tr>
    ${rows.map(r => `<tr class="${sel && sel.p.id === r.p.id ? 'on' : ''}"><td><a href="#/seller/insights?sort=${sort}&p=${r.p.id}" class="row" style="gap:8px"><span class="thumb-s">${imgHTML(r.p.images[0])}</span><span>${esc(L(r.p, 'title'))}<br><span class="small muted">${esc(lbl(PRODUCT_STATUS, r.p.status) || r.p.status)}</span></span></a></td><td>${fmtNum(r.s.v7)}</td><td>${fmtNum(r.s.v30)}</td><td>${miniBars(r.s.series)}</td><td>${fmtNum(r.s.favs)}</td><td>${fmtNum(r.s.carts)}</td><td>${fmtNum(r.s.chats)}</td><td>${fmtNum(r.s.offers)}</td><td>${fmtNum(r.s.rate)}%</td></tr>`).join('')}</table></div>`); }, { live:true });

/* ---------- seller: team with roles ---------- */
route('/seller/team', () => { sellerGuard('seller.team'); const st = myStore(); const owner = getUser(st.ownerId); const emps = st.employees.map(getUser).filter(Boolean);
  return portal('seller', 'seller/team', `<h1>${T('الفريق')}</h1><p class="small muted">${T('الحد في باقتك')}: ${fmtNum(planOf(st).team)} ${T('بما فيهم المالك')}. ${T('اختار لكل موظف الدور المناسب — كل دور يشوف الصفحات الخاصة بشغله بس.')}</p>
    ${table(['الاسم','البريد','الدور','الصلاحيات','الحالة',''], [[esc(owner.name), esc(owner.email), T('صاحب متجر'), T('كل الصلاحيات'), `<span class="pill ok">${T('نشط')}</span>`, '']].concat(emps.map(e => { const r = storeRoleOf(e); return [esc(e.name), esc(e.email), `<select class="input sm" data-change="empRole" data-id="${e.id}">${Object.entries(STORE_ROLES).map(([k, v]) => `<option value="${k}" ${k === r ? 'selected' : ''}>${T(v.ar)}</option>`).join('')}</select>`, `<span class="small">${(STORE_ROLES[r] || { perms:[] }).perms.filter(p => p !== 'seller.dashboard').map(p => T(SELLER_PERMS[p])).join(SEP())}</span>`, `<span class="pill ${e.status === 'active' ? 'ok' : 'bad'}">${T(e.status === 'active' ? 'نشط' : 'موقوف')}</span>`, `<button class="btn sm danger" data-act="rmEmp" data-id="${e.id}">${T('إزالة')}</button>`]; })))}
    <form class="card" data-form="addEmp" style="margin-top:12px;max-width:720px"><h3>${T('إضافة موظف')}</h3><div class="grid g2"><div class="field"><label class="f">${T('الاسم')}</label><input class="input" name="name"></div><div class="field"><label class="f">${T('البريد')}</label><input class="input" name="email" type="email"></div><div class="field"><label class="f">${T('الموبايل')}</label><input class="input" name="phone"></div><div class="field"><label class="f">${T('الدور')}</label><select class="input" name="role">${Object.entries(STORE_ROLES).map(([k, v]) => `<option value="${k}">${T(v.ar)}</option>`).join('')}</select></div></div><button class="btn primary">${T('إضافة')}</button></form>
    <div class="card small" style="margin-top:12px"><b>${T('الأدوار')}</b><ul style="margin:6px 0 0">${Object.values(STORE_ROLES).map(v => `<li><b>${T(v.ar)}</b>: ${v.perms.filter(p => p !== 'seller.dashboard').map(p => T(SELLER_PERMS[p])).join(SEP())}</li>`).join('')}</ul></div>`); });
ACT.empRole = el => { SellerSvc.setEmployeeRole(el.dataset.id, el.value); toast(T('تم تغيير الدور'), 'ok'); };

/* ---------- admin: financial reports ---------- */
route('/admin/fin-reports', (_, q) => { adminGuard('finance.view'); const r = periodRange(q); const f = finReport(r); const tr = finTrend(6); const mx = Math.max(1, ...tr.map(x => x.gmv));
  const n = new Date(); const y = +(q.y || n.getFullYear()); const p = q.p || 'm';
  const sel = `<form class="row no-print" data-form="finPeriod" style="gap:8px;flex-wrap:wrap"><select class="input sm" name="p">${[['m','شهري'],['q','ربع سنوي'],['year','سنوي']].map(([k, l]) => `<option value="${k}" ${p === k ? 'selected' : ''}>${T(l)}</option>`).join('')}</select><select class="input sm" name="y">${[n.getFullYear() - 1, n.getFullYear()].map(v => `<option ${v === y ? 'selected' : ''}>${v}</option>`).join('')}</select>${p === 'm' ? `<select class="input sm" name="m">${Array.from({ length:12 }, (_, i) => `<option value="${i + 1}" ${(+(q.m || n.getMonth() + 1)) === i + 1 ? 'selected' : ''}>${String(i + 1).padStart(2, '0')}</option>`).join('')}</select>` : p === 'q' ? `<select class="input sm" name="q">${[1, 2, 3, 4].map(v => `<option value="${v}" ${(+(q.q || Math.floor(n.getMonth() / 3) + 1)) === v ? 'selected' : ''}>Q${v}</option>`).join('')}</select>` : ''}<button class="btn sm">${T('عرض')}</button></form>`;
  return portal('admin', 'admin/fin-reports', `<div class="row between"><h1>${T('التقارير المالية')} — ${r.label}</h1><div class="row no-print" style="gap:6px"><button class="btn sm" data-act="finCsv" data-k="summary" data-q="${esc(JSON.stringify(q))}">${T('الملخص Excel')}</button><button class="btn sm" data-act="finCsv" data-k="stores" data-q="${esc(JSON.stringify(q))}">${T('المتاجر Excel')}</button><button class="btn sm" data-act="finCsv" data-k="orders" data-q="${esc(JSON.stringify(q))}">${T('الطلبات Excel')}</button><button class="btn sm primary" data-act="print">${T('طباعة / PDF')}</button></div></div>${sel}
    <div class="kpis" style="margin-top:12px">${kpi('إجمالي المبيعات (GMV)', fmtEGP(f.gmv))}${kpi('عدد الطلبات المدفوعة', fmtNum(f.paid.length))}${kpi('متوسط قيمة الطلب', fmtEGP(f.aov))}${kpi('إيرادات المنصة', fmtEGP(f.platform))}</div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>${T('إيرادات المنصة')}</h3>${table(['البند','القيمة'], [[T('العمولات'), fmtEGP(f.commission)], [T('اشتراكات الباقات'), fmtEGP(f.subs)], [T('البانرات الإعلانية'), fmtEGP(f.banners)], [T('التمييز في الصفحة الرئيسية'), fmtEGP(f.featured)], [T('رسوم تأمين الشحنات'), fmtEGP(f.insurance)], [`<b>${T('الإجمالي')}</b>`, `<b>${fmtEGP(f.platform)}</b>`], [T('ضريبة القيمة المضافة المقدّرة') + ' (' + fmtNum(db.settings.vatOnCommission) + '%)', fmtEGP(f.vat)], [T('تأمينات مزايدة مُصادرة (مستحقة للتجار)'), fmtEGP(f.forfeits)]])}</div>
      <div class="card"><h3>${T('حركة الأموال')}</h3>${table(['البند','القيمة'], [[T('الخصومات الممنوحة من التجار'), fmtEGP(f.discounts)], [T('رسوم الشحن المحصلة'), fmtEGP(f.shipping)], [T('المبالغ المستردة للمشترين'), fmtEGP(f.refunds)], [T('تسويات مدفوعة للتجار'), fmtEGP(f.payoutsPaid)], [T('تسويات قيد الطلب (الآن)'), fmtEGP(f.payoutsPending)]])}</div></div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>${T('آخر 6 شهور')}</h3><div class="trend">${tr.map(x => `<div class="tb"><div class="bar" style="height:${Math.max(2, x.gmv / mx * 120)}px" title="${fmtEGP(x.gmv)}"><i style="height:${x.gmv ? Math.max(2, x.platform / x.gmv * 100) : 0}%"></i></div><span>${x.label.slice(0, 2)}</span></div>`).join('')}</div><div class="small muted"><span class="lg-dot b"></span> ${T('المبيعات')} <span class="lg-dot g"></span> ${T('إيراد المنصة')}</div></div>
      <div class="card"><h3>${T('حسب طريقة الدفع')}</h3>${table(['الطريقة','عدد','القيمة'], Object.entries(f.byMethod).map(([k, v]) => [esc(lbl(PAY_METHODS, k)), fmtNum(v.n), fmtEGP(v.amt)]))}</div></div>
    <div class="card" style="margin-top:14px"><h3>${T('حسب المتجر')}</h3>${table(['المتجر','طلبات','المبيعات','العمولة','صافي التاجر','اشتراكات وإعلانات'], f.byStore.map(x => [esc(L(x.s, 'name')), fmtNum(x.n), fmtEGP(x.sales), fmtEGP(x.commission), fmtEGP(x.net), fmtEGP(x.subs)]))}</div>
    <p class="small muted" style="margin-top:10px">${T('الأرقام محسوبة من بيانات المنصة. ضريبة القيمة المضافة تقديرية على إيرادات المنصة، ويجب مراجعة المعالجة الضريبية مع المحاسب القانوني قبل الإقرار.')}</p>`); }, { live:true });
FORMS.finPeriod = d => { location.hash = '#/admin/fin-reports?' + new URLSearchParams(d).toString(); };
ACT.finCsv = el => { const q = JSON.parse(el.dataset.q || '{}'); const r = periodRange(q); const f = finReport(r); const k = el.dataset.k;
  if (k === 'summary') downloadCSV('finance-summary-' + r.label.replace(/\W/g, '-') + '.csv', [['Item','البند','EGP'], ['GMV','إجمالي المبيعات', f.gmv], ['Paid orders','الطلبات المدفوعة', f.paid.length], ['Commission','العمولات', f.commission], ['Subscriptions','الاشتراكات', f.subs], ['Banners','البانرات', f.banners], ['Featured','التمييز', f.featured], ['Shipment insurance','تأمين الشحنات', f.insurance], ['Platform revenue','إيرادات المنصة', f.platform], ['Estimated VAT','ضريبة القيمة المضافة المقدرة', f.vat], ['Discounts','الخصومات', f.discounts], ['Shipping','الشحن', f.shipping], ['Refunds','المستردات', f.refunds], ['Payouts paid','التسويات المدفوعة', f.payoutsPaid], ['Forfeited deposits','تأمينات مصادرة', f.forfeits]]);
  if (k === 'stores') downloadCSV('finance-stores-' + r.label.replace(/\W/g, '-') + '.csv', [['Store','Tax ID','Orders','Sales','Commission','Seller net','Subscriptions & ads']].concat(f.byStore.map(x => [x.s.name_ar, x.s.taxId || '', x.n, x.sales, x.commission, x.net, x.subs])));
  if (k === 'orders') downloadCSV('finance-orders-' + r.label.replace(/\W/g, '-') + '.csv', [['Order','Paid at','Store','Method','Subtotal','Discount','Shipping','Total','Commission','VAT on commission','Seller net','Invoice']].concat(f.paid.map(o => [o.id, new Date(o.paidAt || o.createdAt).toISOString().slice(0, 16).replace('T', ' '), (getStore(o.storeId) || {}).name_ar, o.payment.method, o.subtotal, o.discount || 0, o.shipping || 0, o.total, o.commission || 0, round2((o.commission || 0) * db.settings.vatOnCommission / 100), o.sellerNet || 0, o.invoiceNo || ''])));
  toast(T('تم التصدير — يفتح في Excel'), 'ok'); };

/* ---------- policies & terms (formal draft) ---------- */
const LEGAL_TABS = [['terms','شروط الاستخدام'],['privacy','سياسة الخصوصية'],['returns','الإرجاع والاسترداد'],['auctions','قواعد المزادات'],['sellers','سياسة التجار والعمولات'],['content','الرسائل والمحتوى'],['prohibited','القطع المحظورة']];
function legalBody(tab){ const s = db.settings; const n = fmtNum; const L1 = items => `<ol class="legal-ol">${items.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const B = {
  terms: L1([
    'أنتيكات ماركت منصة إلكترونية وسيطة تتيح للتجار المسجلين عرض التحف والمقتنيات وبيعها بسعر ثابت أو بالمزاد، وتتيح للمستخدمين الشراء والمزايدة. ولا تُعد المنصة بائعًا ولا مالكًا للقطع المعروضة ما لم يُنص على خلاف ذلك صراحةً.',
    'يُشترط لاستخدام خدمات الشراء والمزايدة أن يكون المستخدم بالغًا سن الرشد القانوني (21 سنة ميلادية)، وأن تكون بيانات التسجيل صحيحة ومحدّثة. ويتحمل المستخدم مسؤولية الحفاظ على سرية بيانات الدخول وكل ما يتم من خلال حسابه.',
    'البيانات الواردة في صفحات القطع — ومنها العمر التقريبي والمنشأ والحالة والتوثيق — مقدمة من التاجر وعلى مسؤوليته. و«جواز القطعة» سجل لما قُيّد على المنصة من بيانات وأحداث، ولا يُعد شهادة أصالة أو سندًا للملكية القانونية.',
    'تتم جميع المدفوعات عبر بوابات دفع مرخصة، ولا تحتفظ المنصة ببيانات البطاقات البنكية. وتُحتجز قيمة الطلب لحين انقضاء مدة الفحص (' + n(s.inspectionHours || 0) + ' ساعة من الاستلام) قبل تحويلها للتاجر.',
    'يُحظر التحايل على المنصة بإتمام البيع خارجها، أو تبادل بيانات التواصل قبل إتمام الشراء، أو المزايدة الصورية، أو انتحال الصفة. ويحق للمنصة عند ثبوت المخالفة إيقاف الحساب أو تقييده، دون إخلال بحقها في المطالبة بالتعويض.',
    'تخضع هذه الشروط لأحكام القانون المصري، ومنها قانون حماية المستهلك رقم 181 لسنة 2018، وقانون التوقيع الإلكتروني رقم 15 لسنة 2004، وتختص المحاكم المصرية المختصة بنظر ما ينشأ عنها من منازعات.',
    'يحق للمنصة تعديل هذه الشروط، ويُخطر المستخدمون بالتعديلات الجوهرية قبل سريانها بسبعة أيام على الأقل، ويُعد الاستمرار في استخدام المنصة بعد السريان قبولًا لها.']),
  privacy: L1([
    'تُعالج البيانات الشخصية وفقًا لقانون حماية البيانات الشخصية رقم 151 لسنة 2020 ولائحته التنفيذية، وللأغراض المحددة في هذه السياسة دون غيرها.',
    'البيانات التي نجمعها: الاسم، رقم الهاتف، البريد الإلكتروني، عنوان الشحن، بيانات التحقق من الهوية للمزايدين والتجار، وسجل الطلبات والمزايدات والرسائل المتبادلة داخل المنصة.',
    'أغراض المعالجة: تنفيذ الطلبات والشحن، التحقق من الهوية، منع الاحتيال وغسل الأموال، تسوية النزاعات، الوفاء بالالتزامات الضريبية والقانونية، وتحسين الخدمة.',
    'لا تُفصح المنصة عن بيانات المشتري للتاجر إلا بالقدر اللازم لتنفيذ الطلب وشحنه، ولا تُباع البيانات الشخصية لأي طرف ثالث.',
    'الرسائل المتبادلة داخل المنصة قد تخضع للمراجعة الآلية والبشرية لأغراض الحماية من الاحتيال، وتُراجع الصور المرسلة في الرسائل قبل وصولها للطرف الآخر.',
    'للمستخدم الحق في الاطلاع على بياناته وتصحيحها وطلب حذفها، ما لم يتعارض الحذف مع التزام قانوني بالاحتفاظ بها، وذلك بطلب عبر مركز المساعدة.',
    'يُحتفظ بالسجلات المالية والفواتير للمدد المقررة في قوانين الضرائب، وتُحذف بيانات التحقق من الهوية أو تُجهّل بانقضاء الغرض منها.']),
  returns: L1([
    'يحق للمشتري طلب إرجاع القطعة خلال ' + n(s.returnDays) + ' يومًا من تاريخ الاستلام، وفقًا لأحكام قانون حماية المستهلك، شريطة أن تكون بالحالة التي سُلّمت بها.',
    'إذا ثبت أن القطعة غير مطابقة للوصف المعلن، أو بها عيب لم يُفصح عنه، أو تلفت أثناء الشحن، يتحمل التاجر تكلفة الشحن في الاتجاهين ويُرد كامل المبلغ.',
    'في غير حالات عدم المطابقة يتحمل المشتري تكلفة شحن الإرجاع، ويُرد إليه ثمن القطعة بعد استلام التاجر لها والتحقق من حالتها.',
    'يُرد المبلغ بنفس وسيلة الدفع الأصلية خلال المدة المقررة قانونًا من تاريخ قبول الإرجاع، وفي حالة التقسيط تتولى شركة التمويل تسوية الأقساط وفق تعاقدها مع المشتري.',
    'إذا رفض التاجر طلب الإرجاع، يحق للمشتري فتح نزاع تفصل فيه المنصة بعد الاطلاع على الصور والمراسلات وتقرير الفحص إن وُجد، ويكون قرارها ملزمًا للطرفين في حدود قيمة الطلب.',
    'لا يسري الحق في الإرجاع على القطع التي أُعلن صراحةً قبل الشراء أنها تُباع «بحالتها» مع بيان العيوب المعروفة، إلا في حالة عدم المطابقة لما أُعلن.']),
  auctions: L1([
    'التسجيل في المزاد مشروط بتوثيق رقم الهاتف والهوية. وتتطلب المزادات التي يبلغ سعرها الافتتاحي ' + fmtEGP(s.depositMinStart) + ' فأكثر سداد تأمين مزايدة بنسبة ' + n(s.depositPercent) + '% من السعر الافتتاحي.',
    'المزايدة إيجاب ملزم لا يجوز الرجوع فيه، وتُسجل كل مزايدة بختم زمني من الخادم ضمن سلسلة تحقق لا تقبل التعديل.',
    'تلتزم المزايدات بجدول الزيادة المعلن على المنصة، وتكون كل مزايدة من مضاعفات الحد الأدنى للزيادة المقرر لشريحة السعر الحالية.',
    'أي مزايدة تُقدم في آخر ' + n(s.antiSnipeSeconds / 60) + ' دقيقة من المزاد تمدد موعد انتهائه تلقائيًا، منعًا للمزايدة في اللحظة الأخيرة.',
    'يرسو المزاد على صاحب أعلى مزايدة إذا بلغت السعر الاحتياطي إن وُجد. ويلتزم الفائز بالسداد خلال ' + n(s.auctionPaymentHours) + ' ساعة، ويُخصم تأمين المزايدة من الثمن.',
    'إذا لم يسدد الفائز خلال المهلة يُصادر تأمين المزايدة تعويضًا للتاجر، وتُسجل عليه مخالفة قد تؤدي إلى حرمانه من المزايدة. ويُرد التأمين كاملًا لغير الفائزين تلقائيًا.',
    'يُحظر على التاجر وموظفيه وذويهم المزايدة على مزادات المتجر، وتُرصد أنماط المزايدة الصورية والتواطؤ، ويترتب على ثبوتها إلغاء المزاد وإيقاف الحسابات المتورطة.']),
  sellers: L1([
    'يلتزم التاجر بتقديم مستندات التوثيق المطلوبة (السجل التجاري والبطاقة الضريبية وإثبات الهوية)، وبتحديثها عند انتهائها.',
    'يُحظر اتخاذ اسم للمتجر يتضمن اسم المنصة أو جزءًا منه، أو أي لفظ يوحي بصفة رسمية أو بالتبعية للمنصة.',
    'تستحق المنصة عمولة على البيع المباشر بنسبة ' + n(s.commissionDirect) + '% وعلى المزادات بنسبة ' + n(s.commissionAuction) + '% من صافي قيمة البيع بعد الخصم، ما لم تنص باقة الاشتراك على نسبة مختلفة، وتُضاف ضريبة القيمة المضافة وفقًا للقانون رقم 67 لسنة 2016.',
    'يلتزم التاجر بصحة البيانات المعلنة عن القطعة، ويتحمل وحده المسؤولية القانونية عن مصدرها وملكيتها ومشروعية تداولها.',
    'تُحوّل مستحقات التاجر بعد انقضاء مدة الفحص وخصم العمولة والرسوم، وفق جدول التسويات المعلن في لوحة التاجر.',
    'تُصدر المنصة الفواتير الإلكترونية نيابة عن التاجر المسجل في ضريبة القيمة المضافة، ويظل التاجر مسؤولًا عن إقراراته الضريبية.',
    'يحق للمنصة تعليق الإعلانات أو المتجر عند الاشتباه في مخالفة، مع إخطار التاجر بالسبب وإتاحة الفرصة له لتقديم ما يثبت سلامة موقفه.']),
  content: L1([
    'تُتاح الرسائل داخل المنصة للتواصل بشأن القطع المعروضة فقط. وتُخفى أرقام الهواتف والروابط والبريد الإلكتروني تلقائيًا قبل إتمام الشراء حمايةً للطرفين.',
    'تُراجع جميع الصور المرسلة في الرسائل قبل وصولها للطرف الآخر، وتُرفض الصور التي تتضمن بيانات تواصل أو محتوى غير لائق أو مستندات شخصية، وتُحذف الصورة المرفوضة نهائيًا.',
    'تُحتسب محاولات تبادل بيانات التواصل خارج المنصة مخالفة، ويُحال الحساب للمراجعة عند تكرارها ' + n(s.leakAttemptsToReport) + ' مرات.',
    'يُحظر نشر محتوى مسيء أو مضلل أو منتهك لحقوق الملكية الفكرية في صفحات القطع أو التقييمات أو الرسائل.',
    'يحق للمنصة الاطلاع على المحادثات عند فتح نزاع أو بلاغ، وذلك في حدود ما يلزم للفصل فيه.']),
  prohibited: L1([
    'يُحظر عرض أو بيع أو المزايدة على الآثار الخاضعة لقانون حماية الآثار رقم 117 لسنة 1983 وتعديلاته، أو أي قطعة يُشتبه في كونها أثرية دون مستندات ملكية وتصريح من الجهات المختصة.',
    'يُحظر عرض القطع المسروقة أو مجهولة المصدر، والعاج والمنتجات الحيوانية المحظور تداولها دوليًا، والأسلحة والذخائر، والعملات المتداولة المزيفة، والمخطوطات والوثائق الرسمية المملوكة للدولة.',
    'تُعلّق الإعلانات المشتبه فيها لحين تقديم ما يثبت مشروعية المصدر والملكية، ويحق للمنصة إبلاغ الجهات المختصة عند الاقتضاء.',
    'تلتزم المنصة بقانون مكافحة غسل الأموال رقم 80 لسنة 2002، ويحق لها طلب مستندات إضافية للمعاملات عالية القيمة أو غير المعتادة، وتعليقها لحين استيفائها.'])
  };
  return B[tab] || B.terms; }
function legalBodyEN(tab){ const s = db.settings; const n = fmtNum; const L1 = items => `<ol class="legal-ol">${items.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const B = {
  terms: L1([
    'Antikat Market is an online intermediary platform that lets registered sellers list antiques and collectibles for sale at a fixed price or by auction, and lets users buy and bid. The platform is not the seller or owner of the listed pieces unless expressly stated otherwise.',
    'To buy or bid, users must be of legal age (21 years) and their registration details must be accurate and up to date. Users are responsible for keeping their login details confidential and for all activity on their account.',
    'Information on piece pages — including approximate age, origin, condition and documentation — is provided by the seller and is the seller\'s responsibility. The "piece passport" records the data and events logged on the platform; it is not a certificate of authenticity or proof of legal ownership.',
    'All payments are made through licensed payment gateways, and the platform does not keep bank card details. The order amount is held until the inspection period (' + n(s.inspectionHours || 0) + ' hours from delivery) ends before it is transferred to the seller.',
    'Circumventing the platform is prohibited, including completing a sale outside it, exchanging contact details before purchase, shill bidding or impersonation. If a violation is established, the platform may suspend or restrict the account, without prejudice to its right to claim compensation.',
    'These terms are governed by Egyptian law, including Consumer Protection Law No. 181 of 2018 and Electronic Signature Law No. 15 of 2004, and the competent Egyptian courts have jurisdiction over any resulting disputes.',
    'The platform may amend these terms. Users are notified of material changes at least seven days before they take effect, and continued use of the platform after that date constitutes acceptance.']),
  privacy: L1([
    'Personal data is processed in accordance with Personal Data Protection Law No. 151 of 2020 and its executive regulations, and only for the purposes set out in this policy.',
    'Data we collect: name, phone number, email, shipping address, identity verification data for bidders and sellers, and the history of orders, bids and messages exchanged on the platform.',
    'Purposes of processing: fulfilling orders and shipping, identity verification, fraud and money-laundering prevention, dispute resolution, meeting tax and legal obligations, and improving the service.',
    'The platform discloses buyer data to the seller only as far as needed to fulfil and ship the order, and never sells personal data to third parties.',
    'Messages exchanged on the platform may be reviewed automatically and by staff to protect against fraud, and photos sent in messages are reviewed before they reach the other party.',
    'Users may access, correct and request deletion of their data, unless deletion conflicts with a legal retention obligation, by submitting a request through the help center.',
    'Financial records and invoices are kept for the periods required by tax law, and identity verification data is deleted or anonymised once its purpose ends.']),
  returns: L1([
    'The buyer may request a return within ' + n(s.returnDays) + ' days of delivery, in accordance with the Consumer Protection Law, provided the piece is in the condition in which it was delivered.',
    'If the piece is shown not to match the listed description, has an undisclosed defect, or was damaged in transit, the seller bears shipping costs both ways and the full amount is refunded.',
    'In other cases the buyer bears the return shipping cost, and the item price is refunded once the seller receives the piece and checks its condition.',
    'Refunds are made to the original payment method within the legally required period from acceptance of the return; for installment purchases, the finance company settles the installments under its contract with the buyer.',
    'If the seller rejects a return request, the buyer may open a dispute that the platform decides after reviewing the photos, messages and any inspection report; its decision is binding on both parties up to the order value.',
    'The right of return does not apply to pieces expressly sold "as is" with their known defects disclosed before purchase, except where the piece does not match what was listed.']),
  auctions: L1([
    'Registering for an auction requires phone and ID verification. Auctions with an opening price of EGP ' + n(s.depositMinStart) + ' or more require a bid deposit of ' + n(s.depositPercent) + '% of the opening price.',
    'A bid is a binding offer that cannot be withdrawn, and every bid is recorded with a server timestamp in a tamper-proof verification chain.',
    'Bids follow the increment table published on the platform, and each bid must be a multiple of the minimum increment for the current price band.',
    'Any bid placed in the last ' + n(s.antiSnipeSeconds / 60) + ' minutes of an auction automatically extends its end time, to prevent last-second sniping.',
    'The auction is awarded to the highest bidder if the bid meets the reserve price, where one exists. The winner must pay within ' + n(s.auctionPaymentHours) + ' hours, and the bid deposit is deducted from the price.',
    'If the winner does not pay in time, the bid deposit is forfeited to compensate the seller, and a strike is recorded that may lead to a bidding ban. Deposits are refunded in full to non-winners automatically.',
    'Sellers, their staff and their relatives may not bid on the store\'s auctions. Shill bidding and collusion patterns are monitored, and if proven the auction is cancelled and the accounts involved are suspended.']),
  sellers: L1([
    'Sellers must provide the required verification documents (commercial register, tax card and proof of identity) and update them when they expire.',
    'Store names may not include the platform\'s name or any part of it, or any word suggesting official status or affiliation with the platform.',
    'The platform charges a commission of ' + n(s.commissionDirect) + '% on direct sales and ' + n(s.commissionAuction) + '% on auctions, calculated on the net sale value after discount, unless the subscription plan provides otherwise. VAT is added in accordance with Law No. 67 of 2016.',
    'Sellers are responsible for the accuracy of the information they list and bear sole legal responsibility for the piece\'s provenance, ownership and the legality of trading it.',
    'Seller dues are transferred after the inspection period ends and commission and fees are deducted, according to the payout schedule shown in the seller dashboard. Shipping and packaging fees paid by the buyer are added to the seller\'s dues; shipment insurance fees go to the platform.',
    'The platform issues electronic invoices on behalf of VAT-registered sellers; the seller remains responsible for their own tax returns.',
    'The platform may suspend listings or the store when a violation is suspected, notifying the seller of the reason and giving them the opportunity to show that they are in compliance.']),
  content: L1([
    'Messages on the platform are for communication about listed pieces only. Phone numbers, links and emails are hidden automatically before purchase to protect both parties.',
    'All photos sent in messages are reviewed before reaching the other party. Photos containing contact details, inappropriate content or personal documents are rejected, and a rejected photo is permanently deleted.',
    'Attempts to exchange contact details off-platform count as a violation, and the account is referred for review after ' + n(s.leakAttemptsToReport) + ' such attempts.',
    'Posting offensive or misleading content, or content that infringes intellectual property rights, in piece pages, reviews or messages is prohibited.',
    'The platform may access conversations when a dispute or report is opened, only as far as needed to decide it.']),
  prohibited: L1([
    'Listing, selling or bidding on antiquities covered by Antiquities Protection Law No. 117 of 1983 and its amendments is prohibited, as is any piece suspected of being an antiquity without ownership documents and a permit from the competent authorities.',
    'Listing stolen or unprovenanced pieces, ivory and internationally restricted animal products, weapons and ammunition, counterfeit currency, and state-owned manuscripts and official documents is prohibited.',
    'Suspected listings are held until proof of lawful provenance and ownership is provided, and the platform may notify the competent authorities where appropriate.',
    'The platform complies with Anti-Money Laundering Law No. 80 of 2002 and may request additional documents for high-value or unusual transactions, holding them until the documents are provided.'])
  };
  return B[tab] || B.terms; }
route('/legal', (_, q) => { const tab = LEGAL_TABS.some(([k]) => k === q.tab) ? q.tab : 'terms';
  return `<div class="container" style="max-width:980px"><div class="row between"><h1>${T('الشروط والسياسات')}</h1><button class="btn sm no-print" data-act="print">${T('طباعة / PDF')}</button></div>
    <div class="notice small">${T('مسودة إرشادية لأغراض النموذج الأولي، ويجب مراجعتها واعتمادها من مستشار قانوني قبل الإطلاق.')}</div>
    <div class="tabs no-print">${LEGAL_TABS.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/legal?tab=${k}">${T(l)}</button>`).join('')}</div>
    <div class="card legal"><h2>${T(LEGAL_TABS.find(([k]) => k === tab)[1])}</h2>${LANG === 'en' ? legalBodyEN(tab) : legalBody(tab)}<div class="small muted" style="margin-top:14px">${T('آخر تحديث')}: ${fmtD(now())}</div></div></div>`; });

function cdText(end){ const ms = Math.max(0, end - now()); const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), sc = Math.floor(ms % 60000 / 1000); return fmtNum(h) + ':' + String(m).padStart(2, '0').replace(/\d/g, c => fmtNum(+c)) + ':' + String(sc).padStart(2, '0').replace(/\d/g, c => fmtNum(+c)); }
setInterval(() => { document.querySelectorAll('.cd-inline').forEach(el => { el.textContent = cdText(+el.dataset.end); }); }, 1000);

/* =====================================================================
   ANTIKAT CUSTOMER — buyer-facing pages
   ===================================================================== */
const maskName = n => { const p = String(n || '').trim(); return p ? p[0] + '•••' + (p.split(' ')[1] ? ' ' + p.split(' ')[1][0] + '.' : '') : '—'; };

route('/', () => {
  const live = db.auctions.filter(a => a.status === 'live').sort((a, b) => a.endAt - b.endAt);
  const featured = db.products.filter(p => isPublic(p) && p.featured).concat(db.products.filter(p => isPublic(p) && !p.featured).sort((a, b) => b.views - a.views)).slice(0, 8);
  const fresh = db.products.filter(isPublic).sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const stores = db.stores.filter(s => s.status === 'active' && s.kyc === 'verified').sort((a, b) => (b.featured - a.featured) || storeRating(b.id).avg - storeRating(a.id).avg).slice(0, 4);
  const roots = db.categories.filter(c => !c.parentId && c.active).sort((a, b) => a.order - b.order);
  const hp = db.products.find(p => isPublic(p) && p.featured && p.story_ar && p.saleType === 'fixed') || featured[0];
  const hs = hp ? getStore(hp.storeId) : null;
  const evs = Events.list().filter(e => Events.state(e) !== 'ended');
  const head = (t, href, l) => `<div class="section-head"><h2>${T(t)}</h2>${href ? `<a href="${href}">${T(l)}</a>` : ''}</div>`;
  return `<div class="container">
  <section class="hero full">
    <div><div class="tag">${T('سوق التحف والأنتيكات والمقتنيات النادرة في مصر')}</div>
      <h1>${T('كل قطعة لها حكاية')}</h1>
      <p class="lede">${T('محلات التحف والتجار والمجمّعون في سوق واحد: شراء بسعر ثابت، ومزادات بمؤقت موحد، وتجار موثقون، ومراجعة قانونية لكل قطعة حساسة.')}</p>
      <form class="hero-search" data-form="search" role="search"><input name="q" placeholder="${T('ابحث بالعامية: ساعة حيطة قديمة تحت 25 ألف')}" aria-label="${T('بحث')}"><button>${T('بحث')}</button></form>
      <button class="btn gold tour-cta" data-act="tourStart">▶ ${T('جرّب الموقع في دقيقتين')}</button>
      <div class="hero-stats"><div><b>${fmtNum(db.stores.filter(s => s.kyc === 'verified' && s.status === 'active').length)}</b><span>${T('متجر موثق')}</span></div><div><b>${fmtNum(db.products.filter(isPublic).length)}</b><span>${T('قطعة معروضة')}</span></div><div><b>${fmtNum(live.length)}</b><span>${T('مزاد جارٍ الآن')}</span></div><div><b>${fmtNum(new Set(db.stores.map(s => s.gov)).size)}</b><span>${T('محافظات')}</span></div></div>
      <div class="hero-links"><a href="#/auctions">${T('المزادات الجارية')} (${fmtNum(live.length)})</a><a href="#/events">${T('مزادات الكتالوج')}</a><a href="#/consign">${T('بيع بالأمانة')}</a><a href="#/sell">${T('افتح متجرك')}</a></div>
    </div>
    ${hp ? `<a class="vitrine" href="#/p/${hp.id}" aria-label="${esc(L(hp, 'title'))}"><div class="img">${imgHTML(hp.images[0], L(hp, 'title'))}</div><div class="placard"><b>${esc(L(hp, 'title'))}</b><span class="p">${fmtEGP(priceNow(hp))}</span><span class="s">${esc(L(hs, 'name'))} — ${esc(govName(hs.gov))}${hp.material ? ' — ' + esc(TX(hp.material)) : ''}</span></div></a>` : ''}
  </section>

  ${Banners.live('home_top').length ? `<section class="section">${bannerHTML(Banners.live('home_top')[Math.floor(now() / 15000) % Banners.live('home_top').length])}</section>` : ''}
  ${live.length ? `<section class="band band-night" style="margin-top:0">${head('مزادات تنتهي قريبًا', '#/auctions', 'كل المزادات')}<div class="grid products">${live.slice(0, 4).map(a => productCard(getProduct(a.productId))).join('')}</div></section>` : ''}
  ${evs.length ? `<section class="section">${head('مزادات الكتالوج', '#/events', 'كل مزادات الكتالوج')}<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">${evs.slice(0, 3).map(eventCard).join('')}</div></section>` : ''}

  <section class="section">${head('الأقسام')}
    <div class="catgrid">${roots.map((c, i) => `<a href="#/c/${c.id}"><div class="ci">${artSVG(c.icon, i)}</div><div class="cn"><span>${esc(L(c, 'name'))}</span>${c.risk === 'high' ? `<span class="pill warn" title="${T('يخضع لمراجعة قانونية')}">${T('مراجعة')}</span>` : ''}</div></a>`).join('')}</div></section>

  <section class="section">${head('قطع مختارة', '#/search?sort=popular', 'الأكثر مشاهدة')}<div class="grid products">${featured.map(productCard).join('')}</div></section>

  <section class="section">${head('متاجر موثقة')}<div class="grid g4">${stores.map(storeCard).join('')}</div></section>

  <section class="section"><a href="#/consign" class="card row between" style="padding:22px 26px"><div><h3 style="margin:0 0 2px">${T('عندك قطعة قديمة في البيت؟')}</h3><div class="small muted">${T('بيعها بالأمانة عبر متجر موثق بإيصال رسمي وتسوية موثقة على المنصة.')}</div></div><span class="btn primary">${T('ابدأ الآن')}</span></a></section>

  <section class="section">${head('وصل حديثًا', '#/search?sort=new', 'عرض الكل')}<div class="grid products">${fresh.map(productCard).join('')}</div></section>

  ${Journal.published().length ? `<section class="section">${head('من مجلة أنتيكات', '#/journal', 'كل المقالات')}<div class="grid g3">${Journal.published().slice(0, 3).map(articleCard).join('')}</div></section>` : ''}
  <section class="band band-night" style="margin-bottom:-72px"><div class="trust">
    <div><span class="gold">${ic('shield', 24)}</span><h3>${T('تجار موثقون')}</h3><p class="muted small" style="margin:0">${T('هوية التاجر والسجل التجاري يراجعها فريق المنصة قبل شارة التوثيق.')}</p></div>
    <div><span class="gold">${ic('gavel', 24)}</span><h3>${T('مزادات عادلة')}</h3><p class="muted small" style="margin:0">${T('التحقق من السعر والتوقيت يتم على الخادم، وسجل المزايدات غير قابل للتعديل، مع تمديد تلقائي ضد القنص في الثواني الأخيرة.')}</p></div>
    <div><span class="gold">${ic('file', 24)}</span><h3>${T('امتثال قانوني')}</h3><p class="muted small" style="margin:0">${T('القطع عالية المخاطر تخضع لمراجعة قانونية، ويُحظر تداول الآثار المحمية.')}</p></div>
  </div></section></div>`;
});
function storeCard(s){ const r = storeRating(s.id); return `<a href="#/store/${s.id}" class="card store-card" style="padding:20px"><div class="row" style="flex-wrap:nowrap"><div style="width:48px;height:48px;flex:none;border-radius:12px;background:var(--brown);border:1px solid var(--gold);display:flex;align-items:center;justify-content:center;color:var(--gold-2);font-family:var(--display);font-size:1.4rem">${esc(L(s, 'name')[0])}</div><div style="min-width:0"><b style="display:block">${esc(L(s, 'name'))}</b><div class="small muted">${esc(govName(s.gov))} — ${stars(r.avg)} <span>(${fmtNum(r.count)})</span></div></div></div><p class="small muted" style="margin:10px 0 0">${esc((LS(s, 'specialties') || L(s, 'desc') || '').slice(0, 90))}</p><div class="row" style="margin-top:10px;gap:6px">${s.kyc === 'verified' ? `<span class="pill ok">${ic('shield', 12)} ${T('موثق')}</span>` : ''}${trustPill(storeTrust(s.id))}</div></a>`; }

/* ---------- listing / search ---------- */
function listingPage(title, base, q){
  const f = { q:q.q ? decodeURIComponent(q.q) : '', cat:base.cat || q.cat || '', gov:q.gov ? decodeURIComponent(q.gov) : '', min:q.min || '', max:q.max || '', type:q.type || '', cond:q.cond || '', sort:q.sort || 'new', auth:q.auth || '' };
  const { list, parsed } = Catalog.list(f);
  const subs = base.cat ? db.categories.filter(c => c.parentId === base.cat && c.active) : [];
  return `<div class="container"><div class="row between"><div><h1>${esc(title)}</h1><div class="muted small">${fmtNum(list.length)} ${T('قطعة')}</div></div><div class="row"><button class="btn sm" data-act="saveSearch">${ic('bell', 14)} ${T('احفظ البحث ونبهني بالجديد')}</button>${base.cat && !getCat(base.cat).parentId ? followBtn('cat', base.cat) : ''}</div></div>
    ${parsed && parsed.notes.length ? `<div class="notice info" style="margin:10px 0">${ic('ai', 16)} ${T('فهم البحث')}: ${parsed.notes.map(n => esc(T(n))).join(' • ')}${parsed.terms.length ? ' • ' + T('كلمات') + ': ' + parsed.terms.map(t => esc(t[0])).join(SEP()) : ''}</div>` : ''}
    ${base.cat && Banners.live('category', base.cat).length ? `<div style="margin:12px 0">${bannerHTML(Banners.live('category', base.cat)[0])}</div>` : ''}
    ${subs.length ? `<div class="row" style="margin:10px 0">${subs.map(c => `<a class="btn sm" href="#/c/${c.id}">${esc(L(c, 'name'))}</a>`).join('')}</div>` : ''}
    <form class="card row" data-form="filter" style="margin:14px 0;padding:12px;gap:8px">
      <input type="hidden" name="q" value="${esc(f.q)}"><input type="hidden" name="base" value="${esc(location.hash.split('?')[0])}">
      ${base.cat ? '' : `<select class="input" name="cat" style="width:auto"><option value="">${T('كل الأقسام')}</option>${db.categories.filter(c => c.active).map(c => `<option value="${c.id}" ${f.cat === c.id ? 'selected' : ''}>${c.parentId ? '— ' : ''}${esc(L(c, 'name'))}</option>`).join('')}</select>`}
      <select class="input" name="gov" style="width:auto"><option value="">${T('كل المحافظات')}</option>${GOVS.map(g => `<option value="${g[0]}" ${f.gov === g[0] ? 'selected' : ''}>${esc(govName(g[0]))}</option>`).join('')}</select>
      <select class="input" name="type" style="width:auto"><option value="">${T('كل طرق البيع')}</option><option value="fixed" ${f.type === 'fixed' ? 'selected' : ''}>${T('سعر ثابت')}</option><option value="auction" ${f.type === 'auction' ? 'selected' : ''}>${T('مزاد')}</option></select>
      <select class="input" name="cond" style="width:auto"><option value="">${T('كل الحالات')}</option>${Object.keys(CONDITIONS).map(k => `<option value="${k}" ${f.cond === k ? 'selected' : ''}>${esc(lbl(CONDITIONS, k))}</option>`).join('')}</select>
      <select class="input" name="auth" style="width:auto"><option value="">${T('حالة التوثيق')}</option>${Object.keys(AUTH).map(k => `<option value="${k}" ${f.auth === k ? 'selected' : ''}>${esc(lbl(AUTH, k))}</option>`).join('')}</select>
      <input class="input" name="min" type="number" min="0" placeholder="${T('من سعر')}" value="${esc(f.min)}" style="width:110px"><input class="input" name="max" type="number" min="0" placeholder="${T('إلى سعر')}" value="${esc(f.max)}" style="width:110px">
      <select class="input" name="sort" style="width:auto">${[['new','الأحدث'],['priceAsc','السعر: الأقل'],['priceDesc','السعر: الأعلى'],['popular','الأكثر مشاهدة']].map(([k, l]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${T(l)}</option>`).join('')}</select>
      <button class="btn primary">${T('تطبيق')}</button></form>
    ${list.length ? `<div class="grid products">${list.map(productCard).join('')}</div>` : `<div class="card empty">${T('لا توجد نتائج مطابقة. جرّب كلمات أخرى أو أزل بعض الفلاتر.')}</div>`}</div>`;
}
FORMS.filter = d => { const base = d.base || '#/search'; delete d.base; const qs = Object.entries(d).filter(([, v]) => v !== '' && v != null).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); location.hash = base + (qs ? '?' + qs : ''); };
route('/search', (_, q) => listingPage(q.q ? T('نتائج البحث') + ': ' + decodeURIComponent(q.q) : T('كل القطع'), {}, q));
route('/c/:id', (p, q) => { const c = getCat(p.id); if (!c) return notFound(); return listingPage(L(c, 'name'), { cat:c.id }, q); });

ACT.imgSearch = () => modal(`<h3>${ic('camera')} ${T('البحث بالصورة')}</h3><p class="muted small">${T('ارفع صورة لقطعة مشابهة. نقارن البصمة البصرية للصورة مع صور القطع المرفوعة على المنصة، ونقترح القسم الأقرب.')}</p>
  <input type="file" accept="image/*" class="input" id="imgq" data-change="imgSearchRun"><div id="imgq-res" style="margin-top:12px"></div><p class="small muted">${T('في الإنتاج: يُستخدم نموذج رؤية حاسوبية على الخادم مع فهرس متجهات. هذا النموذج يستخدم بصمة متوسطة (aHash) محليًا.')}</p>`);
ACT.imgSearchRun = async el => {
  const f = el.files[0]; if (!f) return; const url = await compressImage(f, 400); const h = await AI.aHash(url); const box = document.getElementById('imgq-res');
  const cands = db.products.filter(p => isPublic(p) && p.aHash).map(p => ({ p, d:AI.hamming(p.aHash, h.hash) })).filter(x => x.d <= 14).sort((a, b) => a.d - b.d).slice(0, 6);
  const guess = AI.suggestCategory(f.name.replace(/[_\-.]/g, ' '));
  box.innerHTML = `<div class="row"><div style="width:80px;height:80px;border-radius:10px;overflow:hidden"><img src="${url}" style="width:100%;height:100%;object-fit:cover"></div><div class="small">${cands.length ? T('قطع متشابهة بصريًا') + ': ' + fmtNum(cands.length) : T('لم نجد صورًا متطابقة بين الصور المرفوعة.')}${guess ? '<br>' + T('القسم المقترح') + `: <a class="gold" href="#/c/${guess.catId}">${esc(L(getCat(guess.catId), 'name'))}</a>` : ''}</div></div>
    ${cands.length ? `<div class="grid products" style="margin-top:10px">${cands.map(x => productCard(x.p)).join('')}</div>` : `<p class="small muted">${T('جرّب البحث بالوصف بالعامية، مثل: «نجفة كريستال قديمة».')}</p>`}`;
};

/* ---------- product page ---------- */
function gallery(p){ return `<div class="gallery"><div class="main" id="gmain">${imgHTML(p.images[0], L(p, 'title'))}</div><div class="thumbs">${p.images.map((im, i) => `<button class="${i ? '' : 'on'}" data-act="thumb" data-i="${i}" data-pid="${p.id}">${imgHTML(im)}</button>`).join('')}</div>
  ${safeVideo(p.video) ? `<div style="margin-top:10px">${/\.(mp4|webm)(\?|$)/i.test(p.video) ? `<video src="${esc(p.video)}" controls style="width:100%;border-radius:12px"></video>` : `<a class="btn sm" href="${esc(p.video)}" target="_blank" rel="noopener noreferrer">${T('مشاهدة فيديو القطعة')}</a>`}</div>` : ''}</div>`; }
ACT.thumb = el => { const p = getProduct(el.dataset.pid); document.getElementById('gmain').innerHTML = imgHTML(p.images[+el.dataset.i]); el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); };
function specs(p){ const c = getCat(p.catId); return `<dl class="specs">
  <dt>${T('التصنيف')}</dt><dd>${esc(L(c, 'name'))}</dd><dt>${T('الخامة')}</dt><dd>${esc(TX(p.material || '—'))}</dd><dt>${T('الحالة')}</dt><dd>${esc(lbl(CONDITIONS, p.condition))}</dd>
  <dt>${T('الأبعاد')}</dt><dd>${esc(TX(p.dims || '—'))}</dd><dt>${T('الوزن')}</dt><dd>${esc(TX(p.weight || '—'))}</dd><dt>${T('العمر التقريبي')}</dt><dd>${esc(TX(p.age || T('غير معروف')))} <span class="small muted">(${T('حسب التاجر')})</span></dd>
  <dt>${T('بلد المنشأ')}</dt><dd>${esc(TX(p.origin || '—'))}</dd><dt>${T('مصدر القطعة')}</dt><dd>${esc(TX(p.provenance || '—'))}</dd><dt>${T('المستندات')}</dt><dd>${p.docs.length ? p.docs.map(x => esc(T(x))).join(SEP()) : T('لا يوجد')}</dd>
  <dt>${T('حالة التوثيق')}</dt><dd><span class="pill ${p.authStatus === 'expert' ? 'ok' : p.authStatus === 'seller_docs' ? 'gold' : ''}">${esc(lbl(AUTH, p.authStatus))}</span></dd></dl>`; }
const disclaimer = () => `<div class="notice">${T('المنصة ليست جهة اعتماد للأصالة أو العمر أو الملكية. البيانات مقدمة من التاجر، و«رأي خبير موثق» صادر عن خبير مستقل. ننصح بالمعاينة قبل الشراء للقطع مرتفعة القيمة.')}</div>`;
route('/p/:id', ({ id }) => {
  const p = getProduct(id); if (!p) return notFound();
  const u = me(); const own = u && u.storeId === p.storeId;
  if (!isPublic(p) && !own && !isAdmin(u)) return `<div class="container"><div class="card empty">${T('هذه القطعة غير متاحة للعرض حاليًا.')}</div></div>`;
  if (window.__lastViewed !== id){ window.__lastViewed = id; setTimeout(() => Catalog.view(id), 400); }
  const a = auctionOfProduct(p.id); if (a && ['live','scheduled'].includes(a.status)) { setTimeout(() => { location.hash = '#/a/' + a.id; }, 0); }
  const s = getStore(p.storeId); const sr = storeRating(s.id); const pr = productRating(p.id);
  const similar = db.products.filter(x => x.id !== p.id && isPublic(x) && rootCat(x.catId) === rootCat(p.catId)).slice(0, 4);
  return `<div class="container"><div class="small muted" style="margin-bottom:10px"><a href="#/">${T('الرئيسية')}</a> / <a href="#/c/${rootCat(p.catId).id}">${esc(L(rootCat(p.catId), 'name'))}</a></div>
  ${!isPublic(p) ? `<div class="notice" style="margin-bottom:12px">${T('معاينة داخلية — حالة القطعة')}: ${pill(PRODUCT_STATUS, p.status)}</div>` : ''}
  <div class="pd">${gallery(p)}
  <div class="stack"><h1>${esc(L(p, 'title'))}</h1>
    <div class="row"><a href="#/store/${s.id}" class="row" style="gap:6px"><b>${esc(L(s, 'name'))}</b>${s.kyc === 'verified' ? `<span class="pill ok">${T('تاجر موثق')}</span>` : `<span class="pill warn">${T('غير موثق')}</span>`}${trustPill(storeTrust(s.id))}</a><span class="small muted">${esc(govName(s.gov))} • ${stars(sr.avg)} ${fmtNum(sr.count)}</span></div>
    <div style="font-size:1.9rem;font-family:var(--serif);color:var(--gold)">${p.status === 'sold' ? T('تم البيع') : priceHTML(p)}</div>${bestSale(p) ? `<span class="pill bad">${esc(bestSale(p).dc.title || T('خصم'))} — ${T('حتى')} ${fmtD(bestSale(p).dc.endsAt)}</span>` : ''}
    ${p.saleType === 'fixed' && p.status === 'active' ? `<div class="row"><button class="btn primary" data-act="addCart" data-id="${p.id}" ${own ? 'disabled' : ''}>${ic('cart', 16)} ${T('أضف إلى السلة')}</button><button class="btn gold" data-act="buyNowFixed" data-id="${p.id}" ${own ? 'disabled' : ''}>${T('اشترِ الآن')}</button></div>
      <div class="small muted">${T('المتاح')}: ${fmtNum(p.stock)} • ${T('الشحن')}: ${fmtEGP(db.settings.shippingSameGov)}–${fmtEGP(db.settings.shippingOtherGov)} • ${T('الإرجاع خلال')} ${fmtNum(db.settings.returnDays)} ${T('يومًا')}</div>` : ''}
    ${typeof pdpExtras === 'function' ? pdpExtras(p, own) : ''}
    <div class="row"><button class="btn sm" data-act="fav" data-id="${p.id}">${ic('heart', 14)} ${T(Catalog.isFav(p.id) ? 'في المفضلة' : 'المفضلة')}</button><button class="btn sm" data-act="cmp" data-id="${p.id}">${ic('compare', 14)} ${T('قارن')}</button><button class="btn sm" data-act="watch" data-id="${p.id}">${ic('bell', 14)} ${T(Catalog.isWatch(p.id) ? 'تتابع السعر' : 'نبهني عند انخفاض السعر')}</button><button class="btn sm danger" data-act="reportP" data-id="${p.id}">${ic('alert', 14)} ${T('إبلاغ')}</button></div>
    ${isPublic(p) && !own ? `<div class="row">${p.saleType === 'fixed' && p.status === 'active' && p.acceptOffers && db.settings.offersEnabled ? `<button class="btn" data-act="makeOffer" data-id="${p.id}">${ic('tag', 15)} ${T('قدّم عرض سعر')}</button>` : ''}<button class="btn" data-act="askSeller" data-id="${p.id}">${ic('list', 15)} ${T('اسأل التاجر')}</button><a class="btn" href="#/passport/${p.id}">${ic('file', 15)} ${T('جواز القطعة')}</a>${Experts.forCat(p.catId).length ? `<button class="btn" data-act="askExpert" data-id="${p.id}">${ic('shield', 15)} ${T('اطلب رأي خبير')}</button>` : ''}${s.viewingEnabled ? `<button class="btn" data-act="bookViewing" data-id="${p.id}">${ic('eye', 15)} ${T('احجز معاينة في المحل')}</button>` : ''}</div>` : ''}
    ${storyCard(p)}${expertCards(p)}
    <div class="card"><h3>${T('الوصف')}</h3><p style="white-space:pre-wrap;margin:0">${esc(L(p, 'desc'))}</p></div>
    <div class="card"><h3>${T('مواصفات القطعة')}</h3>${specs(p)}</div>
    ${disclaimer()}
    ${p.priceHistory.length > 1 ? `<div class="card"><h3>${T('تغيّر السعر')}</h3>${lineChart(p.priceHistory.map(h => ({ label:fmtD(h.t), v:h.price })), { h:160 })}</div>` : ''}
  </div></div>
  <section class="section"><h2>${T('تقييمات القطعة')}</h2>${pr.list.length ? pr.list.map(r => `<div class="card" style="margin-bottom:8px">${stars(r.rating)} <b>${esc(maskName((getUser(r.userId) || {}).name))}</b> <span class="small muted">${fmtD(r.t)}</span><p style="margin:4px 0 0">${esc(r.text)}</p></div>`).join('') : `<div class="muted">${T('لا توجد تقييمات بعد.')}</div>`}</section>
  ${similar.length ? `<section class="section"><h2>${T('قطع مشابهة')}</h2><div class="grid products">${similar.map(productCard).join('')}</div></section>` : ''}</div>`;
});
ACT.addCart = el => { Cart.add(el.dataset.id); toast(T('أضيفت إلى السلة'), 'ok'); };
ACT.buyNowFixed = el => { needLoginAct(); const pid = el.dataset.id; if (!Cart.items().some(i => i.productId === pid)) Cart.add(pid); location.hash = '#/checkout'; };
function needLoginAct(){ if (!me()){ location.hash = '#/login?next=' + encodeURIComponent(location.hash.slice(1)); throw new AppError('سجّل الدخول للمتابعة.'); } }
ACT.cmp = el => { const on = Catalog.toggleCompare(el.dataset.id); toast(T(on ? 'أضيفت للمقارنة' : 'أزيلت من المقارنة')); };
ACT.watch = el => { const on = Catalog.toggleWatch(el.dataset.id); toast(T(on ? 'سننبهك عند انخفاض السعر' : 'تم إيقاف التنبيه')); };
ACT.reportP = el => { needLoginAct(); confirmBox(T('صف سبب البلاغ (قطعة أثرية محتملة، صور مسروقة، وصف مضلل…)'), v => { BuyerSvc.report('product', el.dataset.id, v); toast(T('تم استلام البلاغ وسيراجعه فريق المحتوى'), 'ok'); }, { title:T('إبلاغ عن إعلان'), input:T('السبب'), yes:T('إرسال') }); };

/* ---------- auctions ---------- */
route('/auctions', (_, q) => {
  const tab = q.tab || 'live';
  const groups = { live: a => a.status === 'live', scheduled: a => a.status === 'scheduled', ended: a => ['ended','no_bids','reserve_not_met','cancelled'].includes(a.status) };
  const list = db.auctions.filter(groups[tab] || groups.live).sort((a, b) => tab === 'ended' ? b.endAt - a.endAt : a.endAt - b.endAt);
  return `<div class="container"><div class="row between"><h1>${ic('gavel', 26)} ANTIKAT AUCTIONS</h1><a class="btn" href="#/auctions/catalog">${ic('file', 15)} ${T('كتالوج المزادات (PDF)')}</a></div><p class="muted">${T('مزادات مباشرة بمؤقت موحّد من الخادم، وتمديد تلقائي عند المزايدة في آخر')} ${fmtNum(db.settings.antiSnipeSeconds / 60)} ${T('دقيقة')}.</p>
  <div class="tabs">${[['live','جارية الآن'],['scheduled','قادمة'],['ended','منتهية']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-href="#/auctions?tab=${k}">${T(l)} (${fmtNum(db.auctions.filter(groups[k]).length)})</button>`).join('')}</div>
  ${list.length ? `<div class="grid products">${list.map(a => { const p = getProduct(a.productId) || db.products.find(x => x.id === a.productId); return `<article class="pcard"><a href="#/a/${a.id}" class="img">${imgHTML(p.images[0])}</a><a href="#/a/${a.id}" class="body"><div class="title">${esc(L(p, 'title'))}</div><div class="price">${fmtEGP(a.currentPrice)}</div><div class="meta">${pill(AUCTION_STATUS, a.status)} • ${fmtNum(a.bidCount)} ${T('مزايدة')}</div><div class="meta">${a.status === 'live' ? T('ينتهي خلال') + ' <b data-end="' + a.endAt + '"></b>' : a.status === 'scheduled' ? T('يبدأ خلال') + ' <b data-end="' + a.startAt + '"></b>' : fmtDT(a.endAt)}</div></a></article>`; }).join('')}</div>` : `<div class="card empty">${T('لا توجد مزادات في هذا القسم.')}</div>`}</div>`;
});
route('/a/:id', ({ id }) => {
  const a = getAuction(id); if (!a) return notFound(); const p = db.products.find(x => x.id === a.productId); const s = getStore(a.storeId);
  return `<div class="container"><div class="small muted" style="margin-bottom:10px"><a href="#/auctions">${T('المزادات')}</a> / ${esc(L(p, 'title'))}</div>
  <div class="pd">${gallery(p)}<div class="stack"><h1>${esc(L(p, 'title'))}</h1>
    <div class="row"><a href="#/store/${s.id}"><b>${esc(L(s, 'name'))}</b></a>${s.kyc === 'verified' ? `<span class="pill ok">${T('تاجر موثق')}</span>` : ''}<span class="small muted">${esc(govName(s.gov))}</span></div>
    <div id="auc-live">${auctionLive(a)}</div>
    <div class="card small"><b>${T('قواعد المزاد')}</b><ul style="margin:6px 0;padding-inline-start:18px">
      <li>${T('المزايدة ملزمة ولا يمكن سحبها، وتُسجل بختم زمني من الخادم.')}</li>
      <li>${T('أي مزايدة قبل النهاية بأقل من')} ${fmtNum(db.settings.antiSnipeSeconds / 60)} ${T('دقيقة تمدد المزاد')} ${fmtNum(db.settings.antiSnipeExtendSeconds / 60)} ${T('دقيقة.')}</li>
      <li>${T('الفائز يسدد خلال')} ${fmtNum(db.settings.auctionPaymentHours)} ${T('ساعة، وإلا تُسجل مخالفة وتُعرض القطعة على المزايد التالي.')}</li>
      <li>${T('يُمنع التاجر وموظفوه من المزايدة على مزاداتهم، وتُرصد أنماط المزايدات الوهمية والتواطؤ آليًا.')}</li></ul></div>
    ${storyCard(p)}<div class="card"><h3>${T('مواصفات القطعة')}</h3>${specs(p)}</div>${disclaimer()}
    <div class="card"><h3>${T('الوصف')}</h3><p style="white-space:pre-wrap;margin:0">${esc(L(p, 'desc'))}</p></div>
  </div></div></div>`;
}, { live:true });
function auctionLive(a){
  const u = me(); const bids = Auctions.bidsOf(a.id); const min = Auctions.minNext(a);
  const registered = u && a.participants.includes(u.id); const related = u && (u.storeId === a.storeId);
  const reserveTxt = !a.reserve ? T('بدون سعر احتياطي') : (a.currentPrice >= a.reserve && a.bidCount ? T('تم بلوغ السعر الاحتياطي') : T('لم يُبلغ السعر الاحتياطي بعد'));
  const leader = u && a.leaderId === u.id;
  let controls = '';
  if (a.status === 'live' || a.status === 'scheduled'){
    if (!u) controls = `<a class="btn gold block" href="#/login?next=/a/${a.id}">${T('سجّل الدخول للمزايدة')}</a>`;
    else if (related) controls = `<div class="notice">${T('أنت تابع للمتجر صاحب المزاد؛ المزايدة غير مسموحة.')}</div>`;
    else if (!u.bidderVerified && db.settings.requireBidderVerification) controls = `<div class="notice">${T('وثّق حسابك أولًا (الهاتف والهوية) للمشاركة في المزادات.')} <a class="gold" href="#/account">${T('توثيق الآن')}</a></div>`;
    else if (!registered) controls = `<button class="btn gold block" data-act="aucRegister" data-id="${a.id}">${T('سجّل في المزاد')}</button>`;
    else if (a.status === 'scheduled') controls = `<div class="notice info">${T('أنت مسجل. ستتلقى إشعارًا عند بدء المزاد.')}</div>`;
    else controls = `<form data-form="bid" class="stack"><input type="hidden" name="aid" value="${a.id}">
      ${leader ? `<div class="notice info">${T('أنت صاحب أعلى مزايدة حاليًا.')}</div>` : ''}
      <div class="row" style="gap:6px">${[1, 2, 5].map(k => `<button type="button" class="btn sm" data-act="bidQuick" data-v="${(a.bidCount ? a.currentPrice : a.startPrice - incOf(a)) + incOf(a) * k}">${fmtEGP((a.bidCount ? a.currentPrice : a.startPrice - incOf(a)) + incOf(a) * k)}</button>`).join('')}</div>
      <div class="row" style="flex-wrap:nowrap"><input class="input" id="bid-in" name="amount" type="number" min="${min}" step="${incOf(a)}" value="${min}" style="background:#2A0D12;color:#fff;border-color:#7A3A42"><button class="btn gold" ${leader ? 'disabled' : ''}>${T('زايد')}</button></div></form>
      ${db.settings.proxyBiddingEnabled ? proxyBox(a) : ''}
      ${Auctions.canBuyNow(a) ? `<button class="btn block" style="margin-top:8px" data-act="aucBuyNow" data-id="${a.id}">${T('شراء فوري بـ')} ${fmtEGP(a.buyNow)}</button>` : ''}`;
  } else if (a.status === 'ended'){ controls = `<div class="notice ${u && a.winnerId === u.id ? 'info' : ''}" style="color:inherit">${u && a.winnerId === u.id ? T('مبروك! أنت الفائز.') + ` <a class="btn gold sm" href="#/pay/${a.orderId}">${T('ادفع الآن')}</a>` : T('انتهى المزاد وتم البيع.')}</div>`; }
  else if (a.status === 'cancelled') controls = `<div class="notice bad">${T('تم إلغاء المزاد')}: ${esc(a.cancelReason)}</div>`;
  else controls = `<div class="notice">${esc(lbl(AUCTION_STATUS, a.status))}</div>`;
  const others = u ? db.users.filter(x => x.id !== u.id && x.bidderVerified && x.roles.includes('buyer') && !x.storeId && !x.biddingBanned && x.status === 'active') : [];
  return `<div class="auction-box stack">
    <div class="row between"><div class="row" style="gap:8px">${pill(AUCTION_STATUS, a.status)}${u && ['live','scheduled'].includes(a.status) ? `<button class="btn sm" data-act="watchAuc" data-id="${a.id}">${ic('bell', 13)} ${T(Watch.get(a.id) ? 'تتابعه' : 'تابع وذكّرني')}</button>` : ''}${['live','scheduled'].includes(a.status) ? `<a class="btn sm gold" href="#/a/${a.id}/live">${ic('gavel', 13)} ${T('صالة المزاد')}</a>` : ''}</div><span class="small" style="color:#D8C2AE">${fmtNum(a.bidCount)} ${T('مزايدة')} • ${fmtNum(a.participants.length)} ${T('مشارك')}${a.extensions ? ' • ' + T('تم التمديد') + ' ' + fmtNum(a.extensions) + '×' : ''}</span></div>
    <div><div class="small" style="color:#D8C2AE">${T(a.bidCount ? 'أعلى مزايدة' : 'السعر الافتتاحي')}</div><div class="cur">${fmtEGP(a.currentPrice)}</div><div class="small" style="color:#D8C2AE">${reserveTxt}${a.buyNow ? ' • ' + T('الشراء الفوري') + ' ' + fmtEGP(a.buyNow) : ''} • ${T('أقل زيادة')} ${fmtEGP(incOf(a))} <a href="javascript:void 0" data-act="incTable" style="color:var(--gold-2);text-decoration:underline">${T('جدول الزيادة')}</a></div></div>
    ${depositFor(a) && ['live','scheduled'].includes(a.status) ? `<div class="small" style="color:#E4D3C0">${ic('shield', 13)} ${T('يتطلب تأمين مزايدة')} ${fmtEGP(depositFor(a))} — ${myDeposit(a.id) ? T('مدفوع') : T('يُرد إن لم تفز')}</div>` : ''}
    ${a.status === 'live' ? `<div class="countdown" data-end="${a.endAt}"></div>` : a.status === 'scheduled' ? `<div class="small" style="color:#D8C2AE">${T('يبدأ خلال')}</div><div class="countdown" data-end="${a.startAt}"></div>` : ''}
    ${controls}
    ${a.status === 'live' && registered && others.length ? `<button class="btn sm" style="background:transparent;color:#D8C2AE;border-color:#7A3A42" data-act="simBid" data-id="${a.id}" title="${T('للعرض فقط')}">${T('تجربة: محاكاة مزايدة من منافس')}</button>` : ''}
  </div>
  <div class="card"><div class="row between"><h3 style="margin:0">${T('سجل المزايدات')}</h3><button class="btn sm" data-act="verifyChain" data-id="${a.id}">${ic('shield', 14)} ${T('التحقق من سلامة السجل')}</button></div>
    <div class="bidlog">${bids.length ? bids.map((b, i) => `<div class="b ${i === 0 && now() - b.t < 4000 ? 'flash' : ''}"><span>${esc(u && b.userId === u.id ? T('أنت') : maskName((getUser(b.userId) || {}).name))}</span><span>${fmtEGP(b.amount)}${b.auto ? ` <span class="pill">${T('آلية')}</span>` : ''}</span><span class="small muted">${fmtDT(b.t)}</span></div>`).join('') : `<div class="muted small" style="padding:10px 0">${T('لا توجد مزايدات بعد.')}</div>`}</div></div>`;
}
ACT.bidQuick = el => { const i = document.getElementById('bid-in'); if (i) i.value = el.dataset.v; };
FORMS.bid = d => { const a = getAuction(d.aid); const amt = +d.amount;
  const doBid = () => { const r = Auctions.placeBid(d.aid, amt); if (r.outbid) toast(T('سُجلت مزايدتك، لكن مزايدًا آخر لديه مزايدة آلية أعلى. السعر الحالي') + ' ' + fmtEGP(r.price), 'bad'); else toast(T('تم تسجيل مزايدتك') + ' ' + fmtEGP(amt) + (r.extended ? ' — ' + T('تم تمديد المزاد تلقائيًا') : ''), 'ok'); };
  if (a && amt > a.currentPrice + incOf(a) * 10) confirmBox(T('المبلغ أعلى بكثير من السعر الحالي. هل أنت متأكد من مزايدة') + ' ' + fmtEGP(amt) + '؟', doBid); else doBid(); };
ACT.aucBuyNow = el => { const a = getAuction(el.dataset.id); confirmBox(T('شراء القطعة فورًا بمبلغ') + ' ' + fmtEGP(a.buyNow) + T('؟ سينتهي المزاد ويُنشأ طلب دفع.'), () => { const oid = Auctions.buyNow(a.id); toast(T('تم الشراء الفوري'), 'ok'); location.hash = '#/order/' + oid; }); };
ACT.verifyChain = el => { const r = Auctions.verifyChain(el.dataset.id); toast(r.ok ? T('السجل سليم') + ' — ' + fmtNum(r.count) + ' ' + T('مزايدة متسلسلة بالبصمة') : T('تحذير: خلل في السجل عند المزايدة رقم') + ' ' + r.at, r.ok ? 'ok' : 'bad'); };
/** DEMO ONLY: places a bid as another verified buyer to let a reviewer see real-time behaviour. Uses the same server-side rules. */
ACT.simBid = el => {
  const a = getAuction(el.dataset.id); const u = me(); const pool = db.users.filter(x => x.id !== u.id && x.id !== a.leaderId && x.bidderVerified && x.roles.includes('buyer') && !x.storeId && !x.biddingBanned && x.status === 'active');
  if (!pool.length) throw new AppError('لا يوجد منافس متاح للمحاكاة.');
  const other = pool[Math.floor(Math.random() * pool.length)]; const saved = session;
  try { session = { userId:other.id, mfaOk:true }; if (!getAuction(a.id).participants.includes(other.id)) Auctions.register(a.id); const amt = Auctions.minNext(getAuction(a.id)); Auctions.placeBid(a.id, amt); toast(T('منافس زايد بمبلغ') + ' ' + fmtEGP(amt)); }
  finally { session = saved; }
};

/* ---------- cart & checkout ---------- */
route('/cart', () => { needLogin(); const q = Cart.quote(me().gov);
  return `<div class="container" style="max-width:980px"><h1>${T('سلة المشتريات')}</h1>
  ${q.groups.length ? q.groups.map(g => `<div class="card" style="margin-bottom:12px"><div class="row between"><b>${esc(L(g.store, 'name'))}</b><span class="small muted">${esc(govName(g.store.gov))}</span></div>
    ${g.items.map(i => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="thumb" style="width:64px;height:64px;border-radius:10px;overflow:hidden">${imgHTML(i.p.images[0])}</div><div style="flex:1"><a href="#/p/${i.p.id}"><b>${esc(L(i.p, 'title'))}</b></a><div class="small muted">${i.offerId ? `<s>${fmtEGP(i.p.price)}</s> <b class="gold">${fmtEGP(i.price)}</b> <span class="pill ok">${T('سعر متفق عليه')}</span>` : fmtEGP(i.price)}</div></div>
    <input class="input" type="number" min="0" max="${i.p.stock}" value="${i.qty}" style="width:70px" data-change="qty" data-id="${i.p.id}"><button class="btn sm danger" data-act="rmCart" data-id="${i.p.id}">${T('حذف')}</button></div>`).join('')}
    <div class="row between small" style="margin-top:8px"><span>${T('الإجمالي الفرعي')}: ${fmtEGP(g.subtotal)}</span><span>${T('الشحن التقديري')}: ${fmtEGP(g.shipping)}</span></div></div>`).join('') +
    `<div class="card row between"><div><div class="muted small">${T('الإجمالي التقديري')}</div><div style="font-size:1.5rem;font-family:var(--serif)">${fmtEGP(q.total)}</div><div class="small muted">${T('كل متجر يُنشئ طلبًا مستقلًا ويُشحن منفصلًا.')}</div></div><a class="btn primary" href="#/checkout">${T('متابعة الدفع')}</a></div>`
    : `<div class="card empty">${T('السلة فارغة.')}<br><a class="btn" style="margin-top:10px" href="#/search">${T('تصفح القطع')}</a></div>`}</div>`; });
ACT.qty = el => Cart.setQty(el.dataset.id, el.value);
ACT.rmCart = el => Cart.setQty(el.dataset.id, 0);
route('/checkout', (_, qs) => { const u = needLogin(); const gov = qs.gov ? decodeURIComponent(qs.gov) : u.gov; const cp = qs.cp ? decodeURIComponent(qs.cp) : ''; const q = Cart.quote(gov, { insure: qs.ins === undefined ? undefined : qs.ins === '1', coupon:cp });
  if (!q.groups.length) return `<div class="container"><div class="card empty">${T('السلة فارغة.')}</div></div>`;
  const codOk = db.settings.codEnabled && q.total <= db.settings.codMax;
  return `<div class="container" style="max-width:980px"><h1>${T('إتمام الشراء')}</h1><form data-form="checkout" class="grid g2">
  <div class="card"><h3>${T('بيانات الشحن')}</h3>
    <div class="field"><label class="f">${T('اسم المستلم')}</label><input class="input" name="name" value="${esc(u.name)}" required></div>
    <div class="field"><label class="f">${T('رقم الموبايل')}</label><input class="input" name="phone" value="${esc(u.phone)}" required></div>
    <div class="field"><label class="f">${T('المحافظة')}</label><select class="input" name="gov" data-change="chkGov">${GOVS.map(g => `<option value="${g[0]}" ${g[0] === gov ? 'selected' : ''}>${esc(govName(g[0]))}</option>`).join('')}</select></div>
    <div class="field"><label class="f">${T('العنوان بالتفصيل')}</label><textarea class="input" name="line" required placeholder="${T('الحي، الشارع، رقم العقار، الدور، علامة مميزة')}"></textarea></div></div>
  <div class="card"><h3>${T('طريقة الدفع')}</h3>
    ${Object.keys(PAY_METHODS).map(k => `<label class="check" style="padding:8px 0"><input type="radio" name="method" value="${k}" ${k === 'card' ? 'checked' : ''} ${k === 'cod' && !codOk ? 'disabled' : ''} ${k === 'installment' && !installmentOk(q.total) ? 'disabled' : ''}> <span>${esc(lbl(PAY_METHODS, k))}${k === 'cod' && !codOk ? ' <span class="small muted">(' + (db.settings.codEnabled ? T('الحد الأقصى') + ' ' + fmtEGP(db.settings.codMax) : T('غير متاح')) + ')</span>' : ''}${k === 'installment' ? (installmentOk(q.total) ? ' <span class="small muted">(' + T('من') + ' ' + fmtEGP(installmentFrom(q.total)) + ' ' + perMonth() + ')</span>' : (db.settings.installmentsEnabled ? ' <span class="small muted">(' + T('للطلبات من') + ' ' + fmtEGP(db.settings.installmentMin) + ')</span>' : '')) : ''}</span></label>`).join('')}${typeof installmentBox === 'function' ? installmentBox(q.total) : ''}
    <div class="notice info small" style="margin:8px 0">${T('الدفع الإلكتروني يتم في صفحة بوابة الدفع المرخصة. المنصة لا تستقبل ولا تخزن بيانات البطاقة.')}</div>
    <input type="hidden" name="coupon" value="${esc(cp)}"><div class="row" style="flex-wrap:nowrap;margin:6px 0"><input class="input" id="cp-in" placeholder="${T('كود الكوبون (إن وجد)')}" value="${esc(cp)}" style="flex:1;direction:ltr;text-transform:uppercase"><button type="button" class="btn" data-act="cpApply">${T('تطبيق')}</button></div>${cp ? (q.groups.some(g => g.discount) ? `<div class="notice info small">${T('تم تطبيق الكوبون')} <b>${esc(cp)}</b>: ${T('خصم')} ${fmtEGP(sum(q.groups, g => g.discount))}</div>` : `<div class="notice bad small">${esc(T(q.groups.map(g => g.couponMsg).filter(Boolean)[0] || 'الكوبون غير صحيح أو لا يخص متاجر السلة'))}</div>`) : ''}
    <label class="check" style="padding:6px 0"><input type="checkbox" name="insure" data-change="chkIns" ${q.groups.every(g => g.insured) ? 'checked' : ''}> <span>${T('تأمين الشحنة ضد الكسر والفقد')} (${fmtNum(db.settings.insuranceRate)}% ${T('من قيمة القطع')})</span></label>
    ${q.groups.map(g => `<div class="row between small"><span>${esc(L(g.store, 'name'))} (${fmtNum(g.items.length)})</span><span>${fmtEGP(g.subtotal)} + ${T('شحن')} ${fmtEGP(g.shipping)}${g.packaging ? ' + ' + T('تغليف قطع قابلة للكسر') + ' ' + fmtEGP(g.packaging) : ''}${g.insurance ? ' + ' + T('تأمين') + ' ' + fmtEGP(g.insurance) : ''}${g.discount ? ' − ' + T('خصم') + ' ' + fmtEGP(g.discount) : ''}</span></div>`).join('')}
    <div class="notice info small" style="margin-top:6px">${T('بعد الاستلام لديك')} ${fmtNum(db.settings.inspectionHours)} ${T('ساعة لفحص القطعة. لا يُحوَّل المبلغ للتاجر قبل تأكيدك أو انتهاء مدة الفحص.')}</div>
    <hr style="border:0;border-top:1px solid var(--line)"><div class="row between"><b>${T('الإجمالي')}</b><b style="font-size:1.3rem">${fmtEGP(q.total)}</b></div>
    <button class="btn primary block" style="margin-top:12px">${T('تأكيد الطلب')}</button></div></form></div>`; });
ACT.chkGov = el => { location.hash = '#/checkout?gov=' + encodeURIComponent(el.value) + (CURRENT.query.ins !== undefined ? '&ins=' + CURRENT.query.ins : ''); };
ACT.chkIns = el => { location.hash = '#/checkout?gov=' + encodeURIComponent(el.form.gov.value) + '&ins=' + (el.checked ? 1 : 0); };
FORMS.checkout = d => { const ids = Cart.checkout(d); if (d.method === 'cod'){ toast(T('تم إنشاء الطلب. الدفع عند الاستلام.'), 'ok'); location.hash = '#/order/' + ids[0]; } else location.hash = '#/pay/' + ids.join(','); };
route('/pay/:ids', ({ ids }) => { const u = needLogin(); const list = ids.split(',').map(id => db.orders.find(o => o.id === id && o.buyerId === u.id)).filter(Boolean);
  if (!list.length) return notFound(); const pending = list.filter(o => o.status === 'pending_payment'); const total = sum(pending, o => o.total - (o.depositCredit || 0));
  if (!pending.length) return `<div class="container" style="max-width:640px"><div class="card empty">${T('تم سداد هذه الطلبات.')}<br><a class="btn" style="margin-top:10px" href="#/orders">${T('طلباتي')}</a></div></div>`;
  return `<div class="container" style="max-width:640px"><div class="card stack" style="border:2px dashed var(--gold)"><div class="row between"><h2 style="margin:0">${T('بوابة الدفع')}</h2><span class="pill warn">${T('محاكاة')}</span></div>
  ${typeof oneClickPay === 'function' ? oneClickPay(pending) : ''}<p class="muted small">${T('في الإنتاج يتم تحويلك لصفحة بوابة دفع مرخصة من البنك المركزي المصري، ويعود الإشعار للخادم بتوقيع رقمي (Webhook) قبل تأكيد الدفع.')}</p>
  <div class="row between"><span>${T('الطلبات')}</span><b>${pending.map(o => o.id).join(SEP())}</b></div><div class="row between"><span>${T('طريقة الدفع')}</span><b>${esc(lbl(PAY_METHODS, pending[0].payment.method))}</b></div>
  <div class="row between"><span>${T('المبلغ')}</span><b style="font-size:1.5rem">${fmtEGP(total)}</b></div>
  ${pending[0].payment.method === 'ref' ? `<div class="notice info">${T('كود الدفع')}: <b style="letter-spacing:2px">${hashStr(pending[0].id).slice(0, 10).toUpperCase()}</b> — ${T('صالح لمدة ساعتين في منافذ الدفع.')}</div>` : ''}
  ${pending[0].payment.lastError ? `<div class="notice bad">${esc(T(pending[0].payment.lastError))}</div>` : ''}
  <div class="row"><button class="btn gold" data-act="paySim" data-ids="${pending.map(o => o.id).join(',')}" data-ok="1">${T('إتمام الدفع (نجاح)')}</button><button class="btn danger" data-act="paySim" data-ids="${pending.map(o => o.id).join(',')}" data-ok="0">${T('محاكاة رفض العملية')}</button><a class="btn" href="#/orders">${T('لاحقًا')}</a></div></div></div>`; });
ACT.paySim = el => { Payments.callback(el.dataset.ids.split(','), el.dataset.ok === '1'); if (el.dataset.ok === '1'){ toast(T('تم الدفع بنجاح'), 'ok'); location.hash = '#/order/' + el.dataset.ids.split(',')[0]; } else toast(T('رفضت بوابة الدفع العملية. يمكنك المحاولة مرة أخرى.'), 'bad'); };

/* ---------- orders ---------- */
route('/orders', () => { const u = needLogin(); const list = db.orders.filter(o => o.buyerId === u.id).sort((a, b) => b.createdAt - a.createdAt);
  return `<div class="container"><h1>${T('طلباتي')}</h1>${table(['رقم الطلب','التاريخ','المتجر','القطع','الإجمالي','الحالة',''], list.map(o => [`<b>${o.id}</b>${o.source === 'auction' ? ' <span class="pill gold">' + T('مزاد') + '</span>' : ''}`, fmtD(o.createdAt), esc(L(getStore(o.storeId), 'name')), esc(o.items.map(i => T(i.title)).join(SEP())), fmtEGP(o.total), pill(ORDER_STATUS, o.status), `<a class="btn sm" href="#/order/${o.id}">${T('تفاصيل')}</a>`]), 'لا توجد طلبات بعد')}</div>`; });
const FLOW = ['pending_payment','paid','processing','shipped','delivered'];
route('/order/:id', ({ id }) => {
  const u = needLogin(); const o = db.orders.find(x => x.id === id); if (!o) return notFound();
  const isBuyer = o.buyerId === u.id; guard(isBuyer || u.storeId === o.storeId || can('orders.manage'));
  const s = getStore(o.storeId); const disp = db.disputes.filter(x => x.orderId === o.id); const reviewed = db.reviews.some(r => r.orderId === o.id && r.userId === u.id);
  const idx = FLOW.indexOf(o.status);
  let actions = '';
  if (isBuyer){
    if (o.status === 'pending_payment' && o.source === 'auction') actions += `<div class="card"><h3>${T('سداد قيمة المزاد')}</h3><p class="small">${T('المهلة المتبقية')}: <b data-end="${o.dueAt}"></b></p>
      <form data-form="aucPay"><input type="hidden" name="id" value="${o.id}"><div class="grid g2"><div class="field"><label class="f">${T('اسم المستلم')}</label><input class="input" name="name" value="${esc(o.address.name)}"></div><div class="field"><label class="f">${T('الموبايل')}</label><input class="input" name="phone" value="${esc(o.address.phone)}"></div></div>
      <div class="grid g2"><div class="field"><label class="f">${T('المحافظة')}</label><select class="input" name="gov">${GOVS.map(g => `<option value="${g[0]}" ${g[0] === o.address.gov ? 'selected' : ''}>${esc(govName(g[0]))}</option>`).join('')}</select></div><div class="field"><label class="f">${T('طريقة الدفع')}</label><select class="input" name="method">${['card','wallet','ref'].concat(db.settings.codAllowedForAuctions ? ['cod'] : []).map(k => `<option value="${k}">${esc(lbl(PAY_METHODS, k))}</option>`).join('')}</select></div></div>
      <div class="field"><label class="f">${T('العنوان بالتفصيل')}</label><textarea class="input" name="line">${esc(o.address.line)}</textarea></div><button class="btn gold">${T('متابعة للدفع')}</button></form></div>`;
    else if (o.status === 'pending_payment') actions += `<a class="btn gold" href="#/pay/${o.id}">${T('ادفع الآن')}</a> `;
    if (['pending_payment','paid','processing'].includes(o.status) && o.source !== 'auction') actions += `<button class="btn danger" data-act="cancelOrder" data-id="${o.id}">${T('إلغاء الطلب')}</button> `;
    if (o.status === 'delivered' && now() - o.deliveredAt <= db.settings.returnDays * DAY) actions += `<button class="btn" data-act="returnOrder" data-id="${o.id}">${T('طلب إرجاع')}</button> `;
    if (!['pending_payment','cancelled','unpaid','disputed'].includes(o.status) && !disp.some(x => x.status === 'open')) actions += `<button class="btn" data-act="disputeOrder" data-id="${o.id}">${T('فتح نزاع')}</button> `;
  }
  return `<div class="container" style="max-width:980px"><div class="row between"><h1>${T('الطلب')} ${o.id}</h1>${pill(ORDER_STATUS, o.status)}</div>
  ${idx >= 0 ? `<div class="steps" style="margin-bottom:14px">${FLOW.map((st, i) => `<span class="${i <= idx ? 'on' : ''}">${esc(lbl(ORDER_STATUS, st))}</span>`).join('')}</div>` : ''}
  <div class="grid g2"><div class="card"><h3>${T('القطع')}</h3>${o.items.map(i => `<div class="row" style="padding:6px 0"><div style="width:54px;height:54px;border-radius:8px;overflow:hidden">${imgHTML(i.art)}</div><div style="flex:1">${i.productId ? `<a href="#/p/${i.productId}">${esc(T(i.title))}</a>` : esc(T(i.title))}<div class="small muted">${fmtNum(i.qty)} × ${fmtEGP(i.price)}</div></div></div>`).join('')}
    <hr style="border:0;border-top:1px solid var(--line)"><div class="row between small"><span>${T('الإجمالي الفرعي')}</span><span>${fmtEGP(o.subtotal)}</span></div><div class="row between small"><span>${T('الشحن')}</span><span>${fmtEGP(o.shipping)}</span></div>${o.discount ? `<div class="row between small"><span>${T('خصم')} ${o.coupon ? '(' + esc(o.coupon) + ')' : ''}</span><span>− ${fmtEGP(o.discount)}</span></div>` : ''}${o.depositCredit ? `<div class="row between small"><span>${T('خصم تأمين المزايدة المدفوع')}</span><span>− ${fmtEGP(o.depositCredit)}</span></div>` : ''}${o.packaging ? `<div class="row between small"><span>${T('تغليف قطع قابلة للكسر')}</span><span>${fmtEGP(o.packaging)}</span></div>` : ''}${o.insurance ? `<div class="row between small"><span>${T('تأمين الشحنة')}</span><span>${fmtEGP(o.insurance)}</span></div>` : ''}<div class="row between"><b>${T('الإجمالي')}</b><b>${fmtEGP(o.total)}</b></div></div>
  <div class="card stack small"><div class="row between"><span class="muted">${T('المتجر')}</span><a href="#/store/${s.id}"><b>${esc(L(s, 'name'))}</b></a></div><div class="row between"><span class="muted">${T('الدفع')}</span><span>${esc(lbl(PAY_METHODS, o.payment.method))} — ${pill(PAY_STATUS, o.payment.status)}</span></div>
    ${o.payment.ref ? `<div class="row between"><span class="muted">${T('مرجع الدفع')}</span><span>${esc(o.payment.ref)}</span></div>` : ''}<div class="row between"><span class="muted">${T('رقم التتبع')}</span><span>${esc(o.tracking || '—')}</span></div>
    <div class="row between"><span class="muted">${T('العنوان')}</span><span>${esc([o.address.name, o.address.phone, govName(o.address.gov), o.address.line].filter(Boolean).join(' — '))}</span></div>
    ${o.returnReason ? `<div class="row between"><span class="muted">${T('سبب الإرجاع')}</span><span>${esc(o.returnReason)}</span></div>` : ''}${o.returnRejected ? `<div class="notice">${T('رفض التاجر الإرجاع')}: ${esc(o.returnRejected)}</div>` : ''}
    <div><b>${T('سجل الحالة')}</b>${o.timeline.slice().reverse().map(t => `<div class="row between"><span>${esc(lbl(ORDER_STATUS, t.s))}</span><span class="muted">${fmtDT(t.t)}</span></div>`).join('')}</div></div></div>
  ${o.status === 'delivered' && o.inspectionUntil ? `<div class="notice ${o.acceptedAt ? 'info' : ''}" style="margin-top:12px">${o.acceptedAt ? T('تم قبول الاستلام') + ' ' + fmtDT(o.acceptedAt) + (o.acceptedBy === 'auto' ? ' (' + T('تلقائيًا بعد انتهاء مدة الفحص') + ')' : '') : T('فترة الفحص متبقية') + ': <b data-end="' + o.inspectionUntil + '"></b> — ' + T('افحص القطعة ثم أكّد القبول، أو افتح نزاعًا أو اطلب الإرجاع إن وجدت مشكلة.') + (isBuyer ? ` <button class="btn sm primary" data-act="acceptDel" data-id="${o.id}">${T('تأكيد الاستلام والقبول')}</button>` : '')}</div>` : ''}
  ${o.shipment && o.shipment.events && o.shipment.events.length ? `<div class="card" style="margin-top:12px"><h3>${T('تتبع الشحنة')} — ${esc(T((CARRIERS.find(c => c[0] === o.shipment.carrier) || [0, ''])[1]))} <code>${esc(o.shipment.tracking)}</code></h3>${o.shipment.events.slice().reverse().map(e => `<div class="row between small" style="padding:4px 0;border-bottom:1px dashed var(--line)"><span>${esc(T(SHIP_EVENTS[e.s] || e.s))}${e.note ? ' — ' + esc(e.note) : ''}</span><span class="muted">${fmtDT(e.t)}</span></div>`).join('')}</div>` : ''}
  <div class="row" style="margin:14px 0">${actions}${o.payment.status === 'paid' || o.invoiceNo ? `<a class="btn" href="#/invoice/${o.id}">${ic('file', 15)} ${T('الفاتورة')}</a>` : ''}${isBuyer && o.status === 'delivered' ? `<button class="btn" data-act="clFromOrder" data-id="${o.id}">${ic('star', 15)} ${T('أضف لمجموعتي')}</button>` : ''}${!isBuyer && o.shipment ? `<a class="btn" href="#/waybill/${o.id}">${T('البوليصة')}</a>` : ''}</div>
  ${isBuyer && o.status === 'delivered' && !reviewed ? `<div class="card"><h3>${T('قيّم تجربتك')}</h3><form data-form="review"><input type="hidden" name="orderId" value="${o.id}"><div class="grid g2"><div class="field"><label class="f">${T('تقييم المتجر وتجربة الشراء')}</label><select class="input" name="storeRating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select></div><div class="field"><label class="f">${T('تقييم القطعة')}</label><select class="input" name="productRating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select></div></div><div class="field"><textarea class="input" name="text" placeholder="${T('اكتب رأيك (اختياري)')}"></textarea></div><button class="btn primary">${T('نشر التقييم')}</button></form></div>` : ''}
  ${disp.map(t => disputeThread(t)).join('')}</div>`;
});
function disputeThread(t){ return `<div class="card" style="margin-top:12px"><div class="row between"><h3 style="margin:0">${T('نزاع')} ${t.id} — ${esc(T(t.reason))}</h3><span class="pill ${t.status === 'open' ? 'bad' : 'ok'}">${esc(T(t.status === 'open' ? 'مفتوح' : t.status === 'resolved_buyer' ? 'حُل لصالح المشتري' : 'حُل لصالح التاجر'))}</span></div>
  ${t.messages.map(m => `<div style="padding:8px 0;border-bottom:1px dashed var(--line)"><b class="small">${esc((getUser(m.by) || { name:'—' }).name)}</b> <span class="small muted">${fmtDT(m.t)}</span><div>${esc(m.text)}</div></div>`).join('')}
  ${t.status === 'open' ? `<form data-form="dmsg" class="row" style="margin-top:8px"><input type="hidden" name="id" value="${t.id}"><input class="input" name="text" id="dmsg-${t.id}" style="flex:1" placeholder="${T('اكتب رسالة…')}"><button class="btn">${T('إرسال')}</button></form>` : `<div class="small muted">${T('القرار')}: ${esc(t.resolution)}</div>`}</div>`; }
FORMS.aucPay = d => { BuyerSvc.prepareAuctionPayment(d.id, d); location.hash = '#/pay/' + d.id; };
ACT.cancelOrder = el => confirmBox(T('تأكيد إلغاء الطلب؟ سيُرد المبلغ المدفوع لنفس وسيلة الدفع.'), () => { BuyerSvc.cancel(el.dataset.id); toast(T('تم إلغاء الطلب'), 'ok'); }, { danger:true });
ACT.returnOrder = el => confirmBox(T('اكتب سبب طلب الإرجاع.'), v => { BuyerSvc.requestReturn(el.dataset.id, v); toast(T('تم إرسال طلب الإرجاع للتاجر'), 'ok'); }, { input:T('السبب'), yes:T('إرسال') });
ACT.disputeOrder = el => modal(`<h3>${T('فتح نزاع')}</h3><form data-form="dispute"><input type="hidden" name="id" value="${el.dataset.id}"><div class="field"><label class="f">${T('السبب')}</label><select class="input" name="reason">${['القطعة غير مطابقة للوصف','وصلت القطعة تالفة','لم تصل الشحنة','مشكلة في الاسترداد','اشتباه في أصالة أو ملكية القطعة','أخرى'].map(r => `<option>${T(r)}</option>`).join('')}</select></div><div class="field"><label class="f">${T('التفاصيل')}</label><textarea class="input" name="text"></textarea></div><div class="row end"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('فتح النزاع')}</button></div></form>`);
FORMS.dispute = d => { BuyerSvc.openDispute(d.id, d.reason, d.text); closeModal(); toast(T('تم فتح النزاع'), 'ok'); };
FORMS.dmsg = d => { BuyerSvc.disputeMessage(d.id, d.text); };
FORMS.review = d => { BuyerSvc.review(d); toast(T('شكرًا لتقييمك'), 'ok'); };

/* ---------- favorites / compare / store ---------- */
route('/favorites', () => { const u = needLogin(); const list = (db.favs[u.id] || []).map(getProduct).filter(p => p && isPublic(p));
  return `<div class="container"><h1>${T('المفضلة')}</h1>${list.length ? `<div class="grid products">${list.map(productCard).join('')}</div>` : `<div class="card empty">${T('لم تضف قطعًا للمفضلة بعد.')}</div>`}</div>`; });
route('/compare', () => { const u = needLogin(); const list = (db.compare[u.id] || []).map(getProduct).filter(Boolean);
  if (!list.length) return `<div class="container"><h1>${T('المقارنة')}</h1><div class="card empty">${T('أضف حتى 4 قطع للمقارنة من صفحة القطعة.')}</div></div>`;
  const rows = [['الصورة', p => `<div style="width:110px;height:110px;border-radius:10px;overflow:hidden">${imgHTML(p.images[0])}</div>`], ['القطعة', p => `<a href="#/p/${p.id}"><b>${esc(L(p, 'title'))}</b></a>`], ['السعر', p => fmtEGP(priceNow(p))], ['طريقة البيع', p => T(p.saleType === 'auction' ? 'مزاد' : 'سعر ثابت')], ['الحالة', p => esc(lbl(CONDITIONS, p.condition))], ['الخامة', p => esc(TX(p.material))], ['العمر التقريبي', p => esc(TX(p.age || '—'))], ['بلد المنشأ', p => esc(TX(p.origin || '—'))], ['الأبعاد', p => esc(TX(p.dims || '—'))], ['التوثيق', p => esc(lbl(AUTH, p.authStatus))], ['جواز القطعة', p => `<a class="gold" href="#/passport/${p.id}">${passportCode(p)}</a>`], ['ثقة التاجر', p => trustPill(storeTrust(p.storeId))], ['التقسيط', p => p.saleType === 'fixed' && installmentOk(priceNow(p)) ? T('من') + ' ' + fmtEGP(installmentFrom(priceNow(p))) + ' ' + perMonth() : '—'], ['يقبل عروض أسعار', p => p.acceptOffers ? '✓' : '—'], ['المتجر', p => esc(L(getStore(p.storeId), 'name'))], ['', p => `<button class="btn sm danger" data-act="cmp" data-id="${p.id}">${T('إزالة')}</button>`]];
  return `<div class="container"><h1>${T('مقارنة القطع')}</h1><div class="tablewrap"><table>${rows.map(([l, f]) => `<tr><th>${T(l)}</th>${list.map(p => `<td>${f(p)}</td>`).join('')}</tr>`).join('')}</table></div></div>`; });
/* ---------- account ---------- */
route('/account', () => { const u = needLogin();
  const myBids = db.bids.filter(b => b.userId === u.id); const aucIds = [...new Set(myBids.map(b => b.auctionId))];
  return `<div class="container" style="max-width:980px"><h1>${T('حسابي')}</h1><div class="grid g2">
  <div class="card stack"><h3>${esc(u.name)}</h3><div class="small">${esc(u.email)} • ${esc(u.phone)} • ${esc(govName(u.gov))}</div><div class="small muted">${roleDefs(u).map(r => esc(L(r, 'name'))).join(' • ')}</div>
    <div class="row"><span class="pill ${u.phoneVerified ? 'ok' : 'warn'}">${T(u.phoneVerified ? 'الهاتف موثق' : 'الهاتف غير موثق')}</span><span class="pill ${u.idVerified ? 'ok' : 'warn'}">${T(u.idVerified ? 'الهوية موثقة' : 'الهوية غير موثقة')}</span><span class="pill ${u.bidderVerified ? 'ok' : 'warn'}">${T(u.bidderVerified ? 'مسموح بالمزايدة' : 'غير مؤهل للمزايدة')}</span></div>
    ${u.strikes ? `<div class="notice bad">${T('مخالفات عدم سداد')}: ${fmtNum(u.strikes)}${u.biddingBanned ? ' — ' + T('المزايدة موقوفة') : ''}</div>` : ''}
    ${!u.bidderVerified ? `<div class="card flat" style="background:var(--surface-2)"><b>${T('توثيق حساب المزايد')}</b><p class="small muted">${T('في الإنتاج: رمز SMS للهاتف + صورة البطاقة وصورة شخصية تراجعها جهة تحقق. هنا: اضغط «إرسال الرمز» ثم أدخله.')}</p><div class="row"><button class="btn sm" data-act="sendOtp">${T('إرسال الرمز')}</button></div><form data-form="verifyBidder" class="row" style="margin-top:8px"><input class="input" id="otp-in" name="code" maxlength="6" placeholder="------" style="width:140px;letter-spacing:4px"><button class="btn primary sm">${T('توثيق')}</button></form></div>` : ''}
  </div>
  <div class="card"><h3>${T('مزاداتي')}</h3>${aucIds.length ? aucIds.map(aid => { const a = getAuction(aid); const p = db.products.find(x => x.id === a.productId); const mine = Math.max(...myBids.filter(b => b.auctionId === aid).map(b => b.amount)); return `<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="#/a/${a.id}">${esc(L(p, 'title'))}</a><span class="small">${T('أعلى مزايدة لي')} ${fmtEGP(mine)} ${a.leaderId === u.id ? `<span class="pill ok">${T(a.status === 'live' ? 'متصدر' : 'فائز')}</span>` : ''} ${pill(AUCTION_STATUS, a.status)}</span></div>`; }).join('') : `<div class="muted small">${T('لم تشارك في مزادات بعد.')}</div>`}</div></div></div>`; });
let OTP = null;
ACT.sendOtp = () => { OTP = String(Math.floor(100000 + Math.random() * 900000)); toast(T('رسالة SMS (محاكاة): رمز التوثيق') + ' ' + OTP); };
FORMS.verifyBidder = d => { if (!OTP) throw new AppError('اضغط «إرسال الرمز» أولًا.'); if (d.code !== OTP) throw new AppError('الرمز غير صحيح.'); BuyerSvc.verifyBidder(d.code); OTP = null; toast(T('تم توثيق حسابك ويمكنك المزايدة الآن'), 'ok'); };

/* ---------- become a seller ---------- */
route('/sell', () => { const u = me();
  if (u && u.storeId) return `<div class="container"><div class="card empty">${T('لديك متجر بالفعل.')} <a class="btn" href="#/seller">${T('بوابة التاجر')}</a></div></div>`;
  const s = db.settings;
  return `<div class="container"><h1>${T('افتح متجرك على أنتيكات ماركت')}</h1><p class="muted">${T('متجر مستقل باسم محلك، إدارة منتجات ومخزون وطلبات ومزادات وتقارير مالية.')} ${T('عمولة البيع المباشر')} ${fmtNum(s.commissionDirect)}% • ${T('عمولة المزاد')} ${fmtNum(s.commissionAuction)}%</p>
  <div class="grid g3" style="margin:16px 0">${s.plans.map(p => `<div class="card stack"><h2 style="margin:0">${esc(L(p, 'name'))}</h2><div style="font-size:1.6rem;font-family:var(--serif);color:var(--gold)">${fmtEGP(p.priceMonthly)} <span class="small muted">/ ${T('شهريًا')}</span></div><div class="small muted">${T('أو')} ${fmtEGP(p.priceYearly)} ${T('سنويًا')}</div>
    <ul class="small" style="padding-inline-start:18px;margin:0"><li>${T('حتى')} ${fmtNum(p.maxProducts)} ${T('منتج')}</li><li>${fmtNum(p.maxAuctions)} ${T('مزاد متزامن')}</li><li>${fmtNum(p.featuredSlots)} ${T('إعلان مميز مجاني')}</li><li>${T('خصم على العمولة')} ${fmtNum(p.commissionDiscount)}%</li><li>${T(p.analytics ? 'تقارير وتحليلات متقدمة' : 'تقارير أساسية')}</li><li>${fmtNum(p.team)} ${T('أعضاء فريق')}</li></ul></div>`).join('')}</div>
  ${u ? `<form class="card" data-form="becomeSeller" style="max-width:760px"><h3>${T('بيانات المتجر')}</h3><div class="grid g2"><div class="field"><label class="f">${T('اسم المحل (عربي)')}</label><input class="input" name="name_ar" required></div><div class="field"><label class="f">${T('اسم المحل (إنجليزي)')}</label><input class="input" name="name_en"></div></div>
    <div class="grid g2"><div class="field"><label class="f">${T('المحافظة')}</label><select class="input" name="gov">${GOVS.map(g => `<option value="${g[0]}" ${g[0] === u.gov ? 'selected' : ''}>${esc(govName(g[0]))}</option>`).join('')}</select></div><div class="field"><label class="f">${T('العنوان')}</label><input class="input" name="address" required></div></div>
    <div class="field"><label class="f">${T('وصف المتجر')}</label><textarea class="input" name="desc_ar"></textarea></div>
    <div class="field"><label class="f">${T('الباقة')}</label><select class="input" name="plan">${s.plans.map(p => `<option value="${p.id}">${esc(L(p, 'name'))} — ${fmtEGP(p.priceMonthly)}</option>`).join('')}</select></div>
    <div class="field"><label class="f">${T('مستندات التوثيق (البطاقة، السجل التجاري، البطاقة الضريبية)')}</label><input class="input" type="file" multiple id="kycfiles" accept=".pdf,image/*"></div>
    <label class="check"><input type="checkbox" name="accept"> <span>${T('أقر بالالتزام بشروط التجار، وعدم عرض أي قطع أثرية محمية وفق القانون 117 لسنة 1983 أو مقتنيات محظور تداولها، وبتقديم مستندات الملكية عند الطلب.')}</span></label>
    <button class="btn primary" style="margin-top:12px">${T('إنشاء المتجر')}</button></form>` : `<a class="btn primary" href="#/login?next=/sell">${T('سجّل الدخول لفتح متجر')}</a>`}</div>`; });
FORMS.becomeSeller = d => { const f = document.getElementById('kycfiles'); d.docs = f ? [...f.files].map(x => x.name) : []; BuyerSvc.becomeSeller(d); toast(T('تم إنشاء متجرك. التوثيق قيد المراجعة.'), 'ok'); location.hash = '#/seller'; };

function storyCard(p){ if (!p.story_ar) return ''; return `<div class="card" style="border-color:var(--gold);background:linear-gradient(180deg,color-mix(in srgb,var(--gold) 7%,var(--surface)),var(--surface))"><div class="row" style="gap:8px">${ic('file', 18)}<h3 style="margin:0">${T('حكاية القطعة')}</h3></div><p style="font-family:var(--serif);font-size:1.1rem;line-height:2;margin:8px 0 0">${esc(L(p, 'story'))}</p><div class="small muted">${T('رواية التاجر عن مصدر القطعة وتاريخها، وليست شهادة من المنصة.')}</div></div>`; }
function proxyBox(a){ const mp = Auctions.myProxy(a.id);
  return `<details style="margin-top:8px" ${mp ? 'open' : ''}><summary class="small" style="cursor:pointer;color:var(--gold-2)">${T('مزايدة آلية — حدد أقصى مبلغ وسيزايد النظام عنك')}</summary>
    <form data-form="proxy" class="stack" style="margin-top:8px"><input type="hidden" name="aid" value="${a.id}">${mp ? `<div class="small" style="color:#D8C2AE">${T('حدك الأقصى الحالي (سري)')}: <b style="color:var(--gold-2)">${fmtEGP(mp.max)}</b></div>` : ''}
    <div class="row" style="flex-wrap:nowrap"><input class="input" id="px-in" name="max" type="number" min="${Auctions.minNext(a)}" step="${incOf(a)}" placeholder="${T('أقصى مبلغ')}" style="background:#2A0D12;color:#fff;border-color:#7A3A42"><button class="btn">${T(mp ? 'رفع الحد' : 'تفعيل')}</button></div>
    <div class="small" style="color:#D8C2AE">${T('يزايد النظام بالحد الأدنى للزيادة فقط عند الحاجة، ولا يتجاوز حدك. حدك لا يظهر لأي طرف.')}</div></form></details>`; }
FORMS.proxy = d => { const r = Auctions.setProxy(d.aid, d.max); toast(r.leader ? T('تم تفعيل المزايدة الآلية — أنت المتصدر بسعر') + ' ' + fmtEGP(r.price) : T('تم تفعيل الحد، لكن مزايدًا آخر لديه حد أعلى. السعر الحالي') + ' ' + fmtEGP(r.price), r.leader ? 'ok' : 'bad'); };

function expertCards(p){ const rs = db.expertRequests.filter(r => r.productId === p.id && r.status === 'completed' && r.role === 'seller'); if (!rs.length) return '';
  return rs.map(r => { const e = db.experts.find(x => x.id === r.expertId) || {}; return `<div class="card"><div class="row between"><h3 style="margin:0">${ic('shield', 16)} ${T('تقرير خبير مستقل')}</h3><span class="pill ${OPINIONS[r.report.opinion][1]}">${T(OPINIONS[r.report.opinion][0])}</span></div><div class="small muted">${esc(e.name)} — ${esc(r.report.ref)} — ${fmtD(r.report.t)}</div><p style="margin:6px 0 0">${esc(r.report.summary)}</p><div class="small muted">${T('رأي مهني مستقل طلبه التاجر، وليس شهادة من المنصة.')}</div></div>`; }).join(''); }
ACT.acceptDel = el => confirmBox(T('بتأكيد القبول تقر بأنك فحصت القطعة ووجدتها مطابقة، ويُحوَّل المستحق للتاجر. متابعة؟'), () => { BuyerSvc.acceptDelivery(el.dataset.id); toast(T('شكرًا، تم تأكيد القبول'), 'ok'); });

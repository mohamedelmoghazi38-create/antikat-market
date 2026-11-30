/* =====================================================================
   UI layer — shared shell, router, components. Presentation only.
   ===================================================================== */
const PREFS = (() => { try { return JSON.parse(Store.get(PREF_KEY) || '{}'); } catch(e){ return {}; } })();
const EN_ENABLED = true; /* النسخة الإنجليزي مؤجلة لحد ما الترجمة تكمل */
LANG = EN_ENABLED ? (PREFS.lang || 'ar') : 'ar';
function savePrefs(){ Store.set(PREF_KEY, JSON.stringify(PREFS)); }
function T(s){ return LANG === 'en' ? enText(s) : s; }
function L(o, f){ if (!o) return ''; return (LANG === 'en' && o[f + '_en']) ? o[f + '_en'] : (o[f + '_ar'] || o[f + '_en'] || ''); }
function lbl(map, k){ const v = map[k]; if (!v) return k; return LANG === 'en' && v[1] && !['ok','warn','bad','info','gold',''].includes(v[1]) ? v[1] : T(v[0]); }
const PAY_STATUS = { pending:['بانتظار الدفع','warn'], paid:['مدفوع','ok'], refunded:['مُسترد','info'], cod_pending:['يُحصَّل عند الاستلام','gold'], void:['ملغي — لم يُسدَّد','bad'] };
function pill(map, k){ const v = map[k] || [k, '']; return `<span class="pill ${v[1] || ''}">${esc(T(v[0]))}</span>`; }
function stars(n){ n = Math.round(n || 0); return `<span class="gold" aria-label="${n}/5">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`; }
function govName(ar){ const g = GOVS.find(x => x[0] === ar); return g ? (LANG === 'en' ? g[1] : g[0]) : (ar || ''); }

const ICON = {
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  cart:'<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>', moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gavel:'<path d="M14 4l6 6M11 7l6 6M8 10l6-6M10 14l-6 6"/>', store:'<path d="M4 9l1-5h14l1 5M4 9h16v11H4zM9 20v-6h6v6"/>', chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  box:'<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>', shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .8 3.3 2.7 4 5.5"/>', alert:'<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
  tag:'<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>', star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', ai:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M7 17l2-2M15 9l2-2"/><circle cx="12" cy="12" r="3"/>',
  compare:'<path d="M8 3v18M16 3v18M3 8h5M16 16h5"/>', chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  camera:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>', eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', plus:'<path d="M12 5v14M5 12h14"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;

/* ---------- toasts & modals ---------- */
function toast(msg, kind = ''){ let w = document.querySelector('.toasts'); if (!w){ w = document.createElement('div'); w.className = 'toasts'; document.body.appendChild(w); }
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; w.appendChild(t); setTimeout(() => t.remove(), kind === 'bad' ? 6000 : 3800); }
function modal(html, opts = {}){ closeModal(); const o = document.createElement('div'); o.className = 'overlay'; o.id = 'modal';
  o.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`; o.addEventListener('click', e => { if (e.target === o) closeModal(); }); document.body.appendChild(o);
  const f = o.querySelector('input,select,textarea'); if (f) setTimeout(() => f.focus(), 30); }
function closeModal(){ const m = document.getElementById('modal'); if (m) m.remove(); }
function confirmBox(text, onYes, opts = {}){
  modal(`<h3>${esc(opts.title || T('تأكيد'))}</h3><p>${esc(text)}</p>${opts.input ? `<div class="field"><label class="f">${esc(opts.input)}</label><textarea class="input" id="cb-in"></textarea></div>` : ''}
  <div class="row end"><button class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn ${opts.danger ? 'danger' : 'primary'}" id="cb-yes">${esc(opts.yes || T('تأكيد'))}</button></div>`);
  document.getElementById('cb-yes').onclick = () => run(() => { const v = opts.input ? document.getElementById('cb-in').value.trim() : undefined; const r = onYes(v); closeModal(); return r; });
}
/** Wraps any action: shows business errors as toasts, never swallows unexpected errors silently. */
function run(fn){
  try { const r = fn(); if (r && typeof r.then === 'function') r.catch(handleErr); return r; } catch(e){ handleErr(e); }
}
function handleErr(e){ if (e && e.app) toast(T(e.message), 'bad'); else { console.error(e); toast(T('حدث خطأ غير متوقع. تم تسجيله.') + (e && e.message ? ' (' + e.message + ')' : ''), 'bad'); } }

/* ---------- forms ---------- */
function formData(f){
  const o = {};
  f.querySelectorAll('input,select,textarea').forEach(el => { if (!el.name) return;
    if (el.type === 'checkbox'){ if (el.name.endsWith('[]')){ const k = el.name.slice(0, -2); o[k] = o[k] || []; if (el.checked) o[k].push(el.value); } else o[el.name] = el.checked; }
    else if (el.type === 'radio'){ if (el.checked) o[el.name] = el.value; }
    else if (el.type !== 'file') o[el.name] = el.value; });
  return o;
}
const ACT = {}, FORMS = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (!e.target.closest('.menu') && !e.target.closest('[data-act="menu"]')) document.querySelectorAll('.menu').forEach(m => m.remove()); return; }
  const fn = ACT[el.dataset.act]; if (!fn) return; e.preventDefault(); run(() => fn(el, e));
});
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = FORMS[f.dataset.form]; if (fn) run(() => fn(formData(f), f)); });
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && ACT[el.dataset.change]) run(() => ACT[el.dataset.change](el, e)); });
ACT.closeModal = () => closeModal();
ACT.go = el => { location.hash = el.dataset.href; };

/* ---------- image helpers ---------- */
function compressImage(file, max = 760, q = 0.72){
  return new Promise((res, rej) => { if (!/^image\//.test(file.type)) return rej(new AppError('الملف ليس صورة.')); if (file.size > 15e6) return rej(new AppError('حجم الصورة كبير جدًا (الحد 15 ميجابايت).'));
    const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; img.onerror = () => rej(new AppError('تعذر قراءة الصورة.')); img.src = r.result; }; r.onerror = () => rej(new AppError('تعذر قراءة الملف.')); r.readAsDataURL(file); });
}

/* ---------- router ---------- */
const ROUTES = [];
function route(pattern, fn, opts = {}){ const keys = []; const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$'); ROUTES.push({ re, keys, fn, opts }); }
let CURRENT = { path:'/', params:{}, query:{}, opts:{} };
function parseHash(){ const h = decodeURIComponent((location.hash || '#/').slice(1)); const [path, qs] = h.split('?'); const query = {}; (qs || '').split('&').filter(Boolean).forEach(kv => { const [k, v = ''] = kv.split('='); query[k] = v; }); return { path: path || '/', query }; }
function render(){
  const { path, query } = parseHash();
  let match = null, params = {};
  for (const r of ROUTES){ const m = path.match(r.re); if (m){ match = r; r.keys.forEach((k, i) => params[k] = m[i + 1]); break; } }
  CURRENT = { path, params, query, opts: match ? match.opts : {} };
  const ae = document.activeElement; const keep = ae && ae.id && ['INPUT','TEXTAREA','SELECT'].includes(ae.tagName) ? { id:ae.id, v:ae.value, s:ae.selectionStart } : null;
  const view = document.getElementById('view');
  try { view.innerHTML = match ? match.fn(params, query) : notFound(); }
  catch(e){ if (!e.app) console.error(e); view.innerHTML = `<div class="container"><div class="card notice bad">${esc(e.app ? T(e.message) : T('تعذر عرض الصفحة.') + ' ' + e.message)}</div></div>`; }
  if (keep){ const el = document.getElementById(keep.id); if (el){ el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch(e){} } }
  renderHeader();
  document.querySelectorAll('[data-after]').forEach(el => { const f = AFTER[el.dataset.after]; if (f) run(() => f(el)); });
  tickClocks();
}
const AFTER = {};
function notFound(){ return `<div class="container empty"><h2>${T('الصفحة غير موجودة')}</h2><a class="btn" href="#/">${T('العودة للرئيسية')}</a></div>`; }
function guard(check, msg){ if (!check) throw new AppError(msg || 'ليست لديك صلاحية لعرض هذه الصفحة.'); }
function needLogin(){ if (!me()){ setTimeout(() => { location.hash = '#/login?next=' + encodeURIComponent(location.hash.slice(1)); }, 0); throw new AppError('سجّل الدخول للمتابعة.'); } return me(); }

/* ---------- shell ---------- */
function applyTheme(){ document.documentElement.dataset.theme = PREFS.theme || 'light'; document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; }
function renderHeader(){
  const u = me(); const unread = u ? db.notifs.filter(n => n.userId === u.id && !n.read).length : 0; const cc = u ? Cart.count() : 0;
  const { path } = parseHash(); const inPortal = path.startsWith('/seller') || path.startsWith('/admin');
  const nMsg = u ? Chat.unread() : 0; const dot = n => n ? `<span class="badge-dot">${fmtNum(n)}</span>` : '';
  const searchForm = id => `<form class="search" data-form="search" role="search"><input name="q" ${id ? 'id="hq"' : ''} placeholder="${T('ابحث بالعامية: نجفة كريستال تحت 50 ألف في القاهرة…')}" value="${esc(CURRENT.query.q || '')}" aria-label="${T('بحث')}"><button type="button" data-act="imgSearch" title="${T('البحث بالصورة')}" aria-label="${T('البحث بالصورة')}">${ic('camera')}</button><button aria-label="${T('بحث')}">${ic('search')}</button></form>`;
  document.getElementById('hdr').innerHTML = `
  <div class="topbar"><div class="container">
    <a class="brand" href="#/" aria-label="${LANG === 'ar' ? 'أنتيكات ماركت — الرئيسية' : 'Antikat Market — Home'}">${LOGO}${wordmark('wmh')}</a>
    ${searchForm(true)}
    <nav class="tb-actions" style="margin-inline-start:auto;position:relative" aria-label="${T('القائمة')}">
      <a class="iconbtn hide-sm" href="#/auctions" title="${T('المزادات')}">${ic('gavel')}<span class="small lbl">${T('المزادات')}</span></a>
      <span class="tb-sep"></span>
      ${EN_ENABLED ? `<button class="iconbtn hide-sm" data-act="lang" title="Language / اللغة"><span class="small" style="font-weight:600">${LANG === 'ar' ? 'EN' : 'ع'}</span></button>` : ''}
      <button class="iconbtn hide-sm" data-act="theme" title="${T(PREFS.theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الليلي')}" aria-label="${T('الوضع الليلي')}">${ic(PREFS.theme === 'dark' ? 'sun' : 'moon')}</button>
      ${u ? `<a class="iconbtn" href="#/messages" title="${T('الرسائل')}" aria-label="${T('الرسائل')}">${ic('chat')}${dot(nMsg)}</a><a class="iconbtn" href="#/notifications" title="${T('الإشعارات')}" aria-label="${T('الإشعارات')}">${ic('bell')}${dot(unread)}</a>` : ''}
      <a class="iconbtn" href="#/cart" title="${T('السلة')}" aria-label="${T('السلة')}">${ic('cart')}${dot(cc)}</a>
      <button class="iconbtn user${u ? ' in' : ''}" data-act="menu" aria-haspopup="menu">${ic('user', 17)}<span class="small">${u ? esc(u.name.replace(/^(م\.|د\.|أ\.|أ\/)\s*/, '').split(' ')[0]) : T('دخول')}</span></button>
    </nav>
  </div>${inPortal || path === '/' ? '' : `<div class="mobile-search"><div class="container">${searchForm(false)}</div></div>`}</div>
  ${inPortal ? '' : `<div class="catbar"><nav class="container" aria-label="${T('الأقسام')}">${db.categories.filter(c => !c.parentId && c.active).sort((a, b) => a.order - b.order).map(c => `<a href="#/c/${c.id}" class="${CURRENT.params.id === c.id ? 'on' : ''}">${esc(L(c, 'name'))}</a>`).join('')}</nav></div>`}`;
  document.getElementById('ftr').innerHTML = inPortal ? '' : `<div class="footer"><div class="container"><div class="cols">
    <div><a class="fb-brand" href="#/">${LOGO}${wordmark('wmf')}</a><p style="margin:8px 0 0;max-width:30em">${T('سوق التحف والأنتيكات والمقتنيات النادرة في مصر: متاجر موثقة، ومزادات بمؤقت موحد، ومراجعة قانونية للقطع.')}</p></div>
    <div><h4>${T('تسوّق')}</h4><a href="#/search">${T('كل القطع')}</a><a href="#/auctions">${T('المزادات')}</a><a href="#/calendar">${T('تقويم المزادات')}</a><a href="#/prices">${T('أرشيف أسعار البيع')}</a><a href="#/events">${T('مزادات الكتالوج')}</a><a href="#/wanted">${T('مطلوب')}</a><a href="#/guess">${T('خمّن السعر')}</a><a href="#/viewing-day">${T('يوم معاينة')}</a></div>
    <div><h4>${T('بيع')}</h4><a href="#/sell">${T('افتح متجرك')}</a><a href="#/consign">${T('بيع بالأمانة')}</a><a href="#/help">${T('المساعد الذكي')}</a></div>
    <div><h4>${T('الثقة')}</h4><a href="#/journal">${T('مجلة أنتيكات')}</a><a href="#/support">${T('مركز المساعدة')}</a><a href="#/verify/-">${T('تحقق من جواز قطعة')}</a><a href="#/legal">${T('الشروط والسياسات')}</a><a href="javascript:void 0" data-act="tourStart">${T('جرّب الموقع في دقيقتين')}</a>${PWA.canOffer() ? `<a href="javascript:void 0" data-act="installApp">${T('ثبّت التطبيق')}</a>` : ''}</div></div>
    <div class="legal"><span>${T('المنصة وسيط تجاري وليست جهة اعتماد للأصالة أو الملكية القانونية. يُحظر تداول القطع الأثرية المحمية وفق القانون 117 لسنة 1983.')}</span><span>ANTIKAT MARKET • ${T(APP_VERSION)}</span></div></div></div>`;
}
ACT.lang = () => { if (!EN_ENABLED) return; LANG = PREFS.lang = LANG === 'ar' ? 'en' : 'ar'; savePrefs(); applyTheme(); render(); };
ACT.theme = () => { PREFS.theme = PREFS.theme === 'dark' ? 'light' : 'dark'; savePrefs(); applyTheme(); renderHeader(); };
ACT.menu = el => {
  const ex = document.querySelector('.menu'); if (ex){ ex.remove(); return; }
  const u = me(); const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = u ? `<div style="padding:6px 10px"><b>${esc(u.name)}</b><div class="small muted">${roleDefs(u).map(r => esc(L(r, 'name'))).join(' • ')}</div></div><hr>
    <a href="#/account">${T('حسابي')}</a><a href="#/orders">${T('طلباتي')}</a><a href="#/favorites">${T('المفضلة')}</a><a href="#/compare">${T('المقارنة')}</a><a href="#/alerts">${T('تنبيهاتي')}</a><a href="#/offers">${T('عروض الأسعار')}</a><a href="#/messages">${T('الرسائل')}</a><a href="#/viewings">${T('مواعيد المعاينة')}</a><a href="#/viewing-day">${T('يوم معاينة')}</a><a href="#/wanted">${T('مطلوب وعمليات البحث المحفوظة')}</a><a href="#/watchlist">${T('قائمة مراقبة المزادات')}</a><a href="#/collection">${T('مجموعتي')}</a><a href="#/support">${T('مركز المساعدة')}</a><a href="#/following">${T('متابعاتي')}</a><a href="#/experts/mine">${T('طلبات رأي الخبراء')}</a>${can('expert.reports') ? `<hr><a href="#/expert">${ic('shield', 15)} ${T('بوابة الخبير')}</a>` : ''}<a href="#/notifications">${T('الإشعارات')}</a>
    ${isSeller(u) ? `<hr><a href="#/seller">${ic('store', 15)} ${T('بوابة التاجر')}</a>` : `<hr><a href="#/sell">${T('افتح متجرك')}</a>`}
    ${isAdmin(u) ? `<a href="#/admin">${ic('shield', 15)} ${T('لوحة الإدارة')}</a>` : ''}
    <hr><button data-act="tourStart">${T('جرّب الموقع في دقيقتين')}</button>${PWA.canOffer() ? `<button data-act="installApp">${T('ثبّت التطبيق')}</button>` : ''}<button data-act="demoReset">${T('رجّع بيانات التجربة')}</button><a href="#/login">${T('تبديل الحساب التجريبي')}</a><button data-act="logout">${T('تسجيل الخروج')}</button>`
    : `<a href="#/login">${T('تسجيل الدخول / حساب جديد')}</a><a href="#/sell">${T('افتح متجرك')}</a><hr><button data-act="tourStart">${T('جرّب الموقع في دقيقتين')}</button>${PWA.canOffer() ? `<button data-act="installApp">${T('ثبّت التطبيق')}</button>` : ''}`;
  el.parentElement.appendChild(m);
};
ACT.logout = () => { Auth.logout(); document.querySelectorAll('.menu').forEach(m => m.remove()); location.hash = '#/'; render(); toast(T('تم تسجيل الخروج')); };
FORMS.search = d => { location.hash = '#/search?q=' + encodeURIComponent(d.q || ''); };

/* ---------- clocks ---------- */
function splitDur(ms){ ms = Math.max(0, ms); const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN), s = Math.floor(ms % MIN / 1000); return { d, h, m, s }; }
function durText(ms){ const { d, h, m, s } = splitDur(ms); const p = n => String(n).padStart(2, '0'); return (d ? d + (LANG === 'ar' ? 'ي ' : 'd ') : '') + p(h) + ':' + p(m) + ':' + p(s); }
function tickClocks(){
  document.querySelectorAll('[data-end]').forEach(el => { const left = +el.dataset.end - now();
    if (el.classList.contains('countdown')){ const { d, h, m, s } = splitDur(left); el.innerHTML = [[d, T('يوم')], [h, T('ساعة')], [m, T('دقيقة')], [s, T('ثانية')]].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><span>${l}</span></div>`).join(''); el.classList.toggle('urgent', left < 2 * MIN); }
    else el.textContent = left > 0 ? durText(left) : T('انتهى'); });
}
setInterval(() => { tickClocks(); if (db) Auctions.tick(); }, 1000);

/* ---------- components ---------- */
function productCard(p){
  const s = getStore(p.storeId); const a = p.saleType === 'auction' ? auctionOfProduct(p.id) : null; const fav = Catalog.isFav(p.id);
  return `<article class="pcard">
    <button class="fav ${fav ? 'on' : ''}" data-act="fav" data-id="${p.id}" aria-label="${T('المفضلة')}">${ic('heart', 16)}</button>
    ${a && a.status === 'live' ? `<span class="ribbon live">${T('مزاد مباشر')} • <span data-end="${a.endAt}"></span></span>` : a && a.status === 'scheduled' ? `<span class="ribbon">${T('مزاد قريبًا')}</span>` : p.featured ? `<span class="ribbon">${T('مميز')}</span>` : ''}
    <a href="${a ? '#/a/' + a.id : '#/p/' + p.id}" class="img">${imgHTML(p.images[0], L(p, 'title'))}</a>
    <a href="${a ? '#/a/' + a.id : '#/p/' + p.id}" class="body">
      <div class="title">${esc(L(p, 'title'))}</div>
      <div class="price">${a ? `<span class="small muted">${T(a.bidCount ? 'أعلى مزايدة' : 'يبدأ من')}</span> ` : ''}${a ? fmtEGP(priceNow(p)) : priceHTML(p)}</div>
      <div class="meta">${esc(L(s, 'name'))} • ${esc(govName(s.gov))}</div>
      <div class="meta">${p.authStatus !== 'none' ? `<span class="pill ${p.authStatus === 'expert' ? 'ok' : 'gold'}">${esc(lbl(AUTH, p.authStatus))}</span>` : ''}</div>
    </a></article>`;
}
ACT.fav = el => { const on = Catalog.toggleFav(el.dataset.id); toast(T(on ? 'أضيفت للمفضلة' : 'أزيلت من المفضلة')); };
function table(cols, rows, empty = 'لا توجد بيانات'){
  if (!rows.length) return `<div class="card empty">${T(empty)}</div>`;
  return `<div class="tablewrap"><table><thead><tr>${cols.map(c => `<th>${T(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function kpi(label, value, alert){ return `<div class="kpi ${alert ? 'alert' : ''}"><div class="l">${T(label)}</div><div class="v">${value}</div></div>`; }
function lineChart(points, { h = 220, money = true } = {}){
  const W = 760, H = h, P = 36; if (!points.length) return '';
  const max = Math.max(1, ...points.map(p => p.v)); const x = i => P + i * (W - P * 2) / Math.max(1, points.length - 1); const y = v => H - P - v / max * (H - P * 2);
  const path = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join(' ');
  const area = path + ` L${x(points.length - 1)} ${H - P} L${x(0)} ${H - P} Z`;
  const ticks = [0, .5, 1].map(k => `<line x1="${P}" x2="${W - P}" y1="${y(max * k)}" y2="${y(max * k)}" stroke="var(--line)"/><text x="${LANG === 'ar' ? W - 4 : 4}" y="${y(max * k) + 4}" font-size="10" fill="var(--muted)" text-anchor="${LANG === 'ar' ? 'end' : 'start'}">${fmtNum(Math.round(max * k))}</text>`).join('');
  const step = Math.ceil(points.length / 8);
  const labels = points.map((p, i) => i % step === 0 ? `<text x="${x(i)}" y="${H - 10}" font-size="10" fill="var(--muted)" text-anchor="middle">${esc(p.label)}</text>` : '').join('');
  const dots = points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3" fill="var(--gold)"><title>${esc(p.label)}: ${money ? fmtEGP(p.v) : fmtNum(p.v)}</title></circle>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="direction:ltr">${ticks}<path d="${area}" fill="var(--gold)" opacity=".12"/><path d="${path}" fill="none" stroke="var(--gold)" stroke-width="2.2"/>${dots}${labels}</svg>`;
}
function barRows(list, { money = true } = {}){ const max = Math.max(1, ...list.map(x => x.v)); return list.map(x => `<div class="bar-row"><span>${esc(x.label)}</span><div class="bar"><i style="width:${(x.v / max * 100).toFixed(1)}%"></i></div><b class="small">${money ? fmtEGP(x.v) : fmtNum(x.v)}</b></div>`).join('') || `<div class="muted small">${T('لا توجد بيانات')}</div>`; }
function portal(kind, active, body){
  const u = me();
  const items = kind === 'seller' ? [
    ['seller','chart','لوحة المتجر','seller.dashboard'],['seller/products','box','المنتجات','seller.products'],['seller/auctions','gavel','المزادات','seller.auctions'],['seller/orders','list','الطلبات','seller.orders'],['seller/offers','tag','عروض الأسعار','seller.orders'],['seller/messages','chat','الرسائل','seller.chat'],['seller/viewings','eye','مواعيد المعاينة','seller.orders'],['seller/consign','file','البيع بالأمانة','seller.products'],['seller/discounts','tag','الخصومات والكوبونات','seller.products'],['seller/banners','star','البانرات الإعلانية','seller.products'],['seller/report','file','التقرير الشهري','seller.finance'],['seller/insights','chart','إحصائيات القطع','seller.products'],['seller/wanted','search','طلبات المشترين','seller.products'],['seller/bulk','box','رفع بالجملة','seller.products'],['seller/experts','shield','تقارير الخبراء','seller.products'],
    ['seller/finance','money','المالية والتسويات','seller.finance'],['seller/reviews','star','التقييمات','seller.dashboard'],['seller/ai','ai','مساعد التاجر الذكي','seller.products'],['seller/store','store','بيانات المتجر والتوثيق','seller.store'],['seller/team','users','الفريق','seller.team'],['seller/plan','tag','الاشتراك','seller.plan']
  ] : [
    ['admin','chart','لوحة المؤشرات','admin.dashboard'],['admin/report','file','التقرير الشهري (PDF)','admin.dashboard'],['admin/moderation','shield','المراجعة والامتثال','products.moderate'],['admin/sellers','store','التجار والتوثيق','sellers.manage'],['admin/auctions','gavel','المزادات','auctions.manage'],['admin/events','gavel','مزادات الكتالوج','auctions.manage'],['admin/experts','shield','شبكة الخبراء','legal.review'],
    ['admin/orders','list','الطلبات','orders.manage'],['admin/disputes','alert','النزاعات والشكاوى','disputes.manage'],['admin/tickets','chat','تذاكر الدعم','disputes.manage'],['admin/fin-reports','chart','التقارير المالية','finance.view'],['admin/chat-images','camera','مراجعة صور الرسائل','disputes.manage'],['admin/banners','star','البانرات الإعلانية','products.moderate'],['admin/journal','file','مجلة المنصة','content.edit'],['admin/finance','money','المالية والتسويات','finance.view'],['admin/reports','eye','حالات الاشتباه','reports.view'],
    ['admin/ai','ai','ذكاء المنصة','ai.view'],['admin/categories','tag','التصنيفات','categories.edit'],['admin/settings','cog','الرسوم والإعدادات','settings.edit'],['admin/users','users','المستخدمون','users.manage'],['admin/roles','shield','الأدوار والصلاحيات','roles.edit'],['admin/audit','file','سجل التدقيق','audit.view']
  ];
  const counts = kind === 'admin' ? { 'admin/moderation': db.products.filter(p => p.status === 'pending_review' && !p.deleted).length + db.stores.filter(s => s.kyc === 'pending').length, 'admin/disputes': db.disputes.filter(d => d.status === 'open').length, 'admin/reports': db.reports.filter(r => r.status === 'open').length, 'admin/finance': db.payouts.filter(p => p.status === 'requested').length, 'admin/tickets': db.tickets.filter(t => t.status === 'open').length, 'admin/banners': db.banners.filter(b => b.status === 'pending').length, 'admin/chat-images': typeof ChatImages !== 'undefined' ? ChatImages.pendingCount() : 0 }
    : { 'seller/orders': db.orders.filter(o => o.storeId === u.storeId && ['paid','processing','return_requested','disputed'].includes(o.status)).length, 'seller/offers': db.offers.filter(o => o.storeId === u.storeId && o.status === 'pending').length, 'seller/messages': Chat.unread(), 'seller/viewings': db.viewings.filter(v => v.storeId === u.storeId && v.status === 'requested').length, 'seller/consign': db.consignments.filter(c => c.storeId === u.storeId && ['lead','sold'].includes(c.status)).length };
  const st = kind === 'seller' ? myStore() : null;
  return `<div class="container portal"><aside class="side"><div class="head">${kind === 'seller' ? `<b>${esc(L(st, 'name'))}</b><div class="small muted">${T('بوابة التاجر')} • ${esc(L(planOf(st), 'name'))}</div>` : `<b>ANTIKAT ADMIN</b><div class="small muted">${roleDefs(u).filter(r => r.admin).map(r => esc(L(r, 'name'))).join(SEP())}</div>`}</div>
    ${items.filter(i => can(i[3])).map(([h, i, l]) => `<a href="#/${h}" class="${active === h ? 'on' : ''}">${ic(i, 16)} ${T(l)} ${counts[h] ? `<span class="cnt">${fmtNum(counts[h])}</span>` : ''}</a>`).join('')}
    <a href="#/">${ic('home', 16)} ${T('العودة للسوق')}</a></aside><section>${body}</section></div>`;
}
function adminGuard(perm){ const u = needLogin(); guard(isAdmin(u), 'هذه الصفحة للإدارة فقط.'); if (!session.mfaOk){ setTimeout(() => mfaPrompt(), 0); throw new AppError('يلزم التحقق الثنائي لدخول لوحة الإدارة.'); } guard(can(perm)); return u; }
function sellerGuard(perm){ const u = needLogin(); guard(isSeller(u), 'هذه الصفحة للتجار فقط. افتح متجرك أولًا.'); guard(can(perm)); return u; }

/* ---------- login / register / MFA ---------- */
route('/login', (_, q) => {
  const groups = [['المشترون', u => u.roles.includes('buyer') && !u.storeId && !isAdmin(u)], ['التجار', u => !!u.storeId], ['الإدارة', u => isAdmin(u)], ['الخبراء المستقلون', u => u.roles.includes('expert')]];
  return `<div class="container"><div class="grid g2">
  <div class="card"><h2>${T('حسابات تجريبية للمراجعة')}</h2><p class="muted small">${T('اختر أي حساب لتجربة صلاحياته. حسابات الإدارة تتطلب رمز تحقق ثنائي (يظهر لك في إشعار لأن الإرسال محاكى).')}</p>
    ${groups.map(([g, f]) => `<h3 style="margin-top:14px">${T(g)}</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">${db.users.filter(f).filter(u => u.status === 'active').map(u => `<button class="btn" style="justify-content:flex-start;text-align:start" data-act="login" data-id="${u.id}" data-next="${esc(q.next || '')}"><span>${esc(u.name)}<br><span class="small muted">${roleDefs(u).map(r => esc(L(r, 'name'))).join(' • ')}${u.storeId ? ' — ' + esc(L(getStore(u.storeId), 'name')) : ''}</span></span></button>`).join('')}</div>`).join('')}
  </div>
  <div class="card"><h2>${T('حساب مشتري جديد')}</h2>
    <form data-form="register">
      <div class="field"><label class="f">${T('الاسم بالكامل')}</label><input class="input" name="name" required></div>
      <div class="field"><label class="f">${T('البريد الإلكتروني')}</label><input class="input" type="email" name="email" required></div>
      <div class="field"><label class="f">${T('رقم الموبايل')}</label><input class="input" name="phone" inputmode="numeric" placeholder="01xxxxxxxxx" required></div>
      <div class="field"><label class="f">${T('المحافظة')}</label><select class="input" name="gov">${GOVS.map(g => `<option value="${g[0]}">${esc(govName(g[0]))}</option>`).join('')}</select></div>
      <label class="check"><input type="checkbox" name="accept" required> <span>${T('أوافق على الشروط وسياسة الخصوصية وفق قانون حماية البيانات الشخصية رقم 151 لسنة 2020.')}</span></label>
      <button class="btn primary block" style="margin-top:12px">${T('إنشاء الحساب')}</button>
    </form>
    <p class="small muted" style="margin-top:12px">${T('في الإنتاج: كلمات المرور تُخزن مشفرة (hash) على الخادم، والجلسات عبر رموز آمنة، مع تحقق من الهاتف برسالة SMS.')}</p></div>
  </div></div>`;
});
ACT.login = el => { const r = Auth.login(el.dataset.id); const next = el.dataset.next; if (r.needMfa){ mfaPrompt(next); toast(T('رسالة SMS (محاكاة): رمز الدخول') + ' ' + r.otp); } else { toast(T('مرحبًا') + ' ' + me().name, 'ok'); location.hash = next ? '#' + next : (isSeller() ? '#/seller' : '#/'); render(); } };
function mfaPrompt(next){ if (!session || !session.otp){ if (session && !session.mfaOk){ const r = Auth.login(session.userId); toast(T('رسالة SMS (محاكاة): رمز الدخول') + ' ' + r.otp); } else return; }
  modal(`<h3>${T('التحقق الثنائي')}</h3><p class="muted">${T('أدخل الرمز المكوّن من 6 أرقام المرسل إلى هاتفك المسجل.')}</p><form data-form="mfa"><input type="hidden" name="next" value="${esc(next || '')}"><input class="input" id="mfa-code" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="letter-spacing:8px;text-align:center;font-size:1.4rem"><div class="row end" style="margin-top:12px"><button type="button" class="btn" data-act="logout">${T('إلغاء')}</button><button class="btn primary">${T('تحقق')}</button></div></form>`); }
FORMS.mfa = d => { Auth.verifyMfa(d.code); closeModal(); toast(T('تم التحقق'), 'ok'); location.hash = d.next ? '#' + d.next : '#/admin'; render(); };
FORMS.register = d => { if (!d.accept) throw new AppError('يجب الموافقة على الشروط.'); Auth.register(d); toast(T('تم إنشاء الحساب'), 'ok'); location.hash = '#/account'; };

/* ---------- notifications ---------- */
route('/notifications', () => { const u = needLogin(); const list = db.notifs.filter(n => n.userId === u.id).sort((a, b) => b.t - a.t);
  setTimeout(() => { if (list.some(n => !n.read)) BuyerSvc.markNotifsRead(); }, 1500);
  return `<div class="container" style="max-width:820px"><h1>${T('الإشعارات')}</h1>${list.length ? `<div class="card">${list.map(n => `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div>${n.read ? '' : '<span class="pill gold">' + T('جديد') + '</span> '}${n.link ? `<a href="${esc(n.link)}">${esc(T(n.text))}</a>` : esc(T(n.text))}</div><span class="small muted">${fmtDT(n.t)}</span></div>`).join('')}</div>` : `<div class="card empty">${T('لا توجد إشعارات')}</div>`}</div>`; });

/* ---------- legal ---------- */

/* ---------- help / AI chat ---------- */
const CHAT = [];
route('/help', () => `<div class="container" style="max-width:820px"><h1>${ic('ai', 26)} ANTIKAT AI</h1><p class="muted">${T('مساعد خدمة العملاء — اسأل بالعامية المصرية.')}</p>
  <div class="chat"><div class="msgs" id="chat-msgs">${[{ r:'a', t:T('أهلًا بيك في أنتيكات ماركت! اسألني عن الشحن، الدفع، الإرجاع، المزادات، أو قولّي بتدور على إيه.') }].concat(CHAT).map(m => `<div class="m ${m.r}">${linkify(esc(m.t))}</div>`).join('')}</div>
  <form data-form="chat"><input class="input" id="chat-in" name="m" placeholder="${T('مثال: عايز ساعة حيطة قديمة تحت 25 ألف')}" autocomplete="off"><button class="btn primary">${T('إرسال')}</button></form></div>
  <p class="small muted">${T('محاكاة محلية للمساعد. في الإنتاج يتصل بنموذج لغوي على الخادم مع قاعدة معرفة المنصة.')}</p></div>`);
function linkify(s){ return s.replace(/\(#\/p\/([\w-]+)\)/g, '(<a class="gold" href="#/p/$1">' + T('عرض') + '</a>)'); }
FORMS.chat = d => { if (!d.m.trim()) return; CHAT.push({ r:'u', t:d.m }); CHAT.push({ r:'a', t:AI.chat(d.m) }); render(); const el = document.getElementById('chat-in'); if (el){ el.value = ''; el.focus(); } const box = document.getElementById('chat-msgs'); if (box) box.scrollTop = box.scrollHeight; };

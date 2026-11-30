/* =====================================================================
   ANTIKAT MARKET — v6 rules (نسخة 14): installments, price alerts,
   store-name protection, per-piece insights, store team roles,
   bid increment table, financial reports.
   ===================================================================== */
const INC_BANDS_DEFAULT = [[1000, 50], [5000, 100], [20000, 250], [50000, 500], [100000, 1000], [250000, 2500], [0, 5000]];
const INSTALL_PROVIDERS = { valu:'valU', sympl:'Sympl', souhoola:'Souhoola', contact:'Contact', aman:'أمان' };
const STORE_ROLES = {
  seller_employee:{ ar:'موظف شامل', en:'General staff', perms:['seller.dashboard','seller.products','seller.auctions','seller.orders','seller.chat'] },
  seller_catalog:{ ar:'مسؤول المنتجات والمزادات', en:'Catalog manager', perms:['seller.dashboard','seller.products','seller.auctions'] },
  seller_shipping:{ ar:'مسؤول الطلبات والشحن', en:'Orders & shipping', perms:['seller.dashboard','seller.orders'] },
  seller_chat:{ ar:'خدمة العملاء (الرسائل)', en:'Customer service', perms:['seller.dashboard','seller.chat'] },
  seller_finance:{ ar:'محاسب المتجر', en:'Store accountant', perms:['seller.dashboard','seller.finance'] }
};
SELLER_PERMS['seller.chat'] = 'الرسائل';
PAY_METHODS.installment = ['تقسيط عبر شركات التمويل الاستهلاكي', 'Consumer-finance installments'];

const _migrateV5b = migrate;
migrate = function(d){ let ch = _migrateV5b(d);
  const def = defaultSettings(); Object.keys(def).forEach(k => { if (d.settings[k] === undefined){ d.settings[k] = def[k]; ch = true; } });
  if (!Array.isArray(d.priceAlerts)){ d.priceAlerts = []; ch = true; }
  Object.entries(STORE_ROLES).forEach(([id, r]) => { let x = d.roles.find(y => y.id === id); if (!x){ d.roles.push({ id, name_ar:r.ar, name_en:r.en, perms:r.perms.slice(), store:true }); ch = true; } else if (id === 'seller_employee' && !x.perms.includes('seller.chat')){ x.perms.push('seller.chat'); ch = true; } });
  const own = d.roles.find(r => r.id === 'seller_owner'); if (own && !own.perms.includes('seller.chat')){ own.perms.push('seller.chat'); ch = true; }
  if (!d.v6){
    const day = 86400000; const today = Math.floor(now() / day);
    d.products.forEach(p => { if (!p.vd){ p.vd = {}; const base = Math.max(1, Math.round((p.views || 40) / 30)); for (let i = 0; i < 14; i++){ const k = today - i; const n = Math.max(0, Math.round(base * (0.5 + ((hashStr(p.id + k).charCodeAt(0) % 10) / 10)))); if (n) p.vd[k] = n; } } });
    if (!d.priceAlerts.length) d.priceAlerts.push({ id:'pa_seed1', userId:'u_b1', productId:'p6', target:Math.round(((d.products.find(p => p.id === 'p6') || {}).price || 5000) * 0.85 / 50) * 50, t:now() - 3 * day, firedAt:null });
    d.v6 = true; ch = true;
  }
  return ch; };

/* ---------- 1) bid increment table ---------- */
function incBand(price){ const b = INC_BANDS_DEFAULT; for (const [lim, inc] of b){ if (lim && price < lim) return inc; } return b[b.length - 1][1]; }
function incOf(a){ if (!a) return 0; if (!db || !db.settings || !db.settings.incrementTable) return a.minIncrement; return Math.max(incBand(a.bidCount ? a.currentPrice : a.startPrice), 1); }

/* ---------- 2) installments ---------- */
const perMonth = () => LANG === 'en' ? 'per month' : 'شهريًا';
function installmentOk(amount){ return !!(db.settings.installmentsEnabled && amount >= db.settings.installmentMin); }
function installmentFrom(amount){ return Math.ceil(amount / db.settings.installmentMaxMonths); }
const _checkoutV5 = Cart.checkout.bind(Cart);
Cart.checkout = function(data){
  if (data.method === 'installment'){
    if (!db.settings.installmentsEnabled) fail('التقسيط غير متاح حاليًا.');
    if (!INSTALL_PROVIDERS[data.provider]) fail('اختر شركة التقسيط.');
    const months = +data.months; if (![6, 12, 18, 24].includes(months) || months > db.settings.installmentMaxMonths) fail('اختر مدة التقسيط.');
    const q = this.quote(data.gov, { coupon:data.coupon }); if (q.total < db.settings.installmentMin) fail('التقسيط متاح للطلبات من ' + db.settings.installmentMin + ' ج.م.');
  }
  const ids = _checkoutV5(data);
  if (data.method === 'installment') tx(d => ids.forEach(id => { const o = d.orders.find(x => x.id === id); o.payment.provider = data.provider; o.payment.months = +data.months; }));
  return ids;
};

/* ---------- 3) price alerts ---------- */
const PriceAlerts = {
  mine(){ const u = me(); return u ? db.priceAlerts.filter(a => a.userId === u.id) : []; },
  of(pid){ const u = me(); return u ? db.priceAlerts.find(a => a.userId === u.id && a.productId === pid && !a.firedAt) : null; },
  set(pid, target){ const u = requireLogin(); const p = getProduct(pid); if (!p || !isPublic(p) || p.saleType !== 'fixed') fail('التنبيه متاح للقطع ذات السعر الثابت فقط.');
    target = Math.round(+target); const cur = priceNow(p); if (!(target > 0)) fail('أدخل السعر المطلوب.'); if (target >= cur) fail('السعر المطلوب لازم يكون أقل من السعر الحالي (' + cur + ' ج.م).');
    if (target < cur * 0.3) fail('السعر المطلوب أقل من 30% من السعر الحالي — غير واقعي.');
    return tx(d => { d.priceAlerts = d.priceAlerts.filter(a => !(a.userId === u.id && a.productId === pid && !a.firedAt));
      if (d.priceAlerts.filter(a => a.userId === u.id && !a.firedAt).length >= d.settings.priceAlertsPerUser) fail('وصلت للحد الأقصى من تنبيهات الأسعار.');
      const a = { id:uid('pa'), userId:u.id, productId:pid, target, t:now(), firedAt:null }; d.priceAlerts.push(a); return a; }); },
  remove(id){ const u = requireLogin(); return tx(d => { d.priceAlerts = d.priceAlerts.filter(a => !(a.id === id && a.userId === u.id)); }); }
};

/* ---------- 4) store-name protection ---------- */
function normName(s){ return String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9ء-ي]/g, ''); }
function storeNameIssue(name, d = db){
  const n = normName(name); if (!n) return '';
  const res = String(d.settings.reservedNames || '').split(',').map(normName).filter(x => x.length >= 4);
  if (res.some(r => n.includes(r))) return 'الاسم يحتوي على اسم المنصة أو جزء محجوز منه. اختر اسمًا لمتجرك لا يوحي بأنه تابع لأنتيكات ماركت.';
  const off = String(d.settings.officialWords || '').split(',').map(normName).filter(x => x.length >= 3);
  if (off.some(w => n.includes(w))) return 'الاسم يحتوي على كلمة توحي بصفة رسمية (مثل «الرسمي» أو «إدارة المنصة»). اختر اسمًا آخر.';
  return '';
}
const _becomeSeller = BuyerSvc.becomeSeller.bind(BuyerSvc);
BuyerSvc.becomeSeller = function(data){ const e = storeNameIssue(data.name_ar) || storeNameIssue(data.name_en); if (e) fail(e); return _becomeSeller(data); };
const _saveStore = SellerSvc.saveStore.bind(SellerSvc);
SellerSvc.saveStore = function(data){ const st = myStore();
  if (st && data.name_ar !== undefined && normName(data.name_ar) !== normName(st.name_ar)){ const e = storeNameIssue(data.name_ar); if (e) fail(e); }
  if (st && data.name_en && normName(data.name_en) !== normName(st.name_en)){ const e = storeNameIssue(data.name_en); if (e) fail(e); }
  return _saveStore(data); };

/* ---------- 5) team roles ---------- */
isSeller = function(u = me()){ return !!(u && u.storeId && u.roles.some(r => r === 'seller_owner' || STORE_ROLES[r])); };
function storeRoleOf(u){ return u.roles.find(r => STORE_ROLES[r]) || (u.roles.includes('seller_owner') ? 'seller_owner' : ''); }
const _addEmployee = SellerSvc.addEmployee.bind(SellerSvc);
SellerSvc.addEmployee = function(data){ const role = data.role || 'seller_employee'; if (!STORE_ROLES[role]) fail('اختر دور الموظف.');
  const r = _addEmployee(data); tx(d => { const x = d.users.find(y => y.email === data.email); if (x){ x.roles = [role]; audit(d, 'team_role', 'user', x.id, role); } }); return r; };
SellerSvc.setEmployeeRole = function(userId, role){ requirePerm('seller.team'); const st = myStore(); if (!STORE_ROLES[role]) fail('دور غير صالح.');
  return tx(d => { const x = d.users.find(y => y.id === userId && y.storeId === st.id && !y.roles.includes('seller_owner')); if (!x) fail('الموظف غير موجود.'); x.roles = [role]; audit(d, 'team_role', 'user', x.id, role); }); };

/* ---------- 6) per-piece insights ---------- */
const dayIdx = (t = now()) => Math.floor(t / 86400000);
const _catView = Catalog.view.bind(Catalog);
Catalog.view = function(id){ const p = getProduct(id); if (!p) return; try { tx(d => { const x = d.products.find(y => y.id === id); x.views++; x.vd = x.vd || {}; const k = dayIdx(); x.vd[k] = (x.vd[k] || 0) + 1; const old = k - 60; Object.keys(x.vd).forEach(z => { if (+z < old) delete x.vd[z]; }); }); } catch(e){} };
function pieceStats(p){
  const k = dayIdx(); let v7 = 0, v30 = 0; const series = [];
  for (let i = 0; i < 30; i++){ const n = (p.vd || {})[k - i] || 0; if (i < 7) v7 += n; v30 += n; if (i < 14) series.unshift(n); }
  const favs = Object.values(db.favs || {}).filter(l => l.includes(p.id)).length;
  const watch = Object.values(db.watch || {}).filter(l => l.includes(p.id)).length;
  const carts = Object.values(db.carts || {}).filter(l => (l || []).some(i => i.productId === p.id)).length;
  const chats = db.threads.filter(t => t.productId === p.id).length;
  const offers = (db.offers || []).filter(o => o.productId === p.id).length;
  const viewings = (db.viewings || []).filter(v => v.productId === p.id).length;
  const alerts = db.priceAlerts.filter(a => a.productId === p.id && !a.firedAt).length;
  const sold = db.orders.filter(o => o.payment.status === 'paid' && o.items.some(i => i.productId === p.id)).length;
  const interest = favs + watch + carts + chats + offers + viewings;
  return { views:p.views || 0, v7, v30, series, favs, watch, carts, chats, offers, viewings, alerts, sold, interest, rate:p.views ? Math.round(interest / p.views * 1000) / 10 : 0 };
}

/* ---------- 7) financial reports ---------- */
function periodRange(q){ const n = new Date(); const y = +(q.y || n.getFullYear());
  if (q.p === 'year') return { from:new Date(y, 0, 1).getTime(), to:new Date(y + 1, 0, 1).getTime() - 1, label:String(y) };
  if (q.p === 'q'){ const qq = +(q.q || Math.floor(n.getMonth() / 3) + 1); return { from:new Date(y, (qq - 1) * 3, 1).getTime(), to:new Date(y, qq * 3, 1).getTime() - 1, label:'Q' + qq + ' ' + y }; }
  const m = q.m ? +q.m : n.getMonth() + 1; return { from:new Date(y, m - 1, 1).getTime(), to:new Date(y, m, 1).getTime() - 1, label:String(m).padStart(2, '0') + '/' + y }; }
function finReport(r){
  const inR = t => t >= r.from && t <= r.to;
  const paid = db.orders.filter(o => o.payment.status === 'paid' && inR(o.paidAt || o.createdAt));
  const refunded = db.orders.filter(o => ['returned','refunded'].includes(o.status) && inR(o.updatedAt || o.createdAt));
  const led = db.ledger.filter(l => inR(l.t));
  const sumL = type => round2(sum(led.filter(l => l.type === type), l => Math.abs(l.amount)));
  const gmv = round2(sum(paid, o => o.total)); const discounts = round2(sum(paid, o => o.discount || 0)); const shipping = round2(sum(paid, o => o.shipping || 0));
  const commission = round2(sum(paid, o => o.commission || 0));
  const subs = sumL('subscription'), banners = sumL('banner'), featured = sumL('featured');
  const forfeits = round2(sum((db.deposits || []).filter(x => x.status === 'forfeited' && inR(x.closedAt || x.t)), x => x.amount));
  const insurance = sumL('insurance'); const platform = round2(commission + subs + banners + featured + insurance);
  const vat = round2(platform * db.settings.vatOnCommission / 100);
  const refunds = sumL('refund');
  const payoutsPaid = round2(sum(db.payouts.filter(p => p.status === 'paid' && inR(p.paidAt || p.t)), p => p.amount));
  const payoutsPending = round2(sum(db.payouts.filter(p => p.status === 'requested'), p => p.amount));
  const byMethod = {}; paid.forEach(o => { const k = o.payment.method; byMethod[k] = byMethod[k] || { n:0, amt:0 }; byMethod[k].n++; byMethod[k].amt = round2(byMethod[k].amt + o.total); });
  const byStore = db.stores.map(s => { const os = paid.filter(o => o.storeId === s.id); return { s, n:os.length, sales:round2(sum(os, o => o.total)), commission:round2(sum(os, o => o.commission || 0)), net:round2(sum(os, o => o.sellerNet || 0)), subs:round2(sum(led.filter(l => l.storeId === s.id && ['subscription','banner','featured'].includes(l.type)), l => Math.abs(l.amount))) }; }).filter(x => x.n || x.subs).sort((a, b) => b.sales - a.sales);
  return { paid, refunded, gmv, discounts, shipping, commission, subs, banners, featured, forfeits, insurance, platform, vat, refunds, payoutsPaid, payoutsPending, byMethod, byStore, aov:paid.length ? round2(gmv / paid.length) : 0 };
}
function finTrend(months = 6){ const out = []; const n = new Date(); for (let i = months - 1; i >= 0; i--){ const dt = new Date(n.getFullYear(), n.getMonth() - i, 1); const r = periodRange({ y:dt.getFullYear(), m:dt.getMonth() + 1 }); const f = finReport(r); out.push({ label:r.label, gmv:f.gmv, platform:f.platform }); } return out; }

/* ---------- tick: price alerts ---------- */
const V6 = { tick(){ try { const due = db.priceAlerts.filter(a => !a.firedAt).filter(a => { const p = getProduct(a.productId); return p && (!isPublic(p) || priceNow(p) <= a.target); });
  if (!due.length) return; tx(d => due.forEach(a0 => { const a = d.priceAlerts.find(x => x.id === a0.id); if (!a || a.firedAt) return; const p = d.products.find(x => x.id === a.productId); a.firedAt = now();
    if (p && isPublicIn(d, p)) { a.firedPrice = priceNow(p); notify(d, a.userId, 'وصل سعر «' + p.title_ar + '» إلى ' + a.firedPrice + ' ج.م — السعر اللي طلبته ' + a.target + ' ج.م.', '#/p/' + p.id); }
    else { a.cancelled = true; notify(d, a.userId, 'القطعة «' + (p ? p.title_ar : '') + '» لم تعد متاحة، وأُلغي تنبيه السعر.', '#/alerts'); } })); } catch(e){ console.error(e); } } };

/* ---------- v7 (نسخة 15): الشحن والتغليف للتاجر — تصحيح الطلبات المحفوظة قبل كده ---------- */
const _migrateV6 = migrate;
migrate = function(d){ let ch = _migrateV6(d);
  if (!d.v7){ d.orders.forEach(o => { if (!o.shipToSeller){ o.sellerNet = round2((o.sellerNet || 0) + (o.shipping || 0) + (o.packaging || 0)); o.shipToSeller = true; } }); d.v7 = true; ch = true; }
  return ch; };

/* =====================================================================
   ANTIKAT MARKET — Core layer (data store, business rules, services)
   ملاحظة: كل قواعد العمل هنا فقط. الواجهات لا تحتوي على أي منطق تجاري.
   ===================================================================== */
const APP_VERSION = 'نسخة 19';
const SCHEMA = 1;
const DB_KEY = 'antika_market_db_v1';
const SESSION_KEY = 'antika_market_session_v1';
const PREF_KEY = 'antika_market_prefs_v1';
const TAB = Math.random().toString(36).slice(2);

class AppError extends Error { constructor(msg){ super(msg); this.app = true; } }
const fail = m => { throw new AppError(m); };

/* ---------- safe storage (falls back to memory) ---------- */
const Store = (() => {
  const mem = {};
  let ok = true;
  try { const k='__t'; localStorage.setItem(k,'1'); localStorage.removeItem(k); } catch(e){ ok = false; }
  return {
    persistent: () => ok,
    get(k){ try { return ok ? localStorage.getItem(k) : (k in mem ? mem[k] : null); } catch(e){ return k in mem ? mem[k] : null; } },
    set(k,v){ try { if(ok){ localStorage.setItem(k,v); return true; } } catch(e){ mem[k]=v; return false; } mem[k]=v; return true; },
    del(k){ try { ok ? localStorage.removeItem(k) : delete mem[k]; } catch(e){ delete mem[k]; } }
  };
})();

/* ---------- utils ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => Date.now();
const MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
const clone = o => JSON.parse(JSON.stringify(o));
const sum = (a, f = x => x) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const round2 = n => Math.round(n * 100) / 100;
const uid = p => p + '_' + now().toString(36) + Math.random().toString(36).slice(2, 7);
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(str, seed = 0){ let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0; i < str.length; i++){ const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (h2 >>> 0).toString(16).padStart(8,'0') + (h1 >>> 0).toString(16).padStart(8,'0'); }
function normAr(s){ return String(s || '').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim(); }
function tokens(s){ return normAr(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1); }
function jaccard(a, b){ const A = new Set(tokens(a)), B = new Set(tokens(b)); if (!A.size || !B.size) return 0; let i = 0; A.forEach(x => B.has(x) && i++); return i / (A.size + B.size - i); }

/* ---------- reference data ---------- */
const GOVS = [
  ['القاهرة','Cairo'],['الجيزة','Giza'],['الإسكندرية','Alexandria'],['القليوبية','Qalyubia'],['الشرقية','Sharqia'],['الدقهلية','Dakahlia'],['الغربية','Gharbia'],['المنوفية','Monufia'],['البحيرة','Beheira'],['كفر الشيخ','Kafr El Sheikh'],['دمياط','Damietta'],['بورسعيد','Port Said'],['الإسماعيلية','Ismailia'],['السويس','Suez'],['الفيوم','Faiyum'],['بني سويف','Beni Suef'],['المنيا','Minya'],['أسيوط','Asyut'],['سوهاج','Sohag'],['قنا','Qena'],['الأقصر','Luxor'],['أسوان','Aswan'],['البحر الأحمر','Red Sea'],['الوادي الجديد','New Valley'],['مطروح','Matrouh'],['شمال سيناء','North Sinai'],['جنوب سيناء','South Sinai']
];
const CONDITIONS = { excellent:['ممتازة','Excellent'], very_good:['جيدة جدًا','Very good'], good:['جيدة','Good'], restoration:['تحتاج ترميم','Needs restoration'] };
const AUTH = { none:['بدون مستندات','No documents'], seller_docs:['مستندات من التاجر','Seller documents'], expert:['رأي خبير موثق','Documented expert opinion'] };
const PRODUCT_STATUS = { draft:['مسودة',''], pending_review:['قيد المراجعة','warn'], needs_docs:['مطلوب مستندات','warn'], active:['نشط','ok'], suspended:['معلّق','bad'], rejected:['مرفوض','bad'], sold:['مباع','info'], in_auction:['في مزاد','gold'] };
const ORDER_STATUS = { pending_payment:['بانتظار الدفع','warn'], paid:['مدفوع','info'], processing:['قيد التجهيز','info'], shipped:['تم الشحن','info'], delivered:['تم التسليم','ok'], cancelled:['ملغي','bad'], unpaid:['لم يُسدَّد','bad'], return_requested:['طلب إرجاع','warn'], returned:['مرتجع','bad'], disputed:['نزاع مفتوح','bad'] };
const AUCTION_STATUS = { scheduled:['مجدول','info'], live:['جارٍ الآن','bad'], ended:['انتهى','ok'], no_bids:['انتهى بلا مزايدات',''], reserve_not_met:['لم يبلغ السعر الاحتياطي','warn'], cancelled:['ملغي','bad'] };
const PAY_METHODS = { card:['بطاقة بنكية عبر بوابة دفع','Card via payment gateway'], wallet:['محفظة إلكترونية','Mobile wallet'], ref:['كود دفع في منافذ الدفع','Payment reference code'], cod:['الدفع عند الاستلام','Cash on delivery'] };
const BANNED_TERMS = ['اثر اصلي','قطعه اثريه','اثريه','اثار','مومياء','من مقبره','من معبد','فرعوني اصلي','حفريات','تنقيب','قبطي اصلي من دير','مخطوط اصلي من دار الكتب','حجر من','تمثال فرعوني اصلي','جعران اصلي'];
const ALL_PERMS = {
  'admin.dashboard':'لوحة المؤشرات','sellers.manage':'إدارة التجار والتوثيق','products.moderate':'مراجعة المحتوى','legal.review':'المراجعة القانونية',
  'auctions.manage':'إدارة المزادات','orders.manage':'إدارة الطلبات','disputes.manage':'النزاعات والشكاوى','finance.view':'عرض المالية',
  'finance.payouts':'اعتماد تسويات التجار','settings.edit':'الرسوم والإعدادات','categories.edit':'التصنيفات','users.manage':'المستخدمون',
  'roles.edit':'الأدوار والصلاحيات','audit.view':'سجل التدقيق','reports.view':'حالات الاشتباه','ai.view':'ذكاء المنصة'
};
const SELLER_PERMS = { 'seller.dashboard':'لوحة المتجر','seller.products':'المنتجات','seller.auctions':'المزادات','seller.orders':'الطلبات','seller.finance':'المالية','seller.store':'بيانات المتجر','seller.team':'الفريق','seller.plan':'الاشتراك' };

function defaultRoles(){
  const A = Object.keys(ALL_PERMS), S = Object.keys(SELLER_PERMS);
  return [
    { id:'super_admin', name_ar:'مدير عام للمنصة', name_en:'Super Admin', admin:true, perms:A.slice() },
    { id:'platform_manager', name_ar:'مدير المنصة', name_en:'Platform Manager', admin:true, perms:A.filter(p => !['roles.edit','finance.payouts'].includes(p)) },
    { id:'finance_manager', name_ar:'المدير المالي', name_en:'Finance Manager', admin:true, perms:['admin.dashboard','finance.view','finance.payouts','orders.manage','audit.view'] },
    { id:'content_moderator', name_ar:'مشرف المحتوى', name_en:'Content Moderator', admin:true, perms:['products.moderate','legal.review','reports.view','sellers.manage'] },
    { id:'auction_manager', name_ar:'مدير المزادات', name_en:'Auction Manager', admin:true, perms:['admin.dashboard','auctions.manage','reports.view'] },
    { id:'support', name_ar:'خدمة العملاء', name_en:'Customer Support', admin:true, perms:['orders.manage','disputes.manage'] },
    { id:'seller_owner', name_ar:'صاحب متجر', name_en:'Seller Owner', perms:S.slice() },
    { id:'seller_employee', name_ar:'موظف متجر', name_en:'Seller Employee', perms:['seller.dashboard','seller.products','seller.auctions','seller.orders'] },
    { id:'buyer', name_ar:'مشتري', name_en:'Buyer', perms:['buy','bid'] }
  ];
}
function defaultSettings(){
  return {
    commissionDirect:7, commissionAuction:8, currency:'EGP',
    plans:[
      { id:'basic', name_ar:'Basic', priceMonthly:299, priceYearly:2990, maxProducts:25, maxAuctions:2, featuredSlots:0, commissionDiscount:0, analytics:false, team:1 },
      { id:'professional', name_ar:'Professional', priceMonthly:699, priceYearly:6990, maxProducts:150, maxAuctions:10, featuredSlots:3, commissionDiscount:0.5, analytics:true, team:3 },
      { id:'premium', name_ar:'Premium', priceMonthly:999, priceYearly:9990, maxProducts:1000, maxAuctions:50, featuredSlots:10, commissionDiscount:1, analytics:true, team:10 }
    ],
    featuredListingFee:150, featuredStoreFee:500, expertReviewFee:400,
    shippingSameGov:70, shippingOtherGov:130, freeShippingOver:0,
    codEnabled:true, codMax:15000, codAllowedForAuctions:false,
    returnDays:14, payoutMin:500, payoutHoldDays:3,
    antiSnipeSeconds:120, antiSnipeExtendSeconds:120, maxBidsPerMinute:6, auctionPaymentHours:48, strikesToBan:2,
    highBidNewAccountAmount:20000, newAccountHours:24, requireBidderVerification:true,
    legalAgeYears:100, reviewHighRiskCategories:true, autoApproveVerifiedSellers:true,
    /* offers, masked chat, viewings, proxy bidding */
    offersEnabled:true, offerMinPercent:60, offerHours:48, offerPayHours:24, offersPerDay:3, chatMasking:true, leakAttemptsToReport:3, viewingDaysAhead:14, viewingMaxActive:3, noShowsToReport:2, proxyBiddingEnabled:true,
    /* inspection, insured shipping, consignment, experts, risk */
    inspectionHours:48, insuranceRate:1.5, insuranceDefaultOver:10000, fragilePackFee:150, consignMinCommission:10, consignMaxCommission:50, wantedDays:30, expertPlatformShare:20, riskHoldScore:60, eventLotMinutes:10,
    /* discounts, deposits, reminders, VAT, banners, trust badges */
    maxDiscountPercent:70, depositMinStart:20000, depositPercent:10, depositMax:10000, reminderMinutes:10, watchNotifyMinutes:10, vatRate:14, bannerHomeDayFee:300, bannerCatDayFee:120, bannerMaxDays:30, trustSilverOrders:10, trustGoldOrders:40, trustGoldRating:4.5, trustMaxIssueRate:8,
    /* chat images */
    chatImagesPerDay:20, chatImageMaxKB:350, typingSeconds:4,
    /* chat image review */
    chatImageReview:true, chatImageReviewAfterPurchase:true, chatImageSlaMinutes:30,
    /* installments, increment table, name protection, price alerts */
    incrementTable:true, installmentsEnabled:true, installmentMin:3000, installmentMaxMonths:24, reservedNames:'أنتيكات ماركت, انتيكات ماركت, antikat market, antikatmarket, أنتيكات الرسمي, antikat official', officialWords:'الرسمي, الرسمية, official, إدارة المنصة, admin', priceAlertsPerUser:30, vatOnCommission:14
  };
}

/* ---------- art placeholders (SVG) ---------- */
const ART = {
  chair:'<path d="M70 150v-60q0-30 30-30t30 30v60M60 110h80M62 150l-4 22M138 150l4 22M64 110v40h72v-40" />',
  sofa:'<path d="M40 120q0-30 30-30h60q30 0 30 30M35 120h130v25H35zM45 145l-4 18M155 145l4 18M60 95q0-20 40-20t40 20"/>',
  vase:'<path d="M85 45h30M88 45q-6 20 6 30q-34 25-20 70q8 25 26 25t26-25q14-45-20-70q12-10 6-30"/><path d="M78 120q22 10 44 0"/>',
  clock:'<rect x="70" y="35" width="60" height="135" rx="8"/><circle cx="100" cy="72" r="22"/><path d="M100 72V58M100 72l10 6M100 105v40"/><circle cx="100" cy="150" r="8"/>',
  pocketwatch:'<circle cx="100" cy="110" r="45"/><circle cx="100" cy="110" r="36"/><path d="M100 110V84M100 110l16 10M92 58h16M100 58v7"/><circle cx="100" cy="50" r="7"/>',
  painting:'<rect x="40" y="50" width="120" height="100" rx="4"/><rect x="50" y="60" width="100" height="80"/><path d="M50 120q25-12 50 0t50 0M120 82a8 8 0 1 0 .1 0M70 120v-30M70 90q-12 2-16 10M70 90q12 2 16 10"/>',
  tray:'<ellipse cx="100" cy="110" rx="65" ry="30"/><ellipse cx="100" cy="106" rx="52" ry="22"/><path d="M35 110q-6 0-6-6M165 110q6 0 6-6"/>',
  candlestick:'<path d="M75 60v-15M125 60v-15M70 60h10v70h-10zM120 60h10v70h-10zM60 150h30l-5-20h-20zM110 150h30l-5-20h-20z"/>',
  coin:'<circle cx="100" cy="100" r="50"/><circle cx="100" cy="100" r="40" stroke-dasharray="3 4"/><path d="M85 95q15-20 30 0M88 110h24M100 82v6"/>',
  stamp:'<rect x="55" y="50" width="90" height="105" stroke-dasharray="6 4"/><rect x="65" y="60" width="70" height="70"/><path d="M75 115q25-30 50 0M70 145h60"/>',
  book:'<path d="M50 60q25-10 50 5q25-15 50-5v90q-25-10-50 5q-25-15-50-5z"/><path d="M100 65v90M60 80h28M60 95h28M112 80h28M112 95h28"/>',
  chandelier:'<path d="M100 30v35M60 95q0 20 40 20t40-20M60 95v-12M140 95v-12M100 115v-15M75 110v-14M125 110v-14M100 65q-40 0-40 18M100 65q40 0 40 18"/><circle cx="100" cy="130" r="8"/>',
  mirror:'<ellipse cx="100" cy="100" rx="45" ry="60"/><ellipse cx="100" cy="100" rx="35" ry="50"/><path d="M100 40v-8M70 55l-6-6M130 55l6-6M85 80l30 30"/>',
  gramophone:'<rect x="55" y="120" width="70" height="35" rx="3"/><path d="M90 120v-20q0-10 10-15l50-35q15 15 5 45l-50 10"/><circle cx="90" cy="137" r="6"/>',
  radio:'<rect x="45" y="65" width="110" height="80" rx="12"/><circle cx="80" cy="105" r="22"/><path d="M115 85h28M115 100h28M115 115h28M70 65l-10-20"/>',
  camera:'<rect x="45" y="75" width="110" height="65" rx="8"/><circle cx="100" cy="108" r="22"/><circle cx="100" cy="108" r="12"/><path d="M60 75v-10h20v10M135 85h10"/>',
  lantern:'<path d="M100 35v12M85 47h30l10 25H75zM75 72h50v60H75zM70 132h60l-10 25H80z"/><path d="M88 80v45M100 80v45M112 80v45"/>',
  statue:'<path d="M90 160h20M80 170h40M95 160l-5-50q-10-20 0-35q10-10 20 0q10 15 0 35l-5 50"/><circle cx="100" cy="55" r="12"/>',
  chest:'<rect x="45" y="85" width="110" height="65" rx="4"/><path d="M45 85q0-30 55-30t55 30M45 105h110M92 98h16v16H92z"/>',
  ring:'<circle cx="100" cy="120" r="35"/><circle cx="100" cy="120" r="27"/><path d="M85 85l15-25l15 25z"/>',
  pen:'<path d="M60 150l70-70l12 12l-70 70l-16 4z M130 80l10-10l12 12l-10 10"/>',
  table:'<ellipse cx="100" cy="85" rx="65" ry="15"/><path d="M100 100v50M75 165q25-20 50 0M100 150l-20 15M100 150l20 15"/>',
  teapot:'<ellipse cx="100" cy="115" rx="40" ry="32"/><path d="M60 110q-25-10-25-30M140 105q20 0 20 15t-20 15M85 83h30M100 75v8"/><circle cx="100" cy="72" r="5"/>',
  mashrabiya:'<rect x="55" y="40" width="90" height="125" rx="45"/><path d="M70 70h60M65 95h70M65 120h70M65 145h70M85 55v105M100 45v120M115 55v105"/>'
};
const ART_BG = [['#F2E7D3','#DCC6A2'],['#3A1A20','#5A1420'],['#EEE4D5','#D1BEA2'],['#24070D','#45111B'],['#F5EDE0','#DFCBAA'],['#45111B','#6A1A28']];
function artSVG(kind, n = 0){
  const bg = ART_BG[n % ART_BG.length]; const dark = n % 2 === 1; const id = 'g' + kind + n;
  const metal = dark ? ['#F3D99A','#B8924A','#7A5A2A'] : ['#8A6438','#5A3E22','#3A2714'];
  const wall = dark ? ['#3A1A20','#16080B'] : [bg[0],'#E8D8C0'];
  const floor = dark ? ['#4A2229','#220C10'] : ['#DCC6A6','#C2A884'];
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img"><defs>
<linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/></linearGradient>
<linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floor[0]}"/><stop offset="1" stop-color="${floor[1]}"/></linearGradient>
<linearGradient id="m${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${metal[0]}"/><stop offset=".55" stop-color="${metal[1]}"/><stop offset="1" stop-color="${metal[2]}"/></linearGradient>
<radialGradient id="l${id}" cx="35%" cy="25%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .18 : .45}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="v${id}" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? .55 : .22}"/></radialGradient>
<filter id="s${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#000" flood-opacity="${dark ? .6 : .35}"/></filter></defs>
<rect width="200" height="200" fill="url(#w${id})"/><rect y="150" width="200" height="50" fill="url(#f${id})"/><rect y="150" width="200" height="1.5" fill="#000" opacity=".12"/>
<ellipse cx="100" cy="172" rx="58" ry="7" fill="#000" opacity="${dark ? .45 : .2}"/>
<g fill="none" stroke="url(#m${id})" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#s${id})">${ART[kind] || ART.vase}</g>
<g fill="none" stroke="#fff" stroke-opacity="${dark ? .35 : .25}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1 -1)">${ART[kind] || ART.vase}</g>
<rect width="200" height="200" fill="url(#l${id})"/><rect width="200" height="200" fill="url(#v${id})"/></svg>`;
}
/* ---------- image vault: photos live in IndexedDB; the database keeps short "idb:" references ----------
   Browser storage for the database is ~5 MB, IndexedDB holds hundreds of MB. If IndexedDB is unavailable
   (some private windows), photos fall back to inline data URLs exactly as before. */
const IMG = (() => {
  const DBN = 'antika_market_images', OS = 'img', cache = new Map(); let dbp = null, ok = typeof indexedDB !== 'undefined';
  const isRef = v => typeof v === 'string' && v.startsWith('idb:');
  function open(){ if (!ok) return Promise.reject(new Error('IndexedDB unavailable')); if (!dbp){ dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => r.result.createObjectStore(OS); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch(e){ rej(e); } }); dbp.catch(() => { ok = false; }); } return dbp; }
  function run(mode, fn){ return open().then(db => new Promise((res, rej) => { const t = db.transaction(OS, mode); const r = fn(t.objectStore(OS)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); })); }
  function toBlob(d){ const i = d.indexOf(','); const mime = (d.slice(0, i).match(/data:([^;]+)/) || [])[1] || 'image/jpeg'; const bin = atob(d.slice(i + 1)); const u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); return new Blob([u8], { type:mime }); }
  /** Store a data-URL image; resolves to an "idb:" reference (or the data URL itself if storing fails). */
  async function put(dataUrl){ if (!ok || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image')) return dataUrl; try { const blob = toBlob(dataUrl); const id = 'idb:' + uid('im'); await run('readwrite', st => st.put(blob, id)); cache.set(id, URL.createObjectURL(blob)); return id; } catch(e){ return dataUrl; } }
  function get(id){ if (cache.has(id)) return Promise.resolve(cache.get(id)); return run('readonly', st => st.get(id)).then(blob => { if (!blob) return ''; const u = URL.createObjectURL(blob); cache.set(id, u); return u; }); }
  function del(id){ if (!isRef(id)) return; const u = cache.get(id); if (u) URL.revokeObjectURL(u); cache.delete(id); run('readwrite', st => st.delete(id)).catch(() => {}); }
  /** Store a recorded/uploaded Blob (voice notes, spoken stories). */
  async function putBlob(blob){ if (!ok) throw new AppError('التسجيل محتاج مخزن المتصفح، وهو مش متاح هنا.'); const id = 'idb:' + uid('au'); await run('readwrite', st => st.put(blob, id)); cache.set(id, URL.createObjectURL(blob)); return id; }
  function fill(el){ get(el.dataset.idb).then(u => { if (u) el.src = u; }).catch(() => {}); }
  /** Give every <img data-idb> under root (or root itself) its object URL. */
  function hydrate(root){ const Q = 'img[data-idb]:not([src]),audio[data-idb]:not([src])'; root = root || document; if (root.matches && root.matches(Q)) fill(root); if (root.querySelectorAll) root.querySelectorAll(Q).forEach(fill); }
  /** One-time move of inline data-URL photos already saved in the database into the vault. */
  async function migrateDb(){
    if (!ok || !db) return; const found = new Set(); const add = v => { if (typeof v === 'string' && v.startsWith('data:image')) found.add(v); };
    db.products.forEach(p => (p.images || []).forEach(add)); db.threads.forEach(t => t.messages.forEach(m => add(m.img))); (db.collection || []).forEach(c => (c.images || []).forEach(add));
    if (!found.size) return; const map = {}; for (const v of found){ const r = await put(v); if (r !== v) map[v] = r; }
    if (!Object.keys(map).length) return; const sw = v => map[v] || v;
    try { tx(d => { d.products.forEach(p => { p.images = (p.images || []).map(sw); }); d.threads.forEach(t => t.messages.forEach(m => { if (m.img) m.img = sw(m.img); })); (d.collection || []).forEach(c => { c.images = (c.images || []).map(sw); }); }); } catch(e){ setTimeout(migrateDb, 3000); }
  }
  /** Remove every stored photo (used by the demo reset). */
  function clear(){ cache.forEach(u => URL.revokeObjectURL(u)); cache.clear(); return run('readwrite', st => st.clear()).catch(() => {}); }
  return { put, putBlob, get, del, clear, isRef, hydrate, migrateDb, url: id => cache.get(id) || '', available: () => ok };
})();
function imgHTML(src, alt = ''){
  if (!src) return artSVG('vase', 0);
  if (src.startsWith('art:')){ const [, k, n] = src.split(':'); return artSVG(k, +n || 0); }
  if (IMG.isRef(src)){ const u = IMG.url(src); return u ? `<img src="${u}" alt="${esc(alt)}" loading="lazy">` : `<img data-idb="${esc(src)}" alt="${esc(alt)}" loading="lazy">`; }
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
}

/* ---------- seed ---------- */
function seed(){
  const r = mulberry32(20261130); const pick = a => a[Math.floor(r() * a.length)]; const T0 = now();
  const d = { schema:SCHEMA, createdAt:T0, seq:{ order:10000, ticket:500, payout:100 }, settings:defaultSettings(), roles:defaultRoles(),
    users:[], stores:[], categories:[], products:[], auctions:[], bids:[], orders:[], ledger:[], payouts:[], reviews:[], disputes:[], reports:[], notifs:[], audit:[], carts:{}, favs:{}, compare:{}, watch:{} };
  const C = [
    ['c1','الأثاث الأنتيك','Antique Furniture','chair','normal',[['c1a','كراسي وأرائك','Chairs & Sofas'],['c1b','طاولات','Tables'],['c1c','خزائن وبوفيهات','Cabinets & Buffets']]],
    ['c2','التحف المنزلية','Home Antiques','statue','normal',[['c2a','تماثيل','Sculptures'],['c2b','فوانيس ونحاسيات','Lanterns & Brass']]],
    ['c3','البورسلين والخزف','Porcelain & Ceramics','vase','normal',[['c3a','أطقم شاي وقهوة','Tea & Coffee Sets'],['c3b','فازات','Vases']]],
    ['c4','الساعات القديمة','Vintage Clocks & Watches','clock','normal',[['c4a','ساعات حائط','Wall Clocks'],['c4b','ساعات جيب ويد','Pocket & Wrist Watches']]],
    ['c5','اللوحات والأعمال الفنية','Paintings & Art','painting','normal',[['c5a','لوحات زيتية','Oil Paintings'],['c5b','رسوم وطباعة قديمة','Drawings & Old Prints']]],
    ['c6','الفضيات','Silverware','tray','normal',[]],
    ['c7','العملات والطوابع','Coins & Stamps','coin','high',[['c7a','عملات','Coins'],['c7b','طوابع','Stamps']]],
    ['c8','الكتب والمخطوطات المسموح بتداولها','Tradable Books & Manuscripts','book','high',[]],
    ['c9','المقتنيات النادرة','Rare Collectibles','gramophone','normal',[]],
    ['c10','الديكورات القديمة','Vintage Decor','chandelier','normal',[]],
    ['c11','المقتنيات التراثية','Heritage Collectibles','mashrabiya','high',[]],
    ['c12','الإكسسوارات والتحف الشخصية','Personal Accessories','ring','normal',[]]
  ];
  let ord = 0;
  C.forEach(([id, ar, en, icon, risk, subs]) => { d.categories.push({ id, name_ar:ar, name_en:en, parentId:null, icon, risk, active:true, order:++ord });
    subs.forEach(([sid, sar, sen]) => d.categories.push({ id:sid, name_ar:sar, name_en:sen, parentId:id, icon, risk, active:true, order:++ord })); });

  const U = (id, name, email, phone, gov, roles, extra = {}) => d.users.push(Object.assign({ id, name, email, phone, gov, roles, status:'active', phoneVerified:true, idVerified:false, bidderVerified:false, mfa:false, strikes:0, storeId:null, createdAt:T0 - 200 * DAY }, extra));
  U('u_admin','م. خالد منصور','admin@antikat.eg','01000000001','القاهرة',['super_admin'],{ mfa:true, idVerified:true });
  U('u_pm','رانيا فؤاد','pm@antikat.eg','01000000002','القاهرة',['platform_manager'],{ mfa:true });
  U('u_fin','هشام عبد الله','finance@antikat.eg','01000000003','الجيزة',['finance_manager'],{ mfa:true });
  U('u_mod','نهى سليمان','moderation@antikat.eg','01000000004','القاهرة',['content_moderator'],{ mfa:true });
  U('u_auc','طارق جلال','auctions@antikat.eg','01000000005','القاهرة',['auction_manager'],{ mfa:true });
  U('u_sup','ياسمين حسن','support@antikat.eg','01000000006','الجيزة',['support'],{ mfa:true });
  U('u_b1','أحمد سامي','ahmed@example.com','01011112222','القاهرة',['buyer'],{ idVerified:true, bidderVerified:true });
  U('u_b2','منى عادل','mona@example.com','01022223333','الإسكندرية',['buyer'],{ idVerified:true, bidderVerified:true });
  U('u_b3','كريم وليد','karim@example.com','01277778888','الإسكندرية',['buyer'],{ createdAt:T0 - 3 * HOUR });
  const extraBuyers = [['u_b4','سلمى ناصر','الجيزة'],['u_b5','عمر فتحي','القاهرة'],['u_b6','دينا مراد','الدقهلية'],['u_b7','مصطفى رأفت','الشرقية'],['u_b8','هالة شوقي','الإسكندرية']];
  extraBuyers.forEach(([id, n, g], i) => U(id, n, id + '@example.com', '0109000000' + i, g, ['buyer'], { idVerified:true, bidderVerified:true }));

  const S = [
    ['s1','أنتيكات الزمالك','Zamalek Antiques','القاهرة','26 يوليو، الزمالك','premium','verified','#B8924A','متخصصون في الأثاث الفرنسي والإيطالي والنجف الكريستال منذ 1978.'],
    ['s2','دار المقتنيات','Dar Al-Moqtanayat','الإسكندرية','محطة الرمل','professional','verified','#4A3426','ساعات قديمة وبورسلين أوروبي ومقتنيات نادرة.'],
    ['s3','بيت التحف','Beit Al-Tohaf','الجيزة','الدقي','professional','verified','#2F5D8A','فضيات ولوحات فنية لفنانين مصريين وأجانب.'],
    ['s4','كنوز المعز','Kunuz Al-Moez','القاهرة','شارع المعز، الجمالية','basic','verified','#6B4C2E','نحاسيات وفوانيس ومشغولات تراثية مسموح بتداولها.'],
    ['s5','روبابيكيا الهانم','Al-Hanem Vintage','الإسكندرية','العطارين','basic','pending','#7A6F60','ديكورات قديمة وراديوهات وأجهزة كلاسيكية.'],
    ['s6','مزادات العطارين','Attarin Auctions','الإسكندرية','شارع العطارين','premium','verified','#1C1A17','عملات وطوابع ومقتنيات للهواة والمجمّعين.']
  ];
  const owners = [['u_s1','مجدي الصيرفي','01111110001'],['u_s2','نادية كامل','01111110002'],['u_s3','شريف البنا','01111110003'],['u_s4','حسن الجمّال','01111110004'],['u_s5','عزة رشدي','01277778888'],['u_s6','وائل زكي','01111110006']];
  S.forEach(([id, ar, en, gov, addr, plan, kyc, color, desc], i) => {
    const [oid, oname, ophone] = owners[i];
    U(oid, oname, oid + '@shop.eg', ophone, gov, ['seller_owner','buyer'], { storeId:id, idVerified:kyc === 'verified' });
    d.stores.push({ id, ownerId:oid, name_ar:ar, name_en:en, desc_ar:desc, desc_en:'', gov, address:addr, phone:ophone, email:oid + '@shop.eg', color, plan, planCycle:'monthly', planExpires:T0 + (10 + i * 4) * DAY, kyc, kycDocs: kyc === 'verified' ? ['بطاقة الرقم القومي.pdf','السجل التجاري.pdf','البطاقة الضريبية.pdf'] : ['بطاقة الرقم القومي.pdf'], status:'active', featured: i < 2, employees:[], createdAt:T0 - (300 - i * 30) * DAY, returnPolicy:'إرجاع خلال المدة القانونية بشرط سلامة القطعة.', shipping:'شحن مؤمَّن لجميع المحافظات.' });
  });
  U('u_e1','إسلام رجب','emp1@shop.eg','01111110011','القاهرة',['seller_employee'],{ storeId:'s1' });
  d.stores[0].employees.push('u_e1');

  // products: [store, cat, ar, en, price, type, cond, material, age, origin, art, auth, status, dims, weight]
  const P = [
    ['s1','c1a','كرسي فوتيه لويس السادس عشر مذهّب','Gilded Louis XVI Fauteuil',45000,'fixed','very_good','خشب زان مذهّب وقماش جوبلان','حوالي 90 سنة','فرنسا','chair','seller_docs','active','68×60×95 سم','14 كجم'],
    ['s1','c1c','بوفيه أرابيسك مطعّم بالصدف','Mother-of-Pearl Arabesque Buffet',85000,'auction','good','خشب جوز وصدف','حوالي 70 سنة','مصر','chest','seller_docs','active','180×50×110 سم','95 كجم'],
    ['s1','c10','نجفة كريستال بوهيمي 12 شمعة','Bohemian Crystal Chandelier, 12 arms',40000,'fixed','excellent','كريستال ونحاس','حوالي 60 سنة','التشيك','chandelier','seller_docs','active','قطر 90 سم','22 كجم'],
    ['s1','c1a','طقم صالون فرنساوي 7 قطع','French Salon Set, 7 pieces',120000,'fixed','very_good','خشب زان وقماش','حوالي 80 سنة','مصر','sofa','none','active','—','—'],
    ['s1','c10','مرآة حائط بإطار مذهّب منحوت','Carved Gilt Wall Mirror',16000,'fixed','very_good','خشب مذهّب وزجاج بلجيكي','حوالي 75 سنة','إيطاليا','mirror','none','active','80×120 سم','18 كجم'],
    ['s2','c3a','طقم شاي بورسلين ليموج 12 قطعة','Limoges Porcelain Tea Set, 12 pcs',18000,'fixed','excellent','بورسلين','حوالي 65 سنة','فرنسا','teapot','seller_docs','active','—','4 كجم'],
    ['s2','c3b','فازة صيني أزرق وأبيض','Blue & White Chinese Vase',12000,'fixed','very_good','خزف','غير معروف بدقة','الصين','vase','none','active','ارتفاع 45 سم','3 كجم'],
    ['s2','c4a','ساعة حائط ألمانية ببندول خشب الجوز','German Walnut Pendulum Wall Clock',22000,'auction','good','خشب جوز ونحاس','حوالي 100 سنة','ألمانيا','clock','seller_docs','active','35×20×95 سم','9 كجم'],
    ['s2','c4b','ساعة جيب فضة سويسرية','Swiss Silver Pocket Watch',15000,'fixed','very_good','فضة عيار 800','حوالي 85 سنة','سويسرا','pocketwatch','expert','active','قطر 5 سم','110 جم'],
    ['s2','c9','كاميرا لايكا كلاسيكية','Classic Leica Camera',28000,'auction','very_good','معدن وجلد','حوالي 70 سنة','ألمانيا','camera','seller_docs','active','—','600 جم'],
    ['s3','c6','صينية فضة مصرية بدمغة','Egyptian Hallmarked Silver Tray',26000,'fixed','excellent','فضة عيار 900','حوالي 60 سنة','مصر','tray','seller_docs','active','60×40 سم','2.1 كجم'],
    ['s3','c6','زوج شمعدان فضة','Pair of Silver Candlesticks',14000,'fixed','very_good','فضة','حوالي 50 سنة','إنجلترا','candlestick','none','active','ارتفاع 30 سم','1.2 كجم'],
    ['s3','c5a','لوحة زيتية — مراكب على النيل (موقّعة)','Oil Painting — Feluccas on the Nile (signed)',30000,'auction','very_good','زيت على توال','حوالي 55 سنة','مصر','painting','expert','active','70×50 سم','3 كجم'],
    ['s3','c5b','مجموعة طبعات حجرية لمشاهد القاهرة','Set of Lithographs of Cairo Scenes',9000,'fixed','good','ورق','حوالي 90 سنة','إنجلترا','painting','seller_docs','active','40×30 سم','—'],
    ['s3','c2a','تمثال برونز فرنسي — فتاة تقرأ','French Bronze Statue — Reading Girl',35000,'fixed','excellent','برونز على قاعدة رخام','حوالي 95 سنة','فرنسا','statue','seller_docs','active','ارتفاع 55 سم','12 كجم'],
    ['s4','c2b','فانوس نحاس مخرّم','Pierced Brass Lantern',5000,'fixed','very_good','نحاس','حوالي 40 سنة','مصر','lantern','none','active','ارتفاع 60 سم','4 كجم'],
    ['s4','c11','صندوق خشب مطعّم بالصدف','Mother-of-Pearl Inlaid Box',9000,'fixed','very_good','خشب وصدف','حوالي 50 سنة','سوريا','chest','none','active','40×25×15 سم','3 كجم'],
    ['s4','c11','مشربية خشب خرط قديمة','Old Turned-Wood Mashrabiya Panel',25000,'fixed','good','خشب خرط','حوالي 80 سنة','مصر','mashrabiya','seller_docs','active','90×150 سم','30 كجم'],
    ['s4','c1b','ترابيزة رخام بقاعدة برونز','Marble Table on Bronze Base',19000,'fixed','very_good','رخام وبرونز','حوالي 60 سنة','إيطاليا','table','none','active','قطر 70 سم','40 كجم'],
    ['s5','c9','راديو فيليبس لمبات','Philips Valve Radio',7000,'fixed','good','خشب وباكاليت','حوالي 70 سنة','هولندا','radio','none','pending_review','55×25×35 سم','8 كجم'],
    ['s5','c9','جرامافون ببوق نحاس','Brass-Horn Gramophone',19000,'fixed','good','خشب ونحاس','حوالي 90 سنة','إنجلترا','gramophone','none','pending_review','—','7 كجم'],
    ['s6','c7a','عملة فضة 20 قرش — الملك فاروق','Silver 20 Piastres — King Farouk',3500,'auction','very_good','فضة','1944','مصر','coin','seller_docs','active','—','28 جم'],
    ['s6','c7b','مجموعة طوابع مصرية — العهد الملكي','Egyptian Stamps Set — Royal Era',6000,'fixed','very_good','ورق','1930–1950','مصر','stamp','seller_docs','active','ألبوم 60 طابع','—'],
    ['s6','c8','كتاب مطبوع — طبعة قديمة من مطبعة بولاق','Printed Book — Old Bulaq Press Edition',11000,'fixed','good','ورق وجلد','حوالي 130 سنة','مصر','book','seller_docs','pending_review','—','1.5 كجم'],
    ['s6','c7a','عملة ذهب جنيه — الملك فؤاد (موثقة)','Gold Pound — King Fuad (documented)',42000,'fixed','excellent','ذهب','1930','مصر','coin','expert','active','—','8.5 جم'],
    ['s6','c12','قلم حبر باركر 51 كلاسيكي','Classic Parker 51 Fountain Pen',3800,'fixed','very_good','معدن ولاكيه','حوالي 70 سنة','الولايات المتحدة','pen','none','active','—','—'],
    ['s1','c12','خاتم فضة بفص عقيق يمني','Silver Ring with Yemeni Agate',4500,'fixed','very_good','فضة وعقيق','حوالي 50 سنة','اليمن','ring','none','active','مقاس 20','—'],
    ['s2','c3b','زوج فازات سيفر بورسلين','Pair of Sèvres-style Porcelain Vases',27000,'fixed','very_good','بورسلين مذهّب','حوالي 100 سنة','فرنسا','vase','seller_docs','active','ارتفاع 38 سم','5 كجم']
  ];
  P.forEach((p, i) => {
    const [storeId, catId, ar, en, price, type, cond, mat, age, origin, art, auth, status, dims, weight] = p;
    const id = 'p' + (i + 1);
    const created = T0 - (60 - i) * DAY;
    const hist = [{ t: created, price: Math.round(price * 1.12 / 100) * 100 }, { t: created + 20 * DAY, price }];
    const prod = { id, storeId, catId, title_ar:ar, title_en:en,
      desc_ar:`${ar}. قطعة ${CONDITIONS[cond][0]} الحالة من ${mat}، بلد المنشأ المذكور: ${origin}. العمر التقريبي حسب التاجر: ${age}. القطعة متاحة للمعاينة في المحل قبل الشراء.`,
      desc_en:`${en}. Condition: ${CONDITIONS[cond][1]}. Material: ${mat}. Approximate age as stated by seller.`,
      price, saleType:type, stock:1, condition:cond, material:mat, age, origin, dims, weight, provenance: auth === 'none' ? 'من مقتنيات خاصة' : 'فاتورة شراء سابقة ومستندات ملكية',
      docs: auth === 'none' ? [] : ['مستند ملكية.pdf'], authStatus:auth, images:['art:' + art + ':' + (i % 6), 'art:' + art + ':' + ((i + 1) % 6), 'art:' + art + ':' + ((i + 3) % 6)], video:'',
      status, legalFlags: status === 'pending_review' ? (catId === 'c8' ? ['تصنيف عالي المخاطر — يتطلب مراجعة قانونية','العمر المذكور يتجاوز حد المراجعة'] : ['التاجر غير موثق بعد']) : [],
      declaration:true, featured: [0,2,8,12,24].includes(i), views: Math.floor(r() * 900) + 40, priceHistory:hist, createdAt:created, updatedAt:created, deleted:false, aHash:null };
    d.products.push(prod);
  });

  // auctions
  const mkAuction = (id, pid, start, inc, reserve, buyNow, startAt, endAt, status) => {
    const p = d.products.find(x => x.id === pid);
    p.status = status === 'ended' ? 'sold' : 'in_auction';
    d.auctions.push({ id, productId:pid, storeId:p.storeId, startPrice:start, minIncrement:inc, reserve, buyNow, startAt, endAt, originalEndAt:endAt, status, currentPrice:start, leaderId:null, bidCount:0, participants:[], winnerId:null, orderId:null, extensions:0, createdAt:startAt - DAY, cancelReason:'' });
  };
  mkAuction('a1','p2',50000,2000,70000,110000,T0 - 2 * DAY, T0 + 4 * MIN,'live');
  mkAuction('a2','p8',12000,500,18000,30000,T0 - DAY, T0 + 26 * MIN,'live');
  mkAuction('a3','p13',20000,1000,26000,45000,T0 - 3 * HOUR, T0 + 3 * HOUR,'live');
  mkAuction('a4','p22',1500,100,2500,6000,T0 - 6 * HOUR, T0 + DAY + 2 * HOUR,'live');
  mkAuction('a5','p10',18000,1000,0,40000,T0 + 12 * MIN, T0 + 2 * DAY,'scheduled');
  const seedBid = (aid, uidv, amount, t) => {
    const a = d.auctions.find(x => x.id === aid);
    if (!a.participants.includes(uidv)) a.participants.push(uidv);
    appendBid(d, a, uidv, amount, t);
  };
  [['a1','u_b1',50000],['a1','u_b2',52000],['a1','u_b4',54000],['a1','u_b2',58000],['a1','u_b1',62000],
   ['a2','u_b5',12000],['a2','u_b1',12500],['a2','u_b5',13500],['a2','u_b2',14000],
   ['a3','u_b4',20000],['a3','u_b6',21000],['a3','u_b4',23000],
   ['a4','u_b7',1500],['a4','u_b2',1700],['a4','u_b8',2000]].forEach(([a, u, amt], i) => seedBid(a, u, amt, T0 - (40 - i) * MIN));

  // historic orders (last 60 days)
  const buyers = ['u_b1','u_b2','u_b4','u_b5','u_b6','u_b7','u_b8','u_b3'];
  const histItems = [
    ['s1','c1a','كرسي هزاز فيينا','chair',14000],['s1','c10','أباجورة نحاس تيفاني','chandelier',8500],['s2','c4a','ساعة حائط فرنسية مينا','clock',17000],['s2','c3a','طقم قهوة روزنتال','teapot',9500],
    ['s3','c6','إبريق فضة إنجليزي','tray',21000],['s3','c5a','لوحة مائية لحي الحسين','painting',12000],['s4','c2b','صينية نحاس مكفّتة','tray',3800],['s4','c11','كرسي مشغولات أرابيسك','chair',11000],
    ['s6','c7a','عملة فضة 10 قروش — فؤاد','coin',1800],['s6','c7b','طابع افتتاح قناة السويس','stamp',2600],['s2','c9','آلة كاتبة أوليفيتي','radio',4200],['s1','c12','بروش فضة مطعّم','ring',3100],
    ['s3','c2a','تمثال رخام نصفي','statue',26000],['s5','c10','مرآة فينيسيا صغيرة','mirror',5200]
  ];
  for (let i = 0; i < 74; i++){
    const it = pick(histItems); const buyer = pick(buyers); const t = T0 - Math.floor(r() * 58 + 1) * DAY - Math.floor(r() * 10) * HOUR;
    const isAuction = r() < .22; const price = Math.round(it[4] * (0.85 + r() * .4) / 50) * 50;
    const st = d.stores.find(s => s.id === it[0]); const bu = d.users.find(u => u.id === buyer);
    const ship = bu.gov === st.gov ? d.settings.shippingSameGov : d.settings.shippingOtherGov;
    const rate = isAuction ? d.settings.commissionAuction : d.settings.commissionDirect;
    const age = (T0 - t) / DAY;
    let status = 'delivered';
    const roll = r();
    if (age < 3) status = roll < .5 ? 'processing' : 'shipped';
    else if (roll < .05) status = 'cancelled'; else if (roll < .09) status = 'returned'; else if (roll < .11) status = 'return_requested'; else if (roll < .13) status = 'disputed';
    const method = pick(['card','card','wallet','ref','cod']);
    const id = 'AM-' + (++d.seq.order);
    const commission = round2(price * rate / 100);
    const o = { id, buyerId:buyer, storeId:it[0], items:[{ productId:null, title:it[2], catId:it[1], art:'art:' + it[3] + ':' + (i % 6), price, qty:1 }], subtotal:price, shipping:ship, total:price + ship,
      commissionRate:rate, commission, sellerNet:round2(price - commission + ship), shipToSeller:true, source:isAuction ? 'auction' : 'cart', auctionId:null,
      payment:{ method, status: status === 'cancelled' ? 'refunded' : (status === 'returned' ? 'refunded' : 'paid'), ref:'PG-' + hashStr(id).slice(0, 10).toUpperCase() },
      status, address:{ name:bu.name, phone:bu.phone, gov:bu.gov, line:'العنوان المسجل' }, tracking: ['shipped','delivered','returned','return_requested','disputed'].includes(status) ? 'EGP-SH-' + (500000 + i) : '',
      timeline:[{ t, s:'pending_payment' }, { t:t + 10 * MIN, s:'paid' }, { t:t + DAY, s:status }], createdAt:t, paidAt:t + 10 * MIN, deliveredAt: status === 'delivered' || status === 'return_requested' || status === 'disputed' ? t + 3 * DAY : null, dueAt:null, returnReason: status === 'return_requested' ? 'القطعة بها كسر لم يُذكر في الوصف' : '' };
    d.orders.push(o);
    d.ledger.push({ id:uid('lg'), t:t + 10 * MIN, type:'payment_in', storeId:o.storeId, orderId:id, amount:o.total, note:'تحصيل قيمة الطلب' });
    d.ledger.push({ id:uid('lg'), t:t + 10 * MIN, type:'commission', storeId:o.storeId, orderId:id, amount:commission, note:'عمولة المنصة ' + rate + '%' });
    if (o.payment.status === 'refunded') d.ledger.push({ id:uid('lg'), t:t + 2 * DAY, type:'refund', storeId:o.storeId, orderId:id, amount:-o.total, note:'رد قيمة للمشتري' });
    if (status === 'delivered' && r() < .6){
      const rating = r() < .8 ? 5 : (r() < .6 ? 4 : 3);
      d.reviews.push({ id:uid('rv'), type:'store', targetId:o.storeId, orderId:id, userId:buyer, rating, text: rating >= 4 ? pick(['القطعة مطابقة للوصف والتغليف ممتاز','تعامل محترم وشحن سريع','حالة القطعة أفضل من الصور']) : 'التسليم تأخر يومين', t:t + 4 * DAY, status:'published' });
    }
    if (status === 'disputed') d.disputes.push({ id:'TK-' + (++d.seq.ticket), orderId:id, userId:buyer, storeId:o.storeId, reason:'القطعة غير مطابقة للوصف', status:'open', messages:[{ t:t + 4 * DAY, by:buyer, text:'الخامة المذكورة فضة لكن الدمغة غير موجودة.' }], t:t + 4 * DAY, resolution:'' });
  }
  // pending-payment auction win (demo for non-payment flow)
  d.stores.forEach((s, i) => {
    const pl = d.settings.plans.find(p => p.id === s.plan);
    [1, 2].forEach(m => d.ledger.push({ id:uid('lg'), t:T0 - m * 30 * DAY + i * HOUR, type:'subscription', storeId:s.id, orderId:null, amount:pl.priceMonthly, note:'اشتراك ' + pl.name_ar + ' شهري' }));
  });
  d.ledger.push({ id:uid('lg'), t:T0 - 9 * DAY, type:'featured', storeId:'s1', orderId:null, amount:d.settings.featuredListingFee, note:'إعلان مميز' });
  d.payouts.push({ id:'PO-' + (++d.seq.payout), storeId:'s1', amount:42000, status:'paid', t:T0 - 15 * DAY, ref:'BNK-778812', by:'u_fin' });
  d.payouts.push({ id:'PO-' + (++d.seq.payout), storeId:'s3', amount:18500, status:'requested', t:T0 - 1 * DAY, ref:'', by:null });
  d.ledger.push({ id:uid('lg'), t:T0 - 15 * DAY, type:'payout', storeId:'s1', orderId:null, amount:-42000, note:'تسوية مستحقات PO-101' });

  // products reviews
  ['p1','p6','p11','p9'].forEach((pid, i) => d.reviews.push({ id:uid('rv'), type:'product', targetId:pid, orderId:null, userId:buyers[i], rating:5 - (i % 2), text:['صنعة ممتازة','مطابق للوصف','الدمغة واضحة','تعمل بشكل ممتاز'][i], t:T0 - (10 + i) * DAY, status:'published' }));
  // suspicion report seeds
  d.reports.push({ id:uid('rp'), kind:'user', targetId:'u_b3', reason:'رقم هاتف مطابق لصاحب متجر (روبابيكيا الهانم) — احتمال تواطؤ', by:'system', t:T0 - 2 * HOUR, status:'open' });
  d.audit.push({ id:uid('au'), t:T0, userId:'system', action:'seed', entity:'system', entityId:'-', details:'تهيئة بيانات العرض التجريبية' });
  return d;
}

/* ---------- database ---------- */
let db = null;
let bc = null;
const listeners = new Set();
function onChange(fn){ listeners.add(fn); }
function emit(){ listeners.forEach(fn => { try { fn(); } catch(e){ console.error(e); } }); }
function loadDB(){
  try { const s = Store.get(DB_KEY); db = s ? JSON.parse(s) : null; } catch(e){ db = null; }
  if (!db || db.schema !== SCHEMA){ db = seed(); }
  if (typeof migrate === 'function' && migrate(db)) persist(); else persist();
  try { bc = new BroadcastChannel('antika_market'); bc.onmessage = e => { if (e.data && e.data.t === 'sync' && e.data.from !== TAB){ reload(); emit(); } }; } catch(e){ bc = null; }
  window.addEventListener('storage', e => { if (e.key === DB_KEY && !bc){ reload(); emit(); } });
}
function reload(){ try { const s = Store.get(DB_KEY); if (s) db = JSON.parse(s); } catch(e){} }
function persist(){
  const okw = Store.set(DB_KEY, JSON.stringify(db));
  if (!okw && Store.persistent()) console.warn('storage quota');
  return okw;
}
/** Atomic transaction: lock → reload latest → mutate → save; any error rolls back. */
function tx(fn){
  const LK = DB_KEY + '_lock';
  try { const l = JSON.parse(Store.get(LK) || 'null'); if (l && l.tab !== TAB && now() - l.t < 1500) fail('النظام يعالج عملية أخرى الآن، أعد المحاولة بعد لحظة.'); } catch(e){ if (e.app) throw e; }
  Store.set(LK, JSON.stringify({ tab:TAB, t:now() }));
  reload();
  const snapshot = JSON.stringify(db);
  try {
    const res = fn(db);
    const saved = persist();
    if (!saved && Store.persistent()){ db = JSON.parse(snapshot); fail('مساحة التخزين في المتصفح ممتلئة. قلل عدد الصور أو حجمها.'); }
    if (bc) bc.postMessage({ t:'sync', from:TAB });
    setTimeout(emit, 0);
    return res;
  } catch(e){ db = JSON.parse(snapshot); throw e; }
  finally { Store.del(LK); }
}
function resetDemo(){ IMG.clear(); db = seed(); if (typeof migrate === 'function') migrate(db); persist(); if (bc) bc.postMessage({ t:'sync', from:TAB }); emit(); }

/* ---------- session / auth / RBAC ---------- */
let session = (() => { try { return JSON.parse(Store.get(SESSION_KEY) || 'null'); } catch(e){ return null; } })();
function saveSession(){ session ? Store.set(SESSION_KEY, JSON.stringify(session)) : Store.del(SESSION_KEY); }
function me(){ if (!session) return null; const u = db.users.find(x => x.id === session.userId); return u && u.status !== 'banned' ? u : null; }
function roleDefs(u){ return (u ? u.roles : []).map(r => db.roles.find(x => x.id === r)).filter(Boolean); }
function can(perm, u = me()){
  if (!u) return false;
  const defs = roleDefs(u);
  if (defs.some(r => r.admin) && !session.mfaOk && perm in ALL_PERMS) return false;
  return defs.some(r => r.perms.includes(perm));
}
function isAdmin(u = me()){ return roleDefs(u).some(r => r.admin); }
function isSeller(u = me()){ return !!(u && u.storeId && (u.roles.includes('seller_owner') || u.roles.includes('seller_employee'))); }
function myStore(){ const u = me(); return u && u.storeId ? db.stores.find(s => s.id === u.storeId) : null; }
function requirePerm(p){ if (!can(p)) fail('ليست لديك صلاحية لتنفيذ هذا الإجراء.'); }
function requireLogin(){ const u = me(); if (!u) fail('سجّل الدخول أولًا.'); return u; }

const Auth = {
  /** demo login: no passwords stored in the client build; production uses hashed passwords + JWT/HttpOnly cookies on the server */
  login(userId){
    const u = db.users.find(x => x.id === userId); if (!u) fail('المستخدم غير موجود.');
    if (u.status === 'banned' || u.status === 'suspended') fail('هذا الحساب موقوف.');
    const needMfa = roleDefs(u).some(r => r.admin);
    session = { userId, mfaOk: !needMfa, otp: needMfa ? String(Math.floor(100000 + Math.random() * 900000)) : null, t:now() };
    saveSession();
    return { needMfa, otp: session.otp };
  },
  verifyMfa(code){
    if (!session || !session.otp) fail('لا توجد جلسة تحقق.');
    if (String(code).trim() !== session.otp) fail('رمز التحقق غير صحيح.');
    session.mfaOk = true; session.otp = null; saveSession();
    tx(d => audit(d, 'login_mfa', 'user', session.userId, 'دخول إداري بعد التحقق الثنائي'));
  },
  logout(){ session = null; saveSession(); },
  register({ name, email, phone, gov }){
    if (!name || name.trim().length < 3) fail('اكتب الاسم بالكامل.');
    if (!/^\S+@\S+\.\S+$/.test(email || '')) fail('البريد الإلكتروني غير صحيح.');
    if (!/^01[0125]\d{8}$/.test(phone || '')) fail('رقم الموبايل يجب أن يكون 11 رقمًا ويبدأ بـ 010 أو 011 أو 012 أو 015.');
    return tx(d => {
      if (d.users.some(u => u.email.toLowerCase() === email.toLowerCase())) fail('البريد مسجل من قبل.');
      const u = { id:uid('u'), name:name.trim(), email:email.trim(), phone, gov, roles:['buyer'], status:'active', phoneVerified:false, idVerified:false, bidderVerified:false, mfa:false, strikes:0, storeId:null, createdAt:now() };
      d.users.push(u);
      dupPhoneCheck(d, u);
      session = { userId:u.id, mfaOk:true, t:now() }; saveSession();
      return u;
    });
  }
};
function dupPhoneCheck(d, u){
  const other = d.users.find(x => x.id !== u.id && x.phone === u.phone);
  if (other) addReport(d, 'user', u.id, 'رقم هاتف مطابق لحساب آخر (' + other.name + ') — احتمال حسابات متعددة');
}

/* ---------- logs ---------- */
function audit(d, action, entity, entityId, details){ const u = me(); d.audit.push({ id:uid('au'), t:now(), userId:u ? u.id : 'system', action, entity, entityId, details }); }
function ledger(d, type, storeId, orderId, amount, note){ d.ledger.push({ id:uid('lg'), t:now(), type, storeId, orderId, amount:round2(amount), note }); }
function notify(d, userId, text, link = ''){ if (userId) d.notifs.push({ id:uid('n'), userId, text, link, t:now(), read:false }); }
function notifyStore(d, storeId, text, link = ''){ const s = d.stores.find(x => x.id === storeId); if (!s) return; notify(d, s.ownerId, text, link); (s.employees || []).forEach(e => notify(d, e, text, link)); }
function addReport(d, kind, targetId, reason){ if (d.reports.some(r => r.kind === kind && r.targetId === targetId && r.reason === reason && r.status === 'open')) return; d.reports.push({ id:uid('rp'), kind, targetId, reason, by:'system', t:now(), status:'open' }); }

/* ---------- lookups ---------- */
const getProduct = id => db.products.find(p => p.id === id && !p.deleted);
const getStore = id => db.stores.find(s => s.id === id);
const getUser = id => db.users.find(u => u.id === id);
const getCat = id => db.categories.find(c => c.id === id);
const getAuction = id => db.auctions.find(a => a.id === id);
const auctionOfProduct = pid => db.auctions.filter(a => a.productId === pid).sort((a, b) => b.createdAt - a.createdAt)[0];
const rootCat = id => { let c = getCat(id); while (c && c.parentId) c = getCat(c.parentId); return c; };
const catRisk = id => { const c = getCat(id), r = rootCat(id); return (c && c.risk === 'high') || (r && r.risk === 'high'); };
function storeRating(storeId){ const rv = db.reviews.filter(r => r.type === 'store' && r.targetId === storeId && r.status === 'published'); return { avg: rv.length ? round2(sum(rv, r => r.rating) / rv.length) : 0, count: rv.length }; }
function productRating(pid){ const rv = db.reviews.filter(r => r.type === 'product' && r.targetId === pid && r.status === 'published'); return { avg: rv.length ? round2(sum(rv, r => r.rating) / rv.length) : 0, count: rv.length, list: rv }; }
function planOf(store){ return db.settings.plans.find(p => p.id === store.plan) || db.settings.plans[0]; }
function effectiveCommission(store, source){
  const base = source === 'auction' ? db.settings.commissionAuction : db.settings.commissionDirect;
  return Math.max(0, round2(base - (planOf(store).commissionDiscount || 0)));
}
function isPublic(p){ const s = getStore(p.storeId); return p && !p.deleted && ['active','in_auction'].includes(p.status) && s && s.status === 'active'; }

/* ---------- catalog ---------- */
const SYN = {
  'نجفه':['نجفه','ثريا','كريستال','اضاءه'],'ابليك':['اضاءه','نجفه'],'كنبه':['اريكه','صالون','كنب'],'انتريه':['صالون','اريكه'],'صالون':['صالون','فوتيه','اريكه'],
  'ترابيزه':['طاوله','ترابيزه'],'تربيزه':['طاوله','ترابيزه'],'دولاب':['خزانه','بوفيه','دولاب'],'نيش':['بوفيه','خزانه'],'صيني':['صيني','بورسلين','خزف'],'بورسلين':['بورسلين','خزف','صيني'],
  'فضه':['فضه','فضيات'],'فضيات':['فضه','فضيات'],'ساعه':['ساعه','ساعات'],'حيطه':['حائط'],'جيب':['جيب'],'فلوس':['عمله','عملات'],'عمله':['عمله','عملات'],'تابلوه':['لوحه','زيتيه'],'لوحه':['لوحه','لوحات'],
  'صوره':['لوحه','طبعه'],'مرايه':['مراه','مرايه'],'مرايا':['مراه'],'فانوس':['فانوس','نحاس'],'نحاس':['نحاس','نحاسيات'],'جرامافون':['جرامافون'],'بيك':['جرامافون'],'راديو':['راديو'],'كاميرا':['كاميرا'],
  'كرسي':['كرسي','فوتيه'],'كراسي':['كرسي','فوتيه'],'شمعدان':['شمعدان'],'كتاب':['كتاب','كتب','طبعه'],'طوابع':['طوابع','طابع'],'طابع':['طوابع','طابع'],'خاتم':['خاتم'],'قلم':['قلم'],'تمثال':['تمثال','برونز'],'مشربيه':['مشربيه','خرط']
};
const STOP = ['عايز','عاوز','عايزه','عاوزه','ابغي','محتاج','دور','دورلي','لي','على','علي','في','من','حاجه','قطعه','حلوه','قديمه','قديم','انتيك','انتيكه','الوان','بسعر','سعر','جنيه','ج','الف','تحت','فوق','اقل','اكتر','اكثر','حوالي','عن','و','او','يا','ممكن','شوف','هات','مش','غالي','رخيص','بس','اللي','ده','دي','لون'];
function parseQuery(q){
  const n = normAr(q); const out = { terms:[], min:null, max:null, gov:null, type:null, notes:[] };
  const num = s => { let v = parseFloat(s); if (/الف|k/.test(s)) v *= 1000; return v; };
  let m = n.match(/(تحت|اقل من|ما يزيدش عن|لحد|حتي|max)\s*(\d+(?:\.\d+)?\s*(?:الف|k)?)/); if (m){ out.max = num(m[2]); out.notes.push('الحد الأقصى للسعر ' + out.max); }
  m = n.match(/(فوق|اكتر من|اكثر من|من اول|min)\s*(\d+(?:\.\d+)?\s*(?:الف|k)?)/); if (m){ out.min = num(m[2]); out.notes.push('الحد الأدنى للسعر ' + out.min); }
  if (/رخيص|ارخص|علي قدي/.test(n) && out.max == null){ out.max = 8000; out.notes.push('“رخيص” = حتى 8000'); }
  if (/مزاد|مزايده/.test(n)){ out.type = 'auction'; out.notes.push('مزادات فقط'); }
  GOVS.forEach(([ar]) => { if (n.includes(normAr(ar)) || (ar === 'الإسكندرية' && /اسكندريه|اسكندرانيه/.test(n))) { out.gov = ar; } });
  if (out.gov) out.notes.push('المحافظة: ' + out.gov);
  const words = n.replace(/\d+(\.\d+)?/g,' ').split(/\s+/).filter(w => w.length > 1 && !STOP.includes(w) && !GOVS.some(([ar]) => normAr(ar).includes(w)));
  words.forEach(w => { const s = SYN[w] || SYN[w.replace(/^ال/,'')]; out.terms.push(s ? s : [w.replace(/^ال/,'')]); });
  return out;
}
const Catalog = {
  list({ q = '', cat = '', gov = '', min = '', max = '', type = '', cond = '', sort = 'new', storeId = '', auth = '' } = {}){
    let list = db.products.filter(isPublic);
    let parsed = null;
    if (q){
      parsed = parseQuery(q);
      if (parsed.min != null && min === '') min = parsed.min; if (parsed.max != null && max === '') max = parsed.max;
      if (parsed.gov && !gov) gov = parsed.gov; if (parsed.type && !type) type = parsed.type;
      if (parsed.terms.length){
        list = list.map(p => { const hay = normAr([p.title_ar, p.title_en, p.desc_ar, p.material, p.origin, (getCat(p.catId) || {}).name_ar, (rootCat(p.catId) || {}).name_ar, (getStore(p.storeId) || {}).name_ar].join(' '));
          const score = sum(parsed.terms, alts => alts.some(a => hay.includes(a)) ? 1 : 0); return { p, score }; })
          .filter(x => x.score > 0).sort((a, b) => b.score - a.score).map(x => x.p);
      }
    }
    if (cat) list = list.filter(p => p.catId === cat || (getCat(p.catId) || {}).parentId === cat);
    if (gov) list = list.filter(p => getStore(p.storeId).gov === gov);
    if (min !== '' && min != null) list = list.filter(p => priceNow(p) >= +min);
    if (max !== '' && max != null) list = list.filter(p => priceNow(p) <= +max);
    if (type) list = list.filter(p => p.saleType === type);
    if (cond) list = list.filter(p => p.condition === cond);
    if (auth) list = list.filter(p => p.authStatus === auth);
    if (storeId) list = list.filter(p => p.storeId === storeId);
    const sorters = { new:(a, b) => b.createdAt - a.createdAt, priceAsc:(a, b) => priceNow(a) - priceNow(b), priceDesc:(a, b) => priceNow(b) - priceNow(a), popular:(a, b) => b.views - a.views };
    if (!(q && parsed && parsed.terms.length && sort === 'new')) list.sort(sorters[sort] || sorters.new);
    return { list, parsed };
  },
  view(id){ const p = getProduct(id); if (!p) return; try { tx(d => { const x = d.products.find(y => y.id === id); x.views++; }); } catch(e){} },
  toggleFav(pid){ const u = requireLogin(); return tx(d => { const f = d.favs[u.id] = d.favs[u.id] || []; const i = f.indexOf(pid); if (i >= 0){ f.splice(i, 1); return false; } f.push(pid); return true; }); },
  isFav(pid){ const u = me(); return !!(u && (db.favs[u.id] || []).includes(pid)); },
  toggleCompare(pid){ const u = requireLogin(); return tx(d => { const c = d.compare[u.id] = d.compare[u.id] || []; const i = c.indexOf(pid); if (i >= 0){ c.splice(i, 1); return false; } if (c.length >= 4) fail('يمكن مقارنة 4 قطع كحد أقصى.'); c.push(pid); return true; }); },
  toggleWatch(pid){ const u = requireLogin(); return tx(d => { const w = d.watch[u.id] = d.watch[u.id] || []; const i = w.indexOf(pid); if (i >= 0){ w.splice(i, 1); return false; } w.push(pid); return true; }); },
  isWatch(pid){ const u = me(); return !!(u && (db.watch[u.id] || []).includes(pid)); }
};
function priceNow(p){ if (p.saleType === 'auction'){ const a = auctionOfProduct(p.id); if (a && ['live','scheduled'].includes(a.status)) return a.currentPrice; } return p.price; }

/* ---------- seller: products ---------- */
function assessProduct(d, p, store){
  const flags = [];
  const text = normAr([p.title_ar, p.title_en, p.desc_ar, p.provenance].join(' '));
  BANNED_TERMS.forEach(t => { if (text.includes(normAr(t))) flags.push('عبارة محظورة/حساسة: «' + t + '»'); });
  if (d.settings.reviewHighRiskCategories && catRisk(p.catId)) flags.push('تصنيف عالي المخاطر — يتطلب مراجعة قانونية');
  const yrs = (String(p.age).match(/\d{3,4}|\d{2,3}/g) || []).map(Number);
  const ageYears = yrs.length ? (yrs[0] > 1000 ? new Date().getFullYear() - yrs[0] : yrs[0]) : 0;
  if (ageYears >= d.settings.legalAgeYears) flags.push('العمر المذكور يتجاوز ' + d.settings.legalAgeYears + ' سنة — تحقق من عدم خضوعها لقانون حماية الآثار');
  if (p.possibleAntiquity) flags.push('التاجر أشار إلى احتمال كونها قطعة أثرية');
  if (store.kyc !== 'verified') flags.push('التاجر غير موثق بعد');
  const dup = d.products.find(x => x.id !== p.id && !x.deleted && (jaccard(x.title_ar, p.title_ar) >= 0.8 || (x.aHash && p.aHash && AI.hamming(x.aHash, p.aHash) <= 5)));
  if (dup) flags.push('اشتباه تكرار مع القطعة ' + dup.id + ' (' + dup.title_ar + ')');
  return flags;
}
const SellerSvc = {
  saveProduct(data, submit){
    const u = requireLogin(); requirePerm('seller.products'); const store = myStore(); if (!store) fail('لا يوجد متجر.');
    if (store.status !== 'active') fail('المتجر موقوف.');
    const required = ['title_ar','catId','condition','material']; required.forEach(k => { if (!String(data[k] || '').trim()) fail('أكمل الحقول الإلزامية (الاسم، التصنيف، الحالة، الخامة).'); });
    const price = +data.price; if (data.saleType === 'fixed' && !(price > 0)) fail('السعر يجب أن يكون أكبر من صفر.');
    if (!data.images || !data.images.length) fail('أضف صورة واحدة على الأقل.');
    if (submit && !data.declaration) fail('يجب الإقرار بأن القطعة ليست أثرًا محميًا وأن ملكيتها مشروعة.');
    const vid = String(data.video || '').trim(); if (vid && !safeVideo(vid)) fail('رابط الفيديو لازم يبدأ بـ https:// ويكون رابط صحيح من غير مسافات.');
    return tx(d => {
      const st = d.stores.find(s => s.id === store.id);
      let p = data.id ? d.products.find(x => x.id === data.id && x.storeId === st.id) : null;
      const plan = d.settings.plans.find(x => x.id === st.plan);
      if (!p){
        const count = d.products.filter(x => x.storeId === st.id && !x.deleted && !['sold','rejected'].includes(x.status)).length;
        if (count >= plan.maxProducts) fail('وصلت للحد الأقصى لعدد المنتجات في باقة ' + plan.name_ar + ' (' + plan.maxProducts + '). قم بترقية الاشتراك.');
        p = { id:uid('p'), storeId:st.id, createdAt:now(), views:0, priceHistory:[], featured:false, deleted:false, status:'draft', legalFlags:[] };
        d.products.push(p);
      } else if (['in_auction','sold'].includes(p.status)) fail('لا يمكن تعديل قطعة في مزاد جارٍ أو مباعة.');
      const oldPrice = p.price;
      Object.assign(p, { title_ar:data.title_ar.trim(), title_en:(data.title_en || '').trim(), desc_ar:(data.desc_ar || '').trim(), desc_en:(data.desc_en || '').trim(), catId:data.catId, price: data.saleType === 'fixed' ? price : (price || 0),
        saleType:data.saleType, stock:Math.max(0, parseInt(data.stock || 1)), condition:data.condition, material:data.material, age:data.age || '', origin:data.origin || '', dims:data.dims || '', weight:data.weight || '',
        provenance:data.provenance || '', fragile:!!data.fragile, docs:data.docs || [], authStatus: p.authStatus === 'expert' ? 'expert' : (data.docs && data.docs.length ? 'seller_docs' : 'none'), images:data.images, video:vid, aHash:data.aHash || p.aHash || null,
        declaration:!!data.declaration, possibleAntiquity:!!data.possibleAntiquity, story_ar:(data.story_ar || '').trim(), acceptOffers: data.acceptOffers !== false, updatedAt:now() });
      if (p.consignmentId){ const cs = (d.consignments || []).find(x => x.id === p.consignmentId); if (cs && p.saleType === 'fixed' && p.price < cs.agreedMinPrice) fail('سعر قطعة الأمانة لا يقل عن الحد المتفق عليه مع المالك (' + cs.agreedMinPrice + ' ج.م).'); }
      if (oldPrice !== p.price && p.price > 0){
        p.priceHistory.push({ t:now(), price:p.price });
        if (oldPrice && p.price < oldPrice) Object.keys(d.watch).concat(Object.keys(d.favs)).filter((v, i, a) => a.indexOf(v) === i).forEach(uidv => {
          if ((d.watch[uidv] || []).includes(p.id) || (d.favs[uidv] || []).includes(p.id)) notify(d, uidv, 'انخفض سعر «' + p.title_ar + '» إلى ' + p.price + ' ج.م', '#/p/' + p.id);
        });
      }
      if (submit){
        p.legalFlags = assessProduct(d, p, st);
        if (p.legalFlags.length || !d.settings.autoApproveVerifiedSellers) p.status = 'pending_review';
        else p.status = 'active';
      } else if (p.status === 'draft' || p.status === 'needs_docs' || p.status === 'rejected') { /* keep */ }
      audit(d, submit ? 'product_submit' : 'product_save', 'product', p.id, p.title_ar + ' → ' + p.status);
      return p;
    });
  },
  deleteProduct(id){
    requirePerm('seller.products'); const store = myStore();
    return tx(d => { const p = d.products.find(x => x.id === id && x.storeId === store.id); if (!p) fail('غير موجود.');
      if (p.status === 'in_auction') fail('لا يمكن حذف قطعة في مزاد جارٍ.');
      if (d.orders.some(o => o.items.some(i => i.productId === id) && !['delivered','cancelled','returned','unpaid'].includes(o.status))) fail('عليها طلب مفتوح.');
      p.deleted = true; p.deletedAt = now(); audit(d, 'product_soft_delete', 'product', id, p.title_ar); });
  },
  createAuction({ productId, startPrice, minIncrement, reserve, buyNow, startIn, duration }){
    requirePerm('seller.auctions'); const store = myStore();
    startPrice = +startPrice; minIncrement = +minIncrement; reserve = +reserve || 0; buyNow = +buyNow || 0; startIn = +startIn || 0; duration = +duration;
    if (!(startPrice > 0)) fail('السعر الافتتاحي مطلوب.');
    if (!(minIncrement > 0)) fail('الحد الأدنى للزيادة مطلوب.');
    if (reserve && reserve < startPrice) fail('السعر الاحتياطي لا يقل عن السعر الافتتاحي.');
    if (buyNow && buyNow <= Math.max(startPrice, reserve)) fail('سعر الشراء الفوري يجب أن يكون أعلى من الافتتاحي والاحتياطي.');
    if (!(duration >= 5 * MIN && duration <= 14 * DAY)) fail('مدة المزاد غير صالحة.');
    return tx(d => {
      const st = d.stores.find(s => s.id === store.id); const plan = d.settings.plans.find(x => x.id === st.plan);
      const p = d.products.find(x => x.id === productId && x.storeId === st.id && !x.deleted); if (!p) fail('القطعة غير موجودة.');
      if (p.status !== 'active') fail('القطعة يجب أن تكون معتمدة ونشطة قبل طرحها في مزاد.');
      const live = d.auctions.filter(a => a.storeId === st.id && ['live','scheduled'].includes(a.status)).length;
      if (live >= plan.maxAuctions) fail('وصلت للحد الأقصى للمزادات المتزامنة في باقتك (' + plan.maxAuctions + ').');
      const startAt = now() + startIn; const endAt = startAt + duration;
      const a = { id:uid('a'), productId:p.id, storeId:st.id, startPrice, minIncrement, reserve, buyNow, startAt, endAt, originalEndAt:endAt, status: startIn > 0 ? 'scheduled' : 'live', currentPrice:startPrice, leaderId:null, bidCount:0, participants:[], winnerId:null, orderId:null, extensions:0, createdAt:now(), cancelReason:'' };
      d.auctions.push(a); p.saleType = 'auction'; p.status = 'in_auction';
      audit(d, 'auction_create', 'auction', a.id, p.title_ar + ' — افتتاحي ' + startPrice);
      return a;
    });
  },
  updateOrder(orderId, action, extra = {}){
    requirePerm('seller.orders'); const store = myStore();
    return tx(d => {
      const o = d.orders.find(x => x.id === orderId && x.storeId === store.id); if (!o) fail('الطلب غير موجود.');
      const flow = { process:['paid','processing'], ship:['processing','shipped'], deliver:['shipped','delivered'] };
      if (o.payment.method === 'cod') { flow.process = ['processing','processing']; }
      if (action === 'process' && o.status === 'paid'){ setStatus(o, 'processing'); }
      else if (action === 'ship' && o.status === 'processing'){ if (!extra.tracking) fail('رقم الشحنة مطلوب.'); o.tracking = extra.tracking; o.carrier = extra.carrier || ''; setStatus(o, 'shipped'); notify(d, o.buyerId, 'تم شحن طلبك ' + o.id + ' — رقم التتبع ' + o.tracking, '#/order/' + o.id); }
      else if (action === 'deliver' && o.status === 'shipped'){ setStatus(o, 'delivered'); o.deliveredAt = now(); o.inspectionUntil = now() + (d.settings.inspectionHours || 0) * HOUR; if (o.payment.method === 'cod'){ o.payment.status = 'paid'; o.paidAt = now(); ledger(d, 'payment_in', o.storeId, o.id, o.total, 'تحصيل عند الاستلام'); ledger(d, 'commission', o.storeId, o.id, o.commission, 'عمولة المنصة ' + o.commissionRate + '%'); if (o.insurance) ledger(d, 'insurance', o.storeId, o.id, o.insurance, 'رسوم تأمين الشحنة (للمنصة)'); } notify(d, o.buyerId, 'تم تسليم طلبك ' + o.id + '. يمكنك تقييم التجربة.', '#/order/' + o.id); }
      else if (action === 'approve_return' && o.status === 'return_requested'){ refundOrder(d, o, 'returned', 'قبول الإرجاع من التاجر'); }
      else if (action === 'reject_return' && o.status === 'return_requested'){ setStatus(o, 'delivered'); o.returnRejected = extra.reason || 'رفض التاجر'; notify(d, o.buyerId, 'رفض التاجر طلب الإرجاع للطلب ' + o.id + '. يمكنك فتح نزاع.', '#/order/' + o.id); }
      else fail('إجراء غير متاح في الحالة الحالية.');
      audit(d, 'order_' + action, 'order', o.id, ORDER_STATUS[o.status][0]);
    });
  },
  requestPayout(){
    requirePerm('seller.finance'); const store = myStore();
    return tx(d => {
      const b = balances(store.id, d); if (b.available < d.settings.payoutMin) fail('الحد الأدنى لطلب التسوية ' + d.settings.payoutMin + ' ج.م. الرصيد المتاح ' + b.available);
      if (d.payouts.some(p => p.storeId === store.id && ['requested','approved'].includes(p.status))) fail('يوجد طلب تسوية قيد المعالجة.');
      const p = { id:'PO-' + (++d.seq.payout), storeId:store.id, amount:b.available, status:'requested', t:now(), ref:'', by:null };
      d.payouts.push(p); audit(d, 'payout_request', 'payout', p.id, p.amount);
      return p;
    });
  },
  changePlan(planId, cycle){
    requirePerm('seller.plan'); const store = myStore();
    return tx(d => { const st = d.stores.find(s => s.id === store.id); const pl = d.settings.plans.find(p => p.id === planId); if (!pl) fail('باقة غير موجودة.');
      const fee = cycle === 'yearly' ? pl.priceYearly : pl.priceMonthly;
      st.plan = planId; st.planCycle = cycle; st.planExpires = now() + (cycle === 'yearly' ? 365 : 30) * DAY;
      ledger(d, 'subscription', st.id, null, fee, 'اشتراك ' + pl.name_ar + (cycle === 'yearly' ? ' سنوي' : ' شهري'));
      audit(d, 'plan_change', 'store', st.id, pl.name_ar + ' ' + cycle); return fee; });
  },
  featureProduct(pid){
    requirePerm('seller.products'); const store = myStore();
    return tx(d => { const st = d.stores.find(s => s.id === store.id); const plan = d.settings.plans.find(x => x.id === st.plan);
      const p = d.products.find(x => x.id === pid && x.storeId === st.id); if (!p) fail('غير موجود.'); if (!isPublicIn(d, p)) fail('القطعة غير منشورة.');
      const used = d.products.filter(x => x.storeId === st.id && x.featured && !x.deleted).length;
      if (used < plan.featuredSlots){ p.featured = true; audit(d, 'feature_free', 'product', pid, 'ضمن رصيد الباقة'); return 0; }
      p.featured = true; ledger(d, 'featured', st.id, null, d.settings.featuredListingFee, 'إعلان مميز: ' + p.title_ar); audit(d, 'feature_paid', 'product', pid, d.settings.featuredListingFee); return d.settings.featuredListingFee; });
  },
  saveStore(data){
    requirePerm('seller.store'); const store = myStore();
    if (!data.name_ar || data.name_ar.trim().length < 3) fail('اسم المتجر مطلوب.');
    return tx(d => { const st = d.stores.find(s => s.id === store.id); ['name_ar','name_en','desc_ar','desc_en','gov','address','phone','email','returnPolicy','shipping','color','logo','story_ar','sinceYear','specialties','pickOfWeek','taxId','commercialReg','vatRegistered','viewingEnabled','viewingDays','viewingFrom','viewingTo','viewingCapacity'].forEach(k => { if (data[k] !== undefined) st[k] = data[k]; }); audit(d, 'store_update', 'store', st.id, 'تحديث بيانات المتجر'); });
  },
  submitKyc(files){
    requirePerm('seller.store'); const store = myStore(); if (!files.length) fail('ارفع المستندات المطلوبة.');
    return tx(d => { const st = d.stores.find(s => s.id === store.id); st.kycDocs = files; st.kyc = 'pending'; audit(d, 'kyc_submit', 'store', st.id, files.join('، ')); });
  },
  addEmployee({ name, email, phone }){
    requirePerm('seller.team'); const store = myStore();
    if (!name || !/^\S+@\S+\.\S+$/.test(email || '')) fail('الاسم والبريد مطلوبان.');
    return tx(d => { const st = d.stores.find(s => s.id === store.id); const plan = d.settings.plans.find(x => x.id === st.plan);
      if ((st.employees.length + 1) >= plan.team) fail('عدد أعضاء الفريق في باقتك ' + plan.team + ' بما فيهم المالك.');
      if (d.users.some(u => u.email === email)) fail('البريد مسجل.');
      const u = { id:uid('u'), name, email, phone:phone || '', gov:st.gov, roles:['seller_employee'], status:'active', phoneVerified:false, idVerified:false, bidderVerified:false, mfa:false, strikes:0, storeId:st.id, createdAt:now() };
      d.users.push(u); st.employees.push(u.id); audit(d, 'team_add', 'store', st.id, name); });
  },
  removeEmployee(userId){
    requirePerm('seller.team'); const store = myStore();
    return tx(d => { const st = d.stores.find(s => s.id === store.id); st.employees = st.employees.filter(e => e !== userId); const u = d.users.find(x => x.id === userId); if (u){ u.status = 'suspended'; u.storeId = null; } audit(d, 'team_remove', 'store', st.id, userId); });
  }
};
function safeVideo(v){ return /^https:\/\/[^\s"'<>`]+$/i.test(String(v || '').trim()); }
function isPublicIn(d, p){ const s = d.stores.find(x => x.id === p.storeId); return p && !p.deleted && ['active','in_auction'].includes(p.status) && s && s.status === 'active'; }
function setStatus(o, s, by){ o.status = s; o.timeline.push({ t:now(), s, by: by || (me() || {}).id || 'system' }); }
function balances(storeId, d = db){
  const hold = d.settings.payoutHoldDays * DAY;
  const os = d.orders.filter(o => o.storeId === storeId);
  const released = sum(os.filter(o => o.status === 'delivered' && o.payment.status === 'paid' && o.deliveredAt && (o.acceptedAt || !o.inspectionUntil) && now() - o.deliveredAt > Math.max(hold, d.settings.returnDays * DAY)), o => o.sellerNet);
  const pending = sum(os.filter(o => (['paid','processing','shipped','return_requested','disputed'].includes(o.status) && o.payment.status === 'paid') || (o.status === 'delivered' && o.payment.status === 'paid' && o.deliveredAt && now() - o.deliveredAt <= Math.max(hold, d.settings.returnDays * DAY))), o => o.sellerNet);
  const paidOut = sum(d.payouts.filter(p => p.storeId === storeId && ['requested','approved','paid'].includes(p.status)), p => p.amount);
  return { available: Math.max(0, round2(released - paidOut)), pending: round2(pending), paidOut: round2(sum(d.payouts.filter(p => p.storeId === storeId && p.status === 'paid'), p => p.amount)), lifetime: round2(sum(os.filter(o => o.payment.status === 'paid'), o => o.sellerNet)) };
}

/* ---------- cart / checkout / payments ---------- */
const Cart = {
  items(){ const u = me(); if (!u) return []; return (db.carts[u.id] || []).map(i => ({ ...i, p:getProduct(i.productId) })).filter(i => i.p).map(i => ({ ...i, price: (i.offerId || i.agreementId) && i.offerPrice ? i.offerPrice : (typeof salePrice === 'function' ? salePrice(i.p) : i.p.price) })); },
  count(){ return sum(this.items(), i => i.qty); },
  add(pid){
    const u = requireLogin(); if (!can('buy')) fail('هذا الحساب لا يملك صلاحية الشراء.');
    return tx(d => { const p = d.products.find(x => x.id === pid && !x.deleted); if (!p || !isPublicIn(d, p)) fail('القطعة غير متاحة.');
      if (p.saleType !== 'fixed') fail('هذه القطعة تُباع بالمزاد.'); if (p.stock < 1) fail('نفدت الكمية.');
      if (u.storeId && u.storeId === p.storeId) fail('لا يمكنك شراء منتج من متجرك.');
      const c = d.carts[u.id] = d.carts[u.id] || []; const it = c.find(i => i.productId === pid);
      if (it){ if (it.qty + 1 > p.stock) fail('الكمية المتاحة ' + p.stock); it.qty++; } else c.push({ productId:pid, qty:1 }); });
  },
  setQty(pid, qty){ const u = requireLogin(); return tx(d => { const c = d.carts[u.id] || []; const it = c.find(i => i.productId === pid); if (!it) return; const p = d.products.find(x => x.id === pid);
    qty = parseInt(qty); if (qty <= 0) c.splice(c.indexOf(it), 1); else { if (qty > p.stock) fail('الكمية المتاحة ' + p.stock); it.qty = qty; } }); },
  quote(gov, opts = {}){
    const items = this.items(); const groups = {};
    items.forEach(i => { (groups[i.p.storeId] = groups[i.p.storeId] || []).push(i); });
    const out = Object.entries(groups).map(([sid, its]) => { const s = getStore(sid); const subtotal = sum(its, i => i.price * i.qty);
      let shipping = db.settings.freeShippingOver && subtotal >= db.settings.freeShippingOver ? 0 : (gov && gov === s.gov ? db.settings.shippingSameGov : db.settings.shippingOtherGov);
      const fragile = its.some(i => i.p.fragile); let packaging = fragile ? (+db.settings.fragilePackFee || 0) : 0;
      /* written agreement from the chat: in-store pickup (no shipping or packaging) or the seller pays shipping */
      const agShip = typeof agreementShipping === 'function' ? its.map(i => agreementShipping(i.agreementId)).filter(Boolean) : [];
      if (agShip.includes('pickup')){ shipping = 0; packaging = 0; } else if (agShip.includes('seller')) shipping = 0;
      const insure = opts.insure === undefined ? subtotal >= db.settings.insuranceDefaultOver : !!opts.insure;
      const insurance = insure ? Math.ceil(subtotal * db.settings.insuranceRate / 100) : 0;
      const cp = opts.coupon && typeof couponFor === 'function' ? couponFor(s, opts.coupon, subtotal, its) : null; const discount = cp && cp.ok ? cp.amount : 0;
      return { store:s, items:its, subtotal, discount, coupon: cp && cp.ok ? cp.code : '', couponMsg: cp ? cp.msg : '', shipping, packaging, insurance, fragile, insured:insure, total:subtotal - discount + shipping + packaging + insurance }; });
    return { groups:out, total:sum(out, g => g.total) };
  },
  checkout({ name, phone, gov, line, method, insure, coupon }){
    const u = requireLogin();
    if (!name || !phone || !gov || !line) fail('أكمل بيانات الشحن.');
    if (!/^01[0125]\d{8}$/.test(phone)) fail('رقم الموبايل غير صحيح.');
    if (!PAY_METHODS[method]) fail('اختر طريقة الدفع.');
    const q = this.quote(gov, { insure: insure === undefined ? undefined : !!insure, coupon }); if (!q.groups.length) fail('السلة فارغة.');
    if (method === 'cod'){ if (!db.settings.codEnabled) fail('الدفع عند الاستلام غير متاح حاليًا.'); if (q.total > db.settings.codMax) fail('الحد الأقصى للدفع عند الاستلام ' + db.settings.codMax + ' ج.م.'); }
    return tx(d => {
      const ids = [];
      q.groups.forEach(g => {
        g.items.forEach(i => { const p = d.products.find(x => x.id === i.productId); if (!p || !isPublicIn(d, p) || p.stock < i.qty) fail('القطعة «' + i.p.title_ar + '» لم تعد متاحة بالكمية المطلوبة.');
          if (i.offerId){ const of = (d.offers || []).find(x => x.id === i.offerId); if (!of || of.buyerId !== u.id || of.status !== 'accepted' || now() > of.payBy) fail('عرض السعر على «' + i.p.title_ar + '» انتهت صلاحيته. احذفها من السلة وأضفها مجددًا.'); of.status = 'used'; of.usedAt = now(); }
          if (i.agreementId){ const ag = (d.agreements || []).find(x => x.id === i.agreementId); if (!ag || ag.buyerId !== u.id || ag.status !== 'agreed' || now() > ag.payBy) fail('الاتفاق المكتوب على «' + i.p.title_ar + '» انتهت صلاحيته. احذفها من السلة واتفق من جديد.'); } });
        const st = d.stores.find(s => s.id === g.store.id); const rate = effectiveCommission(st, 'cart');
        const id = 'AM-' + (++d.seq.order); const net = g.subtotal - (g.discount || 0); const commission = round2(net * rate / 100);
        if (g.coupon){ const dc = (d.discounts || []).find(x => x.kind === 'coupon' && x.storeId === st.id && x.code.toUpperCase() === g.coupon.toUpperCase()); if (!dc || !dc.active || (dc.maxUses && dc.uses >= dc.maxUses)) fail('الكوبون لم يعد صالحًا.'); dc.uses++; }
        g.items.forEach(i => { const p = d.products.find(x => x.id === i.productId); p.stock -= i.qty; if (p.stock <= 0) p.status = 'sold'; });
        const o = { id, buyerId:u.id, storeId:st.id, items:g.items.map(i => ({ productId:i.p.id, title:i.p.title_ar, catId:i.p.catId, art:i.p.images[0], price:i.price, qty:i.qty, offerId:i.offerId || null, agreementId:i.agreementId || null })), subtotal:g.subtotal, discount:g.discount || 0, coupon:g.coupon || '', shipping:g.shipping, packaging:g.packaging, insurance:g.insurance, total:g.total,
          commissionRate:rate, commission, sellerNet:round2(net - commission + g.shipping + (g.packaging || 0)), shipToSeller:true, source:'cart', auctionId:null, payment:{ method, status: method === 'cod' ? 'cod_pending' : 'pending', ref:'' },
          status: method === 'cod' ? 'processing' : 'pending_payment', address:{ name, phone, gov, line }, tracking:'', timeline:[{ t:now(), s: method === 'cod' ? 'processing' : 'pending_payment', by:u.id }], createdAt:now(), paidAt:null, deliveredAt:null, dueAt: method === 'cod' ? null : now() + 2 * HOUR };
        d.orders.push(o); ids.push(id);
        if (typeof attachAgreement === 'function') attachAgreement(d, o);
        if (method === 'cod') notifyStore(d, st.id, 'طلب جديد (دفع عند الاستلام) ' + id, '#/seller/orders');
        audit(d, 'order_create', 'order', id, o.total + ' ج.م — ' + PAY_METHODS[method][0]);
      });
      d.carts[u.id] = [];
      return ids;
    });
  }
};
const Payments = {
  /** Simulated gateway callback. In production: server verifies HMAC of gateway webhook; no card data ever touches our DB. */
  callback(orderIds, success){
    const u = requireLogin();
    return tx(d => {
      orderIds.forEach(id => {
        const o = d.orders.find(x => x.id === id && x.buyerId === u.id); if (!o) fail('طلب غير موجود.');
        if (o.status !== 'pending_payment') return;
        if (success){
          o.payment.status = 'paid'; o.payment.ref = 'PG-' + hashStr(id + now()).slice(0, 10).toUpperCase(); o.paidAt = now(); setStatus(o, 'paid');
          ledger(d, 'payment_in', o.storeId, o.id, o.total - (o.depositCredit || 0), 'تحصيل عبر بوابة الدفع (' + PAY_METHODS[o.payment.method][0] + ')' + (o.depositCredit ? ' بعد خصم تأمين ' + o.depositCredit : ''));
          ledger(d, 'commission', o.storeId, o.id, o.commission, 'عمولة المنصة ' + o.commissionRate + '%'); if (o.insurance) ledger(d, 'insurance', o.storeId, o.id, o.insurance, 'رسوم تأمين الشحنة (للمنصة)');
          notifyStore(d, o.storeId, 'طلب مدفوع جديد ' + o.id + ' — جهّز الشحن', '#/seller/orders');
          if (o.source === 'auction'){ const a = d.auctions.find(x => x.id === o.auctionId); if (a) notifyStore(d, a.storeId, 'سدد الفائز قيمة المزاد ' + o.id, '#/seller/orders'); }
          audit(d, 'payment_success', 'order', o.id, o.payment.ref);
        } else { o.payment.lastError = 'رفضت بوابة الدفع العملية'; audit(d, 'payment_failed', 'order', o.id, 'رفض'); }
      });
    });
  }
};
function refundOrder(d, o, newStatus, note){
  if (o.payment.status === 'paid'){ o.payment.status = 'refunded'; ledger(d, 'refund', o.storeId, o.id, -o.total, note); }
  o.items.forEach(i => { const p = d.products.find(x => x.id === i.productId); if (p && o.source !== 'auction'){ p.stock += i.qty; if (p.status === 'sold' && !p.deleted) p.status = 'active'; } });
  setStatus(o, newStatus); notify(d, o.buyerId, 'تم ' + (newStatus === 'returned' ? 'قبول الإرجاع ورد المبلغ' : 'إلغاء الطلب') + ' — ' + o.id, '#/order/' + o.id);
  notifyStore(d, o.storeId, 'تحديث على الطلب ' + o.id + ': ' + ORDER_STATUS[newStatus][0], '#/seller/orders');
}
const BuyerSvc = {
  cancel(orderId){ const u = requireLogin(); return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o) fail('غير موجود.');
    if (!['pending_payment','paid','processing'].includes(o.status)) fail('لا يمكن الإلغاء بعد الشحن. يمكنك طلب إرجاع بعد الاستلام.');
    if (o.source === 'auction') fail('طلبات المزادات لا تُلغى من المشتري. تواصل مع خدمة العملاء.');
    refundOrder(d, o, 'cancelled', 'إلغاء من المشتري'); audit(d, 'order_cancel', 'order', o.id, 'المشتري'); }); },
  requestReturn(orderId, reason){ const u = requireLogin(); if (!reason || reason.length < 5) fail('اكتب سبب الإرجاع.');
    return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o || o.status !== 'delivered') fail('الإرجاع متاح للطلبات المسلّمة فقط.');
      if (now() - o.deliveredAt > d.settings.returnDays * DAY) fail('انتهت مدة الإرجاع (' + d.settings.returnDays + ' يومًا).');
      o.returnReason = reason; setStatus(o, 'return_requested'); notifyStore(d, o.storeId, 'طلب إرجاع على ' + o.id, '#/seller/orders'); audit(d, 'return_request', 'order', o.id, reason); }); },
  openDispute(orderId, reason, text){ const u = requireLogin(); if (!reason) fail('اختر سبب النزاع.');
    return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o) fail('غير موجود.');
      if (['pending_payment','cancelled','unpaid'].includes(o.status)) fail('لا يمكن فتح نزاع على طلب غير مدفوع.');
      if (d.disputes.some(x => x.orderId === o.id && x.status === 'open')) fail('يوجد نزاع مفتوح بالفعل.');
      const t = { id:'TK-' + (++d.seq.ticket), orderId:o.id, userId:u.id, storeId:o.storeId, reason, status:'open', messages:[{ t:now(), by:u.id, text:text || reason }], t:now(), resolution:'', prevStatus:o.status };
      d.disputes.push(t); setStatus(o, 'disputed'); notifyStore(d, o.storeId, 'نزاع جديد ' + t.id + ' على الطلب ' + o.id, '#/seller/orders'); audit(d, 'dispute_open', 'dispute', t.id, reason); return t; }); },
  disputeMessage(id, text){ const u = requireLogin(); if (!text) fail('اكتب الرسالة.'); return tx(d => { const t = d.disputes.find(x => x.id === id); if (!t) fail('غير موجود.');
    const allowed = t.userId === u.id || (u.storeId && u.storeId === t.storeId) || can('disputes.manage'); if (!allowed) fail('غير مسموح.');
    t.messages.push({ t:now(), by:u.id, text }); }); },
  review({ orderId, storeRating, productRating, text }){ const u = requireLogin();
    return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o || o.status !== 'delivered') fail('التقييم متاح بعد التسليم.');
      if (d.reviews.some(r => r.orderId === orderId && r.userId === u.id)) fail('قيّمت هذا الطلب من قبل.');
      if (!(storeRating >= 1 && storeRating <= 5)) fail('اختر تقييمًا من 1 إلى 5.');
      d.reviews.push({ id:uid('rv'), type:'store', targetId:o.storeId, orderId, userId:u.id, rating:+storeRating, text:text || '', t:now(), status:'published' });
      o.items.forEach(i => { if (i.productId && productRating) d.reviews.push({ id:uid('rv'), type:'product', targetId:i.productId, orderId, userId:u.id, rating:+productRating, text:text || '', t:now(), status:'published' }); }); }); },
  verifyBidder(code){ const u = requireLogin(); if (String(code).trim().length !== 6) fail('أدخل رمز التحقق المكوّن من 6 أرقام.');
    return tx(d => { const x = d.users.find(y => y.id === u.id); x.phoneVerified = true; x.idVerified = true; x.bidderVerified = true; audit(d, 'bidder_verify', 'user', u.id, 'توثيق الهاتف والهوية (محاكاة)'); }); },
  becomeSeller(data){ const u = requireLogin(); if (u.storeId) fail('لديك متجر بالفعل.');
    if (!data.name_ar || data.name_ar.length < 3 || !data.gov || !data.address) fail('أكمل بيانات المتجر.');
    if (!data.accept) fail('يجب الموافقة على شروط التجار وسياسة المنتجات المحظورة.');
    return tx(d => { const st = { id:uid('s'), ownerId:u.id, name_ar:data.name_ar, name_en:data.name_en || '', desc_ar:data.desc_ar || '', desc_en:'', gov:data.gov, address:data.address, phone:u.phone, email:u.email, color:'#B8924A', plan:data.plan || 'basic', planCycle:'monthly', planExpires:now() + 30 * DAY, kyc:'pending', kycDocs:data.docs || [], status:'active', featured:false, employees:[], createdAt:now(), returnPolicy:'', shipping:'' };
      d.stores.push(st); const x = d.users.find(y => y.id === u.id); x.storeId = st.id; if (!x.roles.includes('seller_owner')) x.roles.push('seller_owner');
      const pl = d.settings.plans.find(p => p.id === st.plan); ledger(d, 'subscription', st.id, null, pl.priceMonthly, 'اشتراك ' + pl.name_ar + ' شهري');
      audit(d, 'store_create', 'store', st.id, st.name_ar); return st; }); },
  markNotifsRead(){ const u = me(); if (!u) return; tx(d => d.notifs.forEach(n => { if (n.userId === u.id) n.read = true; })); }
};

/* ---------- auction engine ---------- */
function appendBid(d, a, userId, amount, t){
  const prev = d.bids.filter(b => b.auctionId === a.id).sort((x, y) => x.seq - y.seq).pop();
  const seq = prev ? prev.seq + 1 : 1; const prevHash = prev ? prev.hash : '0'.repeat(16);
  const body = [a.id, seq, userId, amount, t, prevHash].join('|');
  const b = { id:uid('b'), auctionId:a.id, seq, userId, amount, t, prevHash, hash:hashStr(body) };
  d.bids.push(b); a.currentPrice = amount; a.leaderId = userId; a.bidCount++;
  return b;
}
const Auctions = {
  bidsOf(aid){ return db.bids.filter(b => b.auctionId === aid).sort((a, b) => b.seq - a.seq); },
  minNext(a){ return a.bidCount ? a.currentPrice + incOf(a) : a.startPrice; },
  canBuyNow(a){ return a.status === 'live' && a.buyNow > 0 && (a.bidCount === 0 || (a.reserve && a.currentPrice < a.reserve)) && a.currentPrice < a.buyNow; },
  relatedToSeller(d, a, u){ const st = d.stores.find(s => s.id === a.storeId); return u.storeId === a.storeId || st.ownerId === u.id || (st.employees || []).includes(u.id); },
  register(aid){
    const u = requireLogin(); if (!can('bid')) fail('هذا الحساب لا يملك صلاحية المزايدة.');
    return tx(d => { const a = d.auctions.find(x => x.id === aid); if (!a) fail('المزاد غير موجود.');
      if (!['live','scheduled'].includes(a.status)) fail('المزاد غير متاح للتسجيل.');
      const x = d.users.find(y => y.id === u.id);
      if (d.settings.requireBidderVerification && !x.bidderVerified) fail('يجب توثيق حسابك (الهاتف والهوية) قبل المشاركة في المزادات.');
      if (x.biddingBanned) fail('تم إيقاف المزايدة على حسابك بسبب عدم السداد المتكرر.');
      if (this.relatedToSeller(d, a, x)) fail('لا يمكن للتاجر أو موظفيه المزايدة على مزادات متجرهم.');
      if (!a.participants.includes(u.id)) a.participants.push(u.id);
      audit(d, 'auction_register', 'auction', a.id, x.name); });
  },
  /** Server-authoritative bid. Price & time validated against the store clock inside an atomic tx; bid log is append-only + hash-chained. */
  placeBid(aid, amountRaw){
    const u = requireLogin();
    const amount = Math.round(+amountRaw);
    if (!Number.isFinite(amount) || amount <= 0) fail('أدخل مبلغًا صحيحًا.');
    return tx(d => {
      const a = d.auctions.find(x => x.id === aid); if (!a) fail('المزاد غير موجود.');
      const t = now();
      if (a.status !== 'live' || t < a.startAt) fail('المزاد غير مفتوح للمزايدة الآن.');
      if (t >= a.endAt) fail('انتهى وقت المزاد.');
      const x = d.users.find(y => y.id === u.id);
      if (!a.participants.includes(u.id)) fail('سجّل في المزاد أولًا.');
      if (x.biddingBanned) fail('المزايدة موقوفة على حسابك.');
      if (this.relatedToSeller(d, a, x)) fail('غير مسموح للتاجر بالمزايدة على مزاده.');
      if (a.leaderId === u.id) fail('أنت صاحب أعلى مزايدة حاليًا.');
      const min = a.bidCount ? a.currentPrice + incOf(a) : a.startPrice;
      if (amount < min) fail('أقل مزايدة مقبولة الآن ' + min.toLocaleString() + ' ج.م. (قد تكون هناك مزايدة أحدث).');
      if (a.bidCount && (amount - a.currentPrice) % incOf(a) !== 0) fail('المزايدة يجب أن تكون بمضاعفات الحد الأدنى للزيادة (' + incOf(a) + ').');
      const recent = d.bids.filter(b => b.userId === u.id && t - b.t < MIN).length;
      if (recent >= d.settings.maxBidsPerMinute) fail('تجاوزت الحد المسموح من المزايدات في الدقيقة. انتظر قليلًا.');
      if (a.buyNow && amount >= a.buyNow) fail('المبلغ يساوي أو يتجاوز سعر الشراء الفوري؛ استخدم زر الشراء الفوري إن كان متاحًا.');
      const prevLeader = a.leaderId;
      const b = appendBid(d, a, u.id, amount, t);
      let extended = false;
      if (typeof resolveProxies === 'function') resolveProxies(d, a, prevLeader);
      if (a.endAt - t < d.settings.antiSnipeSeconds * 1000){ a.endAt = t + d.settings.antiSnipeExtendSeconds * 1000; a.extensions++; extended = true; }
      if (prevLeader && prevLeader !== u.id && a.leaderId !== prevLeader) notify(d, prevLeader, 'تم تجاوز مزايدتك في «' + productTitle(d, a) + '». السعر الحالي ' + amount + ' ج.م', '#/a/' + a.id);
      // anti-fraud signals
      const st = d.stores.find(s => s.id === a.storeId); const owner = d.users.find(y => y.id === st.ownerId);
      if (t - x.createdAt < d.settings.newAccountHours * HOUR && amount >= d.settings.highBidNewAccountAmount) addReport(d, 'auction', a.id, 'حساب جديد (' + x.name + ') بمزايدة مرتفعة ' + amount);
      if (owner && owner.phone === x.phone) addReport(d, 'auction', a.id, 'المزايد ' + x.name + ' يشترك في رقم الهاتف مع صاحب المتجر — احتمال مزايدة وهمية');
      const otherBidders = [...new Set(d.bids.filter(y => y.auctionId === a.id && y.userId !== u.id).map(y => y.userId))];
      otherBidders.forEach(o => { const ou = d.users.find(y => y.id === o); if (ou && ou.phone === x.phone) addReport(d, 'auction', a.id, 'مزايدان بنفس رقم الهاتف (' + x.name + ' / ' + ou.name + ') — احتمال تواطؤ'); });
      const sellerAuctions = d.auctions.filter(y => y.storeId === a.storeId).map(y => y.id);
      const myOnSeller = [...new Set(d.bids.filter(y => y.userId === u.id && sellerAuctions.includes(y.auctionId)).map(y => y.auctionId))];
      const wins = d.auctions.filter(y => y.storeId === a.storeId && y.winnerId === u.id).length;
      if (myOnSeller.length >= 4 && wins === 0) addReport(d, 'user', u.id, 'نمط مزايدة متكرر على مزادات نفس التاجر دون فوز — اشتباه مزايدة لرفع السعر');
      audit(d, 'bid', 'auction', a.id, x.name + ' — ' + amount + (extended ? ' (تمديد تلقائي)' : ''));
      return { bid:b, extended, outbid: a.leaderId !== u.id, price: a.currentPrice };
    });
  },
  buyNow(aid){
    const u = requireLogin();
    return tx(d => { const a = d.auctions.find(x => x.id === aid); if (!a) fail('غير موجود.');
      if (!this.canBuyNow(a)) fail('الشراء الفوري غير متاح الآن.');
      if (!a.participants.includes(u.id)) fail('سجّل في المزاد أولًا.');
      const x = d.users.find(y => y.id === u.id); if (this.relatedToSeller(d, a, x)) fail('غير مسموح.');
      appendBid(d, a, u.id, a.buyNow, now()); (d.proxies || []).forEach(x => { if (x.auctionId === a.id) x.active = false; });
      a.endAt = now(); closeAuctionIn(d, a, 'buy_now');
      audit(d, 'buy_now', 'auction', a.id, x.name + ' — ' + a.buyNow);
      return a.orderId; });
  },
  cancel(aid, reason){
    const u = requireLogin(); if (!reason || reason.length < 5) fail('اكتب سبب الإلغاء.');
    return tx(d => { const a = d.auctions.find(x => x.id === aid); if (!a) fail('غير موجود.');
      const isMgr = can('auctions.manage'); const isOwnerSeller = can('seller.auctions') && u.storeId === a.storeId;
      if (!isMgr && !isOwnerSeller) fail('ليست لديك صلاحية.');
      if (!isMgr && a.bidCount > 0) fail('لا يمكن للتاجر إلغاء مزاد عليه مزايدات. تواصل مع إدارة المزادات.');
      if (!['live','scheduled'].includes(a.status)) fail('لا يمكن إلغاء مزاد منتهٍ.');
      a.status = 'cancelled'; a.cancelReason = reason; a.endAt = Math.min(a.endAt, now());
      const p = d.products.find(x => x.id === a.productId); if (p && !p.deleted) p.status = 'active';
      a.participants.forEach(pu => notify(d, pu, 'تم إلغاء مزاد «' + productTitle(d, a) + '»: ' + reason, '#/a/' + a.id));
      audit(d, 'auction_cancel', 'auction', a.id, reason); });
  },
  verifyChain(aid){
    const list = db.bids.filter(b => b.auctionId === aid).sort((a, b) => a.seq - b.seq); let prev = '0'.repeat(16);
    for (const b of list){ const h = hashStr([b.auctionId, b.seq, b.userId, b.amount, b.t, prev].join('|')); if (b.prevHash !== prev || h !== b.hash) return { ok:false, at:b.seq }; prev = b.hash; }
    return { ok:true, count:list.length };
  },
  /** Background service tick: start scheduled, close ended, handle non-payment. Safe to run in several tabs (state re-checked inside tx). */
  tick(){
    const t = now();
    const due = db.auctions.some(a => (a.status === 'scheduled' && a.startAt <= t) || (a.status === 'live' && a.endAt <= t)) ||
      db.orders.some(o => o.source === 'auction' && o.status === 'pending_payment' && o.dueAt && o.dueAt <= t);
    if (!due) return false;
    try {
      tx(d => {
        d.auctions.forEach(a => {
          if (a.status === 'scheduled' && a.startAt <= t){ a.status = 'live'; a.participants.forEach(p => notify(d, p, 'بدأ مزاد «' + productTitle(d, a) + '»', '#/a/' + a.id)); }
          if (a.status === 'live' && a.endAt <= t) closeAuctionIn(d, a, 'timer');
        });
        d.orders.filter(o => o.source === 'auction' && o.status === 'pending_payment' && o.dueAt && o.dueAt <= t).forEach(o => handleNonPayment(d, o));
      });
    } catch(e){ /* another tab holds the lock; retry next tick */ }
    return true;
  }
};
function productTitle(d, a){ const p = d.products.find(x => x.id === a.productId); return p ? p.title_ar : a.id; }
function closeAuctionIn(d, a, how){
  const p = d.products.find(x => x.id === a.productId);
  if (a.bidCount === 0){ a.status = 'no_bids'; if (p && !p.deleted) p.status = 'active'; notifyStore(d, a.storeId, 'انتهى مزاد «' + productTitle(d, a) + '» بدون مزايدات', '#/seller/auctions'); return; }
  if (a.reserve && a.currentPrice < a.reserve){ a.status = 'reserve_not_met'; if (p && !p.deleted) p.status = 'active'; notifyStore(d, a.storeId, 'انتهى مزاد «' + productTitle(d, a) + '» دون بلوغ السعر الاحتياطي', '#/seller/auctions'); notify(d, a.leaderId, 'انتهى المزاد دون بلوغ السعر الاحتياطي للتاجر.', '#/a/' + a.id); return; }
  a.status = 'ended'; a.winnerId = a.leaderId; if (p) p.status = 'sold';
  a.orderId = createAuctionOrder(d, a, a.leaderId, a.currentPrice);
  notify(d, a.winnerId, 'مبروك! فزت بمزاد «' + productTitle(d, a) + '» بسعر ' + a.currentPrice + ' ج.م. ادفع خلال ' + d.settings.auctionPaymentHours + ' ساعة.', '#/pay/' + a.orderId);
  a.participants.filter(x => x !== a.winnerId).forEach(x => notify(d, x, 'انتهى مزاد «' + productTitle(d, a) + '». شكرًا لمشاركتك.', '#/a/' + a.id));
  notifyStore(d, a.storeId, 'انتهى مزاد «' + productTitle(d, a) + '» بسعر ' + a.currentPrice + ' — بانتظار سداد الفائز', '#/seller/auctions');
  d.audit.push({ id:uid('au'), t:now(), userId:'system', action:'auction_close', entity:'auction', entityId:a.id, details:'الفائز ' + a.winnerId + ' — ' + a.currentPrice + ' (' + how + ')' });
}
function createAuctionOrder(d, a, buyerId, price){
  const st = d.stores.find(s => s.id === a.storeId); const bu = d.users.find(u => u.id === buyerId); const p = d.products.find(x => x.id === a.productId);
  const rate = effectiveCommissionIn(d, st, 'auction'); const ship = bu.gov === st.gov ? d.settings.shippingSameGov : d.settings.shippingOtherGov;
  const id = 'AM-' + (++d.seq.order); const commission = round2(price * rate / 100);
  d.orders.push({ id, buyerId, storeId:st.id, items:[{ productId:p.id, title:p.title_ar, catId:p.catId, art:p.images[0], price, qty:1 }], subtotal:price, shipping:ship, total:price + ship, commissionRate:rate, commission, sellerNet:round2(price - commission + ship), shipToSeller:true,
    source:'auction', auctionId:a.id, payment:{ method:'card', status:'pending', ref:'' }, status:'pending_payment', address:{ name:bu.name, phone:bu.phone, gov:bu.gov, line:'' }, tracking:'', timeline:[{ t:now(), s:'pending_payment', by:'system' }], createdAt:now(), paidAt:null, deliveredAt:null, dueAt:now() + d.settings.auctionPaymentHours * HOUR });
  return id;
}
function effectiveCommissionIn(d, store, source){ const base = source === 'auction' ? d.settings.commissionAuction : d.settings.commissionDirect; const pl = d.settings.plans.find(p => p.id === store.plan) || {}; return Math.max(0, round2(base - (pl.commissionDiscount || 0))); }
function handleNonPayment(d, o){
  setStatus(o, 'unpaid', 'system'); o.payment.status = 'void';
  const u = d.users.find(x => x.id === o.buyerId); u.strikes = (u.strikes || 0) + 1;
  if (u.strikes >= d.settings.strikesToBan){ u.biddingBanned = true; addReport(d, 'user', u.id, 'إيقاف المزايدة تلقائيًا: ' + u.strikes + ' مرات عدم سداد'); }
  notify(d, u.id, 'لم يتم سداد قيمة المزاد في الطلب ' + o.id + ' خلال المهلة. سُجلت مخالفة على حسابك.', '#/order/' + o.id);
  const a = d.auctions.find(x => x.id === o.auctionId); if (!a) return;
  // second chance offer to next highest distinct bidder meeting reserve
  const tried = a.triedWinners = (a.triedWinners || []).concat(o.buyerId);
  const next = d.bids.filter(b => b.auctionId === a.id && !tried.includes(b.userId) && (!a.reserve || b.amount >= a.reserve)).sort((x, y) => y.amount - x.amount)[0];
  if (next){ a.winnerId = next.userId; a.orderId = createAuctionOrder(d, a, next.userId, next.amount); notify(d, next.userId, 'فرصة ثانية: أصبحت الفائز بمزاد «' + productTitle(d, a) + '» بمزايدتك ' + next.amount + ' ج.م بعد عدم سداد الفائز الأول.', '#/pay/' + a.orderId); notifyStore(d, a.storeId, 'عرض الفرصة الثانية للمزايد التالي في «' + productTitle(d, a) + '»', '#/seller/auctions'); }
  else { a.winnerId = null; a.status = 'reserve_not_met'; const p = d.products.find(x => x.id === a.productId); if (p && !p.deleted) p.status = 'active'; notifyStore(d, a.storeId, 'لم يسدد الفائز ولا يوجد مزايد بديل في «' + productTitle(d, a) + '». أعيدت القطعة للعرض.', '#/seller/auctions'); }
  d.audit.push({ id:uid('au'), t:now(), userId:'system', action:'auction_nonpayment', entity:'order', entityId:o.id, details:'مخالفة رقم ' + u.strikes + ' على ' + u.name });
}

/* ---------- admin services ---------- */
const AdminSvc = {
  moderate(pid, action, note = ''){
    requirePerm('products.moderate');
    return tx(d => { const p = d.products.find(x => x.id === pid); if (!p) fail('غير موجود.');
      if (action === 'approve'){ if (p.legalFlags.some(f => /قانون|محظورة|عالي المخاطر/.test(f)) && !can('legal.review')) fail('تتطلب صلاحية المراجعة القانونية.'); p.status = 'active'; p.reviewNote = note; p.reviewedBy = me().id; p.reviewedAt = now(); notifyStore(d, p.storeId, 'تم اعتماد «' + p.title_ar + '» ونشره', '#/seller/products'); }
      else if (action === 'reject'){ if (!note) fail('اكتب سبب الرفض.'); p.status = 'rejected'; p.reviewNote = note; notifyStore(d, p.storeId, 'تم رفض «' + p.title_ar + '»: ' + note, '#/seller/products'); }
      else if (action === 'docs'){ if (!note) fail('حدد المستندات المطلوبة.'); p.status = 'needs_docs'; p.reviewNote = note; notifyStore(d, p.storeId, 'مطلوب مستندات لـ «' + p.title_ar + '»: ' + note, '#/seller/products'); }
      else if (action === 'suspend'){ if (!note) fail('اكتب سبب التعليق.'); if (p.status === 'in_auction') fail('ألغِ المزاد أولًا من إدارة المزادات.'); p.status = 'suspended'; p.reviewNote = note; notifyStore(d, p.storeId, 'تم تعليق «' + p.title_ar + '»: ' + note, '#/seller/products'); }
      else if (action === 'expert'){ requirePerm('legal.review'); p.authStatus = 'expert'; p.reviewNote = note || 'تم إرفاق رأي خبير موثق'; }
      else fail('إجراء غير معروف.');
      audit(d, 'moderate_' + action, 'product', pid, note || p.title_ar); });
  },
  kyc(storeId, decision, note = ''){
    requirePerm('sellers.manage');
    return tx(d => { const s = d.stores.find(x => x.id === storeId); if (!s) fail('غير موجود.'); if (decision === 'rejected' && !note) fail('اكتب السبب.');
      s.kyc = decision; s.kycNote = note; const o = d.users.find(u => u.id === s.ownerId); if (o && decision === 'verified') o.idVerified = true;
      notify(d, s.ownerId, decision === 'verified' ? 'تم توثيق متجرك «' + s.name_ar + '»' : 'تم رفض توثيق المتجر: ' + note, '#/seller/store');
      audit(d, 'kyc_' + decision, 'store', storeId, note || s.name_ar); });
  },
  storeStatus(storeId, status, note){
    requirePerm('sellers.manage'); if (status === 'suspended' && !note) fail('اكتب سبب الإيقاف.');
    return tx(d => { const s = d.stores.find(x => x.id === storeId); s.status = status; s.statusNote = note || ''; notify(d, s.ownerId, status === 'active' ? 'تم تفعيل متجرك' : 'تم إيقاف متجرك: ' + note); audit(d, 'store_' + status, 'store', storeId, note || ''); });
  },
  featureStore(storeId, on){ requirePerm('sellers.manage'); return tx(d => { const s = d.stores.find(x => x.id === storeId); s.featured = on; audit(d, 'store_feature', 'store', storeId, String(on)); }); },
  resolveDispute(id, outcome, note){
    requirePerm('disputes.manage'); if (!note) fail('اكتب قرار الحل.');
    return tx(d => { const t = d.disputes.find(x => x.id === id); if (!t || t.status !== 'open') fail('النزاع غير مفتوح.');
      const o = d.orders.find(x => x.id === t.orderId);
      if (outcome === 'buyer'){ refundOrder(d, o, 'returned', 'قرار نزاع لصالح المشتري ' + t.id); t.status = 'resolved_buyer'; }
      else { setStatus(o, t.prevStatus && t.prevStatus !== 'disputed' ? t.prevStatus : 'delivered'); if (!o.deliveredAt) o.deliveredAt = now(); t.status = 'resolved_seller'; }
      t.resolution = note; t.messages.push({ t:now(), by:me().id, text:'قرار الإدارة: ' + note });
      notify(d, t.userId, 'تم حل النزاع ' + t.id + ': ' + note, '#/order/' + o.id); notifyStore(d, t.storeId, 'تم حل النزاع ' + t.id + ': ' + note);
      audit(d, 'dispute_' + t.status, 'dispute', id, note); });
  },
  payout(id, action, ref){
    requirePerm('finance.payouts');
    return tx(d => { const p = d.payouts.find(x => x.id === id); if (!p) fail('غير موجود.');
      if (action === 'approve' && p.status === 'requested') p.status = 'approved';
      else if (action === 'pay' && p.status === 'approved'){ if (!ref) fail('أدخل رقم مرجع التحويل البنكي.'); p.status = 'paid'; p.ref = ref; p.by = me().id; p.paidAt = now(); ledger(d, 'payout', p.storeId, null, -p.amount, 'تسوية مستحقات ' + p.id + ' — ' + ref); notifyStore(d, p.storeId, 'تم تحويل التسوية ' + p.id + ' بمبلغ ' + p.amount + ' ج.م', '#/seller/finance'); }
      else if (action === 'reject' && ['requested','approved'].includes(p.status)){ if (!ref) fail('اكتب السبب.'); p.status = 'rejected'; p.ref = ref; notifyStore(d, p.storeId, 'تم رفض طلب التسوية ' + p.id + ': ' + ref); }
      else fail('إجراء غير متاح.');
      audit(d, 'payout_' + action, 'payout', id, p.amount + ' ' + (ref || '')); });
  },
  saveSettings(patch){
    requirePerm('settings.edit');
    return tx(d => { const changes = [];
      Object.entries(patch).forEach(([k, v]) => { if (k === 'plans') return; const old = d.settings[k]; const nv = typeof old === 'number' ? +v : (typeof old === 'boolean' ? !!v : v);
        if (typeof old === 'number' && (!Number.isFinite(nv) || nv < 0)) fail('قيمة غير صالحة: ' + k);
        if (old !== nv){ changes.push(k + ': ' + old + ' → ' + nv); d.settings[k] = nv; } });
      if (patch.plans) patch.plans.forEach(np => { const p = d.settings.plans.find(x => x.id === np.id); Object.entries(np).forEach(([k, v]) => { if (k === 'id' || k === 'name_ar') return; const nv = typeof p[k] === 'boolean' ? !!v : +v; if (!Number.isFinite(+nv) || nv < 0) fail('قيمة باقة غير صالحة'); if (p[k] !== nv){ changes.push(p.id + '.' + k + ': ' + p[k] + ' → ' + nv); p[k] = nv; } }); });
      if (d.settings.commissionDirect > 50 || d.settings.commissionAuction > 50) fail('العمولة لا تتجاوز 50%.');
      if (changes.length) audit(d, 'settings_update', 'settings', '-', changes.join(' | '));
      return changes.length; });
  },
  saveCategory(c){
    requirePerm('categories.edit'); if (!c.name_ar) fail('الاسم العربي مطلوب.');
    return tx(d => { let x = c.id ? d.categories.find(y => y.id === c.id) : null;
      if (c.parentId && c.parentId === c.id) fail('لا يمكن أن يكون التصنيف أبًا لنفسه.');
      if (!x){ x = { id:uid('c'), order:d.categories.length + 1, icon:'vase' }; d.categories.push(x); }
      Object.assign(x, { name_ar:c.name_ar, name_en:c.name_en || '', parentId:c.parentId || null, risk:c.risk || 'normal', active:!!c.active, icon:c.icon || x.icon });
      audit(d, 'category_save', 'category', x.id, x.name_ar + ' — ' + x.risk); });
  },
  userAction(userId, action, val){
    requirePerm('users.manage');
    return tx(d => { const u = d.users.find(x => x.id === userId); if (!u) fail('غير موجود.'); if (u.id === me().id && action !== 'verify') fail('لا يمكنك تعديل حسابك من هنا.');
      if (action === 'suspend') u.status = 'suspended'; else if (action === 'activate'){ u.status = 'active'; } else if (action === 'unban_bid'){ u.biddingBanned = false; u.strikes = 0; } else if (action === 'verify'){ u.bidderVerified = true; u.idVerified = true; u.phoneVerified = true; }
      else if (action === 'roles'){ requirePerm('roles.edit'); if (!val.length) fail('اختر دورًا واحدًا على الأقل.'); u.roles = val; }
      else fail('إجراء غير معروف.');
      audit(d, 'user_' + action, 'user', userId, Array.isArray(val) ? val.join(',') : (val || '')); });
  },
  saveRole(roleId, perms){ requirePerm('roles.edit'); return tx(d => { const r = d.roles.find(x => x.id === roleId); if (!r) fail('غير موجود.'); if (roleId === 'super_admin' && !perms.includes('roles.edit')) fail('لا يمكن إزالة إدارة الصلاحيات من المدير العام.'); const old = r.perms.join(','); r.perms = perms; audit(d, 'role_update', 'role', roleId, old + ' → ' + perms.join(',')); }); },
  report(id, action, note){
    requirePerm('reports.view');
    return tx(d => { const r = d.reports.find(x => x.id === id); if (!r) fail('غير موجود.');
      if (action === 'dismiss'){ r.status = 'dismissed'; }
      else if (action === 'suspend_user'){ const uidv = r.kind === 'user' ? r.targetId : (d.auctions.find(a => a.id === r.targetId) || {}).leaderId; const u = d.users.find(x => x.id === uidv); if (u){ u.biddingBanned = true; } r.status = 'actioned'; }
      else if (action === 'confirm'){ r.status = 'actioned'; }
      r.note = note || ''; r.by2 = me().id; audit(d, 'report_' + action, 'report', id, r.reason); });
  }
};

/* ---------- analytics ---------- */
const Analytics = {
  filterOrders({ from, to, storeId, catId } = {}){
    return db.orders.filter(o => (!from || o.createdAt >= from) && (!to || o.createdAt <= to) && (!storeId || o.storeId === storeId) && (!catId || o.items.some(i => i.catId === catId || (getCat(i.catId) || {}).parentId === catId)));
  },
  kpis(f){
    const os = this.filterOrders(f); const paid = os.filter(o => ['paid','refunded'].includes(o.payment.status) || o.payment.status === 'paid');
    const realized = os.filter(o => o.payment.status === 'paid');
    const inRange = l => l.filter(x => (!f.from || x.t >= f.from) && (!f.to || x.t <= f.to) && (!f.storeId || x.storeId === f.storeId));
    const subs = sum(inRange(db.ledger.filter(l => l.type === 'subscription')), l => l.amount);
    const feat = sum(inRange(db.ledger.filter(l => l.type === 'featured')), l => l.amount);
    const commDirect = sum(realized.filter(o => o.source === 'cart'), o => o.commission);
    const commAuction = sum(realized.filter(o => o.source === 'auction'), o => o.commission);
    const today0 = new Date(); today0.setHours(0, 0, 0, 0);
    return {
      gmv: sum(realized, o => o.total), orders: os.length, paidOrders: paid.length, commDirect, commAuction, subs, feat, revenue: commDirect + commAuction + subs + feat,
      aov: realized.length ? sum(realized, o => o.total) / realized.length : 0,
      sellers: db.stores.length, sellersVerified: db.stores.filter(s => s.kyc === 'verified').length, buyers: db.users.filter(u => u.roles.includes('buyer') && !u.storeId).length,
      activeProducts: db.products.filter(isPublic).length, todayOrders: db.orders.filter(o => o.createdAt >= today0.getTime()).length,
      liveAuctions: db.auctions.filter(a => a.status === 'live').length, endedAuctions: db.auctions.filter(a => ['ended','no_bids','reserve_not_met'].includes(a.status)).length,
      late: db.orders.filter(o => ['paid','processing'].includes(o.status) && now() - (o.paidAt || o.createdAt) > 3 * DAY).length,
      returns: os.filter(o => ['return_requested','returned'].includes(o.status)).length, complaints: db.disputes.filter(x => x.status === 'open').length,
      suspicious: db.reports.filter(r => r.status === 'open').length, pendingReview: db.products.filter(p => ['pending_review'].includes(p.status) && !p.deleted).length,
      pendingKyc: db.stores.filter(s => s.kyc === 'pending').length, pendingPayouts: db.payouts.filter(p => ['requested','approved'].includes(p.status)).length
    };
  },
  daily(f, days = 30){
    const end = f.to || now(); const start = f.from || end - days * DAY; const n = Math.max(1, Math.min(120, Math.ceil((end - start) / DAY)));
    const buckets = Array.from({ length:n }, (_, i) => ({ t:start + i * DAY, gmv:0, orders:0 }));
    this.filterOrders({ ...f, from:start, to:end }).filter(o => o.payment.status === 'paid').forEach(o => { const i = Math.min(n - 1, Math.floor((o.createdAt - start) / DAY)); if (i >= 0){ buckets[i].gmv += o.total; buckets[i].orders++; } });
    return buckets;
  },
  groupBy(f, keyFn){ const m = {}; this.filterOrders(f).filter(o => o.payment.status === 'paid').forEach(o => { const k = keyFn(o); (m[k] = m[k] || { k, gmv:0, orders:0, commission:0 }); m[k].gmv += o.total; m[k].orders++; m[k].commission += o.commission; }); return Object.values(m).sort((a, b) => b.gmv - a.gmv); }
};

/* ---------- ANTIKAT AI (local simulation; production calls server-side models) ---------- */
const CAT_KEYWORDS = {
  c1:['كرسي','فوتيه','كنبه','صالون','اريكه','ترابيزه','طاوله','بوفيه','دولاب','نيش','سرير','كومود','خزانه','انتريه','مكتب'], c2:['تمثال','فانوس','نحاس','برونز','صينيه نحاس','مبخره'],
  c3:['بورسلين','صيني','خزف','فازه','طقم شاي','طقم قهوه','فنجان','ليموج','سيفر','روزنتال'], c4:['ساعه','بندول','جيب','منبه'], c5:['لوحه','زيت','توال','مائيه','رسم','طبعه حجريه','تابلوه'],
  c6:['فضه','فضيات','دمغه','شمعدان','صينيه فضه','ابريق'], c7:['عمله','عملات','قرش','مليم','جنيه ذهب','طابع','طوابع'], c8:['كتاب','مخطوط','طبعه','مجلد','بولاق','مجله'],
  c9:['جرامافون','راديو','كاميرا','اسطوانه','الاه كاتبه','تليفون قديم','نادر'], c10:['نجفه','مرايه','مراه','ابليك','اباجوره','ديكور','كريستال'], c11:['مشربيه','صدف','ارابيسك','تراثي','خرط','نحاس مكفت'], c12:['خاتم','قلم','ولاعه','بروش','سبحه','عقيق','نظاره']
};
const AI = {
  suggestCategory(text){
    const n = normAr(text); const scores = Object.entries(CAT_KEYWORDS).map(([c, kws]) => [c, sum(kws, k => n.includes(normAr(k)) ? k.length : 0)]).sort((a, b) => b[1] - a[1]);
    if (!scores[0][1]) return null;
    const root = scores[0][0]; const sub = db.categories.filter(c => c.parentId === root).find(c => tokens(c.name_ar).some(w => n.includes(w.replace(/^ال/,'').slice(0, 4))));
    return { catId: sub ? sub.id : root, confidence: Math.min(0.95, 0.5 + scores[0][1] / 20) };
  },
  describe(f){
    const cat = getCat(f.catId); const cond = CONDITIONS[f.condition] ? CONDITIONS[f.condition][0] : '';
    const parts = [];
    parts.push(`${f.title_ar || 'قطعة'}${cat ? ' من فئة ' + cat.name_ar : ''}.`);
    if (f.material) parts.push(`مصنوعة من ${f.material}${f.origin ? '، وبلد المنشأ وفق المستندات المتاحة: ' + f.origin : ''}.`);
    if (cond) parts.push(`الحالة العامة: ${cond}${f.condition === 'restoration' ? '، وتحتاج إلى أعمال ترميم موضّحة في الصور' : ''}.`);
    if (f.dims || f.weight) parts.push(`المقاسات: ${f.dims || '—'}، الوزن التقريبي: ${f.weight || '—'}.`);
    if (f.age) parts.push(`العمر التقريبي حسب تقدير التاجر: ${f.age}.`);
    if (f.provenance) parts.push(`المصدر: ${f.provenance}.`);
    parts.push('الصور حقيقية للقطعة المعروضة، ويمكن طلب صور إضافية أو معاينة القطعة لدى المتجر قبل الشراء.');
    parts.push('تنبيه: الوصف مبني على بيانات التاجر، ولا يُعد شهادة أصالة أو تقدير عمر من المنصة.');
    return parts.join(' ');
  },
  priceGuide(catId, condition){
    const root = rootCat(catId); const ids = db.categories.filter(c => c.id === (root && root.id) || c.parentId === (root && root.id)).map(c => c.id);
    const sold = db.orders.filter(o => o.payment.status === 'paid').flatMap(o => o.items).filter(i => ids.includes(i.catId)).map(i => i.price);
    const listed = db.products.filter(p => ids.includes(p.catId) && p.price > 0 && (!condition || p.condition === condition)).map(p => p.price);
    const all = sold.concat(listed).sort((a, b) => a - b); if (all.length < 3) return null;
    const q = p => all[Math.min(all.length - 1, Math.floor(p * (all.length - 1)))];
    return { low:q(0.25), median:q(0.5), high:q(0.75), n:all.length, soldN:sold.length };
  },
  hamming(a, b){ let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++; return d; },
  aHash(dataUrl){ return new Promise(res => { const img = new Image(); img.onload = () => { try { const c = document.createElement('canvas'); c.width = 8; c.height = 8; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 8, 8); const px = x.getImageData(0, 0, 8, 8).data; const g = []; for (let i = 0; i < px.length; i += 4) g.push((px[i] + px[i + 1] + px[i + 2]) / 3); const avg = sum(g) / g.length; const bits = g.map(v => v > avg ? '1' : '0').join(''); let col = [0, 0, 0]; for (let i = 0; i < px.length; i += 4){ col[0] += px[i]; col[1] += px[i + 1]; col[2] += px[i + 2]; } res({ hash:bits, color:col.map(v => Math.round(v / 64)) }); } catch(e){ res(null); } }; img.onerror = () => res(null); img.src = dataUrl; }); },
  duplicates(){
    const ps = db.products.filter(p => !p.deleted); const out = [];
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++){
      const s = jaccard(ps[i].title_ar, ps[j].title_ar); const h = ps[i].aHash && ps[j].aHash ? this.hamming(ps[i].aHash, ps[j].aHash) : 99;
      if (s >= 0.6 || h <= 5) out.push({ a:ps[i], b:ps[j], sim:s, hd:h });
    }
    return out.sort((x, y) => y.sim - x.sim);
  },
  trends(){
    const cats = db.categories.filter(c => !c.parentId);
    return cats.map(c => { const ids = db.categories.filter(x => x.id === c.id || x.parentId === c.id).map(x => x.id);
      const ps = db.products.filter(p => ids.includes(p.catId) && !p.deleted);
      const views = sum(ps, p => p.views); const favs = sum(Object.values(db.favs), f => f.filter(pid => ps.some(p => p.id === pid)).length);
      const bids = db.bids.filter(b => { const a = getAuction(b.auctionId); return a && ps.some(p => p.id === a.productId); }).length;
      const recent = db.orders.filter(o => o.payment.status === 'paid' && now() - o.createdAt < 30 * DAY && o.items.some(i => ids.includes(i.catId))).length;
      const prev = db.orders.filter(o => o.payment.status === 'paid' && now() - o.createdAt >= 30 * DAY && now() - o.createdAt < 60 * DAY && o.items.some(i => ids.includes(i.catId))).length;
      const score = views / 50 + favs * 3 + bids * 2 + recent * 5;
      return { cat:c, views, favs, bids, recent, prev, growth: prev ? Math.round((recent - prev) / prev * 100) : (recent ? 100 : 0), score };
    }).sort((a, b) => b.score - a.score);
  },
  sellerReport(storeId){
    const os = db.orders.filter(o => o.storeId === storeId); const r = storeRating(storeId); const paid = os.filter(o => o.payment.status === 'paid');
    const shipTimes = os.filter(o => o.timeline.some(t => t.s === 'shipped') && o.paidAt).map(o => (o.timeline.find(t => t.s === 'shipped').t - o.paidAt) / DAY);
    const issues = os.filter(o => ['returned','disputed','return_requested'].includes(o.status)).length;
    const tips = [];
    if (r.avg && r.avg < 4.3) tips.push('متوسط التقييم أقل من 4.3 — راجع دقة الوصف والتغليف.');
    if (os.length && issues / os.length > 0.08) tips.push('نسبة المرتجعات والنزاعات مرتفعة (' + Math.round(issues / os.length * 100) + '%) — أضف صورًا للعيوب بوضوح.');
    const prods = db.products.filter(p => p.storeId === storeId && !p.deleted);
    if (prods.some(p => p.images.length < 3)) tips.push('بعض القطع بها أقل من 3 صور. القطع ذات الصور المتعددة تحقق مشاهدات أعلى.');
    if (prods.some(p => p.authStatus === 'none')) tips.push('إرفاق مستندات المصدر يرفع ثقة المشترين خاصة في القطع مرتفعة السعر.');
    if (!tips.length) tips.push('أداء المتجر مستقر. فكّر في طرح قطع مختارة بالمزاد لزيادة الوصول.');
    return { orders:os.length, gmv:sum(paid, o => o.total), rating:r, issues, avgShipDays: shipTimes.length ? round2(sum(shipTimes) / shipTimes.length) : null, tips };
  },
  chat(msg){
    const n = normAr(msg); const s = db.settings;
    const has = (...w) => w.some(x => n.includes(normAr(x)));
    if (has('ارجاع','رجع','استرجاع','مرتجع')) return `يمكنك طلب إرجاع الطلب خلال ${s.returnDays} يومًا من تاريخ التسليم من صفحة «طلباتي». يراجع التاجر الطلب، وإذا رُفض يمكنك فتح نزاع وتتدخل الإدارة.`;
    if (has('شحن','توصيل','يوصل','يوصلني')) return `الشحن داخل نفس المحافظة ${s.shippingSameGov} ج.م، ولباقي المحافظات ${s.shippingOtherGov} ج.م لكل متجر. تتابع الشحنة برقم التتبع من صفحة الطلب.`;
    if (has('مزاد','مزايده','ازايد')) return `للمشاركة في المزاد: وثّق حسابك (الهاتف والهوية) من «حسابي»، ثم سجّل في المزاد واضغط «زايد». أي مزايدة في آخر ${s.antiSnipeSeconds / 60} دقيقة تمدد المزاد ${s.antiSnipeExtendSeconds / 60} دقيقة. الفائز يدفع خلال ${s.auctionPaymentHours} ساعة، وعدم السداد يسجل مخالفة.`;
    if (has('دفع','فيزا','كارت','محفظه','كاش')) return `طرق الدفع: بطاقة بنكية عبر بوابة دفع مرخصة، محفظة إلكترونية، كود دفع، والدفع عند الاستلام${s.codEnabled ? ' حتى ' + s.codMax + ' ج.م' : ' (غير متاح حاليًا)'}. المنصة لا تحفظ بيانات البطاقات.`;
    if (has('اصلي','اصليه','اصاله','مضروب','تقليد','عمرها','عمره')) return 'المنصة ليست جهة اعتماد للأصالة أو العمر. راجع حالة التوثيق في صفحة القطعة (مستندات من التاجر / رأي خبير موثق)، واطلب المعاينة قبل الشراء. التقدير الآلي لا يُعتد به كشهادة.';
    if (has('اثار','اثري','فرعوني','قانون')) return 'يُمنع عرض أو تداول القطع الأثرية المحمية بموجب قانون حماية الآثار رقم 117 لسنة 1983 وتعديلاته. أي قطعة مشتبه بها تُعلَّق لحين التحقق من مستندات الملكية والمصدر. يمكنك الإبلاغ من صفحة القطعة.';
    if (has('بيع','تاجر','متجر','افتح محل','اشتراك')) return 'لفتح متجر: من القائمة اختر «افتح متجرك»، أدخل بيانات المحل واختر الباقة (' + s.plans.map(p => p.name_ar + ' ' + p.priceMonthly + ' ج.م').join(' / ') + ')، ثم ارفع مستندات التوثيق. عمولة البيع ' + s.commissionDirect + '% والمزاد ' + s.commissionAuction + '%.';
    if (has('الغاء','الغي','كنسل')) return 'يمكن إلغاء الطلب قبل الشحن من صفحة الطلب ويُرد المبلغ لنفس وسيلة الدفع. طلبات المزادات لا تُلغى من المشتري.';
    if (has('شكوي','نزاع','مشكله','نصب')) return 'افتح نزاعًا من صفحة الطلب وحدد السبب. يُجمَّد مستحق التاجر لحين قرار فريق خدمة العملاء.';
    const r = Catalog.list({ q:msg }).list.slice(0, 3);
    if (r.length) return 'وجدت قطعًا قد تناسب طلبك:\n' + r.map(p => '• ' + p.title_ar + ' — ' + fmtEGP(priceNow(p)) + '  (#/p/' + p.id + ')').join('\n');
    return 'لم أفهم الطلب بدقة. اسألني عن: الشحن، الدفع، الإرجاع، المزادات، فتح متجر، أو اكتب وصف القطعة اللي بتدور عليها بالعامية.';
  }
};

/* ---------- formatting (shared) ---------- */
let LANG = 'ar';
function fmtNum(n){ return new Intl.NumberFormat(LANG === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits:2 }).format(+n || 0); }
function fmtEGP(n){ return LANG === 'ar' ? fmtNum(n) + ' ج.م' : 'EGP ' + fmtNum(n); }
function fmtDT(t){ if (!t) return '—'; return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle:'medium', timeStyle:'short' }).format(new Date(t)); }
function fmtD(t){ if (!t) return '—'; return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle:'medium' }).format(new Date(t)); }

/* ---------- extra buyer services ---------- */
BuyerSvc.report = (kind, id, reason) => { const u = requireLogin(); if (!reason || reason.length < 5) fail('اكتب سبب البلاغ.');
  return tx(d => { d.reports.push({ id:uid('rp'), kind, targetId:id, reason:reason + ' — بلاغ من ' + u.name, by:u.id, t:now(), status:'open' }); audit(d, 'report_submit', kind, id, reason); }); };
BuyerSvc.prepareAuctionPayment = (orderId, { name, phone, gov, line, method }) => { const u = requireLogin();
  if (!name || !gov || !line || !/^01[0125]\d{8}$/.test(phone || '')) fail('أكمل بيانات الشحن بشكل صحيح.');
  if (!['card','wallet','ref'].concat(db.settings.codAllowedForAuctions ? ['cod'] : []).includes(method)) fail('طريقة الدفع غير متاحة لطلبات المزادات.');
  return tx(d => { const o = d.orders.find(x => x.id === orderId && x.buyerId === u.id); if (!o || o.status !== 'pending_payment') fail('الطلب غير متاح للدفع.');
    if (o.dueAt && now() > o.dueAt) fail('انتهت مهلة السداد.');
    const st = d.stores.find(s => s.id === o.storeId); o.address = { name, phone, gov, line }; o.shipping = gov === st.gov ? d.settings.shippingSameGov : d.settings.shippingOtherGov; o.total = o.subtotal + o.shipping; o.sellerNet = round2(o.subtotal - o.commission + o.shipping); o.payment.method = method; }); };

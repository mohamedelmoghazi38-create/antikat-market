# ANTIKAT MARKET — أنتيكات ماركت

**كل قطعة لها حكاية · Every Piece Has a Story**

نموذج تفاعلي لسوق إلكتروني للتحف والأنتيكات والمقتنيات النادرة في مصر: متاجر موثقة، بيع بسعر ثابت، مزادات بمؤقت موحد، ومراجعة قانونية للقطع الحساسة وفق قانون حماية الآثار 117 لسنة 1983.

An interactive prototype of an online marketplace for antiques and rare collectibles in Egypt: verified stores, fixed-price sales, unified-timer auctions, and legal review of sensitive pieces under Antiquities Protection Law 117 of 1983.

## التشغيل · Run it

افتح ملف `index.html` في أي متصفح حديث. مفيش سيرفر ولا تسطيب.
Open `index.html` in any modern browser. No server or install needed.

- البيانات محفوظة في متصفحك أنت بس (بيانات تجربة وهمية). / Data lives only in your own browser (fake demo data).
- ادخل من «تسجيل الدخول» بأي حساب تجريبي: مشتري، تاجر، إدارة، خبير. / Use "Log in" to pick any demo account: buyer, seller, admin, expert.
- عربي وإنجليزي من الزرار اللي في الهيدر. / Arabic and English via the header switch.
- «جرّب الموقع في دقيقتين»: جولة تعريفية كمشتري وتاجر وإدارة. / "Try the site in two minutes": a guided tour as buyer, seller and admin.
- يتثبّت كتطبيق على الموبايل ويفتح من غير نت بعد أول زيارة. / Installable as a phone app; opens offline after the first visit.

## تنظيم الكود · Code layout

```
index.html                 الصفحة: بتحمّل الستايل والسكربتات بالترتيب / page shell, loads everything in order
css/app.css                التصميم / design system
js/i18n-en-dict.js         قاموس الإنجليزي / English dictionary
js/core.js                 البيانات والصلاحيات والقواعد الأساسية ومخزن الصور / data, auth, core rules, image vault
js/offers-chat-viewings.js        عروض الأسعار والرسايل والمعاينة والمزايدة الآلية
js/consignment-wanted-experts.js  الأمانة و«مطلوب» والخبراء ومزادات الكتالوج والرفع بالجملة
js/discounts-shipping-banners.js  الخصومات والشحن والتأمين والبانرات والمجلة والتذاكر
js/chat-photos.js                 صور الرسايل ومراجعتها
js/installments-alerts-finance.js التقسيط وتنبيهات الأسعار والأدوار والتقارير المالية
js/brand.js                الشعار / logo
js/i18n-en.js              طبقة الترجمة / translation layer
js/ui-*.js                 الشاشات: العامة، المشتري، التاجر، الإدارة، وبقية الأقسام / screens
js/boot.js                 التشغيل / start-up
build.py                   يجمع كل ده في ملف واحد / bundles everything into one file
```

`python build.py` بيطلّع `dist/antikat-market.html`: ملف واحد يتفتح بدبل كليك ويتبعت كمرفق.
`python build.py` writes `dist/antikat-market.html`, a single file you can open by double-click or send as one attachment.

الصور بتتحفظ في مخزن المتصفح الكبير (IndexedDB) بدل مساحة الـ 5 ميجا، فالتاجر يقدر يرفع مئات الصور.
Photos are stored in the browser's IndexedDB instead of the ~5 MB storage area, so sellers can upload hundreds of photos.

## الحالة · Status

نموذج عرض (prototype) — مش منتج جاهز للإطلاق: مفيش سيرفر ولا قاعدة بيانات ولا دفع حقيقي، والنصوص القانونية مسودة محتاجة مراجعة محامي.
This is a demo prototype, not a production product: no backend, database or real payments, and the legal texts are drafts pending legal review.

© جميع الحقوق محفوظة · All rights reserved.

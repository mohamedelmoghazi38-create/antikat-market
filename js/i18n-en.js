/* =====================================================================
   ANTIKAT MARKET — English layer (نسخة 16)
   EN2: exact strings · ENT: templates with {} slots · ENV: listing values
   TX(): exact → names → templates → units → segments; falls back to the original.
   ===================================================================== */
const EN2 = {
 /* system / validation messages */
 "النظام يعالج عملية أخرى الآن، أعد المحاولة بعد لحظة.":"The system is processing another operation. Try again in a moment.",
 "مساحة التخزين في المتصفح ممتلئة. قلل عدد الصور أو حجمها.":"Browser storage is full. Use fewer or smaller photos.",
 "ليست لديك صلاحية لتنفيذ هذا الإجراء.":"You don't have permission to do this.",
 "سجّل الدخول أولًا.":"Log in first.",
 "المستخدم غير موجود.":"User not found.",
 "هذا الحساب موقوف.":"This account is suspended.",
 "لا توجد جلسة تحقق.":"No verification session.",
 "رمز التحقق غير صحيح.":"Incorrect verification code.",
 "اكتب الاسم بالكامل.":"Enter your full name.",
 "البريد الإلكتروني غير صحيح.":"Invalid email address.",
 "رقم الموبايل يجب أن يكون 11 رقمًا ويبدأ بـ 010 أو 011 أو 012 أو 015.":"The mobile number must be 11 digits starting with 010, 011, 012 or 015.",
 "البريد مسجل من قبل.":"This email is already registered.",
 "يمكن مقارنة 4 قطع كحد أقصى.":"You can compare up to 4 pieces.",
 "لا يوجد متجر.":"No store found.",
 "المتجر موقوف.":"The store is suspended.",
 "أكمل الحقول الإلزامية (الاسم، التصنيف، الحالة، الخامة).":"Complete the required fields (name, category, condition, material).",
 "السعر يجب أن يكون أكبر من صفر.":"Price must be greater than zero.",
 "أضف صورة واحدة على الأقل.":"Add at least one photo.",
 "يجب الإقرار بأن القطعة ليست أثرًا محميًا وأن ملكيتها مشروعة.":"You must declare that the piece is not a protected antiquity and that you lawfully own it.",
 "رابط الفيديو لازم يبدأ بـ https:// ويكون رابط صحيح من غير مسافات.":"The video link must start with https:// and be a valid link without spaces.",
 "لا يمكن تعديل قطعة في مزاد جارٍ أو مباعة.":"A piece in a live auction or already sold can't be edited.",
 "غير موجود.":"Not found.",
 "لا يمكن حذف قطعة في مزاد جارٍ.":"A piece in a live auction can't be deleted.",
 "عليها طلب مفتوح.":"It has an open order.",
 "السعر الافتتاحي مطلوب.":"Opening price is required.",
 "الحد الأدنى للزيادة مطلوب.":"Minimum increment is required.",
 "السعر الاحتياطي لا يقل عن السعر الافتتاحي.":"The reserve price can't be below the opening price.",
 "سعر الشراء الفوري يجب أن يكون أعلى من الافتتاحي والاحتياطي.":"The buy-now price must be higher than the opening and reserve prices.",
 "مدة المزاد غير صالحة.":"Invalid auction duration.",
 "القطعة غير موجودة.":"Piece not found.",
 "القطعة يجب أن تكون معتمدة ونشطة قبل طرحها في مزاد.":"The piece must be approved and active before it can be auctioned.",
 "الطلب غير موجود.":"Order not found.",
 "رقم الشحنة مطلوب.":"Tracking number is required.",
 "إجراء غير متاح في الحالة الحالية.":"This action isn't available in the current status.",
 "يوجد طلب تسوية قيد المعالجة.":"A payout request is already being processed.",
 "باقة غير موجودة.":"Plan not found.",
 "القطعة غير منشورة.":"The piece isn't published.",
 "اسم المتجر مطلوب.":"Store name is required.",
 "ارفع المستندات المطلوبة.":"Upload the required documents.",
 "الاسم والبريد مطلوبان.":"Name and email are required.",
 "البريد مسجل.":"Email already registered.",
 "هذا الحساب لا يملك صلاحية الشراء.":"This account can't make purchases.",
 "القطعة غير متاحة.":"The piece isn't available.",
 "هذه القطعة تُباع بالمزاد.":"This piece is sold by auction.",
 "نفدت الكمية.":"Out of stock.",
 "لا يمكنك شراء منتج من متجرك.":"You can't buy from your own store.",
 "أكمل بيانات الشحن.":"Complete the shipping details.",
 "رقم الموبايل غير صحيح.":"Invalid mobile number.",
 "اختر طريقة الدفع.":"Choose a payment method.",
 "السلة فارغة.":"Your cart is empty.",
 "الدفع عند الاستلام غير متاح حاليًا.":"Cash on delivery is currently unavailable.",
 "الكوبون لم يعد صالحًا.":"The coupon is no longer valid.",
 "طلب غير موجود.":"Order not found.",
 "لا يمكن الإلغاء بعد الشحن. يمكنك طلب إرجاع بعد الاستلام.":"Orders can't be cancelled after shipping. You can request a return after delivery.",
 "طلبات المزادات لا تُلغى من المشتري. تواصل مع خدمة العملاء.":"Auction orders can't be cancelled by the buyer. Contact customer support.",
 "اكتب سبب الإرجاع.":"Write the reason for the return.",
 "الإرجاع متاح للطلبات المسلّمة فقط.":"Returns are only available for delivered orders.",
 "اختر سبب النزاع.":"Choose a dispute reason.",
 "لا يمكن فتح نزاع على طلب غير مدفوع.":"You can't open a dispute on an unpaid order.",
 "يوجد نزاع مفتوح بالفعل.":"There is already an open dispute.",
 "اكتب الرسالة.":"Write your message.",
 "غير مسموح.":"Not allowed.",
 "التقييم متاح بعد التسليم.":"Reviews are available after delivery.",
 "قيّمت هذا الطلب من قبل.":"You've already reviewed this order.",
 "اختر تقييمًا من 1 إلى 5.":"Choose a rating from 1 to 5.",
 "أدخل رمز التحقق المكوّن من 6 أرقام.":"Enter the 6-digit verification code.",
 "لديك متجر بالفعل.":"You already have a store.",
 "أكمل بيانات المتجر.":"Complete the store details.",
 "يجب الموافقة على شروط التجار وسياسة المنتجات المحظورة.":"You must accept the seller terms and the prohibited items policy.",
 "هذا الحساب لا يملك صلاحية المزايدة.":"This account can't bid.",
 "المزاد غير موجود.":"Auction not found.",
 "المزاد غير متاح للتسجيل.":"Registration for this auction isn't open.",
 "يجب توثيق حسابك (الهاتف والهوية) قبل المشاركة في المزادات.":"Verify your account (phone and ID) before joining auctions.",
 "تم إيقاف المزايدة على حسابك بسبب عدم السداد المتكرر.":"Bidding on your account is suspended due to repeated non-payment.",
 "لا يمكن للتاجر أو موظفيه المزايدة على مزادات متجرهم.":"Sellers and their staff can't bid on their own store's auctions.",
 "أدخل مبلغًا صحيحًا.":"Enter a valid amount.",
 "المزاد غير مفتوح للمزايدة الآن.":"The auction isn't open for bidding right now.",
 "انتهى وقت المزاد.":"The auction has ended.",
 "سجّل في المزاد أولًا.":"Register for the auction first.",
 "المزايدة موقوفة على حسابك.":"Bidding is suspended on your account.",
 "غير مسموح للتاجر بالمزايدة على مزاده.":"Sellers can't bid on their own auction.",
 "تجاوزت الحد المسموح من المزايدات في الدقيقة. انتظر قليلًا.":"You've exceeded the bids-per-minute limit. Please wait a moment.",
 "المبلغ يساوي أو يتجاوز سعر الشراء الفوري؛ استخدم زر الشراء الفوري إن كان متاحًا.":"The amount equals or exceeds the buy-now price; use the buy-now button if available.",
 "الشراء الفوري غير متاح الآن.":"Buy now isn't available right now.",
 "اكتب سبب الإلغاء.":"Write the cancellation reason.",
 "ليست لديك صلاحية.":"You don't have permission.",
 "لا يمكن للتاجر إلغاء مزاد عليه مزايدات. تواصل مع إدارة المزادات.":"Sellers can't cancel an auction that has bids. Contact auction management.",
 "لا يمكن إلغاء مزاد منتهٍ.":"An ended auction can't be cancelled.",
 "تتطلب صلاحية المراجعة القانونية.":"Requires the legal review permission.",
 "اكتب سبب الرفض.":"Write the rejection reason.",
 "حدد المستندات المطلوبة.":"Specify the required documents.",
 "اكتب سبب التعليق.":"Write the suspension reason.",
 "ألغِ المزاد أولًا من إدارة المزادات.":"Cancel the auction first from auction management.",
 "إجراء غير معروف.":"Unknown action.",
 "اكتب السبب.":"Write the reason.",
 "اكتب سبب الإيقاف.":"Write the suspension reason.",
 "اكتب قرار الحل.":"Write the resolution.",
 "النزاع غير مفتوح.":"The dispute isn't open.",
 "أدخل رقم مرجع التحويل البنكي.":"Enter the bank transfer reference.",
 "إجراء غير متاح.":"Action not available.",
 "قيمة باقة غير صالحة":"Invalid plan value",
 "العمولة لا تتجاوز 50%.":"Commission can't exceed 50%.",
 "الاسم العربي مطلوب.":"The Arabic name is required.",
 "لا يمكن أن يكون التصنيف أبًا لنفسه.":"A category can't be its own parent.",
 "لا يمكنك تعديل حسابك من هنا.":"You can't modify your own account here.",
 "اختر دورًا واحدًا على الأقل.":"Choose at least one role.",
 "لا يمكن إزالة إدارة الصلاحيات من المدير العام.":"Role management can't be removed from the Super Admin.",
 "اكتب سبب البلاغ.":"Write the reason for the report.",
 "أكمل بيانات الشحن بشكل صحيح.":"Complete the shipping details correctly.",
 "طريقة الدفع غير متاحة لطلبات المزادات.":"This payment method isn't available for auction orders.",
 "الطلب غير متاح للدفع.":"This order isn't available for payment.",
 "انتهت مهلة السداد.":"The payment deadline has passed.",
 "المزايدة الآلية غير مفعلة حاليًا.":"Auto-bidding is currently disabled.",
 "أدخل حدًا أقصى صحيحًا.":"Enter a valid maximum.",
 "الحد الأدنى يساوي سعر الشراء الفوري؛ استخدم الشراء الفوري.":"The minimum equals the buy-now price; use buy now.",
 "عروض الأسعار غير مفعلة حاليًا.":"Offers are currently disabled.",
 "القطعة غير متاحة لعروض الأسعار.":"This piece isn't open to offers.",
 "التاجر لا يقبل عروض أسعار على هذه القطعة.":"The seller doesn't accept offers on this piece.",
 "لا يمكنك تقديم عرض على قطعة من متجرك.":"You can't make an offer on a piece from your own store.",
 "العرض يجب أن يكون أقل من السعر المعلن. يمكنك الشراء مباشرة.":"The offer must be below the listed price. You can buy it directly.",
 "لديك عرض قائم على هذه القطعة.":"You already have an active offer on this piece.",
 "وصلت للحد اليومي لعروض الأسعار على هذه القطعة.":"You've reached the daily offer limit for this piece.",
 "العرض غير موجود.":"Offer not found.",
 "العرض لم يعد بانتظار ردك.":"The offer is no longer awaiting your response.",
 "العرض المضاد يجب أن يكون أعلى من عرض المشتري وأقل من السعر المعلن.":"The counter-offer must be above the buyer's offer and below the listed price.",
 "الإجراء غير متاح في حالة العرض الحالية.":"This action isn't available for the offer's current status.",
 "العرض غير مقبول.":"The offer isn't accepted.",
 "انتهت مهلة الشراء بالسعر المتفق عليه.":"The window to buy at the agreed price has expired.",
 "القطعة لم تعد متاحة.":"The piece is no longer available.",
 "لا يمكنك مراسلة متجرك.":"You can't message your own store.",
 "الرسالة طويلة جدًا (الحد 1000 حرف).":"The message is too long (1000 characters max).",
 "المتجر لا يستقبل حجوزات معاينة حاليًا.":"The store isn't accepting viewing bookings right now.",
 "لا يمكنك حجز معاينة في متجرك.":"You can't book a viewing at your own store.",
 "اختر اليوم والموعد.":"Choose the day and time.",
 "الموعد يجب أن يكون بعد ساعة على الأقل من الآن.":"The appointment must be at least one hour from now.",
 "المتجر لا يستقبل معاينات في هذا اليوم.":"The store doesn't take viewings on this day.",
 "الموعد خارج ساعات المعاينة.":"The time is outside viewing hours.",
 "هذا الموعد محجوز. اختر موعدًا آخر.":"This slot is taken. Choose another time.",
 "لديك موعد قائم لهذه القطعة.":"You already have an appointment for this piece.",
 "اكتب السبب أو اقترح موعدًا آخر.":"Write the reason or suggest another time.",
 "لا يمكن التسجيل قبل الموعد.":"This can't be recorded before the appointment.",
 "الإجراء غير متاح.":"Action not available.",
 "صف القطعة بشكل أوضح.":"Describe the piece more clearly.",
 "يجب الإقرار بملكية القطعة وأنها ليست أثرًا محميًا.":"You must declare ownership and that the piece is not a protected antiquity.",
 "اختر متجرًا موثقًا.":"Choose a verified store.",
 "بيانات المالك (الاسم والموبايل) مطلوبة.":"Owner details (name and mobile) are required.",
 "وصف القطعة مطلوب.":"Piece description is required.",
 "حدد أقل سعر بيع متفق عليه مع المالك.":"Set the minimum sale price agreed with the owner.",
 "يلزم إقرار المالك بالملكية وعدم خضوع القطعة لقانون الآثار.":"The owner's declaration of ownership and non-antiquity status is required.",
 "لا يمكن تعديل أمانة معروضة أو مباعة.":"A listed or sold consignment can't be edited.",
 "غير متاح.":"Not available.",
 "سجّل استلام القطعة أولًا.":"Record receipt of the piece first.",
 "أدخل رقم إيصال أو مرجع التحويل للمالك.":"Enter the receipt number or transfer reference for the owner.",
 "القطعة لم تُبع بعد أو تمت تسويتها.":"The piece hasn't sold yet or has already been settled.",
 "القطعة في مزاد جارٍ.":"The piece is in a live auction.",
 "صف القطعة المطلوبة بشكل أوضح.":"Describe the piece you want more clearly.",
 "الحد الأقصى 5 طلبات مفتوحة.":"Maximum 5 open requests.",
 "الطلب مغلق.":"The request is closed.",
 "اختر قطعة منشورة من متجرك.":"Choose a published piece from your store.",
 "رشحت هذه القطعة من قبل.":"You've already nominated this piece.",
 "الحد 3 ترشيحات لكل متجر على الطلب.":"Limit: 3 nominations per store per request.",
 "ابحث أو اختر فلاتر أولًا.":"Search or choose filters first.",
 "الحد 10 عمليات بحث محفوظة.":"Limit: 10 saved searches.",
 "التأكيد متاح بعد التسليم.":"Confirmation is available after delivery.",
 "أكدت الاستلام من قبل.":"You've already confirmed receipt.",
 "اختر خبيرًا.":"Choose an expert.",
 "الخبير غير متخصص في هذا القسم.":"This expert doesn't cover this category.",
 "لديك طلب قائم على هذه القطعة.":"You already have an active request on this piece.",
 "غير متاح للدفع.":"Not available for payment.",
 "اكتب ملخص الفحص (30 حرفًا على الأقل).":"Write the inspection summary (at least 30 characters).",
 "اختر نتيجة الرأي.":"Choose the opinion result.",
 "الاسم والتخصص والرسوم مطلوبة.":"Name, specialty and fee are required.",
 "عنوان المزاد مطلوب.":"Auction title is required.",
 "موعد البدء يجب أن يكون بعد 10 دقائق على الأقل.":"The start time must be at least 10 minutes from now.",
 "مدة القطعة بين 3 و120 دقيقة.":"Lot duration must be between 3 and 120 minutes.",
 "السعر الافتتاحي والحد الأدنى للزيادة مطلوبان.":"Opening price and minimum increment are required.",
 "السعر الاحتياطي لا يقل عن الافتتاحي.":"The reserve can't be below the opening price.",
 "المزاد مغلق أمام الترشيحات.":"The auction is closed to nominations.",
 "القطعة يجب أن تكون معتمدة ونشطة.":"The piece must be approved and active.",
 "وصلت للحد الأقصى للمزادات في باقتك.":"You've reached your plan's auction limit.",
 "الملف يجب أن يحتوي على الأعمدة: title_ar و category و price على الأقل (استخدم القالب).":"The file must include at least the columns title_ar, category and price (use the template).",
 "لا توجد صفوف صالحة للاستيراد.":"No valid rows to import.",
 "اختر نوع الخصم.":"Choose the discount type.",
 "قيمة الخصم مطلوبة.":"Discount value is required.",
 "تاريخ النهاية يجب أن يكون بعد البداية.":"The end date must be after the start date.",
 "اختر القسم أو القطعة.":"Choose the category or piece.",
 "كود الكوبون من 4 إلى 16 حرفًا إنجليزيًا أو رقمًا.":"The coupon code must be 4–16 Latin letters or digits.",
 "الكود مستخدم من قبل.":"This code is already in use.",
 "اختر شركة الشحن.":"Choose a courier.",
 "اختر الحالة.":"Choose a status.",
 "الطلب ليس في مرحلة الشحن.":"The order isn't in the shipping stage.",
 "المزاد لا يتطلب تأمينًا.":"This auction doesn't require a deposit.",
 "وثّق حسابك أولًا قبل دفع التأمين.":"Verify your account before paying the deposit.",
 "لا يمكن للتاجر المزايدة على مزاده.":"Sellers can't bid on their own auction.",
 "اكتب اسم القطعة.":"Enter the piece name.",
 "الإضافة متاحة للطلبات المسلّمة.":"Adding is available for delivered orders.",
 "القطع موجودة في مجموعتك بالفعل.":"These pieces are already in your collection.",
 "اكتب عنوانًا واضحًا للمشكلة.":"Write a clear subject for the issue.",
 "اشرح المشكلة بتفصيل أكثر.":"Describe the issue in more detail.",
 "اكتب الرد.":"Write your reply.",
 "غير موجودة.":"Not found.",
 "اختر مكان الإعلان.":"Choose the ad placement.",
 "اختر القسم.":"Choose the category.",
 "اكتب عنوانًا جذابًا للإعلان (8 أحرف على الأقل).":"Write an engaging ad headline (at least 8 characters).",
 "تاريخ البداية في الماضي.":"The start date is in the past.",
 "العنوان قصير.":"The title is too short.",
 "اكتب نص المقال.":"Write the article body.",
 "الملف ليس صورة.":"The file isn't an image.",
 "حجم الصورة كبير بعد الضغط. جرّب صورة أصغر.":"The image is still too large after compression. Try a smaller one.",
 "الحد 12 ردًا جاهزًا.":"Limit: 12 quick replies.",
 "الردود الجاهزة لا يجوز أن تحتوي على أرقام هواتف أو روابط تواصل خارجية.":"Quick replies can't contain phone numbers or external contact links.",
 "العرض يقدمه المشتري فقط.":"Only the buyer can make an offer.",
 "حجز المعاينة يطلبه المشتري فقط.":"Only the buyer can request a viewing.",
 "اختر سبب الرفض.":"Choose a rejection reason.",
 "الصورة غير موجودة.":"Photo not found.",
 "تمت مراجعة هذه الصورة بالفعل.":"This photo has already been reviewed.",
 "التقسيط غير متاح حاليًا.":"Installments are currently unavailable.",
 "اختر شركة التقسيط.":"Choose an installment provider.",
 "اختر مدة التقسيط.":"Choose the installment term.",
 "التنبيه متاح للقطع ذات السعر الثابت فقط.":"Alerts are only available for fixed-price pieces.",
 "أدخل السعر المطلوب.":"Enter your target price.",
 "السعر المطلوب أقل من 30% من السعر الحالي — غير واقعي.":"The target price is below 30% of the current price — not realistic.",
 "وصلت للحد الأقصى من تنبيهات الأسعار.":"You've reached the maximum number of price alerts.",
 "اختر دور الموظف.":"Choose the employee's role.",
 "دور غير صالح.":"Invalid role.",
 "الموظف غير موجود.":"Employee not found.",
 "يجب الموافقة على الشروط.":"You must accept the terms.",
 "اضغط «إرسال الرمز» أولًا.":"Press \"Send code\" first.",
 "الرمز غير صحيح.":"Incorrect code.",
 "لا يوجد منافس متاح للمحاكاة.":"No competitor is available for the simulation.",
 "لم أستطع اقتراح تصنيف. أضف كلمات أوضح في الاسم.":"Couldn't suggest a category. Add clearer words to the name.",
 "اكتب اسم القطعة أولًا.":"Enter the piece name first.",
 "أكمل حقلي «مصدر القطعة» و«الخامة» أولًا.":"Complete the \"Provenance\" and \"Material\" fields first.",
 "ساعات المعاينة غير صحيحة.":"Invalid viewing hours.",
 "لا توجد مواعيد متاحة حاليًا لدى المتجر.":"The store has no available appointments right now.",
 "لا يوجد خبير متاح لهذا القسم حاليًا.":"No expert is available for this category right now.",
 "هذه الصفحة للخبراء المعتمدين فقط.":"This page is for approved experts only.",
 "التخزين المحلي غير متاح في هذا العرض؛ البيانات ستُفقد عند الإغلاق. افتح الملف في متصفح عادي للحفظ.":"Local storage isn't available in this view; data will be lost when you close it. Open the file in a regular browser to keep it.",
 /* UI strings found by the screen crawl */
 "رفع بالجملة":"Bulk upload","لا توجد طلبات":"No requests","لا توجد عمليات بحث محفوظة":"No saved searches","لا توجد حالات تكرار":"No duplicates found",
 "أداء القطعة طبيعي.":"This piece is performing normally.","متابعة":"Follow","بانتظار المراجعة":"Awaiting review",
 "ملخص تنفيذي":"Executive summary","حسب التصنيف":"By category","حسب المحافظة":"By governorate","الامتثال والمراجعة القانونية":"Compliance & legal review","خدمة العملاء":"Customer service","التسويات المالية":"Financial payouts",
 "رسوم تأمين الشحنات":"Shipment insurance fees","تأمين شحنات":"Shipment insurance","رسوم رأي خبير":"Expert opinion fees","تسوية مالك أمانة":"Consignment owner payout",
 "صافي الطلب = تمن القطع بعد الخصم − عمولة المنصة + رسوم الشحن والتغليف (لأنك انت اللي بتشحن). رسوم تأمين الشحنة للمنصة لأنها هي اللي بتأمّن الشحنة.":"Order net = item price after discount − platform commission + shipping and packaging fees (because you ship it). Shipment insurance fees go to the platform, which insures the shipment.",
 "أمان":"Aman","نسخة 16":"Version 16","نسخة 17":"Version 17","نسخة 18":"Version 18","نسخة 19":"Version 19","فريق تحرير أنتيكات":"Antikat editorial team",
 "مستند ملكية.pdf":"Ownership document.pdf","بطاقة الرقم القومي.pdf":"National ID.pdf","السجل التجاري.pdf":"Commercial register.pdf","البطاقة الضريبية.pdf":"Tax card.pdf","إقرار ملكية موقّع.pdf":"Signed ownership declaration.pdf",
 "كوبون عملاء الزمالك":"Zamalek customers coupon","خصم الشتاء على البورسلين":"Winter porcelain sale",
 "القطعة متاحة ويمكنك الشراء الآن.":"The piece is available and you can buy it now.","السعر نهائي، والقطعة تستحقه.":"The price is final, and the piece is worth it.","يسعدنا معاينتك للقطعة في المحل — احجز موعدًا من هنا.":"We'd be glad to have you view it in store — book a time here.","نرسل لك صورًا إضافية للتفاصيل حالًا.":"We'll send you more detail photos right away.","الشحن مؤمّن ومغلف لحماية القطعة.":"Shipping is insured and packed to protect the piece.","شكرًا لاهتمامك، تحت أمرك في أي سؤال.":"Thanks for your interest — happy to answer any question.",
 "متوسط التقييم أقل من 4.3 — راجع دقة الوصف والتغليف.":"Average rating is below 4.3 — review description accuracy and packaging.",
 "بعض القطع بها أقل من 3 صور. القطع ذات الصور المتعددة تحقق مشاهدات أعلى.":"Some pieces have fewer than 3 photos. Pieces with more photos get more views.",
 "إرفاق مستندات المصدر يرفع ثقة المشترين خاصة في القطع مرتفعة السعر.":"Attaching provenance documents raises buyer trust, especially for high-priced pieces.",
 "أداء المتجر مستقر. فكّر في طرح قطع مختارة بالمزاد لزيادة الوصول.":"Store performance is steady. Consider auctioning selected pieces to widen your reach.",
 "تصنيف عالي المخاطر — يتطلب مراجعة قانونية":"High-risk category — legal review required","العمر المذكور يتجاوز حد المراجعة":"Stated age exceeds the review threshold","التاجر غير موثق بعد":"Seller not yet verified","التاجر أشار إلى احتمال كونها قطعة أثرية":"Seller flagged it as a possible antiquity",
 "عبارات محظورة أو حساسة في النص":"Prohibited or sensitive wording","تصنيف عالي المخاطر":"High-risk category","العمر المذكور يتجاوز حد المراجعة القانونية":"Stated age exceeds the legal review threshold","لا توجد مستندات":"No documents","سعر مرتفع بدون مستندات":"High price without documents","التاجر غير موثق":"Seller not verified","متجر حديث (أقل من 30 يومًا)":"New store (under 30 days)","نسبة مرتجعات/نزاعات مرتفعة لدى التاجر":"High returns/disputes rate for seller","اشتباه إعلان أو صورة مكررة":"Suspected duplicate listing or image","رأي خبير موثق":"Documented expert opinion",
 "تحصيل قيمة الطلب":"Order payment collected","رد قيمة للمشتري":"Refund to buyer","إعلان مميز":"Featured listing","تحصيل عند الاستلام":"Collected on delivery","رسوم تأمين الشحنة (للمنصة)":"Shipment insurance fee (platform)","رد رسوم بانر مرفوض":"Refund for rejected banner","إعادة تأمين مزايدة":"Bid deposit released","مصادرة تأمين لعدم السداد — تعويض للتاجر":"Deposit forfeited for non-payment — seller compensation","قبول الإرجاع من التاجر":"Return accepted by seller","إلغاء من المشتري":"Cancelled by buyer",
 "تهيئة بيانات العرض التجريبية":"Demo data initialized","دخول إداري بعد التحقق الثنائي":"Admin login after two-factor verification","توثيق الهاتف والهوية (محاكاة)":"Phone and ID verified (simulated)","تحديث بيانات المتجر":"Store details updated","ضمن رصيد الباقة":"Within plan credits",
 "رقم هاتف مطابق لصاحب متجر (روبابيكيا الهانم) — احتمال تواطؤ":"Phone number matches a store owner (Al-Hanem Vintage) — possible collusion",
 "تم تفعيل متجرك":"Your store has been activated","طلب تقييم جديد مدفوع":"New paid appraisal request","انتهى المزاد دون بلوغ السعر الاحتياطي للتاجر.":"The auction ended without reaching the seller's reserve.","انتهى طلب المعاينة دون تأكيد من التاجر.":"The viewing request expired without seller confirmation.","صودر تأمين المزايدة لعدم سداد قيمة الفوز في المهلة.":"Your bid deposit was forfeited because the winning amount wasn't paid in time.",
 "مزادات فقط":"Auctions only","“رخيص” = حتى 8000":"\"cheap\" = up to 8,000",
 /* seed sold items (order history) */
 "كرسي هزاز فيينا":"Vienna rocking chair","أباجورة نحاس تيفاني":"Tiffany brass lamp","ساعة حائط فرنسية مينا":"French enamel wall clock","طقم قهوة روزنتال":"Rosenthal coffee set","إبريق فضة إنجليزي":"English silver jug","لوحة مائية لحي الحسين":"Watercolour of the Hussein quarter","صينية نحاس مكفّتة":"Inlaid brass tray","كرسي مشغولات أرابيسك":"Arabesque chair","عملة فضة 10 قروش — فؤاد":"Silver 10 piastres — Fuad","طابع افتتاح قناة السويس":"Suez Canal opening stamp","آلة كاتبة أوليفيتي":"Olivetti typewriter","بروش فضة مطعّم":"Inlaid silver brooch","تمثال رخام نصفي":"Marble bust","مرآة فينيسيا صغيرة":"Small Venetian mirror",
 "ساعة مكتب فرنسية رخام":"French marble desk clock","إيصال أمانة موثق":"Documented consignment receipt"
};
/* Templates: Arabic with {} slots → English with {} slots, same order. */
const ENT = [
 ["وصلت للحد الأقصى لعدد المنتجات في باقة {} ({}). قم بترقية الاشتراك.","You've reached the product limit of the {} plan ({}). Upgrade your subscription."],
 ["سعر قطعة الأمانة لا يقل عن الحد المتفق عليه مع المالك ({} ج.م).","A consignment piece can't be priced below the minimum agreed with the owner (EGP {})."],
 ["وصلت للحد الأقصى للمزادات المتزامنة في باقتك ({}).","You've reached your plan's concurrent auction limit ({})."],
 ["الحد الأدنى لطلب التسوية {} ج.م. الرصيد المتاح {}","The minimum payout is EGP {}. Available balance: {}"],
 ["عدد أعضاء الفريق في باقتك {} بما فيهم المالك.","Your plan allows {} team members including the owner."],
 ["الكمية المتاحة {}","Available quantity: {}"],
 ["الحد الأقصى للدفع عند الاستلام {} ج.م.","The cash-on-delivery maximum is EGP {}."],
 ["القطعة «{}» لم تعد متاحة بالكمية المطلوبة.","\"{}\" is no longer available in the requested quantity."],
 ["عرض السعر على «{}» انتهت صلاحيته. احذفها من السلة وأضفها مجددًا.","The offer on \"{}\" has expired. Remove it from the cart and add it again."],
 ["انتهت مدة الإرجاع ({} يومًا).","The return period has ended ({} days)."],
 ["أقل مزايدة مقبولة الآن {} ج.م. (قد تكون هناك مزايدة أحدث).","The minimum acceptable bid is now EGP {}. (A newer bid may have come in.)"],
 ["المزايدة يجب أن تكون بمضاعفات الحد الأدنى للزيادة ({}).","Bids must be multiples of the minimum increment ({})."],
 ["قيمة غير صالحة: {}","Invalid value: {}"],
 ["الحد الأقصى يجب ألا يقل عن {} ج.م.","The maximum must be at least EGP {}."],
 ["لا يمكن تخفيض الحد الأقصى. حدك الحالي {} ج.م.","The maximum can't be lowered. Your current max is EGP {}."],
 ["أقل عرض مقبول على هذه القطعة {} ج.م ({}% من السعر).","The minimum acceptable offer for this piece is EGP {} ({}% of the price)."],
 ["القطعة أمانة، ولا يجوز البيع بأقل من الحد المتفق عليه مع المالك ({} ج.م).","This is a consignment piece and can't be sold below the minimum agreed with the owner (EGP {})."],
 ["الحجز متاح خلال {} يومًا فقط.","Booking is only available within {} days."],
 ["لديك {} مواعيد قائمة. الحد {}.","You have {} active appointments. The limit is {}."],
 ["نسبة المتجر بين {}% و{}%.","The store share must be between {}% and {}%."],
 ["أقصى خصم مسموح {}%.","The maximum allowed discount is {}%."],
 ["هذا المزاد يتطلب تأمين مزايدة {} ج.م قبل التسجيل.","This auction requires a bid deposit of EGP {} before registration."],
 ["المدة من يوم إلى {} يومًا.","Duration must be 1 to {} days."],
 ["وصلت للحد اليومي للصور في المحادثات ({}).","You've reached the daily chat photo limit ({})."],
 ["التقسيط متاح للطلبات من {} ج.م.","Installments are available for orders from EGP {}."],
 ["السعر المطلوب لازم يكون أقل من السعر الحالي ({} ج.م).","The target price must be below the current price (EGP {})."],
 /* suspicion reports & flags */
 ["رقم هاتف مطابق لحساب آخر ({}) — احتمال حسابات متعددة","Phone number matches another account ({}) — possible multiple accounts"],
 ["حساب جديد ({}) بمزايدة مرتفعة {}","New account ({}) with a high bid of {}"],
 ["المزايد {} يشترك في رقم الهاتف مع صاحب المتجر — احتمال مزايدة وهمية","Bidder {} shares a phone number with the store owner — possible shill bidding"],
 ["مزايدان بنفس رقم الهاتف ({} / {}) — احتمال تواطؤ","Two bidders with the same phone number ({} / {}) — possible collusion"],
 ["نمط مزايدة متكرر على مزادات نفس التاجر دون فوز — اشتباه مزايدة لرفع السعر","Repeated bidding on the same seller's auctions without winning — suspected price inflation"],
 ["إيقاف المزايدة تلقائيًا: {} مرات عدم سداد","Bidding suspended automatically: {} non-payments"],
 ["محاولات متكررة لمشاركة بيانات تواصل خارج المنصة ({})","Repeated attempts to share contact details off-platform ({})"],
 ["عدم حضور مواعيد معاينة متكرر ({})","Repeated viewing no-shows ({})"],
 ["رقم هاتف مطابق لصاحب متجر ({}) — احتمال تواطؤ","Phone number matches a store owner ({}) — possible collusion"],
 ["{} — بلاغ من {}","{} — reported by {}"],
 ["عبارة محظورة/حساسة: «{}»","Prohibited/sensitive phrase: \"{}\""],
 ["العمر المذكور يتجاوز {} سنة — تحقق من عدم خضوعها لقانون حماية الآثار","Stated age exceeds {} years — verify it isn't covered by the antiquities law"],
 ["اشتباه تكرار مع القطعة {} ({})","Suspected duplicate of piece {} ({})"],
 ["درجة مخاطر مرتفعة ({}) — تتطلب مراجعة","High risk score ({}) — review required"],
 /* notifications */
 ["انخفض سعر «{}» إلى {} ج.م","The price of \"{}\" dropped to EGP {}"],
 ["تم شحن طلبك {} — رقم التتبع {}","Your order {} has shipped — tracking number {}"],
 ["تم تسليم طلبك {}. يمكنك تقييم التجربة.","Your order {} was delivered. You can rate your experience."],
 ["رفض التاجر طلب الإرجاع للطلب {}. يمكنك فتح نزاع.","The seller rejected the return for order {}. You can open a dispute."],
 ["تم قبول الإرجاع ورد المبلغ — {}","Return accepted and refunded — {}"],
 ["تم إلغاء الطلب — {}","Order cancelled — {}"],
 ["تم تجاوز مزايدتك في «{}». السعر الحالي {} ج.م","You've been outbid on \"{}\". Current price EGP {}"],
 ["تم إلغاء مزاد «{}»: {}","The auction for \"{}\" was cancelled: {}"],
 ["بدأ مزاد «{}»","The auction for \"{}\" has started"],
 ["مبروك! فزت بمزاد «{}» بسعر {} ج.م. ادفع خلال {} ساعة.","Congratulations! You won \"{}\" for EGP {}. Pay within {} hours."],
 ["انتهى مزاد «{}». شكرًا لمشاركتك.","The auction for \"{}\" has ended. Thanks for taking part."],
 ["لم يتم سداد قيمة المزاد في الطلب {} خلال المهلة. سُجلت مخالفة على حسابك.","The auction amount for order {} wasn't paid in time. A strike was recorded on your account."],
 ["فرصة ثانية: أصبحت الفائز بمزاد «{}» بمزايدتك {} ج.م بعد عدم سداد الفائز الأول.","Second chance: you're now the winner of \"{}\" with your bid of EGP {} after the first winner didn't pay."],
 ["تم حل النزاع {}: {}","Dispute {} resolved: {}"],
 ["تم تجاوز مزايدتك (أو حدك الآلي) في «{}». السعر الحالي {} ج.م","Your bid (or auto-bid max) on \"{}\" was exceeded. Current price EGP {}"],
 ["وصل المزاد على «{}» إلى حدك الأقصى الآلي وتم تجاوزه. ارفع الحد إن أردت.","The auction for \"{}\" passed your auto-bid max. Raise it if you wish."],
 ["قبل التاجر عرضك {} ج.م على «{}». أكمل الشراء خلال {} ساعة.","The seller accepted your offer of EGP {} on \"{}\". Complete the purchase within {} hours."],
 ["رفض التاجر عرضك على «{}»: {}","The seller declined your offer on \"{}\": {}"],
 ["رفض التاجر عرضك على «{}»","The seller declined your offer on \"{}\""],
 ["عرض مضاد من التاجر: {} ج.م على «{}»","Seller counter-offer: EGP {} on \"{}\""],
 ["رد التاجر على استفسارك بخصوص «{}»","The seller replied to your question about \"{}\""],
 ["تم تأكيد موعد معاينة «{}» يوم {} الساعة {}","Viewing of \"{}\" confirmed for {} at {}"],
 ["اعتذر التاجر عن موعد المعاينة: {}","The seller declined the viewing: {}"],
 ["انتهت صلاحية عرض السعر على «{}»","Your offer on \"{}\" has expired"],
 ["اعتذر المتجر عن استلام قطعتك بالأمانة: {}","The store declined to take your piece on consignment: {}"],
 ["{} رشّح قطعة لطلبك «{}»","{} nominated a piece for your request \"{}\""],
 ["صدر تقرير الخبير على «{}»: {}","The expert report on \"{}\" is ready: {}"],
 ["قطعة جديدة من {}: {}","New piece from {}: {}"],
 ["قطعة جديدة في {}: {}","New piece in {}: {}"],
 ["قطعة جديدة تطابق بحثك المحفوظ «{}»: {}","New piece matching your saved search \"{}\": {}"],
 ["تحديث الشحنة {}: {}","Shipment update {}: {}"],
 ["رد فريق الدعم على تذكرتك {}","Support replied to your ticket {}"],
 ["تم إغلاق تذكرتك {} كمحلولة","Your ticket {} was closed as resolved"],
 ["تذكير: مزاد «{}» يبدأ خلال {} دقائق","Reminder: the auction for \"{}\" starts in {} minutes"],
 ["تذكير: مزاد «{}» ينتهي خلال {} دقائق — السعر الحالي {} ج.م","Reminder: the auction for \"{}\" ends in {} minutes — current price EGP {}"],
 ["تحرّك السعر في «{}» إلى {} ج.م","The price on \"{}\" moved to EGP {}"],
 ["أُعيد تأمين المزايدة {} ج.م على «{}»","Your bid deposit of EGP {} on \"{}\" was released"],
 ["رسالة من التاجر بخصوص «{}»","Message from the seller about \"{}\""],
 ["صورة من التاجر بخصوص «{}»","Photo from the seller about \"{}\""],
 ["لم تُرسل صورتك في محادثة «{}»: {}","Your photo in the \"{}\" chat wasn't delivered: {}"],
 ["وصل سعر «{}» إلى {} ج.م — السعر اللي طلبته {} ج.م.","\"{}\" reached EGP {} — your target was EGP {}."],
 ["القطعة «{}» لم تعد متاحة، وأُلغي تنبيه السعر.","\"{}\" is no longer available, so the price alert was cancelled."],
 ["تم إيقاف متجرك: {}","Your store has been suspended: {}"],
 ["تم توثيق متجرك «{}»","Your store \"{}\" has been verified"],
 ["تم رفض توثيق المتجر: {}","Store verification rejected: {}"],
 ["تمت الموافقة على إعلانك «{}»","Your ad \"{}\" was approved"],
 ["رُفض إعلانك ورُدت الرسوم: {}","Your ad was rejected and the fee refunded: {}"],
 ["طلب جديد (دفع عند الاستلام) {}","New order (cash on delivery) {}"],
 ["طلب مدفوع جديد {} — جهّز الشحن","New paid order {} — prepare for shipping"],
 ["سدد الفائز قيمة المزاد {}","The winner paid for auction order {}"],
 ["تحديث على الطلب {}: {}","Update on order {}: {}"],
 ["طلب إرجاع على {}","Return request on {}"],
 ["نزاع جديد {} على الطلب {}","New dispute {} on order {}"],
 ["انتهى مزاد «{}» بدون مزايدات","The auction for \"{}\" ended with no bids"],
 ["انتهى مزاد «{}» دون بلوغ السعر الاحتياطي","The auction for \"{}\" ended without reaching the reserve"],
 ["انتهى مزاد «{}» بسعر {} — بانتظار سداد الفائز","The auction for \"{}\" ended at {} — awaiting the winner's payment"],
 ["عرض الفرصة الثانية للمزايد التالي في «{}»","Second-chance offer sent to the next bidder on \"{}\""],
 ["لم يسدد الفائز ولا يوجد مزايد بديل في «{}». أعيدت القطعة للعرض.","The winner didn't pay and there's no backup bidder on \"{}\". The piece is back on sale."],
 ["تم اعتماد «{}» ونشره","\"{}\" was approved and published"],
 ["تم رفض «{}»: {}","\"{}\" was rejected: {}"],
 ["مطلوب مستندات لـ «{}»: {}","Documents required for \"{}\": {}"],
 ["تم تعليق «{}»: {}","\"{}\" was suspended: {}"],
 ["تم تحويل التسوية {} بمبلغ {} ج.م","Payout {} of EGP {} has been transferred"],
 ["تم رفض طلب التسوية {}: {}","Payout request {} was rejected: {}"],
 ["عرض سعر جديد {} ج.م على «{}»","New offer of EGP {} on \"{}\""],
 ["قبل المشتري عرضك المضاد على «{}»","The buyer accepted your counter-offer on \"{}\""],
 ["رفض المشتري العرض المضاد على «{}»","The buyer rejected your counter-offer on \"{}\""],
 ["رسالة جديدة من مشترٍ بخصوص «{}»","New message from a buyer about \"{}\""],
 ["طلب معاينة «{}» يوم {} الساعة {}","Viewing request for \"{}\" on {} at {}"],
 ["ألغى المشتري موعد معاينة «{}»","The buyer cancelled the viewing of \"{}\""],
 ["طلب بيع بالأمانة جديد من {}","New consignment request from {}"],
 ["مشترٍ يبحث عن: {}","A buyer is looking for: {}"],
 ["أكد المشتري استلام الطلب {} وقبوله","The buyer confirmed receipt and acceptance of order {}"],
 ["مزاد كتالوج جديد يقبل الترشيحات: {}","New catalog auction open for nominations: {}"],
 ["بيعت قطعة أمانة ({}). مستحق المالك {} ج.م","A consignment piece sold ({}). Owner's due: EGP {}"],
 ["صورة جديدة من مشترٍ بخصوص «{}»","New photo from a buyer about \"{}\""],
 /* ledger notes */
 ["عمولة المنصة {}%","Platform commission {}%"],
 ["اشتراك {} شهري","{} plan, monthly"],
 ["اشتراك {} سنوي","{} plan, yearly"],
 ["إعلان مميز: {}","Featured listing: {}"],
 ["تحصيل عبر بوابة الدفع ({}) بعد خصم تأمين {}","Collected via payment gateway ({}) after deposit credit {}"],
 ["تحصيل عبر بوابة الدفع ({})","Collected via payment gateway ({})"],
 ["تسوية مستحقات {} — {}","Seller payout {} — {}"],
 ["تسوية مستحقات {}","Seller payout {}"],
 ["تسوية مالك الأمانة {} — {}","Consignment owner payout {} — {}"],
 ["رسوم رأي خبير {} (حصة المنصة {})","Expert opinion fee {} (platform share {})"],
 ["تأمين مزايدة — {}","Bid deposit — {}"],
 ["حجز بانر الرئيسية {} يوم","Homepage banner booking, {} days"],
 ["حجز بانر قسم {} يوم","Category banner booking, {} days"],
 ["بانر الرئيسية {} أيام","Homepage banner, {} days"],
 ["قرار نزاع لصالح المشتري {}","Dispute decision in buyer's favour {}"],
 /* search understanding & tips */
 ["الحد الأقصى للسعر {}","Max price {}"],
 ["الحد الأدنى للسعر {}","Min price {}"],
 ["المحافظة: {}","Governorate: {}"],
 ["نسبة المرتجعات والنزاعات مرتفعة ({}%) — أضف صورًا للعيوب بوضوح.","Returns and disputes are high ({}%) — show defects clearly in photos."],
 ["{} مشترٍ حاطط تنبيه سعر على القطعة — خصم بسيط ممكن يبيعها.","{} buyer(s) set a price alert on this piece — a small discount could sell it."],
 ["{} → {}","{} → {}"],
 ["الطلب {} — {}","Order {} — {}"],
 ["{} — {} مزايدة","{} — {} bids"]
];
/* Listing values (seed materials, origins, provenance) */
const ENV = {
 "خشب زان مذهّب وقماش جوبلان":"Gilded beech wood and Gobelin fabric","خشب جوز وصدف":"Walnut wood and mother-of-pearl","كريستال ونحاس":"Crystal and brass","خشب زان وقماش":"Beech wood and fabric","خشب مذهّب وزجاج بلجيكي":"Gilded wood and Belgian glass","بورسلين":"Porcelain","خزف":"Ceramic","خشب جوز ونحاس":"Walnut wood and brass","فضة عيار 800":"800 silver","معدن وجلد":"Metal and leather","فضة عيار 900":"900 silver","فضة":"Silver","زيت على توال":"Oil on canvas","ورق":"Paper","برونز على قاعدة رخام":"Bronze on a marble base","نحاس":"Brass","خشب وصدف":"Wood and mother-of-pearl","خشب خرط":"Turned wood","رخام وبرونز":"Marble and bronze","خشب وباكاليت":"Wood and Bakelite","خشب ونحاس":"Wood and brass","ورق وجلد":"Paper and leather","ذهب":"Gold","معدن ولاكيه":"Metal and lacquer","فضة وعقيق":"Silver and agate","بورسلين مذهّب":"Gilded porcelain","رخام ونحاس":"Marble and brass",
 "فرنسا":"France","مصر":"Egypt","التشيك":"Czech Republic","إيطاليا":"Italy","الصين":"China","ألمانيا":"Germany","سويسرا":"Switzerland","إنجلترا":"England","سوريا":"Syria","هولندا":"Netherlands","الولايات المتحدة":"United States","اليمن":"Yemen",
 "من مقتنيات خاصة":"Private collection","فاتورة شراء سابقة ومستندات ملكية":"Previous purchase invoice and ownership documents","غير معروف بدقة":"Not precisely known","بيع بالأمانة لصالح مالك خاص عبر المتجر":"Sold on consignment for a private owner via the store",
 "مقاس 20":"Size 20","ألبوم 60 طابع":"Album of 60 stamps","—":"—"
};
const ENU = [[/^حوالي (\d+) سنة$/, 'About $1 years'], [/قطر/g, 'Diameter'], [/ارتفاع/g, 'Height'], [/(\d)\s*سم/g, '$1 cm'], [/(\d)\s*كجم/g, '$1 kg'], [/(\d)\s*جم/g, '$1 g'], [/مقاس (\d+)/g, 'Size $1'], [/ألبوم (\d+) طابع/g, 'Album of $1 stamps']];
const AR_RX = /[؀-ۿ]/;
Object.assign(EN, EN2, ENV);
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ENT_RX = ENT.map(([a, e]) => ({ re:new RegExp('^' + a.split('{}').map(escRx).join('([\\s\\S]*?)') + '$'), e, lit:a.replace(/\{\}/g, '').length })).sort((x, y) => y.lit - x.lit);
/** Add more Arabic→English templates after load (feature modules). */
function addENT(list){ list.forEach(([a, e]) => ENT_RX.push({ re:new RegExp('^' + a.split('{}').map(escRx).join('([\\s\\S]*?)') + '$'), e, lit:a.replace(/\{\}/g, '').length })); ENT_RX.sort((x, y) => y.lit - x.lit); }
function nameEN(s){ if (!db) return ''; const p = db.products.find(x => x.title_ar === s && x.title_en); if (p) return p.title_en; const st = db.stores.find(x => x.name_ar === s && x.name_en); if (st) return st.name_en; const c = db.categories.find(x => x.name_ar === s && x.name_en); if (c) return c.name_en; return ''; }
/** Translate any Arabic UI string to English (no-op in Arabic). Unknown text is returned unchanged. */
function enText(s, depth = 0){
  if (s == null) return s; s = String(s); if (!AR_RX.test(s)) return s;
  if (EN[s]) return EN[s];
  const nm = nameEN(s); if (nm) return nm;
  if (depth < 4) for (const r of ENT_RX){ const m = s.match(r.re); if (m){ let i = 1; return r.e.replace(/\{\}/g, () => enText(m[i++], depth + 1)); } }
  let u = s; ENU.forEach(([re, f]) => { u = u.replace(re, f); }); if (!AR_RX.test(u)) return u;
  if (depth < 4){ const parts = s.split(/( — | • |، |: | \/ )/); if (parts.length > 1){ const t = parts.map((x, i) => i % 2 ? (x === '، ' ? ', ' : x) : enText(x, depth + 1)); if (!t.some(x => AR_RX.test(x))) return t.join(''); } }
  return s;
}
function TX(s){ return LANG === 'en' ? enText(s) : s; }
const SEP = () => LANG === 'en' ? ', ' : '، ';
/** Field with an optional English twin: o[f] / o[f + '_en']. */
function LS(o, f){ if (!o) return ''; return LANG === 'en' && o[f + '_en'] ? o[f + '_en'] : (o[f] || ''); }

/* ---------- English content for platform-authored seed data ---------- */
const SEED_EN = {
 stores:{
  s1:{ desc_en:'Specialists in French and Italian furniture and crystal chandeliers since 1978.', specialties_en:'French and Italian furniture, crystal chandeliers', address_en:'26th of July St., Zamalek', story_en:'Hajj Abdallah El-Sayrafi opened the shop on 26th of July Street in 1978 with three pieces of French furniture bought at an old palace auction. Today his son Magdy runs it and keeps a paper ledger of every piece that has passed through the shop since it opened.' },
  s2:{ desc_en:'Antique clocks and watches, European porcelain and rare collectibles.', specialties_en:'Antique clocks, European porcelain', address_en:'Raml Station', story_en:'A family-run Alexandrian collectibles house specialising in European clocks and porcelain, with a watch repair workshop attached to the shop.' },
  s3:{ desc_en:'Silverware and paintings by Egyptian and foreign artists.', specialties_en:'Silverware, oil paintings', address_en:'Dokki', story_en:'The shop combines hallmarked Egyptian silver with paintings by Egyptian artists, and works with art critics to prepare documented opinions on paintings.' },
  s4:{ desc_en:'Brassware, lanterns and tradable heritage crafts.', specialties_en:'Brassware, mother-of-pearl, arabesque', address_en:'Al-Moez St., Gamaleya', story_en:'A small shop in the heart of Al-Moez Street specialising in brassware and heritage woodwork that is legal to trade.' },
  s5:{ desc_en:'Vintage decor, radios and classic devices.', address_en:'Attarin' },
  s6:{ desc_en:'Coins, stamps and collectibles for hobbyists and collectors.', specialties_en:'Coins, stamps', address_en:'Attarin St.', story_en:'A store for collectors of coins and stamps, showing every piece with clear photos of both sides and any available inspection certificates.' }
 },
 storeCommon:{ returnPolicy_en:'Returns within the legal period, provided the piece is intact.', shipping_en:'Insured shipping to all governorates.' },
 stories:{
  p1:'This fauteuil arrived in Cairo with the furniture of a Garden City villa in the 1940s and stayed in the family salon until the shop bought it in 2019 with a purchase invoice. It was reupholstered in Gobelin fabric while keeping the frame\'s original gilding.',
  p2:'The buffet was made in a Gamaleya workshop for a family of Mousky merchants, and the workshop\'s stamp is carved on its back. The mother-of-pearl inlay is entirely handmade, and the piece has never been offered for sale before.',
  p3:'This chandelier lit the reception hall of a downtown building until its renovation. It was taken apart piece by piece, the crystal cleaned and only the wiring replaced, keeping the brass frame.',
  p6:'A tea set an Alexandrian lady inherited from her grandmother, used only on special occasions, so it is almost complete. The green mark under each piece is clear and photographed.',
  p8:'A wall clock an Egyptian engineer bought during his studies in Germany; it kept running in his Shubra home for decades. Its last service was by a watchmaker in Ataba, and the service invoice is attached.',
  p9:'A pocket watch given as a graduation gift to a doctor in the 1930s, with a French dedication engraved inside the case. An independent watch expert\'s opinion is attached.',
  p11:'A silver tray bearing the Egyptian Assay Office hallmark, part of a 1950s bride\'s trousseau. Cleaned carefully without machine polishing to preserve its engraving.',
  p13:'A painting by a pioneer of Egyptian realism that hung in a law office in Manial from the 1970s. The signature is clear at bottom right, and an art critic\'s opinion is attached.',
  p18:'A mashrabiya removed, with a permit, from an old house in Al-Khalifa before its demolition; the owner sold it under an attached contract. The wood is hand-turned and only needs a protective coat.',
  p25:'A King Fuad gold pound from an Alexandrian coin collector\'s collection, documented with an inspection certificate from an independent coin expert, a copy of which is attached.'
 },
 experts:{ ex1:'Watch and precision-instrument expert — 25 years in repair and appraisal', ex2:'Silverware and hallmark expert — former inspection committee member', ex3:'Critic and expert in paintings and modern art', ex4:'Coin and stamp expert — collector and appraiser' },
 events:{ ev_seed1:{ title_en:'Winter auction of home antiques and silverware', desc_en:'A curated catalog from three verified stores. Lots are shown in sequence, 10 minutes each, on a unified timer.' } },
 banners:{ bn_seed1:{ title_en:'Original Bohemian chandeliers from Khedivial Cairo collections', subtitle_en:'Zamalek Antiques — since 1978' } },
 articles:{
  ar1:{ title_en:'How to identify hallmarked Egyptian silver', excerpt_en:'A short guide to reading Egyptian Assay Office hallmarks on silverware, and what the fineness numbers and symbols mean.', body_en:['Silver made in Egypt carries an official hallmark showing its fineness and the assay office. The most common finenesses among collectibles are 800 and 900, shown as numbers in a small frame next to the office symbol.','Don\'t rely on the hallmark alone; some pieces were re-stamped or had parts added later. Check the consistency of the workmanship, any recent soldering, and the weight of the piece relative to its size.','When buying on Antikat Market, check the documentation status on the piece page, and request an independent silver expert\'s opinion for high-value pieces before paying.'] },
  ar2:{ title_en:'German wall clocks: what to check before buying', excerpt_en:'Pendulum, movement and wooden case: practical points that protect you from buying a clock that needs costly repairs.', body_en:['Ask the seller for a short video of the clock running, and ask about its last service and the watchmaker who did it.','Compare the movement numbers with the stated model; a modern replacement movement greatly reduces value even if the case is old.','Inspect the back of the case: fresh paint or new screws indicate restoration, which is not a defect if clearly stated in the description.'] },
  ar3:{ title_en:'Law 117 of 1983: what can be traded?', excerpt_en:'A simple explanation of the difference between tradable collectibles and protected antiquities, and why some listings are held for review.', body_en:['The Antiquities Protection Law prohibits trading protected antiquities, and the platform is bound not to list any piece suspected of falling under it.','That is why high-risk pieces — such as old coins, manuscripts and some heritage collectibles — go through legal review, and the seller is asked for ownership and provenance documents.','This article is general awareness, not legal advice; the final decision in any case rests with the competent authorities.'] }
 }
};
function applySeedEN(d){
  let ch = false; const set = (o, k, v) => { if (o && v && !o[k]){ o[k] = v; ch = true; } };
  Object.entries(SEED_EN.stores).forEach(([id, f]) => { const s = d.stores.find(x => x.id === id); if (!s) return; Object.entries(f).forEach(([k, v]) => set(s, k, v)); Object.entries(SEED_EN.storeCommon).forEach(([k, v]) => set(s, k, v)); });
  Object.entries(SEED_EN.stories).forEach(([id, v]) => set(d.products.find(x => x.id === id), 'story_en', v));
  Object.entries(SEED_EN.experts).forEach(([id, v]) => set((d.experts || []).find(x => x.id === id), 'bio_en', v));
  Object.entries(SEED_EN.events).forEach(([id, f]) => { const e = (d.events || []).find(x => x.id === id); Object.entries(f).forEach(([k, v]) => set(e, k, v)); });
  Object.entries(SEED_EN.banners).forEach(([id, f]) => { const b = (d.banners || []).find(x => x.id === id); Object.entries(f).forEach(([k, v]) => set(b, k, v)); });
  Object.entries(SEED_EN.articles).forEach(([id, f]) => { const a = (d.articles || []).find(x => x.id === id); Object.entries(f).forEach(([k, v]) => set(a, k, v)); });
  /* seed product English description built from English listing values */
  d.products.filter(p => /^p\d+$/.test(p.id) && !p.descEnFixed).forEach(p => {
    const v = x => enText(x) === x && AR_RX.test(x || '') ? '' : enText(x);
    const parts = [p.title_en + '.', 'Condition: ' + CONDITIONS[p.condition][1] + '.'];
    if (v(p.material)) parts.push('Material: ' + v(p.material) + '.'); if (v(p.origin)) parts.push('Stated country of origin: ' + v(p.origin) + '.'); if (v(p.age)) parts.push('Approximate age as stated by the seller: ' + v(p.age) + '.');
    parts.push('The piece can be viewed in store before purchase.');
    p.desc_en = parts.join(' '); p.descEnFixed = true; ch = true; });
  return ch;
}
const _migrateV7 = migrate;
migrate = function(d){ let ch = _migrateV7(d); if (applySeedEN(d)) ch = true; return ch; };

/* ---------- English answers for the help assistant ---------- */
const _chatAR = AI.chat.bind(AI);
AI.chat = function(msg){
  if (LANG !== 'en') return _chatAR(msg);
  const n = normAr(msg); const s = db.settings; const has = (...w) => w.some(x => n.includes(normAr(x)));
  if (has('return','refund','ارجاع','رجع','مرتجع')) return `You can request a return within ${s.returnDays} days of delivery from "My orders". The seller reviews it, and if they decline you can open a dispute for the platform to decide.`;
  if (has('ship','deliver','شحن','توصيل')) return `Shipping within the same governorate is EGP ${s.shippingSameGov}, and EGP ${s.shippingOtherGov} to other governorates, per store. Track the parcel with the tracking number on the order page.`;
  if (has('auction','bid','مزاد','مزايده')) return `To join an auction: verify your account (phone and ID) from "My account", register for the auction and press "Bid". Any bid in the last ${s.antiSnipeSeconds / 60} minutes extends the auction by ${s.antiSnipeExtendSeconds / 60} minutes. The winner pays within ${s.auctionPaymentHours} hours, and non-payment records a strike.`;
  if (has('pay','card','wallet','cash','installment','دفع','فيزا','كاش')) return `Payment methods: bank card via a licensed gateway, mobile wallet, payment reference code, consumer-finance installments, and cash on delivery${s.codEnabled ? ' up to EGP ' + s.codMax : ' (currently unavailable)'}. The platform never stores card data.`;
  if (has('original','authentic','fake','age','اصلي','تقليد')) return 'The platform doesn\'t certify authenticity or age. Check the documentation status and the piece passport, request an independent expert opinion for valuable pieces, and view the piece before buying.';
  if (has('antiquit','pharaoh','law','اثار','اثري','قانون')) return 'Trading protected antiquities is prohibited under Antiquities Protection Law No. 117 of 1983 and its amendments. Suspected pieces are held until ownership and provenance documents are verified. You can report a listing from its page.';
  if (has('sell','store','shop','subscription','بيع','متجر')) return 'To open a store: choose "Open your store", enter your shop details and pick a plan (' + s.plans.map(p => p.name_ar + ' EGP ' + p.priceMonthly).join(' / ') + '), then upload verification documents. Direct-sale commission is ' + s.commissionDirect + '% and auctions ' + s.commissionAuction + '%.';
  if (has('cancel','الغاء')) return 'You can cancel an order before it ships from the order page; the amount is refunded to the same payment method. Auction orders can\'t be cancelled by the buyer.';
  if (has('complain','dispute','problem','scam','شكوي','نزاع')) return 'Open a dispute from the order page and choose the reason. The seller\'s payout is frozen until customer support decides.';
  const r = Catalog.list({ q:msg }).list.slice(0, 3);
  if (r.length) return 'I found pieces that may suit you:\n' + r.map(p => '• ' + L(p, 'title') + ' — ' + fmtEGP(priceNow(p)) + '  (#/p/' + p.id + ')').join('\n');
  return 'I didn\'t quite get that. Ask me about shipping, payment, returns, auctions or opening a store — or describe the piece you\'re looking for.';
};
/* English price words in search ("under 25k", "over 10000", "cheap", "auction") */
const _parseQueryAR = parseQuery;
parseQuery = function(q){
  const out = _parseQueryAR(q); const s = String(q || '').toLowerCase();
  const num = v => { let x = parseFloat(v); if (/k$/.test(v)) x *= 1000; return x; };
  let m = s.match(/(?:under|below|less than|max|up to)\s*(\d+(?:\.\d+)?k?)/); if (m && out.max == null){ out.max = num(m[1]); out.notes.push('الحد الأقصى للسعر ' + out.max); }
  m = s.match(/(?:over|above|more than|min|from)\s*(\d+(?:\.\d+)?k?)/); if (m && out.min == null){ out.min = num(m[1]); out.notes.push('الحد الأدنى للسعر ' + out.min); }
  if (/\bauctions?\b/.test(s) && !out.type){ out.type = 'auction'; out.notes.push('مزادات فقط'); }
  const STOP_EN = ['under','below','less','than','max','up','to','over','above','more','min','from','old','vintage','antique','the','a','an','for','with','in','of','and','or','egp','k','auction','auctions','cheap','i','want','looking','need'];
  out.terms = out.terms.filter(t => !(t.length === 1 && /^[a-z0-9.]+$/.test(t[0]) && (STOP_EN.includes(t[0]) || /^\d/.test(t[0]))));
  return out;
};

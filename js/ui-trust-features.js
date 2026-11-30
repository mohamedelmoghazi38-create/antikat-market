/* =====================================================================
   ANTIKAT MARKET — UI for trust & story features (نسخة 19)
   ===================================================================== */
ICON.mic = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>';
ICON.pin = '<path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>';
const fmtDur = s => { s = Math.max(0, Math.round(s || 0)); return fmtNum(Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0').replace(/\d/g, c => fmtNum(+c)); };
document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && ACT[el.dataset.input]) run(() => ACT[el.dataset.input](el, e)); });

/* ---------- message kinds rendered inside the chat ---------- */
const REPLY_TO = {};
const TF_KINDS = {
  pin(t, m, u){
    const other = m.by !== u.id;
    return `<div class="pin-wrap"><div class="pin-img">${imgHTML(m.img)}<i class="pin-dot" style="left:${m.x}%;top:${m.y}%"></i></div>
      <div class="pin-q">📍 ${esc(m.text)}</div>${other ? `<button type="button" class="chip" data-act="replyPin" data-tid="${t.id}" data-mid="${m.id}">↩ ${T('رد على النقطة دي')}</button>` : ''}</div>`;
  },
  voice(t, m, u){
    if (m.review === 'rejected') return `<div class="img-hold bad">⛔ ${T('الرسالة الصوتية ماوصلتش')}<div class="small">${esc(T(IMG_REJECT_REASONS[m.rejectReason] || ''))}${m.rejectNote ? ' — ' + esc(m.rejectNote) : ''}</div></div>`;
    if (!imgVisible(m, u, t)) return `<div class="img-hold">🛡️ ${T('رسالة صوتية قيد المراجعة')}<div class="small">${T('بتوصل بعد مراجعة فريق المنصة لحماية الطرفين.')}</div></div>`;
    return `<div class="voice-msg">🎤 <audio controls preload="none" data-idb="${esc(m.img)}"></audio><span class="small">${fmtDur(m.dur)}</span></div>${m.review === 'pending' ? `<div class="img-flag">🛡️ ${T(m.by === u.id ? 'قيد المراجعة — لسه ماوصلتش للطرف التاني' : 'قيد المراجعة')}</div>` : ''}`;
  },
  agreement(t, m, u){
    const a = Agreements.get(m.ref); if (!a) return `<div class="muted small">${T('اتفاق مش متاح')}</div>`;
    const side = threadSide(t, u); const p = db.products.find(x => x.id === a.productId) || {};
    const del = a.delivery === 'pickup' ? T('استلام من المحل') : T('شحن') + ' — ' + T(a.payer === 'seller' ? 'الشحن على التاجر' : 'الشحن على المشتري');
    let act = '';
    if (a.status === 'proposed' && side !== a.side && (side === 'buyer' || side === 'seller')) act = `<button class="btn sm primary" data-act="agrAccept" data-id="${a.id}">${T('موافق على الاتفاق')}</button><button class="btn sm" data-act="agrNew" data-tid="${t.id}" data-from="${a.id}">${T('اقترح تعديل')}</button>`;
    else if (a.status === 'proposed' && side === a.side) act = `<button class="btn sm" data-act="agrCancel" data-id="${a.id}">${T('إلغاء الاتفاق')}</button>`;
    else if (a.status === 'agreed' && side === 'buyer') act = `<button class="btn sm gold" data-act="agrBuy" data-id="${a.id}">${T('اشتري بالشروط دي')}</button><span class="small">${T('المهلة')}: <b class="cd-inline" data-end="${a.payBy}">${cdText(a.payBy)}</b></span>`;
    else if (a.status === 'used' && a.orderId) act = `<a class="btn sm" href="#/order/${a.orderId}">${T('الطلب')} ${a.orderId}</a>`;
    return `<div class="chat-card agr-card"><div class="cc-h">📝 ${T('اتفاق مكتوب')} — ${esc(L(p, 'title'))}</div><div class="cc-amt">${fmtEGP(a.price)}</div>
      <dl class="agr-dl"><dt>${T('الاستلام')}</dt><dd>${esc(del)}</dd><dt>${T('العيوب اللي اتقالت')}</dt><dd>${esc(a.defects || T('مفيش عيوب مذكورة'))}</dd><dt>${T('الإرجاع')}</dt><dd>${esc(T(a.returns === 'as_is' ? 'بحالتها: مفيش إرجاع إلا لو القطعة مختلفة عن الوصف أو العيوب المذكورة' : 'سياسة المنصة العادية'))}</dd>${a.notes ? `<dt>${T('ملاحظات')}</dt><dd>${esc(a.notes)}</dd>` : ''}</dl>
      <div>${pill(AGR_STATUS, a.status)} <span class="small muted">${T('اقترحه')}: ${T(a.side === 'buyer' ? 'المشتري' : 'التاجر')}</span></div>${act ? `<div class="cc-act">${act}</div>` : ''}</div>`;
  }
};
function replyQuote(t, mid){
  const q = t.messages.find(x => x.id === mid); if (!q) return '';
  return `<div class="reply-q">${q.kind === 'pin' ? `<span class="rq-img">${imgHTML(q.img)}<i class="pin-dot" style="left:${q.x}%;top:${q.y}%"></i></span>` : ''}<span class="small">↩ ${esc((q.text || '').slice(0, 80))}</span></div>`;
}
function scamBanner(t, m, u){
  if (m.by === u.id || (m.kind && m.kind !== 'pin') || !(m.scam || scamHit(m.text))) return '';
  return `<div class="scam-warn" role="alert">⚠️ <b>${T('تنبيه أمان')}</b> — ${T('طلب الدفع أو العربون برّه المنصة أسلوب نصب مشهور. ادفع من داخل أنتيكات ماركت بس: فلوسك بتفضل محفوظة لحد ما تستلم القطعة وتفحصها.')} <button type="button" class="chip" data-act="scamReport" data-by="${m.by}" data-tid="${t.id}">${T('بلّغ')}</button></div>`;
}
function tfComposerExtras(t, u, pre){
  const p = db.products.find(x => x.id === t.productId) || {}; const side = threadSide(t, u);
  const canAgree = (side === 'buyer' || side === 'seller') && p.saleType === 'fixed' && p.stock > 0 && isPublic(p);
  const rq = REPLY_TO[t.id] ? t.messages.find(x => x.id === REPLY_TO[t.id]) : null;
  return `${rq ? `<div class="reply-chip">↩ ${T('بترد على')}: ${esc((rq.text || '').slice(0, 50))} <button type="button" data-act="replyCancel" data-tid="${t.id}" aria-label="${T('إلغاء')}">×</button></div>` : ''}${canAgree ? `<div class="qr-row"><button type="button" class="chip" data-act="agrNew" data-tid="${t.id}">📝 ${T('اكتب الاتفاق')}</button></div>` : ''}`;
}
ACT.replyPin = el => { REPLY_TO[el.dataset.tid] = el.dataset.mid; render(); setTimeout(() => { const i = document.querySelector(`.composer input[data-tid="${el.dataset.tid}"]`); if (i) i.focus(); }, 30); };
ACT.replyCancel = el => { delete REPLY_TO[el.dataset.tid]; render(); };
ACT.scamReport = el => { BuyerSvc.report('user', el.dataset.by, 'طلب دفع أو عربون خارج المنصة في المحادثة ' + el.dataset.tid); toast(T('وصل البلاغ لفريق المنصة. ماتدفعش أي حاجة برّه المنصة.'), 'ok'); };

/* ---------- 1) ask about a spot on the photo ---------- */
let PIN = null, GAL_IDX = 0, GAL_PID = null;
const _thumbAct = ACT.thumb;
ACT.thumb = el => { _thumbAct(el); GAL_IDX = +el.dataset.i; GAL_PID = el.dataset.pid; };
ACT.pinStart = el => {
  needLoginAct(); const p = getProduct(el.dataset.id); if (GAL_PID !== p.id) GAL_IDX = 0;
  PIN = { pid:p.id }; paintPin(); const g = document.getElementById('gmain'); if (g) g.scrollIntoView({ block:'center', behavior:'smooth' });
};
function paintPin(){
  const g = document.getElementById('gmain'); if (!g) return;
  g.classList.toggle('pinning', !!PIN); let h = g.querySelector('.pin-hint');
  if (PIN && !h){ g.insertAdjacentHTML('beforeend', `<div class="pin-hint">📍 ${T('اضغط على المكان اللي عايز تسأل عنه')} <button type="button" data-act="pinCancel">${T('إلغاء')}</button></div>`); }
  if (!PIN && h) h.remove();
}
ACT.pinCancel = () => { PIN = null; paintPin(); };
document.addEventListener('click', e => {
  if (!PIN) return; const g = e.target.closest('#gmain'); if (!g || e.target.closest('.pin-hint')) return;
  e.preventDefault(); e.stopPropagation(); const p = getProduct(PIN.pid); if (!p) return;
  const r = g.getBoundingClientRect(); const x = round2((e.clientX - r.left) / r.width * 100), y = round2((e.clientY - r.top) / r.height * 100);
  const img = p.images[Math.min(GAL_IDX, p.images.length - 1)] || p.images[0];
  PIN = null; paintPin();
  modal(`<h3>📍 ${T('اسأل على التفصيلة دي')}</h3><div class="pin-img pin-big">${imgHTML(img)}<i class="pin-dot" style="left:${x}%;top:${y}%"></i></div>
    <form data-form="pinSend" style="margin-top:12px"><input type="hidden" name="pid" value="${p.id}"><input type="hidden" name="img" value="${esc(img)}"><input type="hidden" name="x" value="${x}"><input type="hidden" name="y" value="${y}">
    <div class="field"><label class="f">${T('سؤالك')}</label><textarea class="input" name="text" maxlength="500" placeholder="${T('مثال: الخدش ده عميق؟ ولا ده انعكاس إضاءة؟')}" required></textarea></div>
    <div class="row end"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('ابعت السؤال للتاجر')}</button></div></form>`);
}, true);
FORMS.pinSend = d => {
  const tid = Chat.open(d.pid); Chat.sendPin(tid, { img:d.img, x:d.x, y:d.y, text:d.text }); closeModal(); toast(T('سؤالك وصل للتاجر وعليه علامة على المكان'), 'ok');
  if (window.innerWidth >= 760){ DOCK.open = true; DOCK.tid = tid; saveDock(); renderDock(); } else location.hash = '#/messages/' + tid;
};

/* ---------- product page: extra actions + spoken story ---------- */
const _pdpExtrasBase = pdpExtras;
pdpExtras = function(p, own){
  const base = _pdpExtrasBase(p, own); if (!isPublic(p) || own) return base; const st = getStore(p.storeId);
  return base + `<div class="row tf-row"><button class="btn sm" data-act="pinStart" data-id="${p.id}">${ic('pin', 14)} ${T('اسأل على تفصيلة في الصورة')}</button>${st && st.viewingEnabled ? `<a class="btn sm" href="#/viewing-day?gov=${encodeURIComponent(st.gov)}&pick=${p.id}">🗓️ ${T('ضيفها ليوم معاينة')}</a>` : ''}</div>`;
};
const _storyCardBase = storyCard;
storyCard = function(p){
  let base = _storyCardBase(p);
  const audio = p.storyAudio ? `<div class="story-audio">🎙️ <b>${T('اسمع الحكاية بصوت صاحب المحل')}</b><audio controls preload="none" data-idb="${esc(p.storyAudio)}"></audio><span class="small muted">${fmtDur(p.storyAudioDur)}</span></div>`
    : (L(p, 'story') ? `<div class="story-audio"><button type="button" class="btn sm" data-act="storyTTS" data-id="${p.id}">🔊 ${T('اسمع الحكاية (قراءة آلية)')}</button></div>` : '');
  if (!base && p.storyAudio) base = `<div class="card" style="border-color:var(--gold)"><div class="row" style="gap:8px">${ic('file', 18)}<h3 style="margin:0">${T('حكاية القطعة')}</h3></div></div>`;
  return base ? base.replace(/<\/div>$/, audio + '</div>') : '';
};
ACT.storyTTS = el => {
  if (!('speechSynthesis' in window)) throw new AppError('المتصفح ده مش بيدعم القراءة الآلية.');
  if (speechSynthesis.speaking){ speechSynthesis.cancel(); return; }
  const p = getProduct(el.dataset.id); const lang = LANG === 'en' ? 'en' : 'ar';
  const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(lang));
  if (!v) throw new AppError(lang === 'ar' ? 'المتصفح ده مفيهوش صوت عربي للقراءة الآلية.' : 'This browser has no English voice for reading aloud.');
  const s = new SpeechSynthesisUtterance(L(p, 'story')); s.voice = v; s.lang = v.lang; s.rate = .95; speechSynthesis.speak(s);
};

/* ---------- recorder (voice notes and spoken stories) ---------- */
const REC = { rec:null, chunks:[], start:0, timer:null, target:null, max:60, cancelled:false };
async function recStart(target, max){
  if (REC.rec) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new AppError('المتصفح ده مش بيدعم التسجيل الصوتي.');
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio:true }); } catch(e){ throw new AppError('محتاجين إذن الميكروفون علشان نسجّل.'); }
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType:mime } : undefined);
  Object.assign(REC, { rec, chunks:[], start:now(), target, max, cancelled:false });
  rec.ondataavailable = e => { if (e.data && e.data.size) REC.chunks.push(e.data); };
  rec.onstop = () => { stream.getTracks().forEach(x => x.stop()); clearInterval(REC.timer);
    const blob = new Blob(REC.chunks, { type:rec.mimeType || 'audio/webm' }); const dur = (now() - REC.start) / 1000; const tgt = REC.target, cancelled = REC.cancelled;
    REC.rec = null; recBar(); if (!cancelled) run(() => recDone(tgt, blob, dur)); };
  rec.start(250);
  REC.timer = setInterval(() => { if ((now() - REC.start) / 1000 >= REC.max && REC.rec && REC.rec.state === 'recording') REC.rec.stop(); recBar(); }, 250);
  recBar();
}
function recBar(){
  let el = document.getElementById('rec-bar');
  if (!REC.rec){ if (el) el.remove(); return; }
  if (!el){ el = document.createElement('div'); el.id = 'rec-bar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  const s = (now() - REC.start) / 1000;
  el.innerHTML = `<span class="rec-dot"></span><b>${T('بيسجّل')}</b> <span>${fmtDur(s)} / ${fmtDur(REC.max)}</span><button class="btn sm gold" data-act="recStop">${T(REC.target.kind === 'chat' ? 'إيقاف وإرسال' : 'إيقاف وحفظ')}</button><button class="btn sm" data-act="recCancel">${T('إلغاء')}</button>`;
}
ACT.recStop = () => { if (REC.rec && REC.rec.state === 'recording') REC.rec.stop(); };
ACT.recCancel = () => { if (REC.rec){ REC.cancelled = true; if (REC.rec.state === 'recording') REC.rec.stop(); } };
async function recDone(tgt, blob, dur){
  if (dur < 1 || blob.size < 300) throw new AppError('التسجيل قصير جدًا.');
  if (blob.size > 5e6) throw new AppError('التسجيل كبير جدًا.');
  const ref = await IMG.putBlob(blob);
  if (tgt.kind === 'chat'){
    let r; try { r = Chat.sendVoice(tgt.id, ref, Math.min(60, dur)); } catch(e){ IMG.del(ref); throw e; }
    toast(T(r.pending ? 'الرسالة الصوتية اتبعتت للمراجعة، وهتوصل للطرف التاني بعد الموافقة' : 'الرسالة الصوتية اتبعتت'), r.pending ? '' : 'ok'); setTimeout(scrollChats, 30);
  } else if (tgt.kind === 'story'){
    PF.storyAudio = ref; PF.storyAudioDur = Math.round(dur); PF.voiceTouched = true;
    if (PF.pid && PF.pid !== 'new') SellerSvc.setStoryAudio(PF.pid, ref, dur);
    paintStoryRec(); toast(T('اتسجلت الحكاية بصوتك'), 'ok');
  }
}
ACT.voiceRec = el => recStart({ kind:'chat', id:el.dataset.id }, 60);

/* ---------- 6) seller form: record or upload the spoken story ---------- */
function paintStoryRec(){
  const box = document.getElementById('pf-voice'); if (!box) return;
  box.innerHTML = `<div class="small muted">${T('سجّل الحكاية بصوتك (لحد دقيقة ونص)، والمشتري يسمعها في صفحة القطعة. ماتقولش أرقام تليفون أو حسابات.')}</div>
    <div class="row" style="margin-top:6px"><button type="button" class="btn sm" data-act="storyRec">🎙️ ${T(PF.storyAudio ? 'سجّل من جديد' : 'سجّل الحكاية بصوتك')}</button>
    <label class="btn sm">${T('أو ارفع ملف صوتي')}<input type="file" accept="audio/*" hidden data-change="storyFile"></label>
    ${PF.storyAudio ? `<audio controls preload="none" data-idb="${esc(PF.storyAudio)}"></audio><span class="small muted">${fmtDur(PF.storyAudioDur)}</span><button type="button" class="btn sm danger" data-act="storyDel">${T('حذف')}</button>` : ''}</div>`;
}
ACT.storyRec = () => recStart({ kind:'story' }, 90);
ACT.storyDel = () => { PF.storyAudio = ''; PF.storyAudioDur = 0; PF.voiceTouched = true; if (PF.pid && PF.pid !== 'new') SellerSvc.setStoryAudio(PF.pid, '', 0); paintStoryRec(); };
ACT.storyFile = async el => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  if (!/^audio\//.test(f.type)) throw new AppError('الملف مش ملف صوتي.'); if (f.size > 5e6) throw new AppError('أقصى حجم للملف الصوتي 5 ميجا.');
  const dur = await new Promise(res => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => res(a.duration || 0); a.onerror = () => res(0); a.src = URL.createObjectURL(f); });
  if (dur > 181) throw new AppError('أقصى مدة للحكاية 3 دقايق.');
  await recDone({ kind:'story' }, f, Math.max(1, dur));
};
const _saveProductBase = SellerSvc.saveProduct.bind(SellerSvc);
SellerSvc.saveProduct = function(data, submit){
  const p = _saveProductBase(data, submit);
  if (typeof PF !== 'undefined' && PF.voiceTouched && (PF.pid === 'new' || PF.pid === p.id)){ SellerSvc.setStoryAudio(p.id, PF.storyAudio || '', PF.storyAudioDur || 0); PF.voiceTouched = false; }
  return p;
};

/* ---------- 4) fair-price box inside the offer / counter / agreement forms ---------- */
function fairInner(p, amount){
  const v = fairVerdict(p, amount); const r = v.r;
  const msg = { below_min:T('أقل من أقل عرض مسموح على القطعة دي') + ' (' + fmtEGP(v.min) + ').', low:T('أقل من المعتاد لقطع مشابهة — غالبًا هيترفض أو يرجعلك عرض مضاد.'), fair:T('في النطاق المعتاد لقطع مشابهة — عرض معقول.'), high:T('أعلى من المعتاد لقطع مشابهة.') }[v.key] || '';
  if (!r) return `<div class="small muted">${T('مفيش بيانات كفاية عن أسعار قطع مشابهة.')}</div>`;
  const lo = Math.min(r.low, amount || r.low, p.price) * 0.85, hi = Math.max(r.high, amount || 0, p.price) * 1.1, pos = x => Math.max(0, Math.min(100, (x - lo) / (hi - lo) * 100));
  const start = LANG === 'ar' ? 'right' : 'left';
  return `<div class="fair-bar"><span class="fair-zone" style="${start}:${pos(r.low)}%;width:${pos(r.high) - pos(r.low)}%"></span><i class="fair-mk list" style="${start}:${pos(p.price)}%" title="${T('السعر المعلن')}"></i>${amount ? `<i class="fair-mk you" style="${start}:${pos(amount)}%" title="${T('عرضك')}"></i>` : ''}</div>
    <div class="small"><b>${T('النطاق المعتاد')}:</b> ${fmtEGP(r.low)} – ${fmtEGP(r.high)} <span class="muted">(${r.basis === 'sold' ? T('من') + ' ' + fmtNum(r.n) + ' ' + T('بيع حقيقي على المنصة') : T('من') + ' ' + fmtNum(r.n) + ' ' + T('سعر على المنصة')})</span></div>
    ${amount ? `<div class="small fair-${v.cls}">${esc(msg)}${p.price && amount < p.price ? ' • ' + fmtNum(v.pct) + '% ' + T('أقل من السعر المعلن') : ''}</div>` : ''}<div class="small muted">${T('استرشادي من أسعار المنصة — مش تقييم للقطعة.')}</div>`;
}
function attachFair(p){
  const inp = document.querySelector('#modal input[name="amount"], #modal input[name="price"]'); if (!inp || document.querySelector('#modal .fair')) return;
  inp.dataset.input = 'fairUpd'; inp.dataset.pid = p.id;
  inp.closest('.field, form').insertAdjacentHTML(inp.closest('.field') ? 'afterend' : 'afterbegin', `<div class="fair">${fairInner(p, +inp.value)}</div>`);
}
ACT.fairUpd = el => { const box = document.querySelector('#modal .fair'); if (box) box.innerHTML = fairInner(getProduct(el.dataset.pid), +el.value); };
const _makeOfferUI = ACT.makeOffer; ACT.makeOffer = el => { _makeOfferUI(el); attachFair(getProduct(el.dataset.id)); };
const _counterUI = ACT.ofCounter; ACT.ofCounter = el => { _counterUI(el); const o = db.offers.find(x => x.id === el.dataset.id); if (o) attachFair(getProduct(o.productId)); };

/* ---------- 2) agreement form ---------- */
ACT.agrNew = el => {
  const t = db.threads.find(x => x.id === el.dataset.tid); const p = getProduct(t.productId); const from = el.dataset.from ? Agreements.get(el.dataset.from) : null;
  const of = db.offers.filter(o => o.productId === p.id && o.buyerId === t.buyerId && o.status === 'accepted').sort((a, b) => b.t - a.t)[0];
  const f = from || { price:of ? of.finalPrice : p.price, delivery:'ship', payer:'buyer', defects:'', returns:'standard', notes:'' };
  const opt = (v, cur, l) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${T(l)}</option>`;
  modal(`<h3>📝 ${T('اكتب الاتفاق')}</h3><p class="small muted">${esc(L(p, 'title'))} — ${T('السعر المعلن')} ${fmtEGP(p.price)}. ${T('الاتفاق بيوصل للطرف التاني في المحادثة، ولما يوافق بيبقى جزء من الطلب ومرجع لو حصل خلاف.')}</p>
    <form data-form="agrSave"><input type="hidden" name="tid" value="${t.id}">
    <div class="field"><label class="f">${T('السعر المتفق عليه')}</label><input class="input" type="number" name="price" min="1" max="${p.price}" value="${f.price}" required></div>
    <div class="grid g2"><div class="field"><label class="f">${T('الاستلام')}</label><select class="input" name="delivery">${opt('ship', f.delivery, 'شحن')}${opt('pickup', f.delivery, 'استلام من المحل')}</select></div>
      <div class="field"><label class="f">${T('الشحن على مين؟')}</label><select class="input" name="payer">${opt('buyer', f.payer || 'buyer', 'الشحن على المشتري')}${opt('seller', f.payer, 'الشحن على التاجر')}</select></div></div>
    <div class="field"><label class="f">${T('العيوب اللي اتقالت')}</label><textarea class="input" name="defects" maxlength="600" placeholder="${T('مثال: خدش صغير في الضهر، وحبة كريستال بديلة')}">${esc(f.defects || '')}</textarea></div>
    <div class="field"><label class="f">${T('الإرجاع')}</label><select class="input" name="returns">${opt('standard', f.returns, 'سياسة المنصة العادية')}${opt('as_is', f.returns, 'بحالتها: مفيش إرجاع إلا لو القطعة مختلفة عن الوصف أو العيوب المذكورة')}</select></div>
    <div class="field"><label class="f">${T('ملاحظات (اختياري)')}</label><input class="input" name="notes" maxlength="600" value="${esc(f.notes || '')}"></div>
    <div class="row end"><button type="button" class="btn" data-act="closeModal">${T('إلغاء')}</button><button class="btn primary">${T('ابعت الاتفاق')}</button></div></form>`, { wide:true });
  attachFair(p);
};
FORMS.agrSave = d => { Agreements.propose(d.tid, d); closeModal(); toast(T('الاتفاق اتبعت للطرف التاني في المحادثة'), 'ok'); setTimeout(scrollChats, 30); };
ACT.agrAccept = el => confirmBox(T('بموافقتك الاتفاق ده بيبقى ملزم، وبيتسجل مع الطلب. موافق؟'), () => { Agreements.accept(el.dataset.id); toast(T('تم الاتفاق'), 'ok'); });
ACT.agrCancel = el => confirmBox(T('إلغاء الاتفاق؟'), () => Agreements.cancel(el.dataset.id), { danger:true });
ACT.agrBuy = el => { Agreements.addToCart(el.dataset.id); toast(T('القطعة في السلة بالسعر والشروط المتفق عليها'), 'ok'); location.hash = '#/cart'; };
function agreementCard(o){
  const a = o.agreement; if (!a) return '';
  return `<div class="card agr-order" style="margin-top:12px"><h3>📝 ${T('الاتفاق المكتوب')}</h3><dl class="specs"><dt>${T('السعر المتفق عليه')}</dt><dd>${fmtEGP(a.price)}</dd><dt>${T('الاستلام')}</dt><dd>${esc(a.delivery === 'pickup' ? T('استلام من المحل') : T('شحن') + ' — ' + T(a.payer === 'seller' ? 'الشحن على التاجر' : 'الشحن على المشتري'))}</dd><dt>${T('العيوب اللي اتقالت')}</dt><dd>${esc(a.defects || T('مفيش عيوب مذكورة'))}</dd><dt>${T('الإرجاع')}</dt><dd>${esc(T(a.returns === 'as_is' ? 'بحالتها: مفيش إرجاع إلا لو القطعة مختلفة عن الوصف أو العيوب المذكورة' : 'سياسة المنصة العادية'))}</dd>${a.notes ? `<dt>${T('ملاحظات')}</dt><dd>${esc(a.notes)}</dd>` : ''}<dt>${T('موافقة الطرفين')}</dt><dd>${T('المشتري')} ${fmtDT(a.acceptedBuyer)} • ${T('التاجر')} ${fmtDT(a.acceptedSeller)}</dd></dl></div>`;
}

/* ---------- 8) viewing day ---------- */
const VD = { gov:'', date:'', picks:new Set(), init:false };
function vdStores(gov){ return db.stores.filter(s => s.status === 'active' && s.viewingEnabled && s.gov === gov && db.products.some(p => p.storeId === s.id && isPublic(p))); }
function vdChosenStores(){ const ids = new Set(); VD.picks.forEach(pid => { const p = getProduct(pid); if (p && isPublic(p) && p.storeId) ids.add(p.storeId); }); return [...ids]; }
route('/viewing-day', (_, q) => {
  const u = needLogin();
  if (!VD.init || q.pick){ VD.init = true; if (q.gov) VD.gov = decodeURIComponent(q.gov); if (q.pick){ const pp = getProduct(q.pick); if (pp){ VD.picks.add(pp.id); VD.gov = getStore(pp.storeId).gov; } } }
  const govs = [...new Set(db.stores.filter(s => s.status === 'active' && s.viewingEnabled).map(s => s.gov))];
  if (!VD.gov || !govs.includes(VD.gov)) VD.gov = govs.includes(u.gov) ? u.gov : govs[0];
  const stores = vdStores(VD.gov); [...VD.picks].forEach(pid => { const p = getProduct(pid); if (!p || getStore(p.storeId).gov !== VD.gov) VD.picks.delete(pid); });
  const chosen = vdChosenStores(); const active = Viewings.mine().filter(v => ['requested', 'confirmed'].includes(v.status)).length; const room = db.settings.viewingMaxActive - active;
  const dateSets = chosen.map(id => new Set(Viewings.openDates(getStore(id)))); const dates = chosen.length ? [...dateSets[0]].filter(d0 => dateSets.every(s => s.has(d0))) : [];
  if (!dates.includes(VD.date)) VD.date = dates[0] || '';
  const plan = VD.date ? Viewings.planDay(chosen, VD.date) : [];
  const favs = (db.favs[u.id] || []);
  const storeCards = stores.map(s => { const ps = db.products.filter(p => p.storeId === s.id && isPublic(p)).sort((a, b) => favs.includes(b.id) - favs.includes(a.id));
    return `<div class="card vd-store"><div class="row between"><div><b>${esc(L(s, 'name'))}</b><div class="small muted">${esc(LS(s, 'address'))} • ${(s.viewingDays || []).map(d0 => T(WEEKDAYS[d0])).join(SEP())} • ${fmtNum(s.viewingFrom)}:00–${fmtNum(s.viewingTo)}:00</div></div></div>
      <div class="vd-pieces">${ps.map(p => `<label class="vd-piece ${VD.picks.has(p.id) ? 'on' : ''}"><input type="checkbox" data-change="vdPick" data-id="${p.id}" ${VD.picks.has(p.id) ? 'checked' : ''}><span class="thumb-s">${imgHTML(p.images[0])}</span><span class="small">${favs.includes(p.id) ? '★ ' : ''}${esc(L(p, 'title'))}<br><b>${fmtEGP(priceNow(p))}</b></span></label>`).join('')}</div></div>`; }).join('');
  const timeline = plan.map(it => { const ps = [...VD.picks].map(getProduct).filter(p => p && p.storeId === it.store.id);
    return `<div class="vd-stop ${it.slot ? '' : 'bad'}"><div class="vd-time">${it.slot ? esc(it.slot) : '—'}</div><div><b>${esc(L(it.store, 'name'))}</b><div class="small muted">${esc(LS(it.store, 'address'))}</div><div class="small">${ps.map(p => esc(L(p, 'title'))).join(SEP())}</div>${it.slot ? '' : `<div class="small bad">${T('مفيش ميعاد متاح في المحل ده اليوم ده')}</div>`}</div></div>`; }).join('');
  const ok = plan.length && plan.every(x => x.slot) && chosen.length <= room;
  return `<div class="container" style="max-width:1000px"><h1>🗓️ ${T('يوم معاينة')}</h1><p class="muted">${T('اختار القطع اللي عايز تشوفها في محلات نفس المنطقة، وإحنا نرتبلك مواعيد ورا بعض في يوم واحد ونحجزها كلها مرة واحدة.')}</p>
    <div class="card row" style="gap:10px"><label class="f" style="margin:0">${T('المحافظة')}</label><select class="input" style="width:auto" data-change="vdGov">${govs.map(g => `<option value="${esc(g)}" ${g === VD.gov ? 'selected' : ''}>${esc(govName(g))}</option>`).join('')}</select>
      <span class="small muted">${T('تقدر تحجز لحد')} ${fmtNum(Math.max(0, room))} ${T('محلات')} (${T('عندك')} ${fmtNum(active)} ${T('مواعيد قائمة')})</span></div>
    <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);margin-top:14px;align-items:start">
      <div class="stack">${storeCards || `<div class="card empty">${T('مفيش محلات بتستقبل معاينات في المحافظة دي.')}</div>`}</div>
      <div class="card vd-plan"><h3>${T('خطة اليوم')}</h3>${!chosen.length ? `<p class="small muted">${T('اختار قطعة أو أكتر من المحلات.')}</p>` : dates.length ? `<div class="field"><label class="f">${T('اليوم')}</label><select class="input" data-change="vdDate">${dates.map(d0 => `<option value="${d0}" ${d0 === VD.date ? 'selected' : ''}>${T(WEEKDAYS[new Date(d0 + 'T12:00').getDay()])} ${fmtD(new Date(d0 + 'T12:00').getTime())}</option>`).join('')}</select></div>${timeline}<div class="small muted">${T('بين كل محل والتاني ساعة على الأقل للمشوار.')}</div>
        ${chosen.length > room ? `<div class="notice bad small">${T('عدد المحلات أكتر من المسموح لك دلوقتي.')}</div>` : ''}<div class="field" style="margin-top:8px"><input class="input" id="vd-note" maxlength="200" placeholder="${T('ملاحظة للمحلات (اختياري)')}"></div><button class="btn primary block" data-act="vdBook" ${ok ? '' : 'disabled'}>${T('احجز اليوم كله')}</button>` : `<p class="small bad">${T('مفيش يوم المحلات دي كلها فاتحة فيه للمعاينة خلال الفترة المتاحة. شيل محل أو غيّر القطع.')}</p>`}</div></div></div>`;
});
ACT.vdGov = el => { VD.gov = el.value; VD.picks.clear(); render(); };
ACT.vdDate = el => { VD.date = el.value; render(); };
ACT.vdPick = el => { if (el.checked) VD.picks.add(el.dataset.id); else VD.picks.delete(el.dataset.id); render(); };
ACT.vdBook = () => {
  const plan = Viewings.planDay(vdChosenStores(), VD.date).map(it => ({ storeId:it.store.id, slot:it.slot, pieceIds:[...VD.picks].filter(pid => (getProduct(pid) || {}).storeId === it.store.id) }));
  const note = (document.getElementById('vd-note') || {}).value || '';
  const made = Viewings.requestDay(VD.date, plan, note); VD.picks.clear(); toast(T('اتبعتت طلبات يوم المعاينة للمحلات') + ' (' + fmtNum(made.length) + ')', 'ok'); location.hash = '#/viewings';
};
const _viewingRowsBase = viewingRows;
viewingRows = function(list, side){ const rows = _viewingRowsBase(list, side); list.forEach((v, i) => { const n = (v.pieceIds || []).length; if (n > 1) rows[i][1] += ` <span class="pill gold">+${fmtNum(n - 1)} ${T('قطع')}</span>`; if (v.dayPlan) rows[i][0] += `<div class="small gold">🗓️ ${T('يوم معاينة')}</div>`; }); return rows; };

/* ---------- 9) guess the price ---------- */
let GUESS_ITEM = null, GUESS_PRACTICE = null;
route('/guess', () => {
  const daily = Guess.daily(); if (!daily) return `<div class="container"><div class="card empty">${T('مفيش مبيعات كفاية للعبة لسه.')}</div></div>`;
  const item = GUESS_PRACTICE ? GUESS_PRACTICE.item : daily; const played = GUESS_PRACTICE ? GUESS_PRACTICE.result : Guess.today();
  const rg = Guess.range(item); const cat = getCat(item.catId);
  const head = `<div class="row between"><h1>🎯 ${T('خمّن السعر')}</h1><div class="small">🔥 ${T('أيام ورا بعض')}: <b>${fmtNum(Guess.streak())}</b></div></div><p class="muted">${T('قطعة اتباعت فعلًا على المنصة. خمّن سعرها وشوف قربت قد إيه — وكل يوم قطعة جديدة.')}</p>`;
  const card = `<div class="card guess-card"><div class="guess-img">${imgHTML(item.art)}</div><div class="guess-body"><span class="pill gold">${GUESS_PRACTICE ? T('تمرين') : T('قطعة النهارده')}</span><h2>${esc(T(item.title))}</h2><div class="small muted">${esc(L(cat, 'name'))} • ${T('اتباعت في')} ${new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { month:'long', year:'numeric' }).format(new Date(item.t))}</div>`;
  if (!played){
    const start = Math.round(rg.median / rg.step) * rg.step;
    return `<div class="container" style="max-width:900px">${head}${card}<div class="guess-val" id="guess-val">${fmtEGP(start)}</div>
      <input type="range" class="guess-range" id="guess-in" min="${rg.min}" max="${rg.max}" step="${rg.step}" value="${start}" data-input="guessMove" aria-label="${T('خمّن السعر')}">
      <div class="row between small muted"><span>${fmtEGP(rg.min)}</span><span>${fmtEGP(rg.max)}</span></div><button class="btn gold block" style="margin-top:12px" data-act="guessGo">${T('اكشف السعر')}</button></div></div></div>`;
  }
  const label = played.err <= 10 ? T('ممتاز! عينك خبيرة') : played.err <= 25 ? T('قريب جدًا') : played.err <= 50 ? T('مش بعيد') : T('بعيد شوية — الأسعار دي بتتعلم بالوقت');
  const similar = Catalog.list({ cat:item.catId }).list.slice(0, 4);
  return `<div class="container" style="max-width:900px">${head}${card}
    <div class="guess-result"><div><div class="small muted">${T('السعر الحقيقي')}</div><div class="guess-actual">${fmtEGP(played.actual)}</div></div><div><div class="small muted">${T('تخمينك')}</div><b>${fmtEGP(played.guess)}</b></div><div><div class="small muted">${T('الفرق')}</div><b>${fmtNum(played.err)}%</b></div><div><div class="small muted">${T('درجتك')}</div><b class="gold">${fmtNum(played.score)} / ١٠٠</b></div></div>
    <p><b>${label}</b> — ${T('اتباعت عن طريق')} ${T(item.source === 'auction' ? 'مزاد' : 'سعر ثابت')}. ${T('قطع القسم ده على المنصة اتباعت بين')} ${fmtEGP(rg.lo)} ${T('و')} ${fmtEGP(rg.hi)} (${T('الوسيط')} ${fmtEGP(rg.median)}).</p>
    <div class="row"><button class="btn primary" data-act="guessPractice">${T('قطعة تانية للتمرين')}</button>${GUESS_PRACTICE ? `<button class="btn" data-act="guessDaily">${T('ارجع لقطعة النهارده')}</button>` : ''}<a class="btn" href="#/prices?cat=${item.catId}">${T('أرشيف أسعار القسم')}</a></div></div></div>
    ${similar.length ? `<section class="section"><div class="section-head"><h2>${T('قطع مشابهة معروضة دلوقتي')}</h2></div><div class="grid products">${similar.map(productCard).join('')}</div></section>` : ''}</div>`;
});
ACT.guessMove = el => { const v = document.getElementById('guess-val'); if (v) v.textContent = fmtEGP(+el.value); };
ACT.guessGo = () => {
  const g = +(document.getElementById('guess-in') || {}).value; if (!(g > 0)) throw new AppError('حرّك المؤشر لتخمينك.');
  if (GUESS_PRACTICE){ const r = Guess.score(g, GUESS_PRACTICE.item.price); GUESS_PRACTICE.result = { guess:g, actual:GUESS_PRACTICE.item.price, score:r.score, err:r.err }; }
  else Guess.record(g, Guess.daily());
  render(); window.scrollTo(0, 0);
};
ACT.guessPractice = () => { GUESS_PRACTICE = { item:Guess.practice(GUESS_PRACTICE ? GUESS_PRACTICE.item : Guess.daily()), result:null }; render(); window.scrollTo(0, 0); };
ACT.guessDaily = () => { GUESS_PRACTICE = null; render(); };
function guessTeaser(){
  const item = Guess.daily(); if (!item) return ''; const done = Guess.today();
  return `<section class="section guess-teaser"><a class="card row" href="#/guess" style="gap:16px;flex-wrap:nowrap"><span class="thumb-s guess-thumb">${imgHTML(item.art)}</span><div style="flex:1;min-width:0"><b>🎯 ${T('خمّن السعر — قطعة النهارده')}</b><div class="small muted">${done ? T('نتيجتك النهارده') + ': ' + fmtNum(done.score) + ' / ١٠٠ — ' + T('ارجع بكرة لقطعة جديدة') : T('قطعة اتباعت فعلًا على المنصة. خمّن سعرها وشوف قربت قد إيه.')}</div></div><span class="btn gold sm">${T(done ? 'شوف النتيجة' : 'العب')}</span></a></section>`;
}

/* ---------- after-render hooks: order agreement card, home teaser, seller story recorder, pin mode ---------- */
const _renderV7 = render;
render = function(){
  _renderV7();
  try {
    const path = CURRENT.path || '/';
    if (path === '/' && !document.querySelector('.guess-teaser')){ const h = document.querySelector('.hero.full'); if (h) h.insertAdjacentHTML('afterend', guessTeaser()); }
    if (/^\/order\//.test(path)){ const o = db.orders.find(x => x.id === CURRENT.params.id); const g = document.querySelector('#view .grid.g2'); if (o && o.agreement && g && !document.querySelector('.agr-order')) g.insertAdjacentHTML('afterend', agreementCard(o)); }
    if (/^\/seller\/product\//.test(path)){ const ta = document.getElementById('pf-story'); if (ta && !document.getElementById('pf-voice')){ if (PF.storyAudio === undefined){ const p = getProduct(PF.pid); PF.storyAudio = p ? p.storyAudio || '' : ''; PF.storyAudioDur = p ? p.storyAudioDur || 0 : 0; } ta.insertAdjacentHTML('afterend', '<div id="pf-voice" class="pf-voice"></div>'); paintStoryRec(); } }
    if (/^\/p\//.test(path)){ if (GAL_PID !== CURRENT.params.id){ GAL_IDX = 0; GAL_PID = CURRENT.params.id; } if (PIN && PIN.pid === CURRENT.params.id) paintPin(); else if (PIN) PIN = null; }
  } catch(e){ console.error(e); }
};

/* ---------- English ---------- */
Object.assign(EN, {
  'رد على النقطة دي':'Reply on this spot', 'الرسالة الصوتية ماوصلتش':'Voice note not delivered', 'رسالة صوتية قيد المراجعة':'Voice note under review', 'بتوصل بعد مراجعة فريق المنصة لحماية الطرفين.':'It is delivered after the platform team reviews it, to protect both sides.',
  'قيد المراجعة — لسه ماوصلتش للطرف التاني':'Under review — not delivered yet', 'رسالة صوتية':'Voice note', 'اتفاق مكتوب':'Written agreement', 'اتفاق مش متاح':'Agreement unavailable',
  'استلام من المحل':'In-store pickup', 'الشحن على التاجر':'Seller pays shipping', 'الشحن على المشتري':'Buyer pays shipping', 'موافق على الاتفاق':'Accept agreement', 'اقترح تعديل':'Suggest changes', 'إلغاء الاتفاق':'Cancel agreement',
  'اشتري بالشروط دي':'Buy on these terms', 'المهلة':'Time left', 'الاستلام':'Delivery', 'العيوب اللي اتقالت':'Disclosed defects', 'مفيش عيوب مذكورة':'No defects stated', 'الإرجاع':'Returns',
  'بحالتها: مفيش إرجاع إلا لو القطعة مختلفة عن الوصف أو العيوب المذكورة':'As is: no returns unless the piece differs from the description or the stated defects', 'سياسة المنصة العادية':'Standard platform policy',
  'اقترحه':'Proposed by', 'المشتري':'Buyer', 'التاجر':'Seller', 'تنبيه أمان':'Safety alert', 'طلب الدفع أو العربون برّه المنصة أسلوب نصب مشهور. ادفع من داخل أنتيكات ماركت بس: فلوسك بتفضل محفوظة لحد ما تستلم القطعة وتفحصها.':'Asking for payment or a deposit off-platform is a well-known scam. Pay only through Antikat Market: your money is held until you receive and inspect the piece.',
  'بلّغ':'Report', 'بترد على':'Replying to', 'اكتب الاتفاق':'Write the agreement', 'وصل البلاغ لفريق المنصة. ماتدفعش أي حاجة برّه المنصة.':'Your report reached the platform team. Don\'t pay anything off-platform.',
  'اضغط على المكان اللي عايز تسأل عنه':'Tap the spot you want to ask about', 'اسأل على التفصيلة دي':'Ask about this detail', 'سؤالك':'Your question', 'مثال: الخدش ده عميق؟ ولا ده انعكاس إضاءة؟':'e.g. Is this scratch deep, or just a reflection?',
  'ابعت السؤال للتاجر':'Send the question to the seller', 'سؤالك وصل للتاجر وعليه علامة على المكان':'Your question reached the seller, pinned on the spot', 'اسأل على تفصيلة في الصورة':'Ask about a detail in the photo', 'ضيفها ليوم معاينة':'Add to a viewing day',
  'اسمع الحكاية بصوت صاحب المحل':'Hear the story in the shop owner\'s voice', 'اسمع الحكاية (قراءة آلية)':'Listen to the story (read aloud)', 'المتصفح ده مش بيدعم القراءة الآلية.':'This browser doesn\'t support reading aloud.', 'المتصفح ده مفيهوش صوت عربي للقراءة الآلية.':'This browser has no Arabic voice for reading aloud.',
  'المتصفح ده مش بيدعم التسجيل الصوتي.':'This browser doesn\'t support voice recording.', 'محتاجين إذن الميكروفون علشان نسجّل.':'We need microphone permission to record.', 'بيسجّل':'Recording', 'إيقاف وإرسال':'Stop & send', 'إيقاف وحفظ':'Stop & save',
  'التسجيل قصير جدًا.':'The recording is too short.', 'التسجيل كبير جدًا.':'The recording is too large.', 'الرسالة الصوتية اتبعتت للمراجعة، وهتوصل للطرف التاني بعد الموافقة':'Voice note sent for review; it will reach the other party once approved', 'الرسالة الصوتية اتبعتت':'Voice note sent',
  'اتسجلت الحكاية بصوتك':'Your spoken story was saved', 'سجّل رسالة صوتية':'Record a voice note', 'سجّل الحكاية بصوتك (لحد دقيقة ونص)، والمشتري يسمعها في صفحة القطعة. ماتقولش أرقام تليفون أو حسابات.':'Record the story in your voice (up to 90 seconds); buyers hear it on the piece page. Don\'t say phone numbers or account names.',
  'سجّل من جديد':'Record again', 'سجّل الحكاية بصوتك':'Record the story in your voice', 'أو ارفع ملف صوتي':'or upload an audio file', 'الملف مش ملف صوتي.':'The file isn\'t audio.', 'أقصى حجم للملف الصوتي 5 ميجا.':'Maximum audio file size is 5 MB.', 'أقصى مدة للحكاية 3 دقايق.':'Maximum story length is 3 minutes.',
  'أقل من أقل عرض مسموح على القطعة دي':'Below the minimum allowed offer for this piece', 'أقل من المعتاد لقطع مشابهة — غالبًا هيترفض أو يرجعلك عرض مضاد.':'Below what similar pieces usually sell for — likely to be declined or countered.', 'في النطاق المعتاد لقطع مشابهة — عرض معقول.':'Within the usual range for similar pieces — a reasonable offer.', 'أعلى من المعتاد لقطع مشابهة.':'Above the usual range for similar pieces.',
  'مفيش بيانات كفاية عن أسعار قطع مشابهة.':'Not enough price data for similar pieces.', 'عرضك':'Your offer', 'النطاق المعتاد':'Usual range', 'بيع حقيقي على المنصة':'real sales on the platform', 'سعر على المنصة':'prices on the platform', 'أقل من السعر المعلن':'below the listed price', 'استرشادي من أسعار المنصة — مش تقييم للقطعة.':'Indicative, from platform prices — not an appraisal of the piece.',
  'الاتفاق بيوصل للطرف التاني في المحادثة، ولما يوافق بيبقى جزء من الطلب ومرجع لو حصل خلاف.':'The agreement goes to the other party in the chat; once accepted it becomes part of the order and the reference if a dispute arises.', 'السعر المتفق عليه':'Agreed price', 'الشحن على مين؟':'Who pays shipping?',
  'مثال: خدش صغير في الضهر، وحبة كريستال بديلة':'e.g. a small scratch on the back, one replacement crystal', 'ابعت الاتفاق':'Send agreement', 'الاتفاق اتبعت للطرف التاني في المحادثة':'The agreement was sent to the other party in the chat', 'بموافقتك الاتفاق ده بيبقى ملزم، وبيتسجل مع الطلب. موافق؟':'By accepting, this agreement becomes binding and is recorded with the order. Accept?',
  'تم الاتفاق':'Agreement reached', 'إلغاء الاتفاق؟':'Cancel the agreement?', 'القطعة في السلة بالسعر والشروط المتفق عليها':'The piece is in your cart at the agreed price and terms', 'الاتفاق المكتوب':'Written agreement', 'موافقة الطرفين':'Accepted by both',
  'يوم معاينة':'Viewing day', 'اختار القطع اللي عايز تشوفها في محلات نفس المنطقة، وإحنا نرتبلك مواعيد ورا بعض في يوم واحد ونحجزها كلها مرة واحدة.':'Pick the pieces you want to see in shops in the same area, and we\'ll line up back-to-back appointments in one day and book them all at once.',
  'تقدر تحجز لحد':'You can book up to', 'محلات':'shops', 'عندك':'you have', 'مواعيد قائمة':'active appointments', 'مفيش محلات بتستقبل معاينات في المحافظة دي.':'No shops take viewings in this governorate.', 'خطة اليوم':'Day plan', 'اختار قطعة أو أكتر من المحلات.':'Pick one or more pieces from the shops.',
  'مفيش ميعاد متاح في المحل ده اليوم ده':'No free slot at this shop on that day', 'بين كل محل والتاني ساعة على الأقل للمشوار.':'At least an hour between shops for travel.', 'عدد المحلات أكتر من المسموح لك دلوقتي.':'More shops than you\'re allowed right now.', 'ملاحظة للمحلات (اختياري)':'Note to the shops (optional)', 'احجز اليوم كله':'Book the whole day',
  'مفيش يوم المحلات دي كلها فاتحة فيه للمعاينة خلال الفترة المتاحة. شيل محل أو غيّر القطع.':'There\'s no day when all these shops take viewings within the booking window. Remove a shop or change pieces.', 'اتبعتت طلبات يوم المعاينة للمحلات':'Viewing-day requests sent to the shops', 'قطع':'pieces',
  'خمّن السعر':'Guess the price', 'مفيش مبيعات كفاية للعبة لسه.':'Not enough sales for the game yet.', 'أيام ورا بعض':'Day streak', 'قطعة اتباعت فعلًا على المنصة. خمّن سعرها وشوف قربت قد إيه — وكل يوم قطعة جديدة.':'A piece that really sold on the platform. Guess its price and see how close you get — a new piece every day.',
  'تمرين':'Practice', 'قطعة النهارده':'Today\'s piece', 'اتباعت في':'Sold in', 'اكشف السعر':'Reveal the price', 'ممتاز! عينك خبيرة':'Excellent! You have an expert eye', 'قريب جدًا':'Very close', 'مش بعيد':'Not far', 'بعيد شوية — الأسعار دي بتتعلم بالوقت':'A bit off — you learn these prices over time',
  'السعر الحقيقي':'Actual price', 'تخمينك':'Your guess', 'الفرق':'Difference', 'درجتك':'Your score', 'اتباعت عن طريق':'Sold via', 'قطع القسم ده على المنصة اتباعت بين':'Pieces in this category sold on the platform between', 'قطعة تانية للتمرين':'Another piece to practise', 'ارجع لقطعة النهارده':'Back to today\'s piece', 'أرشيف أسعار القسم':'Category price archive',
  'قطع مشابهة معروضة دلوقتي':'Similar pieces on sale now', 'حرّك المؤشر لتخمينك.':'Move the slider to your guess.', 'خمّن السعر — قطعة النهارده':'Guess the price — today\'s piece', 'نتيجتك النهارده':'Your score today', 'ارجع بكرة لقطعة جديدة':'come back tomorrow for a new piece', 'قطعة اتباعت فعلًا على المنصة. خمّن سعرها وشوف قربت قد إيه.':'A piece that really sold on the platform. Guess its price and see how close you get.', 'شوف النتيجة':'See result', 'العب':'Play',
  'اتمسح التسجيل بعد الرفض':'Recording deleted after rejection', 'رسايل وصور قيد المراجعة':'Messages under review'
});
addENT([
  ['التسجيل محتاج مخزن المتصفح، وهو مش متاح هنا.', 'Recording needs browser storage, which isn\'t available here.'],
  ['اكتب سؤالك عن التفصيلة.', 'Write your question about the detail.'], ['السؤال طويل (الحد 500 حرف).', 'The question is too long (500 characters max).'], ['اختار مكان على الصورة.', 'Pick a spot on the photo.'], ['الصورة مش من صور القطعة.', 'That photo isn\'t one of the piece\'s photos.'],
  ['التسجيل مش موجود.', 'Recording not found.'], ['أقصى مدة للرسالة الصوتية دقيقة.', 'Voice notes can be up to one minute.'], ['وصلت للحد اليومي للرسايل الصوتية ({}).', 'You\'ve reached the daily voice-note limit ({}).'],
  ['الاتفاق بين المشتري والتاجر بس.', 'Agreements are only between the buyer and the seller.'], ['القطعة مش متاحة لاتفاق دلوقتي.', 'The piece isn\'t available for an agreement right now.'], ['اكتب السعر المتفق عليه.', 'Enter the agreed price.'], ['السعر المتفق عليه مايزيدش عن السعر المعلن.', 'The agreed price can\'t exceed the listed price.'],
  ['القطعة أمانة، ومينفعش تتباع بأقل من الحد المتفق عليه مع المالك ({} ج.م).', 'This is a consignment piece and can\'t be sold below the minimum agreed with the owner (EGP {}).'], ['اختار طريقة الاستلام.', 'Choose a delivery method.'], ['اختار شروط الإرجاع.', 'Choose the return terms.'],
  ['الاتفاق مش موجود.', 'Agreement not found.'], ['الموافقة من الطرف التاني بس.', 'Only the other party can accept.'], ['الاتفاق ده مش مستني موافقة.', 'This agreement isn\'t awaiting acceptance.'], ['الاتفاق ده مينفعش يتلغى دلوقتي.', 'This agreement can\'t be cancelled now.'], ['الاتفاق مش متفق عليه.', 'The agreement hasn\'t been accepted.'], ['مهلة الشراء بالاتفاق خلصت.', 'The window to buy under this agreement has ended.'],
  ['الاتفاق المكتوب على «{}» انتهت صلاحيته. احذفها من السلة واتفق من جديد.', 'The written agreement on "{}" has expired. Remove it from the cart and agree again.'],
  ['التاجر وافق على الاتفاق المكتوب على «{}». اشتري قبل ما المهلة تخلص.', 'The seller accepted the written agreement on "{}". Buy before the time runs out.'], ['المشتري وافق على الاتفاق المكتوب على «{}»', 'The buyer accepted the written agreement on "{}"'],
  ['رسالة صوتية جديدة من مشترٍ بخصوص «{}»', 'New voice note from a buyer about "{}"'], ['رسالة صوتية من التاجر بخصوص «{}»', 'Voice note from the seller about "{}"'],
  ['طلب دفع أو عربون خارج المنصة في محادثة', 'Request for off-platform payment or deposit in a chat'], ['طلب دفع أو عربون خارج المنصة في المحادثة {}', 'Request for off-platform payment or deposit in chat {}'],
  ['القطعة مش موجودة.', 'Piece not found.'], ['اختار اليوم.', 'Choose a day.'], ['اختار قطعة واحدة على الأقل.', 'Pick at least one piece.'], ['عندك {} مواعيد قائمة، والحد {}. قلّل المحلات في اليوم.', 'You have {} active appointments and the limit is {}. Use fewer shops in the day.'],
  ['محل في الخطة مش بيستقبل معاينات.', 'A shop in the plan doesn\'t take viewings.'], ['مينفعش تحجز معاينة في محلك.', 'You can\'t book a viewing at your own shop.'], ['فيه محل مالوش ميعاد متاح في اليوم ده.', 'A shop has no free slot on that day.'], ['المواعيد لازم تبقى بعد ساعة على الأقل من دلوقتي.', 'Appointments must be at least an hour from now.'],
  ['الحجز متاح خلال {} يومًا بس.', 'Booking is only available within {} days.'], ['ميعاد «{}» برّه أيام أو ساعات المعاينة.', 'The time at "{}" is outside its viewing days or hours.'], ['المواعيد لازم تبقى ورا بعض بفرق ساعة.', 'Appointments must be an hour apart, in order.'], ['ميعاد «{}» اتحجز. حدّث الصفحة واختار تاني.', 'The slot at "{}" was just taken. Refresh and choose again.'],
  ['اختار قطع متاحة من «{}».', 'Pick available pieces from "{}".'], ['عندك ميعاد قائم لقطعة من القطع دي.', 'You already have an appointment for one of these pieces.'], ['يوم معاينة: {} قطعة يوم {} الساعة {}', 'Viewing day: {} piece(s) on {} at {}']
]);

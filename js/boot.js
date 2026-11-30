/* =====================================================================
   Boot
   ===================================================================== */
(function boot(){
  loadDB();
  applyTheme();
  onChange(() => { if (CURRENT.opts && CURRENT.opts.static) renderHeader(); else render(); });
  window.addEventListener('hashchange', () => { closeModal(); document.querySelectorAll('.menu').forEach(m => m.remove()); render(); window.scrollTo(0, 0); });
  if (!Store.persistent()) setTimeout(() => toast('التخزين المحلي غير متاح في هذا العرض؛ البيانات ستُفقد عند الإغلاق. افتح الملف في متصفح عادي للحفظ.', 'bad'), 800);
  try { new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) IMG.hydrate(n); }))).observe(document.body, { childList:true, subtree:true }); } catch(e){}
  render();
  IMG.hydrate();
  IMG.migrateDb();
  Auctions.tick();
  setInterval(() => { if (db){ V2.tick(); V3.tick(); V4.tick(); V6.tick(); } }, 5000); V2.tick(); V3.tick(); V4.tick(); V6.tick();
})();

(function(){
  // ===== طباعة: أي زر فيه طباعة يشغل الجسر =====
  document.addEventListener('click', function(e){
    var b = e.target.closest('button, a');
    if(!b) return;
    var t = (b.textContent || '').trim();
    // طباعة
    if(t.indexOf('طباعة') !== -1){
      if(window.AndroidBridge && window.AndroidBridge.printReport){
        e.preventDefault(); e.stopPropagation();
        if(window.nativePrintReport) window.nativePrintReport();
        else alert('اعرض التقرير أولاً');
      }
      return;
    }
    // تصدير / حفظ نسخة - يجمع كل البيانات من التخزين ويرسلها للجسر
    if(t.indexOf('تصدير') !== -1 || t.indexOf('نسخة احتياطية') !== -1 || t.indexOf('حفظ نسخة') !== -1){
      if(window.AndroidBridge && window.AndroidBridge.saveBackup){
        e.preventDefault(); e.stopPropagation();
        try{
          var all = {};
          for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); try{ all[k] = JSON.parse(localStorage.getItem(k)); }catch(err){ all[k] = localStorage.getItem(k); } }
          var json = JSON.stringify(all);
          var name = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
          window.AndroidBridge.saveBackup(name, json);
        }catch(err){ alert('تعذر جمع البيانات'); }
      }
      return;
    }
    // إضافة حساب - إذا ما انضاف، وضح السبب
    if(t.indexOf('إضافة حساب') !== -1 || t.indexOf('اضافة حساب') !== -1){
      setTimeout(function(){
        var inputs = document.querySelectorAll('input');
        var val = '';
        inputs.forEach(function(inp){ if(inp.value && inp.value.trim()) val = inp.value.trim(); });
        if(!val) return;
        // دور هل الاسم موجود أصلاً في التخزين
        var exists = false;
        for(var i=0;i<localStorage.length;i++){ var v = localStorage.getItem(localStorage.key(i)) || ''; if(v.indexOf(val) !== -1){ exists = true; break; } }
        if(exists){ alert('الحساب "' + val + '" موجود أصلاً - اكتب اسم جديد مثل البنك أو الكاش'); }
      }, 600);
    }
  }, true);

  // خلي window.print نفسه يشغل الجسر
  var oldPrint = window.print;
  window.print = function(){
    if(window.AndroidBridge && window.AndroidBridge.printReport && window.nativePrintReport){
      window.nativePrintReport();
    } else { oldPrint(); }
  };
})();

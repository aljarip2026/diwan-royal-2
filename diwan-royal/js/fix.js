(function(){
  try{ alert('fix.js الجديد شغال ✅'); }catch(e){}
  // ===== طباعة بسيطة =====
  function doPrint(){
    try{
      var area = document.getElementById('printArea');
      if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً'); return; }
      var html = '<html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:#0B1533!important;color:#FFD700!important;padding:11px} td{padding:9px;border-bottom:1px solid #ddd;text-align:center}</style></head><body><div style="text-align:center;font-size:22px;font-weight:900">كشف حساب</div><div style="text-align:center;font-size:12px;color:#555">حساباتي • الجرب • 784693794</div><br>' + area.innerHTML + '</body></html>';
      if(window.AndroidBridge && window.AndroidBridge.printReport){ window.AndroidBridge.printReport(html); return; }
      window.print();
    }catch(e){ alert('تعذر الطباعة'); }
  }
  // ===== تصدير بسيط =====
  function doExport(){
    try{
      var all = {};
      for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); try{ all[k] = JSON.parse(localStorage.getItem(k)); }catch(e){ all[k] = localStorage.getItem(k); } }
      var name = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
      if(window.AndroidBridge && window.AndroidBridge.saveBackup){ window.AndroidBridge.saveBackup(name, JSON.stringify(all)); return; }
      alert('الجسر غير موجود - حدث التطبيق');
    }catch(e){ alert('تعذر التصدير'); }
  }
  // ===== إضافة حساب بسيطة =====
  function doAddAccount(){
    try{
      var name = '';
      document.querySelectorAll('input').forEach(function(inp){ if(inp.value && inp.value.trim() && !name) name = inp.value.trim(); });
      if(!name) return;
      var list = [];
      try{ list = JSON.parse(localStorage.getItem('accounts') || '[]'); }catch(e){ list = []; }
      if(list.indexOf(name) !== -1){ alert('الحساب موجود أصلاً'); return; }
      list.push(name);
      localStorage.setItem('accounts', JSON.stringify(list));
      // حدث كل قوائم الحسابات
      document.querySelectorAll('select').forEach(function(s){
        var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'');
        if(/حساب/i.test(lbl)){
          var o = document.createElement('option'); o.value = name; o.text = name; s.appendChild(o);
        }
      });
      alert('تمت إضافة حساب "' + name + '"');
      setTimeout(function(){ location.reload(); }, 800);
    }catch(e){ alert('تعذر إضافة الحساب'); }
  }
  // ===== امسك أي ضغطة - زر أو صندوق أو نص =====
  document.addEventListener('click', function(e){
    try{
            // لا تمسك إلا الزر نفسه - مو آبائه - عشان التبويبات ما تتأثر
      var btn = e.target.closest('button, a');
      if(!btn) return;
      var txt = (btn.textContent || '').slice(0, 60);
      // إذا كان تبويب سفلي، اتركه يشتغل طبيعي ولا تمسكه
      if(btn.closest('footer, nav, [class*="nav"], [class*="tab"], [id*="nav"], [id*="tab"]')) return;
      if(txt.indexOf('طباعة') !== -1){ e.preventDefault(); e.stopPropagation(); doPrint(); return; }
      if(txt.indexOf('تصدير') !== -1 || txt.indexOf('نسخة احتياطية') !== -1){ e.preventDefault(); e.stopPropagation(); doExport(); return; }
      if(txt.indexOf('إضافة حساب') !== -1 || txt.indexOf('اضافة حساب') !== -1){ setTimeout(doAddAccount, 500); return; }
      if(txt.indexOf('إضافة حركة') !== -1 || txt.indexOf('حفظ الحركة') !== -1){ setTimeout(function(){ alert('تم الحفظ ✅'); }, 800); return; }
    }catch(e){}
  }, true);
})();

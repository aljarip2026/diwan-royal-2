(function(){
  // ===== مساعد: جيب كل الحسابات من أي مكان محفوظة فيه =====
  function getAccounts(){
    var list = [];
    for(var i=0;i<localStorage.length;i++){
      try{
        var v = JSON.parse(localStorage.getItem(localStorage.key(i)));
        if(Array.isArray(v)){
          v.forEach(function(a){
            if(typeof a === 'string' && a.trim()) list.push(a.trim());
            if(a && typeof a === 'object' && a.name) list.push(a.name);
            if(a && typeof a === 'object' && a.account) list.push(a.account);
          });
        }
      }catch(e){}
    }
    if(!list.length) list = ['الصندوق'];
    return Array.from(new Set(list));
  }
  function saveAccounts(list){
    // احفظها في كل المفاتيح اللي لقيناها + مفتاح ثابت يقرأه app.js
    for(var i=0;i<localStorage.length;i++){
      try{
        var k = localStorage.key(i); var v = JSON.parse(localStorage.getItem(k));
        if(Array.isArray(v) && v.length && typeof v[0] === 'object' && ('name' in v[0] || 'account' in v[0])){
          var key = 'name' in v[0] ? 'name' : 'account';
          localStorage.setItem(k, JSON.stringify(list.map(function(n){ var o={}; o[key]=n; return o; })));
        }
        if(Array.isArray(v) && v.length && typeof v[0] === 'string'){ localStorage.setItem(k, JSON.stringify(list)); }
      }catch(e){}
    }
    try{ localStorage.setItem('accounts', JSON.stringify(list)); }catch(e){}
    try{ localStorage.setItem('hesabati_accounts', JSON.stringify(list)); }catch(e){}
  }

  // ===== 1+2 - عمّر كل قوائم الحسابات وخليها تفتح =====
  function refreshAccountSelects(){
    var accs = getAccounts();
    document.querySelectorAll('select').forEach(function(s){
      var lbl = ((s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'') + ' ' + (s.name||''));
      if(/حساب/i.test(lbl)){
        s.disabled = false;
        s.style.pointerEvents = 'auto';
        // امسح الخيارات الفاضية وعمّرها
        var cur = s.value;
        s.innerHTML = '';
        var def = document.createElement('option'); def.value = ''; def.text = 'اختر حساب'; s.appendChild(def);
        accs.forEach(function(n){ var o = document.createElement('option'); o.value = n; o.text = n; s.appendChild(o); });
        if(cur && accs.indexOf(cur) !== -1) s.value = cur;
        // شيل أي غطاء فوق القائمة يمنع الضغط
        var parent = s.parentElement; if(parent){ parent.style.pointerEvents = 'auto'; }
      }
    });
    // شيل أي طبقة تغطي القوائم
    document.querySelectorAll('.select-overlay, .dropdown-overlay').forEach(function(el){ el.style.pointerEvents = 'none'; });
  }

  // ===== 3 - أظهر كل العمليات في الرئيسية - بدون حد =====
  function showAllOperations(){
    // شيل أي تحديد للطول من قائمة العمليات
    document.querySelectorAll('[id*="recent"], [id*="last"], [class*="recent"], [class*="last"], [id*="operations"], [class*="operations"]').forEach(function(el){
      el.style.maxHeight = 'none'; el.style.overflow = 'visible';
    });
    // إذا كان فيه زر "عرض المزيد" اضغطه تلقائياً
    document.querySelectorAll('button, a').forEach(function(b){
      var t = (b.textContent||'');
      if(/عرض الكل|عرض المزيد|كل العمليات|المزيد/i.test(t)){ /* لا تضغط تلقائياً - خليه للمستخدم */ }
    });
    // أضف زر "عرض كل العمليات" إذا مو موجود
    if(!document.getElementById('showAllOpsBtn')){
      var lists = document.querySelectorAll('[id*="recent"], [class*="recent"]');
      if(lists.length){
        var btn = document.createElement('button'); btn.id = 'showAllOpsBtn'; btn.textContent = 'عرض كل العمليات';
        btn.style.cssText = 'width:100%;padding:12px;margin:10px 0;background:#0A0A0A;color:#FFD700;border:1px solid #FFD700;border-radius:12px;font-weight:800';
        btn.onclick = function(){
          // جيب كل العمليات من التخزين واعرض عددها
          var total = 0;
          for(var i=0;i<localStorage.length;i++){ try{ var v = JSON.parse(localStorage.getItem(localStorage.key(i))); if(Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object' && ('amount' in v[0] || 'money' in v[0] || 'type' in v[0])) total = Math.max(total, v.length); }catch(e){} }
          alert('عدد كل العمليات المحفوظة: ' + total + ' - تظهر كلها في التقرير');
          var repBtn = Array.from(document.querySelectorAll('button, a')).find(function(b){ return /تقرير/i.test(b.textContent||''); });
          if(repBtn) repBtn.click();
        };
        lists[0].parentElement.appendChild(btn);
      }
    }
  }

  // ===== 4 - طباعة: لون الجدول مثل الصورة بالضبط =====
  window.nativePrintReport = function(){
    var area = document.getElementById('printArea');
    if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
    var fAcc = 'كل الحسابات', fCur = 'كل العملات', fDat = 'كل التواريخ';
    document.querySelectorAll('select').forEach(function(s){
      var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'');
      var t = s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : '';
      if(/حساب/i.test(lbl) && t && t !== 'اختر حساب') fAcc = t;
      if(/عملة/i.test(lbl) && t) fCur = t;
    });
    document.querySelectorAll('input[type="date"]').forEach(function(i){ if(i.value) fDat = i.value; });
    var bodyHtml = area.innerHTML.replace(/اسحب الجدول[^<]*/g, '');
    // ترويسة الورقة
    var head = '<div style="text-align:center;padding:6px 0 10px;border-bottom:2px solid #0B1533;margin-bottom:10px">'
      + '<div style="font-size:22px;font-weight:900;color:#111">كشف حساب</div>'
      + '<div style="font-size:12px;color:#444;margin-top:6px">الحساب: ' + fAcc + ' &nbsp;|&nbsp; العملة: ' + fCur + ' &nbsp;|&nbsp; التاريخ: ' + fDat + '</div>'
      + '<div style="font-size:11px;color:#888;margin-top:2px">حساباتي • الجرب • 784693794</div></div>';
    bodyHtml = bodyHtml.replace(/<div class="report-head"[^>]*>[\s\S]*?<\/div>/, '');
    // ألوان الجدول مثل الصورة: ترويسة كحلي غامق + ذهبي، صفوف أبيض وكريمي، إجمالي أصفر، تذييل كحلي
    var style = '<style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} thead th, tr:first-child th, th{background:#0B1533!important;color:#FFD700!important;padding:12px;border:1px solid #0B1533;font-weight:900;font-size:14px} td{padding:11px;border-bottom:1px solid #eee;text-align:center;color:#111} tbody tr:nth-child(even) td, tr:nth-child(even) td{background:#FFFDE7!important} tbody tr:nth-child(odd) td, tr:nth-child(odd) td{background:#fff!important} tr:last-child td, .total-row td, tfoot td{background:#FFEC8B!important;font-weight:900;color:#111!important} .report-footer, .report-total{background:#0B1533!important;color:#FFD700!important} .report-wrap{display:flex} .report-main{flex:1;padding:4px 8px} .report-side{width:26px;display:flex;align-items:flex-start;justify-content:center;padding-top:10px} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#999;font-size:10px} .scroll-hint,.hint{display:none!important}</style>';
    var html = '<html dir="rtl"><head><meta charset="utf-8">' + style + '</head><body><div class="report-wrap"><div class="report-main">' + head + bodyHtml + '</div><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div></div></body></html>';
    try{ if(window.AndroidBridge && window.AndroidBridge.printReport){ window.AndroidBridge.printReport(html); return; } }catch(e){}
    var holder = document.getElementById('printOnlyHolder');
    if(!holder){ holder = document.createElement('div'); holder.id = 'printOnlyHolder'; document.body.appendChild(holder); }
    holder.innerHTML = '<div>' + head + bodyHtml + '</div>';
    document.body.classList.add('printing');
    setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('printing'); holder.innerHTML = ''; }, 1500); }, 400);
  };
  window.nativeSaveBackup = function(fileName, jsonText){
    var name = fileName || ('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json');
    try{ if(window.AndroidBridge && window.AndroidBridge.saveBackup){ window.AndroidBridge.saveBackup(name, jsonText||''); return true; } }catch(e){}
    try{ var blob = new Blob([jsonText||''], {type:'application/json'}); var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(function(){ URL.revokeObjectURL(url); }, 2000); return true; }catch(e){ alert('تعذر حفظ النسخة'); return false; }
  };

  document.addEventListener('DOMContentLoaded', function(){ refreshAccountSelects(); showAllOperations(); });
  // حدث القوائم كل ما تغيرت الصفحة
  setInterval(function(){ refreshAccountSelects(); }, 3000);

  document.addEventListener('click', function(e){
    var b = e.target.closest('button, a');
    if(!b) return;
    var t = (b.textContent || '').trim();
    if(t.indexOf('طباعة') !== -1){ if(window.AndroidBridge && window.AndroidBridge.printReport){ e.preventDefault(); e.stopPropagation(); window.nativePrintReport(); } return; }
    if(t.indexOf('تصدير') !== -1 || t.indexOf('نسخة احتياطية') !== -1){
      if(window.AndroidBridge && window.AndroidBridge.saveBackup){ e.preventDefault(); e.stopPropagation(); var all = {}; for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); try{ all[k] = JSON.parse(localStorage.getItem(k)); }catch(err){ all[k] = localStorage.getItem(k); } } window.AndroidBridge.saveBackup('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json', JSON.stringify(all)); }
      return;
    }
    if(t.indexOf('إضافة حساب') !== -1 || t.indexOf('اضافة حساب') !== -1){
      setTimeout(function(){
        var inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type])'));
        var name = ''; inputs.forEach(function(inp){ if(inp.value && inp.value.trim() && !name) name = inp.value.trim(); });
        if(!name) return;
        var accs = getAccounts();
        if(accs.indexOf(name) !== -1){ alert('الحساب "' + name + '" موجود أصلاً'); return; }
        accs.push(name); saveAccounts(accs); refreshAccountSelects();
        inputs.forEach(function(inp){ if(inp.value === name) inp.value = ''; });
        alert('تمت إضافة حساب "' + name + '" - صار يظهر في كل القوائم');
      }, 800);
    }
  }, true);
})();

(function(){
  // ===== مساعد: جيب قيمة الفلتر من الصفحة =====
  function getFilterText(){
    var acc = '', cur = '', dat = '';
    // الحساب - دور على أي select فيه اسم حساب
    document.querySelectorAll('select').forEach(function(s){
      var t = (s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : '') || '';
      var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.getAttribute('aria-label')||'') + ' ' + (s.id||'');
      if(/حساب/i.test(lbl) && t) acc = t;
      if(/عملة|عملة/i.test(lbl) && t) cur = t;
    });
    // التاريخ - دور على input date أو select شهر/سنة
    document.querySelectorAll('input[type="date"]').forEach(function(i){ if(i.value) dat += i.value + ' '; });
    document.querySelectorAll('select').forEach(function(s){
      var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'');
      if(/شهر|سنة|تاريخ|يوم/i.test(lbl)){ var t = s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : ''; if(t) dat += t + ' '; }
    });
    // إذا ما لقى فلاتر، خذ من عنوان التقرير نفسه
    if(!acc){ var h = document.querySelector('.report-head'); if(h) acc = h.textContent.replace(/كشف حساب|حساباتي/g,'').trim(); }
    return {acc: acc || 'كل الحسابات', cur: cur || 'كل العملات', dat: (dat.trim() || 'كل التواريخ')};
  }

  // ===== 1 - طباعة: كشف حساب + الفلاتر + ترويسة ملونة بلون الثيم فقط =====
  window.nativePrintReport = function(){
    var area = document.getElementById('printArea');
    if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
    var f = getFilterText();
    // لون الثيم: أسود وذهبي - ترويسة الجدول فقط
    var themeBg = '#0A0A0A', themeFg = '#FFD700';
    try{
      var cs = getComputedStyle(document.body);
      var v = cs.getPropertyValue('--theme') || cs.getPropertyValue('--primary') || '';
      if(v && v.trim()){ themeBg = v.trim(); }
    }catch(e){}
    var bodyHtml = area.innerHTML;
    // احذف سطر "اسحب الجدول" من الطباعة
    bodyHtml = bodyHtml.replace(/اسحب الجدول[^<]*/g, '');
    // ترويسة الورقة: كشف حساب + الفلاتر - بدون أي مربع ملون
    var head = '<div style="text-align:center;padding:6px 0 10px;border-bottom:2px solid #111;margin-bottom:10px">'
      + '<div style="font-size:22px;font-weight:900;color:#111">كشف حساب</div>'
      + '<div style="font-size:12px;color:#444;margin-top:6px">الحساب: ' + f.acc + ' &nbsp;|&nbsp; العملة: ' + f.cur + ' &nbsp;|&nbsp; التاريخ: ' + f.dat + '</div>'
      + '<div style="font-size:11px;color:#888;margin-top:2px">حساباتي</div></div>';
    // شيل ترويسة التقرير القديمة من داخل الجدول عشان ما تتكرر
    bodyHtml = bodyHtml.replace(/<div class="report-head"[^>]*>[\s\S]*?<\/div>/, '');
    var html = '<html dir="rtl"><head><meta charset="utf-8"><style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:' + themeBg + '!important;color:' + themeFg + '!important;padding:11px;border:1px solid ' + themeBg + ';font-weight:900} td{padding:9px;border-bottom:1px solid #ddd;text-align:center} .report-wrap{display:flex} .report-main{flex:1;padding:4px 8px} .report-side{width:26px;display:flex;align-items:flex-start;justify-content:center;padding-top:10px} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#999;font-size:10px;letter-spacing:1px} .scroll-hint,.hint{display:none!important}</style></head><body><div class="report-wrap"><div class="report-main">' + head + bodyHtml + '</div><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div></div></body></html>';
    try{ if(window.AndroidBridge && window.AndroidBridge.printReport){ window.AndroidBridge.printReport(html); return; } }catch(e){}
    var holder = document.getElementById('printOnlyHolder');
    if(!holder){ holder = document.createElement('div'); holder.id = 'printOnlyHolder'; document.body.appendChild(holder); }
    holder.innerHTML = '<div>' + head + bodyHtml + '</div>';
    document.body.classList.add('printing');
    setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('printing'); holder.innerHTML = ''; }, 1500); }, 400);
  };
  window.nativeSaveBackup = function(fileName, jsonText){
    var name = fileName || ('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json');
    var text = jsonText || '';
    try{ if(window.AndroidBridge && window.AndroidBridge.saveBackup){ window.AndroidBridge.saveBackup(name, text); return true; } }catch(e){}
    try{ var blob = new Blob([text], {type:'application/json'}); var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(function(){ URL.revokeObjectURL(url); }, 2000); return true; }catch(e){ alert('تعذر حفظ النسخة'); return false; }
  };

  // ===== 2 - إضافة حساب: يحفظه ويحدث كل قوائم الحسابات =====
  function addAccountNow(name, currency){
    if(!name) return false;
    // دور على أي مصفوفة حسابات في localStorage
    var found = false;
    for(var i=0;i<localStorage.length;i++){
      var k = localStorage.key(i);
      try{
        var v = JSON.parse(localStorage.getItem(k));
        if(Array.isArray(v) && v.length && typeof v[0] === 'object' && ('name' in v[0] || 'account' in v[0])){
          var key = 'name' in v[0] ? 'name' : 'account';
          if(v.some(function(a){ return a[key] === name; })){ alert('الحساب "' + name + '" موجود أصلاً'); return false; }
          var obj = {}; obj[key] = name; if(currency) obj.currency = currency;
          v.push(obj); localStorage.setItem(k, JSON.stringify(v)); found = true;
        }
        if(Array.isArray(v) && v.length && typeof v[0] === 'string'){
          if(v.indexOf(name) !== -1){ alert('الحساب "' + name + '" موجود أصلاً'); return false; }
          v.push(name); localStorage.setItem(k, JSON.stringify(v)); found = true;
        }
      }catch(e){}
    }
    // حدث كل قوائم الحسابات في الصفحة - هذا اللي كان ناقص
    document.querySelectorAll('select').forEach(function(s){
      var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'');
      if(/حساب/i.test(lbl)){
        var has = Array.from(s.options).some(function(o){ return o.text === name || o.value === name; });
        if(!has){ var o = document.createElement('option'); o.value = name; o.text = name; s.appendChild(o); }
      }
    });
    if(!found){
      // إذا ما لقى مصفوفة حسابات، احفظها في مفتاح جديد وبلغ app.js يقرأها
      try{ localStorage.setItem('hesabati_accounts_extra', JSON.stringify([{name: name, currency: currency || ''}])); }catch(e){}
    }
    return true;
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest('button, a');
    if(!b) return;
    var t = (b.textContent || '').trim();
    if(t.indexOf('طباعة') !== -1){
      if(window.AndroidBridge && window.AndroidBridge.printReport){ e.preventDefault(); e.stopPropagation(); window.nativePrintReport(); }
      return;
    }
    if(t.indexOf('تصدير') !== -1 || t.indexOf('نسخة احتياطية') !== -1){
      if(window.AndroidBridge && window.AndroidBridge.saveBackup){
        e.preventDefault(); e.stopPropagation();
        var all = {}; for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); try{ all[k] = JSON.parse(localStorage.getItem(k)); }catch(err){ all[k] = localStorage.getItem(k); } }
        window.AndroidBridge.saveBackup('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json', JSON.stringify(all));
      }
      return;
    }
    if(t.indexOf('إضافة حساب') !== -1 || t.indexOf('اضافة حساب') !== -1){
      // انتظر app.js شوي، إذا ما أضافه، أضفه أنا
      setTimeout(function(){
        var inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type])'));
        var name = ''; var cur = '';
        inputs.forEach(function(inp){ if(inp.value && inp.value.trim() && !name) name = inp.value.trim(); });
        document.querySelectorAll('select').forEach(function(s){ var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||''); if(/عملة/i.test(lbl) && s.value) cur = s.value; });
        if(!name) return;
        // هل انضاف؟ دور عليه في القوائم
        var inList = false;
        document.querySelectorAll('select').forEach(function(s){ Array.from(s.options).forEach(function(o){ if(o.text === name) inList = true; }); });
        if(!inList){
          if(addAccountNow(name, cur)){
            // امسح الخانة وبلغ المستخدم
            inputs.forEach(function(inp){ if(inp.value === name) inp.value = ''; });
            alert('تمت إضافة حساب "' + name + '"');
          }
        }
      }, 800);
    }
  }, true);
  var oldPrint = window.print;
  window.print = function(){ if(window.AndroidBridge && window.AndroidBridge.printReport && window.nativePrintReport){ window.nativePrintReport(); } else { oldPrint(); } };
})();

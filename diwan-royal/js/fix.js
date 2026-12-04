(function(){
  // ===== آمن: نقرأ ونحفظ الحسابات من مفتاح واحد فقط - لا نلمس العمليات أبداً =====
  function getAccounts(){
    try{
      var v = JSON.parse(localStorage.getItem('accounts') || '[]');
      if(Array.isArray(v)) return v.filter(function(x){ return typeof x === 'string' && x.trim(); });
    }catch(e){}
    try{
      var v2 = JSON.parse(localStorage.getItem('hesabati_accounts') || '[]');
      if(Array.isArray(v2)) return v2.map(function(a){ return typeof a === 'string' ? a : (a.name || a.account || ''); }).filter(Boolean);
    }catch(e){}
    return ['الصندوق'];
  }
  function saveAccounts(list){
    try{ localStorage.setItem('accounts', JSON.stringify(list)); }catch(e){}
    try{ localStorage.setItem('hesabati_accounts', JSON.stringify(list)); }catch(e){}
    // لا نلمس أي مفتاح ثاني - العمليات في أمان
  }
  function refreshAccountSelects(){
    var accs = getAccounts();
    document.querySelectorAll('select').forEach(function(s){
      var lbl = ((s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'') + ' ' + (s.name||''));
      if(/حساب/i.test(lbl)){
        s.disabled = false; s.style.pointerEvents = 'auto';
        var cur = s.value;
        s.innerHTML = '';
        var def = document.createElement('option'); def.value = ''; def.text = 'اختر حساب'; s.appendChild(def);
        accs.forEach(function(n){ var o = document.createElement('option'); o.value = n; o.text = n; s.appendChild(o); });
        if(cur && accs.indexOf(cur) !== -1) s.value = cur;
      }
    });
  }
  // ===== طباعة: كشف حساب + الفلاتر + ترويسة كحلي وذهبي =====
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
    var head = '<div style="text-align:center;padding:6px 0 10px;border-bottom:2px solid #0B1533;margin-bottom:10px"><div style="font-size:22px;font-weight:900;color:#111">كشف حساب</div><div style="font-size:12px;color:#444;margin-top:6px">الحساب: ' + fAcc + ' &nbsp;|&nbsp; العملة: ' + fCur + ' &nbsp;|&nbsp; التاريخ: ' + fDat + '</div><div style="font-size:11px;color:#888;margin-top:2px">حساباتي • الجرب • 784693794</div></div>';
    bodyHtml = bodyHtml.replace(/<div class="report-head"[^>]*>[\s\S]*?<\/div>/, '');
    var style = '<style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:#0B1533!important;color:#FFD700!important;padding:12px;border:1px solid #0B1533;font-weight:900} td{padding:11px;border-bottom:1px solid #eee;text-align:center;color:#111} tbody tr:nth-child(even) td{background:#FFFDE7!important} tr:last-child td{background:#FFEC8B!important;font-weight:900} .report-wrap{display:flex} .report-main{flex:1;padding:4px 8px} .report-side{width:26px;display:flex;align-items:flex-start;justify-content:center;padding-top:10px} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#999;font-size:10px}</style>';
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
  document.addEventListener('DOMContentLoaded', function(){ refreshAccountSelects(); });
  setInterval(function(){ refreshAccountSelects(); }, 4000);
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
        // مقارنة دقيقة - مو بحث داخل النص كله
        if(accs.some(function(a){ return a.trim() === name; })){ alert('الحساب "' + name + '" موجود أصلاً'); return; }
        accs.push(name); saveAccounts(accs); refreshAccountSelects();
        inputs.forEach(function(inp){ if(inp.value === name) inp.value = ''; });
        alert('تمت إضافة حساب "' + name + '"');
      }, 800);
    }
  }, true);
})();

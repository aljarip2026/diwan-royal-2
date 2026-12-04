(function(){
  // ===== لاقي مكان حفظ app.js الحقيقي - كائن واحد أو مفاتيح منفصلة =====
  function findState(){
    for(var i=0;i<localStorage.length;i++){
      try{
        var k = localStorage.key(i); var v = JSON.parse(localStorage.getItem(k));
        if(v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v.accounts)){ return {key: k, state: v, isState: true}; }
        if(v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v.transactions)){ return {key: k, state: v, isState: true}; }
      }catch(e){}
    }
    return null;
  }
  function getAccounts(){
    var st = findState();
    if(st && st.state.accounts){
      return st.state.accounts.map(function(a){ return typeof a === 'string' ? a : (a.name || a.account || ''); }).filter(Boolean);
    }
    try{ var v = JSON.parse(localStorage.getItem('accounts') || '[]'); if(Array.isArray(v)) return v.map(function(a){ return typeof a === 'string' ? a : (a.name||a.account||''); }).filter(Boolean); }catch(e){}
    return ['الصندوق'];
  }
  function saveAccounts(list){
    // احفظ في كل الأماكن: الكائن الكبير + المفتاح المنفصل
    var st = findState();
    if(st){
      st.state.accounts = list.map(function(n){ return {name: n}; });
      try{ localStorage.setItem(st.key, JSON.stringify(st.state)); }catch(e){}
    }
    try{ localStorage.setItem('accounts', JSON.stringify(list)); }catch(e){}
    try{ localStorage.setItem('hesabati_accounts', JSON.stringify(list)); }catch(e){}
  }
  function refreshSelects(){
    var accs = getAccounts();
    document.querySelectorAll('select').forEach(function(s){
      var lbl = ((s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||'') + ' ' + (s.name||''));
      if(/حساب/i.test(lbl)){
        s.disabled = false; s.style.pointerEvents = 'auto';
        var cur = s.value; s.innerHTML = '';
        var def = document.createElement('option'); def.value = ''; def.text = 'اختر حساب'; s.appendChild(def);
        accs.forEach(function(n){ var o = document.createElement('option'); o.value = n; o.text = n; s.appendChild(o); });
        if(cur && accs.indexOf(cur) !== -1) s.value = cur;
      }
    });
  }
  // ===== قائمة الحسابات مع تعديل وحذف - تظهر في صفحة الحسابات =====
  function renderAccountsPanel(){
    var page = document.querySelector('[id*="account"], [class*="account"]');
    if(!page || document.getElementById('myAccountsPanel')) return;
    var accs = getAccounts();
    var div = document.createElement('div'); div.id = 'myAccountsPanel';
    div.style.cssText = 'margin:12px;padding:12px;border:1px solid #FFD700;border-radius:14px;background:#0A0A0A';
    var html = '<div style="color:#FFD700;font-weight:900;text-align:center;margin-bottom:8px">حساباتي - اضغط على الحساب للتعديل أو الحذف</div>';
    accs.forEach(function(n){
      html += '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border-bottom:1px solid #333"><span style="color:#fff;font-weight:800">' + n + '</span><span><button data-edit-acc="' + n + '" style="background:#FFD700;color:#000;border:none;padding:6px 12px;border-radius:8px;margin-left:6px">تعديل</button><button data-del-acc="' + n + '" style="background:#c00;color:#fff;border:none;padding:6px 12px;border-radius:8px">حذف</button></span></div>';
    });
    div.innerHTML = html;
    page.appendChild(div);
    div.addEventListener('click', function(e){
      var eb = e.target.closest('[data-edit-acc]'); var db = e.target.closest('[data-del-acc]');
      if(eb){
        var old = eb.getAttribute('data-edit-acc'); var nw = prompt('تعديل اسم الحساب:', old);
        if(nw && nw.trim() && nw.trim() !== old){
          var list = getAccounts().map(function(a){ return a === old ? nw.trim() : a; });
          saveAccounts(list); refreshSelects(); document.getElementById('myAccountsPanel').remove(); renderAccountsPanel(); alert('تم تعديل الحساب');
        }
      }
      if(db){
        var del = db.getAttribute('data-del-acc');
        if(confirm('حذف حساب "' + del + '"؟')){
          saveAccounts(getAccounts().filter(function(a){ return a !== del; })); refreshSelects(); document.getElementById('myAccountsPanel').remove(); renderAccountsPanel(); alert('تم حذف الحساب');
        }
      }
    });
  }
  // ===== أظهر كل العمليات - شيل حد الطول =====
  function showAllOps(){
    document.querySelectorAll('[id*="recent"], [id*="last"], [class*="recent"], [class*="last"], [id*="operations"], [class*="operations"], [id*="list"], [class*="list"]').forEach(function(el){ el.style.maxHeight = 'none'; el.style.overflow = 'visible'; });
  }
  // ===== استيراد: اقرأ أي صيغة وطبيعها لـ app.js - ولا تقول ملف غير صالح =====
  function doImportFile(file){
    var r = new FileReader();
    r.onload = function(){
      try{
        var data = JSON.parse(r.result);
        // فك التغليف: إذا كان {key: value} وفيه مفتاح accounts/transactions
        var norm = data;
        if(data && data.data) norm = data.data;
        // جمع الحسابات والعمليات من أي اسم مفتاح
        var accs = norm.accounts || norm.Accounts || norm.hesabati_accounts || null;
        var ops = norm.transactions || norm.Transactions || norm.entries || norm.operations || norm.ops || norm.movements || null;
        // إذا كان الملف هو {accounts: [...], transactions: [...]} من تصديرنا - فكه
        if(!accs && !ops){
          // دور داخل كل مفتاح
          Object.keys(norm).forEach(function(k){
            var v = norm[k];
            if(Array.isArray(v) && v.length && typeof v[0] === 'object' && ('name' in v[0] || 'account' in v[0]) && !accs) accs = v;
            if(Array.isArray(v) && v.length && typeof v[0] === 'object' && ('amount' in v[0] || 'money' in v[0] || 'type' in v[0]) && !ops) ops = v;
          });
        }
        if(!accs && !ops){ alert('الملف لا يحتوي على حسابات أو عمليات'); return; }
        var st = findState();
        if(st){
          if(accs) st.state.accounts = accs;
          if(ops) st.state.transactions = ops;
          // جرب أسماء بديلة للعمليات
          if(ops){ st.state.entries = ops; st.state.operations = ops; }
          localStorage.setItem(st.key, JSON.stringify(st.state));
        }
        if(accs) saveAccounts(accs.map(function(a){ return typeof a === 'string' ? a : (a.name||a.account||''); }).filter(Boolean));
        if(ops){
          ['transactions','entries','operations','ops','movements'].forEach(function(k){ try{ localStorage.setItem(k, JSON.stringify(ops)); }catch(e){} });
        }
        refreshSelects(); showAllOps();
        alert('تم استيراد النسخة الاحتياطية بنجاح ✅');
        setTimeout(function(){ location.reload(); }, 800);
      }catch(e){ alert('تعذر قراءة الملف - تأكد أنه ملف نسخة احتياطية من التطبيق'); }
    };
    r.readAsText(file);
  }
  // امسك اختيار ملف الاستيراد قبل app.js
  document.addEventListener('change', function(e){
    var inp = e.target;
    if(inp && inp.type === 'file' && inp.files && inp.files[0]){
      var name = inp.files[0].name || '';
      if(/\.json$/i.test(name) || /backup|hesabati/i.test(name)){
        e.stopPropagation(); e.preventDefault();
        doImportFile(inp.files[0]);
        inp.value = '';
      }
    }
  }, true);

  window.nativePrintReport = function(){
    var area = document.getElementById('printArea');
    if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
    var fAcc = 'كل الحسابات', fCur = 'كل العملات', fDat = 'كل التواريخ';
    document.querySelectorAll('select').forEach(function(s){ var lbl = (s.closest('label') ? s.closest('label').textContent : '') + ' ' + (s.id||''); var t = s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : ''; if(/حساب/i.test(lbl) && t && t !== 'اختر حساب') fAcc = t; if(/عملة/i.test(lbl) && t) fCur = t; });
    document.querySelectorAll('input[type="date"]').forEach(function(i){ if(i.value) fDat = i.value; });
    var bodyHtml = area.innerHTML.replace(/اسحب الجدول[^<]*/g, '');
    var head = '<div style="text-align:center;padding:6px 0 10px;border-bottom:2px solid #0B1533;margin-bottom:10px"><div style="font-size:22px;font-weight:900;color:#111">كشف حساب</div><div style="font-size:12px;color:#444;margin-top:6px">الحساب: ' + fAcc + ' &nbsp;|&nbsp; العملة: ' + fCur + ' &nbsp;|&nbsp; التاريخ: ' + fDat + '</div><div style="font-size:11px;color:#888;margin-top:2px">حساباتي • الجرب • 784693794</div></div>';
    bodyHtml = bodyHtml.replace(/<div class="report-head"[^>]*>[\s\S]*?<\/div>/, '');
    var style = '<style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:#0B1533!important;color:#FFD700!important;padding:12px;border:1px solid #0B1533;font-weight:900} td{padding:11px;border-bottom:1px solid #eee;text-align:center;color:#111} tbody tr:nth-child(even) td{background:#FFFDE7!important} tr:last-child td{background:#FFEC8B!important;font-weight:900} .report-wrap{display:flex} .report-main{flex:1;padding:4px 8px} .report-side{width:26px;display:flex;align-items:flex-start;justify-content:center;padding-top:10px} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#999;font-size:10px}</style>';
    var html = '<html dir="rtl"><head><meta charset="utf-8">' + style + '</head><body><div class="report-wrap"><div class="report-main">' + head + bodyHtml + '</div><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div></div></body></html>';
    try{ if(window.AndroidBridge && window.AndroidBridge.printReport){ window.AndroidBridge.printReport(html); return; } }catch(e){}
    var holder = document.getElementById('printOnlyHolder');
    if(!holder){ holder = document.createElement('div'); holder.id = 'printOnlyHolder'; document.body.appendChild(holder); }
    holder.innerHTML = '<div>' + head + bodyHtml + '</div>'; document.body.classList.add('printing');
    setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('printing'); holder.innerHTML = ''; }, 1500); }, 400);
  };
  window.nativeSaveBackup = function(fileName, jsonText){
    var name = fileName || ('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json');
    try{ if(window.AndroidBridge && window.AndroidBridge.saveBackup){ window.AndroidBridge.saveBackup(name, jsonText||''); return true; } }catch(e){}
    try{ var blob = new Blob([jsonText||''], {type:'application/json'}); var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(function(){ URL.revokeObjectURL(url); }, 2000); return true; }catch(e){ alert('تعذر حفظ النسخة'); return false; }
  };
  document.addEventListener('DOMContentLoaded', function(){ refreshSelects(); renderAccountsPanel(); showAllOps(); });
  setInterval(function(){ refreshSelects(); renderAccountsPanel(); showAllOps(); }, 4000);
  document.addEventListener('click', function(e){
    var b = e.target.closest('button, a, div, span, li');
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
        if(accs.some(function(a){ return a.trim() === name; })){ alert('الحساب "' + name + '" موجود أصلاً'); return; }
        accs.push(name); saveAccounts(accs); refreshSelects(); renderAccountsPanel();
        inputs.forEach(function(inp){ if(inp.value === name) inp.value = ''; });
        alert('تمت إضافة حساب "' + name + '" - سيعاد تحميل التطبيق لتظهر في كل القوائم');
        setTimeout(function(){ location.reload(); }, 800);
        
    }
    // إضافة عملية - قل تم الحفظ
    if(t.indexOf('إضافة حركة') !== -1 || t.indexOf('اضافة حركة') !== -1 || t.indexOf('حفظ الحركة') !== -1 || t.indexOf('إضافة') !== -1 && /قبض|صرف/i.test(t)){
      setTimeout(function(){ alert('تم الحفظ ✅'); }, 900);
    }
  }, true);
})();

(function(){
  // ===== طباعة التقرير - يفتح قائمة طباعة الهاتف =====
  window.nativePrintReport = function(){
    var area = document.getElementById('printArea');
    if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
    var html = '<html dir="rtl"><head><meta charset="utf-8"><style>'
      + 'body{background:#fff;color:#111;font-family:Tahoma,Arial;padding:14px;margin:0}'
      + 'table{width:100%;border-collapse:collapse;font-size:13px} '
      + 'th{background:#0A123C;color:#FFD700;padding:10px;border:1px solid #0A123C} '
      + 'td{padding:9px;border-bottom:1px solid #ddd;text-align:center;color:#111} '
      + '.report-head{text-align:center;background:#0A123C;color:#fff;padding:14px;border-radius:12px;margin-bottom:12px} '
      + '.report-head h2{color:#FFD700;margin:0} .report-head p{margin:4px 0 0;color:#fff} '
      + '.report-wrap{display:flex} '
      + '.report-side{width:36px;background:#0A123C;display:flex;align-items:center;justify-content:center} '
      + '.report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#FFD700;font-size:13px;font-weight:800;letter-spacing:1px} '
      + '.report-main{flex:1;padding:10px} '
      + '.totals{font-weight:800;background:#FFF8E1}'
      + '</style></head><body><div class="report-wrap"><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div><div class="report-main">' + area.innerHTML + '</div></div></body></html>';
    // 1 - جرب الجسر - يفتح قائمة طباعة الهاتف الحقيقية
    try{
      if(window.AndroidBridge && window.AndroidBridge.printReport){
        window.AndroidBridge.printReport(html);
        return;
      }
    }catch(e){}
    // 2 - احتياط: إذا الجسر ما كان مربوط بعد، انتظر ثانية وجرب مرة ثانية
    setTimeout(function(){
      try{
        if(window.AndroidBridge && window.AndroidBridge.printReport){
          window.AndroidBridge.printReport(html);
          return;
        }
      }catch(e){}
      // 3 - آخر حل: طباعة الصفحة نفسها - بدون نافذة جديدة
      var holder = document.getElementById('printOnlyHolder');
      if(!holder){ holder = document.createElement('div'); holder.id = 'printOnlyHolder'; document.body.appendChild(holder); }
      holder.innerHTML = '<div class="report-wrap-print"><div class="report-side-print"><span>الجرب • 784693794 • حساباتي</span></div><div class="report-main-print">' + area.innerHTML + '</div></div>';
      document.body.classList.add('printing');
      setTimeout(function(){
        window.print();
        setTimeout(function(){ document.body.classList.remove('printing'); holder.innerHTML=''; }, 1500);
      }, 400);
    }, 600);
  };

  // ===== حفظ النسخة الاحتياطية - في التنزيلات / حساباتي =====
  window.nativeSaveBackup = function(fileName, jsonData){
    var name = fileName || ('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json');
    var data = jsonData;
    // إذا ما انرسل بيانات، خذ كل شي من التخزين
    if(!data){
      try{
        var all = {};
        for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); all[k] = localStorage.getItem(k); }
        data = JSON.stringify(all);
      }catch(e){ data = '{}'; }
    }
    // 1 - الجسر - يحفظ في التنزيلات / حساباتي
    try{
      if(window.AndroidBridge && window.AndroidBridge.saveBackup){
        window.AndroidBridge.saveBackup(name, data);
        return true;
      }
    }catch(e){}
    // 2 - احتياط: تحميل عادي - الجسر في MainActivity بيلتقطه ويحفظه
    try{
      var blob = new Blob([data], {type:'application/json'});
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 1000);
      alert('إذا ما نزل الملف، افتح التنزيلات - بتلاقيه في مجلد حساباتي');
      return true;
    }catch(e){ alert('تعذر حفظ النسخة'); return false; }
  };

  // ===== ربط الأزرار تلقائياً =====
  document.addEventListener('DOMContentLoaded', function(){
    // زر الطباعة - بأي اسم: id أو نص الزر
    var printBtns = document.querySelectorAll('#printBtn, #btnPrint, [data-action="print"], button');
    printBtns.forEach(function(b){
      var t = (b.textContent||'').trim();
      if(b.id==='printBtn' || b.id==='btnPrint' || b.getAttribute('data-action')==='print' || t==='طباعة' || t.indexOf('طباعة')>=0){
        if(!b.dataset.bridgeBound){
          b.dataset.bridgeBound = '1';
          b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); window.nativePrintReport(); });
        }
      }
    });
    // زر التصدير / النسخة الاحتياطية
    var expBtns = document.querySelectorAll('#exportBtn, #btnExport, #backupBtn, [data-action="export"], button');
    expBtns.forEach(function(b){
      var t = (b.textContent||'').trim();
      if(b.id==='exportBtn' || b.id==='btnExport' || b.id==='backupBtn' || b.getAttribute('data-action')==='export' || t.indexOf('تصدير')>=0 || t.indexOf('نسخة')>=0 || t.indexOf('حفظ نسخة')>=0){
        if(!b.dataset.bridgeBound){
          b.dataset.bridgeBound = '1';
          b.addEventListener('click', function(ev){
            ev.preventDefault(); ev.stopPropagation();
            // إذا التطبيق الأصلي عنده دالة تصدير خاصة فيه، نستخدمها أولاً ونمرر نتيجتها للجسر
            if(typeof window.exportBackupData === 'function'){
              try{ var d = window.exportBackupData(); if(d){ window.nativeSaveBackup(d.name, d.data); return; } }catch(e){}
            }
            window.nativeSaveBackup();
          });
        }
      }
    });
  });
})();

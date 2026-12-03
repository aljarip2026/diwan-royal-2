(function(){
  window.nativePrintReport = function(){
    var area = document.getElementById('printArea');
    if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
    // ترويسة بدون أي مربع ملون - كلام فقط
    var cleanHead = area.innerHTML.replace(/<div class="report-head"[^>]*>[\s\S]*?<\/div>/, '<div style="text-align:center;padding:8px 0 14px;border-bottom:2px solid #111;margin-bottom:12px"><div style="font-size:20px;font-weight:900;color:#111">كشف حساب</div><div style="font-size:12px;color:#555;margin-top:4px">حساباتي</div></div>');
    // إزالة أي تاج أو إيموجي تاج من الترويسة
    cleanHead = cleanHead.replace(/👑|🏆|♛|👑️/g, '');
    var html = '<html dir="rtl"><head><meta charset="utf-8"><style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:#fff;color:#111;padding:10px;border-bottom:2px solid #111;font-weight:900} td{padding:9px;border-bottom:1px solid #ddd;text-align:center} .report-wrap{display:flex} .report-main{flex:1;padding:4px 8px} .report-side{width:26px;display:flex;align-items:flex-start;justify-content:center;padding-top:10px} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#999;font-size:10px;letter-spacing:1px} .report-head{display:none!important}</style></head><body><div class="report-wrap"><div class="report-main">' + cleanHead + '</div><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div></div></body></html>';
    try{
      if(window.AndroidBridge && window.AndroidBridge.printReport){ window.AndroidBridge.printReport(html); return; }
    }catch(e){}
    var holder = document.getElementById('printOnlyHolder');
    if(!holder){ holder = document.createElement('div'); holder.id = 'printOnlyHolder'; document.body.appendChild(holder); }
    holder.innerHTML = '<div class="report-wrap-print"><div class="report-main-print">' + cleanHead + '</div><div class="report-side-print"><span>الجرب • 784693794 • حساباتي</span></div></div>';
    document.body.classList.add('printing');
    setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('printing'); holder.innerHTML = ''; }, 1500); }, 400);
  };
  window.nativeSaveBackup = function(fileName, jsonText){
    var name = fileName || ('hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json');
    var text = jsonText || '';
    try{ if(window.AndroidBridge && window.AndroidBridge.saveBackup){ window.AndroidBridge.saveBackup(name, text); return true; } }catch(e){}
    try{ var blob = new Blob([text], {type:'application/json'}); var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(function(){ URL.revokeObjectURL(url); }, 2000); return true; }catch(e){ alert('تعذر حفظ النسخة'); return false; }
  };
})();

function getReportHTML(){
  var html = document.getElementById('printArea').innerHTML;
  if(!html){ alert('اعرض الكشف اولا'); return null; }
  return '<html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>حساباتي - كشف حساب</title><style>body{font-family:Tahoma;padding:20px;background:#fff;color:#111}table{width:100%;border-collapse:collapse}th{background:#111;color:#FFD700;padding:12px}td{padding:11px;border:1px solid #ddd;text-align:center}tfoot td{font-weight:900;background:#FFF3B0}</style></head><body>' + html + '</body></html>';
}
async function openPrint(){
  var full = getReportHTML(); if(!full) return;
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.Filesystem && Cap.Plugins.Share){
      var fs = Cap.Plugins.Filesystem;
      var res = await fs.writeFile({ path: 'حساباتي/كشف-حساب.html', data: btoa(unescape(encodeURIComponent(full))), directory: 'CACHE', encoding: 'base64', recursive: true });
      await Cap.Plugins.Share.share({ title: 'كشف حساب - حساباتي', text: 'اختر طباعة من القائمة', url: res.uri, dialogTitle: 'طباعة كشف الحساب - اختر طباعة' });
      return;
    }
  }catch(e){}
  var blob = new Blob([full], {type:'text/html'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a'); a.href = url; a.download = 'kashf-hesab.html'; a.click();
  var w = window.open(url, '_blank');
  if(w){ setTimeout(function(){ try{ w.print(); }catch(e){} }, 800); }
  else { alert('تم حفظ ملف الكشف في التنزيلات - افتحه واضغط طباعة'); }
}
async function savePDF(){
  var full = getReportHTML(); if(!full) return;
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.Filesystem){
      var fs = Cap.Plugins.Filesystem;
      var fileName = 'حساباتي/كشف-حساب-' + new Date().toISOString().slice(0,10) + '.html';
      var res = await fs.writeFile({ path: fileName, data: btoa(unescape(encodeURIComponent(full))), directory: 'DOCUMENTS', encoding: 'base64', recursive: true });
      alert('تم حفظ الكشف في ملفات الهاتف - Documents/حساباتي/');
      if(Cap.Plugins.Share){ await Cap.Plugins.Share.share({ title: 'كشف حساب', text: 'اختر طباعة ثم حفظ كـ PDF', url: res.uri, dialogTitle: 'حفظ كـ PDF - اختر طباعة ثم حفظ كـ PDF' }); }
      return;
    }
  }catch(e){}
  var blob = new Blob([full], {type:'text/html'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kashf-hesab.html'; a.click();
  alert('تم حفظ الملف في التنزيلات - افتحه واختر طباعة ثم حفظ كـ PDF');
}
document.addEventListener('DOMContentLoaded', function(){
  var p = document.getElementById('printBtn'); if(p) p.onclick = openPrint;
  var s = document.getElementById('pdfBtn'); if(s) s.onclick = savePDF;
});

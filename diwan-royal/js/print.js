function getReportHTML(){
  var html = document.getElementById('printArea').innerHTML;
  if(!html){ alert('اعرض الكشف اولا'); return null; }
  return '<html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>حساباتي - كشف حساب</title><style>body{font-family:Tahoma;padding:20px;background:#fff;color:#111}table{width:100%;border-collapse:collapse}th{background:#111;color:#FFD700;padding:12px}td{padding:11px;border:1px solid #ddd;text-align:center}tfoot td{font-weight:900;background:#FFF3B0}</style></head><body>' + html + '</body></html>';
}
function openPrint(){
  var full = getReportHTML(); if(!full) return;
  // 1) الطريقة الاصلية - تفتح صفحة طباعة الهاتف مباشرة
  if(window.AndroidPrint && window.AndroidPrint.print){
    window.AndroidPrint.print(full);
    return;
  }
  // 2) احتياط - لو ما اشتغل الجسر، نفتح في المتصفح
  var blob = new Blob([full], {type:'text/html'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a'); a.href = url; a.download = 'kashf-hesab.html'; a.click();
  var w = window.open(url, '_blank');
  if(w){ setTimeout(function(){ try{ w.print(); }catch(e){} }, 800); }
  else { alert('تم حفظ ملف الكشف في التنزيلات - افتحه واضغط طباعة'); }
}
function savePDF(){
  var full = getReportHTML(); if(!full) return;
  // نفس صفحة الطباعة - منها تختار "حفظ كـ PDF"
  if(window.AndroidPrint && window.AndroidPrint.print){
    window.AndroidPrint.print(full);
    return;
  }
  var blob = new Blob([full], {type:'text/html'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kashf-hesab.html'; a.click();
  alert('تم حفظ الملف - افتحه واختر طباعة ثم حفظ كـ PDF');
}
document.addEventListener('DOMContentLoaded', function(){
  var p = document.getElementById('printBtn'); if(p) p.onclick = openPrint;
  var s = document.getElementById('pdfBtn'); if(s) s.onclick = savePDF;
});

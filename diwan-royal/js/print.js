function openPrint(){
  var html = document.getElementById('printArea').innerHTML;
  if(!html){ alert('اعرض الكشف اولا'); return; }
  var full = '<html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>كشف حساب - حساباتي</title><style>body{font-family:Tahoma;padding:20px}table{width:100%;border-collapse:collapse}th{background:#111;color:#FFD700;padding:10px}td{padding:10px;border-bottom:1px solid #ddd;text-align:center}tfoot td{font-weight:900;background:#FFF3B0}</style></head><body>' + html + '<script>window.onload=function(){window.print()}<\/script></body></html>';
  var blob = new Blob([full], {type:'text/html'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a'); a.href = url; a.download = 'kashf-hesab.html'; a.click();
  window.open(url, '_blank');
}
function savePDF(){
  var html = document.getElementById('printArea').innerHTML;
  if(!html){ alert('اعرض الكشف اولا'); return; }
  var full = '<html dir="rtl"><head><meta charset="UTF-8"><title>حساباتي</title><style>body{font-family:Tahoma;padding:20px}table{width:100%;border-collapse:collapse}th{background:#111;color:#FFD700;padding:10px}td{padding:10px;border:1px solid #ddd;text-align:center}</style></head><body>' + html + '</body></html>';
  var blob = new Blob([full], {type:'text/html'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kashf-hesab.pdf.html'; a.click();
  alert('تم حفظ الملف - افتحه من التنزيلات واضغط طباعة واختر حفظ كـ PDF');
}
document.addEventListener('DOMContentLoaded', function(){
  var p = document.getElementById('printBtn'); if(p) p.onclick = openPrint;
  var s = document.getElementById('pdfBtn'); if(s) s.onclick = savePDF;
});

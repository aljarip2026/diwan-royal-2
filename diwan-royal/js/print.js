// طباعة بدون جسر - تشتغل حتى لو MainActivity قديم
// الفكرة: نخفي كل التطبيق ونظهر التقرير فقط، ونستدعي طباعة المتصفح نفسها
function nativePrintReport(){
  var area = document.getElementById('printArea');
  if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
  // 1 - جرب الجسر أولا (اذا كان مربوط)
  try{
    if(window.AndroidBridge && window.AndroidBridge.printReport){
      var printHtml = '<html dir="rtl"><head><meta charset="utf-8"><style>body{background:#fff;color:#111;font-family:Tahoma;padding:14px} table{width:100%;border-collapse:collapse} th{background:#0A123C;color:#FFD700;padding:10px} td{padding:9px;border-bottom:1px solid #ddd;text-align:center} .report-head{text-align:center;background:#0A123C;color:#fff;padding:14px;border-radius:12px} .report-side{width:36px;background:#0A123C;display:flex;align-items:center;justify-content:center} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#FFD700;font-size:13px;font-weight:800} .report-wrap{display:flex} .report-main{flex:1;padding:10px}</style></head><body><div class="report-wrap"><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div><div class="report-main">' + area.innerHTML + '</div></div></body></html>';
      window.AndroidBridge.printReport(printHtml);
      return;
    }
  }catch(e){}
  // 2 - بدون جسر: طباعة نفس الصفحة - نفتح نافذة طباعة بيضاء داخل التطبيق نفسه
  // ننسخ التقرير في نافذة جديدة بيضاء ونطبعها - هذه تفتح قائمة طباعة الهاتف
  try{
    var w = window.open('', '_blank', 'noopener');
    if(w){
      w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>كشف حساب - حساباتي</title><style>body{background:#fff!important;color:#111!important;font-family:Tahoma;padding:14px;margin:0} .report-wrap{display:flex} .report-side{width:36px;background:#0A123C;border:2px solid #D4AF37;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0} .report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#FFD700;font-size:13px;font-weight:800;white-space:nowrap;padding:10px 0} .report-main{flex:1;padding:10px} .report-head{text-align:center;background:#0A123C!important;color:#fff!important;border-radius:12px;padding:16px;border:2px solid #D4AF37} .report-head h2{color:#FFD700} .report-icon{width:60px;height:60px;border-radius:12px} .report-filters span{display:inline-block;background:#fff;color:#111;padding:5px 10px;border-radius:20px;margin:3px;font-size:12px;font-weight:700} table{width:100%;border-collapse:collapse;background:#fff;color:#111} th{background:#0A123C!important;color:#FFD700!important;padding:10px} td{padding:9px;border-bottom:1px solid #ddd;text-align:center} .net-row td{background:#0A123C!important;color:#FFD700!important} .muted{color:#666;font-size:13px}</style></head><body><div class="report-wrap"><div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div><div class="report-main">' + area.innerHTML + '</div></div><script>window.onload=function(){setTimeout(function(){window.print();},800)}<\/script></body></html>');
      w.document.close();
      // لا نظهر رسالة Open with - النافذة تفتح داخل التطبيق نفسه
      return;
    }
  }catch(e){}
  // 3 - آخر حل: طباعة الصفحة الحالية
  document.body.classList.add('printing');
  setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('printing'); }, 1000); }, 300);
}
// تصدير بدون جسر - يحفظ عن طريق رابط التنزيل + Share
function exportBackupToPhone(){
  var data = {
    txs: JSON.parse(localStorage.getItem('diwan_txs') || '[]'),
    accounts: JSON.parse(localStorage.getItem('diwan_acc') || '[]'),
    settings: JSON.parse(localStorage.getItem('diwan_set') || '{}'),
    exportedAt: new Date().toISOString()
  };
  var json = JSON.stringify(data, null, 2);
  var fileName = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
  // 1 - جسر أندرويد اذا كان مربوط
  try{
    if(window.AndroidBridge && window.AndroidBridge.saveBackup){
      window.AndroidBridge.saveBackup(fileName, json);
      return;
    }
  }catch(e){}
  // 2 - Capacitor Filesystem اذا كان موجود
  try{
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem){
      var FS = window.Capacitor.Plugins.Filesystem;
      FS.writeFile({path: fileName, data: btoa(unescape(encodeURIComponent(json))), directory: 'DOCUMENTS'}).then(function(){
        alert('تم حفظ النسخة ✅ في: ملفات الهاتف / Documents / ' + fileName);
      }).catch(function(){ fallbackDownload(); });
      return;
    }
  }catch(e){}
  fallbackDownload();
  function fallbackDownload(){
    var blob = new Blob([json], {type:'application/json'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ a.remove(); URL.revokeObjectURL(url); }, 2000);
    alert('تم تنزيل النسخة ✅\nافتح الاشعار فوق واختر حفظ، أو تجدها في: ملفات الهاتف > التنزيلات\nاسم الملف: ' + fileName);
  }
}
document.addEventListener('DOMContentLoaded', function(){
  setTimeout(function(){
    var eType = document.getElementById('eType');
    if(eType && eType.options.length >= 2){
      eType.options[0].text = 'قبض';
      eType.options[1].text = 'صرف';
    }
    var oldBtn = document.querySelector('#reportModal .modal-actions .btn-gold');
    if(oldBtn){
      oldBtn.id = 'nativePrintBtn';
      oldBtn.removeAttribute('onclick');
      oldBtn.onclick = nativePrintReport;
      oldBtn.textContent = '🖨️ طباعة / حفظ PDF';
    }
    var exp = document.getElementById('exportCsv');
    if(exp){
      exp.onclick = exportBackupToPhone;
      exp.textContent = '📤 تصدير نسخة احتياطية لملفات الهاتف';
    }
  }, 500);
});
window.nativePrintReport = nativePrintReport;
window.exportBackupToPhone = exportBackupToPhone;

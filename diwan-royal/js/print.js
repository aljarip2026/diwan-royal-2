// طباعة الهاتف الحقيقية + حفظ PDF + اصلاح كلمات دخل/مصروف تلقائيا
function nativePrintReport(){
  var area = document.getElementById('printArea');
  if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
  // 1 - جرب طباعة أندرويد الأصلية عن طريق الجسر
  try{
    if(window.AndroidBridge && window.AndroidBridge.printReport){
      window.AndroidBridge.printReport(area.innerHTML);
      return;
    }
  }catch(e){}
  // 2 - جرب Capacitor
  try{
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HesabatiPrint){
      window.Capacitor.Plugins.HesabatiPrint.print({html: area.innerHTML});
      return;
    }
  }catch(e){}
  // 3 - بديل: افتح صفحة طباعة جديدة - يفتح صفحة طباعة الهاتف
  try{
    var w = window.open('', '_blank');
    if(w){
      w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>كشف حساب - حساباتي</title><style>body{font-family:Tahoma} table{width:100%;border-collapse:collapse} th{background:#0A123C;color:#FFD700;padding:10px} td{padding:9px;border-bottom:1px solid #ddd;text-align:center} .report-head{text-align:center} .report-icon{width:64px;height:64px}</style></head><body>' + area.innerHTML + '<script>window.onload=function(){setTimeout(function(){window.print();},500)}<\/script></body></html>');
      w.document.close();
      return;
    }
  }catch(e){}
  // 4 - آخر حل
  window.print();
}
// تصدير نسخة احتياطية تحفظ فعلا في ملفات الهاتف
function exportBackupToPhone(){
  var data = {
    txs: JSON.parse(localStorage.getItem('diwan_txs') || '[]'),
    accounts: JSON.parse(localStorage.getItem('diwan_acc') || '[]'),
    settings: JSON.parse(localStorage.getItem('diwan_set') || '{}'),
    exportedAt: new Date().toISOString()
  };
  var json = JSON.stringify(data, null, 2);
  var fileName = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
  // 1 - جسر أندرويد الأصلي - يحفظ في Download/حساباتي
  try{
    if(window.AndroidBridge && window.AndroidBridge.saveBackup){
      window.AndroidBridge.saveBackup(fileName, json);
      return;
    }
  }catch(e){}
  // 2 - Capacitor Filesystem + Share
  try{
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem){
      var FS = window.Capacitor.Plugins.Filesystem;
      FS.writeFile({path: fileName, data: btoa(unescape(encodeURIComponent(json))), directory: 'DOCUMENTS', encoding: 'utf8'}).then(function(){
        alert('تم حفظ النسخة الاحتياطية ✅\nفي ملفات الهاتف: Documents/' + fileName);
      }).catch(function(){ fallbackDownload(); });
      return;
    }
  }catch(e){}
  fallbackDownload();
  function fallbackDownload(){
    var blob = new Blob(['\ufeff' + json], {type:'application/json'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    alert('تم تنزيل النسخة الاحتياطية ✅\nتجدها في ملفات الهاتف > التنزيلات\nاسم الملف: ' + fileName);
  }
}
// اصلاح تلقائي: بدل دخل/مصروف بقبض/صرف حتى لو ما لقيت السطرين
document.addEventListener('DOMContentLoaded', function(){
  setTimeout(function(){
    // اصلح قائمة التعديل
    var eType = document.getElementById('eType');
    if(eType && eType.options.length >= 2){
      eType.options[0].text = 'قبض';
      eType.options[1].text = 'صرف';
    }
    // اصلح زر الطباعة - حتى لو كان قديم
    var oldBtn = document.querySelector('#reportModal .modal-actions .btn-gold');
    if(oldBtn){
      oldBtn.id = 'nativePrintBtn';
      oldBtn.removeAttribute('onclick');
      oldBtn.onclick = nativePrintReport;
      oldBtn.textContent = '🖨️ طباعة / حفظ PDF';
    }
    // اربط زر التصدير بالحفظ في ملفات الهاتف
    var exp = document.getElementById('exportCsv');
    if(exp){
      exp.onclick = exportBackupToPhone;
      exp.textContent = '📤 تصدير نسخة احتياطية لملفات الهاتف';
    }
    // بدل أي كلمة دخل/مصروف ظاهرة في الصفحة
    document.querySelectorAll('button, span, label, h3, option').forEach(function(el){
      if(el.children.length) return;
      if(el.textContent.trim() === 'دخل') el.textContent = 'قبض';
      if(el.textContent.trim() === 'مصروف') el.textContent = 'صرف';
      if(el.textContent.trim() === 'الدخل') el.textContent = 'القبض';
      if(el.textContent.trim() === 'المصروف') el.textContent = 'الصرف';
    });
  }, 500);
});
window.nativePrintReport = nativePrintReport;
window.exportBackupToPhone = exportBackupToPhone;

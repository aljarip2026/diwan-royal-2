// طباعة بيضاء تفتح قائمة طباعة الهاتف مباشرة - مثل الصورة الثانية
function nativePrintReport(){
  var area = document.getElementById('printArea');
  if(!area || !area.innerHTML.trim()){ alert('اعرض التقرير أولاً ثم اضغط طباعة'); return; }
  // نبني نسخة بيضاء للطباعة - بدون خلفية سوداء
  var whiteHtml = '<html dir="rtl"><head><meta charset="utf-8"><title>كشف حساب - حساباتي</title><style>'
    + 'body{background:#fff!important;color:#111!important;font-family:Tahoma;padding:16px;margin:0}'
    + '.report-wrap{display:flex;gap:10px}'
    + '.report-side{width:30px;background:#0A123C;border:2px solid #D4AF37;border-radius:10px;display:flex;align-items:center;justify-content:center}'
    + '.report-side span{writing-mode:vertical-rl;transform:rotate(180deg);color:#FFD700;font-size:12px;font-weight:800}'
    + '.report-main{flex:1}'
    + '.report-head{text-align:center;background:#0A123C!important;color:#fff!important;border-radius:12px;padding:16px;border:2px solid #D4AF37}'
    + '.report-head h2{color:#FFD700;margin:6px 0}'
    + '.report-icon{width:60px;height:60px;border-radius:12px}'
    + '.report-filters span{display:inline-block;background:#fff;color:#111;padding:5px 10px;border-radius:20px;margin:3px;font-size:12px;font-weight:700}'
    + 'table{width:100%;border-collapse:collapse;background:#fff;color:#111}'
    + 'th{background:#0A123C!important;color:#FFD700!important;padding:10px}'
    + 'td{padding:9px;border-bottom:1px solid #ddd;text-align:center}'
    + '.net-row td{background:#0A123C!important;color:#FFD700!important}'
    + '</style></head><body>' + area.innerHTML + '</body></html>';
  // 1 - جسر أندرويد - يطبع من نفس WebView ويفتح قائمة الهاتف
  try{
    if(window.AndroidBridge && window.AndroidBridge.printReport){
      window.AndroidBridge.printReport(whiteHtml);
      return;
    }
  }catch(e){}
  // 2 - بديل: نافذة بيضاء جديدة + طباعة - تفتح قائمة الهاتف
  try{
    var w = window.open('', '_blank');
    if(w){
      w.document.write(whiteHtml + '<script>window.onload=function(){setTimeout(function(){window.print();},600)}<\/script>');
      w.document.close();
      return;
    }
  }catch(e){}
  window.print();
}
function exportBackupToPhone(){
  var data = {
    txs: JSON.parse(localStorage.getItem('diwan_txs') || '[]'),
    accounts: JSON.parse(localStorage.getItem('diwan_acc') || '[]'),
    settings: JSON.parse(localStorage.getItem('diwan_set') || '{}'),
    exportedAt: new Date().toISOString()
  };
  var json = JSON.stringify(data, null, 2);
  var fileName = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
  try{
    if(window.AndroidBridge && window.AndroidBridge.saveBackup){
      window.AndroidBridge.saveBackup(fileName, json);
      return;
    }
  }catch(e){}
  try{
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem){
      var FS = window.Capacitor.Plugins.Filesystem;
      FS.writeFile({path: fileName, data: btoa(unescape(encodeURIComponent(json))), directory: 'DOCUMENTS', encoding: 'utf8'}).then(function(){
        alert('تم حفظ النسخة الاحتياطية في ملفات الهاتف: Documents/' + fileName);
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
    alert('تم تنزيل النسخة الاحتياطية في ملفات الهاتف > التنزيلات: ' + fileName);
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

var lastBackPress = 0;
function closeTopLayer(){
  var modal = document.getElementById('reportModal');
  if(modal && !modal.classList.contains('hidden')){ modal.classList.add('hidden'); return true; }
  var drawer = document.getElementById('drawer');
  if(drawer && drawer.classList.contains('open')){ drawer.classList.remove('open'); document.getElementById('drawerOverlay').classList.remove('show'); return true; }
  var lock = document.getElementById('lockScreen');
  if(lock && !lock.classList.contains('hidden')){ return true; }
  return false;
}
async function setupBackButton(){
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.App){
      // نلغي سلوك الخروج التلقائي - نحن نتحكم بالرجوع
      Cap.Plugins.App.addListener('backButton', function(){
        // 1) اذا فيه نافذة او قائمة مفتوحة، سكرها فقط ولا تخرج
        if(closeTopLayer()) return;
        // 2) اذا انت مو في الرئيسية، ارجع للرئيسية ولا تخرج
        var home = document.getElementById('page-home');
        if(home && !home.classList.contains('active')){ goPage('home'); return; }
        // 3) اذا انت في الرئيسية، لازم تضغط مرتين بسرعة عشان تخرج
        var now = Date.now();
        if(now - lastBackPress < 2000){
          Cap.Plugins.App.exitApp();
        } else {
          lastBackPress = now;
          alert('اضغط رجوع مرة اخرى للخروج من حساباتي');
        }
      });
    }
  }catch(e){}
  // للمتصفح - نفس الفكرة
  window.addEventListener('popstate', function(){
    closeTopLayer();
  });
}
async function exportBackupToPhone(){
  var data = JSON.stringify({txs:txs, accounts:accounts, settings:settings}, null, 2);
  var fileName = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.Filesystem && Cap.Plugins.Share){
      var fs = Cap.Plugins.Filesystem;
      var res = await fs.writeFile({ path: fileName, data: btoa(unescape(encodeURIComponent(data))), directory: 'CACHE', encoding: 'base64', recursive: true });
      await Cap.Plugins.Share.share({ title: 'نسخة حساباتي', text: 'احفظها في ملفات الهاتف', url: res.uri, dialogTitle: 'حفظ النسخة - اختر ملفاتي او Drive' });
      alert('تم تجهيز النسخة - اختر من القائمة اين تحفظها في ملفات الهاتف');
      return;
    }
  }catch(e){}
  var blob = new Blob([data], {type:'application/json'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName; a.click();
  alert('تم حفظ النسخة في التنزيلات');
}
document.addEventListener('DOMContentLoaded', function(){
  setupBackButton();
  var b = document.getElementById('exportBtn');
  if(b) b.onclick = exportBackupToPhone;
});

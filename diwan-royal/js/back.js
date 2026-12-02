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
      Cap.Plugins.App.addListener('backButton', function(){
        if(closeTopLayer()) return;
        var home = document.getElementById('page-home');
        if(home && !home.classList.contains('active')){ goPage('home'); return; }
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
  window.addEventListener('popstate', function(){
    closeTopLayer();
  });
}
async function exportBackupToPhone(){
  var data = JSON.stringify({txs:txs, accounts:accounts, settings:settings}, null, 2);
  var fileName = 'hesabati-backup-' + new Date().toISOString().slice(0,10) + '.json';
  // 1) الطريقة الاصلية - تحفظ في ملفات الهاتف > Download > حساباتي
  if(window.AndroidBackup && window.AndroidBackup.saveBackup){
    try{
      var res = window.AndroidBackup.saveBackup(data, fileName);
      if(res === 'ok'){
        alert('تم حفظ النسخة في ملفات الهاتف ✅\nملفاتي > Download > حساباتي > ' + fileName);
        return;
      }
    }catch(e){}
  }
  // 2) احتياط - لو ما اشتغل الجسر
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.Filesystem && Cap.Plugins.Share){
      var fs = Cap.Plugins.Filesystem;
      var r = await fs.writeFile({ path: fileName, data: btoa(unescape(encodeURIComponent(data))), directory: 'CACHE', encoding: 'base64', recursive: true });
      await Cap.Plugins.Share.share({ title: 'نسخة حساباتي', text: 'احفظها في ملفات الهاتف', url: r.uri, dialogTitle: 'حفظ النسخة - اختر ملفاتي' });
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

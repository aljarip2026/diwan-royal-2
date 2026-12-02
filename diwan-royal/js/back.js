async function setupBackButton(){
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.App){
      Cap.Plugins.App.addListener('backButton', function(e){
        if(!e.canGoBack){
          var modal = document.getElementById('reportModal');
          if(modal && !modal.classList.contains('hidden')){ modal.classList.add('hidden'); return; }
          var drawer = document.getElementById('drawer');
          if(drawer && drawer.classList.contains('open')){ drawer.classList.remove('open'); document.getElementById('drawerOverlay').classList.remove('show'); return; }
          var lock = document.getElementById('lockScreen');
          if(lock && !lock.classList.contains('hidden')){ return; }
          var home = document.getElementById('page-home');
          if(home && !home.classList.contains('active')){ goPage('home'); return; }
          Cap.Plugins.App.exitApp();
        }
      });
    }
  }catch(e){}
  window.addEventListener('popstate', function(){
    var modal = document.getElementById('reportModal');
    if(modal && !modal.classList.contains('hidden')){ modal.classList.add('hidden'); return; }
    var drawer = document.getElementById('drawer');
    if(drawer && drawer.classList.contains('open')){ drawer.classList.remove('open'); document.getElementById('drawerOverlay').classList.remove('show'); return; }
  });
}
async function exportBackupToPhone(){
  var data = JSON.stringify({txs:txs, accounts:accounts, settings:settings}, null, 2);
  var fileName = 'حساباتي/نسخة-احتياطية-' + new Date().toISOString().slice(0,10) + '.json';
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.Filesystem){
      await Cap.Plugins.Filesystem.writeFile({ path: fileName, data: btoa(unescape(encodeURIComponent(data))), directory: 'DOCUMENTS', encoding: 'base64', recursive: true });
      alert('تم حفظ النسخة في ملفات الهاتف - Documents/حساباتي/');
      return;
    }
  }catch(e){}
  var blob = new Blob([data], {type:'application/json'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hesabati-backup.json'; a.click();
  alert('تم حفظ النسخة في التنزيلات');
}
document.addEventListener('DOMContentLoaded', function(){
  setupBackButton();
  var b = document.getElementById('exportBtn');
  if(b) b.onclick = exportBackupToPhone;
});

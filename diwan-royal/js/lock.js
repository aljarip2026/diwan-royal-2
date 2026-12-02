var isUnlocked = false;
function checkLock(){
  var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
  var screen = document.getElementById('lockScreen');
  if(!screen) return;
  if(s.lock && s.pattern && s.pattern.length){
    // اذا القفل مفعل وفيه نمط محفوظ، لازم يظهر القفل كل مرة
    screen.classList.remove('hidden');
    isUnlocked = false;
    document.getElementById('lockMsg').textContent = 'ارسم النمط لفتح حساباتي';
    initPattern();
  } else if(s.lock){
    screen.classList.remove('hidden');
    isUnlocked = false;
    document.getElementById('lockMsg').textContent = 'ارسم نمطا جديدا لحفظه - 4 نقاط على الاقل';
    initPattern();
  } else {
    screen.classList.add('hidden');
    isUnlocked = true;
  }
}
function lockNow(){
  var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
  if(!s.lock) return;
  var screen = document.getElementById('lockScreen');
  if(!screen) return;
  screen.classList.remove('hidden');
  isUnlocked = false;
  document.getElementById('lockMsg').textContent = 'ارسم النمط لفتح حساباتي';
  initPattern();
}
function initPattern(){
  var canvas = document.getElementById('patternCanvas');
  if(!canvas || canvas.dataset.done) return;
  canvas.dataset.done = '1';
  var ctx = canvas.getContext('2d');
  var pts = [];
  for(var r=0;r<3;r++) for(var c=0;c<3;c++) pts.push({x:50+c*100, y:50+r*100});
  var drawing = [], down = false;
  function draw(){
    ctx.clearRect(0,0,300,300);
    ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    if(drawing.length>1){ ctx.beginPath(); ctx.moveTo(pts[drawing[0]].x, pts[drawing[0]].y); drawing.forEach(function(i){ ctx.lineTo(pts[i].x, pts[i].y); }); ctx.stroke(); }
    pts.forEach(function(p,i){ ctx.beginPath(); ctx.arc(p.x,p.y, drawing.includes(i)?24:15, 0, 7); ctx.fillStyle = drawing.includes(i) ? '#D4AF37' : '#999'; ctx.fill(); });
  }
  function getPos(e){
    var rect = canvas.getBoundingClientRect();
    var cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    var cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    return {x: cx*300/rect.width, y: cy*300/rect.height};
  }
  function hit(e){
    var p = getPos(e);
    var d = pts.findIndex(function(pt){ return Math.hypot(pt.x-p.x, pt.y-p.y) < 40; });
    if(d>=0 && !drawing.includes(d)){ drawing.push(d); draw(); }
  }
  canvas.addEventListener('pointerdown', function(e){ down=true; drawing=[]; hit(e); });
  canvas.addEventListener('pointermove', function(e){ if(down) hit(e); });
  canvas.addEventListener('pointerup', function(){
    down=false;
    var msg = document.getElementById('lockMsg');
    if(drawing.length < 4){ msg.textContent = 'ارسم 4 نقاط على الاقل'; drawing=[]; draw(); return; }
    var cur = JSON.parse(localStorage.getItem('diwan_set')||'{}');
    if(!cur.pattern || !cur.pattern.length){
      cur.pattern = drawing; localStorage.setItem('diwan_set', JSON.stringify(cur));
      msg.textContent = 'تم حفظ النمط - ارسمه مرة اخرى للدخول';
      drawing=[]; draw(); return;
    }
    if(JSON.stringify(drawing) === JSON.stringify(cur.pattern)){
      document.getElementById('lockScreen').classList.add('hidden');
      isUnlocked = true;
    } else {
      msg.textContent = 'نمط خاطئ - حاول مجددا';
    }
    drawing=[]; draw();
  });
  document.getElementById('resetPattern').onclick = function(){
    var cur = JSON.parse(localStorage.getItem('diwan_set')||'{}');
    cur.pattern = []; localStorage.setItem('diwan_set', JSON.stringify(cur));
    document.getElementById('lockMsg').textContent = 'تمت اعادة التعيين - ارسم نمطا جديدا';
  };
  draw();
}
// الحل الحقيقي: اول ما تخرج من التطبيق نقفله، واول ما ترجع يطلب النمط
function setupLockOnBackground(){
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.App){
      Cap.Plugins.App.addListener('appStateChange', function(state){
        if(!state.isActive){
          // خرجت من التطبيق - نقفله
          lockNow();
        } else {
          // رجعت للتطبيق - اذا القفل مفعل، لازم يظهر
          var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
          if(s.lock && !isUnlocked){
            lockNow();
          } else if(s.lock){
            lockNow();
          }
        }
      });
    }
  }catch(e){}
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ lockNow(); }
    else {
      var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
      if(s.lock){ lockNow(); }
    }
  });
  window.addEventListener('pagehide', function(){ lockNow(); });
}
document.addEventListener('DOMContentLoaded', function(){
  checkLock();
  setupLockOnBackground();
});
window.addEventListener('load', checkLock);

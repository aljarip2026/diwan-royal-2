var isUnlocked = false;
function checkLock(){
  var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
  var screen = document.getElementById('lockScreen');
  if(!screen) return;
  if(!s.lock){ screen.classList.add('hidden'); isUnlocked = true; return; }
  // القفل مفعل
  screen.classList.remove('hidden');
  isUnlocked = false;
  var canvas = document.getElementById('patternCanvas');
  var noPat = document.getElementById('lockNoPattern');
  var msg = document.getElementById('lockMsg');
  var hint = document.getElementById('lockHint');
  if(!s.pattern || !s.pattern.length){
    // ما فيه نمط - لا تظهر شبكة النمط، اظهر زر تعيين النمط فقط
    if(canvas) canvas.style.display = 'none';
    if(hint) hint.style.display = 'none';
    if(msg) msg.textContent = 'القفل مفعل لكن لم تعيّن نمطاً بعد';
    if(noPat) noPat.classList.remove('hidden');
  } else {
    // فيه نمط - اظهر الشبكة للتحقق فقط
    if(canvas) canvas.style.display = 'block';
    if(hint) hint.style.display = 'block';
    if(noPat) noPat.classList.add('hidden');
    if(msg) msg.textContent = 'ارسم النمط لفتح التطبيق - مرة واحدة فقط';
    initPattern();
  }
}
function lockNow(){
  var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
  if(!s.lock) return;
  checkLock();
}
// تعيين النمط من الاعدادات فقط - هذا هو المكان الوحيد
function openSetPattern(){
  var m = document.getElementById('setPatternModal');
  if(!m) return;
  m.classList.remove('hidden');
  document.getElementById('setPatternMsg').textContent = 'ارسم نمطا جديدا - 4 نقاط على الاقل';
  initSetPattern();
}
function initSetPattern(){
  var canvas = document.getElementById('setPatternCanvas');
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
    pts.forEach(function(p,i){ ctx.beginPath(); ctx.arc(p.x,p.y, drawing.includes(i)?24:15, 0, 7); ctx.fillStyle = drawing.includes(i) ? '#D4AF37' : '#666'; ctx.fill(); });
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
    var msg = document.getElementById('setPatternMsg');
    if(drawing.length < 4){ msg.textContent = 'ارسم 4 نقاط على الاقل'; drawing=[]; draw(); return; }
    var cur = JSON.parse(localStorage.getItem('diwan_set')||'{}');
    cur.pattern = drawing;
    cur.lock = true;
    localStorage.setItem('diwan_set', JSON.stringify(cur));
    msg.textContent = 'تم تعيين النمط بنجاح ✅';
    setTimeout(function(){
      document.getElementById('setPatternModal').classList.add('hidden');
      if(document.getElementById('lockToggle')) document.getElementById('lockToggle').checked = true;
      // بعد تعيين النمط، اخفِ شاشة القفل وادخل التطبيق
      var ls = document.getElementById('lockScreen');
      if(ls) ls.classList.add('hidden');
      isUnlocked = true;
      alert('تم تعيين النمط بنجاح ✅\nالحين عند الخروج والعودة، ارسم نفس هذا النمط لفتح التطبيق');
    }, 600);
    drawing=[]; draw();
  });
  var c1 = document.getElementById('closeSetPattern');
  if(c1) c1.onclick = function(){ document.getElementById('setPatternModal').classList.add('hidden'); };
  var c2 = document.getElementById('cancelSetPattern');
  if(c2) c2.onclick = function(){ document.getElementById('setPatternModal').classList.add('hidden'); };
  draw();
}
// شاشة القفل - تحقق فقط، لا تنشئ نمطا ابدا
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
    var cur = JSON.parse(localStorage.getItem('diwan_set')||'{}');
    if(!cur.pattern || !cur.pattern.length){
      msg.textContent = 'لم يتم تعيين نمط بعد - اضغط زر تعيين النمط';
      var noPat = document.getElementById('lockNoPattern');
      if(noPat) noPat.classList.remove('hidden');
      canvas.style.display = 'none';
      drawing=[]; draw(); return;
    }
    if(drawing.length < 4){ msg.textContent = 'ارسم 4 نقاط على الاقل'; drawing=[]; draw(); return; }
    // تحقق مرة واحدة فقط - لازم يطابق النمط المعين في الاعدادات
    if(JSON.stringify(drawing) === JSON.stringify(cur.pattern)){
      document.getElementById('lockScreen').classList.add('hidden');
      isUnlocked = true;
    } else {
      msg.textContent = 'نمط خاطئ ❌ ارسم نفس النمط المعين في الاعدادات';
    }
    drawing=[]; draw();
  });
  draw();
}
function setupLockOnBackground(){
  try{
    var Cap = window.Capacitor;
    if(Cap && Cap.Plugins && Cap.Plugins.App){
      Cap.Plugins.App.addListener('appStateChange', function(state){
        if(!state.isActive){ lockNow(); }
        else {
          var s = JSON.parse(localStorage.getItem('diwan_set')||'{}');
          if(s.lock){ lockNow(); }
        }
      });
    }
  }catch(e){}
  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ lockNow(); }
    else { var s = JSON.parse(localStorage.getItem('diwan_set')||'{}'); if(s.lock){ lockNow(); } }
  });
  window.addEventListener('pagehide', function(){ lockNow(); });
}
document.addEventListener('DOMContentLoaded', function(){
  checkLock();
  setupLockOnBackground();
});
window.addEventListener('load', checkLock);


// المسار: diwan-royal/js/lock.js
(function(){
  let settings = JSON.parse(localStorage.getItem('diwan_set')||'{"lock":false,"pattern":[]}');
  if(!settings.lock) return;
  const screen=document.getElementById('lockScreen'), canvas=document.getElementById('patternCanvas'), ctx=canvas.getContext('2d');
  screen.classList.remove('hidden');
  let pts=[]; for(let r=0;r<3;r++) for(let c=0;c<3;c++) pts.push({x:50+c*100,y:50+r*100});
  let drawing=[], down=false;
  function draw(){ctx.clearRect(0,0,300,300); ctx.strokeStyle='#D4AF37'; ctx.lineWidth=5; ctx.lineCap='round';
    if(drawing.length>1){ctx.beginPath();ctx.moveTo(pts[drawing[0]].x,pts[drawing[0]].y);drawing.forEach(i=>ctx.lineTo(pts[i].x,pts[i].y));ctx.stroke();}
    pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,drawing.includes(i)?24:15,0,7);ctx.fillStyle=drawing.includes(i)?'#D4AF37':'#999';ctx.fill();ctx.beginPath();ctx.arc(p.x,p.y,6,0,7);ctx.fillStyle='#fff';ctx.fill();});}
  function pos(e){let r=canvas.getBoundingClientRect();return {x:(e.touches?e.touches[0].clientX:e.clientX)-r.left, y:(e.touches?e.touches[0].clientY:e.clientY)-r.top};}
  // canvas is 300x300, scale pointer to canvas coords
  function hit(e){let p=pos(e); let rect=canvas.getBoundingClientRect(); let x=p.x*300/rect.width, y=p.y*300/rect.height; let d=pts.findIndex(pt=>Math.hypot(pt.x-x,pt.y-y)<38); if(d>=0 && !drawing.includes(d)){drawing.push(d); draw();}}
  canvas.addEventListener('pointerdown',e=>{down=true;drawing=[];hit(e);});
  canvas.addEventListener('pointermove',e=>{if(down)hit(e);});
  canvas.addEventListener('pointerup',()=>{
    down=false; const msg=document.getElementById('lockMsg');
    if(drawing.length<4){msg.textContent='ارسم 4 نقاط على الأقل'; drawing=[]; draw(); return;}
    let cur=JSON.parse(localStorage.getItem('diwan_set')||'{}');
    if(!cur.pattern || !cur.pattern.length){cur.pattern=drawing; localStorage.setItem('diwan_set',JSON.stringify(cur)); msg.textContent='✅ تم حفظ النمط — ارسمه مرة أخرى للدخول'; drawing=[]; draw(); return;}
    if(JSON.stringify(drawing)===JSON.stringify(cur.pattern)){screen.classList.add('hidden');}
    else{msg.textContent='❌ نمط خاطئ — حاول مجدداً';}
    drawing=[]; draw();
  });
  document.getElementById('resetPattern').onclick=()=>{let cur=JSON.parse(localStorage.getItem('diwan_set')||'{}'); cur.pattern=[]; localStorage.setItem('diwan_set',JSON.stringify(cur)); document.getElementById('lockMsg').textContent='تمت إعادة التعيين — ارسم نمطاً جديداً';};
  document.getElementById('lockMsg').textContent = (settings.pattern&&settings.pattern.length) ? 'ارسم النمط لفتح التطبيق' : 'ارسم نمطاً جديداً لحفظه (4 نقاط على الأقل)';
  draw();
})();

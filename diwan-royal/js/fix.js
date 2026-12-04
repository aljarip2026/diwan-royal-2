alert('fix.js شغال ✅');
document.addEventListener('click', function(e){
  if((e.target.textContent||'').indexOf('تصدير') !== -1){ alert('زر التصدير انمسك ✅'); }
}, true);

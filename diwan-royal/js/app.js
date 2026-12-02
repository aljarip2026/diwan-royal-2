var $ = function(id){ return document.getElementById(id); };
var txs = JSON.parse(localStorage.getItem('diwan_txs') || '[]');
var accounts = JSON.parse(localStorage.getItem('diwan_acc') || '[{"name":"الصندوق الرئيسي","curr":"YER","bal":0},{"name":"البنك","curr":"SAR","bal":0}]');
var settings = JSON.parse(localStorage.getItem('diwan_set') || '{"theme":"gold","lock":false,"pattern":[]}');
var curType = 'in';
var fmt = function(n){ return Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); };
function save(){ localStorage.setItem('diwan_txs', JSON.stringify(txs)); localStorage.setItem('diwan_acc', JSON.stringify(accounts)); localStorage.setItem('diwan_set', JSON.stringify(settings)); render(); }
function applyTheme(){ document.body.dataset.theme = settings.theme; if($('themeSelect')) $('themeSelect').value = settings.theme; if($('themeSelect2')) $('themeSelect2').value = settings.theme; if($('lockToggle')) $('lockToggle').checked = !!settings.lock; }
function render(){
  var inn = txs.filter(function(t){return t.type==='in';}).reduce(function(a,t){return a + Number(t.amount);},0);
  var out = txs.filter(function(t){return t.type==='out';}).reduce(function(a,t){return a + Number(t.amount);},0);
  $('totalIn').textContent = fmt(inn); $('totalOut').textContent = fmt(out); $('totalBal').textContent = fmt(inn-out); $('txCount').textContent = txs.length + ' حركة';
  $('recentList').innerHTML = txs.slice(-10).reverse().map(function(t){ return '<div class="tx '+t.type+'"><div><b>'+t.note+'</b><br><small>'+t.date+' - '+t.account+' - '+t.curr+'</small></div><div class="amt">'+(t.type==='in'?'+':'-')+' '+fmt(t.amount)+' '+t.curr+'</div></div>'; }).join('') || '<p class="muted">لا توجد حركات بعد</p>';
  $('fAccount').innerHTML = accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  $('rAccount').innerHTML = '<option value="ALL">كل الحسابات</option>' + accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  $('accList').innerHTML = accounts.map(function(a,i){ return '<div class="tx"><div><b>'+a.name+'</b><br><small>'+a.curr+'</small></div><div><b>'+fmt(a.bal)+' '+a.curr+'</b><br><button class="chip" onclick="delAcc('+i+')">حذف</button></div></div>'; }).join('');
}
window.delAcc = function(i){ if(confirm('حذف الحساب؟')){ accounts.splice(i,1); save(); } };
function goPage(name){
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  $('page-'+name).classList.add('active');
  document.querySelectorAll('[data-nav]').forEach(function(x){ x.classList.remove('active'); });
  var btn = document.querySelector('[data-nav="'+name+'"]'); if(btn) btn.classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'});
  closeDrawer();
}
document.querySelectorAll('[data-nav]').forEach(function(b){ b.onclick = function(){ goPage(b.dataset.nav); }; });
document.querySelectorAll('[data-drawer]').forEach(function(a){ a.onclick = function(e){ e.preventDefault(); goPage(a.dataset.drawer); }; });
document.querySelectorAll('.seg button').forEach(function(b){ b.onclick = function(){ curType = b.dataset.type; document.querySelectorAll('.seg button').forEach(function(x){ x.classList.remove('active'); }); b.classList.add('active'); }; });
$('fDate').value = new Date().toISOString().slice(0,10);
$('txForm').onsubmit = function(e){ e.preventDefault(); txs.push({type:curType, amount:Number($('fAmount').value), curr:$('fCurrency').value, date:$('fDate').value, note:$('fNote').value.trim(), account:$('fAccount').value, cat:$('fCat').value}); save(); $('saveMsg').textContent = 'تم حفظ الحركة بنجاح'; e.target.reset(); $('fDate').value = new Date().toISOString().slice(0,10); };
$('accForm').onsubmit = function(e){ e.preventDefault(); accounts.push({name:$('aName').value.trim(), curr:$('aCurr').value, bal:Number($('aBal').value)||0}); save(); e.target.reset(); alert('تم اضافة الحساب'); };
function setTheme(v){ settings.theme = v; applyTheme(); save(); }
$('themeSelect').onchange = function(){ setTheme(this.value); };
$('themeSelect2').onchange = function(){ setTheme(this.value); };
$('lockToggle').onchange = function(){ settings.lock = this.checked; save(); if(settings.lock){ alert('تم تفعيل القفل - ارسم نمطك عند الدخول القادم'); checkLock(); } };
document.querySelectorAll('[data-preset]').forEach(function(b){ b.onclick = function(){ document.querySelectorAll('[data-preset]').forEach(function(x){ x.classList.remove('active'); }); b.classList.add('active'); var now = new Date(), f = $('rFrom'), t = $('rTo'); if(b.dataset.preset==='today') f.value = t.value = now.toISOString().slice(0,10); if(b.dataset.preset==='month'){ f.value = now.toISOString().slice(0,8)+'01'; t.value = now.toISOString().slice(0,10); } if(b.dataset.preset==='year'){ f.value = now.getFullYear()+'-01-01'; t.value = now.getFullYear()+'-12-31'; } if(b.dataset.preset==='all'){ f.value=''; t.value=''; } }; });
function buildReport(){
  var f = $('rFrom').value, t = $('rTo').value, cur = $('rCurrency').value, acc = $('rAccount').value;
  var list = txs.filter(function(x){ return (!f||x.date>=f) && (!t||x.date<=t) && (cur==='ALL'||x.curr===cur) && (acc==='ALL'||x.account===acc); }).sort(function(a,b){ return a.date.localeCompare(b.date); });
  var bal = 0, td = 0, tc = 0;
  var rows = list.map(function(x){ var d = x.type==='in'?Number(x.amount):0, c = x.type==='out'?Number(x.amount):0; td+=d; tc+=c; bal+=d-c; return '<tr><td>'+x.date+'</td><td>'+x.note+'</td><td>'+fmt(d)+'</td><td>'+fmt(c)+'</td><td>'+fmt(bal)+'</td></tr>'; }).join('');
  return '<div style="text-align:center"><div style="font-size:32px">👑</div><h2>حساباتي - كشف حساب تفصيلي</h2><p>من '+(f||'البداية')+' الى '+(t||'اليوم')+' - العملة: '+(cur==='ALL'?'كل العملات':cur)+'</p></div><table><thead><tr><th>التاريخ</th><th>البيان</th><th>المدين</th><th>الدائن</th><th>الرصيد</th></tr></thead><tbody>'+(rows||'<tr><td colspan="5">لا توجد بيانات</td></tr>')+'</tbody><tfoot><tr><td colspan="2">الاجمالي</td><td>'+fmt(td)+'</td><td>'+fmt(tc)+'</td><td>'+fmt(bal)+'</td></tr></tfoot></table>';
}
function openModalFix(){ $('reportModal').classList.remove('hidden'); try{ history.pushState({modal:1}, ''); }catch(e){} }
$('showReport').onclick = function(){ $('printArea').innerHTML = buildReport(); openModalFix(); };
$('closeModal').onclick = function(){ $('reportModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
$('exportBtn').onclick = function(){ var blob = new Blob([JSON.stringify({txs:txs, accounts:accounts, settings:settings}, null, 2)], {type:'application/json'}); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hesabati-backup.json'; a.click(); };
$('exportCsv').onclick = function(){ var csv = 'التاريخ,البيان,المدين,الدائن,العملة\n' + txs.map(function(t){ return t.date+','+t.note+','+(t.type==='in'?t.amount:0)+','+(t.type==='out'?t.amount:0)+','+t.curr; }).join('\n'); var blob = new Blob(['\ufeff'+csv], {type:'text/csv'}); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hesabati.csv'; a.click(); };
$('importFile').onchange = function(e){ var r = new FileReader(); r.onload = function(){ try{ var d = JSON.parse(r.result); txs = d.txs||txs; accounts = d.accounts||accounts; save(); alert('تمت الاستعادة بنجاح'); }catch(err){ alert('ملف غير صالح'); } }; r.readAsText(e.target.files[0]); };
$('clearBtn').onclick = function(){ if(confirm('مسح كل البيانات؟')){ txs=[]; save(); } };
function openDrawer(){ $('drawer').classList.add('open'); $('drawerOverlay').classList.add('show'); }
function closeDrawer(){ $('drawer').classList.remove('open'); $('drawerOverlay').classList.remove('show'); }
$('menuBtn').onclick = openDrawer;
$('closeDrawer').onclick = closeDrawer;
$('drawerOverlay').onclick = closeDrawer;
var startX = 0;
document.addEventListener('touchstart', function(e){ startX = e.touches[0].clientX; }, {passive:true});
document.addEventListener('touchend', function(e){ var endX = e.changedTouches[0].clientX; if(startX < 50 && endX - startX > 80) openDrawer(); if(endX - startX < -80) closeDrawer(); }, {passive:true});
window.addEventListener('popstate', function(){
  var modal = $('reportModal');
  if(modal && !modal.classList.contains('hidden')){ modal.classList.add('hidden'); return; }
  var drawer = $('drawer');
  if(drawer && drawer.classList.contains('open')){ closeDrawer(); return; }
});
applyTheme(); render();

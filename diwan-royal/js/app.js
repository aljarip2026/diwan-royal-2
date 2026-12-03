var $ = function(id){ return document.getElementById(id); };
var txs = JSON.parse(localStorage.getItem('diwan_txs') || '[]');
var accounts = JSON.parse(localStorage.getItem('diwan_acc') || '[{"name":"الصندوق الرئيسي","curr":"YER","bal":0},{"name":"البنك","curr":"SAR","bal":0}]');
var settings = JSON.parse(localStorage.getItem('diwan_set') || '{"theme":"gold","lock":false,"pattern":[]}');
var curType = 'in';
var fmt = function(n){ return Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); };
function save(){ localStorage.setItem('diwan_txs', JSON.stringify(txs)); localStorage.setItem('diwan_acc', JSON.stringify(accounts)); localStorage.setItem('diwan_set', JSON.stringify(settings)); render(); }
function applyTheme(){ document.body.dataset.theme = settings.theme; if($('themeSelect')) $('themeSelect').value = settings.theme; if($('themeSelect2')) $('themeSelect2').value = settings.theme; if($('lockToggle')) $('lockToggle').checked = !!settings.lock; }
// تجميع التحويلات: كل تحويل = قيدين بنفس المبلغ والتاريخ والبيان
function getTransfers(){
  var outs = txs.map(function(t,i){ return {t:t, i:i}; }).filter(function(x){ return x.t.cat==='تحويل' && x.t.type==='out'; });
  return outs.map(function(o){
    var inn = txs.map(function(t,i){ return {t:t, i:i}; }).find(function(x){ return x.t.cat==='تحويل' && x.t.type==='in' && x.t.amount===o.t.amount && x.t.date===o.t.date && x.t.curr===o.t.curr; });
    return {out:o, inn:inn||null};
  });
}
function renderTransfers(){
  var list = getTransfers().slice().reverse();
  var html = list.map(function(p){
    var o = p.out.t, inn = p.inn ? p.inn.t : null;
    var toName = inn ? inn.account : '؟';
    return '<div class="tx transfer"><div><b>🔄 '+o.note+'</b><br><small>'+o.date+' • من: '+o.account+' ➜ إلى: '+toName+' • '+o.curr+'</small></div><div style="text-align:left"><div class="amt">'+fmt(o.amount)+' '+o.curr+'</div><div class="tx-actions"><button class="chip" onclick="editTransfer('+p.out.i+','+(p.inn?p.inn.i:-1)+')">✏️ تعديل</button><button class="chip" onclick="delTransfer('+p.out.i+','+(p.inn?p.inn.i:-1)+')" style="border-color:#FF5C6C;color:#FF5C6C">🗑️ حذف</button></div></div></div>';
  }).join('');
  if($('transferList')) $('transferList').innerHTML = html || '';
  if($('transferEmpty')) $('transferEmpty').style.display = list.length ? 'none' : 'block';
  if($('transferListPage')) $('transferListPage').innerHTML = html || '<p class="muted">لا توجد تحويلات بعد</p>';
}
function render(){
  var inn = txs.filter(function(t){return t.type==='in';}).reduce(function(a,t){return a + Number(t.amount);},0);
  var out = txs.filter(function(t){return t.type==='out';}).reduce(function(a,t){return a + Number(t.amount);},0);
  $('totalIn').textContent = fmt(inn); $('totalOut').textContent = fmt(out); $('totalBal').textContent = fmt(inn-out); $('txCount').textContent = txs.length + ' حركة';
  $('recentList').innerHTML = txs.map(function(t,i){
    var idx = txs.length - 1 - i; var real = txs[idx];
    var cls = real.cat==='تحويل' ? 'transfer' : real.type;
    return '<div class="tx '+cls+'"><div><b>'+(real.cat==='تحويل'?'🔄 ':'')+real.note+'</b><br><small>'+real.date+' - '+real.account+' - '+real.curr+'</small></div><div style="text-align:left"><div class="amt">'+(real.type==='in'?'+':'-')+' '+fmt(real.amount)+' '+real.curr+'</div><div class="tx-actions"><button class="chip" onclick="editTx('+idx+')">✏️ تعديل</button><button class="chip" onclick="delTx('+idx+')" style="border-color:#FF5C6C;color:#FF5C6C">🗑️ حذف</button></div></div></div>';
  }).reverse().slice(0,10).join('') || '<p class="muted">لا توجد حركات بعد</p>';
  $('fAccount').innerHTML = accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  $('rAccount').innerHTML = '<option value="ALL">كل الحسابات</option>' + accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  if($('tFrom')) $('tFrom').innerHTML = accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  if($('tTo')) $('tTo').innerHTML = accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  // الحسابات مع ضغط مطول
  $('accList').innerHTML = accounts.map(function(a,i){ return '<div class="tx acc-item" data-acc="'+i+'"><div><b>'+a.name+'</b><br><small>'+a.curr+' • اضغط مطولاً للتعديل</small></div><div><b>'+fmt(a.bal)+' '+a.curr+'</b><br><small>👆 ضغطة مطولة</small></div></div>'; }).join('');
  bindLongPress();
  if($('eAccount')) $('eAccount').innerHTML = accounts.map(function(a){ return '<option>'+a.name+'</option>'; }).join('');
  renderTransfers();
}
// ضغط مطول على الحساب = تعديل / حذف
function bindLongPress(){
  document.querySelectorAll('.acc-item').forEach(function(el){
    var timer = null, moved = false;
    el.addEventListener('touchstart', function(){ moved=false; timer=setTimeout(function(){ if(!moved) openEditAcc(Number(el.dataset.acc)); }, 600); }, {passive:true});
    el.addEventListener('touchmove', function(){ moved=true; clearTimeout(timer); }, {passive:true});
    el.addEventListener('touchend', function(){ clearTimeout(timer); });
    el.addEventListener('mousedown', function(){ timer=setTimeout(function(){ openEditAcc(Number(el.dataset.acc)); }, 600); });
    el.addEventListener('mouseup', function(){ clearTimeout(timer); });
    el.addEventListener('mouseleave', function(){ clearTimeout(timer); });
  });
}
function openEditAcc(i){
  var a = accounts[i]; if(!a) return;
  $('eaIndex').value = i; $('eaName').value = a.name; $('eaCurr').value = a.curr; $('eaBal').value = a.bal;
  $('editAccModal').classList.remove('hidden');
  try{ history.pushState({modal:1}, ''); }catch(e){}
  if(navigator.vibrate) navigator.vibrate(50);
}
window.delAcc = function(i){ if(confirm('حذف الحساب "'+accounts[i].name+'"؟')){ accounts.splice(i,1); save(); } };
// تحويل: تعديل وحذف القيدين معا
window.editTransfer = function(outIdx, inIdx){
  var t = txs[outIdx]; if(!t) return;
  $('etOut').value = outIdx; $('etIn').value = inIdx;
  $('etAmount').value = t.amount; $('etDate').value = t.date; $('etNote').value = t.note.replace(' (من '+t.account+')','').replace(' (الى '+t.account+')','');
  $('editTransferModal').classList.remove('hidden');
  try{ history.pushState({modal:1}, ''); }catch(e){}
};
window.delTransfer = function(outIdx, inIdx){
  if(!confirm('حذف هذا التحويل كاملاً؟ (سيتم حذف القيدين: الصرف والقبض)')) return;
  var idxs = [outIdx, inIdx].filter(function(x){ return x>=0; }).sort(function(a,b){ return b-a; });
  idxs.forEach(function(i){ txs.splice(i,1); });
  save(); alert('تم حذف التحويل ✅');
};
window.delTx = function(i){ if(confirm('هل تريد حذف هذه الحركة نهائيا؟')){ txs.splice(i,1); save(); alert('تم حذف الحركة ✅'); } };
window.editTx = function(i){
  var t = txs[i]; if(!t) return;
  $('eIndex').value = i; $('eAmount').value = t.amount; $('eNote').value = t.note; $('eDate').value = t.date; $('eCurr').value = t.curr; $('eType').value = t.type; $('eAccount').value = t.account;
  $('editModal').classList.remove('hidden'); try{ history.pushState({modal:1}, ''); }catch(e){}
};
if($('closeEdit')) $('closeEdit').onclick = function(){ $('editModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
if($('closeEditAcc')) $('closeEditAcc').onclick = function(){ $('editAccModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
if($('closeEditTransfer')) $('closeEditTransfer').onclick = function(){ $('editTransferModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
if($('editForm')) $('editForm').onsubmit = function(e){
  e.preventDefault(); var i = Number($('eIndex').value);
  txs[i] = {type:$('eType').value, amount:Number($('eAmount').value), curr:$('eCurr').value, date:$('eDate').value, note:$('eNote').value.trim(), account:$('eAccount').value, cat:txs[i].cat||'عام'};
  save(); $('editModal').classList.add('hidden'); alert('تم تعديل الحركة ✅');
};
if($('editAccForm')) $('editAccForm').onsubmit = function(e){
  e.preventDefault(); var i = Number($('eaIndex').value);
  accounts[i] = {name:$('eaName').value.trim(), curr:$('eaCurr').value, bal:Number($('eaBal').value)||0};
  save(); $('editAccModal').classList.add('hidden'); alert('تم تعديل الحساب ✅');
};
if($('delAccBtn')) $('delAccBtn').onclick = function(){
  var i = Number($('eaIndex').value);
  if(confirm('حذف الحساب "'+accounts[i].name+'" نهائيا؟')){ accounts.splice(i,1); save(); $('editAccModal').classList.add('hidden'); alert('تم حذف الحساب ✅'); }
};
if($('editTransferForm')) $('editTransferForm').onsubmit = function(e){
  e.preventDefault();
  var oi = Number($('etOut').value), ii = Number($('etIn').value);
  var amt = Number($('etAmount').value), date = $('etDate').value, note = $('etNote').value.trim();
  if(txs[oi]){ txs[oi].amount = amt; txs[oi].date = date; txs[oi].note = note + ' (من ' + txs[oi].account + ')'; }
  if(ii>=0 && txs[ii]){ txs[ii].amount = amt; txs[ii].date = date; txs[ii].note = note + ' (الى ' + txs[ii].account + ')'; }
  save(); $('editTransferModal').classList.add('hidden'); alert('تم تعديل التحويل ✅');
};
if($('delTransferBtn')) $('delTransferBtn').onclick = function(){
  var oi = Number($('etOut').value), ii = Number($('etIn').value);
  $('editTransferModal').classList.add('hidden');
  window.delTransfer(oi, ii);
};
function goPage(name){
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  $('page-'+name).classList.add('active');
  document.querySelectorAll('[data-nav]').forEach(function(x){ x.classList.remove('active'); });
  var btn = document.querySelector('[data-nav="'+name+'"]'); if(btn) btn.classList.add('active');
  window.scrollTo({top:0, behavior:'smooth'}); closeDrawer();
}
document.querySelectorAll('[data-nav]').forEach(function(b){ b.onclick = function(){ goPage(b.dataset.nav); }; });
document.querySelectorAll('[data-drawer]').forEach(function(a){ a.onclick = function(e){ e.preventDefault(); goPage(a.dataset.drawer); }; });
document.querySelectorAll('.seg button').forEach(function(b){ b.onclick = function(){ curType = b.dataset.type; document.querySelectorAll('.seg button').forEach(function(x){ x.classList.remove('active'); }); b.classList.add('active'); }; });
$('fDate').value = new Date().toISOString().slice(0,10);
if($('tDate')) $('tDate').value = new Date().toISOString().slice(0,10);
$('txForm').onsubmit = function(e){ e.preventDefault(); txs.push({type:curType, amount:Number($('fAmount').value), curr:$('fCurrency').value, date:$('fDate').value, note:$('fNote').value.trim(), account:$('fAccount').value, cat:$('fCat').value}); save(); $('saveMsg').textContent = 'تم حفظ الحركة بنجاح ✅'; e.target.reset(); $('fDate').value = new Date().toISOString().slice(0,10); };
if($('transferForm')) $('transferForm').onsubmit = function(e){
  e.preventDefault();
  var from = $('tFrom').value, to = $('tTo').value;
  if(from === to){ alert('اختر حسابين مختلفين للتحويل'); return; }
  var amt = Number($('tAmount').value); if(!amt || amt <= 0){ alert('ادخل مبلغ صحيح'); return; }
  var curr = $('tCurr').value, date = $('tDate').value, note = ($('tNote').value.trim() || ('تحويل من ' + from + ' الى ' + to));
  txs.push({type:'out', amount:amt, curr:curr, date:date, note:note + ' (من ' + from + ')', account:from, cat:'تحويل'});
  txs.push({type:'in', amount:amt, curr:curr, date:date, note:note + ' (الى ' + to + ')', account:to, cat:'تحويل'});
  save();
  $('transferMsg').textContent = 'تم التحويل بنجاح ✅ من ' + from + ' الى ' + to + ' - ظهر الآن في الرئيسية';
  e.target.reset(); $('tDate').value = new Date().toISOString().slice(0,10);
  goPage('home');
};
$('accForm').onsubmit = function(e){ e.preventDefault(); accounts.push({name:$('aName').value.trim(), curr:$('aCurr').value, bal:Number($('aBal').value)||0}); save(); e.target.reset(); alert('تم اضافة الحساب ✅'); };
function setTheme(v){ settings.theme = v; applyTheme(); save(); }
$('themeSelect').onchange = function(){ setTheme(this.value); };
$('themeSelect2').onchange = function(){ setTheme(this.value); };
$('lockToggle').onchange = function(){
  settings.lock = this.checked; save();
  if(settings.lock){
    if(!settings.pattern || !settings.pattern.length){
      alert('فعلت القفل - الحين عيّن نمطك من زر تعيين النمط بالأسفل');
      openSetPattern();
    } else { alert('تم تفعيل الخصوصية - عند الخروج والعودة سيطلب نفس النمط'); checkLock(); }
  }
};
if($('setPatternBtn')) $('setPatternBtn').onclick = function(){ openSetPattern(); };
if($('lockSetPatternBtn')) $('lockSetPatternBtn').onclick = function(){
  $('lockScreen').classList.add('hidden');
  openSetPattern();
};
document.querySelectorAll('[data-preset]').forEach(function(b){ b.onclick = function(){ document.querySelectorAll('[data-preset]').forEach(function(x){ x.classList.remove('active'); }); b.classList.add('active'); var now = new Date(), f = $('rFrom'), t = $('rTo'); if(b.dataset.preset==='today') f.value = t.value = now.toISOString().slice(0,10); if(b.dataset.preset==='month'){ f.value = now.toISOString().slice(0,8)+'01'; t.value = now.toISOString().slice(0,10); } if(b.dataset.preset==='year'){ f.value = now.getFullYear()+'-01-01'; t.value = now.getFullYear()+'-12-31'; } if(b.dataset.preset==='all'){ f.value=''; t.value=''; } }; });
function buildReport(){
  var f = $('rFrom').value, t = $('rTo').value, cur = $('rCurrency').value, acc = $('rAccount').value;
  var list = txs.filter(function(x){ return (!f||x.date>=f) && (!t||x.date<=t) && (cur==='ALL'||x.curr===cur) && (acc==='ALL'||x.account===acc); }).sort(function(a,b){ return a.date.localeCompare(b.date); });
  var bal = 0, td = 0, tc = 0;
  var rows = list.map(function(x,i){ var d = x.type==='in'?Number(x.amount):0, c = x.type==='out'?Number(x.amount):0; td+=d; tc+=c; bal+=d-c; return '<tr><td>'+(i+1)+'</td><td>'+x.date+'</td><td class="note">'+x.note+'</td><td>'+fmt(d)+'</td><td>'+fmt(c)+'</td><td>'+fmt(bal)+'</td></tr>'; }).join('');
  var net = td - tc;
  var netLabel = net >= 0 ? 'مدين' : 'دائن';
  var netDebit = net > 0 ? fmt(net) : '';
  var netCredit = net < 0 ? fmt(Math.abs(net)) : '';
  var netBalanceText = net === 0 ? '0 متوازن' : fmt(Math.abs(net)) + ' ' + netLabel;
  var accTitle = acc === 'ALL' ? 'جميع الحسابات' : 'حساب ' + acc;
    return '<div class="report-wrap">'
    + '<div class="report-side"><span>الجرب • 784693794 • حساباتي</span></div>'
    + '<div class="report-main">'
    + '<div class="report-head"><img src="assets/icon.png" class="report-icon" alt="حساباتي" onerror="this.outerHTML=\'<div style=font-size:36px>👑</div>\'"><h2>كشف حساب ' + accTitle + '</h2><p>حساباتي • الجرب • 784693794</p><div class="report-filters"><span>📅 من: '+(f||'البداية')+'</span><span>📅 الى: '+(t||'اليوم')+'</span><span>💱 العملة: '+(cur==='ALL'?'كل العملات':cur)+'</span><span>🏦 الحساب: '+accTitle+'</span><span>📋 عدد الحركات: '+list.length+'</span></div></div>'
    + '<div class="table-scroll"><table class="report-table"><thead><tr><th>#</th><th>التاريخ</th><th>البيان</th><th>المدين</th><th>الدائن</th><th>الرصيد</th></tr></thead><tbody>'+(rows||'<tr><td colspan="6">لا توجد بيانات في هذا الفلتر</td></tr>')+'</tbody>'
    + '<tfoot><tr><td colspan="3">الاجمالي</td><td>'+fmt(td)+'</td><td>'+fmt(tc)+'</td><td>'+fmt(bal)+'</td></tr>'
    + '<tr class="net-row"><td colspan="3">صافي الرصيد</td><td>'+netDebit+'</td><td>'+netCredit+'</td><td>'+netBalanceText+'</td></tr></tfoot></table></div>'
    + '<p class="muted" style="text-align:center">⬅️ اسحب الجدول يمين ويسار لعرض جميع الاعمدة ➡️</p>'
    + '</div></div>';
}
function openModalFix(){ $('reportModal').classList.remove('hidden'); try{ history.pushState({modal:1}, ''); }catch(e){} }
$('showReport').onclick = function(){ $('printArea').innerHTML = buildReport(); openModalFix(); };
$('closeModal').onclick = function(){ $('reportModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
$('exportCsv').onclick = function(){ var csv = 'التاريخ,البيان,المدين,الدائن,العملة\n' + txs.map(function(t){ return t.date+','+t.note+','+(t.type==='in'?t.amount:0)+','+(t.type==='out'?t.amount:0)+','+t.curr; }).join('\n'); var blob = new Blob(['\ufeff'+csv], {type:'text/csv'}); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hesabati.csv'; a.click(); };
function doImport(file){
  if(!file) return;
  var r = new FileReader(); r.onload = function(){ try{ var d = JSON.parse(r.result); txs = d.txs||txs; accounts = d.accounts||accounts; save(); alert('تمت الاستعادة بنجاح ✅'); }catch(err){ alert('ملف غير صالح'); } }; r.readAsText(file);
}
$('importFile').onchange = function(e){ doImport(e.target.files[0]); };
if($('importFileDrawer')) $('importFileDrawer').onchange = function(e){ doImport(e.target.files[0]); };
$('clearBtn').onclick = function(){ if(confirm('مسح كل البيانات؟')){ txs=[]; save(); } };
function openDrawer(){ $('drawer').classList.add('open'); $('drawerOverlay').classList.add('show'); }
function closeDrawer(){ $('drawer').classList.remove('open'); $('drawerOverlay').classList.remove('show'); }
$('menuBtn').onclick = openDrawer;
$('closeDrawer').onclick = closeDrawer;
$('drawerOverlay').onclick = closeDrawer;
if($('drawerContact')) $('drawerContact').onclick = function(e){ e.preventDefault(); closeDrawer(); $('contactModal').classList.remove('hidden'); try{ history.pushState({modal:1}, ''); }catch(e){} };
if($('drawerAbout')) $('drawerAbout').onclick = function(e){ e.preventDefault(); closeDrawer(); $('aboutModal').classList.remove('hidden'); try{ history.pushState({modal:1}, ''); }catch(e){} };
if($('closeContact')) $('closeContact').onclick = function(){ $('contactModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
if($('closeAbout')) $('closeAbout').onclick = function(){ $('aboutModal').classList.add('hidden'); try{ history.back(); }catch(e){} };
if($('contactNumberBtn')) $('contactNumberBtn').onclick = function(){ var opts = $('contactOptions'); opts.classList.toggle('hidden'); opts.style.display = opts.classList.contains('hidden') ? 'none' : 'flex'; };
if($('callBtn')) $('callBtn').onclick = function(){ window.location.href = 'tel:+967784693794'; };
if($('waBtn')) $('waBtn').onclick = function(){ window.open('https://wa.me/967784693794?text=' + encodeURIComponent('مرحبا، اريد الاستفسار عن تطبيق حساباتي'), '_blank'); };
var startX = 0, startY = 0;
document.addEventListener('touchstart', function(e){ startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, {passive:true});
document.addEventListener('touchend', function(e){
  var endX = e.changedTouches[0].clientX; var endY = e.changedTouches[0].clientY;
  if(Math.abs(endY - startY) > 80) return;
  if(startX > window.innerWidth - 50 && endX - startX < -80) openDrawer();
  if(endX - startX > 80) closeDrawer();
  if(startX < 50 && endX - startX > 80) openDrawer();
}, {passive:true});
window.addEventListener('popstate', function(){
  var modal = $('reportModal'); if(modal && !modal.classList.contains('hidden')){ modal.classList.add('hidden'); return; }
  var drawer = $('drawer'); if(drawer && drawer.classList.contains('open')){ closeDrawer(); return; }
  var c = $('contactModal'); if(c && !c.classList.contains('hidden')){ c.classList.add('hidden'); return; }
  var a = $('aboutModal'); if(a && !a.classList.contains('hidden')){ a.classList.add('hidden'); return; }
  var em = $('editModal'); if(em && !em.classList.contains('hidden')){ em.classList.add('hidden'); return; }
  var sp = $('setPatternModal'); if(sp && !sp.classList.contains('hidden')){ sp.classList.add('hidden'); return; }
  var ea = $('editAccModal'); if(ea && !ea.classList.contains('hidden')){ ea.classList.add('hidden'); return; }
  var et = $('editTransferModal'); if(et && !et.classList.contains('hidden')){ et.classList.add('hidden'); return; }
});
applyTheme(); render();

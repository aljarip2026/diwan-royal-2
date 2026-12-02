
// المسار: diwan-royal/js/app.js
const $ = id => document.getElementById(id);
let txs = JSON.parse(localStorage.getItem('diwan_txs') || '[]');
let accounts = JSON.parse(localStorage.getItem('diwan_acc') || '[{"name":"الصندوق الرئيسي","curr":"YER","bal":0},{"name":"البنك","curr":"SAR","bal":0}]');
let settings = JSON.parse(localStorage.getItem('diwan_set') || '{"theme":"gold","lock":false,"pattern":[]}');
let curType='in', curPreset='all';
const fmt = n => Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
function save(){localStorage.setItem('diwan_txs',JSON.stringify(txs));localStorage.setItem('diwan_acc',JSON.stringify(accounts));localStorage.setItem('diwan_set',JSON.stringify(settings));render();}
function applyTheme(){document.body.dataset.theme=settings.theme; $('themeSelect').value=settings.theme; $('lockToggle').checked=!!settings.lock;}
function render(){
  const inn=txs.filter(t=>t.type==='in').reduce((a,t)=>a+ +t.amount,0);
  const out=txs.filter(t=>t.type==='out').reduce((a,t)=>a+ +t.amount,0);
  $('totalIn').textContent=fmt(inn); $('totalOut').textContent=fmt(out); $('totalBal').textContent=fmt(inn-out);
  $('txCount').textContent=txs.length+' حركة';
  $('recentList').innerHTML = txs.slice(-10).reverse().map(t=>`<div class="tx ${t.type}"><div><b>${t.note}</b><br><small>${t.date} • ${t.account} • ${t.curr} • ${t.cat||''}</small></div><div class="amt ${t.type}">${t.type==='in'?'+':'-'} ${fmt(t.amount)} ${t.curr}</div></div>`).join('') || '<p class="muted">لا توجد حركات بعد — أضف أول حركة من تبويب إضافة.</p>';
  $('fAccount').innerHTML=accounts.map(a=>`<option>${a.name}</option>`).join('');
  $('rAccount').innerHTML='<option value="ALL">كل الحسابات</option>'+accounts.map(a=>`<option>${a.name}</option>`).join('');
  $('accList').innerHTML=accounts.map((a,i)=>`<div class="tx"><div><b>${a.name}</b><br><small>${a.curr}</small></div><div><b>${fmt(a.bal)} ${a.curr}</b><br><button class="chip" onclick="delAcc(${i})">حذف</button></div></div>`).join('');
}
window.delAcc=i=>{if(confirm('حذف الحساب؟')){accounts.splice(i,1);save();}};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$('page-'+b.dataset.nav).classList.add('active');document.querySelectorAll('[data-nav]').forEach(x=>x.classList.remove('active'));b.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});});
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{curType=b.dataset.type;document.querySelectorAll('.seg button').forEach(x=>x.classList.remove('active'));b.classList.add('active');});
$('fDate').value=new Date().toISOString().slice(0,10);
$('txForm').onsubmit=e=>{e.preventDefault();if(!$('fAmount').value||!$('fNote').value.trim()){alert('اكتب المبلغ والبيان');return;}txs.push({type:curType,amount:+$('fAmount').value,curr:$('fCurrency').value,date:$('fDate').value,note:$('fNote').value.trim(),account:$('fAccount').value,cat:$('fCat').value});save();$('saveMsg').textContent='✅ تم حفظ الحركة بنجاح';e.target.reset();$('fDate').value=new Date().toISOString().slice(0,10);setTimeout(()=>$('saveMsg').textContent='',2500);};
$('accForm').onsubmit=e=>{e.preventDefault();accounts.push({name:$('aName').value.trim(),curr:$('aCurr').value,bal:+$('aBal').value||0});save();e.target.reset();alert('✅ تم إضافة الحساب');};
$('themeSelect').onchange=e=>{settings.theme=e.target.value;applyTheme();save();};
$('lockToggle').onchange=e=>{settings.lock=e.target.checked;save();alert(settings.lock?'تم تفعيل قفل النمط ✅':'تم إيقاف القفل');};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{curPreset=b.dataset.preset;document.querySelectorAll('[data-preset]').forEach(x=>x.classList.remove('active'));b.classList.add('active');let now=new Date(),f=$('rFrom'),t=$('rTo');if(curPreset==='today')f.value=t.value=now.toISOString().slice(0,10);if(curPreset==='month'){f.value=now.toISOString().slice(0,8)+'01';t.value=now.toISOString().slice(0,10);}if(curPreset==='year'){f.value=now.getFullYear()+'-01-01';t.value=now.getFullYear()+'-12-31';}if(curPreset==='all'){f.value='';t.value='';}});
function buildReport(){
  let f=$('rFrom').value,t=$('rTo').value,cur=$('rCurrency').value,acc=$('rAccount').value;
  let list=txs.filter(x=>(!f||x.date>=f)&&(!t||x.date<=t)&&(cur==='ALL'||x.curr===cur)&&(acc==='ALL'||x.account===acc)).sort((a,b)=>a.date.localeCompare(b.date));
  let bal=0,td=0,tc=0;
  let rows=list.map(x=>{let d=x.type==='in'?+x.amount:0,c=x.type==='out'?+x.amount:0;td+=d;tc+=c;bal+=d-c;return `<tr><td>${x.date}</td><td>${x.note}</td><td>${fmt(d)}</td><td>${fmt(c)}</td><td>${fmt(bal)}</td></tr>`;}).join('');
  return `<div style="text-align:center"><div style="font-size:32px">👑</div><h2 style="margin:4px">الديوان الملكي — كشف حساب تفصيلي</h2><p>من ${f||'البداية'} إلى ${t||'اليوم'} • العملة: ${cur==='ALL'?'كل العملات':cur} • الحساب: ${acc==='ALL'?'كل الحسابات':acc}</p></div><table><thead><tr><th>التاريخ</th><th>البيان</th><th>المدين</th><th>الدائن</th><th>الرصيد</th></tr></thead><tbody>${rows||'<tr><td colspan="5">لا توجد بيانات في هذا الفلتر</td></tr>'}</tbody><tfoot><tr><td colspan="2">الإجمالي</td><td>${fmt(td)}</td><td>${fmt(tc)}</td><td>${fmt(bal)}</td></tr></tfoot></table><p style="text-align:center;font-size:12px;color:#666">تم إنشاء الكشف من تطبيق الديوان الملكي</p>`;
}
$('showReport').onclick=()=>{$('printArea').innerHTML=buildReport();$('reportModal').classList.remove('hidden');};
$('closeModal').onclick=()=>$('reportModal').classList.add('hidden');
$('printBtn').onclick=()=>window.print();
$('pdfBtn').onclick=()=>{alert('في نافذة الطباعة اختر: الوجهة = حفظ كـ PDF');window.print();};
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify({txs,accounts,settings},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='diwan-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();};
$('exportCsv').onclick=()=>{let csv='التاريخ,البيان,المدين,الدائن,العملة,الحساب\n'+txs.map(t=>`${t.date},${t.note},${t.type==='in'?t.amount:0},${t.type==='out'?t.amount:0},${t.curr},${t.account}`).join('\n');let blob=new Blob(['\ufeff'+csv],{type:'text/csv'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='diwan.csv';a.click();};
$('importFile').onchange=e=>{let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);txs=d.txs||txs;accounts=d.accounts||accounts;save();alert('✅ تمت الاستعادة بنجاح');}catch(_){alert('ملف غير صالح');}};r.readAsText(e.target.files[0]);};
$('clearBtn').onclick=()=>{if(confirm('متأكد؟ سيتم مسح كل البيانات')){txs=[];save();}};
applyTheme();render();

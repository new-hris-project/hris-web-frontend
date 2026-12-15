/* ===== Salary decisions, special master screens and view-only screens with the server ===== */

/* ---------- handlers that are written in the page ----------
 * The server does not allow code inside the page (Content Security Policy). These are the same small actions. */
const xHand=(el,n)=>{const a=el&&el.closest&&el.closest('['+n+']');return a?[a,a.getAttribute(n)||'']:null};
document.addEventListener('click',e=>{const h=xHand(e.target,'onclick');if(!h)return;const [a,c]=h;if(/^event\.stopPropagation\(\)/.test(c)){e.stopPropagation();return}
 let m=/querySelectorAll\('(\.\w+) label'\)/.exec(c);if(m&&/checked=true/.test(c)){document.querySelectorAll(m[1]+' label').forEach(l=>{if(l.style.display!=='none')l.querySelector('input').checked=true});return}
 m=/querySelectorAll\('(\.\w+) input'\)/.exec(c);if(m&&/checked=false/.test(c)){document.querySelectorAll(m[1]+' input').forEach(i=>{i.checked=false});if(/f_kode_perusahaan/.test(c))xCoSync();return}
 m=/^kgSync\(\);kgDel\((\d+)\)/.exec(c);if(m){kgSync();kgDel(+m[1]);return}
 if(/getElementById\('f_logo'\)/.test(c)){document.getElementById('f_logo').value='';const l=a.parentNode.querySelector('.co-logo');if(l)l.innerHTML=''}},true);
function xCoSync(){const h=document.getElementById('f_kode_perusahaan');if(!h)return;h.value=[...document.querySelectorAll('.tplco input:checked')].map(x=>x.value).join(',');const n=document.getElementById('tplco_n');if(n)n.textContent=h.value?h.value.split(',').length+' selected':'All companies'}
document.addEventListener('input',e=>{const h=xHand(e.target,'oninput');if(!h)return;if(/skCalc37\(\)/.test(h[1])){skCalc37();return}
 const m=/querySelectorAll\('(\.\w+) label'\)/.exec(h[1]);if(m){const q=h[0].value.toLowerCase();document.querySelectorAll(m[1]+' label').forEach(l=>{l.style.display=l.textContent.toLowerCase().includes(q)?'':'none'})}},true);
document.addEventListener('change',e=>{const h=xHand(e.target,'onchange');if(!h)return;const c=h[1];if(/^kgTick\(\)/.test(c))kgTick();else if(/^kgSync\(\)/.test(c))kgSync();else if(/^logoPick37\(this\)/.test(c))logoPick37(h[0]);else if(/f_tpl_items/.test(c)){const f=document.getElementById('f_tpl_items');if(f)f.value=[...document.querySelectorAll('.tplk input:checked')].map(x=>x.value).join(',')}else if(/f_kode_perusahaan/.test(c))xCoSync()},true);

/* ---------- salary decisions (SK): the salary in force comes from the server ---------- */
const XSAL={d:{},wait:{},at:''};
/* loads the salaries of a date; false while they are loading, text when it failed */
function xSal(date){if(XSAL.d[date])return typeof XSAL.d[date]==='string'?XSAL.d[date]:true;if(!XSAL.wait[date]){XSAL.wait[date]=1;sapi('GET','salaries?date='+date).then(L_=>{const m={};L_.forEach(x=>{m[x.employee_no]=x});XSAL.d[date]=m},e=>{XSAL.d[date]=e.message}).then(()=>{delete XSAL.wait[date];
  const D=S.drawer;if(D&&D.r===SKR&&document.getElementById('frm'))D.vals=Object.assign({},D.vals,readForm());if([SKR,'/current_salary','/severance','/employee_movement','/new_employee'].includes(S.v))render()})}return false}
const xSalOf=(nik,date)=>{const m=XSAL.d[date],x=m&&typeof m==='object'?m[nik]:null;if(x)return x;const o=XSAL.e&&XSAL.e[date+'|'+nik];return o&&typeof o==='object'?o:null};
const xSkDate=()=>{const D=S.drawer,v=D&&D.vals&&D.vals.tanggal_efektif,r=D&&D.r===SKR&&D.id?rowOf(SKR,D.id):null,d=v||(r&&r.tanggal_efektif)||TODAY;return /^\d{4}-\d\d-\d\d$/.test(d)?d:TODAY};
const _indBefore44=indBefore37;indBefore37=function(nik,d){const x=xSalOf(nik,d);return x?Object.assign({},x.items):_indBefore44.apply(this,arguments)};
tplOfEmp=function(e){const x=e&&xSalOf(e.nik,XSAL.at||TODAY),t=x&&x.template&&refFind('/template_gaji',x.template);return t&&tplForCo(t,e.kode_perusahaan)?t:undefined};
const _inp44=inp;inp=function(f,v){const D=S.drawer;if(!D||D.r!==SKR||S.modal||!['sk_items','salary_tpl'].includes(f.k))return _inp44.apply(this,arguments);
 const date=xSkDate(),ok=xSal(date);if(ok!==true)return '<input type="hidden" id="f_'+f.k+'" name="'+f.k+'" value="'+esc(v==null?'':v)+'">'+(f.k==='sk_items'?'<div class="lbl" style="grid-column:1/-1"><span>Salary Items</span><p class="mut small" role="status">'+(ok===false?'Loading the salary in force on '+esc(dfmt(date))+'…':'Not loaded: '+esc(ok))+'</p></div>':'');
 const r=D.id?rowOf(SKR,D.id):null,nik=(D.vals&&D.vals.nik)||(r&&r.nik),e=nik&&empBy(nik),x=nik&&xSalOf(nik,date),was=e&&e.upah;XSAL.at=date;if(e&&x)e.upah=+x.basic||0;
 try{return _inp44.apply(this,arguments)}finally{XSAL.at='';if(e){if(was===undefined)delete e.upah;else e.upah=was}}};
const _validate44=validate;validate=function(route){if(route!==SKR)return _validate44.apply(this,arguments);const v=arguments[1]||{},date=v.tanggal_efektif||TODAY;if(!/^\d{4}-\d\d-\d\d$/.test(date))return _validate44.apply(this,arguments);
 if(xSal(date)!==true)return Object.assign(_validate44.apply(this,arguments)||{},{tanggal_efektif:'The salary of this date is still loading. Save again in a moment.'});XSAL.at=date;try{return _validate44.apply(this,arguments)}finally{XSAL.at=''}};
/* saving or posting an SK changes the salary in force */
const _srvLoad44=srvLoad;srvLoad=async function(route){if(route===SKR||route===NEW)XSAL.d={};if(route===SKR&&!SRV.loaded['/salary_by_schedule']&&SRV.types['/salary_by_schedule'])await _srvLoad44('/salary_by_schedule');
 if(route===SKR&&SRV.cols[KG]&&SRV.cols[KG].full&&!(DB[KG]||[]).length)await xLoadKg();return _srvLoad44.apply(this,arguments)};

/* nothing is shown until Status and Load (the user, 14-12-2026: "bahaya jika ditampilkan semua"); Active by default */
const xcsBar=P=>'<label class="row small" style="gap:6px">Status<select data-chg="xcsst" aria-label="Status" style="width:auto">'+['Active','Inactive','All'].map(v=>'<option value="'+v+'"'+((P.cst||'Active')===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+B('Load','xcsload',{sm:1,p:1,i:'refresh'});
CHG.xcsst=el=>{const P=xp('/current_salary');P.cst=el.value;if(P.lst&&P.lst!==P.cst){P.lst='';P.rows=[]}render()};
ACT.xcsload=()=>{const P=xp('/current_salary');P.lst=P.cst||'Active';render()};
{const _g=go;go=function(r){if(r!=='/current_salary'){const P=xp('/current_salary');P.lst='';P.rows=[]}return _g.apply(this,arguments)}}
SRVX['/current_salary']=r=>{const P=xp(r);P.cst=P.cst||'Active';
 if(!P.lst)return ph('Current Employee Salary','Salary in force on '+esc(dfmt(TODAY))+'. Choose the status, then Load.')+'<section class="card" style="overflow:hidden"><div class="tbar" style="gap:8px">'+xcsBar(P)+'</div><div class="empty">Choose Active, Inactive or All, then Load.</div></section>';
 const ok=xSal(TODAY),q=(P.q||'').toLowerCase();if(ok!==true)return ph('Current Employee Salary','')+'<div class="card empty" role="status">'+(ok===false?'Loading from the server…':esc(ok))+'</div>';
 const R=(P.lst==='Active'?activeEmps():EMP().filter(e=>e&&e.nik&&(P.lst==='All'||e.status!=='Active'))).filter(e=>!q||(e.nik+' '+e.nama).toLowerCase().includes(q)).map(e=>{const x=xSalOf(e.nik,TODAY)||{items:{}},s=Object.keys(x.items).reduce((a,k)=>a+(indDed37(k)?-1:1)*(+x.items[k]||0),0);return {e,x,s}});P.rows=R;
 return ph('Current Employee Salary','Salary in force on '+esc(dfmt(TODAY))+' from posted salary decisions and new employees. Items by criteria and by schedule are added in the payroll.')+'<section class="card" style="overflow:hidden"><div class="tbar" style="gap:8px">'+xcsBar(P)+'<input id="xmq" data-chg="xmq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search" style="max-width:280px"><span class="mut small">'+R.length+' employee(s)</span><span style="flex:1"></span>'+(xBtn(r,'Export')?B('Export','xcsal',{sm:1,i:'dl'}):'')+'</div>'+
  xTable([['Employee ID'],['Name'],['Organization'],['Level'],['Salary Template'],['Basic Salary',1],['Individual Items',1],['Total',1]],R.slice(0,300).map(z=>'<tr><td><button class="lnk" data-act="xcsdet" data-id="'+esc(z.e.nik)+'" title="Show the current salary">'+esc(z.e.nik)+'</button></td><td>'+esc(z.e.nama)+'</td><td>'+esc(z.e.department)+'</td><td>'+esc(z.e.tingkat_jabatan)+'</td><td>'+esc(nmOf('/template_gaji',z.x.template)||z.x.template||'-')+'</td><td class="r">'+xAmt(z.x.basic)+'</td><td class="r">'+xAmt(z.s)+'</td><td class="r"><b>'+xAmt((+z.x.basic||0)+z.s)+'</b></td></tr>'))+(R.length>300?'<div class="tbar mut small">The first 300 of '+R.length+'. Use the search.</div>':'')+'</section>'};
ACT.xcsal=()=>offerCsv('Current Employee Salary',toCsv(['Employee ID','Name','Organization','Level','Salary Template','Basic Salary','Individual Items'],(xp('/current_salary').rows||[]).map(z=>[z.e.nik,z.e.nama,z.e.department,z.e.tingkat_jabatan,z.x.template||'',+z.x.basic||0,z.s])));

/* ---------- records that only change with another transaction ---------- */
XKIND['/employee_template_gaji']=['SALARY_TEMPLATE',{code:xRf('/template_gaji','Salary Template')},'It changes with a salary decision (SK).'];XKIND['/employee_location_history']=['LOCATION',{code:xRf('/lokasi','Work Location')},'It changes with a PCN.'];
['/employee_template_gaji','/employee_location_history'].forEach(r=>{SRVX[r]=xRecords});

/* ---------- master screens of their own: each changed row is saved as that master ---------- */
const XSYNC=['/template_gaji','/kriteria_gaji','/company_design','/organization_design','/job_level_design','/job_title_design','/location_master'],XVIEW=['/search_employee','/terminated_employee','/company_structure','/organization_structure','/location_setup'];
async function xLoadKg(){await _srvLoad44(KG);(DB[KG]||[]).forEach(x=>{if(CFG[KG].calc)CFG[KG].calc(x)});srvKeep(KG)}
const xRoute=k=>Object.keys(SRV.cols).find(r=>dsOf(r)===k&&SRV.cols[r].full&&Object.keys(SRV.cols[r].fields||{}).length);
const _save44=save;save=function(){if(SRV.ready&&!SRV.busy&&XSYNC.includes(S.v)){const K=Object.keys(SRV.snap).filter(k=>JSON.stringify(DB[k])!==SRV.snap[k]);
  if(K.length&&K.every(xRoute)){const work=[],no=[];K.forEach(k=>{const r=xRoute(k),c=SRV.cols[r],st=srvStat(CFG[r]),was=new Map(JSON.parse(SRV.snap[k]).map(x=>[String(x.id),x])),sig=x=>JSON.stringify([srvData(c.fields,x),x[st]==='Inactive']);
    (DB[k]||[]).forEach(x=>{const o=was.get(String(x.id));was.delete(String(x.id));if(!o)work.push([r,x,null]);else if(sig(o)!==sig(x))work.push([r,x,o])});if(was.size)no.push('Records on the server are not deleted. Make a record inactive instead.')});
   K.forEach(k=>{DB[k]=JSON.parse(SRV.snap[k])});
   if(work.length||no.length){setTimeout(()=>srvWork('Saving on the server…',async()=>{const bad=no.slice();for(const [r,x,o] of (no.length?[]:work)){try{await srvSend(r,x,o,srvId())}catch(e){bad.push((x.nama||x.kode||srvName(r))+': '+e.message);if(!e.status)break}}
     for(const k of K){if(k===dsOf(KG))await xLoadKg();else await _srvLoad44(xRoute(k))}return ()=>{render();if(bad.length)srvInfo('Not saved',bad)}}).then(f=>f&&f()),0);return}
   K.forEach(srvKeep);return}}
 return _save44.apply(this,arguments)};
XSYNC.concat(XVIEW).forEach(r=>{SRVX[r]=()=>{if(r===KG&&!SRV.loaded[KG]&&!SRV.wait[KG]){xLoadKg().then(()=>{if(S.v===r)render()});return srvWait(r)}if(r===KG&&SRV.wait[KG])return srvWait(r);const f=V[(CFG[r]||{}).t];
 return (XVIEW.includes(r)?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span><b>View only.</b> This page shows data of the server. Changes are made in their own menus.</span></div>':'')+f(r)}});
SRVX['/payroll_guide']=r=>V[CFG[r].t](r);
/* the process guides of the modules: pages of the screens only, no data of the server */
if(typeof GUIDES!=='undefined')Object.keys(GUIDES).forEach(r=>{SRVX[r]=()=>gdPage(r)});

/* ---------- start ---------- */
const _home44=srvHome;srvHome=function(){const L_=['/current_salary'].concat(XSYNC,XVIEW).filter(r=>canMenu(r));return _home44()+(L_.length?'<h2 style="font-size:17px;margin:0">More</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:12px;margin:10px 0 24px">'+L_.map(r=>'<button class="card" data-act="nav" data-id="'+r+'" style="padding:14px 16px;text-align:left;cursor:pointer;min-width:0"><b>'+esc((IDX_R[r]||{}).l||srvName(r))+'</b></button>').join('')+'</div>':'')};
/* Current Employee Salary: a click on the Employee ID shows the whole salary package, as the employee page does
 * (basic salary, individual items, by criteria and by schedule), without leaving the page (Temuan 1, 03-12-2026) */
ACT.xcsdet=id=>{const e=(DB[SRVPDC]||[]).find(x=>String(x.nik)===String(id));if(!e||!e.id)return;
 srvWork('Loading…',()=>sapi('GET','employees/'+e.id+'/salary-package?period='+PERIOD).then(d=>()=>{const R=[['I01','Basic Salary',+d.basic||0]].concat(Object.entries(d.items||{}).map(([k,v])=>[k,nmOf('/komponen_gaji',k)||k,+v])),tot=R.reduce((a,x)=>a+x[2],0);
  S.modal={k:'info',t:esc(e.nama),w:640,b:'<div class="mut small">'+esc(e.nik)+' · '+esc(e.posisi||'')+' · '+esc(e.department||'')+'</div>'+kv37([['Salary Template',d.template?(d.template+(nmOf('/template_gaji',d.template)&&nmOf('/template_gaji',d.template)!==d.template?' · '+nmOf('/template_gaji',d.template):'')):''],['Effective Date',d.effective?dfmt(d.effective):'—']])+
   xTable([['Code'],['Salary Component'],['Amount / month',1]],R.map(x=>'<tr><td class="mut">'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td class="r">'+xAmt(x[2])+'</td></tr>'))+'<div class="row jb" style="margin-top:12px"><b>Total gross</b><b>'+xAmt(tot)+'</b></div>'};render()},er=>()=>srvInfo('Not opened',[er.message]))).then(f=>f&&f())};
/* the Individual Salary Changes form reads the salary of its one employee, not of the whole company (19,000 employees took
   seconds on every edit; the user, 13-12-2026: "bagian bawah loadingnya lama sekali") */
XSAL.e={};
function xSal1(date,nik){if(XSAL.d[date])return xSal(date);if(!nik)return true;const k=date+'|'+nik,m=XSAL.e[k];if(m)return typeof m==='string'?m:true;
 if(!XSAL.wait[k]){XSAL.wait[k]=1;sapi('GET','salaries?date='+date+'&employee_no='+encodeURIComponent(nik)).then(L_=>{XSAL.e[k]=L_.find(x=>x.employee_no===nik)||{employee_no:nik,basic:'0',items:{}}},e=>{XSAL.e[k]=e.message}).then(()=>{delete XSAL.wait[k];
  const D=S.drawer;if(D&&D.r===SKR&&document.getElementById('frm'))D.vals=Object.assign({},D.vals,readForm());if(S.v===SKR)render()})}return false}
{const skNik=()=>{const D=S.drawer,r=D&&D.id?rowOf(SKR,D.id):null;return (D&&D.vals&&D.vals.nik)||(r&&r.nik)||''};
 const _in=inp;inp=function(f,v){const D=S.drawer;if(!D||D.r!==SKR||S.modal||!['sk_items','salary_tpl'].includes(f.k))return _in.apply(this,arguments);
  const date=xSkDate();if(XSAL.d[date]||xSal1(date,skNik())!==true)return _in.apply(this,arguments);
  /* the one employee is loaded: let the form see it as loaded */
  XSAL.d[date]={__one:1};try{return _in.apply(this,arguments)}finally{delete XSAL.d[date]}};
 const _va=validate;validate=function(route){if(route!==SKR)return _va.apply(this,arguments);const v=arguments[1]||{},date=v.tanggal_efektif||TODAY,nik=v.nik||skNik();
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||XSAL.d[date])return _va.apply(this,arguments);const ok=xSal1(date,nik);if(ok!==true)return Object.assign(_va.apply(this,arguments)||{},{tanggal_efektif:ok===false?'The salary of this date is still loading. Save again in a moment.':ok});
  XSAL.d[date]={__one:1};try{return _va.apply(this,arguments)}finally{delete XSAL.d[date]}};
 const _l=srvLoad;srvLoad=function(route){if(route===SKR||route===NEW)XSAL.e={};return _l.apply(this,arguments)}}
/* Current Employee Salary (the user, 15-12-2026: "tdk ada tombol search, hanya bs loading; ini memberatkan sistem"): choose the
   status, type an employee ID or name, then Search; the server reads only that page (25) of the chosen status */
SRVX['/current_salary']=r=>{const P=xp(r);P.cst=P.cst||'Active';const pg=P.cpg||1,lim=25;
 const head=ph('Current Employee Salary','Salary in force on '+esc(dfmt(TODAY))+' from posted salary decisions and new employees. Choose the status, type an employee ID or name, then Search. Items by criteria and by schedule are added in the payroll.');
 const bar='<div class="tbar" style="gap:8px"><label class="row small" style="gap:6px">Status<select data-chg="xcsst" aria-label="Status" style="width:auto">'+['Active','Inactive','All'].map(v=>'<option value="'+v+'"'+(P.cst===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
  '<input id="xcsq" data-chg="xcsq" value="'+esc(P.cq||'')+'" placeholder="Search employee, then Enter" aria-label="Search employee" style="max-width:280px">'+B('Search','xcsgo',{sm:1,p:1,i:'srch'})+
  (P.cres&&P.cres.total!=null?'<span class="mut small">'+P.cres.total+' employee(s)</span>':'')+'<span style="flex:1"></span>'+(xBtn(r,'Export')&&P.cres&&P.cres.rows&&P.cres.rows.length?B('Export','xcsal',{sm:1,i:'dl'}):'')+'</div>';
 if(!P.cgo)return head+'<section class="card" style="overflow:hidden">'+bar+'<div class="empty">Choose Active, Inactive or All, type an employee ID or name (or leave it empty for all of that status), then Search.</div></section>';
 const key=[P.cst,P.cq||'',pg].join('|');
 if(P.ckey!==key){if(P.cbusy!==key){P.cbusy=key;sapi('GET','salaries?date='+TODAY+'&status='+P.cst+'&page='+pg+'&limit='+lim+(P.cq?'&search='+encodeURIComponent(P.cq):'')).then(d=>{P.cres=d;P.cerr=''},e=>{P.cerr=e.message;P.cres=null}).then(()=>{P.ckey=key;P.cbusy='';if(S.v===r)render()})}
  return head+'<section class="card" style="overflow:hidden">'+bar+'<div class="empty" role="status">Loading from the server…</div></section>'}
 if(P.cerr)return head+'<section class="card" style="overflow:hidden">'+bar+'<div class="banner" role="alert">'+esc(P.cerr)+'</div></section>';
 const R=(P.cres.rows||[]).map(x=>{const s=Object.keys(x.items||{}).reduce((a,k)=>a+(indDed37(k)?-1:1)*(+x.items[k]||0),0);return {e:{nik:x.employee_no,nama:x.full_name,department:nmOf('/department',x.department_code)||x.department_code||'',tingkat_jabatan:nmOf('/tingkat_jabatan',x.job_level_code)||x.job_level_code||''},x,s}});P.rows=R;
 const pages=Math.max(1,Math.ceil((P.cres.total||0)/lim));
 return head+'<section class="card" style="overflow:hidden">'+bar+
  xTable([['Employee ID'],['Name'],['Organization'],['Level'],['Salary Template'],['Basic Salary',1],['Individual Items',1],['Total',1]],R.map(z=>'<tr><td><button class="lnk" data-act="xcsdet" data-id="'+esc(z.e.nik)+'" title="Show the current salary">'+esc(z.e.nik)+'</button></td><td>'+esc(z.e.nama)+'</td><td>'+esc(z.e.department)+'</td><td>'+esc(z.e.tingkat_jabatan)+'</td><td>'+esc(nmOf('/template_gaji',z.x.template)||z.x.template||'-')+'</td><td class="r">'+xAmt(z.x.basic)+'</td><td class="r">'+xAmt(z.s)+'</td><td class="r"><b>'+xAmt((+z.x.basic||0)+z.s)+'</b></td></tr>'),'No employee found.')+
  (pages>1?'<div class="tbar small" style="gap:8px">'+B('Previous','xcspg',{sm:1,id:pg-1,dis:pg<=1})+'<span>Page '+pg+' of '+pages+'</span>'+B('Next','xcspg',{sm:1,id:pg+1,dis:pg>=pages})+'</div>':'')+'</section>'};
CHG.xcsst=el=>{const P=xp('/current_salary');P.cst=el.value;P.cpg=1;P.cgo=0;P.cres=null;P.ckey='';render()};
CHG.xcsq=el=>{const P=xp('/current_salary');P.cq=el.value.trim();P.cpg=1;P.cgo=1;P.ckey='';render()};
ACT.xcsgo=()=>{const P=xp('/current_salary'),i=document.getElementById('xcsq');if(i)P.cq=i.value.trim();P.cpg=1;P.cgo=1;P.ckey='';render()};
ACT.xcspg=id=>{const P=xp('/current_salary');P.cpg=+id;render()};

/* ===== Screens with settings of their own, more views of posted payroll, and Mass Termination ===== */
/* page => the settings that it changes; each is saved on the server when the page saves */
const XSET={'/bpc_rate':['ltaArea','ltaMx'],'/kpp':['kppMem'],'/severance_setup':['sevTab'],'/so_setup':['so'],'/bpjs_premium':['bpjsPay'],'/severance':['sev','sevTab']},XSETV={v:{},was:{},st:{}};
/* the screens of port 3100 for two lists that also have settings */
const XORIG={'/bpc_rate':'lta37','/kpp':'kpp37'};
function xSetLoad(r){const K=XSET[r];if(XSETV.st[r])return XSETV.st[r];XSETV.st[r]='wait';
 sapi('GET','settings/values?keys='+K.join(',')).then(d=>{K.forEach(k=>{const x=d[k];XSETV.v[k]=x.version;if(x.value!=null)DB[k]=x.value;else delete DB[k];XSETV.was[k]=JSON.stringify(DB[k]);if(SRVWATCH(k))srvKeep(k)});XSETV.st[r]='ok'},e=>{XSETV.st[r]='err';XSETV.err=e.message}).then(()=>{if(S.v===r)render()});return 'wait'}
const _save45=save;save=function(){if(SRV.ready&&!SRV.busy&&XSET[S.v]&&XSETV.st[S.v]==='ok'){const r=S.v,ch=XSET[r].filter(k=>JSON.stringify(DB[k])!==XSETV.was[k]);
  if(ch.length){const val={};ch.forEach(k=>{val[k]=DB[k];if(SRVWATCH(k))srvKeep(k)});
   setTimeout(()=>srvWork('Saving on the server…',async()=>{const bad=[];for(const k of ch){try{const x=await sapi('PUT','settings/values/'+k,{version:XSETV.v[k]||0,value:val[k]});XSETV.v[k]=x.version;XSETV.was[k]=JSON.stringify(x.value)}catch(e){bad.push(e.message);break}}
    if(bad.length){XSETV.st[r]='';xSetLoad(r)}return ()=>{render();if(bad.length)srvInfo('Not saved',bad.concat(['The data on the screen is read again from the server.']))}}).then(f=>f&&f()),0)}}
 return _save45.apply(this,arguments)};
Object.keys(XSET).forEach(r=>{const own=SRVX[r];SRVX[r]=p=>{const st=xSetLoad(p);if(st==='wait')return srvWait(p);if(st==='err')return ph(srvName(p),'')+'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>';
 if(own)return own(p);const f=V[XORIG[p]||(CFG[p]||{}).t];return f?f(p):srvLock(p)}});
/* the two lists keep their own screen; changed rows are saved as masters */
XSYNC.push('/bpc_rate','/kpp','/severance_setup','/discipline_setup');
SRVX['/discipline_setup']=r=>V[CFG[r].t](r);
SRVX['/temporary_employee']=r=>'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span><b>View only.</b> A contract extension is made with a PCN.</span></div>'+V[CFG[r].t](r);

/* ---------- views of posted payroll ---------- */
['/pph_21','/tax_simulation','/bpjs_premium','/report_builder'].forEach(r=>{if(!XREP.includes(r))XREP.push(r)});
/* PPh 21 Process keeps its result on the screen only; the tax itself is in the payroll */
const _p21=ACT.p21;ACT.p21=function(){try{return _p21.apply(this,arguments)}finally{toast('Calculated on this screen only. It is not saved: the tax of each month is in the posted payroll.')}};

/* ---------- Mass Termination: each new termination is saved as a transaction ---------- */
const TRM='/employee_termination';
const _save45m=save;save=function(){if(SRV.ready&&!SRV.busy&&S.v==='/mass_termination'&&SRV.types[TRM]&&SRV.snap[TRM]){const was=new Set(JSON.parse(SRV.snap[TRM]).map(x=>String(x.id))),add=(DB[TRM]||[]).filter(x=>!was.has(String(x.id)));
  if(add.length){DB[TRM]=JSON.parse(SRV.snap[TRM]);setTimeout(()=>srvWork('Saving on the server…',async()=>{let n=0;const bad=[];for(let i=0;i<add.length;i++){srvBusy('Saving '+(i+1)+' of '+add.length+'…');try{await srvSend(TRM,add[i],null,srvId());n++}catch(e){bad.push((add[i].nama_lengkap||add[i].nik)+': '+e.message);if(!e.status)break}}
    await srvLoad(TRM);return ()=>{render();toast(n+' termination(s) saved on the server as Open.',bad.length?'err':undefined);if(bad.length)srvInfo(bad.length+' termination(s) were not saved',bad)}}).then(f=>f&&f()),0)}}
 return _save45m.apply(this,arguments)};
SRVX['/mass_termination']=r=>{if(!SRV.types[TRM])return srvLock(r);if(!SRV.loaded[TRM]){srvLoad(TRM).then(()=>{if(S.v===r)render()});return srvWait(r)}return '<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>The terminations are saved as <b>Open</b>. Approve and post them in Termination.</span></div>'+V[CFG[r].t](r)};
/* ---------- Severance Pay Process: the formulas of port 3100 with the salary, leave and settings of the server ---------- */
const XSEV={st:'',err:''};
const _indAll45=indAll37;indAll37=function(nik,p){const x=S.v==='/severance'&&xSalOf(nik,TODAY);return x?Object.assign({},x.items):_indAll45.apply(this,arguments)};
/* O-42 (the user, 19-12-2026): the leave left = the balance of every leave period still in force on the effective date (not only that year) */
async function xSevLoad(){const T=(DB[TRM]||[]).filter(r=>r.hitung_pesangon==='Yes'&&/^\d{4}-\d\d-\d\d/.test(String(r.tanggal_efektif||''))),N={},L_=[];
 T.forEach(r=>{const y=+String(r.tanggal_efektif).slice(0,4);for(let k=y-3;k<=y;k++)(N[k]=N[k]||new Set()).add(String(r.nik))});const B=[];
 for(const y of Object.keys(N)){const all=[...N[y]];for(let i=0;i<all.length;i+=100)(await sapi('GET','leave/balances?year='+y+'&employee_no='+encodeURIComponent(all.slice(i,i+100).join(',')))).filter(b=>b.leave_type_code==='Annual Leave').forEach(b=>B.push(b))}
 T.forEach(r=>{const ef=String(r.tanggal_efektif).slice(0,10),P=B.filter(b=>b.employee_no===String(r.nik)&&String(b.period_from)<=ef&&String(b.expires_on)>=ef);if(!P.length)return;
  const ent=P.reduce((a,b)=>a+(+b.entitled||0),0),bal=P.reduce((a,b)=>a+(+b.balance||0),0);L_.push({nik:String(r.nik),tahun:+ef.slice(0,4),ent,taken:ent-bal})});
 DB.leaveBal=L_;srvKeep('leaveBal');if(SRV.types['/salary_by_schedule']&&!SRV.loaded['/salary_by_schedule'])await srvLoad('/salary_by_schedule')}
const _sevX=SRVX['/severance'];SRVX['/severance']=r=>{if(!SRV.types[TRM])return srvLock(r);if(!SRV.loaded[TRM]){srvLoad(TRM).then(()=>{if(S.v===r)render()});return srvWait(r)}
 const ok=xSal(TODAY);if(ok!==true)return ok===false?srvWait(r):ph('Severance Pay Process','')+'<div class="banner" role="alert">'+esc(ok)+'</div>';
 if(XSEV.st!=='ok'){if(XSEV.st!=='wait'){XSEV.st='wait';xSevLoad().then(()=>{XSEV.st='ok'},e=>{XSEV.st='err';XSEV.err=e.message}).then(()=>{if(S.v===r)render()})}return XSEV.st==='err'?ph('Severance Pay Process','')+'<div class="banner" role="alert">'+esc(XSEV.err)+'</div>':srvWait(r)}
 /* the salary in force today, only on this screen */
 DB[SRVPDC].forEach(e=>{const x=xSalOf(e.nik,TODAY);if(x)e.upah=+x.basic||0});srvKeep(SRVPDC);
 return '<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Calculated with the formulas of port 3100, from the salary, annual leave and Severance Setup on the server. A processed result is saved on the server.</span></div>'+_sevX(r)};
const _go45=go;go=function(r){if(r==='/severance')XSEV.st='';return _go45.apply(this,arguments)};

/* Salary Item on the server, laid out as in Blue (1043050000 Payroll - Salary Item Master), like port 3100: Tasks Salary Item /
 * Salary Item Group, Display Salary Item List; the items in four tabs (Income, Income Fixed, Deduction, Deduction Fixed Template).
 * The item form also has PPh 21 (Taxable / Not taxable / Reduces taxable income). The PPh item (1721-A1) of a salary item is set
 * only in PPh Template · PPh Items, per template (the user, 15-12-2026). */
(function(){const c=CFG['/komponen_gaji'];if(!c)return;c.F=(c.F||[]).filter(f=>!['pph21','kode_komponen_pph'].includes(f.k));
 addF('/komponen_gaji','PPh 21#pph21:sel=Taxable,Not taxable,Reduces taxable income');
 if(V.si37){const view=V.si37,list=vList;vList=function(route){return route==='/komponen_gaji'?si45(route):list.apply(this,arguments)};const si45=route=>view(route).replace('Tax treatment is set in PPh 21 › PPh 21 Template.','Tax treatment (PPh 21) is set in the item form.')}})();

/* Disciplinary Setup › remove a violation from a level (QA, 08-12-2026): the server keeps its records, so the link is made
 * Inactive instead of taken out of the list; before, the remove answered "Records on the server are not deleted". */
const _dsdel45=ACT.dsdel37;ACT.dsdel37=function(k){if(!SRV.ready)return _dsdel45.apply(this,arguments);const P=pst('/discipline_setup');
 const x=(DB[VLM]||[]).find(z=>z.warning_level_code===P.dlv&&z.violation_code===k&&z.aktif!=='Inactive');
 /* a migrated link of the old sanction matrix (C-05): its rows of /tingkat_pelanggaran are made Inactive */
 const M=(DB['/tingkat_pelanggaran']||[]).filter(m=>m.warning_level_code===P.dlv&&m.violation_code===k&&m.aktif!=='Inactive');if(!x&&!M.length)return;if(x)x.aktif='Inactive';M.forEach(m=>{m.aktif='Inactive'});
 audit({action:'Delete',route:'/discipline_setup',record:P.dlv+' '+k});save();render();toast('Violation removed from the level.')};

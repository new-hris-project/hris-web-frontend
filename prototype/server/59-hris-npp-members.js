/* ===== NPP BPJS TK and BU BPJS Kesehatan: the locations and job levels of each BU (the user, 05-12-2026) =====
   As the KPP (KPP Master › Company · Location · Level): a PCN that changes the company, location or job level moves the
   employee to the BU that matches. NPP BPJS TK: location + job level; BU BPJS Kesehatan: job level. The company is that of the BU. */
{
 const NM={'/npp_bpjs_tk':{key:'nppTkMem',loc:true,t:'Location · Level'},'/npp_bpjs_kes':{key:'nppKesMem',loc:false,t:'Job Level'}};
 Object.keys(NM).forEach(r=>{XSET[r]=[NM[r].key]});
 const nmRows=k=>DB[k]=Array.isArray(DB[k])?DB[k]:[];
 const nmCard=r=>{const N=NM[r],P=pst(r),B_=refRows(r).filter(x=>(x.aktif||x.status||'Active')==='Active');if(!B_.length)return '';
  const sel=B_.some(x=>x.kode===P.nmk)?P.nmk:B_[0].kode;P.nmk=sel;const m=nmRows(N.key).find(x=>x.npp===sel)||{loc:[],lvl:[]},ed=canBtn(r,'Edit');
  const grp=(t,k,R)=>'<div class="lbl"><span>'+t+' <span class="mut small">(none ticked = any)</span></span><div class="cks" style="max-height:200px;overflow:auto">'+R.map(x=>'<label><input type="checkbox" data-chg="nmck" data-r="'+r+'" data-k="'+k+'" value="'+esc(x[0])+'"'+((m[k]||[]).includes(x[0])?' checked':'')+(ed?'':' disabled')+'> '+esc(x[1])+'</label>').join('')+'</div></div>';
  const bu=B_.find(x=>x.kode===sel)||{};
  return '<div style="margin-top:16px">'+card('Members of '+esc(bu.nama||sel)+' ('+N.t+')','company '+esc(bu.kode_perusahaan||'—')+' · a PCN that changes the company, location or job level moves the employee to the BU that matches',
   '<div style="padding:12px 16px;display:grid;gap:14px">'+(N.loc?grp('Location','loc',refRows('/lokasi').map(x=>[x.kode,x.nama])):'')+grp('Job Level','lvl',refRows('/tingkat_jabatan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]))+
   (ed?'<div>'+B('Save combination','nmsave',{sm:1,i:'check'})+'</div>':'')+'</div>',
   '<label class="row small" style="gap:6px"><b>BU</b><select data-chg="nmsel" data-r="'+r+'" data-keep>'+B_.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label>')+'</div>'};
 CHG.nmsel=el=>{pst(el.dataset.r).nmk=el.value;render()};
 CHG.nmck=el=>{const r=el.dataset.r,N=NM[r],M=nmRows(N.key),P=pst(r);let m=M.find(x=>x.npp===P.nmk);if(!m){m={npp:P.nmk,loc:[],lvl:[]};M.push(m)}const s=new Set(m[el.dataset.k]||[]);el.checked?s.add(el.value):s.delete(el.value);m[el.dataset.k]=[...s]};
 ACT.nmsave=()=>{save();render()};
 /* the list itself is the usual page (with its status filter); the combination card comes below it */
 Object.keys(NM).forEach(r=>{const own=SRVX[r];const me=p=>{const st=xSetLoad(p);if(st==='wait')return srvWait(p);if(st==='err')return ph(srvName(p),'')+'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>';
  let h;if(own)h=own(p);else{delete SRVX[p];try{h=page(p)}finally{SRVX[p]=me}}return h+nmCard(p)};SRVX[r]=me});
}
/* New Employee: KPP and the BU BPJS are set by the combinations when the employee is posted (the user, 05-12-2026) */
{const c=CFG[NEW];if(c)c.F.forEach(f=>{const L={nh_kpp:'KPP',nh_kesbu:'BPJS Kesehatan NPP',nh_tknpp:'BPJS Ketenagakerjaan NPP'}[f.k];if(L){f.l=L+' (automatic from the combination, set by the server on Save)';f.req=false}})}
/* KPP Master › Company · Location · Level: a KPP can have several combinations (as Blue: KP01 levels A–E to one KPP, F–I to another) */
{
 const KM=()=>DB.kppMem=Array.isArray(DB.kppMem)?DB.kppMem:[];
 const ck=(t,k,i,R,on,ed)=>'<div class="lbl"><span>'+t+' <span class="mut small">(none ticked = any)</span></span><div class="cks" style="max-height:180px;overflow:auto">'+R.map(x=>'<label><input type="checkbox" data-chg="kpm59" data-i="'+i+'" data-k="'+k+'" value="'+esc(x[0])+'"'+(on.includes(x[0])?' checked':'')+(ed?'':' disabled')+'> '+esc(x[1])+'</label>').join('')+'</div></div>';
 const body=(route,sel,ed)=>{const M=KM(),rows=M.map((m,i)=>[m,i]).filter(([m])=>m.kpp===sel),CO=refRows('/perusahaan').map(x=>[x.kode,x.nama]),LO=refRows('/lokasi').map(x=>[x.kode,x.nama]),LV=refRows('/tingkat_jabatan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);
  const K=refRows(KPP),pick='<label class="row small" style="gap:6px"><b>KPP</b><select data-chg="kk37" data-keep>'+K.map(k=>'<option value="'+esc(k.kode)+'"'+(k.kode===sel?' selected':'')+'>'+esc(k.kode+' · '+k.nama)+'</option>').join('')+'</select></label>';
  const one=([m,i],n)=>'<div class="card" style="padding:12px 16px;display:grid;gap:12px"><div class="row jb"><b>Combination '+(n+1)+'</b>'+(ed?B('Remove','kpm59del',{sm:1,i:'trash',id:i}):'')+'</div>'+ck('Company','co',i,CO,m.co||[],ed)+ck('Location','loc',i,LO,m.loc||[],ed)+ck('Job Level','lvl',i,LV,m.lvl||[],ed)+'</div>';
  return card('Members of '+(nmOf(KPP,sel)||sel),rows.length+' combination(s) · an employee belongs to the KPP of the combination that matches company, location and job level',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+(rows.length?rows.map(one).join(''):'<div class="mut">No combination yet.</div>')+(ed?'<div>'+B('Add combination','kpm59add',{sm:1,i:'plus'})+'</div>':'')+'</div>',pick)};
 CHG.kpm59=el=>{const m=KM()[+el.dataset.i];if(!m)return;const s=new Set(m[el.dataset.k]||[]);el.checked?s.add(el.value):s.delete(el.value);m[el.dataset.k]=[...s]};
 ACT.kpm59add=()=>{KM().push({kpp:pst(KPP).kk,co:[],loc:[],lvl:[]});render()};
 ACT.kpm59del=id=>{KM().splice(+id,1);render()};
 const _k=V.kpp37;if(_k)V.kpp37=function(route){const P=pst(route);if((P.kt||'mst')!=='mem')return _k.apply(this,arguments);
  P.kt='mst';let h;try{h=_k.apply(this,arguments)}finally{P.kt='mem'}
  const a=h.indexOf('<div class="bws-b">');if(a<0)return h;
  h=h.replace('<button class="bws-i on" data-act="kt37" data-id="mst">','<button class="bws-i" data-act="kt37" data-id="mst">').replace('<button class="bws-i" data-act="kt37" data-id="mem">','<button class="bws-i on" data-act="kt37" data-id="mem">');
  const b=h.indexOf('<div class="bws-b">');return h.slice(0,b+19)+body(route,P.kk,!!P.__ed)+'</div></div>'};
}
/* Reminder Setup: who reviews, and the note that goes with the reminder (the user, 05-12-2026) */
{if(CFG['/reminder_setup']){addF('/reminder_setup','Kind#jenis:sel=Contract,Probation,Retirement,Document,Certificate,Birthday,Work Anniversary|Days Before#hari:num|Reviewed By#review_by:sel=None,Parent Job Title,Job Title|Reviewer Job Titles#review_titles|Note#keterangan:area');
 const L={hari:'Days Before (the reminder starts this many days before the date)',review_by:'Reviewed By (Parent Job Title = the holder of the parent job title of the employee)',review_titles:'Reviewer Job Titles (for Reviewed By = Job Title)',keterangan:'Note (sent to the reviewer with the reminder)'};
 CFG['/reminder_setup'].F.forEach(f=>{if(L[f.k])f.l=L[f.k]});CFG['/reminder_setup']._D=null}}
/* Reminder Setup: the reviewer job titles only for Reviewed By = Job Title, as a drop-down list where several can be ticked (the user, 05-12-2026) */
{
 const RS='/reminder_setup',isRs=o=>o&&(o.route===RS||o.r===RS);
 const sum=v=>{const s=String(v||'').split(',').filter(Boolean);return s.length?s.map(k=>nmOf('/posisi',k)||k).join(', '):'Choose one or more job titles'};
 const _fh=xFormHtml;xFormHtml=function(){const h=_fh.apply(this,arguments),o=XFM.on;if(!isRs(o)||typeof document==='undefined')return h;
  const T=document.createElement('template');T.innerHTML=h;const box=T.content.querySelector('[data-xfm="review_titles"]'),lab=box&&box.closest('label.lbl');
  if(lab){if(o.v.review_by!=='Job Title')lab.remove();else{const cks=lab.querySelector('.cks'),hint=lab.querySelector('span.mut.small');if(hint)hint.remove();
   // the chosen job titles as chips with ×, and a drop-down to add one more (the user, 05-12-2026); the ticks stay hidden and hold the value
   const on=[...cks.querySelectorAll('input[type=checkbox]')];cks.style.display='none';
   const pick=document.createElement('div');pick.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center';
   pick.innerHTML=on.filter(c=>c.checked).map(c=>'<span class="chip" style="display:inline-flex;align-items:center;gap:4px">'+esc(c.closest('label')?c.closest('label').textContent.trim():c.value)+
     '<button type="button" class="icb" data-rs59del="'+esc(c.value)+'" aria-label="Remove" title="Remove" style="width:20px;height:20px;padding:0">×</button></span>').join('')+
    '<select data-rs59add="1" aria-label="Add job title" style="min-width:220px"><option value="">+ Add job title…</option>'+
     on.filter(c=>!c.checked).map(c=>'<option value="'+esc(c.value)+'">'+esc(c.closest('label')?c.closest('label').textContent.trim():c.value)+'</option>').join('')+'</select>';
   cks.before(pick)}}
  return T.innerHTML};
 document.addEventListener('change',e=>{const o=XFM.on,t=e.target;if(!isRs(o)||!t||!t.dataset)return;
  if(t.dataset.xf==='review_by'){o.v.review_by=t.value;if(t.value!=='Job Title')o.v.review_titles='';render()}
  else if(t.dataset.rs59add&&t.value)rs59set(t.value,true)});
 const rs59set=(v,yes)=>{const c=[...document.querySelectorAll('[data-xfm="review_titles"] input[type=checkbox], .cks input[type=checkbox]')].find(x=>x.value===v);
  if(c){c.checked=yes;c.dispatchEvent(new Event('change',{bubbles:true}))}setTimeout(render,0)};
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rs59del]');if(b&&isRs(XFM.on)){e.preventDefault();rs59set(b.dataset.rs59del,false)}});
}
/* Numbering in use stays settable (the user, 05-12-2026: no setup may be locked or hard-coded). Method, format, reset and digits
   can all be changed; the screen only warns that the change applies to the numbers issued from now on. */
{const _v=V.policy;V.policy=function(route){let h=_v.apply(this,arguments);if(typeof h!=='string')return h;
 h=h.replace(/ disabled title="In use: (\d+) number\(s\) already issued"/g,' title="$1 number(s) already issued; a change applies to new numbers only"');
 return h.replace(/<div class="pl-lock">([\s\S]*?)Locked — (\d+) number\(s\) already issued\. Only digits can be increased\.<\/div>/g,'<div class="pl-lock">$1$2 number(s) already issued. A change applies to new numbers only.</div>')};
 const _c=CHG.poln;CHG.poln=function(el){if(el.dataset.f!=='dig')return _c.apply(this,arguments);
  const r=el.dataset.r,P_=POLPAGES.find(x=>x.r===r),P=pst(r),key=el.dataset.k,cur=polNum(P_.k,key),v=Math.max(1,Math.min(10,+el.value||4));
  P.ndraft=P.ndraft||{};P.ndraft[key]=Object.assign({},P.ndraft[key]||{},{dig:v});if(Object.keys(P.ndraft[key]).every(x=>String(P.ndraft[key][x])===String(cur[x])))delete P.ndraft[key];render()}}
/* Method Automatic / Manual for every number of the Personnel Policy pages (the user, 05-12-2026). Manual: the new transaction
   asks for its number, and the server refuses a number already used. Mass Leave keeps its own numbering. */
POLPAGES.forEach(p=>(p.tabs||[]).forEach(t=>(t.num||[]).forEach(n=>{if(n[0]!=='ml'&&n[0]!=='a1')n[3]=1})));
const TRXNUM={'/employee_movement':['emp','pcn'],'/employee_termination':['trm','trm'],'/trn_pelanggaran':['emp','vio'],'/award_entry':['emp','awd'],
 '/trn_personal_salary':['pay','sk'],'/employee_loan':['loan','loan'],'/leave_schedule':['lv','lv'],'/ptkp_change':['emp','ptkp']};
const trxManual=r=>{const m=TRXNUM[r];try{return !!m&&(polNum(m[0],m[1])||{}).method==='Manual'}catch(e){return false}};
let SRVNUM='';
{const _d=drawerHtml;drawerHtml=function(){let h=_d.apply(this,arguments);const D=S.drawer;if(!D||D.id||!trxManual(D.r)||typeof h!=='string')return h;
  const v=(D.vals&&D.vals.__number)||'',e=D.err&&D.err.__number;
  return h.replace('<form class="fg" id="frm" data-sub="save" novalidate>','<form class="fg" id="frm" data-sub="save" novalidate><label class="lbl" for="f___number"><span>Number *</span><input id="f___number" name="__number" maxlength="40" value="'+esc(v)+'" placeholder="Manual numbering (Personnel Policy)"></label>'+(e?'<div class="err small">'+esc(e)+'</div>':''))};
 const _r=readForm;readForm=function(){const o=_r.apply(this,arguments),fm=document.getElementById('frm');if(fm&&fm.elements.__number){o.__number=fm.elements.__number.value.trim();SRVNUM=o.__number}return o};
 const _s=srvSend;srvSend=function(route,r,old,rid){const t=SRV.types[route];if(!t||old||!trxManual(route))return _s.apply(this,arguments);
  return sapi('POST','transactions',{type:route,employee_no:String(r.nik||''),request_id:rid,data:srvData(t.fields,r),number:SRVNUM})}}

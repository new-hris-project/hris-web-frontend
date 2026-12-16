/* ===== Medical Generate, Personal Data Change, recruitment and the reports with personal data ===== */

/* ---------- Medical Generate ---------- */
const XMED='/generate_medical',XMEDLOG='/log_generate_medical';
SRVX[XMED]=r=>{const P=xp(r);P.y=P.y||xToday().slice(0,4);if(!xLoad(r,async p=>{[p.rows,p.runs]=await Promise.all([sapi('GET','medical/balances?year='+p.y),sapi('GET','medical/runs')])}))return xWait(r,'Medical Generate');
 const q=(P.q||'').toLowerCase(),R=P.rows.filter(x=>!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q)),runs=P.runs.filter(x=>String(x.year)===String(P.y));
 return ph('Medical Generate','The yearly limit of each medical type for active employees with a medical template. The limit comes from the master Medical Plafon (medical type and job level). Used = approved and closed medical requests of that year.')+
  '<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><div class="row" style="gap:8px"><input data-chg="xyear" data-r="'+r+'" value="'+esc(P.y)+'" inputmode="numeric" maxlength="4" aria-label="Year" style="width:90px"><input id="xmq" data-chg="xmq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search"></div><div class="row" style="gap:6px">'+
  B('Generate '+esc(P.y),'xmedgen',{sm:1,p:1,i:'play',dis:!xBtn(r,'Add')})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([['Employee ID'],['Name'],['Template'],['Medical Type'],['Limit',1],['Used',1],['Remaining',1]],R.slice(0,600).map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.template)+'</td><td>'+esc(nmOf('/ess_medical_type',x.medical_type)||x.medical_type)+'</td><td class="r">'+xAmt(x.limit)+'</td><td class="r">'+xAmt(x.used)+'</td><td class="r"><b>'+xAmt(x.remaining)+'</b></td></tr>'),'No limits for this year yet.')+'</section>'+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>Runs of '+esc(P.y)+'</b></div>'+xTable([['Run'],['Reference'],['Employees',1],['Replaced',1],['No template',1],['Status'],['']],runs.map(x=>'<tr><td>#'+x.id+' · '+esc(srvTime(x.created_at))+'</td><td>'+esc(x.reference||'')+'</td><td class="r">'+x.created_count+'</td><td class="r">'+x.replaced_count+'</td><td class="r">'+x.no_template_count+'</td><td>'+chipFor(x.status)+'</td><td>'+(x.status==='Posted'?B('Unpost','xmedun',{sm:1,id:x.id+'|'+x.version,dis:!xBtn(r,'Unpost')}):'')+'</td></tr>'),'No runs yet.')+'</section>'};
ACT.xmedgen=()=>{const y=xp(XMED).y;openModal({k:'pmf',t:'Medical Generate '+y,sub:'Employees who already have limits of this year get new ones; the old ones stay in the history.',fs:'Employee ID (empty = all active employees)#emp',vals:{emp:''},act:'xmedgen',ok:'Generate',i:'play'})};
PMOK.xmedgen=o=>{const y=+xp(XMED).y,emp=xCode(xEmps(),o.emp||'');xDo(XMED,'Generating…',()=>sapi('POST','medical/generate',Object.assign({year:y},emp?{employee_no:emp}:{})),x=>x.created+' employee(s) generated, '+x.replaced+' replaced, '+x.no_template+' without a medical template.')};
ACT.xmedun=id=>openModal({k:'confirm',t:'Unpost this run?',b:'Its limits stop counting. Generate again to give the employees limits.',ok:'Unpost',act:'xmedunok',id,d:1,i:'undo'});
ACT.xmedunok=id=>{const [i,v]=String(id).split('|');xDo(XMED,'Saving…',()=>sapi('POST','medical/runs/'+i+'/unpost',{version:+v}),()=>'The run is unposted.')};
SRVX[XMEDLOG]=r=>{const P=xp(r);if(!xLoad(r,async p=>{p.runs=await sapi('GET','medical/runs')}))return xWait(r,'Log Generate Medical');
 return ph('Log Generate Medical','Every run of Medical Generate.')+'<section class="card" style="overflow:hidden">'+xTable([['Run'],['Year',1],['Reference'],['Employees',1],['Replaced',1],['No template',1],['Status'],['Unposted']],P.runs.map(x=>'<tr><td>#'+x.id+' · '+esc(srvTime(x.created_at))+'</td><td class="r">'+x.year+'</td><td>'+esc(x.reference||'')+'</td><td class="r">'+x.created_count+'</td><td class="r">'+x.replaced_count+'</td><td class="r">'+x.no_template_count+'</td><td>'+chipFor(x.status)+'</td><td>'+esc(srvTime(x.unposted_at))+'</td></tr>'),'No runs yet.')+'</section>'};

/* ---------- Personal Data Change ---------- */
const XPDR='/personal_data_change',XPW={Open:['approve','cancel'],Approved:['unapprove','post','cancel'],Posted:['unpost']},XPB={approve:['Approve','Approve'],unapprove:['Unapprove','Approve'],cancel:['Cancel','Edit'],post:['Post','Post'],unpost:['Unpost','Unpost']};
/* the files of a request ("name · size · #id | ..."): a stored file opens in a new tab (proof of a change sent from ESS, 16-12-2026) */
const xPdrDoc=d=>String(d||'').split(' | ').filter(Boolean).map(v=>/#\d+$/.test(v)?'<div><button type="button" class="lnk small" data-act="upview" data-id="'+esc(v)+'" title="Open the file" style="text-align:left">'+esc(v.replace(/ · #\d+$/,''))+'</button></div>':'<div class="mut">'+esc(v)+'</div>').join('');
SRVX[XPDR]=r=>{const P=xp(r);P.t=P.t||'Open';if(!xLoad(r,async p=>{p.rows=await sapi('GET','data-changes')}))return xWait(r,'Personal Data Change');const T=['Open','Approved','Posted','Canceled','All'],R=P.rows.filter(x=>P.t==='All'||x.status===P.t);P.sel=P.sel||new Set();const ck=P.t==='Open'||P.t==='Approved'||P.t==='Posted',nS=R.filter(x=>P.sel.has(x.id)).length;
 return ph('Personal Data Change','Changes to sensitive personal data. Open → Approved → Posted; the employee data changes only when posted. Every save in Personal Data Center (an edit, or a new or removed row) is a request too.')+
  '<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:6px">'+T.map(x=>B(x+' ('+(x==='All'?P.rows.length:P.rows.filter(z=>z.status===x).length)+')','xpdrt',{sm:1,p:P.t===x,id:x})).join('')+'</div><div class="row" style="gap:6px">'+((P.t==='Open'||P.t==='Approved')&&R.length?B((P.t==='Open'?'Approve':'Post')+(nS?' Selected ('+nS+')':' All ('+R.length+')'),'xpdrall',{sm:1,p:1,id:P.t==='Open'?'approve':'post',dis:!xBtn(r,P.t==='Open'?'Approve':'Post')}):'')+(P.t==='Posted'&&R.length?B('Unpost Selected'+(nS?' ('+nS+')':''),'xpdrall',{sm:1,id:'unpost',dis:!nS||!xBtn(r,'Unpost')}):'')+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable((ck?[['<input type="checkbox" data-chg="xpdrsa" aria-label="Select all"'+(R.length&&nS===R.length?' checked':'')+'>']]:[]).concat([['Request No.'],['Date'],['Employee'],['Changes'],['Effective'],['Reason / Document'],['Status'],['']]),R.map(x=>'<tr>'+(ck?'<td><input type="checkbox" data-chg="xpdrs" data-id="'+x.id+'" aria-label="Select '+esc(x.number)+'"'+(P.sel.has(x.id)?' checked':'')+'></td>':'')+'<td class="mut">'+esc(x.number)+'</td><td>'+esc(dfmt(x.request_date))+'</td><td>'+esc(x.full_name)+'<div class="mut small">'+esc(x.employee_no)+'</div></td><td class="small" style="white-space:normal;min-width:320px">'+x.changes.map(c=>'<div>'+(c.menu?'<span class="mut">'+esc(c.menu)+' · </span>':'')+'<b style="font-weight:600">'+esc(c.label?c.label:c.field==='__idcard'?c.type+' number':xLab('/personal_data_center',c.field))+'</b>: <span class="mut">'+esc(c.from||'-')+'</span> → '+esc(c.to||'-')+'</div>').join('')+'</td><td>'+esc(dfmt(x.effective_date))+'</td><td class="small" style="white-space:normal;min-width:240px">'+esc(x.reason)+xPdrDoc(x.document)+'</td><td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px;flex-wrap:wrap">'+
   (XPW[x.status]||[]).map(a=>B(XPB[a][0],'xpdra',{sm:1,id:x.id+'|'+a,dis:!xBtn(r,XPB[a][1])})).join('')+'</div></td></tr>'),'No requests.')+'</section>'};
/* Unpost only takes the selected requests, the newest first (the user, 04-12-2026) */
const xpdrL=a=>{const P=xp(XPDR),s=a==='approve'?'Open':a==='post'?'Approved':'Posted',L=P.rows.filter(x=>x.status===s),S=L.filter(x=>(P.sel||new Set()).has(x.id));return a==='unpost'?S.sort((x,y)=>y.id-x.id):S.length?S:L};
const XPDN={approve:'Approve',post:'Post',unpost:'Unpost'};
ACT.xpdrall=a=>{const n=xpdrL(a).length;if(!n)return;openModal({k:'confirm',t:XPDN[a]+' '+n+' request(s)?',b:a==='post'?'The employee data of these '+n+' request(s) changes now.':a==='unpost'?'The old values of these '+n+' employee(s) come back.':'These '+n+' open request(s) become Approved.',ok:XPDN[a],act:'xpdrallok',id:a,d:a==='unpost',i:'check'})};
ACT.xpdrallok=a=>{const L=xpdrL(a);xDo(XPDR,'Saving…',async()=>{let ok=0;const bad=[];for(const x of L){try{await sapi('POST','data-changes/'+x.id+'/'+a,{version:x.version});ok++}catch(e){bad.push(x.number+': '+e.message)}}if(a!=='approve'&&ok){await srvEmps();srvKeep(SRVPDC)}if(bad.length){const e=new Error(ok+' done, '+bad.length+' not: '+bad.join('; '));throw e}return ok},ok=>{xPendLoad();xp(XPDR).sel=new Set();return ok+' requests '+({approve:'approved',post:'posted',unpost:'unposted'})[a]+'.'})};
ACT.xpdrt=id=>{xp(XPDR).t=id;xp(XPDR).sel=new Set();render()};
ACT.xpdra=id=>{const [i,a]=String(id).split('|');openModal({k:'confirm',t:XPB[a][0]+' this request?',b:a==='post'?'The employee data changes now.':a==='unpost'?'The old values of the employee come back.':'Only the status of the request changes.',ok:XPB[a][0],act:'xpdrok',id,d:['cancel','unpost'].includes(a),i:'check'})};
ACT.xpdrok=id=>{const [i,a]=String(id).split('|'),x=xp(XPDR).rows.find(z=>String(z.id)===i);xDo(XPDR,'Saving…',async()=>{const o=await sapi('POST','data-changes/'+i+'/'+a,{version:x.version});if(a==='post'||a==='unpost'){await srvEmps();srvKeep(SRVPDC)}return o},o=>{xPendLoad();return o.number+': '+o.status+'.'})};
/* a request from Personal Data Center goes to the server */
PMOK.pdcreq=(o,M)=>{const e=empBy(M.ctx.nik),ch=pform(SENS).filter(f=>String(e[f.k]||'')!==String(o[f.k]||'')).map(f=>({field:f.k,to:String(o[f.k]==null?'':o[f.k])}));
 srvWork('Saving on the server…',async()=>{try{const x=await sapi('POST','data-changes',{employee_no:e.nik,effective_date:o.eff,reason:o.alasan,document:o.doc||null,changes:ch});return ()=>{S.modal=null;render();toast('Request '+x.number+' submitted for approval.');xPendLoad()}}
  catch(x){return ()=>srvInfo('Not saved',[x.message])}}).then(f=>f&&f())};

/* ---------- recruitment: the screens of port 3100 with the records of the server ---------- */
const XREC=['/recruitment_candidate_database','/recruitment_employee_request','/recruitment_job_vacancy'],XRECV={};
async function xRecLoad(){for(const c of XREC){if(!XMOD[c]){DB[c]=[];continue}const L_=await srvAll('modules/records?collection='+encodeURIComponent(c));XRECV[c]={};
  DB[c]=L_.map(x=>{XRECV[c][x.id]=x;return Object.assign({id:x.id,nik:x.employee_no||'',status:x.status,created_at:srvTime(x.created_at)},x.data)});srvKeep(c)}}
['/recruitment_process','/recruitment_dashboard'].forEach(r=>{SRVX[r]=p=>{const P=xp(p);if(!xLoad(p,()=>xRecLoad()))return xWait(p,srvName(p));return (p==='/recruitment_process'?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Moving a candidate saves the stage on the server. Add candidates in Candidate Database.</span></div>':'')+V[CFG[p].t](p)}});
/* a changed stage of a candidate is saved as that record */
const _save46=save;save=function(){const C='/recruitment_candidate_database';if(SRV.ready&&!SRV.busy&&S.v==='/recruitment_process'&&SRV.snap[C]&&JSON.stringify(DB[C])!==SRV.snap[C]){const was=new Map(JSON.parse(SRV.snap[C]).map(x=>[x.id,x])),ch=(DB[C]||[]).filter(x=>{const o=was.get(x.id);return o&&(o.stage!==x.stage||o.pool!==x.pool)});
  DB[C]=JSON.parse(SRV.snap[C]);if(ch.length)setTimeout(()=>srvWork('Saving on the server…',async()=>{const bad=[];for(const x of ch){const s=XRECV[C][x.id];try{await sapi('PUT','modules/records/'+x.id,{version:s.version,data:{stage:x.stage||'',pool:x.pool||''}})}catch(e){bad.push(e.message)}}
   xAgain('/recruitment_process');return ()=>{if(bad.length)srvInfo('Not saved',bad)}}).then(f=>f&&f()),0);srvKeep(C)}
 return _save46.apply(this,arguments)};

/* ---------- Accommodation & Transport: business trips of the server, ticket and hotel after the approval ---------- */
const XACC='/ess_transport_accommodation',XTRIP='/ess_dinas_reservation',XACCV={};
async function xAccLoad(){const L_=await srvAll('modules/records?collection='+encodeURIComponent(XTRIP));XACCV.r={};
 DB[XTRIP]=L_.map(x=>{XACCV.r[x.id]=x;const d=x.data;return Object.assign({},d,{id:x.id,no:'TRIP/'+String(x.created_at||'').slice(0,4)+'/'+String(x.id).padStart(4,'0'),nik:x.employee_no||'',nama:x.full_name||'',
  status:x.status==='Approved'?'Approved by Manager':x.status,origin:nmOf('/kota',d.origin)||d.origin,destination:nmOf('/kota',d.destination)||d.destination,transport:d.transport||'Not booked',hotel:d.hotel||'Not booked'})});srvKeep(XTRIP)}
SRVX[XACC]=r=>{if(!XMOD[XTRIP])return srvLock(r);if(!xLoad(r,()=>xAccLoad()))return xWait(r,'Accommodation & Transport');return V[CFG[r].t](r)};
const xAccSave=async(x,o)=>{const s=XACCV.r[x.id];if(x.status==='Closed'&&o.status!=='Closed'){await sapi('POST','modules/records/'+x.id+'/status',{version:s.version,status:'Closed'});return}
 await sapi('PUT','modules/records/'+x.id,{version:s.version,data:{transport:x.transport,hotel:x.hotel}})};
const _save46a=save;save=function(){if(SRV.ready&&!SRV.busy&&S.v===XACC&&SRV.snap[XTRIP]&&JSON.stringify(DB[XTRIP])!==SRV.snap[XTRIP]){const was=new Map(JSON.parse(SRV.snap[XTRIP]).map(x=>[x.id,x])),ch=(DB[XTRIP]||[]).filter(x=>{const o=was.get(x.id);return o&&(o.transport!==x.transport||o.hotel!==x.hotel||o.status!==x.status)}).map(x=>[x,was.get(x.id)]);
  DB[XTRIP]=JSON.parse(SRV.snap[XTRIP]);srvKeep(XTRIP);if(ch.length)setTimeout(()=>srvWork('Saving on the server…',async()=>{const bad=[];for(const [x,o] of ch){try{await xAccSave(x,o)}catch(e){bad.push(x.no+': '+e.message)}}xAgain(XACC);return ()=>{if(bad.length)srvInfo('Not saved',bad)}}).then(g=>g&&g()),0)}
 return _save46a.apply(this,arguments)};

/* ---------- reports with personal data (they need the Export button) ---------- */
['/rpt_facecard','/pdc_report_builder'].forEach(r=>{if(!XREP.includes(r))XREP.push(r)});
/* the upload field keeps "name · size" (e.g. "Pict.png · 2 KB"): the file type is checked on the name only, and the server gets the name
 * (the user, 04-12-2026: a PNG was refused). */
(function(){const docName=v=>v?String(v).split(' · ')[0]:v,check=PMOK.pdcreq_v,send=PMOK.pdcreq;
 if(check)PMOK.pdcreq_v=(o,M)=>check(Object.assign({},o,{doc:docName(o.doc)}),M);
 if(send)PMOK.pdcreq=(o,M)=>send(Object.assign({},o,{doc:docName(o.doc)}),M)})();
/* A data change request that is waiting (Open or Approved, not yet Posted or Canceled) shows as Requested on the employee, and a second
 * request is not possible until it is finished; the server refuses it too (the user, 04-12-2026). */
let XPEND=null;
function xPendLoad(){return Promise.all(['Open','Approved'].map(s=>sapi('GET','data-changes?status='+s))).then(([a,b])=>{XPEND={};a.concat(b).forEach(r=>(XPEND[r.employee_no]=XPEND[r.employee_no]||[]).push({no:r.number,status:r.status}));render()},()=>{XPEND=XPEND||{}})}
(function(){const draw=pdcPersonal,ask=ACT.pdcreq;
 pdcPersonal=function(e){const h=draw.apply(this,arguments);if(XPEND===null){XPEND={};xPendLoad()}const p=XPEND[e.nik]||[];if(!p.length)return h;
  const btn='<button class="btn sm" data-act="pdcreq" data-id="'+esc(e.nik)+'">'+ic('edit',14)+'Request Change</button></div>';
  return h.replace(btn,'<span class="chip">Requested</span></div><div class="pc-pend">'+ic('clock',14)+'<span>'+p.map(r=>'<b>'+esc(r.no)+'</b> '+(r.status==='Open'?'Requested, waiting for approval':'Approved, waiting to be posted')).join('<br>')+'<br>A new request is possible after it is posted or canceled.</span></div>')};
 ACT.pdcreq=id=>{const p=(XPEND||{})[id]||[];if(p.length){toast('Request '+p[0].no+' is still waiting. A new request is possible after it is posted or canceled.');return}return ask(id)};
 const back=go;go=function(r){if(r===SRVPDC)xPendLoad();return back.apply(this,arguments)}})();
Object.assign(CHG,{xpdrs:el=>{const s=xp(XPDR).sel,k=+el.dataset.id;el.checked?s.add(k):s.delete(k);render()},xpdrsa:el=>{const P=xp(XPDR),s=P.t;P.rows.filter(x=>x.status===s).forEach(x=>el.checked?P.sel.add(x.id):P.sel.delete(x.id));render()}});

/* a save of Personal Data Center, Bank Account, PTKP, tax, BPJS or BPJS family is a Personal Data Change (the user, 11-12-2026):
 * the server answers {pending, number, message}; the message is shown after the screen's own message, and the waiting requests reload */
{const _sapiPdc=sapi;sapi=async function(method,path){const r=await _sapiPdc.apply(this,arguments);if(r&&r.pending&&r.number&&method!=='GET'&&!/\/changes$/.test(String(path))){setTimeout(()=>toast(r.message||('Saved as Personal Data Change '+r.number+', waiting for approval.')),450);if(typeof xPendLoad==='function')xPendLoad()}return r}}

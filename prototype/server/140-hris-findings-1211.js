/* ===== Findings 11-12-2026: Loan Administration, Payroll (from "View processed"), Salary by Criteria, Salary by Schedule =====
 * 1. Row actions at the left of every list (Eliminate, View, Edit …): no scrolling to the right; two or more actions become icons.
 * 2. Individual Salary Changes: the items by criteria paid from the salary decision show the amount of the current decision and
 *    the amount Salary by Criteria maps to the new job, and a changed amount is saved in the decision; an item of the current
 *    decision that the system calculates (e.g. I15) is shown read only.
 * 3. C&B Diary: only items by criteria or by schedule; the Working Information of the employee also when a record is edited.
 * 4. Employee Bank Account: New, Edit, Inactive / Active and Delete in the list and on the accounts of an employee.
 * 5. Salary by Criteria: the item page shows Paid by Schedule, the Schedule Interval and Follows PCN, with Edit.
 * 6. Salary by Schedule: End Date 31-12-2099 by default, only items of method Items by Schedule, no items paid by schedule from
 *    their criteria (they come from the PCN / new employee), and Extend Schedule next to End Schedule. */
if(!IC.trash)IC.trash='<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>';
if(!IC.x)IC.x='<path d="M18 6 6 18M6 6l12 12"/>';
if(!IC.undo)IC.undo='<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>';
if(!IC.pause)IC.pause='<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
if(!IC.eye)IC.eye='<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>';

/* ---------- 1. row actions at the left ---------- */
const X140ICON={edit:'edit',view:'eye',details:'eye',delete:'trash',remove:'trash',eliminate:'x',unpost:'undo',post:'check',approve:'check',inactive:'pause','make inactive':'pause',active:'undo','make active':'undo',cancel:'x',pay:'check',reschedule:'refresh',print:'file',open:'eye'};
function x140Left(T){if(T.dataset.x140||T.closest('.md,.drw,.ctxm,#rptprint')||T.classList.contains('sk37'))return;T.dataset.x140='1';
 const H=T.tHead&&T.tHead.rows[0],body=T.tBodies[0];if(!H||!body||T.tHead.rows.length!==1)return;const n=H.cells.length;if(n<3)return;
 const last=H.cells[n-1],lab=String(last.textContent||'').replace(/\s+/g,' ').trim();if(lab&&!/^actions?$/i.test(lab))return;
 const rows=[...body.rows].filter(r=>r.cells.length===n);if(!rows.some(r=>r.cells[n-1].querySelector('button,a[data-act]')))return;
 /* only cells with actions (buttons, links, a short note): a column of data stays where it is */
 if(rows.some(r=>{const c=r.cells[n-1];return c.querySelector('input:not([type=checkbox]),select,textarea')||(!c.querySelector('button,a')&&String(c.textContent).trim().length>40)}))return;
 const at=H.cells[0].querySelector('input[type=checkbox]')||rows.every(r=>!String(r.cells[0].textContent).trim()&&r.cells[0].querySelector('input[type=checkbox]'))?1:0;
 [H].concat(rows,T.tFoot?[...T.tFoot.rows].filter(r=>r.cells.length===n):[]).forEach(tr=>tr.insertBefore(tr.cells[n-1],tr.cells[at]));
 H.cells[at].style.width='1%';H.cells[at].classList.add('x140a');
 rows.forEach(r=>{const c=r.cells[at];c.style.whiteSpace='nowrap';c.classList.add('x140a');const bs=[...c.querySelectorAll('button.btn')];if(bs.length<2)return;
  bs.forEach(b=>{const t=String(b.textContent||'').trim();if(!t)return;let s=b.querySelector('svg');const k=X140ICON[t.toLowerCase()];
   if(!s&&k&&IC[k]){b.insertAdjacentHTML('afterbegin',ic(k,15));s=b.querySelector('svg')}if(!s)return;
   [...b.childNodes].forEach(x=>{if(x.nodeType===3)x.remove()});b.title=b.dataset.why?t+' · '+b.dataset.why:t;b.setAttribute('aria-label',t);b.classList.add('x140i')})})}
/* the actions at the left stay on one line with room around them (the user, 13-12-2026: not squeezed) */
if(!document.getElementById('x140css')){const st=document.createElement('style');st.id='x140css';st.textContent='td.x140a,th.x140a{padding-left:14px!important;padding-right:18px!important;vertical-align:middle}td.x140a .row,td.x140a>div{flex-wrap:nowrap!important;gap:6px!important;display:flex;align-items:center}td.x140a .btn{margin:0!important}';document.head.appendChild(st)}
{const _ge=gridEnhance;gridEnhance=function(){try{const host=document.querySelector('main');if(host)host.querySelectorAll('.tw > table').forEach(x140Left)}catch(e){console.error(e)}return _ge.apply(this,arguments)}}

/* ---------- 2. Individual Salary Changes and Salary by Criteria ---------- */
const X140SK=new Set(),X140D={};let X140R=null;
{const _s=sapi;sapi=function(m,u){const p=_s.apply(this,arguments);if(m==='GET'&&/^payroll\/criteria\?/.test(String(u))&&p&&p.then)p.then(x=>{(x&&x.sk||[]).forEach(c=>X140SK.add(String(c)))},()=>{});return p}}
{const _rows=skRows37;skRows37=function(e,nt,ef,exId){const R=_rows.apply(this,arguments);if(!e)return R;const I=indBefore37(e.nik,ef,exId);
 R.forEach(x=>{if(x.y[0]==='C'&&X140SK.has(x.k)){x.csk=1;if(x.nw!=null&&+x.nw!==+x.cur)x.how=(x.how||'Salary by Criteria (new job)')+' · saved in this salary decision'}});
 /* an item of the current salary decision that the form does not list (calculated by the system, e.g. I15): read only */
 Object.keys(I).forEach(k=>{if(R.some(x=>x.k===k)||BASIC.includes(k)||!(+I[k]))return;const m=refFind('/komponen_gaji',k);if(!m||m.iod==='Deduction')return;
  const how=m.sistem?'On the salary decision; calculated by the system ('+m.sistem+')':'On the salary decision; '+(m.metode||'')+' item';
  R.push({k,n:m.nama||k,sg:1,y:['F',m.sistem?'System':String(m.metode||'Other'),how],cur:+I[k],nw:+I[k],how,inCur:true,inNew:true,edit:false})});
 X140R={nik:e.nik,R};return R}}
const x140Diff=nik=>{const o={};if(X140R&&X140R.nik===nik)X140R.R.forEach(x=>{if(x.csk&&x.nw!=null&&+x.nw!==+x.cur)o[x.k]=String(+x.nw)});X140D[nik]=o;return o};
{const _i=inp;inp=function(f,v,err){const h=_i.apply(this,arguments);const D=S.drawer;if(!D||D.r!==SKR||!f||f.k!=='sk_items'||typeof h!=='string')return h;
 return h.replace(/(id="f_sk_items" name="sk_items" value=")([^"]*)(" data-nik="([^"]*)")/,(m,a,val,b,nik)=>{let o={};try{const t=document.createElement('textarea');t.innerHTML=val;o=JSON.parse(t.value||'{}')}catch(x){o={}}
  return a+esc(JSON.stringify(Object.assign({},x140Diff(nik),o)))+b})}}
{const _c=skCalc37;skCalc37=function(){_c.apply(this,arguments);const h=document.getElementById('f_sk_items');if(!h)return;let o={};try{o=JSON.parse(h.value||'{}')}catch(x){}
 h.value=JSON.stringify(Object.assign({},X140D[h.dataset.nik]||{},o))};if(typeof window!=='undefined')window.skCalc37=skCalc37}

/* Salary by Criteria: the item page shows how the item is paid (Paid from Salary Decision, Paid by Schedule, Schedule Interval,
   Follows PCN); Edit opens the setting where they are changed */
const x140Int=s=>{const m=/^(\d{1,3})(?:;(\d{1,3}))?$/.exec(String(s||'').trim());if(!m)return '';const a=+m[1],b=m[2]!=null?+m[2]:a;
 return a===b?'every '+a+' month(s)':'first after '+a+' months, then every '+b+' months'};
{const _d=kgDetail37;kgDetail37=function(route,r){const h=_d.apply(this,arguments);if(typeof h!=='string'||!r)return h;const sch=r.jadwal==='Yes',ji=String(r.jadwal_interval||'');
 const box=(l,v)=>'<div><div class="mut small">'+l+'</div><b>'+v+'</b></div>';
 const add=box('Paid from Salary Decision',esc(r.dari_sk||'No'))+box('Paid by Schedule',esc(sch?'Yes':'No'))+(sch?box('Schedule Interval',ji?esc(ji)+' <span class="mut small" style="font-weight:500">('+esc(x140Int(ji))+')</span>':'<span class="chip c-warn"><i></i>not set</span>'):'')+box('Follows PCN',esc(r.pcn||'Yes'))+
  (sch?'<div>'+B('Edit Interval','kgedit',{sm:1,i:'edit',id:r.id})+'</div>':'');
 return h.replace(/(<div><div class="mut small">Prorate<\/div><b>[^<]*<\/b><\/div>)/,'$1'+add)}}

/* ---------- 3. C&B Diary ---------- */
const X140CNB='/cnb_exception',x140CnbOk=k=>{const m=refFind('/komponen_gaji',k);return !!m&&m.aktif!=='Inactive'&&(String(m.metode||'')==='Items by Criteria'||['D03','D08','I56'].includes(String(k)))};/* BPJS TK JHT, JP, JKK JKM: Not paid only (the user, 15-12-2026) *//* not Items by Schedule: entered in Salary by Schedule (the user, 12-12-2026) */
{const _f=xFormHtml;xFormHtml=function(){const o=XFM.on,h=_f.apply(this,arguments);if(!o||o.r!==X140CNB||typeof h!=='string')return h;
 let out=h.replace(/(<input[^>]*data-xf="code"[^>]*list="([^"]+)"[^>]*>)<datalist id="\2">([\s\S]*?)<\/datalist>/,(m,a,id,opts)=>a+'<datalist id="'+id+'">'+opts.replace(/<option value="([^"]*)">/g,(x,v)=>x140CnbOk(String(v).split(' - ')[0])?x:'')+'</datalist>');
 out=out.replace(/(<span>Code \*<\/span>)/,'<span>Salary Item (by criteria) *</span>');
 /* a record that is edited shows its employee in the note: the Working Information too */
 const m=/^(\d{4,})\s+-\s/.exec(String(o.note||''));if(m&&typeof wipHtml==='function'&&empBy(m[1]))out=out.replace(/(<div class="banner" style="margin-bottom:14px"><span>[^<]*<\/span><\/div>)/,'$1'+wipHtml(m[1]).replace('class="wip full"','class="wip"').replace(/^<div /,'<div style="margin-bottom:14px" '));
 return out}}

/* ---------- 4. Employee Bank Account ---------- */
const x140W={t:0};
{const LS='/eba_list',_page=SRVX[EBA],today=()=>xToday();
 const accNow=L=>{const d=today();return L.filter(x=>x.is_active&&x.effective_from<=d&&(!x.effective_to||x.effective_to>=d)).slice(-1)[0]||null};
 const recs=async id=>await sapi('GET','employees/'+id+'/records/BANK');
 const done=msg=>{xp(LS).st='';xp(EBA).st='';return msg};
 const can=b=>xBtn(EBA,b);
 const bankF=()=>Object.assign({},XKIND[EBA][1],XPER);
 SRVX[EBA]=r=>{let h=_page(r);const P=xp(r);if(typeof h!=='string')return h;
  if(P.nik){/* the accounts of one employee: Remove = Inactive (holds the salary); Delete removes an account entered by mistake */
   return h.replace(/<button class="btn sm" data-act="xrecdel" data-r="([^"]*)" data-id="([^"]*)"([^>]*)>Remove<\/button>/g,(m,rr,id,rest)=>'<button class="btn sm" data-act="xrecdel" data-r="'+rr+'" data-id="'+id+'"'+rest+'>Inactive</button>'+(can('Delete')?B('Delete','x140bkdel',{sm:1,d:1,id:'|'+id}):''))}
  const Q=xp(LS);/* the list is read under its own key: draw the page again when it is read */
  if(Q.st==='wait'&&!x140W.t)x140W.t=setInterval(()=>{if(xp(LS).st!=='wait'){clearInterval(x140W.t);x140W.t=0;if(S.v===EBA&&!S.modal)render()}},300);
  if(!Q.res||!/<table/.test(h))return h;
  h=h.replace('<div class="seg" style="margin-bottom:12px">',(can('Add')?'<div class="row" style="justify-content:flex-end;margin:-6px 0 10px">'+B('New','x140bknew',{p:1,i:'plus'})+'</div>':'')+'<div class="seg" style="margin-bottom:12px">');
  /* one action cell per row (moved to the left with the other lists) */
  let i=0;const R=Q.res.rows||[];
  h=h.replace(/<th class="r">Accounts<\/th><\/tr>/,'<th class="r">Accounts</th><th></th></tr>');
  h=h.replace(/(<td class="r">\d+<\/td>)<\/tr>/g,(m,a)=>{const x=R[i++]||{},no=esc(x.employee_no||''),b=[];
   if(x.state==='Active'){if(can('Edit'))b.push(B('Edit','x140bk',{sm:1,i:'edit',id:'edit|'+no}),B('Inactive','x140bk',{sm:1,i:'pause',id:'off|'+no}))}
   else if(x.accounts&&can('Edit'))b.push(B('Active','x140bk',{sm:1,i:'undo',id:'on|'+no}));
   if(x.accounts&&can('Delete'))b.push(B('Delete','x140bk',{sm:1,d:1,i:'trash',id:'del|'+no}));
   return a+'<td><div class="row" style="gap:4px;flex-wrap:nowrap">'+b.join('')+'</div></td></tr>'});
  return h};
 const emp=no=>(DB[SRVPDC]||[]).find(e=>e.nik===no);
 ACT.x140bknew=()=>{xForm({t:'New Bank Account',route:EBA,r:EBA,fields:Object.assign({employee_no:{type:'emp',required:true,label:'Employee',active:'active'}},bankF()),vals:{effective_from:today(),account_type:'TAB'},
  ok:async d=>{const no=d.employee_no,e=emp(no);if(!e)throw Object.assign(new Error('This employee is not found.'),{errors:{employee_no:['This employee is not found.']}});delete d.employee_no;
   const R=await sapi('POST','employees/'+e.id+'/records/BANK',{data:d});return done((R&&R.message)||'Waiting for approval in Personal Data Change.')}})};
 ACT.x140bk=id=>{const [act,no]=String(id).split('|'),e=emp(no);if(!e)return toast('This employee is not found.','err');
  srvWork('Loading…',async()=>{let L;try{L=await recs(e.id)}catch(x){return ()=>srvInfo('Not opened',[x.message])}
   const cur=accNow(L),off=L.filter(x=>!x.is_active).slice(-1)[0],note=e.nik+' - '+e.nama,url=x=>'employees/'+e.id+'/records/BANK/'+x.id;
   if(act==='edit'&&cur)return ()=>xForm({t:'Edit Bank Account',note,route:EBA,r:EBA,fields:bankF(),vals:cur,ok:async d=>{const R=await sapi('PUT',url(cur),{version:cur.version,is_active:true,data:d});done('');setTimeout(()=>srvInfo('Saved',[(R&&R.message)||'Waiting for approval in Personal Data Change.','The account changes when the request is approved and posted.']),0);return ''}});
   if(act==='off'&&cur)return ()=>openModal({k:'confirm',t:'Make this account inactive?',b:'The salary of '+esc(note)+' is held: the payment lists it as Not paid until an account is active again.',ok:'Make inactive',act:'x140bkgo',id:'off|'+e.id+'|'+cur.id+'|'+cur.version,d:1,i:'pause'});
   if(act==='on'&&off)return ()=>openModal({k:'confirm',t:'Make this account active again?',b:'The held salary of '+esc(note)+' can then be paid.',ok:'Make active',act:'x140bkgo',id:'on|'+e.id+'|'+off.id+'|'+off.version,i:'undo'});
   if(act==='del'){const x=cur||L.slice(-1)[0];if(x)return ()=>x140BkDel(e,x,L.length)}
   return ()=>toast('No account to change. Open the employee to see the accounts.','err')}).then(f=>f&&f())};
 function x140BkDel(e,x,n){openModal({k:'confirm',t:'Delete this bank account?',b:esc(e.nik+' - '+e.nama)+': '+esc(nmOf('/bank',x.bank_code)||x.bank_code||'')+(x.account_last4?' ••••'+esc(x.account_last4):'')+'. Use Delete only for an account entered by mistake; it cannot be undone (the audit keeps it). Paid salaries keep their own copy of the account.'+(n>1?' The employee has '+n+' accounts: open the employee to choose another one.':''),ok:'Delete',act:'x140bkgo',id:'del|'+e.id+'|'+x.id+'|'+x.version,d:1,i:'trash'})}
 ACT.x140bkdel=id=>{const rid=String(id).split('|')[1],P=xp(EBA),e=emp(P.nik),x=(P.rows||[]).find(z=>String(z.id)===rid);if(e&&x)x140BkDel(e,x,1)};
 ACT.x140bkgo=id=>{const [act,eid,rid,ver]=String(id).split('|'),u='employees/'+eid+'/records/BANK/'+rid;
  xDo(EBA,'Saving…',()=>act==='del'?sapi('POST',u+'/delete',{version:+ver}):sapi('PUT',u,{version:+ver,is_active:act==='on',data:{}}),R=>done((R&&R.message)||'Waiting for approval in Personal Data Change.'))};
 const _rd=ACT.xrecdel;ACT.xrecdel=function(id,b){if(!b||b.dataset.r!==EBA)return _rd.apply(this,arguments);
  openModal({k:'confirm',t:'Make this account inactive?',b:'The salary is held: the payment lists the employee as Not paid until an account is active again.',ok:'Make inactive',act:'xrecdelok',id:EBA+'|'+id,d:1,i:'pause'})}}

/* ---------- 6. Salary by Schedule ---------- */
const X140END='2099-12-31';
/* the criteria say who is paid by schedule: load them for the form */
const x140Kg=()=>{if(SRV.ready&&!SRV.loaded['/kriteria_gaji']&&!x140Kg.busy){x140Kg.busy=1;srvLoad('/kriteria_gaji').then(()=>{x140Kg.busy=0;if(S.drawer&&S.drawer.r===SBS)render()},()=>{x140Kg.busy=0})}};
const x140BySched=(code,d)=>(DB['/kriteria_gaji']||[]).some(h=>h.kode===code&&h.jadwal==='Yes'&&h.aktif!=='Inactive'&&h.start_date&&h.start_date<=(d||TODAY)&&(!h.end_date||h.end_date>=(d||TODAY)));
{const _b=riBlock37;riBlock37=function(code,nik){const x=_b.apply(this,arguments);if(x||!code)return x;const m=refFind('/komponen_gaji',code);if(!m)return x;
 if(code===prPol().tp)return x;
 if(String(m.metode||'')!=='Items by Schedule')return (m.metode||'This')+' item: only items with method Items by Schedule are used in Salary by Schedule.';
 if(x140BySched(code))return 'Paid by schedule from its Salary by Criteria (criteria and interval): HRIS makes the schedule from the PCN or the new employee.';return ''}}
{const _i=inp;inp=function(f,v,err){const D=S.drawer;if(D&&D.r===SBS&&!S.modal&&f){if(f.k==='kode_komponen_gaji')x140Kg();if(f.k==='tanggal_akhir'&&!D.id&&(v==null||v===''))v=X140END}return _i.call(this,f,v,err)}}
/* Extend Schedule next to End Schedule (a posted schedule ends after a later month) */
{const T=TRX[SBS],ex=T.extra||(()=>'');
 T.extra=r=>{let h=ex(r);if(r&&r.status==='Posted'&&r.tanggal_akhir)h=h.replace(/(<button[^>]*data-act="sbsend"[^>]*>[\s\S]*?<\/button>)/,'$1'+B('Extend Schedule','x140sbsext',{i:'refresh',id:r.id}));return h};
 ACT.x140sbsext=id=>{const r=rowOf(SBS,id)||{};openModal({k:'pmf',t:'Extend Schedule',sub:'Now '+esc(dfmt(r.tanggal_awal))+' – '+esc(r.tanggal_akhir?dfmt(r.tanggal_akhir):'open')+'. The last month paid by this schedule after the extension:',
  fs:'Last Month*#m:month|Reason*#ket:area',vals:{m:''},act:'x140sbsext',ctx:{id,end:String(r.tanggal_akhir||'').slice(0,7)},ok:'Extend Schedule',i:'refresh'})};
 PMOK.x140sbsext_v=(o,M)=>{const E={};if(!o.m)E.m='Choose the last month.';else if(M&&M.ctx&&M.ctx.end&&String(o.m).slice(0,7)<=M.ctx.end)E.m='Choose a month after the end now ('+pfmt(M.ctx.end)+').';if(!String(o.ket||'').trim())E.ket='Give the reason.';return E};
 PMOK.x140sbsext=async(o,M)=>{try{await sapi('POST','payroll/schedules/'+encodeURIComponent(M.ctx.id)+'/extend',{month:String(o.m).slice(0,7),reason:String(o.ket).trim()});
   S.modal=null;await srvLoad(SBS);render();toast('The schedule now ends after '+pfmt(String(o.m).slice(0,7))+'.')}
  catch(x){M.err={m:x.message||'The schedule could not be extended.'};M.vals=o;render()}}}
/* the amounts typed in Individual Salary Changes: the page does not run inline handlers (Content Security Policy), so the
   oninput of the amount fields never ran and the typed amounts were not kept; one listener on the page does it */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('skn')&&S.drawer&&S.drawer.r===SKR)skCalc37()},true);

/* ---------- C&B Diary: KPP, NPP, PPh Template, BPJS TK Template for some months (the user, 11-12-2026) ----------
 * The type decides the form: a salary item (Not paid, Fixed amount) or a value of the master of the type, which the
 * payroll and the KPP/BPJS reports use instead of the mapped one from the start month to the end month. */
const x140Ov={},X140OV={'KPP':'/kpp','NPP BPJS TK':'/npp_bpjs_tk','NPP BPJS Kesehatan':'/npp_bpjs_kes','PPh Template':'/pph_template','PPh 21 Template':'/pph_template','BPJS TK Template':'/bpjs_tk','BPJS Kesehatan Template':'/bpjs_kesehatan'};/* the server type is PPh 21 Template; BPJS Kesehatan Template (the user, 15-12-2026) */
{const _f=xFormHtml;xFormHtml=function(){const o=XFM.on;if(!o||o.r!==X140CNB||!o.fields)return _f.apply(this,arguments);
 const F=o._f140=o._f140||Object.assign({},o.fields),ref=X140OV[o.v.type];
 if(ref&&SRV.ready&&!SRV.loaded[ref]&&!x140Ov[ref]){x140Ov[ref]=1;srvLoad(ref).then(()=>{x140Ov[ref]=0;if(XFM.on===o)render()},()=>{x140Ov[ref]=0})}
 const out={};Object.keys(F).forEach(k=>{if(ref&&(k==='code'||k==='amount'))return;if(!ref&&k==='value')return;out[k]=F[k]});
 if(out.value)out.value=Object.assign({},F.value,{type:'ref',ref,required:true,label:'Value ('+o.v.type+')'});if(out.code)out.code=Object.assign({},F.code,{required:true,label:'Salary Item (by criteria or by schedule)'});
 if(ref){out.from=Object.assign({},F.from,{label:'Start Month (date in the month)'});out.to=Object.assign({},F.to,{label:'End Month (date in the month; empty = open)'})}
 o.fields=out;let h=_f.apply(this,arguments);o.fields=F;
 if(ref)h=h.replace(/(<div class="fg">)/,'<div class="banner" style="margin-bottom:14px"><span>From the start month to the end month the payroll and the KPP/BPJS reports use this '+esc(o.v.type)+' instead of the mapped one.</span></div>$1');
 return h}}
/* the form saves the fields of the chosen type only */
{const _s=ACT.xfsave;ACT.xfsave=function(){const o=XFM.on;if(!o||o.r!==X140CNB||!o._f140)return _s.apply(this,arguments);const F=o._f140,ref=X140OV[o.v.type],out={};
 Object.keys(F).forEach(k=>{if(ref&&(k==='code'||k==='amount'))return;if(!ref&&k==='value')return;out[k]=k==='value'?Object.assign({},F.value,{type:'ref',ref,required:true}):k==='code'?Object.assign({},F.code,{required:true}):F[k]});
 o.fields=out;try{return _s.apply(this,arguments)}finally{o.fields=F}}}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.xf==='type'&&XFM.on&&XFM.on.r===X140CNB){XFM.on.v.type=t.value;render()}},true);

/* ---------- Individual Salary Changes upload: ONE sheet (the user, 11-12-2026) ----------
 * One row per salary item: Employee ID, SK Number, Effective Date, Description, Salary Item, New Amount. The rows of one
 * employee and SK Number are one salary change (one header, N items); without an SK Number the rows of one employee,
 * effective date and description are one change, numbered by Personnel Policy › Numbering. The basic salary is a row
 * with the basic salary item. The groups are turned into the rows of the form, so the checks of the form stay the same. */
const X140SKH=['Employee ID (*)','SK Number','Effective Date (dd-mm-yyyy) (*)','Description','Salary Item (Code) (*)','New Amount (number) (*)'];
let X140SKG=null;
{const _t=upTemplate;upTemplate=function(route){if(route!==SKR)return _t.apply(this,arguments);const xb=xlsxBuild;
 xlsxBuild=function(sheets){const up=sheets[0],cl=sheets.find(x=>x.name==='Code list');
  const items=refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&(BASIC.includes(k.kode)||!xpItemOk(k.kode)));
  const rows=[['Code lists for Individual Salary Changes','',''],['One row per salary item. The rows of one Employee ID and SK Number are one salary change: give them the same Effective Date and Description. SK Number empty: the rows of one employee, Effective Date and Description are one change, numbered by HRIS. Dates as dd-mm-yyyy.','',''],['','',''],['Salary Item (Code)','Code','Name']];
  items.forEach(k=>rows.push(['',k.kode,(k.nama||'')+(BASIC.includes(k.kode)?' (basic salary)':'')]));
  const out=[{name:up.name,rows:[X140SKH],opt:Object.assign({},up.opt,{head:1,freeze:1,textCols:[0,1,2,4],widths:[16,22,22,36,20,18]})}];
  if(cl)out.push({name:cl.name,rows,opt:Object.assign({},cl.opt,{bold:[0,3]})});return xb.call(this,out)};
 try{return _t.apply(this,arguments)}finally{xlsxBuild=xb}}}
function x140SkRead(rows){const bad=[],G={},order=[],num=raw=>raw&&typeof raw==='object'?raw.num:+(typeof moneyPaste==='function'?moneyPaste(cellS(raw)):cellS(raw));
 rows.slice(1).forEach((r,i)=>{const a=Array.from(r||[]),v=j=>cellS(a[j]),rn=(r&&r.rn)||i+2;if(!a.some(x=>cellS(x)!==''))return;
  const p=[],d=upDate(a[2]),k=v(4).toUpperCase(),n=num(a[5]);
  if(!v(0))p.push('Employee ID is empty');if(!d)p.push('Effective Date “'+v(2)+'” is not dd-mm-yyyy');
  if(!k)p.push('Salary Item is empty');else if(!BASIC.includes(k)){const e=xpItemOk(k);if(e)p.push('Salary Item '+k+' '+e)}
  if(v(5)===''||!(n>=0)||/[a-z]/i.test(v(5)))p.push('New Amount “'+v(5)+'” is not a number');
  if(p.length){bad.push('Row '+rn+': '+p.join('; '));return}
  const key=v(0)+'|'+(v(1)!==''?'SK|'+v(1):'D|'+d+'|'+v(3));let g=G[key];if(!g){g=G[key]={emp:v(0),sk:v(1),d,dc:a[2],desc:v(3),items:{},basic:null,rows:[],ds:{},dsc:{},tpl:{}};order.push(key)}
  /* the New Salary Template of sheet Header (179-hris-uat-1212.js), as the form: a code or a name of the master Salary Template */
  const tv=v(6);if(tv){const T=refRows('/template_gaji').filter(t=>t.aktif!=='Inactive'),t=upPick(T,tv,y=>y.kode,y=>y.nama||'');if(!t){bad.push('Row '+rn+': New Salary Template “'+tv+'” is not an active Salary Template');return}(g.tpl[t.kode]=g.tpl[t.kode]||[]).push(rn)}
  g.rows.push(rn);(g.ds[d]=g.ds[d]||[]).push(rn);(g.dsc[v(3)]=g.dsc[v(3)]||[]).push(rn);
  if(BASIC.includes(k)){if(g.basic!==null)bad.push('Row '+rn+': the basic salary is entered twice for this change');g.basic=a[5]}
  else if(k in g.items)bad.push('Row '+rn+': '+k+' is entered twice for this change');else g.items[k]=n});
 const seen={};order.forEach(key=>{const g=G[key],who='Employee '+g.emp+(g.sk?' SK '+g.sk:'');
  if(Object.keys(g.ds).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different Effective Dates ('+Object.keys(g.ds).map(x=>dmy(x)+' in row '+g.ds[x].join(', ')).join('; ')+'). One change has one Effective Date.');
  if(Object.keys(g.dsc).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different Descriptions (rows '+Object.values(g.dsc).map(x=>x.join(', ')).join(' / ')+'). One change has one Description.');
  if(Object.keys(g.tpl).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different New Salary Templates. One change has one template.');g.tk=Object.keys(g.tpl)[0]||'';
  const k2=g.emp+'|'+g.d;if(seen[k2])bad.push('Rows '+seen[k2].join(', ')+' and '+g.rows.join(', ')+': two changes of Employee '+g.emp+' on '+dmy(g.d)+'. Put them in one change.');else seen[k2]=g.rows});
 return bad.length?{fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')}:{G,order}}
{const _r=rvList;rvList=function(route,rows,book){if(route!==SKR)return _r.apply(this,arguments);const h0=cellS(((rows||[])[0]||[])[0]);
 if(upMk(h0)!==upMk(X140SKH[0]))return {fatal:'The columns do not match the template (one row per salary item: '+X140SKH.map(x=>upMk(x)).join(', ')+'). Download the Template again.'};
 const X=x140SkRead(rows);if(X.fatal)return {fatal:X.fatal};const H=upCols(CFG[SKR]).map(upHead),syn=[H];syn[0].rn=(rows[0]&&rows[0].rn)||1;X140SKG={};
 X.order.forEach(key=>{const g=X.G[key],r=H.map(()=>'');r[0]=g.emp;r[1]=g.dc;r[2]=g.desc;r[3]=g.basic===null?'':g.basic;const ti=upCols(CFG[SKR]).findIndex(f=>f.k==='salary_tpl');if(ti>=0)r[ti]=g.tk||'';r.rn=g.rows[0];syn.push(r);X140SKG[g.emp+'|'+g.d]={items:g.items,sk:g.sk}});
 const s=Object.keys(book||{})[0]||'Upload',bk={};bk[s]=syn;
 try{const R=_rvList48(route,syn,bk);if(R&&R.rev&&R.rev.sheets)R.rev.sheets=[{s,n:Math.max(0,rows.length-1)}];if(R&&R.rev)R.rev.note=X.order.length+' salary change(s) from '+(rows.length-1)+' row(s)';return R}finally{X140SKG=null}}}
{const c=CFG[SKR];if(c){const n0=c.upNorm;c.upNorm=o=>{const E=n0?n0(o)||{}:{};const G=X140SKG&&X140SKG[o.nik+'|'+o.tanggal_efektif];if(G){o.sk_items=JSON.stringify(G.items);o.__sk=G.sk}return E}}}
{const _s=srvSend;srvSend=function(route,r){if(route===SKR&&r&&r.__sk&&trxManual(route))SRVNUM=r.__sk;return _s.apply(this,arguments)}}

/* ---------- Individual Salary Changes: Define Amount as Blue (the user, 11-12-2026) ----------
 * The items grouped in Income and Deduction, with the columns Current / Proposed / Change / %; only the items that may be
 * set have an input. The group rows add 0 to the totals (skCalc37 reads every row). */
{const _i=inp;inp=function(f){const h=_i.apply(this,arguments),D=S.drawer;if(!D||D.r!==SKR||!f||f.k!=='sk_items'||typeof h!=='string'||h.indexOf('class="sk37"')<0)return h;
 const bg=' style="background:var(--bg2,#f3f6fb)"',grp=t=>'<tr data-sg="1" class="skgrp"><td style="background:var(--bg2,#f3f6fb);font-weight:700">'+t+'</td><td'+bg+'></td><td'+bg+'></td><td'+bg+'><span class="num"></span></td><td'+bg+'></td><td'+bg+'></td></tr>';
 let out=h.replace(/<tbody>(\s*)<tr data-sg="1">/,'<tbody>$1'+grp('Income')+'<tr data-sg="1">').replace(/<tr data-sg="-1">/,grp('Deduction')+'<tr data-sg="-1">');
 out=out.replace('<th>Type</th>','<th>Method</th>').replace(/<th class="r">Current Salary/,'<th class="r">Current').replace(/<th class="r">New Salary/,'<th class="r">Proposed').replace('<th class="r">Increment (Rp)</th>','<th class="r">Change</th>');
 return out}}

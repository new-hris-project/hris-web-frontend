/* ===== Recruitment Process: the step page of a candidate, made like the old recruitment app (the user, 09-12-2026) =====
   screen_candidate_step.dart: summary, checklist, screening notes and approval, the section of the step, Recruitment Cost, the forms of
   the step, and the Pass / Fail footer. Spec: recruitment-parity/specs/spec-process-A-core.md §3, §4, §10.
   Other files add the sections of their steps: RPROC.sec[step](ctx), RPROC.check[step](ctx) → [{label,done,detail}],
   RPROC.form[jenis_form](ctx,form), RPROC.loaders.push(async ctx), RPROC.foot[step](ctx) (own footer). */
{const R=RPROC.R,X=RPROC,enc=encodeURIComponent,{SL,PROG,RST,tag,rD,full}=X;
 X.sec={};X.check={};X.form={};X.loaders=[];X.foot={};
 const BY_HR=['screening','psychotest','interview','technical_test','offering','mcu'];
 const FL={administration_form:'Administration Form',application_form:'Application Form',cnb_form:'C&B Form',profile_form:'Profile Form'};
 const FST={not_started:['Not Started','#64748B'],submitted:['Waiting Review','#B45309'],confirmed:['Confirmed','#16A34A'],rejected:['Rejected','#DC2626']};
 X.FL=FL;X.FST=FST;
 {const st=document.createElement('style');st.textContent=
  '.rs-top{display:flex;gap:10px;align-items:center;margin-bottom:12px}.rs-top h1{font-size:20px;margin:0}.rs-body{max-width:1400px;padding-bottom:10px}'+
  '.rs-sum{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-weight:600}'+
  '.rs-card{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:12px;background:var(--card,#fff)}.rs-ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.rs-ch>b{font-size:14px}'+
  '.rs-ck{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px}.rs-ck:first-of-type{border-top:0}.rs-ck i{font-style:normal;flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11px;background:var(--bg);color:var(--mut);border:1px solid var(--line)}'+
  '.rs-ck i.d{background:#16A34A;border-color:#16A34A;color:#fff}.rs-ck span.r{margin-left:auto;color:var(--mut);font-size:12px;text-align:right}.rs-ck span.r.d{color:#16A34A;font-weight:600}'+
  '.rs-note{border-radius:12px;padding:12px 14px;margin-bottom:12px;background:#FFFBEB;border:1px solid #FDE68A}.rs-note h3{font-size:13px;margin:0 0 6px;color:#92400E;display:flex;gap:6px;align-items:center}'+
  '.rs-lock{border-radius:10px;padding:10px 12px;margin-bottom:12px;background:#FFFBEB;color:#B45309;font-size:12.5px;display:flex;gap:8px;align-items:center}'+
  '.rs-foot{position:sticky;bottom:0;margin:0 -4px;border-radius:12px 12px 0 0;background:var(--card,#fff);border:1px solid var(--line);padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:flex-end;z-index:5;box-shadow:0 -4px 12px rgba(0,0,0,.05)}'+
  '.rs-tl{position:relative;padding-left:26px;margin:10px 0}.rs-tl:before{content:"";position:absolute;left:8px;top:20px;bottom:-14px;width:2px;background:var(--line)}.rs-tl:last-child:before{display:none}'+
  '.rs-tl>i{position:absolute;left:0;top:2px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:10px;font-style:normal;color:#fff}.rs-tl b{font-size:13px}.rs-tl p{margin:2px 0 0;font-size:12px;color:var(--mut)}'+
  '.rs-cost{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px}.rs-cost:first-of-type{border-top:0}.rs-cost input{width:220px;text-align:right}'+
  '.rs-u{display:flex;gap:8px;align-items:center;padding:6px 0;font-size:12.5px}.rs-callout{border-radius:10px;padding:8px 12px;margin-top:6px;font-size:12px;background:#FEF2F2;color:#B91C1C;white-space:pre-wrap}';
  document.head.appendChild(st)}

 /* ---------- the candidate open on the page ---------- */
 let C=null;X.ctx=()=>C;
 window.recOpenCandidate=(kode,step)=>{const P=xp(R);P.cand={kode,step:step||'screening'};C=null;S.modal=null;if(S.v!==R)go(R);else render()};
 /* read-only views (no input to lose) redraw with the new data: after Confirm in the C&B Form view its status and buttons were stale */
 X.liveModals=new Set(['rocf']);
 const redraw=()=>{if(S.v===R&&(!S.modal||X.liveModals.has(S.modal.k)))render()};
 const load=async me=>{const k=enc(me.kode);
  const [c,h,p]=await Promise.all([rpApi('GET','candidates/'+k).then(j=>j.data),rpApi('GET','candidates/'+k+'/history').then(j=>j.data||[],()=>[]),rpApi('GET','candidates/'+k+'/process').then(j=>j.data)]);
  if(C!==me)return;me.proc=p;me.c=c;me.hist=h;
  {const pf=recProf.get();if(pf&&pf.kode===me.kode)recProf.reload();else recProf.open(me.kode,{can:false,redraw})}
  await Promise.all(X.loaders.map(f=>Promise.resolve(f(me)).catch(e=>{me.secErr=e.message})));};
 X.reload=()=>{if(!C)return;const me=C;me.busy=true;load(me).then(()=>{if(C===me){me.busy=false;me.st='ok';redraw()}},e=>{if(C===me){me.busy=false;toast(esc(e.message),'err');redraw()}})};
 /* runs a change with the loading overlay of the old app, then reloads the candidate */
 X.act=(label,fn,opt={})=>srvWork(label,async()=>{try{const j=await fn();if(j&&opt.toast!==false)toast(esc(j.message||'Data saved successfully'));X.reload()}catch(e){toast(esc(e.message),'err')}});
 const stepOf=t=>{const st=(C.proc&&C.proc.stages)||[];for(let i=0;i<st.length;i++){const s=(st[i].steps||[]).find(x=>x.tahapan===t);if(s)return {stage:st[i],no:i+1,n:st.length,s}}return null};
 X.stepOf=t=>C&&stepOf(t);
 const inProc=()=>C.c&&C.c.status_rekrutmen==='in_process';
 X.inProc=()=>C&&inProc();

 /* ---------- the checklist ---------- */
 const costsOf=t=>((C.proc||{}).costs||[]).filter(x=>x.tahapan===t||(x.juga_di||[]).includes(t));
 X.costsOf=costsOf;
 const checklist=t=>{const so=stepOf(t),out=[];if(!so)return out;
  (so.s.forms||[]).forEach(f=>{const cnb=f.jenis_form==='cnb_form';
   out.push({label:cnb?'C&B Form by HR':(FL[f.jenis_form]||f.nama_form||f.jenis_form),done:f.status==='confirmed',
    detail:{not_started:'Not sent by the candidate yet',submitted:cnb?'Sent, waiting for the recruiter to confirm':'Sent, waiting for your confirmation',confirmed:t==='screening'?'Completed':'Confirmed',rejected:'Sent back to the candidate'}[f.status]||f.status});
   if(cnb&&X.check.cnb_payroll)out.push(...X.check.cnb_payroll(C,f))});
  if(X.check[t])out.push(...X.check[t](C));
  else if(!BY_HR.includes(t)&&t!=='onboarding')out.push({label:SL(t)+' result',done:so.s.own_progress==='passed',detail:(PROG[so.s.own_progress]||PROG.not_started)[0]});
  if(t!=='onboarding')costsOf(t).filter(x=>x.is_wajib).forEach(x=>out.push({label:x.nama,done:x.jumlah!=null,detail:x.jumlah!=null?'Filled in':'Not filled in yet'}));
  if(t==='screening'){const n=String((C.proc||{}).catatan_screening||'').trim().length;out.push({label:'Screening notes',done:n>=10,detail:n===0?'Not written yet':n<10?'Too short: at least 10 characters':'Written'})}
  return out};
 X.checklist=checklist;
 const checkCard=t=>{const it=checklist(t),done=it.filter(x=>x.done).length;
  return '<div class="rs-card"><div class="rs-ch"><b>Checklist</b>'+(it.length?tag(done+' of '+it.length+' complete',done===it.length?'#16A34A':'#B45309'):tag('Nothing required','#64748B'))+'</div>'+
   (it.length?it.map((x,i)=>'<div class="rs-ck"><i class="'+(x.done?'d':'')+'">'+(x.done?'✓':i+1)+'</i><span>'+esc(x.label)+'</span><span class="r'+(x.done?' d':'')+'">'+esc(x.detail||'')+'</span></div>').join(''):
    '<p class="mut small" style="margin:0">This step has no required items: decide Pass or Fail.</p>')+'</div>'};

 /* ---------- screening notes and approval (§4.2, §4.3) ---------- */
 const notesBox=()=>{const p=C.proc||{},n=p.catatan_screening||'',rv=p.screening_review,open=rv&&['pending','waiting_manager'].includes(rv.status);
  const ed=!!p.catatan_screening_editable&&X.canDoStep('screening','pass_step');
  return '<div class="rs-note"><h3>'+ic('lock',14)+'Screening notes · internal, not shown to the users<span style="flex:1"></span>'+(ed?B(n?'Edit':'Add notes','rsnote',{sm:1}):'')+'</h3>'+
   (n?'<div style="white-space:pre-wrap;font-size:13px;user-select:text">'+esc(n)+'</div>':'<p class="mut small" style="margin:0">'+(ed?'No notes yet. Write what you found about this candidate; the Recruitment Asst. Manager / Manager reads them in the Shortlist.':'No notes.')+'</p>')+
   (!ed&&open?'<p class="small" style="margin:8px 0 0;color:#92400E">Locked: the CV is confirmed and waits in the Shortlist / for the users.</p>':'')+'</div>'};
 ACT.rsnote=()=>{if(!C)return;recForm({t:'Screening Notes',sub:full(C.c)+' · only recruiters and the Recruitment Asst. Manager / Manager see them, never the users in MSS',w:760,
  F:[{k:'catatan_screening',l:'Screening notes (internal)',t:'area',rows:12,max:10000,w:1,req:1,msg:'Write the screening notes',ph:'What you found about this candidate (CV, call, background).',chk:v=>String(v.catatan_screening||'').trim().length<10?'Write at least 10 characters':''}],
  d:{catatan_screening:(C.proc||{}).catatan_screening||''},go:b=>rpApi('PUT','candidates/'+enc(C.kode)+'/screening-notes',{catatan_screening:b.catatan_screening}),after:()=>X.reload()})};
 const review=()=>{const rv=(C.proc||{}).screening_review;if(!rv)return '';
  const CH={waiting_manager:['Step 2 of 3 · Asst. Manager / Manager','#1E3A8A'],rejected_manager:['Sent back to recruiter','#DC2626'],pending:['Step 3 of 3 · Users in MSS','#B45309'],approved:['Screening passed','#16A34A'],rejected:['Rejected by user','#DC2626'],cancelled:['Cancelled','#64748B']}[rv.status]||[rv.status,'#64748B'];
  const ST={done:['✓','#16A34A'],current:['•','#2563EB'],failed:['✕','#DC2626'],upcoming:['','#CBD5E1'],skipped:['–','#94A3B8']};
  const node=(state,title,sub,child)=>'<div class="rs-tl"><i style="background:'+ST[state][1]+'">'+ST[state][0]+'</i><b>'+esc(title)+'</b>'+(state==='current'?' '+tag('Now','#2563EB'):'')+'<p>'+esc(sub)+'</p>'+(child||'')+'</div>';
  const copy=String(rv.catatan_screening||'').trim(),now=String((C.proc||{}).catatan_screening||'').trim();
  const n1=node('done','Confirmed by recruiter',(rv.sent_by_nama||'-')+' · '+rD(rv.confirmed_at||rv.sent_at,1),copy&&copy!==now?'<div class="rs-note" style="margin:6px 0 0"><h3>Notes sent with this CV · internal</h3><div style="white-space:pre-wrap;font-size:12.5px">'+esc(copy)+'</div></div>':'');
  const s2=rv.status==='waiting_manager'?'current':rv.status==='rejected_manager'?'failed':rv.status==='cancelled'&&!rv.manager_by_nama?'upcoming':!rv.manager_by_nama&&['pending','approved','rejected'].includes(rv.status)?'skipped':'done';
  const n2=node(s2,'Approval by Recruitment Asst. Manager / Manager',{current:'Waiting in the Shortlist. They check the CV and notes, then pick the users who review it in MSS.',failed:'Sent back by '+(rv.manager_by_nama||'the manager')+' · '+rD(rv.manager_at,1),
   skipped:'Not needed: sent before the Shortlist step existed.',upcoming:'Not reached.',done:'Approved by '+(rv.manager_by_nama||'-')+' · '+rD(rv.manager_at,1)}[s2],
   s2==='current'&&recCan('recruitment_shortlist.view')?'<div style="margin-top:6px">'+B('Open in Shortlist','rsshort',{sm:1})+'</div>':s2==='failed'?'<div class="rs-callout">Reason: '+esc(rv.manager_alasan||'-')+'\nEdit the screening notes if needed and Confirm again to resend, or Fail the candidate.</div>':'');
  const s3=rv.status==='pending'?'current':rv.status==='approved'?'done':rv.status==='rejected'?'failed':'upcoming';
  const users=(rv.users||[]).map(u=>{const d=u.keputusan;return '<div class="rs-u"><span class="rp-av">'+esc(X.ini(u.nama))+'</span><div style="flex:1"><b>'+esc(u.nama||'-')+'</b><div class="mut small">'+esc((u.nik||'')+' · '+(u.peran==='requester'?'PTK creator':'PTK approver'))+'</div></div>'+
   (d==='approved'?tag('Approved','#16A34A'):d==='rejected'?tag('Rejected','#DC2626'):rv.status==='pending'?tag('Waiting','#B45309'):tag('No decision needed','#64748B'))+(u.diputuskan_at?'<span class="mut small">'+rD(u.diputuskan_at,1)+'</span>':'')+'</div>'}).join('');
  const n3=node(s3,'Approval by users in MSS',{current:'Waiting for the users below. The first one to decide decides: approve passes screening, reject moves the candidate to the Rejected tab.',done:'Approved by '+(rv.diputuskan_by_nama||'-')+' · '+rD(rv.diputuskan_at,1)+'. Screening passed.',
   failed:'Rejected by '+(rv.diputuskan_by_nama||'-')+' · '+rD(rv.diputuskan_at,1),upcoming:['rejected_manager','cancelled'].includes(rv.status)?'Not reached.':'Starts once the manager approves; the users are picked in the Shortlist.'}[s3],
   (s3==='failed'?'<div class="rs-callout">Reason: '+esc(rv.alasan||'-')+'\nConfirm again to send the CV again, or Fail the candidate.</div>':'')+users);
  return '<div class="rs-card"><div class="rs-ch"><b>Screening approval</b>'+tag(CH[0],CH[1])+'</div>'+(rv.status==='cancelled'?'<p class="mut small">This approval was cancelled: the candidate left the process or screening was removed from the template.</p>':'')+n1+n2+n3+'</div>'};
 ACT.rsshort=()=>go('/recruitment_shortlist');

 /* ---------- Recruitment Cost (§10) ---------- */
 const rp=n=>n==null?'-':'Rp '+Math.round(+n).toLocaleString('id-ID');
 const parseRp=t=>{t=String(t||'').trim();if(!t)return null;const n=+t.replace(/\./g,'').replace(',','.');return isNaN(n)?NaN:n};
 const fmtRp=n=>n==null||Number.isNaN(n)?'':String(+n===Math.round(+n)?Math.round(+n).toLocaleString('id-ID'):(+n).toLocaleString('id-ID'));
 const costCard=t=>{const it=costsOf(t);if(!it.length)return '';if(t==='onboarding'&&!recCan('recruitment_process.pass_step'))return '';if(X.hideCost&&X.hideCost(C,t))return '';
  const so=stepOf(t),own=so&&so.s.own_progress,ed=inProc()&&so&&so.stage.open&&!['passed','failed'].includes(own)&&recCan('recruitment_process.pass_step')&&!(X.costLocked&&X.costLocked(C,t));
  C.ce=C.ce||{};const val=x=>x.kode in C.ce?parseRp(C.ce[x.kode]):x.jumlah,chg=it.some(x=>x.kode in C.ce&&String(parseRp(C.ce[x.kode]))!==String(x.jumlah==null?null:+x.jumlah));
  const total=it.reduce((a,x)=>{const v=val(x);return a+(v&&!Number.isNaN(v)?+v:0)},0);
  return '<div class="rs-card"><div class="rs-ch"><b>Recruitment Cost</b>'+(X.costHead?X.costHead(C,t):'')+'</div>'+it.map(x=>'<div class="rs-cost"><span style="flex:1">'+esc(x.nama)+(x.is_wajib?' *':'')+'</span>'+
    (ed?'<span class="mut">Rp</span><input inputmode="decimal" data-recinp="rscost" data-k="'+esc(x.kode)+'" value="'+esc(x.kode in C.ce?C.ce[x.kode]:fmtRp(x.jumlah))+'" placeholder="'+(x.is_wajib?'Required':'Optional')+'" aria-label="'+esc(x.nama)+'">':
     '<b style="font-weight:500">'+(x.jumlah!=null?rp(x.jumlah):x.is_wajib?'Required':'-')+'</b>')+'</div>').join('')+
   '<div class="rs-cost" style="border-top:2px solid var(--line)"><b style="flex:1">Total</b><b id="rs_total">'+rp(total)+'</b></div>'+
   (ed&&t!=='onboarding'?'<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span class="small" id="rs_cnote" style="flex:1;color:'+(chg?'#B45309':'var(--mut)')+'">'+(chg?'Unsaved changes.':'Empty = not filled; 0 = nothing was spent.')+'</span>'+
    B('Undo','rscundo',{sm:1,dis:!chg,id:'u'})+B('Save','rscsave',{sm:1,p:1,dis:!chg,id:'s'})+'</div>':'')+(X.costFoot?X.costFoot(C,t,ed,chg):'')+'</div>'};
 RECINP.rscost=el=>{if(!C)return;C.ce=C.ce||{};C.ce[el.dataset.k]=el.value;const it=costsOf(C.step);
  const chg=it.some(x=>x.kode in C.ce&&String(parseRp(C.ce[x.kode]))!==String(x.jumlah==null?null:+x.jumlah));
  const t=document.getElementById('rs_total');if(t)t.textContent=rp(it.reduce((a,x)=>{const v=x.kode in C.ce?parseRp(C.ce[x.kode]):x.jumlah;return a+(v&&!Number.isNaN(v)?+v:0)},0));
  const n=document.getElementById('rs_cnote');if(n){n.textContent=chg?'Unsaved changes.':'Empty = not filled; 0 = nothing was spent.';n.style.color=chg?'#B45309':'var(--mut)'}
  document.querySelectorAll('[data-act="rscundo"],[data-act="rscsave"]').forEach(b=>b.disabled=!chg)};
 ACT.rscundo=()=>{if(C){C.ce={};render()}};
 ACT.rscsave=()=>{if(!C)return;const it=costsOf(C.step),items=[];let bad=false;
  it.forEach(x=>{if(!(x.kode in C.ce))return;const v=parseRp(C.ce[x.kode]);if(Number.isNaN(v)){bad=true;return}if(String(v)!==String(x.jumlah==null?null:+x.jumlah))items.push({kode:x.kode,jumlah:v})});
  if(bad)return toast('Use a number for the cost.','err');if(!items.length)return;
  X.act('Saving…',async()=>{const j=await rpApi('PUT','candidates/'+enc(C.kode)+'/costs',{items});C.ce={};return j})};
 X.costCard=costCard;

 /* ---------- the forms of the step (§3.6) ---------- */
 const formBlock=(t,f)=>{const so=stepOf(t),lab=FL[f.jenis_form]||f.nama_form||f.jenis_form,cnb=f.jenis_form==='cnb_form';
  if(f.jenis_form==='administration_form'&&X.form.administration_form)return X.form.administration_form(C,f,t);
  /* the recruiter reviews the C&B form and the Application Form whatever step they are on (the template may put them in Offering) */
  const app=f.jenis_form==='application_form',canDo=a=>cnb?recCan('recruitment_process.'+a):X.canDoStep(t,a)||(app&&recCan('recruitment_process.'+a));
  const canRev=inProc()&&so.s.progress!=='passed'&&f.status==='submitted'&&f.jenis_form!=='administration_form';
  const note={not_started:f.jenis_form==='administration_form'?'Waiting for the candidate to upload the documents in Portal 2.':'Not sent yet. The candidate fills it in on the career portal (Portal 2).',
   submitted:(f.submitted_at?'Sent '+rD(f.submitted_at,1)+'.':'Sent.')+' Check it below, then confirm it or reject it to send it back to the candidate.',
   confirmed:f.jenis_form==='profile_form'?'Comes with the application and needs no review. Use Edit when the candidate asks for a change.':'Confirmed by HR.',
   rejected:'Sent back to the candidate to fix'+(f.catatan?': '+String(f.catatan).trim().replace(/[.\s]+$/,''):'')+'. It comes back here once they submit it again.'}[f.status]||'';
  const chip=cnb&&X.cnbChip?X.cnbChip(C,f):cnb&&f.status==='submitted'?tag('Waiting HR','#B45309'):tag((FST[f.status]||[f.status,'#64748B'])[0],(FST[f.status]||[0,'#64748B'])[1]);
  const acts=(f.jenis_form==='profile_form'&&C.c.cv_url?B('View CV','rscv',{sm:1}):'')+(f.jenis_form==='profile_form'&&inProc()&&recCan('recruitment_process.edit_profile')?B('Edit','pfbe',{sm:1,i:'edit'}):'')+
   (canRev&&canDo('confirm_form')?B('Confirm','rsfok',{sm:1,p:1,id:f.jenis_form}):'')+(canRev&&canDo('reject_form')?B('Reject','rsfno',{sm:1,d:1,id:f.jenis_form}):'');
  const pf=recProf.get(),ready=pf&&pf.st==='ok';
  const body=app?B('Open Application Form','rsafopen',{p:canRev&&canDo('confirm_form'),i:'eye'}):f.jenis_form==='profile_form'?(ready?recProf.formView():'<p class="mut small">Loading…</p>'):
   X.form[f.jenis_form]?X.form[f.jenis_form](C,f,t):'';
  return '<div class="rs-card"><div class="rs-ch">'+ic('clip',16)+'<b>'+esc(lab)+'</b>'+chip+'<span style="flex:1"></span>'+acts+'</div>'+
   (cnb&&X.cnbNote?X.cnbNote(C,f):note?'<p class="small" style="margin:0 0 10px;color:'+(f.status==='rejected'?'#B91C1C':'var(--mut)')+'">'+esc(note)+'</p>':'')+body+'</div>'};
 X.formBlock=formBlock;
 /* the Application Form opens in a side panel, as the C&B form does (16-12-2026) */
 ACT.rsafopen=()=>{S.modal={k:'rsaf'};render()};X.liveModals.add('rsaf');
 ACT.rsafx=()=>{S.modal=null;render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rsaf'||!C||!C.c)return _m();
   const t=C.step,so=stepOf(t),f=so&&(so.s.forms||[]).find(x=>x.jenis_form==='application_form')||{},pf=recProf.get(),ready=pf&&pf.st==='ok',st=FST[f.status]||[f.status||'',  '#64748B'];
   const rev=inProc()&&so&&so.s.progress!=='passed'&&f.status==='submitted',can=a=>rev&&(X.canDoStep(t,a)||recCan('recruitment_process.'+a));
   const acts=(can('reject_form')?B('Reject','rsfno',{d:1,id:'application_form'}):'')+(can('confirm_form')?B('Confirm','rsfok',{p:1,id:'application_form'}):'');
   return '<div class="ov r" style="background:rgba(15,23,42,.45)"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(980px,100%);display:flex;flex-direction:column;padding:0">'+
    '<div style="display:flex;gap:10px;align-items:center;padding:18px 20px 14px 24px;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:0"><h2 id="mdt" style="font-size:19px;font-weight:700;margin:0">Application Form</h2><p class="mut small" style="margin:2px 0 0">'+esc(full(C.c)+' · '+C.kode)+'</p></div>'+
    tag(st[0],st[1])+B('','rsafx',{sm:1,i:'x'}).replace('<button','<button title="Close" aria-label="Close"')+'</div>'+
    '<div style="flex:1;overflow:auto;padding:16px 24px">'+(ready?recProf.detail()+recProf.lists():pf&&pf.st==='err'?'<div class="banner" role="alert">'+ic('alert',16)+'<span>'+esc(pf.err||'')+'</span></div>':'<p class="mut small" role="status">Loading…</p>')+'</div>'+
    (acts?'<div style="display:flex;gap:10px;justify-content:flex-end;padding:12px 24px;border-top:1px solid var(--line)">'+acts+'</div>':'')+'</aside></div>'}}
 ACT.rscv=()=>{if(C)srvWork('Opening the CV…',async()=>{try{await recDownload('candidates/'+enc(C.kode)+'/cv','CV-'+C.kode+'.pdf')}catch(e){toast(esc(e.message),'err')}})};
 const formOf=k=>{const so=stepOf(C.step);return so&&(so.s.forms||[]).find(f=>f.jenis_form===k)};
 ACT.rsfok=k=>{const f=formOf(k);if(!f)return;const l=FL[k]||k;recAsk({t:'Confirm '+l,ok:'Yes',msg:'Confirm the '+esc(l)+' submitted by '+esc(full(C.c))+'?',
  go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+enc(C.kode)+'/forms/'+k+'/review',{keputusan:'confirmed',submitted_at:f.submitted_at}))})};
 ACT.rsfno=k=>{const f=formOf(k);if(!f)return;const l=FL[k]||k;recForm({t:'Reject '+l,sub:'The form goes back to '+full(C.c)+' to submit again',ok:'Reject',w:560,
  F:[{k:'catatan',l:'Reason',t:'area',rows:4,req:1,w:1}],go:b=>rpApi('POST','candidates/'+enc(C.kode)+'/forms/'+k+'/review',{keputusan:'rejected',submitted_at:f.submitted_at,catatan:b.catatan}),after:()=>X.reload()})};

 /* ---------- Fail with the pool choice (§3.9) ---------- */
 let FD=null;
 /* o={t,sub,save,kategori ('umum'), text (a typed reason instead of a picked one), go(body)} */
 X.failDialog=o=>{FD=Object.assign({v:{},e:{}},o);S.modal={k:'rsfail'};render();const me=FD;
  Promise.all([o.text?null:rpApi('GET','alasan/dropdown?kategori='+(o.kategori||'umum')).then(j=>j.data||[],()=>[]),rpApi('GET','alasan/dropdown?kategori=pool').then(j=>j.data||[],()=>[])]).then(([a,p])=>{if(FD!==me)return;me.rs=a||[];me.ps=p;render()})};
 {const _m87=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rsfail'||!FD)return _m87();const d=FD,v=d.v,r=(d.rs||[]).find(a=>a.kode===v.kode_alasan),pr=(d.ps||[]).find(a=>a.kode===v.kode_alasan_pool);
   const lab=(t,req,e,c)=>'<label style="display:block;margin-bottom:10px"><span style="display:block;font-size:12.5px;margin-bottom:3px">'+t+(req?' *':'')+'</span>'+c+(e?'<span class="err" style="display:block;font-size:11.5px">'+esc(e)+'</span>':'')+'</label>';
   const sel=(k,rows)=>'<select data-chg="rsfv" data-k="'+k+'" style="width:100%"><option value="">Choose</option>'+(rows||[]).map(a=>'<option value="'+esc(a.kode)+'"'+(v[k]===a.kode?' selected':'')+'>'+esc(a.nama+(a.wajib_catatan?' — Write the reason in the notes':''))+'</option>').join('')+'</select>';
   const opt=(k,t,s,c)=>'<label class="cd-opt'+(v.pool===k?' on':'')+'" style="display:flex;gap:10px;cursor:pointer;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px'+(v.pool===k?';border-color:'+c+';background:'+c+'0d':'')+'"><input type="checkbox" data-act="rsfpool" data-id="'+k+'"'+(v.pool===k?' checked':'')+'><span><b style="color:'+c+'">'+t+'</b><br><span class="mut small">'+s+'</span></span></label>';
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(d.t)+'</h2><p class="mut small" style="margin:2px 0 12px">'+esc(d.sub||'')+'</p>'+
    (d.text?lab('Reason',1,d.e.alasan,'<textarea data-recinp="rsfv" data-k="alasan" rows="3" style="width:100%">'+esc(v.alasan||'')+'</textarea>'):
     lab('Reason',1,d.e.kode_alasan,d.rs?sel('kode_alasan',d.rs):'<span class="mut small">Loading…</span>')+
     lab('Notes',r&&r.wajib_catatan,d.e.catatan,'<textarea data-recinp="rsfv" data-k="catatan" rows="3" style="width:100%" placeholder="'+(r&&r.wajib_catatan?'Write the reason':'')+'">'+esc(v.catatan||'')+'</textarea>'))+
    '<p class="mut small" style="margin:6px 0">After the fail (optional, choose one)</p>'+
    opt('release','Release to Candidate Pool','The candidate fails and is kept in the candidate pool for other PTKs.','#2563EB')+
    opt('blacklist','Blacklist','The candidate fails and is blacklisted: every candidate pool row of this person is blacklisted and they can no longer apply.','#DC2626')+
    (v.pool==='release'?lab('Pool reason',1,d.e.kode_alasan_pool,sel('kode_alasan_pool',d.ps))+lab('Pool notes',pr&&pr.wajib_catatan,d.e.catatan_pool,'<textarea data-recinp="rsfv" data-k="catatan_pool" rows="2" style="width:100%" placeholder="e.g. available after the bonus in March">'+esc(v.catatan_pool||'')+'</textarea>'):'')+
    (d.err?'<div class="err" role="alert">'+esc(d.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','rsfx',{dis:d.busy})+B(d.busy?'Saving…':(d.save||'Fail'),'rsfgo',{d:1,dis:d.busy})+'</div></div></div>'}}
 RECINP.rsfv=el=>{if(FD){FD.v[el.dataset.k]=el.value;FD.e[el.dataset.k]=''}};
 CHG.rsfv=el=>{if(FD){FD.v[el.dataset.k]=el.value;FD.e[el.dataset.k]='';render()}};
 ACT.rsfpool=k=>{if(FD){FD.v.pool=FD.v.pool===k?null:k;render()}};
 ACT.rsfx=()=>{if(FD&&FD.busy)return;FD=null;S.modal=null;render()};
 ACT.rsfgo=()=>{const d=FD;if(!d||d.busy)return;const v=d.v,t=k=>String(v[k]||'').trim(),E={},r=(d.rs||[]).find(a=>a.kode===v.kode_alasan),pr=(d.ps||[]).find(a=>a.kode===v.kode_alasan_pool);
  if(d.text){if(!t('alasan'))E.alasan='Reason is required'}else{if(!v.kode_alasan)E.kode_alasan='Reason is required';if(r&&r.wajib_catatan&&!t('catatan'))E.catatan='Notes is required for this reason.'}
  if(v.pool==='release'){if(!v.kode_alasan_pool)E.kode_alasan_pool='Pool reason is required';if(pr&&pr.wajib_catatan&&!t('catatan_pool'))E.catatan_pool='Pool notes are required for this reason.'}
  d.e=E;if(Object.keys(E).length){render();return}
  const b=d.text?{alasan:t('alasan')}:{kode_alasan:v.kode_alasan};if(!d.text&&t('catatan'))b.catatan=t('catatan');
  if(v.pool){b.pool=v.pool;if(v.pool==='release'){b.kode_alasan_pool=v.kode_alasan_pool;if(t('catatan_pool'))b.catatan_pool=t('catatan_pool')}}
  d.busy=true;d.err='';render();(async()=>{try{const j=await d.go(b);if(FD!==d)return;FD=null;S.modal=null;toast(esc(j.message||'Data saved successfully'));X.reload()}catch(e){if(FD!==d)return;d.busy=false;d.err=e.message;render()}})()};

 /* ---------- the footer: Pass / Fail (§3.7) ---------- */
 const footer=t=>X.foot[t]?X.foot[t](C):defFoot(t);
 const defFoot=t=>{const so=stepOf(t);if(!so||!BY_HR.includes(t)||!inProc()||!so.stage.open)return '';
  const rv=(C.proc||{}).screening_review;if(t==='screening'&&rv&&['pending','waiting_manager'].includes(rv.status))return '';
  if(['passed','failed'].includes(so.s.own_progress))return '';
  const cp=X.canDoStep(t,'pass_step'),cf=X.canDoStep(t,'fail_step');if(!cp&&!cf)return '';
  const miss=checklist(t).filter(x=>!x.done).map(x=>x.label);
  const tip=miss.length?'Complete first: '+miss.join(', '):t==='screening'?'Send the CV to the Shortlist':'Mark '+SL(t)+' as passed';
  return '<div class="rs-foot">'+(miss.length&&cp?'<span class="small" style="flex:1;color:#B45309">Pass opens once the checklist is complete: '+esc(miss.join(', '))+'.</span>':'')+
   (cf?B('Fail','rsfail',{d:1}):'')+(cp?B(t==='screening'?'Confirm':'Pass','rspass',{p:1,dis:!!miss.length}).replace('<button','<button title="'+esc(tip)+'"'):'')+'</div>'};
 X.defFoot=defFoot;
 ACT.rspass=()=>{if(!C)return;const t=C.step,nm=esc(full(C.c));
  const msg=t==='interview'?'Mark the interview of '+nm+' as passed? The candidate becomes Confirmed by User.':t==='screening'?'The CV of '+nm+' and your screening notes go to the Shortlist. The Recruitment Asst. Manager / Manager approves them there and picks the users who review the CV in MSS (the notes stay internal). The notes are locked from now on, unless the manager sends the CV back.':'Mark '+esc(SL(t))+' of '+nm+' as passed?';
  recAsk({t:t==='screening'?'Confirm Screening':'Pass '+SL(t),ok:'Yes',msg,go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+enc(C.kode)+'/steps/'+t+'/result',{hasil:'passed'}))})};
 ACT.rsfail=()=>{if(!C)return;const t=C.step;X.failDialog({t:'Fail '+SL(t),sub:full(C.c)+' fails the recruitment; this is final',kategori:'umum',save:'Fail',go:b=>rpApi('POST','candidates/'+enc(C.kode)+'/steps/'+t+'/result',Object.assign({hasil:'failed'},b))})};

 /* ---------- the page ---------- */
 X.stepPage=cand=>{if(!C||C.kode!==cand.kode||C.step!==cand.step){const keep=C&&C.kode===cand.kode?C:null;C=Object.assign({},keep||{},{kode:cand.kode,step:cand.step,ce:{}});if(!keep)C.st='load';X.reload()}
  const t=C.step,c=C.c;
  const back=B('','rsback',{sm:1,i:'left'}).replace('<button','<button title="Back" aria-label="Back"');
  if(t==='offering'&&!X.canOpenOffering())return '<div class="rs-top">'+back+'</div><div class="rs-card" style="text-align:center;padding:40px">'+ic('lock',22)+'<p><b>Offering dikerjakan tim C&amp;B (Payroll)</b><br><span class="mut small">Anda bisa memantau kandidat di tab Offering, tetapi detailnya hanya dibuka oleh tim C&amp;B.</span></p>'+B('Kembali','rsback')+'</div>';
  const l=(c||{}).lowongan||{},vac=[l.job_id,(l.posisi||{}).nama,(l.department||{}).nama,(l.lokasi||{}).nama].filter(Boolean).join(' · ');
  const top='<div class="rs-top">'+back+'<div><h1>'+esc(SL(t)+(c?' · '+full(c):''))+'</h1><p class="mut small" style="margin:2px 0 0">'+esc(c?C.kode+' · '+(vac||c.kode_talent_request||'-')+' · Recruiter '+((l.recruiter||{}).nama||'-'):'Loading…')+'</p></div></div>';
  if(!c)return top+'<div class="card empty" role="status">Loading from the server…</div>';
  const pf=recProf.get();if(pf)pf.can=inProc()&&recCan('recruitment_process.edit_profile');
  const so=stepOf(t);
  if(!so)return top+'<div class="rs-card"><p class="mut" style="margin:0">'+esc(SL(t))+' is not part of the process of '+esc(full(c))+'.</p></div>';
  // a CV the manager sent back is not "Not Started": the recruiter fixes it and confirms again (QA B28)
  const sentBack=t==='screening'&&so.s.progress==='not_started'&&((C&&C.proc||{}).screening_review||{}).status==='rejected_manager';
  const pr=sentBack?['Sent back to recruiter','#DC2626']:PROG[so.s.progress]||PROG.not_started;
  let h='<div class="rs-sum">'+esc('Stage '+so.no+' of '+so.n+' · '+SL(t))+tag(pr[0],pr[1])+(c.status_rekrutmen!=='in_process'?tag((RST[c.status_rekrutmen]||[c.status_rekrutmen])[0],(RST[c.status_rekrutmen]||[0,'#64748B'])[1]):'')+
   (c.cv_url?B('View CV','rscv',{sm:1,i:'dl'}).replace('<button','<button title="Open the CV in a new tab"'):'')+'</div>'+checkCard(t);
  if(t==='screening')h+=notesBox()+review();
  if(!so.stage.open)h+='<div class="rs-lock">'+ic('lock',15)+'This stage opens after every step before it has passed.</div>';
  if(t==='offering'&&X.sec.offering_forms)h+=X.sec.offering_forms(C);
  if(X.sec[t])h+=X.sec[t](C);
  h+=costCard(t);
  if(t!=='offering')(so.s.forms||[]).forEach(f=>{h+=formBlock(t,f)});
  if(C.secErr)h+='<div class="banner" role="alert">'+ic('alert',16)+'<span>'+esc(C.secErr)+'</span></div>';
  return top+'<div class="rs-body">'+h+'</div>'+footer(t)};
 ACT.rsback=()=>{const P=xp(R);P.cand=null;C=null;recProf.close();P.st='';S.modal=null;render()};
}

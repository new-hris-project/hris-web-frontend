/* ===== Employee Request (PTK) and Job Vacancy, made like the old recruitment app (the user, 08-12-2026) =====
   The process, texts and rules follow lib/modules/recruitment/employee_request and job_vacancy of the old app; the look is the one
   of HRIS. These replace the simpler screens of 67-hris-recruit-ptk.js (RPX). Rights: the old actions come from the User Group
   buttons (RecruitmentAccess): OD verify = Approve, assign recruiter / flags / template = Edit, post vacancy = Post on Employee
   Request; edit and export of Job Vacancy = Edit and Export. */
{const R='/recruitment_employee_request',V='/recruitment_job_vacancy',CDB='/recruitment_candidate_database',PROC='/recruitment_process';
 const K={add:'recruitment_employee_request.create',od:'recruitment_employee_request.od_verify',rec:'recruitment_employee_request.assign_recruiter',flags:'recruitment_employee_request.edit_flags',
  post:'recruitment_employee_request.post_vacancy',vedit:'recruitment_job_vacancy.edit',vexp:'recruitment_job_vacancy.export'};
 const T='Employee Request (PTK)',SUB='Requests made by managers in MSS, or added here when nobody above the position can request it: follow the approval, assign a recruiter, post the vacancy';
 const enc=encodeURIComponent;

 /* ---------- look ---------- */
 {const st=document.createElement('style');st.textContent=
  '.rec-bdg{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:600;line-height:18px;white-space:nowrap;color:var(--bc);background:color-mix(in srgb,var(--bc) 12%,transparent)}'+
  '.rec-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:14px}.rec-kpis .kpi{text-align:left;font:inherit;color:inherit;border:1px solid var(--line)}'+
  'button.kpi{cursor:pointer}button.kpi:hover{border-color:var(--kc)}button.kpi.on{outline:2px solid var(--kc);outline-offset:-1px}.rec-kpis .kpi b{font-size:22px;line-height:1.2}'+
  '.rec-flow{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:0 0 12px;font-size:12.5px}.rec-flow button{all:unset;cursor:pointer;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card,#fff)}'+
  '.rec-flow button span{color:var(--mut);margin-left:3px}.rec-flow button.on{background:var(--ps);border-color:var(--pri);color:var(--pri);font-weight:600}.rec-flow button.mu{color:var(--mut)}.rec-flow i{color:var(--mut);font-style:normal;padding:0 2px}'+
  '.rec-split{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:14px;align-items:start}.rec-split td,.rec-split th{white-space:normal!important}.rec-split td:last-child{white-space:nowrap!important}.rec-split>.rec-pan{position:sticky;top:12px}@media(max-width:1250px){.rec-split{grid-template-columns:minmax(0,1fr)}.rec-split>.rec-pan{display:none}}'+
  '.rec-pan{padding:16px 18px}.rec-row{cursor:pointer}.rec-row.on>td{background:var(--ps)}.rec-row:hover>td{background:color-mix(in srgb,var(--ps) 60%,transparent)}'+
  '.rec-dots{display:flex;gap:4px}.rec-dots i{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--dc);background:var(--df,#fff);color:#fff;font-size:11px;font-style:normal;display:grid;place-items:center;line-height:1}'+
  '.rec-facts{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin:12px 0}.rec-facts div>span{display:block;font-size:11px;color:var(--mut)}.rec-facts div>b{font-size:13px;font-weight:600}'+
  '.rec-note{border-radius:10px;padding:9px 12px;font-size:12.5px;line-height:1.45;margin:10px 0;border:1px solid color-mix(in srgb,var(--nc) 30%,transparent);background:color-mix(in srgb,var(--nc) 8%,transparent);color:color-mix(in srgb,var(--nc) 80%,#000)}'+
  '.rec-bar{display:flex;height:8px;border-radius:99px;overflow:hidden;background:var(--line);margin:6px 0}.rec-bar i{display:block}.rec-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--mut)}.rec-leg b{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}'+
  '.rec-meter{height:8px;border-radius:99px;background:var(--line);overflow:hidden}.rec-meter i{display:block;height:100%;border-radius:99px}'+
  '.rec-tl{margin:6px 0 0}.rec-tl>div{display:flex;gap:10px;position:relative;padding-bottom:12px}.rec-tl>div:before{content:"";position:absolute;left:5px;top:14px;bottom:0;width:2px;background:var(--line)}.rec-tl>div:last-child:before{display:none}'+
  '.rec-tl i{flex:none;width:12px;height:12px;border-radius:50%;margin-top:2px;border:2px solid var(--dc);background:var(--df,#fff)}.rec-tl b{display:block;font-size:12.5px;font-weight:600}.rec-tl span{font-size:11.5px;color:var(--mut)}'+
  '.rec-dcol{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px}@media(max-width:820px){.rec-dcol{grid-template-columns:1fr}}.rec-dcol>div{display:flex;flex-direction:column;gap:14px}'+
  '.rec-kv{display:grid;grid-template-columns:150px minmax(0,1fr);gap:6px 12px;font-size:13px}.rec-kv>span{color:var(--mut)}.rec-ch{display:flex;gap:10px;margin:8px 0}'+
  '.rec-ch label{flex:1;border:1px solid var(--line);border-radius:10px;padding:10px 12px;cursor:pointer;display:flex;gap:8px;align-items:flex-start}.rec-ch label.on{border-color:var(--pri);background:var(--ps)}'+
  '.rec-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}.rec-vc{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'+
  '.rec-fun{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.rec-fun>div{background:var(--bg);border-radius:8px;padding:6px 8px}.rec-fun b{display:block;font-size:17px}.rec-fun span{font-size:11px;color:var(--mut)}'+
  '.rec-jd h4{margin:10px 0 4px;font-size:12px;color:var(--mut);font-weight:600}.rec-jd p{margin:0;white-space:pre-wrap;font-size:13px;line-height:1.5}';
  document.head.appendChild(st)}

 /* ---------- small helpers ---------- */
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const day=v=>{if(!v)return null;const d=new Date(String(v).slice(0,10)+'T00:00:00');return isNaN(d)?null:d};
 const rD=v=>{const d=day(v);return d?d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear():''};
 const rDs=v=>{const d=day(v);return d?d.getDate()+' '+MON[d.getMonth()]:''};
 const t0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
 const until=v=>{const d=day(v);return d?Math.round((d-t0())/864e5):null};
 const plural=(n,w)=>n+' '+w+(n===1?'':'s');
 const badge=(t,c)=>'<span class="rec-bdg" style="--bc:'+c+'">'+esc(t)+'</span>';
 const note=(t,c)=>'<div class="rec-note" style="--nc:'+(c||'#d97706')+'">'+t+'</div>';
 const GREEN='#16a34a',RED='#dc2626',AMBER='#d97706',BLUE='#2563eb',GREY='#94a3b8',MUTED='#64748b',CYAN='#0e7490';
 const PST={waiting_approval:['Waiting Approval',AMBER],waiting_verification:['Waiting Verification',CYAN],waiting_od:['Waiting OD','#4f46e5'],rejected:['Rejected',RED],rejected_verification:['Rejected at Verification',RED],rejected_od:['Rejected by OD',RED],
  approved:['Approved',BLUE],posted:['Posted',GREEN],cancelled:['Cancelled',RED],closed:['Closed',MUTED]};
 const stB=s=>{const x=PST[s]||[s||'',MUTED];return badge(x[0],x[1])};
 const nm=o=>o?(o.nama||o.nik||''):'';
 const myNik=()=>String((SRV.me||{}).employee_no||'');
 const ended=s=>['rejected','rejected_verification','rejected_od','cancelled','closed'].includes(s);
 /* the people who verify a PTK of this location (PTK Verification), while nobody decided yet */
 const vfy=p=>(((p||{}).verification||{}).verifiers||[]).map(nm).filter(Boolean);
 /* nobody above it in the structure could approve it (PTK Rule): approved when it was made */
 const auto=p=>(p.approvals||{}).required===0;
 const hasRec=p=>!!(p.recruiter&&p.recruiter.nik);
 const advertisable=p=>!p.is_rahasia&&p.is_diiklankan!==false;
 const canPost=p=>p.status==='approved'&&hasRec(p)&&advertisable(p);
 const canAssign=p=>['approved','posted'].includes(p.status);
 /* the old canCancel: an unfinished PTK; before a recruiter, whoever assigns recruiters, after it, that recruiter */
 const canCancel=p=>!ended(p.status)&&(hasRec(p)?p.recruiter.nik===myNik():recCan(K.rec));
 const cat=c=>({penggantian:'Replacement',penambahan:'Additional',posisi_baru:'New position'})[c]||c||'';
 /* "in 12 days" / "3 days late" and its colour; nothing for a finished PTK */
 const due=(v,s)=>{if(ended(s))return ['',''];const d=until(v);if(d==null)return ['',''];if(d<0)return [d===-1?'1 day late':-d+' days late',RED];
  if(d===0)return ['today',AMBER];return ['in '+plural(d,'day'),d<=14?AMBER:''];};
 const slaCol=r=>r<0?RED:(r<=7?AMBER:BLUE);
 const slaTxtCol=r=>r<0?RED:(r<=7?AMBER:'');
 const slaText=s=>s.remaining<0?s.days+' of '+s.sla+' days · '+(-s.remaining)+' over':s.days+' of '+s.sla+' days · '+s.remaining+' left';
 const passed=s=>s&&(s.status==='offer_passed'||s.status==='offer_passed_late');
 /* one approver: approved, rejected (the first one who did not approve, when MSS rejected it), skipped after that, or waiting */
 const apState=(p,i)=>{const a=(p.approvers||[])[i]||{};if(a.approved_at)return 'approved';
  if(p.status!=='rejected')return p.status==='waiting_approval'?'waiting':'skipped';
  const by=p.rejection&&p.rejection.oleh;return by&&a.nik&&String(by.nik)===String(a.nik)?'rejected':'skipped'};
 const DOT={approved:[GREEN,GREEN,'✓'],rejected:[RED,RED,'✕'],waiting:['#fff',AMBER,''],skipped:['#fff','#cbd5e1','']};
 const dots=p=>{const rej=p.status==='rejected',A=p.approvals||{};
  if(auto(p))return '<div class="small" style="color:'+GREEN+'">Auto approved</div><div class="mut small">No approver in structure</div>';
  return '<div class="rec-dots">'+(p.approvers||[]).slice(0,4).map((a,i)=>{const s=apState(p,i),d=DOT[s];return '<i style="--df:'+d[0]+';--dc:'+d[1]+'" title="'+esc(nm(a)+' · '+s)+'">'+d[2]+'</i>'}).join('')+'</div>'+
   '<div class="small" style="margin-top:3px;color:'+(rej?RED:'var(--mut)')+'">'+(rej?'Rejected in MSS':(A.approved||0)+' of '+(A.required||0)+' approved')+'</div>'};

 /* the step waiting on a PTK: [label, action, primary] */
 const next=p=>{const s=p.status;
  if(s==='waiting_approval')return ['Waiting approver'];
  if(s==='waiting_verification')return ['Waiting verification'];
  if(s==='waiting_od')return recCan(K.od)?['OD Verify','pqod',1]:['Waiting OD'];
  if(s==='approved'&&!hasRec(p))return recCan(K.rec)?['Assign recruiter','pqrec',1]:['No recruiter yet'];
  if(s==='approved'&&canPost(p))return recCan(K.post)?['Post vacancy','pqpost',1]:['Not posted'];
  if(s==='approved'||s==='posted')return ['Open process','pqproc'];
  return ['Detail','pqdet']};
 const nextBtn=(p,full)=>{const n=next(p);return n[1]?B(n[0],n[1],{sm:!full,p:!!n[2],id:p.kode}):'<span class="mut small">'+esc(n[0])+'</span>'};

 /* ---------- the list ---------- */
 const PS=15;
 const listUrl=P=>{const q=['page='+(P.pg||1),'per_page='+PS];if(P.q)q.push('text='+enc(P.q));if(P.f)q.push('status='+enc(P.f));if(P.card)q.push('card='+enc(P.card));return 'talent-requests?'+q.join('&')};
 const reload=()=>{const P=xp(R);P.st='';if(S.v===R&&!S.modal)render()};
 const rowsOf=()=>(((xp(R).res)||{}).data)||[];
 const find=kode=>(RD&&RD.d&&RD.d.kode===kode?RD.d:null)||rowsOf().find(x=>x.kode===kode)||(RV&&RV.p&&RV.p.kode===kode?RV.p:null);
 RPX[R]=r=>{const P=xp(r);
  if(!xLoad(r,async p=>{p.res=await rpApi('GET',listUrl(p))}))return xWait(r,T,SUB);
  const res=P.res||{},sm=res.summary||{},sc=res.status_count||{},rows=res.data||[],M=res.meta||{};
  if(!rows.some(x=>x.kode===P.sel))P.sel=rows[0]?rows[0].kode:null;
  const wa=sm.waiting_approval||{},wo=sm.waiting_od||{},wv=sm.waiting_verification||{},ns=sm.needed_soon||{},cm=sm.closed_this_month||{};
  const kpi=(k,l,v,n,c)=>'<button type="button" class="card kpi'+(P.card===k?' on':'')+'" style="--kc:'+c+'" data-act="pqcard" data-id="'+k+'" aria-pressed="'+(P.card===k)+'"><span class="mut small">'+l+'</span><b>'+esc(String(v||0))+'</b><span class="mut small">'+esc(n)+'</span></button>';
  const kpis='<div class="rec-kpis">'+
   kpi('waiting_approval','Waiting approval',wa.count,wa.count&&wa.oldest_days!=null?'oldest filed '+plural(wa.oldest_days,'day')+' ago':'nothing waiting',AMBER)+
   kpi('waiting_verification','Waiting verification',wv.count,wv.count&&wv.oldest_days!=null?'oldest approved '+plural(wv.oldest_days,'day')+' ago':'nothing waiting',CYAN)+
   kpi('waiting_od','Waiting OD verification',wo.count,wo.count&&wo.oldest_days!=null?'oldest approved '+plural(wo.oldest_days,'day')+' ago':'nothing waiting','#4f46e5')+
   kpi('no_recruiter','Approved, no recruiter',sm.no_recruiter,'assign before posting',RED)+
   kpi('not_posted','Approved, not posted',sm.not_posted,'recruiter assigned',BLUE)+
   kpi('needed_soon','Needed within 14 days',ns.count,'approved or posted, incl. late · '+(ns.no_candidate?ns.no_candidate+' without candidate':'all have candidates'),AMBER)+
   kpi('closed_this_month','Closed this month',cm.count,plural(cm.seats||0,'seat')+' filled',GREEN)+'</div>';
  const total=Object.values(sc).reduce((a,b)=>a+(+b||0),0);
  const fc=(k,l,mu)=>'<button type="button" class="'+(P.f===k&&!P.card?'on':'')+(mu?' mu':'')+'" data-act="pqf" data-id="'+k+'">'+l+'<span>'+(k?(sc[k]||0):total)+'</span></button>';
  const flow='<div class="rec-flow" role="group" aria-label="Status">'+fc('','All')+'<i>›</i>'+fc('waiting_approval','Waiting Approval')+'<i>›</i>'+fc('waiting_verification','Waiting Verification')+'<i>›</i>'+fc('waiting_od','Waiting OD')+'<i>›</i>'+
   fc('approved','Approved')+'<i>›</i>'+fc('posted','Posted')+'<i>›</i>'+fc('closed','Closed')+'<i style="padding:0 6px">|</i>'+fc('rejected','Rejected',1)+fc('rejected_verification','Rejected at Verification',1)+fc('rejected_od','Rejected by OD',1)+fc('cancelled','Cancelled',1)+'</div>';
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;align-items:center"><input id="pq_q" type="search" placeholder="Search PTK, position or requester" value="'+esc(P.q||'')+'" data-recinp="pqq" aria-label="Search PTK, position or requester" style="min-width:300px">'+
   (P.card?'<span class="mut small">Card filter on</span>'+B('Clear','pqcard',{sm:1,id:P.card}):'')+'<span style="flex:1"></span>'+B('Refresh','pqref',{sm:1,i:'refresh'})+'</div>';
  const tr=p=>{const d=due(p.tanggal_dibutuhkan,p.status);
   return '<tr class="rec-row'+(p.kode===P.sel?' on':'')+'" data-act="pqsel" data-id="'+esc(p.kode)+'">'+
    '<td><b style="font-weight:600">'+esc((p.posisi||{}).nama||'')+'</b> '+stB(p.status)+'<div class="mut small">'+esc([p.kode,nm(p.department),nm(p.lokasi)].filter(Boolean).join(' · '))+'</div></td>'+
    '<td class="r">'+esc(String(p.jumlah_kebutuhan||1))+'</td>'+
    '<td>'+esc(nm(p.requester))+'<div class="mut small">'+esc([rD(p.created_at),p.requester_jabatan].filter(Boolean).join(' · '))+'</div></td>'+
    '<td>'+esc(rD(p.tanggal_dibutuhkan))+(d[0]?'<div class="small" style="color:'+(d[1]||'var(--mut)')+'">'+d[0]+'</div>':'')+'</td>'+
    '<td>'+dots(p)+'</td>'+
    '<td>'+(hasRec(p)?esc(nm(p.recruiter)):'<span class="mut">Unassigned</span>')+'</td>'+
    '<td style="white-space:nowrap">'+nextBtn(p)+'</td></tr>'};
  const pages=Math.max(1,M.last_page||1),pg=M.current_page||1;
  const pager='<div class="row" style="justify-content:flex-end;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid var(--line)"><span class="mut small">'+plural(M.total||0,'PTK').replace(/PTKs$/,'PTK')+' · page '+pg+' of '+pages+'</span>'+
   B('Previous','pqpg',{sm:1,id:pg-1,dis:pg<=1})+B('Next','pqpg',{sm:1,id:pg+1,dis:pg>=pages})+'</div>';
  const table='<section class="card" style="overflow:hidden">'+xTable([['Position'],['Seats',1],['Requested by'],['Needed by'],['Approval'],['Recruiter'],['Next step']],rows.map(tr),P.q||P.f||P.card?'No PTK matches the filter.':'No PTK yet.').replace('<table>','<table class="nogrid">')+pager+'</section>';
  if(P.fq){P.fq=0;setTimeout(()=>{const q=document.getElementById('pq_q');if(q){q.focus();const n=q.value.length;try{q.setSelectionRange(n,n)}catch(e){}}},0)}
  return ph(T,SUB,recCan(K.add)?B('Add PTK','pqadd',{p:1,i:'plus'}):'')+kpis+flow+bar+'<div class="rec-split">'+table+'<aside class="card rec-pan" aria-label="Selected PTK">'+panel(rows.find(x=>x.kode===P.sel))+'</aside></div>'};
 RECINP.pqq=el=>{clearTimeout(RECINP._pq);RECINP._pq=setTimeout(()=>{const P=xp(R);P.q=el.value.trim();P.pg=1;P.fq=1;reload()},400)};
 ACT.pqcard=k=>{const P=xp(R);P.card=P.card===k?'':k;if(P.card)P.f='';P.pg=1;reload()};
 ACT.pqf=k=>{const P=xp(R);P.f=k;P.card='';P.pg=1;reload()};
 ACT.pqpg=n=>{const P=xp(R);P.pg=Math.max(1,+n||1);reload()};
 ACT.pqref=()=>reload();
 /* the side panel shows the PTK of the row; on a narrow screen the row opens the full detail */
 ACT.pqsel=k=>{const P=xp(R);P.sel=k;if(window.innerWidth<=1250)return openDetail(k);render()};

 /* the warning of the side panel (the first that applies) */
 const sideNote=p=>{const s=p.status,sla=p.sla,d=until(p.tanggal_dibutuhkan);
  if(s==='waiting_verification')return note((auto(p)?'Auto approved: no approver in structure. Waiting':'Approved by the superiors in MSS and waiting')+' for verification'+(vfy(p).length?' by '+esc(vfy(p).join(' or ')):'')+'. OD verifies it after that.'+(vfy(p).length?'':' No verifier is set for this location in PTK Verification.'),CYAN);
  if(s==='rejected_verification'){const o=p.verification||{};return note('Rejected at verification'+(o.oleh?' ('+esc(nm(o.oleh))+')':'')+(o.catatan?': '+esc(o.catatan):'.'),RED)}
  if(s==='waiting_od')return note((auto(p)?'Auto approved: no approver in structure. Waiting':'Approved in MSS and waiting')+' for OD verification. A recruiter can be assigned once OD verifies it.','#4f46e5');
  if(s==='rejected_od'){const o=p.od||{};return note('Rejected by OD'+(o.oleh?' ('+esc(nm(o.oleh))+')':'')+(o.catatan?': '+esc(o.catatan):'.'),RED)}
  if(s==='approved'&&!hasRec(p))return note('Approved but no recruiter yet. Assign one so the vacancy can be posted.',RED);
  if(s==='approved'&&canPost(p))return note('Approved'+(sla?' '+plural(sla.days,'working day')+' ago':'')+' and not posted yet'+(d==null?'':'. Needed '+(d<0?plural(-d,'day')+' ago':'in '+plural(d,'day')))+': post the vacancy so the SLA clock has room.');
  if(sla&&sla.status==='overdue')return note('Over SLA by '+plural(-sla.remaining,'working day')+' and no Offering passed yet.',RED);
  if(s==='posted'&&(p.counts||{}).in_process===0&&((p.counts||{}).hired||0)<(p.jumlah_kebutuhan||1))return note('Posted but nobody is in process. Review the applicants or the candidate pool.');
  return ''};
 const candBar=(c,seats)=>{c=c||{};const picked=(c.hired||0)+(c.in_process||0)+(c.failed||0)+(c.withdrawn||0),notPicked=Math.max(0,(c.applicants||0)-picked);
  const parts=[['hired',c.hired||0,GREEN],['in process',c.in_process||0,BLUE],['failed',c.failed||0,RED],['withdrawn',c.withdrawn||0,GREY],['not picked',notPicked,'#cbd5e1']],sum=parts.reduce((a,x)=>a+x[1],0);
  return '<div class="row" style="align-items:center"><b style="font-size:12.5px">Candidates</b><span style="flex:1"></span><span class="mut small">'+(c.hired||0)+' of '+plural(seats,'seat')+' filled</span></div>'+
   '<div class="rec-bar">'+(sum?parts.filter(x=>x[1]).map(x=>'<i style="width:'+(x[1]/sum*100)+'%;background:'+x[2]+'"></i>').join(''):'')+'</div>'+
   '<div class="rec-leg"><span>'+(c.applicants||0)+' applied</span>'+parts.filter(x=>x[1]).map(x=>'<span><b style="background:'+x[2]+'"></b>'+x[1]+' '+x[0]+'</span>').join('')+'</div>'};
 const slaBox=s=>{if(!s)return '';const op=passed(s),fr=s.sla>0?Math.min(1,s.days/s.sla):0;
  return '<div style="margin-top:12px"><div class="row" style="align-items:center"><b style="font-size:12.5px">SLA (working days)</b><span style="flex:1"></span><span class="small" style="color:'+(slaTxtCol(s.remaining)||'var(--mut)')+'">'+
   esc(op?(s.status==='offer_passed'?'Offer passed':'Offer passed late')+' in '+plural(s.days,'day'):slaText(s))+'</span></div>'+
   '<div class="rec-meter" style="margin-top:6px"><i style="width:'+(fr*100)+'%;background:'+(op?GREEN:slaCol(s.remaining))+'"></i></div></div>'};
 const tl=(p,nx)=>{const st=(t,s,f,c)=>'<div><i style="--df:'+f+';--dc:'+c+'"></i><div><b>'+esc(t)+'</b><span>'+esc(s||'')+'</span></div></div>';const o=p.od,rej=p.rejection||{};
  return '<div class="rec-tl">'+st('Requested by '+(nm(p.requester)||'-'),[p.requester_jabatan,rD(p.created_at)].filter(Boolean).join(' · '),GREEN,GREEN)+
   (auto(p)?st('Auto approved','No approver in structure · '+rD(p.created_at),GREEN,GREEN):'')+
   (p.approvers||[]).map((a,i)=>{const s=apState(p,i),n=nm(a);
    return s==='approved'?st('Approved by '+n,'Approver '+(i+1)+' · '+rD(a.approved_at),GREEN,GREEN):s==='rejected'?st('Rejected by '+n,'Approver '+(i+1)+' · in MSS'+(rej.at?' · '+rD(rej.at):''),RED,RED):
     s==='waiting'?st('Waiting for '+n,'Approver '+(i+1)+' · in MSS','#fff',AMBER):st('Not reached: '+n,'Approver '+(i+1),'#fff','#cbd5e1')}).join('')+
   (p.status==='rejected'&&!(p.approvers||[]).some((a,i)=>apState(p,i)==='rejected')?st('Rejected'+(rej.oleh?' by '+nm(rej.oleh):''),['in MSS',rD(rej.at)].filter(Boolean).join(' · '),RED,RED):'')+
   (p.verification?(v=>v.status==='verified'?st('Verified by '+(nm(v.oleh)||'-'),['Verification',rD(v.at)].filter(Boolean).join(' · '),GREEN,GREEN):
    v.status==='rejected'?st('Rejected by '+(nm(v.oleh)||'-'),['Verification',rD(v.at),v.catatan].filter(Boolean).join(' · '),RED,RED):
    st((v.status==='waiting'?'Waiting for verification':'Verification')+(vfy(p).length?' by '+vfy(p).join(' or '):''),v.status==='waiting'?'In MSS, before OD':'After the approvals, before OD','#fff',v.status==='waiting'?AMBER:'#cbd5e1'))(p.verification):'')+
   (o?(o.status==='verified'?st('Verified by '+(nm(o.oleh)||'OD'),['OD',rD(o.at),o.catatan].filter(Boolean).join(' · '),GREEN,GREEN):o.status==='rejected'?st('Rejected by '+(nm(o.oleh)||'OD'),['OD',rD(o.at),o.catatan].filter(Boolean).join(' · '),RED,RED):
    st('Waiting for OD verification','OD verifies before a recruiter is assigned','#fff',AMBER)):'')+
   (p.status==='approved'||p.status==='posted'?st(nx,'Next','#fff',BLUE):'')+
   (p.status==='cancelled'?st('Cancelled'+(p.cancellation&&p.cancellation.oleh?' by '+nm(p.cancellation.oleh):''),[p.cancellation&&p.cancellation.alasan&&p.cancellation.alasan.nama,rD(p.canceled_at)].filter(Boolean).join(' · '),RED,RED):'')+
   (p.status==='closed'?st('Closed',rD(p.closed_at),MUTED,MUTED):'')+'</div>'};
 const fact=(l,v)=>'<div><span>'+l+'</span><b>'+(v==null||v===''?'<span class="mut">-</span>':v)+'</b></div>';
 const conf=p=>p.is_rahasia?'Yes · not advertised':(p.is_diiklankan===false?'No · not advertised':'No · advertised');
 const panel=p=>{if(!p)return '<p class="mut" style="margin:0">Select a PTK to see its approval, recruiter and candidates.</p>';
  const n=next(p),d=due(p.tanggal_dibutuhkan,p.status),v=p.vacancy;
  return '<div class="row" style="align-items:center;gap:8px"><span class="mut small">'+esc(p.kode)+'</span>'+stB(p.status)+'</div>'+
   '<h3 style="margin:4px 0 2px;font-size:17px">'+esc((p.posisi||{}).nama||'')+'</h3><div class="mut small">'+esc([nm(p.department),nm(p.lokasi),nm(p.perusahaan)].filter(Boolean).join(' · '))+'</div>'+
   sideNote(p)+
   '<div class="rec-facts">'+fact('Seats',esc((p.jumlah_kebutuhan||1)+(cat(p.kategori_kebutuhan)?' · '+cat(p.kategori_kebutuhan):'')))+fact('Reason',esc(p.alasan_permohonan||''))+
   fact('Needed by',esc(rD(p.tanggal_dibutuhkan))+(d[0]?' <span class="small" style="font-weight:400;color:'+(d[1]||'var(--mut)')+'">'+d[0]+'</span>':''))+fact('Employee type',esc(nm(p.tipe_karyawan)))+
   fact('Job level',esc(nm(p.grup_tingkat_jabatan)))+fact('Recruiter',hasRec(p)?esc(nm(p.recruiter)):'<span class="mut">Unassigned</span>')+fact('Confidential',esc(conf(p)))+
   fact('Vacancy',v&&v.job_id?esc(v.job_id+(v.tanggal_nonaktif?' · until '+rD(v.tanggal_nonaktif):'')):'<span class="mut">Not posted</span>')+'</div>'+
   (['posted','waiting_od','approved','closed'].includes(p.status)?'<div style="border-top:1px solid var(--line);padding-top:12px">'+candBar(p.counts,p.jumlah_kebutuhan||1)+slaBox(p.sla)+'</div>':'')+
   '<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px"><b style="font-size:12.5px">Approval</b>'+tl(p,n[0])+'</div>'+
   '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">'+(!ended(p.status)&&n[1]&&n[1]!=='pqdet'?B(n[0],n[1],{p:!!n[2],id:p.kode,sm:1}):'')+B('Full detail','pqdet',{sm:1,id:p.kode})+
   (canAssign(p)&&hasRec(p)&&recCan(K.rec)?B('Change recruiter','pqrec',{sm:1,id:p.kode}):'')+(canCancel(p)?B('Cancel','pqcx',{sm:1,d:1,id:p.kode}):'')+'</div>'};

 /* ---------- full detail (dialog_detail_employee_request) ---------- */
 let RD=null;
 const openDetail=async kode=>{RD={kode,busy:true};S.modal={k:'pqd'};render();await loadDetail()};
 const loadDetail=async()=>{const me=RD;if(!me)return;me.busy=true;
  try{const [a,h]=await Promise.all([rpApi('GET','talent-requests/'+enc(me.kode)),rpApi('GET','talent-requests/'+enc(me.kode)+'/history')]);
   if(RD!==me)return;me.d=a.data||{};me.h=Array.isArray(h.data)?h.data:[];me.err=''}catch(e){if(RD===me)me.err=e.message}
  if(RD===me){me.busy=false;if(S.modal&&S.modal.k==='pqd')render()}};
 /* after a change: the list again, and the dialog when it is open on that PTK */
 const changed=kode=>{const P=xp(R);P.st='';const v=xp(V);v.st='';if(RD&&RD.kode===kode&&S.modal&&S.modal.k==='pqd'){loadDetail()}else{if(RD&&RD.kode===kode)RD=null;/* a closed detail must not feed later dialogs with old data (QA B13) */if(!S.modal)render()}};
 ACT.pqdet=k=>openDetail(k);
 const card=(t,right,body)=>'<section class="rec-sec"><div class="row" style="align-items:center;gap:8px;margin-bottom:10px"><b style="font-size:13.5px">'+esc(t)+'</b><span style="flex:1"></span>'+(right||'')+'</div>'+body+'</section>';
 const kv=rows=>'<div class="rec-kv">'+rows.map(([l,v])=>'<span>'+l+'</span><div>'+(v==null||v===''?'<span class="mut">-</span>':v)+'</div>').join('')+'</div>';
 const yn=v=>v?'Yes':'No';
 const JDL=[['main_desc','Main Description'],['job_desc','Job Description'],['job_req_general','General'],['job_req_core','Core'],['job_req_managerial','Managerial'],['job_req_teknikal','Technical'],['job_req_sertifikasi','Certification']];
 const jdCard=(rows,busy)=>{const R_=(rows||[]).filter(r=>JDL.some(([k])=>r[k]&&String(r[k]).trim()));
  return card('Job Description & Requirements','',busy?'<p class="mut small" style="margin:0">Loading…</p>':!R_.length?'<p class="mut small" style="margin:0">The position has no job description in the position master.</p>':
   '<div class="rec-jd">'+R_.map(r=>JDL.filter(([k])=>r[k]&&String(r[k]).trim()).map(([k,l],i)=>'<h4'+(i?'':' style="margin-top:0"')+'>'+(k.startsWith('job_req')?'Requirement · ':'')+l+'</h4><p>'+esc(String(r[k]).trim())+'</p>').join('')).join('<hr style="border:0;border-top:1px solid var(--line);margin:10px 0">')+'</div>')};
 const HLAB={is_rahasia:'Confidential',is_diiklankan:'Posted to Web Career',aktif:'Active',status:'Status'};
 const hval=(f,v)=>f==='status'?(PST[v]||[v||'-'])[0]:(v==='1'||v==='true'||v===true?'Yes':v==='0'||v==='false'||v===false?'No':(v==null?'-':String(v)));
 const detailBody=()=>{const me=RD;if(!me||me.busy&&!me.d)return '<h2 id="mdt" style="font-size:18px;font-weight:700">'+esc(me?me.kode:'')+'</h2><p class="mut">Loading…</p>';
  if(me.err&&!me.d)return '<h2 id="mdt" style="font-size:18px;font-weight:700">'+esc(me.kode)+'</h2><div class="banner" role="alert">'+esc(me.err)+'</div>';
  const p=me.d,v=p.vacancy,A=p.approvals||{},o=p.od,canRec=canAssign(p)&&recCan(K.rec),cx=p.cancellation||{},rj=p.rejection||{};
  const req=card('Request',p.can_edit_flags&&recCan(K.flags)?B('Edit Flags','pqflags',{sm:1,id:p.kode}):'',kv([
   ['Position',esc((p.posisi||{}).nama||'')],['Department / Unit',esc([nm(p.department),nm(p.unit)].filter(Boolean).join(' / '))],['Work Location',esc(nm(p.lokasi))],
   ['Needed Date',esc(rD(p.tanggal_dibutuhkan))],['Need Category',esc(cat(p.kategori_kebutuhan))],['Headcount',esc(String(p.jumlah_kebutuhan||1))],['Active in ESS',yn(p.aktif)],
   ['Reason',esc(p.alasan_permohonan||'')],['Confidential',yn(p.is_rahasia)],['Posted to Web Career',yn(p.is_diiklankan!==false)]]));
  /* what the manager filled in on the MSS PTK form (api-ess talent_request): portal returns it, the old app had no such form */
  const txt=x=>x==null||x===''?'':Array.isArray(x)?x.map(txt).filter(Boolean).join(', '):typeof x==='object'?(x.nama||x.name||x.label||Object.values(x).filter(y=>y!=null&&y!=='').map(txt).join(' · ')):String(x);
  const pre=x=>{const s=txt(x);return s?'<span style="white-space:pre-wrap">'+esc(s)+'</span>':''};
  const LVL=x=>({tidak_perlu:'not needed',dasar:'basic',menengah:'intermediate',mahir:'advanced'})[x]||x||'-';
  const lang=(p.bahasa||[]).map(b=>esc(txt(b.bahasa||b.nama||b.language))+' · written '+esc(LVL(b.level_tertulis))+', spoken '+esc(LVL(b.level_lisan))).join('<br>');
  const age=[p.usia_min,p.usia_maks].some(x=>x!=null&&x!=='')?esc((p.usia_min??'…')+' – '+(p.usia_maks??'…')+' years'):'';
  const mssRows=[['Kind of Hire',esc(nm(p.tipe_karyawan))],['Duration',p.durasi_bulan?esc(p.durasi_bulan+' months'):''],['Need Reason',esc(cat(txt(p.alasan_kebutuhan)))],
   ['Replacing',p.digantikan?esc([nm(p.digantikan),(p.digantikan||{}).nik].filter(Boolean).join(' · ')):''],['Why Replaced',esc(txt(p.keterangan_penggantian).replace(/^./,c=>c.toUpperCase()))],
   ['Last Working Day',esc(rD(p.tanggal_terakhir_bekerja))],['Budgeted',p.is_dianggarkan==null?'':yn(p.is_dianggarkan)],['Tasks & Responsibilities',pre(p.deskripsi_pekerjaan)],
   ['Must-have Competencies',pre(p.kompetensi_wajib)],['Nice-to-have Competencies',pre(p.kompetensi_tambahan)],['Minimum Education',esc([txt(p.pendidikan_minimum),txt(p.jurusan)].filter(Boolean).join(' · '))],
   ['Minimum Experience',p.pengalaman_minimum_tahun!=null&&p.pengalaman_minimum_tahun!==''?esc(p.pengalaman_minimum_tahun+' years'):''],['Marital Status',esc(txt(p.status_pernikahan))],['Age',age],
   ['Languages',lang],['Industries',pre(p.preferensi_industri)],['Regions',pre(p.preferensi_wilayah)],['Companies / Universities',pre(p.preferensi_perusahaan_universitas)],['Other Information',pre(p.informasi_lain)]];
  const mss=mssRows.some(([,x])=>x&&x!=='No')?card('Requirements','',kv(mssRows.filter(([,x])=>x))):'';
  const vac=v&&v.job_id?card('Job Vacancy','',kv([['Job ID',esc(v.job_id)],['Kind of Hire',esc(nm(p.tipe_karyawan))],['Posting Date',esc(rD(p.tanggal_posting||v.posted_at))],
   ['Active Date',esc(rD(v.tanggal_aktif))],['Inactive Date',esc(rD(v.tanggal_nonaktif))],['Description',v.deskripsi?'<span style="white-space:pre-wrap">'+esc(v.deskripsi)+'</span>':'']])):'';
  const apr=card(auto(p)?'Approval':'Approval ('+(A.approved||0)+' / '+(A.required||0)+')','','<div style="display:flex;flex-direction:column;gap:8px">'+
   (auto(p)?'<div><b class="small" style="color:'+GREEN+'">Auto approved</b> <span class="mut small">· '+esc(rD(p.created_at))+'</span><div class="mut small">No approver in structure: nobody from the Minimum Approver Group up is above this position.</div></div>':'')+(p.approvers||[]).map((a,i)=>{const s=apState(p,i),c=s==='approved'?GREEN:s==='rejected'?RED:s==='waiting'?AMBER:GREY;
    return '<div class="row" style="gap:10px;align-items:center"><span class="rec-dots"><i style="--df:'+DOT[s][0]+';--dc:'+DOT[s][1]+'">'+DOT[s][2]+'</i></span><div style="flex:1;min-width:0"><b style="font-size:13px;font-weight:600">'+esc(nm(a))+'</b> <span class="mut small">'+esc(a.nik||'')+'</span>'+
     '<div class="small" style="color:'+c+'">'+(s==='approved'?'Approved · '+esc(rD(a.approved_at)):s==='rejected'?'Rejected in MSS'+(rj.at?' · '+esc(rD(rj.at)):''):s==='waiting'?'Waiting response':'Not reached')+'</div></div></div>'}).join('')+
   (p.status==='waiting_approval'?'<p class="mut small" style="margin:0">Approved via MSS.</p>':'')+
   (p.verification?(x=>'<div class="small" style="border-top:1px solid var(--line);padding-top:8px">'+(x.status==='verified'?'<span style="color:'+GREEN+'">Verified</span> · '+esc([nm(x.oleh),rD(x.at)].filter(Boolean).join(' · ')):
     x.status==='rejected'?'<span style="color:'+RED+'">Rejected at verification</span> · '+esc([nm(x.oleh),rD(x.at)].filter(Boolean).join(' · ')):
     '<span style="color:'+(x.status==='waiting'?AMBER:'var(--mut)')+'">'+(x.status==='waiting'?'Waiting for verification in MSS':'Verification after the approvals')+'</span> · '+(vfy(p).length?esc(vfy(p).join(' or ')):'no verifier is set for this location'))+
     (x.catatan?'<div class="mut">'+esc(x.catatan)+'</div>':'')+'</div>')(p.verification):'')+
   (o?'<div class="small" style="border-top:1px solid var(--line);padding-top:8px">'+(o.status==='verified'?'<span style="color:'+GREEN+'">Verified by OD</span> · '+esc([nm(o.oleh),rD(o.at)].filter(Boolean).join(' · ')):o.status==='rejected'?'<span style="color:'+RED+'">Rejected by OD</span> · '+esc([nm(o.oleh),rD(o.at)].filter(Boolean).join(' · ')):'<span style="color:'+AMBER+'">Waiting for OD verification</span>')+
    (o.catatan?'<div class="mut">'+esc(o.catatan)+'</div>':'')+'</div>':'')+
   (p.status==='rejected'?'<div class="small" style="color:'+RED+'">Rejected in MSS'+(rj.oleh?' by '+esc(nm(rj.oleh)):'')+(rj.at?' · '+esc(rD(rj.at)):'')+(rj.catatan?'<div class="mut">'+esc(rj.catatan)+'</div>':'')+'</div>':'')+
   (p.status==='cancelled'?'<div class="small" style="color:'+RED+'">Cancelled'+(cx.oleh?' by '+esc(nm(cx.oleh)):'')+' · '+esc(rD(p.canceled_at))+(cx.alasan?'<div class="mut">'+esc(nm(cx.alasan))+(cx.catatan?': '+esc(cx.catatan):'')+'</div>':'')+'</div>':'')+
   (p.status==='closed'?'<div class="small mut">Closed · '+esc(rD(p.closed_at))+'</div>':'')+'</div>');
  const tpl=card('Recruitment Template',p.can_edit_template&&recCan(K.rec)?B('Change Template','pqtpl',{sm:1,id:p.kode}):'',kv([['Applies Now',esc(nm(p.recruitment_process))||'<span class="mut">-</span>'],
   ['Chosen on PTK',p.kode_recruitment_template?esc(p.kode_recruitment_template):'<span class="mut">None (recruiter\'s or default)</span>']]));
  const rec=card('Recruiter','',kv([['Recruiter',hasRec(p)?esc(nm(p.recruiter)):'<span class="mut">Unassigned</span>'],['NIK',esc((p.recruiter||{}).nik||'')],['Assigned On',esc(rD((p.recruiter||{}).assigned_at))],
   ['Assigned By',esc(nm((p.recruiter||{}).assigned_by))]])+
   (p.is_rahasia?'<p class="mut small" style="margin:10px 0 0">Confidential PTK: the vacancy is not advertised on Web Career.</p>':p.is_diiklankan===false?'<p class="mut small" style="margin:10px 0 0">Not advertised: the vacancy is not posted to Web Career.</p>':'')+
   '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'+(canRec?B(hasRec(p)?'Change Recruiter':'Assign Recruiter','pqrec',{sm:1,id:p.kode,p:!hasRec(p)}):'')+
   (canPost(p)&&recCan(K.post)?B('Post Job Vacancy','pqpost',{sm:1,p:1,id:p.kode}):'')+(p.status==='waiting_od'&&recCan(K.od)?B('OD Verify','pqod',{sm:1,p:1,id:p.kode}):'')+
   (canCancel(p)?B('Cancel Request','pqcx',{sm:1,d:1,id:p.kode}):'')+'</div>');
  const hist=card('Change History','',(me.h||[]).length?'<div style="display:flex;flex-direction:column;gap:8px">'+me.h.map(h=>'<div class="small"><b style="font-weight:600">'+esc(HLAB[h.kolom]||h.kolom||'-')+'</b>: '+esc(hval(h.kolom,h.dari))+' → '+esc(hval(h.kolom,h.ke))+
   '<div class="mut">'+esc([nm(h.oleh),rD(h.created_at)].filter(Boolean).join(' · '))+'</div></div>').join('')+'</div>':'<p class="mut small" style="margin:0">No changes yet.</p>');
  return '<div class="row" style="align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(p.kode)+'</h2>'+
   '<p class="mut small" style="margin:2px 0 0">'+esc(((p.posisi||{}).nama||'')+' · requested by '+(nm(p.requester)||'-')+' on '+rD(p.created_at))+'</p></div>'+stB(p.status)+'</div>'+
   (me.err?'<div class="banner" role="alert" style="margin-top:10px">'+esc(me.err)+'</div>':'')+
   '<div class="rec-dcol" style="margin-top:14px"><div>'+req+mss+vac+jdCard(p.uraian_pekerjaan)+'</div><div>'+apr+tpl+rec+hist+'</div></div>'};
 const frame=(w,body,foot)=>'<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 const head=(t,sub)=>'<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(t)+'</h2>'+(sub?'<p class="mut small" style="margin:2px 0 12px">'+esc(sub)+'</p>':'');
 {const _m82=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pqd')return _m82();return frame(900,detailBody(),B('Close','pqdx'))}}
 ACT.pqdx=()=>{RD=null;S.modal=null;render()};
 /* back to where a dialog was opened from */
 const back=b=>{S.modal=b||null;render()};

 /* ---------- OD verification (dialog_od_verification) ---------- */
 let RO=null;
 ACT.pqod=k=>{const p=find(k);if(!p)return;RO={kode:k,p,mode:'verify',note:'',back:S.modal};S.modal={k:'pqod'};render()};
 {const _m82b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pqod'||!RO)return _m82b();const o=RO,rej=o.mode==='reject';
  const opt=(m,t,s)=>'<label class="'+(o.mode===m?'on':'')+'"><input type="radio" name="pq_odm" '+(o.mode===m?'checked':'')+' data-act="pqodm" data-id="'+m+'"><span><b style="display:block;font-size:13px">'+t+'</b><span class="mut small">'+s+'</span></span></label>';
  return frame(560,head('OD Verification',o.kode+' · '+((o.p.posisi||{}).nama||''))+
   '<div class="rec-ch">'+opt('verify','Verify','A recruiter can be assigned once you verify. The requester and the approvers see it in MSS.')+opt('reject','Reject','The PTK ends and its seat is free again. The requester and the approvers see your reason in MSS.')+'</div>'+
   '<label class="lbl" style="display:block;margin-top:6px"><span>'+(rej?'Reason *':'Notes')+'</span><textarea id="pq_odn" rows="3" style="width:100%" data-recinp="pqodn" placeholder="'+(rej?'Why OD rejects this PTK':'Optional, e.g. checked against the manpower plan')+'">'+esc(o.note)+'</textarea></label>'+
   (o.err?'<div class="err" role="alert" style="margin-top:6px">'+esc(o.err)+'</div>':''),
   B('Cancel','pqodx')+B(rej?'Reject PTK':'Verify PTK','pqodgo',{p:!rej,d:rej}))}}
 RECINP.pqodn=el=>{if(RO)RO.note=el.value};
 ACT.pqodm=m=>{if(RO){RO.mode=m;RO.err='';render()}};
 ACT.pqodx=()=>{const b=RO&&RO.back;RO=null;back(b)};
 ACT.pqodgo=()=>{const o=RO;if(!o)return;const n=o.note.trim();
  if(o.mode==='reject'&&n.length<5){o.err='Write the reason (at least 5 characters).';render();return}
  srvWork(o.mode==='reject'?'Rejecting…':'Verifying…',async()=>{try{await rpApi('POST','talent-requests/'+enc(o.kode)+'/'+(o.mode==='reject'?'od-reject':'od-verify'),{catatan:n||null});
   RO=null;toast(o.mode==='reject'?'PTK rejected by OD.':'PTK verified.');S.modal=o.back&&o.back.k==='pqd'?o.back:null;changed(o.kode)}catch(e){o.err=e.message;render()}})};

 /* ---------- recruiter (assign / change), with the question of the old app ---------- */
 ACT.pqrec=k=>{const p=find(k);if(!p)return;const old=hasRec(p)?nm(p.recruiter):'';
  recPick({t:old?'Change Recruiter':'Assign Recruiter',search:async q=>((await rpApi('GET','talent-requests/recruiters?limit=50&search='+enc(q))).data||[]).map(r=>[String(r.nik),(r.nama||'')+' ('+r.nik+')']),
   done:(nik,label)=>{if(hasRec(p)&&p.recruiter.nik===nik)return;const who=label.replace(/ \([^)]*\)$/,'');
    recAsk({t:old?'Change Recruiter':'Assign Recruiter',msg:old?'Change the recruiter of '+esc(p.kode)+' from <b>'+esc(old)+'</b> to <b>'+esc(who)+'</b>?':'Assign <b>'+esc(who)+'</b> as recruiter for '+esc(p.kode)+'?',ok:old?'Change':'Assign',
     go:()=>srvWork('Saving…',async()=>{try{await rpApi('PUT','talent-requests/'+enc(p.kode)+'/recruiter',{nik_recruiter:nik});toast(old?'Recruiter changed.':'Recruiter assigned.');changed(p.kode)}catch(e){toast(e.message,'err')}})})}})};

 /* ---------- recruitment template of the PTK ---------- */
 ACT.pqtpl=k=>{const p=find(k);if(!p)return;let list=null;
  recPick({t:'Recruitment Template',search:async q=>{if(!list)list=[['',"None (recruiter's or default)"]].concat(((await rpApi('GET','recruitment-templates?per_page=100')).data||[]).filter(t=>t.aktif&&t.kode).map(t=>[t.kode,t.nama+(t.is_default?' (default)':'')]));
    q=q.toLowerCase();return list.filter(x=>!q||x[1].toLowerCase().includes(q))},
   done:(v,label)=>{if((p.kode_recruitment_template||'')===v)return;
    recAsk({t:'Recruitment Template',msg:'Set the recruitment template of '+esc(p.kode)+' to <b>'+esc(label)+'</b>?',ok:'Set',
     go:()=>srvWork('Saving…',async()=>{try{await rpApi('PUT','talent-requests/'+enc(p.kode)+'/template',{kode_recruitment_template:v||null});toast('Recruitment template set.');changed(p.kode)}catch(e){toast(e.message,'err')}})})}})};

 /* ---------- flags (dialog_form_ptk_flags) ---------- */
 let RF=null;
 ACT.pqflags=k=>{const p=find(k);if(!p)return;RF={kode:k,rah:!!p.is_rahasia,ikl:p.is_diiklankan!==false,o:[!!p.is_rahasia,p.is_diiklankan!==false],back:S.modal};S.modal={k:'pqfl'};render()};
 {const _m82c=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pqfl'||!RF)return _m82c();const f=RF;
  const cb=(k,l,h)=>'<label class="row" style="gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line)"><input type="checkbox" '+(f[k]?'checked':'')+' data-act="pqflt" data-id="'+k+'" style="margin-top:3px"><span><b style="font-size:13px;display:block">'+l+'</b><span class="mut small">'+h+'</span></span></label>';
  return frame(520,head('Edit PTK Flags · '+f.kode,'Fix a flag picked by mistake in ESS')+cb('rah','Confidential','A confidential PTK is never advertised; candidates come from the candidate pool.')+cb('ikl','Posted to Web Career','The vacancy is shown on Web Career once posted.'),
   B('Cancel','pqflx')+B('Save Changes','pqflgo',{p:1}))}}
 ACT.pqflt=k=>{if(RF){RF[k]=!RF[k];render()}};
 ACT.pqflx=()=>{const b=RF&&RF.back;RF=null;back(b)};
 ACT.pqflgo=()=>{const f=RF;if(!f)return;const ch=[];if(f.rah!==f.o[0])ch.push('Confidential: '+yn(f.o[0])+' → '+yn(f.rah));if(f.ikl!==f.o[1])ch.push('Posted to Web Career: '+yn(f.o[1])+' → '+yn(f.ikl));
  if(!ch.length){toast('Nothing changed.');return}
  recAsk({t:'Edit PTK Flags',msg:'Save these changes of '+esc(f.kode)+'?<br>'+ch.map(esc).join('<br>'),ok:'Save',
   go:()=>srvWork('Saving…',async()=>{try{await rpApi('PATCH','talent-requests/'+enc(f.kode)+'/flags',{is_rahasia:f.rah,is_diiklankan:f.ikl});RF=null;toast('PTK flags saved.');S.modal=f.back&&f.back.k==='pqd'?f.back:null;changed(f.kode)}catch(e){toast(e.message,'err')}})})};

 /* ---------- cancel (the cancel reason dialog) ---------- */
 let RC=null;
 ACT.pqcx=k=>{const p=find(k);if(!p)return;RC={kode:k,rs:null,al:'',note:'',back:S.modal};S.modal={k:'pqcx'};render();
  rpApi('GET','alasan/dropdown?kategori=umum').then(j=>{if(RC&&RC.kode===k){RC.rs=j.data||[];render()}},e=>{if(RC){RC.rs=[];RC.err=e.message;render()}})};
 {const _m82d=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pqcx'||!RC)return _m82d();const c=RC,r=(c.rs||[]).find(x=>x.kode===c.al),need=!!(r&&r.wajib_catatan);
  return frame(520,head('Cancel Employee Request',c.kode+' · every candidate must be finished first, and this cannot be undone')+
   '<label class="lbl" style="display:block"><span>Reason *</span><select id="pq_cxr" data-chg="pqcxr" style="width:100%"'+(c.rs?'':' disabled')+'><option value="">'+(c.rs?'Choose a reason':'Loading…')+'</option>'+(c.rs||[]).map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===c.al?' selected':'')+'>'+esc(x.nama)+'</option>').join('')+'</select></label>'+
   '<label class="lbl" style="display:block;margin-top:10px"><span>Notes'+(need?' *':'')+'</span><textarea id="pq_cxn" rows="3" style="width:100%" data-recinp="pqcxn">'+esc(c.note)+'</textarea></label>'+
   (c.err?'<div class="err" role="alert" style="margin-top:6px">'+esc(c.err)+'</div>':''),B('Close','pqcxx')+B('Cancel Request','pqcxgo',{d:1}))}}
 CHG.pqcxr=el=>{if(RC){RC.al=el.value;RC.err=''}};
 RECINP.pqcxn=el=>{if(RC)RC.note=el.value};
 ACT.pqcxx=()=>{const b=RC&&RC.back;RC=null;back(b)};
 ACT.pqcxgo=()=>{const c=RC;if(!c)return;const r=(c.rs||[]).find(x=>x.kode===c.al);
  if(!r){c.err='Choose the reason.';render();return}if(r.wajib_catatan&&!c.note.trim()){c.err='This reason needs a note.';render();return}
  srvWork('Cancelling…',async()=>{try{await rpApi('POST','talent-requests/'+enc(c.kode)+'/cancel',{kode_alasan:c.al,catatan:c.note.trim()||null});RC=null;toast('Employee request cancelled.');
   S.modal=c.back&&c.back.k==='pqd'?c.back:null;changed(c.kode)}catch(e){c.err=e.message;render()}})};

 /* ---------- other screens ---------- */
 window.recOpenProcess=k=>{const P=xp(PROC);P.ptk=k;P.st='';RD=null;S.modal=null;go(PROC)};
 window.recOpenApplicants=(k,pool)=>{const P=xp(CDB);P.tab=pool?'talent_pool':'applicants';P.ptk=pool?'':k;P.sort=pool?'':'not_reviewed';P.pg=1;P.st='';S.modal=null;go(CDB)};
 ACT.pqproc=k=>window.recOpenProcess(k);
 /* the full PTK dialog, also from Recruitment Process (PTK Detail · View PTK) */
 window.recPtkDetail=k=>openDetail(k);

 /* ---------- post / edit a job vacancy (dialog_form_job_vacancy) ---------- */
 let RV=null;
 const vacOpen=(mode,p)=>{const t=new Date(t0().getTime()+30*864e5),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  RV={mode,p,kode:mode==='edit'?p.kode_talent_request:p.kode,inactive:mode==='edit'?String(p.tanggal_nonaktif||'').slice(0,10):iso(t),desc:mode==='edit'?(p.deskripsi||''):'',jd:p.uraian_pekerjaan||null,back:S.modal};
  S.modal={k:'pqvac'};render();
  if(!RV.jd){const me=RV;rpApi('GET','talent-requests/'+enc(me.kode)).then(j=>{if(RV===me){me.jd=(j.data||{}).uraian_pekerjaan||[];render()}},()=>{if(RV===me){me.jd=[];render()}})}};
 const masterText=rows=>{const b=(rows||[]).map(r=>[r.main_desc,r.job_desc].filter(x=>x&&String(x).trim()).map(x=>String(x).trim()).join('\n')).filter(Boolean);return b.length?b.join('\n\n'):null};
 ACT.pqpost=k=>{const p=find(k);if(p)vacOpen('post',p)};
 {const _m82e=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pqvac'||!RV)return _m82e();const v=RV,ed=v.mode==='edit',p=v.p,mt=masterText(v.jd);
  const grid=items=>'<div class="rec-facts" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">'+items.map(([l,x])=>fact(l,esc(x||''))).join('')+'</div>';
  const co=p.perusahaan&&p.perusahaan.nama?[nm(p.perusahaan),nm(p.group_company),nm(p.business_unit)].filter(Boolean).join(' · '):'Chosen at the offering';
  const data=ed?grid([['Job ID',p.job_id],['No PTK',p.kode_talent_request],['Job Position Name',nm(p.posisi)],['Company',co],['Department',nm(p.department)],
    ['Location',[nm((p.lokasi||{}).grup),nm(p.lokasi)].filter(Boolean).join(' · ')],['Kind of Hire',nm(p.tipe_karyawan)],['Recruiter',nm(p.recruiter)],['Needed By',rD(p.tanggal_dibutuhkan)],
    ['Active Since',rD(p.tanggal_aktif)],['Status',vStatus(p)]]):
   grid([['Job ID','Auto generated'],['Job Position Name',nm(p.posisi)],['Department',nm(p.department)],['Office Location',nm(p.lokasi)],['Company',co],
    ['Kind of Hire',nm(p.tipe_karyawan)||'Not set on the PTK'],['Recruiter',nm(p.recruiter)],['Active Date','Posting date (today)'],['Inactive Date','Posting date + 30 days']]);
  return frame(780,head(ed?'Edit Job Vacancy · '+p.job_id:'Post Job Vacancy',ed?'Update the inactive date and description':'Create a job posting from an approved employee request')+
   (ed?'':note('Everything comes from the PTK, and the vacancy is active from today for 30 days (change it later with Edit). Edit the job description below if needed, or post it as it is.',BLUE))+
   (ed?'<label class="lbl" style="display:block;max-width:260px"><span>Inactive Date *</span><input id="pq_vin" type="date" value="'+esc(v.inactive)+'" data-recinp="pqvin" style="width:100%"></label>':'')+
   '<label class="lbl" style="display:block;margin-top:10px"><span>Job Description</span><textarea id="pq_vds" rows="5" style="width:100%" data-recinp="pqvds">'+esc(v.desc)+'</textarea></label>'+
   '<div class="row" style="align-items:center;gap:8px;margin-top:4px"><span class="mut small" style="flex:1">'+(ed?'An empty description clears it; the position master is only copied when posting.':'Leave it empty to start from the position master (main and job description) plus the tasks written on the PTK.')+'</span>'+
   (mt?B('Use master text','pqvmt',{sm:1}):'')+'</div>'+(v.err?'<div class="err" role="alert" style="margin-top:6px">'+esc(v.err)+'</div>':'')+
   '<b style="display:block;margin-top:18px;font-size:13.5px">Job posting data</b>'+data+jdCard(v.jd,!v.jd),
   B('Cancel','pqvx')+B(ed?'Save Changes':'Post Job Vacancy','pqvgo',{p:1}))}}
 RECINP.pqvin=el=>{if(RV)RV.inactive=el.value};
 RECINP.pqvds=el=>{if(RV)RV.desc=el.value};
 ACT.pqvmt=()=>{if(!RV)return;const t=masterText(RV.jd);if(t){RV.desc=t;const a=document.getElementById('pq_vds');if(a)a.value=t}};
 ACT.pqvx=()=>{const b=RV&&RV.back;RV=null;back(b)};
 ACT.pqvgo=()=>{const v=RV;if(!v)return;const ed=v.mode==='edit',d=v.desc.trim();
  if(ed){const x=day(v.inactive);if(!x){v.err='Inactive date is required';render();return}if(x<t0()){v.err='Inactive date cannot be in the past';render();return}}
  srvWork(ed?'Saving…':'Posting…',async()=>{try{await rpApi(ed?'PUT':'POST','talent-requests/'+enc(v.kode)+'/vacancy',ed?{tanggal_nonaktif:v.inactive,deskripsi:d||null}:{deskripsi:d||null});
   RV=null;toast(ed?'Job vacancy saved.':'Job vacancy posted.');S.modal=v.back&&v.back.k==='pqd'?v.back:null;changed(v.kode)}catch(e){v.err=e.message;render()}})};

 /* ---------- Job Vacancy (screen_job_vacancy) ---------- */
 const vLeft=v=>until(v.tanggal_nonaktif);
 const vOpen=v=>v.aktif!==false&&(vLeft(v)==null||vLeft(v)>=0);
 const seatsOf=v=>v.jumlah_kebutuhan||1;
 const openSeats=v=>Math.max(0,seatsOf(v)-((v.counts||{}).hired||0));
 function vStatus(v){if(v.status&&v.status!=='posted')return 'PTK cancelled';const s=day(v.tanggal_aktif);if(s&&s>t0())return 'Scheduled';const l=vLeft(v);
  if(v.aktif===false||l==null||l<0)return 'Closed';return l===0?'Open · last day':'Open · '+plural(l,'day')+' left'}
 const VT=[['open','Open'],['closing','Closing in 7 days'],['nadv','Not advertised'],['closed','Closed']];
 const vUrl=(P,aktif,per)=>'vacancy?page='+(P.pg||1)+'&per_page='+per+'&aktif='+aktif+(P.q?'&text='+enc(P.q):'');
 const vLoad=async P=>{const tab=P.tab||'open';
  if(tab==='nadv'){if(!canMenu(R)){P.rows=[];return}const [a,b]=await Promise.all(['approved','posted'].map(s=>rpApi('GET','talent-requests?page=1&per_page=100&status='+s+(P.q?'&text='+enc(P.q):''))));
   P.rows=(a.data||[]).concat(b.data||[]).filter(p=>!advertisable(p));P.cnt.nadv=P.rows.length;P.meta=null;if(!P.sum){const j=await rpApi('GET','vacancy?page=1&per_page=1&aktif=1');P.sum=j.summary||{}}}
  else{const j=await rpApi('GET',vUrl(P,tab==='closed'?0:1,tab==='closing'?100:12));P.sum=j.summary||P.sum||{};let rows=j.data||[];
   if(tab==='closing')rows=rows.filter(v=>(vLeft(v)==null?99:vLeft(v))<=7);P.rows=rows;P.meta=tab==='closing'?null:j.meta;if(tab==='closed')P.cnt.closed=(j.meta||{}).total||rows.length}
  /* the counts of Closed and Not advertised, once when the page opens */
  if(!P.cntDone){P.cntDone=1;try{if(P.cnt.closed==null){const c=await rpApi('GET','vacancy?page=1&per_page=1&aktif=0');P.cnt.closed=(c.meta||{}).total||0}
   if(P.cnt.nadv==null&&canMenu(R)){const [a,b]=await Promise.all(['approved','posted'].map(s=>rpApi('GET','talent-requests?page=1&per_page=100&status='+s)));P.cnt.nadv=(a.data||[]).concat(b.data||[]).filter(p=>!advertisable(p)).length}}catch(e){}}};
 const vReload=()=>{const P=xp(V);P.st='';if(S.v===V&&!S.modal)render()};
 RPX[V]=r=>{const P=xp(r);P.cnt=P.cnt||{};P.tab=P.tab||'open';
  if(!xLoad(r,vLoad))return xWait(r,'Job Vacancy','Vacancies posted from approved PTKs, and how many people applied');
  const s=P.sum||{},o=s.open||{},nr=s.not_reviewed||{},cs=s.closing_soon||{},na=s.no_applicants||{},old=na.oldest;
  const kpi=(l,v,n,c)=>'<div class="card kpi" style="--kc:'+c+'"><span class="mut small">'+l+'</span><b>'+esc(String(v||0))+'</b><span class="mut small">'+esc(n)+'</span></div>';
  const kpis='<div class="rec-kpis">'+kpi('Open vacancies',o.count,plural(o.seats||0,'seat')+' to fill',BLUE)+kpi('Applicants (open vacancies)',s.applicants,'across '+plural(o.count||0,'vacancy').replace('vacancys','vacancies'),'#4f46e5')+
   kpi('Not reviewed yet',nr.count,nr.count&&nr.oldest_days!=null?'oldest applied '+plural(nr.oldest_days,'day')+' ago':'all read',AMBER)+
   kpi('Closing in 7 days',cs.count,cs.with_open_seats?cs.with_open_seats+' still have open seats':'no open seat left behind',AMBER)+
   kpi('No applicants yet',na.count,old?(old.posisi||'')+' · open '+plural(old.days||0,'day'):'every vacancy has applicants',RED)+'</div>';
  const cnt={open:o.count,closing:cs.count,nadv:P.cnt.nadv,closed:P.cnt.closed};
  const tabs=recTabs(P.tab,VT.filter(([k])=>k!=='nadv'||canMenu(R)).map(([k,l])=>[k,l,cnt[k]==null?null:cnt[k]]),'jvtab');
  const bar='<div class="row" style="gap:8px;margin-bottom:12px;align-items:center"><input id="jv_q" type="search" placeholder="Search position, job ID or PTK" value="'+esc(P.q||'')+'" data-recinp="jvq" aria-label="Search position, job ID or PTK" style="min-width:300px"><span style="flex:1"></span>'+
   (recCan(K.vexp)?B('Portal template','jvexp',{sm:1,i:'download'}):'')+B('Refresh','jvref',{sm:1,i:'refresh'})+'</div>';
  const rows=P.rows||[],nadv=P.tab==='nadv';
  const grid=rows.length?'<div class="rec-vgrid">'+rows.map(nadv?naCard:vCard).join('')+'</div>':'<div class="card empty">'+(nadv?'Every approved PTK is advertised.':P.q?'No vacancy matches the search.':P.tab==='closed'?'No closed vacancy.':P.tab==='closing'?'No vacancy closes in the next 7 days.':'No open vacancy.')+'</div>';
  const M=P.meta,pages=M?Math.max(1,M.last_page||1):1,pg=M?M.current_page||1:1;
  const pager=pages>1?'<div class="row" style="justify-content:flex-end;align-items:center;gap:8px;margin-top:10px"><span class="mut small">Page '+pg+' of '+pages+'</span>'+B('Previous','jvpg',{sm:1,id:pg-1,dis:pg<=1})+B('Next','jvpg',{sm:1,id:pg+1,dis:pg>=pages})+'</div>':'';
  if(P.fq){P.fq=0;setTimeout(()=>{const q=document.getElementById('jv_q');if(q){q.focus();const n=q.value.length;try{q.setSelectionRange(n,n)}catch(e){}}},0)}
  return ph('Job Vacancy','Vacancies posted from approved PTKs, and how many people applied')+kpis+tabs+bar+grid+pager+
   (nadv?'':'<p class="mut small" style="margin:12px 0 0">Review opens Candidate Database, Applicants tab, filtered on the vacancy (not reviewed first). Edit changes the end date and the description.</p>')};
 const fun=cells=>'<div class="rec-fun" style="grid-template-columns:repeat('+cells.length+',1fr)">'+cells.map(([v,l])=>'<div><b>'+v+'</b><span>'+l+'</span></div>').join('')+'</div>';
 function vCard(v){const c=v.counts||{},l=vLeft(v),op=vOpen(v),seats=seatsOf(v),os=openSeats(v),sla=v.sla;
  const tag=!op?badge('Closed',MUTED):(c.not_reviewed||0)>0?badge(c.not_reviewed+' to review',AMBER):!(c.applicants||0)?badge('No applicants',RED):l!=null&&l<=7?badge('Closing soon',AMBER):os===0?badge('Seats covered',GREEN):badge('Open',GREEN);
  const a=day(v.tanggal_aktif),b=day(v.tanggal_nonaktif),fr=a&&b&&b>a?Math.min(1,Math.max(0,(t0()-a)/(b-a))):(op?0:1);
  const left=!op?'closed':l===0?'last day':l==null?'':plural(l,'day')+' left';
  const opened=a?Math.round((t0()-a)/864e5):0;
  const hint=op&&l!=null&&l<=3&&os>0?note('Closes '+(l===0?'today':'in '+plural(l,'day'))+' with '+plural(os,'seat')+' open: extend the period or rely on the '+(c.in_process||0)+' in process.',AMBER):
   sla&&sla.status==='overdue'?note('Over SLA by '+plural(-sla.remaining,'working day')+' and no Offering passed yet.',RED):
   op&&!(c.applicants||0)&&opened>=5?note('No one applied in '+plural(opened,'day')+'. Share the vacancy or use the candidate pool.',AMBER):
   op&&os>0&&(c.in_process||0)>=os?note('Enough candidates in process for the open seats.',GREEN):'';
  return '<section class="card rec-vc"><div class="row" style="align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b style="font-size:14.5px">'+esc(nm(v.posisi))+'</b>'+
   '<div class="mut small">'+esc([nm(v.lokasi),v.perusahaan&&v.perusahaan.nama?nm(v.perusahaan):'Company chosen at the offering'].filter(Boolean).join(' · '))+'</div>'+
   '<div class="mut small">'+esc([v.job_id,v.kode_talent_request,nm(v.tipe_karyawan)].filter(Boolean).join(' · '))+'</div></div>'+tag+'</div>'+
   fun([[c.applicants||0,'applied'+((c.not_reviewed||0)?' · '+c.not_reviewed+' not reviewed':'')],[c.shortlisted||0,'prescreen'],[c.in_process||0,'in process'],[(c.hired||0)+'<span class="mut" style="font-size:12px;font-weight:400"> of '+seats+'</span>','hired']])+
   '<div><div class="row small" style="margin-bottom:4px"><span class="mut">Open '+esc(rDs(v.tanggal_aktif))+' – '+esc(rDs(v.tanggal_nonaktif))+'</span><span style="flex:1"></span><span style="color:'+(!op?'var(--mut)':l!=null&&l<=7?AMBER:'var(--mut)')+'">'+esc(left)+'</span></div>'+
   '<div class="rec-meter"><i style="width:'+(fr*100)+'%;background:'+(!op?GREY:l!=null&&l<=7?AMBER:BLUE)+'"></i></div></div>'+hint+
   '<div class="row" style="gap:8px;flex-wrap:wrap">'+((c.not_reviewed||0)>0?B('Review '+plural(c.not_reviewed,'applicant'),'jvapp',{sm:1,p:1,id:v.kode_talent_request}):B('Open applicants','jvapp',{sm:1,id:v.kode_talent_request}))+
   (v.job_id?B('Copy job ID','jvcopy',{sm:1,id:v.job_id}):'')+(recCan(K.vedit)&&v.status==='posted'?B('Edit','jvedit',{sm:1,id:v.kode_talent_request}):'')+'</div></section>'}
 function naCard(p){const c=p.counts||{};
  return '<section class="card rec-vc"><div class="row" style="align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b style="font-size:14.5px">'+esc(nm(p.posisi))+'</b>'+
   '<div class="mut small">'+esc([nm(p.lokasi),nm(p.perusahaan)].filter(Boolean).join(' · '))+'</div><div class="mut small">'+esc([p.kode,nm(p.tipe_karyawan)].filter(Boolean).join(' · '))+'</div></div>'+
   (p.is_rahasia?badge('Confidential','#7c3aed'):badge('Not advertised',MUTED))+'</div>'+
   fun([[c.in_process||0,'in process'],[(c.hired||0)+'<span class="mut" style="font-size:12px;font-weight:400"> of '+(p.jumlah_kebutuhan||1)+'</span>','hired'],[c.failed||0,'failed']])+
   '<p class="mut small" style="margin:0">'+(p.is_rahasia?'Confidential PTK: it is never advertised. Candidates come from the candidate pool.':'Not advertised on Web Career: candidates come from the candidate pool.')+'</p>'+
   '<div class="row" style="gap:8px;flex-wrap:wrap">'+B('Candidate pool','jvpool',{sm:1,id:p.kode})+B('Open process','pqproc',{sm:1,id:p.kode})+'</div></section>'}
 ACT.jvtab=k=>{const P=xp(V);P.tab=k;P.pg=1;vReload()};
 ACT.jvpg=n=>{const P=xp(V);P.pg=Math.max(1,+n||1);vReload()};
 ACT.jvref=()=>{const P=xp(V);P.cntDone=0;P.cnt={};vReload()};
 RECINP.jvq=el=>{clearTimeout(RECINP._jv);RECINP._jv=setTimeout(()=>{const P=xp(V);P.q=el.value.trim();P.pg=1;P.fq=1;vReload()},400)};
 ACT.jvapp=k=>window.recOpenApplicants(k);
 ACT.jvpool=k=>window.recOpenApplicants(k,1);
 ACT.jvcopy=id=>{const ok=()=>toast('Job ID '+id+' copied.');if(navigator.clipboard)navigator.clipboard.writeText(id).then(ok,()=>toast('Copy is not allowed here.','err'));else toast('Copy is not allowed here.','err')};
 ACT.jvedit=k=>{const v=(xp(V).rows||[]).find(x=>x.kode_talent_request===k);if(v)vacOpen('edit',v)};
 /* the upload template of the external job portal: every open vacancy (rekap "Upload Job Vacancies") */
 ACT.jvexp=()=>srvWork('Preparing the Excel file…',async()=>{let pg=1,all=[];for(;;){const j=await rpApi('GET','vacancy?page='+pg+'&per_page=100&aktif=1');all=all.concat(j.data||[]);if(!j.meta||pg>=(j.meta.last_page||1))break;pg++}
   if(!all.length){toast('There is no open vacancy to export.','err');return null}
   const H=['Job ID','Job Position Name','Company Name','Group Company Name','Business Unit Name','Department Name','Location Group Name','Office Location','Active Date','Inactive Date','Job Description'];
   saveXlsx('upload_job_vacancies',xlsxBuild([{name:'Job Vacancies',rows:[H].concat(all.map(v=>[v.job_id||'',nm(v.posisi),nm(v.perusahaan),nm(v.group_company),nm(v.business_unit),nm(v.department),nm((v.lokasi||{}).grup),nm(v.lokasi),
    String(v.tanggal_aktif||'').slice(0,10),String(v.tanggal_nonaktif||'').slice(0,10),v.deskripsi||'']))}]));return null}).catch(e=>toast(e.message,'err'));
}

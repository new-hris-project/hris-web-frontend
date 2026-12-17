/* ===== Recruitment Process: the list, made like the old recruitment app (the user, 09-12-2026) =====
   lib/modules/recruitment/recruitment_process/screen (list): KPI cards, "My PTKs" on the left, the steps of the chosen PTK and its
   candidates on the right, PTK Detail panel, Manual Input. The step page of a candidate is in 87 (window.recOpenCandidate).
   Spec: hris remake/recruitment-parity/specs/spec-process-A-core.md §2 and §8. */
const RPROC={R:'/recruitment_process'};
/* Payroll (C&B team) opens Recruitment Process with the C&B Proposal right only, like the old app's _sharedFeatureByRoute
   (recruitment_process ← recruitment_cnb_proposal): the list then shows only the candidates at Offering/Onboarding (cnbOnly). */
{const _cm86=canMenu;canMenu=function(r){if(r==='/recruitment_process'&&SRV.me){const M=SRV.me.menus;if(M&&M['/recruitment_cnb_proposal'])return true}return _cm86.apply(this,arguments)}}
{const R=RPROC.R,enc=encodeURIComponent;RECTODO.delete(R);
 {const st=document.createElement('style');st.textContent=
  '.rp-kpi{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-bottom:14px}.rp-kpi button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}'+
  '.rp-kpi button.on{border:2px solid #1D4ED8;padding:11px 13px}.rp-kpi .l{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--mut)}.rp-kpi .l i{width:8px;height:8px;border-radius:50%}.rp-kpi .v{font-size:24px;font-weight:700;margin:4px 0 2px}.rp-kpi .n{font-size:11.5px;color:var(--mut)}'+
  '.rp-wrap{display:grid;grid-template-columns:340px minmax(0,1fr);gap:14px;align-items:start}@media(max-width:1050px){.rp-wrap{grid-template-columns:minmax(0,1fr)}}'+
  '.rp-pl{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--card,#fff)}.rp-pi{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:8px}'+
  '.rp-pi:hover{border-color:#bfdbfe}.rp-pi.on{background:#EFF6FF;border-color:#93C5FD}.rp-pi b{font-size:13px}.rp-pi .s{font-size:11.5px;color:var(--mut)}.rp-mini{display:flex;gap:10px;font-size:11px;color:var(--mut);margin-top:4px}'+
  '.rp-bar{height:5px;border-radius:9px;background:#e2e8f0;overflow:hidden;margin-top:6px}.rp-bar i{display:block;height:100%}'+
  '.rp-pills{display:flex;gap:6px;flex-wrap:wrap}.rp-pills button{all:unset;cursor:pointer;padding:4px 10px;border-radius:99px;border:1px solid var(--line);font-size:12px}.rp-pills button.on{background:#1D4ED8;border-color:#1D4ED8;color:#fff}'+
  '.rp-card{border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--card,#fff);margin-bottom:12px}.rp-ch{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.rp-ch b{font-size:14px}'+
  /* step cards: rounded cards of one height joined by a small chevron; clip-path arrows cut the border and the selected ring (12-12-2026) */
  '.rp-steps{display:flex;align-items:stretch;gap:16px;overflow-x:auto;padding:3px 3px 6px}.rp-st{all:unset;box-sizing:border-box;cursor:pointer;position:relative;flex:1 1 0;min-width:120px;max-width:200px;min-height:98px;padding:10px 12px;background:#fff;border:1px solid var(--line);border-radius:10px;display:flex;flex-direction:column;gap:2px;transition:border-color .15s,background .15s}'+
  '.rp-st:not(:last-child)::after{content:"";position:absolute;right:-12px;top:50%;width:7px;height:7px;border-top:2px solid #94a3b8;border-right:2px solid #94a3b8;transform:translateY(-50%) rotate(45deg)}'+
  '.rp-st:hover{border-color:#93C5FD}.rp-st:focus-visible{outline:2px solid #2563EB;outline-offset:2px}.rp-st.wait{background:#FFFBEB;border-color:#FCD34D}.rp-st.on{background:#EFF6FF;border-color:#2563EB;box-shadow:0 0 0 1px #2563EB}'+
  '.rp-st .h{display:flex;gap:6px;align-items:center;font-size:11.5px;font-weight:600;white-space:nowrap;min-width:0}.rp-st .h .t{overflow:hidden;text-overflow:ellipsis}.rp-st .h i{font-style:normal;flex:none;width:16px;height:16px;border-radius:50%;display:grid;place-items:center;font-size:10px;background:#cbd5e1;color:#fff}.rp-st .h i.b{background:#2563EB}'+
  '.rp-st .v{font-size:20px;font-weight:700}.rp-st .v small{font-size:10.5px;font-weight:400;color:var(--mut)}.rp-st .r{font-size:10.5px;color:var(--mut)}.rp-st .w{font-size:10.5px;color:#B45309;margin-top:auto}'+
  '.rp-row{display:grid;grid-template-columns:minmax(0,17fr) minmax(0,11fr) minmax(0,16fr) minmax(0,15fr) auto;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line);font-size:12.5px}.rp-row>div{min-width:0;overflow-wrap:anywhere}.rp-cands{container-type:inline-size}@container (max-width:660px){.rp-cands .rp-row .rp-av{display:none}}.rp-row.h{font-size:10.5px;letter-spacing:.04em;color:var(--mut);font-weight:600;text-transform:uppercase}'+
  '.rp-av{flex:none;width:30px;height:30px;border-radius:50%;background:#EEF2FF;color:#4338CA;font-weight:700;font-size:11px;display:grid;place-items:center}.rp-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}'+
  '.rp-tag{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600}.rp-ck{display:flex;gap:6px;align-items:center;font-size:11.5px}.rp-ck i{font-style:normal;width:14px;height:14px;border-radius:50%;border:1.5px solid #cbd5e1;display:grid;place-items:center;font-size:9px}.rp-ck i.d{background:#16A34A;border-color:#16A34A;color:#fff}'+
  '.rp-fact{display:grid;grid-template-columns:130px 1fr;gap:6px 10px;font-size:12.5px;margin:12px 0}.rp-fact span{color:var(--mut)}.rpc-box{border-radius:10px;padding:10px 12px;margin-top:10px;font-size:12px}'+
  '.rp-stack{display:flex;height:8px;border-radius:9px;overflow:hidden;background:#e2e8f0;margin:8px 0}.rp-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--mut)}.rp-leg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}';
  document.head.appendChild(st)}

 /* ---------- labels and rules of the old app ---------- */
 const SL=c=>recStepLabel(c),ORDER=REC_STEPS.map(s=>s[0]);
 const PROG={not_started:['Not Started','#64748B'],in_progress:['In Progress','#2563EB'],passed:['Passed','#16A34A'],failed:['Failed','#DC2626']};
 const RST={in_process:['In Process','#2563EB'],failed:['Failed','#DC2626'],withdrawn:['Withdrawn','#B45309'],completed:['Completed','#16A34A']};
 const CST={reviewed_by_hr:['Reviewed by HR','#64748B'],waiting_user_review:['Waiting User Review','#B45309'],confirmed_by_user:['Confirmed by User','#16A34A'],released:['Released','#DC2626']};
 const PTKS={waiting_approval:['Waiting Approval','#B45309'],waiting_verification:['Waiting Verification','#0E7490'],waiting_od:['Waiting OD','#4F46E5'],rejected:['Rejected','#DC2626'],rejected_verification:['Rejected at Verification','#DC2626'],rejected_od:['Rejected by OD','#DC2626'],approved:['Approved','#2563EB'],
  posted:['Posted','#16A34A'],cancelled:['Cancelled','#DC2626'],closed:['Closed','#64748B']};
 const SLAS={on_track:'On track',at_risk:'At risk',overdue:'Over SLA',offer_passed:'Offer passed',offer_passed_late:'Offer passed late'};
 const SRC={career_portal:'Career Portal',manual_input:'Manual Input',candidate_pool:'Candidate Pool'};
 const tag=(t,c,ic_)=>'<span class="rp-tag" style="color:'+c+';background:'+c+'14">'+(ic_||'')+esc(t)+'</span>';
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const dt=v=>{if(!v)return null;let s=String(v);if(/^\d{4}-\d{2}-\d{2} \d/.test(s))s=s.replace(' ','T');else if(/^\d{4}-\d{2}-\d{2}$/.test(s))s+='T00:00:00';const d=new Date(s);return isNaN(d)?null:d};
 const p2=n=>String(n).padStart(2,'0');
 const rD=(v,t)=>{if(v==null||v==='')return '-';const d=dt(v);if(!d)return String(v);return p2(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()+(t?', '+p2(d.getHours())+':'+p2(d.getMinutes()):'')};
 const full=x=>[x&&x.nama_depan,x&&x.nama_belakang].filter(Boolean).join(' ').trim();
 const ini=n=>(String(n||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase())||'?';
 const days=v=>{const d=dt(v);return d?Math.max(0,Math.floor((Date.now()-d)/864e5)):null};
 const myNik=()=>String((SRV.me||{}).employee_no||'');
 const cur=c=>c.status_rekrutmen==='in_process'?window.recCurrentSteps(c.steps||c.steps_progress):[];
 const recNik=c=>{const r=(c.lowongan||{}).recruiter||{};return String(r.kode||r.nik||'')};
 const onMe=(c,w)=>{if(!w)return false;const s=w.tahapan;switch(w.who){case 'me':return recNik(c)===myNik();
  case 'payroll':return s==='onboarding'?recCan('recruitment_process.post_onboarding')||recCan('recruitment_process.cancel_onboarding'):recCan('recruitment_cnb_proposal.create');
  case 'manager':return s==='screening'?recCan('recruitment_process.approve_screening'):s==='psychotest'?recCan('recruitment_process.approve_retest'):false;default:return false}};
 const whoLabel=(c,w)=>{const m=onMe(c,w);return {me:m?'Me':'Recruiter',payroll:m?'Me · Payroll':'Payroll',user:'User',manager:m?'Me':'Recruitment manager',candidate:'Candidate',cnb:'C&B'}[w.who]||w.who};
 const approval=w=>w.who!=='manager'?null:w.tahapan==='psychotest'?'Retest approval':w.tahapan==='screening'?'CV approval':'Manager approval';
 const whatLabel=(c,w)=>w.who==='manager'&&onMe(c,w)?(w.tahapan==='psychotest'?'Approve or reject the psikotes retest':w.tahapan==='screening'?'Approve the CV in the Shortlist':w.what):w.what;
 const slaTxt=s=>s.remaining<0?s.days+' of '+s.sla+' days · '+(-s.remaining)+' over':s.days+' of '+s.sla+' days · '+s.remaining+' left';
 const slaCol=r=>r<0?'#DC2626':r<=7?'#D97706':'#2563EB',slaTxtCol=r=>r<0?'#B91C1C':r<=7?'#B45309':'var(--mut)';
 const frac=s=>s.sla>0?Math.min(1,Math.max(0,s.days/s.sla)):0;
 const cnbOnly=()=>!recCan('recruitment_process.view')&&recCan('recruitment_cnb_proposal.view');
 const cnbStep=s=>s==='offering'||(s==='onboarding'&&(recCan('recruitment_process.post_onboarding')||recCan('recruitment_process.cancel_onboarding')));
 const canOpenOffering=()=>recCan('recruitment_cnb_proposal.view')||recCan('recruitment_process.view');
 Object.assign(RPROC,{SL,PROG,RST,CST,PTKS,SRC,tag,rD,full,ini,days,cur,onMe,whoLabel,approval,whatLabel,cnbOnly,canOpenOffering,recNik,myNik,
  canDoStep:(step,a)=>step==='offering'?recCan('recruitment_cnb_proposal.create'):recCan('recruitment_process.'+a)});

 /* ---------- loading ---------- */
 const st=()=>{const P=xp(R);P.flt=P.flt||'open';P.tab=P.tab||'in_process';return P};
 const STATUS={open:['posted','approved'],over:['posted','approved'],closed:['closed'],cancelled:['cancelled']};
 const load=async P=>{const me=(P.rq=(P.rq||0)+1);
  const allC=async()=>{let pg=1,out=[],last=1;do{const j=await rpApi('GET','candidates?page='+pg+'&per_page=100&with_waiting=1');out=out.concat(j.data||[]);last=(j.meta||{}).last_page||1;pg++}while(pg<=last&&pg<=50);return out};
  const [tpls,cands,ptks]=await Promise.all([rpApi('GET','recruitment-templates?per_page=100').then(j=>j.data||[],()=>[]),allC(),
   cnbOnly()?[]:Promise.all(STATUS[P.flt].map(s=>rpApi('GET','talent-requests?page=1&per_page=100&status='+s+'&with_template=1').then(j=>j.data||[]))).then(a=>[].concat(...a))]);
  if(me!==P.rq)return;
  let C=cands;if(cnbOnly())C=C.filter(c=>cur(c).some(cnbStep));else if(!recCan('recruitment_process.view_all'))C=C.filter(c=>recNik(c)===myNik());
  P.tpls=tpls;P.cands=C;P.ptkRaw=ptks;build(P)};
 const build=P=>{const by={};P.cands.forEach(c=>{const k=c.kode_talent_request||(c.lowongan||{}).kode_talent_request;if(!k)return;(by[k]=by[k]||[]).push(c)});
  const rows=P.ptkRaw.map(p=>({k:p.kode,p,c:by[p.kode]||[]}));
  if(P.flt==='open')Object.keys(by).forEach(k=>{if(!rows.some(r=>r.k===k)&&by[k].some(c=>c.status_rekrutmen==='in_process'))rows.push({k,p:null,c:by[k]})});
  rows.forEach(r=>{const p=r.p||{},l=(r.c[0]||{}).lowongan||{};r.pos=(p.posisi||{}).nama||(l.posisi||{}).nama||r.k;r.place=(p.lokasi||{}).nama||(l.lokasi||{}).nama||'';
   r.seats=p.jumlah_kebutuhan||1;r.rec=p.recruiter||l.recruiter||null;r.sla=p.sla||null;
   const n=s=>r.c.filter(c=>c.status_rekrutmen===s).length;r.inp=n('in_process');r.hired=n('completed');r.failed=n('failed');r.wd=n('withdrawn');
   r.mine=r.c.filter(c=>c.status_rekrutmen==='in_process'&&(c.waiting_on||[]).some(w=>onMe(c,w))).length;
   r.user=r.c.filter(c=>c.status_rekrutmen==='in_process'&&(c.waiting_on||[]).some(w=>w.who==='user')).length});
  P.rows=rows};
 /* the order of the steps: the template of my recruiter group, else the default one */
 const stepTabs=P=>{const me=myNik(),act=(P.tpls||[]).filter(t=>t.aktif!==false);const t=act.find(t=>(t.recruiters||[]).some(r=>String(r.nik)===me))||act.find(t=>t.is_default);
  const stage={};((t||{}).steps||[]).forEach(s=>{stage[s.tahapan]=Math.min(stage[s.tahapan]??1e9,+s.urutan||1)});
  P.cands.forEach(c=>(c.steps||[]).forEach(s=>{if(stage[s.tahapan]==null)stage[s.tahapan]=1000}));
  let out=Object.keys(stage).sort((a,b)=>stage[a]-stage[b]||ORDER.indexOf(a)-ORDER.indexOf(b));if(cnbOnly())out=out.filter(cnbStep);return out};
 const stepsOf=(P,r)=>{const t=((r.p||{}).recruitment_template||{}).steps||[];if(!t.length)return stepTabs(P);
  return t.slice().sort((a,b)=>(+a.urutan||0)-(+b.urutan||0)||ORDER.indexOf(a.tahapan)-ORDER.indexOf(b.tahapan)).map(s=>s.tahapan).filter((s,i,a)=>a.indexOf(s)===i)};
 const reload=()=>{const P=st();P.st='';if(S.v===R&&!S.modal&&!P.cand)render()};
 RPROC.reloadList=()=>{st().st=''};

 /* ---------- the list ---------- */
 const shown=P=>{let rows=P.rows||[];const q=(P.q||'').toLowerCase();
  if(P.flt==='over')rows=rows.filter(r=>r.sla&&r.sla.status==='overdue');
  else{if(P.card==='in_process')rows=rows.filter(r=>r.inp>0);if(P.card==='mine')rows=rows.filter(r=>r.mine>0);if(P.card==='user')rows=rows.filter(r=>r.user>0);if(P.card==='over_sla')rows=rows.filter(r=>r.sla&&r.sla.status==='overdue');
   if(q)rows=rows.filter(r=>[r.k,r.pos,r.place].some(x=>String(x||'').toLowerCase().includes(q))||r.c.some(c=>[full(c),c.email,c.kode].some(x=>String(x||'').toLowerCase().includes(q))))}
  return rows.slice().sort((a,b)=>(a.sla?a.sla.remaining:1e9)-(b.sla?b.sla.remaining:1e9))};
 RPX[R]=r=>{const P=st();if(P.cand&&RPROC.stepPage)return RPROC.stepPage(P.cand);
  const head=ph('Recruitment Process','Your PTKs, how many people are in each step, and what is waiting for you',
   '<form data-sub="rpq" style="display:flex;gap:6px"><input name="q" type="search" placeholder="Search PTK, position or candidate" value="'+esc(P.q||'')+'" aria-label="Search" data-recinp="rpq" style="width:260px">'+(P.q?B('×','rpq',{sm:1,id:''}):'')+'</form>'+
   (recCan('recruitment_process.create')?B('Manual Input','rpman',{p:1,i:'plus'}):''));
  if(!xLoad(r,load))return P.st==='err'?xWait(r,'Recruitment Process'):head+'<div class="card empty" role="status">Loading from the server…</div>';
  const all=P.rows||[],openP=all.filter(x=>!x.p||x.p.status!=='closed'),inp=P.cands.filter(c=>c.status_rekrutmen==='in_process');
  const mine=inp.filter(c=>(c.waiting_on||[]).some(w=>onMe(c,w))),usr=inp.filter(c=>(c.waiting_on||[]).some(w=>w.who==='user')),over=all.filter(x=>x.sla&&x.sla.status==='overdue');
  const oldest=mine.length?Math.max(...mine.map(c=>days(c.tahap_at)||0)):null;
  const card=(k,l,v,n,dot,ncol)=>'<button type="button" data-act="rpcard" data-id="'+(k||'')+'" class="'+(P.card===k&&k?'on':'')+'" title="'+(k?(P.card===k?'Click to show every PTK again':'Click to list these PTKs'):'Show every open PTK')+'">'+
   '<div class="l"><i style="background:'+dot+'"></i>'+esc(l)+'</div><div class="v">'+v+'</div><div class="n" style="'+(ncol?'color:'+ncol:'')+'">'+esc(n)+'</div></button>';
  const kpi='<div class="rp-kpi">'+card(null,'Open PTKs',openP.length,openP.reduce((a,x)=>a+Math.min(Math.max(x.seats-x.hired,0),x.seats),0)+' seats to fill','#2563EB')+
   card('in_process','Candidates in process',inp.length,'across '+openP.length+' PTKs','#4F46E5')+
   card('mine','Waiting for my action',mine.length,oldest==null?'nothing waiting':'oldest '+oldest+' days in its step','#F59E0B',oldest>3?'#B91C1C':'')+
   card('user','Waiting for user (MSS)',usr.length,'screening and interview forms','#94A3B8')+
   card('over_sla','PTKs over SLA',over.length,over.length?over.slice(0,2).map(x=>x.pos).join(', '):'all within SLA','#DC2626',over.length?'#B91C1C':'')+'</div>';
  const rows=shown(P);let sel=rows.find(x=>x.k===P.ptk);
  if(!sel&&P.job){sel=rows.find(x=>x.c.some(c=>(c.lowongan||{}).job_id===P.job));P.job=null}
  if(!sel)sel=rows[0];if(sel)P.ptk=sel.k;
  const left='<div class="rp-pl"><div class="rp-ch" style="margin-bottom:6px"><b>My PTKs</b><span style="flex:1"></span><span class="mut small">sorted by SLA left</span></div>'+
   (cnbOnly()?'':'<div class="rp-pills" role="tablist">'+[['open','Open'],['over','Over SLA'],['closed','Closed'],['cancelled','Cancelled']].map(([k,l])=>'<button role="tab" aria-selected="'+(P.flt===k)+'" class="'+(P.flt===k?'on':'')+'" data-act="rpflt" data-id="'+k+'">'+l+'</button>').join('')+'</div>')+
   (rows.length?rows.map(x=>{const me=x.rec&&String(x.rec.nik||x.rec.kode||'')===myNik(),s=x.sla;
    return '<button type="button" class="rp-pi'+(x===sel?' on':'')+'" data-act="rpptk" data-id="'+esc(x.k)+'"><div style="display:flex;gap:6px;align-items:flex-start"><div style="flex:1;min-width:0"><b>'+esc(x.pos)+'</b><div class="s">'+esc(x.k+(x.place?' · '+x.place:''))+'</div></div>'+
     (x.mine?'<span class="rp-tag" style="color:#B45309;background:#FFFBEB">'+x.mine+' to act</span>':'')+'</div>'+
     '<div class="s" style="margin-top:4px'+(x.rec?'':';color:#B45309')+'">'+(x.rec?'Recruiter '+esc((x.rec.nama||'-')+(me?' (you)':'')):'No recruiter yet')+'</div>'+
     '<div class="rp-mini"><span>Hired '+x.hired+'</span><span>In process '+x.inp+'</span><span>Failed '+x.failed+'</span></div>'+
     (s?'<div class="rp-bar"><i style="width:'+Math.round(frac(s)*100)+'%;background:'+slaCol(s.remaining)+'"></i></div><div class="s" style="color:'+slaTxtCol(s.remaining)+'">'+esc(slaTxt(s).replace(' days',' SLA days'))+'</div>':'')+'</button>'}).join(''):
    '<p class="mut small" style="margin:14px 4px">'+(P.q?'No data':'No PTK here')+'</p>')+'</div>';
  const right=sel?stepsCard(P,sel)+candCard(P,sel):'<div class="rp-card empty" style="padding:40px;text-align:center">'+ic('srch',22)+'<p><b>'+(P.q?'No data for "'+esc(P.q)+'"':'No PTK in this list')+'</b><br><span class="mut small">'+
   (P.q?'Only your own PTKs are searched. Check the code or clear the search.':'Pick another filter on the left.')+'</span></p></div>';
  return head+kpi+'<div class="rp-wrap"><div>'+left+'</div><div>'+right+'</div></div>'};
 const stepsCard=(P,x)=>{const steps=stepsOf(P,x),p=x.p;
  return '<div class="rp-card"><div class="rp-ch"><b>Candidates per step</b><span class="mut small">Click a step to see only its candidates, again to see all'+(p?' · '+x.c.length+' picked from '+((p.counts||{}).applicants||0)+' applicants':'')+'</span><span style="flex:1"></span>'+B('PTK Detail','rpdet',{sm:1,i:'info'})+'</div>'+
   '<div class="rp-steps">'+steps.map((s,i)=>{const now=x.c.filter(c=>cur(c).includes(s)),pass=x.c.filter(c=>(c.steps||[]).some(t=>t.tahapan===s&&t.progress==='passed')).length,fail=x.c.filter(c=>(c.steps||[]).some(t=>t.tahapan===s&&t.progress==='failed')).length;
    const wm=now.filter(c=>(c.waiting_on||[]).some(w=>w.tahapan===s&&onMe(c,w))).length,wo=now.filter(c=>(c.waiting_on||[]).some(w=>w.tahapan===s)).length;
    return '<button type="button" class="rp-st'+(P.step===s?' on':wm||wo?' wait':'')+'" data-act="rpstep" data-id="'+s+'" title="'+esc(SL(s))+'"><div class="h"><i class="'+(now.length?'b':'')+'">'+(i+1)+'</i><span class="t">'+esc(SL(s))+'</span></div>'+
     '<div class="v">'+now.length+' <small>now</small></div><div class="r">✓'+pass+'  ✕'+fail+'</div>'+(wm?'<div class="w">'+wm+' for you</div>':wo?'<div class="w">'+wo+' for others</div>':'')+'</button>'}).join('')+'</div></div>'};
 const TABS=[['in_process','In process'],['mine','Needs my action'],['completed','Hired'],['failed','Failed'],['withdrawn','Withdrawn']];
 const inTab=(t,c)=>t==='mine'?c.status_rekrutmen==='in_process'&&(c.waiting_on||[]).some(w=>onMe(c,w)):c.status_rekrutmen===t;
 const candCard=(P,x)=>{const steps=stepsOf(P,x),q=(P.q||'').toLowerCase(),ptkHit=q&&[x.k,x.pos,x.place].some(v=>String(v||'').toLowerCase().includes(q));
  let list=x.c;if(q&&!ptkHit)list=list.filter(c=>[full(c),c.email,c.kode].some(v=>String(v||'').toLowerCase().includes(q)));
  const rows=(P.step?list.filter(c=>cur(c).includes(P.step)):list.filter(c=>inTab(P.tab,c))).slice().sort((a,b)=>(dt(a.tahap_at)||0)-(dt(b.tahap_at)||0));
  const tl=(TABS.find(t=>t[0]===P.tab)||TABS[0])[1];
  const head=P.step?'<b>'+esc(SL(P.step))+' · '+rows.length+' candidate'+(rows.length===1?'':'s')+'</b><span class="mut small">Only candidates now in '+esc(SL(P.step))+', with what is done inside this step</span><span style="flex:1"></span>'+B('Show all steps','rpstep',{sm:1,id:P.step}):
   '<b>'+esc(tl)+' · '+rows.length+'</b><span class="mut small">Oldest in its step first</span><span style="flex:1"></span><div class="rp-pills">'+TABS.map(([k,l])=>'<button class="'+(P.tab===k?'on':'')+'" data-act="rptab" data-id="'+k+'">'+l+' · '+list.filter(c=>inTab(k,c)).length+'</button>').join('')+'</div>';
  const row=c=>{const cs=cur(c),s=P.step&&cs.includes(P.step)?P.step:cs[0],w=(c.waiting_on||[]).find(v=>v.tahapan===s)||(c.waiting_on||[])[0],me=w&&onMe(c,w),ip=c.status_rekrutmen==='in_process',d=days(c.tahap_at);
   const sub=[SRC[c.sumber]||c.sumber||'-'].concat(c.is_fresh_graduate?['fresh graduate']:c.tahun_pengalaman!=null?[recNumTxt(c.tahun_pengalaman)+' yrs exp']:[]).join(' · ');
   const ap=w&&approval(w);
   const stepC='<div>'+esc(ip?(s?SL(s):'-'):(RST[c.status_rekrutmen]||[c.status_rekrutmen])[0])+'</div>'+(d!=null?'<div class="small" style="color:'+(d>=4?'#B91C1C':'var(--mut)')+'">'+(d===0?'in step today':'in step '+d+' day'+(d===1?'':'s'))+'</div>':'')+
    (ap?'<span class="rp-tag" style="margin-top:3px;color:'+(me?'#D97706':'#1E3A8A')+';background:'+(me?'#FFFBEB':'#EFF6FF')+'">'+esc(ap+(me?' needed':' pending'))+'</span>':'');
   let prog;const st_=c.steps||[];
   if(!ip)prog=st_.filter(t=>t.progress==='passed').length+' of '+st_.length+' steps passed';
   /* the milestones of the stage from the portal (also what waits on others: schedule, user form…), not the checklist the step page
      asks before Pass (QA B37): named so, and listed on hover */
   else if(!P.step){const ck=(w&&w.checks)||[];prog='Step '+(Math.max(0,steps.indexOf(w?w.tahapan:s))+1)+' of '+steps.length+(ck.length?' · '+ck.filter(k=>k.done).length+' of '+ck.length+' milestones':'');
    if(ck.length)prog='<span title="'+esc(ck.map(k=>(k.done?'✓ ':'○ ')+k.label).join('\n'))+'">'+esc(prog)+'</span>'}
   else prog=((w&&w.checks)||[]).map(k=>'<div class="rp-ck"><i class="'+(k.done?'d':'')+'">'+(k.done?'✓':'')+'</i>'+esc(k.label)+'</div>').join('')||'-';
   const col=w?(me?'#D97706':w.who==='user'?'#4F46E5':w.who==='manager'?'#1E3A8A':'#94A3B8'):'';
   const wait=!ip||!w?'-':'<span class="rp-dot" style="background:'+col+'"></span>'+esc(whoLabel(c,w)+' · '+(whatLabel(c,w)||''));
   const canAct=s&&!(s==='offering'&&!canOpenOffering());
   const act=!canAct?'':B(me&&w.who==='manager'&&s==='psychotest'?'Review Retest':'Open '+SL(s),'rpopen',{sm:1,p:!!me,id:c.kode+'|'+s});
   return '<div class="rp-row"><div style="display:flex;gap:8px;align-items:center;min-width:0"><span class="rp-av">'+esc(ini(full(c)))+'</span><div style="min-width:0"><b style="display:block">'+esc(full(c)||'-')+'</b><span class="mut small" style="display:block;white-space:nowrap">'+esc(c.kode||'')+'</span><span class="mut small">'+esc(sub)+'</span></div></div>'+
    '<div>'+stepC+'</div><div>'+(P.step||/^<span/.test(prog)?prog:esc(prog))+'</div><div>'+wait+'</div><div style="text-align:right">'+act+'</div></div>'};
  return '<div class="rp-card rp-cands"><div class="rp-ch">'+head+'</div><div class="rp-row h"><div>Candidate</div><div>Step</div><div>'+(P.step?esc(SL(P.step).toUpperCase())+' PROGRESS':'Progress')+'</div><div>Waiting on</div><div style="text-align:right">Action</div></div>'+
   (rows.length?rows.map(row).join(''):'<p class="mut" style="padding:18px 4px;margin:0">'+(P.step?'No candidate in '+esc(SL(P.step))+' right now':'Nobody here')+'</p>')+
   '<div class="rp-leg" style="margin-top:10px"><span><i style="background:#D97706;border-radius:50%"></i>Waiting on me</span><span><i style="background:#4F46E5;border-radius:50%"></i>Waiting on user (MSS)</span><span><i style="background:#94A3B8;border-radius:50%"></i>Waiting on others (recruiter, candidate, C&amp;B, payroll)</span></div></div>'};

 /* ---------- actions of the list ---------- */
 RECINP.rpq=el=>{clearTimeout(RECINP._rpq);RECINP._rpq=setTimeout(()=>ACT.rpq(el.value),300)};
 ACT.rpq=v=>{const P=st();P.q=String(v||'').trim();const x=shown(P)[0];if(P.q&&x)P.ptk=x.k;render();const i=document.querySelector('form[data-sub="rpq"] [name=q]');if(i&&P.q){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
 SUB.rpq=()=>{const i=document.querySelector('form[data-sub="rpq"] [name=q]');ACT.rpq(i?i.value:'')};
 ACT.rpcard=k=>{const P=st();P.card=P.card===k||!k?null:k;P.tab=P.card==='mine'?'mine':'in_process';P.step=null;if(P.flt!=='open'){P.flt='open';reload()}else render()};
 ACT.rpflt=k=>{const P=st();if(P.flt===k)return;P.flt=k;if(k!=='open')P.card=null;reload()};
 ACT.rpptk=k=>{const P=st();P.ptk=k;P.step=null;P.tab='in_process';render()};
 ACT.rpstep=s=>{const P=st();P.step=P.step===s?null:s;if(P.step)P.tab='in_process';render()};
 ACT.rptab=k=>{st().tab=k;render()};
 ACT.rpopen=v=>{const [k,s]=String(v).split('|');window.recOpenCandidate(k,s)};
 /* other screens open the process of a PTK (Employee Request, Job Vacancy) or a candidate */
 window.recOpenProcess=k=>{const P=st();P.ptk=k;P.cand=null;P.step=null;P.card=null;if(P.flt!=='open'){P.flt='open';P.st=''}S.modal=null;go(R)};

 /* ---------- PTK Detail panel ---------- */
 let PD=null;
 ACT.rpdet=()=>{const P=st(),x=(P.rows||[]).find(r=>r.k===P.ptk);if(!x)return;PD=x;S.modal={k:'rpdet'};render()};
 ACT.rpdetx=()=>{PD=null;S.modal=null;render()};
 ACT.rpdetapp=()=>{const x=PD;PD=null;S.modal=null;if(x&&window.recOpenApplicants)window.recOpenApplicants(x.k)};
 ACT.rpdetptk=()=>{const x=PD;if(!x)return;PD=null;S.modal=null;if(window.recPtkDetail)window.recPtkDetail(x.k);else render()};
 {const _m86=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rpdet'||!PD)return _m86();const x=PD,p=x.p,ap=p&&p.approvals||{},last=p&&(p.approvers||[]).filter(a=>a.approved_at).slice(-1)[0];
   const f=(l,v)=>'<span>'+l+'</span><b style="font-weight:500">'+esc(v==null||v===''?'-':String(v))+'</b>';
   const apps=p?(p.counts||{}).applicants||0:0,picked=x.c.length,parts=[['hired',x.hired,'#16A34A'],['in process',x.inp,'#2563EB'],['failed',x.failed,'#DC2626'],['withdrawn',x.wd,'#94A3B8'],['not picked',Math.max(0,apps-picked),'#CBD5E1']],tot=Math.max(1,parts.reduce((a,y)=>a+y[1],0));
   const s=x.sla,passed=s&&/offer_passed/.test(s.status);
   const body='<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><b class="mut small">'+esc(x.k)+'</b>'+(p?tag((PTKS[p.status]||[p.status])[0],(PTKS[p.status]||[0,'#64748B'])[1]):'')+
    (p?tag((p.kategori_kebutuhan==='penggantian'?'Replacement':'Additional')+(p.alasan_permohonan?' · '+p.alasan_permohonan:''),'#64748B'):'')+'</div>'+
    '<h2 id="mdt" style="font-size:20px;margin:6px 0 2px">'+esc(x.pos)+'</h2><p class="mut small" style="margin:0">'+esc([p&&(p.department||{}).nama,x.place,p&&(p.perusahaan||{}).nama].filter(Boolean).join(' · '))+'</p>'+
    '<div class="row" style="gap:6px;margin-top:10px">'+(p?B('View PTK','rpdetptk',{sm:1}):'')+(p&&p.job_id?B('Applicants · '+apps,'rpdetapp',{sm:1}):'')+'</div>'+
    '<div class="rp-fact">'+(p?f('Requested by',[(p.requester||{}).nama,p.requester_jabatan].filter(Boolean).join(' · '))+f('Approved',(s&&s.approved_at||last&&last.approved_at?rD(s&&s.approved_at||last.approved_at):'-')+' · '+(ap.approved||0)+' of '+(ap.required||0)+' approvers')+
     f('Needed by',rD(p.tanggal_dibutuhkan))+f('Employee type',(p.tipe_karyawan||{}).nama)+f('Job level',(p.grup_tingkat_jabatan||{}).nama)+f('Recruiter',(p.recruiter||{}).nama)+f('Template',(p.recruitment_template||{}).nama)+
     f('Vacancy',p.job_id?p.job_id+((p.vacancy||{}).tanggal_nonaktif?' · until '+rD(p.vacancy.tanggal_nonaktif):''):'Not posted'):f('Department',((x.c[0]||{}).lowongan||{}).department&&x.c[0].lowongan.department.nama)+f('Recruiter',(x.rec||{}).nama))+'</div>'+
    '<div class="rpc-box" style="background:#F8FAFC;border:1px solid var(--line)"><div style="display:flex"><b>Candidates</b><span style="flex:1"></span><span class="mut">'+x.hired+' of '+x.seats+' seat'+(x.seats===1?'':'s')+' filled</span></div>'+
     '<div class="rp-stack">'+parts.filter(y=>y[1]>0).map(y=>'<i style="width:'+(y[1]/tot*100)+'%;background:'+y[2]+'"></i>').join('')+'</div><div class="rp-leg"><span>'+apps+' applied</span>'+parts.slice(0,4).filter(y=>y[1]>0).map(y=>'<span><i style="background:'+y[2]+'"></i>'+y[1]+' '+y[0]+'</span>').join('')+'</div></div>'+
    (s?'<div class="rpc-box" style="background:'+(passed?'#F0FDF4':s.remaining<0?'#FEF2F2':s.remaining<=7?'#FFFBEB':'#F8FAFC')+'"><div style="display:flex"><b>SLA (working days)</b><span style="flex:1"></span><span class="mut">'+s.days+' of '+s.sla+' used</span></div>'+
     '<div class="rp-bar"><i style="width:'+Math.round(frac(s)*100)+'%;background:'+(passed?'#16A34A':slaCol(s.remaining))+'"></i></div><div style="margin-top:6px">'+
     esc(passed?SLAS[s.status]+' after '+s.days+' working days':s.remaining<0?(-s.remaining)+' days over, no Offering passed yet':s.remaining+' days left to reach Offering Pass')+'</div></div>':'');
   return '<div class="ov r" data-close="1"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(600px,100%)"><div class="dh"><div class="mut small">PTK Detail</div><button type="button" class="btn sm" data-act="rpdetx" title="Close" aria-label="Close">×</button></div><div style="padding:16px 20px;overflow:auto">'+body+'</div></aside></div>'}}

 /* ---------- Manual Input (§8) ---------- */
 let MI=null;const EDU=['SMA/SMK','D3','D4','S1','S2','S3'];
 const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
 ACT.rpman=()=>{const P=st();MI={v:{kode_talent_request:P.ptk||'',is_fresh_graduate:false},e:{},lab:{}};S.modal={k:'rpman'};render();const me=MI;
  Promise.all([rpApi('GET','provinsi').then(j=>j.data||[],()=>[]),rpApi('GET','sumber-kandidat?aktif=1').then(j=>j.data||[],()=>[])]).then(([d,s])=>{if(MI!==me)return;me.dom=d;me.src=s;render()});
  if(MI.v.kode_talent_request)miPtk(MI.v.kode_talent_request)};
 const miPtk=k=>{const me=MI;me.info=null;me.infoErr=0;if(!k)return render();rpApi('GET','talent-requests/'+enc(k)).then(j=>{if(MI===me){me.info=j.data||{};me.lab.kode_talent_request=me.lab.kode_talent_request||k+' · '+((me.info.posisi||{}).nama||'-');render()}},()=>{if(MI===me){me.infoErr=1;render()}})};
 const mif=(k,l,o={})=>{const v=MI.v[k],e=MI.e[k];let c;
  if(o.sel)c='<select data-chg="rpmi" data-k="'+k+'" style="width:100%"><option value="">Choose</option>'+o.sel.map(([a,b])=>'<option value="'+esc(a)+'"'+(String(v||'')===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select>';
  else if(o.pick)c='<button type="button" class="btn" style="width:100%;justify-content:flex-start" data-act="'+o.pick+'">'+esc(MI.lab[k]||'Choose')+'</button>';
  else c='<input data-recinp="rpmi" data-k="'+k+'"'+(o.type?' type="'+o.type+'"':'')+(o.max?' maxlength="'+o.max+'"':'')+(o.attr||'')+' value="'+esc(v==null?'':v)+'" placeholder="'+esc(o.ph||'')+'" style="width:100%">';
  return '<label style="display:block"><span style="display:block;font-size:12.5px;margin-bottom:3px">'+esc(l)+(o.req?' *':'')+'</span>'+c+(o.hint&&!e?'<span class="mut" style="display:block;font-size:11px">'+esc(o.hint)+'</span>':'')+(e?'<span class="err" style="display:block;font-size:11.5px">'+esc(e)+'</span>':'')+'</label>'};
 RECINP.rpmi=el=>{if(MI){MI.v[el.dataset.k]=el.value;MI.e[el.dataset.k]=''}};
 CHG.rpmi=el=>{if(MI){MI.v[el.dataset.k]=el.value;MI.e[el.dataset.k]='';render()}};
 CHG.rpmicv=el=>{if(!MI)return;const f=el.files&&el.files[0];MI.cv=f&&/\.pdf$/i.test(f.name)?f:null;MI.e.cv=f&&!MI.cv?'Upload the CV (PDF)':'';render()};
 ACT.rpmifr=()=>{if(MI){MI.v.is_fresh_graduate=!MI.v.is_fresh_graduate;render()}};
 ACT.rpmiptk=()=>recPick({t:'Employee Request (PTK)',search:async q=>((await rpApi('GET','talent-requests/dropdown?search='+enc(q))).data||[]).map(p=>[p.kode,p.kode+' · '+(p.nama||p.posisi||'-')+(p.department?' · '+p.department:'')+(p.open===false?' · Closed':'')]),
  done:(v,l)=>{if(!MI)return;MI.v.kode_talent_request=v;MI.lab.kode_talent_request=l;MI.e.kode_talent_request='';miPtk(v)}});
 ACT.rpmipos=()=>recPick({t:'Last Position',search:async q=>[['__others__','Others (type manually)']].concat(((await rpApi('GET','posisi/dropdown?search='+enc(q))).data||[]).map(p=>[p.kode,'('+p.kode+') '+p.nama])),
  done:(v,l)=>{if(!MI)return;MI.v.kode_posisi=v;MI.lab.kode_posisi=l;MI.e.kode_posisi='';render()}});
 {const _m86b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rpman'||!MI)return _m86b();const v=MI.v,fr=!!v.is_fresh_graduate,i=MI.info,t=new Date();
   const min=ymd(new Date(t.getFullYear()-66,t.getMonth(),t.getDate()+1)),max=ymd(new Date(t.getFullYear()-17,t.getMonth(),t.getDate()));
   const g='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 14px">',f=(l,x)=>'<div><span class="mut" style="font-size:11px;display:block">'+l+'</span><b style="font-size:12.5px;font-weight:500">'+esc(x==null||x===''?'-':String(x))+'</b></div>';
   const info=v.kode_talent_request?(MI.infoErr?'<p class="err">PTK details could not be loaded.</p>':i?'<div class="rpc-box" style="background:#F8FAFC;border:1px solid var(--line);display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'+
     f('Position',(i.posisi||{}).nama)+f('Department',(i.department||{}).nama)+f('Work Location',(i.lokasi||{}).nama)+f('Company',(i.perusahaan||{}).nama)+f('Headcount',(i.jumlah_kebutuhan||1)+(i.kategori_kebutuhan?' · '+(i.kategori_kebutuhan==='penggantian'?'Replacement':'Additional'):''))+
     f('Needed By',rD(i.tanggal_dibutuhkan))+f('Recruiter',(i.recruiter||{}).nama)+f('Process Template',(i.recruitment_process||{}).nama||(i.recruitment_process||{}).kode||(i.recruitment_template||{}).nama)+'</div>':'<p class="mut small">Loading…</p>'):'';
   const sec=t_=>'<b style="display:block;margin:14px 0 8px;font-size:13px">'+t_+'</b>';
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(820px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">Manual Input</h2><p class="mut small" style="margin:2px 0 6px">Fill in the application form for the candidate. They start at Screening and get their portal account by email.</p>'+
    sec('Position')+mif('kode_talent_request','Employee Request (PTK)',{req:1,pick:'rpmiptk'})+info+
    sec('Contact')+g+mif('nama_depan','First Name',{req:1,max:100})+mif('nama_belakang','Last Name',{max:100})+mif('email','Email',{req:1,max:100,type:'email',hint:'The portal account is sent to this email'})+
    mif('no_hp','Phone',{req:1,max:20,type:'tel'})+mif('tanggal_lahir','Birth Date',{req:1,type:'date',attr:' min="'+min+'" max="'+max+'"'})+mif('kode_domisili','Domicile (Province)',{req:1,sel:(MI.dom||[]).map(p=>[p.kode,p.nama])})+
    mif('kode_sumber_kandidat','Source Info',{req:1,sel:(MI.src||[]).map(p=>[p.kode,p.nama])})+'</div>'+
    sec('Background')+g+'<label class="cd-ck" style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" data-act="rpmifr"'+(fr?' checked':'')+'> Fresh Graduate</label>'+
    mif('pendidikan_terakhir','Last Education',{req:1,sel:EDU.map(e=>[e,e])})+
    (fr?'':mif('tahun_pengalaman','Years of Experience',{req:1,attr:' inputmode="decimal"'})+mif('kode_posisi','Last Position',{req:1,pick:'rpmipos'})+(v.kode_posisi==='__others__'?mif('posisi_pengalaman','Last Position (Others)',{req:1,max:100,ph:'Type the position'}):'')+mif('perusahaan_terakhir','Last Company',{max:150}))+'</div>'+
    sec('CV')+'<label style="display:block"><span style="display:block;font-size:12.5px;margin-bottom:3px">CV (PDF) *</span><input type="file" accept="application/pdf,.pdf" data-chg="rpmicv"><span class="mut" style="display:block;font-size:11px">'+esc(MI.cv?MI.cv.name:'PDF, max 2 MB')+'</span>'+(MI.e.cv?'<span class="err" style="display:block;font-size:11.5px">'+esc(MI.e.cv)+'</span>':'')+'</label>'+
    '<div class="rpc-box" style="background:#EFF6FF;color:#1D4ED8">After Save the candidate starts at Screening of this PTK (no Applicants or Prescreen), and the portal login is emailed to them. The email and password show once so you can copy them.</div>'+
    (MI.err?'<div class="err" role="alert" style="margin-top:8px">'+esc(MI.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','rpmix',{dis:MI.busy})+B(MI.busy?'Saving…':'Save','rpmigo',{p:1,dis:MI.busy})+'</div></div></div>'}}
 ACT.rpmix=()=>{if(MI&&MI.busy)return;MI=null;S.modal=null;render()};
 ACT.rpmigo=()=>{const m=MI;if(!m||m.busy)return;const v=m.v,t=k=>String(v[k]==null?'':v[k]).trim(),E={},fr=!!v.is_fresh_graduate;
  if(!t('kode_talent_request'))E.kode_talent_request='Employee Request (PTK) is required';
  if(!t('nama_depan'))E.nama_depan='First name is required';
  if(!t('email'))E.email='Email is required';else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('email')))E.email='Invalid email address';
  if(!t('no_hp'))E.no_hp='Phone number is required';else if(!/^\+?[0-9]{8,15}$/.test(t('no_hp')))E.no_hp='Use digits only, e.g. 081234567890';
  if(!t('tanggal_lahir'))E.tanggal_lahir='Birth Date is required';
  if(!t('kode_domisili'))E.kode_domisili='Domicile (Province) is required';
  if(!t('kode_sumber_kandidat'))E.kode_sumber_kandidat='Source Info is required';
  if(!t('pendidikan_terakhir'))E.pendidikan_terakhir='Last education is required';
  const yrs=recNum(t('tahun_pengalaman'));
  if(!fr){if(t('tahun_pengalaman')&&(Number.isNaN(yrs)||yrs<0))E.tahun_pengalaman='Use a number, e.g. 2.5';if(!t('kode_posisi'))E.kode_posisi='Last Position is required';else if(v.kode_posisi==='__others__'&&!t('posisi_pengalaman'))E.posisi_pengalaman='Type the last position'}
  if(!m.cv)E.cv='Upload the CV (PDF)';
  m.e=E;m.err='';if(Object.keys(E).length){render();return}
  const oth=v.kode_posisi==='__others__';
  const body={kode_talent_request:t('kode_talent_request'),nama_depan:t('nama_depan'),nama_belakang:t('nama_belakang')||null,email:t('email'),no_hp:t('no_hp'),tanggal_lahir:t('tanggal_lahir'),
   kode_domisili:t('kode_domisili'),kode_sumber_kandidat:t('kode_sumber_kandidat'),is_fresh_graduate:fr?1:0,pendidikan_terakhir:t('pendidikan_terakhir'),
   tahun_pengalaman:fr||yrs==null||Number.isNaN(yrs)?0:yrs};
  if(!fr){if(!oth)body.kode_posisi=t('kode_posisi');else body.posisi_pengalaman=t('posisi_pengalaman');if(t('perusahaan_terakhir'))body.perusahaan_terakhir=t('perusahaan_terakhir')}
  m.busy=true;render();(async()=>{try{body._files={cv:await recFile64(m.cv)};const j=await rpApi('POST','candidates/manual',body);if(MI!==m)return;MI=null;S.modal=null;toast(esc(j.message||'Data saved successfully'));
    const a=(j.data||{}).account;st().st='';if(a){ACC=a;S.modal={k:'rpacc'}}render()}catch(e){if(MI!==m)return;m.busy=false;m.err=e.message;render();setTimeout(()=>{const x=document.querySelector('.md .err[role=alert]');if(x&&x.scrollIntoView)x.scrollIntoView({block:'center',behavior:'smooth'})},50)}})()};
 /* the Portal 2 account, shown once */
 let ACC=null;
 {const _m86c=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rpacc'||!ACC)return _m86c();const a=ACC;
   const note={sent:'The login was e-mailed to the candidate.',queued:'The login e-mail is being sent to the candidate.',failed:'The e-mail could not be sent: give this login to the candidate. The password only shows while it is temporary.'}[a.email_status]||'Give this login to the candidate; the password only shows while it is temporary.';
   const r=(l,v,k)=>'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><span class="mut" style="width:150px">'+l+'</span><b style="flex:1;word-break:break-all">'+esc(v||'-')+'</b>'+(k&&v?B('Copy','rpacccp',{sm:1,id:k}):'')+'</div>';
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%)"><div class="mh"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">Portal 2 Account</h2><p class="mut small">'+esc(a.email||'')+'</p>'+
    r('Email',a.email,'e')+(a.password?r('Temporary password',a.password,'p'):r('Temporary password','Already changed by the candidate'))+(a.expired_at?r('Expires',rD(a.expired_at,1)):'')+
    '<div class="rpc-box" style="background:#EFF6FF;color:#1D4ED8">'+esc(note)+'</div></div><div class="mf">'+B('Close','rpaccx',{p:1})+'</div></div></div>'}}
 ACT.rpacccp=k=>{const a=ACC;if(!a||!navigator.clipboard)return;navigator.clipboard.writeText(k==='e'?a.email:a.password).then(()=>toast(k==='e'?'Email copied':'Password copied'),()=>toast('Copy is not allowed here.','err'))};
 ACT.rpaccx=()=>{ACC=null;S.modal=null;render()};
}

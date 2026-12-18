/* ===== Candidate Database, made like the old recruitment app (the user, 08-12-2026) =====
   lib/modules/recruitment/candidate_database of the old app: six tabs (Applicants, Prescreen, In Process, Candidate Pool, Blacklist,
   Rejected), cards with a filter column on the left and the person on the right, and its actions. The look is the one of HRIS.
   Rights (old action → User Group button of Candidate Database): start_process = Add, shortlist / add_to_pool = Edit,
   reject = Delete, blacklist / unblacklist = Approve. Replaces the simpler screen of 67-hris-recruit-ptk.js. */
{const R='/recruitment_candidate_database',PROC='/recruitment_process',enc=encodeURIComponent,PS=10;
 const K={sl:'recruitment_candidate_database.shortlist',sp:'recruitment_candidate_database.start_process',pool:'recruitment_candidate_database.add_to_pool',
  rej:'recruitment_candidate_database.reject',bl:'recruitment_candidate_database.blacklist',ubl:'recruitment_candidate_database.unblacklist'};
 const TABS=[['applicants','Applicants'],['shortlisted','Prescreen'],['in_process','In Process'],['talent_pool','Candidate Pool'],['blacklist','Blacklist'],['rejected','Rejected']];
 const AST={applicants:'applied',shortlisted:'shortlisted',rejected:'rejected'};
 const isApp=t=>!!AST[t],isPool=t=>t==='talent_pool'||t==='blacklist';
 const SRCS={released:['Released after fail','#b91c1c','#fee2e2'],applicant:['Saved from prescreen','#1d4ed8','#dbeafe'],manual:['Added manually','var(--mut)','var(--bg)']};
 const AMBER='#b45309',GREEN='#15803d',RED='#b91c1c';

 {const st=document.createElement('style');st.textContent=
  '.cd-wrap{display:grid;grid-template-columns:230px minmax(0,1fr) 360px;gap:14px;align-items:start}@media(max-width:1300px){.cd-wrap{grid-template-columns:210px minmax(0,1fr) 300px}}'+
  '@media(max-width:1100px){.cd-wrap{grid-template-columns:minmax(0,1fr) 300px}.cd-wrap>.cd-left{grid-column:1/-1;display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.cd-wrap>.cd-left>.card{margin:0!important;flex:1 1 260px;max-height:200px;overflow:auto}}/* narrow screens (1024px laptops): the filters move above the list instead of disappearing (QA B18) */@media(max-width:820px){.cd-wrap{grid-template-columns:minmax(0,1fr)}.cd-wrap>.cd-right{display:none}.cd-wrap.cd-open>.cd-right{display:flex;position:fixed;inset:64px 10px 10px;z-index:40;max-height:none;box-shadow:0 12px 40px rgba(15,23,42,.25)}}.cd-x{display:none}@media(max-width:820px){.cd-x{display:inline-flex}}'+
  '.cd-left .card,.cd-right{padding:12px 14px}.cd-right{position:sticky;top:12px;max-height:calc(100vh - 40px);display:flex;flex-direction:column}.cd-rb{overflow:auto;flex:1;min-height:0}'+
  '.cd-sl{font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);font-weight:600;margin:0 0 8px}'+
  '.cd-vi{all:unset;box-sizing:border-box;display:flex;gap:8px;align-items:center;width:100%;padding:7px 8px;border-radius:8px;cursor:pointer}.cd-vi:hover{background:var(--bg)}.cd-vi.on{background:#eff6ff}.cd-vi.on b{color:#1d4ed8}'+
  '.cd-vi b{display:block;font-size:12.5px;font-weight:500}.cd-vi.on b{font-weight:600}.cd-vi span.s{font-size:11px;color:var(--mut)}.cd-pill{margin-left:auto;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:99px;background:#fffbeb;color:'+AMBER+'}.cd-vi.on .cd-pill{background:#1d4ed8;color:#fff}'+
  '.cd-ck{display:flex;gap:8px;align-items:center;font-size:12.5px;padding:4px 0;cursor:pointer}.cd-ck input{height:16px;min-height:0;width:16px;flex:none;margin:0;padding:0}'+
  '.cd-card{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff);cursor:pointer;margin-bottom:8px}.cd-card:hover{border-color:#bfdbfe}'+
  '.cd-card.on{border-color:#93c5fd;box-shadow:0 0 0 3px #dbeafe}.cd-av{flex:none;border-radius:50%;background:#eef2ff;color:#4338ca;font-weight:700;display:grid;place-items:center}'+
  '.cd-b{display:inline-block;padding:2px 7px;border-radius:99px;font-size:10.5px;font-weight:600;margin-left:5px;vertical-align:1px}'+
  '.cd-star{all:unset;box-sizing:border-box;width:32px;height:32px;border-radius:8px;border:1px solid var(--line);display:grid;place-items:center;cursor:pointer;font-size:16px;color:#94a3b8;background:#fff}'+
  '.cd-star.on{color:#f59e0b;background:#fffbeb}.cd-star[disabled]{opacity:.45;cursor:default}'+
  '.cd-bulk{display:flex;gap:8px;align-items:center;background:#eef2ff;border:1px solid #c7d2fe;color:#3730a3;border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:12.5px}'+
  '.cd-fg{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin:12px 0}.cd-fg span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}.cd-fg b{font-size:12px;font-weight:500;word-break:break-word}'+
  '.cd-lb{border-left:2px solid var(--line);padding:4px 10px;font-size:12.5px;margin:4px 0 10px}.cd-box{border-radius:10px;padding:10px 12px;font-size:12px;margin:0 0 10px}'+
  '.cd-pager{display:flex;align-items:center;gap:6px;justify-content:space-between;margin-top:8px}.cd-pager .pp{display:flex;gap:4px}.cd-pager button.pg{all:unset;cursor:pointer;min-width:28px;height:28px;border-radius:7px;text-align:center;font-size:12.5px;border:1px solid var(--line)}'+
  '.cd-pager button.pg.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}.cd-pager button.pg[disabled]{opacity:.4;cursor:default}'+
  '.cd-irow{display:grid;grid-template-columns:34px minmax(0,4fr) minmax(0,3fr) minmax(0,3fr) auto;gap:12px;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line)}'+
  '.cd-opt{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px;cursor:pointer}.cd-opt.on{background:#eff6ff;border:2px solid #2563eb;padding:9px 11px}.cd-opt.dim{opacity:.55;pointer-events:none}'+
  '.cd-step{display:flex;gap:10px;align-items:center;margin:14px 0 8px;font-weight:600;font-size:13px}.cd-step i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;background:var(--line);color:var(--mut)}.cd-step.on i{background:#2563eb;color:#fff}'+
  '.cd-sum{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:12px;font-size:12.5px}.cd-sum div{display:flex;gap:8px;margin-top:6px}.cd-sum div:before{content:"✓";color:'+GREEN+'}';
  document.head.appendChild(st)}

 /* ---------- helpers ---------- */
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const dt=v=>{if(!v)return null;const s=String(v),d=new Date(/T|Z/.test(s)?s:s.slice(0,10)+'T00:00:00');return isNaN(d)?null:d};
 const rD=v=>{const d=dt(v);return d?d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear():'-'};
 const full=x=>[x.nama_depan,x.nama_belakang].filter(Boolean).join(' ').trim();
 const ini=n=>(String(n||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase())||'?';
 const av=(n,s)=>'<span class="cd-av" style="width:'+s+'px;height:'+s+'px;font-size:'+Math.round(s*.32)+'px">'+esc(ini(n))+'</span>';
 const bdg=(t,fg,bg)=>'<span class="cd-b" style="color:'+fg+';background:'+bg+'">'+esc(t)+'</span>';
 const yrs=v=>{if(v==null||v==='')return '';const n=+v;return (n===Math.round(n)?Math.round(n):n)+(n===1?' yr':' yrs')+' experience'};
 const age=v=>{const d=dt(v);if(!d)return null;const t=new Date();let a=t.getFullYear()-d.getFullYear();if(t.getMonth()<d.getMonth()||(t.getMonth()===d.getMonth()&&t.getDate()<d.getDate()))a--;return a};
 let PROV=null;const prov=k=>k?((PROV&&PROV[k])||k):'';
 const loadProv=async()=>{if(PROV)return;try{const j=await rpApi('GET','provinsi');PROV={};(j.data||[]).forEach(p=>{PROV[p.kode]=p.nama})}catch(e){PROV={}}};
 const ageCity=x=>{const a=age(x.tanggal_lahir),c=prov(x.kode_domisili);return [a!=null?a+' yrs':'',c].filter(Boolean).join(' · ')};
 const lastJob=x=>x.is_fresh_graduate?'Fresh graduate':(!x.posisi_pengalaman&&!x.perusahaan_terakhir?'No experience given':[x.posisi_pengalaman,x.perusahaan_terakhir].filter(Boolean).join(' at '));
 const applied=v=>{const d=dt(v);if(!d)return '';const n=Math.floor((Date.now()-d)/864e5);return n<=0?'applied today':n===1?'applied 1 day ago':'applied '+n+' days ago'};
 const picked=x=>!!(x.candidate&&x.candidate.kode);
 const elsewhere=x=>{const e=x.diproses_di;if(!e)return '';return (e.status_rekrutmen==='completed'?'Hired at ':'In process at ')+(e.kode_talent_request||'-')+(e.recruiter&&e.recruiter.nama?' · '+e.recruiter.nama:'')};
 const blocked=x=>!!x.diproses_di&&!picked(x);
 const warn=t=>'<div class="cd-box" style="background:#fffbeb;color:#92400e;border:1px solid #fde68a">'+t+'</div>';
 const bad=t=>'<div class="cd-box" style="background:#fef2f2;color:'+RED+';border:1px solid #fecaca">'+t+'</div>';
 const good=t=>'<div class="cd-box" style="background:#f0fdf4;color:'+GREEN+';border:1px solid #bbf7d0">'+t+'</div>';
 const fg=items=>'<div class="cd-fg">'+items.filter(Boolean).map(([l,v])=>'<div><span>'+l+'</span><b>'+esc(v==null||v===''?'-':String(v))+'</b></div>').join('')+'</div>';
 const poolSrc=x=>SRCS[x.pool_source]||SRCS.manual;
 const history=x=>{const where=[x.nama_jabatan_ptk,x.talent_request_id?'('+x.talent_request_id+')':''].filter(Boolean).join(' ');
  if(x.pool_source==='released')return (x.failed_step?'Failed '+recStepLabel(x.failed_step):'Failed')+(where?' · '+where:'');
  if(x.pool_source==='applicant')return 'Saved from Prescreen'+(where?' · '+where:'');
  return ['Added by hand',(x.alasan||{}).nama].filter(Boolean).join(' · ')};
 /* the steps a candidate is at now: the steps not passed yet of the lowest stage that still has one (a stage runs its steps together) */
 window.recCurrentSteps=steps=>{const S_=(steps||[]).map((s,i)=>({t:s.tahapan,u:s.urutan==null?1000+i:+s.urutan,done:s.progress==='passed'}));
  const open=S_.filter(s=>!s.done);if(!open.length)return [];const u=Math.min(...open.map(s=>s.u));return open.filter(s=>s.u===u).map(s=>s.t)};

 /* ---------- loading ---------- */
 const listUrl=P=>{const t=P.tab,q=['page='+(P.pg||1),'per_page='+PS];if(P.q)q.push('search='+enc(P.q));
  if(isApp(t)){q.push('status='+AST[t]);if(P.ptk)q.push('kode_talent_request='+enc(P.ptk));if(t==='applicants'&&P.nr)q.push('reviewed=0');if(P.fg)q.push('fresh_graduate=1');if(P.ex)q.push('min_experience=3');return 'applied-candidates?'+q.join('&')}
  if(t==='in_process'){q.push('status_rekrutmen=in_process');if(P.ptk)q.push('kode_talent_request='+enc(P.ptk));return 'candidates?'+q.join('&')}
  q.push('blacklisted='+(t==='blacklist'?1:0));if(t==='talent_pool'&&P.src)q.push('pool_source='+P.src);return 'talent-pools?'+q.join('&')};
 const cntUrl=(t,P)=>{const p=P.ptk?'&kode_talent_request='+enc(P.ptk):'';
  return isApp(t)?'applied-candidates?page=1&per_page=1&status='+AST[t]+p:t==='in_process'?'candidates?page=1&per_page=1&status_rekrutmen=in_process'+p:'talent-pools?page=1&per_page=1&blacklisted='+(t==='blacklist'?1:0)};
 let REASONS=null;
 /* the list, the tab counts and the vacancies (with their number not reviewed) are asked together: one waiting time instead of three (17-12-2026) */
 const load=async P=>{const cnts=P.cntDirty?TABS.filter(([t])=>t!==P.tab):[];P.cntDirty=0;
  const vac=P.vac&&!cnts.length?null:rpApi('GET','vacancy?page=1&per_page=50&aktif=1').then(v=>{P.vac=(v.data||[]).filter(x=>x.kode_talent_request)},()=>{P.vac=P.vac||[]});
  P.cnt=P.cnt||{};const side=[loadProv(),vac,...cnts.map(([t])=>rpApi('GET',cntUrl(t,P)).then(c=>{P.cnt[t]=(c.meta||{}).total||0},()=>{}))];
  let j;try{j=await rpApi('GET',listUrl(P))}catch(e){P.cntDirty=1;throw e}await Promise.all(side);P.rows=j.data||[];P.meta=j.meta||{};P.cnt=P.cnt||{};P.cnt[P.tab]=(P.meta.total!=null?P.meta.total:P.rows.length);
  if(isPool(P.tab)&&P.rows.some(x=>x.kode_alasan&&!(x.alasan&&x.alasan.nama))){if(!REASONS){try{REASONS={};((await rpApi('GET','alasan/dropdown')).data||[]).forEach(a=>{REASONS[a.kode]=a.nama})}catch(e){}}
   P.rows.forEach(x=>{if(x.kode_alasan&&!(x.alasan&&x.alasan.nama)&&REASONS[x.kode_alasan])x.alasan={nama:REASONS[x.kode_alasan]}})}
  const key=x=>isPool(P.tab)?String(x.id):x.kode;
  if(!P.rows.some(x=>key(x)===P.sel)){P.sel=P.rows[0]?key(P.rows[0]):null;P.open=0}
  P.chk=new Set([...(P.chk||[])].filter(k=>P.rows.some(x=>x.kode===k)))};
 const st=()=>{const P=xp(R);if(!P.tab)P.tab='applicants';return P};
 const reload=(counts)=>{const P=st();P.st='';if(counts)P.cntDirty=1;if(S.v===R&&!S.modal)render()};
 const cur=()=>{const P=st();return (P.rows||[]).find(x=>(isPool(P.tab)?String(x.id):x.kode)===P.sel)};
 /* from other screens: Job Vacancy (Review / Open applicants, Candidate pool), Recruitment Process (Applicants) */
 window.recOpenApplicants=(k,pool)=>{const P=st();P.tab=pool?'talent_pool':'applicants';P.ptk=pool?P.ptk:(k||null);if(!pool&&k)P.nr=1;P.pg=1;P.cntDirty=1;P.st='';P.vac=null;S.modal=null;go(R)};
 /* the candidate's process: its current step (the step page is made in the Recruitment Process screen) */
 const openProcess=async kode=>{try{const j=await rpApi('GET','candidates/'+enc(kode)),c=j.data||{},s=window.recCurrentSteps(c.steps_progress||c.steps)[0];
   if(window.recOpenCandidate)return window.recOpenCandidate(kode,s);const P=xp(PROC);P.ptk=c.kode_talent_request||'';P.st='';S.modal=null;go(PROC)}catch(e){toast(e.message,'err')}};
 const done=(msg,counts=true)=>{if(msg)toast(msg);reload(counts)};
 const run=(label,fn)=>srvWork(label,async()=>{try{await fn()}catch(e){toast(e.message,'err')}});

 /* ---------- page ---------- */
 RPX[R]=r=>{const P=st();
  const head=ph('Candidate Database','Review applicants per vacancy, and bring people from the pool back to a PTK');
  if(P.cntDirty==null)P.cntDirty=1;
  const search='<div class="row" style="gap:8px;align-items:center;margin-bottom:6px"><form data-sub="cdq" style="display:flex;gap:6px"><input name="q" type="search" placeholder="Name or email" value="'+esc(P.q||'')+'" aria-label="Name or email" style="width:300px"></form>'+
   '<span style="flex:1"></span>'+(P.tab==='talent_pool'&&recCan(K.pool)?B('Manual Input to pool','cdman',{p:1,sm:1,i:'plus'}):'')+'</div>';
  const tabs=recTabs(P.tab,TABS.map(([k,l])=>[k,l,(P.cnt||{})[k]==null?null:P.cnt[k]]),'cdtab');
  if(!xLoad(r,load))return P.st==='err'?xWait(r,'Candidate Database'):head+tabs+search+'<div class="card empty" role="status">Loading from the server…</div>';
  const rows=P.rows||[];
  if(P.tab==='in_process')return head+tabs+search+'<section class="card" style="overflow:hidden">'+(rows.length?rows.map(inRow).join(''):'<div class="empty mut" style="padding:30px;text-align:center">Nobody in process</div>')+'<div style="padding:0 14px 10px">'+pager(P)+'</div></section>';
  const x=cur();
  return head+tabs+search+'<div class="cd-wrap'+(P.open&&x?' cd-open':'')+'"><div class="cd-left">'+left(P)+'</div><div>'+(isApp(P.tab)&&P.chk&&P.chk.size?bulk(P):'')+
   (rows.length?rows.map(y=>isApp(P.tab)?appCard(y,P):poolCard(y,P)).join(''):'<div class="card empty mut" style="text-align:center;font-size:12.5px">'+emptyTxt(P)+'</div>')+pager(P)+'</div>'+
   '<aside class="card cd-right" aria-label="Selected person">'+'<div class="cd-x" style="justify-content:flex-end;margin:-4px -4px 6px">'+B('Close','cdclose',{sm:1})+'</div>'+(x?(isApp(P.tab)?appPanel(x,P):poolPanel(x,P)):'<p class="mut small" style="margin:0">Nobody selected.</p>')+'</aside></div>'};
 const emptyTxt=P=>P.tab==='applicants'&&P.nr?'Every applicant here has been reviewed':isApp(P.tab)?'No applicant here':P.tab==='blacklist'?'Nobody is blacklisted':'The pool is empty';
 const pager=P=>{const M=P.meta||{},n=Math.max(1,M.last_page||1),c=M.current_page||1;if(n<=1)return '';
  let ps=[];if(n<=7)for(let i=1;i<=n;i++)ps.push(i);else{ps=[1];if(c-1>2)ps.push('…');for(let i=Math.max(2,c-1);i<=Math.min(n-1,c+1);i++)ps.push(i);if(c+1<n-1)ps.push('…');ps.push(n)}
  return '<div class="cd-pager"><span class="mut small">Page '+c+' of '+n+'</span><div class="pp"><button class="pg" data-act="cdpg" data-id="'+(c-1)+'" '+(c<=1?'disabled':'')+' aria-label="Previous page">‹</button>'+
   ps.map(p=>p==='…'?'<span class="mut" style="padding:4px">…</span>':'<button class="pg'+(p===c?' on':'')+'" data-act="cdpg" data-id="'+p+'">'+p+'</button>').join('')+
   '<button class="pg" data-act="cdpg" data-id="'+(c+1)+'" '+(c>=n?'disabled':'')+' aria-label="Next page">›</button></div></div>'};
 const left=P=>{if(isApp(P.tab)){const V=P.vac||[],inList=!P.ptk||V.some(v=>v.kode_talent_request===P.ptk);
   const vi=(k,n,s,b)=>'<button type="button" class="cd-vi'+((P.ptk||'')===k?' on':'')+'" data-act="cdvac" data-id="'+esc(k)+'"><span style="min-width:0"><b>'+esc(n)+'</b><span class="s">'+esc(s)+'</span></span>'+(b?'<span class="cd-pill">'+b+'</span>':'')+'</button>';
   return '<div class="card" style="margin-bottom:12px"><p class="cd-sl">Vacancy · not reviewed</p>'+vi('','All vacancies',V.length+' open',0)+
    V.map(v=>vi(v.kode_talent_request,(v.posisi||{}).nama||v.kode_talent_request,[v.kode_talent_request,(v.lokasi||{}).nama].filter(Boolean).join(' · '),(v.counts||{}).not_reviewed||0)).join('')+
    (inList?'':vi(P.ptk,P.ptk,'from link',0))+'</div>'+
    '<div class="card"><p class="cd-sl">Quick filters</p>'+(P.tab==='applicants'?ck('nr','Not reviewed yet',P.nr):'')+ck('fg','Fresh graduate',P.fg)+ck('ex','3+ years experience',P.ex)+'</div>'}
  if(P.tab==='talent_pool')return '<div class="card"><p class="cd-sl">How they came to the pool</p>'+[['','Everyone'],['released','Released after fail'],['applicant','Saved from prescreen'],['manual','Added manually']].map(([k,l])=>
   '<label class="cd-ck"><input type="radio" name="cd_src" '+((P.src||'')===k?'checked':'')+' data-act="cdsrc" data-id="'+k+'"><span'+((P.src||'')===k?' style="font-weight:600"':'')+'>'+l+'</span></label>').join('')+'</div>';
  return ''};
 const ck=(k,l,on)=>'<label class="cd-ck"><input type="checkbox" '+(on?'checked':'')+' data-act="cdqf" data-id="'+k+'">'+l+'</label>';
 const bulk=P=>'<div class="cd-bulk"><b>'+P.chk.size+' selected</b><span style="flex:1"></span>'+B('Mark reviewed','cdbrev',{sm:1})+(P.tab==='applicants'&&recCan(K.sl)?B('Prescreen','cdbsl',{sm:1}):'')+B('Clear','cdbclr',{sm:1})+'</div>';
 const canStar=x=>recCan(K.sl)&&!picked(x)&&x.status!=='rejected';
 function appCard(x,P){const nm=full(x),sl=x.status==='shortlisted',meta=[yrs(x.tahun_pengalaman),x.pendidikan_terakhir,ageCity(x)].filter(Boolean);
  return '<div class="cd-card'+(x.kode===P.sel?' on':'')+'" data-act="cdsel" data-id="'+esc(x.kode)+'"><input type="checkbox" aria-label="Select '+esc(nm)+'" '+(P.chk&&P.chk.has(x.kode)?'checked':'')+' data-act="cdchk" data-id="'+esc(x.kode)+'" style="margin-top:12px">'+av(nm,40)+
   '<div style="flex:1;min-width:0"><div><b style="font-size:13px">'+esc(nm||'-')+'</b>'+(!x.reviewed_at?bdg('Not reviewed',AMBER,'#fffbeb'):'')+(sl?bdg('Prescreen',GREEN,'#dcfce7'):'')+
   (x.diproses_di&&!picked(x)?bdg('In another PTK',AMBER,'#fffbeb'):'')+((x.lamaran_lain||0)>0?bdg('Applied before','var(--mut)','var(--bg)'):'')+'</div>'+
   '<div style="font-size:11.5px;margin-top:2px">'+esc(lastJob(x))+'</div>'+(meta.length?'<div class="mut" style="font-size:11px;margin-top:2px;display:flex;gap:14px;flex-wrap:wrap">'+meta.map(m=>'<span>'+esc(m)+'</span>').join('')+'</div>':'')+
   (x.reviewed_at?'<div style="font-size:10.5px;color:'+GREEN+';margin-top:3px">✓ Reviewed by '+esc(x.reviewed_by_nama||'HR')+' · '+esc(rD(x.reviewed_at))+'</div>':'')+'</div>'+
   '<div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mut" style="font-size:11px">'+esc(applied(x.created_at))+'</span><span class="mut" style="font-size:11px">'+(x.kode&&!x.created_by?'Career site':'Manual input')+'</span>'+
   '<button type="button" class="cd-star'+(sl?' on':'')+'" data-act="cdstar" data-id="'+esc(x.kode)+'" title="'+(sl?'Prescreened (tap to undo)':'Prescreen')+'" aria-label="'+(sl?'Prescreened (tap to undo)':'Prescreen')+'" '+(canStar(x)?'':'disabled')+'>'+(sl?'★':'☆')+'</button></div></div>'}
 function appPanel(x,P){const nm=full(x),sl=x.status==='shortlisted',ed=!picked(x)&&recCan(K.sl);
  const rev=x.reviewed_at?'<div class="cd-box row" style="background:#f0fdf4;color:'+GREEN+';align-items:center;gap:8px"><span style="flex:1">✓ Reviewed by '+esc(x.reviewed_by_nama||'HR')+' · '+esc(rD(x.reviewed_at))+'</span>'+B('Undo','cdrev',{sm:1,id:x.kode+'|0'})+'</div>':
   '<div class="cd-box" style="background:#fffbeb;border:1px solid #fde68a"><b style="font-size:12px;color:#92400e;display:block">Not reviewed yet</b><span style="font-size:10.5px;color:'+AMBER+'">Read the CV, then mark it so nobody reads it again</span><div style="margin-top:8px">'+B('Mark as reviewed','cdrev',{sm:1,p:1,id:x.kode+'|1'})+'</div></div>';
  const notes=sl?'<div class="cd-box" style="background:#fffbeb;border:1px solid #fde68a"><div class="row" style="align-items:center;gap:6px"><b style="font-size:12px;color:#92400e;flex:1">🔒 Screening notes · internal, not shown to the users</b>'+
   (ed?B(x.catatan_screening?'Edit':'Add notes','cdnote',{sm:1,id:x.kode}):'')+'</div><div style="font-size:12px;margin-top:6px;white-space:pre-wrap">'+
   (x.catatan_screening?esc(x.catatan_screening):'<i class="mut">'+(ed?'No notes yet. Write what you found about this candidate; the Recruitment Asst. Manager / Manager reads them in the Shortlist.':'No notes.')+'</i>')+'</div>'+
   (picked(x)?'<div class="mut small" style="margin-top:6px">In the recruitment process: edit them on the Screening step.</div>':'')+'</div>':'';
  let main='';
  if(x.status==='rejected')main=bad('Rejected'+(x.rejected_by_nama?' by '+esc(x.rejected_by_nama):'')+(x.rejected_at?' · '+esc(rD(x.rejected_at)):'')+': '+esc(x.alasan_reject_nama||'-')+(x.catatan_reject?' · '+esc(x.catatan_reject):''))+(recCan(K.pool)?B('Add to Candidate Pool','cdtopool',{p:1,id:x.kode}):'');
  else if(sl&&recCan(K.sp))main=B(picked(x)?'Open process':'Pick for '+(x.kode_talent_request||'the PTK'),'cdpick',{p:1,id:x.kode,dis:blocked(x)});
  else if(!sl&&recCan(K.sl))main=B('Prescreen','cdsl',{p:1,id:x.kode});
  return '<div class="row" style="gap:10px;align-items:center">'+av(nm,46)+'<div style="min-width:0"><b style="font-size:15px">'+esc(nm||'-')+'</b><div class="mut small">'+esc([lastJob(x),applied(x.created_at)].filter(Boolean).join(' · '))+'</div></div></div>'+
   '<div class="cd-rb" style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px">'+rev+(blocked(x)?warn('ⓘ '+esc(elsewhere(x))+'. One person is processed for one PTK at a time, so Start process is blocked.'):'')+
   fg([['Phone',x.no_hp],['Email',x.email],['Age · domicile',ageCity(x)],['Experience',yrs(x.tahun_pengalaman)],['Education',x.pendidikan_terakhir],['Applied for',x.kode_talent_request]])+
   '<b style="font-size:12px">Last job</b><div class="cd-lb">'+esc(lastJob(x))+'</div>'+notes+'</div>'+
   '<div style="border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px">'+main+'<div class="row" style="gap:6px;flex-wrap:wrap">'+
   B('View CV','cdcv',{sm:1,id:'a|'+x.kode,dis:!x.cv_url})+B('Profile form','cdprof',{sm:1,id:'a|'+x.kode})+
   (!picked(x)&&x.status!=='rejected'&&recCan(K.pool)?B('To pool','cdtopool',{sm:1,id:x.kode}):'')+(!picked(x)&&x.status!=='rejected'&&recCan(K.rej)?B('Reject','cdrej',{sm:1,d:1,id:x.kode}):'')+'</div></div>'}
 function inRow(x){const nm=full(x),cs=x.status_rekrutmen==='in_process'?window.recCurrentSteps(x.steps||x.steps_progress).map(recStepLabel).join(' + '):'';
  return '<div class="cd-irow">'+av(nm,34)+'<div style="min-width:0"><b style="font-size:12.5px;font-weight:600">'+esc(nm||'-')+'</b><div class="mut" style="font-size:10.5px">'+esc(x.email||'-')+'</div></div>'+
   '<div style="font-size:12px">'+esc(x.kode_talent_request||'-')+'</div><div style="font-size:12px;font-weight:600">'+esc(cs||'-')+'</div><div>'+(recCan(K.sp)?B('Open process','cdopen',{sm:1,id:x.kode}):'')+'</div></div>'}
 function poolCard(x,P){const s=poolSrc(x);
  return '<div class="cd-card'+(String(x.id)===P.sel?' on':'')+'" data-act="cdsel" data-id="'+esc(String(x.id))+'">'+av(x.nama,40)+'<div style="flex:1;min-width:0"><div><b style="font-size:13px">'+esc(x.nama||'-')+'</b>'+bdg(s[0],s[1],s[2])+
   (x.blacklisted_at?bdg('Blacklisted',RED,'#fee2e2'):'')+(x.diproses_di?bdg('In another PTK',AMBER,'#fffbeb'):'')+'</div><div style="font-size:11.5px;margin-top:2px">'+esc(x.email||'-')+'</div>'+
   '<div class="mut" style="font-size:11px;margin-top:2px">'+esc(history(x))+'</div></div><span class="mut" style="font-size:11px;white-space:nowrap">in pool since '+esc(rD(x.created_at))+'</span></div>'}
 function poolPanel(x,P){const s=poolSrc(x),bl=!!x.blacklisted_at;
  return '<div class="row" style="gap:10px;align-items:center">'+av(x.nama,46)+'<div style="min-width:0"><b style="font-size:15px">'+esc(x.nama||'-')+'</b><div class="mut small">'+esc(x.email||'')+'</div></div></div>'+
   '<div class="cd-rb" style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px">'+(x.diproses_di?warn(esc(elsewhere(x))+'. Process is possible once that one ends.'):'')+
   fg([['Phone',x.no_hp],['Portal account',x.has_account?'Yes':'None yet'],['In pool since',rD(x.created_at)],['How',s[0]],(x.alasan||{}).nama?['Reason',x.alasan.nama]:null,x.catatan?['Note',x.catatan]:null])+
   '<b style="font-size:12px">History</b><div class="cd-lb">'+esc(history(x))+'</div></div>'+
   '<div style="border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px">'+(!bl&&recCan(K.pool)?B('Process to a PTK','cdproc',{p:1,id:String(x.id),dis:!!x.diproses_di}):'')+
   '<div class="row" style="gap:6px;flex-wrap:wrap">'+B('Profile form','cdprof',{sm:1,id:'p|'+x.id})+(x.cv_url!=null&&x.id!=null?B('View CV','cdcv',{sm:1,id:'p|'+x.id}):'')+
   (!bl&&recCan(K.bl)?B('Blacklist','cdbl',{sm:1,d:1,id:String(x.id)}):bl&&recCan(K.ubl)?B('Remove blacklist','cdubl',{sm:1,id:String(x.id)}):'')+'</div></div>'}

 /* ---------- list actions ---------- */
 ACT.cdtab=k=>{const P=st();P.tab=k;P.pg=1;P.chk=new Set();reload(false)};
 ACT.cdq=v=>{const P=st();P.q=String(v||'').trim();P.pg=1;reload(false)};
 ACT.cdpg=n=>{const P=st();P.pg=Math.max(1,+n||1);reload(false)};
 ACT.cdvac=k=>{const P=st();P.ptk=k||null;P.pg=1;reload(true)};
 ACT.cdqf=k=>{const P=st();P[k]=!P[k];if(k==='fg'&&P.fg)P.ex=0;if(k==='ex'&&P.ex)P.fg=0;P.pg=1;reload(false)};
 ACT.cdsrc=k=>{const P=st();P.src=k;P.pg=1;reload(false)};
 ACT.cdsel=k=>{const P=st();P.sel=k;P.open=1;render()};
 /* narrow screens (≤820px): the selected person opens as a sheet over the list; Close goes back to the list */
 ACT.cdclose=()=>{const P=st();P.open=0;render()};
 ACT.cdchk=k=>{const P=st();P.chk=P.chk||new Set();P.chk.has(k)?P.chk.delete(k):P.chk.add(k);render()};
 ACT.cdbclr=()=>{st().chk=new Set();render()};
 const review=(codes,on)=>rpApi('POST','applied-candidates/review',{kode:codes,reviewed:on});
 ACT.cdbrev=()=>{const P=st(),c=[...P.chk];run('Saving…',async()=>{await review(c,true);P.chk=new Set();reload(true)})};
 ACT.cdbsl=()=>{const P=st(),c=[...P.chk].map(k=>P.rows.find(x=>x.kode===k)).filter(x=>x&&x.status!=='shortlisted');
  run('Saving…',async()=>{for(const x of c){const j=await rpApi('PUT','applied-candidates/'+enc(x.kode),{status:'shortlisted'});toast(j.message||'Data saved successfully')}P.chk=new Set();reload(true)})};
 ACT.cdrev=v=>{const [k,on]=v.split('|');run('Saving…',async()=>{await review([k],on==='1');reload(true)})};
 const setStatus=(k,s)=>run('Saving…',async()=>{const j=await rpApi('PUT','applied-candidates/'+enc(k),{status:s});done(j.message||'Data saved successfully')});
 ACT.cdstar=k=>{const x=(st().rows||[]).find(y=>y.kode===k);if(!x||!canStar(x))return;setStatus(k,x.status==='shortlisted'?'applied':'shortlisted')};
 ACT.cdsl=k=>setStatus(k,'shortlisted');
 ACT.cdcv=v=>{const [t,id]=v.split('|');run('Opening the CV…',async()=>{await recDownload((t==='a'?'applied-candidates/':'talent-pools/')+enc(id)+'/cv','CV-'+id+'.pdf')})};
 ACT.cdopen=k=>openProcess(k);

 /* ---------- small dialogs: reject, screening notes, add to pool from an applicant ---------- */
 let DG=null;
 const frame=(w,body,foot)=>'<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 const hd=(t,s)=>'<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(t)+'</h2>'+(s?'<p class="mut small" style="margin:2px 0 12px">'+esc(s)+'</p>':'');
 const errL=()=>DG&&DG.err?'<div class="err" role="alert" style="margin-top:8px">'+esc(DG.err)+'</div>':'';
 const reasonSel=(id,chg)=>{const d=DG;return '<label class="lbl" style="display:block"><span>Reason *</span><select id="'+id+'" data-chg="'+chg+'" style="width:100%"'+(d.rs?'':' disabled')+'><option value="">'+(d.rs?'Choose a reason':'Loading…')+'</option>'+
  (d.rs||[]).map(a=>'<option value="'+esc(a.kode)+'"'+(a.kode===d.al?' selected':'')+'>'+esc(a.nama)+(a.wajib_catatan?' — Write the reason in the notes':'')+'</option>').join('')+'</select></label>'};
 const needNote=()=>{const a=(DG.rs||[]).find(x=>x.kode===DG.al);return !!(a&&a.wajib_catatan)};
 const loadReasons=kat=>{const me=DG;rpApi('GET','alasan/dropdown?kategori='+kat).then(j=>{if(DG===me){me.rs=j.data||[];render()}},e=>{if(DG===me){me.rs=[];me.err=e.message;render()}})};
 CHG.cddal=el=>{if(DG){DG.al=el.value;DG.err='';render()}};
 RECINP.cddn=el=>{if(DG)DG.note=el.value};
 ACT.cddx=()=>{DG=null;S.modal=null;render()};
 ACT.cdrej=k=>{const x=(st().rows||[]).find(y=>y.kode===k);if(!x)return;DG={k:'rej',kode:k,nm:full(x),al:'',note:''};S.modal={k:'cddg'};render();loadReasons('reject')};
 ACT.cdtopool=k=>{const x=(st().rows||[]).find(y=>y.kode===k);if(!x)return;DG={k:'topool',kode:k,x,al:'',note:''};S.modal={k:'cddg'};render();loadReasons('pool')};
 ACT.cdnote=k=>{const x=(st().rows||[]).find(y=>y.kode===k);if(!x)return;DG={k:'note',kode:k,nm:full(x),note:x.catatan_screening||''};S.modal={k:'cddg'};render()};
 {const _m83=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cddg'||!DG)return _m83();const d=DG,nr=d.k!=='note'&&needNote();
  if(d.k==='rej')return frame(560,hd('Reject Applicant',d.nm+' moves to Rejected; you can still add them to the candidate pool later')+reasonSel('cd_dal','cddal')+
   '<label class="lbl" style="display:block;margin-top:10px"><span>Notes'+(nr?' *':'')+'</span><textarea id="cd_dn" rows="3" style="width:100%" data-recinp="cddn" placeholder="'+(nr?'Write the reason':'')+'">'+esc(d.note)+'</textarea></label>'+errL(),B('Cancel','cddx')+B('Reject','cddgo',{d:1}));
  if(d.k==='note')return frame(760,hd('Screening Notes',d.nm+' · only recruiters and the Recruitment Asst. Manager / Manager see them, never the users in MSS')+
   '<label class="lbl" style="display:block"><span>Screening notes (internal)</span><textarea id="cd_dn" rows="14" maxlength="10000" style="width:100%" data-recinp="cddn" placeholder="What you found about this candidate (CV, call, background).">'+esc(d.note)+'</textarea></label>'+errL(),B('Cancel','cddx')+B('Save','cddgo',{p:1}));
  const x=d.x;
  return frame(820,hd('Add to Candidate Pool','People kept for future vacancies')+
   '<div class="cd-fg" style="grid-template-columns:1fr 1fr">'+[['Name *',full(x)],['Email *',x.email],['Phone',x.no_hp],['Employee Request (PTK)',x.kode_talent_request]].map(([l,v])=>'<label class="lbl"><span>'+l+'</span><input value="'+esc(v||'')+'" disabled style="width:100%"></label>').join('')+'</div>'+
   '<b style="display:block;margin:6px 0 8px;font-size:13px">Why in the candidate pool</b>'+reasonSel('cd_dal','cddal')+
   '<label class="lbl" style="display:block;margin-top:10px"><span>Notes'+(nr?' *':'')+'</span><textarea id="cd_dn" rows="3" maxlength="1000" style="width:100%" data-recinp="cddn" placeholder="'+(nr?'Write the reason':'e.g. available after the bonus in March')+'">'+esc(d.note)+'</textarea></label>'+
   '<div class="cd-box" style="background:#eff6ff;color:#1d4ed8;margin-top:12px">A person already blacklisted (same email, or same KTP number + birth date) stays blacklisted.</div>'+errL(),B('Cancel','cddx')+B('Save','cddgo',{p:1}))}}
 ACT.cddgo=()=>{const d=DG;if(!d)return;const n=(d.note||'').trim();
  if(d.k==='note'){if(n&&n.length<10){d.err='Write at least 10 characters';render();return}
   return run('Saving…',async()=>{const j=await rpApi('PUT','applied-candidates/'+enc(d.kode),{catatan_screening:n||null});DG=null;S.modal=null;done(j.message||'Data saved successfully')})}
  if(!d.al){d.err='Reason is required';render();return}
  if(needNote()&&!n){d.err=d.k==='rej'?'Notes is required for this reason.':'Notes are required for this reason.';render();return}
  run('Saving…',async()=>{try{const j=d.k==='rej'?await rpApi('POST','applied-candidates/'+enc(d.kode)+'/reject',{kode_alasan:d.al,catatan:n||null}):
    await rpApi('POST','applied-candidates/'+enc(d.kode)+'/to-pool',Object.assign({kode_alasan:d.al,active:true},n?{catatan:n}:{}));
   DG=null;S.modal=null;if(d.k==='rej')st().sel=null;done(j.message||'Data saved successfully')}catch(e){d.err=e.message;render()}})};

 /* ---------- pick an applicant for its PTK (Start Recruitment Process) and the Portal 2 account ---------- */
 let ACC=null;
 const showAccount=a=>{if(!a)return;ACC=a;S.modal={k:'cdacc'};render()};
 {const _m83b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cdacc'||!ACC)return _m83b();const a=ACC;
  const row=(l,v,cp)=>'<div class="row" style="align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)"><span class="mut small" style="width:140px">'+l+'</span><b style="flex:1;font-weight:600;word-break:break-all">'+esc(v||'-')+'</b>'+(cp?B('Copy','cdcopy',{sm:1,id:cp}):'')+'</div>';
  const foot={sent:'The login was e-mailed to the candidate.',queued:'The login e-mail is being sent to the candidate.',failed:'The e-mail could not be sent: give this login to the candidate. The password only shows while it is temporary.'}[a.email_status]||'Give this login to the candidate; the password only shows while it is temporary.';
  return frame(520,hd('Portal 2 Account','')+row('Email',a.email,'e')+row('Temporary password',a.password||'Already changed by the candidate',a.password?'p':'')+row('Expires',a.expired_at?rD(a.expired_at):'-')+'<p class="mut small" style="margin:12px 0 0">'+foot+'</p>',B('Close','cdaccx'))}}
 ACT.cdcopy=w=>{const a=ACC;if(!a)return;const v=w==='e'?a.email:a.password;if(navigator.clipboard)navigator.clipboard.writeText(v||'').then(()=>toast(w==='e'?'Email copied':'Password copied'),()=>toast('Copy is not allowed here.','err'))};
 ACT.cdaccx=()=>{ACC=null;S.modal=null;render();const n=ACC_NEXT;ACC_NEXT=null;if(n)n()};
 let ACC_NEXT=null;
 ACT.cdpick=k=>run('Checking…',async()=>{const j=await rpApi('GET','applied-candidates/'+enc(k)),a=j.data||{};if(a.candidate&&a.candidate.kode)return openProcess(a.candidate.kode);
  const nm=full(a)||k;
  recAsk({t:'Start Recruitment Process',msg:'Pick <b>'+esc(nm)+'</b> as a candidate? The steps follow the recruitment template of the PTK, and the candidate portal login is e-mailed to the candidate.',ok:'Start Process',
   go:()=>run('Starting the process…',async()=>{const r=await rpApi('POST','candidates',{kode_applied_candidate:k});toast(r.message||'Data saved successfully');reload(true);showAccount((r.data||{}).account)})})});

 /* ---------- blacklist ---------- */
 const poolRow=id=>(st().rows||[]).find(x=>String(x.id)===String(id));
 ACT.cdbl=id=>{const x=poolRow(id);if(!x)return;recAsk({t:'Blacklist',d:1,ok:'Blacklist',msg:'Blacklist "'+esc(x.nama||'')+'"? Every row of this person (same email, or same KTP number + birth date) is blacklisted and the email can no longer apply.',
  go:()=>run('Saving…',async()=>{const j=await rpApi('POST','talent-pools/'+enc(id)+'/blacklist',{});done(j.message||'Data saved successfully')})})};
 ACT.cdubl=id=>{const x=poolRow(id);if(!x)return;recAsk({t:'Remove Blacklist',ok:'Remove',msg:'Remove "'+esc(x.nama||'')+'" from the blacklist? Every row of this person (same email, or same KTP number + birth date) is cleared.',
  go:()=>run('Saving…',async()=>{const j=await rpApi('DELETE','talent-pools/'+enc(id)+'/blacklist');done(j.message||'Data saved successfully')})})};

 /* ---------- profile form (read only) ---------- */
 let PF=null;
 const PFF=[['nama_depan','First Name'],['nama_belakang','Last Name'],['email','Email'],['no_hp','Phone'],['tanggal_lahir','Birth Date','d'],['kode_domisili','Domicile','prov'],['kode_sumber_kandidat','Source Info','src'],
  ['is_fresh_graduate','Fresh Graduate','yn'],['pendidikan_terakhir','Last Education'],['tahun_pengalaman','Years of Experience','n'],['posisi_pengalaman','Last Position'],['perusahaan_terakhir','Last Company'],['created_at','Applied On','d']];
 let SRCN=null;
 ACT.cdprof=v=>{const [t,id]=v.split('|'),x=t==='a'?(st().rows||[]).find(y=>y.kode===id):poolRow(id);if(!x)return;const code=t==='a'?id:x.kode_applied_candidate;
  PF={t:(t==='a'?full(x):x.nama)||'Profile Form',busy:!!code,d:null,fb:t==='p'?x:null};S.modal={k:'cdpf'};render();if(!code)return;const me=PF;
  Promise.all([rpApi('GET','applied-candidates/'+enc(code)).then(j=>j.data,e=>e.status===404?null:Promise.reject(e)),SRCN?null:rpApi('GET','sumber-kandidat?aktif=1').then(j=>{SRCN={};(j.data||[]).forEach(s=>{SRCN[s.kode]=s.nama})},()=>{SRCN={}})])
   .then(([d])=>{if(PF===me){me.d=d;me.busy=false;render()}},e=>{if(PF===me){me.busy=false;me.err=e.message;render()}})};
 {const _m83c=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cdpf'||!PF)return _m83c();const p=PF;
  const fmt=(v,f)=>v==null||v===''?'-':f==='d'?rD(v):f==='prov'?prov(v):f==='src'?((SRCN||{})[v]||v):f==='yn'?(v?'Yes':'No'):f==='n'?String(+v):String(v);
  const grid=items=>'<div class="cd-fg" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">'+items.map(([l,v])=>'<div><span>'+l+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>';
  let body;
  if(p.busy)body='<p class="mut">Loading…</p>';else if(p.err)body='<div class="banner" role="alert">'+esc(p.err)+'</div>';
  else if(p.d)body='<b style="font-size:13px">Applied</b>'+grid(PFF.map(([k,l,f])=>[l,fmt(p.d[k],f)]));
  else if(p.fb)body='<div class="cd-box" style="background:#eff6ff;color:#1d4ed8">Entered by HR (manual input): there is no profile form from the job portal.</div><b style="font-size:13px">Candidate Pool</b>'+
   grid([['Name',p.fb.nama||'-'],['Email',p.fb.email||'-'],['Phone',p.fb.no_hp||'-'],['Birth Date',fmt(p.fb.tanggal_lahir,'d')],['KTP Number',p.fb.no_identitas||'-']]);
  else body='<p class="mut" style="text-align:center;padding:20px">No profile form data.</p>';
  return frame(820,hd(p.t,'Profile form filled in by the candidate on the job portal')+body,B('Close','cdpfx'))}}
 ACT.cdpfx=()=>{PF=null;S.modal=null;render()};
 /* the same dialog from other screens (Shortlist): load() gives the applicant row or null */
 window.recProfileForm=(t,load)=>{PF={t:t||'Profile Form',busy:true,d:null,fb:null};S.modal={k:'cdpf'};render();const me=PF;
  Promise.all([load(),SRCN?null:rpApi('GET','sumber-kandidat?aktif=1').then(j=>{SRCN={};(j.data||[]).forEach(s=>{SRCN[s.kode]=s.nama})},()=>{SRCN={}})])
   .then(([d])=>{if(PF===me){me.d=d;me.busy=false;render()}},e=>{if(PF===me){me.busy=false;toast(esc(e.message),'err');render()}})};

 /* ---------- Manual Input to pool (the career-site form) ---------- */
 let MF=null;
 const EDU=['SMA/SMK','D3','D4','S1','S2','S3'];
 const yday=()=>{const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 ACT.cdman=()=>{MF={v:{is_fresh_graduate:false},e:{},src:null,rs:null};S.modal={k:'cdman'};render();const me=MF;
  Promise.all([rpApi('GET','sumber-kandidat?aktif=1').then(j=>j.data||[],()=>[]),rpApi('GET','alasan/dropdown?kategori=pool').then(j=>j.data||[],()=>[]),loadProv()]).then(([s,r])=>{if(MF===me){me.src=s;me.rs=r;render()}})};
 const mv=()=>MF.v;
 const inp=(k,l,o={})=>{const v=mv()[k],e=MF.e[k];return '<label class="lbl" style="display:block"><span>'+l+(o.req?' *':'')+'</span>'+
  (o.sel?'<select data-chg="cdmf" data-k="'+k+'" style="width:100%"'+(o.sel.length?'':' disabled')+'><option value="">'+(o.ph||'Choose')+'</option>'+o.sel.map(([a,b])=>'<option value="'+esc(a)+'"'+(String(v||'')===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select>':
   o.pick?'<button type="button" class="btn" style="width:100%;justify-content:flex-start" data-act="'+o.pick+'">'+esc(o.show||'Choose')+'</button>':
   '<input '+(o.type?'type="'+o.type+'" ':'')+(o.max?'maxlength="'+o.max+'" ':'')+(o.attr||'')+' data-recinp="cdmf" data-k="'+k+'" value="'+esc(v==null?'':v)+'" placeholder="'+esc(o.ph||'')+'" style="width:100%">')+
  (e?'<span class="err" style="display:block;font-size:11.5px">'+esc(e)+'</span>':'')+'</label>'};
 RECINP.cdmf=el=>{if(MF){MF.v[el.dataset.k]=el.value;if(MF.e[el.dataset.k]){MF.e[el.dataset.k]='';}}};
 CHG.cdmf=el=>{if(!MF)return;MF.v[el.dataset.k]=el.value;MF.e[el.dataset.k]='';render()};
 CHG.cdmfcv=el=>{if(!MF)return;const f=el.files&&el.files[0];if(f&&!/\.pdf$/i.test(f.name)){MF.e.cv='Choose a PDF file';MF.cv=null}else{MF.cv=f||null;MF.e.cv=''}render()};
 ACT.cdmffr=()=>{if(MF){MF.v.is_fresh_graduate=!MF.v.is_fresh_graduate;render()}};
 ACT.cdmfpos=()=>recPick({t:'Last Position',search:async q=>[['__others__','Others (type manually)']].concat(((await rpApi('GET','posisi/dropdown?search='+enc(q))).data||[]).map(p=>[p.kode,'('+p.kode+') '+p.nama])),
  done:(v,l)=>{MF.v.kode_posisi=v;MF.v.pos_label=l;MF.e.kode_posisi='';render()}});
 ACT.cdmfptk=()=>recPick({t:'Employee Request (PTK)',search:async q=>[['','None']].concat(((await rpApi('GET','talent-requests/dropdown?all=1&search='+enc(q))).data||[]).map(p=>[p.kode,p.kode+' · '+(p.nama||p.posisi||'-')+(p.department?' · '+p.department:'')+(p.open===false?' · Closed':'')])),
  done:async(v,l)=>{const m=MF;m.v.talent_request_id=v||null;m.v.ptk_label=v?l:'';render();if(!v)return;
   try{const d=(await rpApi('GET','talent-requests/'+enc(v))).data||{};if(MF!==m)return;
    if(!m.v.nama_jabatan_ptk||m.auto_j){m.v.nama_jabatan_ptk=(d.posisi||{}).nama||'';m.auto_j=1}if(!m.v.nama_organisasi_ptk||m.auto_o){m.v.nama_organisasi_ptk=(d.department||{}).nama||'';m.auto_o=1}render()}catch(e){}}});
 RECINP.cdmfj=el=>{if(MF){MF.v.nama_jabatan_ptk=el.value;MF.auto_j=0}};
 RECINP.cdmfo=el=>{if(MF){MF.v.nama_organisasi_ptk=el.value;MF.auto_o=0}};
 {const _m83d=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cdman'||!MF)return _m83d();const v=mv(),fr=!!v.is_fresh_graduate,ra=(MF.rs||[]).find(a=>a.kode===v.kode_alasan),nr=!!(ra&&ra.wajib_catatan);
  const g='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 14px">';
  return frame(820,hd('Add to Candidate Pool','Fill in the same data a candidate gives when applying on the career site')+
   '<b style="display:block;margin:4px 0 8px;font-size:13px">Candidate</b>'+g+inp('nama_depan','First Name',{req:1,max:100})+inp('nama_belakang','Last Name',{max:100})+inp('email','Email',{req:1,type:'email'})+
   inp('no_hp','Phone',{req:1,max:20,type:'tel'})+inp('tanggal_lahir','Birth Date',{req:1,type:'date',attr:'max="'+yday()+'"'})+inp('no_identitas','KTP Number (optional)',{max:30,attr:'inputmode="numeric"'})+
   inp('kode_domisili','Domicile (Province)',{req:1,sel:Object.keys(PROV||{}).map(k=>[k,PROV[k]])})+inp('kode_sumber_kandidat','Source Info',{req:1,sel:(MF.src||[]).map(s=>[s.kode,s.nama])})+
   inp('pendidikan_terakhir','Last Education',{req:1,sel:EDU.map(e=>[e,e])})+
   '<label class="cd-ck" style="align-self:end"><input type="checkbox" '+(fr?'checked':'')+' data-act="cdmffr"> Fresh Graduate</label>'+
   (fr?'':inp('tahun_pengalaman','Years of Experience',{req:1,attr:'inputmode="decimal"'})+inp('kode_posisi','Last Position',{req:1,pick:'cdmfpos',show:v.pos_label||'Choose'})+
    (v.kode_posisi==='__others__'?inp('posisi_pengalaman','Last Position (Others)',{req:1,max:100,ph:'Type the position'}):'')+inp('perusahaan_terakhir','Last Company',{max:150}))+
   '<label class="lbl" style="display:block"><span>CV (PDF) *</span><input type="file" accept="application/pdf,.pdf" data-chg="cdmfcv" style="width:100%">'+(MF.cv?'<span class="mut small">'+esc(MF.cv.name)+'</span>':'')+(MF.e.cv?'<span class="err" style="display:block;font-size:11.5px">'+esc(MF.e.cv)+'</span>':'')+'</label></div>'+
   '<b style="display:block;margin:16px 0 8px;font-size:13px">Kept for</b>'+g+inp('talent_request_id','Employee Request (PTK)',{pick:'cdmfptk',show:v.ptk_label||'Choose'})+'<span></span>'+
   '<label class="lbl" style="display:block"><span>Position (PTK) *</span><input maxlength="100" data-recinp="cdmfj" value="'+esc(v.nama_jabatan_ptk||'')+'" style="width:100%">'+(MF.e.nama_jabatan_ptk?'<span class="err" style="display:block;font-size:11.5px">'+esc(MF.e.nama_jabatan_ptk)+'</span>':'')+'</label>'+
   '<label class="lbl" style="display:block"><span>Organization (PTK) *</span><input maxlength="100" data-recinp="cdmfo" value="'+esc(v.nama_organisasi_ptk||'')+'" style="width:100%">'+(MF.e.nama_organisasi_ptk?'<span class="err" style="display:block;font-size:11.5px">'+esc(MF.e.nama_organisasi_ptk)+'</span>':'')+'</label></div>'+
   '<b style="display:block;margin:16px 0 8px;font-size:13px">Why in the candidate pool</b>'+g+inp('kode_alasan','Reason',{req:1,sel:(MF.rs||[]).map(a=>[a.kode,a.nama+(a.wajib_catatan?' — Write the reason in the notes':'')])})+
   inp('catatan','Notes',{req:nr,max:1000,ph:nr?'Write the reason':'e.g. available after the bonus in March'})+'</div>'+
   '<div class="cd-box" style="background:#eff6ff;color:#1d4ed8;margin-top:12px">A person already blacklisted (same email, or same KTP number + birth date) stays blacklisted.</div>'+(MF.err?'<div class="err" role="alert">'+esc(MF.err)+'</div>':''),
   B('Cancel','cdmfx')+B('Save','cdmfgo',{p:1}))}}
 ACT.cdmfx=()=>{MF=null;S.modal=null;render()};
 ACT.cdmfgo=()=>{const m=MF;if(!m)return;const v=m.v,t=k=>String(v[k]==null?'':v[k]).trim(),E={},fr=!!v.is_fresh_graduate;
  if(!t('nama_depan'))E.nama_depan='First name is required';
  if(!t('email'))E.email='Email is required';else if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('email')))E.email='Invalid email address';
  if(!t('no_hp'))E.no_hp='Phone number is required';else if(!/^\+?[0-9]{8,15}$/.test(t('no_hp')))E.no_hp='Use digits only, e.g. 081234567890';
  if(!t('tanggal_lahir'))E.tanggal_lahir='Birth Date is required';
  if(t('no_identitas')&&!/^[0-9]+$/.test(t('no_identitas')))E.no_identitas='Use digits only';
  if(!t('kode_domisili'))E.kode_domisili='Domicile (Province) is required';
  if(!t('kode_sumber_kandidat'))E.kode_sumber_kandidat='Source Info is required';
  if(!t('pendidikan_terakhir'))E.pendidikan_terakhir='Last education is required';
  if(!fr){const n=recNum(v.tahun_pengalaman);if(n==null||isNaN(n))E.tahun_pengalaman='Years of experience is required';
   if(!t('kode_posisi'))E.kode_posisi='Last Position is required';else if(v.kode_posisi==='__others__'&&!t('posisi_pengalaman'))E.posisi_pengalaman='Type the last position'}
  if(!m.cv)E.cv='CV is required';
  if(!t('nama_jabatan_ptk'))E.nama_jabatan_ptk='Position is required';
  if(!t('nama_organisasi_ptk'))E.nama_organisasi_ptk='Organization is required';
  const ra=(m.rs||[]).find(a=>a.kode===v.kode_alasan);if(!t('kode_alasan'))E.kode_alasan='Reason is required';else if(ra&&ra.wajib_catatan&&!t('catatan'))E.catatan='Notes are required for this reason.';
  m.e=E;if(Object.keys(E).length){m.err='Check the fields marked in red.';render();return}m.err='';
  const nul=x=>x===''?null:x,body={nama_jabatan_ptk:t('nama_jabatan_ptk'),nama_organisasi_ptk:t('nama_organisasi_ptk'),talent_request_id:v.talent_request_id||null,
   nama:(t('nama_depan')+' '+t('nama_belakang')).trim(),email:t('email'),no_hp:t('no_hp'),no_identitas:nul(t('no_identitas')),tanggal_lahir:t('tanggal_lahir'),kode_alasan:t('kode_alasan'),catatan:nul(t('catatan')),
   nama_depan:t('nama_depan'),nama_belakang:nul(t('nama_belakang')),kode_domisili:t('kode_domisili'),kode_sumber_kandidat:t('kode_sumber_kandidat'),pendidikan_terakhir:t('pendidikan_terakhir'),
   is_fresh_graduate:fr,tahun_pengalaman:fr?0:(recNum(v.tahun_pengalaman)||0),kode_posisi:fr||v.kode_posisi==='__others__'?null:v.kode_posisi,
   posisi_pengalaman:fr||v.kode_posisi!=='__others__'?null:t('posisi_pengalaman'),perusahaan_terakhir:fr?null:nul(t('perusahaan_terakhir')),is_manual_input:true,active:true};
  run('Saving…',async()=>{try{body._files={cv:await recFile64(m.cv)};const j=await rpApi('POST','talent-pools',body);MF=null;S.modal=null;done(j.message||'Data saved successfully')}catch(e){m.err=e.message;render()}})};

 /* ---------- Process to a PTK (a pool row) ---------- */
 let PR=null;
 ACT.cdproc=id=>{const x=poolRow(id);if(!x)return;PR={x,q:'',list:null,ptk:null,acc:false,v:{no_hp:x.no_hp||''}};S.modal={k:'cdproc'};render();prList()};
 const prList=async()=>{const me=PR;me.list=null;render();
  try{const q=me.q?'&text='+enc(me.q):'',[a,b]=await Promise.all(['posted','approved'].map(s=>rpApi('GET','talent-requests?page=1&per_page=50&status='+s+q)));if(PR!==me)return;
   let L=(a.data||[]).concat(b.data||[]);const own=me.x.talent_request_id;if(own)L=L.filter(p=>p.kode===own).concat(L.filter(p=>p.kode!==own));me.list=L}catch(e){if(PR===me){me.list=[];me.err=e.message}}if(PR===me)render()};
 const cont=()=>PR&&PR.ptk&&PR.x.pool_source==='released'&&PR.x.kode_candidate&&PR.ptk===PR.x.talent_request_id;
 {const _m83e=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cdproc'||!PR)return _m83e();const p=PR,x=p.x,dim=!!x.diproses_di,ptk=(p.list||[]).find(y=>y.kode===p.ptk),c=cont(),needs=x.needs||[];
  const opt=y=>{const seats=y.jumlah_kebutuhan||1,open=Math.max(0,Math.min(seats,seats-((y.counts||{}).hired||0))),same=x.pool_source==='released'&&x.kode_candidate&&y.kode===x.talent_request_id;
   return '<div class="cd-opt'+(p.ptk===y.kode?' on':'')+(dim?' dim':'')+'" role="radio" aria-checked="'+(p.ptk===y.kode)+'" tabindex="0" data-act="cdprpick" data-id="'+esc(y.kode)+'"><div class="row" style="gap:8px"><b style="flex:1;font-size:13px">'+esc(((y.posisi||{}).nama||'-')+' · '+y.kode)+'</b>'+
    '<span class="mut small">'+open+' of '+seats+' seat'+(seats===1?'':'s')+' open</span></div><div class="mut small">'+esc([(y.lokasi||{}).nama,(y.perusahaan||{}).nama,y.recruiter&&y.recruiter.nama?'recruiter '+y.recruiter.nama:''].filter(Boolean).join(' · '))+'</div>'+
    '<div class="small" style="margin-top:4px;color:'+(same?GREEN:'#1d4ed8')+'">● '+(same?'Same PTK: continues at '+esc(x.failed_step?recStepLabel(x.failed_step):'the step that failed'):'New candidate, starts at Screening')+'</div></div>'};
  const need=p.ptk&&!c&&needs.length?'<p class="mut small" style="margin:10px 0 6px">Entered by hand: complete the applicant data</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+
   (needs.includes('kode_domisili')?'<label class="lbl"><span>Domicile (Province) *</span><select data-chg="cdprv" data-k="kode_domisili" style="width:100%"><option value="">Choose</option>'+Object.keys(PROV||{}).map(k=>'<option value="'+esc(k)+'"'+(p.v.kode_domisili===k?' selected':'')+'>'+esc(PROV[k])+'</option>').join('')+'</select></label>':'')+
   (needs.includes('no_hp')?'<label class="lbl"><span>Phone Number *</span><input type="tel" data-recinp="cdprv" data-k="no_hp" value="'+esc(p.v.no_hp||'')+'" style="width:100%"></label>':'')+
   (needs.includes('kode_sumber_kandidat')?'<label class="lbl"><span>Source Name *</span><select data-chg="cdprv" data-k="kode_sumber_kandidat" style="width:100%"><option value="">Choose</option>'+(p.src||[]).map(s=>'<option value="'+esc(s.kode)+'"'+(p.v.kode_sumber_kandidat===s.kode?' selected':'')+'>'+esc(s.nama)+'</option>').join('')+'</select></label>':'')+'</div>':'';
  const sum=ptk?'<div class="cd-sum"><b class="cd-sl" style="margin:0">What happens</b>'+
   '<div>'+esc(c?x.nama+' goes back to '+ptk.kode+' as the same candidate; '+(x.failed_step?recStepLabel(x.failed_step):'the failed step')+' opens again.':x.nama+' becomes a new candidate for '+ptk.kode+' and starts at Screening.')+'</div>'+
   '<div>'+(c?'Earlier results stay on the candidate.':'The earlier application and portal profile are copied over.')+'</div>'+
   '<div>'+esc(x.has_account?'The existing portal account is linked to this PTK.':p.acc?'A portal account is created and the login is emailed to '+(x.email||'the candidate')+'.':'No portal account: HR fills the forms and uploads the documents.')+'</div>'+
   '<div>'+esc('Removed from the pool and shown in Recruitment Process for '+(ptk.recruiter&&ptk.recruiter.nama||'the PTK recruiter')+'.')+'</div></div>':'';
  return frame(600,hd('Process to a PTK',[x.nama,x.nama_jabatan_ptk].filter(Boolean).join(' · '))+
   (dim?bad('This person is '+esc(elsewhere(x).replace(/^./,m=>m.toLowerCase()))+'. One person is processed for one PTK at a time, so Process is not possible now.'):'')+
   '<div class="cd-step on"><i>1</i>Choose the PTK</div><form data-sub="cdprq"><input name="q" type="search" placeholder="Search open PTK, position or location" value="'+esc(p.q)+'" style="width:100%;margin-bottom:8px" aria-label="Search open PTK, position or location"></form>'+
   (p.list==null?'<p class="mut small">Loading…</p>':p.list.length?p.list.map(opt).join(''):'<p class="mut small">No open PTK of yours. Only approved and posted PTKs take candidates.</p>')+need+
   '<div class="cd-step'+(p.ptk?' on':'')+'"><i>2</i>Portal account</div>'+(x.has_account?good('Already has a portal account ('+esc(x.email||'-')+'); it is linked to the PTK you choose. Password unchanged.'):
    '<label class="cd-opt'+(p.acc?' on':'')+'" style="display:flex;gap:10px"><input type="checkbox" '+(p.acc?'checked':'')+' data-act="cdpracc"><span><b style="font-size:13px;display:block">Create a portal account and email the login</b><span class="mut small">'+
    (p.acc?'The candidate fills in the forms and uploads the documents.':'Leave unticked and HR fills the candidate forms and uploads the documents.')+'</span></span></label>')+sum+(p.err?'<div class="err" role="alert" style="margin-top:8px">'+esc(p.err)+'</div>':''),
   B('Cancel','cdprx')+B(p.ptk?'Process to '+p.ptk:'Choose a PTK first','cdprgo',{p:1,dis:!p.ptk||dim}))}}
 ACT.cdprq=q=>{if(PR){PR.q=String(q||'').trim();prList()}};
 ACT.cdprpick=k=>{const p=PR;if(!p)return;p.ptk=k;p.err='';render();if((p.x.needs||[]).includes('kode_sumber_kandidat')&&!p.src)rpApi('GET','sumber-kandidat?aktif=1').then(j=>{if(PR===p){p.src=j.data||[];render()}},()=>{});if((p.x.needs||[]).includes('kode_domisili'))loadProv().then(()=>{if(PR===p)render()})};
 ACT.cdpracc=()=>{if(PR){PR.acc=!PR.acc;render()}};
 CHG.cdprv=el=>{if(PR){PR.v[el.dataset.k]=el.value;render()}};
 RECINP.cdprv=el=>{if(PR)PR.v[el.dataset.k]=el.value};
 ACT.cdprx=()=>{PR=null;S.modal=null;render()};
 ACT.cdprgo=()=>{const p=PR;if(!p||!p.ptk)return;const x=p.x,needs=x.needs||[],c=cont(),miss=[];if(!p.ptk)miss.push('the PTK');
  if(!c){if(needs.includes('kode_domisili')&&!p.v.kode_domisili)miss.push('domicile');if(needs.includes('no_hp')&&!String(p.v.no_hp||'').trim())miss.push('phone number');if(needs.includes('kode_sumber_kandidat')&&!p.v.kode_sumber_kandidat)miss.push('source')}
  if(miss.length){p.err='Fill in '+miss.join(', ')+'.';render();return}
  const body={kode_talent_request:p.ptk};if(!x.has_account)body.create_account=!!p.acc;if(p.v.kode_domisili)body.kode_domisili=p.v.kode_domisili;
  if(needs.includes('no_hp'))body.no_hp=String(p.v.no_hp||'').trim();if(p.v.kode_sumber_kandidat)body.kode_sumber_kandidat=p.v.kode_sumber_kandidat;
  run('Processing…',async()=>{try{const j=await rpApi('POST','talent-pools/'+enc(x.id)+'/process',body),d=j.data||{};PR=null;S.modal=null;toast(j.message||'Data saved successfully');reload(true);
   const next=()=>{if(d.kode_candidate)openProcess(d.kode_candidate)};if(d.account){ACC_NEXT=next;showAccount(d.account)}else next()}catch(e){p.err=e.message;render()}})};

 /* a search box sends on Enter (no inline handler: the page allows no inline script) */
 SUB.cdq=()=>{const q=document.querySelector('form[data-sub="cdq"] [name=q]');ACT.cdq(q?q.value:'')};SUB.cdprq=()=>{const q=document.querySelector('form[data-sub="cdprq"] [name=q]');ACT.cdprq(q?q.value:'')};
}

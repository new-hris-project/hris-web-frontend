/* ===== Recruitment activities from the candidate portal (the user, 05-12-2026) =====
   HR works only in 3200; the candidates use the portal of the colleague. These screens read and change the data of the portal
   through /hris-api/recruitment-portal/... (the server checks the menu right and sends the NIK of the user; see config/hris_portal.php).
   A screen is shown once it is connected (RPON); the other recruitment activities stay hidden (56-hris-new.js). */
const RPON=['/recruitment_employee_request'],RPX={};
{const _canMenu67=canMenu;canMenu=function(r){if(RPON.includes(r)&&SRV.me){const M=SRV.me.menus;return M===null||!!(M||{})[r]}return _canMenu67.apply(this,arguments)};
 RPON.forEach(r=>{if(IDX_R[r])IDX_R[r].hid=0;LIVE.add(r)});
 /* first, before the own Employee Request module of HRIS (43-hris-modules.js), which the portal replaces */
 const _page67=page;page=function(){const r=S.v;return RPX[r]&&SRV.ready&&S.auth&&canMenu(r)?RPX[r](r):_page67.apply(this,arguments)}}

/* the whole answer of the portal (the list has its meta, counts and summary next to data) */
/* One screen asks the same thing from several parts (the candidate, the masters): the same GET within 2 seconds shares one answer, each
   caller with its own copy. Anything that writes empties it, so a screen never reads data from before its own change (17-12-2026) */
const RPGET=new Map();
function rpApi(method,path,body){
 if(method!=='GET')return rpSend(method,path,body).finally(()=>RPGET.clear());
 const now=Date.now(),old=RPGET.get(path);if(old&&now-old.at<2000)return old.p.then(x=>structuredClone(x));
 RPGET.forEach((v,k)=>{if(now-v.at>=2000)RPGET.delete(k)});
 const p=rpSend(method,path);RPGET.set(path,{at:now,p});p.catch(()=>{if((RPGET.get(path)||{}).p===p)RPGET.delete(path)});return p.then(x=>structuredClone(x))}
async function rpSend(method,path,body){let r,j=null;
 try{r=await fetch('/hris-api/recruitment-portal/'+path,{method,credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:Object.assign({Accept:'application/json'},method==='GET'?{}:{'Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''}),body:method==='GET'?undefined:JSON.stringify(body||{})});j=await r.json()}
 catch(x){throw new Error('HRIS cannot be reached. Check the HRIS server, then try again.')}
 if(r.status===401&&j&&j.code){SRV.ready=false;location.replace('/');throw new Error('Your session ended.')}
 if(r.ok&&j&&j.success!==false)return j;
 // the portal sends its rule messages as data {field:[msg]} with message "<Label> validation failed." (ApiRequest::failedValidation)
 const pv=j&&!j.errors&&/validation failed\.?$/.test(String(j.message||''))&&j.data&&typeof j.data==='object'&&!Array.isArray(j.data)?j.data:null;
 const E=(j&&j.errors)||pv||{},f=Object.keys(E).find(k=>[].concat(E[k])[0]),er=new Error((f&&[].concat(E[f])[0])||(j&&j.message)||'Something went wrong. Try again.');er.status=r.status;er.data=j&&j.data;er.fields=E;throw er}
const rpDate=v=>v?String(v).slice(0,10).split('-').reverse().join('-'):'';
const rpWho=p=>p?esc(p.nama||'')+(p.nik?' <span class="mut small">'+esc(p.nik)+'</span>':''):'<span class="mut">—</span>';

/* ---------- Employee Request (PTK): filed by the managers in ESS (MSS), approved there, checked by OD and handled by HR here ---------- */
{const R='/recruitment_employee_request';
 const ST={waiting_approval:'Waiting approval',waiting_od:'Waiting OD',rejected:'Rejected',rejected_od:'Rejected by OD',cancelled:'Cancelled',approved:'Approved',posted:'Posted',closed:'Closed'};
 const CARDS=[['waiting_approval','Waiting approval',s=>s.count,s=>s.oldest_days!=null?'oldest '+s.oldest_days+' day(s)':''],['waiting_od','Waiting OD',s=>s.count,s=>s.oldest_days!=null?'oldest '+s.oldest_days+' day(s)':''],
  ['no_recruiter','No recruiter yet',s=>s,()=>''],['not_posted','Not posted yet',s=>s,()=>''],['needed_soon','Needed within 14 days',s=>s.count,s=>s.no_candidate?s.no_candidate+' without a candidate':''],['closed_this_month','Closed this month',s=>s.count,s=>s.seats?s.seats+' seat(s)':'']];
 const stLabel=s=>ST[s]||s||'';
 const list=P=>{const q=['page='+(P.pg||1)];if(P.q)q.push('text='+encodeURIComponent(P.q));if(P.f)q.push('status='+encodeURIComponent(P.f));if(P.card)q.push('card='+encodeURIComponent(P.card));return 'talent-requests?'+q.join('&')};
 const load=()=>{const P=xp(R);P.st='';render()};
 RPX[R]=r=>{const P=xp(r);
  if(P.open)return detail(P);
  if(!xLoad(r,async p=>{p.res=await rpApi('GET',list(p))}))return xWait(r,'Employee Request (PTK)');
  if(P.st==='err')return ph('Employee Request (PTK)','')+'<div class="card empty">'+esc(P.err||'')+'</div>';
  const res=P.res||{},S_=res.summary||{},M=res.meta||{},rows=res.data||[];
  const cards='<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:14px">'+CARDS.map(([k,l,n,sub])=>{const v=S_[k];if(v==null)return '';
   return '<button class="card" data-act="rpcard" data-id="'+k+'" style="flex:1 1 150px;padding:12px 14px;text-align:left;cursor:pointer'+(P.card===k?';outline:2px solid var(--pri,#4f46e5)':'')+'"><div class="mut small">'+l+'</div><div style="font-size:22px;font-weight:800">'+esc(String(n(v)))+'</div><div class="mut small">'+esc(sub(v))+'</div></button>'}).join('')+'</div>';
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><input type="search" placeholder="Search code, position, requester..." value="'+esc(P.q||'')+'" data-chg="rpq" aria-label="Search" style="min-width:260px">'+
   '<select data-chg="rpf" aria-label="Status"><option value="">All statuses</option>'+Object.keys(ST).map(k=>'<option value="'+k+'"'+(P.f===k?' selected':'')+'>'+ST[k]+((res.status_count||{})[k]!=null?' ('+res.status_count[k]+')':'')+'</option>').join('')+'</select>'+
   (P.card?B('Clear card filter','rpcard',{sm:1,id:''}):'')+'</div>';
  const tr=x=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc((x.posisi||{}).nama||'')+(x.is_rahasia?' <span class="chip c-wa"><i></i>Confidential</span>':'')+'</td><td>'+esc((x.department||{}).nama||'')+'<div class="mut small">'+esc((x.lokasi||{}).nama||'')+'</div></td>'+
   '<td>'+rpWho(x.requester)+'</td><td>'+rpDate(x.tanggal_dibutuhkan)+'</td><td class="r">'+esc(String(x.jumlah_kebutuhan||''))+'</td><td class="r">'+((x.approvals||{}).approved||0)+'/'+((x.approvals||{}).required||0)+'</td>'+
   '<td>'+chipFor(stLabel(x.status))+'</td><td>'+(x.recruiter?esc(x.recruiter.nama||x.recruiter.nik):'<span class="mut">—</span>')+'</td><td>'+B('Open','rpopen',{sm:1,id:x.kode})+'</td></tr>';
  const pages=Math.max(1,M.last_page||1),pg=M.current_page||1;
  const pager=pages>1?'<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px">'+(pg>1?B('Previous','rppg',{sm:1,id:pg-1}):'')+'<span class="mut small">Page '+pg+' of '+pages+' · '+(M.total||0)+' PTK</span>'+(pg<pages?B('Next','rppg',{sm:1,id:pg+1}):'')+'</div>':'';
  return ph('Employee Request (PTK)','The manpower requests filed by the managers in ESS and approved there. OD checks each approved PTK; HR then assigns the recruiter and posts the vacancy.')+cards+bar+
   '<section class="card" style="overflow:hidden">'+xTable([['Code'],['Position'],['Department'],['Requester'],['Needed by'],['Seats',1],['Approvals',1],['Status'],['Recruiter'],['']],rows.map(tr),'No PTK.')+'</section>'+pager};
 CHG.rpq=el=>{const P=xp(R);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load()},400)};
 CHG.rpf=el=>{const P=xp(R);P.f=el.value;P.pg=1;load()};
 ACT.rpcard=v=>{const P=xp(R);P.card=P.card===v?'':v;P.pg=1;load()};
 ACT.rppg=v=>{const P=xp(R);P.pg=+v;load()};

 /* one PTK: its data, its history, and what HR may do now */
 const detail=P=>{const D=P.d;
  if(!D)return ph('Employee Request (PTK)','')+'<div class="card empty">Loading…</div>';
  if(D.err)return ph(P.open,'',B('Back to the list','rpback',{sm:1}))+'<div class="card empty">'+esc(D.err)+'</div>';
  const x=D.ptk,row=(l,v)=>'<tr><th style="width:220px;text-align:left" class="mut">'+l+'</th><td>'+(v==null||v===''?'<span class="mut">—</span>':v)+'</td></tr>';
  const yes=v=>v?'Yes':'No',canOd=x.status==='waiting_od'&&xBtn(R,'Approve'),canRec=['approved','posted'].includes(x.status)&&xBtn(R,'Edit');
  const facts='<section class="card" style="padding:14px 18px;margin-bottom:14px"><table class="kv">'+
   row('Status',chipFor(stLabel(x.status)))+row('Position',esc((x.posisi||{}).nama||''))+row('Department',esc((x.department||{}).nama||''))+row('Location',esc((x.lokasi||{}).nama||''))+
   row('Company',esc((x.perusahaan||{}).nama||''))+row('Employee type',esc((x.tipe_karyawan||{}).nama||''))+row('Job level group',esc((x.grup_tingkat_jabatan||{}).nama||''))+
   row('Requester',rpWho(x.requester))+row('Needed by',rpDate(x.tanggal_dibutuhkan))+row('Seats',esc(String(x.jumlah_kebutuhan||'')))+
   row('Need',esc(x.kategori_kebutuhan||'')+(x.digantikan?' — replaces '+rpWho(x.digantikan)+(x.keterangan_penggantian?' ('+esc(x.keterangan_penggantian)+')':''):''))+
   row('Reason',esc(x.alasan_permohonan||''))+row('Budgeted',yes(x.is_dianggarkan))+row('Confidential',yes(x.is_rahasia))+row('Advertised',yes(x.is_diiklankan))+
   row('Approvals',((x.approvals||{}).approved||0)+' of '+((x.approvals||{}).required||0)+((x.approvers||[]).length?'<div class="mut small">'+x.approvers.map(a=>esc(a.nama||a.nik)+(a.approved_at?' ✓ '+rpDate(a.approved_at):' (waiting)')).join('<br>')+'</div>':''))+
   row('OD check',x.od?esc(x.od.status||'')+(x.od.oleh?' by '+rpWho(x.od.oleh):'')+(x.od.catatan?'<div class="mut small">'+esc(x.od.catatan)+'</div>':''):'')+
   row('Recruiter',x.recruiter?rpWho(x.recruiter)+'<div class="mut small">assigned '+rpDate(x.recruiter.assigned_at)+'</div>':'')+
   row('Job description',esc(x.deskripsi_pekerjaan||''))+row('Required competencies',esc(x.kompetensi_wajib||''))+'</table></section>';
  const od=canOd?'<section class="card" style="padding:14px 18px;margin-bottom:14px"><h3 style="margin:0 0 8px">OD check</h3><label class="lbl" style="display:block"><span>Note (needed to reject, 5 to 1000 characters)</span><textarea rows="2" style="width:100%" data-chg="rpnote">'+esc(P.note||'')+'</textarea></label>'+
   '<div class="row" style="gap:8px;margin-top:8px">'+B('Verify','rpod',{p:1,id:'od-verify'})+B('Reject','rpod',{id:'od-reject'})+'</div></section>':'';
  const rec=canRec?'<section class="card" style="padding:14px 18px;margin-bottom:14px"><h3 style="margin:0 0 8px">Recruiter</h3><div class="row" style="gap:8px;flex-wrap:wrap">'+
   '<input type="search" placeholder="Search a recruiter by name or NIK" value="'+esc(P.rq||'')+'" data-chg="rprq" aria-label="Search a recruiter" style="min-width:260px">'+
   '<select data-chg="rprs" aria-label="Recruiter"><option value="">Choose…</option>'+(P.recs||[]).map(p=>'<option value="'+esc(p.nik)+'"'+(P.rsel===p.nik?' selected':'')+'>'+esc((p.nama||'')+' ('+p.nik+')')+'</option>').join('')+'</select>'+
   B('Assign','rprec',{p:1})+'</div></section>':'';
  const hist='<section class="card" style="overflow:hidden"><h3 style="margin:12px 18px 8px">History</h3>'+xTable([['When'],['What'],['By'],['Note']],(D.history||[]).map(h=>'<tr><td>'+esc(String(h.created_at||h.at||'').slice(0,16))+'</td><td>'+esc(h.aksi||h.action||h.status||'')+'</td><td>'+rpWho(h.oleh||h.by||(h.nik?{nik:h.nik,nama:h.nama}:null))+'</td><td>'+esc(h.catatan||h.note||'')+'</td></tr>'),'No history.')+'</section>';
  return ph(x.kode+' · '+((x.posisi||{}).nama||''),'',B('Back to the list','rpback',{sm:1}))+facts+od+rec+hist};
 const open=async kode=>{const P=xp(R);P.open=kode;P.d=null;P.note='';P.recs=null;P.rsel='';render();
  try{const [a,h]=await Promise.all([rpApi('GET','talent-requests/'+encodeURIComponent(kode)),rpApi('GET','talent-requests/'+encodeURIComponent(kode)+'/history')]);
   P.d={ptk:a.data||{},history:Array.isArray(h.data)?h.data:((h.data||{}).history||[])}}catch(e){P.d={err:e.message}}
  if(S.v===R)render()};
 ACT.rpopen=v=>open(v);
 ACT.rpback=()=>{const P=xp(R);P.open=null;P.d=null;load()};
 CHG.rpnote=el=>{xp(R).note=el.value};
 CHG.rprs=el=>{xp(R).rsel=el.value};
 CHG.rprq=el=>{const P=xp(R);clearTimeout(P.tr);P.rq=el.value;P.tr=setTimeout(async()=>{try{P.recs=await sapi('GET','recruitment-recruiters?search='+encodeURIComponent(P.rq.trim()))}catch(e){toast(e.message,'err')}render()},400)};
 ACT.rpod=v=>{const P=xp(R),kode=P.open,note=(P.note||'').trim();
  if(v==='od-reject'&&note.length<5){toast('Write the reason of the rejection (at least 5 characters).','err');return}
  srvWork(v==='od-verify'?'Verifying…':'Rejecting…',async()=>{try{await rpApi('POST','talent-requests/'+encodeURIComponent(kode)+'/'+v,note?{catatan:note}:{});toast(v==='od-verify'?'PTK verified by OD.':'PTK rejected by OD.');await open(kode)}catch(e){toast(e.message,'err')}})};
 ACT.rprec=()=>{const P=xp(R),kode=P.open;if(!P.rsel){toast('Choose the recruiter first.','err');return}
  srvWork('Assigning…',async()=>{try{await rpApi('PUT','talent-requests/'+encodeURIComponent(kode)+'/recruiter',{nik_recruiter:P.rsel});toast('Recruiter assigned.');await open(kode)}catch(e){toast(e.message,'err')}})};
}

/* ---------- Job Vacancy: the posted vacancies of the approved PTKs on the career site ---------- */
{const R='/recruitment_job_vacancy',PTK='/recruitment_employee_request';RPON.push(R);if(IDX_R[R])IDX_R[R].hid=0;LIVE.add(R);
 const CARDS=[['open','Open vacancies',s=>s.count,s=>s.seats+' seat(s) to fill'],['applicants','Applicants',s=>s,()=>''],['not_reviewed','Not read yet',s=>s.count,s=>s.oldest_days!=null?'oldest '+s.oldest_days+' day(s)':''],
  ['closing_soon','Closing within 7 days',s=>s.count,s=>s.with_open_seats?s.with_open_seats+' with open seats':''],['no_applicants','No applicant yet',s=>s.count,s=>s.oldest?s.oldest.posisi+', '+s.oldest.days+' day(s)':'']];
 const load=()=>{const P=xp(R);P.st='';render()};
 RPX[R]=r=>{const P=xp(r);
  if(P.ed)return form(P);
  if(!xLoad(r,async p=>{const q=['page='+(p.pg||1)];if(p.q)q.push('text='+encodeURIComponent(p.q));if(p.f!==''&&p.f!=null)q.push('aktif='+p.f);
   const [v,t]=await Promise.all([rpApi('GET','vacancy?'+q.join('&')),xBtn(R,'Add')?rpApi('GET','talent-requests?status=approved&page=1').catch(()=>({data:[]})):Promise.resolve({data:[]})]);p.res=v;p.ready=(t.data||[]).filter(x=>x.recruiter&&!x.is_rahasia&&x.is_diiklankan!==false)}))return xWait(r,'Job Vacancy');
  if(P.st==='err')return ph('Job Vacancy','')+'<div class="card empty">'+esc(P.err||'')+'</div>';
  const res=P.res||{},S_=res.summary||{},M=res.meta||{},rows=res.data||[];
  const cards='<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:14px">'+CARDS.map(([k,l,n,sub])=>{const v=S_[k];if(v==null)return '';return '<div class="card" style="flex:1 1 150px;padding:12px 14px"><div class="mut small">'+l+'</div><div style="font-size:22px;font-weight:800">'+esc(String(n(v)))+'</div><div class="mut small">'+esc(sub(v))+'</div></div>'}).join('')+'</div>';
  const ready=(P.ready||[]).length?'<section class="card" style="padding:14px 18px;margin-bottom:14px"><h3 style="margin:0 0 8px">Ready to post</h3><p class="mut small" style="margin:0 0 8px">Approved PTKs with a recruiter, not confidential and to be advertised.</p>'+
   xTable([['PTK'],['Position'],['Department'],['Recruiter'],['Needed by'],['']],P.ready.map(x=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc((x.posisi||{}).nama||'')+'</td><td>'+esc((x.department||{}).nama||'')+'</td><td>'+esc((x.recruiter||{}).nama||'')+'</td><td>'+rpDate(x.tanggal_dibutuhkan)+'</td><td>'+B('Post','rpvnew',{sm:1,p:1,id:x.kode})+'</td></tr>'),'')+'</section>':'';
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><input type="search" placeholder="Search position, PTK..." value="'+esc(P.q||'')+'" data-chg="rpvq" aria-label="Search" style="min-width:260px">'+
   '<select data-chg="rpvf" aria-label="Open or closed"><option value="">Open and closed</option><option value="1"'+(P.f==='1'?' selected':'')+'>Open</option><option value="0"'+(P.f==='0'?' selected':'')+'>Closed</option></select></div>';
  const tr=x=>{const c=x.counts||{};return '<tr><td class="mut">'+esc(x.job_id||'')+'<div class="small">'+esc(x.kode_talent_request||x.kode||'')+'</div></td><td>'+esc((x.posisi||{}).nama||'')+'</td><td>'+esc((x.department||{}).nama||'')+'<div class="mut small">'+esc((x.lokasi||{}).nama||'')+'</div></td>'+
   '<td>'+rpDate(x.tanggal_aktif)+' – '+rpDate(x.tanggal_nonaktif)+'</td><td class="r">'+esc(String(x.jumlah_kebutuhan||''))+'</td><td class="r">'+esc(String(c.applicants!=null?c.applicants:(x.applicants||0)))+'</td><td class="r">'+esc(String(c.in_process!=null?c.in_process:(x.in_process||0)))+'</td>'+
   '<td>'+chipFor(x.aktif?'Open':'Closed')+'</td><td>'+esc((x.recruiter||{}).nama||'')+'</td><td>'+(xBtn(R,'Edit')&&x.aktif?B('Edit','rpvedit',{sm:1,id:x.kode_talent_request||x.kode}):'')+'</td></tr>'};
  const pages=Math.max(1,M.last_page||1),pg=M.current_page||1;
  const pager=pages>1?'<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px">'+(pg>1?B('Previous','rpvpg',{sm:1,id:pg-1}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','rpvpg',{sm:1,id:pg+1}):'')+'</div>':'';
  return ph('Job Vacancy','The vacancies on the career site. A vacancy comes from an approved PTK with a recruiter; it is open from the posting day for the days set in the portal.')+cards+ready+bar+
   '<section class="card" style="overflow:hidden">'+xTable([['Job ID'],['Position'],['Department'],['Open'],['Seats',1],['Applicants',1],['In process',1],['Status'],['Recruiter'],['']],rows.map(tr),'No vacancy posted yet.')+'</section>'+pager};
 /* post: the description starts from the job description of the position; edit: the description and the last day */
 const form=P=>{const E=P.ed;return ph((E.post?'Post the vacancy of ':'Edit the vacancy of ')+E.kode,'',B('Back','rpvback',{sm:1}))+'<section class="card" style="padding:14px 18px">'+
  (E.post?'':'<label class="lbl"><span>Last day on the career site</span><input type="date" data-chg="rpvv" data-k="tanggal_nonaktif" value="'+esc(E.tanggal_nonaktif||'')+'"></label>')+
  '<label class="lbl" style="display:block;margin-top:8px"><span>Description on the career site'+(E.post?' (empty = the job description of the position)':'')+'</span><textarea rows="10" style="width:100%" data-chg="rpvv" data-k="deskripsi">'+esc(E.deskripsi||'')+'</textarea></label>'+
  '<div class="row" style="gap:8px;margin-top:10px">'+B(E.post?'Post':'Save','rpvsave',{p:1})+B('Cancel','rpvback')+'</div></section>'};
 CHG.rpvq=el=>{const P=xp(R);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load()},400)};
 CHG.rpvf=el=>{const P=xp(R);P.f=el.value;P.pg=1;load()};
 CHG.rpvv=el=>{const E=xp(R).ed;if(E)E[el.dataset.k]=el.value};
 ACT.rpvpg=v=>{const P=xp(R);P.pg=+v;load()};
 ACT.rpvnew=v=>{xp(R).ed={post:true,kode:v,deskripsi:''};render()};
 ACT.rpvedit=v=>{const P=xp(R),x=((P.res||{}).data||[]).find(y=>(y.kode_talent_request||y.kode)===v)||{};P.ed={post:false,kode:v,deskripsi:x.deskripsi||'',tanggal_nonaktif:String(x.tanggal_nonaktif||'').slice(0,10)};render()};
 ACT.rpvback=()=>{xp(R).ed=null;render()};
 ACT.rpvsave=()=>{const P=xp(R),E=P.ed;if(!E)return;const body=E.post?{deskripsi:E.deskripsi||''}:{deskripsi:E.deskripsi||'',tanggal_nonaktif:E.tanggal_nonaktif};
  srvWork(E.post?'Posting…':'Saving…',async()=>{try{await rpApi(E.post?'POST':'PUT','talent-requests/'+encodeURIComponent(E.kode)+'/vacancy',body);toast(E.post?'Vacancy posted on the career site.':'Vacancy saved.');P.ed=null;xp(PTK).st='';load()}catch(e){toast(e.message,'err')}})};
}

/* ---------- Candidate Database: every person of the portal (talent pool, applicants, shortlist, candidates), at the furthest stage ---------- */
{const R='/recruitment_candidate_database';RPON.push(R);if(IDX_R[R])IDX_R[R].hid=0;LIVE.add(R);
 const STG={talent_pool:'Talent pool',applicant:'Applicant',shortlisted:'Shortlisted',candidate:'Candidate'},SRC={job_portal:'Career site',talent_search:'Talent search',talent_pool:'Talent pool'};
 const name=x=>[x.nama_depan,x.nama_belakang].filter(Boolean).join(' ');
 const qs=(P,page)=>{const q=[];if(page)q.push('page='+(P.pg||1),'per_page=25');if(P.q)q.push('search='+encodeURIComponent(P.q));if(P.stg)q.push('stage='+P.stg);if(P.src)q.push('source_type='+P.src);
  if(P.bl!=null&&P.bl!=='')q.push('blacklisted='+P.bl);if(P.af)q.push('applied_from='+P.af);if(P.at)q.push('applied_to='+P.at);return q.join('&')};
 const load=()=>{const P=xp(R);P.st='';render()};
 const sel=(chg,v,opts,all)=>'<select data-chg="'+chg+'" aria-label="'+all+'"><option value="">'+all+'</option>'+Object.keys(opts).map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+opts[k]+'</option>').join('')+'</select>';
 RPX[R]=r=>{const P=xp(r);
  if(P.who)return one(P);
  if(!xLoad(r,async p=>{p.res=await rpApi('GET','candidate-database?'+qs(p,1))}))return xWait(r,'Candidate Database');
  if(P.st==='err')return ph('Candidate Database','')+'<div class="card empty">'+esc(P.err||'')+'</div>';
  const res=P.res||{},M=res.meta||{},rows=res.data||[];
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search name, e-mail, phone, ID number..." value="'+esc(P.q||'')+'" data-chg="rcq" aria-label="Search" style="min-width:260px">'+
   sel('rcstg',P.stg,STG,'All stages')+sel('rcsrc',P.src,SRC,'All sources')+sel('rcbl',P.bl==null?'':String(P.bl),{0:'Not blacklisted',1:'Blacklisted'},'Blacklist: all')+
   '<label class="small">Applied from <input type="date" data-chg="rcaf" value="'+esc(P.af||'')+'"></label><label class="small">to <input type="date" data-chg="rcat" value="'+esc(P.at||'')+'"></label>'+
   B('Export to Excel','rcexp',{sm:1,i:'dl'})+'</div>';
  const tr=(x,i)=>{const ed=x.pendidikan_terakhir||{},ex=x.pengalaman||{};
   return '<tr><td><button class="lnk" data-act="rcopen" data-id="'+i+'" type="button"><b>'+esc(name(x)||x.email)+'</b></button><div class="mut small">'+esc(x.email)+'</div></td><td>'+esc(x.no_hp||'')+'</td>'+
    '<td>'+esc(STG[x.stage]||x.stage||'')+(x.blacklisted?' <span class="chip c-er"><i></i>Blacklisted</span>':'')+'</td><td>'+esc(SRC[x.source_type]||x.source_type||'')+'<div class="mut small">'+esc(x.source_name||'')+'</div></td>'+
    '<td>'+esc(ed.jenjang||'')+'<div class="mut small">'+esc(ed.institusi||'')+'</div></td><td>'+esc(ex.posisi||'')+'<div class="mut small">'+esc(ex.nama_perusahaan||'')+(ex.tahun_pengalaman!=null?' · '+esc(String(ex.tahun_pengalaman))+' yr':'')+'</div></td>'+
    '<td>'+esc(rpDate(x.application_date))+'</td><td>'+esc(rpDate(x.last_updated))+'</td></tr>'};
  const pg=(M.last_page||1)>1?'<div class="row" style="gap:6px;justify-content:flex-end;margin-top:10px;align-items:center">'+B('Previous','rcpg',{sm:1,id:(M.current_page||1)-1,dis:(M.current_page||1)<=1})+'<span class="small">Page '+(M.current_page||1)+' of '+M.last_page+' · '+(M.total||0)+' person(s)</span>'+B('Next','rcpg',{sm:1,id:(M.current_page||1)+1,dis:(M.current_page||1)>=M.last_page})+'</div>':'<div class="small mut" style="margin-top:8px">'+(M.total||0)+' person(s)</div>';
  return ph('Candidate Database','Everyone in the candidate portal: the talent pool, the applicants of the career site, the shortlist and the candidates of the PTKs. A person shows once, at the furthest stage reached.')+bar+
   '<section class="card" style="overflow:hidden">'+xTable([['Name'],['Phone'],['Stage'],['Source'],['Education'],['Last experience'],['Applied'],['Updated']],rows.map(tr),'No person found.')+'</section>'+pg};
 /* one person: the facts and the PTKs the person was a candidate of */
 function one(P){const w=P.who;if(!w.res){if(!w.busy){w.busy=1;rpApi('GET','candidate-database/'+encodeURIComponent(w.email)).then(j=>{w.res=j.data},e=>{w.err=e.message}).then(()=>{if(S.v===R)render()})}
   return ph('Candidate Database','')+'<div class="card empty">'+esc(w.err||'Loading from the server…')+'</div>'+B('Back','rcback',{sm:1})}
  const x=w.res,d=x.detail||{},ed=x.pendidikan_terakhir||{},ex=x.pengalaman||{},f=(l,v)=>v==null||v===''?'':'<div><div class="mut small">'+l+'</div><div>'+esc(String(v))+'</div></div>';
  const facts='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">'+[f('E-mail',x.email),f('Phone',x.no_hp),f('Stage',STG[x.stage]||x.stage),f('Source',(SRC[x.source_type]||x.source_type||'')+(x.source_name?' · '+x.source_name:'')),
   f('Date of birth',rpDate(x.tanggal_lahir)),f('Place of birth',x.tempat_lahir||x.tempat_lahir_lainnya),f('Gender',x.jenis_kelamin),f('Marital status',x.status_pernikahan),f('Religion',x.agama),f('Nationality',x.kewarganegaraan),
   f('ID number',x.no_identitas),f('Domicile',x.domisili),f('Address',x.alamat_saat_ini),f('Height / weight',x.tinggi_badan||x.berat_badan?(x.tinggi_badan||'-')+' cm / '+(x.berat_badan||'-')+' kg':''),
   f('Education',[ed.jenjang,ed.institusi].filter(Boolean).join(', ')),f('Last experience',[ex.posisi,ex.nama_perusahaan].filter(Boolean).join(', ')),f('Years of experience',ex.tahun_pengalaman),
   f('Applied',rpDate(x.application_date)),f('Updated',rpDate(x.last_updated))].join('')+'</div>';
  const C=x.candidates||[];
  return ph(esc(name(x)||x.email),x.blacklisted?'This person is on the blacklist.':'')+'<div class="row" style="gap:6px;margin-bottom:12px">'+B('Back to the list','rcback',{sm:1})+'</div>'+
   '<section class="card" style="padding:16px;margin-bottom:14px">'+facts+'</section>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b>Candidate of the PTKs</b></div>'+xTable([['Candidate code'],['PTK'],['Recruitment status']],C.map(c=>'<tr><td class="mut">'+esc(c.kode||'')+'</td><td>'+esc(c.kode_talent_request||'')+'</td><td>'+esc(String(c.status_rekrutmen||'').replace(/_/g,' '))+'</td></tr>'),'Not a candidate of a PTK yet.')+'</section>'}
 ACT.rcopen=i=>{const P=xp(R),x=((P.res||{}).data||[])[+i];if(x){P.who={email:x.email};render();window.scrollTo(0,0)}};ACT.rcback=()=>{xp(R).who=null;render()};
 ACT.rcpg=n=>{const P=xp(R);P.pg=Math.max(1,+n||1);load()};
 const f2=(k,num)=>el=>{const P=xp(R);P[k]=el.value;P.pg=1;load()};CHG.rcq=f2('q');CHG.rcstg=f2('stg');CHG.rcsrc=f2('src');CHG.rcbl=f2('bl');CHG.rcaf=f2('af');CHG.rcat=f2('at');
 ACT.rcexp=()=>{const P=xp(R);srvWork('Preparing the Excel file…',async()=>{const j=await rpApi('GET','candidate-database/export?'+qs(P,0)),rows=j.data||[];
   const H=['Name','E-mail','Phone','Stage','Blacklisted','Source','Source name','Education','Institution','Last position','Last company','Years of experience','Date of birth','Gender','Domicile','Applied','Updated'];
   saveXlsx('Candidate Database',xlsxBuild([{name:'Candidates',rows:[H].concat(rows.map(x=>{const ed=x.pendidikan_terakhir||{},ex=x.pengalaman||{};return [name(x),x.email,x.no_hp||'',STG[x.stage]||x.stage||'',x.blacklisted?'Yes':'No',SRC[x.source_type]||x.source_type||'',x.source_name||'',
    ed.jenjang||'',ed.institusi||'',ex.posisi||'',ex.nama_perusahaan||'',ex.tahun_pengalaman==null?'':ex.tahun_pengalaman,rpDate(x.tanggal_lahir),x.jenis_kelamin||'',x.domisili||'',rpDate(x.application_date),rpDate(x.last_updated)]}))}]));return null}).catch(e=>srvInfo('Not exported',[e.message]))};
}

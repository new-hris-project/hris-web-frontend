/* ===== Recruitment Process: the Onboarding step, made like the old recruitment app (the user, 09-12-2026) =====
   Spec: recruitment-parity/specs/spec-process-C-offer-onboard.md §9 (section_onboarding.dart, onboarding_hris_form.dart, hris_confirmation_panel.dart)
   and §2.8 (the onboarding record). Uses the RPROC hooks of 87: loaders, sec, check, foot, costFoot, costHead, costLocked, failDialog.
   Payroll fills the HRIS data and decides (Pass = send to HRIS as a New Employee draft, Fail); the recruiter submits the recruitment cost. */
{const X=RPROC,K=RCNB,enc=encodeURIComponent,{tag,full}=X;
 const AK='recruitment_process.';
 const can=k=>recCan(AK+k);
 const decides=()=>can('post_onboarding')||can('cancel_onboarding');
 const dD=v=>K.date(v),dT=v=>K.date(v,1);
 const nm=ctx=>ctx&&ctx.c?full(ctx.c):'';
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 {const st=document.createElement('style');st.textContent=
  '.ob-kv{display:flex;gap:10px;padding:5px 0;font-size:13px}.ob-kv>span{flex:none;width:150px;color:var(--mut)}.ob-kv>b{font-weight:500;min-width:0;overflow-wrap:anywhere}'+
  '.ob-nt{border-radius:10px;padding:9px 12px;margin:8px 0 0;font-size:12.5px;display:flex;gap:8px;align-items:flex-start;white-space:pre-wrap;background:#EFF6FF;color:#1E40AF}.ob-nt svg{flex:none;margin-top:1px}'+
  '.ob-nt.r{background:#FEF2F2;color:#B91C1C}.ob-nt.a{background:#FFFBEB;color:#B45309}'+
  '.ob-hf{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:10px 0}.ob-hf h4{font-size:12.5px;margin:12px 0 6px;color:var(--mut);text-transform:uppercase;letter-spacing:.03em}.ob-hf h4:first-child{margin-top:0}'+
  '.ob-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 14px}@media(max-width:760px){.ob-g{grid-template-columns:1fr}}.ob-g label span{display:block;font-size:12px;margin-bottom:3px}.ob-g input{width:100%}'+
  '.ob-fm{display:flex;gap:8px;align-items:center;padding:4px 0;font-size:13px}.ob-fm input{height:16px;min-height:0;width:16px;flex:none;margin:0;padding:0}.ob-fm.off{color:var(--mut)}'+
  '.ob-pn{display:flex;flex:1;min-height:0}.ob-nav{flex:none;width:240px;border-right:1px solid var(--line);overflow:auto;padding:10px 8px}.ob-nav button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;border-radius:8px;font-size:13px}'+
  '.ob-nav button:hover,.ob-nav button:focus-visible{background:var(--bg)}.ob-nav button.on{background:#EFF6FF;color:#1D4ED8;font-weight:600}.ob-nav i{flex:none;width:8px;height:8px;border-radius:50%}.ob-nav small{margin-left:auto;color:var(--mut)}'+
  '.ob-sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:14px 24px;background:#FAFBFD;border-bottom:1px solid var(--line)}@media(max-width:900px){.ob-sum{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '.ob-sc{border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;padding:8px 12px;background:#fff;display:flex;gap:10px;align-items:center}.ob-sc b{font-size:20px;color:var(--c)}.ob-sc span{font-size:12px;line-height:1.35}'+
  '.ob-kvs{display:grid;grid-template-columns:1fr 1fr;column-gap:28px;border:1px solid var(--line);border-radius:10px;padding:4px 16px}@media(max-width:700px){.ob-kvs{grid-template-columns:1fr}}.ob-kvs.bad{border-color:#F6CCCC}'+
  '.ob-kvs>div{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #F1F3F7;font-size:12.5px}.ob-kvs>div>span{flex:none;width:170px;color:var(--mut);font-size:12px}'+
  '.ob-v{font-weight:500}.ob-v small{font-weight:400;color:var(--mut);font-size:11.5px;margin-left:4px}.ob-v.e{color:#9CA3AF;font-style:italic;font-weight:400}'+
  '.ob-tb{border:1px solid var(--line);border-radius:10px;overflow:auto}.ob-tb table{border-collapse:collapse;font-size:12.5px;min-width:100%}.ob-tb th{background:#F6F8FB;font-size:11.5px;font-weight:600;color:var(--mut);text-align:left;padding:8px 10px;white-space:nowrap}'+
  '.ob-tb td{padding:8px 10px;border-top:1px solid #F1F3F7;vertical-align:top;white-space:nowrap}.ob-tb tr.bad td{background:#FFF6F6}.ob-er{font-size:11.5px;color:#DC2626;white-space:pre-wrap;margin-top:8px}'+
  '.ob-cf button[disabled][data-act=rscundo],.ob-cf button[disabled][data-act=rscsave]{display:none}'+
  '.ob-pk{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:flex-start}.ob-pk.g{opacity:.6}';
  document.head.appendChild(st)}

 /* ---------- labels (§2.8, §9.1) ---------- */
 const STL={draft:['Draft','#2563EB'],posted:['Posted','#16A34A'],failed:['Failed','#DC2626'],cancelled:['Cancelled','#64748B']};
 const BLK={not_draft:'not a draft',process_over:'the candidate process is over',not_recruiter:'only the PTK recruiter or a recruitment manager can accept',not_payroll:'only payroll can pass the onboarding',
  cost_not_submitted:'waiting for the recruiter to submit the recruitment cost',offering_not_passed:'the offering has not passed',join_date_missing:'no join date yet',join_date_not_reached:'the join date has not come yet',
  ptk_already_has_posted:'another candidate of this PTK is already accepted'};
 const blkText=b=>(b||[]).map(x=>BLK[x]||x).join('; ');
 const HST={open:'Waiting approval in HRIS',approved:'Approved in HRIS',canceled:'Cancelled in HRIS'};
 const SEC={employee_profile:'Employee profile',contact_information:'Contact information',formal_education:'Formal education',emergency_contact:'Emergency contact',address:'Address',identity_card:'Identity card',
  family:'Family',job_experience:'Job experience',poh:'Point of hire',pph_status:'PPh status (NPWP, PTKP)',salary:'Salary',bpjs_tk:'BPJS TK',bpjs_kes:'BPJS Kesehatan',bank_account:'Bank account',last_spt:'Last SPT'};
 const secLab=k=>SEC[k]||k;
 const OTH=' (typed under Others? pick the master code in the candidate profile)';
 const MISS={jenis_kelamin:'Gender',tanggal_lahir:'Birth date',kode_status_pernikahan:'Marital status',tempat_lahir:'Birth place'+OTH,kode_agama:'Religion',kewarganegaraan:'Nationality',
  kode_perusahaan:'Company (offer)',kode_posisi:'Position (offer)',kode_tingkat_jabatan:'Job level (offer)',kode_tipe_karyawan:'Employee type (offer)',kode_lokasi:'Location (offer)',kode_department:'Department (offer)',
  tanggal_bergabung:'Join date (offer)',emergency_contact:'Emergency contact (name, phone and a relation HRIS takes: Ayah, Ibu, Istri or Anak)',durasi_kontrak_bulan:'Contract length (offer)',
  jenjang:'Last education level',kode_institusi_pendidikan:'Last education institution'+OTH,kode_jurusan_pendidikan:'Last education major'+OTH,tahun_mulai:'Last education start year',tahun_selesai:'Last education end year'};
 const PKR={not_posted:'not accepted yet',process_over:'the candidate process is over',not_recruiter:'not your PTK (only its recruiter or a recruitment manager)',fixed_term:'PKWT (fixed term), no PKWTT',
  not_found:'onboarding not found',already_done:'already done',letter_incomplete:'letter data incomplete',hris_rejected:'rejected by HRIS',hris_unreachable:'HRIS unreachable',hris_failed:'HRIS failed',error:'error'};
 const LMISS={gaji_pokok:'Basic salary (the offer has none)',lama_waktu_resign:'Resign notice days (server setting PKWTT_NOTICE_DAYS is empty, ask IT)'};
 const REL={HB01:'Father',HB02:'Mother',HB03:'Husband',HB04:'Wife',HB05:'Child'};

 /* ---------- the record (§2.8) ---------- */
 const isDraft=o=>!!o&&(o.status||'draft')==='draft';
 const isOpen=o=>!!o&&['draft','posted'].includes(o.status||'draft');
 const hasOff=o=>!!o&&o.id_offering!=null;
 const sent=o=>!!o&&o.hris_draft_id!=null;
 const cLabel=o=>(o&&o.jenis_kontrak)||'Contract Letter';
 const letterPending=o=>!!o&&o.status==='posted'&&!!o.jenis_kontrak&&(!o.nomor_surat||!o.ptk_closed||!sent(o));
 const canTransfer=o=>!!o&&o.status==='posted'&&!sent(o);
 const blockers=o=>(o&&o.accept_blockers)||[];
 /* problems of the last Pass / Send to HRIS, kept until the page is opened again (controller transferProblems / transferSkipped) */
 const PR={};const prOf=k=>PR[k]||(PR[k]={problems:[],skipped:[]});

 /* ---------- loading: the latest onboarding, its HRIS draft, the family for the extra BPJS Kes ---------- */
 X.loaders.push(async ctx=>{if(ctx.step!=='onboarding'){return}const k=enc(ctx.kode);
  if(ctx.obKode!==ctx.kode){ctx.obKode=ctx.kode;ctx.hf=null;delete PR[ctx.kode]}
  let o=null;try{o=(await rpApi('GET','candidates/'+k+'/onboarding')).data||null}catch(e){if(e.status!==404)throw e}
  ctx.ob=o;ctx.obDraft=null;ctx.bk=null;
  const jobs=[];
  if(o&&sent(o))jobs.push(rpApi('GET','onboardings/'+o.id+'/hris').then(j=>{ctx.obDraft=j.data||{}},e=>{ctx.obDraft={error:e.message||'status unavailable'}}));
  if(o&&can('post_onboarding'))jobs.push(rpApi('GET','candidates/'+k+'/bpjs-kes-tambahan').then(j=>{ctx.bk={rows:j.data||[],maks:j.maks!=null?j.maks:(j.meta||{}).maks,locked:j.locked}},()=>{ctx.bk={rows:[],err:1}}));
  await Promise.all(jobs);
  const sig=o?[o.id,o.tanggal_bergabung,o.tanggal_mulai,o.spt_process,o.spt13,o.spt18,o.status].join('|')+'|'+((ctx.bk&&ctx.bk.rows)||[]).filter(r=>isOn(r.tambahan_bpjs_kes)).map(r=>r.id).join(','):'';
  if(!ctx.hf||ctx.hf.sig!==sig)ctx.hf=hfInit(o,ctx.bk,sig)});
 const isOn=x=>x===true||x===1||x==='1';

 /* ---------- checklist (screen_candidate_step.dart, onboarding) ---------- */
 X.check.onboarding=ctx=>{const o=ctx.ob,b=blockers(o),passed=!!o&&(o.status==='posted'||sent(o)),out=[];
  if(!o||hasOff(o)){const ok=passed||(!!o&&!b.includes('offering_not_passed'));out.push({label:'Offer accepted',done:ok,detail:o&&ok?'Signed by the candidate and approved':'The offering has not passed yet'})}
  const cs=!!(o&&o.cost_submitted_at);
  out.push({label:'Recruitment Cost',done:passed||cs,detail:cs?'Submitted by the recruiter'+(o.cost_submitted_at?' on '+dT(o.cost_submitted_at):''):passed?'Done':'Waiting for the recruiter: fill the cost, then Submit Cost'});
  const jd=o&&o.tanggal_bergabung,reached=!!jd&&String(jd).slice(0,10)<=today();
  out.push({label:'Join date reached',done:passed||reached,detail:!jd?'No join date yet':reached?'Joined on '+dD(jd):'Pass opens on '+dD(jd)});
  const miss=(o&&o.hris_data_missing)||[],prob=o&&o.hris_data_problem,ok=!!o&&!miss.length&&!prob;
  const NM={tanggal_bergabung:'join date',kode_tipe_karyawan:'employee type',emergency_contact:"the candidate's emergency contact (relation Ayah, Ibu, Istri or Anak)"};
  out.push({label:'HRIS data complete',done:passed||ok,detail:passed?'Passed and sent to HRIS'+(o.hris_draft_id!=null?' (draft #'+o.hris_draft_id+')':''):prob?prob:miss.length?'Payroll still needs: '+miss.map(m=>NM[m]||m).join(', '):
   ok?(reached?'Ready: payroll can Pass to send to HRIS':'Ready: payroll can Pass from '+dD(jd)):'Waiting for payroll: fill the HRIS data'});
  return out};

 /* ---------- Recruitment Cost: the recruiter submits it to payroll (candidate_cost_form.dart, CostHandover) ---------- */
 const handOpen=ctx=>isOpen(ctx.ob);
 X.costLocked=(ctx,t)=>t==='onboarding'&&isOpen(ctx.ob)&&(!isDraft(ctx.ob)||!!ctx.ob.cost_submitted_at);
 X.costHead=(ctx,t)=>t!=='onboarding'||!handOpen(ctx)?'':ctx.ob.cost_submitted_at?tag('Submitted to payroll','#16A34A'):tag('Not submitted','#B45309');
 const parseRp=t=>{t=String(t||'').trim();if(!t)return null;const n=+t.replace(/\./g,'').replace(',','.');return isNaN(n)?NaN:n};
 const costVal=(ctx,x)=>ctx.ce&&x.kode in ctx.ce?parseRp(ctx.ce[x.kode]):x.jumlah;
 const costMissing=ctx=>X.costsOf('onboarding').filter(x=>x.is_wajib&&costVal(ctx,x)==null).map(x=>x.nama);
 X.costFoot=(ctx,t,ed,chg)=>{if(t!=='onboarding')return '';const o=ctx.ob,open=isOpen(o),sub=open&&!!o.cost_submitted_at;
  const canAct=X.inProc()&&can('pass_step')&&(!o||isDraft(o));if(!ed&&!canAct)return '';
  const miss=costMissing(ctx);
  const [txt,col]=!open?['Open the onboarding first, then submit the cost to payroll.','var(--mut)']:sub?['Submitted'+(o.cost_submitted_at?' on '+dT(o.cost_submitted_at):'')+': payroll can pass. Reopen to change the cost.','var(--mut)']:
   miss.length?['Fill the required items first (0 when nothing was spent): '+miss.join(', ')+'.','#B45309']:['Fill the costs marked * (0 when nothing was spent; the others when there was one), then Submit Cost so payroll can continue.','var(--mut)'];
  return '<div class="ob-cf" style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><span class="small" style="flex:1;min-width:200px;color:'+col+'">'+esc(txt)+'</span>'+
   (ed?B('Undo','rscundo',{sm:1,dis:!chg})+B('Save','rscsave',{sm:1,dis:!chg}):'')+
   (canAct&&open?(sub?B('Reopen Cost','obcreopen',{sm:1,i:'undo'}):B('Submit Cost','obcsubmit',{sm:1,p:1,i:'out',dis:!!miss.length})):'')+'</div>'};
 ACT.obcsubmit=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;const miss=costMissing(ctx);if(miss.length)return toast(esc('Fill the required items first (0 when nothing was spent): '+miss.join(', ')+'.'),'err');
  const items=[];let bad=false;X.costsOf('onboarding').forEach(x=>{if(!(x.kode in (ctx.ce||{})))return;const v=parseRp(ctx.ce[x.kode]);if(Number.isNaN(v)){bad=true;return}if(String(v)!==String(x.jumlah==null?null:+x.jumlah))items.push({kode:x.kode,jumlah:v})});
  if(bad)return toast('Use a number for the cost.','err');
  X.act('Saving…',async()=>{if(items.length){await rpApi('PUT','candidates/'+enc(ctx.kode)+'/costs',{items});ctx.ce={}}return rpApi('POST','onboardings/'+o.id+'/cost-submit')})};
 ACT.obcreopen=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(o)X.act('Saving…',()=>rpApi('POST','onboardings/'+o.id+'/cost-reopen'))};

 /* ---------- OnboardingHrisForm (§9.2) ---------- */
 const numTxt=v=>v==null||v===''?'':Math.round(+v).toLocaleString('id-ID');
 const hfInit=(o,bk,sig)=>{const fam=((bk&&bk.rows)||[]).filter(r=>isOn(r.tambahan_bpjs_kes)).map(r=>r.id);
  const v={tanggal_bergabung:o&&o.tanggal_bergabung?String(o.tanggal_bergabung).slice(0,10):'',tanggal_mulai:o&&o.tanggal_mulai?String(o.tanggal_mulai).slice(0,10):'',
   spt_process:o&&o.spt_process?String(o.spt_process).slice(0,10):'',spt13:numTxt(o&&o.spt13),spt18:numTxt(o&&o.spt18)};
  return {sig,v,v0:Object.assign({},v),fam:fam.slice(),fam0:fam.slice(),e:{},passed:false}};
 const hfDirty=h=>!!h&&(Object.keys(h.v).some(k=>h.v[k]!==h.v0[k])||h.fam.slice().sort().join()!==h.fam0.slice().sort().join());
 const hfEditable=ctx=>isDraft(ctx.ob)&&X.inProc()&&can('post_onboarding');
 const famLab=r=>(r.nama||'-')+(REL[r.kode_hubungan]?' ('+REL[r.kode_hubungan]+')':'');
 const kv=(l,v)=>'<div class="ob-kv"><span>'+esc(l)+'</span><b>'+(v==null||v===''?'-':v)+'</b></div>';
 const hfView=ctx=>{const o=ctx.ob,rows=((ctx.bk&&ctx.bk.rows)||[]).filter(r=>isOn(r.tambahan_bpjs_kes));
  const spt=o.spt_process?dD(o.spt_process)+' · SPT 13 '+numTxt(o.spt13)+' · SPT 18 '+numTxt(o.spt18):'-';
  return kv('Join date',esc(dD(o.tanggal_bergabung)))+kv('Start date',o.tanggal_mulai?esc(dD(o.tanggal_mulai)):'<span class="mut">Same as join date</span>')+kv('Last SPT',esc(spt))+
   (ctx.bk?kv('Additional BPJS Kes',rows.length?esc(rows.map(famLab).join(', ')):'-'):'')};
 const hfForm=ctx=>{const h=ctx.hf,v=h.v,bk=ctx.bk||{rows:[]},max=+bk.maks||0,dirty=hfDirty(h),dis=h.busy?' disabled':'';
  const inp=(k,l,type,o2={})=>'<label><span>'+l+'</span><input data-recinp="obhf" data-k="'+k+'"'+(type==='date'?' type="date"':' inputmode="numeric"')+(o2.min?' min="'+o2.min+'"':'')+' value="'+esc(v[k]||'')+'" placeholder="'+esc(o2.ph||'')+'"'+dis+'>'+
   (h.e[k]?'<span class="err" style="display:block;font-size:11.5px">'+esc(h.e[k])+'</span>':'')+'</label>';
  const full2=max>0&&h.fam.length>=max;
  const fam=(bk.rows||[]).length?(bk.rows||[]).map(r=>{const on=h.fam.includes(r.id),ok=isOn(r.bisa_dipilih)||r.bisa_dipilih==null,off=!on&&(!ok||full2||bk.locked);
    return '<label class="ob-fm'+(off?' off':'')+'"'+(!ok?' title="'+esc('Incomplete family data: '+(r.alasan||''))+'"':'')+'><input type="checkbox" data-act="obhffam" data-id="'+esc(r.id)+'"'+(on?' checked':'')+(off||h.busy?' disabled':'')+'>'+
     esc(famLab(r))+(!ok&&r.alasan?'<span class="mut small">  · '+esc(r.alasan)+'</span>':'')+'</label>'}).join('')+(full2?'<p class="mut small" style="margin:4px 0 0">At most '+max+' members</p>':''):
   '<p class="mut small" style="margin:0">'+(bk.err?'The family list cannot be loaded.':'The candidate has no family data.')+'</p>';
  return '<div class="ob-hf"><h4>HRIS data</h4><div class="ob-g">'+inp('tanggal_bergabung','Join Date *','date',{min:today()})+inp('tanggal_mulai','Start Date','date',{ph:'Same as join date'})+'</div>'+
   '<p class="mut small" style="margin:6px 0 0">The PPh start and the BPJS membership date follow the start date (after the payroll cutoff: the 1st of the next month).</p>'+
   '<h4>Last SPT income (optional)</h4><p class="mut small" style="margin:0 0 6px">Only for an employee who moves in mid-year: fill all three, or leave them empty.</p>'+
   '<div class="ob-g">'+inp('spt_process','SPT Process Date','date')+inp('spt13','SPT 13','num',{ph:'0'})+inp('spt18','SPT 18','num',{ph:'0'})+'</div>'+(h.e.spt?'<span class="err" style="display:block;font-size:11.5px;margin-top:4px">'+esc(h.e.spt)+'</span>':'')+
   '<h4>Additional BPJS Kesehatan (optional, max '+max+')</h4>'+fam+
   (h.passed?'<div class="ob-nt a">'+ic('alert',15)+'<span>The stored join date has passed. Pick a new join date (today or later) and save again.</span></div>':'')+
   '<div style="display:flex;gap:8px;align-items:center;margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><span class="small" id="ob_hfn" style="flex:1;color:'+(dirty?'#B45309':'var(--mut)')+'">'+(dirty?'Unsaved changes: Save before Pass.':'Pass uses the saved data.')+'</span>'+
   B('Undo','obhfundo',{sm:1,dis:!dirty||h.busy})+B(h.busy?'Saving…':'Save','obhfsave',{sm:1,p:1,dis:!dirty||h.busy})+'</div></div>'};
 const hfNote=()=>{const ctx=X.ctx(),h=ctx&&ctx.hf;if(!h)return;const d=hfDirty(h),n=document.getElementById('ob_hfn');
  if(n){n.textContent=d?'Unsaved changes: Save before Pass.':'Pass uses the saved data.';n.style.color=d?'#B45309':'var(--mut)'}
  document.querySelectorAll('[data-act="obhfundo"],[data-act="obhfsave"]').forEach(b=>b.disabled=!d)};
 RECINP.obhf=el=>{const ctx=X.ctx(),h=ctx&&ctx.hf;if(!h)return;h.v[el.dataset.k]=el.value;if(h.e[el.dataset.k]){h.e[el.dataset.k]=''}hfNote()};
 ACT.obhffam=id=>{const ctx=X.ctx(),h=ctx&&ctx.hf;if(!h||h.busy)return;id=isNaN(+id)?id:+id;const i=h.fam.indexOf(id);if(i>=0)h.fam.splice(i,1);else h.fam.push(id);render()};
 ACT.obhfundo=()=>{const ctx=X.ctx(),h=ctx&&ctx.hf;if(!h||h.busy)return;h.v=Object.assign({},h.v0);h.fam=h.fam0.slice();h.e={};render()};
 const spNum=t=>{t=String(t||'').trim();if(!t)return null;const n=+t.replace(/\./g,'').replace(',','.');return isNaN(n)?NaN:n};
 ACT.obhfsave=()=>{const ctx=X.ctx(),h=ctx&&ctx.hf,o=ctx&&ctx.ob;if(!h||!o||h.busy)return;const v=h.v,E={};
  const jdCh=v.tanggal_bergabung!==h.v0.tanggal_bergabung;
  if(!v.tanggal_bergabung)E.tanggal_bergabung='Join Date is required';else if(jdCh&&v.tanggal_bergabung<today())E.tanggal_bergabung='The join date must be today or later';
  if(v.tanggal_mulai&&v.tanggal_bergabung&&v.tanggal_mulai<v.tanggal_bergabung)E.tanggal_mulai='The start date cannot be before the join date';
  const s13=spNum(v.spt13),s18=spNum(v.spt18);if(Number.isNaN(s13))E.spt13='Use a number';if(Number.isNaN(s18))E.spt18='Use a number';
  if(!E.spt13&&!E.spt18){const n=[v.spt_process,s13!=null,s18!=null].filter(Boolean).length;
   if(!v.spt_process&&(s13!=null||s18!=null))E.spt='Fill the SPT process date too, or clear SPT 13 and SPT 18.';else if(n>0&&n<3)E.spt='Fill all three SPT fields, or none'}
  h.e=E;if(Object.keys(E).length){render();return}
  h.busy=true;h.passed=false;render();
  (async()=>{try{
    if(h.fam.slice().sort().join()!==h.fam0.slice().sort().join())await rpApi('PATCH','candidates/'+enc(ctx.kode)+'/bpjs-kes-tambahan',{family_ids:h.fam});
    const b={tanggal_mulai:v.tanggal_mulai||null,spt_process:v.spt_process||null,spt13:s13,spt18:s18};if(jdCh)b.tanggal_bergabung=v.tanggal_bergabung;
    const j=await rpApi('PATCH','onboardings/'+o.id,b);h.busy=false;toast(esc(j.message||'Data saved successfully'));ctx.hf=null;X.reload()}
   catch(e){h.busy=false;if(e.status===409&&e.data&&e.data.reason==='join_date_passed')h.passed=true;else toast(esc(e.message),'err');render()}})()};

 /* ---------- the Onboarding card (§9.1) ---------- */
 const skippedLines=sk=>{const by={};sk.forEach(s=>{(by[s.bagian]=by[s.bagian]||[]).push(s.alasan||'')});return Object.keys(by).map(k=>'• '+secLab(k)+': '+by[k].filter(Boolean).join('; ')).join('\n')};
 const note=(cls,icon,t)=>'<div class="ob-nt '+cls+'">'+ic(icon,15)+'<span>'+esc(t)+'</span></div>';
 const OFL=[['kode_perusahaan','Company'],['kode_posisi','Position'],['kode_tingkat_jabatan','Grade'],['kode_tipe_karyawan','Employment Status'],['durasi_kontrak_bulan','Contract (months)'],['kode_lokasi','Location'],['nik_atasan','Report To'],['masa_percobaan_bulan','Probation (months)']];
 const refName=(col,k)=>{if(!k)return '';const r=(typeof refRows==='function'?refRows(col):[]).find(x=>String(x.kode)===String(k));return r?k+' · '+(r.nama||r.name||''):k};
 const termShow=(k,o)=>{const v=o[k];if(k==='masa_percobaan_bulan'){if(o.kode_tipe_karyawan!=='PMN')return null;return v?v+' months':'Not filled (required for Permanent)'}if(v==null||v==='')return '-';
  return k==='kode_perusahaan'?refName('/perusahaan',v):k==='kode_tingkat_jabatan'?refName('/tingkat_jabatan',v):k==='kode_tipe_karyawan'?refName('/tipe_karyawan',v):String(v)};
 X.sec.onboarding=ctx=>{if(!decides())return '';const o=ctx.ob,c=ctx.c||{},so=X.stepOf('onboarding'),offStep=!!(X.stepOf('offering'));
  const live=c.status_rekrutmen==='in_process'||c.status_rekrutmen==='completed';
  const acts=(o&&isDraft(o)&&!hasOff(o)&&can('edit_onboarding')?B('Edit Terms','obterms',{sm:1,i:'edit'}):'')+
   (o&&o.nomor_surat&&recCan('recruitment_contract_letter.download')?B('Download '+esc(cLabel(o)),'obletdl',{sm:1,i:'dl'}):'')+
   (o&&letterPending(o)&&live&&can('issue_contract_letter')?B('Generate '+esc(cLabel(o)),'obpkwtt',{sm:1,p:1,i:'file'}):'')+
   (o&&canTransfer(o)&&can('fill_new_employee')?B('Send to HRIS','obsend',{sm:1,i:'out'}).replace('class="btn sm"','class="btn sm" style="color:#4F46E5;border-color:#C7D2FE"'):'');
  let h='<div class="rs-card"><div class="rs-ch">'+ic('users',16)+'<b>Onboarding</b><span style="flex:1"></span>'+acts+'</div>';
  if(!o)return h+'<p class="mut small" style="margin:0">'+(offStep?'Onboarding opens by itself once every earlier step has passed (the offer accepted).':'Onboarding opens by itself once every earlier step has passed; then fill the terms with Edit Terms.')+'</p></div>';
  const s=STL[o.status||'draft']||[o.status,'#64748B'],P=prOf(ctx.kode);
  h+='<div style="margin-bottom:8px">'+tag(s[0],s[1])+'</div>';
  h+=hfEditable(ctx)&&ctx.hf?hfForm(ctx):hfView(ctx);
  if(o.nik)h+=kv('NIK',esc(o.nik));
  if(o.posted_at)h+=kv('Posted',esc(dT(o.posted_at)));
  if(o.nomor_surat)h+=kv('Contract letter',esc(o.nomor_surat+' · '+dD(o.tanggal_surat)+((+o.revisi_surat||0)>0?' · revision '+o.revisi_surat:'')));
  if(sent(o)){const d=ctx.obDraft;h+=kv('HRIS draft',esc(['#'+o.hris_draft_id,o.transferred_at?'sent '+dT(o.transferred_at):null,!d?'status unavailable':d.error?'status unavailable: '+d.error:(HST[d.status]||d.status||'-')].filter(Boolean).join(' · ')))}
  if(P.problems.length)h+=note('r','alert',P.problems.join('\n'));
  if(P.skipped.length)h+=note('a','alert','Complete in HRIS:\n'+skippedLines(P.skipped));
  if(!hasOff(o))h+='<div style="margin-top:8px">'+OFL.map(([k,l])=>{const v=termShow(k,o);return v==null?'':kv(l,esc(v))}).join('')+'</div>';
  if((o.alasan&&o.alasan.nama)||o.kode_alasan)h+=kv('Reason',esc((o.alasan&&o.alasan.nama)||o.kode_alasan));
  if(o.catatan)h+=kv('Notes',esc(o.catatan));
  if(sent(o)&&isOpen(o))h+=note('','info','Sent to HRIS: to fail the candidate, cancel the New Employee draft in HRIS first.');
  const pend=o.langkah_belum_lulus||[];if(pend.length)h+=note('a','alert','Not passed yet: '+pend.map(x=>X.SL(x)).join(', ')+'.');
  return h+'</div>'};

 /* Edit Terms: only without an offering (DialogFormRecord `Edit Terms`) */
 const look=(path,lab)=>q=>rpApi('GET',path+'?limit=50&search='+enc(q)).then(j=>(j.data||[]).map(lab));
 const optsOf=col=>()=>(typeof refRows==='function'?refRows(col):[]).filter(x=>x.kode).map(x=>[x.kode,x.kode+' · '+(x.nama||x.name||'')]);
 const JDP='The stored join date has passed. Pick a new join date (today or later) and save again.';
 ACT.obterms=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;
  recForm({t:'Edit Terms',sub:nm(ctx),w:760,F:[{g:'Terms'},
   {k:'kode_perusahaan',l:'Company',t:'sel',opts:optsOf('/perusahaan')},
   {k:'kode_posisi',l:'Position',t:'pick',pick:{search:look('posisi/dropdown',x=>[x.kode,'('+x.kode+') '+(x.nama||'')])}},
   {k:'kode_tingkat_jabatan',l:'Grade',t:'sel',opts:optsOf('/tingkat_jabatan')},
   {k:'kode_tipe_karyawan',l:'Employment Status',t:'sel',opts:optsOf('/tipe_karyawan'),req:1},
   {k:'durasi_kontrak_bulan',l:'Contract (months)',t:'int'},
   {k:'kode_lokasi',l:'Location',t:'pick',pick:{search:look('lokasi/dropdown',x=>[x.kode,(x.nama||x.kode)+(x.nama_lokasi_grup?' · '+x.nama_lokasi_grup:'')])}},
   {k:'nik_atasan',l:'Report To',t:'pick',pick:{search:look('karyawan/dropdown',x=>[String(x.nik),(x.nama||'')+' ('+x.nik+')'])}},
   {k:'tanggal_bergabung',l:'Join Date',t:'date',req:1},
   {k:'masa_percobaan_bulan',l:'Probation (months) * · 1–24, HRIS gets Probation',t:'int',show:v=>v.kode_tipe_karyawan==='PMN',ph:'3'}],
   d:Object.assign({},o,{tanggal_bergabung:o.tanggal_bergabung}),
   go:async b=>{try{return await rpApi('PATCH','onboardings/'+o.id,b)}catch(e){if(e.status===409&&e.data&&e.data.reason==='join_date_passed')throw new Error(JDP);throw e}},after:()=>X.reload()})};
 ACT.obletdl=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(o)K.view('onboardings/'+o.id+'/letter/pdf',{name:cLabel(o)+'_'+nm(ctx)+'.pdf'})};

 /* Pass / Send to HRIS: the refusal is shown in the card and in a dialog (showOnboardingProblems) */
 const flat=(e,key)=>{if(e==null)return [];if(Array.isArray(e))return e.flatMap(x=>flat(x,key));
  if(typeof e==='object')return Object.keys(e).flatMap(k=>{const v=e[k],lab=k.split('.').filter(p=>isNaN(+p)),L=lab.length?[secLab(lab[0])].concat(lab.slice(1)).join(' › '):k;
   return flat(v,k).map(line=>typeof v==='string'||Array.isArray(v)?L+': '+line:line)});return [String(e)]};
 const hrisCall=(label,path,ctx)=>{const P=prOf(ctx.kode);P.problems=[];P.skipped=[];
  srvWork(label,async()=>{try{const j=await rpApi('POST',path);const d=j.data||{};
    if(Array.isArray(d.dilewati))P.skipped=d.dilewati.filter(r=>r&&typeof r==='object').map(r=>({bagian:String(r.bagian||'-'),alasan:String(r.alasan||'')}));
    toast(esc(j.message||'Data saved successfully'));X.reload()}
   catch(e){if(e.status===422||e.status===409){const d=e.data||{};
     if(Array.isArray(d.missing)&&d.missing.length)P.problems.push('Complete this first: '+d.missing.map(m=>MISS[m]||m).join(', ')+'.');
     if(d.hris_errors!=null)P.problems.push(...flat(d.hris_errors));
     if(!P.problems.length)P.problems.push(e.message||'HRIS refused the data.');
     NS=P.problems.slice();S.modal={k:'obns'};render()}
    else toast(esc(e.message),'err')}})};
 let NS=null;
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='obns'||!NS)return _m();
   return '<div class="ov c"><div class="md" role="alertdialog" aria-modal="true" aria-labelledby="mdt" style="width:min(520px,100%)"><div class="mh"><h2 id="mdt" style="font-size:16px;font-weight:700;margin:0;display:flex;gap:8px;align-items:center;color:#0F172A"><span style="color:#DC2626">'+ic('alert',20)+'</span>Not sent to HRIS</h2>'+
    '<div style="margin-top:12px;max-height:50vh;overflow:auto;font-size:13px;line-height:1.5">'+NS.map(l=>'<p style="margin:0 0 6px">'+esc(l)+'</p>').join('')+'</div></div><div class="mf">'+B('Close','obnsx',{p:1})+'</div></div></div>'}}
 ACT.obnsx=()=>{NS=null;S.modal=null;render()};
 ACT.obsend=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;recAsk({t:'Send to HRIS',ok:'Yes',msg:'Send '+esc(nm(ctx))+' to HRIS as a New Employee draft? It can be sent once; HR completes and approves it in HRIS.',
  go:()=>hrisCall('Sending to HRIS…','onboardings/'+o.id+'/transfer',ctx)})};

 /* Generate PKWT / PKWTT (E60) and DialogPkwttResult */
 let PK=null;
 const pkRun=async(ids,nik)=>{const j=await rpApi('POST','onboardings/pkwtt',Object.assign({onboarding_ids:ids},nik?{nik_penandatangan:nik}:{}));return j.data||{}};
 ACT.obpkwtt=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;const l=cLabel(o);
  recSigner('contract','Signer of the '+l+' letter',nik=>recAsk({t:'Generate '+l,ok:'Yes',msg:'Issue the '+esc(l)+' letter for '+esc(nm(ctx))+'? The letter number is given once; later downloads reuse it.',
   go:()=>srvWork('Generating…',async()=>{try{const d=await pkRun([o.id],nik);PK={d,names:{[o.id]:nm(ctx)},ids:[o.id]};S.modal={k:'obpk'};X.reload();render()}catch(e){toast(esc(e.message),'err')}})}))};
 const pkFailed=d=>(d.rows||[]).filter(r=>(r.result||'failed')==='failed').map(r=>r.onboarding_id);
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='obpk'||!PK)return _m();const d=PK.d,sm=d.summary||{},f=pkFailed(d);
   const SL={letter:'Letter',ptk:'PTK',hris:'HRIS'},dl=recCan('recruitment_contract_letter.download');
   const row=r=>{const res=r.result||'failed',done=res==='done',bad=res==='failed',grey=r.reason==='not_recruiter'||(!done&&!bad),col=done?'#16A34A':bad?'#DC2626':'#64748B';
    const title=[PK.names[r.onboarding_id],r.kode_candidate].filter(Boolean).join(' · ')||'-';
    const det=[r.reason?(PKR[r.reason]||r.reason):null,(r.missing||[]).length?'missing: '+r.missing.map(m=>LMISS[m]||m).join(', '):null,r.message||null,r.hris_draft_id!=null?'HRIS draft #'+r.hris_draft_id:null].filter(Boolean).join(' · ');
    const st=r.steps||{},has=st.letter==='done'||st.letter==='skipped';
    return '<div class="ob-pk'+(grey?' g':'')+'">'+tag(res,col)+'<div style="flex:1;min-width:0"><b style="font-size:12.5px">'+esc(title)+'</b>'+(det?'<div class="mut" style="font-size:11.5px">'+esc(det)+'</div>':'')+'</div>'+
     (Object.keys(st).length?'<span class="mut" style="font-size:11.5px">'+esc(Object.keys(st).map(k=>(SL[k]||k)+': '+(st[k]==null?'-':st[k])).join(' · '))+'</span>':'')+
     (has&&dl?B('Download','obpkdl',{sm:1,i:'dl',id:r.onboarding_id}):'')+'</div>'};
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(760px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">PKWTT Result</h2><p class="mut small" style="margin:2px 0 12px">'+(+sm.done||0)+' done · '+(+sm.skipped||0)+' skipped · '+(+sm.failed||0)+' failed</p>'+
    ((+d.remaining||0)>0?note('','info',d.remaining+' more accepted onboardings are waiting: run PKWTT again for them.')+'<div style="height:8px"></div>':'')+
    (d.rows||[]).map(row).join('')+'</div><div class="mf">'+B('Close','obpkx',{dis:PK.busy})+B(PK.busy?'Saving…':'Retry Failed ('+f.length+')','obpkretry',{p:1,dis:!f.length||PK.busy})+'</div></div></div>'}}
 ACT.obpkx=()=>{if(PK&&PK.busy)return;PK=null;S.modal=null;X.reload();render()};
 ACT.obpkretry=()=>{const me=PK;if(!me||me.busy)return;const ids=pkFailed(me.d);if(!ids.length)return;me.busy=true;render();
  pkRun(ids).then(d=>{if(PK===me){me.d=d;me.busy=false;render()}},e=>{if(PK===me){me.busy=false;toast(esc(e.message),'err');render()}})};
 ACT.obpkdl=id=>{const me=PK;if(!me)return;const n=me.names[+id]||((me.d.rows||[]).find(r=>String(r.onboarding_id)===String(id))||{}).kode_candidate||id;
  srvWork('Downloading…',async()=>{try{await recDownload('onboardings/'+id+'/letter/pdf','Contract_'+n+'.pdf')}catch(e){toast(esc(e.message),'err')}})};

 /* ---------- the footer: Confirmation Data / Pass / Fail (onboardingDecision) ---------- */
 X.foot.onboarding=ctx=>{const so=X.stepOf('onboarding');if(!so||!X.inProc()||!so.stage.open)return '';const o=ctx.ob,b=blockers(o);
  const canPass=can('post_onboarding')&&!b.includes('not_payroll'),canFail=can('cancel_onboarding');
  const showPass=canPass&&(!o||isDraft(o)),showFail=canFail&&isOpen(o)&&!sent(o),showConfirm=canPass&&!!o;
  if(!showPass&&!showFail&&!showConfirm)return '';
  const passable=isDraft(o)&&!!o.can_accept;
  const hint=!o?'Open the onboarding first.':b.includes('cost_not_submitted')?'Waiting for the recruiter to submit the recruitment cost.':b.includes('join_date_not_reached')?'Pass opens on the join date ('+dD(o.tanggal_bergabung)+'), once the employee has joined.':
   passable?null:'Pass not possible yet: '+blkText(b)+'.';
  return '<div class="rs-foot">'+(showPass&&hint?'<span class="small" style="flex:1;color:var(--mut)">'+esc(hint)+'</span>':'')+
   (showConfirm?B('Confirmation Data','obcd',{i:'check'}).replace('<button','<button title="Check the data Pass sends to HRIS (nothing is sent)"'):'')+
   (showFail?B('Fail','obfail',{d:1}):'')+
   (showPass?B('Pass','obpass',{p:1,dis:!passable}).replace('<button','<button title="'+esc(passable?'Send to HRIS as a New Employee draft':(hint||''))+'"'):'')+'</div>'};
 ACT.obpass=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;
  if(ctx.hf&&hfDirty(ctx.hf))return toast('Unsaved changes: Save before Pass.','err');
  // Pass only when the Confirmation Data is complete (the user, 12-12-2026): the HRIS check ran and passed, nothing required is
  // missing and nothing blocks Pass; otherwise the panel opens on what is wrong instead of the Pass dialog
  srvWork('Checking the Confirmation Data…',async()=>{let d;try{d=(await rpApi('GET','onboardings/'+o.id+'/hris-preview')).data||{}}catch(e){return toast(esc(e.message||'Confirmation data cannot be loaded.'),'err')}
   const hc=d.hris_check||{},rj=rejected(d),bl=cdBlk(d),why=[];
   if(!hc.ran)why.push('the HRIS check did not run'+(hc.message?' ('+hc.message+')':''));else if(rj.length||!hc.ok)why.push('HRIS rejects '+(rj.length?rj.map(x=>x.title||secLab(x.key)).join(', '):'the data'));
   if((d.missing||[]).length)why.push('required data missing: '+(d.missing||[]).map(m=>MISS[m]||m).join(', '));
   const sp=(d.sections||[]).find(x=>spBad(d,x));if(sp)why.push('the candidate is Belum Nikah but has a husband or wife in Family');
   if(d.problem)why.push(d.problem);if(bl.length)why.push(blkText(bl));
   if(why.length){CD={id:o.id,name:nm(ctx),kode:ctx.kode,sel:null,d,st:'ok'};if(rj.length)CD.sel=rj[0].key;else if(sp)CD.sel=sp.key;else CD.sel='_notes';S.modal={k:'obcd'};render();
    return toast('Pass is not possible: the Confirmation Data is not complete ('+esc(why.join('; '))+').','err')}
   passAsk(ctx,o)})};
 const passAsk=(ctx,o)=>{
  recAsk({t:'Pass Onboarding',ok:'Yes',msg:'Pass '+esc(nm(ctx))+'? The candidate is sent to HRIS as a New Employee draft with the saved data (HR approves it in HRIS) and the PTK is completed (its other candidates in process fail). If HRIS refuses the data, nothing changes and the reasons are shown.',
   go:()=>hrisCall('Sending to HRIS…','onboardings/'+o.id+'/post',ctx)})};
 ACT.obfail=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;
  X.failDialog({t:'Fail Onboarding',sub:nm(ctx)+' does not join and fails the recruitment',kategori:'umum',save:'Fail',go:b=>rpApi('POST','onboardings/'+o.id+'/reject',b)})};

 /* ---------- Confirmation Data panel (§9.3, E52): read only, nothing is sent ---------- */
 const FLB={nik_atasan:'NIK atasan',kode_pph_template:'Kode template PPh',tipe_rekrut:'Tipe rekrut',nik_manual:'NIK',nik_rehire:'NIK rehire',nama:'Nama',tanggal_bergabung:'Tanggal bergabung',jekel:'Jenis kelamin',kode_status_pernikahan:'Status pernikahan',tanggal_lahir:'Tanggal lahir',
  kode_kota:'Tempat lahir',kode_agama:'Agama',kode_negara:'Kewarganegaraan',kode_etnis:'Etnis',kode_perusahaan:'Perusahaan',kode_lokasi_payroll:'Lokasi payroll',kode_lokasi_fisik:'Lokasi fisik',kode_department:'Department',
  kode_posisi:'Posisi',kode_tingkat_jabatan:'Tingkat jabatan',kode_tipe_karyawan:'Tipe karyawan',tanggal_awal:'Tanggal awal',tanggal_akhir:'Tanggal akhir',tipe_kontak:'Tipe kontak',tipe:'Tipe',kontak:'Kontak',primary:'Primary',
  alamat_domisili:'Alamat domisili',alamat_ktp:'Alamat KTP',domisili:'Domisili = KTP',relasi:'Relasi',tanggal_nikah:'Tanggal nikah',masih_hidup:'Masih hidup',edukasi_terakhir:'Edukasi terakhir',kode_institusi:'Institusi',
  kode_jurusan_pendidikan:'Jurusan',tingkat_edukasi:'Tingkat edukasi',nama_fakultas:'Fakultas',gpa_score:'IPK',tahun_mulai:'Tahun mulai',tahun_akhir:'Tahun akhir',tipe_kartu:'Tipe kartu',nomor_kartu:'Nomor kartu',
  tanggal_kadaluarsa:'Kadaluarsa',nama_jabatan:'Jabatan',nama_perusahaan:'Perusahaan',nama_kontak:'Nama kontak',relasi_kontak:'Relasi',nomor_kontak:'Nomor kontak',kode_provinsi:'Provinsi',tanggal_efektif:'Tanggal efektif',
  kode_bank:'Bank',nomor_akun:'Nomor rekening',atas_nama:'Atas nama',tipe_akun:'Tipe akun',nomor_akun_bank:'Rekening perusahaan',kode_kpp:'KPP',id_pph_template:'Template PPh',kode_ptkp:'PTKP',ktp_as_npwp:'KTP sebagai NPWP',
  nomor_npwp:'Nomor NPWP',alamat_npwp:'Alamat NPWP',link_to_payroll:'Link to payroll',nomor_surat:'Nomor surat',kode_template_gaji:'Template gaji',kode_komponen_gaji:'Komponen gaji',prorate:'Prorate',deskripsi:'Deskripsi',
  upah:'Upah',kode_npp:'NPP',nomor_member:'Nomor member',kode_bpjs:'Kode BPJS',tanggal_membership:'Tanggal membership',additional_employee:'Tambahan anggota',additional_family:'Anggota tambahan',spt_process:'SPT process',spt13:'SPT 13',spt18:'SPT 18'};
 const fl=k=>FLB[k]||String(k).replace(/_/g,' ');
 const KVS=['employee_profile','address','pph_status','bpjs_tk','bpjs_kes','last_spt','poh','bank_account','emergency_contact'];
 let CD=null;
 /* already in HRIS: the check compares the candidate with their own New Employee ("this number is already used by another new
    employee"), so its refusals say nothing any more (UAT 15-12-2026) */
 const cdSent=d=>{if(d.hris_draft_id==null)return;(d.sections||[]).forEach(s=>{s.errors=[]});d.hris_check={ran:true,ok:true}};
 const cdLoad=()=>{const me=CD;me.st='load';me.err='';render();
  rpApi('GET','onboardings/'+me.id+'/hris-preview').then(j=>{if(CD!==me)return;me.d=j.data||{};me.st='ok';cdSent(me.d);
   if(me.sel==null){const s=(me.d.sections||[]).find(x=>(x.errors||[]).length||spBad(me.d,x));me.sel=s?s.key:((me.d.sections||[])[0]||{}).key||'_notes'}render()},
   e=>{if(CD!==me)return;me.st='err';me.err=e.message||'Confirmation data cannot be loaded.';render()})};
 ACT.obcd=()=>{const ctx=X.ctx(),o=ctx&&ctx.ob;if(!o)return;CD={id:o.id,name:nm(ctx),kode:ctx.kode,sel:null};S.modal={k:'obcd'};cdLoad()};
 ACT.obcdsel=k=>{if(CD){CD.sel=k;render()}};
 ACT.obcdre=()=>{if(CD)cdLoad()};
 ACT.obcdx=()=>{CD=null;S.modal=null;render()};
 const nameOf=(d,f,v)=>{const m=(d.names||{})[f];return m&&v!=null&&m[String(v)]!=null?m[String(v)]:null};
 const typed=(d,f,v)=>v==null||v===''?(d.typed||{})[f]||'':'';   /* typed by the candidate under Others, no master code yet */
 const val=(d,f,v,byH)=>{if(v==null||v==='')return '<span class="ob-v e">'+(typed(d,f,v)?esc('"'+typed(d,f,v)+'" (Lainnya)'):byH?'diisi HRIS':'–')+'</span>';
  if(Array.isArray(v))return '<span class="ob-v">'+esc(v.map(x=>{const n=nameOf(d,f,x);return n==null?String(x):x+' ('+n+')'}).join(', ')||'–')+'</span>';
  const t=typeof v==='object'?JSON.stringify(v):String(v),n=nameOf(d,f,v);return '<span class="ob-v">'+esc(t===''?'–':t)+(n!=null?'<small>'+esc(n)+'</small>':'')+'</span>'};
 const errsOf=(s,i)=>((s.errors||[]).find(e=>+e.row===i)||{}).messages||[];
 const rejected=d=>(d.sections||[]).filter(s=>(s.errors||[]).length);
 const cdBlk=d=>(d.blockers||[]).filter(b=>b!=='not_draft');
 /* "Perbaiki data": what comes from the Candidate Detail is corrected here, without leaving the Confirmation Data (the user, 15-12-2026).
    Section -> [field of HRIS, field of the form]; the first empty one is shown first. The right is the Edit of the candidate profile. */
 const FIX={employee_profile:[['kode_kota','tempat_lahir'],['tanggal_lahir','tanggal_lahir'],['jekel','jenis_kelamin'],['kode_status_pernikahan','kode_status_pernikahan'],['kode_agama','kode_agama'],['kode_negara','kewarganegaraan']],
  formal_education:[['kode_institusi','kode_institusi_pendidikan'],['kode_jurusan_pendidikan','kode_jurusan_pendidikan'],['tingkat_edukasi','jenjang'],['tahun_mulai','tahun_mulai'],['tahun_akhir','tahun_selesai']],
  address:[['alamat_domisili','alamat_saat_ini']],identity_card:[['nomor_kartu','no_identitas']],emergency_contact:[['nama_kontak','darurat_nama']]};
 const canFix=()=>recCan(AK+'edit_profile')||recCan('recruitment_candidate_personal_data_center.edit');
 const fixBtn=(d,s)=>{const F=FIX[s.key];if(!F||!X.inProc()||d.hris_draft_id!=null)return '';
  if(s.key==='identity_card'){ // the numbers of the approved documents win over the profile
   const q=((X.ctx()||{}).docs||[]).filter(x=>x.status!=='cancelled').sort((a,b)=>b.id-a.id)[0],doc=k=>((q&&q.items)||[]).find(i=>i.kode_dokumen===k&&i.status==='approved'),ktp=doc('KTP'),kk=doc('KK');
   if(!canFix())return note('','info','Kalau nomornya salah, minta recruiter memperbaikinya, lalu Muat ulang. Akun Anda tidak punya hak Edit data kandidat.');
   // always offered: HRIS cannot see a wrong digit by itself
   return '<div style="margin:0 0 10px;display:flex;gap:8px;flex-wrap:wrap">'+(ktp&&(ktp.data||{}).nik?B('Perbaiki data KTP','obcddoc',{sm:1,p:1,i:'edit',id:q.id+'|'+ktp.id}):B('Perbaiki data KTP','obcdfix',{sm:1,p:1,i:'edit',id:'no_identitas'}))+
    (kk?B('Perbaiki data KK','obcddoc',{sm:1,p:1,i:'edit',id:q.id+'|'+kk.id}):'')+'</div>'+(kk?'':note('','info','Nomor Kartu Keluarga bisa diisi setelah dokumennya diunggah dan disetujui di Administration Form.'))}
  const r=(s.rows||[])[0]||{},gap=F.find(([h])=>r[h]==null||r[h]==='');
  // the company, position and the like of the Employee Profile come from the offer, not from the candidate
  if(!gap&&(s.key==='employee_profile'||s.sent&&!(s.errors||[]).length))return '';
  return canFix()?'<div style="margin:0 0 10px">'+B('Perbaiki data','obcdfix',{sm:1,p:1,i:'edit',id:(gap||F[0])[1]})+'</div>':
   note('','info','Minta recruiter memperbaikinya di profil kandidat (Candidate Detail › Edit), lalu Muat ulang. Akun Anda tidak punya hak Edit data kandidat.')};
 ACT.obcddoc=v=>{const me=CD;if(me)X.fixDoc(v,{back:{k:'obcd'},saved:()=>{if(CD!==me)return;S.modal={k:'obcd'};cdLoad()}})};
 ACT.obcdfix=f=>{const me=CD;if(!me)return;recProf.editDetail(me.kode,{focus:f,back:{k:'obcd'},saved:()=>{if(CD!==me)return;S.modal={k:'obcd'};cdLoad();X.reload()}})};
 /* Belum Nikah with a husband or wife (the user, 15-12-2026): shown in both sections, with the button of where the status comes from
    (the approved KTP document wins over the profile). HRIS refuses it. */
 const spBad=(d,s)=>!!d.pasangan_belum_nikah&&d.hris_draft_id==null&&['employee_profile','family'].includes(s.key);
 const spNote=d=>{const x=d.pasangan_belum_nikah,q=((X.ctx()||{}).docs||[]).filter(r=>r.status!=='cancelled').sort((a,b)=>b.id-a.id)[0],ktp=((q&&q.items)||[]).find(i=>i.kode_dokumen==='KTP'&&i.status==='approved');
  return note('r','alert','Status pernikahan kandidat Belum Nikah'+(x.sumber==='ktp'?' (dari data KTP)':'')+', tetapi di Family ada '+(x.relasi||'pasangan')+(x.nama?' ('+x.nama+')':'')+'. HRIS menolak data ini. Perbaiki status pernikahannya, atau hapus baris pasangan di Candidate Detail › Family Member, lalu Muat ulang.')+
   (!canFix()||!X.inProc()?note('','info','Minta recruiter memperbaikinya. Akun Anda tidak punya hak Edit data kandidat.'):'<div style="margin:0 0 10px">'+
    (x.sumber==='ktp'&&ktp?B('Perbaiki data KTP','obcddoc',{sm:1,p:1,i:'edit',id:q.id+'|'+ktp.id}):B('Perbaiki data','obcdfix',{sm:1,p:1,i:'edit',id:'kode_status_pernikahan'}))+'</div>')};
 const secView=(d,s)=>{const rows=s.rows||[],byH=(s.by_hris||[]).filter(f=>!(s.rows||[]).length||(s.rows||[]).some(r=>r[f]==null||r[f]==='')),errs=(s.errors||[]).flatMap(e=>[].concat(e.messages||[]));let h='';
  if(spBad(d,s))h+=spNote(d);
  if(errs.length)h+=note('r','alert','HRIS menolak bagian ini'+(errs.length?': '+errs.slice(0,3).join('; '):'')+'. Perbaiki datanya, lalu Muat ulang.');
  const ty=[...new Set(rows.flatMap(r=>Object.keys(r||{}).filter(f=>typed(d,f,r[f]))))];
  if(ty.length)h+=note('a','info',ty.map(f=>fl(f)+' "'+d.typed[f]+'" diketik kandidat di pilihan Lainnya, belum ada kode masternya. Pilih yang sesuai dari daftar.').join('\n'));
  if(!spBad(d,s))h+=fixBtn(d,s);
  if(!s.sent)h+=note('a','info','Bagian ini tidak dikirim ke HRIS.');
  const sk=(d.dilewati||[]).filter(x=>x.bagian===s.key);if(sk.length)h+=note('a','info',sk.map(x=>x.alasan).filter(Boolean).join('\n')||'Dilewati.');
  if(byH.length)h+=note('','info','Diisi HRIS dari mapping (kosong di sini): '+byH.map(fl).join(', ')+'.');
  h+='<p class="mut small" style="margin:10px 0 8px">Nilai tampil apa adanya seperti dikirim; nama dari master di sampingnya.</p>';
  if(!rows.length)return h+'<p class="mut small">Tidak ada baris.</p>';
  if(KVS.includes(s.key)){const r=rows[0]||{},fs=Object.keys(r).concat(byH.filter(f=>!(f in r))),e0=errsOf(s,0);
   h+='<div class="ob-kvs'+(e0.length?' bad':'')+'">'+fs.map(f=>'<div><span title="'+esc(f)+'">'+esc(fl(f))+'</span>'+val(d,f,r[f],byH.includes(f))+'</div>').join('')+'</div>';
   if(e0.length)h+='<div class="ob-er">'+esc(e0.map(e=>'⚠ '+e).join('\n'))+'</div>';return h}
  const fs=[];rows.forEach(r=>Object.keys(r||{}).forEach(k=>{if(!fs.includes(k))fs.push(k)}));
  h+='<div class="ob-tb"><table><thead><tr><th>#</th>'+fs.map(f=>'<th title="'+esc(f)+'">'+esc(fl(f))+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map((r,i)=>'<tr'+(errsOf(s,i).length?' class="bad"':'')+'><td>'+(i+1)+'</td>'+fs.map(f=>'<td>'+val(d,f,(r||{})[f],false)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const re=[];rows.forEach((r,i)=>errsOf(s,i).forEach(e=>re.push('Baris '+(i+1)+': '+e)));if(re.length)h+='<div class="ob-er">'+esc(re.map(e=>'⚠ '+e).join('\n'))+'</div>';
  return h};
 const notesView=d=>{const hc=d.hris_check||{},bl=cdBlk(d);
  const grp=(t,lines,col)=>'<div style="margin-top:16px"><div style="font-size:11px;font-weight:700;letter-spacing:.03em;color:var(--mut);text-transform:uppercase;margin-bottom:6px">'+esc(t)+'</div>'+
   (lines.length?lines.map(l=>'<div style="font-size:12.5px;margin-bottom:4px;color:'+(col||'inherit')+'">• '+esc(l)+'</div>').join(''):'<div class="mut" style="font-size:12.5px">Tidak ada.</div>')+'</div>';
  const emptyOf=s=>(s.by_hris||[]).filter(f=>!(s.rows||[]).length||(s.rows||[]).some(r=>r[f]==null||r[f]===''));
  const byH=(d.sections||[]).filter(s=>emptyOf(s).length).map(s=>(s.title||secLab(s.key))+': '+emptyOf(s).map(fl).join(', '));
  return '<h3 style="font-size:15px;margin:0">Catatan</h3>'+(!hc.ran||!hc.ok?grp('Cek HRIS',[hc.message||'HRIS rejected the data.'],hc.ran?'#DC2626':null):'')+
   grp('Data wajib kurang (Pass ditolak)',(d.missing||[]).map(m=>MISS[m]||m),'#DC2626')+(d.problem?grp('Masalah isian onboarding',[d.problem],'#DC2626'):'')+(d.pasangan_belum_nikah&&d.hris_draft_id==null?grp('Data kandidat tidak cocok',['Belum Nikah tetapi ada '+(d.pasangan_belum_nikah.relasi||'pasangan')+' '+(d.pasangan_belum_nikah.nama||'')+' di Family.'],'#DC2626'):'')+
   grp('Pass belum bisa',bl.length?[blkText(bl)]:[])+grp('Dilewati (tidak dikirim)',(d.dilewati||[]).map(x=>secLab(x.bagian)+' — '+(x.alasan||'')))+grp('Diisi HRIS dari mapping (kosong di sini)',byH)};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='obcd'||!CD)return _m();const me=CD,d=me.d||{};
   const head='<div style="display:flex;gap:10px;align-items:center;padding:18px 20px 14px 24px;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:0"><h2 id="mdt" style="font-size:19px;font-weight:700;margin:0">Confirmation Data · New Employee HRIS</h2>'+
    '<p class="mut small" style="margin:2px 0 0">'+esc(me.name+' · '+me.kode)+(d.hris_draft_id!=null?' · data ini sudah dikirim ke HRIS. Koreksi berikutnya dilakukan di New Employee (draft '+esc(String(d.hris_draft_id))+').':' · data yang akan dikirim ke HRIS saat Pass, dari data onboarding yang tersimpan. Belum ada yang dikirim.')+'</p></div>'+B('','obcdx',{sm:1,i:'x'}).replace('<button','<button title="Tutup" aria-label="Tutup"')+'</div>';
   let body;
   if(me.st==='load'&&!me.d)body='<div class="card empty" role="status" style="margin:24px">Loading…</div>';
   else if(me.st==='err'&&!me.d)body='<div style="padding:24px">'+K.box('e',esc(me.err||'Confirmation data cannot be loaded.'))+'</div>';
   else{const hc=d.hris_check||{},rj=rejected(d),bl=cdBlk(d),sp=(d.sections||[]).some(x=>spBad(d,x)),skS=new Set((d.sections||[]).filter(s=>!s.sent).map(s=>s.key).concat((d.dilewati||[]).map(x=>x.bagian)));
    // the first three tiles count problems: none shows ✓ ("0 · Lolos cek HRIS" read as nothing passed)
    const card=(c,v,t)=>'<div class="ob-sc" style="--c:'+c+'"><b>'+esc(v)+'</b><span>'+esc(t)+'</span></div>';
    const sum='<div class="ob-sum">'+card(!hc.ran?'#2563EB':rj.length?'#DC2626':'#16A34A',hc.ran?(rj.length?String(rj.length):'✓'):'–',!hc.ran?'Cek HRIS tidak berjalan: '+(hc.message||'-'):rj.length?'Ditolak cek HRIS · '+rj.map(s=>s.title||secLab(s.key)).join(', '):d.hris_draft_id!=null?'Sudah diterima HRIS':'Lolos cek HRIS (stage 1 & 2)')+
     card((d.missing||[]).length?'#DC2626':'#16A34A',(d.missing||[]).length?String((d.missing||[]).length):'✓',(d.missing||[]).length?'Data wajib kurang: Pass akan ditolak':'Data wajib lengkap')+
     card(d.hris_draft_id!=null?'#2563EB':sp?'#DC2626':bl.length?'#B45309':'#16A34A',d.hris_draft_id!=null?'✓':sp||bl.length?String(bl.length+(sp?1:0)):'✓',d.hris_draft_id!=null?'Sudah dikirim ke HRIS (draft '+d.hris_draft_id+')':sp||bl.length?'Pass belum bisa: '+(sp?['Belum Nikah tetapi ada pasangan di Family']:[]).concat(bl.length?[blkText(bl)]:[]).join('; '):'Pass bisa dilakukan')+
     card('#2563EB',String(skS.size),'Bagian dilewati / sebagian diisi HRIS')+'</div>';
    const nNotes=(d.missing||[]).length+(d.dilewati||[]).length+(d.problem?1:0)+(sp?1:0)+(hc.ran&&!hc.ok||!hc.ran?1:0);
    const nav='<nav class="ob-nav" aria-label="Bagian">'+(d.sections||[]).map(s=>{const c=(s.errors||[]).length||spBad(d,s)?'#DC2626':s.sent?'#16A34A':'#94A3B8';
      return '<button type="button" data-act="obcdsel" data-id="'+esc(s.key)+'" class="'+(me.sel===s.key?'on':'')+'"><i style="background:'+c+'"></i>'+esc(s.title||secLab(s.key))+'<small>'+((s.rows||[]).length||'–')+'</small></button>'}).join('')+
     '<button type="button" data-act="obcdsel" data-id="_notes" class="'+(me.sel==='_notes'?'on':'')+'"><i style="background:#64748B"></i>Catatan<small>'+nNotes+'</small></button></nav>';
    const s=(d.sections||[]).find(x=>x.key===me.sel);
    body=sum+'<div class="ob-pn">'+nav+'<div style="flex:1;min-width:0;overflow:auto;padding:16px 24px">'+(me.sel==='_notes'||!s?notesView(d):'<h3 style="font-size:15px;margin:0 0 4px">'+esc(s.title||secLab(s.key))+'</h3>'+secView(d,s))+'</div></div>'}
   const foot='<div style="display:flex;gap:10px;align-items:center;padding:10px 24px;border-top:1px solid var(--line)"><span class="mut small" style="flex:1">'+(d.generated_at?'Disusun '+esc(dT(d.generated_at)):'')+'</span>'+
    B(me.st==='load'?'Memuat…':'Muat ulang','obcdre',{sm:1,dis:me.st==='load'})+B('Tutup','obcdx',{sm:1,p:1})+'</div>';
   return '<div class="ov r" style="background:rgba(15,23,42,.45)"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(1080px,100%);display:flex;flex-direction:column;padding:0">'+head+
    '<div style="flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden">'+body+'</div>'+foot+'</aside></div>'}}
}

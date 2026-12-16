/* ===== Recruitment Process: Documents, MCU and Technical Test, made like the old recruitment app (the user, 09-12-2026) =====
   section_documents, section_mcu, section_technical_test of the old app. Spec: recruitment-parity/specs/spec-process-A-core.md §6, §7, §9.
   Files are downloaded through HRIS (recDownload); uploads go as _files in the JSON body. */
{const X=RPROC,enc=encodeURIComponent,{tag,rD,full}=X;
 const can=k=>recCan('recruitment_process.'+k);
 /* a file chosen from the computer: accept like ".pdf,.jpg" */
 const pickFile=(accept,done)=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.style.display='none';document.body.appendChild(i);
  i.addEventListener('change',()=>{const f=i.files&&i.files[0];i.remove();if(f)done(f)});i.click()};
 const ext=(f,list)=>list.includes(String(f.name.split('.').pop()||'').toLowerCase());
 const dl=(p,n)=>srvWork('Opening the file…',async()=>{try{await recDownload(p,n)}catch(e){toast(esc(e.message),'err')}});
 /* a PDF made by a POST (the MCU cover letter) */
 const dlPost=(p,body,fb)=>srvWork('Making the letter…',async()=>{try{const r=await fetch('/hris-api/recruitment-portal/'+p,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{Accept:'application/json','Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''},body:JSON.stringify(body||{})});
   const cd=r.headers.get('Content-Disposition')||'';if(!r.ok||!/attachment/i.test(cd)){let m='The letter could not be made.';try{const j=await r.json();m=(j.errors&&Object.values(j.errors)[0]&&[].concat(Object.values(j.errors)[0])[0])||j.message||m}catch(e){}throw new Error(m)}
   const name=(cd.match(/filename="?([^";]+)"?/i)||[])[1]||fb,b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}
  catch(e){toast(esc(e.message),'err');return false}});
 const rowL=(l,v)=>v==null||v===''?'':'<div class="small" style="margin-top:3px"><span class="mut">'+esc(l)+'</span> '+esc(String(v))+'</div>';

 /* ================= Documents (Administration Form) §6 ================= */
 let MS=null;const LB={};
 const masters=async()=>{if(!MS){try{MS=(await rpApi('GET','candidate-masters')).data||{}}catch(e){MS={}}}return MS};
 const mn=(l,k)=>{const x=((MS||{})[l]||[]).find(y=>String(y.kode)===String(k));return x?x.nama:k};
 const hasAdmin=ctx=>((ctx.proc||{}).stages||[]).some(s=>(s.steps||[]).some(t=>(t.forms||[]).some(f=>f.jenis_form==='administration_form')));
 X.loaders.push(async ctx=>{if(!hasAdmin(ctx)){ctx.docs=null;return}
  const [j]=await Promise.all([rpApi('GET','candidates/'+enc(ctx.kode)+'/document-administrations'),masters()]);ctx.docs=j.data||[];
  const k=[];ctx.docs.forEach(r=>(r.items||[]).forEach(i=>{const t=(i.data||{}).tempat_lahir;if(t&&LB[t]==null)k.push(t)}));
  await Promise.all([...new Set(k)].map(c=>rpApi('GET','candidate-masters/kota?kode='+enc(c)).then(j=>{LB[c]=((j.data||[])[0]||{}).nama||c},()=>{LB[c]=c})))});
 const DST={open:['Open','#2563EB'],passed:['Passed','#16A34A'],failed:['Failed','#DC2626'],cancelled:['Cancelled','#64748B']};
 const IST={requested:['Requested','#94A3B8','○'],uploaded:['Uploaded','#4F46E5','◔'],approved:['Approved','#16A34A','✔'],rejected:['Rejected','#DC2626','✖']};
 const DATA=[['nik','NIK'],['nama','Name'],['tempat_lahir','Place of birth',v=>LB[v]||v],['tanggal_lahir','Date of birth',v=>rD(v)],['jenis_kelamin','Gender',v=>v==='L'?'Male':v==='P'?'Female':v],['alamat','Address'],
  ['kode_agama','Religion',v=>mn('agama',v)],['kode_status_pernikahan','Marital status',v=>mn('status_pernikahan',v)],['kewarganegaraan','Nationality',v=>mn('negara',v)],['no_kk','Family card no.'],['tanggal_nikah','Marriage date',v=>rD(v)],
  ['warga_negara','Citizenship (WNI: KTP as NPWP)'],['no_npwp','NPWP'],['kode_bank','Bank',v=>mn('bank',v)],['nomor_rekening','Account no.'],['atas_nama','Account holder'],['nomor_kartu','BPJS Kesehatan no.'],['nomor_kpj','KPJ no.'],['ipk','GPA']];
 /* the typed data of an approved KTP / KK stays correctable until the candidate is sent to HRIS (the user, 15-12-2026) */
 const canFixDoc=(r,i)=>['KTP','KK'].includes(i.kode_dokumen)&&i.status==='approved'&&['open','passed'].includes(r.status)&&X.inProc()&&(can('edit_profile')||recCan('recruitment_candidate_personal_data_center.edit'));
 const openReq=ctx=>(ctx.docs||[]).find(r=>r.status==='open');
 X.form.administration_form=(ctx,f,step)=>{const so=X.stepOf(step),rev=so&&so.s.progress!=='passed',ip=X.inProc(),req=openReq(ctx);
  const items=req?req.items||[]:[],up=items.filter(i=>i.status==='uploaded'),ok=items.filter(i=>['uploaded','approved'].includes(i.status));
  const acts=(rev&&req&&ip&&up.length&&X.canDoStep(step,'approve_document')?B('Confirm','rddok',{sm:1,p:1}):'')+(rev&&req&&ip&&ok.length&&X.canDoStep(step,'reject_document')?B('Reject','rddno',{sm:1,d:1}):'')+
   (rev&&req&&ip&&X.canDoStep(step,'fail_documents')?B('Fail (candidate fails)','rddfail',{sm:1,d:1}).replace('<button','<button title="More actions"'):'');
  const FS=X.FST[f.status]||[f.status,'#64748B'];
  const tiles=(ctx.docs||[]).map(r=>{const it=r.items||[],need=it.filter(i=>i.wajib!==false),done=need.filter(i=>['uploaded','approved'].includes(i.status)).length,appr=it.filter(i=>i.status==='approved').length,opt=it.length-need.length;
   return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:10px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+(r.status!=='open'?tag((DST[r.status]||[r.status])[0],(DST[r.status]||[0,'#64748B'])[1]):'')+
    '<b style="font-size:12.5px">'+done+' of '+need.length+' required uploaded · '+appr+' approved</b><span class="mut small">'+opt+' optional · opened '+rD(r.created_at)+'</span></div>'+(r.alasan_gagal?rowL('Fail reason',r.alasan_gagal):'')+
    it.map(i=>{const s=IST[i.status]||IST.requested,d=i.data||{},grid=DATA.filter(([k])=>d[k]!=null&&d[k]!=='').map(([k,l,fn])=>'<div><span class="mut" style="font-size:10.5px;display:block">'+esc(l)+'</span><b style="font-size:12px;font-weight:500">'+esc(String(fn?fn(d[k]):d[k]))+'</b></div>').join('');
     const can_up=r.status==='open'&&ip&&i.status!=='approved'&&can('upload_document');
     return '<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line);margin-top:8px"><span style="color:'+s[1]+';font-size:16px;width:18px">'+s[2]+'</span><div style="flex:1;min-width:0">'+
      '<b style="font-size:13px">'+esc((i.dokumen||{}).nama||i.kode_dokumen)+'</b>'+(i.wajib===false?' '+tag('Optional','#64748B'):'')+
      '<div class="mut small">'+esc(i.uploaded_at||i.nama_file?(i.nama_file||'File')+' · uploaded '+rD(i.uploaded_at,1):'Not uploaded yet')+'</div>'+
      (i.status==='rejected'?'<div class="small" style="color:#B91C1C">Sent back: '+esc(i.alasan_ditolak||'-')+'</div>':'')+
      (grid?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px 12px;margin-top:6px">'+grid+'</div>':'')+'</div>'+
      '<div style="display:flex;gap:4px;align-items:flex-start">'+tag(s[0],s[1])+(i.has_file?B('Download','rddview',{sm:1,id:r.id+'|'+i.id}):'')+(can_up?B('Upload for the candidate','rddup',{sm:1,id:r.id+'|'+i.id}):'')+(canFixDoc(r,i)?B('Correct Data','rddfix',{sm:1,i:'edit',id:r.id+'|'+i.id}):'')+'</div></div>'}).join('')+'</div>'}).join('');
  return '<div class="rs-card"><div class="rs-ch">'+ic('clip',16)+'<b>Administration Form</b>'+tag(FS[0],FS[1])+'<span style="flex:1"></span>'+acts+'</div>'+
   (ctx.docs&&ctx.docs.length?tiles:'<p class="mut small" style="margin:0">Waiting for this step to start: the candidate then uploads the documents in Portal 2.</p>')+'</div>'};
 const item=v=>{const [r,i]=String(v).split('|'),ctx=X.ctx(),q=(ctx.docs||[]).find(x=>String(x.id)===r);return [q,q&&(q.items||[]).find(x=>String(x.id)===i)]};
 ACT.rddview=v=>{const [r,i]=item(v);if(i)dl('document-administrations/'+r.id+'/documents/'+i.id+'/file',i.nama_file||((i.dokumen||{}).nama||'document')+'.pdf')};
 /* QA B72 (the user 11-12-2026): HR uploading for the candidate types the document's data too, the same fields the candidate types in
    Portal 2 (portal App\Support\DocumentData::FIELDS); without them a KK uploaded by HR did not reach the New Employee. The KTP is
    prefilled from the candidate's profile; a document without data fields (CV, ijazah, ...) asks for the file only. */
 const DIG=(k,l,a,b)=>({k,l,req:1,chk:v=>{const d=String(v[k]||'').replace(/[\s.\-]/g,'');return !d?'':!/^\d+$/.test(d)?'Digits only.':d.length<a||d.length>b?(a===b?'Must be '+a+' digits.':'Must be '+a+' to '+b+' digits.'):''}});
 const ML=l=>()=>((MS||{})[l]||[]).map(x=>[x.kode,x.nama]);
 const DOCF={
  KTP:[DIG('nik','NIK',16,16),{k:'nama',l:'Name',req:1,max:100},{k:'tempat_lahir',l:'Place of birth',t:'pick',list:'kota',pick:{search:async q=>((await rpApi('GET','candidate-masters/kota?limit=50&search='+enc(q))).data||[]).map(x=>[x.kode,x.nama])}},
   {k:'tanggal_lahir',l:'Date of birth',t:'date',req:1},{k:'jenis_kelamin',l:'Gender',t:'sel',req:1,opts:()=>[['L','Male'],['P','Female']]},
   {k:'kode_agama',l:'Religion',t:'sel',opts:ML('agama')},{k:'kode_status_pernikahan',l:'Marital status',t:'sel',opts:ML('status_pernikahan')},
   {k:'kewarganegaraan',l:'Nationality',t:'sel',opts:ML('negara')},{k:'alamat',l:'Address',t:'area',req:1,w:1,max:1000}],
  KK:[DIG('no_kk','Family card (KK) no.',16,16)],
  AKTA_NIKAH:[{k:'tanggal_nikah',l:'Marriage date',t:'date',req:1}],
  NPWP:[{k:'warga_negara',l:'Citizenship',t:'sel',req:1,opts:()=>[['WNI','WNI (the NPWP is the NIK on the KTP)'],['WNA','WNA']]},DIG('no_npwp','NPWP no.',15,16)],
  REKENING:[{k:'kode_bank',l:'Bank',t:'sel',req:1,opts:ML('bank')},DIG('nomor_rekening','Account no.',5,20),{k:'atas_nama',l:'Account holder',req:1,max:100}],
  BPJS_KES:[DIG('nomor_kartu','BPJS Kesehatan card no.',13,13)],
  BPJS_TK:[DIG('nomor_kpj','KPJ no.',11,11)],
  TRANSKRIP:[{k:'ipk',l:'GPA (0–4; required when the profile has none)',t:'dec',chk:v=>v.ipk!==''&&v.ipk!=null&&(+v.ipk<0||+v.ipk>4)?'GPA is 0 to 4.':''}]};
 ACT.rddup=async v=>{const [r,i]=item(v);if(!i)return;const ctx=X.ctx(),code=i.kode_dokumen,F=DOCF[code]||[],nm=(i.dokumen||{}).nama||code;
  let d=Object.assign({},i.data||{}),lab={};
  if(F.length){await masters();
   if(code==='KTP'&&!i.data){try{const p=(await rpApi('GET','candidates/'+enc(ctx.kode)+'/detail')).data||{},c=ctx.c||{};
    d={nik:p.no_identitas||'',nama:[c.nama_depan,c.nama_belakang].filter(Boolean).join(' ')||c.nama||'',tempat_lahir:p.tempat_lahir||'',tanggal_lahir:p.tanggal_lahir||'',jenis_kelamin:p.jenis_kelamin||'',
     kode_agama:p.kode_agama||'',kode_status_pernikahan:p.kode_status_pernikahan||'',kewarganegaraan:p.kewarganegaraan||'',alamat:(p.alamat_ktp_sama?p.alamat_saat_ini_lengkap||p.alamat_saat_ini:p.alamat_ktp_lengkap||p.alamat_ktp)||''}}catch(e){}}
   if(d.tempat_lahir)lab.tempat_lahir=LB[d.tempat_lahir]||((await rpApi('GET','candidate-masters/kota?kode='+enc(d.tempat_lahir)).catch(()=>({data:[]}))).data||[{}])[0]?.nama||d.tempat_lahir}
  recForm({t:'Upload for the candidate',sub:nm+(F.length?' · the file is approved at once; the data goes to the New Employee in HRIS.':' · the file is approved at once.'),w:F.length>2?640:480,d,lab,ok:'Upload',
   F:[{k:'file',l:'File (PDF, JPG or PNG)',t:'file',req:1,w:1,accept:'.pdf,.jpg,.jpeg,.png',ext:['pdf','jpg','jpeg','png']},...F],
   go:async b=>{const body={approve:1,_files:{file:await recFile64(b.file)}};
    if(F.length){const data={};F.forEach(f=>{const x=b[f.k];if(x!==null&&x!==undefined&&x!=='')data[f.k]=f.t==='dec'?+x:String(x).trim()});body.data=data}
    return rpApi('POST','document-administrations/'+r.id+'/documents/'+i.id+'/upload',body)},after:()=>X.reload()})};
 /* o = {back, saved} when it opens over the Confirmation Data */
 X.fixDoc=async(v,o={})=>{const [r,i]=item(v);if(!i||!canFixDoc(r,i))return;const F=DOCF[i.kode_dokumen],d=Object.assign({},i.data||{}),lab={};
  try{await masters();if(d.tempat_lahir)lab.tempat_lahir=LB[d.tempat_lahir]||((await rpApi('GET','candidate-masters/kota?kode='+enc(d.tempat_lahir))).data||[{}])[0]?.nama||d.tempat_lahir}catch(e){return toast(esc(e.message),'err')}
  recForm({t:'Correct Data · '+((i.dokumen||{}).nama||i.kode_dokumen),sub:'Type what the uploaded file shows. The file stays; the change is recorded in the candidate history.',w:F.length>2?640:480,d,lab,F,back:o.back,
   go:async b=>{const data={};F.forEach(f=>{const x=b[f.k];if(x!==null&&x!==undefined&&x!=='')data[f.k]=String(x).trim()});return rpApi('PUT','document-administrations/'+r.id+'/documents/'+i.id+'/data',{data})},
   after:()=>{if(o.saved)o.saved();X.reload()}})};
 ACT.rddfix=v=>X.fixDoc(v);
 ACT.rddok=()=>{const ctx=X.ctx(),r=openReq(ctx);if(!r)return;const up=(r.items||[]).filter(i=>i.status==='uploaded'),miss=(r.items||[]).filter(i=>i.wajib!==false&&!['uploaded','approved'].includes(i.status)).length;
  recAsk({t:'Confirm Documents',ok:'Yes',msg:'Approve the '+up.length+' uploaded document(s)?'+(miss===0?' Document administration then passes.':' '+miss+(miss===1?' required document is':' required documents are')+' not uploaded yet; the step passes once they are approved.'),
   go:()=>srvWork('Saving…',async()=>{let n=0;try{for(const i of up){await rpApi('POST','document-administrations/'+r.id+'/documents/'+i.id+'/approve',{uploaded_at:i.uploaded_at});n++}toast(n+' document(s) approved.')}catch(e){toast(esc(e.message),'err')}X.reload()})})};
 ACT.rddno=()=>{const ctx=X.ctx(),r=openReq(ctx);if(!r)return;const it=(r.items||[]).filter(i=>['uploaded','approved'].includes(i.status));
  recForm({t:'Reject Documents',sub:'Tick the documents to send back. The candidate sees the reason in Portal 2 and uploads them again.',ok:'Reject',w:600,
   F:it.map(i=>({k:'d'+i.id,l:((i.dokumen||{}).nama||i.kode_dokumen)+(i.nama_file?' · '+i.nama_file:''),t:'tog',w:1})).concat([{k:'alasan',l:'Reason',t:'area',rows:3,req:1,w:1,msg:'Reason is required',chk:v=>it.some(i=>v['d'+i.id])?'':'Pick at least one document'}]),
   go:async b=>{let n=0;for(const i of it.filter(i=>b['d'+i.id])){await rpApi('POST','document-administrations/'+r.id+'/documents/'+i.id+'/reject',{uploaded_at:i.uploaded_at,alasan:b.alasan});n++}return {message:n+' document(s) sent back to the candidate.'}},
   after:()=>X.reload()})};
 ACT.rddfail=()=>{const ctx=X.ctx(),r=openReq(ctx);if(!r)return;X.failDialog({t:'Fail Document Administration',sub:'The candidate fails. The reason is internal.',text:1,save:'Fail',go:b=>rpApi('POST','document-administrations/'+r.id+'/fail',b)})};

 /* ================= MCU §7 ================= */
 const MST={scheduled:['Scheduled','#2563EB'],fit:['Fit','#16A34A'],fit_with_note:['Fit with Note','#B45309'],unfit:['Unfit','#DC2626'],cancelled:['Cancelled','#64748B']};
 X.loaders.push(async ctx=>{if(ctx.step!=='mcu'){ctx.mcus=null;return}ctx.mcus=(await rpApi('GET','candidates/'+enc(ctx.kode)+'/mcus')).data||[]});
 const curMcu=ctx=>(ctx.mcus||[]).find(m=>m.hasil!=='cancelled');
 X.check.mcu=ctx=>{const m=curMcu(ctx);return [{label:'MCU Result',done:!!m&&['fit','fit_with_note'].includes(m.hasil),detail:!m?'No MCU yet':{scheduled:'Waiting for the result',fit:'Fit',fit_with_note:'Fit with note',unfit:'Unfit: fail the step or ask for a second opinion'}[m.hasil]||m.hasil}]};
 X.sec.mcu=ctx=>{const c=ctx.c,so=X.stepOf('mcu'),dec=so&&['passed','failed'].includes(so.s.own_progress),ip=X.inProc(),list=ctx.mcus||[],cur=curMcu(ctx);
  const jd=c.tanggal_bergabung_mcu?rD(c.tanggal_bergabung_mcu)+' (updated at MCU; offering '+rD(c.tanggal_bergabung)+')':c.tanggal_bergabung?rD(c.tanggal_bergabung)+' (offering)':'Not set yet';
  const join='<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span class="mut small" style="width:90px">Join Date</span><b style="font-size:13px;font-weight:500;flex:1">'+esc(jd)+'</b>'+(ip&&!dec&&can('schedule_mcu')?B('Update Join Date','rmjoin',{sm:1}):'')+'</div>';
  const head='<div class="rs-ch"><b>Medical Check-Up</b><span style="flex:1"></span>'+(ip&&!list.some(m=>m.hasil==='scheduled')&&so&&so.s.own_progress!=='passed'&&can('schedule_mcu')?B('Schedule MCU','rmnew',{sm:1,p:1}):'')+'</div>';
  if(!list.length)return '<div class="rs-card">'+head+join+'<p class="mut small">No MCU yet</p></div>';
  const tiles=list.map(m=>{const s=MST[m.hasil]||[m.hasil,'#64748B'],isCur=m===cur,lab=m.lab||{};
   const b=(m.has_report?B('Report','rmrep',{sm:1,id:m.id}):'')+(m.hasil!=='cancelled'&&can('issue_mcu_letter')?B('Cover Letter','rmlet',{sm:1,id:m.id}):'')+
    (m.hasil==='scheduled'?(can('schedule_mcu')?B('Edit','rmmcued',{sm:1,id:m.id}):'')+(can('record_mcu_result')?B('Result','rmres',{sm:1,p:1,id:m.id}):'')+(can('cancel_mcu')?B('Cancel','rmcan',{sm:1,d:1,id:m.id}):''):'')+
    (m.hasil!=='scheduled'&&m.hasil!=='cancelled'&&isCur&&!dec&&can('record_mcu_result')?B('Correct','rmcor',{sm:1,id:m.id}):'')+
    (m.hasil==='unfit'&&isCur&&!dec&&can('mcu_second_opinion')?B('Second Opinion','rmsec',{sm:1,id:m.id}):'');
   return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:8px"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+tag(s[0],s[1])+(m.id_mcu_sebelumnya?tag('Second opinion','#4F46E5'):'')+
    '<span class="small">'+esc(rD(m.tanggal,1)+' · '+(lab.nama||m.kode_lab||'-'))+'</span><span style="flex:1"></span>'+b+'</div>'+
    rowL('Lab',[lab.nama,lab.alamat,lab.telp].filter(Boolean).join(' · '))+rowL('Place note',m.alamat)+rowL('Notes',m.catatan)+(m.recorded_at?rowL('Recorded',rD(m.recorded_at,1)):'')+'</div>'}).join('');
  return '<div class="rs-card">'+head+'<div style="display:flex;gap:8px;margin:4px 0"><span class="mut small" style="width:90px">Company</span><b style="font-size:13px;font-weight:500">'+esc((c.perusahaan||{}).nama||c.kode_perusahaan||'Not picked yet (payroll picks it on the C&B proposal)')+'</b></div>'+join+
   (c.nomor_mcu?'<div style="display:flex;gap:8px;margin:4px 0"><span class="mut small" style="width:90px">Letter No.</span><b style="font-size:13px;font-weight:500">'+esc(c.nomor_mcu)+'</b></div>':'')+tiles+'</div>'};
 const mcu=id=>(X.ctx().mcus||[]).find(m=>String(m.id)===String(id));
 const lab=q=>rpApi('GET','lab/dropdown?search='+enc(q)).then(j=>(j.data||[]).map(l=>[l.kode,l.nama+' · '+(l.alamat||'-')]));
 const schedule=(m,mode)=>{const ctx=X.ctx(),d=m&&mode==='edit'?{dt:m.tanggal,kode_lab:m.kode_lab,alamat:m.alamat}:{};
  recForm({t:mode==='edit'?'Edit MCU':mode==='second'?'Second Opinion MCU':'Schedule MCU',sub:full(ctx.c),w:640,d,lab:m&&mode==='edit'&&m.lab?{kode_lab:m.lab.nama+' · '+(m.lab.alamat||'-')}:{},
   F:[{k:'dt',l:'Date & Time',t:'dtl',req:1},{k:'kode_lab',l:'Lab',t:'pick',req:1,list:'lab',pick:{search:lab}},{k:'alamat',l:'Place Note (optional)',t:'text',max:255,w:1}],
   prep:v=>{if(!v.dt)v.dt=recToday()+'T09:00'},
   body:(v,b)=>({tanggal:String(b.dt).replace('T',' ').slice(0,16)+':00',kode_lab:b.kode_lab,alamat:b.alamat||null}),
   go:b=>mode==='edit'?rpApi('PATCH','mcus/'+m.id,b):mode==='second'?rpApi('POST','mcus/'+m.id+'/second-opinion',b):rpApi('POST','candidates/'+enc(ctx.kode)+'/mcus',b),after:()=>X.reload()})};
 ACT.rmnew=()=>schedule(null,'new');/* not rmedit: that is the Edit of the recruitment masters (77); the same name broke it (UAT 15-12-2026) */ACT.rmmcued=id=>schedule(mcu(id),'edit');ACT.rmsec=id=>schedule(mcu(id),'second');
 ACT.rmcan=id=>{const m=mcu(id);if(!m)return;recAsk({t:'Cancel MCU',ok:'Yes',d:1,msg:m.id_mcu_sebelumnya?'Cancel this second opinion? The earlier Unfit stands again.':'Cancel this MCU?',go:()=>X.act('Saving…',()=>rpApi('POST','mcus/'+m.id+'/cancel'))})};
 ACT.rmrep=id=>dl('mcus/'+id+'/report','mcu-report-'+id+'.pdf');
 ACT.rmlet=id=>{const ctx=X.ctx();if(!ctx.c.kode_perusahaan)return toast('The company is not picked yet: payroll picks it on the C&amp;B proposal (Offering).','err');const had=!!ctx.c.nomor_mcu;
  const get=nik=>dlPost('mcus/'+id+'/letter',nik?{nik_penandatangan:nik}:{},'surat-mcu-'+id+'.pdf').then(ok=>{if(ok&&!had)X.reload()});
  // the signer is kept with the letter the first time; later downloads reuse it
  const m=mcu(id);if(m&&m.nik_penandatangan)return get(null);
  recSigner('mcu','Signer of the MCU letter',get)};
 const result=(m,corr)=>{if(!m)return;const lab_=(m.lab||{}).nama||m.kode_lab||'-';
  recForm({t:corr?'Correct MCU Result':'Record MCU Result',sub:lab_+' · '+rD(m.tanggal,1),w:620,d:{hasil:corr?m.hasil:'fit',catatan:corr?m.catatan||'':''},
   F:[{k:'hasil',l:'Result',t:'sel',req:1,opts:()=>[['fit','Fit'],['fit_with_note','Fit with Note'],['unfit','Unfit']]},
    {k:'report',l:'Report (PDF)',t:'file',accept:'.pdf,application/pdf',ext:['pdf'],hint:m.has_report?'Current report kept':''},
    {k:'catatan',l:'Notes',t:'area',rows:3,w:1,chk:v=>v.hasil==='fit_with_note'&&!String(v.catatan||'').trim()?'Notes are required for Fit with Note':''}],
   extra:v=>'<div class="rp-box" style="background:'+(v.hasil==='unfit'?'#FEF2F2;color:#B91C1C':'#EFF6FF;color:#1D4ED8')+'">'+(v.hasil==='unfit'?'Unfit fails the candidate. A second opinion can be scheduled afterwards.':corr?'Correcting Unfit to Fit brings a failed candidate back in process.':'A pass may complete the candidate when every step has passed.')+'</div>',
   go:async b=>{const body={hasil:b.hasil};if(b.catatan)body.catatan=b.catatan;if(b.report)body._files={report:await recFile64(b.report)};return rpApi(corr?'PATCH':'POST','mcus/'+m.id+'/result',body)},after:()=>X.reload()})};
 ACT.rmres=id=>result(mcu(id),false);ACT.rmcor=id=>result(mcu(id),true);
 ACT.rmjoin=()=>{const ctx=X.ctx(),c=ctx.c,today=recToday();
  recForm({t:'Update Join Date',sub:full(c),w:520,d:{tanggal_bergabung:String(c.tanggal_bergabung_mcu||c.tanggal_bergabung||'').slice(0,10)},
   F:[{k:'tanggal_bergabung',l:'New Join Date',t:'date',req:1,chk:v=>v.tanggal_bergabung&&v.tanggal_bergabung<today?'The join date cannot be before today':''}],
   extra:()=>'<p class="small" style="margin:10px 0 0"><span class="mut">Offering join date</span> '+esc(rD(c.tanggal_bergabung))+'</p><div class="rp-box" style="background:#EFF6FF;color:#1D4ED8">The onboarding uses this date. The C&amp;B proposal and the offer letter keep the offering join date.</div>'+
    (c.tanggal_bergabung_mcu?'<div style="margin-top:8px">'+B('Use the offering join date again','rmjoinback',{sm:1})+'</div>':''),
   go:b=>rpApi('PATCH','candidates/'+enc(ctx.kode)+'/join-date',{tanggal_bergabung:b.tanggal_bergabung}),after:()=>X.reload()})};
 ACT.rmjoinback=()=>{const ctx=X.ctx();ACT.pffx();X.act('Saving…',()=>rpApi('PATCH','candidates/'+enc(ctx.kode)+'/join-date',{tanggal_bergabung:null}))};

 /* ================= Technical Test §9 ================= */
 const TT=['pdf','jpg','jpeg','png','zip','rar','doc','docx','xls','xlsx','ppt','pptx'];const WHO={};
 X.loaders.push(async ctx=>{if(ctx.step!=='technical_test'){ctx.tt=null;return}ctx.tt=(await rpApi('GET','candidates/'+enc(ctx.kode)+'/technical-test-results')).data||[];
  await Promise.all([...new Set(ctx.tt.map(f=>f.created_by).filter(n=>n&&WHO[n]==null))].map(n=>rpApi('GET','karyawan/dropdown?limit=50&search='+enc(n)).then(j=>{const x=(j.data||[]).find(y=>String(y.nik)===String(n));WHO[n]=x?x.nama:n},()=>{WHO[n]=n})))});
 X.check.technical_test=ctx=>{const n=(ctx.tt||[]).length;return [{label:'Technical Test Result',done:n>0,detail:n?n+' file(s) uploaded':'Not uploaded yet'}]};
 const size=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.ceil((b||0)/1024)+' KB';
 X.sec.technical_test=ctx=>{const so=X.stepOf('technical_test'),ed=X.inProc()&&so&&!['passed','failed'].includes(so.s.progress)&&can('assign_test'),f=ctx.tt||[];
  return '<div class="rs-card"><div class="rs-ch"><b>Technical Test Result</b><span style="flex:1"></span>'+(ed&&f.length?B(ctx.ttUp?'Uploading…':'Upload File','rttup',{sm:1,p:1,dis:!!ctx.ttUp}):'')+'</div>'+
   '<p class="mut small" style="margin:0 0 10px">Upload the final result of the technical test (PDF, image, ZIP/RAR or Office, max 20 MB each). Once a file is uploaded, pass or fail the technical test at the bottom of this page.</p>'+
   (f.length?f.map(x=>'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)">'+ic('clip',16)+'<div style="flex:1;min-width:0"><b style="font-size:13px">'+esc(x.nama_file||'File')+'</b><div class="mut small">'+esc(size(x.ukuran)+' · '+rD(x.created_at,1)+' · '+(WHO[x.created_by]||x.created_by||'-'))+'</div></div>'+
     B('Open','rttopen',{sm:1,id:x.id})+(ed?B('','rttdel',{sm:1,d:1,i:'trash',id:x.id}).replace('<button','<button title="Delete" aria-label="Delete"'):'')+'</div>').join(''):
    '<button type="button" class="btn" style="width:100%;height:110px;border-style:dashed;justify-content:center" '+(ed?'data-act="rttup"':'disabled')+'>'+(ctx.ttUp?'Uploading…':ed?ic('up',18)+' Click to upload the technical test result':'No technical test result uploaded')+'</button>')+'</div>'};
 ACT.rttup=()=>{const ctx=X.ctx();pickFile(TT.map(e=>'.'+e).join(','),f=>{if(!ext(f,TT))return toast('Choose a PDF, image, ZIP/RAR or Office file.','err');ctx.ttUp=1;render();
  X.act('Uploading…',async()=>{try{return await rpApi('POST','candidates/'+enc(ctx.kode)+'/technical-test-results',{_files:{file:await recFile64(f)}})}finally{ctx.ttUp=0}})})};
 ACT.rttopen=id=>{const ctx=X.ctx(),x=(ctx.tt||[]).find(y=>String(y.id)===String(id));if(x)dl('candidates/'+enc(ctx.kode)+'/technical-test-results/'+x.id+'/file',x.nama_file)};
 ACT.rttdel=id=>{const ctx=X.ctx(),x=(ctx.tt||[]).find(y=>String(y.id)===String(id));if(!x)return;recAsk({t:'Delete File',ok:'Yes',d:1,msg:'Delete "'+esc(x.nama_file)+'" from the technical test result?',go:()=>X.act('Deleting…',()=>rpApi('DELETE','candidates/'+enc(ctx.kode)+'/technical-test-results/'+x.id))})};
}

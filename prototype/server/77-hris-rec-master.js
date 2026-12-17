/* ===== Recruitment · Master and the simple lists of Configuration, as in the old recruitment app (the user, 08-12-2026) =====
   Old app: lib/modules/recruitment/recruitment_setup (ScreenRecruitmentSetup, DialogFormRecruitmentMaster, model_recruitment_master).
   The data are the tables of the recruitment portal (talent_recruitment), read and changed through /hris-api/recruitment-portal/,
   so what HR sets here is what the process uses. Rights: the menu and its Add / Edit / Delete buttons in User Group. */
const RMS={
 '/recruitment_config/candidate_source':{api:'sumber-kandidat',l:'Candidate Source',sub:'Where HR found a candidate outside the job portal (LinkedIn, JobStreet, ...)',
  use:'Picked as the Source Name when HR enters an applicant found outside the job portal (Manual Input). It goes with the candidate and shows on Candidate Data; applicants from the portal show FR Job Portal.',
  unpaged:1,f:[['code','Code',{req:1,max:10,api:'kode',once:1}],['name','Source Name',{req:1,api:'nama'}]]},
 '/recruitment_config/company_letter':{api:'surat-perusahaan',l:'Company Letter',sub:'Company details printed on contract letters',noStatus:1,noAdd:1,del:'clear',
  use:'Printed on the PKWT/PKWTT letter. Every active HRIS company is listed; Delete clears its details. (The MCU cover letter uses the letterhead of Recruitment › Configuration › Letterhead & District.)',
  key:'kode_perusahaan',f:[['code','Code',{gen:1,api:'kode_perusahaan'}],['name','Company',{gen:1,api:'nama'}],['address','Address',{max:2000,api:'alamat',area:1}],['contact','Contact No.',{max:50,api:'no_kontak'}],
   ['manager','Recruitment Manager',{max:100,api:'nama_recruitment_manager'}],['letterhead','Letterhead',{max:2000,api:'kop',area:1}],['filled','Filled',{gen:1,api:'terisi',t:'bool'}]]},
 '/recruitment_config/document':{api:'dokumen',l:'Document',sub:'Document types of the Administration Form; required or optional is set per field in the form template',
  use:'Listed when HR requests administration documents. "Pre-ticked" decides which are ticked by default: always, unless the candidate is a fresh graduate, or never.',
  unpaged:1,f:[['code','Code',{req:1,max:10,api:'kode',once:1}],['name','Document',{req:1,api:'nama'}],['requirement','Applies to',{req:1,api:'syarat',opt:['selalu','berpengalaman','menikah','manual']}],
   ['description','Instructions',{max:5000,api:'deskripsi',area:1}]]},
 '/recruitment_config/interview_competency':{api:'interview-kriteria',l:'Interview Competency',sub:'Competencies scored in the interview report',
  use:'Each active competency is scored 1–5 in the HR and user interview reports.',key:'id',
  f:[['code','ID',{gen:1,api:'id'}],['name','Competency',{req:1,max:100,api:'header'}],['subheader','Sub-competency',{max:100,api:'subheader'}],['description','Description',{max:5000,api:'deskripsi',area:1}]]},
 '/recruitment_config/mcu_lab':{api:'lab',l:'MCU Laboratory',sub:'Partner labs and clinics for the MCU',
  use:'Used when scheduling an MCU: the recruiter picks an active lab; its name and address go on the MCU cover letter.',
  f:[['code','Code',{gen:1,api:'kode'}],['name','Laboratory Name',{req:1,max:100,api:'nama'}],['address','Address',{req:1,max:500,api:'alamat',area:1}],['phone','Phone',{max:50,api:'telp'}]]},
 '/recruitment_config/rejection_reason':{api:'alasan',l:'Rejection Reason',sub:'Reasons picked across the process (fail, withdraw, release, cancel, offering); Notes Required = the notes must say why (e.g. Lainnya)',
  use:'Used when closing a process (release or blacklist). Reasons are picked by category, no free text.',
  f:[['code','Code',{req:1,max:10,api:'kode',once:1}],['category','Category',{req:1,api:'kategori',opt:['umum','offering']}],['reason','Reason',{req:1,max:100,api:'nama'}],['notes_required','Notes Required',{api:'wajib_catatan',t:'bool'}]]},
 '/recruitment_config/relationship':{api:'hubungan',l:'Relationship',sub:'Family, relative and reference relationships',
  use:"Picked for a candidate's family members, relatives in the company, emergency contact and references.",
  unpaged:1,f:[['code','Code',{req:1,max:10,api:'kode',once:1}],['name','Relationship',{req:1,api:'nama'}]]},
 '/recruitment_config/recruitment_cost':{api:'recruitment-cost',l:'Recruitment Cost',sub:'Cost items, their report type, and the step where each is filled in',
  use:"Each active item shows on its step of a candidate's process, where HR fills in the amount. A required item must be filled in before Pass (on the onboarding: before Post). Amounts already saved keep the step and type they were saved under.",
  f:[['code','Code',{gen:1,api:'kode'}],['name','Cost Item',{req:1,max:150,api:'nama'}],['type','Type',{req:1,api:'tipe',opt:['alat_kerja','kandidat']}],['required_item','Required',{api:'is_wajib',t:'bool'}],
   ['input_step','Filled In At',{req:1,api:'input_proses',opt:['screening','interview','technical_test','psychotest','offering','mcu','onboarding']}]]},
 '/recruitment_config/recruitment_sla':{api:'recruitment-sla',l:'Recruitment SLA',sub:'PTK lead time per location, in working days from approval to offering Pass',noStatus:1,noAdd:1,del:'none',key:'id',
  use:"The dashboard's SLA Achievement: a closed PTK meets the SLA when the working days from its approval to the offering Pass are at most the lead time of its location. Every HRIS location is listed (a new one appears with 29 days for OF locations, else 13); only the lead time is edited.",
  f:[['code','ID',{gen:1,api:'id'}],['location','Location',{gen:1,api:'lokasi'}],['location_name','Location Name',{gen:1,api:'nama_lokasi'}],['lead_time','Lead Time (days)',{req:1,api:'lead_time_ptk',t:'num'}]]}};
/* the labels of the choices, as in the old app (masterOptionLabel) */
const RMOPT={umum:'General',offering:'Offering',selalu:'Always',berpengalaman:'Experienced only',menikah:'Required when married',manual:'As the form template',alat_kerja:'Work Tools',kandidat:'Candidate',
 screening:'Screening',interview:'Interview',technical_test:'Technical Test',psychotest:'Psychotest',mcu:'MCU',onboarding:'Onboarding'};
const rmOpt=v=>v==null||v===''?'-':(RMOPT[v]||v);
const recDT=v=>{if(!v)return '';const d=new Date(v);if(isNaN(d))return String(v);const p=n=>String(n).padStart(2,'0');return p(d.getDate())+'-'+p(d.getMonth()+1)+'-'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())};
/* reload the list of a recruitment master or template */
const rmReload=r=>{const P=xp(r);P.st='';P.ed=null;S.modal=null;render()};
const recYes=v=>v===true||v===1||v==='1';
/* a small coloured label, as RecruitmentToneChip */
const recTone=(t,c)=>'<span class="chip '+(c||'')+'"><i></i>'+esc(t)+'</span>';
{const ON=Object.keys(RMS);
 ON.forEach(r=>{LIVE.add(r);if(IDX_R[r])IDX_R[r].hid=0});
 const val=(d,x)=>{const v=x[d[2].api];return d[2].t==='bool'?recYes(v):v};
 const keyOf=(D,x)=>String(x[D.key||'kode']??'');
 const load=r=>{xp(r).st='';render()};
 const fetchList=async(r,P)=>{const D=RMS[r];
  if(D.unpaged){const res=await rpApi('GET',D.api+(P.f?'?aktif='+P.f:''));const q=(P.q||'').toLowerCase();
   const all=(res.data||[]).filter(x=>!q||((x.kode||'')+' '+(x.nama||'')).toLowerCase().includes(q)),last=Math.max(1,Math.ceil(all.length/P.per));
   P.pg=Math.min(Math.max(1,P.pg),last);P.res={data:all.slice((P.pg-1)*P.per,P.pg*P.per),meta:{current_page:P.pg,last_page:last,total:all.length}};return}
  const q=['page='+P.pg,'per_page='+P.per];if(P.q)q.push('search='+encodeURIComponent(P.q));if(P.f!==''&&!D.noStatus)q.push('aktif='+P.f);
  P.res=await rpApi('GET',D.api+'?'+q.join('&'))};
 const cell=(d,x)=>{const v=val(d,x),o=d[2];if(o.fmt)return o.fmt(x);
  if(o.t==='bool')return recTone(v?'Yes':'No',v?'c-in':'');
  if(o.opt)return recTone(rmOpt(v),'c-pr');
  return v==null||v===''?'<span class="mut">—</span>':esc(String(v))};
 /* a grey Delete says why (the label becomes an icon in 140) */
 const WHY=(D,x)=>D.del==='clear'?'Nothing to clear':recYes(x.is_default)?'The default cannot be deleted':D.canDel&&(x.recruitment_templates||[]).length?'A recruitment template uses it':'Set it to Inactive first, then it can be deleted';
 const view=r=>{const D=RMS[r],P=xp(r);if(!P.per){P.per=10;P.f=P.f||''}
  if(D.page&&P.ed)return D.page(r,P);
  if(!xLoad(r,p=>fetchList(r,p)))return xWait(r,D.l,D.sub);
  if(P.st==='err')return ph(D.l,D.sub)+'<div class="card empty">'+esc(P.err||'')+'</div>';
  const res=P.res||{},M=res.meta||{},rows=res.data||[];
  const canAdd=!D.noAdd&&xBtn(r,'Add'),canEd=xBtn(r,'Edit'),canDel=D.del!=='none'&&xBtn(r,'Delete');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search '+esc(D.l.toLowerCase())+'..." value="'+esc(P.q||'')+'" data-chg="rmq" data-r="'+esc(r)+'" aria-label="Search" style="min-width:260px">'+
   (D.noStatus?'':'<select data-chg="rmf" data-r="'+esc(r)+'" aria-label="Status"><option value="">All status</option><option value="1"'+(P.f==='1'?' selected':'')+'>Active</option><option value="0"'+(P.f==='0'?' selected':'')+'>Inactive</option></select>')+
   '<span style="flex:1"></span>'+(canAdd?B('Add '+D.l,'rmadd',{p:1,i:'plus',id:r}):'')+'</div>';
  const H=D.f.map(d=>[d[1],d[2].t==='num'])
   .concat(D.noStatus?[]:[['Status']]).concat([['Updated'],['']]);
  const tr=x=>{const k=keyOf(D,x),act=D.canDel?D.canDel(x):(D.noStatus||!recYes(x.aktif));
   return '<tr>'+D.f.map(d=>'<td'+(d[2].t==='num'?' class="r"':'')+'>'+cell(d,x)+'</td>').join('')+
    (D.noStatus?'':'<td>'+recTone(recYes(x.aktif)?'Active':'Inactive',recYes(x.aktif)?'c-ok':'c-ba')+'</td>')+
    '<td class="mut small">'+esc(recDT(x.updated_at))+'</td><td style="white-space:nowrap">'+(D.rowPre?D.rowPre(r,x):'')+
    (canEd?B('Edit','rmedit',{sm:1,id:r+'|'+k}):'')+(D.rowAct?D.rowAct(r,x):'')+(canDel?' '+B(D.del==='clear'?'Clear':'Delete','rmdel',{sm:1,d:1,id:r+'|'+k,dis:!act}).replace('<button ',act?'<button ':'<button title="'+esc(WHY(D,x))+'" data-why="'+esc(WHY(D,x))+'" '):'')+'</td></tr>'};
  const pages=Math.max(1,M.last_page||1),pg=M.current_page||1;
  const pager='<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px;align-items:center"><label class="mut small">Rows per page <select data-chg="rmper" data-r="'+esc(r)+'">'+[10,25,50,100].map(n=>'<option'+(P.per===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="row" style="gap:8px;align-items:center">'+(pg>1?B('Previous','rmpg',{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+' · '+(M.total??rows.length)+' row(s)</span>'+(pg<pages?B('Next','rmpg',{sm:1,id:r+'|'+(pg+1)}):'')+'</span></div>';
  return ph(D.l,D.sub)+'<p class="mut small" style="margin:-6px 0 12px">'+esc(D.use)+'</p>'+bar+
   '<section class="card" style="overflow:hidden">'+xTable(H,rows.map(tr),'No '+D.l.toLowerCase()+(P.q||P.f?' matches the search or filter.':' yet.'))+'</section>'+pager};
 const _page77=page;page=function(){const r=S.v;return RMS[r]&&SRV.ready&&S.auth&&canMenu(r)?view(r):_page77.apply(this,arguments)};
 CHG.rmq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load(r)},400)};
 CHG.rmf=el=>{const r=el.dataset.r,P=xp(r);P.f=el.value;P.pg=1;load(r)};
 CHG.rmper=el=>{const r=el.dataset.r,P=xp(r);P.per=+el.value;P.pg=1;load(r)};
 ACT.rmpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;load(r)};

 /* the form: Add or Edit, as DialogFormRecruitmentMaster (a generated field is hidden on Add and locked on Edit; the code is
    given once, on Add) */
 const fieldHtml=(d,x,edit)=>{const [k,l,o]=d,v=x?val(d,x):(o.t==='bool'?false:''),id='rmf_'+k,lock=(o.gen&&edit)||(o.once&&edit),lab='<span>'+esc(l)+(o.req&&!lock?' <span class="req" aria-hidden="true">*</span>':'')+'</span>';
  if(o.gen&&!edit)return '';
  if(o.t==='bool')return '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="'+id+'"'+(v?' checked':'')+(lock?' disabled':'')+'> '+esc(l)+'</label>';
  if(o.opt)return '<label class="lbl" for="'+id+'">'+lab+'<select id="'+id+'"'+(lock?' disabled':'')+'><option value="">Select…</option>'+o.opt.map(z=>'<option value="'+z+'"'+(v===z?' selected':'')+'>'+esc(rmOpt(z))+'</option>').join('')+'</select></label>';
  const big=o.area||(o.max&&o.max>=500);
  return '<label class="lbl" for="'+id+'"'+(big?' style="grid-column:1/-1"':'')+'>'+lab+(big?'<textarea id="'+id+'" rows="3"'+(o.max?' maxlength="'+o.max+'"':'')+(lock?' readonly':'')+'>'+esc(v??'')+'</textarea>':
   '<input id="'+id+'"'+(o.t==='num'?' type="number" min="0" step="1" inputmode="numeric"':'')+' maxlength="'+(o.max||(k==='code'?20:200))+'" value="'+esc(v??'')+'"'+(lock?' readonly':'')+'>')+'</label>'};
 const _modal77=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='recm')return _modal77();const D=RMS[M.r],x=M.x,edit=!!x;
  const h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+(edit?'Edit ':'Add ')+esc(D.l)+'</h2><p class="mut small" style="margin:4px 0 12px">'+esc(D.sub)+'</p>'+
   '<div class="fg">'+D.f.map(d=>fieldHtml(d,x,edit)).join('')+
   (D.noStatus?'':'<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;grid-column:1/-1"><input type="checkbox" id="rmf__aktif"'+(!x||recYes(x.aktif)?' checked':'')+'> Active</label>')+'</div>'+
   (M.err?'<div class="err" role="alert" style="margin-top:10px;white-space:pre-line">'+esc(M.err)+'</div>':'');
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(680px,100%)"><div class="mh">'+h+'</div><div class="mf">'+B('Cancel','mclose')+B(edit?'Save Changes':'Save','rmsave',{p:1,i:'check'})+'</div></div></div>'};
 const find=(r,k)=>((xp(r).res||{}).data||[]).find(x=>keyOf(RMS[r],x)===k);
 ACT.rmadd=r=>{const D=RMS[r];if(D.open)return D.open(r,null);openModal({k:'recm',r})};
 ACT.rmedit=id=>{const [r,k]=id.split('|');const x=find(r,k);if(!x)return;if(RMS[r].open)return RMS[r].open(r,x);openModal({k:'recm',r,x})};
 ACT.rmsave=()=>{const M=S.modal,D=RMS[M.r],edit=!!M.x,body={},bad=[];
  for(const d of D.f){const [k,l,o]=d;if(o.gen||(o.once&&edit))continue;const el=document.getElementById('rmf_'+k);if(!el)continue;
   let v=o.t==='bool'?el.checked:el.value.trim();
   if(o.t!=='bool'){if(v===''){if(o.req)bad.push(l+' is required');v=null}
    else if(o.t==='num'){if(!/^\d+$/.test(v)){bad.push(l+' must be a number');continue}v=+v}
    else if(k==='code'&&/\s/.test(v)){bad.push('Code cannot contain spaces');continue}}
   body[o.api]=v}
  // every problem in one round, not one per Save
  if(bad.length){M.err=bad.join('\n');render();return}
  if(!D.noStatus)body.aktif=document.getElementById('rmf__aktif').checked;
  const path=D.api+(edit?'/'+encodeURIComponent(keyOf(D,M.x)):'');
  srvWork('Saving…',async()=>{try{await rpApi(edit?'PUT':'POST',path,body);S.modal=null;toast(D.l+(edit?' updated.':' added.'));load(M.r)}catch(e){M.err=e.message;render()}})};
 /* Delete: only an Inactive row (processes that used it keep their saved values); Company Letter: clear its details */
 ACT.rmdel=id=>{const [r,k]=id.split('|'),D=RMS[r],x=find(r,k)||{},name=x.nama||x.header||k;
  openModal({k:'confirm',t:D.del==='clear'?'Clear '+esc(D.l):'Delete '+esc(D.l),
   b:D.delMsg?D.delMsg(esc(name)):D.del==='clear'?'Clear the letter details of "'+esc(name)+'"?':'Are you sure you want to delete "'+esc(k)+'"?<br><br>Processes that already used it keep their saved values. To hide it from new processes only, set it to Inactive instead.',
   ok:D.del==='clear'?'Clear':'Delete',act:'rmdelok',id,d:1,i:'trash'})};
 ACT.rmdelok=id=>{const [r,k]=id.split('|'),D=RMS[r];S.modal=null;
  srvWork('Deleting…',async()=>{try{await rpApi('DELETE',D.api+'/'+encodeURIComponent(k));toast(D.l+(D.del==='clear'?' cleared.':' deleted.'));load(r)}catch(e){toast(e.message,'err');render()}})};
 /* opening the menu again starts from the first page */
 const _go77=go;go=function(r){if(RMS[r]){const P=xp(r);P.st='';P.pg=1}return _go77.apply(this,arguments)}}

/* ===== Personal Data Center with the server: changes of the profile and of the lists are saved =====
 * Fields of the employee go to PUT employees/{id}; family, education, identity cards, emergency contacts and work
 * experience, training, language, special ability, ex-organization, other attributes, other status and
 * documents are rows (POST and PUT employees/{id}/details). Sensitive personal data still goes through Personal Data
 * Change, and job data through a PCN, as on port 3100. Leave, medical, benefit and the histories come from their own modules. */
const XPF={no_telp_1:'phone_1',no_telp_2:'phone_2',telp_rumah:'home_phone',email_kantor:'work_email',email_pribadi:'personal_email',alamat_ktp:'id_card_address',alamat_domisili:'domicile_address',
 no_telp_rumah:'home_phone',kode_pos:'postal_code',golongan_darah:'blood_type',tenaga_asing:'is_foreign_worker',npwp:'tax_number',nik_lama:'previous_employee_no',tempat_lahir:'birth_place',kode_etnis:'ethnicity_code'};
/* the other lists (training … documents) said "saved" but stayed in the browser only, lost on reload (QA, 08-12-2026) */
const XPS={family:'family',education:'education',idcard:'id_card',emergency:'emergency',jobexp:'job_experience',
 training:'training',language:'language',skill:'skill',exorg:'ex_organization',oattr:'other_attribute',ostat:'other_status',docs:'document',physical:'physical'},XPNUM={id_card:'no'};
const XPD={};/* nik => {v: version, rows: {section: [{id,version,data}]}, snap: JSON of the employee row} */
/* the profile with the ids and versions of the rows */
const _srvProfile47=srvProfile;srvProfile=async function(nik){const e=(DB[SRVPDC]||[]).find(x=>x.nik===nik);if(!e||SRV.emp[nik])return _srvProfile47.apply(this,arguments);
 try{const d=await sapi('GET','employees/'+e.id);XPD[nik]={v:d.employee.version,rows:{}};Object.keys(XPS).forEach(k=>{XPD[nik].rows[XPS[k]]=((d.details||{})[XPS[k]]||[]).map(z=>({id:z.id,version:z.version,data:z.data}))})}catch(x){}
 const out=await _srvProfile47.apply(this,arguments);const e2=(DB[SRVPDC]||[]).find(x=>x.nik===nik);if(XPD[nik]&&e2)XPD[nik].snap=JSON.stringify(e2);return out};
const xMasked=v=>/[•*]/.test(String(v==null?'':v));
const xRowData=(sec,r)=>{const o={};Object.keys(r||{}).forEach(k=>{if(r[k]!=null&&typeof r[k]!=='object')o[k]=String(r[k])});if(XPNUM[sec]&&xMasked(o[XPNUM[sec]]))delete o[XPNUM[sec]];return o};
/* what changed in the lists: [kind, section, row of the server, data] */
function xPdcChanges(nik){const X=DB.__x[nik]||{},was=JSON.parse(SRV.xs[nik]||'{}'),M=XPD[nik],out=[];
 Object.keys(XPS).forEach(k=>{const sec=XPS[k],old=(was[k]||[]).filter(r=>!r.__mig),now=(X[k]||[]).filter(r=>!r.__mig),meta=(M&&M.rows[sec])||[],used=new Set();
  now.forEach((r,i)=>{const j=old.findIndex((o,n)=>!used.has(n)&&JSON.stringify(o)===JSON.stringify(r));if(j>=0){used.add(j);return}
   if(i<old.length&&!used.has(i)&&meta[i]){used.add(i);out.push(['edit',sec,meta[i],xRowData(sec,r)])}else out.push(['add',sec,null,xRowData(sec,r)])});
  old.forEach((o,n)=>{if(!used.has(n)&&meta[n])out.push(['remove',sec,meta[n],{}])})});return out}
const _save47=save;save=function(){const P=pst(SRVPDC),nik=P&&P.nik;if(SRV.ready&&!SRV.busy&&S.v===SRVPDC&&nik&&XPD[nik]&&SRV.emp[nik]==='ok'){const e=DB[SRVPDC].find(x=>x.nik===nik),was=JSON.parse(XPD[nik].snap||'{}'),data={};
  Object.keys(XPF).forEach(k=>{if(String(e[k]==null?'':e[k])!==String(was[k]==null?'':was[k])&&!(k==='npwp'&&xMasked(e[k])))data[XPF[k]]=String(e[k]==null?'':e[k])});
  /* the emergency contact, height and weight of Contact & Address are rows: the first of their list (QA, 08-12-2026) */
  {const X=DB.__x[nik]=DB.__x[nik]||{},put=(k,row)=>{const L=X[k]=X[k]||[];if(L[0])Object.assign(L[0],row);else if(Object.values(row).some(v=>v!==''))L.push(row)},s_=v=>v==null?'':String(v);
   if(['emg_name','emg_rel','emg_phone'].some(k=>s_(e[k])!==s_(was[k]))){if(s_(e.emg_name))put('emergency',{nama:s_(e.emg_name),rel:s_(e.emg_rel),telp:s_(e.emg_phone)});else if((X.emergency||[])[0])X.emergency.splice(0,1)}
   if(['tinggi','berat'].some(k=>s_(e[k])!==s_(was[k])))put('physical',{tinggi:s_(e.tinggi),berat:s_(e.berat)})}
  const L_=xPdcChanges(nik);
  if(Object.keys(data).length||L_.length){/* the screen shows the server's data again after saving */
   /* every save is a Personal Data Change: the employee changes only when it is approved and posted (the user, 11-12-2026) */
   setTimeout(()=>srvWork('Saving on the server…',async()=>{const bad=[];let x=null;
    const details=L_.map(([kind,sec,m,d])=>kind==='add'?{op:'add',section:sec,data:d}:{op:kind==='edit'?'edit':'remove',detail:m.id,version:m.version,data:kind==='edit'?d:{}});
    try{x=await sapi('POST','employees/'+e.id+'/changes',{version:XPD[nik].v,data,details})}catch(y){const lab=k=>{const m=/^details\.(\d+)\.(.+)$/.exec(k);return m?(details[+m[1]].section||(L_[+m[1]]||[])[1]||'')+' · '+m[2]:k};
     bad.push(y.message);if(y.errors)Object.keys(y.errors).forEach(k=>bad.push(lab(k)+': '+[].concat(y.errors[k])[0]))}
    delete SRV.emp[nik];await srvProfile(nik);if(typeof xPendLoad==='function')xPendLoad();
    return ()=>{render();if(bad.length){toast('Not saved: the change is undone on the screen. See the reason.','err');srvInfo('Not saved',bad)}else toast((x&&x.message)||'Saved as a Personal Data Change, waiting for approval.')}}).then(f=>f&&f()),0)}
  /* nothing else may stay changed: the screen is put back until the server answers */
  SRV.xs[nik]=JSON.stringify(DB.__x[nik]);srvKeep(SRVPDC)}
 return _save47.apply(this,arguments)};
/* the buttons of Personal Data Center follow the menu right Edit */
const _canBtn47=canBtn;canBtn=function(r,b,u){if(r===SRVPDC&&SRV.me)return SRV.me.menus===null||((SRV.me.menus||{})[SRVPDC]||[]).includes(b);return _canBtn47.apply(this,arguments)};
/* records on the server are never deleted (Cancel or Inactive instead), so the Delete buttons of port 3100 are not shown */
const xNoDelete=h=>h.replace(/<button[^>]*data-act="(?:trxbulk|bulk)"[^>]*data-id="Delete"[^>]*>[\s\S]*?<\/button>/g,'').replace(/<button[^>]*data-id="Delete"[^>]*data-act="(?:trxbulk|bulk)"[^>]*>[\s\S]*?<\/button>/g,'');
const _page47d=page;page=function(){const h=_page47d.apply(this,arguments);return SRV.ready&&typeof h==='string'&&SRV.cols[S.v]&&!SRV.types[S.v]?xNoDelete(h):h};
/* a transaction that was never approved may be deleted (decision of the user, 02-12-2026); it leaves every list */
const _trxAsk47=trxAsk;trxAsk=function(route,ids,act){if(act!=='Delete'||!SRV.types[route])return _trxAsk47.apply(this,arguments);
 const L_=ids.map(id=>rowOf(route,id)).filter(r=>r&&r.status==='Open'&&!r.approved_at&&!r.__hist);if(!L_.length){toast('Only Open records that were never approved can be deleted. Use Cancel.','err');return}
 openModal({k:'confirm',t:'Delete '+L_.length+' record(s)?',b:'They leave every list, and a reserved employee ID or number is free again. The audit keeps who deleted them. Records that were approved before are not deleted.',ok:'Delete',act:'xdelok',id:route,d:1,i:'trash',ctx:L_.map(r=>r.id)})};
ACT.xdelok=route=>{const ids=(S.modal&&S.modal.ctx)||[];S.modal=null;render();srvWork('Deleting…',async()=>{let n=0;const bad=[];for(let i=0;i<ids.length;i++){const r=rowOf(route,ids[i]);if(ids.length>1)srvBusy('Deleting '+(i+1)+' of '+ids.length+'…');
  try{await _sapi42('POST','transactions/'+r.id+'/delete',{version:r.__v});n++}catch(e){bad.push((r.nama||r.nik||r.id)+': '+e.message);if(!e.status)break}}
 await srvLoad(route);return ()=>{pst(route).sel=new Set();render();toast(n+' record(s) deleted.',bad.length?'err':undefined);if(bad.length)srvInfo(bad.length+' record(s) were not deleted',bad)}}).then(f=>f&&f())};
const _page47=page;page=function(){const h=_page47.apply(this,arguments);return S.v===SRVPDC&&typeof h==='string'?h.replace(/<div class="banner"[^>]*>(?:(?!<\/div>).)*View only\.<\/b> Changing employee data is not connected yet\.<\/span><\/div>/,'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Contact, address, family, education, identity cards, emergency contacts and work experience are saved on the server. Sensitive personal data: Request Change. Job data: PCN.</span></div>'):h};
/* the messages of the server name the employee too */
const _rvCheck47=rvCheck;rvCheck=function(){return empTagItems(_rvCheck47.apply(this,arguments))};


/* ===== Salary History: the salary package comes from the server (the user, 03-12-2026: as on port 3100, every cash
 * benefit: basic salary, performance allowance, transport and meal, location allowance, individual and by criteria).
 * Port 3100 calculated it in the browser; here the browser does not hold the salaries. */
const XPK={};
function xPack(e){const k=String(e.nik),c=XPK[k];if(c)return c;XPK[k]={st:'wait'};
 sapi('GET','employees/'+e.id+'/salary-package?period='+(e.tanggal_resign&&String(e.tanggal_resign).slice(0,7)<PERIOD?String(e.tanggal_resign).slice(0,7):PERIOD)).then(d=>{XPK[k]={st:'ok',d}},er=>{XPK[k]={st:'err',err:er.message}}).then(()=>{if(S.v===SRVPDC)render()});return XPK[k]}
const _curPack47=curPack37;curPack37=function(e){if(!SRV.ready||!e||!e.id||S.v!==SRVPDC)return _curPack47.apply(this,arguments);const c=xPack(e);
 if(c.st!=='ok')return [['I01',c.st==='err'?'Basic Salary (package not loaded: '+c.err+')':'Basic Salary (loading the package…)',+e.upah||0]];
 return [['I01','Basic Salary',+c.d.basic||0]].concat(Object.entries(c.d.items).map(([k,v])=>[k,nmOf('/komponen_gaji',k)||k,+v]))};
const _salTpl47=salTpl37;salTpl37=function(nik){const c=XPK[String(nik)];if(SRV.ready&&c&&c.st==='ok'){const t=c.d.template||'';return t?t+(nmOf('/template_gaji',t)&&nmOf('/template_gaji',t)!==t?' · '+nmOf('/template_gaji',t):''):''}return _salTpl47.apply(this,arguments)};
/* a new visit reads the package again (an SK may have been posted) */
const _go47pk=go;go=function(r){if(r===SRVPDC)Object.keys(XPK).forEach(k=>delete XPK[k]);return _go47pk.apply(this,arguments)};
/* the template shown above the Salary History is the one of the package */
const _tplOfEmp47=tplOfEmp;tplOfEmp=function(e){const c=SRV.ready&&S.v===SRVPDC&&e&&e.id&&xPack(e);if(c&&c.st==='ok')return c.d.template?refFind('/template_gaji',c.d.template)||{nama:c.d.template,kode:c.d.template}:null;return _tplOfEmp47.apply(this,arguments)};

/* ===== Supporting documents and scans are real files on the server (the user, 03-12-2026: PDF or picture, at most
 * 2 MB, on every form with a supporting document). The file picked in an upload field is kept here until the form is
 * saved; then it is stored first (encrypted, POST attachments, owner = the employee) and the field keeps
 * "name · size · #id". The limit and the types come from Personnel Policy › Documents, also on the server. */
const UPFILE={},UPDONE={};
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.up)return;const f=el.files&&el.files[0];if(f)UPFILE[f.name+' · '+fmtSize(f.size)]=f},true);
const xB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>no(new Error('The file could not be read.'));r.readAsDataURL(f)});
const xEmpOf=(path,body)=>{const m=String(path).match(/^employees\/(\d+)/);if(m)return +m[1];const no=body&&(body.employee_no||body.nik||(body.data&&body.data.nik));const e=no&&(EMP().find(x=>String(x.nik)===String(no))||empBy(no));return e&&e.id};
const _sapi47=sapi;sapi=async function(method,path,body){
 if(body&&(method==='POST'||method==='PUT')&&!/^attachments/.test(path)){let js=JSON.stringify(body);const keys=Object.keys(UPFILE).concat(Object.keys(UPDONE)).filter(k=>js.includes(JSON.stringify(k)));
  if(keys.length){const owner=xEmpOf(path,body);if(!owner)throw new Error('The file can only be saved with an employee.');
   for(const k of keys){if(!UPDONE[k]){const f=UPFILE[k],a=await _sapi47('POST','attachments',{owner_type:'employee',owner_id:owner,category:((IDX_R[S.v]||{}).l||'Document').slice(0,50),name:f.name,content:await xB64(f)});UPDONE[k]=k+' · #'+a.id;delete UPFILE[k]}
    js=js.split(JSON.stringify(k)).join(JSON.stringify(UPDONE[k]))}body=JSON.parse(js)}}
 return _sapi47.call(this,method,path,body)};
/* View opens the stored file */
const _upView47=window.__upView;window.__upView=v=>{const m=String(v||'').match(/#(\d+)$/);if(!m)return _upView47&&_upView47(v);
 sapi('GET','attachments/'+m[1]).then(a=>{const b=atob(a.content),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);window.open(URL.createObjectURL(new Blob([u],{type:a.mime_type})),'_blank')},er=>toast(er.message,'err'))};

/* ===== PPh 21 and Membership of the employee page read the records of that employee from the server (PTKP, KPP,
 * PPh Template, BPJS TK, BPJS Kesehatan), the record in force today, in the fields the cards of port 3100 use */
const XRECF={'/employee_ptkp':['PTKP',x=>({mapped_ptkp_type:x.code,effective_date:x.effective_from})],'/employee_kpp':['KPP',x=>({mapped_kpp:x.code})],
 '/employee_template_pph':['PPH_TEMPLATE',x=>({mapped_pph_template:x.code,start_date:x.effective_from,end_date:x.effective_to||''})],'/employee_link_payroll':['LINK_PAYROLL',x=>({link:x.code||'',effective_date:x.effective_from})],
 '/employee_bpjs_tk':['BPJS_EMPLOYMENT',x=>({membership:x.is_member==='No'?'Inactive':'Active',member_no:x.member_no||'',membership_date:x.effective_from,end_of_membership:x.effective_to||'',mapped_bpjs_tk:x.code||'',mapped_npp:x.registration_code||''})],
 '/employee_bpjs_kesehatan':['BPJS_HEALTH',x=>({membership:x.is_member==='No'?'Inactive':'Active',member_no:x.member_no||'',membership_date:x.effective_from,end_of_membership:x.effective_to||'',mapped_bpjs_kesehatan_template:x.code||'',bu:x.registration_code||''})]},XRECS={};
function xRecFill(e){if(!SRV.ready||!e||!e.id||XRECS[e.nik])return;XRECS[e.nik]=1;
 Promise.all(Object.entries(XRECF).map(async([r,[kind,conv]])=>{let L=[];try{L=await sapi('GET','employees/'+e.id+'/records/'+kind)}catch(_){return}L=(L.rows||L||[]).filter(x=>x.is_active!==false);
  const now=L.filter(x=>(!x.effective_from||x.effective_from<=TODAY)&&(!x.effective_to||x.effective_to>=TODAY)).sort((a,b)=>String(a.effective_from).localeCompare(String(b.effective_from))).pop()||L.slice(-1)[0];
  DB[r]=(DB[r]||[]).filter(y=>String(y.nik)!==String(e.nik));if(now)DB[r].push(Object.assign({nik:e.nik},conv(now)));srvKeep(r)})).then(()=>{if(S.v===SRVPDC)render()})}
const _pdcTax47=pdcTax37;pdcTax37=function(e){xRecFill(e);return _pdcTax47.apply(this,arguments)};
const _pdcMember47=pdcMember37;pdcMember37=function(e){xRecFill(e);return _pdcMember47.apply(this,arguments)};
const _go47rec=go;go=function(r){if(r===SRVPDC)Object.keys(XRECS).forEach(k=>delete XRECS[k]);return _go47rec.apply(this,arguments)};

/* ===== Search Employee reports (POH, Family, Education, KTP, Job Experience) read the details of every employee at once
 * from the server; port 3100 had them in the browser. Without this the reports were empty (the user, 03-12-2026). */
const XSED={st:''};
function xSedLoad(){if(XSED.st)return XSED.st==='ok';XSED.st='wait';
 sapi('GET','employees/details?sections='+Object.keys(XPSM).join(',')+',other_status&profiles=jobh,ostat,salary&more=1').then(d=>{const M=XPSM;
  (DB[SRVPDC]||[]).forEach(e=>{if(d.poh[e.nik])e.poh=d.poh[e.nik];if(d.more&&d.more[e.nik])xMore(e,d.more[e.nik]);const X=pmX(e.nik);Object.keys(M).forEach(s=>{X[M[s]]=(((d.details||{})[s]||{})[e.nik]||[]).map(z=>Object.assign({},z))});X.ostat=xMig(X.ostat).concat((((d.details||{}).other_status||{})[e.nik]||[]).map(z=>Object.assign({},z)));xHist(X,e,d.profiles);if(SRV.xs[e.nik]!==undefined)SRV.xs[e.nik]=JSON.stringify(X)});/* what came from the server is not a change on the screen */srvKeep(SRVPDC);XSED.st='ok'},
  er=>{XSED.st='err';XSED.err=er.message}).then(()=>{if(S.v==='/search_employee'||S.v==='/terminated_employee')render()});return false}
const _seStdCard47=seStdCard;seStdCard=function(P,std){if(!SRV.ready||xSedLoad())return _seStdCard47.apply(this,arguments);
 return '<div class="card" style="margin-top:16px;padding:16px">'+(XSED.st==='err'?'<div class="banner" role="alert">'+esc(XSED.err||'')+'</div>':'<span class="mut" role="status">Loading the employee details from the server…</span>')+'</div>'};
const _go47sed=go;go=function(r){if(r==='/search_employee')XSED.st='';return _go47sed.apply(this,arguments)};
/* the job history, other status and salary history that came with the migration; without a migrated job history the
 * only record is the hire itself (never the example data of port 3100) */
const XHIST=new Set();
function xHist(X,e,P){P=P||{};const g=k=>((P[k]||{})[e.nik]||[]).map(z=>Object.assign({},z));X.jobh=g('jobh');
 if(!X.jobh.length)X.jobh=[{pcn:'',tgl:e.tanggal_bergabung,efektif:e.tanggal_bergabung,tipe:'New Hire',pt:e.nama_perusahaan||'',jab:e.posisi,lvl:e.tingkat_jabatan,org:e.department,lok:e.lokasi_fisik,etype:e.tipe_karyawan,akhir_kontrak:e.kontrak_akhir||''}];
 X.ostat=g('ostat').map(z=>Object.assign(z,{__mig:1})).concat((X.ostat||[]).filter(r=>!r.__mig));X.salary=g('salary');xLokp(X,e)}
const xLokp=(X,e)=>{const H=X.jobh||[];if(H.length){const L=H.reduce((a,h)=>!a||String(h.efektif)>=String(a.efektif)?h:a,null);if(L&&!L.lokp)L.lokp=e.lokasi_payroll||''}};
const _srvProfile47h=srvProfile;srvProfile=async function(nik){const out=await _srvProfile47h.apply(this,arguments);const e=(DB[SRVPDC]||[]).find(x=>x.nik===nik);
 if(e&&SRV.ready&&!XHIST.has(nik)){XHIST.add(nik);try{const d=await sapi('GET','employees/details?profiles=jobh,ostat,salary&employee='+encodeURIComponent(nik));xHist(pmX(nik),e,d.profiles);if(SRV.xs[nik]!==undefined)SRV.xs[nik]=JSON.stringify(pmX(nik));if(S.v===SRVPDC)render()}catch(_){XHIST.delete(nik)}}return out};
const _go47h=go;go=function(r){if(r===SRVPDC)XHIST.clear();return _go47h.apply(this,arguments)};
/* the PCNs posted on the server are added to the job history after the migrated records, in date order; a field that a
 * PCN does not change keeps the value of the record before it */
function xJobPcn(X,e,L){const P=(L||[]).filter(r=>String(r.nik)===String(e.nik)).sort((a,b)=>String(a.tanggal_efektif).localeCompare(String(b.tanggal_efektif)));if(!P.length)return;
 const H=X.jobh=(X.jobh||[]).slice().sort((a,b)=>String(a.efektif).localeCompare(String(b.efektif))),keep=new Set(H.map(h=>h.pcn).filter(Boolean)),keepTx=new Set(H.map(h=>h.tx).filter(Boolean));
 P.forEach(r=>{const no=r.no_pcn||r.number||'',tx=r.id||r.__id||'';if((no&&keep.has(no))||(tx&&keepTx.has(tx)))return;/* a migrated PCN (no number) that the migrated job history already holds on the same date is the same record (UAT 14-12-2026) */if(!no&&H.some(h=>!h.tx&&String(h.efektif).slice(0,10)===String(r.tanggal_efektif).slice(0,10)))return;if(tx)keepTx.add(tx);if(no)keep.add(no);const prev=H[H.length-1]||{};if(prev.lokp===undefined)prev.lokp='';
  // PCN Date: a migrated PCN has the approval date of the old HRIS, not the day of the migration (the user, 12-12-2026)
  H.push({pcn:no,tx,tgl:String((r.__hist?r.approved_at||r.posted_at:'')||r.created_at||r.tanggal_efektif||'').slice(0,10),efektif:r.tanggal_efektif,tipe:nmOf('/pcn_type',r.tipe_pcn)||r.tipe_pcn||'',jab:r.after?nmOf('/posisi',r.after)||r.after:prev.jab,
   lvl:r.after_level?nmOf('/tingkat_jabatan',r.after_level)||r.after_level:prev.lvl,org:r.after_department?nmOf('/department',r.after_department)||r.after_department:prev.org,
   lok:r.after_location?nmOf('/lokasi',r.after_location)||r.after_location:prev.lok,lokd:r.after_location?(r.tanggal_awal_lokasi_fisik||r.tanggal_efektif):undefined,
   // the company of a posted PCN (USER DECISION F, 13-12-2026), and the period of a contract (Contract Start / End) or of an acting (months)
   pt:r.after_company?nmOf('/perusahaan',r.after_company)||r.after_company:prev.pt||(H.length?'':e.nama_perusahaan||''),et_from:r.kontrak_mulai||'',
   et_to:r.kontrak_selesai||(+r.acting_bulan>0&&r.tanggal_efektif?(()=>{const d=new Date(String(r.tanggal_efektif).slice(0,10)+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+(+r.acting_bulan));d.setUTCDate(d.getUTCDate()-1);return isNaN(d)?'':d.toISOString().slice(0,10)})():''),etype:r.after_type?nmOf('/tipe_karyawan',r.after_type)||r.after_type:prev.etype,lokp:r.after_payroll_location?nmOf('/lokasi',r.after_payroll_location)||r.after_payroll_location:prev.lokp,ket:r.deskripsi||''})});xLokp(X,e)}
const xPcnPosted=async q=>(await srvAll('transactions?with_data=1&status=Posted&type=%2Femployee_movement'+(q||''))).map(x=>srvTrx('/employee_movement',x));
/* UAT 16-12-2026, Job History detail: "Effective Date" is the Effective Date of the PCN (company, job title, level, organization,
 * type); the work location has its own Work Location Start Date in the PCN, shown as Work Location Effective Date. Job Level
 * shows the code of the job level (several codes can share one name). */
(function(){const s=secById('jobh');if(!s||/#lokd/.test(s.f))return;s.f=s.f.replace('Effective Date#efektif:date','PCN Effective Date#efektif:date|Work Location Effective Date#lokd:date').replace('Job Level#lvl','Job Level Code#lvl');
 s.F=pform(s.f);s.G=s.cols.split(',').map(k=>s.F.find(f=>f.k===k))})();
{const _jh=pdcJobh37;pdcJobh37=function(route,e){const R=secRows(secById('jobh'),e.nik),P=pst(route),key=P.jhk&&P.jhk.split('|'),cur=key&&key[0]===e.nik?R[+key[1]]:null,h=_jh.apply(this,arguments);if(!cur)return h;
  /* the rows are copies: the dates and the code are worked out here and written into the detail */
  let prev=null;R.slice().sort((a,b)=>String(a.efektif).localeCompare(String(b.efektif))).forEach(r=>{r.lokd=r.lokd||(!prev||r.lok!==prev.lok?r.efektif:prev.lokd);prev=r});
  const code=typeof jhLvl37==='function'?jhLvl37(e,R,cur):'';
  return h.replace(/(<dt>Work Location Effective Date<\/dt><dd>)[\s\S]*?(<\/dd>)/,(m,a,b)=>a+(cur.lokd?esc(dfmt(cur.lokd)):'<span class="mut">—</span>')+b)
   .replace(/(<dt>Job Level Code<\/dt><dd>)[\s\S]*?(<\/dd>)/,(m,a,b)=>code?a+esc(code)+b:m)}}
const _xHist47p=xHist;xHist=function(X,e,P){_xHist47p.apply(this,arguments);if(XPCNP.list)xJobPcn(X,e,XPCNP.list)};
const XPCNP={list:null};
/* one employee: his posted PCNs; Search Employee: every posted PCN once */
const _srvProfile47p=srvProfile;srvProfile=async function(nik){const out=await _srvProfile47p.apply(this,arguments);const e=(DB[SRVPDC]||[]).find(x=>x.nik===nik);
 if(e&&SRV.ready&&!XPCNP['n'+nik]){XPCNP['n'+nik]=1;try{xJobPcn(pmX(nik),e,await xPcnPosted('&search='+encodeURIComponent(nik)));if(SRV.xs[nik]!==undefined)SRV.xs[nik]=JSON.stringify(pmX(nik));if(S.v===SRVPDC)render()}catch(_){delete XPCNP['n'+nik]}}return out};
const _xSedLoad47p=xSedLoad;xSedLoad=function(){if(XSED.st===''&&SRV.ready&&!XPCNP.list){XSED.st='wait';xPcnPosted().then(L=>{XPCNP.list=L},()=>{XPCNP.list=[]}).then(()=>{XSED.st='';_xSedLoad47p()});return false}return _xSedLoad47p.apply(this,arguments)};
const _go47p=go;go=function(r){if(r===SRVPDC||r==='/search_employee'){XPCNP.list=null;Object.keys(XPCNP).filter(k=>k[0]==='n').forEach(k=>delete XPCNP[k])}return _go47p.apply(this,arguments)};

/* the attributes the list does not give, in the fields of port 3100 (as the employee page does) */
function xMore(e,x){const N=(r,k)=>nmOf(r,x[k])||x[k]||'';Object.assign(e,{jenis_kelamin:x.gender||'',tanggal_lahir:x.birth_date||'',tempat_lahir:x.birth_place||'',kode_status_pernikahan:x.marital_status_code||'',status_pernikahan:N('/status_pernikahan','marital_status_code'),
 kode_agama:x.religion_code||'',agama:N('/agama','religion_code'),kode_etnis:x.ethnicity_code||'',kewarganegaraan:N('/negara','nationality_code'),golongan_darah:x.blood_type||'',email_kantor:x.work_email||'',email_pribadi:x.personal_email||'',
 no_telp_1:x.phone_1||'',no_telp_2:x.phone_2||'',telp_rumah:x.home_phone||'',alamat_ktp:x.id_card_address||'',alamat_domisili:x.domicile_address||'',kode_pos:x.postal_code||'',cost_center:x.cost_center_code||'',homebase:x.homebase_code||'',
 poh:x.point_of_hire_code||e.poh||'',kode_terminasi:x.termination_code||'',nik_lama:x.previous_employee_no||'',kode_gol:x.grade_code||e.kode_gol,tanggal_awal:x.start_date||'',kontrak_mulai:x.contract_start||'',kontrak_selesai:x.contract_end||'',tenaga_asing:x.is_foreign_worker,alamat_npwp:x.tax_address||e.alamat_npwp||''})}
/* Search Employee reads everything when it opens, so the criteria and their choices work on every field */
const _vsemp47=V.semp;V.semp=route=>{if(SRV.ready&&XSED.st==='')xSedLoad();return _vsemp47(route)+(SRV.ready&&XSED.st==='wait'?'<div class="banner" role="status" style="margin-top:12px">Loading every employee attribute from the server…</div>':'')};

/* ===== Terminated Employee (Temuan 1, 03-12-2026): the columns of the user and Download Excel; the reason comes from
 * the employee (termination code), read from the server with every attribute ===== */
const XTMC=[['Employee ID','nik'],['Emp Name','nama'],['Join Date','tanggal_bergabung','d'],['Term Date','tanggal_resign','d'],['Term Reason',e=>nmOf('/__terminasi',e.kode_terminasi)||e.kode_terminasi||''],
 ['Term Category',e=>(refFind('/__terminasi',e.kode_terminasi)||{}).kategori||''],['Job Level','kode_tingkat_jabatan'],['Emp Type',e=>nmOf('/tipe_karyawan',e.kode_tipe_karyawan)||e.kode_tipe_karyawan||''],
 ['Job Title Code','kode_posisi'],['Job Title Name',e=>nmOf('/posisi',e.kode_posisi)||e.posisi||''],['Organization Code','kode_department'],['Organization Name',e=>nmOf('/department',e.kode_department)||e.department||''],
 ['Location Code','kode_lokasi_payroll'],['Location Name',e=>nmOf('/lokasi',e.kode_lokasi_payroll)||''],['Physical Location Code','kode_lokasi_fisik'],['Physical Location Name',e=>nmOf('/lokasi',e.kode_lokasi_fisik)||e.lokasi_fisik||''],
 ['Company ID','kode_perusahaan'],['Company Name',e=>nmOf('/perusahaan',e.kode_perusahaan)||e.nama_perusahaan||'']];
const xTmVal=(c,e)=>typeof c[1]==='function'?c[1](e):(e[c[1]]||'');
/* UAT 11-12-2026: a posted termination not yet in force (still Active until the effective date) is listed too */
const xTmRows=P=>{const q=(P.q||'').toLowerCase();return EMP().filter(e=>e.status!=='Active'||e.tanggal_resign).filter(e=>!q||(e.nik+e.nama).toLowerCase().includes(q)).filter(e=>{const t=String(e.tanggal_resign||'').slice(0,10);return (!P.tm1||t>=P.tm1)&&(!P.tm2||(t&&t<=P.tm2))}).sort((a,b)=>String(b.tanggal_resign||'').localeCompare(String(a.tanggal_resign||'')))};
const _vtermemp47=V.termemp;V.termemp=route=>{if(!SRV.ready)return _vtermemp47(route);if(XSED.st==='')xSedLoad();const P=pst(route),L_=xTmRows(P),pg=pager(route,L_.length);
 return ph('Terminated Employee','Employees who have left: reason, category, job and location at the termination.',B('Download Excel','tmxl',{i:'dl',dis:!L_.length}))+'<div class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" placeholder="Search employee…" value="'+esc(P.q||'')+'" aria-label="Search"></div><span class="row small" style="gap:6px">Termination date <input placeholder="dd-mm-yyyy" data-chg="tmd" data-k="tm1" value="'+esc(P.tm1?P.tm1.split('-').reverse().join('-'):'')+'" aria-label="From" style="width:130px"> to <input placeholder="dd-mm-yyyy" data-chg="tmd" data-k="tm2" value="'+esc(P.tm2?P.tm2.split('-').reverse().join('-'):'')+'" aria-label="To" style="width:130px"></span><span class="chip">'+L_.length+' employee(s)</span></div>'+
  (XSED.st==='wait'?'<div class="banner" role="status" style="margin:8px 16px">Loading the termination data from the server…</div>':'')+
  '<div class="tw"><table><thead><tr>'+XTMC.map(c=>'<th>'+esc(c[0])+'</th>').join('')+'<th></th></tr></thead><tbody>'+(L_.slice(pg.s,pg.s+pg.n).map(e=>'<tr>'+XTMC.map(c=>{const v=xTmVal(c,e);return '<td'+(c[1]==='nama'?' style="font-weight:600"':' class="small"')+'>'+esc(c[2]==='d'?dfmt(v):v)+'</td>'}).join('')+
   '<td>'+B('Data Center','openemp',{sm:1,id:e.nik})+'</td></tr>').join('')||'<tr><td colspan="'+(XTMC.length+1)+'" class="empty">No terminated employee.</td></tr>')+'</tbody></table></div>'+pg.html+'</div>'};
ACT.tmxl=()=>{const L_=xTmRows(pst('/terminated_employee'));
 saveXlsx('Terminated Employee',xlsxBook([{name:'Terminated Employee',rows:[XTMC.map(c=>({v:c[0],s:1}))].concat(L_.map(e=>XTMC.map(c=>{const v=xTmVal(c,e);return c[2]==='d'?xD(v):xT(v)}))),opt:{widths:XTMC.map(c=>Math.max(12,c[0].length+4)),freezeRow:1}}]));toast(L_.length+' employee(s) in the Excel file.')};

CHG.tmd=el=>{const P=pst('/terminated_employee'),v=el.value.trim();if(!v){P[el.dataset.k]='';P.pg=1;render();return}const m=v.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!m){toast('Use dd-mm-yyyy','err');return}P[el.dataset.k]=m[3]+'-'+m[2]+'-'+m[1];P.pg=1;render()};
/* the Salary Changes (SK) posted on the server are added to the Salary History after the migrated records, in date
 * order; the last one in effect is Current (the user, 03-12-2026: an SK of 01 Nov 2026 did not show, the history
 * still said the migrated record of the join date) */
function xSalSk(X,e,L){const P=(L||[]).filter(r=>String(r.nik)===String(e.nik)&&r.tanggal_efektif).sort((a,b)=>String(a.tanggal_efektif).localeCompare(String(b.tanggal_efektif)));if(!P.length)return;
 const H=X.salary=(X.salary||[]).slice().sort((a,b)=>String(a.efektif).localeCompare(String(b.efektif))),keep=new Set(H.map(h=>h.no).filter(Boolean));
 P.forEach(r=>{const no=r.no_surat||r.number||'';if(no&&keep.has(no))return;const prev=H[H.length-1]||{};
  H.push({no,tgl:String(r.created_at||r.tanggal_efektif||'').slice(0,10),efektif:r.tanggal_efektif,tpl:r.salary_tpl||prev.tpl||'',tipe:'Salary Change',gaji:r.upah_baru!==''&&r.upah_baru!=null?r.upah_baru:prev.gaji,st:'',ket:r.deskripsi||''})});
 const today=typeof TODAY!=='undefined'?TODAY:new Date().toISOString().slice(0,10);let cur=-1;H.forEach((h,i)=>{if(String(h.efektif)<=today)cur=i});if(cur<0)cur=0;H.forEach((h,i)=>{h.st=i===cur?'Current':'Not Active'})}
const xSkPosted=async q=>(await srvAll('transactions?with_data=1&status=Posted&type=%2Ftrn_personal_salary'+(q||''))).map(x=>srvTrx('/trn_personal_salary',x));
const _srvProfile47s=srvProfile;srvProfile=async function(nik){const out=await _srvProfile47s.apply(this,arguments);const e=(DB[SRVPDC]||[]).find(x=>x.nik===nik);
 if(e&&SRV.ready&&!XPCNP['s'+nik]){XPCNP['s'+nik]=1;try{xSalSk(pmX(nik),e,await xSkPosted('&search='+encodeURIComponent(nik)));if(SRV.xs[nik]!==undefined)SRV.xs[nik]=JSON.stringify(pmX(nik));if(S.v===SRVPDC)render()}catch(_){delete XPCNP['s'+nik]}}return out};
const _go47s=go;go=function(r){if(r===SRVPDC)Object.keys(XPCNP).filter(k=>k[0]==='s').forEach(k=>delete XPCNP[k]);return _go47s.apply(this,arguments)};

/* ===== Award and Violation tabs of the Personal Data Center read the records of the employee from the server =====
 * Before, they showed only what the Award or Violation list had read, and that list reads "To process" (In Progress and
 * Approved): a posted award or violation never appeared in the Data Center (test 08-12-2026). The records of one employee
 * are read once and again after 20 seconds, so an approval or posting made in the meantime shows. Cancelled ones are left out. */
const XPDT={award:'/award_entry',violation:'/trn_pelanggaran'},XPDTR={},XPDTW={};
const _secRows47h=secRows;secRows=function(s,nik){const route=XPDT[s&&s.id];if(!route||!SRV.ready||!nik)return _secRows47h.apply(this,arguments);
 const k=route+'|'+nik,c=XPDTR[k];
 if((!c||Date.now()-c.t>20000)&&!XPDTW[k]){XPDTW[k]=srvAll('transactions?with_data=1&type='+encodeURIComponent(route)+'&employee_no='+encodeURIComponent(nik))
  .then(L=>{XPDTR[k]={t:Date.now(),rows:L.map(x=>srvTrx(route,x)).filter(r=>r.status!=='Canceled')}}).catch(()=>{XPDTR[k]={t:Date.now(),rows:[]}})
  .finally(()=>{delete XPDTW[k];if(S.v===SRVPDC)render()})}
 if(!c)return [];
 const keep=DB[route];DB[route]=c.rows;try{return _secRows47h.apply(this,arguments)}finally{DB[route]=keep}};

/* ---------- Personal Data Center: a new card number is checked on the server before the card is kept (the user, 11-12-2026) ----------
 * The same rule as New Employee: the format of the type, a blacklisted candidate, or another employee who has the number (an
 * active one; a former one only with another birth date). The answer is shown under Card Number. The server checks again when saving. */
const XCC=new Map(),xccKey=(id,t,no)=>id+'|'+t+'|'+no;
function xccId(c){const nik=pmProfNik(c.r),e=(DB[SRVPDC]||[]).find(x=>x.nik===nik);return e&&e.id}
function xccAsk(id,t,no){const k=xccKey(id,t,no);if(XCC.has(k))return XCC.get(k);XCC.set(k,'wait');
 sapi('POST','employees/'+id+'/check-card',{tipe:t,no}).then(r=>{XCC.set(k,(r&&r.problem)||'')},()=>{XCC.delete(k)}).then(()=>{const M=S.modal;if(M&&M.ctx&&M.ctx.sid==='idcard')render()});return 'wait'}
const _pdcrecv47=PMOK.pdcrec_v;PMOK.pdcrec_v=(o,M)=>{const E=_pdcrecv47?_pdcrecv47(o,M):{},c=(M&&M.ctx)||{};
 if(!SRV.ready||c.sid!=='idcard'||E.no||!o.no||!o.tipe||/•/.test(String(o.no)))return E;const id=xccId(c);if(!id)return E;
 const no=String(o.no).trim(),R=secRows(secById('idcard'),pmProfNik(c.r)),me=c.idx==null?null:R[c.idx];if(me&&me.no===no&&me.tipe===o.tipe)return E;
 const p=xccAsk(id,o.tipe,no);if(p==='wait')E.no='Checking this number on the server… click Save again in a moment.';else if(p)E.no=p;return E};
document.addEventListener('change',e=>{const t=e.target,M=S.modal;if(!SRV.ready||!t||t.id!=='f_no'||!M||!M.ctx||M.ctx.sid!=='idcard')return;const ty=(document.getElementById('f_tipe')||{}).value,id=xccId(M.ctx),no=String(t.value||'').trim();if(id&&ty&&no&&!/•/.test(no))xccAsk(id,ty,no)});

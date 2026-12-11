/* ===== New Employee with the server =====
 * The same form and the same upload as port 3100. Only the names of the fields are changed, because the server keeps the
 * data in parts. The server checks all rules again. Saved numbers come back masked; a masked number is not sent. */
const NEW='/new_employee',neMask=v=>/•/.test(String(v==null?'':v))/* only the mask of the server (••••1234): a typed "*" is a wrong number, not a mask (UAT 11-12-2026) */,neJ=v=>{try{const a=JSON.parse(v||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
/* form field: server field */
const NEP={tipe_rekrut:'recruitment_type',nik_manual:'employee_no',nik_rehire:'previous_employee_no',nama:'full_name',jekel:'gender',kode_kota:'birth_city_code',tanggal_lahir:'birth_date',kode_status_pernikahan:'marital_status_code',kode_agama:'religion_code',
 kode_negara:'nationality_code',kode_etnis:'ethnicity_code',golongan_darah:'blood_type',tenaga_asing:'is_foreign_worker',ktp_address:'id_card_address',domicile_address:'domicile_address',self_phone_number:'phone_1',work_phone_number:'phone_2',personal_email:'personal_email',
 work_email:'work_email',kode_perusahaan:'company_code',kode_lokasi_fisik:'physical_location_code',kode_lokasi_payroll:'payroll_location_code',kode_department:'department_code',kode_posisi:'job_title_code',kode_tingkat_jabatan:'job_level_code',kode_tipe_karyawan:'employee_type_code',
 tanggal_bergabung:'join_date',tanggal_awal:'start_date',kontrak_awal:'contract_start',tanggal_akhir:'contract_end',poh:'point_of_hire_code',is_fresh_graduate:'is_fresh_graduate'};
/* server part.field: form field, or tax.x for the data that is only in the upload */
const NEQ={'salary.template':'salary_tpl','bank.bank_code':'kode_bank','bank.account':'no_rekening','bank.account_holder':'nama_rekening','tax.ptkp':'ptkp','tax.pph_template':'tax.pph','tax.kpp':'tax.kpp','tax.tax_number':'tax.npwp','tax.effective_from':'tax.from',
 'bpjs_health.is_member':'bpjs_kes','bpjs_health.reason_code':'bpjs_kes_reason','bpjs_health.registration_code':'tax.kesbu','bpjs_health.member_no':'tax.kesno','bpjs_health.effective_from':'tax.kesdate',
 'bpjs_employment.template':'bpjs_tk_tpl','bpjs_employment.registration_code':'tax.tknpp','bpjs_employment.member_no':'tax.tkno','bpjs_employment.effective_from':'tax.tkdate',
 /* from the recruitment portal (Pass Onboarding), as the old api-hris draft (the user, 09-12-2026) */
 'bpjs_health.template':'tax.kestpl','last_spt.spt_process_date':'tax.sptdate','last_spt.spt_13':'tax.spt13','last_spt.spt_18':'tax.spt18'};
/* fields of a family / education row the form has no column for: kept as the server has them, so saving the form does not drop them */
const NEFX=['tmp','tgl_wafat','kawin','kerja','pek','pers','pend','siswa','telp','hidup','tgl_nikah','kes'],NEEX=['tipe','fakultas','kota','ijazah','hasil','gelar_depan','gelar_belakang'];
const NEL={id_card:'idcards',family:'family',education:'education',job_experience:'experience',emergency:'emg_name'};
const neS=v=>v==null?'':String(v),nePick=(o,K)=>K.reduce((a,k)=>(o[k]!==undefined&&o[k]!==null&&(a[k]=neS(o[k])),a),{});
function neData(r,nh,old){const T=Object.assign({},(nh||{}).tax||{}),yn=v=>v===true||v==='Yes'?'Yes':'No',d={profile:{},lists:{}},was=(old&&old.lists)||{};Object.keys(NETF).forEach(k=>{if(r[k]!=null&&r[k]!=='')T[NETF[k]]=r[k]});
 Object.keys(NEP).forEach(k=>{d.profile[NEP[k]]=neS(r[k])});const p=d.profile;p.recruitment_type=p.recruitment_type||'New Hire';p.is_foreign_worker=yn(r.tenaga_asing);p.is_fresh_graduate=yn(r.is_fresh_graduate);
 if(r.same_addr==='Yes')p.domicile_address=p.id_card_address;if(p.recruitment_type!=='Rehire')p.previous_employee_no='';
 Object.keys(NEQ).forEach(q=>{const [a,k]=q.split('.'),f=NEQ[q],v=f.startsWith('tax.')?T[f.slice(4)]:r[f];d[a]=d[a]||{};if(!neMask(v))d[a][k]=neS(v)});
 d.bpjs_health.is_member=d.bpjs_health.is_member==='No'?'No':'Yes';/* no bank and no account number: no account type either; the server asks for the bank only when there is an account (TAB) */
 d.bank.account_type=r.nh_acc||(nh||{}).acc||(d.bank.bank_code||d.bank.account?'TAB':'');let A={};try{A=JSON.parse(r.allow||'{}')||{}}catch(e){}
 d.salary.salary_items=JSON.stringify(Object.keys(A).reduce((o,k)=>{if(+A[k]>0)o[k]=String(A[k]);return o},{}));
 /* a card keeps its number on the server when the masked number did not change */
 const free=(was.id_card||[]).slice();let cards=neJ(r.idcards);if(!cards.length&&r.no_ktp)cards=[{tipe:r.id_type||'KTP',no:r.no_ktp,exp:r.ktp_valid,seumur:r.ktp_valid?'No':'Yes'}];
 d.lists.id_card=cards.filter(c=>c.tipe||c.no).map(c=>{const o=nePick(c,['tipe','penerbit','terbit','seumur','exp']);if(o.seumur==='Yes')o.exp='';if(!neMask(c.no))o.no=neS(c.no);else{const i=free.findIndex(x=>x.tipe===c.tipe&&x.no===c.no);if(i>=0)o.key=free.splice(i,1)[0].key}return o});
 const dead=((nh||{}).fam||[]);d.lists.family=neJ(r.family).filter(x=>x.nama).map(x=>Object.assign(nePick(x,['rel','nama','jk','tgl'].concat(NEFX)),{tanggungan:yn(x.tanggungan),hidup:x.hidup==='No'||dead.some(y=>nhN(y.nama)===nhN(x.nama))?'No':'Yes'}));
 const ed=neJ(r.education).filter(x=>x.jenjang||x.inst);d.lists.education=ed.map(x=>Object.assign(nePick(x,['jenjang','jurusan','inst','lulus','ipk'].concat(NEEX)),{mulai_th:neS(x.mulai),terakhir:ed.length===1?'Yes':yn(x.terakhir)}));
 d.lists.job_experience=neJ(r.experience).filter(x=>x.pers).map(x=>nePick(x,['pers','jab','mulai','akhir','alasan']));
 d.lists.emergency=(r.emg_name?[{nama:neS(r.emg_name),rel:neS(r.emg_rel),telp:neS(r.emg_phone)}]:[]).concat(((nh||{}).emg||[]).map(x=>nePick(x,['nama','rel','telp'])));return d}
function neRow(x){const r={id:x.id,status:x.status,nama:x.subject_name,nik_manual:x.number||x.employee_no||'',tanggal_bergabung:x.transaction_date,tipe_rekrut:x.reason_code,kode_perusahaan:x.company_code,kode_department:x.department_code,kode_lokasi_fisik:x.location_code,
  kode_tingkat_jabatan:x.job_level_code,created_at:srvTime(x.created_at),created_by:x.created_by_name||'',approved_by:x.approved_by_name||'',posted_by:x.posted_by_name||'',approved_at:srvTime(x.approved_at),posted_at:srvTime(x.posted_at),canceled_reason:x.cancel_reason||'',__v:x.version,__hist:x.is_historical,__crit:x.criteria_items||null},d=x.data;
 if(d){const T={};Object.keys(NEP).forEach(k=>{if((d.profile||{})[NEP[k]]!=null)r[k]=d.profile[NEP[k]]});Object.keys(NEQ).forEach(q=>{const [a,k]=q.split('.'),v=neS((d[a]||{})[k]),f=NEQ[q];if(f.startsWith('tax.'))T[f.slice(4)]=v;else r[f]=v});
  const L_=d.lists||{},J=(k,f)=>JSON.stringify((L_[k]||[]).map(f)),m=(L_.emergency||[]);r.allow=(d.salary||{}).salary_items||'{}';
  /* the flag is not stored: the same domicile and KTP address mean Yes (QA, 08-12-2026; before it came back No) */
  const pa=d.profile||{},ad=x=>neS(x).trim().replace(/\s+/g,' ').toLowerCase();r.same_addr=ad(pa.domicile_address)&&ad(pa.domicile_address)===ad(pa.id_card_address)?'Yes':'No';
  r.idcards=J('id_card',c=>Object.assign(nePick(c,['tipe','no','penerbit','terbit','seumur','exp']),/ktp/i.test(c.tipe)?{alamat:neS(d.profile.id_card_address)}:{}));r.family=J('family',z=>nePick(z,['rel','nama','jk','tgl','tanggungan'].concat(NEFX)));
  r.education=J('education',z=>Object.assign(nePick(z,['jenjang','jurusan','inst','lulus','ipk'].concat(NEEX)),{mulai:neS(z.mulai_th),terakhir:z.terakhir==='Yes'}));r.experience=J('job_experience',z=>nePick(z,['pers','jab','mulai','akhir','alasan']));
  if(m[0])Object.assign(r,{emg_name:m[0].nama,emg_rel:m[0].rel,emg_phone:m[0].telp});const c=(L_.id_card||[])[0]||{};Object.assign(r,{id_type:c.tipe||'',no_ktp:c.no||'',ktp_valid:c.exp||''});
  Object.keys(NETF).forEach(k=>{r[k]=T[NETF[k]]||''});r.nh_acc=(d.bank||{}).account_type||'';r.__nh={tax:T,acc:(d.bank||{}).account_type||'',emg:m.slice(1),fam:(L_.family||[]).filter(z=>z.hidup==='No').map(z=>({nama:z.nama,hidup:'No'}))};r.__srv=d}
 return srvNames(NEW,r)}
/* where an error of the server is shown in the form */
function neField(k){const p=k.split('.');if(p[0]==='data')p.shift();if(p[0]==='profile')return Object.keys(NEP).find(f=>NEP[f]===p[1])||p[1];if(p[0]==='lists'){if(p[1]==='emergency')return ({nama:'emg_name',rel:'emg_rel',telp:'emg_phone'})[p[3]]||'emg_name';return (NEL[p[1]]||p[1])+(p.length>3?'.'+p[2]+'.'+p[3]:'')}/* one message per field of a row: idcards.0.no (UAT 11-12-2026) */if(p[1]==='salary_items')return 'allow';const f=NEQ[p[0]+'.'+p[1]]||'';return f&&!f.startsWith('tax.')?f:k}

/* ---------- reading, saving and the actions ---------- */
const _sapi42=sapi;sapi=function(method,path,body){const m=/^transactions\/(\d+)\/(approve|unapprove|cancel|post|unpost)$/.exec(path);return _sapi42(method,m&&S.v===NEW?'new-employees/'+m[1]+'/'+m[2]:path,body)};
const _srvLoad42=srvLoad;srvLoad=async function(route){if(route!==NEW)return _srvLoad42(route);if(SRV.wait[NEW])return SRV.wait[NEW];
 return SRV.wait[NEW]=(async()=>{try{DB[NEW]=(await srvAll('new-employees?with_data=1')).map(neRow);srvKeep(NEW);delete SRV.err[NEW]}catch(e){SRV.err[NEW]=e.message}finally{SRV.loaded[NEW]=1;SRV.lastLoad[NEW]=Date.now();delete SRV.wait[NEW]}})()};
const _srvSend42=srvSend;srvSend=async function(route,r,old,rid){if(route!==NEW)return _srvSend42(route,r,old,rid);
 try{const data=neData(r,r.__nh||(old&&old.__nh),old&&old.__srv);return await (old?sapi('PUT','new-employees/'+old.id,{version:old.__v,data}):sapi('POST','new-employees',{request_id:rid,data}))}
 catch(e){if(e.errors){const o={};Object.keys(e.errors).forEach(k=>{o[neField(k)]=e.errors[k]});e.errors=o}throw e}};
/* the checks of the form cannot read a masked number; the server has the number itself */
const _val42=validate;validate=function(route,vals){const E=_val42.apply(this,arguments)||{};if(route===NEW)['no_rekening','no_ktp'].forEach(k=>{if(E[k]&&neMask(vals[k]))delete E[k]});return E};

/* ---------- upload check: identity cards that an employee already has ----------
 * The check of the file asks the server once for all new card numbers (the server does not say who has them), then checks
 * the file again, so the problem is in the list before Save. The server checks again when saving. */
/* "active": an active employee, or a former employee with another birth date, has the number (refused); "taken": only a former
 * employee with the same birth date (allowed: a rehire outside the rehire module). UAT New Employee, 11-12-2026. */
const NHC={have:new Map(),want:new Map(),busy:null},nhcKey=(t,no,b)=>String(t||'').trim().toLowerCase()+'|'+nhN(no)+'|'+String(b||'');
nhTaken=function(t,no,birth){const b=/^\d{4}-\d\d-\d\d$/.test(String(birth||''))?birth:'',k=nhcKey(t,no,b);if(NHC.have.has(k))return NHC.have.get(k);NHC.want.set(k,Object.assign({tipe:String(t||'').trim(),no:nhN(no)},b?{birth:b}:{}));nhcAsk();return false};
function nhcAsk(){if(NHC.busy)return NHC.busy;return NHC.busy=(async()=>{let hit=false;await null;
 while(NHC.want.size){const K=[...NHC.want.keys()],cards=K.map(k=>NHC.want.get(k));NHC.want.clear();
  try{const A=await sapi('POST','new-employees/check-cards',{cards}),T=new Set(A.taken||[]),Ac=new Set(A.active||[]),Bl=new Set(A.blocked||[]);K.forEach((k,i)=>{const v=Bl.has(i)?'blocked':Ac.has(i)?'active':T.has(i)?'taken':false;NHC.have.set(k,v);if(v)hit=true})}catch(e){break}}
 NHC.busy=null;const M=S.modal;if(hit&&M&&M.r===NEW&&M.rev){rvCheck(M);render()}})()}

/* ---------- upload: one request per employee ---------- */
const _impgo42=ACT.impgo;ACT.impgo=function(){const M=S.modal;if(!M||M.r!==NEW||!M.rev)return _impgo42.apply(this,arguments);if(SRV.busy)return;if(!SRV.types[NEW]||!canBtn(NEW,'Add')){srvNot();return}
 if(NHC.busy||NHC.want.size){nhcAsk();toast('The identity cards are still being checked on the server. Wait a moment, then click again.','err');return}
 clearTimeout(rvT);rvCheck(M);if(!M.rev.ready){render();return}const ok=M.res.ok.slice();M.rid=M.rid||{};
 srvWork('Saving on the server…',async()=>{const done=new Set(),bad=[];for(let i=0;i<ok.length;i++){const x=ok[i],sig=JSON.stringify(x),r={};srvBusy('Saving '+(i+1)+' of '+ok.length+'…');applyVals(CFG[NEW],r,x.vals);if(CFG[NEW].calc)CFG[NEW].calc(r);r.__nh=x.nh;
   const id=M.rid[x.no]&&M.rid[x.no].sig===sig?M.rid[x.no]:(M.rid[x.no]={sig,id:srvId()});
   try{await srvSend(NEW,r,null,id.id);done.add(String(x.no))}catch(e){const k=Object.keys(e.errors||{});bad.push('id '+x.no+' - '+r.nama+': '+(k.length?k.map(z=>z+': '+[].concat(e.errors[z])[0]).join('; '):e.message));if(!e.status||e.status===403)break}}
  Object.keys(M.sh).forEach(s=>{const hi=nhHi(M.sh[s]);if(hi>=0)M.sh[s]=M.sh[s].filter((r,i)=>i<=hi||!done.has(nhS(r[0])))});await srvLoad(NEW);
  return ()=>{rvCheck(M);pst(NEW).ttab='Todo';S.modal=!M.res.fatal&&M.rev.total?M:null;render();toast(done.size+' employee(s) saved on the server.',bad.length?'err':undefined);if(bad.length){srvInfo(bad.length+' employee(s) were not saved',bad.concat(['Correct the file and upload it again. Employees that are already saved are refused as duplicates.']))}}}).then(f=>f&&f())};

/* ===== New Employee form (the user, 03-12-2026): Bank, PPh 21, BPJS Kesehatan and BPJS Ketenagakerjaan in sections of
 * their own, with the fields of the upload sheets (NPWP, KPP, card and member numbers, start dates), as in Blue ===== */
const NETF={nh_pph:'pph',nh_kpp:'kpp',nh_npwp:'npwp',nh_from:'from',nh_kesbu:'kesbu',nh_kesno:'kesno',nh_kesdate:'kesdate',nh_tknpp:'tknpp',nh_tkno:'tkno',nh_tkdate:'tkdate',
 nh_kestpl:'kestpl',nh_sptdate:'sptdate',nh_spt13:'spt13',nh_spt18:'spt18'};
(function(){const c=CFG[NEW];if(!c||c.F.some(f=>f.k==='nh_npwp'))return;
 const add=(after,spec)=>{const i=c.F.findIndex(f=>f.k===after);c.F.splice(i<0?c.F.length:i+1,0,...pform(spec))};
 add('nama_rekening','Account Type#nh_acc:sel=TAB,CASH');
 add('ptkp','PPh 21 Template#nh_pph:ref=/pph_template|KPP#nh_kpp:ref=/kpp|NPWP#nh_npwp|PPh 21 Start Date#nh_from:date');
 add(c.F.some(f=>f.k==='bpjs_kes_reason')?'bpjs_kes_reason':'bpjs_kes','BPJS Kesehatan Template#nh_kestpl:ref=/bpjs_kesehatan|BPJS Kesehatan NPP#nh_kesbu:ref=/npp_bpjs_kes|BPJS Kesehatan Card No.#nh_kesno|BPJS Kesehatan Start Date#nh_kesdate:date');
 add('bpjs_tk_tpl','BPJS Ketenagakerjaan NPP#nh_tknpp:ref=/npp_bpjs_tk|BPJS Ketenagakerjaan Member No.#nh_tkno|BPJS Ketenagakerjaan Start Date#nh_tkdate:date');
 /* the last SPT income of an employee who moves in mid-year: all three or none; posting adds it to Last SPT (the user, 09-12-2026) */
 add('nh_tkdate','SPT Process Date#nh_sptdate:date|SPT 13 (Income)#nh_spt13:money|SPT 18 (Tax)#nh_spt18:money');
 c.sec=Object.assign({},c.sec,{salary_tpl:'6 · Salary',kode_bank:'7 · Bank Account',ptkp:'8 · PPh 21 Status',bpjs_kes:'9 · BPJS Kesehatan',bpjs_tk_tpl:'10 · BPJS Ketenagakerjaan',nh_sptdate:'11 · Last SPT Income (optional)',education:'12 · Education',experience:'13 · Work Experience'});
 /* the steps in the order of the fields, so a step shows its own fields (the user, 03-12-2026) */
 const S2=c.sec;c.sec={};c.F.forEach(f=>{if(S2[f.k])c.sec[f.k]=S2[f.k]});Object.keys(S2).forEach(k=>{if(!c.sec[k])c.sec[k]=S2[k]});
 c._D=null})();
/* Rehire: the former employee in the list has only the job columns, so only the name was copied (QA, 08-12-2026).
 * The profile (gender, birth date, religion, contact, identity card, family, education …) is read from the server first,
 * then the copy of port 3100 runs with it. */
document.addEventListener('change',e=>{const t=e.target;if(!SRV.ready||!t||t.name!=='nik_rehire'||!t.value||!isNE()||t.dataset.loaded===t.value)return;
 const nik=t.value;if(SRV.emp[nik]==='ok')return;e.stopImmediatePropagation();
 srvWork('Reading the former employee…',async()=>{delete SRV.emp[nik];await srvProfile(nik);return ()=>{const el=document.getElementsByName('nik_rehire')[0];if(!el)return;el.value=nik;el.dataset.loaded=nik;el.dispatchEvent(new Event('change',{bubbles:true}))}}).then(f=>f&&f())},true);
/* the copied family and education may hold the old words of port 3100 ("Istri", "Anak", "S2"); the server takes only the
 * names of the masters, so the rehire was refused (QA, 08-12-2026). Known words become the master name; others stay. */
const NESYN={'/family_relation':{istri:'Spouse',suami:'Spouse',wife:'Spouse',husband:'Spouse',pasangan:'Spouse',anak:'Child',ayah:'Father',bapak:'Father',ibu:'Mother',saudara:'Sibling',kakak:'Sibling',adik:'Sibling'},
 '/jenjang_pendidikan':{sd:'PRIMARY SCHOOL',smp:'JUNIOR HIGH SCHOOL',sma:'SENIOR HIGH SCHOOL',smk:'SENIOR HIGH SCHOOL',d1:'DIPLOMA',d2:'DIPLOMA',d3:'DIPLOMA',d4:'DIPLOMA',s1:'BACHELOR',s2:'MASTER',s3:'DOCTORAL'}};
const neSyn=(m,v)=>{const N=refRows(m).map(x=>x.nama);if(!v||N.includes(v))return v;const w=NESYN[m][String(v).trim().toLowerCase()];return w&&N.includes(w)?w:v};
document.addEventListener('change',e=>{if(!SRV.ready||!e.target||e.target.name!=='nik_rehire'||!isNE())return;setTimeout(()=>{const V=S.drawer&&S.drawer.vals;if(!V)return;
 const fix=(k,m,f)=>{let L;try{L=JSON.parse(V[k]||'[]')}catch(_){return}if(!Array.isArray(L))return;L.forEach(r=>{r[f]=neSyn(m,r[f])});V[k]=JSON.stringify(L)};
 fix('family','/family_relation','rel');fix('education','/jenjang_pendidikan','jenjang');if(V.edu_level)V.edu_level=neSyn('/jenjang_pendidikan',V.edu_level);render()},0)});

/* Family Members: the marriage date and the additional BPJS Kesehatan member (Pass Onboarding of the recruitment portal sends both,
 * as the old api-hris draft had them; the user, 09-12-2026). The other columns stay as in the form before. */
{const _fw42=famWidget;famWidget=function(v){if(!isNE())return _fw42.apply(this,arguments);const h=_fw42.apply(this,arguments),R=famRows(v);let i=-1;
 return h.replace('<th>Dependent</th>','<th>Dependent</th><th>Marriage Date</th><th title="Additional member of the employee\'s BPJS Kesehatan">BPJS Kes (add.)</th>')
  .replace(/(<select data-fam="(\d+)\.tanggungan"[\s\S]*?<\/select><\/td>)/g,(m,a,n)=>{const r=R[+n]||{};
   return a+'<td><input type="date" data-fam="'+n+'.tgl_nikah" value="'+esc(r.tgl_nikah||'')+'" aria-label="Marriage date"></td><td><select data-fam="'+n+'.kes" aria-label="Additional BPJS Kesehatan member">'+
    ['No','Yes'].map(o=>'<option'+((r.kes==='Yes'?'Yes':'No')===o?' selected':'')+'>'+o+'</option>').join('')+'</select></td>'})
  .replace('colspan="6"','colspan="8"')}}

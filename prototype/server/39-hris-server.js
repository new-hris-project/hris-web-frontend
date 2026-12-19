/* ===== HRIS with the server (port 3200) =====
 * Only used by scripts/build-hris-server.mjs, after all other files. Everything comes from the HRIS API and nothing is kept
 * in the browser. The server checks every right, rule and version; this file only shows its answers.
 *  - A connected screen reads and saves through the API: the lists (masters), the 7 types of transactions, and the
 *    employees (read only).
 *  - Every other menu is locked. When a button changes data that is not connected, the change is put back and the user is
 *    told that nothing was saved. */
const SRV={me:null,ready:false,busy:0,cols:{},types:{},loaded:{},wait:{},err:{},emp:{},snap:{},xs:{},last:0,sent:0,lastLoad:{}};
const SRVMORE=['/komponen_gaji','/umr','/pph_template','/kpp','/bpc_rate'],SRVPDC='/personal_data_center',SRVVIEW=['/ptk_rule','/pph_template'],
 SRVOFF=[],SRVKEY='hris-last-activity';

/* ---------- requests ---------- */
async function sapi(method,path,body){let r,j=null;
 try{r=await fetch('/hris-api/'+path,{method,credentials:'same-origin',cache:'no-store',redirect:'error',headers:Object.assign({Accept:'application/json'},method==='GET'?{}:{'Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''}),body:method==='GET'?undefined:JSON.stringify(body||{})});j=await r.json()}
 catch(x){const e=new Error('HRIS cannot be reached. The last change may not be saved. Check the HRIS server, then reload this list before you try again.');e.status=0;throw e}
 if(r.ok&&j&&j.success)return j.data;
 if(r.status===401||(j&&j.code==='LOCKED')){SRV.ready=false;location.replace('/');throw new Error('Your session ended.')}
 const E=(j&&j.errors)||{},f=Object.keys(E)[0],e=new Error((f&&[].concat(E[f])[0])||(j&&j.message)||'Something went wrong. Try again.');e.status=r.status;e.code=j&&j.code;e.errors=E;throw e}
const srvAll=async(path)=>{let out=[],page=1;for(;;){const d=await sapi('GET',path+(path.includes('?')?'&':'?')+'limit=200&page='+page);out=out.concat(d.rows);if(!d.rows.length||out.length>=d.total||page>=5000)return out;page++}};

/* one block over the screen while data is saved, so nothing is sent twice */
function srvBusy(t){let n=document.getElementById('srvbusy');if(!t){if(n)n.remove();return}
 if(!n){n=document.createElement('div');n.id='srvbusy';n.setAttribute('role','status');n.style.cssText='position:fixed;inset:0;z-index:99998;display:grid;place-items:center;background:rgba(15,23,42,.28)';const c=document.createElement('div');c.className='card';c.style.cssText='padding:18px 26px;font-weight:600';n.appendChild(c);document.body.appendChild(n)}
 n.firstChild.textContent=t}
async function srvWork(text,work){if(SRV.busy)return;SRV.busy=1;srvBusy(text);try{return await work()}finally{SRV.busy=0;srvBusy('')}}
document.addEventListener('keydown',e=>{if(SRV.busy){e.preventDefault();e.stopImmediatePropagation()}},true);
const srvInfo=(t,L)=>{S.modal={k:'info',t:esc(t),w:560,b:'<ul style="margin:0;padding-left:18px;line-height:1.7;max-height:50vh;overflow:auto">'+L.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'};render()};

/* ---------- rows of the server as rows of the screens, and back ---------- */
const srvTime=v=>{if(!v)return '';const d=new Date(/[zZ]|[+-]\d\d:\d\d$/.test(v)?v:String(v).replace(' ','T')+'Z');if(isNaN(d))return String(v);const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const srvVal=(f,v)=>v==null?'':['num','money','pct'].includes(f&&f.type)&&v!==''&&!isNaN(+v)?+v:v;
const srvStat=c=>c&&(c.stc||(c.C||[]).some(x=>x.k==='status'))?'status':'aktif';
function srvNames(route,r){((CFG[route]||{}).F||[]).forEach(f=>{if(f.type!=='ref')return;const m=(f.map||[]).filter(x=>x[0]!=='+');if(m[1]&&r[m[0]]!==undefined&&(r[m[1]]===undefined||r[m[1]]===''))r[m[1]]=nmOf(f.arg,r[m[0]])||''});return r}
function srvMaster(route,x,i){const c=SRV.cols[route],r={};if(x.data)Object.keys(x.data).forEach(k=>{r[k]=srvVal(c.fields&&c.fields[k],x.data[k])});
 else{r.kode=x.record_key;r.nama=x.name||x.record_key;if(x.parent_key)r.parent=x.parent_key}
 if(r.kode===undefined&&!x.data)r.kode=x.record_key;r.id=x.id||-(i+1);r[srvStat(CFG[route])]=x.status||'Active';r.aktif=x.status||'Active';r.created_at=srvTime(x.created_at);r.updated_at=srvTime(x.updated_at||x.created_at);/* a new record: Updated is the time it was made, not empty (QA, 08-12-2026) */r.__v=x.version;return r}
function srvTrx(route,x){const t=SRV.types[route],n=typeof NUMMAP!=='undefined'&&NUMMAP[route],r={id:x.id,nik:x.employee_no,nama:x.full_name,name:x.full_name,nama_lengkap:x.full_name,status:x.status,created_at:srvTime(x.created_at),created_by:x.created_by_name||'',approved_by:x.approved_by_name||'',posted_by:x.posted_by_name||'',approved_at:srvTime(x.approved_at),posted_at:srvTime(x.posted_at),canceled_reason:x.cancel_reason||'',__v:x.version,__hist:x.is_historical};
 Object.keys(x.data||{}).forEach(k=>{r[k]=srvVal(t.fields[k],x.data[k])});if(n)r[n[2]]=x.number||'';if(/^\d{4}-\d\d$/.test(r.periode||''))r.periode+='-01';return srvNames(route,r)}
function srvData(fields,r){const o={};Object.keys(fields).forEach(k=>{const v=r[k];if(fields[k].secret&&/^•/.test(String(v||'')))return;o[k]=v==null?'':String(v)});
 if(fields.periode&&/^\d{4}-\d\d-01$/.test(o.periode||''))o.periode=o.periode.slice(0,7);return o}
function srvEmp(x){return {id:x.id,nik:x.employee_no,nama:x.full_name,status:x.employment_status,kode_perusahaan:x.company_code,nama_perusahaan:nmOf('/perusahaan',x.company_code)||'',kode_department:x.department_code,department:nmOf('/department',x.department_code)||'',
 kode_posisi:x.job_title_code,posisi:nmOf('/posisi',x.job_title_code)||'',kode_tingkat_jabatan:x.job_level_code,tingkat_jabatan:nmOf('/tingkat_jabatan',x.job_level_code)||'',kode_tipe_karyawan:x.employee_type_code,tipe_karyawan:nmOf('/tipe_karyawan',x.employee_type_code)||'',
 kode_lokasi_fisik:x.physical_location_code,lokasi_fisik:nmOf('/lokasi',x.physical_location_code)||'',kode_lokasi_payroll:x.payroll_location_code,lokasi_payroll:nmOf('/lokasi',x.payroll_location_code)||'',tanggal_bergabung:x.join_date||'',tanggal_awal:x.start_date||'',
 tanggal_resign:x.resign_date||'',kontrak_awal:x.contract_start||'',kontrak_akhir:x.contract_end||'',kode_gol:x.grade_code||'',kode_terminasi:x.termination_code||'',terminasi:nmOf('/__terminasi',x.termination_code)||x.termination_code||'',tenaga_asing:x.is_foreign_worker===true||x.is_foreign_worker===1||x.is_foreign_worker==='Yes'?'Yes':'No'}}

/* ---------- changes that are not connected ---------- */
const SRVWATCH=k=>k.startsWith('/')||['payruns','thr','so','leaveBal','medBal','att','pph21Final','sevTab'].includes(k);
const srvKeep=k=>{SRV.snap[k]=JSON.stringify(DB[k])};
function srvKeepAll(){SRV.snap={};Object.keys(DB).filter(SRVWATCH).forEach(srvKeep)}
/* true when b has everything of a (b may have more fields, and a list may be in another order) */
function srvSame(a,b){if(a===b)return true;if(a==null||b==null||typeof a!=='object'||typeof b!=='object')return a==b&&String(a)===String(b);
 if(Array.isArray(a)){if(!Array.isArray(b)||a.length!==b.length)return false;if(a.every((x,i)=>srvSame(x,b[i])))return true;
  const used=new Set();return a.every(x=>{const i=b.findIndex((y,j)=>!used.has(j)&&srvSame(x,y));if(i<0)return false;used.add(i);return true})}
 return Object.keys(a).every(k=>k in b&&srvSame(a[k],b[k]))}
function srvCheck(){const bad=[];new Set([...Object.keys(SRV.snap),...Object.keys(DB).filter(SRVWATCH)]).forEach(k=>{const now=JSON.stringify(DB[k]),was=SRV.snap[k];if(now===was)return;
  /* an empty list that a screen makes when it is opened is not a change */
  if(was===undefined&&(now===undefined||now==='[]'||now==='{}')){srvKeep(k);return}
  /* a screen that only adds helper fields (or reorders a list) to the data it read changed nothing to send (the user, 05-12-2026) */
  if(was!==undefined&&srvSame(JSON.parse(was),DB[k])){srvKeep(k);return}
  console.warn('Not saved: a local change of',k);
  bad.push(k);if(was===undefined)delete DB[k];else DB[k]=JSON.parse(was)});
 Object.keys(SRV.xs).forEach(n=>{if(DB.__x[n]&&JSON.stringify(DB.__x[n])!==SRV.xs[n]){bad.push(n);DB.__x[n]=JSON.parse(SRV.xs[n])}});return bad}
function srvNot(){S.drawer=null;srvInfo('Not saved',['This function is not connected to the server yet. Nothing was saved, and the data on the screen was put back.'])}
save=function(){if(!SRV.ready||SRV.busy)return;if(srvCheck().length)setTimeout(srvNot,0)};

/* ---------- loading ---------- */
async function srvLists(){const B_=await sapi('GET','masters/bundle');
 const C=await sapi('GET','masters/collections');SRV.cols={};C.forEach(c=>{SRV.cols[c.collection]=Object.assign({full:true},c)});
 Object.keys(B_).forEach(k=>{if(!SRV.cols[k])SRV.cols[k]={collection:k,full:false,fields:{},buttons:[]};SRV.cols[k].full=B_[k].full;SRV.cols[k].inB=1});
 /* all rows first, then the names: one list can refer to another */
 /* in the order they were added, as on port 3100: the first record is the default of some screens */
 Object.keys(B_).forEach(k=>{DB[dsOf(k)]=B_[k].rows.map((x,i)=>srvMaster(k,x,i)).sort((a,b)=>(a.id>0&&b.id>0)?a.id-b.id:0)});Object.keys(B_).forEach(k=>DB[dsOf(k)].forEach(r=>srvNames(k,r)));srvLink()}
/* Organization - Job Title: the form uses the row of Organization - Location */
function srvLink(){const A=DB['/trn_department']||[],M=new Map();A.forEach(r=>{r.id_trn_department=r.id;const c=r.kode_department+''+r.kode_lokasi;if(!M.has(c))M.set(c,r)});(DB['/trn_posisi']||[]).forEach(r=>{const d=M.get(r.kode_department+''+r.kode_lokasi);if(d)r.id_trn_department=d.id})}
/* O-35: the employees come as column names and one list of values each (smaller, compressed) */
const srvOpts=d=>Array.isArray(d)?d:d.rows.map(v=>{const o={};d.cols.forEach((c,i)=>{o[c]=v[i]});return o});
async function srvEmps(){DB[SRVPDC]=srvOpts(await sapi('GET','employees/options?compact=1')).map(srvEmp);SRV.emp={};SRV.xs={};DB.__x={}}
async function srvLoad(route){if(SRV.wait[route])return SRV.wait[route];
 return SRV.wait[route]=(async()=>{try{let rows;if(route===SRVPDC){await srvEmps();rows=DB[SRVPDC]}/* the employees come from employees/options, not from masters (404 on PTKP, 11-12-2026) */
   else if(SRV.types[route])rows=(await srvAll('transactions?with_data=1&type='+encodeURIComponent(route))).map(x=>srvTrx(route,x));
   else rows=(await srvAll('masters?collection='+encodeURIComponent(route))).map((x,i)=>srvNames(route,srvMaster(route,x,i)));
   const k=SRV.types[route]?route:dsOf(route);DB[k]=rows;if(k==='/trn_department'||k==='/trn_posisi'){srvLink();srvKeep('/trn_department');srvKeep('/trn_posisi')}else srvKeep(k);delete SRV.err[route]}
  catch(e){SRV.err[route]=e.message}finally{SRV.loaded[route]=1;SRV.lastLoad[route]=Date.now();delete SRV.wait[route]}})()}
/* the lists of Personal Data Center on the server (section => list); other_status is merged with the migrated rows */
const XPSM={family:'family',education:'education',id_card:'idcard',emergency:'emergency',job_experience:'jobexp',
 training:'training',language:'language',skill:'skill',ex_organization:'exorg',other_attribute:'oattr',document:'docs',physical:'physical'};
const xMig=L=>(L||[]).filter(r=>r&&r.__mig);
/* the profile of one employee, when it is opened */
async function srvProfile(nik){const e=DB[SRVPDC].find(x=>x.nik===nik);if(!e||SRV.emp[nik])return;SRV.emp[nik]='wait';
 try{const d=await sapi('GET','employees/'+e.id),x=d.employee,N=(r,k)=>nmOf(r,x[k])||((d.names||{})[r]||{})[x[k]]||'';
  Object.assign(e,srvEmp(x),{jenis_kelamin:x.gender||'',tanggal_lahir:x.birth_date||'',tempat_lahir:x.birth_place||'',kode_status_pernikahan:x.marital_status_code||'',status_pernikahan:N('/status_pernikahan','marital_status_code'),kode_agama:x.religion_code||'',agama:N('/agama','religion_code'),
   kode_etnis:x.ethnicity_code||'',kewarganegaraan:N('/negara','nationality_code'),golongan_darah:x.blood_type||'',email_kantor:x.work_email||'',email_pribadi:x.personal_email||'',no_telp_1:x.phone_1||'',no_telp_2:x.phone_2||'',telp_rumah:x.home_phone||'',alamat_ktp:x.id_card_address||'',
   alamat_domisili:x.domicile_address||'',kode_pos:x.postal_code||'',npwp:x.tax_number||'',ktp_npwp:x.ktp_as_npwp==='Yes'?'Yes':'No',cost_center:x.cost_center_code||'',homebase:x.homebase_code||'',poh:x.point_of_hire_code||'',kode_terminasi:x.termination_code||'',nik_lama:x.previous_employee_no||''});
  if(x.base_salary!=null&&x.base_salary!=='')e.upah=+x.base_salary;
  const X=pmX(nik),M=XPSM;Object.keys(M).forEach(s=>{X[M[s]]=((d.details||{})[s]||[]).map(z=>Object.assign({},z.data))});
  /* other status: the rows of the migration (read from profiles, marked __mig) stay before the rows saved here */
  X.ostat=xMig(X.ostat).concat(((d.details||{}).other_status||[]).map(z=>Object.assign({},z.data)));
  /* Contact & Address shows the first emergency contact, height and weight as fields of the employee (QA, 08-12-2026) */
  const em=X.emergency[0]||{},ph=X.physical[0]||{};Object.assign(e,{no_telp_rumah:x.home_phone||'',emg_name:em.nama||'',emg_rel:em.rel||'',emg_phone:em.telp||'',tinggi:ph.tinggi==null?'':ph.tinggi,berat:ph.berat==null?'':ph.berat});
  SRV.emp[nik]='ok';SRV.xs[nik]=JSON.stringify(X);srvKeep(SRVPDC)}
 catch(err){SRV.emp[nik]=err.message}render()}

/* ---------- rights: as the server gave them ---------- */
const srvOn=r=>!!(SRV.types[r]||(SRV.cols[r]&&SRV.cols[r].full&&CFG[r]&&CFG[r].t==='list')||(r===SRVPDC&&SRV.me&&(SRV.me.menus===null||SRV.me.menus[SRVPDC])));
const _canMenuSrv=canMenu;canMenu=function(r,u){return srvOn(r)||_canMenuSrv(r,u)};
const _canBtnSrv=canBtn;canBtn=function(r,b,u){const c=SRV.types[r]||SRV.cols[r];if(!c)return r!==SRVPDC&&_canBtnSrv(r,b,u);if(b==='Delete'||(SRVVIEW.includes(r)&&b!=='Export'))return false;if(b==='Upload')return c.buttons.includes('Add');return b==='Export'?_canBtnSrv(r,b,u):c.buttons.includes(b)};
function srvUser(){const m=SRV.me,adm=m.menus===null;CURU=m.user_id;DB.um={groups:[{kode:m.group.code,nama:m.group.name,type:adm?'Administrator':'Ordinary',member:'User',trustee:'All',crit:{org:false,jl:false,loc:false,dep:false},core:true,companies:[],menus:m.menus||{},data:{loc:[],jl:[],org:[]},status:'Active'}],
  users:[{uid:m.user_id,nama:m.name,nik:m.employee_no||'',group:m.group.code,adminView:'Own Group',email:'',initiator:'',status:'Active',failed:0,exMenu:[],exMenuRel:[],exData:{add:{loc:[],jl:[]},rem:{loc:[],jl:[]}},index:{}}]}}

/* ---------- pages ---------- */
const srvName=r=>en((CFG[r]||{}).ti||(SRV.cols[r]||SRV.types[r]||{}).title||r);
function srvHome(){const btn=(r,s)=>'<button class="card" data-act="nav" data-id="'+esc(r)+'" style="padding:14px 16px;text-align:left;cursor:pointer;min-width:0"><b>'+esc(srvName(r))+'</b><div class="mut small">'+esc(s)+'</div></button>',
  grid=h=>'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:12px;margin:10px 0 24px">'+h+'</div>',sec=(t,h)=>h?'<h2 style="font-size:17px;margin:0">'+t+'</h2>'+grid(h):'';
 const T=Object.keys(SRV.types).map(r=>btn(r,SRV.types[r].posting?'Input, approval, Post and Unpost':'Input and approval; posting is not ready yet')).join(''),
  M=Object.keys(SRV.cols).filter(r=>SRV.cols[r].full&&srvOn(r)).sort((a,b)=>srvName(a).localeCompare(srvName(b))).map(r=>btn(r,(DB[dsOf(r)]||[]).length+' record(s)')).join('');
 return ph('HRIS Server','Everything on this page is read from and saved on the local HRIS server. The other menus are locked until they are connected. Port 3100 keeps its own data.')+
  sec('Employees',srvOn(SRVPDC)?btn(SRVPDC,(DB[SRVPDC]||[]).length+' employee(s); view only'):'')+sec('Transactions',T)+sec('Master data',M)+(!T&&!M&&!srvOn(SRVPDC)?'<div class="card empty" style="padding:40px">Your user group has no connected menu yet.</div>':'')}
const srvLock=r=>ph(((IDX_R[r]||{}).l)||srvName(r),'')+'<div class="card empty" style="padding:40px">'+ic('key',22)+'<p style="margin:10px 0 14px"><b>This menu is not connected to the server yet.</b><br><span class="mut small">It cannot show or save data here. Continue on port 3100.</span></p>'+B('Open the connected menus','nav',{p:1,id:'/dashboard'})+'</div>';
const srvWait=r=>ph(srvName(r),'')+'<div class="card empty" style="padding:40px" role="status">Loading data from the server…</div>';
const _pageSrv=page;page=function(){const r=S.v;if(!S.auth)return _pageSrv.apply(this,arguments);if(r==='/dashboard')return srvHome();if(!srvOn(r))return srvLock(r);
 if(SRV.types[r]&&!SRV.loaded[r]){srvLoad(r).then(()=>{if(S.v===r)render()});return srvWait(r)}
 let top=SRVVIEW.includes(r)?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span><b>View only.</b> Changing this list is not connected yet.</span></div>':'';if(SRV.err[r])top='<div class="banner" role="alert" style="margin-bottom:14px">'+ic('alert',18)+'<span style="flex:1">Could not read the data: '+esc(SRV.err[r])+'</span>'+B('Try again','srvretry',{sm:1,id:r})+'</div>';
 if(r===SRVPDC){const P=pst(r);if(P.open&&P.nik){const st=SRV.emp[P.nik];if(st!=='ok'){if(!st)setTimeout(()=>srvProfile(P.nik),0);return st&&st!=='wait'?ph('Personal Data Center','')+'<div class="banner" role="alert">'+esc(st)+'</div>'+B('Try again','srvemp',{id:P.nik}):srvWait(r)}}
  top+='<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span><b>View only.</b> Changing employee data is not connected yet.</span></div>'}
 return top+_pageSrv.apply(this,arguments)};
ACT.srvretry=r=>{delete SRV.err[r];srvLoad(r).then(render);render()};ACT.srvemp=n=>{delete SRV.emp[n];render()};
/* a connected screen is read again when it is opened */
const _goSrv=go;go=function(r){if(SRV.ready&&!SRV.busy&&srvCheck().length)setTimeout(srvNot,0);const out=_goSrv.apply(this,arguments);
 /* a master list with server paging only reads its page again, not every page of the master (2.9 MB for Organization -
    Job Title, 09-12-2026); the whole master for the choice lists came with the start and after each change */
 if(SRV.ready&&S.v===r&&typeof xmOn==='function'&&xmOn(r)){if(XM[r])XM[r].key='';return out}
 if(SRV.ready&&S.v===r&&!SRV.drawer&&srvOn(r)&&r!==SRVPDC&&SRV.loaded[r]&&Date.now()-(SRV.lastLoad[r]||0)>3000)srvLoad(r).then(()=>{if(S.v===r&&!S.drawer&&!S.modal)render()});return out};

/* ---------- Add and Edit ---------- */
const srvId=()=>crypto.randomUUID();
async function srvSend(route,r,old,rid){const t=SRV.types[route],c=t||SRV.cols[route],data=srvData(c.fields,r);
 if(t)return old?sapi('PUT','transactions/'+old.id,{version:old.__v,data}):sapi('POST','transactions',{type:route,employee_no:String(r.nik||''),request_id:rid,data});
 const status=r[srvStat(CFG[route])]==='Inactive'?'Inactive':'Active';return old?sapi('PUT','masters/'+old.id,{version:old.__v,status,data}):sapi('POST','masters',{collection:route,status,data})}
doSave=function(){const D=S.drawer;if(!D||SRV.busy)return;const route=D.r;if(!srvOn(route)||route===SRVPDC||SRVVIEW.includes(route)){srvNot();return}
 const c=CFG[route],vals=readForm(),E=validate(route,vals,D.id)||{},old=D.id?rowOf(route,D.id):null,r=old?Object.assign({},old):{};
 if(!Object.keys(E).length){applyVals(c,r,vals);if(old&&SRV.types[route]&&String(r.nik)!==String(old.nik))E.nik='The employee cannot be changed. Cancel this record and add a new one.'}
 const show=(er,msg)=>{D.err=er;D.vals=vals;D.gerr=msg;render();const el=document.querySelector('[aria-invalid="true"]');if(el)el.focus()};
 if(Object.keys(E).length){show(E,'Please check the highlighted fields.');return}
 D.rid=D.rid||srvId();
 srvWork('Saving on the server…',async()=>{let x;try{x=await srvSend(route,r,old,D.rid)}
  catch(e){const er={};Object.keys(e.errors||{}).forEach(k=>{er[k==='employee_no'?'nik':k]=esc([].concat(e.errors[k])[0])});return ()=>show(er,esc(e.message))}
  if(!srvPut(route,x))await srvLoad(route);return ()=>{S.drawer=null;/* the unsent draft of this form is gone once it is saved, so the next Add starts empty */if(!old&&typeof adClear==='function')adClear(route);const P=pst(route);if(SRV.types[route]&&!old)P.ttab='Todo';render();toast(old?'Saved on the server.':'Added on the server.')}}).then(f=>f&&f())};
/* a saved master record is put in the list of the browser as the server answered it, instead of reading every page of the
   master again (43 requests for Organization - Job Title, 09-12-2026); the shown page is read again. Not for a transaction,
   a master with a secret field (the answer is masked) or Salary Component (its rows are worked out after reading) */
function srvPut(route,x){const c=SRV.cols[route];if(SRV.types[route]||!c||!c.full||!x||!x.id||!x.data||route==='/komponen_gaji'||Object.values(c.fields||{}).some(f=>f&&f.secret))return false;
 const k=dsOf(route),L=DB[k]=DB[k]||[],row=srvNames(route,srvMaster(route,x,0)),i=L.findIndex(y=>String(y.id)===String(x.id));if(i<0)L.push(row);else L[i]=row;
 if(k==='/trn_department'||k==='/trn_posisi'){srvLink();srvKeep('/trn_department');srvKeep('/trn_posisi')}else srvKeep(k);
 SRV.lastLoad[route]=Date.now();if(typeof XM!=='undefined'&&XM[route])XM[route].key='';return true}
const srvDel=()=>{S.modal=null;srvInfo('Not deleted',['Records on the server are not deleted, so their history stays. Make a master record Inactive, or use Cancel for a transaction that is still open.'])};
ACT.delok=srvDel;doBulk=function(route,act){if(act==='Delete')srvDel();else srvNot()};doImport=srvNot;

/* ---------- Approve, Post, Unpost, Unapprove and Cancel ---------- */
const SRVACT={Approve:['approve','Open'],Post:['post','Approved'],Unpost:['unpost','Posted'],Unapprove:['unapprove','Approved'],Cancel:['cancel','Open']};
const _trxAskSrv=trxAsk;trxAsk=function(route,ids,act){if(!SRV.types[route]||!SRVACT[act]){act==='Delete'?srvDel():srvNot();return}
 const L_=ids.filter(id=>(rowOf(route,id)||{}).status===SRVACT[act][1]);if(!L_.length){toast(act+' is not possible for the status of the selected records.','err');return}
 /* Policy PCN "Enable to change Effective Date when Posting PCN" (the user, 09-12-2026): one PCN at a time, with its date */
 if(act==='Post'&&route==='/employee_movement'&&(pol('emp')||{}).pcn_post_date==='Yes'&&L_.length===1){const r=rowOf(route,L_[0]);openModal({k:'pmf',t:'Post PCN '+(r.no_pcn||r.nomor||''),sub:'The policy allows changing the effective date when posting. The server checks the rules again with this date.',fs:'Effective Date*#eff:date',vals:{eff:r.tanggal_efektif},act:'srvpostdate',ctx:{route,ids:L_},ok:'Post',i:'check'});return}
 if(['Unpost','Unapprove','Cancel'].includes(act)){openModal({k:'pmf',t:act+' '+L_.length+' record(s)?',fs:'Reason*#reason:area',act:'srvreason',ctx:{route,ids:L_,act},ok:act,d:1,i:'undo'});return}
 openModal({k:'confirm',t:act+' '+L_.length+' record(s)?',b:act==='Post'?'The server checks the rules again and posts each record.':'The server checks the rules again. When the policy posts on approval, the records are also posted.',ok:act,act:'trxok',r:route,id:act+'|'+L_.join(','),i:'check'})};
PMOK.srvreason=(o,M)=>trxDo(M.ctx.route,M.ctx.ids,M.ctx.act,o.reason);
PMOK.srvpostdate=(o,M)=>trxDo(M.ctx.route,M.ctx.ids,'Post','',{effective_date:o.eff});
trxDo=function(route,ids,act,reason,extra){const A=SRVACT[act];S.modal=null;if(!SRV.types[route]||!A){act==='Delete'?srvDel():srvNot();return}
 const L_=ids.map(id=>rowOf(route,id)).filter(r=>r&&r.status===A[1]);render();
 /* PCN: per employee in the order of the effective date, one at a time, because the server takes them in that order */
 /* Termination one at a time too (UAT 11-12-2026: four at once left some records not approved or posted); loans too (UAT 15-12-2026:
    Approve & Disburse of several loans left one with "Something went wrong": each disbursement locks the loans of the employee) */
 const inOrder=route==='/employee_movement',oneByOne=inOrder||['/employee_termination','/employee_loan','/loan_elimination','/loan_sparepart'].includes(route);if(inOrder)L_.sort((a,b)=>String(a.tanggal_efektif).localeCompare(String(b.tanggal_efektif))||(+a.id||0)-(+b.id||0));
 /* four records at a time; the server saves each one on its own, so a refused record does not stop the others */
 srvWork(act+'…',async()=>{let n=0,nSk=0,next=0,lost=false;const bad=[],okR=[];
  const one=async()=>{while(!lost&&next<L_.length){const r=L_[next++];
    try{const x=await sapi('POST','transactions/'+r.id+'/'+A[0],Object.assign({version:r.__v},reason?{reason}:{},extra||{}));n++;okR.push(r);if(x&&x.salary_change)nSk++}
    catch(e){bad.push((r.nama||r.nik)+': '+e.message);if(!e.status)lost=true}}};
  await Promise.all(oneByOne?[one()]:[one(),one(),one(),one()]);
  /* PCN: the server approves and unapproves its salary change with it (the user, 04-12-2026); Post still posts it here after the PCN */
  if(inOrder&&act==='Post'&&typeof xSkOf==='function')for(const r of okR){const k=xSkOf(r);if(!k)continue;let v=k.__v,st=k.status;
   try{if(st==='Open'){const x=await sapi('POST','transactions/'+k.id+'/approve',{version:v});v=x.version;st=x.status}if(act==='Post'&&st==='Approved'){const x=await sapi('POST','transactions/'+k.id+'/post',{version:v});st=x.status}nSk++}
   catch(e){bad.push('Salary change of '+(r.nama||r.nik)+': '+e.message)}}
  if(nSk)try{await srvLoad('/trn_personal_salary')}catch(e){}
  /* posting can change the employee: read the employees again */
  if(n&&(act==='Post'||act==='Unpost'||act==='Approve'))try{await srvEmps();srvKeep(SRVPDC)}catch(e){bad.push('The list of employees could not be read again: '+e.message)}
  await srvLoad(route);return ()=>{pst(route).sel=new Set();render();toast(act+': '+n+' of '+L_.length+' record(s).'+(nSk?' '+nSk+' salary change(s) with them.':''),bad.length?'err':undefined);if(bad.length)srvInfo(act+': '+bad.length+' record(s) were not changed',bad)}}).then(f=>f&&f())};

/* ---------- Upload: each ready row is saved on the server; a refused row stays with the reason ---------- */
rvStore=function(){};
const srvSig=r=>r.map(cellS).join('\u0001');
const _rvCheckSrv=rvCheck;rvCheck=function(M){const R=_rvCheckSrv.apply(this,arguments);if(M.srvBad&&!R.fatal){const s=Object.keys(M.sh)[0],X=rvMeta(M,s);X.rows.forEach(r=>{const b=M.srvBad[r.rn];if(!b)return;if(b.sig!==srvSig(r)){delete M.srvBad[r.rn];return}
  R.rev.items.push({s,row:r.rn,ci:b.ci,cell:b.ci>=0?colL(b.ci)+r.rn:'',col:b.col,val:'',who:'',warn:1,msg:'Server: '+b.msg})})}return R};
ACT.impgo=function(){const M=S.modal;if(!M||SRV.busy)return;const route=M.r;if(!M.rev||M.att||route==='/new_employee'||!srvOn(route)||!canBtn(route,'Add')){srvNot();return}
 clearTimeout(rvT);rvCheck(M);if(!M.rev.ready){render();return}
 const s=Object.keys(M.sh)[0],X=rvMeta(M,s),bad=new Set(M.rev.items.filter(q=>!q.warn&&rvNum(q.row)).map(q=>q.row)),src=X.rows.filter(r=>!bad.has(r.rn)),ok=M.res.ok.slice(),F=upCols(CFG[route]);
 if(src.length!==ok.length){srvInfo('Not imported',['The rows of the file could not be matched. Nothing was saved. Upload the file again.']);return}
 M.rid=M.rid||{};M.srvBad={};
 srvWork('Saving on the server…',async()=>{const done=new Set();let stop='';for(let i=0;i<ok.length;i++){srvBusy('Saving '+(i+1)+' of '+ok.length+'…');const rn=src[i].rn,sig=srvSig(src[i]),o=ok[i],r={};applyVals(CFG[route],r,o);if(CFG[route].calc)CFG[route].calc(r);
   /* the same row keeps its request number, so a second try never adds it twice */
   const id=M.rid[rn]&&M.rid[rn].sig===sig?M.rid[rn]:(M.rid[rn]={sig,id:srvId()});
   try{await srvSend(route,r,null,id.id);done.add(rn)}
   catch(e){const k=Object.keys(e.errors||{})[0],j=F.findIndex(f=>f.k===(k==='employee_no'?'nik':k)),head=j<0?'':upHead(F[j]).replace(UPMK,'');M.srvBad[rn]={sig,msg:e.message,col:head||'Whole row',ci:j<0?-1:X.H.map(upMk).indexOf(upMk(upHead(F[j])))};if(!e.status||e.status===403){stop=e.message;break}}}
  M.sh[s]=M.sh[s].filter(r=>!done.has(r.rn));await srvLoad(route);
  return ()=>{rvCheck(M);const left=Object.keys(M.srvBad).length;if(SRV.types[route])pst(route).ttab='Todo';if(!M.res.fatal&&M.rev.total)M.tab=s;else S.modal=null;render();
   toast(done.size+' row(s) saved on the server.'+(left?' '+left+' row(s) were refused; the reason is shown in the row.':'')+(stop?' '+stop:''),left?'err':undefined)}}).then(f=>f&&f())};

/* ---------- session ---------- */
const _profSrv=profDD;profDD=function(){return _profSrv.apply(this,arguments).replace(/<button class="mi" data-act="(reset|myprof)">[\s\S]*?<\/button>/g,'')};
ACT.pwd=()=>location.assign('/?account=1');ACT.reset=srvNot;
ACT.logout=async()=>{try{await sapi('POST','auth/logout')}catch(e){if(SRV.me)toast('You are still signed in. '+esc(e.message),'err');return}/* the next sign-in starts with every menu closed (the user, 14-12-2026) */try{localStorage.removeItem('hris.sb.open')}catch(e){}location.replace('/')};ACT.umswitch=ACT.logout;
const srvShared=()=>{try{return +window.localStorage.getItem(SRVKEY)||0}catch(e){return 0}};
function srvActive(){if(!SRV.me)return;const now=Date.now();if(now-SRV.last<1000)return;if(SRV.last&&now-Math.max(SRV.last,srvShared())>=SRV.me.idle_minutes*60000){srvIdle();return}
 SRV.last=now;try{window.localStorage.setItem(SRVKEY,String(now))}catch(e){}
 if(now-SRV.sent>Math.min(60000,SRV.me.idle_minutes*20000)){SRV.sent=now;sapi('GET','auth/me').then(m=>{if(m.user_id!==SRV.me.user_id||m.must_change_password)location.replace('/');else{SRV.me.csrf_token=m.csrf_token;SRV.me.idle_minutes=m.idle_minutes}}).catch(()=>{})}}
async function srvIdle(){if(!SRV.me||SRV.busy||Date.now()-Math.max(SRV.last,srvShared())<SRV.me.idle_minutes*60000)return;try{await sapi('POST','auth/logout');location.replace('/')}catch(e){if(e.status===0)toast(esc(e.message),'err')}}
['pointerdown','keydown','scroll','touchstart'].forEach(e=>addEventListener(e,srvActive,{passive:true,capture:true}));setInterval(srvIdle,5000);
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

/* ---------- start ---------- */
CFG['/salary_by_schedule'].t='trx';SRVMORE.forEach(r=>{if(CFG[r]){CFG[r].t='list';LIVE.add(r)}});
const SRVPRE={t:0,p:{}},_sapiPre=sapi;
sapi=function(m,u,b){const p=m==='GET'&&b===undefined&&SRVPRE.p[u];if(p){delete SRVPRE.p[u];if(Date.now()-SRVPRE.t<30000)return p}return _sapiPre.apply(this,arguments)};
async function srvBoot(){const root=document.getElementById('root');root.innerHTML='<p role="status" style="padding:40px;font:15px system-ui,sans-serif">Loading data from the HRIS server…</p>';
 try{const me=await sapi('GET','auth/me');if(me.must_change_password){location.replace('/');return}
  /* Speed: the lists of the start are asked at once, side by side; each is used once, during this start only */
  SRVPRE.t=Date.now();['transactions/types','masters/bundle','masters/collections','policies','modules','employees/options?compact=1'].forEach(u=>{const p=_sapiPre('GET',u);p.catch(()=>{});SRVPRE.p[u]=p});
  SRV.me=me;SRV.last=SRV.sent=Date.now();try{window.localStorage.setItem(SRVKEY,String(SRV.last))}catch(e){}
  /* an empty start: no sample data and no data of the browser */
  DB={};Object.keys(CFG).forEach(k=>{DB[dsOf(k)]=[]});Object.assign(DB,{perms:{},payruns:[],thr:[],leaveBal:[],medBal:[],att:[],so:[],policy:{},audit:[],__x:{}});srvUser();
  (await sapi('GET','transactions/types')).forEach(t=>{if(SRVOFF.includes(t.type))return;SRV.types[t.type]=t;LIVE.add(t.type)});
  await srvLists();await srvEmps();Object.keys(SRV.cols).forEach(r=>{if(CFG[r]){LIVE.add(r);/* a list that is not in the start bundle (the salary masters) has no rows yet: it is read when opened (Salary by Criteria was empty once the start became fast, 09-12-2026) */const b=SRV.cols[r].inB;SRV.loaded[r]=b||r!=="/kriteria_gaji"?1:0;SRV.lastLoad[r]=b?Date.now():0}});
  S.auth=true;S.P={};
  /* a refresh stays on the menu that was open (its address after #), the user, 03-12-2026 */
  const hv=(()=>{try{return decodeURIComponent(location.hash||'').replace(/^#/,'')}catch(e){return ''}})();S.v=hv&&hv[0]==='/'&&(CFG[hv]||IDX[hv])?hv:'/dashboard';/* after a login every menu is closed; a refresh opens only the path of its menu (the user, 10-12-2026) */S.open=new Set();if(S.v!=='/dashboard')openPath(S.v);
  SRVPRE.p={};srvKeepAll();render();srvKeepAll();SRV.ready=true;if(S.v!=='/dashboard')setTimeout(()=>{try{go(S.v)}catch(e){render()}},0)}
 catch(e){console.error(e);if(SRV.me||e.status===0||e.status>=400){root.innerHTML='<div style="max-width:560px;margin:80px auto;padding:24px;font:15px/1.5 system-ui,sans-serif"><h1 style="font-size:20px">HRIS could not be opened</h1><p>'+esc(e.message)+'</p><p>Nothing was changed. Reload this page to try again.</p></div>'}}}

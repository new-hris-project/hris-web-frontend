/* ===== Development · IDP and Talent Development as in the old HRIS app (the user, 10-12-2026) =====
   Both work on the talent_development database, in HRIS and in mobile ESS (the progress, reviews and photos of My Task): no longer the
   module records of HRIS. Old app: lib/modules/development/{idp,talent_development}. API (old routes of hris-backend through
   /hris-api/development/, DevelopmentController): GET idp?page&limit&text&type, GET idp/{id}, POST idp, PUT idp/{id}, PUT cancel_idp/{id}
   {cancel_reason}, PUT upload_file_idp/{id} {file_idp_base64}, GET kompetensi_mentoring, GET developmentType, GET searchEmployee?text,
   Talent Development is NOT the IDP (the user, 10-12-2026): its own tables trn_talent_development*, made here as in the old Talent Acquisition
   app (leader, staff, description, targets: target, periode daily/weekly/monthly/yearly, due date, description), progress in mobile ESS:
   GET talent_development?page&limit&text&status, GET talent_development/{id}, POST talent_development, PUT talent_development/{id},
   PUT cancel_talent_development/{id} {cancel_reason} (TalentDevelopmentController).
   Rights: /idp view + Add / Edit / Delete (Cancel IDP) / Upload (Upload File); /talent_development view + Add / Edit / Delete (Cancel). */
{const IDP='/idp',TD='/talent_development',enc=encodeURIComponent,devApi=(m,p,b)=>legacyApi('development',m,p,b);
 [IDP,TD].forEach(r=>LIVE.add(r));
 const TYPES=['Management Associate','Staff < 2y LOS','High Potential','Tidak Dibatasi','Acting','Training'],PERIODS=['daily','weekly','monthly','adhoc'];
 const tbl=(H,R,e)=>xTable(H.map(h=>Array.isArray(h)?h:[h]),R,e),yes=v=>v===true||v===1||v==='1'||v==='true';
 const dmy=v=>{if(!v)return '-';const s=String(v).slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):String(v)};
 const errBox=P=>P.err?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(P.err)+'</div>':'';
 const LK={};const look=k=>LK[k]||(LK[k]=devApi('GET',k).then(j=>j.data||[]).catch(e=>{delete LK[k];throw e}));
 const LOADERS={};
 const load=(r,path)=>{const P=xp(r);P.busy=1;render();return devApi('GET',path).then(j=>{P.res=j;P.err=''},e=>{P.err=e.message;P.res=P.res||{data:[]}}).then(()=>{P.busy=0;if(S.v===r)render()})};
 const pager=(r,pg,pages)=>{pages=Math.max(1,+pages||1);return '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px;align-items:center">'+B('Previous','dvpg',{sm:1,id:r+'|'+(pg-1),dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+B('Next','dvpg',{sm:1,id:r+'|'+(pg+1),dis:pg>=pages})+'</div>'};
 RECINP.dvq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;LOADERS[r]()},400)};
 ACT.dvpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;LOADERS[r]()};
 ACT.dvref=r=>LOADERS[r]();
 const search=(r,t)=>'<input type="search" placeholder="'+esc(t)+'" value="'+esc(xp(r).q||'')+'" data-recinp="dvq" data-r="'+r+'" aria-label="Search" style="min-width:280px">';

 /* ---------- IDP (screen_idp.dart) ---------- */
 LOADERS[IDP]=()=>{const P=xp(IDP);return load(IDP,'idp?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):'')+(P.type?'&type='+enc(P.type):''))};
 CHG.dvtype=el=>{const P=xp(IDP);P.type=el.value;P.pg=1;LOADERS[IDP]()};
 const idpView=()=>{const P=xp(IDP);if(!P.res&&!P.busy)LOADERS[IDP]();
  const head=ph('Individual Development Plan','Manage employee IDP. Progress, photos and reviews are filled in by the mentee, mentor or PIC in mobile ESS (My Task)');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">'+search(IDP,'Search mentee, mentor or IDP type...')+
   '<select data-chg="dvtype" aria-label="Filter IDP type"><option value="">All Types</option>'+TYPES.map(t=>'<option'+(P.type===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+
   '<span style="flex:1"></span>'+B('Refresh','dvref',{i:'refresh',id:IDP})+(xBtn(IDP,'Add')?' '+B('Add','dvadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return head+errBox(P)+bar+'<div class="card" style="padding:18px">Loading…</div>';
  const rows=(P.res.data||[]).map((x,i)=>'<tr><td><b>'+esc(x.id)+'</b></td><td>'+esc(x.nama_staff||x.nik_staff)+'<div class="mut small">'+esc(x.nik_staff||'')+'</div></td><td>'+esc(x.jabatan_staff||'-')+'</td><td>'+esc(x.nama_leader||x.nik_leader)+'</td><td>'+esc(x.tipe_idp||'-')+'</td><td>'+dmy(x.tgl_mulai)+'</td><td>'+dmy(x.tgl_selesai)+'</td><td class="r">'+(x.idp_targets||[]).length+'</td><td>'+(x.file_idp?B('Open','dvfile',{sm:1,i:'clip',id:x.id}):'-')+'</td>'+
   '<td style="white-space:nowrap">'+B('Detail','dvdet',{sm:1,id:i})+(xBtn(IDP,'Edit')?' '+B('Edit','dvedit',{sm:1,id:i}):'')+(xBtn(IDP,'Upload')?' '+B('Upload File','dvup',{sm:1,id:x.id}):'')+(xBtn(IDP,'Delete')?' '+B('Cancel IDP','dvcan',{sm:1,d:1,id:x.id}):'')+'</td></tr>');
  return head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'"><div class="row" style="justify-content:space-between;padding:10px 12px"><b>IDP list</b><span class="mut small">'+(+P.res.total_data||0)+' data</span></div>'+
   tbl(['IDP No','Mentee','Mentee Position','Mentor','IDP Type','Start','End',['Targets',1],'File',''],rows,P.q||P.type?'No IDP matches the search.':'No IDP yet.')+'</section>'+pager(IDP,+P.pg||1,P.res.total_pages)};
 const rowOf=i=>((xp(IDP).res||{}).data||[])[+i];
 /* Detail (dialog_detail_idp.dart): the targets with progress, actuals from mobile ESS and their reviews */
 ACT.dvdet=async i=>{const x=rowOf(i);if(!x)return;try{const j=await devApi('GET','idp/'+enc(x.id));openModal({k:'dvd',x:j.data||x})}catch(e){toast(e.message,'err')}};
 /* Upload File: pdf / image / xls(x), at most 2 MB, as the old screen */
 ACT.dvup=id=>{const inp=document.createElement('input');inp.type='file';inp.accept='.pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp,.xls,.xlsx';
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;if(f.size>2*1024*1024){toast('File size exceeds the 2MB limit!','err');return}
   srvWork('Uploading…',async()=>{try{const b=await recFile64(f);const j=await devApi('PUT','upload_file_idp/'+enc(id),{file_idp_base64:b.content});toast(j.message||'File uploaded successfully');LOADERS[IDP]()}catch(e){toast(e.message,'err')}})};inp.click()};
 /* Open a file: the IDP's own, or one of a progress entry made in mobile ESS (id|actual|n) */
 const openFile=async(path,id)=>{const [k,a,n]=String(id).split('|'),w=window.open('','_blank');
  try{const r=await fetch('/hris-api/development/'+path+'/'+enc(k)+(a?'?actual='+enc(a)+'&n='+enc(n):''),{credentials:'same-origin',cache:'no-store'}),ct=r.headers.get('Content-Type')||'';
   if(!r.ok||/json/.test(ct)){let m='File not found';try{m=(await r.json()).message||m}catch(e){}throw new Error(m)}
   const b=await r.blob(),u=URL.createObjectURL(safeBlob([b],b.type));if(w)w.location=u;else window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)}
  catch(e){if(w)w.close();toast(e.message,'err')}};
 ACT.dvfile=id=>openFile('idp_file',id);ACT.tdfile=id=>openFile('talent_development_file',id);
 const fileBtns=(n,act,id,a)=>n?'<div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap">'+Array.from({length:n},(_,i)=>B('File '+(i+1),act,{sm:1,i:'clip',id:id+'|'+a+'|'+i})).join('')+'</div>':'';
 ACT.dvcan=id=>openModal({k:'dvc',id,reason:'',err:''});
 RECINP.dvcr=el=>{S.modal.reason=el.value};
 ACT.dvcok=()=>{const M=S.modal;if(!String(M.reason||'').trim()){M.err='Cancel reason is required';render();return}
  srvWork('Canceling…',async()=>{try{const j=await devApi('PUT','cancel_idp/'+enc(M.id),{cancel_reason:M.reason.trim()});toast(j.message||'IDP canceled');S.modal=null;LOADERS[IDP]()}catch(e){M.err=e.message;render()}})};

 /* Add / Edit (dialog_form_idp.dart): a target that already has actuals only lets its PIC change and cannot be removed */
 const newTarget=()=>({id:'',kode_kompetensi:'',nama_kompetensi:'',kode_development:'',nama_development:'',target:'',quantity:'',uom:'',due_date:'',periode:'monthly',nik_pic:'',nama_pic:'',keterangan_target:'',allow_mentor:true,allow_mentee:true,allow_pic:false,lock:false});
 const openForm=async x=>{try{const [K,D]=await Promise.all([look('kompetensi_mentoring'),look('developmentType')]);
   const v=x?{id:x.id,nik_staff:x.nik_staff,nama_staff:x.nama_staff,nik_leader:x.nik_leader,nama_leader:x.nama_leader,tipe_idp:x.tipe_idp||TYPES[0],tgl_mulai:String(x.tgl_mulai||'').slice(0,10),tgl_selesai:String(x.tgl_selesai||'').slice(0,10),keterangan_idp:x.keterangan_idp||'',
     targets:(x.idp_targets||[]).map(t=>Object.assign(newTarget(),t,{quantity:t.quantity??'',due_date:String(t.due_date||'').slice(0,10),allow_mentor:yes(t.allow_mentor),allow_mentee:yes(t.allow_mentee),allow_pic:yes(t.allow_pic),lock:(t.idp_actuals||[]).length>0}))}
    :{id:'',nik_staff:'',nama_staff:'',nik_leader:'',nama_leader:'',tipe_idp:TYPES[0],tgl_mulai:'',tgl_selesai:'',keterangan_idp:'',targets:[]};
   xp(IDP).form={v,K,D,err:'',fe:{}};render();window.scrollTo(0,0)}catch(e){toast(e.message,'err')}};
 const FM=()=>xp(IDP).form||{v:{targets:[]}};
 ACT.dvback=()=>{xp(IDP).form=null;render()};
 ACT.dvadd=()=>openForm(null);
 ACT.dvedit=async i=>{const x=rowOf(i);if(!x)return;try{const j=await devApi('GET','idp/'+enc(x.id));openForm(j.data||x)}catch(e){toast(e.message,'err')}};
 const empPick=(t,done)=>recPick({t,search:async q=>q.length<1?[]:((await devApi('GET','searchEmployee?text='+enc(q))).data||[]).map(e=>[e.nik,(e.nama_lengkap||'')+' ('+e.nik+')'+(e.nama_jabatan?' · '+e.nama_jabatan:'')]),
  done:(v,l)=>done(v,String(l).replace(/\s*\(.*$/,''))});
 RECINP.dvfv=el=>{FM().v[el.dataset.k]=el.value};
 CHG.dvfs=el=>{FM().v[el.dataset.k]=el.value;if(FM().fe)delete FM().fe[el.dataset.k]};
 RECINP.dvtv=el=>{const t=FM().v.targets[+el.dataset.i];if(t)t[el.dataset.k]=el.value};
 CHG.dvts=el=>{const t=FM().v.targets[+el.dataset.i];if(t)t[el.dataset.k]=el.value};
 CHG.dvtb=el=>{const t=FM().v.targets[+el.dataset.i];if(t)t[el.dataset.k]=el.checked};
 const syncForm=()=>{document.querySelectorAll('[data-recinp="dvfv"]').forEach(RECINP.dvfv);document.querySelectorAll('[data-recinp="dvtv"]').forEach(RECINP.dvtv)};
 ACT.dvpick=k=>{syncForm();const M=FM(),lab={staff:'Mentee',leader:'Mentor'}[k];empPick(lab,(nik,nama)=>{M.v['nik_'+k]=nik;M.v['nama_'+k]=nama;render()})};
 ACT.dvpic=i=>{syncForm();const t=FM().v.targets[+i];empPick('PIC',(nik,nama)=>{t.nik_pic=nik;t.nama_pic=nama;render()})};
 ACT.dvkomp=i=>{syncForm();const M=FM(),t=M.v.targets[+i];recPick({t:'Competency',search:async q=>M.K.filter(k=>!q||(k.kode_kompetensi+' '+k.nama_kompetensi+' '+(k.group_kompetensi||'')).toLowerCase().includes(q.toLowerCase())).map(k=>[k.kode_kompetensi,k.nama_kompetensi+' · '+(k.group_kompetensi||'-')]),
  done:(v,l)=>{t.kode_kompetensi=v;t.nama_kompetensi=String(l).replace(/\s·.*$/,'');render()}})};
 ACT.dvtadd=()=>{syncForm();FM().v.targets.push(newTarget());render()};
 ACT.dvtdel=i=>{syncForm();const M=FM();if(M.v.targets[+i]&&!M.v.targets[+i].lock){M.v.targets.splice(+i,1);render()}};
 /* the checks of controller_idp.dart */
 const check=v=>{const E={},req=(k,v0,l)=>{if(!String(v0??'').trim())E[k]=l+' is required'};
  req('nik_staff',v.nik_staff,'Mentee');req('nik_leader',v.nik_leader,'Mentor');if(v.nik_staff&&v.nik_staff===v.nik_leader)E.nik_leader='The mentor must be another employee than the mentee';req('tgl_mulai',v.tgl_mulai,'Start date');
  if(!v.tgl_selesai)E.tgl_selesai='End date is required';else if(v.tgl_mulai&&v.tgl_selesai<v.tgl_mulai)E.tgl_selesai='End date must be on or after start date';
  if(!v.targets.length)E.targets='Add at least one development target';
  v.targets.forEach((t,i)=>{const p='t'+i+'.';req(p+'kode_kompetensi',t.kode_kompetensi,'Competency');req(p+'kode_development',t.kode_development,'Development type');req(p+'target',t.target,'Target');req(p+'uom',t.uom,'UOM');req(p+'nik_pic',t.nik_pic,'PIC');req(p+'periode',t.periode,'Period');
   const q=parseFloat(t.quantity);if(String(t.quantity).trim()===''||isNaN(q))E[p+'quantity']='Quantity is required';else if(q<=0)E[p+'quantity']='Quantity must be greater than 0';
   if(!t.allow_mentor&&!t.allow_mentee&&!t.allow_pic)E[p+'allow']='Choose who fills in the progress';
   if(!t.due_date)E[p+'due_date']='Due date is required';else if(v.tgl_mulai&&t.due_date<v.tgl_mulai)E[p+'due_date']='Due date must be on or after '+v.tgl_mulai;else if(v.tgl_selesai&&t.due_date>v.tgl_selesai)E[p+'due_date']='Due date must be on or before '+v.tgl_selesai});
  return E};
 ACT.dvfok=()=>{syncForm();const M=FM(),v=M.v;M.fe=check(v);M.err=M.fe.targets||(Object.keys(M.fe).length?'Check the fields marked in red.':'');if(M.err){render();return}
  const body={nik_leader:v.nik_leader,nik_staff:v.nik_staff,tipe_idp:v.tipe_idp,tgl_mulai:v.tgl_mulai,tgl_selesai:v.tgl_selesai,keterangan_idp:v.keterangan_idp||'',
   idp_targets:v.targets.map(t=>({id:t.id||'',kode_kompetensi:t.kode_kompetensi,target:t.target,quantity:+t.quantity,uom:t.uom,due_date:t.due_date,kode_development:t.kode_development,nik_pic:t.nik_pic,keterangan_target:t.keterangan_target||'',periode:t.periode,allow_mentor:!!t.allow_mentor,allow_mentee:!!t.allow_mentee,allow_pic:!!t.allow_pic}))};
  srvWork('Saving…',async()=>{try{const j=v.id?await devApi('PUT','idp/'+enc(v.id),body):await devApi('POST','idp',body);toast(j.message||'Data saved successfully');xp(IDP).form=null;LOADERS[IDP]()}catch(e){M.err=e.message;render()}})};

 /* ---------- Talent Development (old Talent Acquisition app: talent_development_page.dart) ---------- */
 const TDP=['daily','weekly','monthly','yearly'],cap=v=>v?v[0].toUpperCase()+v.slice(1):'-';
 LOADERS[TD]=()=>{const P=xp(TD);return load(TD,'talent_development?page='+(P.pg||1)+'&limit=10&status='+(P.st||'active')+(P.q?'&text='+enc(P.q):''))};
 CHG.tdst=el=>{const P=xp(TD);P.st=el.value;P.pg=1;LOADERS[TD]()};
 const tdRow=i=>((xp(TD).res||{}).data||[])[+i];
 const tdView=()=>{const P=xp(TD);if(!P.res&&!P.busy)LOADERS[TD]();
  const css='<style>.tdv .td-emp{display:flex;align-items:center;gap:10px;min-width:170px}.tdv .td-av{width:32px;height:32px;border-radius:50%;background:#ece9ff;color:#4a3bd6;display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}'+
   '.tdv .td-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}.tdv td{white-space:normal}.tdv .td-desc{white-space:normal;max-width:200px;min-width:120px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tdv .td-act{display:flex;flex-direction:column;gap:6px;align-items:stretch}</style>';
  const head=ph('Talent Development','Talent development programs of a leader for a staff. The staff logs the progress of each target in mobile ESS (My Task); the leader reviews it there');
  const bar='<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">'+search(TD,'Search leader, staff or number...')+
   '<select data-chg="tdst" aria-label="Status"><option value="active"'+((P.st||'active')==='active'?' selected':'')+'>Active</option><option value="canceled"'+(P.st==='canceled'?' selected':'')+'>Canceled</option><option value="all"'+(P.st==='all'?' selected':'')+'>All</option></select>'+
   '<span style="flex:1"></span>'+B('Refresh','dvref',{i:'refresh',id:TD})+(xBtn(TD,'Add')?' '+B('Add','tdadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return css+'<div class="tdv">'+head+errBox(P)+bar+'<div class="card" style="padding:18px">Loading…</div></div>';
  const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const who=(n,k,j)=>'<div class="td-emp"><span class="td-av">'+esc(ini(n))+'</span><div><b>'+esc(n||k||'-')+'</b><div class="mut small">'+esc(k||'')+(j?' · '+esc(j):'')+'</div></div></div>';
  const rows=(P.res.data||[]).map((x,i)=>'<tr><td><button type="button" data-act="tddet" data-id="'+i+'" title="Detail" style="background:none;border:0;padding:0;cursor:pointer;font:inherit;font-weight:700;color:inherit;text-decoration:underline;text-underline-offset:3px">'+esc(x.id)+'</button><div class="mut small">'+dmy(x.created_at)+'</div></td><td>'+who(x.nama_staff,x.nik_staff,x.jabatan_staff)+'<div class="mut small" style="margin:6px 0 0 42px">Leader: <b style="color:inherit">'+esc(x.nama_leader||x.nik_leader||'-')+'</b></div></td>'+
   '<td><div class="td-desc">'+esc(x.deskripsi||'-')+'</div></td><td style="white-space:nowrap"><b>'+(+x.targets_count||0)+'</b> target'+(+x.targets_count===1?'':'s')+'<div class="td-chips">'+(x.periods||[]).map(z=>btChip(cap(z),'')).join('')+'</div>'+
   '<div class="mut small" style="margin-top:4px">'+(+x.actuals_count?x.actuals_count+' entr'+(+x.actuals_count===1?'y':'ies')+' · last '+dmy(x.last_actual_date):'No progress yet')+'</div></td>'+
   '<td>'+(x.cancel?btChip('Canceled','c-ba')+'<div class="mut small" title="'+esc(x.canceled_reason||'')+'" style="max-width:100px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.canceled_reason||'')+'</div>':btChip('Active','c-ok'))+'<div class="td-act" style="margin-top:8px">'+(!x.cancel&&xBtn(TD,'Edit')?B('Edit','tdedit',{sm:1,id:i}):'')+(!x.cancel&&xBtn(TD,'Delete')?B('Cancel','tdcan',{sm:1,d:1,id:x.id}):'')+'</div></td></tr>');
  return css+'<div class="tdv">'+head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'"><div class="row" style="padding:12px 14px;justify-content:space-between"><b>Talent Development list</b><span class="mut small">'+(+P.res.total_data||0)+' data · click a number for its detail</span></div>'+
   tbl(['No','Staff · Leader','Description','Targets · progress','Status'],rows,P.q?'No talent development matches the search.':'No talent development yet.')+'</section>'+pager(TD,+P.res.page||1,P.res.total_pages)+'</div>'};
 ACT.tddet=async i=>{const x=tdRow(i);if(!x)return;try{const j=await devApi('GET','talent_development/'+enc(x.id));openModal({k:'tdd',x:j.data||x})}catch(e){toast(e.message,'err')}};
 ACT.tdcan=id=>openModal({k:'tdc',id,reason:'',err:''});
 ACT.tdcok=()=>{const M=S.modal;if(!String(M.reason||'').trim()){M.err='Cancel reason is required';render();return}
  srvWork('Canceling…',async()=>{try{const j=await devApi('PUT','cancel_talent_development/'+enc(M.id),{cancel_reason:M.reason.trim()});toast(j.message||'Talent development canceled');S.modal=null;LOADERS[TD]()}catch(e){M.err=e.message;render()}})};
 /* Add / Edit: a page, as the IDP. A target with progress from mobile ESS cannot be changed or removed, and then the staff cannot change */
 const tdNew=()=>({id:'',target:'',deskripsi:'',periode:'daily',due_date:'',lock:false,n:0});
 const TFM=()=>xp(TD).form||{v:{targets:[]}};
 const tdOpen=x=>{const v=x?{id:x.id,nik_staff:x.nik_staff,nama_staff:x.nama_staff,nik_leader:x.nik_leader,nama_leader:x.nama_leader,deskripsi:x.deskripsi||'',
   targets:(x.talent_development_targets||[]).map(t=>({id:t.id,target:t.target||'',deskripsi:t.deskripsi||'',periode:t.periode||'daily',due_date:String(t.due_date||'').slice(0,10),n:+t.actuals_count||0,lock:(+t.actuals_count||0)>0}))}
  :{id:'',nik_staff:'',nama_staff:'',nik_leader:'',nama_leader:'',deskripsi:'',targets:[tdNew()]};
  xp(TD).form={v,err:'',fe:{}};render();window.scrollTo(0,0)};
 ACT.tdadd=()=>tdOpen(null);
 ACT.tdedit=async i=>{const x=tdRow(i);if(!x)return;try{const j=await devApi('GET','talent_development/'+enc(x.id));tdOpen(j.data||x)}catch(e){toast(e.message,'err')}};
 ACT.tdback=()=>{xp(TD).form=null;render()};
 RECINP.tdfv=el=>{TFM().v[el.dataset.k]=el.value};
 RECINP.tdtv=el=>{const t=TFM().v.targets[+el.dataset.i];if(t)t[el.dataset.k]=el.value};
 CHG.tdts=el=>{const t=TFM().v.targets[+el.dataset.i];if(t)t[el.dataset.k]=el.value};
 const tdSync=()=>{document.querySelectorAll('[data-recinp="tdfv"]').forEach(RECINP.tdfv);document.querySelectorAll('[data-recinp="tdtv"]').forEach(RECINP.tdtv);document.querySelectorAll('[data-chg="tdts"]').forEach(CHG.tdts)};
 ACT.tdpick=k=>{tdSync();const M=TFM();if(k==='staff'&&M.v.targets.some(t=>t.lock))return;empPick(k==='staff'?'Staff':'Leader',(nik,nama)=>{M.v['nik_'+k]=nik;M.v['nama_'+k]=nama;if(M.fe)delete M.fe['nik_'+k];render()})};
 ACT.tdtadd=()=>{tdSync();TFM().v.targets.push(tdNew());render()};
 ACT.tdtdel=i=>{tdSync();const M=TFM();if(M.v.targets[+i]&&!M.v.targets[+i].lock){M.v.targets.splice(+i,1);render()}};
 /* Paste from Excel (the old form had "Paste"): one row per target, columns Target | Period | Due Date | Description */
 ACT.tdpaste=()=>{tdSync();openModal({k:'tdp',text:'',err:''})};
 RECINP.tdpt=el=>{S.modal.text=el.value};
 const pDate=v=>{v=String(v||'').trim();let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):''};
 ACT.tdpok=()=>{const M=S.modal,L=String(M.text||'').split(/\r?\n/).map(l=>l.trim()?l.split('\t'):null).filter(Boolean),out=[],bad=[];
  L.forEach((c,i)=>{const per=String(c[1]||'').trim().toLowerCase(),due=pDate(c[2]);if(i===0&&/target/i.test(c[0]||'')&&!due)return;
   if(!String(c[0]||'').trim()||!TDP.includes(per)||!due)bad.push(i+1);else out.push(Object.assign(tdNew(),{target:String(c[0]).trim().slice(0,100),periode:per,due_date:due,deskripsi:String(c[3]||'').trim()}))});
  if(!out.length||bad.length){M.err=(bad.length?'Row '+bad.join(', ')+': ':'')+'each row needs Target, Period (daily, weekly, monthly or yearly) and Due Date (yyyy-mm-dd or dd/mm/yyyy), separated by tabs.';render();return}
  const F=TFM();F.v.targets=F.v.targets.filter(t=>t.lock||t.id||t.target.trim()).concat(out);S.modal=null;toast(out.length+' target'+(out.length>1?'s':'')+' added');render()};
 const tdCheck=v=>{const E={};if(!v.nik_staff)E.nik_staff='Staff is required';if(!v.nik_leader)E.nik_leader='Leader is required';else if(v.nik_leader===v.nik_staff)E.nik_leader='Leader and staff must be different employees';
  if(!String(v.deskripsi||'').trim())E.deskripsi='Description is required';
  v.targets.forEach((t,i)=>{const p='t'+i+'.';if(!t.target.trim())E[p+'target']='Target is required';else if(t.target.trim().length>100)E[p+'target']='At most 100 characters';if(!TDP.includes(t.periode))E[p+'periode']='Period is required';if(!t.due_date)E[p+'due_date']='Due date is required'});
  return E};
 ACT.tdfok=()=>{tdSync();const M=TFM(),v=M.v;M.fe=tdCheck(v);M.err=Object.keys(M.fe).length?'Check the fields marked in red.':!v.targets.length?'Add at least one target.':'';if(M.err){render();return}
  const body={nik_leader:v.nik_leader,nik_staff:v.nik_staff,deskripsi:v.deskripsi.trim(),talent_development_targets:v.targets.map(t=>({id:t.id||'',target:t.target.trim(),deskripsi:t.deskripsi.trim(),periode:t.periode,due_date:t.due_date}))};
  srvWork('Saving…',async()=>{try{const j=v.id?await devApi('PUT','talent_development/'+enc(v.id),body):await devApi('POST','talent_development',body);toast(j.message||'Talent development saved');xp(TD).form=null;LOADERS[TD]()}catch(e){M.err=e.message;render()}})};
 /* after a refused save the red fields follow what is filled in since (a pasted target is not "required" any more) */
 const reCheck=(M,f)=>{if(M.fe&&Object.keys(M.fe).length){M.fe=f(M.v);if(!Object.keys(M.fe).length)M.err=''}return M.fe||{}};
 const tdFormView=()=>{const M=TFM(),v=M.v,fe=reCheck(M,tdCheck),staffLock=v.targets.some(t=>t.lock);
  const fld=(k,l,inner,cls)=>'<label class="ip-f'+(fe[k]?' ip-bad':'')+(cls?' ip-'+cls:'')+'"><span>'+l+'</span>'+inner+(fe[k]?'<span class="ip-e">'+esc(fe[k])+'</span>':'')+'</label>';
  const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const person=(k,ph0,dis)=>{const nik=v['nik_'+k],nama=v['nama_'+k];return '<button type="button" class="ip-pp'+(nik?'':' ip-empty')+'" data-act="tdpick" data-id="'+k+'"'+(dis?' disabled title="The staff already logged progress in mobile ESS"':'')+'>'+(nik?'<span class="ip-av">'+esc(ini(nama))+'</span><span style="min-width:0"><b>'+esc(nama||nik)+'</b><small>'+esc(nik)+'</small></span>':'<span class="ip-av" style="background:#f1f2f6;color:#99a">+</span>'+esc(ph0))+'</button>'};
  const info='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">1</span><div><h3>Talent Development Details</h3><p class="mut small">Who is developed, by whom, and what the program is about</p></div></div><div class="ip-g ip-g3">'+
   fld('nik_staff','Staff (Mentee) *',person('staff','Choose the staff',staffLock))+fld('nik_leader','Leader (Mentor) *',person('leader','Choose the leader'))+'<div></div>'+
   fld('deskripsi','Description *','<textarea rows="3" maxlength="5000" data-recinp="tdfv" data-k="deskripsi" placeholder="Goal and background of this talent development">'+esc(v.deskripsi||'')+'</textarea>','sa')+'</div></div>';
  const tgt=v.targets.map((t,i)=>{const p='t'+i+'.',dis=t.lock?' disabled':'';
   return '<div class="ip-tc'+(t.lock?' ip-lock':'')+'"><div class="ip-th"><span class="ip-num">'+(i+1)+'</span><div class="ip-tt"><b>'+esc(t.target||'New target')+'</b><div class="ip-chips">'+btChip(cap(t.periode),'')+(t.due_date?btChip('Due '+dmy(t.due_date),''):'')+'</div></div>'+
    (t.lock?'<span class="ip-warn" title="The staff already logged progress for this target in mobile ESS">'+t.n+' entr'+(t.n===1?'y':'ies')+' in mobile ESS · locked</span>':'')+B('Remove','tdtdel',{sm:1,d:1,id:i,dis:t.lock})+'</div><div class="ip-g ip-g4">'+
    fld(p+'target','Target *','<input type="text" maxlength="100" data-recinp="tdtv" data-i="'+i+'" data-k="target" value="'+esc(t.target)+'" placeholder="What must be achieved"'+dis+'>','s2')+
    fld(p+'periode','Period *','<select data-chg="tdts" data-i="'+i+'" data-k="periode"'+dis+'>'+TDP.map(o=>'<option value="'+o+'"'+(t.periode===o?' selected':'')+'>'+cap(o)+'</option>').join('')+'</select>')+
    fld(p+'due_date','Due Date *','<input type="date" data-recinp="tdtv" data-i="'+i+'" data-k="due_date" value="'+esc(t.due_date)+'"'+dis+'>')+
    fld(p+'deskripsi','Description','<input type="text" maxlength="5000" data-recinp="tdtv" data-i="'+i+'" data-k="deskripsi" value="'+esc(t.deskripsi)+'" placeholder="How the staff logs it, what counts as done"'+dis+'>','sa')+'</div></div>'}).join('');
  const targets='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">2</span><div style="flex:1"><h3>Targets <span class="mut" style="font-weight:500">('+v.targets.length+')</span></h3><p class="mut small">The staff logs each target in mobile ESS My Task, daily, weekly, monthly or yearly</p></div>'+B('Paste from Excel','tdpaste',{sm:1})+B('Add Target','tdtadd',{p:1,sm:1,i:'plus'})+'</div>'+
   (v.targets.length?tgt:'<div class="ip-emp"><div style="font-weight:600;margin-bottom:6px">No target yet</div><div class="small" style="margin-bottom:12px">Add the first target, or paste the rows from Excel.</div>'+B('Add Target','tdtadd',{i:'plus'})+'</div>')+'</div>';
  return CSS+ph(v.id?'Edit Talent Development '+v.id:'Add Talent Development',v.id?'Update the talent development program':'Create a new talent development program',B('Back to Talent Development','tdback',{i:'back'}))+
   '<div class="idpf">'+info+targets+(M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'<div class="ip-foot">'+B('Cancel','tdback')+B(v.id?'Save Changes':'Save','tdfok',{p:1})+'</div></div>'};

 /* ---------- dialogs ---------- */
 const _m110=modalHtml;modalHtml=function(){const M=S.modal;if(!M||!/^(dvd|dvc|tdd|tdc|tdp)$/.test(M.k))return _m110();
  const box=(t,sub,b,foot,w)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(w||640)+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(t)+'</h2>'+(sub?'<p class="mut small" style="margin:4px 0 12px">'+esc(sub)+'</p>':'')+b+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf row" style="justify-content:flex-end;gap:8px">'+foot+'</div></div></div>';
  const kv=P=>'<div class="mc-kv">'+P.map(([a,b])=>'<span>'+esc(a)+'</span><span>'+b+'</span>').join('')+'</div>';
  if(M.k==='dvd'){const x=M.x,T=x.idp_targets||[];
   const tgt=T.map((t,i)=>{const A=t.idp_actuals||[],got=A.reduce((s,a)=>s+(+a.actual_value||0),0),who=[yes(t.allow_mentor)&&'Mentor',yes(t.allow_mentee)&&'Mentee',yes(t.allow_pic)&&'PIC'].filter(Boolean).join(', ')||'-';
    return '<div class="card" style="padding:12px;margin-top:10px"><b>'+(i+1)+'. '+esc(t.target||'-')+'</b><div class="mut small" style="margin:2px 0 8px">'+esc((t.nama_kompetensi||'-')+' · '+(t.group_kompetensi||'-')+'  |  '+(t.nama_development||'-')+'  |  '+(t.periode||'-'))+'</div>'+
     kv([['Progress',esc(got+' / '+(t.quantity??'-')+' '+(t.uom||''))],['Due Date',dmy(t.due_date)],['PIC',esc((t.nama_pic||'-')+(t.jabatan_pic?' · '+t.jabatan_pic:''))],['Actual Input By',esc(who)]].concat(t.keterangan_target?[['Notes',esc(t.keterangan_target)]]:[]))+
     '<div style="margin-top:8px"><b class="small">Actuals ('+A.length+')</b>'+(A.length?A.map(a=>'<div style="border-left:3px solid var(--line,#ddd);padding:4px 10px;margin-top:6px"><div><b>'+dmy(a.actual_date)+'</b> · Value '+esc(String(a.actual_value??'-'))+' <span class="mut small">by '+esc(a.created_by_name||'-')+'</span></div>'+
       (a.keterangan_actual?'<div class="small">'+esc(a.keterangan_actual)+'</div>':'')+fileBtns((a.file_actual||[]).length,'dvfile',x.id,a.id)+
       (a.idp_actual_reviews||[]).map(r=>'<div class="mut small">↳ '+esc((r.review||'-')+' — '+(r.people_comment||'-')+'  ('+(r.creator_name||'-')+', '+(r.created_at||'-')+')')+'</div>').join('')+'</div>').join(''):'<div class="mut small">No actual yet. Actuals are filled in from mobile ESS.</div>')+'</div></div>'}).join('');
   return box('IDP '+(x.id||''),'',kv([['Mentee',esc((x.nama_staff||'-')+(x.jabatan_staff?' · '+x.jabatan_staff:''))],['Mentor',esc((x.nama_leader||'-')+(x.jabatan_leader?' · '+x.jabatan_leader:''))],['IDP Type',esc(x.tipe_idp||'-')],['Period',dmy(x.tgl_mulai)+' – '+dmy(x.tgl_selesai)],['Created By',esc(x.created_by_name||'-')],['File',x.file_idp?B('Open','dvfile',{sm:1,i:'clip',id:x.id}):'-'],['Notes',esc(x.keterangan_idp||'-')]])+
    '<h3 style="font-size:14px;margin:14px 0 0">Development Targets ('+T.length+')</h3>'+(T.length?tgt:'<div class="mut small" style="margin-top:6px">No target</div>'),B('Close','mclose'),820)}
  if(M.k==='tdd'){const x=M.x,T=x.talent_development_targets||[];
   const tgt=T.map((t,i)=>{const A=t.talent_development_actuals||[];
    return '<div class="card" style="padding:12px;margin-top:10px"><b>'+(i+1)+'. '+esc(t.target||'-')+'</b><div class="mut small" style="margin:2px 0 8px">'+esc(cap(t.periode)+'  |  due '+dmy(t.due_date))+'</div>'+(t.deskripsi?'<div class="small" style="margin-bottom:6px">'+esc(t.deskripsi)+'</div>':'')+
     '<div><b class="small">Progress ('+A.length+')</b>'+(A.length?A.map(a=>'<div style="border-left:3px solid var(--line,#ddd);padding:4px 10px;margin-top:6px"><div><b>'+dmy(a.actual_date)+'</b> <span class="mut small">by '+esc(a.created_by_name||'-')+'</span></div>'+
       (a.deskripsi?'<div class="small">'+esc(a.deskripsi)+'</div>':'')+fileBtns(+a.files_count||0,'tdfile',x.id,a.id)+
       (a.talent_development_actual_reviews||[]).map(r=>'<div class="mut small">↳ '+esc((r.review&&r.review!=='Empty'?r.review+' — ':'')+(r.people_comment||'-')+'  ('+(r.creator_name||'-')+', '+dmy(r.created_at)+')')+'</div>').join('')+'</div>').join(''):'<div class="mut small">No progress yet. The staff logs it in mobile ESS.</div>')+'</div></div>'}).join('');
   return box('Talent Development '+(x.id||''),'',kv([['Staff',esc((x.nama_staff||x.nik_staff||'-')+(x.jabatan_staff?' · '+x.jabatan_staff:''))],['Leader',esc((x.nama_leader||x.nik_leader||'-')+(x.jabatan_leader?' · '+x.jabatan_leader:''))],['Description',esc(x.deskripsi||'-')],['Created',esc(dmy(x.created_at)+(x.created_by_name?' · '+x.created_by_name:''))]].concat(x.cancel?[['Canceled',esc(dmy(x.canceled_at)+(x.canceled_by_name?' · '+x.canceled_by_name:'')+' · '+(x.canceled_reason||''))]]:[]))+
    '<h3 style="font-size:14px;margin:14px 0 0">Targets ('+T.length+')</h3>'+(T.length?tgt:'<div class="mut small" style="margin-top:6px">No target</div>'),B('Close','mclose'),820)}
  if(M.k==='tdc')return box('Cancel Talent Development '+M.id,'A canceled talent development disappears from mobile ESS and cannot be edited or restored','<label class="lbl"><span>Cancel Reason *</span><textarea rows="3" data-recinp="dvcr" maxlength="1000">'+esc(M.reason||'')+'</textarea></label>',B('Close','mclose')+B('Cancel Talent Development','tdcok',{d:1}),520);
  if(M.k==='tdp')return box('Paste targets from Excel','Copy the rows in Excel (columns Target, Period, Due Date, Description) and paste them here. Period: daily, weekly, monthly or yearly. Due Date: yyyy-mm-dd or dd/mm/yyyy.','<textarea rows="8" data-recinp="tdpt" style="width:100%;font-family:ui-monospace,monospace;font-size:12.5px" placeholder="Laporan harian&#9;daily&#9;31/12/2026&#9;Isi logbook">'+esc(M.text||'')+'</textarea>',B('Close','mclose')+B('Add targets','tdpok',{p:1}),640);
  if(M.k==='dvc')return box('Cancel IDP '+M.id,'Canceled IDP cannot be edited or restored','<label class="lbl"><span>Cancel Reason *</span><textarea rows="3" data-recinp="dvcr" maxlength="500">'+esc(M.reason||'')+'</textarea></label>',B('Close','mclose')+B('Cancel IDP','dvcok',{d:1}),520);
  return _m110()};


 /* ---------- Add / Edit IDP page (a page, not a dialog: the user, 10-12-2026) ---------- */
 const CSS='<style>.idpf{max-width:1180px}.idpf .ip-sec{background:var(--card,#fff);border:1px solid var(--line,#e6e8f0);border-radius:14px;padding:18px 20px;margin-bottom:14px}'+
  '.idpf .ip-sh{display:flex;align-items:center;gap:10px;margin-bottom:14px}.idpf .ip-sh h3{font-size:15px;font-weight:700;margin:0}.idpf .ip-sh p{margin:0}.idpf .ip-num{width:26px;height:26px;border-radius:50%;background:var(--acc,#5b4cf0);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none}'+
  '.idpf .ip-g{display:grid;gap:12px 16px}.idpf .ip-g3{grid-template-columns:repeat(3,minmax(0,1fr))}.idpf .ip-g4{grid-template-columns:repeat(4,minmax(0,1fr))}.idpf .ip-s2{grid-column:span 2}.idpf .ip-sa{grid-column:1/-1}'+
  '.idpf .ip-f{display:flex;flex-direction:column;gap:5px;min-width:0}.idpf .ip-f>span{text-transform:none;letter-spacing:0;font-size:12px;font-weight:600;color:var(--mut,#667)}.idpf .ip-f input,.idpf .ip-f select,.idpf .ip-f textarea{width:100%}.idpf .ip-f .ip-e{font-size:11.5px;color:var(--danger,#c0392b);font-weight:500}.idpf .ip-f.ip-bad input,.idpf .ip-f.ip-bad select,.idpf .ip-f.ip-bad .ip-pp{border-color:var(--danger,#c0392b)}'+
  '.idpf .ip-pp{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:6px 10px;border:1px solid var(--line,#d9dce6);border-radius:10px;background:var(--card,#fff);text-align:left;cursor:pointer;font:inherit;color:inherit}.idpf .ip-pp:hover{border-color:var(--acc,#5b4cf0)}.idpf .ip-pp.ip-empty{border-style:dashed;color:var(--mut,#778)}.idpf .ip-pp[disabled]{cursor:not-allowed;opacity:.65}'+
  '.idpf .ip-av{width:30px;height:30px;border-radius:50%;background:#ece9ff;color:#4a3bd6;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}.idpf .ip-pp b{display:block;font-size:13px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.idpf .ip-pp small{color:var(--mut,#778);font-size:11.5px}'+
  '.idpf .ip-tc{border:1px solid var(--line,#e6e8f0);border-left:4px solid var(--acc,#5b4cf0);border-radius:12px;padding:14px 16px;margin-top:12px;background:var(--bg2,#fafbff)}.idpf .ip-tc.ip-lock{border-left-color:#c99a2e}.idpf input[disabled],.idpf select[disabled]{background:#f3f4f8;color:#7a7f8e;cursor:not-allowed}.idpf .ip-tg{line-height:1.2}'+
  '.idpf .ip-th{display:flex;align-items:center;gap:10px;margin-bottom:12px}.idpf .ip-th .ip-tt{flex:1;min-width:0}.idpf .ip-th .ip-tt b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.idpf .ip-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:3px}'+
  '.idpf .ip-tg{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;border:1px solid var(--line,#d9dce6);font-size:12.5px;cursor:pointer;user-select:none;background:var(--card,#fff)}.idpf .ip-tg input{margin:0}.idpf .ip-tg.ip-on{background:#ece9ff;border-color:#b9b0ff;color:#3b2fb8;font-weight:600}'+
  '.idpf .ip-warn{font-size:11.5px;padding:3px 9px;border-radius:999px;background:#fff4dc;color:#8a5a00;font-weight:600;white-space:nowrap}.idpf .ip-emp{border:1.5px dashed var(--line,#d3d6e2);border-radius:12px;padding:26px;text-align:center;color:var(--mut,#778)}'+
  '.idpf .ip-foot{position:sticky;bottom:0;display:flex;gap:10px;align-items:center;justify-content:flex-end;padding:12px 0;background:linear-gradient(transparent,var(--bg,#f4f5fb) 35%)}'+
  '@media(max-width:820px){.idpf .ip-g3,.idpf .ip-g4{grid-template-columns:1fr}.idpf .ip-s2{grid-column:auto}}</style>';
 window.devFormCss=CSS;   /* the page form of IDP and Talent Development, also used by PDR (112) */
 const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
 const days=(a,b)=>{if(!a||!b||b<a)return '';const d=Math.round((new Date(b)-new Date(a))/864e5)+1;return d+' days'+(d>=60?' (± '+Math.round(d/30.4)+' months)':'')};
 const formView=()=>{const M=FM(),v=M.v,fe=reCheck(M,check);
  const fld=(k,l,inner,cls)=>'<label class="ip-f'+(fe[k]?' ip-bad':'')+(cls?' ip-'+cls:'')+'"><span>'+l+'</span>'+inner+(fe[k]?'<span class="ip-e">'+esc(fe[k])+'</span>':'')+'</label>';
  const person=(act,id,nik,nama,ph0,dis)=>'<button type="button" class="ip-pp'+(nik?'':' ip-empty')+'" data-act="'+act+'" data-id="'+id+'"'+(dis?' disabled':'')+'>'+(nik?'<span class="ip-av">'+esc(ini(nama))+'</span><span style="min-width:0"><b>'+esc(nama||nik)+'</b><small>'+esc(nik)+'</small></span>':'<span class="ip-av" style="background:#f1f2f6;color:#99a">+</span>'+esc(ph0))+'</button>';
  const info='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">1</span><div><h3>IDP Information</h3><p class="mut small">Who is developed, by whom, and for how long</p></div></div><div class="ip-g ip-g3">'+
   fld('nik_staff','Mentee (Staff) *',person('dvpick','staff',v.nik_staff,v.nama_staff,'Choose the mentee'))+
   fld('nik_leader','Mentor (Leader) *',person('dvpick','leader',v.nik_leader,v.nama_leader,'Choose the mentor'))+
   fld('tipe_idp','IDP Type *','<select data-chg="dvfs" data-k="tipe_idp">'+TYPES.map(t=>'<option'+(v.tipe_idp===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>')+
   fld('tgl_mulai','Start Date *','<input type="date" data-chg="dvfs" data-k="tgl_mulai" value="'+esc(v.tgl_mulai||'')+'">')+
   fld('tgl_selesai','End Date *','<input type="date" data-chg="dvfs" data-k="tgl_selesai" value="'+esc(v.tgl_selesai||'')+'"'+(v.tgl_mulai?' min="'+esc(v.tgl_mulai)+'"':'')+'>')+
   '<div class="ip-f"><span>Duration</span><div class="ip-pp ip-empty" style="cursor:default">'+(days(v.tgl_mulai,v.tgl_selesai)||'Pick the start and end date')+'</div></div>'+
   fld('keterangan_idp','Notes','<textarea rows="2" data-recinp="dvfv" data-k="keterangan_idp" placeholder="Background or goal of this IDP">'+esc(v.keterangan_idp||'')+'</textarea>','sa')+'</div></div>';
  const tgt=v.targets.map((t,i)=>{const p='t'+i+'.',dis=t.lock?' disabled':'',
    ti=(k,l,type,attr,cls)=>fld(p+k,l,'<input type="'+(type||'text')+'" data-recinp="dvtv" data-i="'+i+'" data-k="'+k+'" value="'+esc(t[k]??'')+'"'+dis+(attr||'')+'>',cls),
    tog=(k,l)=>'<label class="ip-tg'+(t[k]?' ip-on':'')+'"><input type="checkbox" data-chg="dvtb" data-i="'+i+'" data-k="'+k+'"'+(t[k]?' checked':'')+dis+'>'+esc(l)+'</label>',
    dev=(M.D.find(d=>d.kode_development===t.kode_development)||{}).nama_development;
   return '<div class="ip-tc'+(t.lock?' ip-lock':'')+'"><div class="ip-th"><span class="ip-num">'+(i+1)+'</span><div class="ip-tt"><b>'+esc(t.target||'New target')+'</b><div class="ip-chips">'+(t.nama_kompetensi?btChip(t.nama_kompetensi,'c-ok'):'')+(dev?btChip(dev,''):'')+(t.periode?btChip(t.periode,''):'')+'</div></div>'+
    (t.lock?'<span class="ip-warn" title="This target already has actual data from mobile ESS">Has actual data · only PIC can be changed</span>':'')+B('Remove','dvtdel',{sm:1,d:1,id:i,dis:t.lock})+'</div><div class="ip-g ip-g4">'+
    fld(p+'kode_kompetensi','Competency *',person('dvkomp',i,t.kode_kompetensi,t.nama_kompetensi,'Choose a competency',t.lock).replace(/<span class="ip-av">[^<]*<\/span>/,'<span class="ip-av">'+esc(String(t.kode_kompetensi||'').slice(0,3))+'</span>'))+
    fld(p+'kode_development','Development Type *','<select data-chg="dvts" data-i="'+i+'" data-k="kode_development"'+dis+'><option value="">Select...</option>'+M.D.map(d=>'<option value="'+esc(d.kode_development)+'"'+(t.kode_development===d.kode_development?' selected':'')+'>'+esc(d.nama_development)+'</option>').join('')+'</select>')+
    fld(p+'periode','Period *','<select data-chg="dvts" data-i="'+i+'" data-k="periode"'+dis+'>'+PERIODS.map(o=>'<option value="'+o+'"'+(t.periode===o?' selected':'')+'>'+o[0].toUpperCase()+o.slice(1)+'</option>').join('')+'</select>')+
    ti('due_date','Due Date *','date',(v.tgl_mulai?' min="'+esc(v.tgl_mulai)+'"':'')+(v.tgl_selesai?' max="'+esc(v.tgl_selesai)+'"':''))+
    ti('target','Target *','text',' placeholder="What must be achieved"','s2')+ti('quantity','Quantity *','number',' min="0" step="any"')+ti('uom','UOM *','text',' placeholder="e.g. times"')+
    fld(p+'nik_pic','PIC *',person('dvpic',i,t.nik_pic,t.nama_pic,'Choose the PIC'),'s2')+ti('keterangan_target','Target Notes','text','','s2')+
    '<div class="ip-f ip-sa"><span>Actual input by (who fills in the progress in mobile ESS)</span><div class="ip-chips">'+tog('allow_mentor','Mentor')+tog('allow_mentee','Mentee')+tog('allow_pic','PIC')+'</div>'+(fe[p+'allow']?'<span class="ip-e">'+esc(fe[p+'allow'])+'</span>':'')+'</div></div></div>'}).join('');
  const targets='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">2</span><div style="flex:1"><h3>Development Targets <span class="mut" style="font-weight:500">('+v.targets.length+')</span></h3><p class="mut small">Each target is followed up in mobile ESS My Task</p></div>'+B('Add Target','dvtadd',{p:1,sm:1,i:'plus'})+'</div>'+
   (v.targets.length?tgt:'<div class="ip-emp"><div style="font-weight:600;margin-bottom:6px">No target yet</div><div class="small" style="margin-bottom:12px">Add the first development target for this IDP.</div>'+B('Add Target','dvtadd',{i:'plus'})+'</div>')+'</div>';
  return CSS+ph(v.id?'Edit IDP '+v.id:'Add IDP',v.id?'Update individual development plan':'Create new individual development plan',B('Back to IDP','dvback',{i:'back'}))+
   '<div class="idpf">'+info+targets+(M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'<div class="ip-foot">'+B('Cancel','dvback')+B(v.id?'Save Changes':'Save IDP','dvfok',{p:1})+'</div></div>'};
 const V={[IDP]:()=>xp(IDP).form&&canMenu(IDP)?formView():idpView(),[TD]:()=>xp(TD).form&&canMenu(TD)?tdFormView():tdView()};
 const _page110=page;page=function(){const r=S.v;if(V[r]&&SRV.ready&&S.auth&&canMenu(r))return V[r]();return _page110.apply(this,arguments)};
 const _go110=go;go=function(r){if(V[r]){const P=xp(r);delete P.res;P.err='';P.busy=0;P.form=null}return _go110.apply(this,arguments)}}

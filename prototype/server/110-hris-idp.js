/* ===== Development · IDP and Talent Development as in the old HRIS app (the user, 10-12-2026) =====
   Both work on the talent_development database, in HRIS and in mobile ESS (the progress, reviews and photos of My Task): no longer the
   module records of HRIS. Old app: lib/modules/development/{idp,talent_development}. API (old routes of hris-backend through
   /hris-api/development/, DevelopmentController): GET idp?page&limit&text&type, GET idp/{id}, POST idp, PUT idp/{id}, PUT cancel_idp/{id}
   {cancel_reason}, PUT upload_file_idp/{id} {file_idp_base64}, GET kompetensi_mentoring, GET developmentType, GET searchEmployee?text,
   GET talent_development?page&limit&text (a summary of the IDPs, read only).
   Rights: /idp view + Add / Edit / Delete (Cancel IDP) / Upload (Upload File); /talent_development view. Texts are those of the old screens. */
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
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">'+search(IDP,'Search mentee, mentor or tipe IDP...')+
   '<select data-chg="dvtype" aria-label="Filter tipe IDP"><option value="">All Types</option>'+TYPES.map(t=>'<option'+(P.type===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+
   '<span style="flex:1"></span>'+B('Refresh','dvref',{i:'refresh',id:IDP})+(xBtn(IDP,'Add')?' '+B('Add','dvadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return head+errBox(P)+bar+'<div class="card" style="padding:18px">Loading…</div>';
  const rows=(P.res.data||[]).map((x,i)=>'<tr><td><b>'+esc(x.id)+'</b></td><td>'+esc(x.nama_staff||x.nik_staff)+'<div class="mut small">'+esc(x.nik_staff||'')+'</div></td><td>'+esc(x.jabatan_staff||'-')+'</td><td>'+esc(x.nama_leader||x.nik_leader)+'</td><td>'+esc(x.tipe_idp||'-')+'</td><td>'+dmy(x.tgl_mulai)+'</td><td>'+dmy(x.tgl_selesai)+'</td><td class="r">'+(x.idp_targets||[]).length+'</td><td>'+(x.file_idp?btChip('Uploaded','c-ok'):'-')+'</td>'+
   '<td style="white-space:nowrap">'+B('Detail','dvdet',{sm:1,id:i})+(xBtn(IDP,'Edit')?' '+B('Edit','dvedit',{sm:1,id:i}):'')+(xBtn(IDP,'Upload')?' '+B('Upload File','dvup',{sm:1,id:x.id}):'')+(xBtn(IDP,'Delete')?' '+B('Cancel IDP','dvcan',{sm:1,d:1,id:x.id}):'')+'</td></tr>');
  return head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'"><div class="row" style="justify-content:space-between;padding:10px 12px"><b>Data IDP</b><span class="mut small">'+(+P.res.total_data||0)+' data</span></div>'+
   tbl(['IDP No','Mentee','Jabatan Mentee','Mentor','Tipe IDP','Start','End',['Targets',1],'File',''],rows,P.q||P.type?'No IDP matches the search.':'No IDP yet.')+'</section>'+pager(IDP,+P.pg||1,P.res.total_pages)};
 const rowOf=i=>((xp(IDP).res||{}).data||[])[+i];
 /* Detail (dialog_detail_idp.dart): the targets with progress, actuals from mobile ESS and their reviews */
 ACT.dvdet=async i=>{const x=rowOf(i);if(!x)return;try{const j=await devApi('GET','idp/'+enc(x.id));openModal({k:'dvd',x:j.data||x})}catch(e){toast(e.message,'err')}};
 /* Upload File: pdf / image / xls(x), at most 2 MB, as the old screen */
 ACT.dvup=id=>{const inp=document.createElement('input');inp.type='file';inp.accept='.pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp,.xls,.xlsx';
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;if(f.size>2*1024*1024){toast('File size exceeds the 2MB limit!','err');return}
   srvWork('Uploading…',async()=>{try{const b=await recFile64(f);const j=await devApi('PUT','upload_file_idp/'+enc(id),{file_idp_base64:b.content});toast(j.message||'File uploaded successfully');LOADERS[IDP]()}catch(e){toast(e.message,'err')}})};inp.click()};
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
 ACT.dvkomp=i=>{syncForm();const M=FM(),t=M.v.targets[+i];recPick({t:'Kompetensi',search:async q=>M.K.filter(k=>!q||(k.kode_kompetensi+' '+k.nama_kompetensi+' '+(k.group_kompetensi||'')).toLowerCase().includes(q.toLowerCase())).map(k=>[k.kode_kompetensi,k.nama_kompetensi+' · '+(k.group_kompetensi||'-')]),
  done:(v,l)=>{t.kode_kompetensi=v;t.nama_kompetensi=String(l).replace(/\s·.*$/,'');render()}})};
 ACT.dvtadd=()=>{syncForm();FM().v.targets.push(newTarget());render()};
 ACT.dvtdel=i=>{syncForm();const M=FM();if(M.v.targets[+i]&&!M.v.targets[+i].lock){M.v.targets.splice(+i,1);render()}};
 /* the checks of controller_idp.dart */
 const check=v=>{const E={},req=(k,v0,l)=>{if(!String(v0??'').trim())E[k]=l+' is required'};
  req('nik_staff',v.nik_staff,'Mentee');req('nik_leader',v.nik_leader,'Mentor');req('tgl_mulai',v.tgl_mulai,'Start date');
  if(!v.tgl_selesai)E.tgl_selesai='End date is required';else if(v.tgl_mulai&&v.tgl_selesai<v.tgl_mulai)E.tgl_selesai='End date must be on or after start date';
  v.targets.forEach((t,i)=>{const p='t'+i+'.';req(p+'kode_kompetensi',t.kode_kompetensi,'Kompetensi');req(p+'kode_development',t.kode_development,'Development type');req(p+'target',t.target,'Target');req(p+'uom',t.uom,'UOM');req(p+'nik_pic',t.nik_pic,'PIC');req(p+'periode',t.periode,'Periode');
   const q=parseFloat(t.quantity);if(String(t.quantity).trim()===''||isNaN(q))E[p+'quantity']='Quantity is required';else if(q<=0)E[p+'quantity']='Quantity must be greater than 0';
   if(!t.due_date)E[p+'due_date']='Due date is required';else if(v.tgl_mulai&&t.due_date<v.tgl_mulai)E[p+'due_date']='Due date must be on or after '+v.tgl_mulai;else if(v.tgl_selesai&&t.due_date>v.tgl_selesai)E[p+'due_date']='Due date must be on or before '+v.tgl_selesai});
  return E};
 ACT.dvfok=()=>{syncForm();const M=FM(),v=M.v;M.fe=check(v);M.err=Object.keys(M.fe).length?'Check the fields marked in red.':'';if(M.err){render();return}
  const body={nik_leader:v.nik_leader,nik_staff:v.nik_staff,tipe_idp:v.tipe_idp,tgl_mulai:v.tgl_mulai,tgl_selesai:v.tgl_selesai,keterangan_idp:v.keterangan_idp||'',
   idp_targets:v.targets.map(t=>({id:t.id||'',kode_kompetensi:t.kode_kompetensi,target:t.target,quantity:+t.quantity,uom:t.uom,due_date:t.due_date,kode_development:t.kode_development,nik_pic:t.nik_pic,keterangan_target:t.keterangan_target||'',periode:t.periode,allow_mentor:!!t.allow_mentor,allow_mentee:!!t.allow_mentee,allow_pic:!!t.allow_pic}))};
  srvWork('Saving…',async()=>{try{const j=v.id?await devApi('PUT','idp/'+enc(v.id),body):await devApi('POST','idp',body);toast(j.message||'Data saved successfully');xp(IDP).form=null;LOADERS[IDP]()}catch(e){M.err=e.message;render()}})};

 /* ---------- Talent Development (screen_talent_development.dart): a summary of the IDPs ---------- */
 LOADERS[TD]=()=>{const P=xp(TD);return load(TD,'talent_development?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):''))};
 const tdView=()=>{const P=xp(TD);if(!P.res&&!P.busy)LOADERS[TD]();
  const css='<style>.tdv .td-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}.tdv .td-kt{background:var(--card,#fff);border:1px solid var(--line,#e6e8f0);border-radius:14px;padding:14px 16px}.tdv .td-kt b{display:block;font-size:22px;margin-top:4px}'+
   '.tdv .td-emp{display:flex;align-items:center;gap:10px;min-width:220px}.tdv .td-av{width:34px;height:34px;border-radius:50%;background:#ece9ff;color:#4a3bd6;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none}'+
   '.tdv .td-bar{height:8px;border-radius:99px;background:#eef0f5;overflow:hidden;min-width:110px}.tdv .td-bar i{display:block;height:100%;border-radius:99px}.tdv .td-pf{display:flex;align-items:center;gap:8px}.tdv .td-pf b{min-width:46px;text-align:right;font-size:12.5px}'+
   '.tdv .td-chips{display:flex;gap:5px;flex-wrap:wrap}@media(max-width:820px){.tdv .td-k{grid-template-columns:1fr 1fr}}</style>';
  const head=ph('Talent Development','Talent pool and development progress of each employee, built from the IDPs: talent pool = tipe IDP, performance = the average achievement of the targets (from mobile ESS)');
  const bar='<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">'+search(TD,'Search employee name or NIK...')+'<span style="flex:1"></span>'+B('Refresh','dvref',{i:'refresh',id:TD})+'</div>';
  if(!P.res)return css+head+errBox(P)+bar+'<div class="card" style="padding:18px">Loading…</div>';
  const D=P.res.data||[],act=D.filter(x=>String(x.status).toLowerCase()==='active').length,avg=D.length?Math.round(D.reduce((s,x)=>s+(+x.performance||0),0)/D.length*10)/10:0;
  const col=v=>v>=80?'#1f9d63':v>=50?'#5b4cf0':v>=25?'#d08a12':'#d0483e',ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const kpi='<div class="td-k"><div class="td-kt"><span class="mut small">Employees on this page</span><b>'+D.length+'</b></div><div class="td-kt"><span class="mut small">Active</span><b style="color:#1f9d63">'+act+'</b></div><div class="td-kt"><span class="mut small">Expired</span><b style="color:#d0483e">'+(D.length-act)+'</b></div><div class="td-kt"><span class="mut small">Average performance</span><b>'+avg+'%</b></div></div>';
  const rows=D.map(x=>{const pf=Math.max(0,Math.min(100,+x.performance||0));return '<tr><td><div class="td-emp"><span class="td-av">'+esc(ini(x.nama_lengkap))+'</span><div><b>'+esc(x.nama_lengkap||'-')+'</b><div class="mut small">'+esc(x.nik)+(x.posisi?' · '+esc(x.posisi):'')+'</div></div></div></td>'+
   '<td>'+(x.talent_pool?btChip(x.talent_pool,'c-ok'):'-')+'</td><td><div class="td-chips">'+(String(x.program||'').split(',').map(z=>z.trim()).filter(Boolean).map(z=>btChip(z,'')).join('')||'-')+'</div></td>'+
   '<td><div class="td-pf"><div class="td-bar" style="flex:1"><i style="width:'+pf+'%;background:'+col(pf)+'"></i></div><b>'+pf+'%</b></div></td><td class="mut small">'+esc(x.id)+'</td><td>'+btChip(x.status||'-',String(x.status).toLowerCase()==='active'?'c-ok':'c-ba')+'</td></tr>'});
  return css+'<div class="tdv">'+head+errBox(P)+kpi+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'"><div class="row" style="padding:12px 14px;justify-content:space-between"><b>Data Talent Development</b><span class="mut small">Read only · change the IDP to change this data</span></div>'+
   tbl(['Employee','Talent Pool','Program','Performance','IDP No','Status'],rows,P.q?'No employee matches the search.':'No talent development yet. Create an IDP first.')+'</section>'+pager(TD,+P.res.current_page||1,P.res.total_page)+'</div>'};

 /* ---------- dialogs ---------- */
 const _m110=modalHtml;modalHtml=function(){const M=S.modal;if(!M||!/^(dvd|dvc)$/.test(M.k))return _m110();
  const box=(t,sub,b,foot,w)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(w||640)+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(t)+'</h2>'+(sub?'<p class="mut small" style="margin:4px 0 12px">'+esc(sub)+'</p>':'')+b+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf row" style="justify-content:flex-end;gap:8px">'+foot+'</div></div></div>';
  const kv=P=>'<div class="mc-kv">'+P.map(([a,b])=>'<span>'+esc(a)+'</span><span>'+b+'</span>').join('')+'</div>';
  if(M.k==='dvd'){const x=M.x,T=x.idp_targets||[];
   const tgt=T.map((t,i)=>{const A=t.idp_actuals||[],got=A.reduce((s,a)=>s+(+a.actual_value||0),0),who=[yes(t.allow_mentor)&&'Mentor',yes(t.allow_mentee)&&'Mentee',yes(t.allow_pic)&&'PIC'].filter(Boolean).join(', ')||'-';
    return '<div class="card" style="padding:12px;margin-top:10px"><b>'+(i+1)+'. '+esc(t.target||'-')+'</b><div class="mut small" style="margin:2px 0 8px">'+esc((t.nama_kompetensi||'-')+' · '+(t.group_kompetensi||'-')+'  |  '+(t.nama_development||'-')+'  |  '+(t.periode||'-'))+'</div>'+
     kv([['Progress',esc(got+' / '+(t.quantity??'-')+' '+(t.uom||''))],['Due Date',dmy(t.due_date)],['PIC',esc((t.nama_pic||'-')+(t.jabatan_pic?' · '+t.jabatan_pic:''))],['Actual Input By',esc(who)]].concat(t.keterangan_target?[['Keterangan',esc(t.keterangan_target)]]:[]))+
     '<div style="margin-top:8px"><b class="small">Actuals ('+A.length+')</b>'+(A.length?A.map(a=>'<div style="border-left:3px solid var(--line,#ddd);padding:4px 10px;margin-top:6px"><div><b>'+dmy(a.actual_date)+'</b> · Value '+esc(String(a.actual_value??'-'))+' <span class="mut small">by '+esc(a.created_by_name||'-')+'</span></div>'+
       (a.keterangan_actual?'<div class="small">'+esc(a.keterangan_actual)+'</div>':'')+((a.file_actual||[]).length?'<div class="mut small">'+(a.file_actual||[]).length+' file(s) attached</div>':'')+
       (a.idp_actual_reviews||[]).map(r=>'<div class="mut small">↳ '+esc((r.review||'-')+' — '+(r.people_comment||'-')+'  ('+(r.creator_name||'-')+', '+(r.created_at||'-')+')')+'</div>').join('')+'</div>').join(''):'<div class="mut small">No actual yet. Actuals are filled in from mobile ESS.</div>')+'</div></div>'}).join('');
   return box('IDP '+(x.id||''),'',kv([['Mentee',esc((x.nama_staff||'-')+(x.jabatan_staff?' · '+x.jabatan_staff:''))],['Mentor',esc((x.nama_leader||'-')+(x.jabatan_leader?' · '+x.jabatan_leader:''))],['Tipe IDP',esc(x.tipe_idp||'-')],['Period',dmy(x.tgl_mulai)+' – '+dmy(x.tgl_selesai)],['Created By',esc(x.created_by_name||'-')],['File',x.file_idp?'Uploaded':'-'],['Keterangan',esc(x.keterangan_idp||'-')]])+
    '<h3 style="font-size:14px;margin:14px 0 0">Development Targets ('+T.length+')</h3>'+(T.length?tgt:'<div class="mut small" style="margin-top:6px">No target</div>'),B('Close','mclose'),820)}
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
 const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
 const days=(a,b)=>{if(!a||!b||b<a)return '';const d=Math.round((new Date(b)-new Date(a))/864e5)+1;return d+' days'+(d>=60?' (± '+Math.round(d/30.4)+' months)':'')};
 const formView=()=>{const M=FM(),v=M.v,fe=M.fe||{};
  const fld=(k,l,inner,cls)=>'<label class="ip-f'+(fe[k]?' ip-bad':'')+(cls?' ip-'+cls:'')+'"><span>'+l+'</span>'+inner+(fe[k]?'<span class="ip-e">'+esc(fe[k])+'</span>':'')+'</label>';
  const person=(act,id,nik,nama,ph0,dis)=>'<button type="button" class="ip-pp'+(nik?'':' ip-empty')+'" data-act="'+act+'" data-id="'+id+'"'+(dis?' disabled':'')+'>'+(nik?'<span class="ip-av">'+esc(ini(nama))+'</span><span style="min-width:0"><b>'+esc(nama||nik)+'</b><small>'+esc(nik)+'</small></span>':'<span class="ip-av" style="background:#f1f2f6;color:#99a">+</span>'+esc(ph0))+'</button>';
  const info='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">1</span><div><h3>IDP Information</h3><p class="mut small">Who is developed, by whom, and for how long</p></div></div><div class="ip-g ip-g3">'+
   fld('nik_staff','Mentee (Staff) *',person('dvpick','staff',v.nik_staff,v.nama_staff,'Choose the mentee'))+
   fld('nik_leader','Mentor (Leader) *',person('dvpick','leader',v.nik_leader,v.nama_leader,'Choose the mentor'))+
   fld('tipe_idp','Tipe IDP *','<select data-chg="dvfs" data-k="tipe_idp">'+TYPES.map(t=>'<option'+(v.tipe_idp===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>')+
   fld('tgl_mulai','Start Date *','<input type="date" data-chg="dvfs" data-k="tgl_mulai" value="'+esc(v.tgl_mulai||'')+'">')+
   fld('tgl_selesai','End Date *','<input type="date" data-chg="dvfs" data-k="tgl_selesai" value="'+esc(v.tgl_selesai||'')+'"'+(v.tgl_mulai?' min="'+esc(v.tgl_mulai)+'"':'')+'>')+
   '<div class="ip-f"><span>Duration</span><div class="ip-pp ip-empty" style="cursor:default">'+(days(v.tgl_mulai,v.tgl_selesai)||'Pick the start and end date')+'</div></div>'+
   fld('keterangan_idp','Keterangan','<textarea rows="2" data-recinp="dvfv" data-k="keterangan_idp" placeholder="Background or goal of this IDP">'+esc(v.keterangan_idp||'')+'</textarea>','sa')+'</div></div>';
  const tgt=v.targets.map((t,i)=>{const p='t'+i+'.',dis=t.lock?' disabled':'',
    ti=(k,l,type,attr,cls)=>fld(p+k,l,'<input type="'+(type||'text')+'" data-recinp="dvtv" data-i="'+i+'" data-k="'+k+'" value="'+esc(t[k]??'')+'"'+dis+(attr||'')+'>',cls),
    tog=(k,l)=>'<label class="ip-tg'+(t[k]?' ip-on':'')+'"><input type="checkbox" data-chg="dvtb" data-i="'+i+'" data-k="'+k+'"'+(t[k]?' checked':'')+dis+'>'+esc(l)+'</label>',
    dev=(M.D.find(d=>d.kode_development===t.kode_development)||{}).nama_development;
   return '<div class="ip-tc'+(t.lock?' ip-lock':'')+'"><div class="ip-th"><span class="ip-num">'+(i+1)+'</span><div class="ip-tt"><b>'+esc(t.target||'New target')+'</b><div class="ip-chips">'+(t.nama_kompetensi?btChip(t.nama_kompetensi,'c-ok'):'')+(dev?btChip(dev,''):'')+(t.periode?btChip(t.periode,''):'')+'</div></div>'+
    (t.lock?'<span class="ip-warn" title="This target already has actual data from mobile ESS">Has actual data · only PIC can be changed</span>':'')+B('Remove','dvtdel',{sm:1,d:1,id:i,dis:t.lock})+'</div><div class="ip-g ip-g4">'+
    fld(p+'kode_kompetensi','Kompetensi *',person('dvkomp',i,t.kode_kompetensi,t.nama_kompetensi,'Choose kompetensi',t.lock).replace(/<span class="ip-av">[^<]*<\/span>/,'<span class="ip-av">'+esc(String(t.kode_kompetensi||'').slice(0,3))+'</span>'))+
    fld(p+'kode_development','Development Type *','<select data-chg="dvts" data-i="'+i+'" data-k="kode_development"'+dis+'><option value="">Select...</option>'+M.D.map(d=>'<option value="'+esc(d.kode_development)+'"'+(t.kode_development===d.kode_development?' selected':'')+'>'+esc(d.nama_development)+'</option>').join('')+'</select>')+
    fld(p+'periode','Periode *','<select data-chg="dvts" data-i="'+i+'" data-k="periode"'+dis+'>'+PERIODS.map(o=>'<option value="'+o+'"'+(t.periode===o?' selected':'')+'>'+o[0].toUpperCase()+o.slice(1)+'</option>').join('')+'</select>')+
    ti('due_date','Due Date *','date',(v.tgl_mulai?' min="'+esc(v.tgl_mulai)+'"':'')+(v.tgl_selesai?' max="'+esc(v.tgl_selesai)+'"':''))+
    ti('target','Target *','text',' placeholder="What must be achieved"','s2')+ti('quantity','Quantity *','number',' min="0" step="any"')+ti('uom','UOM *','text',' placeholder="e.ip-g. kali"')+
    fld(p+'nik_pic','PIC *',person('dvpic',i,t.nik_pic,t.nama_pic,'Choose the PIC'),'s2')+ti('keterangan_target','Keterangan Target','text','','s2')+
    '<div class="ip-f ip-sa"><span>Actual input by (who fills in the progress in mobile ESS)</span><div class="ip-chips">'+tog('allow_mentor','Mentor')+tog('allow_mentee','Mentee')+tog('allow_pic','PIC')+'</div></div></div></div>'}).join('');
  const targets='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">2</span><div style="flex:1"><h3>Development Targets <span class="mut" style="font-weight:500">('+v.targets.length+')</span></h3><p class="mut small">Each target is followed up in mobile ESS My Task</p></div>'+B('Add Target','dvtadd',{p:1,sm:1,i:'plus'})+'</div>'+
   (v.targets.length?tgt:'<div class="ip-emp"><div style="font-weight:600;margin-bottom:6px">No target yet</div><div class="small" style="margin-bottom:12px">Add the first development target for this IDP.</div>'+B('Add Target','dvtadd',{i:'plus'})+'</div>')+'</div>';
  return CSS+ph(v.id?'Edit IDP '+v.id:'Add IDP',v.id?'Update individual development plan':'Create new individual development plan',B('Back to IDP','dvback',{i:'back'}))+
   '<div class="idpf">'+info+targets+(M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'<div class="ip-foot">'+B('Cancel','dvback')+B(v.id?'Save Changes':'Save IDP','dvfok',{p:1})+'</div></div>'};
 const V={[IDP]:()=>xp(IDP).form&&canMenu(IDP)?formView():idpView(),[TD]:tdView};
 const _page110=page;page=function(){const r=S.v;if(V[r]&&SRV.ready&&S.auth&&canMenu(r))return V[r]();return _page110.apply(this,arguments)};
 const _go110=go;go=function(r){if(V[r]){const P=xp(r);delete P.res;P.err='';P.busy=0;P.form=null}return _go110.apply(this,arguments)}}

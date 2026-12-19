/* ===== Mass Termination as its own transaction (A5-36..A5-38, the user 19-12-2026) =====
   One number for more than one employee, with its own New / Edit / Delete / Approve / Unapprove / Post / Unpost and Upload.
   Every employee gets the fields of Regular Termination (A5-37: Proportional Payroll, Severance Paid Via, Eligible for Rehire,
   External Reason) and the same checks on the server (hris-api mass-terminations); one refusal saves nothing. The Last Working
   Date takes the Effective Date until it is changed by hand (A5-38). The rows of the employees show in Regular Termination
   numbered "<number>-001", and are changed only here. */
{
 const MT='/mass_termination',RT='/employee_termination',P=()=>xp(MT);
 const can=b=>{const M=SRV.me&&SRV.me.menus;if(M===null)return true;const m=(M||{})[MT]||(M||{})[RT]||[];return m.includes(b)};
 const st=s=>'<span class="chip '+({Open:'c-pr',Approved:'c-ok',Posted:'c-ok',Canceled:'c-ba'}[s]||'')+'">'+esc(s==='Open'?'In Progress':s)+'</span>';
 const rsn=c=>c?esc(c+' - '+(nmOf('/__terminasi',c)||'')):'—';
 const YN=['Yes','No'],VIA=['Payroll','Severance Process'];
 const HD=['Mass Termination No','Employee ID (*)','Applied Date (dd-mm-yyyy) (*)','Internal Reason (Code) (*)','External Reason (Code)','Effective Date (dd-mm-yyyy) (*)',
  'Last Working Date (dd-mm-yyyy)','Proportional Payroll (Yes/No)','Calculate Severance (Yes/No)','Severance Paid Via (Payroll/Severance Process)','Eligible for Rehire (Yes/No)','Description'];
 const again=()=>{P().st='';render()};
 const blank=()=>({number:'',d:{tanggal_pengajuan:TODAY,kode_terminasi:'',alasan_eksternal:'',tanggal_efektif:'',tanggal_kerja_terakhir:'',proporsional_payroll:'Yes',hitung_pesangon:'Yes',bayar_pesangon:'',rehire:'No',deskripsi:''},
  lwdAuto:true,emps:[],org:'',loc:'',q:'',pg:1,err:''});

 /* ---------- list (one page from the server) ---------- */
 const list=r=>{const p=P();p.pg=p.pg||1;if(!xLoad(r,async q=>{q.res=await sapi('GET','mass-terminations?limit=25&page='+q.pg+(q.q?'&search='+encodeURIComponent(q.q):'')+(q.f?'&status='+q.f:''))}))return xWait(r,'Mass Termination','');
  const R=(p.res&&p.res.rows)||[],tot=(p.res&&p.res.total)||0,pages=Math.max(1,Math.ceil(tot/25));
  return ph('Mass Termination','One number for more than one employee. Approve and Post are for the whole Mass Termination; every employee is checked as in Regular Termination.',
   (can('Add')?B('New','mtnew',{p:1,i:'plus'}):'')+B('Template','mttpl',{i:'dl'})+(can('Upload')||can('Add')?B('Upload','mtup',{i:'up'}):'')+B('Reload','mtre',{}))+
   '<input type="file" id="mtfile" accept=".xlsx" hidden>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('srch',16)+'<input data-chg="mtq" placeholder="Number or description" value="'+esc(p.q||'')+'" aria-label="Search"></div>'+
   '<select data-chg="mtf" aria-label="Status" style="width:auto">'+[['','Status: All'],['Open','In Progress'],['Approved','Approved'],['Posted','Posted'],['Canceled','Canceled']].map(o=>'<option value="'+o[0]+'"'+((p.f||'')===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select><span class="mut small">'+tot+' Mass Termination(s)</span></div>'+
   '<div class="tw"><table><thead><tr><th style="width:1%"></th><th>Number</th><th>Applied Date</th><th>Effective Date</th><th>Internal Reason</th><th>Description</th><th class="r">Employees</th><th>Status</th><th>Created by</th></tr></thead><tbody>'+
   (R.length?R.map(x=>'<tr><td><button class="btn sm" data-act="mtopen" data-id="'+x.id+'" title="View" aria-label="View '+esc(x.number||'')+'">'+ic('eye',16)+'</button></td><td><b>'+esc(x.number||'')+'</b></td><td>'+esc(dfmt(x.transaction_date))+'</td><td>'+esc(dfmt(x.effective_date))+'</td><td>'+rsn(x.reason_code)+'</td><td>'+esc(x.description||'')+'</td><td class="r">'+x.employees+'</td><td>'+st(x.status)+'</td><td class="small">'+esc(x.created_by_name||'')+'</td></tr>').join('')
    :'<tr><td colspan="9" class="empty">No Mass Termination yet.</td></tr>')+'</tbody></table></div>'+
   (pages>1?'<div class="row jb" style="padding:10px 14px"><span class="mut small">Page '+p.pg+' of '+pages+'</span><div class="row" style="gap:6px"><button class="btn sm" data-act="mtpg" data-id="-1"'+(p.pg<=1?' disabled':'')+' aria-label="Previous page">'+ic('left',16)+'</button><button class="btn sm" data-act="mtpg" data-id="1"'+(p.pg>=pages?' disabled':'')+' aria-label="Next page">'+ic('right',16)+'</button></div></div>':'')+'</section>'};

 /* ---------- the form ---------- */
 const sel=(k,lab,opts,req,blankL)=>'<label class="lbl"><span>'+lab+(req?' *':'')+'</span><select data-mtf="'+k+'">'+(blankL?'<option value="">'+esc(blankL)+'</option>':'')+opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+esc(v)+'"'+(String(P().ed.d[k]||'')===String(v)?' selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>';
 const dt=(k,lab,req,note)=>'<label class="lbl"><span>'+lab+(req?' *':'')+'</span><input type="date" data-mtf="'+k+'" value="'+esc(P().ed.d[k]||'')+'">'+(note?'<span class="mut small">'+note+'</span>':'')+'</label>';
 const pool=E=>activeEmps().filter(e=>(!E.org||e.kode_department===E.org)&&(!E.loc||e.kode_lokasi_fisik===E.loc)&&(!E.q||(e.nik+' '+e.nama).toLowerCase().includes(E.q.toLowerCase())));
 const form=()=>{const p=P(),E=p.ed,D=E.d,manual=typeof trxManual==='function'&&trxManual(RT),R=refRows('/__terminasi').filter(x=>x.aktif!=='Inactive').map(x=>[x.kode,x.kode+' - '+(x.nama||'')]);
  const L_=pool(E),pages=Math.max(1,Math.ceil(L_.length/25));if(E.pg>pages)E.pg=pages;const pg=L_.slice((E.pg-1)*25,E.pg*25),on=new Set(E.emps),allOn=L_.length&&L_.every(e=>on.has(e.nik));
  return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="mtback">'+ic('left',16)+'Back to list</button></div>'+ph(E.id?'Edit Mass Termination '+(E.number||''):'New Mass Termination','The employees of one Mass Termination share these fields. Every employee is checked as in Regular Termination.')+
   (E.err?'<div class="banner" role="alert" style="margin-bottom:12px"><span>'+esc(E.err)+'</span></div>':'')+
   '<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="pch">'+ic('logout',16)+' Termination</div><div class="fg">'+
   (manual&&!E.id?'<label class="lbl"><span>Number *</span><input data-mtf="number" maxlength="30" value="'+esc(E.number||'')+'"></label>':'<label class="lbl"><span>Number</span><input value="'+esc(E.number||'(automatic)')+'" disabled></label>')+
   dt('tanggal_pengajuan','Applied Date',1)+sel('kode_terminasi','Internal Reason',R,1,'Select Internal Reason')+sel('alasan_eksternal','External Reason',R,0,'Same as the Internal Reason')+
   dt('tanggal_efektif','Effective Date',1)+dt('tanggal_kerja_terakhir','Last Working Date',0,'Filled from the Effective Date; change it when different.')+'</div>'+
   '<div class="pch" style="margin-top:14px">'+ic('wallet',16)+' Payroll &amp; Severance</div><div class="fg">'+
   sel('proporsional_payroll','Proportional Payroll',YN)+sel('hitung_pesangon','Calculate Severance',YN)+(D.hitung_pesangon==='Yes'?sel('bayar_pesangon','Severance Paid Via',VIA,0,'Select Severance Paid Via'):'')+sel('rehire','Eligible for Rehire',YN)+
   '<label class="lbl full"><span>Description</span><textarea data-mtf="deskripsi" rows="2">'+esc(D.deskripsi||'')+'</textarea></label></div></section>'+
   '<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="pch">'+ic('users',16)+' Employees ('+E.emps.length+' selected)</div>'+
   '<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><select data-mtf="org" aria-label="Organization" style="width:auto"><option value="">All organizations</option>'+refRows('/department').map(x=>'<option value="'+esc(x.kode)+'"'+(E.org===x.kode?' selected':'')+'>'+esc(x.kode+' - '+(x.nama||''))+'</option>').join('')+'</select>'+
   '<select data-mtf="loc" aria-label="Work location" style="width:auto"><option value="">All work locations</option>'+refRows('/lokasi').map(x=>'<option value="'+esc(x.kode)+'"'+(E.loc===x.kode?' selected':'')+'>'+esc(x.kode+' - '+(x.nama||''))+'</option>').join('')+'</select>'+
   '<div class="sin">'+ic('srch',16)+'<input data-mtf="q" placeholder="Employee ID or name" value="'+esc(E.q||'')+'" aria-label="Search employee"></div><span class="mut small">'+L_.length+' active employee(s)</span></div>'+
   '<div class="tw"><table><thead><tr><th style="width:1%"><input type="checkbox" data-chg="mtall" aria-label="Select every employee of the filter"'+(allOn?' checked':'')+'></th><th>Employee ID</th><th>Name</th><th>Job Title</th><th>Organization</th><th>Work Location</th><th>Join Date</th></tr></thead><tbody>'+
   (pg.length?pg.map(e=>'<tr><td><input type="checkbox" data-chg="mtsel" data-id="'+esc(e.nik)+'" aria-label="Select '+esc(e.nik)+'"'+(on.has(e.nik)?' checked':'')+'></td><td>'+esc(e.nik)+'</td><td>'+esc(e.nama||'')+'</td><td>'+esc(e.posisi||'')+'</td><td>'+esc(e.department||'')+'</td><td>'+esc(e.lokasi_fisik||'')+'</td><td>'+esc(dfmt(e.tanggal_bergabung))+'</td></tr>').join(''):'<tr><td colspan="7" class="empty">No active employee in this filter.</td></tr>')+'</tbody></table></div>'+
   (pages>1?'<div class="row jb" style="margin-top:8px"><span class="mut small">Page '+E.pg+' of '+pages+'</span><div class="row" style="gap:6px"><button class="btn sm" data-act="mtepg" data-id="-1"'+(E.pg<=1?' disabled':'')+' aria-label="Previous page">'+ic('left',16)+'</button><button class="btn sm" data-act="mtepg" data-id="1"'+(E.pg>=pages?' disabled':'')+' aria-label="Next page">'+ic('right',16)+'</button></div></div>':'')+
   (E.emps.length?'<div style="margin-top:10px"><div class="mut small" style="margin-bottom:4px">Selected</div><div class="row" style="gap:6px;flex-wrap:wrap">'+E.emps.slice(0,60).map(n=>'<span class="chip">'+esc(n)+' <button class="icb" data-act="mtrm" data-id="'+esc(n)+'" aria-label="Remove '+esc(n)+'" style="border:0;background:none;cursor:pointer">×</button></span>').join('')+(E.emps.length>60?'<span class="mut small">… and '+(E.emps.length-60)+' more</span>':'')+'</div></div>':'')+'</section>'+
   '<div class="row" style="gap:8px">'+B('Save','mtsave',{p:1,i:'check'})+B('Cancel','mtback',{})+'</div>'};

 /* ---------- a saved Mass Termination ---------- */
 const detail=()=>{const p=P(),V=p.view,D=V.data||{},s=V.status;p.vpg=p.vpg||1;
  const acts=(s==='Open'?(can('Edit')?B('Edit','mtedit',{i:'edit'}):'')+(can('Delete')&&!V.approved_at?B('Delete','mtdel',{d:1,i:'trash'}):'')+(can('Approve')?B('Approve','mtact',{p:1,i:'check',id:'approve'}):'')+(can('Edit')?B('Cancel','mtact',{i:'x',id:'cancel'}):''):
   s==='Approved'?(can('Post')?B('Post','mtact',{p:1,i:'check',id:'post'}):'')+(can('Approve')?B('Unapprove','mtact',{i:'undo',id:'unapprove'}):''):s==='Posted'&&can('Unpost')?B('Unpost','mtact',{i:'undo',id:'unpost'}):'');
  const f=[['Number',esc(V.number||'')],['Applied Date',esc(dfmt(D.tanggal_pengajuan))],['Internal Reason',rsn(D.kode_terminasi)],['External Reason',rsn(D.alasan_eksternal||D.kode_terminasi)],['Effective Date',esc(dfmt(D.tanggal_efektif))],
   ['Last Working Date',esc(dfmt(D.tanggal_kerja_terakhir||D.tanggal_efektif))],['Proportional Payroll',esc(D.proporsional_payroll||'No')],['Calculate Severance',esc((D.hitung_pesangon||'No')+(D.hitung_pesangon==='Yes'&&D.bayar_pesangon?' · paid via '+D.bayar_pesangon:''))],
   ['Eligible for Rehire',esc(D.rehire||'No')],['Employees',String(V.employee_count)],['Created by',esc((V.created_by_name||'')+' · '+dfmt(String(V.created_at||'').slice(0,10)))],['Approved',V.approved_at?esc((V.approved_by_name||'')+' · '+dfmt(String(V.approved_at).slice(0,10))):'—'],
   ['Posted',V.posted_at?esc((V.posted_by_name||'')+' · '+dfmt(String(V.posted_at).slice(0,10))):'—'],['Status',st(s)]];
  const E=V.employees,pages=Math.max(1,Math.ceil(E.length/25));if(p.vpg>pages)p.vpg=pages;const pg=E.slice((p.vpg-1)*25,p.vpg*25);
  return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="mtback">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+acts+'</div></div>'+ph('Mass Termination '+(V.number||''),'')+
   '<section class="card" style="padding:16px 20px;margin-bottom:14px"><div class="grid g3" style="gap:12px 28px">'+f.map(x=>'<div><div class="mut small">'+x[0]+'</div><b style="font-weight:600">'+x[1]+'</b></div>').join('')+'</div>'+
   (D.deskripsi?'<div style="margin-top:10px"><div class="mut small">Description</div>'+esc(D.deskripsi)+'</div>':'')+(V.cancel_reason?'<div class="mut small" style="margin-top:6px">Cancel reason: '+esc(V.cancel_reason)+'</div>':'')+
   (V.employee_count>E.length?'<p class="mut small">'+(V.employee_count-E.length)+' employee(s) are outside your data scope.</p>':'')+'</section>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b>Employees</b><span class="mut small">Each employee has a termination in Regular Termination with this number and its own sequence.</span></div><div class="tw"><table><thead><tr><th>Termination No.</th><th>Employee ID</th><th>Name</th><th>Company</th><th>Work Location</th><th>Organization</th><th>Job Level</th><th>Status</th></tr></thead><tbody>'+
   (pg.length?pg.map(e=>'<tr><td>'+esc(e.number||'')+'</td><td>'+esc(e.employee_no)+'</td><td>'+esc(e.full_name||'')+'</td><td>'+esc(e.company_code||'')+'</td><td>'+esc(e.location_code||'')+'</td><td>'+esc(e.department_code||'')+'</td><td>'+esc(e.job_level_code||'')+'</td><td>'+st(e.status)+'</td></tr>').join(''):'<tr><td colspan="8" class="empty">No employee.</td></tr>')+'</tbody></table></div>'+
   (pages>1?'<div class="row jb" style="padding:10px 14px"><span class="mut small">Page '+p.vpg+' of '+pages+'</span><div class="row" style="gap:6px"><button class="btn sm" data-act="mtvpg" data-id="-1"'+(p.vpg<=1?' disabled':'')+' aria-label="Previous page">'+ic('left',16)+'</button><button class="btn sm" data-act="mtvpg" data-id="1"'+(p.vpg>=pages?' disabled':'')+' aria-label="Next page">'+ic('right',16)+'</button></div></div>':'')+'</section>'};

 SRVX[MT]=r=>{const p=P();return p.ed?form():p.view?detail():list(r)};

 /* ---------- actions ---------- */
 const open=id=>srvWork('Loading…',async()=>{try{const v=await sapi('GET','mass-terminations/'+id);return ()=>{const p=P();p.view=v;p.ed=null;p.vpg=1;render()}}catch(x){return ()=>toast(esc(x.message),'err')}}).then(f=>f&&f());
 ACT.mtnew=()=>{P().ed=blank();render()};
 ACT.mtre=again;
 ACT.mtback=()=>{const p=P();p.ed=null;p.view=null;again()};
 ACT.mtopen=id=>open(id);
 ACT.mtpg=d=>{const p=P();p.pg=Math.max(1,(p.pg||1)+(+d));again()};
 ACT.mtepg=d=>{const E=P().ed;E.pg=Math.max(1,E.pg+(+d));render()};
 ACT.mtvpg=d=>{const p=P();p.vpg=Math.max(1,p.vpg+(+d));render()};
 CHG.mtq=el=>{const p=P();p.q=el.value;p.pg=1;again()};
 CHG.mtf=el=>{const p=P();p.f=el.value;p.pg=1;again()};
 CHG.mtsel=el=>{const E=P().ed,k=el.dataset.id;E.emps=el.checked?(E.emps.includes(k)?E.emps:E.emps.concat([k])):E.emps.filter(x=>x!==k);render()};
 CHG.mtall=el=>{const E=P().ed,L_=pool(E).map(e=>e.nik);E.emps=el.checked?[...new Set(E.emps.concat(L_))]:E.emps.filter(x=>!L_.includes(x));render()};
 ACT.mtrm=n=>{const E=P().ed;E.emps=E.emps.filter(x=>x!==n);render()};
 ACT.mtedit=()=>{const p=P(),V=p.view,E=blank();Object.assign(E,{id:V.id,version:V.version,number:V.number,emps:V.employees.map(e=>e.employee_no),lwdAuto:false});Object.assign(E.d,V.data||{});p.ed=E;p.view=null;render()};
 /* the fields keep what is typed; the Last Working Date follows the Effective Date until it is changed by hand (A5-38) */
 const setF=(t,redraw)=>{const p=XP[MT],E=p&&p.ed;if(!E||S.v!==MT||!t||!t.dataset||!t.dataset.mtf)return;const k=t.dataset.mtf,v=t.value;
  if(['number','org','loc','q'].includes(k)){E[k]=v;if(k!=='number'){E.pg=1;if(redraw)render()}return}
  E.d[k]=v;if(k==='tanggal_kerja_terakhir')E.lwdAuto=v===''||v===E.d.tanggal_efektif;
  if(k==='tanggal_efektif'&&E.lwdAuto){E.d.tanggal_kerja_terakhir=v;const l=document.querySelector('[data-mtf="tanggal_kerja_terakhir"]');if(l)l.value=v}
  if(redraw&&['hitung_pesangon'].includes(k))render()};
 document.addEventListener('input',ev=>setF(ev.target,false),true);
 document.addEventListener('change',ev=>setF(ev.target,true),true);
 const body=E=>{const D=Object.assign({},E.d);if(D.hitung_pesangon!=='Yes')D.bayar_pesangon='';if(!D.tanggal_kerja_terakhir)D.tanggal_kerja_terakhir=D.tanggal_efektif;D.deskripsi=String(D.deskripsi||'').trim();return D};
 ACT.mtsave=()=>{const p=P(),E=p.ed,D=E.d,miss=[];if(!D.tanggal_pengajuan)miss.push('Applied Date');if(!D.kode_terminasi)miss.push('Internal Reason');if(!D.tanggal_efektif)miss.push('Effective Date');
  if(typeof trxManual==='function'&&trxManual(RT)&&!E.id&&!String(E.number||'').trim())miss.push('Number');
  if(D.tanggal_kerja_terakhir&&D.tanggal_efektif&&D.tanggal_kerja_terakhir>D.tanggal_efektif){E.err='The Last Working Date cannot be after the Effective Date.';render();return}
  if(miss.length){E.err='Fill '+miss.join(', ')+'.';render();return}if(!E.emps.length){E.err='Tick at least one employee (choose the Organization or Work Location, then tick the employees).';render();return}
  const b={data:body(E),employees:E.emps.slice(),number:E.number||null};
  srvWork('Saving '+E.emps.length+' employee(s) on the server…',async()=>{try{const v=E.id?await sapi('PUT','mass-terminations/'+E.id,Object.assign(b,{version:E.version})):await sapi('POST','mass-terminations',Object.assign(b,{request_id:srvId()}));
   return ()=>{p.ed=null;p.st='';p.view=v;p.vpg=1;render();toast('Mass Termination '+esc(v.number||'')+' saved as In Progress: '+v.employee_count+' employee(s).')}}catch(x){return ()=>{E.err=x.message;render()}}}).then(f=>f&&f())};
 ACT.mtdel=()=>{const p=P(),V=p.view;if(!confirm('Delete Mass Termination '+(V.number||'')+' and the terminations of its '+V.employee_count+' employee(s)?'))return;
  srvWork('Deleting…',async()=>{try{await sapi('POST','mass-terminations/'+V.id+'/delete',{version:V.version});return ()=>{p.view=null;again();toast('Mass Termination '+esc(V.number||'')+' deleted.')}}catch(x){return ()=>toast(esc(x.message),'err')}}).then(f=>f&&f())};
 ACT.mtact=a=>{const p=P(),V=p.view,name={approve:'Approve',unapprove:'Unapprove',post:'Post',unpost:'Unpost',cancel:'Cancel'}[a];let reason=null;
  if(['cancel','unapprove','unpost'].includes(a)){reason=prompt('Reason to '+name.toLowerCase()+' Mass Termination '+(V.number||''));if(!reason||!reason.trim())return;reason=reason.trim()}
  else if(!confirm(name+' Mass Termination '+(V.number||'')+' for its '+V.employee_count+' employee(s)?'))return;
  srvWork(name+'…',async()=>{try{const v=await sapi('POST','mass-terminations/'+V.id+'/'+a,{version:V.version,reason});return ()=>{p.view=v;p.st='';render();toast(esc(v.number||'')+': '+esc(v.status==='Open'?'In Progress':v.status)+'.')}}
   catch(x){return ()=>{const L_=String(x.message).split(/(?<=\.) (?=[A-Z0-9]+\d*: )/);if(L_.length>1)srvInfo(name+' is refused',L_);else toast(esc(x.message),'err')}}}).then(f=>f&&f())};

 /* ---------- Template and Upload: one row per employee; the rows of one number (or of the same fields) are one Mass Termination ---------- */
 ACT.mttpl=()=>{const codes=[['Code lists for Mass Termination','',''],['One row per employee. The rows of one Mass Termination No are one Mass Termination and need the same fields. No empty: the rows with the same fields are one Mass Termination, numbered by HRIS. Dates as dd-mm-yyyy.','',''],['','',''],['Reason (Code)','Code','Name']];
  refRows('/__terminasi').filter(x=>x.aktif!=='Inactive').forEach(x=>codes.push(['',x.kode,x.nama||'']));codes.push(['','',''],['Severance Paid Via','Payroll',''],['','Severance Process','']);
  saveXlsx('Mass Termination template',xlsxBuild([{name:'Upload',rows:[HD],opt:{head:1,freeze:1,textCols:[0,1,2,3,4,5,6],widths:[20,16,20,18,18,20,20,16,16,24,16,30]}},{name:'Code list',rows:codes,opt:{bold:[0,3],widths:[24,18,44]}}]))};
 ACT.mtup=()=>{const f=document.getElementById('mtfile');if(f){f.value='';f.click()}};
 const yn=(v,def)=>{const s=String(v||'').trim().toLowerCase();return s===''?def:s==='yes'||s==='y'?'Yes':s==='no'||s==='n'?'No':null};
 const readUp=rows=>{const bad=[],G={},order=[],K=new Set(refRows('/__terminasi').map(x=>String(x.kode)));
  if(HD.some((x,j)=>upMk(cellS((rows[0]||[])[j]))!==upMk(x)))return {fatal:'The columns do not match the template ('+HD.map(x=>upMk(x)).join(', ')+'). Download the Template again.'};
  rows.slice(1).forEach((r,i)=>{const a=Array.from(r||[]),v=j=>cellS(a[j]),rn=(r&&r.rn)||i+2;if(!a.some(x=>cellS(x)!==''))return;const p=[];
   const d={tanggal_pengajuan:upDate(a[2]),kode_terminasi:v(3).toUpperCase(),alasan_eksternal:v(4).toUpperCase(),tanggal_efektif:upDate(a[5]),tanggal_kerja_terakhir:v(6)?upDate(a[6]):'',
    proporsional_payroll:yn(v(7),'Yes'),hitung_pesangon:yn(v(8),'Yes'),bayar_pesangon:v(9),rehire:yn(v(10),'No'),deskripsi:v(11)};
   if(!v(1))p.push('Employee ID is empty');else if(!empBy(v(1)))p.push('Employee '+v(1)+' is not found');
   if(!d.tanggal_pengajuan)p.push('Applied Date “'+v(2)+'” is not dd-mm-yyyy');if(!d.kode_terminasi)p.push('Internal Reason is empty');else if(!K.has(d.kode_terminasi))p.push('Internal Reason '+d.kode_terminasi+' is not in the master');
   if(d.alasan_eksternal&&!K.has(d.alasan_eksternal))p.push('External Reason '+d.alasan_eksternal+' is not in the master');if(!d.tanggal_efektif)p.push('Effective Date “'+v(5)+'” is not dd-mm-yyyy');
   if(d.tanggal_kerja_terakhir===null)p.push('Last Working Date “'+v(6)+'” is not dd-mm-yyyy');['proporsional_payroll','hitung_pesangon','rehire'].forEach((k,j)=>{if(d[k]===null)p.push(HD[[7,8,10][j]].replace(/ \(.*/,'')+' is not Yes or No')});
   if(d.bayar_pesangon&&!VIA.includes(d.bayar_pesangon))p.push('Severance Paid Via is Payroll or Severance Process');
   if(p.length){bad.push('Row '+rn+': '+p.join('; '));return}
   if(!d.tanggal_kerja_terakhir)d.tanggal_kerja_terakhir=d.tanggal_efektif;if(d.hitung_pesangon!=='Yes')d.bayar_pesangon='';
   const sig=JSON.stringify(d),key=v(0)!==''?'N|'+v(0):'D|'+sig;let g=G[key];if(!g){g=G[key]={no:v(0),d,sig,emps:[],rows:[]};order.push(key)}
   if(g.sig!==sig)bad.push('Row '+rn+': the fields differ from the other rows of Mass Termination '+v(0)+'. One Mass Termination has one set of fields.');
   else if(g.emps.includes(v(1)))bad.push('Row '+rn+': employee '+v(1)+' is twice in this Mass Termination');else{g.emps.push(v(1));g.rows.push(rn)}});
  return bad.length?{fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')}:{G,order}};
 document.addEventListener('change',async ev=>{const t=ev.target;if(!t||t.id!=='mtfile'||!t.files||!t.files[0])return;let book;
  try{book=await xlsxReadAll(await t.files[0].arrayBuffer())}catch(x){toast('The file could not be read: '+esc(x.message),'err');return}
  const rows=book.Upload||book[Object.keys(book)[0]]||[],X=readUp(rows);if(X.fatal){srvInfo('The file is not imported',[X.fatal]);return}
  const n=X.order.length;if(!confirm(n+' Mass Termination(s) with '+X.order.reduce((a,k)=>a+X.G[k].emps.length,0)+' employee(s) will be saved as In Progress. Continue?'))return;
  srvWork('Saving on the server…',async()=>{const ok=[],bad=[];for(const key of X.order){const g=X.G[key];
   try{const v=await sapi('POST','mass-terminations',{request_id:srvId(),number:g.no||null,data:g.d,employees:g.emps});ok.push(v.number)}catch(x){bad.push('Rows '+g.rows.join(', ')+': '+x.message)}}
   return ()=>{again();toast(ok.length+' Mass Termination(s) saved'+(ok.length?': '+esc(ok.join(', ')):'')+'.',bad.length?'err':undefined);if(bad.length)srvInfo('Some Mass Terminations were not saved',bad)}}).then(f=>f&&f())});
}
/* A5-39 (the user 19-12-2026): a termination is refused while the salary payroll of its effective month (or a later month) is
   processed or posted and not yet transferred or paid; the form says so when the effective date is chosen (the server decides). */
{
 let runs=null,at=0;
 const load=async()=>{if(runs&&Date.now()-at<60000)return runs;try{runs=await sapi('GET','payroll/runs?type=Salary');runs=Array.isArray(runs)?runs:(runs&&runs.rows)||[]}catch(e){runs=[]}at=Date.now();return runs};
 const why=(R,v)=>{const m=String(v||'').slice(0,7);if(!/^\d{4}-\d\d$/.test(m))return '';
  const open=R.filter(r=>String(r.period)>=m&&['Processed','Posted'].includes(r.status)).sort((a,b)=>String(a.period).localeCompare(String(b.period)));if(!open.length)return '';
  return 'Payroll '+open.map(r=>r.period+' is '+r.status).join(', ')+' and not transferred or paid yet: the termination is refused until it is transferred or paid'+(open.some(r=>r.period===m)?' (late resignation)':'')+', or unposted and ungenerated.'};
 const show=async(inp)=>{const R=await load(),t=why(R,inp.value),lab=inp.closest('label')||inp.parentElement;if(!lab)return;let n=lab.querySelector('.a539');
  if(!t){if(n)n.remove();return}if(!n){n=document.createElement('span');n.className='a539 small';n.style.cssText='color:var(--danger,#b42318);display:block;margin-top:4px';lab.appendChild(n)}n.textContent=t};
 document.addEventListener('change',e=>{const h=e.target;if(!h||!h.matches)return;
  const mass=h.matches('input[data-mtf="tanggal_efektif"]');if(!mass&&!(h.name==='tanggal_efektif'&&S.drawer&&S.drawer.r==='/employee_termination'&&h.closest('#frm')))return;
  // after the form is drawn again
  setTimeout(()=>{const i=mass?document.querySelector('input[data-mtf="tanggal_efektif"]'):document.querySelector('#frm input[name="tanggal_efektif"]');if(i)show(i)},50)});
}

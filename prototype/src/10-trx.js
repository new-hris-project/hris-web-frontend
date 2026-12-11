/* ===== Personnel transactions: one workflow for PCN, New Employee, Termination, Violation, Award =====
   In Progress (Open) → Approved → Posted.  Posting applies the change to the employee (manual: "Posting PCN"). */
MS('/pcn_type','Changes Type','Types of personnel change notice','Add Changes Type','Search changes type...','Description#deskripsi','Description#deskripsi:area',[['PRO','Promotion','Move to a higher job level'],['TRF','Transfer','Move to another organization or location'],['DEM','Demotion','Move to a lower job level'],['ROT','Rotation','Job rotation at the same level'],['PRM','Permanent Appointment','Contract/probation to permanent'],['RCT','Recruit','New employee']]);
const nmOf=(rt,k)=>((refFind(rt,k)||{}).nama)||k||'';
const _optsFor=optsFor;
optsFor=function(f,cur){if(f.k==='tipe_pcn'){const o=refRows('/pcn_type').filter(x=>x.nama!=='Recruit').map(x=>[x.nama,x.nama]);if(cur&&!o.some(x=>x[0]===cur))o.unshift([cur,cur]);return o}return _optsFor(f,cur)};

const TRX={
 '/employee_movement':{no:r=>r.no_pcn||('PCN/'+String(r.created_at||TODAY).slice(0,4)+'/'+pad(r.id)),who:r=>[r.nama,r.nik],type:r=>r.tipe_pcn,date:r=>r.tanggal_efektif,dl:'Effective',
  sum:r=>{const c=pcnChanges(r).filter(x=>x[3]);return c.length?c.map(x=>x[0]+': '+x[2]).join(' · '):'—'},
  changes:r=>pcnChanges(r),title:'Changes Detail',postNote:'Posting updates the employee working information and Job History.'},
 '/new_employee':{no:r=>'NE/'+String(r.created_at||TODAY).slice(0,4)+'/'+pad(r.id),who:r=>[r.nama,r.nik_manual||'ID on posting'],type:r=>r.tipe_rekrut,date:r=>r.tanggal_bergabung,dl:'Join Date',
  sum:r=>nmOf('/posisi',r.kode_posisi)+' · '+nmOf('/department',r.kode_department)+' · '+nmOf('/tipe_karyawan',r.kode_tipe_karyawan),
  changes:r=>[['Full Name','',r.nama,1],['Gender','',r.jekel,1],['Date of Birth','',dfmt(r.tanggal_lahir),1],['Company','',nmOf('/perusahaan',r.kode_perusahaan),1],['Organization','',nmOf('/department',r.kode_department),1],['Job Title','',nmOf('/posisi',r.kode_posisi),1],['Job Level','',nmOf('/tingkat_jabatan',r.kode_tingkat_jabatan),1],['Employment Type','',nmOf('/tipe_karyawan',r.kode_tipe_karyawan),1],['Contract Period','',typeMonths(r.kode_tipe_karyawan)?dfmt(r.kontrak_awal||r.tanggal_awal||r.tanggal_bergabung)+' – '+dfmt(r.tanggal_akhir):'Permanent',1],['Work Location','',nmOf('/lokasi',r.kode_lokasi_fisik),1],['Join Date','',dfmt(r.tanggal_bergabung),1]],
  title:'New Employee Data',postNote:'Posting creates the employee in Personal Data Center. Employee ID and employment status can no longer be edited after posting — further changes need a PCN.'},
 '/employee_termination':{no:r=>'TRM/'+String(r.created_at||TODAY).slice(0,4)+'/'+pad(r.id),who:r=>[r.nama_lengkap,r.nik],type:r=>r.nama_terminasi,date:r=>r.tanggal_efektif,dl:'Effective',
  sum:r=>'Last working day '+dfmt(r.tanggal_kerja_terakhir||r.tanggal_efektif)+(trmClr(r).done<4?' · clearance '+trmClr(r).done+'/4':' · clearance complete'),
  changes:r=>{const e=empBy(r.nik)||{};return [['Employee Status',r.status==='Posted'?'Active':e.status,'Inactive',1],['Termination Type','',r.nama_terminasi,1],['Effective Date','',dfmt(r.tanggal_efektif),1],['Last Working Date','',dfmt(r.tanggal_kerja_terakhir||r.tanggal_efektif),1],['Proportional Payroll','',r.proporsional_payroll,1],['Eligible for Rehire','',r.rehire||'—',1]]},
  title:'Termination Detail',postNote:'Posting sets the employee to Inactive. Make sure the clearance sheet is complete.',clearance:1},
 '/trn_pelanggaran':{no:r=>r.nomor_pelanggaran,who:r=>[r.nama,r.nik],type:r=>r.nama_peringatan||'Warning',date:r=>r.tanggal_peringatan,dl:'Violation Date',
  sum:r=>(r.nama_pelanggaran||'—')+' · valid '+dfmt(r.tanggal_mulai)+' – '+dfmt(r.tanggal_akhir),
  changes:r=>[['Violation Type','',r.nama_pelanggaran,1],['Warning Level','',r.nama_peringatan,1],['Warning Start','',dfmt(r.tanggal_mulai),1],['Warning End','',dfmt(r.tanggal_akhir),1],['Notes','',r.catatan||'—',0]],
  title:'Violation Detail',postNote:'Posting activates the warning letter and records it in Personal Data Center › Violation.'},
 '/award_entry':{no:r=>r.no_award,who:r=>[r.nama,r.nik],type:r=>r.nama_award,date:r=>r.tanggal_award,dl:'Award Date',
  sum:r=>r.hadiah||'—',changes:r=>[['Award Type','',r.nama_award,1],['Award Received','',r.hadiah,1],['Award Date','',dfmt(r.tanggal_award),1],['Receive Date','',dfmt(r.tanggal_terima)||'—',1],['Notes','',r.catatan||'—',0]],
  title:'Award Detail',postNote:'Posting records the award in Personal Data Center › Award.'}};
const TSTAT=[['Open','In Progress','c-wa'],['Approved','Approved','c-in'],['Posted','Posted','c-ok'],['Closed','Cancelled / Rejected','c-ba']];
const tLab=(rt,w)=>((TRX[rt]||{}).lab||{})[w]||w;
const tStat=(s,rt)=>s==='Open'?tLab(rt,'In Progress'):s==='Posted'?tLab(rt,'Posted'):s;
const tChip=(s,rt)=>{const t=TSTAT.find(x=>x[0]===s)||(['Canceled','Rejected'].includes(s)?[s,s,'c-ba']:[s,s,'c-pr']);return '<span class="chip '+t[2]+'"><i></i>'+esc(tStat(s,rt))+'</span>'};
const inTab=(r,k)=>k==='All'?true:k==='Closed'?['Canceled','Rejected'].includes(r.status):r.status===k;
function pcnChanges(r){const e=empBy(r.nik)||{},B_=r.before||{};const pres=k=>r.status==='Posted'&&B_[k]!==undefined?B_[k]:({jab:e.posisi,org:e.department,lvl:e.tingkat_jabatan,typ:e.tipe_karyawan,loc:e.lokasi_fisik})[k];
 return [['Job Title',pres('jab'),r.after?nmOf('/posisi',r.after):'',!!r.after],['Organization',pres('org'),r.after_department?nmOf('/department',r.after_department):'',!!r.after_department],['Job Level',pres('lvl'),r.after_level?nmOf('/tingkat_jabatan',r.after_level):'',!!r.after_level],['Employment Type',pres('typ'),r.after_type?nmOf('/tipe_karyawan',r.after_type):'',!!r.after_type],['Location',pres('loc'),r.after_location?nmOf('/lokasi',r.after_location):'',!!r.after_location]]}
const CLR=[['clr_asset','Company assets returned'],['clr_loan','Loans & advances settled'],['clr_handover','Job handover completed'],['clr_exit','Exit interview done']];
const trmClr=r=>({done:CLR.filter(c=>r[c[0]]==='Yes').length});

/* hook: effect moves from Approve to Post */
Object.keys(TRX).forEach(rt=>{const c=CFG[rt];c.t='trx';c.onPost=c.onApprove;c.onApprove=null});
const _seedAll2=seedAll;
seedAll=function(){_seedAll2();Object.keys(TRX).forEach(rt=>(DB[rt]||[]).forEach(r=>{if(r.status==='Approved'){r.status='Posted';r.posted_at=r.approved_at||String(r.created_at||'');r.posted_by='System'}}));
 const t=(DB['/employee_termination']||[]).filter(r=>r.status==='Posted');t.forEach(r=>CLR.forEach(c=>r[c[0]]='Yes'));
 const m=DB['/employee_movement']||[];if(m[1]){const e=empBy(m[1].nik);if(e)m[1].before={jab:'Warehouse Staff',org:e.department,lvl:'Staff',typ:e.tipe_karyawan,loc:e.lokasi_fisik}}
 const op=m.find(r=>r.status==='Open');if(op){const e=empBy(op.nik);if(e)op.after_level='M1'}};

function trxRows(route){const P=pst(route),T=TRX[route],q=(P.q||'').toLowerCase(),tab=P.ttab||'Open';
 return (DB[route]||[]).filter(r=>inTab(r,tab)).filter(r=>!P.per||String(T.date(r)||'').startsWith(P.per)).filter(r=>!P.typ||T.type(r)===P.typ)
  .filter(r=>!q||[T.no(r)].concat(T.who(r),[T.type(r),T.sum(r)]).join(' ').toLowerCase().includes(q)).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))||b.id-a.id)}
V.trx=route=>{const P=pst(route),T=TRX[route],c=CFG[route];P.sel=P.sel instanceof Set?P.sel:new Set();
 if(P.det!=null){const r=rowOf(route,P.det);if(r)return trxDetail(route,r);P.det=null}
 if(route==='/employee_movement'&&P.mass)return pcnMass(route);if(route==='/trn_personal_salary'&&P.mass)return salMass(route);
 const all=DB[route]||[],tab=P.ttab||'Open',R=trxRows(route),pz=pgSize(route),pg=Math.max(1,Math.ceil(R.length/pz));if((P.pg||1)>pg)P.pg=pg;const s0=((P.pg||1)-1)*pz,types=[...new Set(all.map(T.type))].filter(Boolean).sort();
 const steps='<div class="pipe">'+TSTAT.concat([['All','All','']]).map((x,i)=>{const n=all.filter(r=>inTab(r,x[0])).length;return (i&&i<3?'<span class="pipe-ar" aria-hidden="true">'+ic('right',16)+'</span>':i===3?'<span class="pipe-sp"></span>':'')+'<button class="pipe-s'+(tab===x[0]?' on':'')+'" data-act="trxtab" data-r="'+route+'" data-id="'+x[0]+'"><span class="small mut">'+(x[0]==='Open'?tLab(route,'In Progress'):x[0]==='Posted'?tLab(route,'Posted'):x[1])+'</span><b>'+n+'</b></button>'}).join('')+'</div>';
 const acts=tab==='Open'?[['Approve','check',{p:1}],['Cancel','ban',{d:1}],['Delete','trash',{d:1}]]:tab==='Approved'?[['Post','send',{p:1,lab:tLab(route,'Post')}],['Unapprove','undo',{}]]:tab==='All'?[['Approve','check',{p:1}],['Post','send',{p:1,lab:tLab(route,'Post')}],['Unapprove','undo',{}],['Unpost','undo',{}],['Cancel','ban',{d:1}],['Delete','trash',{d:1}]]:tab==='Posted'?[['Unpost','undo',{}]]:[];
 const selN=[...P.sel].filter(id=>R.some(r=>String(r.id)===id)).length;
 const tb='<div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><div class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" placeholder="Search no., employee, type…" value="'+esc(P.q||'')+'" aria-label="Search"></div>'+
  '<select data-chg="trxf" data-r="'+route+'" data-k="typ" aria-label="Type" style="height:40px"><option value="">All types</option>'+types.map(t=>'<option'+(P.typ===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+
  '<input type="'+(P.per?'month':'text')+'" class="mo-ph" placeholder="All months" data-chg="trxf" data-r="'+route+'" data-k="per" value="'+esc(P.per||'')+'" aria-label="Period" style="height:40px;width:170px">'+(P.per||P.typ?'<button class="lnk small" data-act="trxfclr" data-r="'+route+'">Clear</button>':'')+'</div>'+
  '<div class="row" style="gap:8px">'+(selN?'<span class="small mut">'+selN+' selected</span>'+acts.map(a=>B((a[2].lab||a[0]),'trxbulk',Object.assign({sm:1,i:a[1],id:a[0],r:route},a[2]))).join(''):'')+'</div></div>';
 const rows=R.slice(s0,s0+pz).map(r=>{const w=T.who(r);return '<tr class="clk" data-act="trxopen" data-r="'+route+'" data-id="'+r.id+'">'+(acts.length?'<td onclick="event.stopPropagation()"><input type="checkbox" data-chg="trxsel" data-r="'+route+'" data-id="'+r.id+'"'+(P.sel.has(String(r.id))?' checked':'')+' aria-label="Select '+esc(T.no(r))+'"></td>':'')+
  '<td><b style="font-weight:600">'+esc(T.no(r))+'</b>'+(r.batch?'<br><span class="chip" style="margin-top:4px">Mass '+esc(r.batch)+'</span>':'')+'</td><td><b style="font-weight:600">'+esc(w[0])+'</b><br><span class="mut small">'+esc(w[1])+'</span></td><td>'+esc(T.type(r)||'')+'</td><td>'+esc(dfmt(T.date(r)))+'</td><td style="white-space:normal;min-width:240px;max-width:420px" class="small">'+esc(T.sum(r))+'</td><td>'+tChip(r.status,route)+'</td><td class="small mut">'+esc(r.created_by||'')+'<br>'+esc(dfmt(String(r.created_at||'').slice(0,10)))+'</td><td>'+ic('right',16)+'</td></tr>'}).join('');
 const head=ph(en(c.ti),c.su,(route==='/employee_movement'?B('Mass Change','pcnmass',{i:'users'}):route==='/trn_personal_salary'?B('Mass Salary Change','salmass',{i:'users'}):'')+B('Template','tbtn',{i:'dl',id:'Template',r:route})+B('Upload','tbtn',{i:'up',id:'Upload',r:route})+B('Export','trxexp',{i:'dl',r:route})+B(TRX[route].addL||(route==='/new_employee'?'New Employee':route==='/employee_movement'?'New PCN':'Add'),'new',{p:1,i:'plus',r:route}));
 return head+steps+'<div class="card" style="overflow:hidden;margin-top:16px">'+tb+'<div class="tw"><table><thead><tr>'+(acts.length?'<th style="width:1%"><input type="checkbox" data-chg="trxall" data-r="'+route+'" aria-label="Select all"></th>':'')+'<th>No.</th><th>Employee</th><th>Type</th><th>'+T.dl+'</th><th>Summary</th><th>Status</th><th>Created</th><th style="width:1%"></th></tr></thead><tbody>'+
  (rows||'<tr><td colspan="9" class="empty">'+(tab==='All'?(P.__todoView?'No record to process.':'No record.'):'No '+esc(tStat(tab,route).toLowerCase())+' record.')+(tab==='Open'?' Click “'+(route==='/employee_movement'?'New PCN':'Add')+'” to create one.':'')+'</td></tr>')+'</tbody></table></div>'+
  (R.length>10?'<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel(route)+'Showing '+(s0+1)+'–'+Math.min(s0+pz,R.length)+' of '+R.length+'</span><div class="pb">'+Array.from({length:pg},(_,i)=>'<button class="'+((P.pg||1)===i+1?'on':'')+'" data-act="trxpg" data-r="'+route+'" data-id="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div></div>':'')+'</div>'};
function trxDetail(route,r){const T=TRX[route],c=CFG[route],w=T.who(r),ch=T.changes(r),nik=r.nik&&empBy(r.nik)?r.nik:null;
 const stp=[['Created',r.created_by,r.created_at,true],['Approved',r.approved_by,r.approved_at,['Approved','Posted'].includes(r.status)],[tLab(route,'Posted'),r.posted_by,r.posted_at,r.status==='Posted']];
 const closed=['Canceled','Rejected'].includes(r.status);
 const tl='<div class="tl">'+stp.map(s=>'<div class="tl-s'+(s[3]?' dn':'')+'"><span class="tl-d">'+(s[3]?ic('check',14):'')+'</span><div><b>'+s[0]+'</b><div class="mut small">'+(s[3]?esc((s[1]||'—')+' · '+dfmt(String(s[2]||'').slice(0,16))):'Pending')+'</div></div></div>').join('')+(closed?'<div class="tl-s x"><span class="tl-d">'+ic('x',14)+'</span><div><b>'+esc(r.status)+'</b><div class="mut small">'+esc(r.canceled_reason||r.rejected_reason||'')+'</div></div></div>':'')+'</div>';
 const isPcn=route==='/employee_movement';
 const tbl='<div class="tw"><table><thead><tr><th>Attribute</th>'+(isPcn||route==='/employee_termination'||T.cmp?'<th>Present</th><th style="width:1%"></th><th>Proposed</th>':'<th>Value</th>')+'</tr></thead><tbody>'+ch.map(x=>'<tr'+((isPcn||T.cmp)&&x[3]?' class="chg"':'')+'><td class="mut">'+esc(x[0])+'</td>'+(isPcn||route==='/employee_termination'||T.cmp?'<td>'+esc(x[1]||'—')+'</td><td>'+(x[3]&&x[2]?ic('arrow',16):'')+'</td><td>'+(x[2]?'<b style="font-weight:600">'+esc(x[2])+'</b>':'<span class="mut small">No change</span>')+'</td>':'<td><b style="font-weight:600">'+esc(x[2]||'—')+'</b></td>')+'</tr>').join('')+'</tbody></table></div>';
 const clr=T.clearance?'<div class="card" style="padding:18px 20px;margin-top:16px"><div class="pch">'+ic('clip',16)+'Clearance Sheet <span class="chip" style="margin-left:auto">'+trmClr(r).done+' / 4</span></div><div class="cks" style="flex-direction:column">'+CLR.map(x=>'<label><input type="checkbox" data-chg="trmclr" data-r="'+route+'" data-id="'+r.id+'" data-k="'+x[0]+'"'+(r[x[0]]==='Yes'?' checked':'')+(r.status==='Posted'||closed?' disabled':'')+'>'+x[1]+'</label>').join('')+'</div></div>':'';
 const A=r.status==='Open'?B('Cancel','trxone',{d:1,i:'ban',id:'Cancel',r:route})+B('Edit','trxedit',{i:'edit',id:r.id,r:route})+B('Approve','trxone',{p:1,i:'check',id:'Approve',r:route}):r.status==='Approved'?B('Unapprove','trxone',{i:'undo',id:'Unapprove',r:route})+B(tLab(route,'Post'),'trxone',{p:1,i:'send',id:'Post',r:route}):'';
 return '<div class="row jb" style="margin-bottom:14px;flex-wrap:wrap;gap:10px"><button class="btn" data-act="trxback" data-r="'+route+'">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+(nik?B('Data Center','openemp',{i:'users',id:nik}):'')+A+'</div></div>'+
  '<div class="card pfh"><div class="row jb" style="flex-wrap:wrap;gap:12px"><div><div class="mut small">'+esc(en(c.ti))+'</div><h2 class="pfn" style="margin-top:2px">'+esc(T.no(r))+'</h2><div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">'+tChip(r.status,route)+(T.type(r)?'<span class="chip">'+esc(T.type(r))+'</span>':'')+(r.batch?'<span class="chip">Mass '+esc(r.batch)+'</span>':'')+'<span class="mut small">'+T.dl+': <b style="color:var(--ink)">'+esc(dfmt(T.date(r)))+'</b></span></div></div>'+tl+'</div></div>'+
  '<div class="pgrid" style="margin-top:16px"><div><div class="card" style="overflow:hidden"><div class="tbar"><b>'+T.title+'</b>'+(isPcn?'<span class="mut small">Only attributes marked are changed</span>':'')+'</div>'+tbl+((r.deskripsi||r.catatan)&&isPcn?'<div style="padding:14px 16px" class="small"><span class="mut">Description: </span>'+esc(r.deskripsi)+'</div>':'')+'</div>'+clr+(T.extra?T.extra(r):'')+
  (r.status!=='Posted'&&!closed?'<div class="banner" style="margin-top:16px">'+ic('info',18)+'<span>'+T.postNote+'</span></div>':'')+'</div>'+
  '<div>'+(nik?'<div class="card" style="padding:18px 20px">'+wipHtml(nik,isPcn?'Present Status':'Working Information').replace('wip full','wip')+'</div>':'<div class="card pdet"><div class="pch">'+ic('users',16)+'Candidate</div><dl class="kv"><dt>Name</dt><dd>'+esc(w[0])+'</dd><dt>Employee ID</dt><dd>'+esc(w[1])+'</dd></dl></div>')+'</div></div>'}

/* PCN mass change */
function pcnMass(route){const P=pst(route),M=P.mass,E=activeEmps().filter(e=>(!M.org||e.kode_department===M.org)&&(!M.lvl||e.kode_tingkat_jabatan===M.lvl)&&(!M.loc||e.kode_lokasi_fisik===M.loc)),sel=M.sel;
 const opt=(rt,k,lab)=>'<label class="lbl">'+lab+'<select data-chg="pcnm" data-k="'+k+'"><option value="">'+(k.startsWith('after')?'No change':'All')+'</option>'+refRows(rt).map(x=>'<option value="'+esc(x.kode)+'"'+(M[k]===x.kode?' selected':'')+'>'+esc(x.nama)+'</option>').join('')+'</select></label>';
 return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="pcnmassx">'+ic('left',16)+'Back to list</button></div>'+ph('Mass Change','One change notice for many employees (manual: Massive Changes). Each employee gets a PCN in the same batch, then follows Approve → Post.')+
  '<div class="pgrid" style="grid-template-columns:minmax(0,1fr) 420px"><div class="card" style="overflow:hidden"><div class="tbar"><b>1 · Employees to change</b><span class="chip">'+sel.length+' selected</span></div><div class="fg" style="padding:14px 16px;grid-template-columns:repeat(3,1fr)">'+opt('/department','org','Organization')+opt('/tingkat_jabatan','lvl','Job Level')+opt('/lokasi','loc','Location')+'</div>'+
  '<div class="tw" style="max-height:520px;overflow:auto"><table><thead><tr><th style="width:1%"><input type="checkbox" data-chg="pcnmall" aria-label="Select all"'+(E.length&&E.every(e=>sel.includes(e.nik))?' checked':'')+'></th><th>Employee</th><th>Job Title</th><th>Organization</th><th>Level</th><th>Location</th></tr></thead><tbody>'+E.map(e=>'<tr><td><input type="checkbox" data-chg="pcnmsel" data-id="'+e.nik+'"'+(sel.includes(e.nik)?' checked':'')+' aria-label="Select '+esc(e.nama)+'"></td><td><b style="font-weight:600">'+esc(e.nama)+'</b><br><span class="mut small">'+esc(e.nik)+'</span></td><td>'+esc(e.posisi)+'</td><td>'+esc(e.department)+'</td><td>'+esc(e.tingkat_jabatan)+'</td><td>'+esc(e.lokasi_fisik)+'</td></tr>').join('')+'</tbody></table></div></div>'+
  '<div class="card" style="padding:18px 20px"><div class="pch">'+ic('edit',16)+'2 · Change notice</div><div class="fg" style="grid-template-columns:1fr 1fr">'+
  '<label class="lbl"><span>PCN Type <span class="req">*</span></span><select data-chg="pcnm" data-k="tipe"><option value="">Select</option>'+refRows('/pcn_type').filter(x=>typeof pcnAct37==='function'?pcnAct37(x):x.nama!=='Recruit').map(x=>'<option'+(M.tipe===x.nama?' selected':'')+'>'+esc(x.nama)+'</option>').join('')+'</select></label>'+
  '<label class="lbl"><span>Effective Date <span class="req">*</span></span><input type="date" data-chg="pcnm" data-k="ef" value="'+esc(M.ef||'')+'"></label>'+
  '<div class="fsec">Proposed status — only what changes</div>'+opt('/department','after_department','Organization')+opt('/tingkat_jabatan','after_level','Job Level')+opt('/tipe_karyawan','after_type','Employment Type')+opt('/lokasi','after_location','Location')+
  '<label class="lbl full">Description<textarea data-chg="pcnm" data-k="desc">'+esc(M.desc||'')+'</textarea></label></div>'+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+M.err+'</div>':'')+
  '<div class="row" style="justify-content:flex-end;margin-top:16px;gap:8px">'+B('Cancel','pcnmassx')+B('Create '+sel.length+' PCN','pcnmassok',{p:1,i:'check'})+'</div></div></div>'}

/* actions */
function trxDo(route,ids,act,reason){const c=CFG[route];let n=0;const msgs=[];
 ids.forEach(id=>{const r=rowOf(route,id);if(!r)return;
  if(act==='Delete'&&['Open','Draft'].includes(r.status)){DB[route]=DB[route].filter(x=>x!==r);n++;return}
  if(act==='Approve'&&r.status==='Open'){r.status='Approved';r.approved_at=nowS();r.approved_by=meName();n++}
  else if(act==='Unapprove'&&r.status==='Approved'){r.status='Open';r.approved_at='';r.approved_by='';n++}
  else if(act==='Cancel'&&r.status==='Open'){r.status='Canceled';r.canceled_reason=reason||'';r.canceled_by=meName();n++}
  else if(act==='Post'&&r.status==='Approved'){if(route==='/employee_movement'){const e=empBy(r.nik);if(e)r.before={jab:e.posisi,org:e.department,lvl:e.tingkat_jabatan,typ:e.tipe_karyawan,loc:e.lokasi_fisik}}
   if(TRX[route].pre)TRX[route].pre(r);r.status='Posted';r.posted_at=nowS();r.posted_by=meName();if(c.onPost){const m=c.onPost(r);if(m)msgs.push(m)}n++}
  r.updated_at=nowS();r.updated_by=meName()});
 const P=pst(route);P.sel=new Set();S.modal=null;save();render();toast(n?n+' record(s) '+({Approve:'approved',Unapprove:'returned to In Progress',Cancel:'cancelled',Delete:'deleted',Post:'posted'}[act])+'.'+(msgs.length?' '+msgs.slice(0,2).join(' '):''):'Nothing to '+act.toLowerCase()+' — check the status of the selected records.',n?undefined:'err')}
function trxAsk(route,ids,act){const T=TRX[route];
 if(act==='Cancel'){openModal({k:'pmf',t:'Cancel '+ids.length+' record(s)?',fs:'Reason*#reason:area',act:'trxcancel',ctx:{route,ids},ok:'Cancel record',d:1,i:'ban'});return}
 if(act==='Post'&&route==='/employee_termination'){const bad=ids.map(id=>rowOf(route,id)).filter(r=>r&&trmClr(r).done<4);if(bad.length){openModal({k:'confirm',t:'Clearance not complete',b:esc(bad.map(r=>r.nama_lengkap).join(', '))+' still have open clearance items. Post anyway?',ok:'Post anyway',act:'trxpostok',r:route,id:ids.join(','),i:'send'});return}}
 openModal({k:'confirm',t:act+' '+ids.length+' record(s)?',b:act==='Post'?T.postNote:act==='Delete'?'Selected records will be deleted.':'Selected records will move to '+(act==='Approve'?'Approved':'In Progress')+'.',ok:act,act:'trxok',r:route,id:act+'|'+ids.join(','),d:act==='Delete',i:act==='Post'?'send':act==='Delete'?'trash':'check'})}
PMOK.trxcancel=(o,M)=>trxDo(M.ctx.route,M.ctx.ids,'Cancel',o.reason);
Object.assign(ACT,{
 trxtab:(id,b)=>{const P=pst(b.dataset.r);P.ttab=id;P.pg=1;P.sel=new Set();render()},
 trxpg:(id,b)=>{pst(b.dataset.r).pg=+id;render()},
 trxfclr:(id,b)=>{const P=pst(b.dataset.r);P.per='';P.typ='';render()},
 trxopen:(id,b)=>{pst(b.dataset.r).det=id;render();window.scrollTo(0,0)},
 trxback:(id,b)=>{pst(b.dataset.r).det=null;render()},
 trxedit:(id,b)=>openDrawer(b.dataset.r,id),
 trxbulk:(id,b)=>{const r=b.dataset.r,P=pst(r),R=trxRows(r);trxAsk(r,[...P.sel].filter(x=>R.some(y=>String(y.id)===x)),id)},
 trxone:(id,b)=>{const r=b.dataset.r;trxAsk(r,[String(pst(r).det)],id)},
 trxok:(id,b)=>{const [a,ids]=id.split('|');trxDo(b.dataset.r,ids.split(','),a)},
 trxpostok:(id,b)=>trxDo(b.dataset.r,id.split(','),'Post'),
 trxexp:(id,b)=>{const r=b.dataset.r,T=TRX[r];offerCsv(en(CFG[r].ti),toCsv(['No.','Employee','Employee ID','Type',T.dl,'Summary','Status','Created By','Created At'],trxRows(r).map(x=>[T.no(x)].concat(T.who(x),[T.type(x),T.date(x),T.sum(x),tStat(x.status,r),x.created_by,x.created_at]))))},
 pcnmass:()=>{pst('/employee_movement').mass={sel:[],ef:'',tipe:''};render()},
 pcnmassx:()=>{pst('/employee_movement').mass=null;render()},
 pcnmassok:()=>{const P=pst('/employee_movement'),M=P.mass;if(!M.sel.length){M.err='Select at least one employee.';render();return}if(!M.tipe||!M.ef){M.err='PCN Type and Effective Date are required.';render();return}
  if(!['after_department','after_level','after_type','after_location'].some(k=>M[k])){M.err='Choose at least one proposed change.';render();return}
  const batch='M'+pad((DB['/employee_movement']||[]).filter(r=>r.batch).map(r=>r.batch).filter((v,i,a)=>a.indexOf(v)===i).length+1,3);
  M.sel.forEach(nik=>{const e=empBy(nik);addRow('/employee_movement',{nik,nama:e.nama,tipe_pcn:M.tipe,tanggal_efektif:M.ef,tanggal_awal_lokasi_fisik:M.ef,after:'',after_department:M.after_department||'',after_level:M.after_level||'',after_type:M.after_type||'',after_location:M.after_location||'',deskripsi:M.desc||'',status:'Open',batch,created_at:nowS(),created_by:meName()})});
  const n=M.sel.length;P.mass=null;P.ttab='Open';save();render();toast(n+' PCN created in batch '+batch+'. Approve and post them from In Progress.')}});
Object.assign(CHG,{
 trxf:el=>{const P=pst(el.dataset.r);P[el.dataset.k]=el.value;P.pg=1},
 trxsel:el=>{const P=pst(el.dataset.r);el.checked?P.sel.add(el.dataset.id):P.sel.delete(el.dataset.id)},
 trxall:el=>{const r=el.dataset.r,P=pst(r),R=trxRows(r),pz=pgSize(r),s0=((P.pg||1)-1)*pz;R.slice(s0,s0+pz).forEach(x=>el.checked?P.sel.add(String(x.id)):P.sel.delete(String(x.id)))},
 trmclr:el=>{const r=rowOf(el.dataset.r,el.dataset.id);r[el.dataset.k]=el.checked?'Yes':'No';save()},
 pcnm:el=>{const M=pst('/employee_movement').mass;M[el.dataset.k]=el.value;M.err=''},
 pcnmsel:el=>{const M=pst('/employee_movement').mass,k=el.dataset.id;M.sel=el.checked?M.sel.concat(M.sel.includes(k)?[]:[k]):M.sel.filter(x=>x!==k)},
 pcnmall:el=>{const P=pst('/employee_movement'),M=P.mass,E=activeEmps().filter(e=>(!M.org||e.kode_department===M.org)&&(!M.lvl||e.kode_tingkat_jabatan===M.lvl)&&(!M.loc||e.kode_lokasi_fisik===M.loc)).map(e=>e.nik);M.sel=el.checked?[...new Set(M.sel.concat(E))]:M.sel.filter(x=>!E.includes(x))}});
/* after saving a new record from the drawer, stay on the list's In Progress tab */
const _doSaveT=doSave;doSave=function(){const D=S.drawer,isT=D&&TRX[D.r];_doSaveT();if(isT&&!S.drawer){const P=pst(D.r);if(!D.id)P.ttab='Open'}};
/* dashboard: approved-but-not-posted also waits for action */
const _pendingT=pending;pending=function(){const o=_pendingT();Object.keys(TRX).forEach(r=>(DB[r]||[]).filter(x=>x.status==='Approved').forEach(x=>o.push({r,x})));return o};

/* the month filter: an empty native month box shows "--------- ----"; it shows "All months" and becomes a month picker
 * when it is clicked, and goes back to the text when it is left empty (QA, 08-12-2026) */
document.addEventListener('focusin',e=>{const t=e.target;if(!t.classList||!t.classList.contains('mo-ph')||t.type==='month')return;t.type='month';try{t.showPicker&&t.showPicker()}catch(x){}});
document.addEventListener('focusout',e=>{const t=e.target;if(t.classList&&t.classList.contains('mo-ph')&&!t.value)t.type='text'});

/* ---------- Salary by Schedule (was Recurring Income): one page per salary item, records per employee ----------
 * Same layout as Salary by Criteria; the difference is that a record belongs to an employee instead of a criteria value.
 * A record = employee, start date, end date (blank = open), every N months, amount. Records added here are in force at once
 * (status Posted); uploaded records waiting for approval are shown and can be posted from the item page. */
const SBS='/salary_by_schedule';
(function(){const c=CFG[SBS];if(!c)return;c.t='sbs37';c.ti='Salary by Schedule';
 const n=typeof IDX_R!=='undefined'&&IDX_R[SBS];if(n){n.l='Salary by Schedule'}
 if(TRX[SBS]){TRX[SBS].addL='New Salary by Schedule';TRX[SBS].title='Salary by Schedule';TRX[SBS].postNote='Posted records are paid automatically in every matching payroll period.'}})();
const sbsOk37=k=>{const m=refFind('/komponen_gaji',k);return !!m&&m.aktif!=='Inactive'&&(!riBlock37(k,null)||k===prPol().tp)};
const sbsItems37=()=>refRows('/komponen_gaji').filter(k=>sbsOk37(k.kode));
const sbsRecs37=code=>(DB[SBS]||[]).filter(s=>s.kode_komponen_gaji===code&&!['Canceled','Rejected','Draft'].includes(s.status));
const sbsRun37=(s,d)=>s.status==='Posted'&&(!s.tanggal_awal||s.tanggal_awal<=d)&&(!s.tanggal_akhir||s.tanggal_akhir>=d);
const sbsState37=s=>s.status!=='Posted'?'Pending':s.tanggal_akhir&&s.tanggal_akhir<TODAY?'Ended':s.tanggal_awal>TODAY?'Future':'Running';
const sbsDay37=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};

V.sbs37=route=>{const P=pst(route);if(P.sbk&&!sbsOk37(P.sbk)&&!sbsRecs37(P.sbk).some(x=>sbsState37(x)!=='Ended'))P.sbk=null;if(P.sbk&&refFind('/komponen_gaji',P.sbk))return sbsDetail37(route,P.sbk);P.sbk=null;
 /* an item that is not uploadable (e.g. Tunjangan Acting, now by criteria) is shown only while it still has records running or starting later; its ended records stay for payroll history */
 const used=new Set((DB[SBS]||[]).filter(s=>sbsOk37(s.kode_komponen_gaji)||!['Canceled','Rejected','Draft'].includes(s.status)&&sbsState37(s)!=='Ended').map(s=>s.kode_komponen_gaji)),q=(P.q||'').toLowerCase();
 const R=refRows('/komponen_gaji').filter(k=>used.has(k.kode)||((P.sbshow||[]).includes(k.kode)&&sbsOk37(k.kode))).filter(k=>!q||(k.kode+' '+k.nama).toLowerCase().includes(q)).sort((a,b)=>String(a.kode).localeCompare(String(b.kode)));
 const rows=R.map(k=>{const L_=sbsRecs37(k.kode),run=L_.filter(s=>sbsRun37(s,TODAY)),pend=L_.filter(s=>s.status!=='Posted').length;
  return '<tr class="clk" data-act="sbsopen" data-id="'+esc(k.kode)+'"><td><b style="font-weight:600">'+esc(k.kode)+'</b> · '+esc(k.nama)+'</td><td>'+esc(k.iod||'Income')+'</td><td>'+esc(k.metode||'')+(sbsOk37(k.kode)?'':' <span class="chip c-warn" title="Not an uploadable item: new records are not allowed here"><i></i>old records</span>')+'</td><td class="r num">'+new Set(run.map(s=>s.nik)).size+'</td><td class="r num">'+rp(run.reduce((a,s)=>a+(+s.upah_per_periode||0),0))+'</td><td class="r num">'+L_.length+'</td><td>'+(pend?'<span class="chip c-warn"><i></i>'+pend+' pending</span>':'<span class="mut small">—</span>')+'</td><td>'+ic('right',16)+'</td></tr>'}).join('');
 return ph('Salary by Schedule','Salary items paid to selected employees every N months within a date range (uploadable items). New → choose the salary item; then add the employees. Individual items go through Individual Salary Changes (SK), items by criteria through Salary by Criteria.',
  B('Template','tbtn',{i:'dl',id:'Template',r:SBS})+B('Upload','tbtn',{i:'up',id:'Upload',r:SBS})+B('Export','sbsexp',{i:'dl'})+B('New','sbsnew',{p:1,i:'plus'}))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q||'')+'" placeholder="Search salary item…" aria-label="Search"></label><span class="mut small">'+R.length+' salary item(s) · click a row to see the employees</span></div>'+
  '<div class="tw"><table><thead><tr><th>Salary Item</th><th>Type</th><th>Method</th><th class="r">Employees (today)</th><th class="r">Amount per period (today)</th><th class="r">Records</th><th>Approval</th><th style="width:1%"></th></tr></thead><tbody>'+
  (rows||'<tr><td colspan="8" class="empty">No salary by schedule yet. Click New.</td></tr>')+'</tbody></table></div></section>'};
ACT.sbsopen=id=>{const P=pst(SBS);P.sbk=id;P.sbtab='Running';P.sbq='';P.sbnew={};P.sbed=null;P.pg=1;render();window.scrollTo(0,0)};
ACT.sbsback=()=>{const P=pst(SBS);P.sbk=null;P.sbed=null;render()};
ACT.sbsnew=()=>{const used=new Set((DB[SBS]||[]).map(s=>s.kode_komponen_gaji)),L_=sbsItems37().filter(k=>!used.has(k.kode));
 S.modal={k:'info',t:'New Salary by Schedule',w:520,b:'<label class="lbl" for="sbsi">Salary Item<span class="req"> *</span><select id="sbsi"><option value="">Select salary item</option>'+L_.map(k=>'<option value="'+esc(k.kode)+'">'+esc(k.kode+' - '+k.nama)+(k.kode===prPol().tp?' (foreign workers only)':'')+'</option>').join('')+'</select></label>'+
  '<p class="mut small" style="margin:8px 0 0">Only uploadable items are listed. Items already set up are in the list: open them to add employees.</p>'+
  '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px">'+B('Cancel','mclose')+B('Continue','sbsnewok',{p:1,i:'check'})+'</div>'};render()};
ACT.sbsnewok=()=>{const k=($('#sbsi')||{}).value;if(!k){toast('Choose the salary item.','err');return}const P=pst(SBS);P.sbshow=(P.sbshow||[]).concat(k);S.modal=null;ACT.sbsopen(k)};
ACT.sbsexp=()=>offerCsv('Salary by Schedule',toCsv(['Salary Item','Item Name','Employee ID','Name','Start Date','End Date','Every (months)','Amount','Status'],(DB[SBS]||[]).filter(s=>!['Canceled','Rejected','Draft'].includes(s.status)).map(s=>[s.kode_komponen_gaji,s.nama_komponen_gaji,s.nik,s.nama_lengkap,s.tanggal_awal,s.tanggal_akhir||'',s.interval_per_periode||1,s.upah_per_periode,s.status])));

function sbsDetail37(route,code){const P=pst(route),k=refFind('/komponen_gaji',code),tp=code===prPol().tp,tab=P.sbtab||'Running',q=(P.sbq||'').toLowerCase(),nw=P.sbnew||(P.sbnew={});
 const all=sbsRecs37(code),cnt={Running:0,Future:0,Ended:0,Pending:0};all.forEach(s=>cnt[sbsState37(s)]++);
 const R=all.filter(s=>tab==='All'||sbsState37(s)===tab).filter(s=>!q||(s.nik+' '+(s.nama_lengkap||'')).toLowerCase().includes(q)).sort((a,b)=>String(a.nama_lengkap||'').localeCompare(String(b.nama_lengkap||''))||String(b.tanggal_awal).localeCompare(String(a.tanggal_awal)));
 const pg=pager(route,R.length),E=activeEmps().filter(e=>!tp||e.tenaga_asing==='Yes');
 const head='<div class="row jb" style="margin-bottom:14px;gap:10px;flex-wrap:wrap"><button class="btn" data-act="sbsback">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+sbsHead37(R)+(cnt.Pending?B('Post '+cnt.Pending+' pending','sbspostall',{p:1,i:'send',id:code}):'')+'</div></div>'+
  '<section class="card" style="padding:16px 20px;margin-bottom:16px"><div class="row" style="gap:28px;flex-wrap:wrap"><div><div class="mut small">Salary Item</div><b style="font-size:16px">'+esc(code+' · '+(k.nama||''))+'</b></div><div><div class="mut small">Type</div><b>'+esc(k.iod||'Income')+'</b></div><div><div class="mut small">Method</div><b>'+esc(k.metode||'')+'</b></div><div><div class="mut small">Basis</div><b>By employee</b></div>'+
  (!sbsOk37(code)?'<div><div class="mut small">Note</div><b>'+esc(riBlock37(code,null))+'</b><div class="mut small">Old records stay paid until their end date; set an end date to stop them.</div></div>':'')+(tp?'<div><div class="mut small">Who</div><b>Foreign workers (TKA) only</b><div class="mut small">paid as uploaded, no TP %</div></div>':'')+'</div></section>'+
  '<div class="seg" style="margin-bottom:12px">'+[['Running','Running'],['Future','Starts later'],['Ended','Ended'],['Pending','Waiting approval'],['All','All']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-act="sbstab" data-id="'+t[0]+'">'+t[1]+' ('+(t[0]==='All'?all.length:cnt[t[0]])+')</button>').join('')+'</div>';
 const dl='<datalist id="sbsemp">'+E.map(e=>'<option value="'+esc(e.nik+' - '+e.nama)+'">').join('')+'</datalist>';
 const addRow='<tr class="kg-new"><td>'+ic('plus',14)+'</td><td colspan="2"><input list="sbsemp" id="sbsn_e" value="'+esc(nw.e||'')+'" placeholder="Type employee ID or name" style="width:100%;min-width:220px" aria-label="Employee"></td>'+
  '<td><input type="date" id="sbsn_a" value="'+esc(nw.a||PERIOD+'-01')+'" aria-label="Start date"></td><td><input type="date" id="sbsn_z" value="'+esc(nw.z||'')+'" aria-label="End date (blank = open)" title="Blank = no end"></td>'+
  '<td class="r"><input type="number" id="sbsn_i" min="1" step="1" value="'+esc(nw.i||1)+'" style="width:70px;text-align:right" aria-label="Every N months"></td><td class="r"><input data-money type="number" id="sbsn_v" min="0" step="1" value="'+esc(nw.v||'')+'" placeholder="Amount" style="width:150px;text-align:right" aria-label="Amount"></td><td colspan="2">'+B('Add','sbsadd',{sm:1,p:1,i:'plus',id:code})+'</td></tr>';
 const body=R.slice(pg.s,pg.s+pg.n).map(s=>{const ed=P.sbed===String(s.id),st=sbsState37(s);
  return '<tr><td></td><td><b style="font-weight:600">'+esc(s.nama_lengkap||(empBy(s.nik)||{}).nama||'')+'</b></td><td class="mut">'+esc(s.nik)+'</td><td>'+dfmt(s.tanggal_awal)+'</td>'+
   (ed?'<td><input type="date" id="sbse_z" value="'+esc(s.tanggal_akhir||'')+'" aria-label="End date"></td><td class="r num">'+(s.interval_per_periode||1)+'</td><td class="r"><input data-money type="number" id="sbse_v" min="0" step="1" value="'+esc(s.upah_per_periode)+'" style="width:150px;text-align:right" aria-label="New amount"><div class="mut small">new amount from <input type="date" id="sbse_r" value="'+esc(s.tanggal_awal>PERIOD+'-01'?s.tanggal_awal:PERIOD+'-01')+'" style="width:140px" aria-label="Revision date"></div></td><td>'+chipFor(st==='Pending'?s.status:st)+'</td><td style="white-space:nowrap">'+B('Save','sbsedok',{sm:1,p:1,i:'check',id:s.id})+B('Cancel','sbsedx',{sm:1})+'</td></tr>'
   :'<td>'+(s.tanggal_akhir?dfmt(s.tanggal_akhir):'<span class="mut">open</span>')+'</td><td class="r num">'+(s.interval_per_periode||1)+'</td><td class="r num"><b>'+rp(s.upah_per_periode)+'</b></td><td>'+(st==='Pending'?tChip(s.status,SBS):'<span class="chip'+(st==='Running'?' c-ok':'')+'"><i></i>'+esc(st==='Future'?'Starts later':st)+'</span>')+'</td>'+
    '<td style="white-space:nowrap">'+sbsBtn37(s)+(st==='Ended'?'':'<button class="icb" data-act="sbsed" data-id="'+s.id+'" aria-label="Edit record" title="Edit amount or end date">'+ic('edit',16)+'</button>')+'<button class="icb del" data-act="sbsdel" data-id="'+s.id+'" aria-label="Delete record" title="Delete record">'+ic('trash',16)+'</button></td></tr>')}).join('');
 return head+dl+'<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input data-chg="sbsq" value="'+esc(P.sbq||'')+'" placeholder="Search employee…" aria-label="Search employee"></label><span class="mut small">'+R.length+' record(s) · add an employee in the first row; records added here are in force at once</span></div>'+
  '<div class="tw"><table class="nogrid kg-t"><thead><tr><th style="width:1%"></th><th>Employee</th><th>Employee ID</th><th>Start Date</th><th>End Date</th><th class="r">Every (months)</th><th class="r" style="width:190px">Amount (Rp)</th><th>Status</th><th style="width:1%"></th></tr></thead><tbody>'+
  addRow+(body||'<tr><td colspan="9" class="empty">No record here. Add an employee in the first row'+(tab!=='All'?' or look in another tab':'')+'.</td></tr>')+'</tbody></table></div>'+pg.html+'</section>'}
CHG.sbsq=el=>{const P=pst(SBS);P.sbq=el.value;P.pg=1;render()};
ACT.sbstab=id=>{const P=pst(SBS);P.sbtab=id;P.pg=1;P.sbed=null;render()};
const sbsNik37=v=>{const s=String(v||'').trim(),m=s.match(/^(\S+)\s+-\s+/),nik=m?m[1]:s;return empBy(nik)?nik:((EMP().find(e=>String(e.nama||'').toUpperCase()===s.toUpperCase())||{}).nik||'')};
ACT.sbsadd=code=>{const P=pst(SBS),g=id=>(($('#'+id)||{}).value||'').trim(),nw=P.sbnew={e:g('sbsn_e'),a:g('sbsn_a'),z:g('sbsn_z'),i:g('sbsn_i')||'1',v:g('sbsn_v')};
 const nik=sbsNik37(nw.e),e=nik&&empBy(nik),err=m=>{toast(m,'err');render()};
 if(!e)return err('Choose an employee from the list.');if(!nw.a)return err('Fill the start date.');if(nw.z&&nw.z<nw.a)return err('The end date is before the start date.');
 if(!Number.isInteger(+nw.i)||+nw.i<1)return err('Every (months) must be 1 or more.');if(nw.v===''||!Number.isInteger(+nw.v)||+nw.v<0)return err('The amount must be a whole number (Rp).');
 const vals={nik,kode_komponen_gaji:code,tanggal_awal:nw.a,tanggal_akhir:nw.z,interval_per_periode:+nw.i,upah_per_periode:+nw.v},V_=validate(SBS,Object.assign({},vals),null);
 const bad=Object.keys(V_).filter(k=>k!=='tanggal_akhir'&&k!=='nomor');if(bad.length)return err(String(V_[bad[0]]).replace(/<[^>]+>/g,''));
 const over=sbsRecs37(code).find(s=>s.nik===nik&&s.status==='Posted'&&(!s.tanggal_akhir||s.tanggal_akhir>=nw.a)&&(!nw.z||s.tanggal_awal<=nw.z));
 if(over)return err(e.nama+' already has '+code+' from '+dfmt(over.tanggal_awal)+(over.tanggal_akhir?' to '+dfmt(over.tanggal_akhir):'')+'. Edit that record (amount or end date) instead.');
 const r=addRow(SBS,{nik,nama_lengkap:e.nama,kode_komponen_gaji:code,nama_komponen_gaji:nmOf('/komponen_gaji',code),tanggal_awal:nw.a,tanggal_akhir:nw.z,interval_per_periode:+nw.i,upah_per_periode:+nw.v,status:'Posted',aktif:'Active',posted_at:nowS(),posted_by:meName(),created_at:nowS(),created_by:meName()});
 audit({action:'Create',route:SBS,record:code+' '+nik,detail:rp(+nw.v)+' from '+nw.a});P.sbnew={};P.sbtab=sbsState37(r);save();render();toast(code+' added for '+e.nama+'.')};
ACT.sbsed=id=>{pst(SBS).sbed=String(id);render();setTimeout(()=>{const i=document.getElementById('sbse_v');if(i){i.focus();i.select()}},0)};
ACT.sbsedx=()=>{pst(SBS).sbed=null;render()};
ACT.sbsedok=id=>{const s=rowOf(SBS,id),P=pst(SBS);if(!s)return;const v=(($('#sbse_v')||{}).value||'').trim(),z=(($('#sbse_z')||{}).value||'').trim(),rev=(($('#sbse_r')||{}).value||'').trim();
 if(v===''||!Number.isInteger(+v)||+v<0){toast('The amount must be a whole number (Rp).','err');return}if(z&&z<s.tanggal_awal){toast('The end date is before the start date.','err');return}
 const chg=+v!==+s.upah_per_periode;
 if(chg&&s.status==='Posted'&&rev&&rev>s.tanggal_awal){if(z&&rev>z){toast('The new amount starts after the end date.','err');return}
  const old=s.tanggal_akhir;s.tanggal_akhir=sbsDay37(rev,-1);s.updated_at=nowS();s.updated_by=meName();
  addRow(SBS,{nik:s.nik,nama_lengkap:s.nama_lengkap,kode_komponen_gaji:s.kode_komponen_gaji,nama_komponen_gaji:s.nama_komponen_gaji,tanggal_awal:rev,tanggal_akhir:z||old||'',interval_per_periode:s.interval_per_periode||1,upah_per_periode:+v,status:'Posted',aktif:'Active',posted_at:nowS(),posted_by:meName(),created_at:nowS(),created_by:meName()});
  audit({action:'Edit',route:SBS,record:s.kode_komponen_gaji+' '+s.nik,detail:rp(s.upah_per_periode)+' → '+rp(+v)+' from '+rev})}
 else{s.upah_per_periode=+v;s.tanggal_akhir=z;s.updated_at=nowS();s.updated_by=meName();audit({action:'Edit',route:SBS,record:s.kode_komponen_gaji+' '+s.nik,detail:'Amount '+rp(+v)+', end '+(z||'open')})}
 P.sbed=null;save();render();toast('Record saved.')};
ACT.sbsdel=id=>{const s=rowOf(SBS,id);if(!s)return;S.modal={k:'confirm',t:'Delete this record?',b:esc((s.nama_lengkap||s.nik)+' · '+s.kode_komponen_gaji+' · '+rp(s.upah_per_periode)+' from '+dfmt(s.tanggal_awal))+'. Payroll periods not yet posted will no longer include it. To stop it from a date instead, use Edit and set the end date.',ok:'Delete',act:'sbsdelok',id:s.id,d:1,i:'trash'};render()};
ACT.sbsdelok=id=>{const s=rowOf(SBS,id);S.modal=null;if(s){DB[SBS]=(DB[SBS]||[]).filter(x=>x!==s);audit({action:'Delete',route:SBS,record:s.kode_komponen_gaji+' '+s.nik,detail:rp(s.upah_per_periode)+' from '+s.tanggal_awal})}save();render();toast('Record deleted.')};
ACT.sbspostall=code=>{const L_=sbsRecs37(code).filter(s=>s.status!=='Posted');if(!L_.length)return;
 L_.filter(s=>s.status==='Open').forEach(s=>{s.status='Approved';s.approved_at=nowS();s.approved_by=meName()});trxDo(SBS,L_.map(s=>s.id),'Post');pst(SBS).sbtab='Running';save();render();toast(L_.length+' record(s) posted.')};

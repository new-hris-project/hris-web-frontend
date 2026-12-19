/* ===== Time Management and Leave on the ESS data, as in the old HRIS app (the user, 11-12-2026) =====
   The mobile app reads these ESS tables, so HRIS manages them there (no copy in HRIS): /hris-api/time-ess/ (TimeEssController) runs the
   old API for the signed-in user; the right is the menu and its buttons in User Group.
   - Shift Setting (/ess_shift): a shift, its 7 days and the locations that use it (old app master/shift, api-hris ShiftController).
   - Activity (/ess_activity): in 98 (BTM, px 'time').
   - Attendance Correction Setting: how far back and how many days per month employees of a company may correct attendance in ESS.
   - Leave Regulation (/leave_regulation, new): the entitlement per company or business group (A5-53; a company's own row
     wins), grade group and years of service (trn_batas_plafon_cuti);
     Annual Leave Posting and the mobile app use it. The old app had no screen for it.
   - Mass Leave (Cuti Bersama) of ESS (old app configuration/mass_leave): Holiday rows give the day off, Record only rows change nothing.
   - Annual Leave Posting: the leave periods of ESS (trn_plafon_cuti), the balances the employees see in the app.
   - Adjust Leave Entitlement: Post adds whole days (minus takes away) to the entitlement of the year in ESS (trn_plafon_cuti.penyesuaian),
     Unpost takes them back; no balance check (the user, 11-12-2026). */
const timeApi=(m,p,b)=>legacyApi('time-ess',m,p,b);
{const SH='/ess_shift',AC='/ess_attendance_correction_setting',LR='/leave_regulation',ML='/ess_mass_leave',GL='/generate_cuti',LA='/leave_adjust';
 const MINE=[SH,AC,LR,ML];
 L(LR,{t:'xml',ti:'Leave Regulation',c:'',f:''});navAdd30('lv-s',N('Leave Regulation',LR),1);XNEW.push(LR);
 /* Unpaid Leave Approval (the user, 12-12-2026): a right, not a screen. The Approve button makes the user an approver of the
    unpaid (potong gaji) days of a leave, after the superior, for the employees of their data scope (any position; one of them
    is enough). User Group lists it; the sidebar does not. */
 const UA='/unpaid_leave_approval';
 L(UA,{ti:'Unpaid Leave Approval',c:'',f:''});navAdd30('lv-s',Object.assign(N('Unpaid Leave Approval (right)',UA),{sbHide:1}));LIVE.add(UA);if(IDX_R[UA])IDX_R[UA].hid=0;
 /* Debt Leave (A5-54, 19-12-2026): may employees of a company borrow leave of the next period, and how many days at most */
 const DL='/debt_leave';L(DL,{t:'xml',ti:'Debt Leave',c:'',f:''});navAdd30('lv-s',N('Debt Leave',DL),1);XNEW.push(DL);MINE.push(DL);
 /* Extend Annual Leave (A5-52, 19-12-2026) */
 const EX='/leave_extend';L(EX,{t:'xml',ti:'Extend Annual Leave',c:'',f:''});navAdd30('lv-a',N('Extend Annual Leave',EX),1);XNEW.push(EX);MINE.push(EX);
 MINE.forEach(r=>{LIVE.add(r);if(IDX_R[r])IDX_R[r].hid=0});
 if(IDX_R[SH])IDX_R[SH].l='Shift Setting';
 const load=r=>{xp(r).st='';render()};
 const ymd=d=>{const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
 const today=()=>ymd(new Date());
 const dmy=v=>v?String(v).slice(0,10).split('-').reverse().join('-'):'';
 const pager=(r,P,res)=>{const pages=Math.max(1,+res.total_page||1),pg=+res.current_page||P.pg;
  return '<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px;align-items:center"><label class="mut small">Rows per page <select data-chg="teper" data-r="'+esc(r)+'">'+[10,25,50,100].map(n=>'<option'+(P.per===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="row" style="gap:8px;align-items:center">'+(pg>1?B('Previous','tepg',{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','tepg',{sm:1,id:r+'|'+(pg+1)}):'')+'</span></div>'};
 const search=(r,P,ph_)=>'<input type="search" placeholder="'+esc(ph_)+'" value="'+esc(P.q||'')+'" data-recinp="teq" data-r="'+esc(r)+'" aria-label="Search" style="min-width:260px">';
 RECINP.teq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load(r)},400)};
 CHG.teper=el=>{const r=el.dataset.r,P=xp(r);P.per=+el.value;P.pg=1;load(r)};
 ACT.tepg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;load(r)};
 const init=P=>{if(!P.per){P.per=10;P.pg=1}};
 const note=t=>'<div class="card" role="note" style="padding:10px 14px;margin-bottom:10px;font-size:13px">'+t+'</div>';
 const warn=t=>'<div class="card" role="note" style="padding:10px 14px;margin-bottom:10px;background:#FFFBEB;border-color:#FDE68A;color:#92400E;font-size:13px">'+t+'</div>';
 const err=M=>M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'';
 const dlg=(w,title,sub,body,foot)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(title)+'</h2>'+
  '<p class="mut small" style="margin:4px 0 12px">'+esc(sub)+'</p>'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 const req='<span class="req" aria-hidden="true">*</span>';

 /* ---------- Shift Setting ---------- */
 const DAYS=[['Monday','Monday'],['Tuesday','Tuesday'],['Wednesday','Wednesday'],['Thursday','Thursday'],['Friday','Friday'],['Saturday','Saturday'],['Sunday','Sunday']];
 const hm=t=>t?String(t).slice(0,5):'';
 const mins=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
 const dur=(a,b)=>{a=mins(a);b=mins(b);if(a==null||b==null||a===b)return '';const d=b>a?b-a:b+1440-a,t=Math.floor(d/60)+'h'+(d%60?' '+d%60+'m':'');return b>a?t:t+' (overnight)'};
 const summary=det=>{const W=DAYS.map(([h])=>det.find(d=>d.hari===h)||{hari:h}),parts=[];let i=0;
  while(i<7){const d=W[i];if(!d.waktu_masuk&&!d.waktu_keluar){i++;continue}let j=i;while(j+1<7&&W[j+1].waktu_masuk===d.waktu_masuk&&W[j+1].waktu_keluar===d.waktu_keluar)j++;
   const a=W[i].hari.slice(0,3),b=W[j].hari.slice(0,3);parts.push((i===j?a:a+'–'+b)+' '+hm(d.waktu_masuk)+'–'+hm(d.waktu_keluar));i=j+1}
  return parts.length?parts.join(' · '):'All days off'};
 const shView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{const q=['page='+p.pg,'limit='+p.per];if(p.q)q.push('text='+encodeURIComponent(p.q));p.res=await timeApi('GET','ess_shift?'+q.join('&'))}))return xWait(r,'Shift Setting','');
  const res=P.res||{},rows=res.data||[],canEd=xBtn(r,'Edit'),canDel=xBtn(r,'Delete');
  const tr=(x,i)=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc(x.nama||'')+'</td><td class="small">'+esc(summary(x.detail||[]))+'</td><td class="small">'+((x.lokasi||[]).length?(x.lokasi||[]).map(l=>esc(l.nama_lokasi||l.kode_lokasi)+' <span class="mut">'+esc(l.kode_lokasi)+'</span>').join('<br>'):'<span class="mut">—</span>')+'</td>'+
   '<td class="r" style="white-space:nowrap">'+(canEd?B('Edit','tshed',{sm:1,id:i}):'')+(canDel?B('Delete','tshdel',{sm:1,d:1,id:i}):'')+'</td></tr>';
  return ph('Shift Setting','Shifts, their weekly schedule and the locations that use them. The mobile app reads them for attendance.')+
   '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center">'+search(r,P,'Search shift or location...')+'<span style="flex:1"></span>'+(xBtn(r,'Add')?B('Add Shift','tshadd',{p:1,i:'plus'}):'')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Kode'],['Nama'],['Weekly Schedule'],['Locations'],['',1]],rows.map(tr),P.q?'No shift matches the search.':'No shift yet.')+'</section>'+pager(r,P,res)};
 const shOpen=x=>{const det=DAYS.map(([h])=>{const d=(x&&x.detail||[]).find(z=>z.hari===h);return {hari:h,in:hm(d&&d.waktu_masuk),out:hm(d&&d.waktu_keluar)}});
  if(!x)det.forEach((d,i)=>{if(i<5){d.in='08:00';d.out='17:00'}});
  const M={k:'tsh',x,v:{kode:x?x.kode:'',nama:x?x.nama||'':''},det,lok:(x&&x.lokasi||[]).map(l=>({kode:l.kode_lokasi,nama:l.nama_lokasi||l.kode_lokasi})),taken:null,err:''};openModal(M);
  timeApi('GET','ess_shift_assignment').then(j=>{M.taken={};(j.data||[]).forEach(a=>{M.taken[a.kode_lokasi]=a})},()=>{M.taken={}})};
 ACT.tshadd=()=>shOpen(null);
 ACT.tshed=i=>{const x=((xp(SH).res||{}).data||[])[+i];if(x)shOpen(x)};
 ACT.tshdel=i=>{const x=((xp(SH).res||{}).data||[])[+i];if(!x)return;
  if((x.lokasi||[]).length)return openModal({k:'info',t:'Shift still has locations',b:'Remove its '+x.lokasi.length+' location(s) in Edit first, or give them another shift.'});
  openModal({k:'confirm',t:'Delete Shift',b:'Delete shift "'+esc(x.nama||x.kode)+'" ('+esc(x.kode)+')?',ok:'Delete',act:'tshdelok',id:x.kode,d:1,i:'trash'})};
 ACT.tshdelok=kode=>{S.modal=null;srvWork('Deleting…',async()=>{try{const j=await timeApi('DELETE','ess_shift',{kode});toast(j.message||'Deleted');load(SH)}catch(e){toast(e.message,'err');render()}})};
 const shModal=M=>{const edit=!!M.x,dis=d=>!d.in&&!d.out;
  const rows=M.det.map((d,i)=>{const off=d.off===true||(d.off===undefined&&dis(d));
   return '<tr><td>'+esc(d.hari)+'</td><td><select data-chg="tshtype" data-id="'+i+'" aria-label="'+esc(d.hari)+' type"><option value="w"'+(off?'':' selected')+'>Work</option><option value="o"'+(off?' selected':'')+'>Day off</option></select></td>'+
    '<td><input type="time" data-chg="tshtime" data-id="'+i+'|in" value="'+esc(d.in)+'" aria-label="'+esc(d.hari)+' clock-in"'+(off?' disabled':'')+'></td><td><input type="time" data-chg="tshtime" data-id="'+i+'|out" value="'+esc(d.out)+'" aria-label="'+esc(d.hari)+' clock-out"'+(off?' disabled':'')+'></td>'+
    '<td class="mut small">'+(off?'—':esc(dur(d.in,d.out)))+'</td></tr>'}).join('');
  const lok=M.lok.length?'<div class="row" style="gap:6px;flex-wrap:wrap">'+M.lok.map((l,i)=>'<span class="chip" style="gap:6px">'+esc(l.nama)+' <span class="mut small">'+esc(l.kode)+'</span><button type="button" class="btn sm" data-act="tshlrm" data-id="'+i+'" aria-label="Remove '+esc(l.nama)+'">×</button></span>').join('')+'</div>'
   :'<div class="mut small">No location yet. New employees of a location without a shift cannot be approved.</div>';
  const body='<h3 style="font-size:14px;margin:0 0 8px">1 · Shift</h3><div class="fg"><label class="lbl" for="tsh_k"><span>Kode '+(edit?'':req)+'</span><input id="tsh_k" data-recinp="tshv" data-k="kode" maxlength="3" placeholder="e.g. S10" value="'+esc(M.v.kode)+'"'+(edit?' readonly':'')+'></label>'+
   '<label class="lbl" for="tsh_n"><span>Nama '+req+'</span><input id="tsh_n" data-recinp="tshv" data-k="nama" maxlength="50" placeholder="e.g. Corporate Office" value="'+esc(M.v.nama)+'"></label></div>'+
   '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px"><h3 style="font-size:14px;margin:0">2 · Weekly Schedule</h3>'+B('Copy Monday to Tue–Fri','tshcopy',{sm:1})+'</div>'+
   '<div class="tw"><table><thead><tr><th>Day</th><th>Type</th><th>Clock-in</th><th>Clock-out</th><th>Hours</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px"><h3 style="font-size:14px;margin:0">3 · Locations</h3>'+B('Add Location','tshladd',{sm:1,i:'plus',dis:!M.taken})+'</div>'+
   '<p class="mut small" style="margin:0 0 6px">One location has one shift. A new employee gets the shift of the physical location of their position. Removing a location does not change the shift of employees who already work there.</p>'+lok+err(M);
  return dlg(760,edit?'Edit Shift':'Add Shift','Shift, its weekly schedule and the locations that use it',body,B('Cancel','mclose')+B(edit?'Save Changes':'Save','tshsave',{p:1,i:'check'}))};
 RECINP.tshv=el=>{const M=S.modal;if(M&&M.k==='tsh')M.v[el.dataset.k]=el.value};
 CHG.tshtype=el=>{const M=S.modal,d=M.det[+el.dataset.id];if(el.value==='o'){d.off=true;d.in='';d.out=''}else{d.off=false;const ref=M.det.find(z=>z.in&&z.out);d.in=ref?ref.in:'08:00';d.out=ref?ref.out:'17:00'}render()};
 CHG.tshtime=el=>{const M=S.modal,[i,k]=el.dataset.id.split('|');M.det[+i][k]=el.value;render()};
 ACT.tshcopy=()=>{const M=S.modal,m=M.det[0];for(let i=1;i<5;i++){M.det[i].in=m.in;M.det[i].out=m.out;M.det[i].off=!m.in&&!m.out}render()};
 ACT.tshlrm=i=>{S.modal.lok.splice(+i,1);render()};
 ACT.tshladd=()=>{const M=S.modal;
  recPick({t:'Select Location',search:async q=>((await timeApi('GET','lokasi?page=1&limit=30'+(q?'&text='+encodeURIComponent(q):''))).data||[])
    .filter(l=>!M.lok.some(z=>z.kode===l.kode)).map(l=>{const o=M.taken&&M.taken[l.kode],busy=o&&(!M.x||o.kode_shift!==M.x.kode);
     return [String(l.kode),(l.nama||l.kode)+' ('+l.kode+')'+(busy?' · already uses shift '+o.kode_shift+(o.nama_shift?' – '+o.nama_shift:''):'')]}),
   done:(v,l)=>{const o=M.taken&&M.taken[v];if(o&&(!M.x||o.kode_shift!==M.x.kode)){toast('This location already uses shift '+o.kode_shift+'. Remove it there first.','err');return}
    M.lok.push({kode:v,nama:l.replace(/\s*\([^)]*\)$/,'')});render()}})};
 ACT.tshsave=()=>{const M=S.modal,edit=!!M.x;document.querySelectorAll('[data-recinp="tshv"]').forEach(el=>{M.v[el.dataset.k]=el.value});
  const k=M.v.kode.trim(),n=M.v.nama.trim();let e='';
  if(!edit&&!k)e='Kode is required';else if(!edit&&k.length>3)e='Kode must be at most 3 characters';else if(!edit&&!/^[A-Za-z0-9_-]+$/.test(k))e='Kode may only contain letters, numbers, - _ (no spaces)';
  else if(!n)e='Name is required';else if(n.length>50)e='Name must be at most 50 characters';
  else{const bad=M.det.find(d=>!(d.off===true||(!d.in&&!d.out))&&(!d.in||!d.out));if(bad)e=bad.hari+': fill in the clock-in and the clock-out, or make it a day off'}
  if(e){M.err=e;render();return}
  const body={kode:edit?M.x.kode:k,nama:n,detail:M.det.map(d=>{const off=d.off===true||(!d.in&&!d.out);return {hari:d.hari,waktu_masuk:off?null:d.in+':00',waktu_keluar:off?null:d.out+':00'}}),lokasi:M.lok.map(l=>l.kode)};
  srvWork('Saving…',async()=>{try{const j=await timeApi(edit?'PUT':'POST','ess_shift',body);S.modal=null;toast(j.message||'Shift saved');load(SH)}catch(x){M.err=x.message;render()}})};

 /* ---------- Attendance Correction Setting ---------- */
 const acView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{const q=['page='+p.pg,'limit='+p.per,'aktif=1'];if(p.q)q.push('text='+encodeURIComponent(p.q));p.res=await timeApi('GET','perusahaan?'+q.join('&'))}))return xWait(r,'Attendance Correction Setting','');
  const res=P.res||{},rows=res.data||[],canEd=xBtn(r,'Edit');
  const tr=(x,i)=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc(x.nama||'')+'</td><td>'+esc(x.nama_grup_bisnis||'')+'</td><td>'+esc((x.maks_hari_kerja_backdate_absen??14)+' working days')+'</td>'+
   '<td>'+(x.maks_koreksi_absen_per_bulan==null?'No limit':esc(x.maks_koreksi_absen_per_bulan+' days / month'))+'</td><td class="r">'+(canEd?B('Edit','taced',{sm:1,id:i}):'')+'</td></tr>';
  return ph('Attendance Correction Setting','How far back and how many days per month employees of each company may correct attendance in ESS')+
   '<div class="row" style="gap:8px;margin-bottom:10px">'+search(r,P,'Search company...')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Kode'],['Perusahaan'],['Group Bisnis'],['Max Days Back'],['Max Corrections'],['',1]],rows.map(tr),P.q?'No company matches the search.':'No company yet.')+'</section>'+pager(r,P,res)};
 ACT.taced=i=>{const x=((xp(AC).res||{}).data||[])[+i];if(!x)return;openModal({k:'tac',x,v:{b:String(x.maks_hari_kerja_backdate_absen??14),c:x.maks_koreksi_absen_per_bulan==null?'':String(x.maks_koreksi_absen_per_bulan)},err:''})};
 const acModal=M=>dlg(640,'Edit Attendance Correction Setting','Rules for employees of this company when they apply an attendance correction in ESS',
  '<div class="fg"><label class="lbl" style="grid-column:1/-1"><span>Perusahaan</span><input value="'+esc((M.x.nama||'-')+'  ('+M.x.kode+')')+'" readonly></label>'+
  '<label class="lbl" for="tac_b"><span>Max days back (working days) '+req+'</span><input id="tac_b" data-recinp="tacv" data-k="b" inputmode="numeric" maxlength="3" placeholder="e.g. 14" value="'+esc(M.v.b)+'"></label>'+
  '<label class="lbl" for="tac_c"><span>Max corrected days per month</span><input id="tac_c" data-recinp="tacv" data-k="c" inputmode="numeric" maxlength="2" placeholder="Empty = no limit" value="'+esc(M.v.c)+'"></label></div>'+
  '<p class="mut small" style="margin:8px 0 0">Max days back counts working days back from today. Weekends, holidays and non-working shift days are skipped. Correction is only for days before today. Only days approved by the superior count toward the monthly limit, and a month whose salary is posted can no longer be corrected.</p>'+err(M),
  B('Cancel','mclose')+B('Save Changes','tacsave',{p:1,i:'check'}));
 RECINP.tacv=el=>{const M=S.modal;if(M&&M.k==='tac')M.v[el.dataset.k]=el.value};
 ACT.tacsave=()=>{const M=S.modal;document.querySelectorAll('[data-recinp="tacv"]').forEach(el=>{M.v[el.dataset.k]=el.value});
  const b=M.v.b.trim(),c=M.v.c.trim();let e='';
  if(!b)e='Max days back is required';else if(!/^\d+$/.test(b))e='Max days back: must be a whole number, 0 or more';else if(+b>365)e='Max days back: must be at most 365';
  else if(c&&!/^\d+$/.test(c))e='Max corrected days per month: must be a whole number, 0 or more (leave empty for no limit)';else if(c&&+c>31)e='Max corrected days per month: must be at most 31';
  if(e){M.err=e;render();return}
  srvWork('Saving…',async()=>{try{await timeApi('PUT','perusahaan_backdate_absen',{kode:M.x.kode,maks_hari_kerja_backdate_absen:+b});
    await timeApi('PUT','perusahaan_maks_koreksi_absen',{kode:M.x.kode,maks_koreksi_absen_per_bulan:c===''?null:+c});
    S.modal=null;toast('Attendance correction setting saved');load(AC)}catch(x){M.err=x.message;render()}})};

 /* ---------- Debt Leave ---------- */
 const dlView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{p.res=await sapi('GET','leave-debt?page='+p.pg+'&limit='+p.per+(p.q?'&search='+encodeURIComponent(p.q):''))}))return xWait(r,'Debt Leave','');
  const res=P.res||{},rows=res.rows||[],canEd=xBtn(r,'Edit');
  return ph('Debt Leave','May employees borrow annual leave of the next period when their balance is used up, and how many days at most. Mobile ESS and Schedule Leave & Absence follow it at once.')+
   '<div class="row" style="gap:8px;margin-bottom:10px">'+search(r,P,'Search company...')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Code'],['Company'],['Borrowing'],['Maximum'],['',1]],rows.map((x,i)=>'<tr><td class="mut">'+esc(x.company)+'</td><td>'+esc(x.name)+'</td><td><span class="chip '+(x.allowed?'c-ok':'')+'"><i></i>'+(x.allowed?'Allowed':'Not allowed')+'</span></td><td>'+(x.allowed?esc(x.max_days)+(x.max_days===1?' day':' days'):'-')+'</td><td class="r">'+(canEd?B('Edit','tdled',{sm:1,id:i}):'')+'</td></tr>'),P.q?'No company matches the search.':'No company yet.')+'</section>'+pager(r,P,res)};
 ACT.tdled=i=>{const x=((xp(DL).res||{}).rows||[])[+i];if(!x)return;openModal({k:'tdl',x,v:{on:x.allowed?'1':'0',n:x.allowed?String(x.max_days):''},err:''})};
 const dlModal=M=>dlg(560,'Edit Debt Leave',M.x.name+' ('+M.x.company+')',
  '<div class="fg"><label class="lbl" for="tdl_on"><span>Allow borrowing '+req+'</span><select id="tdl_on" data-chg="tdlon"><option value="1"'+(M.v.on==='1'?' selected':'')+'>Yes</option><option value="0"'+(M.v.on==='0'?' selected':'')+'>No</option></select></label>'+
  (M.v.on==='1'?'<label class="lbl" for="tdl_n"><span>Maximum days '+req+'</span><input id="tdl_n" data-recinp="tdlv" inputmode="numeric" maxlength="2" placeholder="e.g. 3" value="'+esc(M.v.n)+'"></label>':'')+'</div>'+
  '<p class="mut small" style="margin:8px 0 0">Borrowed days are taken from the next leave period. Days beyond the balance and this maximum become unpaid leave. Days already borrowed stay.</p>'+err(M),
  B('Cancel','mclose')+B('Save Changes','tdlsave',{p:1,i:'check'}));
 RECINP.tdlv=el=>{const M=S.modal;if(M&&M.k==='tdl')M.v.n=el.value};
 CHG.tdlon=el=>{const M=S.modal;if(M&&M.k==='tdl')M.v.on=el.value};
 ACT.tdlsave=()=>{const M=S.modal,on=M.v.on==='1',n=String(M.v.n||'').trim();
  if(on&&(!/^\d+$/.test(n)||+n<1||+n>60)){M.err='Maximum days: a whole number from 1 to 60';render();return}
  srvWork('Saving…',async()=>{try{await sapi('PUT','leave-debt',Object.assign({company:M.x.company,allowed:on},on?{max_days:+n}:{}));S.modal=null;toast('Debt leave setting saved');load(DL)}catch(x){M.err=x.message;render()}})};

 /* ---------- Leave Regulation ---------- */
 let GRADES=null;const grades=async()=>{if(!GRADES){const r=await fetch('/hris-api/time-ess-grade-groups',{credentials:'same-origin',headers:{Accept:'application/json'}});const j=await r.json().catch(()=>null);GRADES=(j&&j.data)||[]}return GRADES};
 const rules=det=>{const by={};(det||[]).forEach(d=>{(by[d.kode_grup_tingkat_jabatan]=by[d.kode_grup_tingkat_jabatan]||[]).push(d)});
  return Object.keys(by).sort().map(g=>'<b>'+esc(g)+'</b> '+by[g].sort((a,b)=>a.length_of_service-b.length_of_service).map(d=>esc(d.length_of_service+'y+: '+d.batas_plafon+'d')).join(', ')).join('<br>')||'<span class="mut">—</span>'};
 const lrGroup=x=>!x.kode_perusahaan&&!!x.kode_grup_bisnis,lrName=x=>lrGroup(x)?'business group '+(x.nama_grup_bisnis||x.kode_grup_bisnis):x.nama_perusahaan||x.kode_perusahaan;
 const lrView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{const q=['page='+p.pg,'limit='+p.per];if(p.q)q.push('text='+encodeURIComponent(p.q));if(p.h)q.push('history=1');p.res=await timeApi('GET','batas_plafon_cuti?'+q.join('&'))}))return xWait(r,'Leave Regulation','');
  const res=P.res||{},rows=res.data||[],canEd=xBtn(r,'Edit'),canDel=xBtn(r,'Delete');
  const tr=(x,i)=>'<tr><td>'+(lrGroup(x)?'<span class="mut small">Business group</span><br>'+esc(x.nama_grup_bisnis||'')+' <span class="mut small">'+esc(x.kode_grup_bisnis)+'</span>':esc(x.nama_perusahaan||'')+' <span class="mut small">'+esc(x.kode_perusahaan)+'</span>')+'</td><td>'+esc(dmy(x.tanggal_awal))+'</td><td>'+esc(x.durasi_berlaku+' months')+'</td><td class="small">'+rules(x.detail)+'</td><td class="mut small">'+esc(btDT(x.updated_at||x.created_at))+'</td>'+
   '<td class="r" style="white-space:nowrap">'+(canEd&&!P.h?B('Edit','tlred',{sm:1,id:i}):'')+(canDel?B('Delete','tlrdel',{sm:1,d:1,id:i}):'')+'</td></tr>';
  return ph('Leave Regulation','Annual leave days per company or business group, grade group and years of service. Annual Leave Posting and the mobile app use the version in force on 1 January.')+
   note('A company uses its own regulation; when it has none in force, the one of its business group applies.')+
   note('Days of a grade group: the row with the most years of service that the employee has on 1 January. In the year an employee joins, the days are prorated per month (the join month counts when they join on day '+esc(pol('lv').entry_day)+' or earlier). In the year an employee leaves, only the months worked count (the last month when they leave on day '+esc(pol('lv').resign_day)+' or later); both days are set in Leave Policy › Working Month. Valid for: the months a leave period stays usable, from 1 January.')+
   '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center">'+search(r,P,'Search company or group...')+'<label class="row small" style="gap:6px;align-items:center"><input type="checkbox" data-chg="tlrhist"'+(P.h?' checked':'')+'> Show every version (history)</label><span style="flex:1"></span>'+(xBtn(r,'Add')?B('Add Regulation','tlradd',{p:1,i:'plus'}):'')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Company / business group'],['In force from'],['Valid for'],['Days per grade group (years of service)'],['Saved'],['',1]],rows.map(tr),P.q?'No regulation matches the search.':'No leave regulation yet. Without one, Annual Leave Posting gives no leave to the employees of a company.')+'</section>'+pager(r,P,res)};
 CHG.tlrhist=el=>{const P=xp(LR);P.h=el.checked;P.pg=1;load(LR)};
 const lrOpen=x=>{const M={k:'tlr',x,v:{sc:x&&lrGroup(x)?'g':'c',kg:x?x.kode_grup_bisnis||'':'',kgn:x?x.nama_grup_bisnis||'':'',kp:x?x.kode_perusahaan:'',kpn:x?x.nama_perusahaan||'':'',tgl:x?String(x.tanggal_awal).slice(0,10):today(),dur:x?String(x.durasi_berlaku):'18'},
   det:x?(x.detail||[]).map(d=>({g:d.kode_grup_tingkat_jabatan,y:String(d.length_of_service),d:String(d.batas_plafon)})):[{g:'',y:'0',d:'12'}],err:''};
  openModal(M);grades().then(()=>{if(S.modal===M)render()},()=>{})};
 ACT.tlradd=()=>lrOpen(null);
 ACT.tlred=i=>{const x=((xp(LR).res||{}).data||[])[+i];if(x)lrOpen(x)};
 ACT.tlrdel=i=>{const x=((xp(LR).res||{}).data||[])[+i];if(!x)return;
  openModal({k:'confirm',t:'Delete Leave Regulation',b:'Delete this version for '+esc(lrName(x))+' (in force from '+esc(dmy(x.tanggal_awal))+')? The version saved before it applies again, also for the days of existing leave periods; their expiry date does not change.',ok:'Delete',act:'tlrdelok',id:String(x.id),d:1,i:'trash'})};
 ACT.tlrdelok=id=>{S.modal=null;srvWork('Deleting…',async()=>{try{const j=await timeApi('DELETE','batas_plafon_cuti',{id:+id});toast(j.message||'Deleted');load(LR)}catch(e){toast(e.message,'err');render()}})};
 const lrModal=M=>{const edit=!!M.x,gr=M.v.sc==='g',G=GRADES||[];
  const opts=v=>'<option value="">Select</option>'+G.map(g=>'<option value="'+esc(g.kode)+'"'+(g.kode===v?' selected':'')+'>'+esc(g.kode+(g.nama&&g.nama!==g.kode?' · '+g.nama:''))+'</option>').join('');
  const rows=M.det.map((d,i)=>'<tr><td><select data-chg="tlrd" data-id="'+i+'|g" aria-label="Grade group row '+(i+1)+'">'+opts(d.g)+'</select></td>'+
   '<td><input data-recinp="tlrdv" data-id="'+i+'|y" inputmode="numeric" maxlength="2" value="'+esc(d.y)+'" aria-label="Years of service row '+(i+1)+'" style="width:90px"></td>'+
   '<td><input data-recinp="tlrdv" data-id="'+i+'|d" inputmode="numeric" maxlength="3" value="'+esc(d.d)+'" aria-label="Days row '+(i+1)+'" style="width:90px"></td><td>'+B('Remove','tlrdrm',{sm:1,id:i,dis:M.det.length<2})+'</td></tr>').join('');
  const body='<div class="fg">'+(edit?'':'<label class="lbl" for="tlr_s"><span>Applies to '+req+'</span><select id="tlr_s" data-chg="tlrsc"><option value="c"'+(gr?'':' selected')+'>One company</option><option value="g"'+(gr?' selected':'')+'>All companies of a business group</option></select></label>')+
   '<div class="lbl"><span>'+(gr?'Business group ':'Company ')+(edit?'':req)+'</span>'+(edit?'<input value="'+esc(gr?M.v.kgn+' ('+M.v.kg+')':M.v.kpn+' ('+M.v.kp+')')+'" readonly>':
    '<button type="button" class="btn" style="justify-content:flex-start" data-act="'+(gr?'tlrgb':'tlrco')+'">'+(gr?(M.v.kg?esc(M.v.kgn+' ('+M.v.kg+')'):'<span class="mut">Select business group…</span>'):M.v.kp?esc(M.v.kpn+' ('+M.v.kp+')'):'<span class="mut">Select company…</span>')+'</button>')+'</div>'+
   '<label class="lbl" for="tlr_t"><span>In force from '+req+'</span><input id="tlr_t" type="date" data-chg="tlrv" data-k="tgl" value="'+esc(M.v.tgl)+'"></label>'+
   '<label class="lbl" for="tlr_d"><span>Valid for (months) '+req+'</span><input id="tlr_d" data-recinp="tlrvi" data-k="dur" inputmode="numeric" maxlength="3" value="'+esc(M.v.dur)+'"></label></div>'+
   '<h3 style="font-size:14px;margin:14px 0 6px">Days per grade group</h3><div class="tw"><table><thead><tr><th>Grade group</th><th>From years of service</th><th>Days</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
   B('Add Row','tlrdadd',{sm:1,i:'plus'})+(edit?'<p class="mut small" style="margin:8px 0 0">Saving makes a new version; the old one stays in the history.</p>':'')+err(M);
  return dlg(720,edit?'Edit Leave Regulation':'Add Leave Regulation',gr?'Annual leave days of the companies of a business group that have no regulation of their own':'Annual leave days of a company',body,B('Cancel','mclose')+B(edit?'Save Changes':'Save','tlrsave',{p:1,i:'check'}))};
 ACT.tlrco=()=>{const M=S.modal;recPick({t:'Select Company',search:async q=>((await timeApi('GET','perusahaan?page=1&limit=30&aktif=1'+(q?'&text='+encodeURIComponent(q):''))).data||[]).map(c=>[String(c.kode),(c.nama||c.kode)+' ('+c.kode+')']),
  done:(v,l)=>{M.v.kp=v;M.v.kpn=l.replace(/\s*\([^)]*\)$/,'');render()}})};
 CHG.tlrsc=el=>{S.modal.v.sc=el.value;S.modal.err='';render()};
 ACT.tlrgb=()=>{const M=S.modal;recPick({t:'Select Business Group',search:async q=>((await sapi('GET','time-ess-business-groups'))||[]).filter(g=>!q||(g.nama+' '+g.kode).toLowerCase().includes(q.toLowerCase())).map(g=>[g.kode,g.nama+' ('+g.kode+')']),
  done:(v,l)=>{M.v.kg=v;M.v.kgn=l.replace(/\s*\([^)]*\)$/,'');render()}})};
 CHG.tlrv=el=>{S.modal.v[el.dataset.k]=el.value};
 RECINP.tlrvi=el=>{const M=S.modal;if(M&&M.k==='tlr')M.v[el.dataset.k]=el.value};
 CHG.tlrd=el=>{const [i,k]=el.dataset.id.split('|');S.modal.det[+i][k]=el.value};
 RECINP.tlrdv=el=>{const M=S.modal;if(!M||M.k!=='tlr')return;const [i,k]=el.dataset.id.split('|');M.det[+i][k]=el.value};
 ACT.tlrdadd=()=>{const M=S.modal,l=M.det[M.det.length-1];M.det.push({g:l?l.g:'',y:'',d:''});render()};
 ACT.tlrdrm=i=>{S.modal.det.splice(+i,1);render()};
 ACT.tlrsave=()=>{const M=S.modal,edit=!!M.x;document.querySelectorAll('[data-recinp="tlrdv"]').forEach(el=>{const [i,k]=el.dataset.id.split('|');M.det[+i][k]=el.value});
  const dur=document.getElementById('tlr_d');if(dur)M.v.dur=dur.value;let e='';const seen=new Set();
  const gr=M.v.sc==='g';if(gr&&!M.v.kg)e='Select the business group';else if(!gr&&!M.v.kp)e='Select the company';else if(!/^\d{4}-\d{2}-\d{2}$/.test(M.v.tgl||''))e='Fill in the date it is in force from';else if(!/^\d+$/.test(M.v.dur.trim())||+M.v.dur<1)e='Valid for: a whole number of months, 1 or more';
  else for(const [i,d] of M.det.entries()){const n='Row '+(i+1)+': ';
   if(!d.g){e=n+'select the grade group';break}if(!/^\d+$/.test(String(d.y).trim())){e=n+'years of service must be a whole number, 0 or more';break}
   if(!/^\d+$/.test(String(d.d).trim())||+d.d<1){e=n+'days must be a whole number, 1 or more';break}
   const key=d.g+'|'+(+d.y);if(seen.has(key)){e=n+'grade group '+d.g+' with '+(+d.y)+' years of service is already listed';break}seen.add(key)}
  if(e){M.err=e;render();return}
  const body={kode_perusahaan:gr?'':M.v.kp,kode_grup_bisnis:gr?M.v.kg:'',tanggal_awal:M.v.tgl,durasi_berlaku:+M.v.dur,detail:M.det.map(d=>({kode_grup_tingkat_jabatan:d.g,length_of_service:+d.y,batas_plafon:+d.d}))};if(edit)body.id=M.x.id;
  srvWork('Saving…',async()=>{try{const j=await timeApi(edit?'PUT':'POST','batas_plafon_cuti',body);S.modal=null;toast(j.message||'Saved');load(LR)}catch(x){M.err=x.message;render()}})};

 /* ---------- Mass Leave (Cuti Bersama) of ESS ---------- */
 const mlDates=t=>{if(!t||!t.length)return '-';const f=d=>{const x=new Date(d+'T00:00:00');return x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};return t.length===1?f(t[0]):t.map(f).join(', ')};
 const mlStatus=x=>!x.locked?'Upcoming':((x.tanggal||[]).slice(-1)[0]>=today()?'Ongoing':'Finished');
 const mlView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{const q=['page='+p.pg,'limit='+p.per];if(p.q)q.push('text='+encodeURIComponent(p.q));if(p.y)q.push('tahun='+p.y);p.res=await timeApi('GET','ess_mass_leave?'+q.join('&'))}))return xWait(r,'Mass Leave (Cuti Bersama)','');
  const res=P.res||{},rows=res.data||[],canEd=xBtn(r,'Edit'),canDel=xBtn(r,'Delete'),y=new Date().getFullYear();
  const tr=(x,i)=>{const st=mlStatus(x);return '<tr><td>'+esc(x.nama)+(x.keterangan?'<div class="mut small">'+esc(x.keterangan)+'</div>':'')+'</td><td class="small">'+esc(mlDates(x.tanggal))+'</td><td class="r">'+(x.tanggal||[]).length+'</td>'+
   '<td class="small">'+esc(x.jumlah_lokasi+' location'+(x.jumlah_lokasi===1?'':'s'))+'<div class="mut">Holiday '+x.jumlah_tidak_potong_cuti+' · Record only '+x.jumlah_potong_cuti+'</div></td><td class="r">'+x.jumlah_exception+'</td>'+
   '<td>'+btChip((st!=='Upcoming'?'🔒 ':'')+st,st==='Upcoming'?'c-in':st==='Ongoing'?'c-ok':'')+'</td>'+
   '<td class="r" style="white-space:nowrap">'+B(canEd&&!x.locked?'Edit':'View','tmled',{sm:1,id:i})+(canDel&&!x.locked?B('Delete','tmldel',{sm:1,d:1,id:i}):'')+'</td></tr>'};
  return ph('Mass Leave (Cuti Bersama)','Holiday rows give the day off and block annual leave on those dates; record-only rows change nothing')+
   '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center">'+search(r,P,'Search mass leave name...')+
   '<select data-chg="tmly" aria-label="Year"><option value="">All years</option>'+[y+1,y,y-1,y-2].map(v=>'<option'+(String(P.y||'')===String(v)?' selected':'')+'>'+v+'</option>').join('')+'</select><span style="flex:1"></span>'+(xBtn(r,'Add')?B('Add Mass Leave','tmladd',{p:1,i:'plus'}):'')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Name'],['Dates'],['Days',1],['Locations'],['Exceptions',1],['Status'],['',1]],rows.map(tr),P.q?'No mass leave matches the search.':'No mass leave yet.')+'</section>'+pager(r,P,res)};
 CHG.tmly=el=>{const P=xp(ML);P.y=el.value;P.pg=1;load(ML)};
 const mlOpen=(x,ro)=>{const M={k:'tml',x,ro,v:{nama:'',ket:''},tgl:[],det:[],f:'',d1:'',d2:'',gen:null,conf:null,err:'',busy:!!x};openModal(M);
  if(x)timeApi('GET','ess_mass_leave_detail?id='+x.id).then(j=>{const d=j.data||{};M.v={nama:d.nama||'',ket:d.keterangan||''};M.tgl=[...(d.tanggal||[])];
   M.det=(d.detail||[]).map(r=>({kp:r.kode_perusahaan,kpn:r.nama_perusahaan||r.kode_perusahaan,kl:r.kode_lokasi,kln:r.nama_lokasi||r.kode_lokasi,n:r.jumlah_karyawan||0,pot:!!r.potong_cuti,exc:(r.exception||[]).map(e=>({nik:e.nik,nama:e.nama||e.nik})),open:false}));M.busy=false},
   e=>{M.err=e.message;M.busy=false}).then(()=>{if(S.modal===M)render()})};
 ACT.tmladd=()=>mlOpen(null,false);
 ACT.tmled=i=>{const x=((xp(ML).res||{}).data||[])[+i];if(x)mlOpen(x,x.locked||!xBtn(ML,'Edit'))};
 ACT.tmldel=i=>{const x=((xp(ML).res||{}).data||[])[+i];if(!x)return;
  openModal({k:'confirm',t:'Delete Mass Leave',b:'Delete mass leave "'+esc(x.nama)+'"? Its dates stop being a holiday and annual leave on them is allowed again.',ok:'Delete',act:'tmldelok',id:String(x.id),d:1,i:'trash'})};
 ACT.tmldelok=id=>{S.modal=null;srvWork('Deleting…',async()=>{try{const j=await timeApi('DELETE','ess_mass_leave',{id:+id});toast(j.message||'Deleted');load(ML)}catch(e){toast(e.message,'err');render()}})};
 const mlModal=M=>{const edit=!!M.x,ro=M.ro;
  if(M.busy)return dlg(1100,'Mass Leave','Loading…','<div class="card empty" role="status">Loading from the server…</div>',B('Close','mclose'));
  if(M.gen)return mlGenModal(M);
  if(M.conf)return mlConfModal(M);
  const dis=ro?' disabled':'';
  const dates=(M.tgl.length?'<div class="row" style="gap:6px;flex-wrap:wrap">'+M.tgl.map((d,i)=>'<span class="chip" style="gap:6px">'+esc(mlDates([d]))+(ro?'':'<button type="button" class="btn sm" data-act="tmldrm" data-id="'+i+'" aria-label="Remove '+esc(d)+'">×</button>')+'</span>').join('')+'</div>':'<div class="mut small">No date yet.</div>')+
   (ro?'':'<div class="row" style="gap:6px;flex-wrap:wrap;align-items:end;margin-top:8px"><label class="lbl"><span>From</span><input type="date" data-chg="tmlx" data-k="d1" value="'+esc(M.d1)+'" min="'+today()+'"></label><label class="lbl"><span>To (optional, for a range)</span><input type="date" data-chg="tmlx" data-k="d2" value="'+esc(M.d2)+'" min="'+today()+'"></label>'+B('Add Date','tmldadd',{sm:1,i:'plus'})+'</div>'+
    '<p class="mut small" style="margin:4px 0 0">A range adds every Monday–Friday between the two dates.</p>');
  const q=(M.f||'').toLowerCase(),shown=M.det.map((r,i)=>[r,i]).filter(([r])=>!q||(r.kpn+' '+r.kp+' '+r.kln+' '+r.kl).toLowerCase().includes(q));
  const rows=shown.map(([r,i])=>'<tr><td>'+esc(r.kpn)+' <span class="mut small">'+esc(r.kp)+'</span></td><td>'+esc(r.kln)+' <span class="mut small">'+esc(r.kl)+'</span></td><td class="r">'+(r.n||0)+'</td>'+
   '<td><select data-chg="tmlpot" data-id="'+i+'" aria-label="Type"'+dis+'><option value="0"'+(r.pot?'':' selected')+'>Holiday</option><option value="1"'+(r.pot?' selected':'')+'>Record only</option></select></td>'+
   '<td>'+(r.pot?'<span class="mut" title="Only Holiday rows have exceptions">—</span>':B(r.exc.length?r.exc.length+' employee'+(r.exc.length===1?'':'s'):ro?'None':'Add','tmlexc',{sm:1,id:i,dis:ro&&!r.exc.length}))+'</td>'+
   '<td>'+(ro?'':B('Remove','tmlrrm',{sm:1,id:i}))+'</td></tr>'+
   (r.open?'<tr><td colspan="6" style="background:var(--bg2,#f8fafc)"><div class="small" style="margin-bottom:6px">'+esc(r.kpn+' · '+r.kln)+' — these employees still work on the mass leave dates (clock-in = present, no clock-in = absent).</div>'+
    (r.exc.length?'<div class="row" style="gap:6px;flex-wrap:wrap">'+r.exc.map((e,j)=>'<span class="chip" style="gap:6px">'+esc(e.nama)+' <span class="mut small">'+esc(e.nik)+'</span>'+(ro?'':'<button type="button" class="btn sm" data-act="tmlexrm" data-id="'+i+'|'+j+'" aria-label="Remove '+esc(e.nama)+'">×</button>')+'</span>').join('')+'</div>':'<div class="mut small">No exception employee.</div>')+
    (ro?'':'<div style="margin-top:6px">'+B('Add Employee','tmlexadd',{sm:1,i:'plus',id:i})+'</div>')+'</td></tr>':'')).join('');
  const hol=M.det.filter(r=>!r.pot).length,exc=M.det.reduce((s,r)=>s+r.exc.length,0);
  const body='<h3 style="font-size:14px;margin:0 0 8px">1 · Mass Leave</h3><div class="fg"><label class="lbl" for="tml_n"><span>Name '+req+'</span><input id="tml_n" data-recinp="tmlv" data-k="nama" maxlength="100" placeholder="e.g. Cuti Bersama Idul Fitri 2027" value="'+esc(M.v.nama)+'"'+dis+'></label>'+
   '<label class="lbl" for="tml_k"><span>Note</span><input id="tml_k" data-recinp="tmlv" data-k="ket" maxlength="255" placeholder="Optional, e.g. SKB 3 Menteri No. ..." value="'+esc(M.v.ket)+'"'+dis+'></label></div>'+
   '<h3 style="font-size:14px;margin:14px 0 6px">2 · Dates</h3>'+dates+
   '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px;gap:8px;flex-wrap:wrap"><h3 style="font-size:14px;margin:0">3 · Companies &amp; Locations <span class="mut small">('+M.det.length+' · Holiday '+hol+' · Record only '+(M.det.length-hol)+' · '+exc+' exception'+(exc===1?'':'s')+')</span></h3>'+
   '<span class="row" style="gap:6px;flex-wrap:wrap"><input type="search" data-recinp="tmlf" value="'+esc(M.f)+'" placeholder="Filter company or location..." style="min-width:210px" aria-label="Filter">'+(ro?'':(M.det.length?'<select data-chg="tmlall" aria-label="Set every row shown"><option value="">Set rows shown…</option><option value="0">All Holiday</option><option value="1">All Record only</option></select>'+B('Remove all','tmlrall',{sm:1}):'')+B('Generate','tmlgen',{sm:1,p:1,i:'plus'}))+'</span></div>'+
   '<div class="tw" style="max-height:340px;overflow:auto"><table><thead><tr><th>Company</th><th>Location</th><th class="r">Employees</th><th>Type</th><th>Exceptions</th><th></th></tr></thead><tbody>'+(rows||'<tr><td colspan="6" class="mut">'+(M.det.length?'No row matches the filter.':'No location yet. Use Generate to add the locations of the companies.')+'</td></tr>')+'</tbody></table></div>'+
   '<div class="card" style="padding:10px 12px;margin-top:10px;font-size:12px"><b>Holiday:</b> the dates are a holiday for every employee of the location, and annual leave on those dates is refused. Exception employees still work: clock-in = present, no clock-in = absent.<br><b>Record only:</b> nothing changes; it is only recorded. Employees who want the day off apply for annual leave as usual, which deducts their balance.</div>'+err(M);
  return dlg(1100,ro?'Mass Leave':edit?'Edit Mass Leave':'Add Mass Leave',ro?(M.x&&M.x.locked?'This mass leave has started, so it can no longer be changed':'View only'):'Cuti bersama per company and location',body,ro?B('Close','mclose'):B('Cancel','mclose')+B(edit?'Save Changes':'Save','tmlsave',{p:1,i:'check'}))};
 RECINP.tmlv=el=>{const M=S.modal;if(M&&M.k==='tml')M.v[el.dataset.k]=el.value};
 RECINP.tmlf=el=>{const M=S.modal;if(!M||M.k!=='tml')return;clearTimeout(M.ft);M.ft=setTimeout(()=>{M.f=el.value;render();const f=document.querySelector('[data-recinp="tmlf"]');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}},300)};
 CHG.tmlx=el=>{S.modal[el.dataset.k]=el.value};
 ACT.tmldadd=()=>{const M=S.modal,a=M.d1,b=M.d2||M.d1;if(!a){M.err='Pick a date first';render();return}if(b<a){M.err='The second date is before the first';render();return}
  if(a<today()){M.err='A date cannot be before today';render();return}
  const add=[];if(a===b)add.push(a);else{for(let d=new Date(a+'T00:00:00');ymd(d)<=b;d.setDate(d.getDate()+1)){const w=d.getDay();if(w>0&&w<6)add.push(ymd(d))}}
  M.tgl=[...new Set([...M.tgl,...add])].sort();M.d1='';M.d2='';M.err='';render()};
 ACT.tmldrm=i=>{S.modal.tgl.splice(+i,1);render()};
 CHG.tmlpot=el=>{const M=S.modal,r=M.det[+el.dataset.id];if(el.value==='1'&&r.exc.length&&!confirm(r.kln+' has '+r.exc.length+' exception employee(s). A Record only row has no exceptions, so they are removed. Continue?')){render();return}
  r.pot=el.value==='1';if(r.pot){r.exc=[];r.open=false}render()};
 CHG.tmlall=el=>{const M=S.modal,v=el.value;if(v==='')return;const q=(M.f||'').toLowerCase(),sh=M.det.filter(r=>!q||(r.kpn+' '+r.kp+' '+r.kln+' '+r.kl).toLowerCase().includes(q));
  const w=sh.filter(r=>r.exc.length).length;if(v==='1'&&w&&!confirm(w+' location(s) have exception employees. Record only rows have no exceptions, so they are removed. Continue?')){render();return}
  sh.forEach(r=>{r.pot=v==='1';if(r.pot){r.exc=[];r.open=false}});render()};
 ACT.tmlrrm=i=>{S.modal.det.splice(+i,1);render()};
 ACT.tmlrall=()=>{const M=S.modal;if(confirm('Remove all '+M.det.length+' locations from this mass leave?')){M.det=[];render()}};
 ACT.tmlexc=i=>{const r=S.modal.det[+i];r.open=!r.open;render()};
 ACT.tmlexrm=id=>{const [i,j]=id.split('|');S.modal.det[+i].exc.splice(+j,1);render()};
 ACT.tmlexadd=i=>{const M=S.modal,r=M.det[+i];
  recPick({t:'Exception Employees · '+r.kln,search:async q=>((await timeApi('GET','ess_mass_leave_employee?kode_perusahaan='+encodeURIComponent(r.kp)+'&kode_lokasi='+encodeURIComponent(r.kl)+(q?'&text='+encodeURIComponent(q):''))).data||[])
    .filter(e=>!r.exc.some(z=>z.nik===e.nik)).map(e=>[String(e.nik),(e.nama||e.nik)+' ('+e.nik+')']),
   done:(v,l)=>{r.exc.push({nik:v,nama:l.replace(/\s*\([^)]*\)$/,'')});r.open=true;render()}})};
 /* Generate: every location with active employees of the chosen companies; rows already in the list keep their settings */
 ACT.tmlgen=()=>{const M=S.modal;M.gen={opt:null,sel:new Set(),pot:false,err:''};render();
  timeApi('GET','ess_mass_leave_option').then(j=>{M.gen.opt=j.data||[]},e=>{M.gen.err=e.message;M.gen.opt=[]}).then(()=>{if(S.modal===M)render()})};
 const mlGenModal=M=>{const G=M.gen,have=new Set(M.det.map(r=>r.kp+'|'+r.kl));
  if(!G.opt)return dlg(620,'Generate Companies & Locations','Loading…','<div class="card empty" role="status">Loading from the server…</div>',B('Back','tmlgenx'));
  const co={};G.opt.forEach(o=>{(co[o.kode_perusahaan]=co[o.kode_perusahaan]||{n:o.nama_perusahaan,l:[]}).l.push(o)});
  const add=G.opt.filter(o=>G.sel.has(o.kode_perusahaan)&&!have.has(o.kode_perusahaan+'|'+o.kode_lokasi)).length;
  const body='<h3 style="font-size:14px;margin:0 0 6px">New rows start as</h3>'+
   '<label class="row" style="gap:8px;align-items:flex-start;margin-bottom:6px"><input type="radio" name="tmlgp" data-chg="tmlgp" value="0"'+(G.pot?'':' checked')+'><span><b>Holiday</b><br><span class="mut small">Employees are off on these dates; annual leave on those dates is refused</span></span></label>'+
   '<label class="row" style="gap:8px;align-items:flex-start"><input type="radio" name="tmlgp" data-chg="tmlgp" value="1"'+(G.pot?' checked':'')+'><span><b>Record only</b><br><span class="mut small">Nothing changes; employees who want the day off apply for annual leave as usual (balance deducted)</span></span></label>'+
   '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px"><h3 style="font-size:14px;margin:0">Companies</h3>'+B(Object.keys(co).every(k=>G.sel.has(k))?'Clear all':'Select all','tmlgall',{sm:1})+'</div>'+
   '<div style="max-height:300px;overflow:auto">'+(Object.keys(co).length?Object.keys(co).map(k=>{const c=co[k],n=c.l.reduce((s,o)=>s+(o.jumlah_karyawan||0),0),nw=c.l.filter(o=>!have.has(k+'|'+o.kode_lokasi)).length;
    return '<label class="row" style="gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-chg="tmlgc" value="'+esc(k)+'"'+(G.sel.has(k)?' checked':'')+'><span>'+esc(c.n||k)+' <span class="mut small">'+esc(k)+'</span><br><span class="mut small">'+c.l.length+' location(s) · '+n+' employee(s)'+(nw<c.l.length?' · '+(c.l.length-nw)+' already in the list':'')+'</span></span></label>'}).join(''):'<div class="mut small">No company with active employees.</div>')+'</div>'+(G.err?'<div class="err" role="alert">'+esc(G.err)+'</div>':'');
  return dlg(620,'Generate Companies & Locations','Every location with active employees of the chosen companies is added; rows already in the list keep their settings',body,
   B('Back','tmlgenx')+B(add?'Add '+add+' location'+(add===1?'':'s'):'Nothing to add','tmlgenok',{p:1,dis:!add}))};
 CHG.tmlgp=el=>{S.modal.gen.pot=el.value==='1'};
 CHG.tmlgc=el=>{const G=S.modal.gen;el.checked?G.sel.add(el.value):G.sel.delete(el.value);render()};
 ACT.tmlgall=()=>{const G=S.modal.gen,all=[...new Set(G.opt.map(o=>o.kode_perusahaan))];if(all.every(k=>G.sel.has(k)))G.sel.clear();else all.forEach(k=>G.sel.add(k));render()};
 ACT.tmlgenx=()=>{S.modal.gen=null;render()};
 ACT.tmlgenok=()=>{const M=S.modal,G=M.gen,have=new Set(M.det.map(r=>r.kp+'|'+r.kl));
  const add=G.opt.filter(o=>G.sel.has(o.kode_perusahaan)&&!have.has(o.kode_perusahaan+'|'+o.kode_lokasi)).map(o=>({kp:o.kode_perusahaan,kpn:o.nama_perusahaan||o.kode_perusahaan,kl:o.kode_lokasi,kln:o.nama_lokasi||o.kode_lokasi,n:o.jumlah_karyawan||0,pot:G.pot,exc:[],open:false}));
  M.det=M.det.concat(add).sort((a,b)=>(a.kpn+a.kln).localeCompare(b.kpn+b.kln));M.gen=null;M.err='';render();
  toast(add.length+' location'+(add.length===1?'':'s')+' added. Remove the ones that do not take part, then choose Holiday or Record only per row.')};
 /* Save: the check first (validation and the annual leave already asked on the dates); a warning can be saved anyway */
 const mlBody=M=>{const b={nama:M.v.nama.trim(),keterangan:M.v.ket.trim()||null,tanggal:M.tgl,detail:M.det.map(r=>({kode_perusahaan:r.kp,kode_lokasi:r.kl,potong_cuti:r.pot,exception:r.pot?[]:r.exc.map(e=>e.nik)}))};if(M.x)b.id=M.x.id;return b};
 ACT.tmlsave=()=>{const M=S.modal;document.querySelectorAll('[data-recinp="tmlv"]').forEach(el=>{M.v[el.dataset.k]=el.value});
  let e='';if(!M.v.nama.trim())e='Name is required';else if(M.v.nama.trim().length>100)e='Name: max 100 characters';else if(!M.tgl.length)e='Add at least one date.';else if(!M.det.length)e='Add at least one company and location.';
  if(e){M.err=e;render();return}
  srvWork('Checking…',async()=>{try{const j=await timeApi('POST','ess_mass_leave_check',mlBody(M));const c=(j.data||{}).conflicts||[];M.err='';
    if(c.length){M.conf=c;render();return}await mlSave(M)}catch(x){M.err=x.message;render()}})};
 const mlSave=async M=>{const edit=!!M.x;try{const j=await timeApi(edit?'PUT':'POST','ess_mass_leave',mlBody(M));S.modal=null;toast(j.message||'Saved');load(ML)}catch(x){M.conf=null;M.err=x.message;render()}};
 const mlConfModal=M=>{const n=new Set(M.conf.map(c=>c.nik)).size;
  return dlg(820,'Annual Leave Already Requested',n+' employee'+(n===1?'':'s')+' already requested annual leave on the mass leave dates',
   warn('Saving is allowed. The leave stays as it is: the employees cancel it themselves in ESS if they want the days back.')+
   '<div class="tw" style="max-height:340px;overflow:auto"><table><thead><tr><th>Employee</th><th>Company · Location</th><th>Date</th><th>Status</th></tr></thead><tbody>'+
   M.conf.map(c=>'<tr><td>'+esc(c.nama||c.nik)+' <span class="mut small">'+esc(c.nik)+'</span></td><td class="small">'+esc(c.kode_perusahaan+' · '+c.kode_lokasi)+'</td><td>'+esc(dmy(c.tanggal))+'</td><td>'+esc(c.status)+'</td></tr>').join('')+'</tbody></table></div>',
   B('Back to Form','tmlconfx')+B('Save Anyway','tmlconfok',{p:1}))};
 ACT.tmlconfx=()=>{S.modal.conf=null;render()};
 ACT.tmlconfok=()=>{const M=S.modal;srvWork('Saving…',()=>mlSave(M))};

 /* ---------- Annual Leave Posting: the leave periods of ESS ---------- */
 /* per page from the server (the user, 12-12-2026: loading every balance was too slow); search on the server too */
 SRVX[GL]=r=>{const P=xp(r);P.y=P.y||xToday().slice(0,4);init(P);if(!xLoad(r,async p=>{p.res=await sapi('GET','leave/balances?year='+p.y+'&page='+p.pg+'&per_page='+p.per+(p.q?'&search='+encodeURIComponent(p.q):''));p.rows=p.res.rows||[]}))return xWait(r,'Annual Leave Posting');
  const R=P.rows,n=v=>'<span class="num">'+(+v||0)+'</span>';
  return ph('Annual Leave Posting','The leave periods of ESS: the balances the employees see in the mobile app. Generating never gives the same year twice.')+
   note('Days come from the '+(canMenu(LR)?'<a href="#" data-act="go" data-id="'+LR+'">Leave Regulation</a>':'Leave Regulation')+' of each company (version in force on 1 January). Used = approved leave; Pending = still waiting for approval; Borrowed = days taken in advance, paid from the next period.')+
   '<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:8px"><input data-chg="xyear" data-r="'+r+'" value="'+esc(P.y)+'" inputmode="numeric" maxlength="4" aria-label="Year" style="width:90px">'+search(r,P,'Search employee ID or name')+'</div>'+
   '<div class="row" style="gap:6px">'+B('Generate '+esc(P.y),'xlvgen',{sm:1,p:1,i:'play',dis:!xBtn(r,'Add')})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
   xTable([['Employee ID'],['Name'],['Period'],['Entitled',1],['Used',1],['Pending',1],['Borrowed',1],['Balance',1]],R.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td class="small">'+esc(dmy(x.period_from)+' – '+dmy(x.expires_on))+(x.expired?' <span class="mut">(expired)</span>':'')+'</td>'+
    '<td class="r">'+n(x.entitled)+'</td><td class="r">'+n(x.used)+'</td><td class="r">'+n(x.pending)+'</td><td class="r">'+n(x.borrowed)+'</td><td class="r"><b>'+n(x.balance)+'</b></td></tr>'),'No leave period for this year yet.')+
   '<div style="padding:0 12px 10px">'+pager(r,P,P.res)+'<div class="mut small" style="margin-top:4px">'+(+P.res.total||0)+' employees with a leave period in '+esc(P.y)+'</div></div></section>'};
 ACT.xlvgen=()=>{const y=xp(GL).y;openModal({k:'tlg',y,emp:'',empn:'',err:''})};
 const lgModal=M=>dlg(560,'Generate leave '+M.y,'Active employees get the leave period of '+M.y+' from the Leave Regulation of their company. Employees who already have it are skipped.',
  '<div class="lbl"><span>Employee (optional)</span><div class="row" style="gap:6px"><button type="button" class="btn" style="flex:1;justify-content:flex-start" data-act="tlgemp">'+(M.emp?esc(M.empn+' ('+M.emp+')'):'<span class="mut">All active employees</span>')+'</button>'+(M.emp?B('Clear','tlgclr',{sm:1}):'')+'</div></div>'+err(M),
  B('Cancel','mclose')+B('Generate','tlgok',{p:1,i:'play'}));
 ACT.tlgemp=()=>{const M=S.modal;recPick({t:'Select Employee',search:async q=>recEmps(q),
  done:(v,l)=>{M.emp=v;M.empn=l.replace(/\s*\([^)]*\)$/,'');render()}})};
 ACT.tlgclr=()=>{S.modal.emp='';render()};
 ACT.tlgok=()=>{const M=S.modal;srvWork('Generating…',async()=>{try{const x=await sapi('POST','leave/generate',Object.assign({year:+M.y},M.emp?{employee_no:M.emp}:{}));
   S.modal={k:'tlgres',x,y:M.y};xp(GL).st='';render()}catch(e){M.err=e.message;render()}})};
 const lgResModal=M=>{const x=M.x,sk=x.skipped||[];
  return dlg(700,'Leave '+M.y+' generated',x.added+' added, '+x.existing+' already there, '+x.not_eligible+' not given.',
   sk.length?'<div class="tw" style="max-height:360px;overflow:auto"><table><thead><tr><th>Employee ID</th><th>Not given because</th></tr></thead><tbody>'+sk.map(s=>'<tr><td>'+esc(s.employee_no)+'</td><td>'+esc(s.reason)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="mut">Nobody was left out.</div>',
   B('Close','mclose',{p:1}))};

 /* ---------- Extend Annual Leave (A5-52, 19-12-2026): a later expiry date for the leave period of one year, for chosen employees or
    everyone of the filter. Saved in ESS at once (leave-extension); Edit / Delete only on the latest extension of a period. ---------- */
 const exView=r=>{const P=xp(r);init(P);
  if(!xLoad(r,async p=>{p.res=await sapi('GET','leave-extension?page='+p.pg+'&limit='+p.per+(p.q?'&search='+encodeURIComponent(p.q):''))}))return xWait(r,'Extend Annual Leave','');
  const res=P.res||{},rows=res.rows||[],canEd=xBtn(r,'Edit'),canDel=xBtn(r,'Delete');
  const tr=(x,i)=>'<tr><td>'+esc(x.name||x.nik)+'<div class="mut small">'+esc(x.nik)+'</div></td><td>'+esc(String(x.period_from||'').slice(0,4))+'</td><td>'+esc(dmy(x.old_exp_date))+'</td><td><b>'+esc(dmy(x.until))+'</b></td><td class="small">'+esc(x.description)+'</td>'+
   '<td class="mut small">'+esc(btDT(x.created_at))+(x.created_by_name||x.created_by?'<br>'+esc(x.created_by_name||x.created_by):'')+'</td>'+
   '<td class="r" style="white-space:nowrap">'+(x.latest?(canEd?B('Edit','txed',{sm:1,id:i}):'')+(canDel?B('Delete','txdel',{sm:1,d:1,id:i}):''):'<span class="mut small">Extended again later</span>')+'</td></tr>';
  return ph('Extend Annual Leave','Keep the annual leave of a year usable longer than the Leave Regulation gives, for chosen employees.')+
   note('Saving changes the expiry date at once, in HRIS and in the mobile app. Delete gives the old expiry date back.')+
   '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center">'+search(r,P,'Search employee...')+'<span style="flex:1"></span>'+(xBtn(r,'Add')?B('Extend Leave','txadd',{p:1,i:'plus'}):'')+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Employee'],['Leave period'],['Expired before'],['Extended until'],['Description'],['Saved'],['',1]],rows.map(tr),P.q?'No extension matches the search.':'No extension yet.')+'</section>'+pager(r,P,res)};
 const exMax=y=>(+y+3)+'-12-31';
 const exRead=M=>{const n=M.n=(M.n||0)+1,F=M.f;M.busy=1;
  sapi('GET','leave-extension/periods?year='+F.y+'&page='+F.pg+'&limit=10'+(F.co?'&company='+encodeURIComponent(F.co):'')+(F.lo?'&location='+encodeURIComponent(F.lo):'')+(F.q?'&search='+encodeURIComponent(F.q):''))
   .then(d=>{if(M.n!==n)return;M.res=d;M.busy=0;M.lerr=''},e=>{if(M.n!==n)return;M.res=null;M.busy=0;M.lerr=e.message}).then(()=>{if(S.modal===M&&M.n===n)render()})};
 ACT.txadd=()=>{const M={k:'txa',f:{y:String(+xToday().slice(0,4)-(+xToday().slice(5,7)<=6?1:0)),co:'',lo:'',q:'',pg:1},all:false,sel:{},v:{until:'',desc:''},res:null,err:''};openModal(M);exRead(M)};
 const exAdd=M=>{const F=M.f,d=M.res||{},rows=d.rows||[],y0=+xToday().slice(0,4),n=Object.keys(M.sel).length;
  const opt=(L_,v,all)=>'<option value="">'+all+'</option>'+(L_||[]).map(c=>'<option value="'+esc(c.code)+'"'+(c.code===v?' selected':'')+'>'+esc(c.name+' ('+c.code+')')+'</option>').join('');
  const pageAll=rows.length&&rows.every(x=>M.sel[x.employee_no]);
  const tr=x=>'<tr><td><input type="checkbox" data-chg="txsel" data-id="'+esc(x.employee_no)+'" aria-label="Choose '+esc(x.name)+'"'+(M.all||M.sel[x.employee_no]?' checked':'')+(M.all?' disabled':'')+'></td><td>'+esc(x.name)+' <span class="mut small">'+esc(x.employee_no)+'</span></td><td class="small">'+esc(x.company||'-')+' · '+esc(x.location||'-')+'</td><td>'+esc(dmy(x.exp_date))+'</td></tr>';
  const body='<div class="fg" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label class="lbl" for="tx_y"><span>Leave period '+req+'</span><select id="tx_y" data-chg="txf" data-k="y">'+[y0,y0-1,y0-2,y0-3].map(y=>'<option'+(String(y)===F.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>'+
   '<label class="lbl" for="tx_c"><span>Company</span><select id="tx_c" data-chg="txf" data-k="co">'+opt(d.companies,F.co,'All companies')+'</select></label>'+
   '<label class="lbl" for="tx_l"><span>Location</span><select id="tx_l" data-chg="txf" data-k="lo">'+opt(d.locations,F.lo,'All locations')+'</select></label></div>'+
   '<div class="row" style="gap:10px;margin:12px 0 8px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search employee..." value="'+esc(F.q)+'" data-recinp="txq" aria-label="Search employee" style="min-width:220px">'+
   '<label class="row small" style="gap:6px;align-items:center"><input type="checkbox" data-chg="txall"'+(M.all?' checked':'')+'> All employees of this filter</label><span style="flex:1"></span><span class="mut small">'+(M.busy?'Loading…':M.all?(d.total||0)+' employee(s)':n+' chosen of '+(d.total||0))+'</span></div>'+
   '<div class="tw" style="max-height:300px;overflow:auto"><table><thead><tr><th><input type="checkbox" data-chg="txpage" aria-label="Choose this page"'+(M.all||pageAll?' checked':'')+(M.all||!rows.length?' disabled':'')+'></th><th>Employee</th><th>Company · location</th><th>Expires</th></tr></thead><tbody>'+
   (rows.map(tr).join('')||'<tr><td colspan="4" class="mut">'+(M.busy?'Loading…':esc(M.lerr||'No active employee of this filter has a leave period of '+F.y+'.'))+'</td></tr>')+'</tbody></table></div>'+
   ((d.total_page||1)>1?'<div class="row" style="justify-content:flex-end;gap:8px;margin-top:6px;align-items:center">'+B('Previous','txpg',{sm:1,id:-1,dis:d.current_page<2})+'<span class="mut small">Page '+d.current_page+' of '+d.total_page+'</span>'+B('Next','txpg',{sm:1,id:1,dis:d.current_page>=d.total_page})+'</div>':'')+
   '<div class="fg" style="margin-top:12px"><label class="lbl" for="tx_u"><span>Extended until '+req+'</span><input id="tx_u" type="date" data-chg="txv" data-k="until" value="'+esc(M.v.until)+'" max="'+exMax(F.y)+'"></label>'+
   '<label class="lbl" for="tx_d"><span>Description '+req+'</span><input id="tx_d" data-recinp="txd" maxlength="255" value="'+esc(M.v.desc)+'" placeholder="Why the leave is extended"></label></div>'+err(M);
  return dlg(820,'Extend Annual Leave','Choose the employees, then the new expiry date',body,B('Cancel','mclose')+B('Save','txsave',{p:1,i:'check',dis:!!M.busy}))};
 CHG.txf=el=>{const M=S.modal;M.f[el.dataset.k]=el.value;M.f.pg=1;if(el.dataset.k==='y')M.sel={};exRead(M);render()};
 RECINP.txq=el=>{const M=S.modal;clearTimeout(M.tq);M.tq=setTimeout(()=>{if(S.modal!==M)return;M.f.q=el.value.trim();M.f.pg=1;exRead(M);render()},400)};
 CHG.txall=el=>{S.modal.all=el.checked;render()};
 CHG.txsel=el=>{const M=S.modal;if(el.checked)M.sel[el.dataset.id]=1;else delete M.sel[el.dataset.id];render()};
 CHG.txpage=el=>{const M=S.modal;((M.res||{}).rows||[]).forEach(x=>{if(el.checked)M.sel[x.employee_no]=1;else delete M.sel[x.employee_no]});render()};
 ACT.txpg=n=>{const M=S.modal;M.f.pg=(+(M.res||{}).current_page||1)+(+n);exRead(M);render()};
 CHG.txv=el=>{S.modal.v[el.dataset.k]=el.value};
 RECINP.txd=el=>{const M=S.modal;if(M&&M.v)M.v.desc=el.value};
 const exCheck=(v,y)=>!/^\d{4}-\d{2}-\d{2}$/.test(v.until||'')?'Fill in Extended until':v.until>exMax(y)?'Extended until can be at most '+dmy(exMax(y)):!v.desc.trim()?'Fill in the description':'';
 ACT.txsave=()=>{const M=S.modal,F=M.f,niks=Object.keys(M.sel);const u=document.getElementById('tx_u'),d=document.getElementById('tx_d');if(u)M.v.until=u.value;if(d)M.v.desc=d.value;
  const e=!M.all&&!niks.length?'Choose at least one employee':M.all&&!((M.res||{}).total)?'No employee matches this filter':exCheck(M.v,F.y);if(e){M.err=e;render();return}M.err='';
  const body={year:+F.y,all:M.all,until:M.v.until,description:M.v.desc.trim()};if(M.all){if(F.co)body.company=F.co;if(F.lo)body.location=F.lo;if(F.q)body.search=F.q}else body.employee_no=niks;
  recAsk({t:'Extend annual leave?',ok:'Extend',cancel:'Check again',msg:esc('The '+F.y+' annual leave of '+(M.all?(M.res.total||0):niks.length)+' employee(s) stays usable until '+dmy(M.v.until)+'.'),back:M,go:()=>{S.modal=M;srvWork('Saving…',async()=>{
   try{const x=await sapi('POST','leave-extension',body);toast(x.extended+' leave period(s) extended');if(x.skipped.length)openModal({k:'txres',x});else S.modal=null;load(EX)}catch(z){S.modal=M;M.err=z.message;render()}})}})};
 const exRes=M=>dlg(640,M.x.extended+' extended, '+M.x.skipped.length+' not extended','These employees keep their expiry date.','<div class="tw" style="max-height:360px;overflow:auto"><table><thead><tr><th>Employee</th><th>Not extended because</th></tr></thead><tbody>'+
   M.x.skipped.map(s=>'<tr><td>'+esc(s.name||s.employee_no)+' <span class="mut small">'+esc(s.employee_no)+'</span></td><td>'+esc(s.reason)+'</td></tr>').join('')+'</tbody></table></div>',B('Close','mclose',{p:1}));
 ACT.txed=i=>{const x=((xp(EX).res||{}).rows||[])[+i];if(x)openModal({k:'txe',x,v:{until:x.until,desc:x.description},err:''})};
 const exEdit=M=>dlg(560,'Edit Extension',(M.x.name||M.x.nik)+' · leave period '+String(M.x.period_from).slice(0,4)+' · expired before on '+dmy(M.x.old_exp_date),
   '<div class="fg"><label class="lbl" for="tx_u"><span>Extended until '+req+'</span><input id="tx_u" type="date" data-chg="txv" data-k="until" value="'+esc(M.v.until)+'" max="'+exMax(String(M.x.period_from).slice(0,4))+'"></label>'+
   '<label class="lbl" for="tx_d"><span>Description '+req+'</span><input id="tx_d" data-recinp="txd" maxlength="255" value="'+esc(M.v.desc)+'"></label></div>'+err(M),B('Cancel','mclose')+B('Save Changes','txesave',{p:1,i:'check'}));
 ACT.txesave=()=>{const M=S.modal,u=document.getElementById('tx_u'),d=document.getElementById('tx_d');if(u)M.v.until=u.value;if(d)M.v.desc=d.value;const e=exCheck(M.v,String(M.x.period_from).slice(0,4));if(e){M.err=e;render();return}
  srvWork('Saving…',async()=>{try{await sapi('PUT','leave-extension/'+M.x.id,{until:M.v.until,description:M.v.desc.trim()});S.modal=null;toast('Extension saved');load(EX)}catch(z){M.err=z.message;render()}})};
 ACT.txdel=i=>{const x=((xp(EX).res||{}).rows||[])[+i];if(!x)return;
  openModal({k:'confirm',t:'Delete Extension',b:'Delete this extension of '+esc(x.name||x.nik)+'? The '+esc(String(x.period_from).slice(0,4))+' annual leave expires on '+esc(dmy(x.old_exp_date))+' again.',ok:'Delete',act:'txdelok',id:String(x.id),d:1,i:'trash'})};
 ACT.txdelok=id=>{S.modal=null;srvWork('Deleting…',async()=>{try{await sapi('DELETE','leave-extension/'+id);toast('Extension deleted');load(EX)}catch(e){toast(e.message,'err');render()}})};

 /* ---------- pages, dialogs ---------- */
 const VIEW={[EX]:exView,[DL]:dlView,[SH]:shView,[AC]:acView,[LR]:lrView,[ML]:mlView};
 const _page113=page;page=function(){const r=S.v;if(VIEW[r]&&SRV.ready&&S.auth&&canMenu(r))return VIEW[r](r);
  if(r===UA&&SRV.ready&&S.auth)return ph('Unpaid Leave Approval','A right of User Group, not a screen')+note('Users whose User Group has the <b>Approve</b> button of this menu give the final approval of a leave with unpaid (salary deduction) days, after the superior, for the employees of their data scope (company, location, …). Any position can hold it; one approver is enough. Employees nobody covers cannot take leave beyond their balance and borrowing limit.');
  const out=_page113.apply(this,arguments);
  // Adjust Leave Entitlement (the user, 11-12-2026): Post adds the days to the ESS entitlement of the year (no balance check)
  if(r===LA&&SRV.ready&&typeof out==='string')return out.replace('Add or reduce annual leave entitlement for a leave period (corrections) — posted adjustments update the balance','Add or reduce the annual leave entitlement of a year in ESS (whole days). Posting changes the balance at once, in HRIS and in the mobile app; Unpost takes it back. The year needs its Annual Leave Posting first.');
  return out};
 const MD={txa:exAdd,txe:exEdit,txres:exRes,tdl:dlModal,tsh:shModal,tac:acModal,tlr:lrModal,tml:mlModal,tlg:lgModal,tlgres:lgResModal};
 const _modal113=modalHtml;modalHtml=function(){const M=S.modal;return M&&MD[M.k]?MD[M.k](M):_modal113()};
 /* PDC tab Leave: the leave periods of ESS of the last three years (the same numbers as the mobile app) */
 const PDCL=new Set();
 const _prof113=srvProfile;srvProfile=async function(nik){const out=await _prof113.apply(this,arguments);
  if(SRV.ready&&!PDCL.has(nik)){PDCL.add(nik);const y=+xToday().slice(0,4),rows=[];
   for(const yr of [y,y-1,y-2]){try{(await sapi('GET','leave/balances?year='+yr+'&employee_no='+encodeURIComponent(nik))).forEach(b=>rows.push(b))}catch(e){}}
   pmX(nik).leave=rows.map(b=>({per:String(b.period_from).slice(0,4),mulai:b.period_from,exp:b.expires_on,hak:+b.entitled||0,tambah:0,hutang:+b.borrowed||0,pakai:+b.taken||0,bayar:0,hangus:b.expired?+b.remainder||0:0,sisa:b.expired?0:+b.balance||0}));
   if(SRV.xs&&SRV.xs[nik]!==undefined)SRV.xs[nik]=JSON.stringify(pmX(nik));if(S.v===SRVPDC&&!S.modal)render()}
  return out};
 const _go113=go;go=function(r){if(r===SRVPDC)PDCL.clear();if(VIEW[r]){const P=xp(r);P.st='';P.pg=1}return _go113.apply(this,arguments)}}
/* Adjust Leave Entitlement form: the ESS balance of the chosen employee and leave year under the Leave Year (the user, 11-12-2026),
   so HR sees the numbers before adjusting. Read from leave/balances (the same numbers as the mobile app); no check of the balance. */
{const LA='/leave_adjust',BAL={};
 const note=()=>{const d=S.drawer;if(!SRV.ready||!d||d.r!==LA)return;const sel=document.getElementById('f_tahun');if(!sel)return;
  const nik=String((d.vals||{}).nik||''),yr=sel.value,key=nik+'|'+yr,box=sel.closest('label')||sel.parentElement;let el=document.getElementById('la-bal');
  if(!nik||!/^\d{4}$/.test(yr)){if(el)el.remove();return}
  if(!el){el=document.createElement('span');el.id='la-bal';el.className='mut small';el.style.cssText='display:block;margin-top:6px;font-size:12px;font-weight:400';box.appendChild(el)}
  const b=BAL[key];
  if(b===undefined){BAL[key]=null;el.textContent='Reading the balance in ESS…';
   sapi('GET','leave/balances?year='+yr+'&employee_no='+encodeURIComponent(nik)).then(r=>{BAL[key]=(r||[])[0]||false},()=>{BAL[key]='err'}).then(note);return}
  el.textContent=b===null?'Reading the balance in ESS…':b==='err'?'The balance in ESS could not be read.':b===false?'No leave entitlement for '+yr+' in ESS yet: run Annual Leave Posting first.':
   'In ESS for '+yr+': entitlement '+b.entitled+' · taken '+b.taken+' · balance '+b.balance+' day(s)'+(b.expired?' · expired':'')+'.'};
 const _r=render;render=function(){const out=_r.apply(this,arguments);setTimeout(note,0);return out};
 document.addEventListener('change',e=>{if(e.target&&e.target.id==='f_tahun')note()});
 // after Post / Unpost the numbers changed: read them again
 const _l=srvLoad;srvLoad=function(route){if(route===LA)Object.keys(BAL).forEach(k=>delete BAL[k]);return _l.apply(this,arguments)}}

/* ===== UAT 6 (Hasil UAT6.docx, 29-11-2026) ===== */

/* ---------- UAT6-09/10/11: every transaction starts In Progress; buttons follow the status ----------
 * Other Income & Deduction, Individual Salary Changes and Employee Loan were saved without a status, so no button
 * worked on them. The status is now set in one place, for forms and uploads; records without one are repaired. */
const _addRow37st=addRow;addRow=function(route,o){if(TRX[route]&&o&&!o.status)o.status='Open';return _addRow37st.apply(this,arguments)};
function trxStatusFix37(){let n=0;Object.keys(TRX).forEach(r=>(DB[r]||[]).forEach(x=>{if(!x.status){x.status='Open';n++}}));return n}
const TRULE37={Approve:['Open'],Cancel:['Open'],Delete:['Open','Draft'],Post:['Approved'],Unapprove:['Approved'],Unpost:['Posted']};
const btnOff37=(h,act,off)=>h.replace(new RegExp('<button([^>]*data-act="'+act+'" data-id="(\\w+)"[^>]*)>','g'),(m,a,id)=>{const why=off(id);return why?'<button'+a.replace(/ disabled(?=[\s>]|$)/,'')+' disabled title="'+esc(why)+'">':m});
const _vtrx37bt=V.trx;V.trx=route=>{let h=_vtrx37bt(route);const P=pst(route);if(P.det!=null||P.mass)return h;const R=trxRows(route).filter(r=>P.sel&&P.sel.has&&P.sel.has(String(r.id)));
 if(R.length&&typeof UNP37!=='undefined'&&UNP37.includes(route)&&canBtn(route,'Unpost')&&R.some(r=>r.status==='Posted')&&!h.includes('data-act="trxbulk" data-id="Unpost"')){const b=B('Unpost','trxbulk',{sm:1,i:'undo',id:'Unpost',r:route});
  h=/data-act="trxbulk"/.test(h)?h.replace(/(<button[^>]*data-act="trxbulk" data-id="(?:Cancel|Delete)")/,b+'$1'):h.replace(R.length+' selected</span>',R.length+' selected</span>'+b)}
 return btnOff37(h,'trxbulk',id=>{const ok=TRULE37[id];return !ok?'':!R.length?'Select a record first':R.every(r=>ok.includes(r.status))?'':id+' is only for '+ok.map(s=>s==='Open'?tLab(route,'In Progress'):s).join(' / ')+' records'})};
const _trxAsk37bt=trxAsk;trxAsk=function(route,ids,act){const ok=TRULE37[act],L_=ids.filter(i=>{const r=rowOf(route,i);return r&&(!ok||ok.includes(r.status))});if(!L_.length){toast('Select a record that can be changed with '+act+'.','err');return}return _trxAsk37bt.call(this,route,L_,act)};
/* other lists with Approve / Reject / Cancel …: the same rule, also inside the action itself */
const LNO37={Approve:['Approved','Posted','Rejected','Canceled'],Reject:['Approved','Posted','Rejected','Canceled'],Cancel:['Posted','Rejected','Canceled'],Revise:['Approved','Posted','Rejected','Canceled'],Delete:['Approved','Posted']};
const listOk37=(route,r,act)=>{const c=CFG[route]||{};if(!r||r.status===undefined||!/Approve/.test(c.acts||''))return true;return act==='Unapprove'?r.status==='Approved':act==='Unposting'?['Approved','Posted'].includes(r.status):!(LNO37[act]||[]).includes(r.status)};
const _doBulk37=doBulk;doBulk=function(route,act,reason){const P=pst(route),ids=[...P.sel],ok=ids.filter(i=>listOk37(route,rowOf(route,i),act));if(ids.length&&!ok.length){S.modal=null;render();toast(act+' is not possible for the status of the selected records.','err');return}P.sel=new Set(ok);return _doBulk37.apply(this,arguments)};
const _vList37bt=vList;vList=function(route){const h=_vList37bt.apply(this,arguments),P=pst(route);if(!/Approve/.test((CFG[route]||{}).acts||''))return h;const R=[...(P.sel||[])].map(i=>rowOf(route,i)).filter(Boolean);
 return btnOff37(h,'bulk',id=>R.length&&!R.every(r=>listOk37(route,r,id))?id+' is not possible for the status of the selected records':'')};

/* ---------- UAT6-06/07: Salary Item — Method from a list; items calculated by another module are marked as such ----------
 * Method: Individual (Salary Changes) · Items by Criteria (Salary by Criteria) · Items by Schedule (Salary by Schedule)
 * · Editable (Other Income & Deduction). "Calculated by" marks loan, BPJS, PPh 21, THR and leave travel items: they have
 * no method and cannot be entered anywhere. The lists of system items (SYS37 / FIX37) now come from this setting. */
const MET37=['Individual','Items by Criteria','Items by Schedule','Editable'],SYSBY37=['Loan','BPJS Kesehatan','BPJS Ketenagakerjaan','PPh 21','THR','Leave Travel Allowance'];
const METWHERE37={'Individual':'Individual Salary Changes','Items by Criteria':'Salary by Criteria','Items by Schedule':'Salary by Schedule','Editable':'Other Income & Deduction'};
(function(){const c=CFG['/komponen_gaji'];if(!c||c.F.some(f=>f.k==='sistem'))return;const sel=(k,l,o,req)=>{const f=c.F.find(x=>x.k===k);if(f){f.type='sel';f.opts=o;f.l=l;f.req=req}};sel('metode','Method',MET37,true);sel('type','Type',['Upah','Non Upah'],true);
 const i=c.F.findIndex(f=>f.k==='metode');c.F.splice(i,0,...pform('Calculated by another module#sistem:sel='+SYSBY37.join(',')));c._D=null;if(typeof DYN_K!=='undefined')DYN_K.push('sistem')})();
function sysSync37(){const K=DB['/komponen_gaji']||[];if(!K.some(k=>k.sistem))return;SYS37.length=0;FIX37.length=0;K.forEach(k=>{if(k.sistem&&k.sistem!==VAR37){SYS37.push(k.kode);FIX37.push(k.kode)}})}
/* A5-57 (19-12-2026): an item calculated by Variable Allowance Rate keeps the method Individual (its amount comes from the salary decision) */
const VAR37='Variable Allowance Rate';
function salItemSeed37(){if(DB.__sysby37)return 0;const M={D01:'Loan',D02:'Loan',I59:'BPJS Kesehatan',D06:'BPJS Kesehatan',D07:'BPJS Kesehatan',I56:'BPJS Ketenagakerjaan',D03:'BPJS Ketenagakerjaan',D05:'BPJS Ketenagakerjaan',D08:'BPJS Ketenagakerjaan',I52:'PPh 21',D04:'PPh 21',T01:'THR',T04:'THR'};
 M[prPol().bpc]='Leave Travel Allowance';(DB['/pinjaman_komponen_gaji']||[]).forEach(x=>{if(x.kode_komponen_gaji)M[x.kode_komponen_gaji]='Loan'});
 (DB['/komponen_gaji']||[]).forEach(k=>{if(M[k.kode]&&!k.sistem)k.sistem=M[k.kode];if(k.sistem)k.metode='System';else if(!MET37.includes(k.metode))k.metode='Editable'});DB.__sysby37=1;return 1}
const _inp37si=inp;inp=function(f,v,err){if(f.k==='metode'&&S.drawer&&S.drawer.r==='/komponen_gaji'&&!S.modal){const by=drawerCur().sistem;
  if(by===VAR37)return '<div class="lbl"><span>Method</span><input type="hidden" name="metode" value="Individual"><b style="padding:10px 0">Individual · paid with the Variable Allowance Rate of the month</b></div>';
  if(by)return '<div class="lbl"><span>Method</span><input type="hidden" name="metode" value="System"><b style="padding:10px 0">Calculated by '+esc(by)+'</b></div>';
  return _inp37si.call(this,f,MET37.includes(v)?v:'',err)+'<div class="mut small full">'+MET37.map(m=>'<b>'+m+'</b>: '+METWHERE37[m]).join(' · ')+'</div>'}return _inp37si.apply(this,arguments)};
/* PDC package: items of other modules stay out, as before (the PPh 21 allowance stays in) */
const noSys37=L_=>L_.filter(c=>c[0]==='I52'||!SYS37.includes(c[0]));
const _curPack37sy=curPack37;curPack37=function(){return noSys37(_curPack37sy.apply(this,arguments))};
const _packAt37sy=packAt37;packAt37=function(e,r,isCur){const o=_packAt37sy.apply(this,arguments);if(!isCur&&o&&o.pack)o.pack=noSys37(o.pack);return o};
/* Salary by Schedule takes only items with method Items by Schedule (and the TP of foreign workers) */
const _riBlock37=riBlock37;riBlock37=function(code,nik){const x=_riBlock37.apply(this,arguments);if(x||!code||code===prPol().tp)return x;const k=refFind('/komponen_gaji',code);return k&&MET37.includes(k.metode)&&k.metode!=='Items by Schedule'?k.metode+' item: use '+METWHERE37[k.metode]+'.':''};

/* ---------- UAT6-08/09: Upload Other Income & Deduction — payroll period mm-yyyy, Editable items only, Amount ---------- */
const OID='/ScreenSalaryAdjustment';
function payPer37(v){v=String(v==null?'':v).trim();if(/^\d{5}(\.0+)?$/.test(v)){const d=new Date(Date.UTC(1899,11,30)+ +v*864e5);v=d.toISOString().slice(0,10)}let m=v.match(/^\d{1,2}[-\/.](\d{1,2})[-\/.](\d{4})$/);if(m)v=m[1]+'-'+m[2];
 m=v.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);if(m)v=m[2]+'-'+m[1];m=v.match(/^(\d{1,2})[-\/.](\d{4})$/);return m&&+m[1]>=1&&+m[1]<=12?m[2]+'-'+m[1].padStart(2,'0'):''}
(function(){const c=CFG[OID];if(!c)return;c.ti='Upload Other Income & Deduction';c.su='Income or deduction of one payroll month. Only salary items with method Editable, and the performance allowance (Tunjangan Prestasi); the amount is used only in the payroll of that month. An uploaded Tunjangan Prestasi replaces the calculated one.';TRX[OID].addL='Add';
 c.F.forEach(f=>{if(f.k==='periode'){f.type='text';f.l='Payroll Period (mm-yyyy)'}if(f.k==='upah')f.l='Amount';if(f.k==='kode_komponen_gaji')f.l='Salary Component (Editable)'});c.C.forEach(x=>{if(x.k==='upah')x.l='Amount';if(x.k==='periode')x.l='Payroll Period'});c._D=null})();
const _inp37oi=inp;inp=function(f,v,err){if(f.k!=='periode'||!S.drawer||S.drawer.r!==OID||S.modal)return _inp37oi.apply(this,arguments);
 return '<label class="lbl" for="f_periode"><span>Payroll Period (mm-yyyy) <span class="req">*</span></span><input type="month" id="f_periode" name="periode" value="'+esc(payPer37(v)||(v?'':PERIOD))+'"'+(err?' aria-invalid="true"':'')+'>'+(err?'<span class="err">'+esc(err)+'</span>':'')+'</label>'};
const _optsFor37oi=optsFor;optsFor=function(f,cur){const o=_optsFor37oi.apply(this,arguments);if(f.k!=='kode_komponen_gaji'||!S.drawer||S.drawer.r!==OID)return o;return o.filter(x=>oidOk37(refFind('/komponen_gaji',x[0])))};
const _validate37oi=validate;validate=function(route,vals,id){let bad='';if(route===OID&&vals&&vals.periode){const p=payPer37(vals.periode);if(p)vals.periode=p+'-01';else bad='Use mm-yyyy, e.g. 11-2026'}
 if(route==='/komponen_gaji'&&vals&&vals.sistem)vals.metode=vals.sistem===VAR37?'Individual':'System';
 if(route==='/new_employee'&&vals&&vals.allow){let A={};try{A=JSON.parse(vals.allow)||{}}catch(x){}Object.keys(A).forEach(k=>{if(!neInd37(k))delete A[k]});vals.allow=JSON.stringify(A)}
 const E=_validate37oi.apply(this,arguments)||{};
 if(route===OID&&vals){if(bad)E.periode=bad;const k=refFind('/komponen_gaji',vals.kode_komponen_gaji);if(k&&!oidOk37(k))E.kode_komponen_gaji=k.kode+' is not an Editable item'+(k.sistem?': it is calculated by '+k.sistem:METWHERE37[k.metode]?': use '+METWHERE37[k.metode]:'')+'.';
  if(!bad&&vals.periode&&vals.nik){const run=runOf(String(vals.periode).slice(0,7)),x=run&&run.rows.find(z=>z.nik===vals.nik);if(x&&x.is_posted==='Yes')E.periode='The payroll of this month is already posted for this employee.'}
  if(vals.upah!==''&&vals.upah!=null&&!(+vals.upah>0||(+vals.upah===0&&isTp37(vals.kode_komponen_gaji))))E.upah='The amount must be more than 0.'}
 if(route==='/komponen_gaji'&&vals){if(vals.sistem)delete E.metode;else if(!MET37.includes(vals.metode))E.metode='Choose the method'}
 if(route==='/posisi'&&vals&&vals.level_start&&vals.level_end&&lvlRank37(vals.level_end)<lvlRank37(vals.level_start))E.level_end='Job Level End is below Job Level Start.';
 if(route==='/new_employee'&&vals&&vals.kode_posisi&&vals.kode_tingkat_jabatan&&!lvlRange37(vals.kode_posisi).includes(vals.kode_tingkat_jabatan))E.kode_tingkat_jabatan='Choose a job level of this job title: '+lvlRange37(vals.kode_posisi).join(', ');
 return E};
/* the period is shown as mm-yyyy in the list and the detail */
const _vtrx37oi=V.trx;V.trx=route=>{const h=_vtrx37oi(route);if(route!==OID)return h;const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return h.replace(/>01 (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})</g,(m,a,y)=>'>'+String(M.indexOf(a)+1).padStart(2,'0')+'-'+y+'<')};

/* ---------- UAT6-05: New Employee › Salary & Payroll — only the Individual items of the template are filled ---------- */
/* the items of a new employee's salary, as the server takes them (NewEmployeeService: Individual, Editable, Tunjangan Prestasi and
   Insentif Kinerja; the old HRIS did the same, upload of 12-12-2026); an individual deduction (e.g. D99) too (the user, 03-12-2026) */
const neInd37=k=>{const m=refFind('/komponen_gaji',k);return BASIC.includes(k)||!!m&&!m.sistem&&!SYS37.includes(k)&&(m.metode==='Individual'||m.metode==='Editable')};
salaryWidget=function(cur){const t=refFind('/template_gaji',cur.salary_tpl),items=t?tplItems(t):[];let A={};try{A=JSON.parse(cur.allow||'{}')||{}}catch(x){}
 if(!cur.kode_perusahaan)return '<div class="lbl full"><span>Salary Items</span><input type="hidden" id="f_allow" name="allow" value="'+esc(cur.allow||'{}')+'"><div class="mut small">Choose the Company first.</div></div>';
 if(!t)return '<div class="lbl full"><span>Salary Items</span><input type="hidden" id="f_allow" name="allow" value="{}"><div class="mut small">Choose a Salary Template first.</div></div>';
 const basic=items.find(k=>BASIC.includes(k))||'I01',L_=[basic].concat(items.filter(k=>k!==basic&&neInd37(k))),C=items.filter(k=>isCrit37(k)),er=S.drawer&&S.drawer.err&&S.drawer.err.allow;Object.keys(A).forEach(k=>{if(!L_.includes(k))delete A[k]});
 const row=k=>{const n=nmOf('/komponen_gaji',k)||k;return '<tr><td><b>'+esc(n)+'</b>'+(k===basic?' <span class="req">*</span>':'')+' <span class="mut small">'+esc(k)+'</span></td><td><input data-money type="number" min="0" step="any" inputmode="decimal" data-allow="'+esc(k)+'" value="'+esc(A[k]==null?'':A[k])+'" aria-label="Amount of '+esc(n)+'"'+(k===basic&&er?' aria-invalid="true"':'')+'></td></tr>'};
 const crit=C.map(k=>{const c=critAmt37(cur,k,cur.tanggal_bergabung);return c&&c.found?'<li>'+esc(nmOf('/komponen_gaji',k)||k)+': <b>'+rp(c.amt)+'</b> <span class="mut">('+esc(c.crit)+')</span></li>':''}).join('');
 return '<div class="lbl full"><span>Salary Items — '+esc(t.nama)+' <span class="mut small" style="font-weight:400">(Individual items of the template)</span></span><input type="hidden" id="f_allow" name="allow" value="'+esc(JSON.stringify(A))+'">'+/* income and deduction apart (the user, 03-12-2026) */[['Income',L_.filter(k=>(refFind('/komponen_gaji',k)||{}).iod!=='Deduction')],['Deduction',L_.filter(k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction')]].filter(g=>g[1].length).map(g=>'<div class="tw fam" style="margin-bottom:10px"><table><thead><tr><th>'+g[0]+'</th><th style="width:240px">Amount (Rp / month)</th></tr></thead><tbody>'+g[1].map(row).join('')+'</tbody></table></div>').join('')+(er?'<span class="err">'+er+'</span>':'')+
  (crit?'<details class="small" style="margin-top:8px"><summary>Paid automatically by Salary by Criteria</summary><ul style="margin:6px 0 0 18px">'+crit+'</ul></details>':'')+'</div>'};

/* ---------- UAT6-02/03/04: New Employee › Employment — level range, end of probation / contract, POH ---------- */
function lvlRange37(pos){const p=refFind('/posisi',pos);if(!p)return [];const L_=lvlCodes37(),a=L_.indexOf(p.level_start||p.kode_tingkat_jabatan),z=L_.indexOf(p.level_end||p.level_start||p.kode_tingkat_jabatan);return a<0||z<0?L_:L_.slice(Math.min(a,z),Math.max(a,z)+1)}
/* once: a title without an end level gets the range its own level and its active holders cover */
function lvlSeed37(){if(DB.__lvlr37)return 0;const L_=lvlCodes37(),H={};activeEmps().forEach(e=>{if(L_.includes(e.kode_tingkat_jabatan))(H[e.kode_posisi]=H[e.kode_posisi]||[]).push(L_.indexOf(e.kode_tingkat_jabatan))});
 (DB['/posisi']||[]).forEach(p=>{if(p.level_end)return;const own=L_.indexOf(p.level_start||p.kode_tingkat_jabatan),X=(H[p.kode]||[]).concat(own>=0?[own]:[]);if(!X.length)return;p.level_start=L_[Math.min(...X)];p.level_end=L_[Math.max(...X)]});DB.__lvlr37=1;return 1}
if(typeof DYN_K!=='undefined')DYN_K.push('kode_posisi');
const _optsFor37lv=optsFor;optsFor=function(f,cur){const o=_optsFor37lv.apply(this,arguments);if(f.k!=='kode_tingkat_jabatan'||!isNE())return o;const p=drawerCur().kode_posisi;if(!p)return [];const R=lvlRange37(p);return o.filter(x=>R.includes(x[0]))};
const _inp37lv=inp;inp=function(f,v,err){if(f.k!=='kode_tingkat_jabatan'||!isNE())return _inp37lv.apply(this,arguments);const p=drawerCur().kode_posisi;if(!p)return rpPick(f,'',[],err,{lock:1,ph:'Select a job title first'});
 const R=lvlRange37(p);if(!R.includes(v))v=R.length===1?R[0]:'';return _inp37lv.call(this,f,v,err)};
(function(){const c=CFG['/new_employee'],f=c&&c.F.find(x=>x.k==='poh');if(f){f.req=true;c._D=null}})();
document.addEventListener('change',e=>{const n=e.target;if(!isNE()||!['tanggal_bergabung','tanggal_awal','kontrak_awal','kode_tipe_karyawan'].includes(n.name))return;const fm=document.getElementById('frm'),val=k=>(fm&&fm.elements[k]&&fm.elements[k].value)||'',m=typeMonths(val('kode_tipe_karyawan'));
 const set=(k,d)=>{const b=document.querySelector('[data-dt="'+k+'"]');if(!b||!d)return;b.querySelector('.dt-t').value=dtShow(d);dtSet(b,d,false);b.dataset.fv=d};
 if(n.name==='tanggal_bergabung'&&n.value){const prev=window.__dtPrev||'';if(val('kontrak_awal')!==n.value&&(!val('kontrak_awal')||val('kontrak_awal')===prev||val('kontrak_awal')<n.value))set('kontrak_awal',n.value);['tanggal_awal','kontrak_awal'].forEach(k=>set(k,val(k)))}
 const st=val('kontrak_awal')||val('tanggal_awal')||val('tanggal_bergabung');if(m&&st)set('tanggal_akhir',contractEndOf(st,m))},true);

/* ---------- UAT6-12: choices come from the masters, not from fixed lists ---------- */
const relSys37=r=>(relOf(r)||{}).sys_rel||r,relNames37=()=>actNames('/family_relation');
const optsFrom37=(route,k,fn)=>{const f=((CFG[route]||{}).F||[]).find(x=>x.k===k&&x.type==='sel');if(f){const old=f.opts;Object.defineProperty(f,'opts',{configurable:true,enumerable:true,get:()=>{try{const o=fn();return o.length?o:old}catch(x){return old}},set(){}})}};
optsFrom37('/new_employee','emg_rel',relNames37);
optsFrom37('/personal_data_center','kewarganegaraan',()=>actNames('/negara'));
optsFrom37('/posisi','js_edu',()=>actNames('/jenjang_pendidikan'));
optsFrom37('/ptk_rule','lowest_requester_group',()=>(DB['/golongan']||[]).filter(g=>g.aktif!=='Inactive').map(g=>'Group '+g.kode));
/* PCN Type: the active types of the master; a system type is only used by New Employee. An upload can use the code or the name */
const pcnAct37=x=>x.aktif!=='Inactive'&&x.status!=='Inactive'&&x.r_system!=='Yes'&&x.nama!=='Recruit';
optsFrom37('/employee_movement','tipe_pcn',()=>(DB['/pcn_type']||[]).filter(pcnAct37).map(x=>x.nama));
(function(){const f=((CFG['/employee_movement']||{}).F||[]).find(x=>x.k==='tipe_pcn');if(f)f.upm='/pcn_type'})();
const _optsFor37pa=optsFor;optsFor=function(f,cur){const o=_optsFor37pa.apply(this,arguments);return f.k!=='tipe_pcn'?o:o.filter(x=>x[0]===cur||(DB['/pcn_type']||[]).some(y=>y.nama===x[0]&&pcnAct37(y)))};
/* PCN upload: a proposed value that is the same as the current value means "no change". The organization stays when the job
 * title changes, because a job title belongs to an organization. The contract dates are automatic: another date is shown. */
(function(){const c=CFG['/employee_movement'];if(!c)return;c.upNorm=o=>{const e=empBy(o.nik),t=pcnT37(o.tipe_pcn)||{},E={};if(!e)return E;
 const same={after_company:'kode_perusahaan',after_location:'kode_lokasi_fisik',after_payroll_location:'kode_lokasi_payroll',after:'kode_posisi',after_level:'kode_tingkat_jabatan',after_type:'kode_tipe_karyawan'};
 let eq=0;Object.keys(same).forEach(k=>{if(o[k]&&String(o[k])===String(e[same[k]]||'')){o[k]='';eq++}});
 if(o.after_department&&String(o.after_department)===String(e.kode_department||'')&&(!o.after||String(t.r_nochange||'').split(',').includes('after_department')))o.after_department='';
 if(eq&&!t.r_to&&t.r_contract!=='Yes'&&!['after_company','after_location','after_payroll_location','after_department','after','after_level','after_type'].some(k=>o[k]))return {nik:'All proposed data is the same as the current data of this employee, so nothing would change. Check that the file has the new data.'};
 if(t.r_to&&o.after_type&&o.after_type!==t.r_to)return {after_type:o.tipe_pcn+' changes the type to '+t.r_to+' (PCN Type master). Use that code or leave it empty.'};
 {const P_=pol('emp'),d_=+String(o.tanggal_efektif||'').slice(8,10);if(P_.pcn_lim==='Yes'&&+P_.pcn_lim_day>0&&d_>+P_.pcn_lim_day)E.tanggal_efektif='The policy allows an effective date from day 1 to day '+P_.pcn_lim_day+' of a month.'}
 if(t.r_contract!=='Yes'){['kontrak_mulai','kontrak_bulan','kontrak_selesai'].forEach(k=>{if(o[k]!==''&&o[k]!=null)E[k]='Only for a contract extension. Leave it empty for '+o.tipe_pcn+'.'});return E}
 if(+o.kontrak_bulan>0){const st=ctrStart37(e,o.tanggal_efektif),end=dAdd(mAdd(st,+o.kontrak_bulan),-1);
  if(o.kontrak_mulai&&o.kontrak_mulai!==st)E.kontrak_mulai='The contract starts on '+dmy31(st)+(pol('emp').pcn_contract_start==='No'?' (the day after the current contract)':' (Effective Date)')+'. Correct it or leave it empty.';
  else if(o.kontrak_selesai&&o.kontrak_selesai!==end)E.kontrak_selesai='With '+o.kontrak_bulan+' month(s) the contract ends on '+dmy31(end)+'. Correct it or leave it empty.'}
 return E}})();
optsFrom37('/leave_adjust','tahun',()=>{const y=+TODAY.slice(0,4);return [y-1,y,y+1].map(String)});
const _secSpec37=secSpec;secSpec=function(sid,v){if(sid!=='family')return _secSpec37.apply(this,arguments);v=v||{};return secById('family').f.replace(/(#rel:sel=)[^|>]*/,(m,a)=>a+optList(relNames37(),v.rel)).replace(/(#pend:sel=)[^|>]*/,(m,a)=>a+optList(actNames('/jenjang_pendidikan'),v.pend))};
famWidget=function(v){const R=famRows(v),N=relNames37();
 return '<div class="lbl full"><span>Family Members <span class="mut small" style="font-weight:400">(relations from Family Relation; spouse and children are used for PTKP and BPJS)</span></span><input type="hidden" id="f_family" name="family" value="'+esc(JSON.stringify(R))+'"><div class="tw fam"><table><thead><tr><th>Relation</th><th>Name</th><th>Gender</th><th>Date of Birth</th><th>Dependent</th><th style="width:1%"></th></tr></thead><tbody>'+
  R.map((r,i)=>{const s=(k,o)=>'<select data-fam="'+i+'.'+k+'" aria-label="'+k+'">'+o.map(x=>'<option'+(String(r[k])===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
   return '<tr><td>'+s('rel',N.includes(r.rel)||!r.rel?N:[r.rel].concat(N))+'</td><td><input data-fam="'+i+'.nama" value="'+esc(r.nama||'')+'" aria-label="Name" style="text-transform:uppercase"></td><td>'+s('jk',['Male','Female'])+'</td><td><input type="date" data-fam="'+i+'.tgl" value="'+esc(r.tgl||'')+'" aria-label="Date of Birth"></td><td>'+s('tanggungan',['Yes','No'])+'</td><td><button type="button" class="icb del" data-famdel="'+i+'" aria-label="Remove family member">'+ic('trash',15)+'</button></td></tr>'}).join('')+
  (R.length?'':'<tr><td colspan="6" class="mut small" style="text-align:center">No family member yet.</td></tr>')+'</tbody></table></div><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">'+N.map(n=>'<button type="button" class="btn sm" data-famadd37="'+esc(n)+'">+ '+esc(n)+'</button>').join('')+(N.length?'':'<span class="mut small">Add the relations in Personnel › Setup › Family Relation first.</span>')+'</div></div>'};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-famadd37]');if(!a)return;const R=famSync()||[],n=a.dataset.famadd37,s=relSys37(n),me=(readForm().jekel||'Male');R.push({rel:n,nama:'',jk:s==='Mother'?'Female':s==='Spouse'?(me==='Female'?'Male':'Female'):'Male',tgl:'',tanggungan:['Spouse','Child'].includes(s)?'Yes':'No'});famRerender(R)});
ptkpSuggest=function(cur){const F=famRows(cur.family).filter(x=>x.tanggungan==='Yes'),mar=/^(nikah|kawin|married)$/i.test(nmOf('/status_pernikahan',cur.kode_status_pernikahan)||''),n=Math.min(3,F.filter(x=>relSys37(x.rel)!=='Spouse').length);return (mar?'K/':'TK/')+n};

/* ---------- data updates (once) and the list of system items ---------- */
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{const n=trxStatusFix37()+salItemSeed37()+lvlSeed37();sysSync37();if(n)save()}catch(x){console.error(x)}return ok}})();
const _save37sy=save;save=function(){try{sysSync37()}catch(x){}return _save37sy.apply(this,arguments)};
/* the View button always answers, also when the dates did not change */
const _trxview37=ACT.trxdview;ACT.trxdview=(id,b)=>{const P=pst(b.dataset.r),bad=(x=>x('d1')&&x('d2')&&x('d1')>x('d2'))(k=>P['_'+k]!==undefined?P['_'+k]:P[k]);_trxview37(id,b);if(!bad)toast(trxRows(b.dataset.r).length+' record(s) in this period.')};

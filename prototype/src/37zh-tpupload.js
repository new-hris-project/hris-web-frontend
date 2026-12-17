/* ===== Tunjangan Prestasi can also be uploaded for one payroll month; Ungenerate in Monthly Salary ===== */

/* ---------- Other Income & Deduction accepts the performance allowance item of the Payroll Policy ----------
 * It stays an Individual item, calculated with the Performance Allowance Rate. A posted upload for a month replaces the
 * calculated amount (and an amount from Salary by Schedule) of that employee and month; it is paid as uploaded. */
const isTp37=code=>!!code&&String(code)===String(prPol().tp);
/* O-30 (17-12-2026): Editable items, THR items and Tunjangan Prestasi; never an Individual item (as the server) */
const oidOk37=k=>!!k&&(k.metode==='Editable'||isTp37(k.kode)||/^THR$/i.test(k.sistem||''));
const tpUpl37=(nik,p)=>(DB[OID]||[]).filter(s=>s.nik===nik&&s.status==='Posted'&&isTp37(s.kode_komponen_gaji)&&String(s.periode).startsWith(p));
/* never paid twice: with more than one posted upload in a month only the last one counts */
function tpUse37(s){if(!isTp37(s.kode_komponen_gaji))return true;const R=tpUpl37(s.nik,String(s.periode).slice(0,7));return !R.some(x=>(+x.id||0)>(+s.id||0))}
const _payHook37zh=payHook30;payHook30=function(e,p,comp){const out=_payHook37zh.apply(this,arguments);if(e&&tpUpl37(e.nik,p).length)for(let i=comp.length-1;i>=0;i--)if(isTp37(comp[i][2]))comp.splice(i,1);return out};
const _validate37zh=validate;validate=function(route,vals,id){const E=_validate37zh.apply(this,arguments)||{};
 if(route===OID&&vals&&isTp37(vals.kode_komponen_gaji)&&vals.nik&&vals.periode&&!E.periode&&!E.kode_komponen_gaji){const p=String(vals.periode).slice(0,7),x=(DB[OID]||[]).find(r=>String(r.id)!==String(id)&&r.nik===vals.nik&&isTp37(r.kode_komponen_gaji)&&String(r.periode).startsWith(p)&&!/cancel|reject/i.test(r.status||''));
  if(x)E.kode_komponen_gaji='This employee already has an uploaded '+(nmOf('/komponen_gaji',x.kode_komponen_gaji)||x.kode_komponen_gaji)+' for '+pfmt(p)+' ('+rp(x.upah)+'). Delete or cancel that record first.'}
 return E};

/* ---------- Monthly Salary: Ungenerate selected / all ----------
 * Only the calculated results of the month are deleted. Violations, uploads, loans, masters and settings are never touched.
 * The recorded history (Salary History) cannot be unposted or ungenerated: it would be calculated again. */
const isHist37=x=>!!(x&&x.calc&&x.calc.hist);
const pedPick37=(id,P,run)=>id==='all'?run.rows.slice():run.rows.filter(x=>P.esel&&P.esel.has&&P.esel.has(x.nik));
function ungenCheck37(id,r){const P=pst(r),run=runOf(P.per);if(!run)return 'There is no payroll list for this month.';if(run.transfer||run.status==='Paid')return 'Cancel the payment and the transfer first.';
 const R=pedPick37(id,P,run);if(!R.length)return 'Select the employees first.';if(R.some(isHist37))return 'This month is recorded payroll history. It cannot be ungenerated.';
 const n=R.filter(x=>x.is_posted==='Yes').length;return n?n+' employee(s) are still posted. Unpost them first.':''}
ACT.pedungen=(id,b)=>{const r=b.dataset.r,m=ungenCheck37(id,r);if(m){toast(m,'err');return}const P=pst(r),n=pedPick37(id,P,runOf(P.per)).length;
 S.modal={k:'confirm',t:'Ungenerate '+n+' employee(s)?',b:'The calculated payroll of '+esc(pfmt(P.per))+' is deleted for these employees. Violations, uploads, loans, salary data and settings stay as they are. Then click <b>Generate</b> to calculate again with the latest data.',ok:'Ungenerate',act:'pedungenok',id:id,r,d:1,i:'x'};render()};
ACT.pedungenok=(id,b)=>{const r=b.dataset.r,m=ungenCheck37(id,r);S.modal=null;if(m){render();toast(m,'err');return}const P=pst(r),run=runOf(P.per),R=new Set(pedPick37(id,P,run)),n=R.size;
 run.rows=run.rows.filter(x=>!R.has(x));if(!run.rows.length)DB.payruns=DB.payruns.filter(x=>x!==run);else runSt37(run);P.esel=new Set();P.pg=1;syncPeriod();
 audit({action:'Delete',route:r,record:'Payroll '+P.per,detail:'Ungenerated '+n+' employee(s)'});save();render();toast(n+' employee(s) ungenerated. Click Generate to calculate again.')};
const _pedunpost37zh=ACT.pedunpost;ACT.pedunpost=function(id,b){const P=pst(b.dataset.r),run=runOf(P.per);if(run&&pedPick37(id,P,run).some(isHist37)){toast('This month is recorded payroll history. It cannot be unposted.','err');return}return _pedunpost37zh.apply(this,arguments)};
/* Generate for all employees keeps the results that are already posted */
const _genPayroll37zh=genPayroll;genPayroll=function(p,cos,niks){const old=niks?null:runOf(p),K=old?old.rows.filter(x=>x.is_posted==='Yes'):[];if(!K.length)return _genPayroll37zh.apply(this,arguments);
 const r=_genPayroll37zh.apply(this,arguments),by=new Map(K.map(x=>[x.nik,x]));r.rows=r.rows.map(x=>{const k=by.get(x.nik);if(k){by.delete(x.nik);return k}return x}).concat([...by.values()]);
 r.companies=[...new Set((old.companies||[]).concat(cos))];['transfer','paid'].forEach(k=>{if(old[k])r[k]=old[k]});if(old.status==='Paid')r.status='Paid';else runSt37(r);return r};

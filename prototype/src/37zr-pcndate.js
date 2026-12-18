/* ===== PCN follows its effective date, as the salary decisions do (decided on 1 December 2026) =====
 * 1. A PCN can be entered and uploaded early. Since 12-12-2026 it can also be approved and posted early: the server keeps it
 *    as a scheduled PCN until its effective date (MovementModule::notDue, PcnDue; full check 18-12-2026, U-29).
 * 2. Payroll and THR use the job data (company, location, organization, job title, level, employment type and contract)
 *    that were in force at the end of their month. A posted PCN with a later effective date does not count there.
 * What each PCN changed is written down at posting (r.__undo). A PCN without it cannot be taken back, so the current
 * data are used. Payroll that is already saved is not calculated again. */
const PCNR37='/employee_movement';
const pcnPosted37=nik=>(DB[PCNR37]||[]).filter(r=>r.status==='Posted'&&String(r.nik)===String(nik)&&r.__undo&&r.__undo.e);
/* only the values that differ from now: {field: value}; undefined = the field did not exist */
function jobAt37(e,p){const L_=pcnPosted37(e.nik),end=endOf37(p),F=L_.filter(r=>String(r.tanggal_efektif)>end).sort(skLater37),out={};if(!F.length)return out;
 UNJOB37.forEach(k=>{const f=F.find(r=>r.__undo.e[k]);if(!f)return;
  /* a PCN with an earlier effective date that was posted later counts in that month */
  const A=L_.filter(r=>String(r.tanggal_efektif)<=end&&r.__undo.e[k]&&skLater37(r,f)>0).sort(skOrd37),j=A.length?A[A.length-1].__undo.e[k][1]:f.__undo.e[k][0];
  out[k]=j===null?undefined:JSON.parse(j)});return out}
/* run something with the job data of that month; the employee always gets the own values back */
function withJob37(E,p,fn){const ch=[];E.forEach(e=>{if(!e||!e.nik)return;const J=jobAt37(e,p),K=Object.keys(J);if(!K.length)return;
  const own={};K.concat('kode_gol').forEach(k=>{own[k]=k in e?[e[k]]:null});ch.push([e,own]);K.forEach(k=>{if(J[k]===undefined)delete e[k];else e[k]=J[k]})});
 try{return fn()}finally{ch.forEach(([e,own])=>Object.keys(own).forEach(k=>{if(own[k])e[k]=own[k][0];else delete e[k]}))}}
const pcnEmps37=p=>{const end=endOf37(p),N=new Set((DB[PCNR37]||[]).filter(r=>r.status==='Posted'&&String(r.tanggal_efektif)>end).map(r=>String(r.nik)));return N.size?(DB['/personal_data_center']||[]).filter(e=>N.has(String(e.nik))):[]};
const _calcPay37zr=calcPay;calcPay=function(e,p){const a=arguments;return withJob37([e],p,()=>_calcPay37zr.apply(this,a))};
const _payRow37zr=payRow;payRow=function(e,p){const a=arguments;return withJob37([e],p,()=>_payRow37zr.apply(this,a))};
/* these also choose the employees by company */
const _genPayroll37zr=genPayroll;genPayroll=function(p){const a=arguments;return withJob37(pcnEmps37(p),p,()=>_genPayroll37zr.apply(this,a))};
const _genThr37zr=genThr;genThr=function(p){const a=arguments;return withJob37(pcnEmps37(p),p,()=>_genThr37zr.apply(this,a))};
if(typeof genThr37==='function'){const f=genThr37;genThr37=function(p){const a=arguments;return withJob37(pcnEmps37(p),p,()=>f.apply(this,a))}}

(function(){const c=CFG[PCNR37],op=c.onPost;c.onPost=r=>{r.__pseq=pcnPosted37(r.nik).reduce((m,x)=>x===r?m:Math.max(m,+x.__pseq||0),0)+1;return op?op(r):undefined}})();
if(TRX[PCNR37])TRX[PCNR37].postNote='A PCN can be approved and posted before its effective date: posted early, it shows as Scheduled and changes the working information and Job History on the effective date. Payroll of earlier months keeps the earlier job data.';

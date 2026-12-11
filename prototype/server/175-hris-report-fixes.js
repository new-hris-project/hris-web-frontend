/* Report check 12-12-2026 (docs/report-check-20261212.md).
   A month paid before HRIS (moved from the old payroll) has no payment rows per bank account. The screens said
   "is not confirmed yet" (Salary Payment) or gave an empty bank file (Payroll Process): say it plainly instead. */
const XOLDPAID='No payment list: this month was paid in the old HRIS.';
(function(){if(typeof SRVX==='undefined'||typeof XSP==='undefined'||!SRVX[XSP])return;const old=SRVX[XSP];
 SRVX[XSP]=r=>{const h=old(r),P=xp(r),run=(P.runs||[]).find(x=>x.period===P.per);
  if(!run||(P.rows||[]).length||!(P.part==='Non Upah'?run.nu_payment_date:run.status==='Paid'))return h;
  return h.replace('The '+P.part+' payment of '+pfmt(P.per)+' is not confirmed yet.',XOLDPAID)}})();
/* Payroll Process › bank file: the server answers only for a paid month, so no rows = no payment list (no empty CSV) */
(function(){if(typeof xDo!=='function')return;const old=xDo;
 xDo=(r,text,work,done)=>old(r,text,work,text==='Preparing the bank file…'?(R=>Array.isArray(R)&&!R.length?XOLDPAID:done(R)):done)})();

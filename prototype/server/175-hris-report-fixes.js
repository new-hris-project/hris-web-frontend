/* Report check 12-12-2026 (docs/report-check-20261212.md).
   Salary Payment: a month paid before HRIS (moved from the old payroll) has no payment rows per account. The page said
   "is not confirmed yet", which is wrong for a Paid month: say that the month was paid before HRIS instead. */
(function(){if(typeof SRVX==='undefined'||typeof XSP==='undefined'||!SRVX[XSP])return;const old=SRVX[XSP];
 SRVX[XSP]=r=>{const h=old(r),P=xp(r),run=(P.runs||[]).find(x=>x.period===P.per);
  if(!run||(P.rows||[]).length||!(P.part==='Non Upah'?run.nu_payment_date:run.status==='Paid'))return h;
  return h.replace('The '+P.part+' payment of '+pfmt(P.per)+' is not confirmed yet.','The '+P.part+' payment of '+pfmt(P.per)+' was paid before HRIS: the old payroll was moved without the payment rows per bank account, so this month has no bank list here.')}})();

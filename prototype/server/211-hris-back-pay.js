/* ===== New Hire back pay (the user, 17-12-2026, option A) =====
 * New Employee › Salary: "Salary Effective Date" (default the Join Date, not before it, may be later: an employee of 2020 new in
 * HRIS gets the salary from 01-12-2026). Monthly Salary pays the months from that date without a salary on Rapel (+) I07; the
 * slip detail and the Monthly Salary Editor show those months. The server checks and calculates everything again. */
(function(){const NE=CFG['/new_employee'];if(!NE)return;
 if(!NE.F.some(f=>f.k==='salary_eff')){const i=NE.F.findIndex(f=>f.k==='salary_tpl');NE.F.splice(i<0?NE.F.length:i+1,0,...pform('Salary Effective Date#salary_eff:date'));NE._D=null}
 if(typeof NEQ!=='undefined')NEQ['salary.effective_from']='salary_eff'})();
/* empty = the Join Date; before the Join Date is refused (also by the server) */
{const _v=validate;validate=function(route,vals){const E=_v.apply(this,arguments)||{};if(route==='/new_employee'&&vals){const j=String(vals.tanggal_bergabung||'');
  if(!vals.salary_eff&&j)vals.salary_eff=j;if(j&&vals.salary_eff&&String(vals.salary_eff)<j)E.salary_eff='The salary effective date is before the join date.'}return E}}
/* the months paid as back pay in a result: [{month, share, basic, items, amount}] in totals.rapel */
function xBackPay(d){const L=((d||{}).totals||{}).rapel||[];if(!L.length)return '';const sum=o=>Object.values(o||{}).reduce((t,v)=>t+(+v||0),0);
 return '<h3 style="font-size:14px;margin:14px 0 6px">Back pay (Rapel) · months without a salary since the Salary Effective Date, and backdated Individual Salary Changes (difference)</h3>'+
  xTable([['Month'],['Source'],['Share of the month',1],['Basic salary',1],['Allowances',1],['Amount',1]],L.map(b=>'<tr><td>'+esc(pfmt(b.month))+'</td><td>'+(b.sk?'Individual Salary Change #'+esc(b.sk):'New Hire')+'</td><td class="r">'+esc((Math.round((+b.share||0)*10000)/100)+'%')+'</td><td class="r">'+xAmt(b.basic)+'</td><td class="r">'+xAmt(sum(b.items))+'</td><td class="r">'+xAmt(b.amount)+'</td></tr>'))}
{const _b=xsvBody;xsvBody=function(){const E=XSV.e,h=_b.apply(this,arguments);return E&&E.d?h+xBackPay(E.d):h}}

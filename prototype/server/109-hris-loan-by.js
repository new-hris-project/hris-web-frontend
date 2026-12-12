/* Loan Application by Tenor or by Amount (the user, 10-12-2026): By Tenor = give the tenor, the system finds the installment;
   By Amount = give the installment, the system finds the tenor. Before Save the form shows every installment; the last one
   is the rest of the loan, as the payroll takes it (LoanSchedule). The server sets the same values when it saves. */
addF('/employee_loan','Calculation#loan_by:sel=By Tenor,By Amount','total');
{const f=((CFG['/employee_loan']||{}).F||[]).find(x=>x.k==='amount_per_month');if(f)f.noUp=0}
{const ym=d=>{d=String(d||'');let m=d.match(/^(\d{4})-(\d{2})/);if(m)return [+m[1],+m[2]];m=d.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);return m?[+m[3],+m[2]]:null};
 const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const lock=(el,on,why)=>{if(!el)return;el.readOnly=on;el.tabIndex=on?-1:0;el.title=on?why:'';el.style.background=on?'var(--line2)':'';on?el.setAttribute('aria-readonly','true'):el.removeAttribute('aria-readonly')};
 const setV=(el,v)=>{if(el&&String(el.value)!==String(v))el.value=v};
 lnPerMonth=function(){const a=document.getElementById('f_amount_per_month'),tn=document.getElementById('f_tenor');if(!a||!tn||!S.drawer||S.drawer.r!=='/employee_loan')return;
  const g=id=>(document.getElementById(id)||{}).value||'',by=g('f_loan_by')==='By Amount'?'By Amount':'By Tenor',t=Math.floor(+g('f_total')||0);
  let n=0,amt=0;
  if(by==='By Amount'){lock(a,false);lock(tn,true,'Loan Amount / Installment, rounded up');amt=Math.floor(+a.value||0);n=t>0&&amt>0&&amt<=t?Math.ceil(t/amt):0;setV(tn,n||'')}
  else{lock(tn,false);lock(a,true,'Loan Amount / Tenor');n=Math.floor(+tn.value||0)||1;amt=t>0?Math.floor(t/n):0;setV(a,t>0?amt:'')}
  /* the installments, under the form fields */
  let box=document.getElementById('ln_prev');const host=a.closest('label');
  if(!box&&host&&host.parentElement){box=document.createElement('div');box.id='ln_prev';box.style.cssText='grid-column:1/-1;margin-top:6px';host.parentElement.appendChild(box)}
  if(!box)return;
  if(!(t>0&&n>0&&amt>0)){box.innerHTML='<div class="mut small">'+(by==='By Amount'&&amt>t&&t>0?'The installment cannot be more than the Loan Amount.':'Fill in the Loan Amount and the '+(by==='By Amount'?'Installment':'Tenor')+' to see the installments.')+'</div>';return}
  if(n>360){box.innerHTML='<div class="mut small">More than 360 installments: check the amounts.</div>';return}
  /* a subsidized loan type: each installment split into the employee and the company share, as the loan detail (UAT 09-12-2026) */
  const lt=(typeof refFind==='function'&&refFind('/tipe_pinjaman',g('f_loan_type')))||{},co=Math.max(0,+lt.subsidi_perusahaan||0),em=Math.max(0,+lt.porsi_karyawan||0),sub=co>0,own=v=>Math.round(v*em/(em+co));
  const s=ym(g('f_effective_date'));let left=t,rows='';
  for(let i=1;i<=n;i++){const due=i===n?left:Math.min(amt,left);left-=due;
   const per=s?(()=>{const k=s[0]*12+s[1]-1+i-1;return MN[k%12]+' '+Math.floor(k/12)})():'Month '+i;
   rows+='<tr><td class="num">'+i+'</td><td>'+per+'</td><td class="num">'+rp(due)+'</td>'+(sub?'<td class="num">'+rp(own(due))+'</td><td class="num">'+rp(due-own(due))+'</td>':'')+'<td class="num">'+rp(left)+'</td></tr>'}
  box.innerHTML='<div style="font-weight:600;margin:4px 0">Installments · '+n+' × '+rp(amt)+(t-amt*(n-1)!==amt?' (last '+rp(t-amt*(n-1))+')':'')+'</div>'+
   '<div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px"><table class="tbl" style="width:100%"><thead><tr><th class="num">No</th><th>Period</th><th class="num">Installment</th>'+(sub?'<th class="num">Employee</th><th class="num">Company</th>':'')+'<th class="num">Remaining</th></tr></thead><tbody>'+rows+'</tbody></table></div>'};
 const _h=e=>{const id=e.target&&e.target.id;if(['f_total','f_tenor','f_amount_per_month','f_loan_by','f_effective_date','f_loan_type'].includes(id))lnPerMonth()};
 document.addEventListener('input',_h);document.addEventListener('change',_h)}

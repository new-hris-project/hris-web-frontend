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
  const g=id=>(document.getElementById(id)||{}).value||'',by=g('f_loan_by')==='By Amount'?'By Amount':'By Tenor',T=Math.floor(+g('f_total')||0);
  /* USER DECISION C (13-12-2026): a subsidized loan type makes the loan of the employee = Loan Amount x employee share (10 million,
     subsidy 50% = 5 million); the installments are of that part only, as the server saves it (LoanModule::own) */
  const sh=lnShare({loan_type:g('f_loan_type')}),t=sh>=100?T:Math.round(T*sh/100);
  let n=0,amt=0;
  if(by==='By Amount'){lock(a,false);lock(tn,true,'Employee Loan / Installment, rounded up');amt=Math.floor(+a.value||0);n=t>0&&amt>0&&amt<=t?Math.ceil(t/amt):0;setV(tn,n||'')}
  else{lock(tn,false);lock(a,true,'Employee Loan (Loan Amount less subsidy) / Tenor');n=Math.floor(+tn.value||0)||1;amt=t>0?Math.floor(t/n):0;setV(a,t>0?amt:'')}
  /* the installments, under the form fields */
  let box=document.getElementById('ln_prev');const host=a.closest('label');
  if(!box&&host&&host.parentElement){box=document.createElement('div');box.id='ln_prev';box.style.cssText='grid-column:1/-1;margin-top:6px';host.parentElement.appendChild(box)}
  if(!box)return;
  const subTxt=sh<100&&T>0?'<div class="small" style="margin:4px 0">Loan Amount '+rp(T)+' less Company Subsidy '+rp(T-t)+' ('+fmtN(100-sh)+'%, Loan Type) = <b>Employee Loan '+rp(t)+'</b>. Only the employee loan is deducted.</div>':'';
  if(!(t>0&&n>0&&amt>0)){box.innerHTML=subTxt+'<div class="mut small">'+(by==='By Amount'&&amt>t&&t>0?'The installment cannot be more than the Employee Loan.':'Fill in the Loan Amount and the '+(by==='By Amount'?'Installment':'Tenor')+' to see the installments.')+'</div>';return}
  if(n>360){box.innerHTML='<div class="mut small">More than 360 installments: check the amounts.</div>';return}
  /* UAT B2 (user, 14-12-2026): each installment in columns: Company (the subsidy part of the installment), Employee (deducted
     from the salary) and Total. The subsidy (Loan Amount - Employee Loan) is spread over the same installments, the last one the rest. */
  const C=Math.max(0,T-t),cam=Math.floor(C/n);
  const s=ym(g('f_effective_date'));let left=t,cleft=C,rows='',sE=0,sC=0;
  for(let i=1;i<=n;i++){const due=i===n?left:Math.min(amt,left),cdue=i===n?cleft:Math.min(cam,cleft);left-=due;cleft-=cdue;sE+=due;sC+=cdue;
   const per=s?(()=>{const k=s[0]*12+s[1]-1+i-1;return MN[k%12]+' '+Math.floor(k/12)})():'Month '+i;
   rows+='<tr><td class="num">'+i+'</td><td>'+per+'</td><td class="num">'+rp(cdue)+'</td><td class="num">'+rp(due)+'</td><td class="num">'+rp(due+cdue)+'</td><td class="num">'+rp(left)+'</td></tr>'}
  box.innerHTML=subTxt+'<div style="font-weight:600;margin:4px 0">Installments · '+n+' × '+rp(amt)+(t-amt*(n-1)!==amt?' (last '+rp(t-amt*(n-1))+')':'')+'</div>'+
   '<div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px"><table class="tbl" style="width:100%"><thead><tr><th class="num">Installment</th><th>Period</th><th class="num">Company</th><th class="num">Employee</th><th class="num">Total</th><th class="num" title="Employee Loan still to pay">Remaining</th></tr></thead><tbody>'+rows+'</tbody>'+
   '<tfoot><tr style="font-weight:700"><td colspan="2">Total</td><td class="num">'+rp(sC)+'</td><td class="num">'+rp(sE)+'</td><td class="num">'+rp(sC+sE)+'</td><td></td></tr></tfoot></table></div>'};
 const _h=e=>{const id=e.target&&e.target.id;if(['f_total','f_tenor','f_amount_per_month','f_loan_by','f_effective_date','f_loan_type'].includes(id))lnPerMonth()};
 document.addEventListener('input',_h);document.addEventListener('change',_h)}

/* Loan Type › Sparepart Schedule: its hint (src/02-spec.js LOAN_SP_HINT, UAT 13-12-2026) under the field of the form */
{const _inp109=inp;inp=function(f,v,err){const h=_inp109.apply(this,arguments),t=f&&S.drawer&&S.drawer.r==='/tipe_pinjaman'&&f.k==='jadwal_sparepart'?(f.hint||(typeof LOAN_SP_HINT!=='undefined'?LOAN_SP_HINT:'')):'';
 return t&&/<\/label>$/.test(h)?h.replace(/<\/label>$/,'<span class="mut small" style="display:block;margin-top:4px;font-weight:400">'+esc(t)+'</span></label>'):h}}

/* Loan Application › Status (UAT 13-12-2026): besides Disbursed (every disbursed loan) also "Disbursed – running" and "Closed /
   Paid off". Paid off is derived: the balance is 0 at the end of the chosen month (the last installment is passed, or the loan is
   eliminated). These two read the balances from the server (payroll/loans?state=open|closed), one page at a time; a click on a
   loan shows it in the Disbursed list, where it can be opened. */
{const R0='/employee_loan',LNST={LnRun:['open','Disbursed – running'],LnPaid:['closed','Closed / Paid off']},LNP={};
 const lab=r=>({Todo:'To process',All:'All statuses',Open:tLab(r,'In Progress'),Approved:'Approved',Posted:tLab(r,'Posted'),Closed:'Cancelled / Rejected'});
 const lnStPage=r=>{const P=pst(r),st=LNST[P.ttab],per=P.lnper||xToday().slice(0,7),q=(P.lnq||'').trim(),pz=pgSize(r),pg=P.lnpg||1,k=[st[0],per,q,pg,pz].join('|'),C=LNP[r]||(LNP[r]={});
  if(C.key!==k&&C.busy!==k){C.busy=k;sapi('GET','payroll/loans?state='+st[0]+'&period='+per+'&page='+pg+'&limit='+pz+(q?'&search='+encodeURIComponent(q):''))
   .then(d=>{C.rows=d.rows||[];C.total=+d.total||0;C.err=''},e=>{C.rows=[];C.total=0;C.err=e.message}).then(()=>{C.key=k;C.busy='';if(S.v===r)render()})}
  const L=lab(r),sel='<label class="row small" style="gap:6px"><b>Status</b><select data-chg="trxst" data-r="'+r+'" aria-label="Status filter" data-keep style="width:auto;height:36px">'+
   Object.keys(L).map(x=>'<option value="'+x+'">'+esc(L[x])+'</option>').concat(Object.keys(LNST).map(x=>'<option value="'+x+'"'+(x===P.ttab?' selected':'')+'>'+esc(LNST[x][1])+(x===P.ttab&&C.key===k?' ('+C.total.toLocaleString('id-ID')+')':'')+'</option>')).join('')+'</select></label>';
  const per2='<label class="row small" style="gap:6px" title="The balance of each loan at the end of this month"><b>Balance as of</b><input type="month" data-chg="lnstper" data-r="'+r+'" value="'+per+'" aria-label="Balance as of (month)" style="width:170px"></label>';
  const srch='<input data-chg="lnstq" data-r="'+r+'" value="'+esc(P.lnq||'')+'" placeholder="Search employee, then Enter" aria-label="Search" style="width:240px">';
  const rows=(C.rows||[]).map(x=>{const s=x.eliminated_at&&String(x.eliminated_at).slice(0,7)<=per?'Eliminated':+x.outstanding>0?'Running':'Paid off';
   return '<tr class="clk" data-act="lnstgo" data-id="'+esc(x.number||x.employee_no)+'" data-r="'+r+'"><td>'+esc(x.number||'#'+x.id)+'</td><td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(nmOf('/tipe_pinjaman',x.loan_type_code)||x.loan_type_code)+'</td><td>'+esc(pfmt(x.first_installment_period))+'</td><td class="r num">'+rp(x.total)+'</td><td class="r num">'+rp(x.paid)+'</td><td class="r num">'+rp(x.outstanding)+'</td><td><span class="chip'+(s==='Running'?' c-ok':'')+'">'+esc(s)+'</span></td></tr>'}).join('');
  const pages=Math.max(1,Math.ceil((C.total||0)/pz)),busy=C.key!==k;
  const pgr='<div class="pg"><span class="mut small row" style="gap:14px"><span>'+(C.total?'Page '+pg+' of '+pages+' · '+C.total.toLocaleString('id-ID')+' loan(s)':'0 data')+'</span>'+(busy?'<span role="status" class="chip">Loading…</span>':'')+(C.err&&!busy?'<span class="chip" role="alert">'+esc(C.err)+'</span>':'')+'</span><div class="pb"><button data-act="lnstpg" data-r="'+r+'" data-id="'+(pg-1)+'"'+(pg<=1?' disabled':'')+' aria-label="Previous page">‹</button><button data-act="lnstpg" data-r="'+r+'" data-id="'+(pg+1)+'"'+(pg>=pages?' disabled':'')+' aria-label="Next page">›</button></div></div>';
  return ph(CFG[r].ti||'Loan Application',LNST[P.ttab][1]+': '+(P.ttab==='LnPaid'?'disbursed loans with no balance left at the end of the month (last installment passed, or eliminated).':'disbursed loans with a balance left at the end of the month.')+' Click a loan to see it in the Disbursed list.')+
   '<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap">'+sel+per2+srch+'</div></div><div class="tw"><table><thead><tr><th>Loan No.</th><th>Employee ID</th><th>Name</th><th>Loan Type</th><th>First month</th><th class="r">Employee Loan</th><th class="r">Paid</th><th class="r">Balance</th><th>Status</th></tr></thead><tbody>'+
   (rows||'<tr><td colspan="9" class="mut">'+(busy?'Loading…':'No loans.')+'</td></tr>')+'</tbody></table></div>'+pgr+'</section>'};
 const _page109=page;page=function(){const r=S.v,P=r===R0?pst(r):null;
  if(P&&LNST[P.ttab]&&P.det==null&&typeof SRV!=='undefined'&&SRV.ready)return lnStPage(r);
  const h=_page109.apply(this,arguments);if(r!==R0||typeof h!=='string')return h;
  return h.replace(/(<select data-chg="trxst"[^>]*>[\s\S]*?)(<\/select>)/,(m,a,b)=>a+Object.keys(LNST).map(x=>'<option value="'+x+'">'+esc(LNST[x][1])+'</option>').join('')+b)};
 CHG.lnstper=el=>{if(/^\d{4}-\d\d$/.test(el.value)){const P=pst(el.dataset.r);P.lnper=el.value;P.lnpg=1;render()}};
 CHG.lnstq=el=>{const P=pst(el.dataset.r);P.lnq=el.value.trim();P.lnpg=1;render()};
 ACT.lnstpg=(id,b)=>{pst(b.dataset.r).lnpg=Math.max(1,+id||1);render()};
 ACT.lnstgo=(id,b)=>{const P=pst(b.dataset.r);P.ttab='Posted';P.q=String(id||'');P.pg=1;render()}}

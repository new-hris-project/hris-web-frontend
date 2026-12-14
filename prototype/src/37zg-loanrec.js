/* ===== PDC > Benefits & Leave > Loan Record: the disbursed loans of one employee, as in the Loan Record report =====
 * Read-only: the loans come from Loan Application (posted) and Loan Elimination. Paid and balance are up to the last posted payroll month. */

/* ---------- one-time: original application numbers and disbursed amounts of the uploaded loans ({id, rows} in update.json) ---------- */
function updLoanRef37(){const C=typeof UAT_UPD!=='undefined'&&IS_UAT&&UAT_UPD.loanRef;if(!C||(DB.__upd||{})[C.id]||!(DB['/employee_loan']||[]).length)return 0;
 const used=new Set();let n=0,d=0;C.rows.forEach(x=>{const l=DB['/employee_loan'].find(y=>!used.has(y)&&y.created_by==='Upload'&&String(y.nik)===x.nik&&y.loan_type===x.t&&y.effective_date===x.ef&&+y.amount_per_month===x.amt&&+(y.tenor_file||y.tenor_orig||y.tenor)===x.tenor&&+(y.total_file||y.total)===x.total);
  if(!l)return;used.add(l);if(!l.nomor){l.nomor=x.no;if(!l.no_loan)l.no_loan=x.no;n++}
  if(x.dis&&l.total_file&&+l.total!==x.dis&&Math.abs(+l.total-x.dis)<=100){l.total=x.dis;d++}});
 DB.__upd=Object.assign({},DB.__upd,{[C.id]:{at:nowS(),numbers:n,amounts:d}});audit({action:'Update',route:'/employee_loan',record:'Loan Record',detail:n+' application numbers, '+d+' disbursed amounts'});return 1}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{if(updLoanRef37())save()}catch(x){console.error(x)}return ok}})();

/* ---------- one-time: loans of a file with the full loan value and the application number ({id, rows} in update.json).
   A loan that is already there (same number, or same employee, type and installment) is not added again. ---------- */
function updLoanFile37(){let n=0;if(typeof UAT_UPD!=='undefined'&&IS_UAT&&UAT_UPD.loanFile)[].concat(UAT_UPD.loanFile).forEach(C=>{n+=updLoanOne37(C)});return n}
function updLoanOne37(C){if(!C||(DB.__upd||{})[C.id]||!EMP().length)return 0;const L_=DB['/employee_loan']=DB['/employee_loan']||[],by={},now=nowS(),had=L_.slice(),R={added:0,same:[],no:[]};
 (DB['/personal_data_center']||[]).forEach(e=>by[e.nik]=e);let id=updId37('/employee_loan');
 C.rows.forEach(x=>{const e=by[x.nik];if(!e||!refFind('/tipe_pinjaman',x.t)){R.no.push(x.no+' '+x.nik);return}
  if(had.some(l=>!/cancel|reject/i.test(l.status||'')&&((l.nomor||l.no_loan)===x.no||(String(l.nik)===x.nik&&l.loan_type===x.t&&+l.amount_per_month===x.amt)))){R.same.push(x.no+' '+x.nik);return}
  L_.push({id:id++,nik:x.nik,name:e.nama,nama:e.nama,loan_type:x.t,handover_date:x.hand,effective_date:x.ef,total:x.total,tenor:x.tenor,amount_per_month:x.amt,nomor:x.no,no_loan:x.no,status:'Posted',posted_at:now,posted_by:'Upload',created_at:now,created_by:'Upload'});R.added++});
 DB.__upd=Object.assign({},DB.__upd,{[C.id]:Object.assign({at:now},R)});audit({action:'Upload',route:'/employee_loan',record:'Loan file '+C.id,detail:R.added+' loans added, '+R.same.length+' already there'});return 1}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{if(updLoanFile37())save()}catch(x){console.error(x)}return ok}})();

/* ---------- an employee who left has no installment after the month of leaving: the balance stays as it was ---------- */
const lnCap37=(l,p)=>{const e=empAny(l.nik)||{},r=e.status!=='Active'?String(e.tanggal_resign||'').slice(0,7):'';return r&&r<p?r:p};
const _loanAt37zg=loanAt;loanAt=function(l,p){const q=lnCap37(l,p),r=_loanAt37zg(l,q);if(q!==p)r.now=0;return r};

/* ---------- the record ---------- */
(function(){const s=secById('loan');if(s)s.l='Loan Record'})();
/* UAT 13-12-2026: the table counted other loans than the tab (the tab reads the loans of the employee from the server, the table
 * read the Loan Application list, which loads only after that menu is opened). Both use the loans of the employee now. */
const lnSrv37=()=>typeof XPDTR!=='undefined'&&typeof SRV!=='undefined'&&SRV.ready;
const lnRows37=()=>lnSrv37()?Object.keys(XPDTR).filter(k=>k.indexOf('/employee_loan|')===0).flatMap(k=>XPDTR[k].rows):[];
const lnAll37=nik=>{if(!lnSrv37())return (DB['/employee_loan']||[]).filter(l=>String(l.nik)===String(nik));secRows(secById('loan'),nik);const c=XPDTR['/employee_loan|'+nik];return c?c.rows.filter(l=>String(l.nik)===String(nik)):[]};
const lnPosted37=nik=>lnAll37(nik).filter(l=>l.status==='Posted'&&l.effective_date);
const _secRows37ln=secRows;secRows=function(s,nik){const R=_secRows37ln.apply(this,arguments);return s&&s.id==='loan'?R.filter(x=>x.st==='Posted'):R};
/* last month whose payroll is posted: the month before the open one when there is no payroll yet */
const lnAsOf37=()=>tpaLastLocked()||prevP(PERIOD);
function lnRec37(l,p0){const p=lnCap37(l,p0),total=lnOwn(l),inst=loanInst(l),plan=+(l.tenor_orig||l.tenor)||1,ten=+l.tenor||0,gone=l.eliminated&&String(l.eliminated).slice(0,7)<=p0;
 const n=Math.max(0,Math.min(l.eliminated?ten:ten||1,monthsBetween(l.effective_date,p)+1));
 let paid=l.eliminated?Math.min(total,n*inst):Math.max(0,loanAt(l,p).cum);const elim=gone?Math.min(+l.elim_out||0,Math.max(0,total-paid)):0,out=Math.max(0,total-paid-elim);
 const st=gone?'Eliminated':l.tenor_file&&n>=ten?'Stopped':out<=0?'Paid off':p!==p0?'Resigned':n?'Running':'Not started';
 return {total,inst,plan:+l.tenor_file||plan,n,paid,elim,out,left:gone||st==='Stopped'||out<=0?0:Math.max(0,ten-n),st,first:String(l.effective_date||'').slice(0,7)}}
const lnChip37=s=>'<span class="chip '+(s==='Running'?'c-ok':s==='Eliminated'||s==='Stopped'||s==='Resigned'?'c-ba':'')+'">'+esc(s)+'</span>';
const lnNo37=l=>l.nomor||l.no_loan||loanNo(l);
function pdcLoan37(e){const p=lnAsOf37(),R=lnPosted37(e.nik).map(l=>({l,a:lnRec37(l,p)})).sort((x,y)=>{const r=s=>s==='Running'?0:s==='Not started'?1:2;return r(x.a.st)-r(y.a.st)||String(y.l.effective_date).localeCompare(String(x.l.effective_date))});
 const run=R.filter(x=>x.a.st==='Running'),sum=(A,k)=>A.reduce((s,x)=>s+x.a[k],0),open=lnAll37(e.nik).filter(l=>['Open','Approved'].includes(l.status)).length;
 const kpi=(a,b)=>'<div class="card" style="padding:14px 16px"><div class="mut small">'+esc(a)+'</div><b style="font-size:18px">'+esc(b)+'</b></div>';
 const m=v=>'<td class="r num">'+esc((+v||0).toLocaleString('id-ID'))+'</td>';
 return '<div class="grid g3" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">'+kpi('Running loans',run.length+' of '+R.length)+kpi('Installment per month',rp(sum(run,'inst')))+kpi('Outstanding balance',rp(sum(R.filter(x=>['Running','Not started','Resigned'].includes(x.a.st)),'out')))+'</div>'+
  '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar" style="flex-wrap:wrap;gap:8px"><div><b>Loan Record</b><div class="mut small">Paid and balance up to the posted payroll of '+esc(pfmt(p))+' · click a row to see every installment'+(open?' · '+open+' application(s) not posted yet, not shown here':'')+'</div></div></div>'+
  (R.length?'<div class="tw"><table><thead><tr><th>Application No.</th><th>Loan Type</th><th>First Deduction</th><th class="r">Loan Amount</th><th class="r">Company Subsidy</th><th class="r">Employee Loan</th><th class="r">Paid</th><th class="r">Eliminated</th><th class="r">Balance</th><th class="r">Installment</th><th class="r">Paid / No. of Installment</th><th class="r">Remaining</th><th>Status</th></tr></thead><tbody>'+
   R.map(({l,a})=>'<tr class="clk" data-act="lnsch37" data-id="'+esc(l.id)+'"><td><button class="lnk" data-act="lnsch37" data-id="'+esc(l.id)+'"><b style="font-weight:600">'+esc(lnNo37(l))+'</b></button></td><td>'+esc(nmOf('/tipe_pinjaman',l.loan_type)||l.loan_type)+'</td><td>'+esc(pfmt(a.first))+'</td>'+m(+l.total||0)+'<td class="r num">'+(lnShare(l)<100?esc(Math.max(0,(+l.total||0)-a.total).toLocaleString('id-ID'))+' <span class="mut small">('+esc(fmtN(100-lnShare(l)))+'%)</span>':'0')+'</td>'+m(a.total)+m(a.paid)+m(a.elim)+'<td class="r num"><b>'+esc(a.out.toLocaleString('id-ID'))+'</b></td>'+m(a.inst)+'<td class="r">'+a.n+' / '+a.plan+'</td><td class="r">'+a.left+'</td><td>'+lnChip37(a.st)+'</td></tr>').join('')+'</tbody></table></div>'
   :'<p class="empty" style="padding:24px">This employee has no posted loan.</p>')+'</section>'}
/* every installment of one loan */
ACT.lnsch37=id=>{const l=lnRows37().find(x=>String(x.id)===String(id))||rowOf('/employee_loan',id);if(!l)return;const p=lnAsOf37(),cap=lnCap37(l,p),a=lnRec37(l,p),rows=[],N=Math.min(600,+l.tenor||0);let bal=a.total;
 for(let i=0;i<N;i++){const per=addMon(a.first,i),pay=Math.max(0,!l.eliminated&&!l.tenor_file&&i===N-1?bal:Math.min(bal,a.inst));bal-=pay;rows.push('<tr><td>'+(i+1)+'</td><td>'+esc(pfmt(per))+'</td><td class="r num">'+esc(pay.toLocaleString('id-ID'))+'</td><td class="r num">'+esc(Math.round(bal).toLocaleString('id-ID'))+'</td><td>'+(per<=cap?'<span class="chip c-ok">Paid</span>':a.st==='Resigned'?'<span class="chip">Not deducted</span>':'<span class="chip">Upcoming</span>')+'</td></tr>')}
 if(l.eliminated)rows.push('<tr><td></td><td>'+esc(dfmt(l.eliminated))+'</td><td class="r num">'+esc((+l.elim_out||0).toLocaleString('id-ID'))+'</td><td class="r num">0</td><td>'+lnChip37('Eliminated')+'<div class="mut small">'+esc([l.elim_type,l.elim_reason].filter(Boolean).join(' · '))+'</div></td></tr>');
 openModal({k:'info',t:'Loan '+lnNo37(l),w:720,b:kv37([['Employee',l.nik+' · '+((empAny(l.nik)||{}).nama||l.nama||'')],['Loan Type',nmOf('/tipe_pinjaman',l.loan_type)||l.loan_type],['Handover Date',dfmt(l.handover_date)],['Loan Amount',rp(+l.total||0)]].concat(lnShare(l)<100?[['Company Subsidy ('+fmtN(100-lnShare(l))+'%)',rp(Math.max(0,(+l.total||0)-a.total))]]:[]).concat([['Employee Loan',rp(a.total)],['Balance ('+pfmt(p)+')',rp(a.out)],['Status',a.st+(l.note?' · '+l.note:'')]]))+
  '<div class="tw" style="max-height:380px;overflow:auto;margin-top:12px"><table><thead><tr><th>No.</th><th>Payroll Month</th><th class="r">Installment</th><th class="r">Balance</th><th>Status</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'})};
const _pdcSection37ln=pdcSection;pdcSection=function(route,e,sid,edit){return sid==='loan'&&e?pdcLoan37(e):_pdcSection37ln.apply(this,arguments)};

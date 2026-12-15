/* ===== Payroll Closing Checklist, more informative (the user, 15-12-2026: "kurang informatif dan tidak user friendly ... kita jadi tahu
   sbnrnya apa saja yg blm sls") =====
   The checklist of 51-hris-closing.js, with the employee checks of the month in it (no second screen):
   - nothing is read when the page opens: Run check reads the month, once per click ("jgn memberatkan sistem");
   - each step: status (Done / To do / Check / No access), a count, Show employees (one page at a time from the server or the list
     already read), what to do next and a button to the menu where it is fixed;
   - the employee checks (payroll/pre-check): not generated, no bank account, no NPWP, no BPJS TK / Kesehatan record, basic salary 0,
     THP zero or less, THP changed by more than X% vs last month (X: Payroll Policy, a choice of a list). A check only: Post is not blocked.
   Monthly Salary has a button to it. Shared helpers of 194-196: vaGet (one fetch per key, then draw), vaPct, vaAmt. */
function vaGet(r,P,key,url,slot){slot=slot||'res';const k=slot+'key',b=slot+'busy',er=slot+'err';if(P[k]===key||P[b]===key)return;P[b]=key;
 sapi('GET',url).then(d=>{P[slot]=d;P[k]=key;delete P[er]},e=>{P[er]=e.message;P[k]=key}).then(()=>{if(P[b]===key)P[b]='';if(S.v===r&&!S.modal)render()})}
const vaPct=v=>v==null?'<span class="mut">—</span>':'<span style="color:'+(v<0?'var(--bad,#c62828)':v>0?'var(--ok,#2e7d32)':'inherit')+'">'+(v>0?'+':'')+(+v).toFixed(1)+'%</span>';
const vaAmt=v=>v==null||v===''?'<span class="mut">—</span>':esc(rpN(v));
const vaMon=()=>(typeof xToday==='function'?xToday():new Date().toISOString()).slice(0,7);
{const MS='/payroll_process',lab=r=>(IDX_R[r]||{}).l||r,PDC='/personal_data_center';
 /* one read per click; the time of each part is kept for the screen (ms) */
 async function clLoad(p){const per=p.per,end=xMonthEnd(per),d={ms:{}},t=(k,f)=>{const s=performance.now();return xTry(f).then(x=>{d.ms[k]=Math.round(performance.now()-s);return x})};
  const runs=await t('runs',()=>sapi('GET','payroll/runs?type=Salary'));d.run=runs.ok?(runs.v||[]).find(r=>r.period===per)||null:null;
  await Promise.all([t('employee checks',()=>sapi('GET','payroll/pre-check?period='+per+'&limit=1')).then(x=>d.pc=x),
   t('new employees',()=>sapi('GET','new-employees?counts=1&limit=1')).then(x=>d.ne=x),t('data changes',()=>sapi('GET','data-changes')).then(x=>d.pdc=x),
   t('PPh 21 final',()=>sapi('GET','payroll/final/cases')).then(x=>d.fin=x),t('medical claims',()=>sapi('GET','medical/claims-payroll')).then(x=>d.med=x),
   t('transactions',()=>Promise.all(XCLT.map(([tp,k])=>xTry(()=>sapi('GET','transactions?type='+encodeURIComponent(tp)+'&counts=1&limit=1&'+(k==='period'?'period='+per:'date_to='+end))).then(x=>[tp,x])))).then(x=>d.trx=x.ok?x.v:[])]);
  p.d=d}
 /* the steps: s = ok | warn | info | na; n = count; list = local employees or pb = a problem of payroll/pre-check */
 function clSteps(per,d){const S_=[],add=o=>S_.push(o),pc=d.pc&&d.pc.ok?d.pc.v:null,cnt=k=>pc?(pc.problems.find(x=>x.key===k)||{}).count||0:0,row=(no,name,what)=>({employee_no:no,full_name:name||'',what:what||''});
  const open=[];let deny=0;(d.trx||[]).forEach(([tp,x])=>{if(!x.ok){deny++;return}const c=x.v.counts||{},n=(+c.Open||0)+(+c.Approved||0);if(n)open.push([tp,+c.Open||0,+c.Approved||0])});
  add({g:'Before Generate',s:open.length?'warn':deny===XCLT.length?'na':'ok',t:'Transactions of the month are posted',n:open.reduce((a,x)=>a+x[1]+x[2],0),
   txt:open.length?open.map(([tp,o,a])=>lab(tp)+': '+(o?o+' Open':'')+(o&&a?', ':'')+(a?a+' Approved':'')).join(' · '):'No Open or Approved record on or before '+dfmt(xMonthEnd(per))+'.'+(deny?' ('+deny+' list(s) without access)':''),
   next:open.length?'Post or cancel them, then generate again.':'',go:open[0]&&open[0][0]});
  if(d.ne&&d.ne.ok){const c=d.ne.v.counts||{},n=(+c.Open||0)+(+c.Approved||0);add({g:'Before Generate',s:n?'warn':'ok',t:'New employees are posted',n,txt:n?n+' new employee record(s) are not posted.':'No new employee is waiting.',next:n?'Post them: a new employee is paid only after Post.':'',go:'/new_employee'})}
  else add({g:'Before Generate',s:'na',t:'New employees are posted',txt:d.ne?d.ne.err:''});
  if(d.pdc&&d.pdc.ok){const L=(d.pdc.v||[]).filter(x=>x.status==='Open'||x.status==='Approved');add({g:'Before Generate',s:L.length?'warn':'ok',t:'Personal data changes are posted',n:L.length,txt:L.length?L.length+' request(s) are waiting.':'No request is waiting.',
   next:L.length?'Approve and post them: start date and marital status change the payroll.':'',go:XPDR,list:L.map(x=>row(x.employee_no,x.full_name,x.status))})}
  else add({g:'Before Generate',s:'na',t:'Personal data changes are posted',txt:d.pdc?d.pdc.err:''});
  if(d.med&&d.med.ok){const L=(d.med.v||[]).filter(x=>x.status==='Open'&&(!x.period||x.period<=per));add({g:'Before Generate',s:L.length?'warn':'ok',t:'ESS medical claims are posted',n:L.length,txt:L.length?L.length+' claim(s) are not posted.':'No claim is waiting.',
   next:L.length?'Post them in Medical › ESS Medical Claims: only posted claims are paid.':'',go:'/ess_medical_claims',list:L.map(x=>row(x.employee_no,x.full_name,x.period||''))})}
  else add({g:'Before Generate',s:'na',t:'ESS medical claims are posted',txt:d.med?d.med.err:''});
  /* the employee data that the payment needs */
  const data=[['no_bank','Every employee has a bank account (or Cash)','Add the account in Personal Data Center › Bank Account.',PDC],['no_npwp','Every employee has an NPWP (or KTP as NPWP)','Fill the NPWP in Personal Data Center.',PDC],
   ['no_bpjs_tk','Every employee has a BPJS TK record (JHT, JKK/JKM, JP)','Add the membership in BPJS TK Member.','/employee_bpjs_tk'],['no_bpjs_kes','Every employee has a BPJS Kesehatan record','Add the membership (member or not member) in BPJS Kesehatan Member.','/employee_bpjs_kesehatan'],
   ['basic_zero','Basic salary is filled','Check the basic salary in Individual Salary Changes (an intern or advisor may be paid by another item).','/trn_personal_salary']];
  data.forEach(([k,t,next,go])=>{if(!pc)return add({g:'Employee data',s:'na',t,txt:d.pc?d.pc.err:''});const n=cnt(k);add({g:'Employee data',s:n?'warn':'ok',t,n,txt:n?n+' of '+pc.employees+' employee(s) of the month.':'All '+pc.employees+' employee(s) of the month.',next:n?next:'',go,pb:k})});
  add({g:'Generate',s:d.run?'ok':'warn',t:'Payroll of the month is generated',txt:d.run?'Run '+(d.run.code||per)+' · status '+d.run.status+'.':'Payroll '+per+' is not generated yet.',next:d.run?'':'Generate it in Monthly Salary.',go:MS});
  if(pc){const n=cnt('not_generated');add({g:'Generate',s:n?'warn':'ok',t:'Every employee of the month is in the payroll',n,txt:n?n+' employee(s) can be paid but are not generated.':pc.generated+' of '+pc.employees+' generated.',next:n?'Generate them in Monthly Salary › Generate.':'',go:MS,pb:'not_generated'})}
  if(pc&&d.run){const n=cnt('thp_negative');add({g:'Results',s:n?'warn':'ok',t:'Take-home pay is above zero',n,txt:n?n+' employee(s) have a take-home pay of zero or less.':pc.generated+' result(s) checked.',next:n?'Check the deductions and loans in Monthly Salary Editor.':'',go:MS,pb:'thp_negative'});
   const n2=cnt('pay_change');add({g:'Results',s:n2?'info':'ok',t:'THP changed by more than X% vs last month',pct:1,n:n2,txt:n2?n2+' employee(s) vs '+pc.previous+'.':'Nobody vs '+pc.previous+'.',next:n2?'Review them (THR, bonus, new allowances or deductions); they are not errors by themselves.':'',go:MS,pb:'pay_change'})}
  /* the special cases are read in their own screen when it is opened: reading them here took 10 s of the 11 s of the check (3388, 15-12-2026) */
  if(d.run)add({g:'Results',s:'info',t:'Special cases are reviewed',txt:'Prorated, carried from last month, paid next month and warning-letter deductions.',next:'Open the rule check of the month and review them before Post.',go:XRC});
  add({g:'Results',s:'info',t:'Compared with last month or the manual payroll',txt:'Optional: per salary item this month vs last month, or the slips vs an Excel file.',next:'Open Compare.',go:XCB});
  if(pc&&d.run){const n=pc.generated-pc.posted;add({g:'Post',s:pc.generated&&!n?'ok':'warn',t:'Payroll is posted',n,txt:pc.posted+' of '+pc.generated+' result(s) are posted.',next:n?'Post them in Monthly Salary.':'',go:MS})}
  if(d.fin&&d.fin.ok){const L=(d.fin.v||[]).filter(x=>(x.period||'')<=per);add({g:'After Post',s:L.length?'warn':'ok',t:'PPh 21 final of the leavers is done',n:L.length,txt:L.length?L.length+' leaver(s) still need the PPh 21 final.':'No leaver is waiting.',
   next:L.length?'Do it in PPh21 Final after the salary of the month is posted.':'',go:'/pph_correction',list:L.map(x=>row(x.employee_no,x.full_name,x.period||''))})}
  else add({g:'After Post',s:'na',t:'PPh 21 final of the leavers is done',txt:d.fin?d.fin.err:''});
  return S_}
 const ICO={ok:['check','ok','Done'],warn:['alert','warn','To do'],info:['info','mut','Check'],na:['lock','mut','No access']};
 SRVX[XCL]=r=>{const P=xp(r);P.per=P.per||(xp(MS).per||SRV.lastPer||TODAY.slice(0,7));
  const title='Payroll Closing Checklist',sub='What is still not done before the payroll of a month is posted. Work from top to bottom; generate again after a change. Nothing is read until you click Run check.';
  const bar=(extra)=>'<div class="card tbar" style="margin-bottom:16px;gap:12px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month<input type="month" data-chg="clper" value="'+esc(P.per)+'"></label>'+B(P.go?'Check again':'Run check','clrun',{sm:1,p:1,i:'check'})+(extra||'')+'</div>';
  if(!P.go)return ph(title,sub)+bar()+'<section class="card" style="padding:16px 18px"><p class="small" style="margin:0 0 8px">The check reads, for the chosen month:</p><ul class="small mut" style="margin:0;padding-left:18px;line-height:1.7">'+
   '<li>Before Generate: transactions, new employees, personal data changes and ESS medical claims that are not posted</li><li>Employee data: bank account, NPWP, BPJS TK and BPJS Kesehatan records, basic salary</li>'+
   '<li>Generate: the payroll of the month and the employees who are not in it</li><li>Results: take-home pay of zero or less, THP changed by more than X% vs last month (the special cases open in their own screen)</li><li>Post and after Post: results not posted, PPh 21 final of the leavers</li></ul></section>';
  if(!xLoad(r,clLoad))return xWait(r,title,'Reading the month…');
  const d=P.d||{},C=clSteps(P.per,d),todo=C.filter(c=>c.s==='warn').length,pc=d.pc&&d.pc.ok?d.pc.v:null,edit=canMenu('/policy_payroll');
  const pctSel=pc?'<select data-chg="clpct" aria-label="THP change more than" style="margin-left:6px"'+(edit?'':' disabled title="Set in Payroll Policy"')+'>'+pc.pcts.map(o=>'<option value="'+esc(o)+'"'+(+o===pc.pct?' selected':'')+'>'+esc(o)+'%</option>').join('')+'</select>':'';
  const ms=Object.entries(d.ms||{}).map(([k,v])=>k+' '+(v/1000).toFixed(1)+' s').join(' · ');
  let g='',i=0;const rows=C.map((c,ix)=>{const k=ICO[c.s],head=c.g!==g?(g=c.g,'<tr><td colspan="6" style="background:var(--bg2,#f6f7fb);font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.04em">'+esc(c.g)+'</td></tr>'):'';i++;
   const canList=c.n&&(c.pb||c.list&&c.list.length),on=P.pan&&P.pan.ix===ix;
   return head+'<tr'+(on?' style="background:rgba(21,101,192,.06)"':'')+'><td class="mut">'+i+'</td><td class="nowrap '+k[1]+'">'+ic(k[0],15)+' '+k[2]+'</td><td style="font-weight:600">'+esc(c.pct&&pc?c.t.replace('X%',pc.pct+'%'):c.t)+(c.pct?pctSel:'')+'</td><td class="r" style="font-weight:700;'+(c.n&&c.s==='warn'?'color:var(--bad,#c62828)':'')+'">'+(c.n==null||c.n===''?'':c.n)+'</td><td class="small">'+esc(c.txt||'')+(c.next?'<div style="margin-top:3px"><b>Next:</b> '+esc(c.next)+'</div>':'')+'</td>'+
    '<td class="r nowrap">'+(canList?B(on?'Hide employees':'Show employees','clpan',{sm:1,id:ix})+' ':'')+(c.go&&IDX_R[c.go]&&canMenu(c.go)?B(c.s==='warn'?'Fix in '+lab(c.go):'Open','clgo',{sm:1,id:c.go}):'')+'</td></tr>'+(on?'<tr><td colspan="6" style="padding:0">'+clPanel(r,P,c)+'</td></tr>':'')}).join('');
  return ph(title,sub)+bar('<span class="small '+(todo?'warn':'ok')+'" style="font-weight:600">'+(todo?todo+' step(s) still to do':'Nothing to do')+'</span><span style="flex:1"></span>'+(ms?'<span class="mut small" title="Time of each part of the check">'+esc(ms)+'</span>':''))+
   '<section class="card" style="overflow:hidden"><div class="tw"><table><thead><tr><th>#</th><th>Status</th><th>Step</th><th class="r">Count</th><th>Result and what to do</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'};
 /* the employees of a step: a problem of the server, one page at a time, or the list the check already read */
 function clPanel(r,P,c){const n=pgSize(XCL),pg=pst(XCL).pg||1;let rows,total,money=c.pb==='pay_change'||c.pb==='thp_negative';
  if(c.pb){const url='payroll/pre-check?period='+P.per+'&problem='+c.pb+'&page='+pg+'&limit='+n;vaGet(r,P,url,url,'em');if(!P.em||P.emkey!==url&&!P.em.rows)return '<p class="mut small" role="status" style="margin:10px 14px">Loading…</p>';
   if(P.emerr)return '<div class="banner" role="alert">'+esc(P.emerr)+'</div>';rows=P.em.rows;total=P.em.total}
  else{total=c.list.length;rows=c.list.slice((pg-1)*n,pg*n)}
  const H=[['Emp ID'],['Emp Name'],['Company'],['Problem']].concat(c.pb==='pay_change'?[['THP Last Month',1],['THP This Month',1],['Change',1]]:c.pb==='thp_negative'?[['THP',1]]:[]);
  const pgr=pager(XCL,total);return xTable(H,rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(x.what||'')+'</td>'+
   (c.pb==='pay_change'?'<td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaPct(x.pct)+'</td>':c.pb==='thp_negative'?'<td class="r">'+vaAmt(x.this)+'</td>':'')+'</tr>'),'No employee.')+pgr.html}
 ACT.clrun=()=>{const P=xp(XCL);P.go=1;P.st='';P.pan=null;P.emkey='';render()};
 ACT.clpan=id=>{const P=xp(XCL);P.pan=P.pan&&P.pan.ix===+id?null:{ix:+id};P.emkey='';P.em=null;pst(XCL).pg=1;render()};
 ACT.clgo=id=>{if(id===MS)xp(MS).per=xp(XCL).per;if(id===XCB)xp(XCB).per=xp(XCL).per;go(id)};
 CHG.clper=el=>{const P=xp(XCL);if(!/^\d{4}-\d\d$/.test(el.value))return;P.per=el.value;P.go=0;P.st='';P.pan=null;render()};
 /* X is the Payroll Policy (pay.check_pct); the server refuses a value that is not of the list. Only the employee checks are read again. */
 CHG.clpct=async el=>{try{const L_=await sapi('GET','policies'),p=(L_||[]).find(x=>x.record_key==='pay');await sapi('PUT','policies/pay',{version:p?+p.version:0,data:{check_pct:el.value}});
  const P=xp(XCL);P.d.pc=await xTry(()=>sapi('GET','payroll/pre-check?period='+P.per+'&limit=1'));P.emkey='';toast('THP change limit is '+esc(el.value)+'%.');render()}catch(e){toast(esc(e.message),'err');render()}};
 /* Monthly Salary: a button to the checklist of its month */
 ACT.clopen=()=>{const P=xp(XCL);P.per=xp(MS).per||P.per;P.go=0;P.st='';P.pan=null;go(XCL)};
 {const _v=SRVX[MS];if(_v)SRVX[MS]=function(r){const h=_v.apply(this,arguments);return r===MS&&typeof h==='string'&&canMenu(XCL)?h.replace('</h1>','</h1><div style="margin:6px 0">'+B('Payroll Closing Checklist','clopen',{sm:1,i:'check'})+'</div>'):h}}
}

/* ===== Phase 2: Payroll Management, PPh 21, BPJS, Loan (grouping follows the Payroll Module manual) ===== */
const pctx=(nik)=>empBy(nik)||{};
/* USER DECISION C (13-12-2026): the employee share of a loan in percent. The server keeps it in the loan when it is saved
 * (employee_share); without it, the Loan Type master gives it (read from the server when the list is not there yet, so the
 * detail no longer misses the subsidy at run time). 100 = no subsidy. The loan of the employee = Loan Amount x share, whole rupiah. */
const lnShare=r=>{if(r&&r.employee_share!=null&&r.employee_share!=='')return +r.employee_share;
 if(!(DB['/tipe_pinjaman']||[]).length&&typeof SRV!=='undefined'&&SRV.ready&&typeof srvLoad==='function'&&!(SRV.loaded||{})['/tipe_pinjaman'])srvLoad('/tipe_pinjaman').then(()=>render());
 const lt=refFind('/tipe_pinjaman',r&&r.loan_type)||{},co=Math.max(0,+lt.subsidi_perusahaan||0),em=Math.max(0,+lt.porsi_karyawan||0);return co>0?em*100/(em+co):100};
const lnOwn=r=>{const t=+(r&&r.total)||0,s=lnShare(r);return s>=100?t:Math.round(t*s/100)};
Object.assign(TRX,{
 '/trn_personal_salary':{no:r=>r.no_surat||('PS/2026/'+pad(r.id)),who:r=>[r.nama,r.nik],type:r=>r.batch?'Mass Change':'Individual',date:r=>r.tanggal_efektif,dl:'Effective',addL:'New Salary SK',
  sum:r=>{const b=r.status==='Posted'&&r.upah_lama!=null?r.upah_lama:pctx(r.nik).upah;return 'Basic salary '+rp(b)+' → '+rp(r.upah_baru)+(+b?' ('+(r.upah_baru>=b?'+':'')+fmtN((r.upah_baru-b)/b*100)+'%)':'')},
  changes:r=>{const e=pctx(r.nik),b=r.status==='Posted'&&r.upah_lama!=null?r.upah_lama:e.upah;return [['Basic Salary',rp(b),rp(r.upah_baru),true],['Job Title',r.nama_jabatan||e.posisi,'',false],['Job Level',e.tingkat_jabatan,'',false],['Description',r.deskripsi||'—','',false]]},
  pre:r=>{r.upah_lama=pctx(r.nik).upah},title:'Salary Decision (SK) Detail',cmp:1,postNote:'Posting activates the new basic salary from the effective date and records it in Salary History.'},
 '/ScreenSalaryAdjustment':{no:r=>'ADJ/'+String(r.periode||'2026').slice(0,4)+'/'+pad(r.id),who:r=>[r.nama,r.nik],type:r=>r.nama_komponen_gaji,date:r=>r.periode,dl:'Period',addL:'New Income / Deduction',
  sum:r=>{const k=refFind('/komponen_gaji',r.kode_komponen_gaji);return (k&&k.iod==='Deduction'?'Deduction ':'Income ')+rp(r.upah)+' · payroll '+pfmt(String(r.periode).slice(0,7))},
  changes:r=>{const k=refFind('/komponen_gaji',r.kode_komponen_gaji);return [['Salary Item','',r.nama_komponen_gaji,1],['Type','',k?k.iod:'Income',1],['Amount','',rp(r.upah),1],['Payroll Period','',pfmt(String(r.periode).slice(0,7)),1],['Description','',r.deskripsi||'—',0]]},
  title:'Other Income & Deduction',postNote:'Posted items are included in the Monthly Salary process of the selected period.'},
 '/salary_by_schedule':{no:r=>r.nomor||('SBS/2026/'+pad(r.id)),who:r=>[r.nama_lengkap,r.nik],type:r=>r.nama_komponen_gaji,date:r=>r.tanggal_awal,dl:'Start',addL:'New Recurring Income',
  sum:r=>rp(r.upah_per_periode)+' every '+(r.interval_per_periode||1)+' month(s) · '+dfmt(r.tanggal_awal)+' – '+dfmt(r.tanggal_akhir),
  changes:r=>[['Salary Item','',r.nama_komponen_gaji,1],['Amount per Period','',rp(r.upah_per_periode),1],['Interval','',(r.interval_per_periode||1)+' month(s)',1],['Start Date','',dfmt(r.tanggal_awal),1],['End Date','',dfmt(r.tanggal_akhir),1]],
  title:'Recurring Income',postNote:'Posted recurring income is paid automatically in every matching payroll period.'},
 '/employee_loan':{no:r=>'LN/'+String(r.effective_date||'2026').slice(0,4)+'/'+pad(r.id),who:r=>[r.name,r.nik],type:r=>nmOf('/tipe_pinjaman',r.loan_type),date:r=>r.effective_date,dl:'Effective',addL:'New Loan Application',
  lab:{'In Progress':'Application',Posted:'Disbursed',Post:'Disburse'},
  sum:r=>{const o=lnOwn(r);return rp(o)+(o!==+r.total?' (Loan Amount '+rp(r.total)+' less subsidy)':'')+' · '+(r.tenor||1)+' × '+rp(r.amount_per_month||Math.floor(o/(r.tenor||1)))},
  changes:r=>{const o=lnOwn(r),s=lnShare(r);return [['Loan Type','',nmOf('/tipe_pinjaman',r.loan_type),1],['Loan Amount','',rp(r.total),1]].concat(s<100?[['Company Subsidy ('+fmtN(100-s)+'%)','',rp(+r.total-o),1],['Employee Loan','',rp(o),1]]:[]).concat([['Tenor','',(r.tenor||1)+' months',1],['Installment','',rp(r.amount_per_month||Math.floor(o/(r.tenor||1))),1],['Handover Date','',dfmt(r.handover_date)||'—',0],['First Deduction','',pfmt(String(r.effective_date||'').slice(0,7)),1]])},
  /* USER DECISION C (13-12-2026): a subsidized loan type (Loan Type Subsidi Perusahaan / Porsi Karyawan) makes the loan of the
   * employee = Loan Amount x employee share ("10 million with a subsidy of 50% becomes 5 million"); the company part is the subsidy,
   * shown once above. The schedule, the balance and the salary deduction are of the employee loan only, as the server. */
  extra:r=>{const o=lnOwn(r),s=lnShare(r),n=+r.tenor||1,amt=+r.amount_per_month||Math.floor(o/n);let bal=o;const rows=[];for(let i=0;i<n;i++){const per=mAdd(String(r.effective_date).slice(0,7)+'-01',i).slice(0,7),pay=i===n-1?Math.max(0,bal):Math.min(amt,bal);bal-=pay;const run=runOf(per),paid=r.status==='Posted'&&run&&run.rows.some(x=>x.nik===r.nik&&x.is_posted==='Yes');rows.push('<tr><td class="num">'+(i+1)+'</td><td>'+pfmt(per)+'</td><td class="r num">'+rp(pay)+'</td><td class="r num">'+rp(bal)+'</td><td>'+(paid?chipFor('Paid'):'<span class="chip">Scheduled</span>')+'</td></tr>')}
   return '<div class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>Installment Schedule</b><span class="mut small">'+(s<100?'Employee loan '+rp(o)+' = Loan Amount '+rp(r.total)+' less Company Subsidy '+rp(+r.total-o)+' ('+fmtN(100-s)+'%, Loan Type). ':'')+'Deducted through Monthly Salary</span></div><div class="tw" style="max-height:360px;overflow:auto"><table><thead><tr><th>#</th><th>Payroll Period</th><th class="r">Installment</th><th class="r">Balance</th><th>Status</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div></div>'},
  title:'Loan Detail',postNote:'Disbursing activates the loan; installments are deducted in Monthly Salary from the first deduction period.'}});
['/trn_personal_salary','/ScreenSalaryAdjustment','/salary_by_schedule','/employee_loan'].forEach(rt=>{const c=CFG[rt];c.t='trx';c.onPost=c.onApprove;c.onApprove=null});
CFG['/trn_personal_salary'].su='Salary decision letters (SK) per employee — Individual or Mass changes, posted SK becomes the current salary';
CFG['/ScreenSalaryAdjustment'].su='One-off income or deduction for a payroll period (incentive, overtime, penalty…)';
CFG['/salary_by_schedule'].su='Income paid every N months within a date range (allowances, scheduled bonus)';
/* Loan Application: Amount (per month) is always Loan Amount / Tenor, rounded up, and cannot be typed (UAT 09-12-2026;
 * the server sets the same value when it saves). So it is no column of the upload template either (noUp). */
{const f=((CFG['/employee_loan']||{}).F||[]).find(x=>x.k==='amount_per_month');if(f)f.noUp=1}
function lnPerMonth(){const a=document.getElementById('f_amount_per_month');if(!a||!S.drawer||S.drawer.r!=='/employee_loan')return;
 a.readOnly=true;a.setAttribute('aria-readonly','true');a.tabIndex=-1;a.title='Loan Amount / Tenor';a.style.background='var(--line2)';
 const t=+((document.getElementById('f_total')||{}).value||0),n=+((document.getElementById('f_tenor')||{}).value||0)||1,v=t>0?String(Math.floor(t/n)):'';if(String(a.value)!==v)a.value=v}
{const r0=render;render=function(){r0.apply(this,arguments);lnPerMonth()}}
document.addEventListener('input',e=>{const id=e.target&&e.target.id;if(id==='f_total'||id==='f_tenor')lnPerMonth()});
CFG['/employee_loan'].su='Loan application → approval → disbursement; installments are deducted through payroll';
/* trx detail: present/proposed layout for salary SK */


/* ---------- Mass salary change (manual: Massive Salary Changes — by criteria / job level / percentage) ---------- */
function salMassList(M){return activeEmps().filter(e=>(!M.org||e.kode_department===M.org)&&(!M.lvl||e.kode_tingkat_jabatan===M.lvl)&&(!M.typ||e.kode_tipe_karyawan===M.typ)&&(!M.co||e.kode_perusahaan===M.co))}
function salNew(e,M){const b=+e.upah,v=+M.val||0;const n=M.how==='pct'?b*(1+v/100):M.how==='add'?b+v:v;return Math.round(n/(+M.round||1))*(+M.round||1)}
function salMass(route){const P=pst(route),M=P.mass,E=salMassList(M),sel=M.sel,tot=E.filter(e=>sel.includes(e.nik)).reduce((a,e)=>a+salNew(e,M)-e.upah,0);
 const opt=(rt,k,lab)=>'<label class="lbl">'+lab+'<select data-chg="salm" data-k="'+k+'"><option value="">All</option>'+refRows(rt).map(x=>'<option value="'+esc(x.kode)+'"'+(M[k]===x.kode?' selected':'')+'>'+esc(x.nama)+'</option>').join('')+'</select></label>';
 return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="salmassx">'+ic('left',16)+'Back to list</button></div>'+ph('Mass Salary Change','By criteria, job level or percentage. One SK is created per employee in the same batch, then Approve → Post.')+
  '<div class="pgrid" style="grid-template-columns:minmax(0,1fr) 400px"><div class="card" style="overflow:hidden"><div class="tbar"><b>1 · Employees (criteria)</b><span class="chip">'+sel.length+' selected</span></div><div class="fg" style="padding:14px 16px;grid-template-columns:repeat(4,1fr)">'+opt('/perusahaan','co','Company')+opt('/department','org','Organization')+opt('/tingkat_jabatan','lvl','Job Level')+opt('/tipe_karyawan','typ','Employment Type')+'</div>'+
  '<div class="tw" style="max-height:520px;overflow:auto"><table><thead><tr><th style="width:1%"><input type="checkbox" data-chg="salmall" aria-label="Select all"'+(E.length&&E.every(e=>sel.includes(e.nik))?' checked':'')+'></th><th>Employee</th><th>Job Title / Level</th><th class="r">Present</th><th class="r">Proposed</th><th class="r">Change</th></tr></thead><tbody>'+
  E.map(e=>{const n=salNew(e,M),d=n-e.upah;return '<tr><td><input type="checkbox" data-chg="salmsel" data-id="'+e.nik+'"'+(sel.includes(e.nik)?' checked':'')+' aria-label="Select '+esc(e.nama)+'"></td><td><b style="font-weight:600">'+esc(e.nama)+'</b><br><span class="mut small">'+esc(e.nik)+'</span></td><td>'+esc(e.posisi)+'<br><span class="mut small">'+esc(e.tingkat_jabatan)+'</span></td><td class="r num">'+rp(e.upah)+'</td><td class="r num"><b>'+rp(n)+'</b></td><td class="r num" style="color:'+(d>=0?'var(--ok)':'var(--ba)')+'">'+(d>=0?'+':'')+rp(d).replace('Rp ','')+'</td></tr>'}).join('')+'</tbody></table></div></div>'+
  '<div class="card" style="padding:18px 20px"><div class="pch">'+ic('wallet',16)+'2 · Salary decision</div><div class="fg" style="grid-template-columns:1fr 1fr">'+
  '<label class="lbl full"><span>Method <span class="req">*</span></span><div class="seg">'+[['pct','By Percentage'],['add','Add Amount'],['set','Set Amount']].map(x=>'<button type="button" class="'+(M.how===x[0]?'on':'')+'" data-act="salhow" data-id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></label>'+
  '<label class="lbl"><span>'+(M.how==='pct'?'Increase (%)':'Amount (Rp)')+' <span class="req">*</span></span><input type="number" step="any"'+(M.how==='pct'?'':' data-money')+' data-chg="salm" data-k="val" value="'+esc(M.val)+'"></label>'+
  '<label class="lbl">Rounding<select data-chg="salm" data-k="round">'+[['1','None'],['1000','Rp 1.000'],['10000','Rp 10.000'],['50000','Rp 50.000']].map(x=>'<option value="'+x[0]+'"'+(String(M.round)===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>'+
  '<label class="lbl"><span>Effective Date <span class="req">*</span></span><input type="date" data-chg="salm" data-k="ef" value="'+esc(M.ef||'')+'"></label>'+
  '<label class="lbl full">Description<textarea data-chg="salm" data-k="desc">'+esc(M.desc||'')+'</textarea></label></div>'+
  '<div class="banner" style="margin-top:14px">'+ic('info',18)+'<span>Monthly impact on basic salary: <b>'+(tot>=0?'+':'')+rp(tot)+'</b> for '+sel.length+' employee(s).</span></div>'+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+M.err+'</div>':'')+
  '<div class="row" style="justify-content:flex-end;margin-top:16px;gap:8px">'+B('Cancel','salmassx')+B('Create '+sel.length+' SK','salmassok',{p:1,i:'check'})+'</div></div></div>'}
Object.assign(ACT,{
 salmass:()=>{pst('/trn_personal_salary').mass={sel:[],how:'pct',val:5,round:'50000',ef:'2027-01-01',desc:'Annual salary increase 2027'};render()},
 salmassx:()=>{pst('/trn_personal_salary').mass=null;render()},
 salhow:id=>{pst('/trn_personal_salary').mass.how=id;render()},
 salmassok:()=>{const P=pst('/trn_personal_salary'),M=P.mass;if(!M.sel.length){M.err='Select at least one employee.';render();return}if(!M.ef||M.val===''||isNaN(+M.val)){M.err='Method value and Effective Date are required.';render();return}
  const batch='S'+pad([...new Set((DB['/trn_personal_salary']||[]).filter(r=>r.batch).map(r=>r.batch))].length+1,3);let i=(DB['/trn_personal_salary']||[]).length;
  M.sel.forEach(nik=>{const e=empBy(nik);i++;addRow('/trn_personal_salary',{no_surat:'PS/'+M.ef.slice(0,4)+'/'+pad(i),nik,nama:e.nama,nama_jabatan:e.posisi,kode_tingkat_jabatan:e.kode_tingkat_jabatan,deskripsi:M.desc||'',tanggal_efektif:M.ef,upah_baru:salNew(e,M),status:'Open',batch,created_at:nowS(),created_by:meName()})});
  const n=M.sel.length;P.mass=null;P.ttab='Open';save();render();toast(n+' salary SK created in batch '+batch+'.')}});
Object.assign(CHG,{
 salm:el=>{const M=pst('/trn_personal_salary').mass;M[el.dataset.k]=el.value;M.err=''},
 salmsel:el=>{const M=pst('/trn_personal_salary').mass,k=el.dataset.id;M.sel=el.checked?M.sel.concat(M.sel.includes(k)?[]:[k]):M.sel.filter(x=>x!==k)},
 salmall:el=>{const M=pst('/trn_personal_salary').mass,E=salMassList(M).map(e=>e.nik);M.sel=el.checked?[...new Set(M.sel.concat(E))]:M.sel.filter(x=>!E.includes(x))}});

/* ---------- Salary process cockpit: Process → Editor & Posting → Transfer → Payment ---------- */
const BANKS=()=>refRows('/bank');
function bankOf(e){const i=Math.max(0,EMP().indexOf(e)),B_=BANKS();if(i%11===7||!B_.length)return {bank:'Cash',acc:'—'};const b=B_[i%B_.length];return {bank:b.nama,acc:String(1000000000+i*7919137).slice(0,10)}}
const _ph=ph;let PH_OFF=false;ph=function(){return PH_OFF?'':_ph.apply(null,arguments)};
function cockpit(o){const route=o.route,P=pst(route);P.per=P.per||PERIOD;const run=o.run(P.per),rows=run?run.rows:[],posted=run&&rows.length&&rows.every(x=>x.is_posted==='Yes'),paid=run&&run.status==='Paid',tab=P.ctab||'editor';
 const amt=o.amt,T=rows.reduce((a,x)=>{a.n++;a.g+=o.gross(x);a.p+=o.pph(x);a.t+=amt(x);return a},{n:0,g:0,p:0,t:0});
 const st=[['Process',run?'Generated '+rows.length+' employees':'Not generated',!!run,B('Generate',o.gen,{sm:1,p:1,i:'play'}),!run],
  ['Editor & Posting',posted?'All results posted':run?rows.filter(x=>x.is_posted==='Yes').length+' / '+rows.length+' posted':'Waiting for process',posted,B('Post Results',o.post,{sm:1,p:1,i:'lock'}),run&&!posted],
  ['Transfer',run&&run.transfer?'Bank file prepared '+dfmt(run.transfer):'Prepare bank distribution',!!(run&&run.transfer),B('Prepare Transfer','paytrf',{sm:1,p:1,i:'dl',r:route}),posted&&!run.transfer&&!paid],
  ['Payment',paid?'Paid '+dfmt(run.paid):'Confirm payment date',paid,B('Confirm Payment',o.pay,{sm:1,p:1,i:'check'}),posted&&!paid&&!!run.transfer]];
 const cur=st.findIndex(s=>!s[2]);
 const stepper='<div class="card pstep">'+st.map((s,i)=>'<div class="ps'+(s[2]?' dn':i===cur?' on':'')+'"><span class="ps-n">'+(s[2]?ic('check',14):i+1)+'</span><div style="min-width:0;flex:1"><b>'+s[0]+'</b><div class="mut small">'+esc(s[1])+'</div>'+(s[4]?'<div style="margin-top:8px">'+s[3]+'</div>':'')+'</div></div>').join('<span class="ps-l" aria-hidden="true"></span>')+'</div>';
 const kp=(l,v,s)=>'<div class="card kpi"><span class="mut small">'+l+'</span><b style="font-size:22px" class="num">'+v+'</b>'+(s?'<span class="mut small">'+s+'</span>':'')+'</div>';
 const kpis=run?'<div class="grid g4" style="margin-top:16px">'+kp('Employees',T.n,[...new Set(rows.map(x=>x.nama_perusahaan))].join(', '))+kp('Total gross',rp(T.g))+kp('PPh 21',rp(T.p),o.thr?'TER on THR':'TER monthly')+kp(o.thr?'Net THR received':'Take home pay',rp(T.t))+'</div>':'';
 const tabs='<div class="tabs" style="margin:18px 0 0">'+[['editor','Editor'],['org','By Organization'],['transfer','Transfer & Payment']].map(x=>'<button class="'+(tab===x[0]?'on':'')+'" aria-selected="'+(tab===x[0])+'" data-act="ctab" data-r="'+route+'" data-id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
 let body='';
 if(tab==='editor'){PH_OFF=true;try{body=o.base(route)}finally{PH_OFF=false}}
 else if(tab==='org'){const M={};rows.forEach(x=>{const k=x.nama_department||'-',m=M[k]||(M[k]={n:0,g:0,p:0,t:0});m.n++;m.g+=o.gross(x);m.p+=o.pph(x);m.t+=amt(x)});const L_=Object.entries(M).sort((a,b)=>b[1].g-a[1].g),mx=Math.max(1,...L_.map(x=>x[1].g));
  body='<div class="card" style="overflow:hidden;margin-top:16px"><div class="tw"><table><thead><tr><th>Organization</th><th class="r">Employees</th><th class="r">Gross</th><th style="width:22%"></th><th class="r">PPh 21</th><th class="r">'+(o.thr?'Net':'Take home pay')+'</th></tr></thead><tbody>'+(L_.length?L_.map(([k,m])=>'<tr><td><b style="font-weight:600">'+esc(k)+'</b></td><td class="r num">'+m.n+'</td><td class="r num">'+rp(m.g)+'</td><td><div class="prog"><i style="width:'+(m.g/mx*100)+'%"></i></div></td><td class="r num">'+rp(m.p)+'</td><td class="r num">'+rp(m.t)+'</td></tr>').join('')+'<tr class="tot"><td><b>Total</b></td><td class="r num"><b>'+T.n+'</b></td><td class="r num"><b>'+rp(T.g)+'</b></td><td></td><td class="r num"><b>'+rp(T.p)+'</b></td><td class="r num"><b>'+rp(T.t)+'</b></td></tr>':'<tr><td colspan="6" class="empty">Generate the process first.</td></tr>')+'</tbody></table></div></div>'}
 else{const D={};rows.forEach(x=>{const b=bankOf(empBy(x.nik)||{}),m=D[b.bank]||(D[b.bank]={n:0,t:0});m.n++;m.t+=amt(x)});
  body='<div class="grid g21" style="margin-top:16px"><div class="card" style="overflow:hidden"><div class="tbar"><b>Distribution per employee</b>'+(run?B('Bank File (CSV)','paytrfcsv',{sm:1,i:'dl',r:route}):'')+'</div><div class="tw" style="max-height:520px;overflow:auto"><table><thead><tr><th>Employee</th><th>Method</th><th>Bank</th><th>Account No.</th><th class="r">Amount</th></tr></thead><tbody>'+
  (rows.map(x=>{const b=bankOf(empBy(x.nik)||{});return '<tr><td><b style="font-weight:600">'+esc(x.nama)+'</b><br><span class="mut small">'+esc(x.nik)+'</span></td><td>'+(b.bank==='Cash'?'<span class="chip c-wa">Cash</span>':'<span class="chip c-in">Transfer</span>')+'</td><td>'+esc(b.bank)+'</td><td class="num">'+esc(b.acc)+'</td><td class="r num">'+rp(amt(x))+'</td></tr>'}).join('')||'<tr><td colspan="5" class="empty">Generate and post the process first.</td></tr>')+'</tbody></table></div></div>'+
  '<div class="card" style="padding:18px 20px"><div class="pch">'+ic('wallet',16)+'Summary per bank</div>'+(Object.keys(D).length?'<dl class="kv">'+Object.entries(D).map(([k,m])=>'<dt>'+esc(k)+' <span class="mut small">('+m.n+')</span></dt><dd class="num" style="text-align:right">'+rp(m.t)+'</dd>').join('')+'<dt><b>Total</b></dt><dd class="num" style="text-align:right"><b>'+rp(T.t)+'</b></dd></dl>':'<p class="mut">No data.</p>')+
  '<div class="steps" style="margin-top:16px">'+[['Posted',posted],['Transfer prepared',run&&run.transfer],['Paid',paid]].map(x=>'<span class="'+(x[1]?'dn':'')+'">'+x[0]+'</span>').join('')+'</div></div></div>'}
 return _ph(o.title,o.sub,perPicker(route,P,run?chipFor(run.status):'<span class="chip">Not generated</span>'))+stepper+kpis+tabs+body}
const _payrun=V.payrun,_thr=V.thr;
V.payrun=route=>cockpit({route,title:'Monthly Salary',sub:'Process → Editor & Posting → Transfer → Payment, per payroll period.',run:p=>runOf(p),base:_payrun,gen:'prgen',post:'prpost',pay:'prpay',gross:x=>x.calc.gross,pph:x=>x.calc.pph,amt:x=>x.calc.thp});
V.thr=route=>cockpit({route,thr:1,title:'THR & Bonus',sub:'THR Process → Editor & Posting → Transfer → Payment.',run:p=>(DB.thr||[]).find(r=>r.period===p),base:_thr,gen:'tgen',post:'tpost',pay:'tpay',gross:x=>+x.upah,pph:x=>+x.pph||0,amt:x=>x.upah-(x.pph||0)});
CFG['/payroll_process'].ti='Monthly Salary';CFG['/bonus_thr'].ti='THR & Bonus';
const runFor=r=>r==='/bonus_thr'?(DB.thr||[]).find(x=>x.period===pst(r).per):runOf(pst(r).per);
Object.assign(ACT,{
 ctab:(id,b)=>{pst(b.dataset.r).ctab=id;render()},
 paytrf:(id,b)=>{const r=b.dataset.r,run=runFor(r);if(!run)return;run.transfer=TODAY;pst(r).ctab='transfer';save();render();toast('Bank distribution prepared. Download the bank file, then confirm payment.')},
 paytrfcsv:(id,b)=>{const r=b.dataset.r,run=runFor(r),thr=r==='/bonus_thr';offerCsv((thr?'THR':'Salary')+' transfer '+run.period,toCsv(['Employee ID','Name','Method','Bank','Account No','Amount'],run.rows.map(x=>{const k=bankOf(empBy(x.nik)||{});return [x.nik,x.nama,k.bank==='Cash'?'Cash':'Transfer',k.bank,k.acc,thr?x.upah-(x.pph||0):x.calc.thp]})))}});
const _seedAll3=seedAll;seedAll=function(){_seedAll3();DB.payruns=[];seedPayroll();(DB.payruns||[]).forEach(r=>{if(r.status==='Paid')r.transfer=r.paid})};

/* ---------- Current Employee Salary (manual: Current Employee's Salary) ---------- */
function recurOf(nik,p){return (DB['/salary_by_schedule']||[]).filter(s=>s.nik===nik&&s.status==='Posted'&&s.tanggal_awal<=perEnd(p)&&(!s.tanggal_akhir||s.tanggal_akhir>=perStart(p)))}
V.cursal=route=>{const P=pst(route),q=(P.q||'').toLowerCase(),F=P.cf||(P.cf={}),L_=activeEmps().filter(e=>(!F.org||e.kode_department===F.org)&&(!F.lvl||e.kode_tingkat_jabatan===F.lvl)&&(!q||(e.nik+' '+e.nama+' '+e.posisi).toLowerCase().includes(q)));
 const tpl=nik=>curRow('/employee_template_gaji',nik).salary_template||'—',lastSk=nik=>(DB['/trn_personal_salary']||[]).filter(x=>x.nik===nik&&x.status==='Posted').sort((a,b)=>String(b.tanggal_efektif).localeCompare(String(a.tanggal_efektif)))[0];
 const rows=L_.map(e=>{const rc=recurOf(e.nik,PERIOD).reduce((a,s)=>a+ +s.upah_per_periode,0);return {e,rc,tot:+e.upah+rc,sk:lastSk(e.nik)}}),sum=rows.reduce((a,x)=>a+x.tot,0),pend=(DB['/trn_personal_salary']||[]).filter(x=>['Open','Approved'].includes(x.status)).length;
 const pz=pgSize(route),pgs=Math.max(1,Math.ceil(rows.length/pz));if((P.pg||1)>pgs)P.pg=pgs;const s0=((P.pg||1)-1)*pz;
 const sel=(rt,k,l)=>'<select data-chg="csf" data-k="'+k+'" aria-label="'+l+'" style="height:40px"><option value="">All '+l+'</option>'+refRows(rt).map(x=>'<option value="'+esc(x.kode)+'"'+(F[k]===x.kode?' selected':'')+'>'+esc(x.nama)+'</option>').join('')+'</select>';
 return ph('Current Employee Salary','Salary in force per employee from posted salary decisions (SK) and recurring income.',B('Individual Salary Changes','goto',{i:'edit',id:'/trn_personal_salary'})+B('Export','csexp',{i:'dl'}))+
  '<div class="grid g4" style="margin-bottom:16px">'+[['Employees',rows.length,''],['Monthly fixed pay',rp(sum),'basic + recurring income'],['Average per employee',rp(rows.length?sum/rows.length:0),''],['SK waiting to post',pend,'in Individual Salary Changes']].map(x=>'<div class="card kpi"><span class="mut small">'+x[0]+'</span><b style="font-size:22px" class="num">'+x[1]+'</b><span class="mut small">'+x[2]+'</span></div>').join('')+'</div>'+
  '<div class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><div class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" placeholder="Search employee…" value="'+esc(P.q||'')+'" aria-label="Search"></div>'+sel('/department','org','organizations')+sel('/tingkat_jabatan','lvl','levels')+'</div><span class="chip">'+rows.length+' employee(s)</span></div>'+
  '<div class="tw"><table><thead><tr><th>Employee</th><th>Job Title / Organization</th><th>Level</th><th>Salary Template</th><th class="r">Basic Salary</th><th class="r">Other Fixed Items</th><th class="r">Fixed Pay</th><th>Last SK</th><th style="width:1%"></th></tr></thead><tbody>'+
  rows.slice(s0,s0+pz).map(x=>'<tr><td><b style="font-weight:600">'+esc(x.e.nama)+'</b><br><span class="mut small">'+esc(x.e.nik)+'</span></td><td>'+esc(x.e.posisi)+'<br><span class="mut small">'+esc(x.e.department)+'</span></td><td>'+esc(x.e.tingkat_jabatan)+'</td><td>'+esc(tpl(x.e.nik))+'</td><td class="r num">'+rp(x.e.upah)+'</td><td class="r num">'+(x.rc?rp(x.rc):'<span class="mut">—</span>')+'</td><td class="r num"><b>'+rp(x.tot)+'</b></td><td>'+(x.sk?esc(x.sk.no_surat)+'<br><span class="mut small">'+esc(dfmt(x.sk.tanggal_efektif))+'</span>':'<span class="mut small">Initial (join)</span>')+'</td><td>'+B('History','cshist',{sm:1,id:x.e.nik})+'</td></tr>').join('')+'</tbody></table></div>'+
  (rows.length>10?'<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel(route)+'Showing '+(s0+1)+'–'+Math.min(s0+pz,rows.length)+' of '+rows.length+'</span><div class="pb">'+Array.from({length:pgs},(_,i)=>'<button class="'+((P.pg||1)===i+1?'on':'')+'" data-act="trxpg" data-r="'+route+'" data-id="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div></div>':'')+'</div>'};
L('/current_salary',{t:'cursal',ti:'Current Employee Salary'});
Object.assign(ACT,{cshist:id=>{const P=pst('/personal_data_center');P.grp='employment';P.sec='salary';ACT.openemp(id)},
 csexp:()=>offerCsv('Current Employee Salary',toCsv(['Employee ID','Name','Job Title','Organization','Level','Basic Salary','Salary by Schedule'],activeEmps().map(e=>[e.nik,e.nama,e.posisi,e.department,e.tingkat_jabatan,e.upah,recurOf(e.nik,PERIOD).reduce((a,s)=>a+ +s.upah_per_periode,0)])))});
Object.assign(CHG,{csf:el=>{const P=pst('/current_salary');P.cf[el.dataset.k]=el.value;P.pg=1}});
/* PDC salary history: include posted SK */
const _secRows=secRows;secRows=function(s,nik){const R=_secRows(s,nik);if(s.id!=='salary')return R;const sk=(DB['/trn_personal_salary']||[]).filter(x=>x.nik===nik&&x.status==='Posted').map(x=>({no:x.no_surat,tgl:String(x.posted_at||x.approved_at||x.tanggal_efektif).slice(0,10),efektif:x.tanggal_efektif,tpl:'—',tipe:x.batch?'Mass':'Individual',gaji:x.upah_baru,st:'Current'}));
 if(!sk.length)return R;const all=sk.concat(R).sort((a,b)=>String(b.efektif).localeCompare(String(a.efektif)));all.forEach((x,i)=>x.st=i===0?'Current':'Not Active');return all};

/* ---------- Salary Analysis (manual: Payroll Analysis) ---------- */
const SAM=[['g','Gross',x=>x.calc.gross],['t','Take home pay',x=>x.calc.thp],['p','PPh 21',x=>x.calc.pph],['c','BPJS (company)',x=>x.calc.kesC+x.calc.tkC],['n','Headcount',()=>1]];
const SAD=[['nama_department','Organization'],['nama_perusahaan','Company'],['tingkat_jabatan','Job Level'],['nama_lokasi_fisik','Location'],['tipe_karyawan','Employment Type']];
V.salan=route=>{const P=pst(route);P.yr=P.yr||'2026';P.m=P.m||'g';P.d=P.d||'nama_department';const runs=(DB.payruns||[]).filter(r=>r.period.startsWith(P.yr)&&r.rows.length).sort((a,b)=>a.period.localeCompare(b.period)),mf=SAM.find(x=>x[0]===P.m),M={};
 runs.forEach(r=>r.rows.forEach(x=>{const k=x[P.d]||'-';(M[k]=M[k]||{})[r.period]=((M[k]||{})[r.period]||0)+mf[2](x)}));
 const keys=Object.keys(M).sort(),cols=runs.map(r=>r.period),tot=c=>keys.reduce((a,k)=>a+(M[k][c]||0),0),mx=Math.max(1,...keys.flatMap(k=>cols.map(c=>M[k][c]||0))),fmt=v=>P.m==='n'?String(Math.round(v/ (P.avg?1:1))):rp(v).replace('Rp ','');P._an={keys,cols,M};
 const years=[...new Set((DB.payruns||[]).map(r=>r.period.slice(0,4)))].sort();
 return ph('Salary Analysis','Analyse posted payroll by month and dimension.',B('Export','saexp',{i:'dl'}))+
  '<div class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><label class="row small" style="gap:6px">Year<select data-chg="saf" data-k="yr" style="height:36px">'+years.map(y=>'<option'+(P.yr===y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>'+
  '<div class="seg sm">'+SAM.map(x=>'<button class="'+(P.m===x[0]?'on':'')+'" data-act="sam" data-id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
  '<label class="row small" style="gap:6px">Rows by<select data-chg="saf" data-k="d" style="height:36px">'+SAD.map(x=>'<option value="'+x[0]+'"'+(P.d===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label></div><span class="mut small">'+runs.length+' posted period(s)'+(P.m!=='n'?' · Rp':'')+'</span></div>'+
  '<div class="tw"><table class="piv"><thead><tr><th>'+esc((SAD.find(x=>x[0]===P.d)||[])[1])+'</th>'+cols.map(c=>'<th class="r">'+pfmt(c).slice(0,3)+'</th>').join('')+'<th class="r">Total</th></tr></thead><tbody>'+
  (keys.length?keys.map(k=>{const t=cols.reduce((a,c)=>a+(M[k][c]||0),0);return '<tr><td><b style="font-weight:600">'+esc(k)+'</b></td>'+cols.map(c=>{const v=M[k][c]||0;return '<td class="r num" style="'+(v?'background:rgba(79,70,229,'+(0.04+v/mx*0.4)+')':'')+'">'+(v?fmt(v):'<span class="mut">·</span>')+'</td>'}).join('')+'<td class="r num"><b>'+fmt(P.m==='n'?t/Math.max(1,cols.length):t)+'</b></td></tr>'}).join('')+
  '<tr class="tot"><td><b>Total</b></td>'+cols.map(c=>'<td class="r num"><b>'+fmt(tot(c))+'</b></td>').join('')+'<td class="r num"><b>'+fmt(P.m==='n'?cols.reduce((a,c)=>a+tot(c),0)/Math.max(1,cols.length):cols.reduce((a,c)=>a+tot(c),0))+'</b></td></tr>':'<tr><td colspan="'+(cols.length+2)+'" class="empty">No posted payroll for '+esc(P.yr)+'.</td></tr>')+'</tbody></table></div>'+(P.m==='n'?'<p class="mut small" style="padding:0 16px 14px;margin:0">Headcount total column shows the monthly average.</p>':'')+'</div>'};
L('/salary_analysis',{t:'salan',ti:'Salary Analysis'});
Object.assign(ACT,{sam:id=>{pst('/salary_analysis').m=id;render()},saexp:()=>{const P=pst('/salary_analysis'),A=P._an;offerCsv('Salary Analysis '+P.yr,toCsv(['Dimension'].concat(A.cols),A.keys.map(k=>[k].concat(A.cols.map(c=>A.M[k][c]||0)))))}});
Object.assign(CHG,{saf:el=>{pst('/salary_analysis')[el.dataset.k]=el.value}});

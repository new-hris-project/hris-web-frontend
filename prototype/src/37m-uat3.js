/* ===== 37m · UAT 3 findings (28 Nov 2026)
 * 1. Monthly Salary: Generate builds the list of employees; Posting processes (recalculates) all or the selected
 *    employees; Unposting one, several or all; Salary Analysis and "Compare with last month" from the editor;
 *    the bank file (CSV) after Payment, with the employee's own bank account.
 * 2. New Hire, PCN and Termination can be unposted (button right "Unpost" in User Manager), the employee data is restored.
 * 3. New Hire salary: items of the salary template; items by criteria are filled automatically, only individual items
 *    are entered.
 * 4. Loan Elimination menu; Employee Bank Account menu; THR Setup (THR types, religion, cut-off date) used by THR process.
 * 5. Upload accepts the monthly upload templates (snake_case columns, header below the notes).
 * 6. Payroll Process Guide page. ===== */

/* ---------- employee bank account ---------- */
const EBA='/employee_bank_account';
L(EBA,{ti:'Employee Bank Account',su:'Bank account used for the salary transfer (bank file). One active account per employee; the latest effective date wins.',add:'Add',q:'Search employee...',btn:'Template|Upload',
 c:'Nik|Nama|Bank#nama_bank|Account No.#no_rekening|Account Holder#nama_rekening|Account Type#tipe_akun|Effective Date#tanggal_efektif|Created|Updated',
 f:'Employee*:emp>nik,nama|Bank*#kode_bank:ref=/bank>kode_bank,nama_bank|Account No.*#no_rekening|Account Holder*#nama_rekening|Account Type*#tipe_akun:sel=TAB,CASH|Effective Date*#tanggal_efektif:date',seed:[]});
LIVE.add(EBA);navAdd30('pay-set',I('Employee Bank Account',EBA,'PS','Salary'));
function ebaSeed(){const R=DB[EBA]||(DB[EBA]=[]);if(R.length)return;let id=0;EMP().forEach(e=>{if(!e.no_rekening)return;R.push({id:++id,nik:e.nik,nama:e.nama,kode_bank:e.kode_bank||'',nama_bank:e.bank||nmOf('/bank',e.kode_bank)||'',no_rekening:e.no_rekening,nama_rekening:e.nama_rekening||e.nama,tipe_akun:'TAB',tanggal_efektif:e.tanggal_bergabung||'',created_at:nowS(),created_by:'Migration'})})}
const ebaOf=nik=>(DB[EBA]||[]).filter(x=>x.nik===nik&&(!x.tanggal_efektif||x.tanggal_efektif<=TODAY)).sort((a,b)=>String(b.tanggal_efektif).localeCompare(String(a.tanggal_efektif)))[0]||null;
bankOf=function(e){if(!e||!e.nik)return {bank:'No account',acc:'—',holder:'',missing:true};const a=ebaOf(e.nik);
 if(a)return a.tipe_akun==='CASH'?{bank:'Cash',acc:'—',holder:a.nama_rekening||e.nama}:{bank:a.nama_bank||nmOf('/bank',a.kode_bank)||a.kode_bank,code:a.kode_bank,acc:String(a.no_rekening),holder:a.nama_rekening||e.nama};
 if(e.no_rekening)return {bank:e.bank||nmOf('/bank',e.kode_bank)||e.kode_bank||'',code:e.kode_bank,acc:String(e.no_rekening),holder:e.nama_rekening||e.nama};
 return {bank:'No account',acc:'—',holder:'',missing:true}};

/* ---------- 1. Monthly Salary editor: post / unpost all or selected ---------- */
const PR='/payroll_process';
function payEd37(route){const P=pst(route),run=runOf(P.per),sel=P.esel instanceof Set?P.esel:(P.esel=new Set()),q=(P.q||'').toLowerCase(),f=P.ef||'';
 if(!run)return '<div class="card empty" style="margin-top:16px">Payroll '+esc(pfmt(P.per))+' has no employee list yet. Step 1: <b>Generate</b> to build the list of employees to process.</div>';
 const locked=!!(run.transfer||run.status==='Paid'),R=run.rows.filter(x=>(!q||(x.nik+' '+x.nama).toLowerCase().includes(q))&&(!f||(f==='Posted'?x.is_posted==='Yes':x.is_posted!=='Yes'))),pg=pager(route,R.length),page=R.slice(pg.s,pg.s+pg.n);
 const nP=run.rows.filter(x=>x.is_posted==='Yes').length,nS=[...sel].filter(n=>run.rows.some(x=>x.nik===n)).length,allOn=page.length&&page.every(x=>sel.has(x.nik));
 const bt=(l,a,o)=>B(l,a,Object.assign({sm:1,r:route},o||{}));
 return '<section class="card" style="overflow:hidden;margin-top:16px">'+(locked?'<div class="banner" style="margin:12px 16px 0">'+ic('info',18)+'<span>'+(run.status==='Paid'?'This month is paid. Cancel the payment, then the transfer, to change the results.':'The transfer is prepared. Cancel the transfer to change the results.')+'</span></div>':'')+
  '<div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q||'')+'" placeholder="Search employee…" aria-label="Search employee"></label>'+
  '<select data-chg="pedf" data-r="'+route+'" aria-label="Status" style="width:auto"><option value="">All ('+run.rows.length+')</option><option'+(f==='Posted'?' selected':'')+'>Posted</option><option value="Not posted"'+(f==='Not posted'?' selected':'')+'>Not posted ('+(run.rows.length-nP)+')</option></select>'+
  '<span class="mut small">'+nP+' of '+run.rows.length+' posted'+(nS?' · <b>'+nS+' selected</b>':'')+'</span></div>'+
  '<div class="row" style="gap:6px;flex-wrap:wrap">'+bt('Post selected','pedpost',{p:1,i:'lock',id:'sel',dis:locked||!nS})+bt('Post all','pedpost',{i:'lock',id:'all',dis:locked||nP===run.rows.length})+bt('Unpost selected','pedunpost',{i:'undo',id:'sel',dis:locked||!nS})+bt('Unpost all','pedunpost',{i:'undo',id:'all',dis:locked||!nP})+bt('Ungenerate selected','pedungen',{i:'x',id:'sel',dis:locked||!nS})+bt('Ungenerate all','pedungen',{i:'x',id:'all',dis:locked})+
  bt('Salary Analysis','pedsa',{i:'chart',dis:!nP})+bt('Compare with last month','cmplast',{i:'dl',id:P.per,dis:!nP})+'</div></div>'+
  '<div class="tw"><table><thead><tr><th style="width:1%"><input type="checkbox" data-chg="pedall" data-r="'+route+'" aria-label="Select all on this page"'+(allOn?' checked':'')+'></th><th>Employee ID</th><th>Name</th><th>Company</th><th>Organization</th><th class="r">Gross</th><th class="r">PPh 21</th><th class="r">Take home pay</th><th>Status</th><th style="width:1%"></th></tr></thead><tbody>'+
  (page.map(x=>{const c=x.calc||{};return '<tr><td><input type="checkbox" data-chg="pedsel" data-r="'+route+'" data-id="'+esc(x.nik)+'" aria-label="Select '+esc(x.nama)+'"'+(sel.has(x.nik)?' checked':'')+'></td><td class="mut">'+esc(x.nik)+'</td><td><b style="font-weight:600">'+esc(x.nama)+'</b></td><td>'+esc(x.kode_perusahaan||x.nama_perusahaan||'')+'</td><td>'+esc(x.nama_department||'')+'</td><td class="r num">'+rp(c.gross||0)+'</td><td class="r num">'+rp(c.dt?0:c.pph||0)+'</td><td class="r num"><b>'+rp(c.thp||0)+'</b></td><td>'+chipFor(x.is_posted==='Yes'?'Posted':'Not posted')+'</td><td><button class="icb" data-act="slip" data-id="'+esc(x.nik)+'" data-r="'+route+'" aria-label="Payslip '+esc(x.nama)+'">'+ic('eye',16)+'</button></td></tr>'}).join('')||'<tr><td colspan="10" class="empty">No employee matches.</td></tr>')+
  '</tbody></table></div>'+pg.html+'</section>'}
CHG.pedf=el=>{const P=pst(el.dataset.r);P.ef=el.value;P.pg=1};
CHG.pedsel=el=>{const P=pst(el.dataset.r),s=P.esel instanceof Set?P.esel:(P.esel=new Set());el.checked?s.add(el.dataset.id):s.delete(el.dataset.id)};
CHG.pedall=el=>{const r=el.dataset.r,P=pst(r),run=runOf(P.per);if(!run)return;const s=P.esel instanceof Set?P.esel:(P.esel=new Set()),q=(P.q||'').toLowerCase(),f=P.ef||'';
 const R=run.rows.filter(x=>(!q||(x.nik+' '+x.nama).toLowerCase().includes(q))&&(!f||(f==='Posted'?x.is_posted==='Yes':x.is_posted!=='Yes'))),pg=pager(r,R.length);R.slice(pg.s,pg.s+pg.n).forEach(x=>el.checked?s.add(x.nik):s.delete(x.nik))};
const runSt37=run=>{const n=run.rows.filter(x=>x.is_posted==='Yes').length;if(run.status!=='Paid')run.status=n&&n===run.rows.length?'Posted':'Processed'};
ACT.pedpost=(id,b)=>{const r=b.dataset.r,P=pst(r),run=runOf(P.per);if(!run||run.transfer||run.status==='Paid')return;const pick=id==='all'?run.rows.filter(x=>x.is_posted!=='Yes'):run.rows.filter(x=>P.esel&&P.esel.has(x.nik)&&x.is_posted!=='Yes');
 if(!pick.length){toast('Nothing to post — the selected employees are already posted.');return}
 /* posting processes the payroll again for these employees: inputs changed after Generate are taken */
 pick.forEach(x=>{const e=empAny(x.nik);if(e&&e.nik){try{const c=calcPay(e,run.period);Object.assign(x,payRow(e,run.period,c))}catch(err){console.error(err)}}x.is_posted='Yes';x.tanggal_posting=TODAY});
 runSt37(run);P.esel=new Set();audit({action:'Posting',route:r,record:'Payroll '+run.period,detail:pick.length+' employee(s) posted'});save();render();toast(pick.length+' employee(s) processed and posted.')};
ACT.pedunpost=(id,b)=>{const r=b.dataset.r,P=pst(r),run=runOf(P.per);if(!run||run.transfer||run.status==='Paid')return;const pick=id==='all'?run.rows.filter(x=>x.is_posted==='Yes'):run.rows.filter(x=>P.esel&&P.esel.has(x.nik)&&x.is_posted==='Yes');
 if(!pick.length){toast('Nothing to unpost — the selected employees are not posted.');return}
 S.modal={k:'confirm',t:'Unpost '+pick.length+' employee(s)?',b:'The results go back to "Not posted". Fix the data (salary, inputs, attendance …), then post again: posting recalculates them.',ok:'Unpost',act:'pedunpostok',id:id,r,d:1,i:'undo'};render()};
ACT.pedunpostok=(id,b)=>{const r=b.dataset.r,P=pst(r),run=runOf(P.per);S.modal=null;if(!run)return render();const pick=id==='all'?run.rows.filter(x=>x.is_posted==='Yes'):run.rows.filter(x=>P.esel&&P.esel.has(x.nik)&&x.is_posted==='Yes');
 pick.forEach(x=>{x.is_posted='No';x.tanggal_posting=''});runSt37(run);P.esel=new Set();audit({action:'Unposting',route:r,record:'Payroll '+run.period,detail:pick.length+' employee(s) unposted'});save();render();toast(pick.length+' employee(s) unposted.')};
ACT.pedsa=(id,b)=>{const P=pst(b.dataset.r),S_=pst('/salary_analysis');S_.per=P.per;S_.sat='det';ACT.nav('/salary_analysis',{dataset:{}})};

/* Monthly Salary: the editor above; the bank file after the payment */
const _vpayrun37m=V.payrun;
V.payrun=route=>{let h=cockpit({route,title:'Monthly Salary',sub:'1 Generate (list of employees) → 2 Posting (process all or selected) → check Salary Analysis → 3 Transfer → 4 Payment → bank file.',run:p=>runOf(p),base:payEd37,gen:'prgen',post:'pedpostall',pay:'prpay',gross:x=>x.calc.gross,pph:x=>x.calc.pph,amt:x=>x.calc.thp});
 return h.replace('<b>Process</b>','<b>Generate list</b>').replace('<b>Editor &amp; Posting</b>','<b>Posting</b>').replace('<b>Editor & Posting</b>','<b>Posting</b>')};
ACT.pedpostall=()=>ACT.pedpost('all',{dataset:{r:PR}});
const _cockpit37m=cockpit;cockpit=function(o){let h=_cockpit37m.apply(this,arguments);const P=pst(o.route),run=o.run(P.per),paid=run&&run.status==='Paid';
 h=h.replace(/<button([^>]*)data-act="paytrfcsv"([^>]*)>/,(m,a,b2)=>paid?m:'<button'+a+'data-act="paytrfcsv"'+b2+' disabled title="Available after the payment is confirmed">');
 if(paid)h=h.replace(/(<b>Payment<\/b><div class="mut small">[^<]*<\/div>)/,'$1<div style="margin-top:8px">'+B('Bank File (CSV)','paytrfcsv',{sm:1,p:1,i:'dl',r:o.route})+'</div>');
 return h};
ACT.paytrfcsv=(id,b)=>{const r=b.dataset.r,run=runFor(r),thr=r==='/bonus_thr';if(!run)return;if(run.status!=='Paid'){toast('Confirm the payment first; the bank file is made after payment.','err');return}
 const rows=run.rows.map(x=>{const e=empAny(x.nik)||{},k=bankOf(e);return [x.nik,x.nama,k.missing?'No account':k.bank==='Cash'?'Cash':'Transfer',k.code||'',k.bank,k.acc,k.holder||'',thr?x.upah-(x.pph||0):x.calc.thp]}),miss=rows.filter(x=>x[2]==='No account').length;
 offerCsv((thr?'THR':'Salary')+' transfer '+run.period,toCsv(['Employee ID','Name','Method','Bank Code','Bank','Account No','Account Holder','Amount'],rows));
 audit({action:'Export',route:r,record:'Bank file '+run.period,detail:rows.length+' row(s)'+(miss?', '+miss+' without bank account':'')});if(miss)toast(miss+' employee(s) have no bank account — fill Payroll › Setup › Employee Bank Account.','err')};

/* ---------- compare with last month (Excel) ---------- */
function cmpLast37(p){const cur=runOf(p),pv=runOf(prevP(p));if(!cur)return null;const rows=r=>new Map((r?r.rows:[]).filter(x=>x.calc).map(x=>[x.nik,x]));const A=rows(cur),Bm=rows(pv);
 const lines=x=>{const L_=payLines(x),m={};L_.inc.forEach(l=>{m[l.code]=m[l.code]||{n:l.nama,s:'Income',v:0};m[l.code].v+=l.amt});L_.ded.forEach(l=>{m[l.code]=m[l.code]||{n:l.nama,s:'Deduction',v:0};m[l.code].v+=l.amt});return {m,thp:L_.thp,ti:L_.ti,td:L_.td}};
 const emp=[],det=[],comp={};[...new Set([...A.keys(),...Bm.keys()])].sort().forEach(nik=>{const a=A.get(nik),b=Bm.get(nik),la=a?lines(a):{m:{},thp:0,ti:0,td:0},lb=b?lines(b):{m:{},thp:0,ti:0,td:0},nama=(a||b).nama;
  const st=!b?'New this month':!a?'Not in this month':'In both months';let ch=[];new Set([...Object.keys(la.m),...Object.keys(lb.m)]).forEach(k=>{const va=(la.m[k]||{}).v||0,vb=(lb.m[k]||{}).v||0,x=la.m[k]||lb.m[k];const c=comp[k]||(comp[k]={n:x.n,s:x.s,a:0,b:0,cnt:0});c.a+=va;c.b+=vb;
   if(Math.abs(va-vb)>1){c.cnt++;ch.push(k);det.push([nik,nama,k+' '+x.n,x.s,vb,va,va-vb])}});
  emp.push([nik,nama,(a||b).kode_perusahaan||'',st,lb.ti,la.ti,lb.td,la.td,lb.thp,la.thp,la.thp-lb.thp,ch.join(', ')])});
 const C=Object.entries(comp).sort((x,y)=>(x[1].s===y[1].s?x[0].localeCompare(y[0]):x[1].s==='Income'?-1:1)).map(([k,c])=>[k,c.n,c.s,c.b,c.a,c.a-c.b,c.cnt]);
 return {cur,pv,emp,det,C}}
ACT.cmplast=id=>{const p=id||pst('/salary_analysis').per||PERIOD,R=cmpLast37(p);if(!R){toast('No payroll for '+pfmt(p)+'.','err');return}const pp=prevP(p),H=(a)=>a.map(v=>({v,s:XS.hd}));
 const sum=[[{v:'Comparison '+pfmt(p)+' vs '+pfmt(pp),s:XS.title}],[],H(['','Last month','This month','Difference']),['Employees',R.pv?R.pv.rows.length:0,R.cur.rows.length,R.cur.rows.length-(R.pv?R.pv.rows.length:0)],
  ['New this month',R.emp.filter(e=>e[3]==='New this month').length],['Not in this month',R.emp.filter(e=>e[3]==='Not in this month').length],['Employees with a change',R.emp.filter(e=>e[11]).length],[],H(['Code','Salary Item','Type','Last month','This month','Difference','Employees changed'])].concat(R.C.map(r=>[r[0],r[1],r[2],xN(r[3]),xN(r[4]),xN(r[5]),r[6]]));
 saveXlsx('Payroll comparison '+p+' vs '+pp,xlsxBook([{name:'Summary',rows:sum,opt:{widths:[12,32,12,18,18,18,14]}},
  {name:'Per Employee',rows:[H(['Employee ID','Name','Company','Status','Income last month','Income this month','Deduction last month','Deduction this month','THP last month','THP this month','THP difference','Items changed'])].concat(R.emp.map(r=>[xT(r[0]),r[1],r[2],r[3],xN(r[4]),xN(r[5]),xN(r[6]),xN(r[7]),xN(r[8]),xN(r[9]),xN(r[10]),r[11]])),opt:{freezeRow:1,widths:[14,30,9,16,16,16,16,16,16,16,16,40]}},
  {name:'Changes',rows:[H(['Employee ID','Name','Salary Item','Type','Last month','This month','Difference'])].concat(R.det.map(r=>[xT(r[0]),r[1],r[2],r[3],xN(r[4]),xN(r[5]),xN(r[6])])),opt:{freezeRow:1,widths:[14,30,32,12,16,16,16]}}]));
 audit({action:'Export',route:'/salary_analysis',record:'Payroll comparison '+p,detail:R.det.length+' change(s)'})};
const _vsalan37m=V.salan;V.salan=route=>{let h=_vsalan37m(route);const P=pst(route),p=P.per||PERIOD,btn=B('Compare with last month','cmplast',{i:'dl',id:p});
 return /data-act="saxl"/.test(h)?h.replace(/<button[^>]*data-act="saxl"/,m=>btn+m):h.replace(/(<div class="seg")/,'<div class="row" style="justify-content:flex-end;margin-bottom:10px">'+B('Compare with last month','cmplast',{i:'dl',id:''})+'</div>$1')};

/* ---------- 2. Unposting New Hire / PCN / Termination ---------- */
if(!UBTN.includes('Unpost'))UBTN.push('Unpost');
const UNP37=['/new_employee','/employee_movement','/employee_termination'];
const NE_LINKED=['/employee_template_gaji','/salary_by_schedule','/employee_bpjs_tk','/employee_bpjs_kesehatan','/employee_ptkp','/employee_kpp','/employee_template_pph','/employee_npp_bpjs_tk','/employee_npp_bpjs_kesehatan','/employee_location_history','/trn_personal_salary',EBA];
const _trxDo37m=trxDo;trxDo=function(route,ids,act,reason){if(act==='Unpost')return unpost37(route,ids);
 const pre=act==='Post'&&route==='/new_employee'?new Set(EMP().map(e=>e.nik)):null;
 const out=_trxDo37m.apply(this,arguments);
 if(pre)ids.forEach(id=>{const r=rowOf(route,id);if(r&&r.status==='Posted'&&!r.__created){const n=EMP().find(e=>!pre.has(e.nik)&&(e.nama===r.nama||e.nik===r.nik_manual));if(n){r.__created=n.nik;pre.add(n.nik)}}});
 return out};
function payrollPostedFor37(nik,fromP){return (DB.payruns||[]).filter(r=>r.period>=fromP&&r.rows.some(x=>x.nik===nik&&x.is_posted==='Yes')).map(r=>r.period).sort()}
function unpost37(route,ids){if(!canBtn(route,'Unpost')){toast('Your user group may not unpost here (User Manager › button "Unpost").','err');S.modal=null;return render()}
 let n=0;const bad=[];ids.forEach(id=>{const r=rowOf(route,id);if(!r||r.status!=='Posted')return;
  const nik=route==='/new_employee'?(r.__created||r.nik_manual||''):r.nik,from=String((route==='/new_employee'?r.tanggal_bergabung:r.tanggal_efektif)||'').slice(0,7),paid=nik&&from?payrollPostedFor37(nik,from):[];
  if(paid.length){bad.push((r.nama||r.nama_lengkap||nik)+' (payroll '+paid.map(pfmt).join(', ')+' posted — unpost that payroll first)');return}
  if(route==='/new_employee'){if(!nik||!empBy(nik)){bad.push((r.nama||'')+' (employee not found)');return}
   DB['/personal_data_center']=EMP().filter(e=>e.nik!==nik);if(DB.__x)delete DB.__x[nik];NE_LINKED.forEach(k=>{if(Array.isArray(DB[k]))DB[k]=DB[k].filter(x=>x.nik!==nik)});DB.leaveBal=(DB.leaveBal||[]).filter(x=>x.nik!==nik)}
  else{const e=empBy(nik);if(e&&r.__snap){const old=JSON.parse(r.__snap);Object.keys(e).forEach(k=>delete e[k]);Object.assign(e,old)}
   else if(e&&route==='/employee_termination'){e.status='Active';e.tanggal_resign='';e.kode_terminasi=''}
   else if(e&&route==='/employee_movement'&&r.before){bad.push((r.nama||nik)+' (posted before this version: only the status is reset, check the job data in Personal Data Center)')}
   if(e)e.updated_at=nowS()}
  r.status='Approved';r.posted_at='';r.posted_by='';r.unposted_at=nowS();r.unposted_by=meName();delete r.__snap;n++;
  audit({action:'Unposting',route,record:(TRX[route]&&TRX[route].no?TRX[route].no(r):route)+' '+(r.nama||r.nama_lengkap||nik),detail:'Unposted, employee data restored'})});
 const P=pst(route);P.sel=new Set();S.modal=null;save();render();toast((n?n+' record(s) unposted and back in Approved.':'Nothing unposted.')+(bad.length?' Not unposted: '+bad.slice(0,3).join('; '):''),bad.length?'err':'')}
const _trxAsk37m=trxAsk;trxAsk=function(route,ids,act){if(act!=='Unpost')return _trxAsk37m.apply(this,arguments);
 openModal({k:'confirm',t:'Unpost '+ids.length+' record(s)?',b:route==='/new_employee'?'The employee created by this New Hire is removed from Personal Data Center (with salary template, tax and BPJS data). The record goes back to Approved to be corrected and posted again.':'The employee data goes back to what it was before this posting. The record goes back to Approved to be corrected and posted again.',ok:'Unpost',act:'trxok',r:route,id:'Unpost|'+ids.join(','),d:1,i:'undo'})};
const _trxDetail37m=trxDetail;trxDetail=function(route,r){let h=_trxDetail37m.apply(this,arguments);
 if(r.status==='Posted'&&UNP37.includes(route)&&canBtn(route,'Unpost'))h=h.replace('<div class="row" style="gap:8px">','<div class="row" style="gap:8px">'+B('Unpost','trxone',{d:1,i:'undo',id:'Unpost',r:route}));return h};

/* ---------- 3. New Hire salary: template items; criteria items automatic ---------- */
function critAmt37(cur,code,date){const d=date||TODAY;const h=(DB['/kriteria_gaji']||[]).find(x=>x.kode===code&&x.aktif!=='Inactive'&&x.start_date&&x.start_date<=d&&(!x.end_date||x.end_date>=d));if(!h)return null;
 const Dk=kgDefs(h.kriteria);if(!Dk.length)return null;const key=Dk.map(dd=>String(kgEmpVal(cur,dd[1]))).join(';'),row=kgAmounts(h.amounts).find(x=>(x.v||[]).join(';')===key);return {amt:row?+row.upah||0:0,crit:kgLabels(h.kriteria).join(' + '),found:!!row}}
salaryWidget=function(cur){const t=refFind('/template_gaji',cur.salary_tpl),items=t?tplItems(t):[];let A={};try{A=JSON.parse(cur.allow||'{}')}catch(x){}
 if(!cur.kode_perusahaan)return '<div class="lbl full"><span>Salary Components</span><div class="mut small">Choose the Company first.</div></div>';
 if(!t)return '<div class="lbl full"><span>Salary Components</span><input type="hidden" id="f_allow" name="allow" value="{}"><div class="mut small">Choose a Salary Template to load its salary items (Payroll › Setup › Salary Template Designer).</div></div>';
 const basic=items.find(k=>BASIC.includes(k))||items[0];
 const rowH=k=>{const kc=refFind('/komponen_gaji',k)||{},m=kc.metode||'';
  if(/criteria/i.test(m)){const c=critAmt37(cur,k,cur.tanggal_bergabung);delete A[k];
   return '<tr><td><b>'+esc(kc.nama||k)+'</b><div class="mut small">'+esc(k)+'</div></td><td class="small">By criteria'+(c?' ('+esc(c.crit)+')':'')+'</td><td class="num">'+(c&&c.found?'<b>'+rp(c.amt)+'</b> <span class="mut small">automatic</span>':'<span class="mut small">'+(c?'No amount for this '+esc(c.crit)+' — fill the location, job level … first, or add it in Salary by Criteria':'Not in Salary by Criteria')+'</span>')+'</td></tr>'}
  return '<tr><td><b>'+esc(kc.nama||k)+'</b>'+(k===basic?' <span class="req">*</span>':'')+'<div class="mut small">'+esc(k)+'</div></td><td class="small">'+(k===basic?'Basic salary':/schedule|individual/i.test(m)?'Individual (recurring)':'Individual')+'</td><td><input data-money type="number" min="0" step="any" inputmode="decimal" data-allow="'+esc(k)+'" value="'+esc(A[k]==null?'':A[k])+'" aria-label="Amount of '+esc(kc.nama||k)+'"'+(k===basic&&S.drawer&&S.drawer.err&&S.drawer.err.allow?' aria-invalid="true"':'')+'></td></tr>'};
 return '<div class="lbl full"><span>Salary Items — '+esc(t.nama)+'</span><input type="hidden" id="f_allow" name="allow" value="'+esc(JSON.stringify(A))+'"><div class="mut small" style="margin:2px 0 8px">Items by criteria are calculated from the Company, Location, Job Level … of this employee. Fill only the individual items.</div><div class="tw fam"><table><thead><tr><th>Salary Item</th><th>Type</th><th style="width:240px">Amount (Rp / month)</th></tr></thead><tbody>'+
  items.map(rowH).join('')+'</tbody></table></div>'+(S.drawer&&S.drawer.err&&S.drawer.err.allow?'<span class="err">'+S.drawer.err.allow+'</span>':'')+'</div>'};

/* ---------- 4a. Loan Elimination ---------- */
const LNE='/loan_elimination';
L(LNE,{t:'lnelim37',ti:'Loan Elimination',c:'',f:''});LIVE.add(LNE);
(function(){const p=IDX['/employee_loan'];if(!p)return;const grp=p[p.length-2],n=I('Loan Elimination',LNE,'LN');if(grp&&grp.k&&!grp.k.some(x=>x.r===LNE)){const i=grp.k.findIndex(x=>x.r==='/employee_loan');grp.k.splice(i+1,0,n);n.top=p[0];IDX[LNE]=p.slice(0,-1).concat([n]);IDX_R[LNE]=n;LEAVES.push(n)}})();
const lnOut37=l=>{const p=prevP(PERIOD);return Math.max(0,loanAt(l,p).out)};
V.lnelim37=route=>{const P=pst(route),tab=P.lt||'act',q=(P.q||'').toLowerCase(),L_=postedLoans().filter(l=>!q||(l.nik+' '+l.nama).toLowerCase().includes(q));
 const act=L_.filter(l=>!l.eliminated&&lnOut37(l)>0),done=L_.filter(l=>l.eliminated),R=tab==='act'?act:done,pg=pager(route,R.length);
 const head=tab==='act'?'<th>Loan No.</th><th>Employee</th><th>Loan Type</th><th>Effective</th><th class="r">Loan Amount</th><th class="r">Installment</th><th class="r">Paid</th><th class="r">Outstanding</th><th></th>':'<th>Loan No.</th><th>Employee</th><th>Loan Type</th><th>Eliminated</th><th>Settlement</th><th class="r">Outstanding</th><th>Reason</th><th>By</th><th></th>';
 const body=R.slice(pg.s,pg.s+pg.n).map(l=>{const a=loanAt(l,prevP(PERIOD)),who='<b style="font-weight:600">'+esc(l.nama||'')+'</b><br><span class="mut small">'+esc(l.nik)+'</span>',lt=esc(nmOf('/tipe_pinjaman',l.loan_type||l.kode_tipe_pinjaman)||l.loan_type||l.kode_tipe_pinjaman||'');
  return tab==='act'?'<tr><td>'+esc(l.nomor||loanNo(l))+'</td><td>'+who+'</td><td>'+lt+'</td><td>'+dfmt(l.effective_date)+'</td><td class="r num">'+rp(l.total)+'</td><td class="r num">'+rp(loanInst(l))+'</td><td class="r">'+a.n+' / '+(l.tenor||1)+'</td><td class="r num"><b>'+rp(a.out)+'</b></td><td>'+B('Eliminate','lne37',{sm:1,d:1,i:'x',id:l.id})+'</td></tr>'
   :'<tr><td>'+esc(l.nomor||loanNo(l))+'</td><td>'+who+'</td><td>'+lt+'</td><td>'+dfmt(l.eliminated)+'</td><td>'+esc(l.elim_type||'Write-off')+'</td><td class="r num">'+rp(l.elim_out||0)+'</td><td class="small">'+esc(l.elim_reason||'')+'</td><td class="small mut">'+esc(l.elim_by||'')+'</td><td>'+(canBtn(LNE,'Unpost')?B('Unpost','lneun37',{sm:1,i:'undo',id:l.id}):'')+'</td></tr>'}).join('');
 return ph('Loan Elimination','Stop a loan before its last installment (resign, paid off, write-off). The remaining installments are no longer deducted from payroll.')+
  '<div class="seg" style="margin-bottom:14px"><button class="'+(tab==='act'?'on':'')+'" data-act="lnetab" data-id="act">Active loans ('+act.length+')</button><button class="'+(tab==='done'?'on':'')+'" data-act="lnetab" data-id="done">Eliminated ('+done.length+')</button></div>'+
  '<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q||'')+'" placeholder="Search employee…" aria-label="Search employee"></label><span class="mut small">Outstanding after the '+esc(pfmt(prevP(PERIOD)))+' installment</span></div>'+
  '<div class="tw"><table><thead><tr>'+head+'</tr></thead><tbody>'+(body||'<tr><td colspan="9" class="empty">'+(tab==='act'?'No active loan. Loans are entered in Loan Administration › Loan Application (Add or Upload) and posted.':'No eliminated loan.')+'</td></tr>')+'</tbody></table></div>'+pg.html+'</section>'};
ACT.lnetab=id=>{const P=pst(LNE);P.lt=id;P.pg=1;render()};
ACT.lne37=id=>{const l=rowOf('/employee_loan',id);if(!l)return;const out=lnOut37(l);
 openModal({k:'pmf',t:'Eliminate loan '+(l.nomor||loanNo(l)),sub:esc(l.nama)+' · outstanding '+rp(out)+'. Remaining installments stop after the elimination date.',fs:'Elimination Date*#d:date|Settlement of the outstanding*#typ:sel=Deduct from salary (one time),Paid in cash,Write-off|Reason*#ket:area',vals:{d:PERIOD+'-01',typ:'Deduct from salary (one time)'},act:'lne37',ctx:{id,out},ok:'Eliminate',d:1,i:'x'})};
PMOK.lne37_v=o=>{const E={};if(!o.d)E.d='Required';if(!o.ket)E.ket='Required';return E};
PMOK.lne37=(o,M)=>{const l=rowOf('/employee_loan',M.ctx.id);if(!l)return;const out=M.ctx.out,ep=o.d.slice(0,7);l.tenor_orig=l.tenor_orig||l.tenor;
 l.eliminated=o.d;l.elim_type=o.typ;l.elim_reason=o.ket;l.elim_out=out;l.elim_by=meName();l.elim_at=nowS();l.tenor=Math.max(0,pmMonths(String(l.effective_date).slice(0,7)+'-01',ep+'-01'));
 if(/salary/.test(o.typ)&&out>0){const A=DB['/ScreenSalaryAdjustment']||(DB['/ScreenSalaryAdjustment']=[]),id=A.reduce((a,x)=>Math.max(a,+x.id||0),0)+1,code=(refFind('/komponen_gaji','D01')?'D01':'D99');
  A.push({id,nik:l.nik,nama:l.nama,periode:ep+'-01',kode_komponen_gaji:code,nama_komponen_gaji:nmOf('/komponen_gaji',code),upah:out,deskripsi:'Loan elimination '+(l.nomor||loanNo(l)),status:'Posted',posted_at:nowS(),posted_by:meName(),created_at:nowS(),created_by:meName(),elim_loan:l.id});l.elim_adj=id}
 audit({action:'Update',route:LNE,record:'Loan '+(l.nomor||loanNo(l))+' '+l.nama,detail:'Eliminated '+o.d+' · '+o.typ+' · outstanding '+out});S.modal=null;save();render();toast('Loan eliminated'+(/salary/.test(o.typ)&&out>0?'; '+rp(out)+' is deducted in the '+pfmt(ep)+' payroll.':'.'))};
ACT.lneun37=id=>{const l=rowOf('/employee_loan',id);if(!l||!l.eliminated)return;if(!canBtn(LNE,'Unpost')){toast('Your user group may not unpost here.','err');return}
 const ep=String(l.eliminated).slice(0,7);if(payrollPostedFor37(l.nik,ep).length){toast('Payroll '+pfmt(ep)+' is already posted for '+l.nama+' — unpost it first.','err');return}
 if(l.elim_adj)DB['/ScreenSalaryAdjustment']=(DB['/ScreenSalaryAdjustment']||[]).filter(x=>x.id!==l.elim_adj);l.tenor=l.tenor_orig||l.tenor;['eliminated','elim_type','elim_reason','elim_out','elim_by','elim_at','elim_adj','tenor_orig'].forEach(k=>delete l[k]);
 audit({action:'Unposting',route:LNE,record:'Loan '+(l.nomor||loanNo(l))+' '+l.nama,detail:'Elimination unposted'});save();render();toast('Elimination unposted; the loan is active again.')};

/* ---------- 4c. THR Setup: THR types, religions, cut-off date ---------- */
const THS='/thr_setup';
L(THS,{ti:'THR Setup',su:'Types of THR (e.g. THR Idul Fitri, THR Natal): who gets it (religion), cut-off date for the length of service, base and proration. Used by THR & Bonus › Generate.',add:'Add THR Type',q:'Search THR...',st:1,
 c:'Code#kode|THR Name#nama|Religion#agama_txt|Payment Month#bulan_bayar|Cut-off Date#cutoff|Min. Service (months)#min_mos|Proration#prorata|Base#basis|Multiplier#kali|Salary Item#kode_komponen_gaji|Additional Item#add_txt|Created|Updated',
 f:'Code*#kode|THR Name*#nama|Religions (codes, comma; blank = all)#agama|Payment Month (yyyy-mm)*#bulan_bayar|Cut-off Date*#cutoff:date|Minimum Service (months)*#min_mos:num|Proration (service < 12 months)*#prorata:sel=Months worked / 12,Days worked / 365,No proration|Base*#basis:sel=Basic salary,Basic salary + fixed allowances|Multiplier (× base)*#kali:num|Salary Item*#kode_komponen_gaji:ref=/komponen_gaji|Additional Item (e.g. T04 Bantuan THR)#add_code:ref=/komponen_gaji|Additional Item Base#add_basis:sel=Tunjangan Prestasi,Basic salary,Basic salary + fixed allowances|Additional Item Multiplier (×)#add_kali:num|Employees who resigned before the cut-off#resign_rule:sel=Not paid,Paid if within 30 days before the holiday|Excluded Employment Types (codes, comma)#excl_type|Foreign workers (TKA)#tka_rule:sel=Not paid,Paid',seed:[]});
LIVE.add(THS);navAdd30('pay-set',I('THR Setup',THS,'PS','Salary'));
(function(){const c=CFG[THS];const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);r.agama_txt=String(r.agama||'').split(',').map(s=>s.trim()).filter(Boolean).map(k=>nmOf('/agama',k)||k).join(', ')||'All';
 r.add_txt=r.add_code?r.add_code+' = '+(r.add_basis||'Tunjangan Prestasi')+' × '+(+r.add_kali||1)+' × factor':''}})();
/* example as paid in 2026 (Salary History, sheet THR): one THR for all religions in March, cut-off 21-03-2026,
 * factor = days worked ÷ 365 (max 1); T01 = basic salary × factor, T04 Bantuan THR = Tunjangan Prestasi × factor */
function thsSeed(){const R=DB[THS]||(DB[THS]=[]);const old=(R.length===2&&R.every(r=>r.created_by==='System'&&['THR-IF','THR-NTL'].includes(r.kode)&&!r.updated_at))||(R.length===1&&R[0].created_by==='System'&&!R[0].updated_at&&R[0].excl_type===undefined);if(R.length&&!old)return;
 const comp=refFind('/komponen_gaji','T01')?'T01':'',add=refFind('/komponen_gaji','T04')?'T04':'',tr=refRows('/tipe_karyawan').filter(t=>/trainee/i.test(t.nama||'')).map(t=>t.kode).join(',');
 /* 2026: trainees and foreign workers (TKA) got no THR; leavers within 30 days before Lebaran did */
 DB[THS]=[{id:1,kode:'THR',nama:'THR',agama:'',bulan_bayar:'2026-03',cutoff:'2026-03-21',min_mos:1,prorata:'Days worked / 365',basis:'Basic salary',kali:1,kode_komponen_gaji:comp,add_code:add,add_basis:'Tunjangan Prestasi',add_kali:1,resign_rule:'Paid if within 30 days before the holiday',excl_type:tr,tka_rule:'Not paid',aktif:'Active',created_at:nowS(),created_by:'System'}];DB[THS].forEach(r=>CFG[THS].calc(r))}
const tka37=e=>e.tenaga_asing==='Yes'||(!!e.kode_negara&&!/^(ID|IDN|WNI)$/i.test(e.kode_negara));
const typeOk37=(e,t)=>{const L_=String(t.excl_type||'').split(',').map(s=>s.trim()).filter(Boolean);return !L_.length||!(L_.includes(e.kode_tipe_karyawan)||L_.some(k=>nmOf('/tipe_karyawan',k)===e.tipe_karyawan))};
const thrAddBase37=(e,basis,p)=>basis==='Tunjangan Prestasi'?(schedAmt(e.nik,prPol().tp,p)||0):thrBase37(e,basis);
const thrBase37=(e,basis)=>{if(basis!=='Basic salary + fixed allowances')return +e.upah||0;try{return curPack37(e).reduce((a,c)=>a+c[2],0)}catch(x){return +e.upah||0}};
const relOk37=(e,t)=>{const L_=String(t.agama||'').split(',').map(s=>s.trim()).filter(Boolean);if(!L_.length)return true;const k=e.kode_agama||((refRows('/agama').find(a=>a.nama===e.agama)||{}).kode);return L_.includes(k)};
function genThr37(p,t,cos){const cut=t.cutoff,min=+t.min_mos||0,mult=+t.kali||1;
 const L_=EMP().filter(e=>cos.includes(e.kode_perusahaan)&&e.tanggal_bergabung&&e.tanggal_bergabung<=cut&&relOk37(e,t)&&typeOk37(e,t)&&(t.tka_rule==='Paid'||!tka37(e))&&(!e.tanggal_resign||e.tanggal_resign>=cut||(t.resign_rule!=='Not paid'&&dDiff(e.tanggal_resign,cut)<=30))).map(e=>{
  const end=e.tanggal_resign&&e.tanggal_resign<cut?e.tanggal_resign:cut,mos=Math.max(0,monthsBetween(e.tanggal_bergabung,end)),days=dDiff(e.tanggal_bergabung,end)+1;if(mos<min)return null;
  const base=thrBase37(e,t.basis),f=mos>=12||t.prorata==='No proration'?1:t.prorata==='Days worked / 365'?Math.min(1,days/365):mos/12,amt=Math.round(base*f*mult);
  const addBase=t.add_code?thrAddBase37(e,t.add_basis||'Tunjangan Prestasi',p):0,addAmt=t.add_code?Math.round(addBase*f*(+t.add_kali||1)):0,tot=amt+addAmt,ptkp=ptkpOf(e.nik),cat=terCat(ptkp),rate=terRate(cat,base+tot);
  const parts=[[t.kode_komponen_gaji||'T01',amt]].concat(addAmt?[[t.add_code,addAmt]]:[]);
  return {nik:e.nik,nama:e.nama,nama_grup_tunjangan:t.nama,thr_name:t.nama,thr_kode:t.kode,kode_komponen_gaji:t.kode_komponen_gaji,tanggal_posting:'',tanggal_periode:perEnd(p),tanggal_bergabung:e.tanggal_bergabung,tanggal_resign:e.tanggal_resign,kode_perusahaan:e.kode_perusahaan,nama_perusahaan:e.nama_perusahaan,nama_lokasi_payroll:e.lokasi_payroll,nama_posisi:e.posisi,nama_department:e.department,nama_lokasi_fisik:e.lokasi_fisik,kode_tingkat_jabatan:e.kode_tingkat_jabatan,kode_tipe_karyawan:e.kode_tipe_karyawan,agama:e.agama,upah:tot,parts,is_posted:'No',mos,days,base,add_base:addBase,factor:f,cat,rate,pph:Math.round(tot*rate/100)}}).filter(x=>x&&x.upah>0);
 let run=(DB.thr||[]).find(r=>r.period===p);if(run&&run.rows.some(x=>x.is_posted==='Yes'&&x.thr_kode===t.kode))return {err:'THR '+t.nama+' of '+pfmt(p)+' is already posted — unpost it first.'};
 if(!run){run={period:p,status:'Processed',rows:[]};DB.thr=(DB.thr||[]).concat([run])}run.rows=run.rows.filter(x=>x.thr_kode!==t.kode&&x.nama_grup_tunjangan!==t.nama).concat(L_);if(run.status==='Posted'||run.status==='Paid')run.status='Processed';return run}
ACT.tgen=()=>{const p=pst('/bonus_thr').per,T=actv(THS),def=T.find(t=>t.bulan_bayar===p)||T[0];
 S.modal={k:'info',t:'Generate THR '+pfmt(p),w:620,b:(T.length?'<label class="lbl" for="thrtype">THR type<select id="thrtype">'+T.map(t=>'<option value="'+esc(t.kode)+'"'+(def===t?' selected':'')+'>'+esc(t.nama)+' · cut-off '+esc(dfmt(t.cutoff))+' · '+esc(t.agama_txt||'All')+'</option>').join('')+'</select></label>':'<p class="err">No THR type yet. Add one in Payroll › Setup › THR Setup.</p>')+
  '<div class="lbl" style="margin-top:12px"><span>Companies</span><div class="cks">'+coRows().filter(c=>c[2]>0).map(c=>'<label><input type="checkbox" data-co37="'+esc(c[0])+'" checked>'+esc(c[0]+' · '+c[1])+' ('+c[2]+')</label>').join('')+'</div></div>'+
  '<p class="mut small" style="margin:10px 0 0">Employees of the selected religions who joined on or before the cut-off date, with the minimum service. Service under 12 months is prorated as set in THR Setup.</p>'+
  '<div class="row" style="justify-content:flex-end;margin-top:14px;gap:8px">'+B('Cancel','mclose')+(T.length?B('Generate','tgen37ok',{p:1,i:'play'}):'')+'</div>'};render()};
ACT.tgen37ok=()=>{const p=pst('/bonus_thr').per,t=refFind(THS,($('#thrtype')||{}).value),cos=[...document.querySelectorAll('[data-co37]:checked')].map(x=>x.dataset.co37);S.modal=null;
 if(!t||!cos.length){toast('Choose a THR type and at least one company.','err');return render()}const r=genThr37(p,t,cos);if(r.err){toast(r.err,'err');return render()}
 audit({action:'Create',route:'/bonus_thr',record:t.nama+' '+p,detail:r.rows.filter(x=>x.thr_kode===t.kode).length+' employee(s)'});save();render();toast(t.nama+' generated for '+r.rows.filter(x=>x.thr_kode===t.kode).length+' employee(s).')};

/* THR Analysis: T01 / T04 from the parts of each row (processed or imported) */
const _thrRows37m=thrRows;thrRows=function(P){const o=_thrRows37m.apply(this,arguments);(o.R||[]).forEach(z=>{if(z.x.thr_name||z.x.nama_grup_tunjangan)z.name=z.x.thr_name||z.x.nama_grup_tunjangan;const pa=z.x.parts;if(!Array.isArray(pa)||!pa.length)return;
 const v=k=>pa.filter(a=>a[0]===k).reduce((s,a)=>s+(+a[1]||0),0),t04=v('T04'),gu=+z.x.gu||+z.x.tunj_pph||0;z.gu=gu;z.bantu=t04;z.thr=pa.reduce((s,a)=>s+(+a[1]||0),0)-t04;z.inc=z.gu+z.thr+z.bantu;z.thp=z.inc-z.pph});return o};

/* ---------- 5. Upload: the monthly upload templates (notes on top, snake_case columns) ---------- */
const UPAL37={tanggal_periode:'periode',kode_tingkat_peringatan:'kode_peringatan',tanggal_diserahkan:'handover_date',kode_tipe_pinjaman:'loan_type',harga:'total',proporsional_payroll:'proporsional_payroll',proposional_payroll:'proporsional_payroll',nomor_akun:'no_rekening',atas_nama:'nama_rekening',kode_bank:'kode_bank',tipe_akun:'tipe_akun'};
const UPAL37R={'/employee_loan':{tanggal_efektif:'effective_date'}};
function upAdapt37(route,rows){const c=CFG[route];if(!c||!rows||!rows.length)return rows;const F=upCols(c),head=F.map(upHead);if(String((rows[0]||[])[0]||'')===head[0])return rows;
 const keys=new Set(F.map(f=>f.k)),alias=Object.assign({},UPAL37,UPAL37R[route]||{}),tgt=h=>{h=String(h||'').trim().toLowerCase();return keys.has(h)&&!(UPAL37R[route]||{})[h]?h:alias[h]&&keys.has(alias[h])?alias[h]:null};
 const hi=rows.slice(0,12).findIndex(r=>r&&r.some(v=>String(v||'').trim().toLowerCase()==='nik')&&r.filter(v=>tgt(v)).length>=2);if(hi<0)return rows;
 const H=rows[hi].map(tgt),col=k=>H.indexOf(k),iso=v=>{const s=String(v==null?'':v).trim();const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'-'+m[2]+'-'+m[1]:v};
 const out=rows.slice(hi+1).filter(r=>r&&r.some(v=>v!==''&&v!=null)).map(r=>{const o={},rn=r.rn;H.forEach((k,j)=>{if(k)o[k]=r[j]});
  if(route==='/employee_loan'&&o.total&&o.tenor&&!o.amount_per_month)o.amount_per_month=Math.round(+o.total/+o.tenor);
  if(route==='/employee_termination'){if(!o.tanggal_pengajuan)o.tanggal_pengajuan=o.tanggal_efektif;if(!o.tanggal_kerja_terakhir)o.tanggal_kerja_terakhir=o.tanggal_efektif}
  return Object.assign(F.map(f=>{let v=o[f.k];if(v==null)return '';if(f.type==='date')return iso(v);if(f.type==='bool'||/^(yes|no)$/i.test(String(v)))return /^y/i.test(String(v))?'Yes':/^n/i.test(String(v))?'No':v;if(f.type==='emp')return String(v);return v}),{rn})});
 return Object.assign([Object.assign(head.slice(),{rn:rows[hi].rn})].concat(out),{cols:F.map(f=>H.indexOf(f.k))})}
const _upCheck37m=upCheck;upCheck=function(route,rows){return _upCheck37m.call(this,route,upAdapt37(route,rows))};

/* ---------- 6. Payroll Process Guide ---------- */
const PGD='/payroll_guide';L(PGD,{t:'pguide',ti:'Payroll Process Guide',c:'',f:''});LIVE.add(PGD);
(function(){const p=IDX['/payroll_process'];if(!p)return;const grp=p[p.length-2],n=I('Payroll Process Guide',PGD,'PS');if(grp&&grp.k&&!grp.k.some(x=>x.r===PGD)){grp.k.unshift(n);n.top=p[0];IDX[PGD]=p.slice(0,-1).concat([n]);IDX_R[PGD]=n;LEAVES.push(n)}})();
const gl=(l,r)=>'<button class="lnk" data-act="nav" data-id="'+r+'">'+esc(l)+'</button>';
V.pguide=()=>{const st=(n,t,body)=>'<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap"><span class="ps-n" style="background:var(--ps);color:var(--pri)">'+n+'</span><div style="min-width:0"><b style="font-size:15px">'+t+'</b><div style="margin-top:6px" class="small">'+body+'</div></div></div></section>';
 const ul=a=>'<ul style="margin:4px 0 0;padding-left:18px">'+a.map(x=>'<li style="margin:3px 0">'+x+'</li>').join('')+'</ul>';
 return ph('Payroll Process Guide','Langkah proses gaji bulanan, singkat. Klik nama menu untuk membukanya.',B('Print','pgprint',{i:'dl'}))+
  st('A','Sebelum proses payroll — pastikan semua data bulan ini sudah diposting',ul([
   gl('New Employee','/new_employee')+' (Upload: Import Excel · Template) — termasuk Salary Template & salary item individual.',
   gl('Personnel Change (PCN)','/employee_movement')+' — promosi, mutasi, demosi (Upload / Template).',
   gl('Regular Termination','/employee_termination')+' — karyawan keluar bulan ini (Upload / Template).',
   gl('Violation','/trn_pelanggaran')+' — SP yang memotong TP (Upload / Template).',
   gl('Loan Application','/employee_loan')+' — pinjaman baru (Upload / Template); '+gl('Loan Elimination','/loan_elimination')+' — pinjaman yang dihentikan.',
   gl('Individual Salary Changes','/trn_personal_salary')+' — perubahan gaji / SK gaji.',
   gl('Salary by Schedule','/salary_by_schedule')+' — komponen berkala per karyawan (uploadable).',
   gl('Other Income & Deduction','/ScreenSalaryAdjustment')+' — <b>komponen uploadable bulan ini</b> (lembur, potongan, insentif …): Template → isi → Upload → Approve → Post.',
   gl('Performance Allowance Rate','/tp_rate_annual')+' sudah di-Post untuk tahun ini; pengecualian di '+gl('Performance Allowance Rate (Exceptions)','/tp_ik_rate')+'.',
   'Semua file upload bulanan (format template HRIS: nik, tanggal_efektif …) bisa langsung diupload di menu masing-masing.']))+
  st('1','Generate — daftar karyawan yang diproses',ul(['Buka '+gl('Monthly Salary','/payroll_process')+', pilih periode, klik <b>Generate</b>, pilih company.','Cek jumlah karyawan di daftar (karyawan baru, resign, mutasi).']))+
  st('2','Posting — proses gaji',ul(['Di tab Editor: <b>Post all</b>, atau pilih karyawan lalu <b>Post selected</b>. Posting menghitung ulang gaji karyawan tersebut.']))+
  st('3','Cek hasil',ul(['Klik <b>Salary Analysis</b> (atau '+gl('Salary Analysis','/salary_analysis')+') dan <b>Compare with last month</b> untuk laporan perbandingan dengan bulan lalu (Excel).','Lihat juga slip gaji (ikon mata) per karyawan.']))+
  st('4','Koreksi bila ada yang salah',ul(['Pilih karyawan → <b>Unpost selected</b> (atau <b>Unpost all</b>), perbaiki datanya, lalu Post lagi.','New Hire / PCN / Terminasi yang salah: buka record yang Posted → <b>Unpost</b> (hanya user group yang diberi hak Unpost).']))+
  st('5','Transfer → Payment → File bank',ul(['Langkah 3 <b>Prepare Transfer</b>, lalu langkah 4 <b>Confirm Payment</b>.','Setelah Payment: <b>Bank File (CSV)</b> untuk diupload ke bank (rekening dari '+gl('Employee Bank Account','/employee_bank_account')+').','Salah setelah transfer/payment: Cancel Payment → Cancel Transfer → Unpost.']))+
  st('6','THR',ul(['Atur jenis THR di '+gl('THR Setup','/thr_setup')+' (agama, tanggal cut-off, proporsi).','Proses di '+gl('THR & Bonus','/bonus_thr')+': Generate (pilih jenis THR) → Posting → Transfer → Payment.']))};
ACT.pgprint=()=>{try{window.print()}catch(e){toast('Printing is not available here.','err')}};

/* ---------- seeds ---------- */
const _load37m=load;load=function(){const r=_load37m.apply(this,arguments);try{if(r){if(!DB.__s37m){ebaSeed();DB.__s37m=1}thsSeed();(DB.thr||[]).forEach(r=>r.rows.forEach(x=>{if(!x.thr_name&&x.nama_grup_tunjangan)x.thr_name=x.nama_grup_tunjangan}));save()}}catch(e){console.error(e)}return r};
if(typeof uatPkgApply==='function'){const _ua37m=uatPkgApply;uatPkgApply=function(){const r=_ua37m.apply(this,arguments);try{DB[EBA]=[];DB[THS]=[];ebaSeed();thsSeed();DB.__s37m=1;save()}catch(e){console.error(e)}return r}}

/* ---------- Payroll Closing Checklist and Compare with Old Payroll (the user, 03-12-2026) ----------
 * The checklist reads what is still open before a payroll month is posted, each with a button to the screen that fixes it.
 * The comparison reads an Excel file of the old payroll in the browser (the file never goes to the server) and compares it
 * with the lines of the slips of HRIS, also before Post. */
const XCL='/payroll_closing',XCB='/payroll_compare';
L(XCL,{t:'xcl',ti:'Payroll Closing Checklist',c:'',f:''});L(XCB,{t:'xcb',ti:'Compare with Manual or Previous Payroll',c:'',f:''});
navAdd30('pay-run',N('Payroll Closing Checklist',XCL));navAdd30('pay-run',N('Compare with Manual or Previous Payroll',XCB));
/* the checklist comes before Monthly Salary (the user, 05-12-2026) */
{const g=IDX['g:pay-run'];if(g){const k=g[g.length-1].k,i=k.findIndex(x=>x.r===XCL),j=k.findIndex(x=>x.r==='/payroll_process');if(j>=0&&i>j)k.splice(j,0,k.splice(i,1)[0])}}
const xMonthEnd=p=>{const [y,m]=p.split('-').map(Number);return p+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0')};
const xTry=async f=>{try{return {ok:1,v:await f()}}catch(e){return {ok:0,err:e.status===403?'You have no access to this list.':e.message}}};
/* transactions that change the payroll; 'period' = filtered by the payroll month, else by the date up to the end of the month */
const XCLT=[['/employee_movement','date'],['/employee_termination','date'],['/trn_pelanggaran','date'],['/trn_personal_salary','date'],['/salary_by_schedule','date'],['/ScreenSalaryAdjustment','period'],['/employee_loan','date']];

async function xclLoad(p,light){const per=p.per,end=xMonthEnd(per),d={};
 const runs=await xTry(()=>sapi('GET','payroll/runs?type=Salary'));d.runs=runs;
 d.run=runs.ok?(runs.v||[]).find(r=>r.period===per)||null:null;
 const jobs=[
  xTry(()=>sapi('GET','payroll/candidates?period='+per)).then(x=>d.cand=x),
  xTry(()=>sapi('GET','new-employees?counts=1&limit=1')).then(x=>d.ne=x),
  xTry(()=>sapi('GET','data-changes')).then(x=>d.pdc=x),
  xTry(()=>sapi('GET','payroll/final/cases')).then(x=>d.fin=x),
  xTry(()=>sapi('GET','medical/claims-payroll')).then(x=>d.med=x),
  xTry(()=>sapi('GET','payroll/rule-check?period='+per)).then(x=>d.rc=x),
  Promise.all(XCLT.map(([t,k])=>xTry(()=>sapi('GET','transactions?type='+encodeURIComponent(t)+'&counts=1&limit=1&'+(k==='period'?'period='+per:'date_to='+end))).then(x=>[t,x]))).then(x=>d.trx=x)];
 /* the counts and the results with a net of zero or less, from the server: not every result of the month (the user: per page, 09-12-2026) */
 if(d.run&&!light)jobs.push(sapi('GET','payroll/runs/'+d.run.id+'/results?summary=1').then(v=>d.res={ok:1,v},e=>d.res={ok:0,err:e.message}));
 await Promise.all(jobs);p.d=d}

function xclChecks(per,d){const C=[],add=(s,t,txt,go,btn)=>C.push({s,t,txt,go,btn}),lab=r=>(IDX_R[r]||{}).l||r,few=(L,f)=>L.slice(0,5).map(f).join(', ')+(L.length>5?' and '+(L.length-5)+' more':'');
 // 1. transactions
 const open=[];let deny=0;(d.trx||[]).forEach(([t,x])=>{if(!x.ok){deny++;return}const c=x.v.counts||{},n=(+c.Open||0)+(+c.Approved||0);if(n)open.push([t,+c.Open||0,+c.Approved||0])});
 add(open.length?'warn':deny===XCLT.length?'na':'ok','Transactions of the month are posted',open.length?open.map(([t,o,a])=>lab(t)+': '+(o?o+' Open':'')+(o&&a?', ':'')+(a?a+' Approved':'')).join(' · ')+'. Post or cancel them, then generate again.':'No Open or Approved record on or before '+dfmt(xMonthEnd(per))+'.'+(deny?' ('+deny+' list(s) without access)':''),open[0]&&open[0][0],'Open');
 // 2. new employees
 if(d.ne&&d.ne.ok){const c=d.ne.v.counts||{},n=(+c.Open||0)+(+c.Approved||0);add(n?'warn':'ok','New employees are posted',n?n+' new employee record(s) are not posted yet. A new employee is paid only after Post.':'No new employee is waiting.','/new_employee','Open')}
 else add('na','New employees are posted',d.ne?d.ne.err:'');
 // 3. personal data changes
 if(d.pdc&&d.pdc.ok){const L=(d.pdc.v||[]).filter(x=>x.status==='Open'||x.status==='Approved');add(L.length?'warn':'ok','Personal data changes are posted',L.length?L.length+' request(s) are waiting: '+few(L,x=>x.employee_no)+'. Start date and marital status change the payroll.':'No request is waiting.',XPDR,'Open')}
 else add('na','Personal data changes are posted',d.pdc?d.pdc.err:'');
 // 3b. ESS medical claims: the payroll pays only the claims posted in the Medical module (the user, 05-12-2026)
 if(d.med&&d.med.ok){const L=(d.med.v||[]).filter(x=>x.status==='Open'&&(!x.period||x.period<=per));add(L.length?'warn':'ok','ESS medical claims are posted',L.length?L.length+' claim(s) are not posted in Medical › ESS Medical Claims: '+few(L,x=>x.employee_no)+'. Only posted claims are paid.':'No claim is waiting.','/ess_medical_claims','Open')}
 else add('na','ESS medical claims are posted',d.med?d.med.err:'');
 // 4. generated
 const R=d.res&&d.res.ok?d.res.v:{total:0,posted:0,nonpositive:[]};
 add(d.run?'ok':'warn','Payroll of the month is generated',d.run?'Run '+(d.run.code||per)+' · '+(d.run.employees||R.total)+' employee(s) · status '+d.run.status+'.':'Payroll '+per+' is not generated yet.','/payroll_process',d.run?'Open':'Generate');
 // 5. everyone generated
 if(d.cand&&d.cand.ok){const L=d.cand.v||[];add(L.length?'warn':'ok','Every employee of the month is in the payroll',L.length?L.length+' employee(s) can be paid but are not generated: '+few(L,x=>x.employee_no+' '+x.full_name)+'.':'Nobody is missing.','/payroll_process','Open')}
 else add('na','Every employee of the month is in the payroll',d.cand?d.cand.err:'');
 // 6. take-home pay
 if(d.run){const L=R.nonpositive||[];add(L.length?'warn':'ok','Take-home pay is above zero',L.length?L.length+' employee(s) have a take-home pay of zero or less: '+few(L,x=>x.employee_no+' '+rp(+x.net||0))+'.':R.total+' result(s) checked.','/payroll_process','Open')}
 // 7. special cases
 if(d.rc&&d.rc.ok){const L=d.rc.v.rows||[],pr=L.filter(x=>+x.share<1).length,nx=L.filter(x=>x.deferred).length,sp=L.filter(x=>+x.warning>0).length,cr=L.filter(x=>+x.carry>0).length;
  add('info','Special cases are reviewed',pr+' prorated · '+cr+' carried from last month · '+nx+' paid next month · '+sp+' with a warning-letter deduction. Check them before Post.',XRC,'Review')}
 // 8. comparison
 add('info','Compared with the manual or previous payroll','Optional: compare the slips with the Excel file of the manual or previous payroll, also before Post.',XCB,'Compare');
 // 9. posted
 if(d.run){const n=R.total,p=R.posted;add(n&&p===n?'ok':'warn','Payroll is posted',n&&p===n?'All '+n+' result(s) are posted.':p+' of '+n+' result(s) are posted.','/payroll_process','Open')}
 // 10. PPh 21 final of leavers
 if(d.fin&&d.fin.ok){const L=(d.fin.v||[]).filter(x=>(x.period||'')<=per);add(L.length?'warn':'ok','PPh 21 final of the leavers is done',L.length?L.length+' leaver(s) still need the PPh 21 final: '+few(L,x=>x.employee_no)+'. Do it after the salary of the month is posted.':'No leaver is waiting.','/pph_correction','Open')}
 else add('na','PPh 21 final of the leavers is done',d.fin?d.fin.err:'');
 return C}

SRVX[XCL]=r=>{const P=xp(r);P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));
 if(!xLoad(r,xclLoad))return xWait(r,'Payroll Closing Checklist');
 const C=xclChecks(P.per,P.d||{}),warn=C.filter(c=>c.s==='warn').length,ICO={ok:['check','ok','Done'],warn:['alert','warn','To do'],info:['info','mut','Check'],na:['lock','mut','No access']};
 return ph('Payroll Closing Checklist','What is still open before the payroll of a month is posted. Work from top to bottom; generate again after a change.')+
  '<div class="card tbar" style="margin-bottom:16px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xclper" value="'+esc(P.per)+'"></label>'+
  '<span class="small '+(warn?'warn':'ok')+'" style="font-weight:600">'+(warn?warn+' item(s) to do':'Nothing to do')+'</span>'+B('Check again','xagain',{sm:1,id:r})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['#'],['Status'],['Check'],['Result'],['']],C.map((c,i)=>{const k=ICO[c.s];return '<tr><td class="mut">'+(i+1)+'</td><td class="nowrap '+k[1]+'">'+ic(k[0],15)+' '+k[2]+'</td><td style="font-weight:600">'+esc(c.t)+'</td><td class="small">'+esc(c.txt||'')+'</td><td class="r">'+(c.go&&IDX_R[c.go]?B(c.btn||'Open','xclgo',{sm:1,id:c.go}):'')+'</td></tr>'}),'')+'</section>'};
CHG.xclper=el=>{const P=xp(XCL);if(!/^\d{4}-\d\d$/.test(el.value))return;P.per=el.value;P.st='';render()};
ACT.xclgo=id=>go(id);

/* ---------- Compare with Old Payroll ---------- */
const XCBK='hris.compare.map';
const xcbNum=v=>{if(v&&typeof v==='object')return +v.num||0;let s=String(v==null?'':v).trim();if(!s)return 0;if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');const n=+s.replace(/[^\d.\-]/g,'');return isFinite(n)?n:0};
const xcbTxt=v=>v&&typeof v==='object'?String(v.num):String(v==null?'':v).trim();
const xcbMapGet=()=>{try{return JSON.parse(localStorage.getItem(XCBK)||'{}')||{}}catch(e){return {}}};
const xcbMapSet=m=>{try{localStorage.setItem(XCBK,JSON.stringify(m))}catch(e){}};
/* the head row and the columns of a sheet: an ID column, a name column, item columns "I01 - name", the totals and the take-home pay */
function xcbSheet(rows){for(let i=0;i<Math.min(15,rows.length);i++){const H=(rows[i]||[]).map(xcbTxt),id=H.findIndex(h=>/^(employee\s*id|nik|emp(loyee)?\s*no\.?|id karyawan)$/i.test(h));if(id<0)continue;
  const name=H.findIndex(h=>/^(employee\s*name|name|nama)/i.test(h)),co=H.findIndex(h=>/^company\s*name$/i.test(h)),loc=H.findIndex(h=>/^(payroll\s*)?location\s*name$/i.test(h));let items=xcbItems(H);
  if(xcbOk(items))return {head:i,id,name,co,loc,items};
  /* the Salary Analysis of the old HRIS has two head rows: Employee ID, THP and the groups (Income THP, ...) in the first, the items (I01 - Basic Salary, ...) and "Total" of each group in the second */
  const H2=(rows[i+1]||[]).map(xcbTxt),n=Math.max(H.length,H2.length),M=[];let g='';
  for(let c=0;c<n;c++){if(H[c])g=H[c];M.push(/^[A-Z]\d+\s*-/.test(H2[c]||'')?H2[c]:/^total$/i.test(H2[c]||'')&&g?'Total '+g:(H[c]||''))}
  items=xcbItems(M);if(xcbOk(items))return {head:i+1,id,name,co,loc,items}}return null}
/* a head row of items: at least one item column "I01 - name" and one more column to compare */
const xcbOk=items=>items.length>=2&&items.some(x=>/^[A-Z]\d+$/.test(x.code));
/* the totals of a slip: the file's "Total" column of a group and the same sum of the lines of the HRIS slip */
const XCBTOT=[['Total Income THP',/^total\s+income\s*thp$/i],['Total Deduction THP',/^total\s+deduction\s*thp$/i],['Total Income Non THP',/^total\s+income\s*non\s*-?\s*thp$/i],['Total Income',/^total\s+income$/i]];
/* the item columns of a head row: "I01 - name" (not the "... Current" columns), the totals and the take-home pay */
function xcbItems(H){const items=[];H.forEach((h,c)=>{const m=h.match(/^([A-Z]\d+)\s*-\s*(.*)$/),t=XCBTOT.find(x=>x[1].test(h));if(m&&!/current$/i.test(h))items.push({c,code:m[1],name:m[2].trim()});else if(t)items.push({c,code:t[0],name:t[0]});else if(/^(thp|take\s*home\s*pay)$/i.test(h))items.push({c,code:'THP',name:'Take-home pay'})});return items}
/* the slips of HRIS of the month, of every Salary run of the month (also the results that are not posted yet) */
async function xcbHris(p){const o=await sapi('GET','reports/payroll?menu=/salary_analysis&from='+p.per+'&to='+p.per+'&compare=1'),M={},NM={};(DB['/komponen_gaji']||[]).forEach(k=>{if(k.kode&&k.nama)NM[String(k.nama).trim().toLowerCase()]=k.kode});
 (o.payruns||[]).forEach(run=>(run.rows||[]).forEach(x=>{const id=String(x.nik),e=M[id]||(M[id]={name:x.nama||'',st:x.status||'',co:x.nama_perusahaan||x.kode_perusahaan||'',loc:x.nama_lokasi_payroll||x.kode_lokasi_payroll||'',it:{}}),it=e.it,add=(k,v)=>{it[k]=(it[k]||0)+v};
  (x.slip||[]).forEach(([c,k,a])=>{let v=+a||0;if(k==='Deduction'&&/^I/i.test(String(c)))v=-v;add(c,v);
   /* Income = income of the take-home pay, Deduction and Tax = its deductions, Employer = income outside the take-home pay (as the groups of the Salary Analysis) */
   if(k==='Income')add('Total Income THP',+a||0);else if(k==='Deduction'||k==='Tax')add('Total Deduction THP',+a||0);else if(k==='Employer')add('Total Income Non THP',+a||0);if(k==='Income'||k==='Employer')add('Total Income',+a||0)});
  add('THP',+((x.calc||{}).thp||0));((x.calc||{}).comp||[]).forEach(c=>{if(c[2]&&c[0])NM[String(c[0]).trim().toLowerCase()]=c[2]})}));p.h=M;p.nm=NM}
/* the same code; else the same name as an item of HRIS (e.g. I1102 - Biaya Driver 2 = I12); else the short code when only one column has it; else its own code (HRIS has 0) */
function xcbAuto(c,items,nm,cols){if(items.has(c.code)||c.code==='THP'||XCBTOT.some(t=>t[0]===c.code))return c.code;const byName=nm[String(c.name).trim().toLowerCase()];if(byName&&items.has(byName))return byName;
 const p3=c.code.slice(0,3);return items.has(p3)&&cols.filter(x=>x.code.slice(0,3)===p3).length===1?p3:c.code}
/* amounts to the cent, so a sum of the file does not show a difference of 0.0000001 */
const xcbR=v=>Math.round(v*100)/100;
function xcbRun(P){if(!P.h)return null;const map=xcbMapGet(),hris=new Set(),items=new Set(['THP']);Object.values(P.h).forEach(e=>Object.keys(e.it).forEach(k=>{hris.add(k);items.add(k)}));let F=null,cols=[],old={},tos;
 if(P.src==='hris'){/* the previous payroll of HRIS: the slips of another month, item by item with the same codes */
  if(!P.ph)return null;old=P.ph;Object.values(old).forEach(e=>Object.keys(e.it).forEach(k=>items.add(k)));tos=[...items]}
 else{const S=P.sheet&&P.book?P.book[P.sheet]:null;F=S?xcbSheet(S):null;if(!F)return null;
  cols=F.items.map(x=>({...x,to:map[x.code]!==undefined?map[x.code]:xcbAuto(x,hris,P.nm||{},F.items)}));F.items.forEach(x=>items.add(x.code));
  S.slice(F.head+1).forEach(r=>{const id=xcbTxt(r[F.id]);if(!id)return;const o=old[id]||(old[id]={name:F.name>=0?xcbTxt(r[F.name]):'',co:F.co>=0?xcbTxt(r[F.co]):'',loc:F.loc>=0?xcbTxt(r[F.loc]):'',it:{}});cols.forEach(c=>{if(c.to)o.it[c.to]=(o.it[c.to]||0)+xcbNum(r[c.c])})});
  /* every item of the file and every item of HRIS: an item of HRIS that no column of the file has is compared with 0, unless its own column is set to (not compared) */
  const off=new Set(cols.filter(c=>!c.to).map(c=>c.code));tos=[...new Set([...cols.map(c=>c.to).filter(Boolean),...[...hris].filter(k=>!off.has(k))])]}
 const tol=P.tol===''||P.tol==null?1:Math.max(0,+P.tol||0),diff=[],per={},onlyOld=[],onlyNew=[];
 Object.keys(old).forEach(id=>{const h=P.h[id],o=old[id];if(!h){onlyOld.push([id,o.name,o.co,o.loc]);return}tos.forEach(t=>{const a=xcbR(o.it[t]||0),b=xcbR(h.it[t]||0),d=xcbR(b-a);if(d!==0&&Math.abs(d)>=tol){diff.push([id,h.name||o.name,t,a,b,d,h.co||o.co||'',h.loc||o.loc||'']);const q=per[t]||(per[t]={n:0,a:0,b:0});q.n++;q.a+=a;q.b+=b}})});
 Object.keys(P.h).forEach(id=>{if(!old[id])onlyNew.push([id,P.h[id].name,P.h[id].co,P.h[id].loc])});
 return {F,cols,items:[...items].sort(),tos,diff,per,onlyOld,onlyNew,both:Object.keys(old).filter(id=>P.h[id]).length,emp:new Set(diff.map(d=>d[0])).size}}
/* the names of the two sides: the file (old payroll) or HRIS of the previous month */
const xcbPrev=per=>{const [y,m]=per.split('-').map(Number);return m>1?y+'-'+String(m-1).padStart(2,'0'):(y-1)+'-12'};
const xcbLab=P=>P.src==='hris'?{a:'HRIS '+P.prev,b:'HRIS '+P.per,only:'Only in '+P.prev,onlyB:'Only in '+P.per}:{a:'Old payroll',b:'HRIS',only:'Only in the file',onlyB:'Only in HRIS'};

/* the name and the category (method) of a salary item, from the master Salary Item, so a difference shows what to revise */
const xcbIt=k=>refFind('/komponen_gaji',k)||{},xcbItName=k=>xcbIt(k).nama||'',xcbItCat=k=>{const m=xcbIt(k);return (m.metode||'')+(m.sistem?(m.metode?' (':'System (')+m.sistem+')':'')||'-'};
SRVX[XCB]=r=>{const P=xp(r);P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));if(P.tol==null||P.tol==='')P.tol=1;P.src=P.src||'file';P.prev=P.prev||xcbPrev(P.per);const L=xcbLab(P),file=P.src!=='hris';
 if(!xLoad(r,xcbHris))return xWait(r,'Compare with Manual or Previous Payroll');
 const sheets=file&&P.book?Object.keys(P.book):[],X=P.go&&(file?P.book:P.ph)?xcbRun(P):null;
 let h=ph('Compare with Manual or Previous Payroll','Compare the slips of HRIS (also before Post) with an Excel file of the manual or previous payroll system, or with the slips of HRIS of another month, per employee and per item. The file stays in this browser.')+
  '<div class="card tbar" style="margin-bottom:16px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xcbper" value="'+esc(P.per)+'"></label>'+
  '<label class="row small" style="gap:6px">Compare with<select data-chg="xcbsrc"><option value="file"'+(file?' selected':'')+'>Excel file (manual or previous system)</option><option value="hris"'+(file?'':' selected')+'>HRIS of another month</option></select></label>'+
  (file?'':'<label class="row small" style="gap:6px">Other month<input type="month" data-chg="xcbprev" value="'+esc(P.prev)+'"></label>')+
  (!file?'':'<label class="row small" style="gap:6px">Excel file<input type="file" accept=".xlsx" data-chg="xcbfile" aria-describedby="xcbfn"></label>'+
  '<span id="xcbfn" class="small" style="max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+esc(P.fname||'')+'">'+(P.fname?ic('file',14)+' <b style="font-weight:600">'+esc(P.fname)+'</b>':'<span class="mut">No file uploaded</span>')+'</span>'+
  (sheets.length?'<label class="row small" style="gap:6px">Sheet<select data-chg="xcbsheet">'+sheets.map(s=>'<option'+(s===P.sheet?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>':''))+
  '<label class="row small" style="gap:6px">Difference from<input data-money type="number" min="0" step="1" style="width:90px" data-chg="xcbtol" value="'+esc(P.tol)+'"></label>'+
  B(P.busy?'Reading…':'Check','xcbgo',{p:1,i:'check',dis:P.busy||(file&&!P.book)})+'<span class="mut small">HRIS: '+Object.keys(P.h||{}).length+' employee(s) in '+esc(P.per)+'</span></div>';
 if(file&&!P.book)return h+'<section class="card"><p class="mut">Choose the Excel file of the manual or previous payroll (salary analysis: one row per employee, a column Employee ID and item columns such as "I01 - Gaji Pokok" and THP).</p></section>';
 if(!P.go||!X&&!file)return h+'<section class="card"><p class="mut">'+(file?'File uploaded. Choose the sheet and the difference, then press <b>Check</b>.':'Choose the other month and the difference, then press <b>Check</b>.')+'</p></section>';
 if(!X)return h+'<section class="card"><p class="warn">This sheet has no column Employee ID (or NIK) with item columns such as "I01 - Gaji Pokok". Choose another sheet.</p></section>';
 const cards=[['Employees in both',X.both],['With a difference',X.emp],[L.only,X.onlyOld.length],[L.onlyB,X.onlyNew.length]];
 h+='<div class="row" style="gap:12px;margin-bottom:16px;flex-wrap:wrap">'+cards.map(c=>'<div class="card" style="min-width:150px;padding:12px 16px"><div class="mut small">'+c[0]+'</div><div style="font-size:22px;font-weight:600">'+c[1]+'</div></div>').join('')+B('Download Excel','xcbxl',{sm:1,i:'download'})+'</div>';
 const PT=Object.entries(X.per).sort((a,b)=>b[1].n-a[1].n);
 h+='<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>Differences per item</b></div>'+xTable([['Item'],['Item name'],['Category'],['Employees',1],[esc(L.a),1],[esc(L.b),1],[esc(L.b+' − '+L.a),1]],PT.map(([t,q])=>'<tr class="click" data-act="xcbit" data-id="'+esc(t)+'"><td>'+esc(t)+(P.it===t?' ◂':'')+'</td><td>'+esc(xcbItName(t))+'</td><td>'+esc(xcbItCat(t))+'</td><td class="r">'+q.n+'</td><td class="r">'+xAmt(q.a)+'</td><td class="r">'+xAmt(q.b)+'</td><td class="r">'+xAmt(q.b-q.a)+'</td></tr>'),'No difference.')+'</section>';
 const q=(P.q||'').toLowerCase(),D=X.diff.filter(d=>(!P.it||d[2]===P.it)&&(!q||(d[0]+' '+d[1]).toLowerCase().includes(q))),PS=25,pg=Math.min(P.pg||1,Math.max(1,Math.ceil(D.length/PS)));
 h+='<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>Differences per employee</b>'+(P.it?B('All items','xcbit',{sm:1,id:''}):'')+'<div class="sin">'+ic('search',16)+'<input data-chg="xcbq" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div><span class="mut small">'+D.length+' line(s)</span></div>'+
  xTable([['Employee ID'],['Name'],['Company'],['Location'],['Join Date'],['Termination Date'],['Item'],['Item name'],['Category'],[esc(L.a),1],[esc(L.b),1],[esc(L.b+' − '+L.a),1]],D.slice((pg-1)*PS,pg*PS).map(d=>{const e=empBy(d[0])||{};return '<tr><td>'+esc(d[0])+'</td><td>'+esc(d[1])+'</td><td>'+esc(d[6]||'')+'</td><td>'+esc(d[7]||'')+'</td><td class="nowrap">'+esc(e.tanggal_bergabung?dfmt(e.tanggal_bergabung):'')+'</td><td class="nowrap">'+esc(e.tanggal_resign?dfmt(e.tanggal_resign):'')+'</td><td>'+esc(d[2])+'</td><td>'+esc(xcbItName(d[2]))+'</td><td>'+esc(xcbItCat(d[2]))+'</td><td class="r">'+xAmt(d[3])+'</td><td class="r">'+xAmt(d[4])+'</td><td class="r">'+xAmt(d[5])+'</td></tr>'}),'No difference.')+
  '<div class="tbar">'+B('Previous','xcbpg',{sm:1,id:pg-1,dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.max(1,Math.ceil(D.length/PS))+'</span>'+B('Next','xcbpg',{sm:1,id:pg+1,dis:pg*PS>=D.length})+'</div></section>';
 /* every employee of one side only, with the company and the location of that side (the Excel has them all) */
 if(X.onlyOld.length||X.onlyNew.length){const NB=X.onlyOld.map(x=>[...x,L.only]).concat(X.onlyNew.map(x=>[...x,L.onlyB]));h+='<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>Not in both</b><span class="mut small">'+NB.length+' employee(s)</span></div>'+xTable([['Employee ID'],['Name'],['Company'],['Location'],['Where']],NB.slice(0,100).map(x=>'<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1]||'')+'</td><td>'+esc(x[2]||'')+'</td><td>'+esc(x[3]||'')+'</td><td>'+esc(x[4])+'</td></tr>'),'')+(NB.length>100?'<p class="mut small" style="padding:8px 16px">The first 100 are shown; Download Excel has all.</p>':'')+'</section>'}
 if(X.cols.length)h+='<section class="card" style="overflow:hidden"><div class="tbar"><b>Columns of the file and the item of HRIS</b><span class="mut small">A code of HRIS is chosen when it is the same; the choice is kept in this browser.</span></div>'+
  xTable([['Column of the file'],['Item of HRIS']],X.cols.map(c=>'<tr><td>'+esc(c.code+' - '+c.name)+'</td><td><select data-chg="xcbmap" data-k="'+esc(c.code)+'"><option value="">(not compared)</option>'+X.items.map(t=>'<option'+(t===c.to?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></td></tr>'),'')+'</section>';
 return h};
CHG.xcbper=el=>{const P=xp(XCB);if(!/^\d{4}-\d\d$/.test(el.value))return;P.per=el.value;P.st='';P.pg=1;render()};
CHG.xcbsrc=el=>{const P=xp(XCB);P.src=el.value==='hris'?'hris':'file';P.go=false;P.pg=1;P.it='';render()};
CHG.xcbprev=el=>{const P=xp(XCB);if(!/^\d{4}-\d\d$/.test(el.value))return;P.prev=el.value;P.ph=null;P.go=false;P.pg=1;render()};
CHG.xcbtol=el=>{xp(XCB).tol=Math.max(0,+el.value||0);render()};
CHG.xcbq=el=>{const P=xp(XCB);P.q=el.value;P.pg=1;render()};
CHG.xcbsheet=el=>{const P=xp(XCB);P.sheet=el.value;P.pg=1;P.it='';render()};
CHG.xcbmap=el=>{const m=xcbMapGet();m[el.dataset.k]=el.value;xcbMapSet(m);xp(XCB).pg=1;render()};
/* the comparison runs when the user presses Check after the upload (the user, 10-12-2026) */
ACT.xcbgo=async()=>{const P=xp(XCB);if(P.src==='hris'){if(P.prev===P.per)return toast('Choose another month than '+P.per+'.');P.busy=1;render();
  try{const q={per:P.prev};await xcbHris(q);P.ph=q.h}catch(e){toast('The slips of '+P.prev+' cannot be read: '+e.message)}P.busy=0;P.go=!!P.ph;P.pg=1;P.it='';return render()}
 if(!P.book)return;P.go=true;P.pg=1;P.it='';render()};
CHG.xcbfile=async el=>{const f=el.files&&el.files[0],P=xp(XCB);if(!f)return;try{P.book=await xlsxReadAll(await f.arrayBuffer());P.fname=f.name;P.go=false;const names=Object.keys(P.book);P.sheet=names.find(s=>xcbSheet(P.book[s]))||names[0];P.pg=1;P.it='';render()}catch(e){toast('This file cannot be read: '+e.message)}};
ACT.xcbit=id=>{const P=xp(XCB);P.it=P.it===id?'':id;P.pg=1;render()};
ACT.xcbpg=id=>{xp(XCB).pg=+id;render()};
ACT.xcbxl=()=>{const P=xp(XCB),X=xcbRun(P),L=xcbLab(P);if(!X)return;
 saveXlsx('Compare with previous payroll '+P.per,xlsxBuild([
  {name:'Per item',rows:[['Item','Item name','Category','Employees',L.a,L.b,L.b+' - '+L.a]].concat(Object.entries(X.per).map(([t,q])=>[t,xcbItName(t),xcbItCat(t),q.n,q.a,q.b,q.b-q.a])),opt:{head:1,freeze:1}},
  {name:'Per employee',rows:[['Employee ID','Name','Company','Location','Join Date','Termination Date','Item','Item name','Category',L.a,L.b,L.b+' - '+L.a]].concat(X.diff.map(d=>{const e=empBy(d[0])||{};return [d[0],d[1],d[6]||'',d[7]||'',e.tanggal_bergabung||'',e.tanggal_resign||'',d[2],xcbItName(d[2]),xcbItCat(d[2]),d[3],d[4],d[5]]})),opt:{head:1,freeze:1,textCols:[0]}},
  {name:'Not in both',rows:[['Employee ID','Name','Company','Location','Where']].concat(X.onlyOld.map(x=>[x[0],x[1],x[2]||'',x[3]||'',L.only]),X.onlyNew.map(x=>[x[0],x[1],x[2]||'',x[3]||'',L.onlyB])),opt:{head:1,textCols:[0]}},
  {name:'Columns',rows:[['Column of the file','Item of HRIS']].concat(X.cols.map(c=>[c.code+' - '+c.name,c.to||'(not compared)'])),opt:{head:1}}]))};

/* ---------- Monthly Salary: how far the checklist before Generate is (the user, 05-12-2026) ----------
   Transactions, new employees, personal data changes and ESS medical claims of the month: done or still pending. */
const XCLP={},XCLPRE=['Transactions of the month are posted','New employees are posted','Personal data changes are posted','ESS medical claims are posted'];
function xclBar(r,per){const c=XCLP[per];if(!c){XCLP[per]={busy:1};const p={per};xclLoad(p,1).then(()=>{XCLP[per]={C:xclChecks(per,p.d).filter(x=>XCLPRE.includes(x.t))}},e=>{XCLP[per]={err:e.message}}).then(()=>{if(S.v===r)render()})}
 const x=XCLP[per];if(x.busy)return '<div class="card" style="margin-bottom:12px;padding:12px 16px" aria-busy="true"><span class="mut small">Reading the payroll checklist of '+esc(per)+'…</span></div>';
 if(x.err)return '<div class="card" style="margin-bottom:12px;padding:12px 16px"><span class="small warn">The checklist could not be read: '+esc(x.err)+'</span></div>';
 const C=x.C.filter(c=>c.s==='ok'||c.s==='warn'),done=C.filter(c=>c.s==='ok').length,pct=C.length?Math.round(done*100/C.length):100,todo=C.filter(c=>c.s==='warn'),ready=!todo.length;
 return '<div class="card" style="margin-bottom:12px;padding:12px 16px"><div class="row jb" style="gap:10px;flex-wrap:wrap"><b>Payroll checklist before Generate: '+pct+'% ('+done+' of '+C.length+' done)</b>'+
  '<span class="small '+(ready?'ok':'warn')+'" style="font-weight:600">'+(ready?'Ready to generate':todo.length+' pending job(s)')+'</span><span style="flex:1"></span>'+B('Open checklist','xclgo',{sm:1,id:XCL})+B('Check again','xclre',{sm:1,id:per})+'</div>'+
  '<div role="progressbar" aria-label="Payroll checklist" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" style="height:10px;border-radius:6px;background:var(--line,#e5e7eb);margin:8px 0;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:'+(ready?'var(--ok,#16a34a)':'var(--warn,#d97706)')+'"></div></div>'+
  (todo.length?'<ul class="small" style="margin:0;padding-left:18px">'+todo.map(c=>'<li><b>'+esc(c.t)+':</b> '+esc(c.txt||'')+'</li>').join('')+'</ul>':'')+'</div>'}
ACT.xclre=per=>{delete XCLP[per];render()};
{const _ms51=SRVX['/payroll_process'];SRVX['/payroll_process']=function(r){const h=_ms51.apply(this,arguments),P=xp(r);if(typeof h!=='string'||P.st!=='ok'||!P.per)return h;
 const i=h.indexOf('<div class="card tbar" style="margin-bottom:16px">');return i<0?h:h.slice(0,i)+xclBar(r,P.per)+h.slice(i)}}

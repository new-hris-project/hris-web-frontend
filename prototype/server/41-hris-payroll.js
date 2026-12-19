/* ===== Payroll, THR, PPh21 Final and the reports with the server =====
 * Only in the module mode of port 3200, after 39-hris-server.js (the temporary UAT mode does not use this file). The
 * server calculates, checks and saves everything; these pages only show its answers. */
const SRVX={},XP={};
const xp=r=>XP[r]||(XP[r]={st:'',pg:1,q:'',f:'',sel:new Set()});
/* reads the data of a page once; a change or "Reload" reads it again */
function xLoad(r,work){const P=xp(r);if(P.st)return P.st==='ok';P.st='wait';work(P).then(()=>{P.st='ok'},e=>{P.st='err';P.err=e.message}).then(()=>{/* Monthly Salary Editor shows the state of Monthly Salary: draw it when that is loaded */if((S.v===r||(r==='/payroll_process'&&S.v==='/payroll_editor'))&&!S.modal)render()});return false}
const xAgain=r=>{const P=xp(r);P.st='';render()};
const xWait=(r,title,sub)=>{const P=xp(r);return ph(title,sub||'')+(P.st==='err'?'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err||'')+'</span></div>'+B('Try again','xagain',{id:r}):'<div class="card empty" role="status">Loading from the server…</div>')};
ACT.xagain=xAgain;
/* one change; the page is read again, also after an error, because the data can be newer */
function xDo(r,text,work,done){S.modal=null;render();return srvWork(text,async()=>{let msg='',bad='';try{msg=done(await work())}catch(e){const k=Object.keys(e.errors||{})[0];bad=k?k+': '+[].concat(e.errors[k])[0]:e.message}return ()=>{xp(r).sel=new Set();xAgain(r);if(bad)srvInfo('Not saved',[bad]);else toast(esc(msg))}}).then(f=>f&&f())}
const xAmt=v=>'<span class="num">'+rp(+v||0)+'</span>';
const xTable=(H,R,empty)=>'<div class="tw"><table><thead><tr>'+H.map(h=>'<th'+(h[1]?' class="r"':'')+'>'+h[0]+'</th>').join('')+'</tr></thead><tbody>'+(R.join('')||'<tr><td colspan="'+H.length+'" class="empty">'+esc(empty||'No data.')+'</td></tr>')+'</tbody></table></div>';
const xBtn=(r,b)=>{const M=SRV.me&&SRV.me.menus;return M===null||((M||{})[r]||[]).includes(b)};
const xToday=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};

/* ---------- Monthly Salary and THR ---------- */
const XPAY={'/payroll_process':['Salary','Monthly Salary'],'/bonus_thr':['THR','THR & Bonus']},XSIZE=100;
/* the status filter of a list: Active by default, or Inactive, or All (the user, 05-12-2026) */
const xStSel=(chg,r,v)=>'<select data-chg="'+chg+'" data-r="'+esc(r)+'" aria-label="Status" style="width:auto">'+[['Active','Status: Active'],['Inactive','Status: Inactive'],['','Status: All']].map(o=>'<option value="'+o[0]+'"'+((v||'')===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
const xStRows=(rows,v)=>v?(rows||[]).filter(x=>(x.status||x.aktif||'Active')===v):(rows||[]);
CHG.xusf=el=>{xp(el.dataset.r).usf=el.value};CHG.xgsf=el=>{xp(el.dataset.r).gsf=el.value};CHG.xlsf=el=>{xp(el.dataset.r).sf=el.value};
const xlSf=()=>{const P=xp('/labor_cost_setup');if(P.sf===undefined)P.sf='Active';return P.sf};
async function xPayLoad(r,P){const [type]=XPAY[r];P.runs=await sapi('GET','payroll/runs?type='+type);if(type==='THR')P.setup=(await sapi('GET','modules/records?collection=%2Fthr_setup&status=Active&limit=200').catch(()=>({rows:[]}))).rows;
 P.per=P.per||(P.runs[0]?P.runs[0].period:xToday().slice(0,7));const A=P.runs.filter(x=>x.period===P.per);if(!A.some(x=>x.id===P.run))P.run=A.length?A[0].id:0;
 P._cp=type==='Salary'&&!(r==='/payroll_process'&&P.tab)?sapi('GET','payroll/candidates?period='+P.per):null;if(P._cp)P._cp.catch(()=>{});
/* the Editor tab loads no employee list: search first, then one employee (the user, 13-12-2026) */
 P.res=P.run&&!(r==='/payroll_process'&&P.tab==='editor'&&!P.q)?await sapi('GET','payroll/runs/'+P.run+'/results?limit='+(P.ps||25)+'&page='+P.pg+(P.q?'&search='+encodeURIComponent(P.q):'')+(P.f?'&status='+P.f:'')):{total:0,rows:[]}}
/* Prepare transfer needs every employee generated in this run posted (USER DECISION A, 13-12-2026); a disabled button says why */
function xTrHint(h,run,open,all,may){const why=run.is_historical?'Recorded payroll history has no transfer.':!open?'This payroll is '+run.status+'.':!run.employees?'No employee is generated in this run.':!all?(run.employees-run.posted)+' of the '+run.employees+' employee(s) generated in this run are not posted yet. Post them first.':!may?'You have no access to Post.':'';
 return why?h.replace('<button ','<button title="'+esc(why)+'" ')+'<span class="mut small">'+esc(why)+'</span>':h}
/* the selected employees of a posted, transferred or paid month: their own transfer and payment, per wage type (Upah, Non Upah, IK); the
 * server refuses a step that does not fit and says why (the user, 15-12-2026) */
function xSelPay(b,run,U,may){const st=run.status,tr=['Posted','Transferred','Paid'].includes(st),pd=['Transferred','Paid'].includes(st),
 g=(sfx,lbl,on)=>b('Prepare transfer'+lbl+' selected','transfer'+sfx,on&&may('Post'),{i:'dl'})+b('Confirm payment'+lbl+' selected','pay'+sfx,pd&&may('Post'),{i:'check'})+
  b('Cancel payment'+lbl+' selected','cancel-payment'+sfx,pd&&may('Unpost'),{i:'undo'})+b('Cancel transfer'+lbl+' selected','cancel-transfer'+sfx,pd&&may('Unpost'),{i:'undo'})+
  (wtPartPaid(run,sfx?sfx.slice(1):'')?b('Bank file'+lbl+' selected','bank'+sfx,may('Export'),{i:'dl'}):'');
 return g('',U,tr)+(U&&pd?wtOtherParts(run).map(p=>g('~'+p.code,' '+p.name,true)).join(''):'')}
function xPayCell(p){p=p||{};const k=Object.keys(p);return k.length?k.map(x=>(k.length>1||x!==wtMain()?esc(wtName(x))+': ':'')+esc(p[x])).join('<br>'):'<span class="mut">-</span>'}
function xPay(r){const P=xp(r),[type,title]=XPAY[r],sub='The server calculates. 1 Generate → 2 Post → 3 Transfer → 4 Payment → bank file.';if(!xLoad(r,p=>xPayLoad(r,p)))return xWait(r,title,sub);
 const run=P.runs.find(x=>x.id===P.run),open=!run||(!run.is_historical&&['Processed','Posted'].includes(run.status)),b=(l,a,on,o)=>B(l,'xpay',Object.assign({sm:1,r,id:a,dis:!on},o||{}));
 const all=run&&run.posted===run.employees&&run.employees>0,U=type==='THR'?'':' '+wtName(wtMain()),n=P.sel.size,may=x=>xBtn(r,x),ed=open||(n>0&&run&&!run.is_historical);
 const head='<div class="card tbar" style="margin-bottom:16px"><div class="row" style="gap:10px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xpper" data-r="'+r+'" value="'+esc(P.per)+'" style="width:170px"></label>'+
  (type==='THR'?'<select data-chg="xprun" data-r="'+r+'" aria-label="THR type" style="width:auto">'+(P.runs.filter(x=>x.period===P.per).map(x=>'<option value="'+x.id+'"'+(x.id===P.run?' selected':'')+'>'+esc(x.code||'THR')+'</option>').join('')||'<option value="">No THR in this month</option>')+'</select>':'')+
  (run?chipFor(run.status)+'<span class="mut small">'+run.posted+' of '+run.employees+' posted'+(n?' · '+n+' selected':'')+xThrInfo(run)+(run.transfer_date?' · transfer'+U+' '+esc(dfmt(run.transfer_date)):'')+(run.payment_date?' · paid'+U+' '+esc(dfmt(run.payment_date)):'')+(type==='THR'?'':wtOtherParts(run).map(p=>(p.transfer_date?' · transfer '+esc(p.name)+' '+esc(dfmt(p.transfer_date)):'')+(p.payment_date?' · paid '+esc(p.name)+' '+esc(dfmt(p.payment_date)):'')).join(''))+'</span>':'<span class="mut small">Not generated yet</span>')+'</div>'+
  '<div class="row" style="gap:6px;flex-wrap:wrap">'+(run&&!open&&run.is_historical?'':b('Generate','generate',open&&may('Add')&&!all,{p:1,i:'play'}))+(run?b(n?'Post selected':'Post all','post',ed&&may('Post')&&run.posted<run.employees,{i:'lock'})+b(n?'Unpost selected':'Unpost all','unpost',ed&&may('Unpost')&&run.posted>0,{i:'undo'})+b(n?'Ungenerate selected':'Ungenerate all','ungenerate',ed&&may('Unpost')&&(n>0||run.posted<run.employees),{i:'x'})+
   (n&&!run.is_historical?xSelPay(b,run,U,may):run.status==='Transferred'?b('Confirm payment'+U,'pay',may('Post'),{i:'check'})+b('Cancel transfer'+U,'cancel-transfer',may('Unpost')&&!wtOtherParts(run).some(p=>p.transfer_date),{i:'undo'}):run.status==='Paid'?b('Bank file'+U,'bank',may('Export'),{i:'dl'})+b('Cancel payment'+U,'cancel-payment',may('Unpost')&&!run.is_historical&&!wtOtherParts(run).some(p=>p.transfer_date),{i:'undo'}):xTrHint(b('Prepare transfer'+U,'transfer',open&&all&&may('Post'),{i:'dl'}),run,open,all,may('Post')))+
   (!n&&U&&['Transferred','Paid'].includes(run.status)?wtOtherParts(run).map(p=>{const s='~'+p.code,L=' '+p.name;return !p.transfer_date?b('Prepare transfer'+L,'transfer'+s,may('Post')&&!run.is_historical,{i:'dl'}):!p.payment_date?b('Confirm payment'+L,'pay'+s,may('Post'),{i:'check'})+b('Cancel transfer'+L,'cancel-transfer'+s,may('Unpost'),{i:'undo'}):b('Bank file'+L,'bank'+s,may('Export'),{i:'dl'})+b('Cancel payment'+L,'cancel-payment'+s,may('Unpost')&&!run.is_historical,{i:'undo'})}).join(''):''):'')+B('Reload','xagain',{sm:1,id:r})+'</div></div>';
 const pages=Math.max(1,Math.ceil(P.res.total/(P.ps||25))),ck=!run||!run.is_historical;
 return ph(title,sub)+head+'<section class="card" style="overflow:hidden"><div class="tbar"><input id="xpq" data-chg="xpq" data-r="'+r+'" value="'+esc(P.q)+'" placeholder="Search employee, then Enter" aria-label="Search employee" style="max-width:280px"><select data-chg="xpf" data-r="'+r+'" aria-label="Status" style="width:auto"><option value="">All</option>'+['Processed','Posted'].map(x=>'<option'+(P.f===x?' selected':'')+'>'+x+'</option>').join('')+'</select></div>'+
  /* the eye (details) is the first column, before the selection, so it is seen without scrolling right (the user, 09-12-2026) */
  xTable([[''],['<span class="mut small">Select</span>'],['Employee ID'],['Name'],['Join Date'],['Termination Date'],['Company'],['Organization'],['Job Title'],['Level'],['Location'],['Payroll Location'],['Employment Type'],['Gross',1],['PPh 21',1],[type==='THR'?'Paid':'Take home pay',1],['Payment'],['Status']],P.res.rows.map(x=>'<tr><td><button class="icb" data-act="xslip" data-r="'+r+'" data-id="'+x.id+'" aria-label="Details of '+esc(x.full_name)+'">'+ic('eye',16)+'</button></td><td>'+(ck?'<input type="checkbox" data-chg="xpsel" data-r="'+r+'" data-id="'+x.employee_id+'" aria-label="Select '+esc(x.full_name)+'"'+(P.sel.has(x.employee_id)?' checked':'')+'>':'')+'</td><td class="mut">'+esc(x.employee_no)+'</td><td><b style="font-weight:600">'+esc(x.full_name)+'</b></td><td class="small">'+esc(dfmt(x.join_date||''))+'</td><td class="small">'+esc(dfmt(x.resign_date||''))+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td class="small">'+esc(nmOf('/posisi',x.job_title_code)||x.job_title_code||'')+'</td><td>'+esc(x.job_level_code||'')+'</td><td class="small">'+esc(nmOf('/lokasi',x.location_code)||x.location_code||'')+'</td><td class="small">'+esc(nmOf('/lokasi',x.payroll_location_code)||x.payroll_location_code||'')+'</td><td class="small">'+esc(nmOf('/tipe_karyawan',x.employee_type_code)||x.employee_type_code||'')+'</td><td class="r">'+xAmt(x.gross)+'</td><td class="r">'+xAmt(x.tax)+'</td><td class="r"><b>'+xAmt(x.net)+'</b></td><td class="small">'+xPayCell(x.payment)+'</td><td>'+chipFor(x.status)+'</td></tr>'),run?'No employee matches.':'Click Generate to calculate this month.')+
  '<div class="tbar"><span class="mut small row" style="gap:6px">Show <select data-chg="xpps" data-r="'+r+'" aria-label="Rows per page" style="width:auto">'+[10,25,50,100,250].map(n=>'<option'+((P.ps||25)===n?' selected':'')+'>'+n+'</option>').join('')+'</select> rows</span></div>'+(pages>1?'<div class="tbar">'+B('Previous','xppg',{sm:1,r,id:P.pg-1,dis:P.pg<2})+'<span class="mut small">Page '+P.pg+' of '+pages+' · '+P.res.total+' employees</span>'+B('Next','xppg',{sm:1,r,id:P.pg+1,dis:P.pg>=pages})+'</div>':'')+'</section>'}
Object.keys(XPAY).forEach(r=>{SRVX[r]=xPay});
Object.assign(CHG,{xpper:el=>{const P=xp(el.dataset.r);if(/^\d{4}-\d\d$/.test(el.value)){Object.assign(P,{per:el.value,run:0,pg:1,sel:new Set()});xAgain(el.dataset.r)}},xprun:el=>{Object.assign(xp(el.dataset.r),{run:+el.value,pg:1,sel:new Set()});xAgain(el.dataset.r)},
 xpq:el=>{Object.assign(xp(el.dataset.r),{q:el.value.trim(),pg:1});xAgain(el.dataset.r)},xpf:el=>{Object.assign(xp(el.dataset.r),{f:el.value,pg:1});xAgain(el.dataset.r)},
 xpsel:el=>{const s=xp(el.dataset.r).sel,k=+el.dataset.id;el.checked?s.add(k):s.delete(k);render()}});
ACT.xppg=(id,b)=>{xp(b.dataset.r).pg=+id;xAgain(b.dataset.r)};
const XASK={post:['Post','The server calculates these employees again with the newest data, and then posts them.'],unpost:['Unpost','The results go back to Processed. Posting calculates them again.'],ungenerate:['Ungenerate','These results are taken out of this payroll. Transactions and settings do not change.'],
 'cancel-transfer':['Cancel transfer','The prepared payments are canceled. After that, the results can be unposted.'],'cancel-payment':['Cancel payment','The payment goes back to a prepared transfer.']};
ACT.xpay=(id,b)=>{const r=b.dataset.r,P=xp(r),[type]=XPAY[r],run=P.runs.find(x=>x.id===P.run);if(SRV.busy)return;
 /* a monthly salary is paid per wage type: the main type (Upah) first, then each other type (Non Upah, IK) on its own; the
  * default date is the payment day of the type (Wage Type master), else the 25th / the 1st of the next month */
 const pm=id.match(/^(.+)~([^~]+)$/),pc=pm?pm[2]:'',nu=!!pc;if(pm)id=pm[1];const part=type==='THR'?'':' '+wtName(pc||wtMain());
 const next1=p=>{const [y,m]=p.split('-').map(Number);return m===12?(y+1)+'-01-01':y+'-'+String(m+1).padStart(2,'0')+'-01'};
 if(id==='generate'){const C=refRows('/perusahaan').map(c=>c.kode),T=P.setup||[];if(type==='THR'&&!T.length){srvInfo('THR type',['There is no active THR type that you can use. Add one in THR Setup first.']);return}
  const done=run&&run.employees>0&&run.posted===run.employees;
  openModal({k:'pmf',t:'Generate '+XPAY[r][1]+' '+pfmt(P.per),sub:(type==='Salary'&&run&&run.employees>0&&P.cand?(P.csel&&P.csel.size?P.csel.size:P.cand.length)+' employee(s) not calculated yet. Calculated and posted employees are not changed.':'Posted employees are not changed.')+xgCoList(C),fs:(type==='THR'?'THR Type*#code:sel='+T.map(x=>x.data.kode).join(',')+'|Cut-off Date*#cutoff:date':type==='Salary'?'Cut-off Date (empty = Payroll Policy, cut-off day '+esc(String((typeof pol==='function'&&pol('pay').cutoff)||16))+'; who joins after it is paid next month)#cutoff:date':''),vals:{co:'All companies',code:xThrCode(P,T),cutoff:type==='Salary'?(run&&run.cutoff_date&&run.employees>0?String(run.cutoff_date).slice(0,10):''):xThrCut(P,T)},act:'xgen',ctx:{r,C},ok:'Generate',i:'play'});return}
 if(id==='transfer'||id==='pay'){const day=id==='pay'?(nu?wtPart(run,pc).transfer_date:run.transfer_date)||xToday():type==='THR'?xToday():wtDefDay(pc||wtMain(),run.period)||(nu?next1(run.period):run.period+'-25');
  openModal({k:'pmf',t:(id==='pay'?'Confirm payment':'Prepare transfer')+part,sub:(part?part.trim()+' of ':'')+(P.sel.size?P.sel.size+' selected':run.employees)+' employee(s), '+pfmt(run.period)+(nu?'. Only the employees with '+esc(wtName(pc))+' income are paid.':part?'. Every deduction is taken from '+esc(wtName(wtMain()))+'.':''),fs:'Date*#date:date',vals:{date:String(day).slice(0,10)},act:'xpaydate',ctx:{r,id,nu,pc},ok:id==='pay'?'Confirm':'Prepare',i:'check'});return}
 if(id==='bank'){xDo(r,'Preparing the bank file…',()=>sapi('GET','payroll/runs/'+run.id+'/bank-file?'+(nu?'part='+encodeURIComponent(pc)+'&':'')+(P.sel.size?'employees='+[...P.sel].join(','):'')),R=>{offerCsv(type+part+' transfer '+run.period,toCsv(['Employee ID','Name','Method','Bank Code','Bank','Account No','Account Holder','Amount'],R.map(x=>[x.employee_no,x.full_name,x.method,x.bank_code||'',x.bank||'',x.account||'',x.account_holder||'',+x.amount])));const no=R.filter(x=>x.method==='No account').length;return R.length+' row(s).'+(no?' '+no+' employee(s) have no bank account.':'')});return}
 const n=P.sel.size,whole=id.startsWith('cancel')&&!n;openModal({k:'confirm',t:XASK[id][0]+(whole?part:(id.startsWith('cancel')?part:'')+' '+(n?n+' selected employee(s)':'all employees'))+'?',b:XASK[id][1],ok:XASK[id][0],act:'xpayok',r,id,nu,pc,d:id!=='post',i:id==='post'?'lock':'undo'})};
/* Post, Unpost and Ungenerate of everyone go in parts of XPART employees, so a big payroll never waits too long; each
 * part is saved on its own and the next part starts from the results that still have the old status */
const XPART=200,XSTEP=1000,XFROM={post:'Processed',unpost:'Posted',ungenerate:'Processed'};
const xRun=(r,id,more)=>{const P=xp(r),run=P.runs.find(x=>x.id===P.run),sel=P.sel.size?[...P.sel]:null;
 if(sel||!(id in XFROM))return xDo(r,'Working on the server…',()=>sapi('POST','payroll/runs/'+run.id+'/'+id,Object.assign({version:run.version},sel?{employees:sel}:{},more)),x=>x.employees+' employee(s). Status: '+x.status+'.');
 /* up to XSTEP employees in one request (the server takes 1,000): the list is read in pages of XPART (the user, 09-12-2026: Post was slow) */
 return xDo(r,'Working on the server…',async()=>{let n=0,v=run.version,last=null;for(let guard=0;guard<1000;guard++){const q='payroll/runs/'+run.id+'/results?limit='+XPART+(XFROM[id]?'&status='+XFROM[id]:'')+'&page=';
   const page=await sapi('GET',q+1);if(!page.rows.length)break;const ids=page.rows.map(x=>x.employee_id);
   for(let p=2;ids.length<XSTEP&&(p-1)*XPART<page.total;p++){const more_=await sapi('GET',q+p);if(!more_.rows.length)break;more_.rows.forEach(x=>ids.push(x.employee_id))}
   srvBusy((id==='post'?'Posting':id==='unpost'?'Unposting':'Ungenerating')+'… '+n+' done, '+page.total+' to go');
   last=await sapi('POST','payroll/runs/'+run.id+'/'+id,Object.assign({version:v,employees:ids.slice(0,XSTEP)},more));v=last.version;n+=last.employees}
  return {employees:n,status:last?last.status:run.status}},x=>x.employees+' employee(s). Status: '+x.status+'.')};
ACT.xpayok=(id,b)=>{const M=S.modal||{};xRun(M.r||b.dataset.r,id,M.pc?{part:M.pc}:undefined)};
PMOK.xpaydate=(o,M)=>{xRun(M.ctx.r,M.ctx.id,Object.assign({date:o.date},M.ctx.pc?{part:M.ctx.pc}:{}))};
/* Generate: one or more companies, shown with code and name (the user, 09-12-2026) */
const xgCoList=C=>'</p><div class="xgco" style="margin-top:12px"><div class="row small" style="justify-content:space-between;margin-bottom:6px"><b>Company</b><label class="row" style="gap:6px"><input type="checkbox" checked data-chg="xgcoall"> All companies</label></div><div style="max-height:240px;overflow:auto;border:1px solid var(--line,#e5e7eb);border-radius:8px;padding:6px 10px">'+C.map(c=>'<label class="row small" style="gap:8px;padding:4px 0"><input type="checkbox" class="xgc" value="'+esc(c)+'" checked data-chg="xgco1"><span><b style="font-weight:600">'+esc(c)+'</b> · '+esc(nmOf('/perusahaan',c)||'')+'</span></label>').join('')+'</div><div class="mut small" id="xgco_n" style="margin-top:4px">'+C.length+' of '+C.length+' selected</div></div><p style="display:none">';
const xgCoPicked=()=>[...document.querySelectorAll('.xgco input.xgc:checked')].map(x=>x.value);
const xgCoCount=()=>{const a=document.querySelectorAll('.xgco input.xgc'),n=xgCoPicked().length,el=document.getElementById('xgco_n'),all=document.querySelector('.xgco [data-chg=xgcoall]');if(el)el.textContent=n+' of '+a.length+' selected';if(all)all.checked=n===a.length};
CHG.xgcoall=el=>{document.querySelectorAll('.xgco input.xgc').forEach(x=>{x.checked=el.checked});xgCoCount()};
CHG.xgco1=()=>xgCoCount();
PMOK.xgen=(o,M)=>{if(!xgCoPicked().length){toast('Choose at least one company.','err');return}const r=M.ctx.r,P=xp(r),[type]=XPAY[r],emp=String(o.emp||'').split(',').map(x=>x.trim()).filter(Boolean);
 const body=Object.assign({type,period:P.per,companies:xgCoPicked(),limit:XPART},type==='THR'?{code:o.code,cutoff:o.cutoff}:type==='Salary'&&o.cutoff?{cutoff:o.cutoff}:{},emp.length?{employees:emp}:{});
 xDo(r,'Calculating on the server…',async()=>{let n=0,x={next:0};do{x=await sapi('POST','payroll/generate',Object.assign({},body,{after:x.next}));n+=x.employees;srvBusy('Calculating… '+n+' employee(s) done')}while(x.next!=null);x.employees=n;return x},x=>{P.run=x.id;return x.employees+' employee(s) calculated.'})};
ACT.xslip=(id,b)=>{const r=b.dataset.r,P=xp(r);srvWork('Loading…',()=>sapi('GET','payroll/runs/'+P.run+'/results/'+id).then(d=>()=>{const part=(t,K)=>{const L=d.slip.filter(x=>K.includes(x.kind));return L.length?'<h3 style="font-size:14px;margin:14px 0 6px">'+t+'</h3>'+xTable([['Code'],['Item'],['Amount',1]],L.map(x=>'<tr><td class="mut">'+esc(x.item)+'</td><td>'+esc(nmOf('/komponen_gaji',x.item)||x.item)+'</td><td class="r">'+xAmt(x.amount)+'</td></tr>')):''};
  const sum=K=>d.slip.filter(x=>K.includes(x.kind)).reduce((t,x)=>t+(+x.amount||0),0),thr=XPAY[r]&&XPAY[r][0]==='THR';
  /* THR & Bonus: the employee and the totals as Blue's Allowance Editor (the user, 10-12-2026) */
  const head=thr&&typeof wipHtml==='function'?wipHtml(String(d.employee_no)).replace('class="wip full"','class="wip"'):'';
  const tot=thr?'<div class="row" style="gap:12px;margin-top:14px;flex-wrap:wrap">'+[['Total Income',sum(['Income'])],['Total Deduction',sum(['Deduction','Tax'])],['Total Allowance',+d.net||0]].map(c=>'<div class="card" style="min-width:160px;padding:10px 14px"><div class="mut small">'+c[0]+'</div><b>'+xAmt(c[1])+'</b></div>').join('')+'</div>':'';
  S.modal={k:'info',t:esc(d.full_name),w:thr?860:720,b:'<div class="mut small">'+esc(d.employee_no)+' · revision '+d.revision+(d.totals.final?' · final tax ('+esc(d.totals.final.reason)+')':'')+'</div>'+head+part('Income',['Income'])+(typeof xBackPay==='function'?xBackPay(d):'')+part('Deductions',['Deduction','Tax'])+part('Paid by the company',['Employer'])+(thr?tot:'<div class="row jb" style="margin-top:14px"><b>Net</b><b>'+xAmt(d.net)+'</b></div>')};render()},e=>()=>srvInfo('Not opened',[e.message]))).then(f=>f&&f())};

/* ---------- PPh21 Final ---------- */
const XFIN='/pph_correction';
SRVX[XFIN]=r=>{const P=xp(r),sub='Final tax of employees whose termination was posted after the payroll. Payroll, payments and THR do not change.';if(!xLoad(r,async p=>{p.cases=await sapi('GET','payroll/final/cases');p.done=await sapi('GET','payroll/final')}))return xWait(r,'PPh21 Final',sub);
 const ok=P.cases.filter(c=>!c.why);return ph('PPh21 Final',sub)+'<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>To process ('+ok.length+')</b>'+B('Process selected','xfin',{sm:1,p:1,dis:!P.sel.size||!xBtn(r,'Post')})+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  xTable([[''],['Employee ID'],['Name'],['Resign date'],['Paid month'],['Note']],P.cases.map(c=>'<tr><td>'+(c.why?'':'<input type="checkbox" data-chg="xpsel" data-r="'+r+'" data-id="'+c.id+'" aria-label="Select '+esc(c.full_name)+'"'+(P.sel.has(c.id)?' checked':'')+'>')+'</td><td class="mut">'+esc(c.employee_no)+'</td><td>'+esc(c.full_name)+'</td><td>'+esc(dfmt(c.resign_date))+'</td><td>'+esc(pfmt(c.period))+'</td><td class="small">'+esc(c.why||'Ready')+'</td></tr>'))+'</section>'+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>Results ('+P.done.length+')</b></div>'+xTable([['Employee ID'],['Name'],['Month'],['Method'],['PPh 21 before',1],['PPh 21 after',1],['Difference',1],['Note'],['']],P.done.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(pfmt(x.period))+'</td><td>'+esc(x.method+' · '+x.reason)+'</td><td class="r">'+xAmt(x.before.pph)+'</td><td class="r">'+xAmt(x.after.pph)+'</td><td class="r">'+xAmt(x.before.pph-x.after.pph)+'</td><td class="small">'+esc([x.outdated?'The paid data changed: cancel and process again':'',x.gap?'Check income before '+x.gap:''].filter(Boolean).join('. '))+'</td><td>'+B('Cancel','xfinx',{sm:1,id:x.id+'|'+x.version,dis:!xBtn(r,'Unpost')})+'</td></tr>'))+'</section>'};
ACT.xfin=()=>openModal({k:'confirm',t:'Final PPh 21 of '+xp(XFIN).sel.size+' employee(s)?',b:'Payroll, payments and THR do not change. The figures before and after are saved.',ok:'Process',act:'xfinok',i:'check'});
ACT.xfinok=()=>{const ids=[...xp(XFIN).sel];xDo(XFIN,'Calculating on the server…',()=>sapi('POST','payroll/final',{terminations:ids}),x=>x.length+' employee(s) processed.')};
ACT.xfinx=id=>openModal({k:'confirm',t:'Cancel this PPh21 Final?',b:'Only this result is canceled. The employee can be processed again.',ok:'Cancel result',act:'xfinxok',id,d:1,i:'undo'});
ACT.xfinxok=id=>{const [x,v]=String(id).split('|');xDo(XFIN,'Canceling…',()=>sapi('POST','payroll/final/'+x+'/cancel',{version:+v}),()=>'The result is canceled.')};

/* ---------- reports: the same screens and formulas as port 3100, with the posted payroll of the server ---------- */
const XREP=['/bpjs_tk_report','/bupot_bulanan','/bupot_a1','/thr_analysis','/report_final','/report_ter','/rpt_astek','/rpt_bpjs_kes','/rpt_jamsostek','/rpt_loan_memo','/rpt_loan_monthly','/rpt_nonupah','/rpt_pph_rekap','/rpt_upah','/salary_analysis','/salary_slip'];
const XRP={menu:'',st:'',err:''};
/* the other lists of a report are only on the screen while that report is open */
function xPut(d){XRP.old=XRP.old||{};const keep=k=>{if(!(k in XRP.old))XRP.old[k]=JSON.stringify(DB[k])};Object.keys(d.lists||{}).forEach(k=>{keep(k);DB[k]=Object.values(d.lists[k]).map(r=>{const e=r.nik&&empAny(r.nik)||{},o=Object.assign({name:e.nama||'',nama:e.nama||''},r);
  if(k==='/report_signatory')['prep','ack','appr'].forEach(z=>{o[z+'_name']=(empAny(o[z])||{}).nama||''});return k==='/report_category'?Object.assign(o,{name:undefined,nama:r.nama}):o});srvKeep(k)});
 if(d.tax_numbers){const k=dsOf('/npwp_perusahaan');keep(k);(DB[k]||[]).forEach(x=>Object.assign(x,d.tax_numbers[x.id]||{}));srvKeep(k)}
 if(d.basic){keep(SRVPDC);DB[SRVPDC].forEach(e=>{if(d.basic[e.nik]!=null)e.upah=d.basic[e.nik]});srvKeep(SRVPDC)}
 const P=d.employees||{};if(Object.keys(P).length){keep(SRVPDC);keep('__x');DB[SRVPDC].forEach(e=>Object.assign(e,P[e.nik]||{}));DB.__x={};Object.keys(d.families||{}).forEach(n=>{DB.__x[n]=d.families[n]});SRV.xs={};srvKeep(SRVPDC)}}
function xUnput(){const O=XRP.old;if(!O)return;XRP.old=null;Object.keys(O).forEach(k=>{if(O[k]===undefined)delete DB[k];else DB[k]=JSON.parse(O[k]);if(SRVWATCH(k)){if(DB[k]===undefined)delete SRV.snap[k];else srvKeep(k)}});if('__x' in O){SRV.emp={};SRV.xs={};DB.__x={}}}
/* Posted payroll per month, read when a screen reads it (the user: per page / per period, 09-12-2026; a tab of 3300 grew
 * to 4.8 GB with two years of every employee). A report first reads only the list of the months (index=1). Until a month
 * is read, its rows are stand-ins, one per employee, that answer only is_posted (the lists of the periods) and the count.
 * Reading anything else asks for that month: the screen shows "Loading" and is drawn again with the real rows, so the
 * formulas and totals of the screens do not change. A button (export, annual tax) that reads a month not read yet waits
 * for the months of that year and runs again. At most XMONMAX months stay in the browser. */
const XMON={got:{},need:new Set(),strict:0,busy:null,seen:{},tick:0},XNEED={xneed:1},XMONMAX=13;
/* a screen that adds up a year reads only the fields it uses (Salary Analysis, Summary: 11 months of every employee) */
const XPROJ={'/salary_analysis':P=>(P.sak||'pay')==='pay'&&(P.sav||'det')==='sum'?'nama_department,nama_perusahaan,tingkat_jabatan,nama_lokasi_fisik,tipe_karyawan,is_posted,calc.gross,calc.thp,calc.pph,calc.kesC,calc.tkC':'',
 /* Rekap PPh 21: from January to the month, per company, KPP, region and category (pphRekap, inCat) */
 '/rpt_pph_rekap':()=>'nik,is_posted,kode_perusahaan,kode_lokasi_payroll,tingkat_jabatan,calc.bruto,calc.pph,calc.dtp'};
/* A screen of some employees reads only their rows, with every field (11-12-2026): 1721-A1 the employees of its cases
 * (terminations and KPP moves of the year in any status: a few more than it shows, never fewer), Tax Simulation the chosen
 * employee. Their rows are whole, so the buttons of these screens use them too. */
const XEMP={'/bupot_a1':P=>{const y=P.yr||'2026',s=new Set(),by={};(DB['/employee_termination']||[]).forEach(t=>{if(String(t.tanggal_efektif||'').startsWith(y))s.add(t.nik)});
  (DB['/employee_kpp']||[]).forEach(k=>{(by[k.nik]=by[k.nik]||[]).push(k)});Object.keys(by).forEach(n=>{if(by[n].length>1&&by[n].some(k=>String(k.start_date).startsWith(y)))s.add(n)});return [...s].filter(Boolean).map(String).sort()},
 '/tax_simulation':P=>P.nik?[String(P.nik)]:null};
/* what the screen reads now: {key, fields, emp, btn}; key '' = every row with every field. Kept for one drawing or one button (XMON.pc). */
function xPN(){if(XMON.pc)return XMON.pc;const P=pst(XRP.menu),fl=XPROJ[XRP.menu]?XPROJ[XRP.menu](P):'',emp=XEMP[XRP.menu]?XEMP[XRP.menu](P):null;let h=0;(emp||[]).join(',').split('').forEach(c=>{h=(h*31+c.charCodeAt(0))|0});
 return XMON.pc={fields:fl,emp,btn:!!emp&&!fl,key:fl||emp?fl+'|'+(emp?emp.length+':'+h:''):''}}
/* a month is in the browser with every row and field, or as the screen reads it now; a button (export) reads every field */
const xOk=p=>{if(!(p in XMON.got))return false;if(XMON.got[p]==='')return true;const c=xPN();return c.key!==''&&XMON.got[p]===c.key&&(!XMON.strict||c.btn)};
/* While a screen is drawn, a stand-in answers every other field with itself (it can be called, counted as 0 and is empty
 * when walked), so the drawing goes on and asks for every month it reads at once; that drawing is not shown. */
function xStub(per){const me=new Proxy(()=>{},{get(t,k){if(k==='is_posted')return 'Yes';if(k===Symbol.toPrimitive)return ()=>0;if(k===Symbol.iterator)return function*(){};if(typeof k==='symbol')return undefined;
  XMON.need.add(per);if(XMON.strict)throw XNEED;return me},apply(){return me},set(){XMON.need.add(per);if(XMON.strict)throw XNEED;return true},has(){return true}});return me}
/* rows is not enumerable: the copy that srvKeep keeps does not read every month */
function xLazy(e){let rows=null,stub=null;Object.defineProperty(e,'rows',{configurable:true,enumerable:false,
 get(){if(rows&&xOk(e.period)){XMON.seen[e.period]=++XMON.tick;return rows}if(!stub)stub=new Array(+e.n||0).fill(xStub(e.period));return stub},set(v){rows=v||null;stub=null}});return e}
const xNextMon=p=>{const [y,m]=p.split('-').map(Number);return m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')};
/* the rows of some months, in parts of at most 3 months, 2 at a time (one large answer needed too much memory on the server, load test 03-12-2026);
 * a screen that reads only a few fields (XPROJ) or some employees (XEMP), so small answers, reads 4 at a time (U-05, 18-12-2026) */
/* U-18 (the user, 19-12-2026): e-Bupot A1 / BPMP, BPJS TK Upload Files and Salary Analysis read the lists of only the employees
   paid in the months of the report (last year and this year); a month read before that range reads the lists again for it */
const XDRM=['/bupot_a1','/bupot_bulanan','/bpjs_tk_report','/salary_analysis'];
const xDrQ=()=>XRP.dr?'&from='+XRP.dr[0]+'&to='+XRP.dr[1]:'';
async function xDrWiden(r,L){if(!XRP.dr||XRP.menu!==r)return;const lo=L.filter(p=>p<XRP.dr[0]).sort()[0],hi=L.filter(p=>p>XRP.dr[1]).sort().pop();if(!lo&&!hi)return;
 XRP.dr=[lo||XRP.dr[0],hi||XRP.dr[1]];const d=await sapi('GET','reports/data?menu='+encodeURIComponent(r)+xDrQ());if(XRP.menu===r)xPut(d)}
async function xFetch(r,pers,full){XMON.pc=null;const c=full?{key:''}:xPN();XMON.pc=null;const L=[...new Set(pers)].filter(p=>!(p in XMON.got&&(XMON.got[p]===''||XMON.got[p]===c.key))).sort(),parts=[];let a=null,b=null;
 L.forEach(p=>{if(a&&xNextMon(b)===p&&(+p.slice(0,4)*12+ +p.slice(5))-(+a.slice(0,4)*12+ +a.slice(5))<3)b=p;else{if(a)parts.push([a,b]);a=b=p}});if(a)parts.push([a,b]);
 const out=[];let i=0;await Promise.all((c.fields||c.emp?[0,1,2,3]:[0,1]).map(async()=>{while(i<parts.length){const k=i++;const [a,z]=parts[k];out[k]=await (c.emp?sapi('POST','reports/payroll',Object.assign({menu:r,from:a,to:z,employees:c.emp},c.fields?{fields:c.fields}:{})):sapi('GET','reports/payroll?menu='+encodeURIComponent(r)+'&from='+a+'&to='+z+(c.fields?'&fields='+c.fields:'')))}}));
 if(XRP.menu!==r)return;
 await xDrWiden(r,L);if(XRP.menu!==r)return;
 /* the entries of a month are put where the list had them; a month with no posted rows any more keeps none */
 const put=(k,got)=>{L.forEach(p=>{const G=got.filter(x=>x.period===p).map(x=>{const rows=x.rows;delete x.rows;x.n=rows.length;xLazy(x).rows=rows;return x}),D=DB[k]||[],at=D.findIndex(x=>x.period===p);
  DB[k]=at<0?D.concat(G).sort((x,y)=>x.period.localeCompare(y.period)):D.slice(0,at).concat(G,D.slice(at).filter(x=>x.period!==p))})};
 put('payruns',out.flatMap(d=>d.payruns));put('thr',out.flatMap(d=>d.thr));L.forEach(p=>{XMON.got[p]=c.key;XMON.seen[p]=++XMON.tick});srvKeep('payruns');srvKeep('thr')}
/* the months least read go back to stand-ins when more than XMONMAX months are in the browser; never a month that the last drawing read (t0 = its start) */
function xTrim(t0){const L=Object.keys(XMON.got);if(L.length<=XMONMAX)return;L.filter(p=>(XMON.seen[p]||0)<=t0).sort((a,b)=>(XMON.seen[a]||0)-(XMON.seen[b]||0)).slice(0,L.length-XMONMAX).forEach(p=>{delete XMON.got[p];(DB.payruns||[]).concat(DB.thr||[]).forEach(x=>{if(x.period===p)x.rows=null})})}
function xNeedLoad(r){if(XMON.busy)return;const L=[...XMON.need];XMON.busy=xFetch(r,L).then(()=>{XMON.busy=null;if(S.v===r)render()},e=>{XMON.busy=null;if(XRP.menu!==r)return;XRP.st='err';XRP.err=e.message;if(S.v===r)render()})}
/* a button of the report runs again when it read a month that is not in the browser yet: the months of that year are read first */
function xGuard(o){if(typeof o!=='function'||o.__xg)return o;const f=function(...a){if(!XRP.menu||XRP.st!=='ok'||S.v!==XRP.menu||XMON.strict)return o.apply(this,a);
  const r=XRP.menu;XMON.strict=1;XMON.pc=null;XMON.need.clear();try{return o.apply(this,a)}catch(e){if(e!==XNEED)throw e;const y=[...XMON.need][0].slice(0,4),pers=[...XMON.need].concat((DB.payruns||[]).concat(DB.thr||[]).map(x=>x.period).filter(p=>p.startsWith(y)));
   srvWork('Loading posted payroll…',()=>xFetch(r,pers,!xPN().btn).then(()=>()=>{if(S.v===r)f.apply(this,a)})).then(g=>g&&g())}finally{XMON.strict=0}};f.__xg=1;return f}
function xGuardAll(){[ACT,PMOK].forEach(O=>Object.keys(O).forEach(k=>{O[k]=xGuard(O[k])}))}
function xReport(r){if(XRP.menu===r&&XRP.st)return;xUnput();XRP.menu=r;XRP.st='wait';XMON.got={};XMON.seen={};XMON.need.clear();xGuardAll();const y=+xToday().slice(0,4);
 const I=sapi('GET','reports/payroll?menu='+encodeURIComponent(r)+'&from='+(y-1)+'-01&to='+y+'-12&index=1');
 /* Salary Analysis shows the salary in force at the end of the month (salCur): it is read while the report lists load, for the newest month (U-05) */
 if(r==='/salary_analysis')I.then(D=>{const p=(D.payruns||[]).map(x=>x.period).sort().pop();if(p&&XRP.menu===r&&typeof xSal==='function'&&typeof salDay==='function')xSal(salDay(p))},()=>{});
 XRP.dr=XDRM.includes(r)?[(y-1)+'-01',y+'-12']:null;
 Promise.all([I,sapi('GET','reports/data?menu='+encodeURIComponent(r)+xDrQ())]).then(([D,data])=>{if(XRP.menu!==r)return;xPut(data);
  DB.payruns=D.payruns.map(xLazy);DB.thr=D.thr.map(xLazy);srvKeep('payruns');srvKeep('thr');if(typeof syncPeriod==='function')syncPeriod();XRP.st='ok'},e=>{XRP.st='err';XRP.err=e.message}).then(()=>{if(S.v===r)render()})}
/* the rows of a month that are in the browser now, without asking for the month */
const xRowsNow=run=>run&&XRP.menu&&!xOk(run.period)?[]:(run&&run.rows)||[];
/* another page gets no payroll: each report has its own right */
function xClear(){if(!XRP.menu)return;xUnput();XRP.menu=XRP.st='';XMON.got={};XMON.seen={};DB.payruns=[];DB.thr=[];srvKeep('payruns');srvKeep('thr')}
ACT.xrep=()=>{XRP.st='';render()};
/* A report list of thousands of employees shows one page (25 rows, 10-250 to choose; the user's rule, 09-12-2026). The
 * screen still calculates its totals with every row; only the first long table body is cut to the page, and the search
 * of the screen filters before the page. Export still writes every row. */
const XPAGED=['/pph_21','/bpjs_premium','/bupot_bulanan','/bupot_a1'];
function xPageTable(route,h){const P=pst(route);let a=0;for(;;){a=h.indexOf('<tbody>',a);if(a<0)return h;const b=h.indexOf('</tbody>',a),R=h.slice(a+7,b).split('</tr>').filter(s=>s.trim());
  if(R.length>pgSize(route)&&!R.some(s=>s.includes('<tbody'))){P.pg=P.pg||1;const pg=pager(route,R.length);let e=h.indexOf('</table>',b)+8;if(h.startsWith('</div>',e))e+=6;
   return h.slice(0,a+7)+R.slice(pg.s,pg.s+pg.n).map(s=>s+'</tr>').join('')+h.slice(b,e)+pg.html+h.slice(e)}a=b}}

/* ---------- pages ---------- */
const XPAGES=()=>Object.keys(SRVX).concat(XREP);
const _page41=page;page=function(){const r=S.v;if(!SRV.me||!SRV.ready)return _page41.apply(this,arguments);
 if(XREP.includes(r)){xReport(r);if(XRP.st!=='ok')return ph((IDX_R[r]||{}).l||'Report','')+(XRP.st==='err'?'<div class="banner" role="alert">'+esc(XRP.err)+'</div>'+B('Try again','xrep',{}):'<div class="card empty" role="status">Loading posted payroll from the server…</div>');const f=V[(CFG[r]||{}).t];
  /* drawn with the months in the browser; a month that the screen reads and is not there yet is read, then the screen is drawn again */
  const was=XMON.strict,t0=XMON.tick;XMON.strict=0;XMON.pc=null;XMON.need.clear();let h,err;try{h=f?f(r):_page41.apply(this,arguments)}catch(e){err=e}finally{XMON.strict=was}
  if(XMON.need.size){const L=[...XMON.need].sort();xNeedLoad(r);return ph((IDX_R[r]||{}).l||'Report','')+'<div class="card empty" role="status">Loading posted payroll '+esc(L.map(pfmt).join(', '))+' from the server…</div>'}
  if(err)throw err;xTrim(t0);return XPAGED.includes(r)?xPageTable(r,h):h}
 xClear();return SRVX[r]&&canMenu(r)?SRVX[r](r):_page41.apply(this,arguments)};
/* a page is read again when it is opened again */
const _go41=go;go=function(r){if(r!==S.v&&SRVX[r])xp(r).st='';return _go41.apply(this,arguments)};
XPAGES().forEach(r=>LIVE.add(r));

/* ---------- Salary Payment: what was paid to whom, Upah and Non Upah apart (report of the user, 02-12-2026) ----------
 * Read from the confirmed payments of the server (the bank file), so it shows the accounts that were really used. */
addF('/perusahaan','Company Bank#kode_bank_perusahaan:ref=/bank|Company Account No#no_rek_perusahaan|Company Account Name#nama_rek_perusahaan','direktur');
const XSP='/rpt_salary_payment';
async function xSpLoad(P){P.runs=(await sapi('GET','payroll/runs?type=Salary')).filter(r=>r.status==='Paid'||wtOtherParts(r).some(p=>p.payment_date));
 const run=P.runs.find(r=>r.period===P.per)||P.runs[0];P.per=run?run.period:'';P.run_=run;P.part=wtCode(P.part)||wtMain();P.rows=[];
 if(run&&wtParts(run).some(p=>p.code===P.part)&&wtPartPaid(run,P.part))P.rows=await sapi('GET','payroll/runs/'+run.id+'/bank-file?part='+encodeURIComponent(P.part))}
const xSpAcct=t=>({TAB:'TABUNGAN',GIR:'GIRO',CASH:'CASH'})[t]||t||'';
const xSpRow=(x,co)=>{const c=refFind('/perusahaan',x.company_code)||{},bank=refFind('/bank',c.kode_bank_perusahaan)||{};
 return {no:x.employee_no,name:x.full_name,date:x.payment_date,amt:+x.amount||0,acc:x.account||'',holder:x.account_holder||'',bank:x.bank_code?(x.bank_code+' - '+(x.bank||'')):'',type:xSpAcct(x.account_type),
  coAcc:c.no_rek_perusahaan||'',coName:c.nama_rek_perusahaan||c.nama||'',coBank:c.kode_bank_perusahaan?(c.kode_bank_perusahaan+' - '+(bank.nama||'')):'',part:x.part==='All'?wtName(wtMain()):x.part,tpl:x.template||'',sk:x.decision_no||'',
  title:x.job_title_code||'',titleN:nmOf('/posisi',x.job_title_code)||'',org:x.department_code||'',orgN:nmOf('/department',x.department_code)||'',lvl:x.job_level_code||'',lvlN:nmOf('/tingkat_jabatan',x.job_level_code)||'',
  loc:x.location_code||'',locN:nmOf('/lokasi',x.location_code)||'',co:x.company_code||'',coN:nmOf('/perusahaan',x.company_code)||'',eff:x.decision_date,start:x.join_date,end:x.decision_end,upd:x.updated_at,by:x.updated_by||''}};
SRVX[XSP]=r=>{const P=xp(r),title='Salary Payment',sub='Confirmed payments per employee and bank account. Each wage type is paid apart.';if(!xLoad(r,xSpLoad))return xWait(r,title,sub);
 const R=(P.rows||[]).map(xSpRow),tot=R.reduce((a,x)=>a+x.amt,0),pers=[...new Set(P.runs.map(x=>x.period))];
 return ph(title,sub,B('Download Excel','xspxl',{p:1,i:'dl',dis:!R.length}))+
  '<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month<select data-chg="xspf" data-k="per" style="width:auto">'+(pers.map(p=>'<option value="'+p+'"'+(p===P.per?' selected':'')+'>'+esc(pfmt(p))+'</option>').join('')||'<option>No paid payroll yet</option>')+'</select></label>'+
  '<select data-chg="xspf" data-k="part" aria-label="Payment part" style="width:auto">'+wtParts(P.run_).map(p=>'<option value="'+esc(p.code)+'"'+(p.code===P.part?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select><span class="mut small">'+R.length+' employee(s) · '+rp(tot)+'</span></div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Employee ID'],['Employee Name'],['Payment Date'],['Amount',1],['Account No.'],['Account Name'],['Bank'],['Account Type'],['Company Account'],['Organization'],['Location']],
   R.map(x=>'<tr><td class="mut">'+esc(x.no)+'</td><td>'+esc(x.name)+'</td><td>'+esc(dfmt(x.date))+'</td><td class="r">'+xAmt(x.amt)+'</td><td class="num">'+esc(x.acc)+'</td><td>'+esc(x.holder)+'</td><td>'+esc(x.bank)+'</td><td>'+esc(x.type)+'</td><td class="small">'+esc(x.coAcc)+(x.coBank?'<div class="mut">'+esc(x.coBank)+'</div>':'')+'</td><td>'+esc(x.orgN)+'</td><td>'+esc(x.locN)+'</td></tr>'),
   P.per?'The '+wtName(P.part)+' payment of '+pfmt(P.per)+' is not confirmed yet.':'No paid payroll yet.')+'</section>'};
CHG.xspf=el=>{const P=xp(XSP);P[el.dataset.k]=el.value;xAgain(XSP)};
ACT.xspxl=()=>{const P=xp(XSP),R=(P.rows||[]).map(xSpRow);
 const H=['Employee ID','Employee Name','Payment Date','Curr.','Amount','Adm. Fee','Account No.','Account Name','Bank','Account Type','Company Account No','Company Account Name','Company Account Bank','Additional Group','Salary Template','Decision No.','Job Title Code','Job Title Name','Organization Code','Organization Name','Job Level Code','Job Level Name','Location Code','Location Name','Company Code','Company Name','Effective Date','Start Date','End Date','Last Update','Updated By'];
 const rows=[H].concat(R.map(x=>[xT(x.no),xT(x.name),xD(x.date),xT('IDR'),xN(x.amt),xN(0),xT(x.acc),xT(x.holder),xT(x.bank),xT(x.type),xT(x.coAcc),xT(x.coName),xT(x.coBank),xT(x.part),xT(x.tpl),xT(x.sk),xT(x.title),xT(x.titleN),xT(x.org),xT(x.orgN),xT(x.lvl),xT(x.lvlN),xT(x.loc),xT(x.locN),xT(x.co),xT(x.coN),xD(x.eff),xD(x.start),xD(x.end),xD(String(x.upd||'').slice(0,10)),xT(x.by)]));
 saveXlsx(P.per.replace('-','')+' Salary Payment '+P.part,xlsxBook([{name:'Sheet',rows,opt:{widths:[13,28,12,6,14,9,18,24,26,13,18,28,26,14,14,20,12,24,18,24,10,22,10,20,10,30,12,12,12,12,16],freezeRow:1}}]))};

/* ---------- Rekap & Detail Upah / Non Upah: the detail is shown per page, and Rekap and Detail are made into a PDF on a
 * chosen paper, F4 by default (wish of the user, 02-12-2026): a whole detail on the screen is heavy and does not print */
const XUPSZ=50,XPAPER={F4:'215mm 330mm',A4:'210mm 297mm',Legal:'216mm 356mm',Letter:'216mm 279mm'};
const xUpKind=r=>r==='/rpt_nonupah'?'Non Upah':'Upah';
const _upView41=upView;upView=function(route,kind){const P=pst(route);P.tab=P.tab||'rekap';let h;
 if(P.tab!=='detail')h=_upView41(route,kind);
 else{const D=upData(P,kind),rows=[];D.comps.forEach(c=>c.locs.forEach((l,li)=>l.emps.forEach((r,i)=>rows.push({c,l,r,i,li,endL:i===l.emps.length-1,endC:li===c.locs.length-1&&i===l.emps.length-1}))));
  const pages=Math.max(1,Math.ceil(rows.length/XUPSZ));P.dpg=Math.min(Math.max(1,P.dpg||1),pages);const nc=upRptHead(D).reduce((a,x)=>a+x.sub.length,0);
  const tot=(l,A)=>'<tr class="sub"><td></td><td colspan="5"><b>'+esc(l)+'</b></td>'+upLine(D,A).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr>';
  let body='',pc=null,pl=null;rows.slice((P.dpg-1)*XUPSZ,P.dpg*XUPSZ).forEach(z=>{const more=z.li>0||z.i>0;
   if(z.c!==pc){body+='<tr class="grp"><td></td><td colspan="'+(5+nc)+'"><b>Company Code + Name: '+esc(z.c.co+' - '+z.c.coName)+(more?' (continued)':'')+'</b></td></tr>';pc=z.c;pl=null}
   if(z.l!==pl){body+='<tr class="grp"><td></td><td colspan="'+(5+nc)+'">Location Code + Name: '+esc(z.l.loc+' - '+z.l.locName)+(z.i>0?' (continued)':'')+'</td></tr>';pl=z.l}
   const r=z.r;body+='<tr><td>'+(z.i+1)+'</td><td>'+esc(r.x.nik)+'</td><td>'+esc(r.x.nama)+'</td><td>'+esc(r.e.kode_tingkat_jabatan||'')+'</td><td>'+dmy31(r.x.tanggal_bergabung||r.e.tanggal_bergabung||'')+'</td><td>'+dmy31(r.x.tanggal_resign||r.e.tanggal_resign||'')+'</td>'+upLine(D,[r]).map(nCell).join('')+'</tr>';
   if(z.endL)body+=tot('Total '+z.l.locName,z.l.emps);if(z.endC)body+=tot('TOTAL '+z.c.co+' - '+z.c.coName,z.c.locs.flatMap(l=>l.emps))});
  /* the frame of the page (filters, header, total of all) without its rows, then this page's rows */
  const _ud=upData;upData=function(){return Object.assign({},D,{comps:[]})};try{h=_upView41(route,kind)}finally{upData=_ud}
  h=h.replace(/<tbody>[\s\S]*?<\/tbody>/,()=>'<tbody>'+(body||'<tr><td colspan="'+(6+nc)+'" class="mut">No posted payroll for this month.</td></tr>')+'</tbody>');
  if(pages>1)h=h.replace('</table></div>',()=>'</table></div><div class="tbar" style="justify-content:flex-end;gap:8px"><span class="mut small">Page '+P.dpg+' of '+pages+' · '+XUPSZ+' employees per page</span>'+B('Previous','uppg',{sm:1,id:'-1',r:route,dis:P.dpg<=1})+B('Next','uppg',{sm:1,id:'1',r:route,dis:P.dpg>=pages})+'</div>')}
 return h.replace('<span style="flex:1"></span>',()=>'<span style="flex:1"></span>'+B('PDF','uppdf',{i:'file',r:route}))};
ACT.uppg=(id,b)=>{const P=pst(b.dataset.r);P.dpg=(P.dpg||1)+(+id);render()};
const _uptab41=ACT.uptab;ACT.uptab=(id,b)=>{pst(b.dataset.r).dpg=1;return _uptab41(id,b)};
ACT.uppdf=(id,b)=>{const r=b.dataset.r,P=pst(r);openModal({k:'pmf',t:'PDF '+(r==='/rpt_nonupah'?'Rekap & Detail Non Upah':'Rekap & Detail Upah'),
 sub:'The print window opens: choose "Save as PDF" there. The paper below is sent to the printer; check it is the same in the print window.',
 fs:'Paper*#paper:sel=F4,A4,Legal,Letter|Orientation*#ori:sel=Landscape,Portrait|Content*#what:sel=Rekap,Detail,Rekap + Detail',vals:{paper:'F4',ori:'Landscape',what:P.tab==='detail'?'Detail':'Rekap'},act:'uppdfgo',ctx:{r},ok:'Make PDF',i:'file'})};
PMOK.uppdfgo=(o,M)=>{const r=M.ctx.r,P=pst(r),kind=xUpKind(r),was=P.tab;S.modal=null;render();
 const tabs=o.what==='Rekap + Detail'?['rekap','detail']:[o.what.toLowerCase()];let html='';
 try{tabs.forEach(t=>{P.tab=t;const h=_upView41(r,kind),i=h.indexOf('<section class="card"');html+='<div class="rp-page">'+(i>=0?h.slice(i):h)+'</div>'})}finally{P.tab=was}
 let st=document.getElementById('xpaper');if(!st){st=document.createElement('style');st.id='xpaper';document.head.appendChild(st)}
 st.textContent='@media print{@page{size:'+XPAPER[o.paper]+' '+o.ori.toLowerCase()+';margin:8mm}#rptprint table{font-size:7pt;border-collapse:collapse}#rptprint th,#rptprint td{padding:2px 4px}#rptprint thead{display:table-header-group}#rptprint .tw{overflow:visible}}';
 rptPrint(html)};

/* ---------- Monthly Salary in three tabs (the user, 03-12-2026): Generate = employees of the month not calculated yet;
 * Processed = the results; Message Error = who failed in the last Generate and why. Generate is off when nobody is left;
 * after posting, Salary Analysis opens the month for checking. ---------- */
const _xPayLoad41t=xPayLoad;xPayLoad=async function(r,P){await _xPayLoad41t.apply(this,arguments);if(XPAY[r][0]!=='Salary')return;
 /* the Editor and List tabs need no candidates: loading them for every employee made a month change slow (the user, 13-12-2026) */
 if(P.tab){P.cand=null;return}
 try{P.cand=await (P._cp||sapi('GET','payroll/candidates?period='+P.per))}catch(e){P.cand=null}P._cp=null;P.csel=P.csel||new Set();P.errs=P.errs||[]};
const _xPay41t=xPay;xPay=function(r){let h=_xPay41t.apply(this,arguments);const P=xp(r);if(XPAY[r][0]!=='Salary'||P.st!=='ok')return h;
 const run=P.runs.find(x=>x.id===P.run),C=P.cand||[],nE=(P.errs||[]).length,vt=P.vt||(run&&run.employees?'proc':'gen');P.vt=vt;
 /* one Generate button, at the top (the user, 04-12-2026): the ticked employees of the Generate tab, or all of them; off when
  * nobody is left to calculate */
 const open41=!run||(!run.is_historical&&['Processed','Posted'].includes(run.status)),on41=xBtn(r,'Add')&&((open41&&(P.cand?C.length>0:!(run&&run.posted===run.employees&&run.employees>0)))||(run&&!run.is_historical&&P.csel.size>0&&C.length>0));
 h=h.replace(/<button[^>]*data-id="generate"[^>]*>[\s\S]*?<\/button>/,()=>B(P.csel.size?'Generate selected ('+P.csel.size+')':'Generate','xpay',{sm:1,p:1,i:'play',r,id:'generate',dis:!on41}));
 if(P.cand&&!C.length)h=h.replace(/(<button[^>]*data-id="generate"[^>]*)>/,'$1 title="Every employee of this month is calculated">');
 /* a payroll without results is not generated yet */
 if(run&&!run.employees)h=h.replace(chipFor(run.status),'').replace('<span class="mut small">0 of 0 posted','<span class="mut small">Not generated yet');
 /* Salary Analysis for checking, once something is posted */
 if(run&&run.posted>0)h=h.replace(/<button[^>]*data-act="xagain"/,m=>B('Salary Analysis','xpsa',{sm:1,i:'chart',r})+m);
 /* select all on the page */
 h=h.replace('<th><span class="mut small">Select</span></th>',()=>'<th><input type="checkbox" data-chg="xpselall" data-r="'+r+'" aria-label="Select all on this page"'+((P.res.rows||[]).length&&(P.res.rows||[]).every(x=>P.sel.has(x.employee_id))?' checked':'')+'></th>');
 const tab=(k,l,n)=>'<button role="tab" aria-selected="'+(vt===k)+'" class="'+(vt===k?'on':'')+'" data-act="xpvt" data-r="'+r+'" data-id="'+k+'">'+esc(l)+'<span class="n">'+n+'</span></button>';
 const tabs='<div class="tabs" role="tablist" style="padding:0 16px">'+tab('gen','Generate',C.length)+tab('proc','Processed',run?run.employees:0)+tab('err','Message Error',nE)+'</div>';
 const i=h.indexOf('<section class="card" style="overflow:hidden">');if(i<0)return h;const head=h.slice(0,i),body=h.slice(i);
 if(vt==='proc')return head+body.replace('<section class="card" style="overflow:hidden">',()=>'<section class="card" style="overflow:hidden">'+tabs);
 const sec=inner=>head+'<section class="card" style="overflow:hidden">'+tabs+inner+'</section>';
 if(vt==='err'){const EA=P.errs||[],eg=xgPage(P,'epg',EA.length);return sec(xTable([['Employee ID'],['Name'],['Message']],EA.slice((eg-1)*XGPS,eg*XGPS).map(x=>{const e=(DB[SRVPDC]||[]).find(y=>String(y.nik)===String(x.employee_no))||{};return '<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(e.nama||'')+'</td><td>'+esc(x.message)+'</td></tr>'}),'No error in the last Generate.')+xgPager(r,'epg',eg,EA.length))}
 const gq=String(P.gq||'').toLowerCase(),CF=gq?C.filter(x=>(x.employee_no+' '+x.full_name).toLowerCase().includes(gq)):C,gg=xgPage(P,'gpg',CF.length),CP=CF.slice((gg-1)*XGPS,gg*XGPS);
 const all=CP.length&&CP.every(x=>P.csel.has(x.employee_no));
 return sec('<div class="tbar"><span class="mut small">'+C.length+' employee(s) of '+esc(pfmt(P.per))+' are not calculated yet'+(P.csel.size?' · '+P.csel.size+' selected':'')+'</span><span class="mut small">Tick employees to generate only them, then click Generate at the top.</span><div class="sin">'+ic('search',16)+'<input data-chg="xgq" data-r="'+r+'" placeholder="NIK or name" value="'+esc(P.gq||'')+'"></div></div>'+
  xTable([['<input type="checkbox" data-chg="xpcall" data-r="'+r+'" aria-label="Select all"'+(all?' checked':'')+'>'],['Employee ID'],['Name'],['Join Date'],['Termination Date'],['Company'],['Organization'],['Job Title'],['Level'],['Location']],
   CP.map(x=>'<tr><td><input type="checkbox" data-chg="xpcsel" data-r="'+r+'" data-id="'+esc(x.employee_no)+'"'+(P.csel.has(x.employee_no)?' checked':'')+'></td><td class="mut">'+esc(x.employee_no)+'</td><td><b style="font-weight:600">'+esc(x.full_name)+'</b></td><td class="small">'+esc(dfmt(x.join_date||''))+'</td><td class="small">'+esc(dfmt(x.resign_date||''))+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td class="small">'+esc(nmOf('/posisi',x.job_title_code)||x.job_title_code||'')+'</td><td>'+esc(x.job_level_code||'')+'</td><td class="small">'+esc(nmOf('/lokasi',x.location_code)||x.location_code||'')+'</td></tr>'),gq?'No employee found.':'Every employee of this month is calculated.')+xgPager(r,'gpg',gg,CF.length))};
/* Generate and Message Error: 25 rows per page, so a month of thousands of employees stays light (the user, 09-12-2026) */
const XGPS=25,xgPage=(P,k,n)=>{const last=Math.max(1,Math.ceil(n/XGPS));P[k]=Math.min(Math.max(1,P[k]||1),last);return P[k]};
const xgPager=(r,k,pg,n)=>n>XGPS?'<div class="tbar">'+B('Previous','xgpg',{sm:1,r,id:k+'|'+(pg-1),dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.ceil(n/XGPS)+' · '+n+' row(s)</span>'+B('Next','xgpg',{sm:1,r,id:k+'|'+(pg+1),dis:pg*XGPS>=n})+'</div>':'';
ACT.xgpg=(id,b)=>{const [k,p]=String(id).split('|');xp(b.dataset.r)[k]=+p;render()};
CHG.xgq=el=>{const P=xp(el.dataset.r);P.gq=el.value;P.gpg=1;render()};
SRVX['/payroll_process']=xPay;
ACT.xpvt=(id,b)=>{xp(b.dataset.r).vt=id;render()};
ACT.xpsa=(id,b)=>{const P=xp(b.dataset.r);const Q=pst('/salary_analysis');Q.per=P.per;go('/salary_analysis')};
Object.assign(CHG,{xpselall:el=>{const P=xp(el.dataset.r);(P.res.rows||[]).forEach(x=>{if(el.checked)P.sel.add(x.employee_id);else P.sel.delete(x.employee_id)});render()},
 xpcsel:el=>{const P=xp(el.dataset.r);if(el.checked)P.csel.add(el.dataset.id);else P.csel.delete(el.dataset.id);render()},
 xpcall:el=>{const P=xp(el.dataset.r),gq=String(P.gq||'').toLowerCase(),CF=(P.cand||[]).filter(x=>!gq||(x.employee_no+' '+x.full_name).toLowerCase().includes(gq)),g=P.gpg||1;CF.slice((g-1)*XGPS,g*XGPS).forEach(x=>{if(el.checked)P.csel.add(x.employee_no);else P.csel.delete(x.employee_no)});render()}});
/* Generate: the selected employees of the Generate tab, the errors kept for Message Error */
PMOK.xgen=(o,M)=>{if(!xgCoPicked().length){toast('Choose at least one company.','err');return}const r=M.ctx.r,P=xp(r),[type]=XPAY[r],run=(P.runs||[]).find(x=>x.id===P.run&&x.period===P.per);
 /* Generate calculates only the employees not calculated yet (the Generate tab); the calculated ones are not touched
  * (the user, 09-12-2026). A month without results yet is generated whole. */
 const emp=type!=='Salary'?[]:P.csel&&P.csel.size?[...P.csel]:run&&run.employees>0&&P.cand?P.cand.map(x=>x.employee_no):[];
 if(type==='Salary'&&run&&run.employees>0&&P.cand&&!emp.length){toast('Every employee of this month is calculated.','err');return}
 const body=Object.assign({type,period:P.per,companies:xgCoPicked(),limit:type==='THR'?1000:XPART},type==='THR'?{code:o.code,cutoff:o.cutoff}:type==='Salary'&&o.cutoff?{cutoff:o.cutoff}:{},emp.length?{employees:emp}:{});
 xDo(r,'Calculating on the server…',async()=>{let n=0,x={next:0};const errs=[];do{x=await sapi('POST','payroll/generate',Object.assign({},body,{after:x.next}));n+=x.employees;(x.errors||[]).forEach(e=>errs.push(e));srvBusy('Calculating…')}while(x.next!=null);x.employees=n;x.errs=errs;return x},
  x=>{P.run=x.id;P.errs=x.errs||[];P.csel=new Set();P.vt=P.errs.length?'err':'proc';return x.employees+' employee(s) calculated.'+(P.errs.length?' '+P.errs.length+' failed: see Message Error.':'')})};
CHG.xpps=el=>{Object.assign(xp(el.dataset.r),{ps:+el.value||25,pg:1});xAgain(el.dataset.r)};
/* Post / Unpost / Ungenerate selected are off when no selected employee is in the status the action needs
 * (the user, 03-12-2026: an unposted employee left Unpost selected active). */
const _xPayLoad41s=xPayLoad;xPayLoad=async function(r,P){await _xPayLoad41s.apply(this,arguments);P.sst=P.sst||{};((P.res||{}).rows||[]).forEach(x=>{P.sst[x.employee_id]=x.status})};
const _xPay41s=xPay;xPay=function(r){let h=_xPay41s.apply(this,arguments);const P=xp(r);if(P.st!=='ok'||!P.sel||!P.sel.size)return h;
 const S=[...P.sel].map(k=>(P.sst||{})[k]),has=s=>S.some(x=>x===s),off=(a,t)=>{h=h.replace(new RegExp('<button([^>]*data-act="xpay"[^>]*data-id="'+a+'"[^>]*)>'),(m,g)=>'<button'+g.replace(/\sdisabled(="[^"]*")?/,'')+' disabled title="'+t+'">')};
 if(!has('Processed')){off('post','None of the selected employees is waiting to be posted');off('ungenerate','Only a calculated, not posted employee can be ungenerated')}
 if(!has('Posted'))off('unpost','None of the selected employees is posted');return h};
SRVX['/payroll_process']=xPay;

/* One THR name serves every year, as in Blue: the cut-off date is given at Generate, not in THR Setup (the user, 04-12-2026).
 * The default is the date of this THR already calculated in this month, else the date of an old THR name of the same year. */
function xThrCode(P,T){const run=(P.runs||[]).find(x=>x.id===P.run&&x.period===P.per);return run&&T.some(t=>t.data.kode===run.code)?run.code:T[0]?T[0].data.kode:''}
/* the THR date and the proportional days of a THR run, as chosen at Generate (findings of THR, 12-12-2026) */
function xThrInfo(run){if(!run||run.type!=='THR'||!run.employees)return '';const o=run.thr_opt||{};
 return (run.cutoff_date?' · THR date '+esc(dfmt(String(run.cutoff_date).slice(0,10))):'')+(o.by?' · Service Period by '+esc(o.by)+(o.by==='Date'?' · proportional days '+esc(String(o.days||365)):''):'')+(o.pph!=null?' · PPh 21 '+(o.pph?'Yes':'No'):'')}
/* the proportional days: of the THR Name, else the days of the year of the THR date (365, or 366 in a leap year) */
function xThrDays(t,cut){const d=+((t&&t.data.prop_days)||0);if(d>0)return d;const y=+String(cut||'').slice(0,4);return y&&((y%4===0&&y%100!==0)||y%400===0)?366:365}
function xThrCut(P,T){const code=xThrCode(P,T),run=(P.runs||[]).find(x=>x.period===P.per&&x.code===code),t=T.find(x=>x.data.kode===code),old=String((t&&(t.data.tgl_thr||t.data.cutoff))||'');
 return run&&run.cutoff_date?String(run.cutoff_date).slice(0,10):old.slice(0,4)===String(P.per).slice(0,4)?old.slice(0,10):''}
/* the selected employees show only the next steps of their own sequence (the user, 15-12-2026): Generate → Post → transfer Upah →
 * payment Upah → transfer and payment of each other wage type (Non Upah, IK), and back in the reverse order: cancel the other
 * types → cancel payment Upah → cancel transfer Upah → Unpost → Ungenerate (wage types: the user, 16-12-2026) */
function xSelKeys(P,run,thr){const K=new Set();
 const MAIN=wtMain(),OT=thr?[]:wtOtherParts(run).map(x=>x.code);
 for(const id of P.sel){const st=(P.sst||{})[id],p=(P.spay||{})[id]||{},u=p[MAIN]||p.All,has=OT.filter(c=>p[c]);
  if(st==='Processed'){K.add('post');K.add('ungenerate');continue}
  if(st!=='Posted')continue;
  if(has.length){has.forEach(c=>{if(p[c]==='Transferred'){K.add('pay~'+c);K.add('cancel-transfer~'+c)}else{K.add('cancel-payment~'+c);if(wtPartPaid(run,c))K.add('bank~'+c)}});
   if(u&&u!=='Transferred'){OT.filter(c=>!p[c]).forEach(c=>K.add('transfer~'+c));if(run.status==='Paid')K.add('bank')}continue}
  if(!u){K.add('unpost');if(['Posted','Transferred','Paid'].includes(run.status))K.add('transfer');continue}
  if(u==='Transferred'){K.add('pay');K.add('cancel-transfer');continue}
  K.add('cancel-payment');if(run.status==='Paid')K.add('bank');if(!thr&&['Transferred','Paid'].includes(run.status))OT.forEach(c=>K.add('transfer~'+c))}
 return K}
const _xPaySeq=xPay;xPay=function(r){const h=_xPaySeq.apply(this,arguments),P=xp(r);if(P.st!=='ok'||!P.sel||!P.sel.size)return h;
 const run=(P.runs||[]).find(x=>x.id===P.run);if(!run||run.is_historical)return h;const K=xSelKeys(P,run,XPAY[r][0]==='THR');
 return h.replace(/<button\b[^>]*>[\s\S]*?<\/button>/g,m=>{if(!/data-act="xpay"/.test(m))return m;const id=(m.match(/data-id="([^"]+)"/)||[])[1];return id==='generate'||K.has(id)?m:''})};
const _xPayLoadSeq=xPayLoad;xPayLoad=async function(r,P){await _xPayLoadSeq.apply(this,arguments);P.spay=P.spay||{};((P.res||{}).rows||[]).forEach(x=>{P.spay[x.employee_id]=x.payment||{}})};
Object.keys(XPAY).forEach(r=>{SRVX[r]=xPay});
/* one button for Prepare transfer + Confirm payment, and one for Cancel payment + Cancel transfer; each wage type stays apart
 * (the user, 15-12-2026). A month left half way (transferred, not paid) still shows Confirm payment and Cancel transfer */
function xBoth(r,steps,more){const P=xp(r),run=P.runs.find(x=>x.id===P.run),sel=P.sel.size?[...P.sel]:null;
 return xDo(r,'Working on the server…',async()=>{let v=run.version,last=null;for(const s of steps){last=await sapi('POST','payroll/runs/'+run.id+'/'+s,Object.assign({version:v},sel?{employees:sel}:{},more||{}));v=last.version}return last},x=>x.employees+' employee(s). Status: '+x.status+'.')}
const _xpayBoth=ACT.xpay;ACT.xpay=(id,b)=>{const pm=id.match(/^(.+?)(~[^~]+)?$/),base=pm[1],sfx=pm[2]||'';
 if(base==='transferpay'){_xpayBoth('transfer'+sfx,b);if(S.modal&&S.modal.ctx){S.modal.t=String(S.modal.t).replace('Prepare transfer','Transfer & pay');S.modal.ok='Transfer & pay';S.modal.ctx=Object.assign({},S.modal.ctx,{both:1});render()}return}
 if(base==='cancelboth'){_xpayBoth('cancel-payment'+sfx,b);if(S.modal){S.modal.t=String(S.modal.t).replace('Cancel payment','Cancel payment & transfer');S.modal.b='The payment and the prepared transfer are canceled. After that the results can be unposted.';S.modal.ok='Cancel payment & transfer';S.modal.both=1;render()}return}
 return _xpayBoth(id,b)};
const _pmBoth=PMOK.xpaydate;PMOK.xpaydate=(o,M)=>{if(!(M.ctx&&M.ctx.both))return _pmBoth(o,M);xBoth(M.ctx.r,['transfer','pay'],Object.assign({date:o.date},M.ctx.pc?{part:M.ctx.pc}:{}))};
const _okBoth=ACT.xpayok;ACT.xpayok=(id,b)=>{const M=S.modal||{};if(!M.both)return _okBoth(id,b);xBoth(M.r||b.dataset.r,['cancel-payment','cancel-transfer'],M.pc?{part:M.pc}:undefined)};
const _xPayBothV=xPay;xPay=function(r){const h=_xPayBothV.apply(this,arguments);
 return h.replace(/<button\b[^>]*>[\s\S]*?<\/button>/g,m=>{if(!/data-act="xpay"/.test(m))return m;
  if(/data-id="transfer(~[^"]+)?"/.test(m))return m.replace(/data-id="transfer/,'data-id="transferpay').replace('Prepare transfer','Transfer &amp; pay');
  if(/data-id="cancel-payment(~[^"]+)?"/.test(m))return m.replace(/data-id="cancel-payment/,'data-id="cancelboth').replace('Cancel payment','Cancel payment &amp; transfer');return m})};
Object.keys(XPAY).forEach(r=>{SRVX[r]=xPay});
/* a transferred or paid month shows only the next step and the step back (the user, 15-12-2026):
 * Transfer & pay Upah → Transfer & pay each other wage type (Non Upah, IK); back: those first, then Cancel payment & transfer Upah.
 * A step left half way (transferred, not paid) shows Confirm payment and Cancel transfer of that part. Generate only for the
 * employees ticked in the Generate tab */
function xWholeKeys(run,thr){const K=new Set(),st=run.status;
 if(st==='Transferred'){K.add('pay');K.add('cancel-transfer');return K}
 if(st!=='Paid')return null;K.add('bank');
 if(thr){K.add('cancelboth');return K}
 const O=wtOtherParts(run);if(!O.some(p=>p.transfer_date))K.add('cancelboth');
 O.forEach(p=>{const s='~'+p.code;if(!p.transfer_date)K.add('transferpay'+s);else if(!p.payment_date){K.add('pay'+s);K.add('cancel-transfer'+s)}else{K.add('cancelboth'+s);K.add('bank'+s)}});
 return K}
const _xPayWhole=xPay;xPay=function(r){const h=_xPayWhole.apply(this,arguments),P=xp(r);if(P.st!=='ok')return h;
 const run=(P.runs||[]).find(x=>x.id===P.run);if(!run||run.is_historical)return h;
 const sel=P.sel&&P.sel.size,K=sel?null:xWholeKeys(run,XPAY[r][0]==='THR'),gen=P.csel&&P.csel.size>0;if(!K&&!sel)return h;
 return h.replace(/<button\b[^>]*>[\s\S]*?<\/button>/g,m=>{if(!/data-act="xpay"/.test(m))return m;const id=(m.match(/data-id="([^"]+)"/)||[])[1];
  if(id==='generate')return gen?m:'';return !K||K.has(id)?m:''})};
Object.keys(XPAY).forEach(r=>{SRVX[r]=xPay});

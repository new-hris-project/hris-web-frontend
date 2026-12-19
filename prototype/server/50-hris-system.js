/* ===== The last menus of port 3100 that were not connected (the user, 03-12-2026) =====
 * User Access and Roles open the User Manager (users / user groups are kept there on the server).
 * C&B Diary lists the postings of salary and job changes from the audit trail.
 * Performance Allowance, Prorate & Leave Travel Check reads the calculated month from the server.
 * Backup & Environment shows this installation and makes a database backup on the server.
 * Migration Checklist uses the screen of port 3100 with the masters that are read from the server. */
['/user_access','/access_role'].forEach(r=>{SRVX[r]=p=>{xp(XADM).tab=p==='/access_role'?'groups':'users';setTimeout(()=>{if(S.v===p)go(XADM)},0);return srvWait(p)}});

/* ---------- Audit Trail: one menu with the tabs All Activity and C&B Diary (the user, 16-12-2026) ----------
   Each tab has its own right in User Access: All Activity = /audit_trail ("Audit Trail › All Activity"), C&B Diary = /trn_cnb_diary
   ("Audit Trail › C&B Diary", the right of the old menu C&B Diary Log, so no role gains or loses anything). The menu shows when the
   user has one of them. The server checks the same (audit-logs: tab=cnb needs /trn_cnb_diary and reads only the diary).
   The old route /trn_cnb_diary opens Audit Trail on the C&B Diary tab. */
const XCNB='/trn_cnb_diary',xAudR=r=>{const M=SRV.me&&SRV.me.menus;return M===null||!!(M||{})[r]};
const xAudT=()=>SRV.me?[['all','All Activity',XAUD],['cnb','Payroll Log',XCNB]].filter(t=>xAudR(t[2])):[];
{const _cm=canMenu;canMenu=function(r){return r===XAUD&&SRV.me?xAudT().length>0:_cm.apply(this,arguments)}}
SRVX[XAUD]=r=>{const T=xAudT(),P=xp(r);if(!T.length)return ph('Audit Trail','')+'<div class="card empty">You have no access to this.</div>';if(!T.some(t=>t[0]===P.tab))P.tab=T[0][0];
 return ph('Audit Trail',P.tab==='cnb'?'Payroll Log: postings of salary and job changes (PCN, Personal Salary, Salary Adjustment, New Employee), newest first':'Nobody can change or delete the audit. Salaries and passwords are not shown.')+
  '<div class="tabs" role="tablist" style="margin:0 0 14px">'+T.map(t=>'<button role="tab" aria-selected="'+(P.tab===t[0])+'" class="'+(P.tab===t[0]?'on':'')+'" data-act="xaudtab" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+
  (P.tab==='cnb'?xDiaryHtml():xAudAll(r))};
ACT.xaudtab=id=>{xp(XAUD).tab=id==='cnb'?'cnb':'all';render()};
SRVX[XCNB]=r=>{xp(XAUD).tab='cnb';setTimeout(()=>{if(S.v===r)go(XAUD)},0);return srvWait(r)};

/* ---------- the C&B Diary tab ---------- */
const XDIARY={'/employee_movement':'Personnel Change (PCN)','/trn_personal_salary':'Personal Salary','/ScreenSalaryAdjustment':'Salary Adjustment','/new_employee':'New Employee'};
/* the server sends one page of 25 with the total; the search is done by the server (number, detail, user, action, model)
   (up to 2,000 log rows were read at once before, 1.8 MB, 09-12-2026) */
const XDACT='Post,Unpost,Approve,Unapprove,Cancel,Reject,Add,Upload',XDPS=25;
const xdQ=q=>'audit-logs?tab=cnb&routes='+encodeURIComponent(Object.keys(XDIARY).join(','))+'&actions='+XDACT+(q?'&search='+encodeURIComponent(q)+'&search_routes='+encodeURIComponent(Object.keys(XDIARY).filter(k=>XDIARY[k].toLowerCase().includes(q.toLowerCase())).join(',')):'');
function xDiaryHtml(){const r=XCNB,P=xp(r),q=(P.q||'').trim(),key=q+'#'+(P.pg||1);
 if(P.key!==key&&P.busy!==key){P.busy=key;sapi('GET',xdQ(q)+'&page='+(P.pg||1)+'&limit='+XDPS).then(d=>{P.res=d;P.key=key;delete P.err},e=>{P.err=e.message;P.key=key}).then(()=>{if(P.busy===key)P.busy='';if(S.v===XAUD&&!S.modal)render()})}
 if(!P.res)return P.err?'<div class="banner" role="alert">'+esc(P.err)+'</div>':'<div class="card empty" role="status">Loading from the server…</div>';
 const tot=+P.res.total||0,PS=XDPS,pg=Math.min(P.pg||1,Math.max(1,Math.ceil(tot/PS))),show=P.res.rows,R={length:tot};
 const val=v=>v==null?'':typeof v==='object'?Object.entries(v).filter(([k])=>!/^(__|version)/.test(k)).slice(0,6).map(([k,x])=>k+': '+(typeof x==='object'?JSON.stringify(x):x)).join(' · '):String(v);
 return '<section class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('search',16)+'<input data-chg="xdq" placeholder="Search number, employee, user…" value="'+esc(P.q||'')+'"></div><span class="mut small">'+R.length+' record(s)</span>'+B('Download Excel','xdxl',{sm:1,i:'download'})+'</div>'+
  xTable([['Date'],['Model'],['Action'],['Record'],['Before'],['After'],['By']],show.map(x=>'<tr><td class="nowrap">'+esc(String(x.occurred_at||'').slice(0,16))+'</td><td>'+esc(XDIARY[x.route]||x.route)+'</td><td>'+esc(x.action)+'</td><td>'+esc(x.record||'')+(x.detail?'<div class="mut small">'+esc(x.detail)+'</div>':'')+'</td><td class="small">'+esc(val(x.before_value))+'</td><td class="small">'+esc(val(x.after_value))+'</td><td>'+esc(x.user_name||x.user_code||'')+'</td></tr>'),'No postings yet.')+
  '<div class="tbar">'+B('Previous','xcdpg',{sm:1,id:pg-1,dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.max(1,Math.ceil(R.length/PS))+'</span>'+B('Next','xcdpg',{sm:1,id:pg+1,dis:pg*PS>=R.length})+'</div></section>'}
CHG.xdq=el=>{const P=xp(XCNB);P.q=el.value;P.pg=1;render()};
/* own name: "xdpg" is the pager of Personal Data Change (75-hris-pagination.js), so Next did nothing here (09-12-2026) */
ACT.xcdpg=id=>{xp(XCNB).pg=Math.max(1,+id||1);render()};
/* the Excel reads every row of the search when it is clicked, 200 per request */
ACT.xdxl=()=>{const P0=xp(XCNB),q=(P0.q||'').trim();srvWork('Reading the log…',async()=>{const P={rows:[]};
  try{for(let p=1;p<=500;p++){const d=await sapi('GET',xdQ(q)+'&page='+p+'&limit=200');P.rows=P.rows.concat(d.rows);if(!d.rows.length||P.rows.length>=d.total)break}}catch(e){return ()=>toast(esc(e.message),'err')}
  return ()=>offerCsv('Audit Trail - Payroll Log',toCsv(['Date','Model','Action','Record','Detail','By'],(P.rows||[]).map(x=>[String(x.occurred_at||'').slice(0,16),XDIARY[x.route]||x.route,x.action,x.record||'',x.detail||'',x.user_name||''])))}).then(f=>f&&f())};

/* ---------- Performance Allowance, Prorate & Leave Travel Check ---------- */
const XRC='/payroll_rule_check';
SRVX[XRC]=r=>{const P=xp(r);P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));
 if(!xLoad(r,async p=>{p.d=await sapi('GET','payroll/rule-check?period='+p.per)}))return xWait(r,'Performance Allowance, Prorate & Leave Travel Check');
 const d=P.d||{rows:[]},q=(P.q||'').toLowerCase(),f=P.f||'',pc=v=>v==null?'–':(Math.round(+v*10000)/100)+'%';
 const R=d.rows.filter(x=>(!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q))&&(!f||(f==='pr'&&+x.share<1)||(f==='carry'&&+x.carry>0)||(f==='def'&&x.deferred)||(f==='sp'&&+x.warning>0)||(f==='bpc'&&+x.bpc>0)));
 const PS=25,pg=Math.min(P.pg||1,Math.max(1,Math.ceil(R.length/PS))),show=R.slice((pg-1)*PS,pg*PS);
 const F=[['','All'],['pr','Prorated'],['carry','Carried from last month'],['def','Paid next month'],['sp','Warning-letter deduction'],['bpc','Leave travel (BPC) paid']];
 return ph('Performance Allowance, Prorate & Leave Travel Check','The calculated month on the server: share of the month, TP / IK rate, warning-letter deduction and the amounts paid')+
  '<div class="card tbar" style="margin-bottom:16px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xrcper" value="'+esc(P.per)+'"></label><label class="row small" style="gap:6px">Show<select data-chg="xrcf">'+F.map(o=>'<option value="'+o[0]+'"'+(o[0]===f?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label><div class="sin">'+ic('search',16)+'<input data-chg="xrcq" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div>'+
  '<span class="mut small">'+(d.run?'Run '+esc(d.run.code)+' · '+esc(d.run.status):'No salary run for this month yet')+' · '+R.length+' employee(s)</span>'+B('Download Excel','xrcxl',{sm:1,i:'download'})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Employee ID'],['Name'],['Join'],['Termination'],['Share of month',1],['Carried',1],['Next month'],['TP rate',1],['IK rate',1],['Warning',1],['TP paid',1],['IK paid',1],['BPC paid',1]],
   show.map(x=>'<tr><td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td class="nowrap">'+esc(dfmt(x.join_date||''))+'</td><td class="nowrap">'+esc(x.resign_date?dfmt(x.resign_date):'')+'</td><td class="r">'+pc(x.share)+'</td><td class="r">'+(+x.carry?pc(x.carry):'')+'</td><td>'+(x.deferred?'Yes':'')+'</td><td class="r">'+pc(x.tp_rate)+'</td><td class="r">'+pc(x.ik_rate)+'</td><td class="r">'+(+x.warning?pc(x.warning):'')+'</td><td class="r">'+xAmt(x.tp)+'</td><td class="r">'+xAmt(x.ik)+'</td><td class="r">'+xAmt(x.bpc)+'</td></tr>'),d.run?'No employee matches.':'Generate the Monthly Salary of this month first.')+
  '<div class="tbar">'+B('Previous','xrcpg',{sm:1,id:pg-1,dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.max(1,Math.ceil(R.length/PS))+'</span>'+B('Next','xrcpg',{sm:1,id:pg+1,dis:pg*PS>=R.length})+'</div></section>'};
CHG.xrcper=el=>{const P=xp(XRC);if(!/^\d{4}-\d\d$/.test(el.value))return;P.per=el.value;P.st='';P.pg=1;render()};
CHG.xrcf=el=>{const P=xp(XRC);P.f=el.value;P.pg=1;render()};
CHG.xrcq=el=>{const P=xp(XRC);P.q=el.value;P.pg=1;render()};
ACT.xrcpg=id=>{xp(XRC).pg=+id;render()};
ACT.xrcxl=()=>{const P=xp(XRC),R=(P.d||{rows:[]}).rows;offerCsv('Payroll rule check '+P.per,toCsv(['Employee ID','Name','Join Date','Termination Date','Share of month','Carried','Paid next month','TP rate','IK rate','Warning deduction','TP paid','IK paid','BPC paid'],R.map(x=>[x.employee_no,x.full_name,x.join_date||'',x.resign_date||'',x.share,x.carry,x.deferred?'Yes':'',x.tp_rate,x.ik_rate,x.warning,x.tp,x.ik,x.bpc])))};

/* ---------- Backup & Environment ---------- */
const XBK='/uat_data';
SRVX[XBK]=r=>{if(!xAdm())return ph('Backup & Environment','')+'<div class="card empty">Only for the Administrator.</div>';
 if(!xLoad(r,async P=>{P.i=await sapi('GET','system/info')}))return xWait(r,'Backup & Environment');
 const i=xp(r).i,c=i.counts||{},kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB',kv=(k,v)=>'<tr><td class="mut">'+k+'</td><td><b>'+esc(String(v??''))+'</b></td></tr>';
 return ph('Backup & Environment','This installation of HRIS and the backups of its database')+
  '<div class="grid g2" style="gap:16px"><section class="card"><div class="tbar"><b>Environment</b></div><div class="tw"><table>'+kv('Environment',i.environment)+kv('Database',i.database)+kv('Server time',i.time)+kv('PHP / Laravel',i.php+' / '+i.laravel)+kv('Employees (active)',fmtN(c.employees||0)+' ('+fmtN(c.active_employees||0)+')')+kv('Master records',fmtN(c.masters||0))+kv('Transactions',fmtN(c.transactions||0))+kv('Users',fmtN(c.users||0))+kv('Last salary month',i.last_payroll||'–')+'</table></div></section>'+
  /* on IT's server IT makes the backups: only the date of the last one (the user, 04-12-2026) */
  (i.can_backup===false?'<section class="card"><div class="tbar"><b>Database backups</b></div><div class="tw"><table>'+kv('Last backup',i.last_backup||'No backup found')+'</table></div><p class="mut small" style="margin:10px 16px">IT makes the backups of the database on the server, on a schedule, and keeps them outside this server. Ask IT when a backup is older than one day.</p></section></div>':
  '<section class="card"><div class="tbar"><b>Database backups</b>'+B('Make a backup now','xbkgo',{sm:1,p:1,i:'download'})+'</div><p class="mut small" style="margin:0 16px 10px">The backup is a copy of the whole database, kept in the backup folder of the server. Salary amounts stay encrypted in it, so it can only be restored together with the salary key of this installation. Only the local UAT installation has this button; on the server IT makes the backups.</p>'+
  xTable([['File'],['Made on'],['Size',1],['']],(i.backups||[]).map(b=>'<tr><td>'+esc(b.file)+'</td><td class="nowrap">'+esc(b.at)+'</td><td class="r">'+kb(b.size)+'</td><td><a class="btn sm" href="/hris-api/system/backups/'+encodeURIComponent(b.file)+'" download>Download</a></td></tr>'),'No backup yet.')+'</section></div>')};
ACT.xbkgo=()=>xDo(XBK,'Making the backup…',()=>sapi('POST','system/backup',{}),x=>'Backup '+x.file+' is made.');

/* ---------- Migration Checklist ---------- */
if(typeof MIG!=='undefined'&&CFG[MIG])SRVX[MIG]=r=>{const f=V[CFG[r].t];return f?f(r):srvLock(r)};

/* ---------- PPh21 Final in the way of Blue (the user, 03-12-2026) ----------
 * Tabs Processable / Un-Processable / Process Result. Only employees who really need it are listed: a termination posted
 * after the payroll of its month that is not final yet. Who is already final, or whose month is not generated yet (it is
 * calculated as final when it is generated), is not listed. Reload reads the server again. */
SRVX[XFIN]=r=>{const P=xp(r),sub='Final PPh 21 of employees whose termination was posted after the payroll of that month. Payroll, payments and THR do not change.';
 if(!xLoad(r,async p=>{p.cases=await sapi('GET','payroll/final/cases');p.done=await sapi('GET','payroll/final')}))return xWait(r,'PPh21 Final',sub);
 const skip=c=>/^Already calculated as final|is not generated yet/.test(c.why||''),C=P.cases.filter(c=>!skip(c)),ok=C.filter(c=>!c.why),bad=C.filter(c=>c.why),hid=P.cases.length-C.length,tab=P.ft||'ok';
 const tabs='<div class="row" style="gap:6px;margin-bottom:14px">'+[['ok','Processable ('+ok.length+')'],['bad','Un-Processable ('+bad.length+')'],['res','Process Result ('+P.done.length+')']].map(x=>B(x[1],'xftab',{sm:1,p:tab===x[0],id:x[0]})).join('')+B('Reload','xfrel',{sm:1,i:'refresh'})+'</div>';
 const note=hid?'<p class="mut small" style="margin:0 0 12px">'+hid+' termination(s) are not listed: they are already final, or their month is not generated yet (then the payroll calculates them as final).</p>':'';
 let h='';
 if(tab==='ok'){const all=ok.length&&ok.every(c=>P.sel.has(c.id));
  h='<section class="card" style="overflow:hidden"><div class="tbar"><b>Processable employees</b>'+B('Process selected','xfin',{sm:1,p:1,dis:!P.sel.size||!xBtn(r,'Post')})+B('Process all','xfall',{sm:1,dis:!ok.length||!xBtn(r,'Post')})+'</div>'+
   xTable([['<input type="checkbox" data-chg="xfsall" aria-label="Select all"'+(all?' checked':'')+'>'],['Employee ID'],['Name'],['Join date'],['Termination date'],['Last salary month']],ok.map(c=>'<tr><td><input type="checkbox" data-chg="xpsel" data-r="'+r+'" data-id="'+c.id+'" aria-label="Select '+esc(c.full_name)+'"'+(P.sel.has(c.id)?' checked':'')+'></td><td class="mut">'+esc(c.employee_no)+'</td><td>'+esc(c.full_name)+'</td><td>'+esc(dfmt(c.join_date||''))+'</td><td>'+esc(dfmt(c.resign_date))+'</td><td>'+esc(pfmt(c.period))+'</td></tr>'),'Nobody needs a PPh21 Final now.')+'</section>'}
 else if(tab==='bad')h='<section class="card" style="overflow:hidden"><div class="tbar"><b>Un-Processable employees</b><span class="mut small">Fix the reason first, then press Reload.</span></div>'+xTable([['Employee ID'],['Name'],['Termination date'],['Month'],['Reason']],bad.map(c=>'<tr><td class="mut">'+esc(c.employee_no)+'</td><td>'+esc(c.full_name)+'</td><td>'+esc(dfmt(c.resign_date))+'</td><td>'+esc(pfmt(c.period))+'</td><td class="small">'+esc(c.why)+'</td></tr>'),'None.')+'</section>';
 else h='<section class="card" style="overflow:hidden"><div class="tbar"><b>Process Result</b><span class="mut small">Cancel undoes one result; the employee can be processed again.</span></div>'+xTable([['Employee ID'],['Name'],['Month'],['Method'],['PPh 21 before',1],['PPh 21 final',1],['Difference',1],['Note'],['']],P.done.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(pfmt(x.period))+'</td><td>'+esc(x.method+' · '+x.reason)+'</td><td class="r">'+xAmt(x.before.pph)+'</td><td class="r">'+xAmt(x.after.pph)+'</td><td class="r">'+xAmt(x.after.pph-x.before.pph)+'</td><td class="small">'+esc([x.outdated?'The paid data changed: cancel and process again':'',x.gap?'Check income before '+x.gap:''].filter(Boolean).join('. '))+'</td><td>'+B('Cancel','xfinx',{sm:1,id:x.id+'|'+x.version,dis:!xBtn(r,'Unpost')})+'</td></tr>'),'No result yet.')+'</section>';
 return ph('PPh21 Final',sub)+tabs+note+h};
ACT.xftab=id=>{xp(XFIN).ft=id;render()};
ACT.xfrel=()=>{const P=xp(XFIN);P.st='';P.sel=new Set();render()};
CHG.xfsall=el=>{const P=xp(XFIN),ok=(P.cases||[]).filter(c=>!c.why);P.sel=el.checked?new Set(ok.map(c=>c.id)):new Set();render()};
ACT.xfall=()=>{const P=xp(XFIN);P.sel=new Set((P.cases||[]).filter(c=>!c.why).map(c=>c.id));ACT.xfin()};

/* ---------- PPh-21 Employee Define (concept of Blue, the user, 03-12-2026) ----------
 * One list of all employees with their tax data: PTKP, NPWP, PPh method (template) and KPP, in force today.
 * Tab "Not Define" shows who misses one of them. A click opens one form that saves the three records from a start date
 * (the record before ends the day before). The menus Employee PTKP, Employee PPh Method and Employee KPP open this list. */
const XKC='/employee_kpp',XED='/employee_ptkp',XEDK={PTKP:'/ptkp',PPH_TEMPLATE:'/pph_template',KPP:'/kpp'},XEDL={PTKP:'PTKP',PPH_TEMPLATE:'PPh Method (Template)',KPP:'KPP',LINK_PAYROLL:'Link to Payroll'};
['/employee_template_pph'].forEach(r=>{SRVX[r]=p=>{setTimeout(()=>{if(S.v===p)go(XED)},0);return srvWait(p)}});
const xEdName=(kind,c)=>{const m=(DB[XEDK[kind]]||[]).find(x=>String(x.kode)===String(c));return c?(c+(m&&m.nama?' - '+m.nama:'')):''};
SRVX[XED]=r=>{if(!SRV.loaded[SRVPDC]){srvLoad(SRVPDC).then(()=>{if(S.v===r)render()});return srvWait(r)}
 if(!xLoad(r,async P=>{P.cur=await sapi('GET','employees/assignments?kinds=PTKP,PPH_TEMPLATE,KPP,LINK_PAYROLL&latest=1');P.nm=await sapi('GET','employees/npwp-missing').catch(()=>[])}))return xWait(r,'PPh-21 Employee Define');
 const P=xp(r),cur=P.cur||{},tab=P.et||'all',q=(P.q||'').toLowerCase(),st=P.es===undefined?'Active':P.es,co=P.ec||'';
 const rec=(k,e)=>(cur[k]||{})[e.nik],xEnd=e=>{const x=['PTKP','PPH_TEMPLATE','KPP'].map(k=>rec(k,e)).find(x=>x&&x.effective_to);return x?x.effective_to:''},miss=e=>['PTKP','PPH_TEMPLATE','KPP'].filter(k=>!rec(k,e)).map(k=>XEDL[k]).concat(e.npwp?[]:['NPWP']);
 const all=(DB[SRVPDC]||[]).filter(e=>(!st||e.status===st)&&(!co||e.kode_perusahaan===co)&&(!q||(e.nik+' '+e.nama).toLowerCase().includes(q)));
 const nd=all.filter(e=>['PTKP','PPH_TEMPLATE','KPP'].some(k=>!rec(k,e))),nmS=new Set((P.nm||[]).map(x=>String(x.employee_no))),nm=all.filter(e=>nmS.has(String(e.nik))),R=tab==='nd'?nd:tab==='nm'?nm:all,PS=pgSize(r),pg=Math.min(P.pg||1,Math.max(1,Math.ceil(R.length/PS))),show=R.slice((pg-1)*PS,pg*PS);
 const cos=[...new Set((DB[SRVPDC]||[]).map(e=>e.kode_perusahaan).filter(Boolean))].sort();
 const tabs='<div class="row" style="gap:6px;margin-bottom:14px">'+[['all','Status ('+all.length+')'],['nd','Not Define ('+nd.length+')'],['nm','NPWP Missing ('+nm.length+')']].map(x=>B(x[1],'xedtab',{sm:1,p:tab===x[0],id:x[0]})).join('')+B('Reload','xedrel',{sm:1})+'</div>'+
  /* O-11 (the user, 19-12-2026): KTP as NPWP = No without an NPWP is not refused on save; a warning and this list */
  (tab==='nm'?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Employees with KTP as NPWP = No and no NPWP. Saving is not refused; fill the NPWP of each employee (click the row).</span></div>':'');
 return ph('PPh-21 Employee Define','The tax data of each employee in force today (or the last one): PTKP, NPWP, PPh method and KPP. End Date: filled when a termination is posted. Click an employee to change it from a start date.')+tabs+
  '<section class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('srch',16)+'<input data-chg="xedq" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div>'+
  '<label class="row small" style="gap:6px">Company<select data-chg="xedco"><option value="">All</option>'+cos.map(c=>'<option'+(c===co?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label>'+
  '<label class="row small" style="gap:6px">Employee<select data-chg="xedst">'+[['Active','Active'],['Inactive','Inactive'],['','All']].map(o=>'<option value="'+o[0]+'"'+(o[0]===st?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+B('Download Excel','xedxl',{sm:1,i:'download'})+'</div>'+
  (P.xl=R,'')+xTable([['Employee ID'],['Name'],['Company']].concat(XEDJOB.map(j=>[j[0]]),[['PTKP'],['NPWP'],['PPh Method'],['Tax Method'],['KPP'],['Link to Payroll'],['PPh Start Date'],['PPh End Date'],['Foreign Labour'],['Gender'],tab==='nd'?['Not defined']:['']]),show.map(e=>{const p=rec('PTKP',e),t=rec('PPH_TEMPLATE',e),k=rec('KPP',e);
   return '<tr class="click" data-act="xedopen" data-id="'+esc(e.nik)+'" style="cursor:pointer"><td class="mut">'+esc(e.nik)+'</td><td>'+esc(e.nama)+'</td><td>'+esc(e.kode_perusahaan||'')+'</td>'+XEDJOB.map(j=>'<td class="nowrap">'+esc(xEdJob(e,j))+'</td>').join('')+'<td>'+esc(p?p.code:'')+'</td><td>'+esc(e.npwp||'')+'</td><td>'+esc(t?xEdName('PPH_TEMPLATE',t.code):'')+'</td><td>'+esc(t?xEdTm(t.code):'')+'</td><td>'+esc(k?xEdName('KPP',k.code):'')+'</td><td>'+(((rec('LINK_PAYROLL',e)||{}).code)==='No'?'No':'Yes')+'</td><td class="nowrap">'+esc(xEdStart(t,p)?dfmt(xEdStart(t,p)):'')+'</td><td class="nowrap">'+esc(xEnd(e)?dfmt(xEnd(e)):'')+'</td><td>'+(e.tenaga_asing==='Yes'?'Yes':'No')+'</td><td>'+esc(e.jenis_kelamin||'')+'</td><td class="small">'+(tab==='nd'?'<span class="err">'+esc(miss(e).join(', '))+'</span>':'')+'</td></tr>'}),tab==='nd'?'Every employee is defined.':'No employee matches.')+
  pgBar37(r,R.length,PS,pg)+'</section>'};
const pgBar37=(r,n,PS,pg)=>'<div class="tbar"><label class="row small" style="gap:6px">Rows<select data-chg="xedps" data-r="'+r+'">'+PGSZ.map(v=>'<option'+(v===PS?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+B('Previous','xedpg',{sm:1,id:pg-1,dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.max(1,Math.ceil(n/PS))+' · '+n+' employee(s)</span>'+B('Next','xedpg',{sm:1,id:pg+1,dis:pg*PS>=n})+'</div>';
ACT.xedtab=id=>{const P=xp(XED);P.et=id;P.pg=1;render()};
ACT.xedrel=()=>{xp(XED).st='';render()};
ACT.xedpg=id=>{xp(XED).pg=+id;render()};
CHG.xedps=el=>{pst(XED).ps=+el.value;xp(XED).pg=1;render()};
CHG.xedq=el=>{const P=xp(XED);P.q=el.value;P.pg=1;render()};
CHG.xedco=el=>{const P=xp(XED);P.ec=el.value;P.pg=1;render()};
CHG.xedst=el=>{const P=xp(XED);P.es=el.value;P.pg=1;render()};
/* A5-32 (19-12-2026): the job of the employee in the list and the Excel; A5-35: the Excel has the rows of the list as filtered (tab, status, company, search) */
const XEDJOB=[['Job Title','kode_posisi','posisi'],['Work Location','kode_lokasi_fisik','lokasi_fisik'],['Payroll Location','kode_lokasi_payroll','lokasi_payroll'],['Employment Type','kode_tipe_karyawan','tipe_karyawan'],['Department','kode_department','department'],['Job Level','kode_tingkat_jabatan','tingkat_jabatan']];
const xEdJob=(e,j)=>{const c=e[j[1]]||'',n=e[j[2]]||'';return c?c+(n&&n!==c?' - '+n:''):''};
ACT.xedxl=()=>{const P=xp(XED),cur=P.cur||{},rec=(k,e)=>(cur[k]||{})[e.nik];offerCsv('PPh-21 Employee Define',toCsv(['Employee ID','Name','Company','Company Name'].concat(XEDJOB.map(j=>j[0]),['Status','PTKP','NPWP','PPh Method','Tax Method','KPP','KPP Name','Link to Payroll','PPh Start Date','PPh End Date','Foreign Labour','Gender']),(P.xl||[]).map(e=>{const p=rec('PTKP',e),t=rec('PPH_TEMPLATE',e),k=rec('KPP',e),en=[p,t,k].find(x=>x&&x.effective_to);return [e.nik,e.nama,e.kode_perusahaan||'',nmOf('/perusahaan',e.kode_perusahaan)||''].concat(XEDJOB.map(j=>xEdJob(e,j)),[e.status,p?p.code:'',e.npwp||'',t?t.code:'',t?xEdTm(t.code):'',k?k.code:'',k?(nmOf('/kpp',k.code)||''):'',((rec('LINK_PAYROLL',e)||{}).code)==='No'?'No':'Yes',xEdStart(t,p),en?en.effective_to:'',e.tenaga_asing==='Yes'?'Yes':'No',e.jenis_kelamin||''])})))};
/* A5-27: the PTKP choices from PTKP Master (/tipe_ptkp) once it has rows */
const xEdOpts=kind=>(kind==='PTKP'&&refRows('/tipe_ptkp').length?refRows('/tipe_ptkp'):DB[XEDK[kind]]||[]).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>String(x.kode!=null?x.kode:x.jenis_ptkp!=null?x.jenis_ptkp:'').replace(/[,|#]/g,' ')).filter((c,i,a)=>c&&a.indexOf(c)===i).join(',');
const xEdTm=c=>((DB['/pph_template']||[]).find(x=>String(x.kode)===String(c))||{}).metode||'';
/* A4-06 (the user, 17-12-2026): the PPh Start Date is the start of the PPh method in force (its end is the PPh End Date); else the PTKP */
const xEdStart=(t,p)=>(t&&t.effective_from)||(p&&p.effective_from)||'';
ACT.xedopen=nik=>{const e=empBy(nik),cur=xp(XED).cur||{},v={};if(!e)return;['PTKP','PPH_TEMPLATE','KPP'].forEach(k=>{const x=(cur[k]||{})[nik];v[k.toLowerCase()]=x?x.code:''});v.link=((cur.LINK_PAYROLL||{})[nik]||{}).code==='No'?'No':'Yes';v.start=TODAY;v.pph_end=(((cur.PPH_TEMPLATE||{})[nik]||{}).effective_to)||'';v.pph_start=xEdStart((cur.PPH_TEMPLATE||{})[nik],(cur.PTKP||{})[nik]);
 /* UAT 14-12-2026: NPWP and the KPP in force are shown read-only in the form (the text in b: was not drawn by the pmf modal) */
 /* UAT 16-12-2026: the form shows what Personal Data Center › PPh 21 shows: Tax Method, KPP, NPWP, NPWP Address, Foreign Labour */
 const info='<b>Tax Method:</b> '+esc(xEdTm(v.pph_template)||'—')+'<br><b>KPP:</b> '+esc(v.kpp?xEdName('KPP',v.kpp):'none')+' <span class="mut">(changes only through a PCN, a New Employee or the KPP mapping)</span><br><b>NPWP:</b> '+esc(e.npwp||'not filled')+'<br><b>NPWP Address:</b> '+esc(e.alamat_npwp||'—')+'<br><b>Foreign Labour:</b> '+(e.tenaga_asing==='Yes'?'Yes':'No');
 /* UAT 14-12-2026: an inactive employee keeps the values; only the PPh End Date can change (the server refuses the rest) */
 if(e.status&&e.status!=='Active'){const tpl=(cur.PPH_TEMPLATE||{})[nik],st0=xEdStart(tpl,(cur.PTKP||{})[nik]),ro=info+'<br><b>PPh Start Date:</b> '+esc(st0?dfmt(st0):'—')+(v.pph_end?'<br><b>PPh End Date:</b> '+esc(dfmt(v.pph_end)):'')+'<br><b>PTKP:</b> '+esc(v.ptkp||'—')+'<br><b>PPh Method (Template):</b> '+esc(v.pph_template?xEdName('PPH_TEMPLATE',v.pph_template):'—')+'<br><b>Link to Payroll:</b> '+esc(v.link)+(e.ktp_npwp?'<br><b>KTP as NPWP:</b> '+esc(e.ktp_npwp):'');
  if(!tpl){openModal({k:'info',t:esc(e.nik+' - '+e.nama),b:'<p class="small">'+ro+'</p><p class="err small">This employee is inactive and has no PPh method. Nothing can be changed.</p>'});return}
  openModal({k:'pmf',t:esc(e.nik+' - '+e.nama),sub:ro+'<br><span class="err">This employee is inactive. Only the PPh End Date can be changed.</span>',fs:'PPh End Date#pph_end:date',vals:{pph_end:v.pph_end},act:'xedsave',ctx:{nik,inactive:1},ok:'Save',i:'check'});return}
 /* KPP: the KPP in force, from the KPP master, shown and not changed here (the user, 12-12-2026: only a PCN, a New Employee or the KPP mapping) */
 openModal({k:'pmf',t:esc(e.nik+' - '+e.nama),fs:'PTKP*#ptkp:sel='+xEdOpts('PTKP')+'|PPh Method (Template)*#pph_template:sel='+xEdOpts('PPH_TEMPLATE')+'|PPh Start Date#pph_start:date|PPh End Date#pph_end:date|Link to Payroll#link:bool|Link to Payroll Effective Date#start:date',vals:v,act:'xedsave',ctx:{nik},ok:'Save',i:'check',
  sub:info+'<br><span class="mut">Link to Payroll: Yes (ticked, the default) = Monthly Salary Process; No = PPh-21 Income Master: the bruto, BPJS and PPh of a month of the Income Master come from it and replace the payroll of that month. Registering a missing PTKP or PPh Method starts on the PPh Start Date (A5-31). A changed Link to Payroll, PTKP or PPh Method starts on the Link to Payroll Effective Date; its record before ends the day before. PPh Start Date: the start of the PPh method in force; a correction moves the start of that record (e.g. income from an earlier month for the PPh-21 Income Master). A changed PTKP counts from 1 January of the next year (the first PTKP of a new employee from the join date); a PTKP changes once a year. PPh End Date: set by a termination; a later date in the same year extends the tax period of a leaver (the final PPh 21 is made in that month, e.g. with a THR paid after leaving). A saved change waits for approval in Personal Data Change and shows here until it is posted.</span>'})};
PMOK.xedsave=(o,M)=>{const nik=M.ctx.nik,e=empBy(nik),cur=xp(XED).cur||{},jobs=[];
 if(M.ctx.inactive){const tpl=(cur.PPH_TEMPLATE||{})[nik],end=o.pph_end||'';if(!tpl||end===(tpl.effective_to||'')){S.modal=null;render();toast('Nothing changed.');return}
  if(end&&end<tpl.effective_from){M.err={pph_end:'The end date is before the start of the PPh method ('+dfmt(tpl.effective_from)+').'};M.vals=o;render();return}
  xDo(XED,'Saving…',async()=>{const R=await sapi('PUT','employees/'+e.id+'/records/PPH_TEMPLATE/'+tpl.id,{version:tpl.version,is_active:true,data:{effective_to:end||null}});if(typeof XRECS!=='undefined')delete XRECS[nik];return R},
   R=>(R&&R.message)||'Saved: PPh Method end date. Waiting for approval in Personal Data Change.');return}
 [['PTKP','ptkp'],['PPH_TEMPLATE','pph_template']].forEach(([k,f])=>{const x=(cur[k]||{})[nik];if(x&&x.code===o[f])return;jobs.push([k,o[f],x])});
 // only the end date of the PPh method in force changes (the user, 14-12-2026: a leaver paid a THR in the next month keeps his tax period to that month)
 const tpl=(cur.PPH_TEMPLATE||{})[nik],end=o.pph_end||'',same=tpl&&tpl.code===o.pph_template,endOnly=same&&end!==(tpl.effective_to||''),ps=o.pph_start||'',startOnly=same&&ps!==''&&ps!==(tpl.effective_from||'');
 if(same&&!ps&&tpl.effective_from){M.err={pph_start:'Fill the PPh Start Date.'};M.vals=o;render();return}
 if(endOnly&&end&&end<(startOnly?ps:tpl.effective_from)){M.err={pph_end:'The end date is before the start of the PPh method ('+dfmt(startOnly?ps:tpl.effective_from)+').'};M.vals=o;render();return}
 if(endOnly||startOnly)jobs.push(['PPH_TEMPLATE',o.pph_template,tpl,'end',Object.assign(endOnly?{effective_to:end||null}:{},startOnly?{effective_from:ps}:{})]);
 {const x=(cur.LINK_PAYROLL||{})[nik],want=(o.link===true||o.link==='Yes'||o.link==='true'||o.link==='1')?'Yes':'No';if(x?x.code!==want:want==='No')jobs.push(['LINK_PAYROLL',want,x])}
 if(!jobs.length){S.modal=null;render();toast('Nothing changed.');return}
 // A5-31 (the user, 19-12-2026): registering a missing PTKP / PPh Method starts on the PPh Start Date; the effective date is for Link to Payroll and changes
 const isReg=j=>j[3]!=='end'&&!j[2]&&j[0]!=='LINK_PAYROLL',fromOf=j=>isReg(j)?(o.pph_start||''):(o.start||'');
 if(jobs.some(isReg)&&!o.pph_start){M.err={pph_start:'Fill the PPh Start Date.'};M.vals=o;render();return}
 if(jobs.some(j=>j[3]!=='end'&&!isReg(j))&&!o.start){M.err={start:'Fill the Link to Payroll Effective Date.'};M.vals=o;render();return}
 if(jobs.some(j=>j[3]!=='end'&&j[2]&&j[2].effective_from&&j[2].effective_from>=o.start)){M.err={start:'The Start Date must be after the start of the record in force ('+jobs.filter(j=>j[2]).map(j=>dfmt(j[2].effective_from)).join(', ')+').'};M.vals=o;render();return}
 /* a refusal of the server shows under its field and the form stays open (the user, 15-12-2026) */
 let at='',atEdit=0;const fld=(k,f)=>f==='effective_from'?(atEdit?'pph_start':'start'):k==='PTKP'?'ptkp':k==='LINK_PAYROLL'?'link':f==='effective_to'?'pph_end':'pph_template';
 srvWork('Saving…',async()=>{try{for(const [k,code,x,only,chg] of jobs){at=k;atEdit=only==='end'||isReg([k,code,x,only])?1:0;const from=fromOf([k,code,x,only]);if(only==='end'){await sapi('PUT','employees/'+e.id+'/records/'+k+'/'+x.id,{version:x.version,is_active:true,data:chg||{effective_to:end||null}});continue}
   if(x&&!(x.effective_to&&x.effective_to<from))await sapi('PUT','employees/'+e.id+'/records/'+k+'/'+x.id,{version:x.version,is_active:true,data:{effective_to:dAdd(from,-1)}});
   await sapi('POST','employees/'+e.id+'/records/'+k,{data:Object.assign({code,effective_from:from},k==='PPH_TEMPLATE'&&end&&end>=from?{effective_to:end}:{})})}
  if(typeof XRECS!=='undefined')delete XRECS[nik]}
  catch(x){const er={};Object.entries(x.errors||{}).forEach(([f,m])=>{const k=fld(at,String(f).split('.').pop());er[k]=er[k]||[].concat(m)[0]});if(!Object.keys(er).length)er[fld(at,'code')]=x.message;
   return ()=>{M.err=er;M.vals=o;render();toast(esc(Object.values(er)[0]))}}
  return ()=>{S.modal=null;xp(XED).sel=new Set();xAgain(XED);toast(esc('Saved: '+jobs.map(j=>j[3]==='end'?[(j[4]||{}).effective_from!==undefined?'PPh Start Date':'',(j[4]||{}).effective_to!==undefined?'PPh End Date':''].filter(Boolean).join(', '):XEDL[j[0]]).join(', ')+'. Waiting for approval in Personal Data Change.'))}}).then(f=>f&&f())};
/* the menu: one "PPh-21 Employee Define" in place of Employee PTKP, Employee PPh Method and Employee KPP */
(function(){const walk=L=>{(L||[]).forEach(n=>{if(n.k){n.k=n.k.filter(x=>x.r!=='/employee_template_pph');walk(n.k)}if(n.r===XED)n.l='PPh-21 Employee Define';if(n.r===XKC)n.l='Employee KPP Changes'})};walk(NAV);if(IDX_R[XED])IDX_R[XED].l='PPh-21 Employee Define';if(IDX_R[XKC])IDX_R[XKC].l='Employee KPP Changes';if(CFG[XKC])CFG[XKC].ti='Employee KPP Changes'})();
/* ---------- Employee KPP Changes (UAT 09-12-2026): every KPP record of all employees, one page from the server; a click opens the
 * history of one employee (Add with a start and end date, Edit, Remove) and the KPP of each month by the rule of the payroll ---------- */
{const R0=XKC,_rec=xRecords,LQ={st:'',q:''},y0=()=>+TODAY.slice(0,4);
 const kcLoad=url=>{if(LQ.st)return LQ.st==='ok';LQ.st='wait';sapi('GET',url).then(d=>{LQ.res=d;LQ.st='ok'},e=>{LQ.st='err';LQ.err=e.message}).then(()=>{if(S.v===R0&&!S.modal)render()});return false};
 SRVX[R0]=r=>{const P=xp(r),e=P.nik&&(DB[SRVPDC]||[]).find(x=>x.nik===P.nik);
  if(!SRV.loaded[SRVPDC]){srvLoad(SRVPDC).then(()=>{if(S.v===r)render()});return srvWait(r)}
  if(e){const y=P.ky||y0();
   if(!xLoad(r,async p=>{[p.rows,p.months]=await Promise.all([sapi('GET','employees/'+e.id+'/records/KPP'),sapi('GET','employees/'+e.id+'/records/KPP/months?year='+y)])}))return xWait(r,'Employee KPP Changes');
   return _rec(r).replace(/(<section class="card tbar")/,B('Back to the list','xkcback',{sm:1,i:'undo'})+' $1')+
    '<section class="card" style="overflow:hidden;margin-top:12px"><div class="tbar"><b>KPP per month '+y+'</b><span class="mut small">The record that counts in each month, by the rule of the payroll (the last record that starts on or before the last day of the month).</span>'+B('‹ '+(y-1),'xkcyear',{sm:1,id:y-1})+B((y+1)+' ›','xkcyear',{sm:1,id:y+1})+'</div>'+
    (sal=>xTable([['Month'],['KPP']].concat(sal?[['Salary']]:[]),(P.months||[]).map(m=>'<tr><td>'+esc(pfmt(m.period))+'</td><td>'+esc(m.code?xEdName('KPP',m.code):'')+'</td>'+(sal?'<td>'+esc(m.payroll||'')+'</td>':'')+'</tr>')))((P.months||[]).some(m=>m.payroll))+'</section>'}
  /* only the real changes (UAT 13-12-2026, as "KPP or Company Changes" of Blue): the first KPP of a new hire is not a change;
   * each row From and To company, KPP and company NPWP of the KPP, a Period filter (month of the change) and Save to Excel */
  const ps=pgSize(R0),pg=pst(R0).pg||1;
  if(!kcLoad(kcUrl(pg,ps)))
   return LQ.st==='err'?ph('Employee KPP Changes','')+'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(LQ.err||'')+'</span></div>'+B('Try again','xkcrel'):ph('Employee KPP Changes','')+'<div class="card empty" role="status">Loading from the server…</div>';
  const p_=pager(R0,LQ.res.total);
  return ph('Employee KPP Changes','Every move of an employee to another KPP, newest first: the first KPP of a new hire is not a change. The KPP changes only through a PCN, a New Employee or the KPP mapping. Click an employee to see the history and the KPP of each month.')+
   '<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Period<input type="month" data-chg="xkcper" value="'+esc(LQ.per||'')+'" aria-label="Period of the change"></label><input data-chg="xkcq" value="'+esc(LQ.q)+'" placeholder="Search NIK, name or KPP, then Enter" style="width:260px"><label class="row small" style="gap:8px">Employee<input data-chg="xrec" data-r="'+R0+'" list="xkcl" placeholder="NIK or name, to see the history" style="min-width:220px"></label><datalist id="xkcl">'+(DB[SRVPDC]||[]).slice(0,4000).map(x=>'<option value="'+esc(x.nik+' - '+x.nama)+'">').join('')+'</datalist><span class="mut small">'+LQ.res.total+' change(s)</span>'+B('Reload','xkcrel',{sm:1})+B('Save to Excel','xkcxl',{sm:1,i:'download',dis:!LQ.res.total})+'</div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Period'],['Employee ID'],['Name'],['From Company'],['From KPP'],['From Company NPWP'],['To Company'],['To KPP'],['To Company NPWP'],['Effective Date'],['Source']],
    LQ.res.rows.map(x=>'<tr><td class="nowrap">'+esc(kcPer(x.period))+'</td><td><button class="lnk" data-act="xkcemp" data-id="'+esc(x.employee_no)+'">'+esc(x.employee_no)+'</button></td><td>'+esc(x.full_name)+'</td>'+[x.from,x.to].map(s=>'<td>'+esc(kcCo(s))+'</td><td>'+esc(kcKpp(s))+'</td><td class="nowrap">'+esc(s.npwp||'')+'</td>').join('')+'<td class="nowrap">'+esc(dfmt(x.effective_from))+'</td><td class="small mut">'+esc(x.source||'')+'</td></tr>'),LQ.per?'No KPP change in this period.':'No KPP change.')+p_.html+'</section>'};
 const kcUrl=(pg,ps)=>'employees/assignment-history?kind=KPP&changes=1&page='+pg+'&limit='+ps+(LQ.q?'&search='+encodeURIComponent(LQ.q):'')+(LQ.per?'&period='+LQ.per:'');
 const kcPer=p=>p?p.slice(5,7)+'-'+p.slice(0,4):'',kcCo=s=>s.company?s.company+(s.company_name?' - '+s.company_name:''):'',kcKpp=s=>s.kpp?s.kpp+(s.kpp_name?' - '+s.kpp_name:''):'';
 ACT.xkcxl=()=>srvWork('Loading…',async()=>{let rows=[];for(let p=1;p<100;p++){const d=await sapi('GET',kcUrl(p,5000));rows=rows.concat(d.rows);if(rows.length>=d.total||!d.rows.length)break}
  const H=['Period','Employee ID','Employee Name','Effective Date','From Company','From KPP','From Company NPWP','To Company','To KPP','To Company NPWP','Source'];
  return ()=>offerCsv('Employee KPP Changes'+(LQ.per?' '+kcPer(LQ.per):''),toCsv(H,rows.map(x=>[kcPer(x.period),x.employee_no,x.full_name,x.effective_from?dfmt(x.effective_from):'',kcCo(x.from),kcKpp(x.from),x.from.npwp||'',kcCo(x.to),kcKpp(x.to),x.to.npwp||'',x.source||''])),{text:['Period','Employee ID','From Company NPWP','To Company NPWP']})}).then(f=>f&&f());
 ACT.xkcemp=id=>{const P=xp(R0);P.nik=id;P.typed='';P.st='';render()};
 ACT.xkcback=()=>{const P=xp(R0);P.nik='';P.st='';LQ.st='';render()};
 ACT.xkcrel=()=>{LQ.st='';render()};
 ACT.xkcyear=id=>{const P=xp(R0);P.ky=+id;P.st='';render()};
 CHG.xkcq=el=>{LQ.q=el.value.trim();pst(R0).pg=1;LQ.st='';render()};
 CHG.xkcper=el=>{LQ.per=el.value||'';pst(R0).pg=1;LQ.st='';render()};
 const _pg=ACT.pg,_sz=CHG.pgsz;ACT.pg=function(id,b){if(b&&b.dataset.r===R0)LQ.st='';return _pg.apply(this,arguments)};CHG.pgsz=function(el){if(el.dataset.r===R0){LQ.st='';pst(R0).pg=1}return _sz.apply(this,arguments)}}

/* ---------- Display PPh-21 Monthly / Annual and Entry PTKP Changes (concept of Blue, the user, 03-12-2026) ---------- */
const XPM='/pph_display_monthly',XPA='/pph_display_annual',XPC='/pph_ptkp_changes';
L(XPM,{t:'xpm',ti:'Display PPh-21 Monthly',c:'',f:''});L(XPA,{t:'xpa',ti:'Display PPh-21 Annual',c:'',f:''});L(XPC,{t:'xpc',ti:'Entry PTKP Changes',c:'',f:''});
navAdd30('tax-a',N('Display PPh-21 Monthly',XPM));navAdd30('tax-a',N('Display PPh-21 Annual',XPA));navAdd30('tax-a',N('Entry PTKP Changes',XPC));
[XPM,XPA,XPC].forEach(r=>LIVE.add(r));
/* all results of the salary runs of some months, read once per month */
const XPRES={};
async function xpResults(per){if(XPRES[per])return XPRES[per];const runs=XPRES.__runs||(XPRES.__runs=await sapi('GET','payroll/runs?type=Salary'));const run=runs.find(x=>x.period===per);if(!run)return XPRES[per]={run:null,rows:[]};
 let rows=[];for(let p=1;p<50;p++){const d=await sapi('GET','payroll/runs/'+run.id+'/results?limit=500&page='+p);rows=rows.concat(d.rows);if(rows.length>=d.total||!d.rows.length)break}return XPRES[per]={run,rows}}
const xpN=v=>+v||0,xpPage=(r,R,P)=>{const PS=pgSize(r),pg=Math.min(P.pg||1,Math.max(1,Math.ceil(R.length/PS)));return {PS,pg,show:R.slice((pg-1)*PS,pg*PS),bar:'<div class="tbar">'+B('Previous','xsypg',{sm:1,id:r+'|'+(pg-1),dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+Math.max(1,Math.ceil(R.length/PS))+' · '+R.length+' row(s)</span>'+B('Next','xsypg',{sm:1,id:r+'|'+(pg+1),dis:pg*PS>=R.length})+'</div>'}};
ACT.xsypg=id=>{const [r,p]=String(id).split('|');xp(r).pg=+p;render()};
CHG.xpmper=el=>{const r=el.dataset.r,P=xp(r);if(!el.value)return;P[r===XPA?'y':'per']=el.value;P.st='';P.pg=1;render()};
CHG.xpmq=el=>{const r=el.dataset.r,P=xp(r);P.q=el.value;P.pg=1;render()};
ACT.xpmtab=id=>{const [r,t]=String(id).split('|'),P=xp(r);P.tab=t;P.pg=1;render()};
ACT.xpmrel=r=>{Object.keys(XPRES).forEach(k=>delete XPRES[k]);xp(r).st='';render()};
SRVX[XPM]=r=>{const P=xp(r);P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));
 if(!xLoad(r,async p=>{p.d=await xpResults(p.per);p.cand=p.d.run?await sapi('GET','payroll/candidates?period='+p.per):null}))return xWait(r,'Display PPh-21 Monthly');
 const d=P.d,tab=P.tab||'list',q=(P.q||'').toLowerCase(),rows=d.rows.filter(x=>!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q));
 const head='<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xpmper" data-r="'+r+'" value="'+esc(P.per)+'"></label><div class="sin">'+ic('srch',16)+'<input data-chg="xpmq" data-r="'+r+'" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div><span class="mut small">'+(d.run?'Payroll '+esc(d.run.code)+' · '+esc(d.run.status):'Payroll of this month is not generated yet')+'</span>'+B('Refresh','xpmrel',{sm:1,id:r})+B('Download Excel','xpmxl',{sm:1,i:'download',id:r})+'</div>';
 const tabs='<div class="row" style="gap:6px;margin-bottom:12px">'+[['list','List ('+rows.length+')'],['sum','Summary'],['np','Not Process ('+((P.cand||[]).length)+')']].map(x=>B(x[1],'xpmtab',{sm:1,p:tab===x[0],id:r+'|'+x[0]})).join('')+'</div>';
 let h='';
 if(tab==='list'){const pg=xpPage(r,rows,P),tot=k=>rows.reduce((a,x)=>a+xpN(x[k]),0);
  h=xTable([['Employee ID'],['Name'],['Company'],['PTKP'],['TER'],['Gross (bruto)',1],['Rate',1],['PPh 21',1],['Method'],['Status']],pg.show.map(x=>'<tr class="click" data-act="xpmdet" data-id="'+x.id+'" style="cursor:pointer"><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(x.ptkp||'')+'</td><td>'+esc(x.cat||'')+'</td><td class="r">'+xAmt(x.bruto)+'</td><td class="r">'+esc(x.rate!=null?fmtN(+x.rate)+'%':'')+'</td><td class="r">'+xAmt(x.pph)+'</td><td>'+(x.final?'Final':x.dt?'Borne by company':'')+'</td><td>'+esc(x.status||'')+'</td></tr>').concat(rows.length?['<tr style="font-weight:700;background:#F8F9FC"><td colspan="5">Total</td><td class="r">'+xAmt(tot('bruto'))+'</td><td></td><td class="r">'+xAmt(tot('pph'))+'</td><td colspan="2"></td></tr>']:[]),d.run?'No employee matches.':'Generate the Monthly Salary of this month first.')+pg.bar}
 else if(tab==='sum'){const G={};d.rows.forEach(x=>{const g=G[x.company_code||'-']||(G[x.company_code||'-']={n:0,b:0,p:0});g.n++;g.b+=xpN(x.bruto);g.p+=xpN(x.pph)});
  h=xTable([['Company'],['Employees',1],['Gross (bruto)',1],['PPh 21',1]],Object.keys(G).sort().map(k=>'<tr><td>'+esc(k)+'</td><td class="r">'+G[k].n+'</td><td class="r">'+xAmt(G[k].b)+'</td><td class="r">'+xAmt(G[k].p)+'</td></tr>'),'No data.')}
 else h=xTable([['Employee ID'],['Name'],['Company'],['Join Date'],['Termination Date']],(P.cand||[]).filter(x=>!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q)).map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(dfmt(x.join_date||''))+'</td><td>'+esc(x.resign_date?dfmt(x.resign_date):'')+'</td></tr>'),d.run?'Every employee of this month is processed.':'Generate the Monthly Salary of this month first.');
 return ph('Display PPh-21 Monthly','The PPh 21 of each employee as calculated in the Monthly Salary. Click an employee for the detail.')+head+tabs+'<section class="card" style="overflow:hidden">'+h+'</section>'};
ACT.xpmdet=id=>{const P=xp(XPM),x=(P.d.rows||[]).find(z=>String(z.id)===String(id));if(!x)return;
 const kv=(k,v)=>'<tr><td class="mut">'+k+'</td><td class="r">'+v+'</td></tr>';
 openModal({k:'info',t:esc(x.employee_no+' - '+x.full_name+' · '+pfmt(x.period)),b:'<div class="tw"><table>'+kv('PTKP',esc(x.ptkp||''))+kv('TER category',esc(x.cat||''))+kv('Basic salary',xAmt(x.basic))+kv('Allowances',xAmt(x.allow))+kv('Gross income',xAmt(x.gross))+kv('Gross for tax (bruto)',xAmt(x.bruto))+kv('Rate',esc(x.rate!=null?fmtN(+x.rate)+'%':''))+kv('PPh 21',xAmt(x.pph))+kv('Borne by company',x.dt?'Yes':'No')+kv('Take home pay',xAmt(x.thp))+'</table></div>'})};
/* Display PPh-21 Annual (UAT 13-12-2026): one row per 1721-A1 of an employee, from the start month to the end month, with
 * the A1 items 01-21. The months and their PPh items come from the server (pph/detail per employee of the page, pph/items of
 * the year for Save to Excel), as Display PPh Detail: a new A1 starts after a final month (termination, December) and when the
 * KPP changes. Items 09-21 are those of the final calculation of the last month; empty while the A1 is not final yet. */
const XPAI=[['01','Salary'],['02','Tax allowance'],['03','Other allowances / overtime'],['04','Honorarium'],['05','Insurance paid by employer'],['06','Benefits in kind'],['07','Bonus / THR'],['08','Gross (01-07)'],
 ['09','Occupational cost'],['10','Pension / JHT contribution'],['11','Deductions (09+10)'],['12','Net'],['13','Net of earlier A1'],['14','Net for tax (year)'],['15','PTKP'],['16','Taxable income (PKP)'],
 ['17','PPh 21 on PKP'],['18','PPh 21 of earlier A1'],['19','PPh 21 due'],['20','PPh 21 withheld before'],['21','PPh 21 of the last month']];
const XPAD={};
function xpaA1(no,name,ms){const out=[];let c=null;
 (ms||[]).slice().sort((a,b)=>String(a.p).localeCompare(String(b.p))).forEach(m=>{if(!c||c.fin||(m.kpp||'')!==c.kpp){c={no,name,co:m.company||'',kpp:m.kpp||'',ptkp:'',m1:m.p,m2:m.p,it:{},fin:null};out.push(c)}
  c.m2=m.p;c.co=m.company||c.co;c.ptkp=m.ptkp||c.ptkp;Object.keys(m.it||{}).forEach(k=>{c.it[k]=(c.it[k]||0)+(+m.it[k]||0)});if(m.final)c.fin=m.final});
 return out.map(c=>{const f=c.fin||{},n=k=>c.fin&&f[k]!=null&&f[k]!==''?+f[k]:null,g=k=>c.it[k]||0,v={};['01','02','03','04','05','06','07'].forEach(k=>{v[k]=g(k)});
  v['08']=n('bruto')!=null?n('bruto'):['01','02','03','04','05','06','07'].reduce((a,k)=>a+v[k],0);v['09']=n('bj');v['10']=n('iur')!=null?n('iur'):g('10');v['11']=v['09']!=null?v['09']+v['10']:null;
  [['12','neto'],['13','prevNeto'],['14','netoTax'],['15','pt'],['16','pkp'],['17','tax'],['18','prevTax'],['19','taxDue'],['20','terPaid'],['21','last']].forEach(([k,x])=>{v[k]=n(x)});
  return Object.assign(c,{v,status:c.fin?'Final'+(f.reason?' - '+f.reason:''):'Not final yet'})})}
const xpaMon=p=>p?String(p).slice(5,7)+'-'+String(p).slice(0,4):'';
/* the months of the employees of the page, 4 at a time; drawn again when they are in */
function xpaNeed(r,y,L){const D=XPAD[y]=XPAD[y]||{},miss=L.filter(no=>!(no in D));if(!miss.length)return 0;miss.forEach(no=>{D[no]=null});let i=0;
 Promise.all([0,1,2,3].map(async()=>{while(i<miss.length){const no=miss[i++];try{D[no]=(await sapi('GET','pph/detail?employee='+encodeURIComponent(no)+'&year='+y)).months||[]}catch(e){D[no]=[]}}})).then(()=>{if(S.v===r&&!S.modal)render()});return miss.length}
ACT.xpmxl=r=>{const P=xp(r);if(r===XPA){const q=(P.q||'').toLowerCase();
  srvWork('Loading…',async()=>{const d=await sapi('GET','pph/items?from='+P.y+'-01&to='+P.y+'-12'),by={};(d.rows||[]).forEach(x=>{if(q&&!(x.no+' '+x.name).toLowerCase().includes(q))return;(by[x.no]=by[x.no]||{name:x.name,ms:[]}).ms.push(x)});
   const R=Object.keys(by).sort().flatMap(no=>xpaA1(no,by[no].name,by[no].ms)),H=['Employee ID','Name','Company','KPP','PTKP','Start Month','End Month','Status'].concat(XPAI.map(x=>x[0]+' '+x[1]));
   return ()=>offerCsv('Display PPh-21 Annual '+P.y,toCsv(H,R.map(c=>[c.no,c.name,c.co,c.kpp,c.ptkp,xpaMon(c.m1),xpaMon(c.m2),c.status].concat(XPAI.map(x=>c.v[x[0]]==null?'':Math.round(c.v[x[0]]))))),{text:['Employee ID','Company','KPP','PTKP','Start Month','End Month']})}).then(f=>f&&f());return}
 offerCsv('Display PPh-21 Monthly '+P.per,toCsv(['Employee ID','Name','Company','PTKP','TER','Gross (bruto)','Rate','PPh 21','Status'],(P.d.rows||[]).map(x=>[x.employee_no,x.full_name,x.company_code||'',x.ptkp||'',x.cat||'',x.bruto,x.rate,x.pph,x.status])))};
SRVX[XPA]=r=>{const P=xp(r);P.y=P.y||TODAY.slice(0,4);
 /* added up by the server: one row per employee, not every result of the year (the user: per page, 09-12-2026) */
 if(!xLoad(r,async p=>{delete XPAD[p.y];p.rows=(await sapi('GET','payroll/tax-year?year='+p.y)).sort((a,b)=>a.no.localeCompare(b.no))}))return xWait(r,'Display PPh-21 Annual');
 const q=(P.q||'').toLowerCase(),R=P.rows.filter(x=>!q||(x.no+' '+x.name).toLowerCase().includes(q)),pg=xpPage(r,R,P),D=XPAD[P.y]||{};
 const wait=xpaNeed(r,P.y,pg.show.map(x=>x.no))||pg.show.some(x=>D[x.no]===null);
 const A=pg.show.flatMap(x=>{const L=xpaA1(x.no,x.name,(XPAD[P.y]||{})[x.no]||[]);return L.length?L:[{no:x.no,name:x.name,co:x.co,kpp:'',ptkp:'',m1:'',m2:'',v:{},status:wait?'Loading…':''}]});
 return ph('Display PPh-21 Annual','One row per 1721-A1 of an employee: from the start month to the end month, with the A1 items 01-21. A new A1 starts after a final month (termination, December) and when the KPP changes. Items 09-21 come from the final calculation of the last month: empty while the A1 is not final yet. Click a row for the months.')+
  '<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Year<select data-chg="xpmper" data-r="'+r+'">'+[+TODAY.slice(0,4)-1,+TODAY.slice(0,4)].map(y=>'<option'+(String(y)===P.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label><div class="sin">'+ic('srch',16)+'<input data-chg="xpmq" data-r="'+r+'" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div>'+B('Refresh','xpmrel',{sm:1,id:r})+B('Save to Excel','xpmxl',{sm:1,i:'download',id:r})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Employee ID'],['Name'],['Company'],['KPP'],['PTKP'],['Start Month'],['End Month'],['Status']].concat(XPAI.map(x=>[x[0]+' '+x[1],1])),
   A.map(c=>'<tr><td class="mut">'+esc(c.no)+'</td><td>'+esc(c.name)+'</td><td>'+esc(c.co)+'</td><td>'+esc(c.kpp?xEdName('KPP',c.kpp):'')+'</td><td>'+esc(c.ptkp)+'</td><td class="nowrap">'+esc(xpaMon(c.m1))+'</td><td class="nowrap">'+esc(xpaMon(c.m2))+'</td><td class="small">'+esc(c.status)+'</td>'+XPAI.map(x=>'<td class="r">'+(c.v[x[0]]==null?'':xAmt(c.v[x[0]]))+'</td>').join('')+'</tr>'),'No salary in this year yet.')+pg.bar+'</section>'};
/* Entry PTKP Changes: PTKP changes are entered in PPh-21 Employee Define with a start date (for example 1 January) */
SRVX[XPC]=r=>{const P=xp(XED);P.et='all';setTimeout(()=>{if(S.v===r){go(XED);toast('Click an employee, choose the new PTKP and the Start Date (for example 1 January). It counts from that date in the PPh 21.')}},0);return srvWait(r)};

/* ---------- BPJS Membership in the way of Blue (the user, 03-12-2026) ----------
 * One list of all employees with their membership in force today: member or not, template, BU (provider), member number
 * and start of membership. A click opens the form (New when the employee has none). The BU menus open the same list. */
const XMB={'/employee_bpjs_kesehatan':{kind:'BPJS_HEALTH',ti:'BPJS Kesehatan Membership',tpl:'/bpjs_kesehatan',bu:'/npp_bpjs_kes',bul:'BU (Provider)',reason:'/bpjs_kes_reason',fam:1},'/employee_bpjs_tk':{kind:'BPJS_EMPLOYMENT',ti:'BPJS TK Membership',tpl:'/bpjs_tk',bu:'/npp_bpjs_tk',bul:'NPP'}};
/* UAT 13-12-2026: the BU of BPJS TK is called NPP; the Additional Members column is after the name, not the last one */
Object.entries({'/employee_npp_bpjs_kesehatan':'/employee_bpjs_kesehatan','/employee_npp_bpjs_tk':'/employee_bpjs_tk'}).forEach(([a,b])=>{SRVX[a]=p=>{setTimeout(()=>{if(S.v===p)go(b)},0);return srvWait(p)}});
const xMbOpts=c=>(DB[c]||[]).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>String(x.kode).replace(/[,|#]/g,' ')).join(',');
const xMbNm=(c,k)=>{const m=(DB[c]||[]).find(x=>String(x.kode)===String(k));return k?k+(m&&m.nama?' - '+m.nama:''):''};
Object.keys(XMB).forEach(r=>{const M=XMB[r];
 SRVX[r]=p=>{if(!SRV.loaded[SRVPDC]){srvLoad(SRVPDC).then(()=>{if(S.v===p)render()});return srvWait(p)}
  if(!xLoad(p,async P=>{P.cur=(await sapi('GET','employees/assignments?kinds='+M.kind))[M.kind]||{};if(M.fam)P.fam=await sapi('GET','employees/bpjs-family-counts')}))return xWait(p,M.ti);
  const P=xp(p),q=(P.q||'').toLowerCase(),st=P.es===undefined?'Active':P.es,ms=P.ms||'',rec=e=>P.cur[e.nik];
  const R=(DB[SRVPDC]||[]).filter(e=>(!st||e.status===st)&&(!q||(e.nik+' '+e.nama).toLowerCase().includes(q))&&(!ms||(ms==='not'?!rec(e)||rec(e).is_member!=='Yes':ms==='Yes'?rec(e)&&rec(e).is_member==='Yes':ms==='No'?rec(e)&&rec(e).is_member==='No':!rec(e))));
  const pg=xpPage(p,R,P);
  return ph(M.ti,'The membership of each employee in force today. Click an employee to add or change it.')+
   '<section class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('srch',16)+'<input data-chg="xmbq" data-r="'+p+'" placeholder="NIK or name" value="'+esc(P.q||'')+'"></div>'+
   '<label class="row small" style="gap:6px">Employee<select data-chg="xmbst" data-r="'+p+'">'+[['Active','Active'],['Inactive','Inactive'],['','All']].map(o=>'<option value="'+o[0]+'"'+(o[0]===st?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+
   '<label class="row small" style="gap:6px">Status<select data-chg="xmbms" data-r="'+p+'">'+[['','All'],['Yes','Active Member'],['No','Not a member'],['none','Not defined']].map(o=>'<option value="'+o[0]+'"'+(o[0]===ms?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+B('Add','xmbadd',{sm:1,p:1,i:'plus',id:p})+B('Reload','xagain',{sm:1,id:p})+B('Download Excel','xmbxl',{sm:1,i:'download',id:p})+'</div>'+
   xTable([['Employee ID'],['Name']].concat(M.fam?[['Additional Members']]:[],[['Company'],['Member'],['Template'],['Member No'],[M.bul],['Start of Membership'],['End of Membership']]),pg.show.map(e=>{const x=rec(e)||{};return '<tr class="click" data-act="xmbopen" data-id="'+esc(p+'|'+e.nik)+'" style="cursor:pointer"><td class="mut">'+esc(e.nik)+'</td><td>'+esc(e.nama)+'</td>'+(M.fam?'<td>'+B(((P.fam||{})[e.nik]||0)+' · Manage','xmfopen',{sm:1,id:e.nik})+'</td>':'')+'<td>'+esc(e.kode_perusahaan||'')+'</td><td>'+(rec(e)?esc(x.is_member==='Yes'?'Yes':'No'):'<span class="err">Not defined</span>')+'</td><td>'+esc(xMbNm(M.tpl,x.code))+'</td><td>'+esc(x.member_no||'')+'</td><td>'+esc(xMbNm(M.bu,x.registration_code))+'</td><td class="nowrap">'+esc(x.effective_from?dfmt(x.effective_from):'')+'</td><td class="nowrap">'+esc(x.effective_to?dfmt(x.effective_to):'')+'</td></tr>'}),'No employee matches.')+pg.bar+'</section>'}});
CHG.xmbq=el=>{const P=xp(el.dataset.r);P.q=el.value;P.pg=1;render()};
CHG.xmbst=el=>{const P=xp(el.dataset.r);P.es=el.value;P.pg=1;render()};
CHG.xmbms=el=>{const P=xp(el.dataset.r);P.ms=el.value;P.pg=1;render()};
/* Excel (UAT 13-12-2026): only the employees with a membership; IDs and codes as text; the reason as "code - text" */
ACT.xmbxl=r=>{const M=XMB[r],P=xp(r),cur=P.cur||{},H=['Employee ID','Name','Company','Status','Member','Template','Member No',M.bul,'Start of Membership','End of Membership'].concat(M.reason?['Reason when not a member']:[]);
 offerCsv(M.ti,toCsv(H,(DB[SRVPDC]||[]).filter(e=>cur[e.nik]).map(e=>{const x=cur[e.nik];return [e.nik,e.nama,e.kode_perusahaan||'',e.status,x.is_member||'',xMbNm(M.tpl,x.code),x.member_no||'',xMbNm(M.bu,x.registration_code),x.effective_from?dfmt(x.effective_from):'',x.effective_to?dfmt(x.effective_to):''].concat(M.reason?[xMbNm(M.reason,x.reason_code)]:[])})),
  {text:['Employee ID','Company','Template','Member No',M.bul,'Reason when not a member']})};
/* the template and the BU / NPP by the mapping of the server (as a New Employee gets them, UAT 13-12-2026) */
const xMbMap=(M,e,x)=>sapi('GET','employees/'+e.id+'/records/'+M.kind+'/mapping'+(x&&x.id?'?record='+x.id:'')).catch(err=>({message:err.message}));
ACT.xmbopen=async id=>{const [r,nik]=String(id).split('|'),M=XMB[r],e=empBy(nik),x=(xp(r).cur||{})[nik];if(!e)return;
 /* UAT 14-12-2026: an inactive employee or an ended membership is shown, not changed (the server refuses an inactive employee) */
 const off=e.status&&e.status!=='Active',ended=x&&x.effective_to&&x.effective_to<TODAY;
 if(off||ended){const row=(l,val)=>'<tr><td class="mut">'+esc(l)+'</td><td>'+esc(val||'—')+'</td></tr>';
  openModal({k:'info',t:esc('View · '+e.nik+' - '+e.nama),b:'<p class="err small">'+(off?'This employee is inactive. The membership cannot be changed.':'This membership has ended. It cannot be changed.')+'</p>'+
   (x?'<table class="small">'+row('Member',x.is_member)+row('Template',xMbNm(M.tpl,x.code))+row(M.bul,xMbNm(M.bu,x.registration_code))+row('Member No',x.member_no)+row('Start of Membership',x.effective_from?dfmt(x.effective_from):'')+row('End of Membership',x.effective_to?dfmt(x.effective_to):'')+(M.reason?row('Reason when not a member',xMbNm(M.reason,x.reason_code)):'')+'</table>':'<p class="mut small">No membership in force.</p>')});return}
 const v=x?{is_member:x.is_member||'Yes',code:x.code||'',registration_code:x.registration_code||'',member_no:x.member_no||'',start:x.effective_from||TODAY,end:x.effective_to||'',reason_code:x.reason_code||''}:{is_member:'Yes',start:TODAY};
 /* an empty template or BU / NPP is filled from the mapping */
 const m=await xMbMap(M,e,x);if(!v.code&&m.code&&!m.locked)v.code=m.code;if(!v.registration_code&&m.registration_code&&v.is_member==='Yes'&&!m.locked)v.registration_code=m.registration_code;
 /* UAT 14-12-2026: a membership whose BPJS is already processed keeps its provider, template and start date (the server refuses a change) */
 openModal({k:'pmf',t:esc((x?'Edit':'New')+' · '+e.nik+' - '+e.nama),sub:xMbSub(M,m)+(m.locked?'<br><span class="mut">'+esc(m.locked)+' The Member No and the End of Membership can still be changed.</span>':''),fs:xMbFs(M),vals:v,act:'xmbsave',ctx:{r,nik,map:m,lock:m.locked||null},ok:'Save',i:'check'})};
const _render50mb=render;render=function(){_render50mb();const Mo=S.modal;if(!Mo||Mo.k!=='pmf'||Mo.act!=='xmbsave'||!Mo.ctx||!Mo.ctx.lock)return;
 ['code','registration_code'].forEach(k=>{const el=document.getElementById('f_'+k);if(el){el.disabled=true;el.title=Mo.ctx.lock}});
 const dt=document.querySelector('#pmff [data-dt="start"]');if(dt)dt.querySelectorAll('input,button').forEach(el=>{if(el.type!=='hidden'){el.disabled=true;el.title=Mo.ctx.lock}})};
const xMbSub=(M,m)=>esc('Template and '+M.bul+' come from the mapping'+(m&&m.registration_code?' ('+M.bul+' '+m.registration_code+')':'')+'.'+(m&&m.message?' '+m.message:''));
const xMbFs=M=>'Member*#is_member:sel=Yes,No|Template#code:sel=,'+xMbOpts(M.tpl)+'|'+M.bul+'#registration_code:sel=,'+xMbOpts(M.bu)+'|Member No#member_no|Start of Membership*#start:date|End of Membership#end:date'+(M.reason?'|Reason when not a member#reason_code:sel=,'+xMbOpts(M.reason):'');
PMOK.xmbsave=(o,Mo)=>{const {r,nik}=Mo.ctx,M=XMB[r],e=empBy(nik),x=(xp(r).cur||{})[nik];
 /* Add: the template and BU / NPP that are left empty come from the mapping of the chosen employee */
 if(!Mo.ctx.map&&(!o.code||(o.is_member==='Yes'&&!o.registration_code))){xMbMap(M,e).then(m=>{Mo.ctx.map=m;if(!o.code&&m.code)o.code=m.code;if(o.is_member==='Yes'&&!o.registration_code&&m.registration_code)o.registration_code=m.registration_code;PMOK.xmbsave(o,Mo)});return}
 if(o.end&&o.end<o.start){Mo.err={end:'The End of Membership is before the Start of Membership.'};Mo.vals=o;render();return}
 const data={is_member:o.is_member,code:o.code||'',registration_code:o.registration_code||'',member_no:o.member_no||''};if(M.reason)data.reason_code=o.reason_code||'';
 const newRec=!x||x.is_member!==o.is_member||(x.code||'')!==(o.code||'')||(x.effective_from||'')!==o.start;
 if(x&&newRec&&x.effective_from&&x.effective_from>=o.start&&x.effective_from!==o.start){Mo.err={start:'The Start of Membership must be after '+dfmt(x.effective_from)+' (the membership in force).'};Mo.vals=o;render();return}
 const end={effective_to:o.end||''};
 xDo(r,'Saving…',async()=>{let R;if(!x)R=await sapi('POST','employees/'+e.id+'/records/'+M.kind,{data:Object.assign({effective_from:o.start},data,o.end?end:{})});
  else if(!newRec)R=await sapi('PUT','employees/'+e.id+'/records/'+M.kind+'/'+x.id,{version:x.version,is_active:true,data:Object.assign({},data,(x.effective_to||'')!==(o.end||'')?end:{})});
  else{await sapi('PUT','employees/'+e.id+'/records/'+M.kind+'/'+x.id,{version:x.version,is_active:true,data:{effective_to:dAdd(o.start,-1)}});R=await sapi('POST','employees/'+e.id+'/records/'+M.kind,{data:Object.assign({effective_from:o.start},data,o.end?end:{})})}
  if(typeof XRECS!=='undefined')delete XRECS[nik];return R},R=>(R&&R.message)||'Waiting for approval in Personal Data Change.')};
/* Add (UAT 09-12-2026): a membership for an employee chosen with the employee picker, saved as a click on the row would */
ACT.xmbadd=r=>{const M=XMB[r];openModal({k:'pmf',t:esc('Add · '+M.ti),sub:xMbSub(M,null)+' An empty one is filled from the mapping of the employee on Save.',fs:'Employee*#emp:emp|'+xMbFs(M),vals:{is_member:'Yes',start:TODAY},act:'xmbadd',ctx:{r},ok:'Save',i:'check'})};
PMOK.xmbadd=(o,Mo)=>{const e=o.emp&&empBy(o.emp);if(!e){Mo.err={emp:'Choose an employee.'};Mo.vals=o;render();return}if(e.status&&e.status!=='Active'){Mo.err={emp:'This employee is inactive. The membership cannot be changed.'};Mo.vals=o;render();return}
 Mo.ctx={r:Mo.ctx.r,nik:e.nik,map:Mo.ctx.nik===e.nik?Mo.ctx.map:null};PMOK.xmbsave(o,Mo)};
/* BPJS Kesehatan additional members (UAT 09-12-2026, as the old HRIS): each member in force in a month adds the "Additional
 * Member (%)" of the BPJS Kesehatan Template (default 1%) to the BPJS deduction of the employee in the payroll, on the same
 * base and maximum wage; the employee pays it. "Additional Member Item" empty = with the employee share (D06).
 * The relation is from the Family Relation master; a member can be taken from the family data of the employee. */
addF('/bpjs_kesehatan','Additional Member (%) - empty = 1#tambahan_pct:pct|Additional Member Item - empty = D06#tambahan_item:ref=/komponen_gaji>tambahan_item','karyawan');
const XMFD={},xMfClean=v=>String(v==null?'':v).replace(/[,|#()]/g,' ').trim();
const xMfRel=k=>{const m=(DB['/family_relation']||[]).find(x=>String(x.kode)===String(k));return m?m.nama:String(k||'')};
/* the family data may hold the old words (Ibu, Ayah, Istri): the same synonyms as New Employee give the master name */
const xMfFamRel=k=>{const n=xMfRel(k);return typeof neSyn==='function'?neSyn('/family_relation',n):n};
const xMfFamL=nik=>((XMFD[nik]||{}).fam||[]).map(f=>xMfClean(f.nama)+' - '+xMfClean(xMfFamRel(f.rel)));
ACT.xmfopen=async nik=>{const e=empBy(nik);if(!e)return;
 try{if(!SRV.loaded['/family_relation'])await srvLoad('/family_relation');
  const L=await sapi('GET','employees/'+e.id+'/bpjs-family');let fam=[];
  try{const d=await sapi('GET','employees/'+e.id);fam=((d.details||{}).family||[]).filter(x=>x.is_active!==false).map(x=>Object.assign({},x.data||{},{__id:x.id})).filter(x=>x.nama)}catch(_){/* no right to the personal data: the name is typed */}
  XMFD[nik]={L,fam};xMfShow(nik)}catch(err){srvInfo('Not loaded',[err.message])}};
/* UAT 14-12-2026: a new member waits as a Personal Data Change; the server lists it with pending = true and the request number */
function xMfShow(nik){const e=empBy(nik),D=XMFD[nik],posted=D.L.filter(x=>!x.pending),wait=D.L.filter(x=>x.pending);
 openModal({k:'info',w:820,t:esc('Additional Members · '+e.nik+' - '+e.nama),b:'<p class="mut small">Family members above the ones covered with the employee. Each member in force in a month adds the Additional Member (%) of the BPJS Kesehatan Template (default 1%) to the BPJS Kesehatan deduction of the employee in the payroll, on the same base and maximum wage. The employee pays it.</p>'+
  '<div class="row" style="margin:8px 0;gap:8px">'+B('Add Member','xmfadd',{sm:1,p:1,i:'plus',id:nik})+'<span class="chip">'+posted.length+' member(s)</span>'+(wait.length?'<span class="chip c-wa">'+wait.length+' waiting for approval</span>':'')+'</div>'+
  xTable([['Name'],['Relation'],['Start'],['End'],['In force today'],['Note'],['']],D.L.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(xMfRel(x.relation_code))+'</td><td class="nowrap">'+esc(x.effective_from?dfmt(x.effective_from):'')+'</td><td class="nowrap">'+esc(x.effective_to?dfmt(x.effective_to):'')+'</td><td>'+(x.pending?'No':(x.effective_from<=TODAY&&(!x.effective_to||x.effective_to>=TODAY)?'Yes':'No'))+'</td><td>'+esc(x.note||'')+'</td><td class="nowrap">'+(x.pending?'<span class="chip c-wa">Waiting for approval ('+esc(x.request_number||'')+')</span>':B('Edit','xmfedit',{sm:1,id:nik+'|'+x.id})+' '+B('Remove','xmfdel',{sm:1,d:1,id:nik+'|'+x.id}))+'</td></tr>'),'No additional member.')})}
/* UAT 14-12-2026: with "From family data" the Name and Relation are cleared and locked: the server takes them from the family row */
{const _mh50=modalHtml;modalHtml=function(){const h=_mh50.apply(this,arguments),M=S.modal;if(!M||M.act!=='xmfsave'||!(M.vals||{}).fam)return h;
  return h.replace(/(<input id="f_name"[^>]*?)>/,'$1 disabled placeholder="From the family data">').replace('<select id="f_rel"','<select id="f_rel" disabled')};
 document.addEventListener('change',ev=>{const M=S.modal;if(!M||M.act!=='xmfsave'||!ev.target||ev.target.id!=='f_fam')return;const o=pmfRead().o;o.name='';o.rel='';M.vals=o;M.err={};render()},true)}
function xMfForm(nik,x){const rels=(DB['/family_relation']||[]).filter(r=>r.status!=='Inactive'&&r.aktif!=='Inactive').map(r=>xMfClean(r.nama)),fam=xMfFamL(nik);
 openModal({k:'pmf',t:esc((x?'Edit':'Add')+' Additional Member · '+nik),fs:(x||!fam.length?'':'From family data#fam:sel=,'+fam.join(',')+'|')+'Name#name|Relation#rel:sel=,'+rels.join(',')+'|Start*#start:date|End#end:date|Note#note',
  vals:x?{name:x.name,rel:xMfClean(xMfRel(x.relation_code)),start:x.effective_from,end:x.effective_to||'',note:x.note||''}:{start:TODAY.slice(0,8)+'01'},act:'xmfsave',ctx:{nik,x},ok:'Save',i:'check'})}
ACT.xmfadd=nik=>xMfForm(nik,null);
ACT.xmfedit=id=>{const [nik,mid]=String(id).split('|'),x=((XMFD[nik]||{}).L||[]).find(z=>String(z.id)===mid);if(x)xMfForm(nik,x)};
PMOK.xmfsave=(o,Mo)=>{const {nik,x}=Mo.ctx,e=empBy(nik),D=XMFD[nik];let name=(o.name||'').trim(),rel=o.rel||'';
 /* from the family data: the server fills the name and relation from the row (family_id) */
 let fid=null;if(o.fam){const f=D.fam[xMfFamL(nik).indexOf(o.fam)];if(f&&f.__id){fid=f.__id;name='';rel=''}else if(f){name=String(f.nama).trim();rel=xMfClean(xMfFamRel(f.rel))}}
 const rm=(DB['/family_relation']||[]).find(r=>xMfClean(r.nama)===rel),err={};
 if(!fid&&!name)err.name='Fill the name or choose a member from the family data.';if(!fid&&!rm)err.rel='Choose the relation.';if(o.end&&o.end<o.start)err.end='The end is before the start.';
 if(Object.keys(err).length){Mo.err=err;Mo.vals=o;render();return}
 const data=Object.assign(fid?{family_id:fid}:{name,relation_code:String(rm.kode)},{effective_from:o.start,effective_to:o.end||'',note:o.note||''});
 xDo('/employee_bpjs_kesehatan','Saving…',()=>x?sapi('PUT','employees/'+e.id+'/bpjs-family/'+x.id,{version:x.version,is_active:true,data}):sapi('POST','employees/'+e.id+'/bpjs-family',{data}),
  R=>{setTimeout(()=>ACT.xmfopen(nik),400);return (R&&R.message)||'Waiting for approval in Personal Data Change.'})};
ACT.xmfdel=id=>{const [nik,mid]=String(id).split('|'),e=empBy(nik),x=((XMFD[nik]||{}).L||[]).find(z=>String(z.id)===mid);if(!x||!e)return;
 if(!confirm('Remove '+x.name+'? The member then counts in no month, also when a month is calculated again. To stop from a month, fill the End instead.'))return;
 xDo('/employee_bpjs_kesehatan','Removing…',()=>sapi('PUT','employees/'+e.id+'/bpjs-family/'+x.id,{version:x.version,is_active:false,data:{}}),()=>{setTimeout(()=>ACT.xmfopen(nik),400);return 'The member is removed.'})};
/* the BU menus are part of the membership list */
(function(){const walk=L=>{(L||[]).forEach(n=>{if(n.k){n.k=n.k.filter(x=>x.r!=='/employee_npp_bpjs_kesehatan'&&x.r!=='/employee_npp_bpjs_tk');walk(n.k)}if(n.r==='/employee_bpjs_kesehatan')n.l='BPJS Kesehatan Membership';if(n.r==='/employee_bpjs_tk')n.l='BPJS TK Membership'})};walk(NAV)})();
/* PPh 21 Policy: the months of the occupational expense (biaya jabatan) of the final tax (the user, 03-12-2026: as Blue) */
Object.assign(POLDEF.pph,{bj_months:'From the join month'});
(function(){const pg=POLPAGES.find(x=>x.k==='pph'),t=pg&&pg.tabs.find(t=>t.l==='Methods & Death');if(t&&!t.f.includes('#bj_months')){t.f+='|Biaya jabatan - months counted#bj_months:sel=From the join month,From the first salary month';t.use=(t.use||'')+'. Biaya jabatan: with "From the first salary month" only the months with salary count, as in Blue (a join after the cut-off day, paid the next month, or a month without income does not count)'}})();
/* Policies: a third posting option "No approval": a saved record is approved and posted at once (the user, 03-12-2026) */
(function(){(POLPAGES||[]).forEach(pg=>(pg.tabs||[]).forEach(t=>{if(typeof t.f!=='string')return;t.f=t.f.replace(/(#post_[a-z]+:sel=)([^|]*)/g,(m,a,o)=>{const x=/Disburse/.test(o)?'No approval (disburse on save)':'No approval (post on save)';return o.includes(x)?m:a+o+','+x});
 if(/#post_/.test(t.f)&&t.use&&!/No approval/.test(t.use))t.use+='. No approval: what is saved or uploaded is posted at once; a wrong record is taken back with Unpost and Cancel'}))})();

/* ---------- KTP as NPWP (the user, 14-12-2026: migrated from trn_pph_status.ktp_as_npwp) ----------
 * Personal Data Center › PPh 21 shows it under NPWP; PPh-21 Employee Define changes it. A change waits as a Personal Data
 * Change, as the NPWP (PUT employees/{id}). */
{const _tax=pdcTax37;pdcTax37=function(e){const h=_tax.apply(this,arguments),v=e.ktp_npwp||'';return h.replace(/(<dt>NPWP<\/dt><dd>[\s\S]*?<\/dd>)/,'$1<dt>KTP as NPWP</dt><dd>'+(v?esc(v):'<span class="mut">—</span>')+'</dd>')};
 const _open=ACT.xedopen;ACT.xedopen=function(nik){const e=empBy(nik);if(!e)return;const go_=()=>{_open.call(this,nik);const M=S.modal;if(!M||M.act!=='xedsave')return;
   /* UAT 16-12-2026: a saved change waits for approval in Personal Data Change; the form says what waits (a saved PPh End Date looked lost) */
   const W=e.__pend,T=W&&W.number?xEdPend(W):[];if(T.length)M.sub=(M.sub||'')+'<br><span class="err">Waiting for approval in Personal Data Change '+esc(W.number)+' ('+esc(W.status||'')+'): '+esc(T.join('; '))+'.</span>';
   if(M.ctx.inactive){render();return}
   /* UAT 16-12-2026: the own NPWP of the employee (e.g. an expatriate), shown and required when KTP as NPWP = No */
   M.fs=M.fs.replace('|Link to Payroll#link:bool','|KTP as NPWP#ktp:bool|NPWP#npwp|Link to Payroll#link:bool');M.vals.ktp=e.ktp_npwp==='Yes'?'Yes':'No';M.ctx.ktp0=M.vals.ktp;M.vals.npwp=e.npwp||'';M.ctx.npwp0=M.vals.npwp;render()};
  /* the list of employees has no NPWP: the form reads the profile and the waiting change each time it opens */
  srvWork('Loading…',async()=>{const [d,w]=await Promise.all([sapi('GET','employees/'+e.id),sapi('GET','employees/'+e.id+'/records-pending').catch(()=>null)]);
   e.ktp_npwp=d.employee.ktp_as_npwp==='Yes'?'Yes':'No';e.npwp=d.employee.tax_number||'';e.alamat_npwp=d.employee.tax_address||'';e.__tax=1;e.__pend=w;return go_}).then(f=>f&&f())};
 const xEdPend=W=>(W.rows||[]).map(r=>{const d=r.data||{},n=XEDL[r.kind]||r.kind,a=[];if(r.op==='remove')return n+' removed';
   if(d.code!==undefined&&(r.op==='add'||d.code))a.push(n+' '+d.code);if(r.op==='add'&&d.effective_from)a.push('from '+dfmt(d.effective_from));
   if(d.effective_to!==undefined)a.push((r.kind==='PPH_TEMPLATE'?'PPh End Date':n+' end date')+' '+(d.effective_to?dfmt(d.effective_to):'empty'));return a.join(' ')})
  .concat(Object.entries(W.fields||{}).map(([k,v])=>(k==='ktp_as_npwp'?'KTP as NPWP ':'NPWP ')+(v||'empty'))).filter(Boolean);
 const _save=PMOK.xedsave;PMOK.xedsave=function(o,M){const e=empBy(M.ctx.nik),want=(o.ktp===true||o.ktp==='Yes'||o.ktp==='true'||o.ktp==='1')?'Yes':'No',npwp=want==='No'?String(o.npwp||'').trim():(M.ctx.npwp0||'');
  if(!e||M.ctx.inactive||(want===M.ctx.ktp0&&npwp===(M.ctx.npwp0||'')))return _save.apply(this,arguments);
  /* the same rule as the server: an NPWP has 15 or 16 digits; KTP as NPWP = No without an NPWP only warns (O-11) */
  if(npwp&&!/^(?:[ .-]*[0-9]){15,16}[ .-]*$/.test(npwp)){M.err={npwp:'Use 15 or 16 digits.'};M.vals=o;render();return}
  const rest=()=>{const L=(xp(XED).cur||{}),changed=[['PTKP','ptkp'],['PPH_TEMPLATE','pph_template']].some(([k,f])=>{const x=(L[k]||{})[e.nik];return !(x&&x.code===o[f])})||(((L.PPH_TEMPLATE||{})[e.nik]||{}).effective_to||'')!==(o.pph_end||'')||(((L.PPH_TEMPLATE||{})[e.nik]||{}).effective_from||'')!==(o.pph_start||(((L.PPH_TEMPLATE||{})[e.nik]||{}).effective_from||''))||((((L.LINK_PAYROLL||{})[e.nik]||{}).code==='No')?'No':'Yes')!==((o.link===true||o.link==='Yes'||o.link==='true'||o.link==='1')?'Yes':'No');return changed};
  const data={ktp_as_npwp:want};if(npwp!==(M.ctx.npwp0||''))data.tax_number=npwp;
  srvWork('Saving…',async()=>{try{const d=await sapi('GET','employees/'+e.id);M.ctx.warn=((await sapi('PUT','employees/'+e.id,{version:d.employee.version,data}))||{}).warning||''}
   catch(x){const E=x.errors||{},er={};if(E.tax_number)er.npwp=[].concat(E.tax_number)[0];if(E.ktp_as_npwp)er.ktp=[].concat(E.ktp_as_npwp)[0];if(!Object.keys(er).length)er.ktp=x.message;return ()=>{M.err=er;M.vals=o;render()}}
   return ()=>{if(rest()){M.ctx.ktp0=want;M.ctx.npwp0=npwp;_save.call(this,o,M)}else{S.modal=null;xp(XED).st='';render();toast('Saved: '+(data.tax_number!==undefined?'NPWP, ':'')+'KTP as NPWP. Waiting for approval in Personal Data Change.'+(M.ctx.warn?' Warning: '+M.ctx.warn:''))}}}).then(f=>f&&f())};
 /* KPP is shown, not changed; the NPWP field only with KTP as NPWP = No */
 const xEdNp=()=>{const M=S.modal;if(!M||M.k!=='pmf'||M.act!=='xedsave'||M.ctx.inactive)return;const k=document.getElementById('f_kpp');if(k){k.disabled=true;k.title='The KPP changes only through a PCN, a New Employee or the KPP mapping.'}
  const t=document.getElementById('f_ktp'),n=document.getElementById('f_npwp'),l=n&&n.closest('label');if(!t||!l)return;l.style.display=t.value==='No'?'':'none';
  const s=l.querySelector('span');if(s&&!s.querySelector('.req'))s.insertAdjacentHTML('beforeend',' <span class="req" aria-hidden="true">*</span>')};
 const _render50np=render;render=function(){_render50np.apply(this,arguments);xEdNp()};
 if(typeof document!=='undefined')document.addEventListener('change',ev=>{if(ev.target&&ev.target.id==='f_ktp')xEdNp()})}
/* UAT 16-12-2026: Personal Data Center › PPh 21 shows what PPh-21 Employee Define shows: PPh Start Date (was Effective Date),
 * PPh End Date and Link to Payroll */
{const _tax=pdcTax37;pdcTax37=function(e){const h=_tax.apply(this,arguments),tp=curRow('/employee_template_pph',e.nik),lk=curRow('/employee_link_payroll',e.nik),dd=v=>'<dd>'+(v?esc(v):'<span class="mut">—</span>')+'</dd>';
 return h.replace(/<dt>Effective Date<\/dt>(<dd>[\s\S]*?<\/dd>)/,'<dt>PPh Start Date</dt>$1<dt>PPh End Date</dt>'+dd(tp.end_date?dfmt(tp.end_date):'')+'<dt>Link to Payroll</dt>'+dd(lk.link==='No'?'No':'Yes'))}}

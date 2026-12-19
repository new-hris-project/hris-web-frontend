/* ===== Payments after the resign month (the user, 12-12-2026) =====
 * The company chooses the menu, and the menu decides the tax:
 *  - Payroll Management › Salary Process › Monthly Salary Terminated Employee: Process puts employees who left before the month
 *    in the Monthly Salary of that month (no salary, no BPJS); their items are edited in Monthly Salary Editor and the result is
 *    in Salary Analysis with the month. PPh 21: the year is taxed again up to the resign month (the 1721-A1 is corrected).
 *  - PPh 21 › Activities › Mantan Pegawai: a Bukti Potong entry. PPh 21 = Pasal 17 x the bruto of the tax period (PMK 168/2023
 *    Pasal 16(6)), the BP 21 is a PDF; the 1721-A1 does not change.
 * Other Income & Deduction refuses an employee who left unless he was processed for that month (a wrong employee ID). */
{
 const XTRM='/terminated_salary',XMP='/mantan_pegawai';
 L(XTRM,{t:'xtrm',ti:'Monthly Salary Terminated Employee',c:'',f:''});LIVE.add(XTRM);
 L(XMP,{t:'xmp',ti:'Mantan Pegawai',c:'',f:''});LIVE.add(XMP);
 {const path=IDX['g:pay-run'],grp=path&&path[path.length-1];if(grp&&!grp.k.some(x=>x.r===XTRM)){const n=N('Monthly Salary Terminated Employee',XTRM),i=grp.k.findIndex(x=>x.r==='/bonus_thr');
  grp.k.splice(i<0?grp.k.length:i,0,n);n.top=path[0];IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}}
 navAdd30('tax-a',N('Mantan Pegawai',XMP));
 const money=v=>(+v||0).toLocaleString('id-ID'),d10=v=>v?dfmt(String(v).slice(0,10)):'',month0=()=>(typeof PERIOD!=='undefined'&&PERIOD)||TODAY.slice(0,7);
 const tabsOf=(act,cur,L_)=>'<div class="tabs" role="tablist" style="margin:0 0 12px">'+L_.map(t=>'<button role="tab" aria-selected="'+(cur===t[0])+'" class="'+(cur===t[0]?'on':'')+'" data-act="'+act+'" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';

 /* ---------- Monthly Salary Terminated Employee ---------- */
 /* findings A2-29..A2-31 (16-12-2026): the list is shown at once for the Period (no search needed), only employees who resigned in the
  * 2 months before it (resign August: September and October), filter by resign month (End Date) and Show Data All / Selected as Proint;
  * the items paid are those of the salary template of the resign month; tab Tax Correction: the final tax before and after the payment,
  * the month it was processed in and the month whose SPT Masa / 1721-A1 must be corrected (Pembetulan). */
 const tP=()=>{const P=xp(XTRM);if(!P.per)P.per=month0();if(!(P.sel&&P.sel.constructor===Object))P.sel={};P.tab=P.tab||'';P.errs=P.errs||[];P.pg=P.pg||1;P.rm=P.rm||'';P.show=P.show||'all';return P};
 const TRM_SUB='Employees who resigned in the 2 months before the Period (resign August: paid in September or October) and still get rights of their working period. Process puts them in the Monthly Salary of the month without salary or BPJS; only the items of their salary template of the resign month are paid (add them in Monthly Salary Editor; unpaid items of other modules come in by themselves). PPh 21: the final tax of the year is calculated again with this payment as income of the resign month; see the tab Tax Correction for the 1721-A1 and SPT Masa to correct.';
 const TRM_PS=25,monName=p=>{const [y,m]=String(p).split('-');return ['January','February','March','April','May','June','July','August','September','October','November','December'][+m-1]+' '+y};
 const prevMonths=p=>{const [y,m]=String(p).split('-').map(Number),f=k=>{const d=new Date(Date.UTC(y,m-1-k,1));return d.toISOString().slice(0,7)};return [f(2),f(1)]};
 SRVX[XTRM]=r=>{const P=tP(),tab=P.tab,per=P.per;
  if(tab==='tax'){if(!xLoad(r,async p=>{p.tx=await sapi('GET','payroll/terminated/tax?year='+p.per.slice(0,4));const nos=[...new Set((p.tx.rows||[]).map(x=>x.employee_no))];p.info={};
    for(let i=0;i<nos.length;i+=2000)Object.assign(p.info,await sapi('POST','pph/info',{employees:nos.slice(i,i+2000),date:TODAY}))}))return xWait(r,'Monthly Salary Terminated Employee',TRM_SUB)}
  else if(!xLoad(r,async p=>{p.d=await sapi('GET','payroll/terminated?period='+p.per+'&tab='+(p.tab==='res'?'res':'open')+'&page='+p.pg+'&limit='+TRM_PS+(p.q?'&search='+encodeURIComponent(p.q):'')+(p.rm?'&resign_month='+p.rm:''))}))return xWait(r,'Monthly Salary Terminated Employee',TRM_SUB);
  const d=P.d||{},run=d.run,c=d.counts||{open:0,res:0},all=d.rows||[],total=d.total||0,rms=d.resign_months||prevMonths(per);
  const L_=P.show==='sel'?all.filter(x=>P.sel[x.employee_no]):all;
  const can=x=>tab==='res'||x.payable,pick=L_.filter(can),sel=Object.keys(P.sel),allOn=pick.length&&pick.every(x=>P.sel[x.employee_no]);
  const step=(n,t)=>'<b class="small" style="white-space:nowrap">'+n+'. '+t+'</b>';
  const state='<span class="small">Monthly Salary '+esc(monName(per))+': </span>'+(run?chipFor(run.status):'<span class="mut small">not generated yet</span>');
  const head='<div class="card" style="margin-bottom:12px;display:grid;gap:10px">'+
   '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">'+step(1,'Period')+'<input type="month" data-chg="xtrmper" value="'+esc(per)+'" aria-label="Period" style="width:170px">'+state+'</div>'+
   (tab==='tax'?'<div class="mut small">Payments processed in '+esc(per.slice(0,4))+'. '+B('Download Excel','xtrmtxl',{sm:1,i:'download',dis:!((P.tx||{}).rows||[]).length})+'</div>':
   '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">'+step(2,'Filter')+
    '<label class="row small" style="gap:6px">End Date<select data-chg="xtrmrm" aria-label="Resign month"><option value="">'+esc(monName(rms[0])+' and '+monName(rms[1]))+'</option>'+rms.map(m=>'<option value="'+m+'"'+(P.rm===m?' selected':'')+'>'+esc(monName(m))+'</option>').join('')+'</select></label>'+
    '<input data-chg="xtrmq" value="'+esc(P.q||'')+'" placeholder="Employee ID or name, then Enter" aria-label="Search employee" style="max-width:240px">'+
    '<span class="row small" style="gap:8px" role="radiogroup" aria-label="Show data">Show Data<label class="row" style="gap:4px"><input type="radio" name="xtrmshow" data-chg="xtrmshow" value="all"'+(P.show!=='sel'?' checked':'')+'>All</label><label class="row" style="gap:4px"><input type="radio" name="xtrmshow" data-chg="xtrmshow" value="sel"'+(P.show==='sel'?' checked':'')+'>Selected</label></span></div>'+
   '<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">'+step(3,tab==='res'?'Choose and act':'Choose and process')+B('Refresh','xagain',{sm:1,id:r,i:'refresh'})+
    (tab===''?B('Process'+(sel.length?' ('+sel.length+')':''),'xtrmgo',{sm:1,p:1,i:'play',dis:!sel.length}):'')+
    (tab==='res'?B('Process Again','xtrmgo',{sm:1,p:1,i:'play',dis:!sel.length})+B('Ungenerate','xtrmung',{sm:1,i:'undo',dis:!sel.length})+B('Cancel Process','xtrmcan',{sm:1,i:'x',dis:!sel.length})+B('Monthly Salary Editor','xtrmed',{sm:1,i:'edit'}):'')+'</div>')+'</div>';
  const tabs=tabsOf('xtrmtab',tab,[['','Monthly Process ('+c.open+')'],['res','Process Result ('+c.res+')'],['err','Employee Not Processed ('+P.errs.length+')'],['tax','Tax Correction']]);
  let h;
  if(tab==='err')h=xTable([['Employee ID'],['Message']],P.errs.map(x=>'<tr><td>'+esc(x.employee_no)+'</td><td>'+esc(x.message)+'</td></tr>'),'Nothing was refused in the last Process.');
  else if(tab==='tax'){const R=(P.tx||{}).rows||[],inf=no=>(P.info||{})[no]||{},b=x=>x||{};
   h='<div class="tw"><table><thead><tr><th rowspan="2">Employee ID</th><th rowspan="2">Name</th><th rowspan="2">Processed In</th><th rowspan="2">Correction Period (Pembetulan)</th><th rowspan="2">PPh start</th><th rowspan="2">PPh end</th><th rowspan="2">KPP code</th><th rowspan="2">KPP name</th><th rowspan="2">Company NPWP</th><th rowspan="2">NPWP</th><th rowspan="2">PTKP</th><th rowspan="2">Reason</th><th rowspan="2">Salary Status</th><th colspan="2" style="text-align:center">Before</th><th colspan="2" style="text-align:center">After (final)</th><th colspan="3" style="text-align:center">Difference</th></tr><tr>'+
    ['Bruto','PPh 21','Bruto','PPh 21','Bruto','PPh 21','Tunjangan PPh'].map(x=>'<th class="r">'+x+'</th>').join('')+'</tr></thead><tbody>'+
    (R.map(x=>{const i=inf(x.employee_no);return '<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(monName(x.processed_period))+'</td><td><b>'+esc(x.correction_period?monName(x.correction_period):'')+'</b></td><td class="nowrap">'+esc(x.m1?monName(x.m1):'')+'</td><td class="nowrap">'+esc(d10(x.resign_date))+'</td>'+
     '<td>'+esc(i.kpp||'')+'</td><td>'+esc(i.kpp_name||'')+'</td><td class="nowrap">'+esc(i.company_npwp||'')+'</td><td class="nowrap">'+esc(i.npwp||'')+'</td><td>'+esc(x.ptkp||i.ptkp||'')+'</td><td>'+esc(x.reason||'')+'</td><td>'+chipFor(x.status)+'</td>'+
     [b(x.before).bruto,b(x.before).pph,b(x.after).bruto,b(x.after).pph,b(x.difference).bruto,b(x.difference).pph,x.tunj].map(v=>'<td class="r">'+xAmt(v)+'</td>').join('')+'</tr>'}).join('')||'<tr><td colspan="20" class="empty">No payment of Monthly Salary Terminated Employee processed in '+esc(per.slice(0,4))+'.</td></tr>')+'</tbody></table></div>'}
  else{h=xTable([['<input type="checkbox" data-chg="xtrmall" aria-label="Choose all on this page"'+(allOn?' checked':'')+(pick.length?'':' disabled')+'>'],['Employee ID'],['Employee Name'],['Salary Template'],['Start Date'],['End Date'],['Decision No.'],['Effective Date'],['Company'],['Job Title Code'],['Job Title Name'],['Organization'],['Salary Status']],
   L_.map(x=>'<tr><td><input type="checkbox" data-chg="xtrmck" data-id="'+esc(x.employee_no)+'" aria-label="Choose '+esc(x.employee_no)+'"'+(P.sel[x.employee_no]?' checked':'')+(can(x)?'':' disabled title="'+esc(x.why||'')+'"')+'></td><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.template||'')+'</td>'+
    '<td>'+esc(d10(x.join_date))+'</td><td>'+esc(d10(x.resign_date))+'</td><td>'+esc(x.decision_no||'')+'</td><td>'+esc(d10(x.decision_date))+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(x.job_title_code||'')+'</td><td>'+esc(nmOf('/posisi',x.job_title_code)||'')+'</td>'+
    '<td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td>'+(x.status?chipFor(x.status):can(x)?'<span class="mut small">-</span>':'<span class="mut small">'+esc(x.why||'')+'</span>')+'</td></tr>'),
   P.show==='sel'?'No employee chosen on this page.':tab==='res'?'Nobody is processed for '+per+(P.q?' with this search':'')+'.':'No employee resigned in '+monName(rms[0])+' or '+monName(rms[1])+(P.q?' with this search':'')+'.');
   const pages=Math.max(1,Math.ceil(total/TRM_PS));
   if(total>TRM_PS&&P.show!=='sel')h+='<div class="tbar">'+B('Previous','xtrmpg',{sm:1,id:P.pg-1,dis:P.pg<2})+'<span class="mut small">Page '+P.pg+' of '+pages+' · '+total+' employees</span>'+B('Next','xtrmpg',{sm:1,id:P.pg+1,dis:P.pg>=pages})+'</div>'}
  const note=tab==='res'?'<p class="mut small" style="margin:0 0 10px">To add rights: Ungenerate (the employee stays processed) → enter them in Other Income &amp; Deduction or Monthly Salary Editor (only items of the salary template of the resign month) → Process Again. Cancel Process takes the employee out of the month.</p>':
   tab==='tax'?'<p class="mut small" style="margin:0 0 10px">Before: the yearly bruto and PPh 21 already withheld. After: the yearly PPh 21 again with this payment as income of the resign month. Correct the 1721-A1 and the SPT Masa of the Correction Period.</p>':'';
  return ph('Monthly Salary Terminated Employee',TRM_SUB)+head+tabs+note+'<section class="card" style="overflow:hidden">'+h+'</section>'};
 V.xtrm=r=>SRVX[XTRM](r);
 const tAgain=()=>{const P=tP();P.st='';P.sel={};render()};
 CHG.xtrmper=el=>{if(!el.value)return;const P=tP();P.per=el.value;P.q='';P.rm='';P.pg=1;P.errs=[];tAgain()};
 CHG.xtrmq=el=>{const P=tP();P.q=el.value.trim();P.pg=1;tAgain()};
 CHG.xtrmrm=el=>{const P=tP();P.rm=el.value;P.pg=1;tAgain()};
 CHG.xtrmshow=el=>{const P=tP();P.show=el.value==='sel'?'sel':'all';render()};
 CHG.xtrmck=el=>{const P=tP();if(el.checked)P.sel[el.dataset.id]=1;else delete P.sel[el.dataset.id];render()};
 CHG.xtrmall=el=>{const P=tP();((P.d&&P.d.rows)||[]).filter(x=>P.tab==='res'||x.payable).forEach(x=>{if(el.checked)P.sel[x.employee_no]=1;else delete P.sel[x.employee_no]});render()};
 ACT.xtrmtab=id=>{const P=tP();P.tab=id;P.pg=1;P.st='';P.sel={};P.show='all';render()};
 ACT.xtrmpg=id=>{const P=tP();P.pg=Math.max(1,+id||1);tAgain()};
 const tRun=(action,word)=>{const P=tP(),nos=Object.keys(P.sel);if(!nos.length)return srvInfo('Nobody chosen',['Choose the employees first.']);
  srvWork(word+'…',()=>sapi('POST','payroll/terminated/'+action,{period:P.per,employees:nos})).then(d=>{P.errs=d.errors||[];P.st='';P.sel={};P.show='all';P.tab=P.errs.length?'err':(action==='cancel'?'':'res');render();
   toast(d.employees+' employee(s) '+({process:'processed',ungenerate:'ungenerated (still processed)',cancel:'taken out of '+P.per})[action]+(P.errs.length?', '+P.errs.length+' not processed':'')+'.')},e=>srvInfo(word+' failed',[e.message]))};
 ACT.xtrmung=()=>tRun('ungenerate','Ungenerating');
 ACT.xtrmgo=()=>tRun('process','Processing');
 ACT.xtrmcan=()=>tRun('cancel','Canceling');
 ACT.xtrmed=()=>{const P=tP();xp(XED_R).per=P.per;xp(XED_R).st='';go(XEDM)};
 ACT.xtrmtxl=()=>{const P=tP(),R=(P.tx||{}).rows||[],inf=no=>(P.info||{})[no]||{},n=v=>+v||0,b=x=>x||{};
  offerCsv('Terminated Employee Tax Correction '+P.per.slice(0,4),toCsv(['Employee ID','Name','Processed In','Correction Period','PPh start month','PPh end date','KPP code','KPP name','Company NPWP','NPWP','PTKP','Reason','Salary Status','Bruto before','PPh 21 before','Bruto after','PPh 21 after','Bruto difference','PPh 21 difference','Tunjangan PPh difference'],
   R.map(x=>{const i=inf(x.employee_no);return [x.employee_no,x.full_name,x.processed_period,x.correction_period||'',x.m1||'',x.resign_date||'',i.kpp||'',i.kpp_name||'',i.company_npwp||'',i.npwp||'',x.ptkp||i.ptkp||'',x.reason||'',x.status||'',n(b(x.before).bruto),n(b(x.before).pph),n(b(x.after).bruto),n(b(x.after).pph),n(b(x.difference).bruto),n(b(x.difference).pph),n(x.tunj)]})),{text:['Employee ID','Processed In','Correction Period','PPh start month','KPP code','Company NPWP','NPWP']})};

 /* ---------- Mantan Pegawai ---------- */
 const MP_SUB='PPh 21 of a payment to a former employee after the resign month (bonus, tantiem, jasa produksi or another right the company pays this way). Pasal 17 x the bruto of the tax period, without PTKP or job cost (PMK 168/2023 Pasal 16(6)). The proof is a BP 21 of that tax period; the 1721-A1 does not change.';
 /* findings A4-22..A4-26 (17-12-2026): the employee list offers only employees who left (Inactive, with a resign date); no salary
  * item; the Tax Object Code, KPP, PTKP and NPWP come from the server; Edit, Delete, Approve, Unapprove, Post and Unpost as the other
  * transaction menus; a Tax Period From / To filter and Download Excel (the report of Mantan Pegawai, with the PPh 21 of each entry). */
 const mpLeft=()=>EMP().filter(e=>e&&e.status!=='Active'&&e.tanggal_resign);
 const mpP=()=>{const P=xp(XMP);if(!P.from){const m=month0();P.from=m.slice(0,4)+'-01';P.to=m}return P};
 const mpUrl=P=>'payroll/former/list?from='+P.from+'&to='+P.to+(P.q?'&search='+encodeURIComponent(P.q):'');
 SRVX[XMP]=r=>{const P=mpP();
  if(!xLoad(r,async p=>{p.d=await sapi('GET',mpUrl(p))}))return xWait(r,'Mantan Pegawai',MP_SUB);
  if(P.rec)return mpRecord(r,P.rec);
  const rows=(P.d&&P.d.rows)||[],can=b=>typeof xBtn!=='function'||xBtn(r,b);
  const head='<div class="card tbar" style="margin-bottom:12px;gap:10px;flex-wrap:wrap"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">'+
   '<label class="row small" style="gap:6px">Tax Period<input type="month" data-chg="xmpper" data-k="from" value="'+esc(P.from)+'" aria-label="Tax period from" style="width:160px"></label>'+
   '<label class="row small" style="gap:6px">to<input type="month" data-chg="xmpper" data-k="to" value="'+esc(P.to)+'" aria-label="Tax period to" style="width:160px"></label>'+
   '<input data-chg="xmpq" value="'+esc(P.q||'')+'" placeholder="Number, employee ID or name, then Enter" aria-label="Search" style="max-width:260px"><span class="chip">'+rows.length+' entr'+(rows.length===1?'y':'ies')+'</span></div>'+
   '<div class="row" style="gap:6px">'+B('Refresh','xagain',{sm:1,id:r,i:'refresh'})+(can('Export')?B('Download Excel','xmpxl',{sm:1,i:'download',dis:!rows.length}):'')+(can('Add')?B('New Bukti Potong','xmpnew',{sm:1,p:1,i:'plus'}):'')+'</div></div>';
  const h=xTable([['No. Bukti Potong'],['Tax Period'],['Date'],['Employee ID'],['Employee Name'],['KPP'],['PTKP'],['NPWP'],['Bruto',1],['PPh 21',1],['Status'],['']],
   rows.map(x=>'<tr><td>'+esc(x.number||'-')+'</td><td>'+esc(x.period||'')+'</td><td>'+esc(d10(x.date))+'</td><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name||'')+'</td>'+
    '<td>'+esc(x.kpp||'')+'</td><td>'+esc(x.ptkp||'')+'</td><td class="nowrap">'+esc(x.npwp||'')+'</td><td class="r">'+money(x.bruto)+'</td><td class="r">'+money(x.pph)+'</td><td>'+chipFor(x.status)+'</td><td style="white-space:nowrap">'+B('Open','xmpopen',{sm:1,id:x.id,i:'eye'})+'</td></tr>'),
   'No Bukti Potong in this tax period.');
  return ph('Mantan Pegawai',MP_SUB)+head+'<section class="card" style="overflow:hidden">'+h+'</section>'};
 V.xmp=r=>SRVX[XMP](r);
 CHG.xmpq=el=>{const P=xp(XMP);P.q=el.value.trim();P.st='';render()};
 CHG.xmpper=el=>{const P=mpP(),v=el.value;if(!/^\d{4}-\d\d$/.test(v))return;P[el.dataset.k]=v;if(P.from>P.to){if(el.dataset.k==='from')P.to=v;else P.from=v}P.st='';render()};
 ACT.xmpxl=()=>{const P=mpP(),R=(P.d&&P.d.rows)||[],hd=v=>({v,s:XS.hd});
  const H=['No. Bukti Potong','Tax Period','Date','Employee ID','Employee Name','Resign Date','KPP','KPP Name','PTKP','NPWP','Tax Object Code','Bruto','PPh 21','Rate (%)','THP','Status','Description'];
  saveXlsx('Mantan Pegawai '+P.from+' to '+P.to,xlsxBook([{name:'Mantan Pegawai',rows:[H.map(hd)].concat(R.map(x=>[xT(x.number||''),xT(x.period),xD(String(x.date||'').slice(0,10)),xT(x.employee_no),xT(x.full_name||''),
   xD(String(x.resign_date||'').slice(0,10)),xT(x.kpp),xT(x.kpp_name),xT(x.ptkp),xT(x.npwp),xT(x.object_code),xN(x.bruto),xN(x.pph),{v:+x.rate||0},xN(x.thp),xT(x.status),xT(x.description)])),
   opt:{widths:H.map(h=>Math.max(12,h.length+4)),freezeRow:1}}]));toast(R.length+' entr'+(R.length===1?'y':'ies')+' in the Excel file.')};
 /* the form: the employee (only those who left), the tax period, date, income and description; the tax data is shown, not typed */
 const mpForm=(vals,err,edit)=>{openModal({k:'pmf',t:(edit?'Edit':'New')+' Bukti Potong – Mantan Pegawai',w:720,sub:'Only an employee who left (Inactive) before the tax period. The Tax Object Code, KPP, PTKP and NPWP come from the server. Process shows the PPh 21 before it is saved.',
   fs:'Employee*#nik:emp=all|Tax Period (YYYY-MM)*#periode|Date*#tanggal:date|Income (Rp)*#upah:num|Description#deskripsi:area',vals,err,act:'xmpsave',ok:'Process',i:'play'});
  const M=S.modal;M.epLeft=1;M.edit=edit||null;M.prof=null;render();if(vals&&vals.nik)mpProf(vals.nik)};
 const mpInfo=M=>{const p=M&&M.prof;if(!p)return '<div id="xmpinfo" class="mut small" style="margin-top:10px">Choose the employee to see the KPP, PTKP, NPWP and the Tax Object Code.</div>';
  if(p.err)return '<div id="xmpinfo" class="banner" role="alert" style="margin-top:10px">'+esc(p.err)+'</div>';
  const c=(l,v)=>'<div><span class="mut small">'+l+'</span><div><b>'+esc(v||'—')+'</b></div></div>';
  return '<div id="xmpinfo" class="card" style="margin-top:12px;padding:12px 14px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">'+c('Resign Date',p.resign_date?d10(p.resign_date):'')+c('KPP',(p.kpp||'')+(p.kpp_name?' – '+p.kpp_name:''))+c('PTKP',p.ptkp)+c('NPWP',p.npwp)+
   '<div style="grid-column:1/-1">'+c('Tax Object Code (Coretax)',p.object_code+' – '+p.object_name)+'</div></div>'};
 const mpProf=nik=>{const M=S.modal;if(!M||!M.epLeft||!nik||(M.prof&&M.prof.employee_no===nik))return;M.prof={employee_no:nik,object_code:'',object_name:''};
  sapi('GET','payroll/former/profile?employee_no='+encodeURIComponent(nik)).then(p=>{if(S.modal===M)M.prof=p},e=>{if(S.modal===M)M.prof={employee_no:nik,err:e.message}}).then(()=>{const el=document.getElementById('xmpinfo');if(S.modal===M&&el)el.outerHTML=mpInfo(M)})};
 {const _mh=modalHtml;modalHtml=function(){let h=_mh.apply(this,arguments);const M=S.modal;if(!M||M.k!=='pmf'||!M.epLeft)return h;
   if(M.edit)h=h.replace('class="ep-q"','class="ep-q" disabled').replace(/<button type="button" class="ep-x"[^>]*>[\s\S]*?<\/button>/,'');
   return h.replace('<button type="submit" hidden></button></form>','<button type="submit" hidden></button></form>'+(M.prof&&!M.prof.kpp&&!M.prof.err&&!M.prof.object_code?'<div id="xmpinfo" class="mut small" style="margin-top:10px">Reading the tax data…</div>':mpInfo(M)))}}
 {const _ep=epRender;epRender=function(box){const M=S.modal;if(!M||!M.epLeft)return _ep.apply(this,arguments);const s=epList;epList=mpLeft;try{return _ep.apply(this,arguments)}finally{epList=s}}}
 {const _ec=epClose;epClose=function(box){const out=_ec.apply(this,arguments);const M=S.modal,h=box&&box.querySelector('input[type=hidden]');if(M&&M.epLeft&&h&&h.value)mpProf(h.value);return out}}
 ACT.xmpnew=()=>mpForm({periode:month0(),tanggal:TODAY});
 ACT.xmpedit=id=>{const x=((xp(XMP).d||{}).rows||[]).find(z=>String(z.id)===String(id));if(!x)return;const d=x.data||{};
  mpForm({nik:x.employee_no,periode:d.periode||x.period,tanggal:String(d.tanggal||x.date||'').slice(0,10),upah:d.upah,deskripsi:d.deskripsi},null,{id:x.id,version:x.version,nik:x.employee_no,item:d.kode_komponen_gaji||''})};
 PMOK.xmpsave_v=o=>{const E={};if(!/^(19|20)\d\d-(0[1-9]|1[0-2])$/.test(String(o.periode||'').trim()))E.periode='A month as YYYY-MM, e.g. 2026-12.';
  if(!(+o.upah>0)||!Number.isInteger(+o.upah))E.upah='A whole amount above 0.';if(!String(o.nik||'').trim())E.nik='Fill the employee ID.';
  else{const e=empBy(String(o.nik).trim());if(e&&!(e.status!=='Active'&&e.tanggal_resign))E.nik='Mantan Pegawai is only for an employee who left (Inactive).';
   else if(e&&String(e.tanggal_resign).slice(0,7)>=String(o.periode||'').trim()&&!E.periode)E.periode='The tax period must be after the resign month ('+String(e.tanggal_resign).slice(0,7)+').'}return E};
 const mpErr=(o,edit,e)=>{const er=e.errors||{},k=Object.keys(er)[0];mpForm(o,k?{[{employee_no:'nik'}[k]||k]:[].concat(er[k])[0]}:{nik:e.message},edit)};
 PMOK.xmpsave=(o,M)=>{const edit=M&&M.edit,v={nik:edit?edit.nik:String(o.nik).trim(),periode:String(o.periode).trim(),tanggal:o.tanggal,upah:String(Math.round(+o.upah)),deskripsi:o.deskripsi||'',edit};
  const back={nik:v.nik,periode:v.periode,tanggal:v.tanggal,upah:v.upah,deskripsi:v.deskripsi};
  srvWork('Processing…',()=>sapi('POST','payroll/former/preview',{employee_no:v.nik,periode:v.periode,upah:v.upah})).then(t=>{
   openModal({k:'confirm',t:'PPh 21 Mantan Pegawai',w:560,b:'<table style="width:100%"><tbody>'+
    [['Employee ID',esc(v.nik)],['Tax Period',esc(v.periode)],['Income earlier in this tax period','Rp '+money(t.earlier)],['Penghasilan Bruto','Rp '+money(t.bruto)],['PKP (bruto of the tax period)','Rp '+money(t.pkp)],
     ['PPh 21 Terutang','Rp '+money(t.pph)+' ('+esc(t.rate)+'%)'],['THP','<b>Rp '+money(t.thp)+'</b>']].map(x=>'<tr><td class="mut">'+x[0]+'</td><td class="r">'+x[1]+'</td></tr>').join('')+'</tbody></table>',
    ok:'Save',act:'xmpok',i:'check'});S.modal.v=v;S.modal.back=back;render()},e=>mpErr(back,edit,e))};
 ACT.xmpok=()=>{const M=S.modal,v=M&&M.v;if(!v)return;const data={periode:v.periode,tanggal:v.tanggal,upah:v.upah,deskripsi:v.deskripsi},edit=v.edit,back=M.back;
  if(edit&&edit.item)data.kode_komponen_gaji=edit.item;
  srvWork('Saving…',()=>edit?sapi('PUT','transactions/'+edit.id,{version:edit.version,data}):sapi('POST','transactions',{type:XMP,employee_no:v.nik,request_id:srvId(),data})).then(x=>{S.modal=null;const P=mpP();if(edit&&P.rec){P.rec=null;mpOpen(edit.id)}xAgain(XMP);
   toast(edit?'Saved.':'Saved'+(x&&x.status==='Posted'?' and posted.':': approve and post it, then print the BP 21.'))},e=>mpErr(back,edit,e))};
 /* O-50 (the user, 19-12-2026): one record page per Bukti Potong with its steps Created / Approved / Posted; the buttons of the status are there */
 const mpRecord=(r,d)=>{const can=b=>typeof xBtn!=='function'||xBtn(r,b),id=a=>d.id+'|'+a+'|'+d.version,cur=d.status==='Posted'?2:d.status==='Approved'?1:0,dd=d.data||{};
  const steps='<div class="row" role="list" aria-label="Steps" style="gap:0;align-items:flex-start;margin:4px 0 2px">'+(d.steps||[]).map((s,i)=>{const on=s.done,now=i===cur&&d.status!=='Canceled';
   return (i?'<span aria-hidden="true" style="flex:1;height:2px;margin-top:14px;background:'+(on?'var(--acc,#2563eb)':'var(--line,#e5e7eb)')+'"></span>':'')+'<div role="listitem" style="text-align:center;min-width:150px"'+(now?' aria-current="step"':'')+'>'+
    '<span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;font-weight:600;'+(on?'background:var(--acc,#2563eb);color:#fff':'border:2px solid var(--line,#d1d5db);color:var(--mut,#6b7280)')+'">'+(on?ic('check',16):(i+1))+'</span>'+
    '<div style="margin-top:6px;font-weight:600">'+esc(s.step)+'</div><div class="mut small">'+(on?esc((s.by||'')+(s.at?' · '+d10(s.at)+' '+String(s.at).slice(11,16):'')):'Not yet')+'</div></div>'}).join('')+'</div>';
  const f=(l,v)=>'<div><span class="mut small">'+esc(l)+'</span><br><b style="font-weight:600">'+(v===''||v==null?'—':esc(v))+'</b></div>';
  const btns=[B('PDF','xmppdf',{sm:1,id:d.id,i:'download'}),
   d.status==='Open'&&can('Edit')?B('Edit','xmpedit',{sm:1,id:d.id,i:'edit'}):'',d.status==='Open'&&can('Delete')?B('Delete','xmpdo',{sm:1,d:1,id:id('delete'),i:'trash'}):'',
   d.status==='Open'&&can('Approve')?B('Approve','xmpdo',{sm:1,p:1,id:id('approve'),i:'check'}):'',
   d.status==='Approved'&&can('Approve')?B('Unapprove','xmpdo',{sm:1,id:id('unapprove'),i:'undo'}):'',d.status==='Approved'&&can('Post')?B('Post','xmpdo',{sm:1,p:1,id:id('post'),i:'check'}):'',
   d.status==='Posted'&&can('Unpost')?B('Unpost','xmpdo',{sm:1,id:id('unpost'),i:'undo'}):''].join(' ');
  return ph('Bukti Potong '+(d.number||'#'+d.id),'Mantan Pegawai · '+esc(d.employee_no||'')+' '+esc(d.full_name||''),B('Back to the list','xmpback',{sm:1,i:'left'}))+
   '<section class="card" style="padding:16px 18px;margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><b>Status</b>'+chipFor(d.status)+'</div>'+steps+'</section>'+
   '<section class="card" style="padding:14px 16px;margin-bottom:14px"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px">'+
    f('Employee',(d.employee_no||'')+' · '+(d.full_name||''))+f('Resign Date',d10(d.resign_date))+f('Tax Period',d.periode||dd.periode)+f('Date',d10(d.date))+f('Tax Object Code',d.object_code)+f('Description',d.description)+'</div></section>'+
   '<section class="card" style="padding:14px 16px;margin-bottom:14px"><div class="tbar" style="padding:0 0 10px"><b>PPh 21</b></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px">'+
    f('Income',money(dd.upah))+f('Income earlier in this tax period',money(d.earlier))+f('Penghasilan Bruto',money(d.bruto))+f('PKP',money(d.pkp))+f('PPh 21',money(d.pph)+' ('+d.rate+'%)')+f('THP',money(d.thp))+'</div></section>'+
   (d.cancel_reason?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Last reason: '+esc(d.cancel_reason)+'</span></div>':'')+
   '<div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap">'+btns+'</div>'};
 const mpOpen=id=>srvWork('Loading…',()=>sapi('GET','payroll/former/'+id)).then(d=>{if(!d)return;mpP().rec=d;S.modal=null;render()},e=>srvInfo('Not loaded',[e.message]));
 ACT.xmpopen=id=>mpOpen(id);
 ACT.xmpback=()=>{mpP().rec=null;xAgain(XMP)};
 ACT.xmptax=id=>srvWork('Loading…',()=>sapi('GET','payroll/former/'+id)).then(t=>srvInfo('PPh 21 '+(t.number||'#'+id),['Tax period '+t.periode,'Income earlier in this tax period: Rp '+money(t.earlier),'Penghasilan Bruto: Rp '+money(t.bruto),
  'PKP: Rp '+money(t.pkp),'PPh 21: Rp '+money(t.pph)+' ('+t.rate+'%)','THP: Rp '+money(t.thp)]),e=>srvInfo('Not loaded',[e.message]));
 ACT.xmppdf=id=>srvWork('Making the BP 21…',async()=>{const res=await fetch('/hris-api/payroll/former/'+id+'/pdf',{credentials:'same-origin',cache:'no-store',redirect:'error'});
   if(!res.ok){let m='The PDF could not be made.';try{m=(await res.json()).message||m}catch(e){}throw new Error(m)}return res.blob()}).then(b=>{if(!b)return;const u=URL.createObjectURL(b);window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)},e=>srvInfo('PDF',[e.message]));
 ACT.xmpdo=id=>{const [x,a,v]=String(id).split('|'),go_=reason=>srvWork('Saving…',()=>sapi('POST','transactions/'+x+'/'+a,Object.assign({version:+v},reason?{reason}:{}))).then(()=>{S.modal=null;const P=mpP();if(P.rec){P.rec=null;if(a!=='delete')mpOpen(x)}xAgain(XMP);toast(a==='delete'?'Deleted.':'Done.')},e=>srvInfo('Not done',[e.message]));
  const T={unapprove:['Unapprove this Bukti Potong?','Unapprove'],unpost:['Unpost this Bukti Potong?','Unpost'],cancel:['Cancel this Bukti Potong?','Cancel it']}[a];
  if(T){openModal({k:'confirm',t:T[0],b:'Give the reason.',input:'Reason',ok:T[1],act:'xmpdoit',d:1,i:'undo'});S.modal.go=go_;render();return}
  if(a==='delete'){openModal({k:'confirm',t:'Delete this Bukti Potong?',b:'It was never approved. It is removed from the list; its number is free again.',ok:'Delete',act:'xmpdoit2',d:1,i:'trash'});S.modal.go=go_;render();return}go_()};
 ACT.xmpdoit=()=>{const M=S.modal,el=document.getElementById('cfin'),why=el?el.value.trim():'';if(!why){el&&el.focus();return}M.go(why)};
 ACT.xmpdoit2=()=>{const M=S.modal;if(M&&M.go)M.go()};
}

/* ===== Reports of payments after the resign month (the user, 12-12-2026) =====
 *  - e-Bupot BP 21 Mantan Pegawai: the posted Mantan Pegawai entries and the posted THR / Bonus paid as a Mantan Pegawai of a tax
 *    period, per withholder (KPP), with Download Excel.
 *  - e-Bupot A1 Resign: a payment of Monthly Salary Terminated Employee (or a THR taxed again, Re-final) after the resign month is
 *    income of the 1721-A1 (masa awal - resign month); the case says that the A1 must be corrected (Pembetulan).
 *  - e-Bupot 21 Monthly (BPMP): such a payment is not a TER month, so it is left out. */
{
 const XBP='/bupot_bp21';
 L(XBP,{t:'xbp21',ti:'e-Bupot BP 21 Mantan Pegawai',c:'',f:''});LIVE.add(XBP);
 navAdd30('tax-r',N('e-Bupot BP 21 Mantan Pegawai',XBP));
 const money=v=>(+v||0).toLocaleString('id-ID'),dmy=d=>String(d||'').slice(0,10).split('-').reverse().join('/');
 const bpRows=P=>(P.d.rows||[]).filter(x=>!P.kpp||x.kpp===P.kpp).map(x=>Object.assign({},x,{object_code:x.object_code||P.kop||''}));
 const BP_SUB='The BP 21 of payments to former employees in a tax period: Mantan Pegawai entries and THR / Bonus paid as a Mantan Pegawai, posted. PPh 21 = Pasal 17 x the bruto of the tax period. Compare the columns with the BP 21 import template of Coretax before the first upload.';
 SRVX[XBP]=r=>{const P=xp(r);if(!P.per)P.per=TODAY.slice(0,7);
  if(!xLoad(r,async p=>{p.d=await sapi('GET','payroll/former/report?period='+p.per)}))return xWait(r,'e-Bupot BP 21 Mantan Pegawai',BP_SUB);
  const all=P.d.rows||[];if(P.kop===undefined)P.kop=(all.find(x=>x.object_code)||{}).object_code||'';
  const R=bpRows(P),kpps=[...new Set(all.map(x=>x.kpp).filter(Boolean))].sort(),bad=R.filter(x=>String(x.tin||'').length!==16),noCode=R.filter(x=>!x.object_code);
  const head='<div class="card tbar" style="margin-bottom:12px;flex-wrap:wrap;gap:10px"><div class="row" style="gap:10px;flex-wrap:wrap">'+
   '<label class="row small" style="gap:6px">Tax period<input type="month" data-chg="xbpper" value="'+esc(P.per)+'" style="width:170px"></label>'+
   '<label class="row small" style="gap:6px">KPP<select data-chg="xbpkpp"><option value="">All</option>'+kpps.map(k=>'<option'+(k===P.kpp?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label>'+
   '<label class="row small" style="gap:6px">Tax Object Code of THR rows<input data-chg="xbpkop" value="'+esc(P.kop||'')+'" placeholder="as in Coretax" style="width:120px"></label><span class="mut small">'+R.length+' row(s)</span></div>'+
   '<div class="row" style="gap:6px">'+B('Refresh','xagain',{sm:1,id:r,i:'refresh'})+B('Download Excel','xbpxl',{sm:1,p:1,i:'dl',dis:!R.length})+'</div></div>'+
   (bad.length?'<div class="banner warn" style="margin-bottom:12px">'+ic('alert',16)+'<span>'+bad.length+' row(s) have no valid 16-digit NPWP/NIK: Coretax will refuse them.</span></div>':'')+
   (noCode.length?'<div class="banner warn" style="margin-bottom:12px">'+ic('alert',16)+'<span>'+noCode.length+' row(s) have no Tax Object Code: fill the code of the THR rows.</span></div>':'');
  const h=xTable([['Masa'],['Tahun'],['NPWP / NIK'],['Name'],['Kode Objek Pajak'],['Penghasilan Bruto',1],['DPP (%)',1],['Tarif (%)',1],['PPh 21',1],['Dokumen'],['Tanggal'],['KPP'],['ID TKU Pemotong'],['Source']],
   R.map(x=>'<tr'+(String(x.tin||'').length!==16?' class="bad"':'')+'><td>'+(+P.per.slice(5,7))+'</td><td>'+P.per.slice(0,4)+'</td><td class="num">'+esc(x.tin||'—')+'</td><td>'+esc(x.full_name)+'<div class="mut small">'+esc(x.employee_no)+'</div></td><td>'+esc(x.object_code||'—')+'</td>'+
    '<td class="r num">'+money(x.bruto)+'</td><td class="r">100</td><td class="r">'+esc(x.rate)+'</td><td class="r num">'+money(x.pph)+'</td><td>'+esc(x.document||'')+'</td><td>'+esc(dmy(x.date))+'</td><td>'+esc(x.kpp||'')+'</td><td class="num small">'+esc(x.id_tku||'')+'</td><td>'+esc(x.source)+'</td></tr>'),
   'No BP 21 in '+P.per+'.');
  return ph('e-Bupot BP 21 Mantan Pegawai',BP_SUB)+head+'<section class="card" style="overflow:hidden">'+h+'</section>'};
 V.xbp21=r=>SRVX[XBP](r);
 CHG.xbpper=el=>{if(!el.value)return;const P=xp(XBP);P.per=el.value;P.kop=undefined;P.st='';render()};
 CHG.xbpkpp=el=>{xp(XBP).kpp=el.value;render()};
 CHG.xbpkop=el=>{xp(XBP).kop=el.value.trim();render()};
 ACT.xbpxl=()=>{const P=xp(XBP),R=bpRows(P),y=+P.per.slice(0,4),m=+P.per.slice(5,7);
  const rows=[['','Masa Pajak','Tahun Pajak','NPWP/NIK Penerima','Nama Penerima','Kode Objek Pajak','Penghasilan Bruto','DPP (%)','Tarif (%)','PPh 21','Nomor Dokumen','Tanggal Dokumen','ID TKU Pemotong','KPP']]
   .concat(R.map(x=>['',m,y,xT(x.tin||''),xT(x.full_name),xT(x.object_code||''),{v:Math.round(+x.bruto||0),s:0},{v:100,s:0},{v:+x.rate||0,s:0},{v:Math.round(+x.pph||0),s:0},xT(x.document||''),xT(dmy(x.date)),xT(x.id_tku||''),xT(x.kpp||'')]));
  saveXlsx('Bupot BP21 Mantan Pegawai '+P.per+(P.kpp?' '+P.kpp:''),xlsxBook([{name:'DATA',rows,opt:{widths:[4,10,10,20,30,16,18,8,9,16,22,14,24,12]}}]))};

 /* A1: the payment after the resign month is income of the 1721-A1 (Monthly Salary Terminated Employee, THR Re-final); also a payment in
  * January / February of the next year corrects the A1 of the resign year (the user, O-21 / O-23 17-12-2026): such a row is a Pembetulan */
 if(typeof a1Cases==='function'){const _a1=a1Cases;a1Cases=function(P){const R=_a1.apply(this,arguments),y=P.yr||'2026';
  const it=pphNoOf;
  R.forEach(c=>{if(c.kind!=='Resign')return;const more=[];
   const pers=[];for(let m=c.m2+1;m<=12;m++)pers.push(y+'-'+String(m).padStart(2,'0'));pers.push((+y+1)+'-01',(+y+1)+'-02');
   pers.forEach(p=>{const run=(DB.payruns||[]).find(r=>r.period===p),x=run&&run.rows.find(z=>z.nik===c.e.nik&&z.is_posted==='Yes'&&z.calc&&z.calc.final&&z.calc.final.refinal&&String(z.calc.final.to||y).startsWith(y));
    /* the items as calculated (no BPJS after leaving: payLines would estimate JKK and JHT) */
    if(x){more.push(p);c.pembetulan=1;const put=(code,amt,ded)=>{const k=it(code);if(k==='10'){if(ded)c.iuran+=amt;return}if(ded&&!k)return;const v=ded?-amt:amt;
      if(k==='01')c.gaji+=v;else if(k==='02')c.tpph+=v;else if(k==='04')c.hon+=v;else if(k==='05')c.asur+=v;else if(k==='06')c.nat+=v;else if(k==='07')c.thr+=v;else c.tunj+=v};
     if(+x.calc.basic)put('I01',+x.calc.basic,false);(x.calc.comp||[]).forEach(([n,a,code])=>{const v=+a||0;if(v)put(code||compCode(n),Math.abs(v),v<0)})}
    if(p.startsWith(y))(DB.thr||[]).filter(r=>r.period===p).forEach(r=>r.rows.filter(z=>z.nik===c.e.nik&&z.is_posted==='Yes'&&z.refinal).forEach(z=>{c.thr+=+z.upah||0;if(!more.includes(p))more.push(p);
     /* the tax period was extended (PPh 21 Template ending later): Masa Akhir is that month */
     if(typeof z.refinal==='string'&&+z.refinal.slice(5,7)>c.m2){c.m2=+z.refinal.slice(5,7);c.extended=1}}))});
   if(more.length)c.note=(c.note?c.note+' ':'')+(c.extended?'Tax period extended to month '+c.m2+' by the PPh 21 Template: final with the THR of '+more.join(', ')+'.':'Paid after the resign month ('+more.join(', ')+'): taxed again in this A1, so the A1 and the SPT Masa of the resign month are corrected (Pembetulan).')});
  return P.pbo?R.filter(c=>c.pembetulan):R}}
 /* the A1 screen: Pembetulan only (O-23) */
 if(typeof V.bpa1==='function'){const _v=V.bpa1;V.bpa1=route=>{const P=pst(route);return _v(route).replace('<label class="small"><input type="checkbox" data-chg="a1prev"','<label class="small"><input type="checkbox" data-chg="a1pbo"'+(P.pbo?' checked':'')+'> Pembetulan only (paid after the resign month by Monthly Salary Terminated Employee)</label><label class="small"><input type="checkbox" data-chg="a1prev"')};
  CHG.a1pbo=el=>{pst('/bupot_a1').pbo=el.checked;render()}}

 /* BPMP: a payment after the resign month is not a TER month */
 if(typeof bpmpRows==='function'){const _bp=bpmpRows;bpmpRows=function(){return _bp.apply(this,arguments).filter(z=>!(z.x.calc&&z.x.calc.final&&z.x.calc.final.refinal))}}
}

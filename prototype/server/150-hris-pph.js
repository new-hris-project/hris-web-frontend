/* ===== PPh 21 (UAT 11-12-2026) =====
   PPh21 Final: search, a month, the KPP and the bruto of each result, and the terminations that the payroll already made final.
   Display PPh-21 Monthly / Annual: the tax of the payroll by the PPh items, a click opens the detail of one employee per month
   (horizontal or vertical, Save to Excel). PPh Template · PPh Items: the template as PPh items with Netto and Gross Up.
   KPP Master › Member List per company. PPh Income Master under its own name. Last SPT: a processed month is refused.
   PPh-21 Analysis: the report builder of PPh 21. The server gives the numbers (pph/detail, pph/items, pph/info, pph/template). */
{
 const PPI=[['01','Gaji / Pensiun atau THT/JHT'],['02','Tunjangan PPh'],['03','Tunjangan Lainnya, Uang Lembur dan sebagainya'],['04','Honorarium dan Imbalan Lain Sejenisnya'],['05','Premi Asuransi yang Dibayar Pemberi Kerja'],['06','Penerimaan dalam Bentuk Natura dan Kenikmatan Lainnya'],['07','Tantiem, Bonus, Gratifikasi, Jasa Produksi dan THR']];
 const n=v=>+v||0,lastDay=p=>{const [y,m]=String(p).split('-').map(Number);return new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)};
 const sinp=(act,r,v,ph_)=>'<div class="sin">'+ic('srch',16)+'<input data-chg="'+act+'" data-r="'+r+'" placeholder="'+esc(ph_||'NIK or name')+'" value="'+esc(v||'')+'"></div>';
 const has=(q,...v)=>!q||v.join(' ').toLowerCase().includes(q);
 const methodOf=m=>[m.method,m.final?(m.pph_final?'PPh21 Final':'Final')+' ('+(m.final.reason||'')+')':'',m.dt?'Borne by company':''].filter(Boolean).join(' · ');

 /* ---------- PPh21 Final ---------- */
 const FIN_HID=/^Already calculated as final|is not generated yet/;
 /* A4-05 (the user, 17-12-2026): the job attributes of the result month and the PPh template; the PPh Start Date as a date like the PPh End Date */
 const cn=(c,nm)=>c?c+(nm?' - '+nm:''):'';
 const FIN_ATTR=[['Company',x=>cn(x.company_code,x.company_name)],['Job Title',x=>cn(x.job_title_code,x.job_title_name)],['Job Level',x=>cn(x.job_level_code,x.job_level_name)],['Organization',x=>cn(x.organization_code,x.organization_name)],
  ['Payroll Location',x=>cn(x.payroll_location_code,x.payroll_location_name)],['Work Location',x=>cn(x.work_location_code,x.work_location_name)],['PPh Template',x=>cn(x.pph_template,x.pph_template_name)]];
 const finStart=x=>x.pph_start||(x.m1?String(x.period).slice(0,4)+'-'+String(x.m1).padStart(2,'0')+'-01':'');
 /* a move to another company ends the tax period at the old one like a termination (the user, 08-12 and 12-12-2026) */
 const finDate=c=>esc(dfmt(c.resign_date))+(c.reason==='Transfer'?'<div class="mut small">Moved '+esc(c.company||'')+' → '+esc(c.to_company||'')+'</div>':'');
 /* Terminated Employee Correction (the user, O-23 17-12-2026): the payments of Monthly Salary Terminated Employee that correct the final
  * tax of a year (also paid in January / February of the next year), with Processed In and Correction Period, for reporting and checking */
 const finTc=(P,r)=>{const y=P.tcy||TODAY.slice(0,4);
  if(P.tcf!==y){P.tcf=y;P.tcd=null;sapi('GET','payroll/terminated/tax?by=correction&year='+y).then(async d=>{const nos=[...new Set(d.rows.map(x=>x.employee_no))].filter(n=>!(P.info||{})[n]);P.info=P.info||{};
    for(let i=0;i<nos.length;i+=2000)Object.assign(P.info,await sapi('POST','pph/info',{employees:nos.slice(i,i+2000),date:TODAY}));P.tcd=d.rows;if(S.v===r)render()},e=>{P.tcd=[];P.tce=e.message;if(S.v===r)render()})}
  const inf=no=>(P.info||{})[no]||{},b=x=>x||{},q=(P.q||'').toLowerCase(),R=(P.tcd||[]).filter(x=>has(q,x.employee_no,x.full_name)),mn=p=>p?esc(pfmt(p)):'';
  return '<section class="card" style="overflow:hidden"><div class="tbar"><b>Terminated Employee Correction</b><label class="row small" style="gap:6px">Tax year<select data-chg="xftcy" data-r="'+r+'">'+[+TODAY.slice(0,4),+TODAY.slice(0,4)-1].map(v=>'<option'+(String(v)===y?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
   '<span class="mut small">Payments of Monthly Salary Terminated Employee that correct the final PPh 21 of '+esc(y)+': correct the 1721-A1 and the SPT Masa of the Correction Period (Pembetulan).</span>'+B('Download Excel','xftcxl',{sm:1,i:'download',dis:!R.length})+'</div>'+
   (P.tcd==null?'<div class="empty" style="padding:18px">Loading…</div>':P.tce?'<div class="banner warn">'+esc(P.tce)+'</div>':
   '<div class="tw"><table><thead><tr><th rowspan="2">Employee ID</th><th rowspan="2">Name</th><th rowspan="2">Processed In</th><th rowspan="2">Correction Period</th><th rowspan="2">PPh start</th><th rowspan="2">PPh end</th><th rowspan="2">KPP code</th><th rowspan="2">KPP name</th><th rowspan="2">Company NPWP</th><th rowspan="2">NPWP</th><th rowspan="2">PTKP</th><th rowspan="2">Reason</th><th rowspan="2">Salary Status</th><th colspan="2" style="text-align:center">Before</th><th colspan="2" style="text-align:center">After (final)</th><th colspan="3" style="text-align:center">Difference</th></tr><tr>'+
   ['Bruto','PPh 21','Bruto','PPh 21','Bruto','PPh 21','Tunjangan PPh'].map(x=>'<th class="r">'+x+'</th>').join('')+'</tr></thead><tbody>'+
   (R.map(x=>{const i=inf(x.employee_no);return '<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+mn(x.processed_period)+'</td><td><b>'+mn(x.correction_period)+'</b></td><td>'+mn(x.m1)+'</td><td class="nowrap">'+esc(x.resign_date?dfmt(x.resign_date):'')+'</td><td>'+esc(i.kpp||'')+'</td><td>'+esc(i.kpp_name||'')+'</td><td class="nowrap">'+esc(i.company_npwp||'')+'</td><td class="nowrap">'+esc(i.npwp||'')+'</td><td>'+esc(x.ptkp||i.ptkp||'')+'</td><td>'+esc(x.reason||'')+'</td><td>'+chipFor(x.status)+'</td>'+
    [b(x.before).bruto,b(x.before).pph,b(x.after).bruto,b(x.after).pph,b(x.difference).bruto,b(x.difference).pph,x.tunj].map(v=>'<td class="r">'+xAmt(v)+'</td>').join('')+'</tr>'}).join('')||'<tr><td colspan="20" class="empty">No payment of Monthly Salary Terminated Employee corrects '+esc(y)+'.</td></tr>')+'</tbody></table></div>')+'</section>'};
 CHG.xftcy=el=>{const P=xp(XFIN);P.tcy=el.value;render()};
 ACT.xftcxl=()=>{const P=xp(XFIN),inf=no=>(P.info||{})[no]||{},n=v=>+v||0,b=x=>x||{},q=(P.q||'').toLowerCase();
  offerCsv('Terminated Employee Correction '+(P.tcy||TODAY.slice(0,4)),toCsv(['Employee ID','Name','Processed In','Correction Period','PPh start month','PPh end date','KPP code','KPP name','Company NPWP','NPWP','PTKP','Reason','Salary Status','Bruto before','PPh 21 before','Bruto after','PPh 21 after','Bruto difference','PPh 21 difference','Tunjangan PPh difference'],
   (P.tcd||[]).filter(x=>has(q,x.employee_no,x.full_name)).map(x=>{const i=inf(x.employee_no);return [x.employee_no,x.full_name,x.processed_period,x.correction_period||'',x.m1||'',x.resign_date||'',i.kpp||'',i.kpp_name||'',i.company_npwp||'',i.npwp||'',x.ptkp||i.ptkp||'',x.reason||'',x.status||'',n(b(x.before).bruto),n(b(x.before).pph),n(b(x.after).bruto),n(b(x.after).pph),n(b(x.difference).bruto),n(b(x.difference).pph),n(x.tunj)]})),{text:['Employee ID','Processed In','Correction Period','PPh start month','KPP code','Company NPWP','NPWP']})};
 SRVX[XFIN]=r=>{const P=xp(r),sub='Final PPh 21 of employees whose termination, or move to another company, was posted after the payroll of that month. Payroll, payments and THR do not change.';
  if(!xLoad(r,async p=>{p.cases=await sapi('GET','payroll/final/cases');p.done=await sapi('GET','payroll/final');
   // the KPP and NPWP in parts of 2,000 employees: the server takes at most 5,000 in one call (UAT 13-12-2026)
   const nos=[...new Set(p.cases.map(c=>c.employee_no).concat(p.done.map(x=>x.employee_no)))].filter(Boolean);p.info={};
   for(let i=0;i<nos.length;i+=2000)Object.assign(p.info,await sapi('POST','pph/info',{employees:nos.slice(i,i+2000),date:TODAY}))}))return xWait(r,'PPh21 Final',sub);
  const q=(P.q||'').toLowerCase(),per=P.fper||'',inf=no=>(P.info||{})[no]||{},kpp=no=>{const i=inf(no);return i.kpp?i.kpp+(i.kpp_name?' · '+i.kpp_name:''):''};
  const pick=c=>has(q,c.employee_no,c.full_name)&&(!per||c.period===per);
  const C=P.cases.filter(pick),ok=C.filter(c=>!c.why),bad=C.filter(c=>c.why&&!FIN_HID.test(c.why)),fin=C.filter(c=>c.why&&FIN_HID.test(c.why)),done=P.done.filter(pick),tab=P.ft||'ok';
  const months=[...new Set(P.cases.map(c=>c.period).concat(P.done.map(x=>x.period)))].filter(Boolean).sort().reverse();
  const head='<div class="card tbar" style="margin-bottom:12px">'+sinp('xfq',r,P.q)+'<label class="row small" style="gap:6px">Period<select data-chg="xfper" data-r="'+r+'"><option value="">All months</option>'+months.map(m=>'<option value="'+m+'"'+(m===per?' selected':'')+'>'+esc(pfmt(m))+'</option>').join('')+'</select></label>'+
   '<span class="mut small">Process works on the employees shown.</span>'+(tab==='res'?B('Download Excel','xfxl',{sm:1,i:'download'}):'')+'</div>';
  const tabs='<div class="row" style="gap:6px;margin-bottom:14px">'+[['ok','Processable ('+ok.length+')'],['bad','Un-Processable ('+bad.length+')'],['fin','Final in Payroll ('+fin.length+')'],['res','Process Result ('+done.length+')'],['tc','Terminated Employee Correction'+(P.tcd&&P.tcf===(P.tcy||TODAY.slice(0,4))?' ('+P.tcd.length+')':'')]].map(x=>B(x[1],'xftab',{sm:1,p:tab===x[0],id:x[0]})).join('')+B('Reload','xfrel',{sm:1,i:'refresh'})+'</div>';
  let h='';
  if(tab==='ok'){const all=ok.length&&ok.every(c=>P.sel.has(c.id));
   h='<section class="card" style="overflow:hidden"><div class="tbar"><b>Processable employees</b>'+B('Process selected','xfin',{sm:1,p:1,dis:!P.sel.size||!xBtn(r,'Post')})+B('Process all shown','xfall',{sm:1,dis:!ok.length||!xBtn(r,'Post')})+'</div>'+
    xTable([['<input type="checkbox" data-chg="xfsall" aria-label="Select all"'+(all?' checked':'')+'>'],['Employee ID'],['Name'],['Join date'],['Termination date'],['Last salary month'],['KPP'],['PTKP']],ok.map(c=>'<tr><td><input type="checkbox" data-chg="xpsel" data-r="'+r+'" data-id="'+c.id+'" aria-label="Select '+esc(c.full_name)+'"'+(P.sel.has(c.id)?' checked':'')+'></td><td class="mut">'+esc(c.employee_no)+'</td><td>'+esc(c.full_name)+'</td><td>'+esc(dfmt(c.join_date||''))+'</td><td>'+finDate(c)+'</td><td>'+esc(pfmt(c.period))+'</td><td>'+esc(kpp(c.employee_no))+'</td><td>'+esc(inf(c.employee_no).ptkp||'')+'</td></tr>'),'Nobody needs a PPh21 Final for this choice.')+'</section>'}
  else if(tab==='bad'||tab==='fin')h='<section class="card" style="overflow:hidden"><div class="tbar"><b>'+(tab==='bad'?'Un-Processable employees':'Final in the payroll')+'</b><span class="mut small">'+(tab==='bad'?'Fix the reason first, then press Reload.':'Nothing to do here: the Monthly Salary calculated (or will calculate) their final PPh 21, because the termination was posted before the salary of that month was posted.')+'</span></div>'+
   xTable([['Employee ID'],['Name'],['Termination date'],['Month'],['KPP'],['Reason']],(tab==='bad'?bad:fin).map(c=>'<tr><td class="mut">'+esc(c.employee_no)+'</td><td>'+esc(c.full_name)+'</td><td>'+finDate(c)+'</td><td>'+esc(pfmt(c.period))+'</td><td>'+esc(kpp(c.employee_no))+'</td><td class="small">'+esc(c.why)+'</td></tr>'),'None.')+'</section>';
  else if(tab==='tc')h=finTc(P,r);
  else{const R=done;h='<section class="card" style="overflow:hidden"><div class="tbar"><b>Process Result</b><span class="mut small">Cancel undoes one result; the employee can be processed again.</span></div>'+
   '<div class="tw"><table><thead><tr><th rowspan="2">Employee ID</th><th rowspan="2">Name</th><th rowspan="2">Month</th><th rowspan="2">PPh Start Date</th><th rowspan="2">PPh End Date</th>'+FIN_ATTR.map(a=>'<th rowspan="2">'+a[0]+'</th>').join('')+'<th rowspan="2">KPP code</th><th rowspan="2">KPP name</th><th rowspan="2">Company NPWP</th><th rowspan="2">NPWP</th><th rowspan="2">PTKP</th><th rowspan="2">Method</th><th colspan="3" style="text-align:center">Before</th><th colspan="3" style="text-align:center">After (final)</th><th colspan="3" style="text-align:center">Difference</th><th rowspan="2">Note</th><th rowspan="2"></th></tr><tr>'+
   ['Bruto','PPh 21','Tunjangan PPh','Bruto','PPh 21','Tunjangan PPh','Bruto','PPh 21','Tunjangan PPh'].map(x=>'<th class="r">'+x+'</th>').join('')+'</tr></thead><tbody>'+
   (R.map(x=>{const i=inf(x.employee_no),b=x.before||{},a=x.after||{},y=String(x.period).slice(0,4);
    return '<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(pfmt(x.period))+'</td><td class="nowrap">'+esc(finStart(x)?dfmt(finStart(x)):'')+'</td><td class="nowrap">'+esc(x.resign?dfmt(x.resign):'')+'</td>'+FIN_ATTR.map(a=>'<td class="nowrap">'+esc(a[1](x))+'</td>').join('')+'<td>'+esc(i.kpp||'')+'</td><td>'+esc(i.kpp_name||'')+'</td><td class="nowrap">'+esc(i.company_npwp||'')+'</td><td class="nowrap">'+esc(i.npwp||'')+'</td><td>'+esc(x.ptkp||i.ptkp||'')+'</td><td>'+esc((x.method||'')+(x.reason?' · '+x.reason:''))+'</td>'+
     [b.bruto,b.pph,b.tunj,a.bruto,a.pph,a.tunj,n(a.bruto)-n(b.bruto),n(a.pph)-n(b.pph),n(a.tunj)-n(b.tunj)].map(v=>'<td class="r">'+xAmt(v)+'</td>').join('')+
     '<td class="small">'+esc([x.outdated?'The paid data changed: cancel and process again':'',x.gap?'Check income before '+x.gap:''].filter(Boolean).join('. '))+'</td><td>'+B('Cancel','xfinx',{sm:1,id:x.id+'|'+x.version,dis:!xBtn(r,'Unpost')})+'</td></tr>'}).join('')||'<tr><td colspan="29" class="empty">No result yet.</td></tr>')+'</tbody></table></div></section>'}
  const hid=P.cases.length-P.cases.filter(c=>!c.why||!FIN_HID.test(c.why)).length;
  return ph('PPh21 Final',sub)+head+tabs+(hid&&tab!=='fin'?'<p class="mut small" style="margin:0 0 12px">'+hid+' termination(s) are already final in the payroll: see the tab Final in Payroll.</p>':'')+h};
 CHG.xfq=el=>{const P=xp(XFIN);P.q=el.value;P.sel=new Set();render()};
 CHG.xfper=el=>{const P=xp(XFIN);P.fper=el.value;P.sel=new Set();render()};
 /* process all: only the employees shown (search and period) */
 ACT.xfall=()=>{const P=xp(XFIN),q=(P.q||'').toLowerCase();P.sel=new Set((P.cases||[]).filter(c=>!c.why&&has(q,c.employee_no,c.full_name)&&(!P.fper||c.period===P.fper)).map(c=>c.id));ACT.xfin()};
 CHG.xfsall=el=>{const P=xp(XFIN),q=(P.q||'').toLowerCase(),ok=(P.cases||[]).filter(c=>!c.why&&has(q,c.employee_no,c.full_name)&&(!P.fper||c.period===P.fper));P.sel=el.checked?new Set(ok.map(c=>c.id)):new Set();render()};
 ACT.xfxl=()=>{const P=xp(XFIN),q=(P.q||'').toLowerCase(),inf=no=>(P.info||{})[no]||{};
  offerCsv('PPh21 Final result',toCsv(['Employee ID','Name','Month','PPh Start Date','PPh End Date'].concat(FIN_ATTR.map(a=>a[0]),['KPP code','KPP name','Company NPWP','NPWP','PTKP','Method','Reason','Bruto before','PPh 21 before','Tunjangan PPh before','Bruto after','PPh 21 after','Tunjangan PPh after','Bruto difference','PPh 21 difference','Tunjangan PPh difference']),
   P.done.filter(x=>has(q,x.employee_no,x.full_name)&&(!P.fper||x.period===P.fper)).map(x=>{const i=inf(x.employee_no),b=x.before||{},a=x.after||{};return [x.employee_no,x.full_name,x.period,finStart(x),x.resign||''].concat(FIN_ATTR.map(a=>a[1](x)),[i.kpp||'',i.kpp_name||'',i.company_npwp||'',i.npwp||'',x.ptkp||'',x.method||'',x.reason||'',n(b.bruto),n(b.pph),n(b.tunj),n(a.bruto),n(a.pph),n(a.tunj),n(a.bruto)-n(b.bruto),n(a.pph)-n(b.pph),n(a.tunj)-n(b.tunj)])})),{text:['Employee ID','Month','PPh Start Date','PPh End Date','KPP code','Company NPWP','NPWP']})};

 /* ---------- Display PPh-21 Monthly: the numbers of the PPh items (pph/items), one month ---------- */
 const XPD='/pph_display_detail';
 SRVX[XPM]=r=>{const P=xp(r);P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));
  if(!xLoad(r,async p=>{const runs=await sapi('GET','payroll/runs?type=Salary');p.run=runs.find(x=>x.period===p.per)||null;p.rows=(await sapi('GET','pph/items?from='+p.per+'&to='+p.per)).rows;
   p.cand=p.run?await sapi('GET','payroll/candidates?period='+p.per):[]}))return xWait(r,'Display PPh-21 Monthly');
  const tab=P.tab||'list',q=(P.q||'').toLowerCase(),rows=P.rows.filter(x=>has(q,x.no,x.name,x.kpp,x.kpp_name)).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  const head='<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xpmper" data-r="'+r+'" value="'+esc(P.per)+'"></label>'+sinp('xpmq',r,P.q,'NIK, name or KPP')+'<span class="mut small">'+(P.run?'Payroll '+esc(P.run.code||'')+' · '+esc(P.run.status):'Payroll of this month is not generated yet')+(P.rows.some(x=>x.source==='Income Master')?' · '+P.rows.filter(x=>x.source==='Income Master').length+' from the PPh-21 Income Master':'')+'</span>'+B('Refresh','xpmrel',{sm:1,id:r})+B('Download Excel','xpmxl2',{sm:1,i:'download'})+'</div>';
  const tabs='<div class="row" style="gap:6px;margin-bottom:12px">'+[['list','List ('+rows.length+')'],['sum','Summary'],['np','Not Process ('+(P.cand||[]).length+')']].map(x=>B(x[1],'xpmtab',{sm:1,p:tab===x[0],id:r+'|'+x[0]})).join('')+'</div>';
  let h='';
  if(tab==='list'){const pg=xpPage(r,rows,P),tot=k=>rows.reduce((a,x)=>a+n(x[k]),0);
   h=xTable([['Employee ID'],['Name'],['Company'],['KPP'],['PTKP'],['TER'],['Gross (bruto)',1],['Rate',1],['PPh 21',1],['PPh 21 THR / Bonus',1],['Terminated pay (Pembetulan)'],['Method'],['Status']],pg.show.map(x=>'<tr class="click" data-act="xpdopen" data-id="'+esc(x.no+'|'+x.p.slice(0,4))+'" style="cursor:pointer" title="Open the detail"><td class="mut">'+esc(x.no)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.company||'')+'</td><td>'+esc(x.kpp?x.kpp+(x.kpp_name?' · '+x.kpp_name:''):'')+'</td><td>'+esc(x.ptkp||'')+'</td><td>'+esc(x.cat||'')+'</td><td class="r">'+xAmt(x.bruto)+'</td><td class="r">'+esc(x.rate!=null&&x.status?fmtN(+x.rate)+'%':'')+'</td><td class="r">'+xAmt(x.pph)+'</td><td class="r">'+xAmt(x.pphIrr)+'</td><td class="small">'+tpC(x).map(c=>'Processed in '+esc(pfmt(c.processed_in))+': bruto '+xAmt(c.bruto)+', PPh 21 '+xAmt(c.pph)).join('<br>')+'</td><td>'+esc(methodOf(x))+'</td><td>'+esc(x.status||'THR only')+'</td></tr>')
    .concat(rows.length?['<tr style="font-weight:700;background:#F8F9FC"><td colspan="6">Total</td><td class="r">'+xAmt(tot('bruto'))+'</td><td></td><td class="r">'+xAmt(tot('pph'))+'</td><td class="r">'+xAmt(tot('pphIrr'))+'</td><td colspan="3"></td></tr>']:[]),P.run?'No employee matches.':'Generate the Monthly Salary of this month first.')+pg.bar}
  else if(tab==='sum'){const G={};P.rows.forEach(x=>{const k=(x.company||'-')+'\u0001'+(x.kpp||'-'),g=G[k]||(G[k]={c:x.company||'-',k:x.kpp?x.kpp+(x.kpp_name?' · '+x.kpp_name:''):'-',n:0,b:0,p:0,i:0});g.n++;g.b+=n(x.bruto);g.p+=n(x.pph);g.i+=n(x.pphIrr)});
   h=xTable([['Company'],['KPP'],['Employees',1],['Gross (bruto)',1],['PPh 21',1],['PPh 21 THR / Bonus',1]],Object.keys(G).sort().map(k=>{const g=G[k];return '<tr><td>'+esc(g.c)+'</td><td>'+esc(g.k)+'</td><td class="r">'+g.n+'</td><td class="r">'+xAmt(g.b)+'</td><td class="r">'+xAmt(g.p)+'</td><td class="r">'+xAmt(g.i)+'</td></tr>'}),'No data.')}
  else h=xTable([['Employee ID'],['Name'],['Company'],['Join Date'],['Termination Date']],(P.cand||[]).filter(x=>has(q,x.employee_no,x.full_name)).map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(dfmt(x.join_date||''))+'</td><td>'+esc(x.resign_date?dfmt(x.resign_date):'')+'</td></tr>'),P.run?'Every employee of this month is processed.':'Generate the Monthly Salary of this month first.');
  return ph('Display PPh-21 Monthly','The PPh 21 of each employee as calculated in the Monthly Salary. Click an employee for the detail per PPh item.')+head+tabs+'<section class="card" style="overflow:hidden">'+h+'</section>'};
 ACT.xpmrel=r=>{xp(r).st='';render()};
 ACT.xpmxl2=()=>{const P=xp(XPM);offerCsv('Display PPh-21 Monthly '+P.per,toCsv(['Employee ID','Name','Company','KPP code','KPP name','NPWP','PTKP','TER','Gross (bruto)','Rate','PPh 21','PPh 21 THR / Bonus','Method','Status','Terminated pay processed in','Terminated pay bruto','Terminated pay PPh 21'].concat(PPI.map(x=>x[0]+' '+x[1]),['10 Iuran Pensiun']),
  (P.rows||[]).map(x=>[x.no,x.name,x.company||'',x.kpp||'',x.kpp_name||'',x.npwp||'',x.ptkp||'',x.cat||'',n(x.bruto),n(x.rate),n(x.pph),n(x.pphIrr),methodOf(x),x.status||'',tpC(x).map(c=>c.processed_in).join(' '),tpC(x).reduce((a,c)=>a+n(c.bruto),0),tpC(x).reduce((a,c)=>a+n(c.pph),0)].concat(PPI.map(i=>n(x.it[i[0]])),[n(x.it['10'])]))),{text:['Employee ID','KPP code','NPWP']})};

 /* ---------- Display PPh-21 Annual: a click opens the detail ---------- */
 const _xpa=SRVX[XPA];SRVX[XPA]=r=>_xpa(r).replace(/<tr><td class="mut">([^<]+)<\/td>/g,(m,no)=>'<tr class="click" data-act="xpdopen" data-id="'+no+'|'+esc(xp(r).y||TODAY.slice(0,4))+'" style="cursor:pointer" title="Open the detail"><td class="mut">'+no+'</td>');

 /* ---------- Display PPh-21 Detail: one employee, the months of a year by the PPh items (as Display PPh Detail of the old HRIS) ---------- */
 L(XPD,{t:'xpd',ti:'Display PPh-21 Detail',c:'',f:''});LIVE.add(XPD);navAdd30('tax-a',N('Display PPh-21 Detail',XPD));
 ACT.xpdopen=id=>{const [no,y]=String(id).split('|'),P=xp(XPD);P.no=no;P.y=y||TODAY.slice(0,4);P.st='';go(XPD)};
 const ROWS=[['','Months worked',m=>m.k,'c'],['','Source',m=>m.source||'Payroll','t'],['','KPP of the month',m=>m.kpp?m.kpp+(m.kpp_name?' · '+m.kpp_name:''):'','k'],['','PENGHASILAN BRUTO',null,'h']].concat(PPI.slice(0,6).map(([k,l])=>[k,l,m=>m.it[k]]),[
  ['','Total Regular Item 01-06',m=>m.reg,'b'],['','Difference to the bruto of the payroll',m=>n(m.diff)?m.diff:'','d'],['07',PPI[6][1],m=>m.it['07']],['08','Jumlah Penghasilan Bruto (1 s.d. 7)',m=>m.total,'b'],['10','Iuran Pensiun / JHT / JP (employee)',m=>m.it['10']],
  ['','PENGURANGAN (final month)',null,'h'],['09','Biaya Jabatan',m=>m.final?m.final.bj:''],['10','Iuran Pensiun',m=>m.final?m.final.iur:''],['11','Jumlah Pengurangan (9 + 10)',m=>m.final?n(m.final.bj)+n(m.final.iur):'','b'],
  ['','PENGHITUNGAN PPh PASAL 21 (final month)',null,'h'],['12','Penghasilan Netto (8 - 11)',m=>m.final?m.final.neto:''],['13','Penghasilan Netto Masa Sebelumnya',m=>m.final?m.final.prevNeto:''],['14','Penghasilan Netto untuk PPh 21',m=>m.final?m.final.netoTax:''],
  ['15','Penghasilan Tidak Kena Pajak (PTKP)',m=>m.final?m.final.pt:''],['16','Penghasilan Kena Pajak',m=>m.final?m.final.pkp:''],['17','PPh 21 atas Penghasilan Kena Pajak',m=>m.final?m.final.tax:''],['18','PPh 21 Dipotong Masa Sebelumnya',m=>m.final?m.final.prevTax:''],
  ['','PPh 21 TER paid Jan to the month before',m=>m.final?m.final.terPaid:''],['19','PPh 21 Terutang (this month)',m=>m.pph,'b'],['','PPh 21 Cumulative',m=>m.cum,'b'],
  ['','TER & PAYROLL',null,'h'],['','PTKP',m=>m.ptkp,'t'],['','TER Category',m=>m.cat?'TER '+m.cat:'','t'],['','TER Rate',m=>m.status&&!m.final?fmtN(+m.rate)+'%':'','t'],['','PPh 21 TER of the month',m=>m.final?m.terMonthly:m.pph],
  ['','Tunjangan PPh (payroll)',m=>m.it['02']],['','PPh 21 Bonus & THR (THR / Bonus run)',m=>m.pphIrr],['','KPP',m=>m.kpp,'t'],['','Method',m=>methodOf(m),'t'],['','Status',m=>m.status||'THR only','t']]);
 /* a payment of Monthly Salary Terminated Employee is shown in the resign month it corrects (the user, 17-12-2026) */
 const tpC=m=>m.corrections||[],tpSum=(m,k)=>tpC(m).length?tpC(m).reduce((a,c)=>a+n(c[k]),0):'';
 ROWS.push(['','TERMINATED EMPLOYEE PAYMENT (Pembetulan of this month)',null,'h','tp'],['','Processed In',m=>tpC(m).map(c=>pfmt(c.processed_in)).join(', '),'t','tp'],['','Bruto paid after leaving (in the bruto above)',m=>tpSum(m,'bruto'),'','tp'],
  ['','PPh 21 before',m=>tpC(m).length?tpC(m)[0].pph_before:'','','tp'],['','PPh 21 after (final again)',m=>tpC(m).length?tpC(m)[tpC(m).length-1].pph_after:'','','tp'],['','PPh 21 difference (D04 of the payment, in PPh 21 above)',m=>tpSum(m,'pph'),'b','tp']);
 const cellV=(v,k)=>k==='t'||k==='c'||k==='k'?esc(v==null?'':String(v)):v===''||v==null?'':rpN(Math.round(n(v)));
 SRVX[XPD]=r=>{const P=xp(r);P.y=P.y||TODAY.slice(0,4);const sub='The PPh 21 of one employee per month by the PPh items of the 1721-A1, from the saved payroll and the Approved PPh-21 Income Master (marked Income Master). Choose an employee, or click one in Display PPh-21 Monthly or Annual.';
  const pick='<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Employee<input data-chg="xpdemp" value="'+esc(P.no||'')+'" placeholder="Search employee ID or name" aria-label="Employee" autocomplete="off" style="min-width:420px"></label>'+
   '<label class="row small" style="gap:6px">Year<select data-chg="xpdy">'+[0,1,2].map(d=>String(+TODAY.slice(0,4)-d)).map(y=>'<option'+(y===P.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>'+
   (P.no?B('Horizontal','xpdview',{sm:1,p:(P.v||'h')==='h',id:'h'})+B('Vertical','xpdview',{sm:1,p:P.v==='v',id:'v'})+B('Refresh','xpdrel',{sm:1,i:'refresh'})+B('Save to Excel','xpdxl',{sm:1,i:'download'}):'')+'</div>';
  if(!P.no)return ph('Display PPh-21 Detail',sub)+pick+'<div class="card empty">Choose an employee.</div>';
  if(!xLoad(r,async p=>{p.d=await sapi('GET','pph/detail?employee='+encodeURIComponent(p.no)+'&year='+p.y)}))return ph('Display PPh-21 Detail',sub)+pick+(P.st==='err'?'<div class="banner" role="alert">'+esc(P.err||'')+'</div>':'<div class="card empty">Loading from the server…</div>');
  const d=P.d,i=d.info||{},M=xpdMonths(d);
  const top='<section class="card" style="padding:14px 18px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 18px">'+[['Employee',d.employee.no+' - '+d.employee.name],['Company',i.company_code||d.employee.company||''],['Method',i.method||''],['PPh Template',(i.template||'')+(i.template_name&&i.template_name!==i.template?' · '+i.template_name:'')],[i.kpp_multi?'KPP (current)':'KPP',(i.kpp||'')+(i.kpp_name?' · '+i.kpp_name:'')],['Company NPWP',i.company_npwp||''],['NPWP',i.npwp||''],['PTKP',i.ptkp||''],['Join / termination',dfmt(d.employee.join||'')+(d.employee.resign?' – '+dfmt(d.employee.resign):'')]].map(x=>'<div><div class="mut small">'+x[0]+'</div><b>'+esc(x[1]||'–')+'</b></div>').join('')+'</section>';
  if(!M.length)return ph('Display PPh-21 Detail',sub)+pick+top+'<div class="card empty">No salary of this employee in '+esc(P.y)+'.</div>';
  const show=xpdShow(d,M);let t;
  if((P.v||'h')==='h')t='<table class="sa-t"><thead><tr><th>No.</th><th>PPh Item</th>'+M.map(m=>'<th class="r">'+esc(m.p.slice(5))+(m.source==='Income Master'?'<div class="chip" title="PPh-21 Income Master, not payroll" style="font-size:10px">Income Master</div>':'')+'</th>').join('')+'</tr></thead><tbody>'+show.map(x=>x[3]==='h'?'<tr><td></td><td colspan="'+(M.length+1)+'" style="font-weight:700">'+esc(x[1])+'</td></tr>':
   '<tr'+(x[3]==='b'?' style="font-weight:600"':'')+'><td>'+esc(x[0])+'</td><td class="nowrap">'+esc(x[1])+'</td>'+M.map(m=>'<td class="r nowrap">'+cellV(x[2](m),x[3])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  else{const C=show.filter(x=>x[3]!=='h');t='<table class="sa-t"><thead><tr><th>Month</th>'+C.map(x=>'<th class="r" title="'+esc(x[1])+'">'+esc((x[0]?x[0]+' ':'')+x[1])+'</th>').join('')+'</tr></thead><tbody>'+M.map(m=>'<tr><td class="nowrap">'+esc(pfmt(m.p))+(m.source==='Income Master'?'<div class="chip" title="PPh-21 Income Master, not payroll" style="font-size:10px">Income Master</div>':'')+'</td>'+C.map(x=>'<td class="r nowrap">'+cellV(x[2](m),x[3])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
  return ph('Display PPh-21 Detail',sub)+pick+top+'<section class="card" style="overflow:hidden"><div class="tw sa-w">'+t+'</div></section>'};
 /* the KPP of each month near the top only when the year has more than one KPP (UAT A11); then the KPP row below is not repeated */
 function xpdShow(d,M){const multi=!!(d.info&&d.info.kpp_multi);return ROWS.filter(x=>(x[4]!=='tp'||M.some(m=>tpC(m).length))&&(x[3]!=='d'||M.some(m=>x[2](m)!==''))&&(x[3]!=='k'||multi)&&!(multi&&x[1]==='KPP'))}
 function xpdMonths(d){let cum=0;return (d.months||[]).map((m,k)=>{cum+=n(m.pph);return Object.assign({},m,{k:m.final&&m.final.n?k+1+' / '+m.final.n:k+1,cum})})}
 CHG.xpdemp=el=>{const P=xp(XPD),v=String(el.value||'').trim().split(' ')[0];if(!v||v===P.no)return;P.no=v;P.st='';render()};
 CHG.xpdy=el=>{const P=xp(XPD);P.y=el.value;P.st='';render()};
 ACT.xpdview=id=>{xp(XPD).v=id;render()};
 ACT.xpdrel=()=>{xp(XPD).st='';render()};
 ACT.xpdxl=()=>{const P=xp(XPD),d=P.d;if(!d)return;const M=xpdMonths(d),show=xpdShow(d,M),hd=v=>({v,s:XS.hd}),val=(x,m)=>{const v=x[2](m);return x[3]==='t'||x[3]==='c'||x[3]==='k'?String(v==null?'':v):v===''||v==null?'':Math.round(n(v))};
  const rows=[[{v:'Display PPh-21 Detail '+P.y,s:XS.title}],['Employee',d.employee.no+' - '+d.employee.name],[d.info.kpp_multi?'KPP (current)':'KPP',(d.info.kpp||'')+' '+(d.info.kpp_name||'')],['Method',d.info.method||''],[],['No.','PPh Item'].concat(M.map(m=>m.p)).map(hd)];
  show.forEach(x=>rows.push(x[3]==='h'?[{v:'',s:XS.tot},{v:x[1],s:XS.tot}]:[x[0],x[1]].concat(M.map(m=>val(x,m)))));
  saveXlsx('Display PPh-21 Detail '+d.employee.no+' '+P.y,xlsxBook([{name:'PPh Detail',rows,opt:{freezeRow:6}}]))};

 /* ---------- PPh Template · PPh Items (as the old HRIS: the PPh items with their salary items, Netto and Gross Up) ---------- */
 const XPT='/pph_template_items';L(XPT,{t:'xpt',ti:'PPh Template · PPh Items',c:'',f:''});LIVE.add(XPT);
 (function(){const path=IDX['/pph_template'];if(!path)return;const grp=path[path.length-2];if(!grp||!grp.k||grp.k.some(x=>x.r===XPT))return;const nn=N('PPh Template · PPh Items',XPT);grp.k.splice(grp.k.findIndex(x=>x.r==='/pph_template')+1,0,nn);nn.top=path[0];IDX[XPT]=path.slice(0,-1).concat([nn]);if(typeof IDX_R!=='undefined')IDX_R[XPT]=nn})();
 /* Add, Edit and Delete per table (the user, 15-12-2026, as "PPh-21 Components" of the old HRIS): the only place where the salary
  * items of a PPh Template change (no PPh item in the Salary Item master). Add ticks active salary items of the master; Edit moves
  * one ticked item to another PPh item or to Netto / Gross Up; Delete takes the ticked items out. Netto and Gross Up follow the
  * method: Mix has both, Gross Up only Gross Up, the other methods only Netto. Server: masters/{id}/pph-items. */
 const xptErr=e=>{const k=Object.keys(e.errors||{})[0];return k?[].concat(e.errors[k])[0]:e.message};
 const xptOnly=t=>t.method==='Mix'?null:t.method==='Gross Up'?'Gross Up':'Netto';
 SRVX[XPT]=r=>{const P=xp(r),T=refRows('/pph_template').filter(x=>x.status!=='Inactive'&&x.aktif!=='Inactive');P.tc=P.tc||(T[0]&&T[0].kode)||'';P.tk=P.tk||{};
  const sub='The salary items of a PPh Template per PPh item (1721-A1), Netto or Gross Up. Salary items are added, edited and deleted only here.';
  const pick='<div class="card tbar" style="margin-bottom:12px"><label class="row small" style="gap:6px">Template<select data-chg="xptc">'+T.map(t=>'<option value="'+esc(t.kode)+'"'+(t.kode===P.tc?' selected':'')+'>'+esc(t.kode+(t.nama&&t.nama!==t.kode?' · '+t.nama:''))+'</option>').join('')+'</select></label>'+B('Open PPh Template','xptgo',{sm:1})+'</div>';
  if(!P.tc)return ph('PPh Template · PPh Items',sub)+pick+'<div class="card empty">No PPh Template yet.</div>';
  if(!xLoad(r,async p=>{p.t=await sapi('GET','pph/template/'+encodeURIComponent(p.tc))}))return xWait(r,'PPh Template · PPh Items',sub);
  const t=P.t,ed=xBtn('/pph_template','Edit')&&t.id,only=xptOnly(t);let rows=t.rows||[];
  if(t.all_items)rows=refRows('/komponen_gaji').filter(x=>x.pph21&&x.pph21!=='Not taxable').map(x=>({pph:x.iod==='Deduction'?'01':'03',code:x.kode,name:x.nama,iod:x.iod,method:x.value_type||'Monthly',type:x.metode,source:x.sistem||'Payroll',part:t.method==='Gross Up'?'Gross Up':'Netto'}));
  const items=(t.items&&t.items.length?t.items:PPI.map(x=>({code:x[0],name:x[1]}))).filter(x=>['01','02','03','04','05','06','07','10'].includes(x.code)||rows.some(r_=>r_.pph===x.code));
  const sel=P.ti&&items.some(x=>x.code===P.ti)?P.ti:(items[0]&&items[0].code);P.ti=sel;
  const left='<section class="card" style="overflow:hidden"><div class="tbar"><b>PPh Items</b></div>'+items.map(x=>{const c=rows.filter(r_=>r_.pph===x.code).length;return '<button class="bws-i'+(x.code===sel?' on':'')+'" data-act="xpti" data-id="'+esc(x.code)+'" style="display:flex;justify-content:space-between;width:100%;text-align:left;padding:10px 14px"><span>'+esc(x.code+' - '+x.name)+'</span><span class="mut small">'+c+'</span></button>'}).join('')+'</section>';
  const tbl=part=>{const R=rows.filter(r_=>r_.pph===sel&&r_.part===part),tk=P.tk[part]||(P.tk[part]=[]),can=ed&&!t.all_items,off=only&&only!==part;
   const bar=can?B('Add','xptadd',{sm:1,i:'plus',id:part})+B('Edit','xpted',{sm:1,id:part})+B('Delete','xptdel',{sm:1,d:1,i:'trash',id:part}):'';
   return '<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b style="flex:1">'+part+'</b><span class="mut small">'+R.length+' salary item(s)'+(off?' · not used by this method':'')+'</span>'+(off?'':bar)+'</div>'+
    xTable([[''],['Salary Item Code'],['Salary Item Name'],['Natura Group Code'],['Natura Group Name'],['Inc. / Ded.'],['Method'],['Type'],['Source']],R.map(x=>'<tr><td>'+(can?'<input type="checkbox" aria-label="Select '+esc(x.code)+'" data-chg="xptk" data-k="'+esc(part)+'" data-v="'+esc(x.code)+'"'+(tk.includes(x.code)?' checked':'')+'>':'')+'</td><td>'+esc(x.code)+'</td><td>'+esc(x.name||'')+(x.known===false?' <span class="mut small">(not in Salary Items)</span>':'')+'</td><td>'+esc(x.natura_code||'')+'</td><td>'+esc(x.natura_name||'')+'</td><td>'+esc(x.iod||'')+'</td><td>'+esc(x.method||'')+'</td><td>'+esc(x.type||'')+'</td><td>'+esc(x.source||'')+'</td></tr>'),'No data to display.')+'</section>'};
  const right='<div><div class="card tbar" style="margin-bottom:12px"><b>PPh Items: '+esc(sel+' - '+((items.find(x=>x.code===sel)||{}).name||''))+'</b><span class="mut small">Template '+esc(t.code)+' · Method: '+esc(t.method||'–')+(t.none?' · no salary item yet: nothing is taxed':t.all_items?' · no list: the PPh 21 setting of each salary item counts':'')+'</span></div>'+tbl('Netto')+tbl('Gross Up')+'</div>';
  return ph('PPh Template · PPh Items',sub)+pick+'<div style="display:grid;grid-template-columns:minmax(260px,1fr) 2fr;gap:14px;align-items:start">'+left+right+'</div>'};
 CHG.xptc=el=>{const P=xp(XPT);P.tc=el.value;P.ti='';P.tk={};P.st='';render()};
 CHG.xptk=el=>{const P=xp(XPT),k=el.dataset.k,a=P.tk[k]||(P.tk[k]=[]),v=el.dataset.v;P.tk[k]=el.checked?a.concat(a.includes(v)?[]:[v]):a.filter(x=>x!==v)};
 ACT.xpti=id=>{const P=xp(XPT);P.ti=id;P.tk={};render()};
 ACT.xptgo=()=>go('/pph_template');
 const xptSend=(body,done)=>{const P=xp(XPT),t=P.t;srvWork('Saving…',async()=>{try{const x=await sapi('POST','masters/'+t.id+'/pph-items',Object.assign({version:t.version},body));/* the PPh Template list keeps the new version, so its form saves on */const row=(DB['/pph_template']||[]).find(z=>z.kode===t.code);if(row&&x){row.pph_items=x.pph_items;row.gu_comp=x.gu_comp;row.__v=x.version}S.modal=null;P.tk={};P.st='';toast(done);render()}catch(e){if(S.modal){S.modal.err=xptErr(e);render()}else toast(xptErr(e))}})};
 ACT.xptadd=part=>{const P=xp(XPT),have=new Set((P.t.rows||[]).map(x=>x.code));
  const K=refRows('/komponen_gaji').filter(k=>k.kode&&!have.has(String(k.kode).toUpperCase())&&k.aktif!=='Inactive'&&k.status!=='Inactive').sort((a,b)=>String(a.kode).localeCompare(String(b.kode)));
  if(!K.length){toast('Every active salary item is already in this template.');return}
  openModal({k:'xptm',op:'add',part,pph:P.ti,K:K.map(k=>[String(k.kode),String(k.kode)+' - '+(k.nama||'')+(k.iod?' ('+k.iod+')':'')]),pick:[],err:''})};
 ACT.xpted=part=>{const P=xp(XPT),tk=P.tk[part]||[];if(tk.length!==1){toast('Tick one salary item to edit.');return}
  openModal({k:'xptm',op:'edit',part,pph:P.ti,code:tk[0],err:''})};
 ACT.xptdel=part=>{const P=xp(XPT),tk=P.tk[part]||[];if(!tk.length){toast('Tick the salary items to delete.');return}
  openModal({k:'confirm',t:'Delete salary items?',b:esc(tk.join(', '))+' will be taken out of template '+esc(P.t.code)+' ('+esc(P.ti)+' '+esc(part)+'). The payroll does not tax them in this template anymore.',ok:'Delete',act:'xptdelok',d:1,i:'trash',id:part})};
 ACT.xptdelok=part=>{const P=xp(XPT);xptSend({op:'delete',items:(P.tk[part]||[]).slice()},'Salary items deleted.')};
 CHG.xptv=el=>{const M=S.modal,k=el.dataset.k;if(k==='pick'){M.pick=el.checked?M.pick.concat([el.value]):M.pick.filter(x=>x!==el.value)}else M[k]=el.value};
 ACT.xptok=()=>{const M=S.modal;if(M.op==='add'&&!M.pick.length){M.err='Tick at least one salary item.';render();return}
  xptSend({op:M.op,items:M.op==='add'?M.pick:[M.code],pph:M.pph,part:M.part},M.op==='add'?'Salary items added.':'Salary item saved.')};
 const xptModal=M=>{const P=xp(XPT),t=P.t,items=(t.items&&t.items.length?t.items:PPI.map(x=>({code:x[0],name:x[1]}))).filter(x=>['01','02','03','04','05','06','07','10'].includes(x.code)),only=xptOnly(t);
  const sel_=(k,opts,cur)=>'<select data-chg="xptv" data-k="'+k+'">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===cur?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
  const list=M.op==='add'?'<div class="lbl"><span>Salary Items<span class="req">*</span></span><div style="max-height:300px;overflow:auto;border:1px solid var(--line,#ddd);border-radius:8px;padding:6px 10px">'+M.K.map(o=>'<label class="row" style="gap:8px;padding:3px 0"><input type="checkbox" data-chg="xptv" data-k="pick" value="'+esc(o[0])+'"'+(M.pick.includes(o[0])?' checked':'')+'> '+esc(o[1])+'</label>').join('')+'</div></div>'
   :'<div class="lbl"><span>Salary Item</span><b>'+esc(M.code+' - '+(((t.rows||[]).find(x=>x.code===M.code)||{}).name||''))+'</b></div>';
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(640px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+(M.op==='add'?'Add Salary Items':'Edit Salary Item')+'</h2>'+
   '<p class="mut small" style="margin:4px 0 12px">Template '+esc(t.code)+' · Method: '+esc(t.method||'–')+'. A salary item is in one PPh item of a template.</p>'+
   '<label class="lbl"><span>PPh Item<span class="req">*</span></span>'+sel_('pph',items.map(x=>[x.code,x.code+' - '+x.name]),M.pph)+'</label>'+
   '<label class="lbl"><span>Netto / Gross Up<span class="req">*</span></span>'+sel_('part',(only?[only]:['Netto','Gross Up']).map(x=>[x,x]),M.part)+'</label>'+list+
   (M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','mclose',{})+B('Save','xptok',{p:1})+'</div></div></div>'};
 const _m150=modalHtml;modalHtml=function(){const M=S.modal;return M&&M.k==='xptm'?xptModal(M):_m150()};
 /* PPh Template form: the salary items and the Gross Up list are set in PPh Template · PPh Items, not typed here */
 {const c=CFG['/pph_template'];if(c){c.F=(c.F||[]).filter(f=>!['pph_items','gu_comp'].includes(f.k));c._D=null}}

 /* ---------- KPP Master › Company · Location · Level: the Member List of a company (as the old HRIS) above the combinations ---------- */
 const _k=V.kpp37;if(_k)V.kpp37=function(route){const h=_k.apply(this,arguments),P=pst(route);if((P.kt||'mst')!=='mem')return h;
  const M=Array.isArray(DB.kppMem)?DB.kppMem:[],CO=refRows('/perusahaan'),co=P.kco&&CO.some(c=>c.kode===P.kco)?P.kco:(CO[0]&&CO[0].kode)||'',q=(P.kmq||'').toLowerCase();
  const lo=k=>nmOf('/lokasi',k)||'',lv=k=>nmOf('/tingkat_jabatan',k)||'',R=[];
  M.forEach((m,ci)=>{if((m.co||[]).length&&!(m.co||[]).includes(co))return;const L_=(m.loc||[]).length?m.loc:[''],V_=(m.lvl||[]).length?m.lvl:[''];L_.forEach(l=>V_.forEach(v=>R.push({kpp:m.kpp,l,v,ci,any:!(m.co||[]).length})))});
  const S_=R.filter(x=>has(q,x.kpp,nmOf(KPP,x.kpp),x.l,lo(x.l),x.v,lv(x.v))).sort((a,b)=>String(a.kpp).localeCompare(b.kpp)||String(a.l).localeCompare(b.l)||String(a.v).localeCompare(b.v));
  const card_='<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar"><b>Member List</b><label class="row small" style="gap:6px">Company<select data-chg="kmco">'+CO.map(c=>'<option value="'+esc(c.kode)+'"'+(c.kode===co?' selected':'')+'>'+esc(c.kode+' · '+c.nama)+'</option>').join('')+'</select></label>'+
   '<input data-chg="kmq" value="'+esc(P.kmq||'')+'" placeholder="Search KPP, location or level" style="width:240px"><span class="mut small">'+S_.length+' row(s) · from the combinations below; (any) = every location or level</span></div>'+
   xTable([['KPP Code'],['KPP Name'],['Location Code'],['Location Name'],['Job Level Code'],['Job Level Name'],['Combination']],S_.slice(0,1000).map(x=>'<tr><td>'+esc(x.kpp)+'</td><td>'+esc(nmOf(KPP,x.kpp)||'')+'</td><td>'+esc(x.l||'(any)')+'</td><td>'+esc(x.l?lo(x.l):'')+'</td><td>'+esc(x.v||'(any)')+'</td><td>'+esc(x.v?lv(x.v):'')+'</td><td class="mut small">'+(x.ci+1)+(x.any?' · any company':'')+'</td></tr>'),'No KPP combination for this company.')+'</section>';
  // the members were shown twice, as this list and as the combination cards (UAT 13-12-2026): view shows only the Member List,
  // Edit shows only the combinations that are changed
  const b=h.indexOf('<div class="bws-b">');if(b<0)return h;if(P.__ed)return h;return h.slice(0,b+19)+card_+'</div></div>'};
 CHG.kmco=el=>{pst(KPP).kco=el.value;render()};
 CHG.kmq=el=>{pst(KPP).kmq=el.value;render()};

 /* ---------- PPh Income Master: under its own name (it was "Previous Employer Income"; UAT 11-12-2026 could not find it) ---------- */
 (function(){const walk=L_=>{(L_||[]).forEach(x=>{if(x.r==='/pph_income_master')x.l='PPh-21 Income Master';if(x.k)walk(x.k)})};walk(NAV);if(typeof IDX_R!=='undefined'&&IDX_R['/pph_income_master'])IDX_R['/pph_income_master'].l='PPh-21 Income Master';if(CFG['/pph_income_master'])CFG['/pph_income_master'].ti='PPh-21 Income Master'})();

 /* ---------- Last SPT: the month of the SPT Process Date must not be processed yet (the server refuses it) ---------- */
 {const c=CFG['/employee_last_spt'];if(c&&c.F){const f=c.F.find(x=>x.k==='spt_process_date');if(f){f.l='SPT Process Date (a month whose salary is not processed yet)';c._D=null}}}

 /* ---------- PPh-21 Analysis: the report builder of PPh 21 (as PPh-21 Analysis Design of the old HRIS) ---------- */
 const XPAN='/pph_analysis';L(XPAN,{t:'xpan',ti:'PPh-21 Analysis',c:'',f:''});LIVE.add(XPAN);
 (function(){const path=IDX['g:tax-r'];if(!path)return;const grp=path[path.length-1];if(grp.k.some(x=>x.r===XPAN))return;const nn=N('PPh-21 Analysis',XPAN);grp.k.unshift(nn);nn.top=path[0];IDX[XPAN]=path.concat([nn]);if(typeof IDX_R!=='undefined')IDX_R[XPAN]=nn})();
 const PA={src:'pph-emp',got:{}};
 const PDIM=[['emp','Employee ID + Name'],['no','Employee ID'],['name','Employee Name'],['co','Company Code'],['kpp','KPP Code'],['kppn','KPP Name'],['npwp','NPWP'],['cnpwp','Company NPWP'],['ptkp','PTKP'],['cat','TER Category'],['meth','Method'],['st','Status'],['src','Source (Payroll / Income Master)']];
 const facts=S=>{const k=(S.from||'')+'|'+(S.to||''),D=PA.got[k]||[];return D.map(x=>({per:x.p,emp:x.no,d:{emp:x.no+' - '+x.name,no:x.no,name:x.name,co:x.company,kpp:x.kpp,kppn:x.kpp_name,npwp:x.npwp,cnpwp:x.company_npwp,ptkp:x.ptkp,cat:x.cat,meth:methodOf(x),st:x.status||'THR only',src:x.source||'Payroll'},
  m:{bruto:n(x.total),reg:n(x.pph),irr:n(x.pphIrr),pph:n(x.pph)+n(x.pphIrr),ibruto:n(x.total),ipph:n(x.pph)+n(x.pphIrr),g01:n(x.it['01']),g02:n(x.it['02']),g03:n(x.it['03']),g04:n(x.it['04']),g05:n(x.it['05']),g06:n(x.it['06']),r16:n(x.reg),g07:n(x.it['07']),g10:n(x.it['10']),diff:n(x.diff)}}))};
 const load=async S=>{if(!S.from)S.from=SRV.lastPer||TODAY.slice(0,7);if(!S.to)S.to=S.from;if(S.from.slice(0,4)!==S.to.slice(0,4))throw new Error('Choose months of one year.');
  const k=S.from+'|'+S.to;if(!PA.got[k]){PA.got={};PA.got[k]=(await sapi('GET','pph/items?from='+S.from+'&to='+S.to)).rows}};
 /* the months start at the last month with a salary */
 const base={g:'pph',ptype:'month',emp:1,dims:()=>PDIM,facts,load,prep:async S=>{if(!S.from){const R=await sapi('GET','payroll/runs?type=Salary'),p=R.map(x=>x.period).sort().pop();S.from=S.to=p||TODAY.slice(0,7)}}};
 RB.add(Object.assign({},base,{id:'pph-emp',label:'PPh-21 per Employee (Bruto, Regular, Irregular)',defOut:['no','name','co','kpp','kppn','npwp','ptkp'],defMeas:['bruto','reg','irr','pph'],
  meas:[['bruto','Penghasilan Bruto'],['reg','PPh-21 Regular'],['irr','PPh-21 Irregular (THR / Bonus)'],['pph','PPh-21']]}));
 RB.add(Object.assign({},base,{id:'pph-items',label:'PPh-21 Items (1721-A1 lines)',defOut:['no','name','kpp','kppn'],defMeas:['g01','g02','g03','g05','r16','g07','ibruto','ipph','g10'],
  meas:[['g01','Gaji'],['g02','Tunjangan PPh'],['g03','Tunjangan Lainnya'],['g04','Honorarium'],['g05','Premi Asuransi'],['g06','Natura'],['r16','Total Bruto (1 s.d. 6)'],['g07','Tantiem, Bonus, Gratifikasi'],['ibruto','Penghasilan Bruto'],['ipph','PPh-21'],['g10','Iuran Pensiun atau Iuran THT/JHT'],['diff','Difference to the payroll bruto']]}));
 RB.onSrc.pph=src=>{PA.src=src;render()};
 SRVX[XPAN]=r=>RB.view('pph',PA.src,'PPh-21 Analysis','The PPh 21 of the payroll by employee, KPP and PPh item. Choose the months (one year), the attributes and amounts, then Run. Save the design as a report template for next month. A month of all employees takes some seconds.');

 /* ---------- PPh-21 Income Master (as Pro-Int): per employee and year, the income of each month by PPh item and method, for months
  * the payroll of HRIS did not pay. Open -> Approved; item 02 (Tunjangan PPh) is calculated, a month paid by the payroll is locked. ---------- */
 const XIM='/pph_income_master',MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
 /* UAT 13-12-2026: New / Edit / Delete (cancel a draft) / Search as the other menus; only the years up to this year (a later year
  * has nothing to enter); New offers only Active employees who worked in the year (B5, the user 14-12-2026: the server refuses others) */
 const ximYears=()=>{const y=+TODAY.slice(0,4);return [0,1,2].map(d=>String(y-d))};
 const ximActive=y=>(DB[SRVPDC]||[]).filter(x=>{if(x.status!=='Active')return false;const j=String(x.tanggal_bergabung||''),g=String(x.tanggal_resign||'');return (!j||j<=y+'-12-31')&&(!g||g<j||g>=y+'-01-01')});
 const ximView=r=>{const P=xp(r);if(!ximYears().includes(P.y))P.y=ximYears()[0];const key=(P.no||'')+'|'+P.y;if(P.st==='ok'&&P.key!==key)P.st='';const ti='PPh-21 Income Master',sub='Income per month by PPh item and method (Netto, Gross Up) for months that the payroll of HRIS did not pay, such as before go-live. The months that can be entered start at the PPh Start Date (PPh-21 Employee Define), or after the last month whose payroll is processed for the employee; later months are locked. On Save the PPh 21 of the months is calculated. Link to Payroll (PPh-21 Employee Define): Yes = Monthly Salary Process, No = PPh-21 Income Master.';
  const ysel='<label class="row small" style="gap:6px">Period *<select data-chg="ximy">'+ximYears().map(y=>'<option'+(y===P.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>',can=b=>xBtn(XIM,b);
  const pick='<div class="card tbar" style="margin-bottom:12px">'+(P.no?'<span class="small">Employee <b>'+esc(P.no)+'</b></span><span class="small">Period <b>'+esc(P.y)+'</b></span>':ysel)+B('Back to list','ximback',{sm:1})+'</div>';
  if(!P.no&&P.nw){const E=ximActive(P.y);return ph(ti,sub)+'<section class="card" style="padding:16px 20px"><div class="tbar" style="padding:0 0 10px"><b>New record</b></div><div class="row" style="gap:14px;flex-wrap:wrap;align-items:end">'+
   '<label class="small">Employee *<input data-chg="ximemp" list="ximl" placeholder="NIK or name" style="min-width:280px;display:block"></label><datalist id="ximl">'+E.slice(0,6000).map(x=>'<option value="'+esc(x.nik)+'">'+esc(x.nama)+'</option>').join('')+'</datalist>'+ysel+B('Cancel','ximback',{sm:1})+'</div>'+
   '<p class="mut small" style="margin:10px 0 0">'+E.length+' active employee(s) worked in '+esc(P.y)+'. Choose one to enter the months that the payroll did not pay; an employee who already has a record of the year opens it.</p></section>'}
  if(!P.no){if(!xLoad(r,async p=>{p.list=await sapi('GET','pph/income?year='+p.y);p.key=key}))return xWait(r,ti,sub);
   const q=(P.q||'').toLowerCase(),R=(P.list||[]).filter(x=>has(q,x.employee_no,x.full_name,x.status,x.kpp,x.reason));
   const ap=can('Approve'),open=R.filter(x=>x.status==='Open'),sel=P.xsel=P.xsel||{},pg=pager(r,R.length),PR=R.slice(pg.s,pg.s+pg.n),openPg=PR.filter(x=>x.status==='Open');P.xpage=openPg.map(x=>[x.id,x.version]);Object.keys(sel).forEach(k=>{if(!open.some(x=>String(x.id)===k))delete sel[k]});const ns=Object.keys(sel).length;
   const tb='<div class="card tbar" style="margin-bottom:12px">'+sinp('ximq',r,P.q,'NIK, name, status or KPP')+ysel+'<span style="flex:1"></span>'+(ap&&open.length?B('Approve selected ('+ns+')','ximapsel',{sm:1,i:'check'}):'')+(can('Add')?B('New','ximnew',{p:1,sm:1,i:'plus'}):'')+(can('Export')&&(P.list||[]).length?B('Save to Excel','ximlxl',{sm:1,i:'download'}):'')+B('Reload','ximrel',{sm:1,i:'refresh'})+'</div>';
   return ph(ti,sub)+tb+'<section class="card" style="overflow:hidden"><div class="tbar"><b>Records '+esc(P.y)+'</b><span class="mut small">'+R.length+' record(s)</span></div>'+
    xTable([...(ap?[['<input type="checkbox" data-chg="ximall" aria-label="Select all on this page"'+(openPg.length&&openPg.every(x=>sel[x.id])?' checked':'')+(openPg.length?'':' disabled')+'>']]:[]),['Employee ID'],['Name'],['Year'],['KPP'],['Months'],['Status'],['Reason'],['Updated'],['']],PR.map(x=>'<tr>'+(ap?'<td>'+(x.status==='Open'?'<input type="checkbox" data-chg="ximone" data-id="'+x.id+'"'+(sel[x.id]?' checked':'')+' aria-label="Select '+esc(x.employee_no)+'">':'')+'</td>':'')+'<td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name||'')+'</td><td>'+esc(x.year)+'</td><td>'+esc(x.kpp?x.kpp+(nmOf(KPP,x.kpp)?' · '+nmOf(KPP,x.kpp):''):'')+'</td><td>'+esc((x.months||[]).map(m=>MN[+m-1].slice(0,3)).join(', '))+'</td><td>'+chipFor(x.status)+'</td><td>'+esc(x.reason||'')+'</td><td class="nowrap">'+esc(String(x.updated_at||'').slice(0,16))+'</td>'+
     '<td><div class="row" style="gap:4px">'+B(x.status==='Open'&&can('Edit')?'Edit':'View','ximopen',{sm:1,id:x.employee_no})+(x.status==='Open'&&can('Cancel')?B('Delete','ximdel',{sm:1,i:'trash',id:x.id+'|'+x.version+'|'+x.employee_no}):'')+'</div></td></tr>'),q?'No record matches.':'No data to display.')+(R.length?pg.html:'')+'</section>'}
  if(!xLoad(r,async p=>{const d=await sapi('GET','pph/income/one?employee='+encodeURIComponent(p.no)+'&year='+p.y);p.d=d;const rc=d.record||{};p.v={netto:JSON.parse(JSON.stringify(rc.netto||{})),gross:JSON.parse(JSON.stringify(rc.gross||{}))};p.why=rc.reason||'';p.kpp=rc.kpp||d.kpp_default||'';p.km=ximKm(d);p.key=key}))
   return ph(ti,sub)+pick+(P.st==='err'?'<div class="banner" role="alert">'+esc(P.err||'')+'</div>':'<div class="card empty">Loading from the server…</div>');
  const d=P.d,e=d.employee,rc=d.record,st=rc?rc.status:'New',open=!rc||st==='Open',edit=open&&can(rc?'Edit':'Add'),paid=new Set(d.paid||[]),
   om=new Set(d.open_months||MN.map((m,i)=>String(i+1).padStart(2,'0')).filter(m=>!paid.has(m))),none=!om.size&&!rc;
  const btns=(edit&&!none?B('Save','ximsave',{p:1,sm:1,i:'check'}):'')+(rc&&st==='Open'&&can('Approve')?B('Approve','ximact',{sm:1,id:'approve'}):'')+(rc&&st==='Approved'&&can('Unapprove')?B('Unapprove','ximact',{sm:1,id:'unapprove'}):'')+(rc&&st==='Open'&&can('Cancel')?B('Cancel','ximact',{sm:1,id:'cancel'}):'')+(rc&&can('Export')?B('Save to Excel','ximxl',{sm:1,i:'download'}):'');
  const top='<section class="card" style="padding:14px 18px;margin-bottom:12px"><div class="tbar" style="padding:0 0 10px"><b>Employee Detail</b><span class="chip">'+esc(st)+'</span><span style="flex:1"></span>'+btns+'</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px 18px">'+
   [['Employee',e.no+' - '+e.name],['Period',P.y],['Job Title',(e.job_title||'')+(e.job_title_name?' - '+e.job_title_name:'')],['Organization',(e.organization||'')+(e.organization_name?' - '+e.organization_name:'')],['Months paid by the payroll',(d.paid||[]).map(m=>MN[+m-1].slice(0,3)).join(', ')||'none'],['Worked',dfmt(e.join||'')+(e.resign?' – '+dfmt(e.resign):'')],['PPh Start Date',d.pph_start?dfmt(d.pph_start):''],['Payroll processed up to',d.last_processed?pfmt(d.last_processed):'none']].map(x=>'<div><div class="mut small">'+x[0]+'</div><b>'+esc(x[1]||'–')+'</b></div>').join('')+
   /* the KPP of these months, default the KPP of the employee in the year (USER DECISION B, 13-12-2026) */
   '<label class="small">KPP of the record * <span class="mut">(sets every month)</span><select data-chg="ximkpp" style="width:100%"'+(edit?'':' disabled')+'><option value="">-</option>'+refRows(KPP).filter(k=>k.status!=='Inactive'&&k.aktif!=='Inactive'||k.kode===P.kpp).map(k=>'<option value="'+esc(k.kode)+'"'+(k.kode===P.kpp?' selected':'')+'>'+esc(k.kode+(k.nama?' · '+k.nama:''))+'</option>').join('')+'</select></label>'+
   '<label class="small" style="grid-column:1/-1">Reason (needed to cancel)<input data-chg="ximwhy" value="'+esc(P.why||'')+'" maxlength="300" style="width:100%"'+(open?'':' disabled')+'></label></div></section>'+
   (none?'<div class="banner" role="status" style="margin-bottom:12px"><span>Nothing to enter for this employee in '+esc(P.y)+': no month from the PPh Start Date, or after the last processed payroll month, up to this month is open.</span></div>':'')+
   /* B4 (the user, 14-12-2026): Link to Payroll = Yes and the payroll paid the month: the payroll is used, not this record */
   ((d.payroll_used||[]).length?'<div class="banner" role="status" style="margin-bottom:12px"><span>Link to Payroll is Yes: '+esc(d.payroll_used.map(m=>MN[+m-1]).join(', '))+' '+esc(P.y)+' use'+(d.payroll_used.length>1?'':'s')+' the Monthly Salary Process (payroll), so the PPh-21 Income Master of '+(d.payroll_used.length>1?'those months':'that month')+' is not used.</span></div>':'')+
   /* UAT 14-12-2026 (3a): Link to Payroll = Yes in a month the payroll has not paid yet: that payroll will use the Monthly Salary Process */
   ((d.payroll_upcoming||[]).length?'<div class="banner" role="alert" style="margin-bottom:12px"><span>Link to Payroll is Yes in '+esc(d.payroll_upcoming.map(m=>MN[+m-1]).join(', '))+' '+esc(P.y)+': when the payroll of that month is processed it uses the Monthly Salary Process, not this PPh-21 Income Master. To use the Income Master, set Link to Payroll = No in PPh-21 Employee Define (and post the Personal Data Change) before that payroll is processed.</span></div>':'')+
   (d.link_pending?'<div class="banner" role="status" style="margin-bottom:12px"><span>A change of Link to Payroll waits in Personal Data Change '+esc(d.link_pending)+'. It counts only after it is approved and posted.</span></div>':'');
  /* the KPP of each month (the user, 14-12-2026): default the KPP of the record, else the KPP assigned in that month; a change from the
   * KPP of a processed month before it needs the PPh21 Final of the old KPP (the server refuses it otherwise) */
  const kopt=v=>'<option value="">-</option>'+refRows(KPP).filter(k=>k.status!=='Inactive'&&k.aktif!=='Inactive'||k.kode===v).map(k=>'<option value="'+esc(k.kode)+'"'+(k.kode===v?' selected':'')+' title="'+esc(k.nama||'')+'">'+esc(k.kode)+'</option>').join('');
  const ksec='<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b>KPP per month</b><span class="mut small">Each month can have its own KPP. A change from the KPP of a processed month before it needs the PPh21 Final of the old KPP first.</span></div><div class="tw"><table class="sa-t"><thead><tr><th style="min-width:260px"></th>'+MN.map(m=>'<th class="r">'+m+'</th>').join('')+'</tr></thead><tbody><tr><td class="nowrap"><b>KPP</b></td>'+MN.map((m,i)=>{const mm=String(i+1).padStart(2,'0'),v=(P.km||{})[mm]||'',lock=!edit||!om.has(mm),bad=P.kbad===mm;
   return '<td><select data-chg="ximkm" data-m="'+mm+'" aria-label="'+esc('KPP '+m)+'" title="'+esc(v?v+(nmOf(KPP,v)?' · '+nmOf(KPP,v):''):'')+'" style="width:110px'+(bad?';border:2px solid var(--err,#c0392b)':'')+'"'+(lock?' disabled':'')+(bad?' aria-invalid="true"':'')+'>'+kopt(v)+'</select></td>'}).join('')+'</tr><tr><td class="nowrap"><b>Link to Payroll</b> <span class="mut small">(PPh-21 Employee Define)</span></td>'+MN.map((m,i)=>{const v=(d.link_months||{})[String(i+1).padStart(2,'0')]||'Yes';return '<td class="small" title="'+(v==='No'?'No = PPh-21 Income Master':'Yes = Monthly Salary Process')+'">'+esc(v)+'</td>'}).join('')+'</tr></tbody></table></div></section>';
  const sec=(k,label)=>'<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b>'+label+'</b><span class="mut small">'+(k==='gross'?'The PPh 21 is paid by the company: item 02 is calculated':'The employee pays the PPh 21')+'</span></div><div class="tw"><table class="sa-t"><thead><tr><th style="min-width:260px">PPh Item</th>'+MN.map((m,i)=>'<th class="r"'+(paid.has(String(i+1).padStart(2,'0'))?' title="Paid by the payroll"':'')+'>'+m+'</th>').join('')+'<th class="r">Total</th></tr></thead><tbody>'+
   d.items.map(it=>{const calc=(d.calculated||[]).includes(it.code),row=calc&&k==='gross'?MN.map((m,i)=>{const t=(d.tax||{})[String(i+1).padStart(2,'0')];return t&&+t.allow?+t.allow:null}):(P.v[k][it.code]||[]);return '<tr><td class="nowrap"><b>'+esc(it.code+' - '+it.name)+'</b></td>'+MN.map((m,i)=>{const lock=calc||!edit||!om.has(String(i+1).padStart(2,'0')),v=row[i];
    return '<td><input data-chg="ximv" data-k="'+k+'|'+it.code+'|'+i+'" inputmode="numeric" aria-label="'+esc(it.code+' '+m+' '+label)+'" value="'+(v==null||v===''?'':fmtN(+v))+'" style="width:110px;text-align:right'+(lock?';background:var(--line,#eee)':'')+'"'+(lock?' disabled':'')+'></td>'}).join('')+'<td class="r nowrap" id="ximt-'+k+'-'+it.code+'">'+rpN(row.reduce((a,x)=>a+(+x||0),0))+'</td></tr>'}).join('')+'</tbody></table></div></section>';
  const T=d.tax||{},tm=MN.map((m,i)=>T[String(i+1).padStart(2,'0')]),num=v=>v==null||v===''?'':rpN(Math.round(+v));
  const calc=rc?'<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b>PPh 21 (calculated)</b><span class="mut small">As the payroll: TER in a month, the Tunjangan PPh for Gross Up; in December or the termination month the tax of the year with the payroll months and the Last SPT, less what was paid. '+(st==='Open'?'Shown as if approved; Save to recalculate.':'Counts for the yearly tax and the 1721-A1.')+'</span></div><div class="tw"><table class="sa-t"><thead><tr><th style="min-width:260px"></th>'+MN.map(m=>'<th class="r">'+m+'</th>').join('')+'</tr></thead><tbody>'+   [['Penghasilan Bruto (with Tunjangan PPh)',t=>num(t.bruto)],['Tunjangan PPh (02)',t=>num(t.allow)],['Iuran Pensiun (10)',t=>num(t.iur)],['TER rate',t=>t.final?esc(t.reason==='December'?'Final (December)':'Final ('+t.reason+')'):esc(String(Math.round(+t.rate*100)/100)+'%')],['PPh 21',t=>num(t.pph)]].map(x=>'<tr><td class="nowrap"><b>'+x[0]+'</b></td>'+tm.map(t=>'<td class="r nowrap">'+(t?x[1](t):'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>':'';
  return ph(ti,sub)+pick+top+ksec+sec('netto','Netto')+sec('gross','Gross Up')+calc};
 CHG.ximemp=el=>{const P=xp(XIM),v=String(el.value||'').trim().split(' ')[0];if(v===P.no)return;P.no=v;P.st='';render()};
 CHG.ximy=el=>{const P=xp(XIM);P.y=el.value;P.kbad='';P.st='';pst(XIM).pg=1;render()};
 CHG.ximwhy=el=>{xp(XIM).why=el.value};
 CHG.ximv=el=>{const P=xp(XIM),[k,c,i]=el.dataset.k.split('|'),raw=String(el.value||'').replace(/[^0-9]/g,''),row=P.v[k][c]=P.v[k][c]||Array(12).fill(null);row[+i]=raw===''?null:+raw;el.value=raw===''?'':fmtN(+raw);
  const t=document.getElementById('ximt-'+k+'-'+c);if(t)t.textContent=rpN(row.reduce((a,x)=>a+(+x||0),0))};
 ACT.ximopen=id=>{const P=xp(XIM);P.no=id;P.kbad='';P.nw=0;P.st='';render()};
 ACT.ximback=()=>{const P=xp(XIM);P.no='';P.nw=0;P.st='';render()};
 ACT.ximnew=()=>{const P=xp(XIM);P.no='';P.nw=1;render()};
 ACT.ximrel=()=>{xp(XIM).st='';render()};
 CHG.ximq=el=>{xp(XIM).q=el.value;pst(XIM).pg=1;render()};
 /* Approve many Open records at once (the user, 14-12-2026); the server checks each record as for one Approve */
 CHG.ximone=el=>{const P=xp(XIM),s=P.xsel=P.xsel||{},id=el.dataset.id;if(el.checked){const x=(P.list||[]).find(z=>String(z.id)===id);if(x)s[id]=x.version}else delete s[id];render()};
 CHG.ximall=el=>{const P=xp(XIM),s=P.xsel=P.xsel||{};(P.xpage||[]).forEach(([id,v])=>{if(el.checked)s[id]=v;else delete s[id]});render()};
 ACT.ximapsel=async()=>{const P=xp(XIM),ids=Object.keys(P.xsel||{});if(!ids.length){toast('Tick the records to approve first.','err');return}if(P.busy)return;P.busy=1;let ok=0;const bad=[];
  for(const id of ids){const x=(P.list||[]).find(z=>String(z.id)===id);try{await sapi('POST','pph/income/'+id+'/approve',{version:P.xsel[id],reason:''});ok++}catch(e){bad.push((x?x.employee_no:id)+': '+e.message)}}
  P.busy=0;P.xsel={};P.st='';toast(ok+' record(s) approved.'+(bad.length?' '+bad.length+' refused: '+bad.slice(0,3).join(' | '):''),bad.length?'err':'ok');render()};
 /* the KPP of the record sets every month; a month can then be changed */
 CHG.ximkpp=el=>{const P=xp(XIM);P.kpp=el.value;P.km=P.km||{};MN.forEach((m,i)=>{P.km[String(i+1).padStart(2,'0')]=el.value});P.kbad='';render()};
 CHG.ximkm=el=>{const P=xp(XIM);(P.km=P.km||{})[el.dataset.m]=el.value;if(P.kbad===el.dataset.m)P.kbad='';el.title=el.value?el.value+(nmOf(KPP,el.value)?' · '+nmOf(KPP,el.value):''):''};
 function ximKm(d){const rc=d.record,own=(rc&&rc.kpps)||{},km=d.kpp_months||{},o={};MN.forEach((m,i)=>{const k=String(i+1).padStart(2,'0');o[k]=own[k]||km[k]||(rc&&rc.kpp)||d.kpp_default||''});return o}
 /* a refusal of the KPP of a month (kpps.MM) marks that month and shows the message itself */
 const ximKErr=(P,e)=>{const k=Object.keys(e.errors||{}).find(x=>/^kpps\.\d\d$/.test(x));if(!k)throw e;P.kbad=k.slice(5);const x=new Error([].concat(e.errors[k])[0]);x.status=e.status;throw x};
 /* Delete of a draft = Cancel of an Open record with a reason (the record is kept as Canceled, the audit keeps who) */
 ACT.ximdel=id=>{const [rid,ver,no]=String(id).split('|');openModal({k:'pmf',t:'Delete the draft of '+esc(no)+'?',fs:'Reason*#reason:area',act:'ximdel',ctx:{rid,ver},ok:'Delete',i:'trash'})};
 PMOK.ximdel=(o,M)=>{const {rid,ver}=M.ctx;if(!String(o.reason||'').trim()){M.err={reason:'Fill in the reason.'};M.vals=o;render();return}S.modal=null;xDo(XIM,'Deleting',()=>sapi('POST','pph/income/'+rid+'/cancel',{version:+ver,reason:String(o.reason).trim()}),()=>'The draft is deleted (Canceled).')};
 ACT.ximsave=()=>{const P=xp(XIM),rc=P.d.record;xDo(XIM,'Saving',()=>sapi('POST','pph/income',{employee:P.no,year:P.y,version:rc?rc.version:null,reason:P.why||'',kpp:P.kpp||'',kpps:P.km||{},netto:P.v.netto,gross:P.v.gross}).then(x=>{P.kbad='';P.no='';P.nw=0;return x},e=>ximKErr(P,e)),x=>'Saved'+(x&&x.tax?': PPh 21 calculated for '+Object.keys(x.tax).length+' month(s)':'')+'.'+(x&&x.warning?' '+x.warning:''))};
 ACT.ximact=id=>{const P=xp(XIM),rc=P.d.record,a=id;if(!rc)return;if(a==='cancel'&&!String(P.why||'').trim()){toast('Fill in the reason first.','err');return}
  xDo(XIM,a[0].toUpperCase()+a.slice(1),()=>sapi('POST','pph/income/'+rc.id+'/'+a,{version:rc.version,reason:P.why||''}).catch(e=>ximKErr(P,e)),x=>'The record is '+x.status+'.'+(x.warning?' '+x.warning:''))};
 /* Save to Excel (the user, 14-12-2026): the saved record (employee, year, the KPP and every PPh item of each month, the method) and the
  * PPh 21 calculated per month as the screen shows it; only with the Export right of the menu */
 ACT.ximxl=()=>{const P=xp(XIM),d=P.d,rc=d&&d.record;if(!rc||!xBtn(XIM,'Export'))return;const e=d.employee,T=d.tax||{},hd=v=>({v,s:XS.hd}),ms=MN.map((m,i)=>String(i+1).padStart(2,'0')),own=rc.kpps||{},nv=v=>v==null||v===''?'':Math.round(+v),sum=a=>a.reduce((s,x)=>s+(+x||0),0);
  const has=(k,i)=>Object.values(rc[k]||{}).some(r=>r&&r[i]!=null&&r[i]!=='');
  const rows=[[{v:'PPh-21 Income Master '+P.y,s:XS.title}],['Employee ID',e.no],['Name',e.name||''],['Period',P.y],['Status',rc.status],['KPP of the record',(rc.kpp||'')+(nmOf(KPP,rc.kpp)?' · '+nmOf(KPP,rc.kpp):'')],['Reason',rc.reason||''],[],['Part','PPh Item'].concat(MN,['Total']).map(hd)];
  const used=ms.map((m,i)=>has('netto',i)||has('gross',i));
  rows.push(['','KPP'].concat(ms.map((m,i)=>used[i]?(own[m]||rc.kpp||''):''),['']));
  rows.push(['','Method'].concat(ms.map((m,i)=>has('gross',i)?'Gross Up':has('netto',i)?'Netto':''),['']));
  [['netto','Netto'],['gross','Gross Up']].forEach(([k,l])=>d.items.forEach(it=>{const calc=(d.calculated||[]).includes(it.code);if(calc&&k==='netto')return;const r=calc?ms.map(m=>T[m]&&+T[m].allow?+T[m].allow:''):ms.map((m,i)=>nv(((rc[k]||{})[it.code]||[])[i]));rows.push([l,it.code+' - '+it.name].concat(r,[sum(r)]))}));
  rows.push([{v:'',s:XS.tot},{v:'PPh 21 (calculated)',s:XS.tot}]);
  [['Penghasilan Bruto (with Tunjangan PPh)',t=>nv(t.bruto)],['Tunjangan PPh (02)',t=>nv(t.allow)],['Iuran Pensiun (10)',t=>nv(t.iur)],['TER rate',t=>t.final?(t.reason==='December'?'Final (December)':'Final ('+t.reason+')'):String(Math.round(+t.rate*100)/100)+'%'],['PPh 21',t=>nv(t.pph)]].forEach(([l,f],j)=>{const r=ms.map(m=>T[m]?f(T[m]):'');rows.push(['Calculated',l].concat(r,[j===3?'':sum(r)]))});
  saveXlsx('PPh-21 Income Master '+e.no+' '+P.y,xlsxBook([{name:'Income Master',rows,opt:{freezeRow:9,widths:[12,40].concat(MN.map(()=>14),[16])}}]))};
 /* Save to Excel of the list (UAT 14-12-2026, 3e): one row per record and month with the KPP, Link to Payroll, the amounts per PPh item and
  * method and the PPh 21 calculated as the payroll does (pph/income/export; only with the Export right) */
 ACT.ximlxl=()=>{const P=xp(XIM),y=P.y;srvWork('Preparing the Excel…',async()=>{const d=await sapi('GET','pph/income/export?year='+y),R=d.rows||[],its=(d.items||[]).filter(it=>!['02','10'].includes(it.code)),nv=v=>v==null||v===''?'':Math.round(+v);
   const any=(k,c)=>R.some(r=>r.months.some(m=>m[k]&&m[k][c]!=null)),cols=[];[['netto','Netto'],['gross','Gross Up']].forEach(([k,l])=>its.concat((d.items||[]).filter(it=>it.code==='10')).forEach(it=>{if(any(k,it.code))cols.push([k,it.code,it.code+' '+it.name+' ('+l+')'])}));
   const hd=v=>({v,s:XS.hd}),H=['Employee ID','Name','Year','Status','KPP of the record','Reason','Month','KPP','Link to Payroll','Uses','Method'].concat(cols.map(c=>c[2]),['02 Tunjangan PPh (calculated)','Penghasilan Bruto (calculated)','Iuran Pensiun (calculated)','TER rate / Final','PPh 21 (calculated)']);
   const rows=[[{v:'PPh-21 Income Master '+y,s:XS.title}],[],H.map(hd)];
   R.forEach(r=>(r.months.length?r.months:[null]).forEach(m=>{const t=m&&m.tax,g=m&&Object.keys(m.gross||{}).length,nn=m&&Object.keys(m.netto||{}).length;
    rows.push([r.employee_no,r.full_name||'',r.year,r.status,(r.kpp||'')+(nmOf(KPP,r.kpp)?' · '+nmOf(KPP,r.kpp):''),r.reason||'',m?MN[+m.month-1]:'',m?(m.kpp||'')+(nmOf(KPP,m.kpp)?' · '+nmOf(KPP,m.kpp):''):'',m?m.link:'',m?m.uses:'',m?(g&&nn?'Netto + Gross Up':g?'Gross Up':'Netto'):'']
     .concat(cols.map(([k,c])=>m?nv((m[k]||{})[c]):''),t?[nv(t.allow),nv(t.bruto),nv(t.iur),t.final?(t.reason==='December'?'Final (December)':'Final ('+t.reason+')'):String(Math.round(+t.rate*100)/100)+'%',nv(t.pph)]:['','','','','']))}));
   return ()=>saveXlsx('PPh-21 Income Master '+y,xlsxBook([{name:'Income Master '+y,rows,opt:{freezeRow:3,widths:H.map(h=>Math.min(40,Math.max(12,h.length+2)))}}]))}).then(f=>f&&f(),e=>toast(e.message,'err'))};
 /* the module list of this menu is replaced by the monthly entry */
 const _page150=page;page=function(){if(S.v===XIM&&SRV.ready&&S.auth&&canMenu(XIM))return ximView(XIM);return _page150.apply(this,arguments)};
 const _go150=go;go=function(r){if(r===XIM&&r!==S.v)xp(XIM).st='';return _go150.apply(this,arguments)};
 /* 1721-A1: the Approved months of the PPh-21 Income Master count like payroll months (the user, 11-12-2026) */
 const XIMA={};
 if(typeof a1Cases==='function'){const _a1=a1Cases;a1Cases=function(P){const R=_a1.apply(this,arguments),y=P.yr||'2026',L_=XIMA[y];if(!L_||!L_.rows)return R;
  R.forEach(c=>{for(let m=c.m1;m<=c.m2;m++){const p=y+'-'+String(m).padStart(2,'0'),run=(DB.payruns||[]).find(r=>r.period===p);if(run&&rowsOfNik(run.rows,c.e.nik).some(z=>z.is_posted==='Yes'))continue;/* the rows of the employee from the index of the month (U-05) */
   const x=L_.rows.find(z=>z.no===c.e.nik&&z.period===p);if(!x)continue;const it=x.items||{},g=k=>+it[k]||0;
   c.gaji+=g('01');c.tpph+=g('02');c.tunj+=g('03');c.hon+=g('04');c.asur+=g('05');c.nat+=g('06');c.thr+=g('07');c.iuran+=g('10');c.months++;c.note=(c.note?c.note+' ':'')+'Income Master '+p+'.'}});return R}}
 if(V.bpa1){const _v=V.bpa1;V.bpa1=function(route){const y=pst(route).yr||'2026';if(!XIMA[y]){XIMA[y]={};sapi('GET','pph/income/months?year='+y).then(r=>{XIMA[y].rows=r||[]},()=>{XIMA[y].rows=[]}).then(()=>{if(S.v===route&&!S.modal)render()})}return _v.apply(this,arguments)}}
 /* e-Bupot 21 Monthly (BPMP), A4-10 (the user, 17-12-2026): an Approved PPh-21 Income Master month without a posted salary row is the bruto of the
  * employee in that month too (bruto, PTKP and TER rate as calculated by the server) */
 if(typeof bpmpRows==='function'){const _bpm=bpmpRows;bpmpRows=function(P){const R=_bpm.apply(this,arguments),y=String(P.per||'').slice(0,4),L_=XIMA[y];
  if(!L_){XIMA[y]={};sapi('GET','pph/income/months?year='+y).then(r=>{XIMA[y].rows=r||[]},()=>{XIMA[y].rows=[]}).then(()=>{if(S.v==='/bupot_bulanan'&&!S.modal)render()});return R}
  if(!L_.rows)return R;const have=new Set(R.map(z=>z.e&&z.e.nik));
  L_.rows.filter(x=>x.period===P.per&&!have.has(x.no)).forEach(x=>{const e=empBy(x.no);if(!e||(P.co&&e.kode_perusahaan!==P.co))return;
   R.push({x:{nama:e.nama,nama_posisi:e.posisi||'',kode_perusahaan:e.kode_perusahaan,income:1},e,l:{ptkp:x.ptkp||'',bruto:+x.bruto||0,rate:+x.rate||0},nik16:idNo(e)})});return R}}
}

/* Display PPh-21 Annual: an A1 whose final month has a payment of Monthly Salary Terminated Employee is a Pembetulan (the user, 17-12-2026) */
if(typeof xpaA1==='function'){const _xpa1=xpaA1;xpaA1=function(no,name,ms){const R=_xpa1.apply(this,arguments);R.forEach(c=>{const C=(ms||[]).filter(m=>(m.corrections||[]).length&&(m.p===c.m2||+String(m.p).slice(5)===+c.m2)).flatMap(m=>m.corrections);
 if(C.length)c.status=(c.status||'')+' · Pembetulan (paid '+C.map(x=>pfmt(x.processed_in)).join(', ')+')'});return R}}
/* O-29 (the user, 19-12-2026, option a): e-Bupot A1 Resign / KPP Move — the previous proof number per employee and tax year is kept by the
 * server (module /bupot_a1_prev, menu /bupot_a1: Add / Edit / Delete rights) and filled in the column Nomor Bukti Potong Sebelumnya */
const XA1P={};
const xa1pLoad=y=>{if(XA1P[y])return XA1P[y];const o=XA1P[y]={by:null};
 (async()=>{const by={};for(let p=1;p<=40;p++){const r=await sapi('GET','modules/records?collection='+encodeURIComponent('/bupot_a1_prev')+'&limit=250&page='+p+'&where[year]='+y);
   (r&&r.rows||[]).forEach(x=>{by[x.employee_no]=x});if(!r||!r.rows||r.rows.length<250)break}return by})().then(by=>{o.by=by},()=>{o.by={}}).then(()=>{if(S.v==='/bupot_a1'&&!S.modal)render()});return o};
a1Prev=(nik,y)=>{const o=xa1pLoad(String(y||'2026'));const x=o.by&&o.by[nik];return x&&x.data?String(x.data.nomor||''):''};
CHG.a1pno=el=>{const y=String(pst('/bupot_a1').yr||'2026'),nik=el.dataset.id,v=el.value.trim(),o=xa1pLoad(y),x=o.by&&o.by[nik];if(!o.by||v===a1Prev(nik,y))return;
 const done=r=>{XA1P[y]=null;xa1pLoad(y);toast(r)},bad=e=>{toast((e&&e.errors&&[].concat(Object.values(e.errors)[0])[0])||(e&&e.message)||'Not saved.');XA1P[y]=null;xa1pLoad(y)};
 if(!v&&x)sapi('POST','modules/records/'+x.id+'/delete',{version:x.version}).then(()=>done('Previous proof number removed.'),bad);
 else if(x)sapi('PUT','modules/records/'+x.id,{version:x.version,data:{year:y,nomor:v}}).then(()=>done('Previous proof number saved.'),bad);
 else if(v)sapi('POST','modules/records',{collection:'/bupot_a1_prev',request_id:srvId(),employee_no:nik,data:{year:y,nomor:v}}).then(()=>done('Previous proof number saved.'),bad)};

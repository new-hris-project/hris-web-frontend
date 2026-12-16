/* ---------- Salary Payment, Payroll Report TER and Payroll Report Final one page at a time from the server (the user, 16-12-2026) ----------
 * Filters: Month, Business Group, Company, Location (the payroll location of the month), Employment Type, several values
 * each (nothing ticked = all), and the search of ONE employee among the employees of the chosen month's report (the
 * suggestions come from the server). The screens read every employee of the month into the browser before (TER/Final
 * ~19 MB); now nothing heavy is read before View, the server filters the month, adds up the whole filter and gives one
 * page (25, 50 or 100 rows); Export / Excel reads every page of the filter from the server (reports/pay). The columns and
 * the numbers are those of the screens before (07-payroll.js vReport, 41-hris-payroll.js Salary Payment). */
const XPY=['/report_ter','/report_final','/rpt_salary_payment'],XPYS=[25,50,100],XPYD={};
const xpyS=r=>XPYD[r]||(XPYD[r]={}),xpyPay=r=>r==='/rpt_salary_payment';
let XPY_OPEN='';
/* the filter of the screen; the codes go to the server comma-separated */
function xpyQ(r){const P=pst(r);return {per:P.per||'',part:P.part||wtMain(),bgs:(P.bgs||[]).join(','),cos:(P.cos||[]).join(','),locs:(P.locs||[]).join(','),types:(P.types||[]).join(','),
 kpp:xpyPay(r)?'':P.kpp||'',emp:P.emp?P.emp.no:'',page:+P.pg||1,size:XPYS.includes(+P.ps)?+P.ps:25}}
const xpyUrl=(r,q,more)=>'reports/pay?menu='+encodeURIComponent(r)+'&period='+q.per+(xpyPay(r)?'&part='+encodeURIComponent(q.part):'')+['bgs','cos','locs','types','kpp','emp'].map(k=>q[k]?'&'+k+'='+encodeURIComponent(q[k]):'').join('')+(more||'');
/* the months and the company/location pairs of the chosen month (for the location list) */
function xpyMeta(r){const W=xpyS(r),P=pst(r),k=P.per||'';if(W.mbusy||(W.meta&&W.mkey===k))return;W.mbusy=1;
 sapi('GET','reports/pay?menu='+encodeURIComponent(r)+'&meta=1'+(k?'&period='+k:'')).then(m=>{W.err='';W.meta=m;W.mkey=m.period;P.per=m.periods.length&&!m.periods.includes(m.period)?m.periods[0]:m.period},e=>{W.err=e.message}).then(()=>{W.mbusy=0;if(S.v===r)render()})}
function xpyLoad(r){const W=xpyS(r),q=xpyQ(r),key=JSON.stringify(q);if(W.key===key)return;W.key=key;W.busy=1;W.err='';const t0=performance.now();
 sapi('GET',xpyUrl(r,q,'&page='+q.page+'&size='+q.size)).then(d=>{if(W.key!==key)return;W.busy=0;W.d=d;W.ms=Math.round(performance.now()-t0);const P=pst(r);if(d.page!==q.page){P.pg=d.page;W.key=JSON.stringify(xpyQ(r))}},e=>{if(W.key===key){W.busy=0;W.err=e.message}})
  .then(()=>{if(S.v===r)render()})}
/* every row of the filter (Export / Excel) */
async function xpyAll(r){const q=xpyQ(r);let p=1,d=await sapi('GET',xpyUrl(r,q,'&page=1&size=2000&export=1'));const rows=d.rows.slice();
 while(p<d.pages){p++;const n=await sapi('GET',xpyUrl(r,q,'&page='+p+'&size=2000&export=1'));rows.push(...n.rows)}return Object.assign({},d,{rows})}
/* the columns of the screens before (vReport): [title, value, 1 = amount | 2 = right-aligned text, key of the total] */
const xpyCols=r=>r==='/report_ter'?[['NIK','nik'],['Name','nama'],['PTKP',x=>x.calc.ptkp],['TER Category',x=>x.calc.cat],['Gross',x=>x.calc.bruto,1,'bruto'],['Rate',x=>fmtN(x.calc.rate)+'%',2],['PPh 21',x=>x.calc.pph,1,'pph']]
 :[['NIK','nik'],['Name','nama'],['Company','nama_perusahaan'],['Basic Salary',x=>x.calc.basic,1,'basic'],['Allowances',x=>x.calc.allow,1,'allow'],['Gross',x=>x.calc.gross,1,'gross'],['BPJS (Employee)',x=>x.calc.kesE+x.calc.tkE,1,'bpjs'],['PPh 21',x=>x.calc.dt?0:x.calc.pph,1,'pph'],['Loan',x=>x.calc.loan,1,'loan'],['Take Home Pay',x=>x.calc.thp,1,'thp']];
const xpyVal=(x,c)=>typeof c[1]==='function'?c[1](x):x[c[1]];
/* the filters: Business Group, Company (of the chosen groups), Location (of the chosen companies in this month, when chosen), Employment Type */
function xpyFilters(r,P,M){const ms=(k,lab,all,opts,plural)=>xMulti({k,lab,all,opts,sel:P[k]||[],open:XPY_OPEN===r+'|'+k,plural,chg:'xpyms',clr:'xpyclr',attr:' data-r="'+r+'"',q:1});
 const cos=xpyCos(P),co=xpyCoSet(P),pairs=(M&&M.pairs)||[],locOk=co?new Set(pairs.filter(x=>co.has(x[0])).map(x=>x[1])):null;
 const nm=x=>String(x.kode||'')+' - '+(x.nama||'');
 return ms('bgs','Business Group','All business groups',refRows('/group_bisnis').map(g=>[String(g.kode||''),nm(g)]),'business groups')+
  ms('cos','Company','All companies',cos.map(c=>[String(c.kode||''),nm(c)]),'companies')+
  ms('locs','Location','All payroll locations',refRows('/lokasi').filter(l=>!locOk||locOk.has(String(l.kode))).map(l=>[String(l.kode||''),nm(l)]),'locations')+
  ms('types','Employment Type','All employment types',refRows('/tipe_karyawan').map(t=>[String(t.kode||''),nm(t)]),'employment types')}
const xpyCos=P=>refRows('/perusahaan').filter(c=>!(P.bgs||[]).length||P.bgs.includes(String(c.kode_grup_bisnis||'')));
/* the companies that limit the locations: the chosen companies, else those of the chosen groups; null = no limit */
const xpyCoSet=P=>(P.cos||[]).length?new Set(P.cos):(P.bgs||[]).length?new Set(xpyCos(P).map(c=>String(c.kode))):null;
/* one employee of the month: the chosen one with Clear, or a search box with suggestions from the server */
const xpyEmp=(r,P)=>'<div class="xpy-emp">'+(P.emp?'<span class="input row" style="gap:8px;min-height:38px"><span class="small">'+esc(P.emp.no+' - '+P.emp.name)+'</span><button type="button" class="lnk small" data-act="xpyeclr" data-r="'+r+'">Clear</button></span>'
 :'<input type="search" class="xpy-eq" data-r="'+r+'" placeholder="Search one employee of the month…" aria-label="Search one employee of the month" autocomplete="off" style="width:240px"><div class="xpy-sug" role="listbox" hidden></div>')+'</div>';
function xpyPager(r,d){const b=(l,p,dis)=>B(l,'xpypg',{sm:1,id:p,r,dis});
 return '<div class="tbar" style="justify-content:flex-end;gap:8px;flex-wrap:wrap"><label class="row small mut" style="gap:6px">Rows per page<select data-chg="xpyf" data-r="'+r+'" data-k="ps" style="width:auto">'+XPYS.map(n=>'<option'+(n===d.size?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
  '<span class="mut small">Page '+d.page+' of '+d.pages+' · '+d.total+' row(s)</span>'+b('First',1,d.page<=1)+b('Previous',d.page-1,d.page<=1)+b('Next',d.page+1,d.page>=d.pages)+b('Last',d.pages,d.page>=d.pages)+'</div>'}
const xpySel=(r,k,opts,lab,val)=>'<select data-chg="xpyf" data-r="'+r+'" data-k="'+k+'" aria-label="'+lab+'" style="width:auto;max-width:260px">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(val)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
function xpyView(r){const P=pst(r),W=xpyS(r),pay=xpyPay(r),c=CFG[r]||{},title=pay?'Salary Payment':c.ti||(IDX_R[r]||{}).l||'Report';
 const sub=pay?'Confirmed payments per employee and bank account. Each wage type is paid apart.':'';
 xpyMeta(r);if(!W.meta)return ph(title,sub)+(W.err?'<div class="banner" role="alert">'+esc(W.err)+'</div>'+B('Try again','xpyagain',{r}):'<div class="card empty" role="status">Loading the months…</div>');
 const M=W.meta,d=P.view?W.d:null,pers=M.periods.length?M.periods:[];
 const month=pers.length?xpySel(r,'per',pers.map(p=>[p,pfmt(p)]),'Month',P.per):'<select disabled style="width:auto"><option>'+(pay?'No paid payroll yet':'No posted payroll yet')+'</option></select>';
 const acts=pay?B('Download Excel','xpyxl',{p:1,i:'dl',r,dis:!d||!d.total}):B('Export','xpyxl',{p:1,i:'dl',r,dis:!d||!d.total});
 const bar='<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month'+month+'</label>'+
  (pay?xpySel(r,'part',wtParts((M.runs||[]).find(x=>x.period===P.per)||(M.runs||[])[0]).map(p=>[p.code,p.name]),'Payment part',wtCode(P.part)||wtMain()):'<select data-chg="xpyf" data-r="'+r+'" data-k="kpp" aria-label="KPP" style="width:auto;max-width:260px"><option value="">KPP: All</option>'+refRows('/kpp').map(k=>'<option value="'+esc(k.kode)+'"'+((P.kpp||'')===k.kode?' selected':'')+'>'+esc(k.nama)+'</option>').join('')+'</select>')+
  xpyFilters(r,P,M)+xpyEmp(r,P)+B('View','xpyview',{p:1,r,i:'search',dis:!pers.length})+'<span style="flex:1"></span>'+acts+'</div>';
 let body;
 if(!P.view)body='<div class="card empty" role="status">Choose the month and the filters, then press View.</div>';
 else{xpyLoad(r);if(W.err)body='<div class="banner" role="alert">'+esc(W.err)+'</div>';else if(!d)body='<div class="card empty" role="status">Reading the report from the server…</div>';else body=(W.busy?'<div class="mut small" role="status" style="margin-bottom:6px">Reading…</div>':'')+(pay?xpyPayCard(r,d):xpyTaxCard(r,d))}
 return ph(title,sub)+bar+body}
const xpyCount=d=>(d.total!==d.month?d.total+' of ':'')+d.month+' employee(s)';
function xpyTaxCard(r,d){const cols=xpyCols(r),run=d.run;
 const rows=d.rows.map(x=>'<tr>'+cols.map(c=>{const v=xpyVal(x,c);return '<td'+(c[2]?' class="r num"':'')+'>'+(c[2]===1?rp(v):esc(v))+'</td>'}).join('')+'</tr>').join('');
 const tot=d.total?'<tr style="background:#F8F9FC">'+cols.map((c,i)=>'<td'+(c[2]?' class="r num"':'')+' style="font-weight:700">'+(i===0?'Total':c[3]?rp(d.totals[c[3]]):'')+'</td>').join('')+'</tr>':'';
 return '<div class="banner">'+ic('info',18)+'<span>Data from Payroll Process '+pfmt(d.period)+(run?' ('+esc(run.status)+')':'')+'. Report columns were derived from the field names in the code; please verify against your report format.</span></div>'+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(pfmt(d.period))+'</b><span class="mut small">'+xpyCount(d)+'</span></div><div class="tw"><table><thead><tr>'+cols.map(c=>'<th'+(c[2]?' class="r"':'')+'>'+c[0]+'</th>').join('')+'</tr></thead><tbody>'+
  (rows?rows+tot:'<tr><td colspan="'+cols.length+'" class="empty">'+(d.month?'No employee matches the filters.':'Payroll '+pfmt(d.period)+' has not been generated.')+'</td></tr>')+'</tbody></table></div>'+(d.total?xpyPager(r,d):'')+'</section>'}
function xpyPayCard(r,d){const R=d.rows.map(xSpRow),part=wtName(d.part);
 const empty=!d.paid?'The '+part+' payment of '+pfmt(d.period)+' is not confirmed yet.':!d.month?XOLDPAID:'No employee matches the filters.';
 return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(part+' · '+pfmt(d.period))+'</b><span class="mut small">'+xpyCount(d)+' · '+rp(d.totals.amount)+'</span></div>'+
  xTable([['Employee ID'],['Employee Name'],['Payment Date'],['Amount',1],['Account No.'],['Account Name'],['Bank'],['Account Type'],['Company Account'],['Organization'],['Location']],
   R.map(x=>'<tr><td class="mut">'+esc(x.no)+'</td><td>'+esc(x.name)+'</td><td>'+esc(dfmt(x.date))+'</td><td class="r">'+xAmt(x.amt)+'</td><td class="num">'+esc(x.acc)+'</td><td>'+esc(x.holder)+'</td><td>'+esc(x.bank)+'</td><td>'+esc(x.type)+'</td><td class="small">'+esc(x.coAcc)+(x.coBank?'<div class="mut">'+esc(x.coBank)+'</div>':'')+'</td><td>'+esc(x.orgN)+'</td><td>'+esc(x.locN)+'</td></tr>'),empty)+
  (d.total?xpyPager(r,d):'')+'</section>'}
const _page201=page;page=function(){const r=S.v;if(SRV.me&&SRV.ready&&XPY.includes(r)&&(typeof canMenu!=='function'||canMenu(r))){if(typeof xClear==='function')xClear();return xpyView(r)}return _page201.apply(this,arguments)};
/* opened again: the filters stay, the report is read again only after View */
const _go201=go;go=function(r){if(XPY.includes(r)&&r!==S.v){const W=xpyS(r);W.d=null;W.key='';W.err='';W.meta=null;W.mkey=null;pst(r).view=0}return _go201.apply(this,arguments)};
/* a filter that changes the rows starts at page 1; a month or part of the payment clears the employee (another month) */
CHG.xpyf=el=>{const r=el.dataset.r,P=pst(r),k=el.dataset.k;P[k]=k==='ps'?+el.value:el.value;if(k==='per'||k==='part')P.emp=null;P.pg=1;render()};
CHG.xpyms=el=>{const r=el.dataset.r,P=pst(r),k=el.dataset.k,s=new Set(P[k]||[]);el.checked?s.add(el.value):s.delete(el.value);P[k]=[...s];xpyTrim(r,P);XPY_OPEN=r+'|'+k;P.pg=1;render()};
/* a company of a group no longer chosen, a location of a company no longer chosen, is taken out */
function xpyTrim(r,P){if((P.bgs||[]).length&&(P.cos||[]).length){const ok=new Set(xpyCos(P).map(c=>String(c.kode)));P.cos=P.cos.filter(c=>ok.has(c))}
 const co=xpyCoSet(P),M=xpyS(r).meta;if(co&&M&&M.pairs&&(P.locs||[]).length){const ok=new Set(M.pairs.filter(x=>co.has(x[0])).map(x=>x[1]));P.locs=P.locs.filter(l=>ok.has(l))}}
ACT.xpyclr=(id,b)=>{const r=b.dataset.r,P=pst(r);P[b.dataset.k]=[];xpyTrim(r,P);XPY_OPEN=r+'|'+b.dataset.k;P.pg=1;render()};
ACT.xpyview=(id,b)=>{const r=b.dataset.r,P=pst(r);P.view=1;P.pg=1;xpyS(r).key='';render()};
ACT.xpyagain=(id,b)=>{const W=xpyS(b.dataset.r);W.err='';W.meta=null;W.mkey=null;render()};
ACT.xpypg=(id,b)=>{pst(b.dataset.r).pg=+id||1;render()};
ACT.xpyeclr=(id,b)=>{const P=pst(b.dataset.r);P.emp=null;P.pg=1;render()};
ACT.xpypick=(id,b)=>{const P=pst(b.dataset.r);P.emp={no:String(id),name:b.dataset.n||''};P.pg=1;render()};
document.addEventListener('click',e=>{if(XPY_OPEN&&!(e.target.closest&&e.target.closest('.xea-ms'))){XPY_OPEN='';document.querySelectorAll('.xea-ms[open]').forEach(d=>d.open=false)}
 if(!(e.target.closest&&e.target.closest('.xpy-emp')))document.querySelectorAll('.xpy-sug').forEach(s=>{s.hidden=true})},true);
/* the suggestions: the employees of the chosen month's report (and of the chosen filters) whose ID or name has the text */
let XPY_T=0;
document.addEventListener('input',e=>{const q=e.target;if(!q.classList||!q.classList.contains('xpy-eq'))return;clearTimeout(XPY_T);const r=q.dataset.r,t=q.value.trim(),box=q.closest('.xpy-emp').querySelector('.xpy-sug');
 if(t.length<2){box.hidden=true;box.innerHTML='';return}
 XPY_T=setTimeout(()=>{const Q=xpyQ(r);Q.emp='';sapi('GET',xpyUrl(r,Q,'&suggest='+encodeURIComponent(t))).then(L=>{if(q.value.trim()!==t)return;
  box.innerHTML=L.length?L.map(x=>'<button type="button" role="option" data-act="xpypick" data-r="'+esc(r)+'" data-id="'+esc(x.employee_no)+'" data-n="'+esc(x.full_name)+'">'+esc(x.employee_no+' - '+x.full_name)+'</button>').join(''):'<div class="mut small" style="padding:6px 10px">No employee of '+esc(pfmt(Q.per))+' found.</div>';box.hidden=false},err=>{box.innerHTML='<div class="mut small" style="padding:6px 10px">'+esc(err.message)+'</div>';box.hidden=false})},250)});
/* Export (TER / Final, as before: one sheet of the columns) and Download Excel (Salary Payment, the 31 columns of before) of the whole filter */
ACT.xpyxl=(id,b)=>{const r=b.dataset.r;srvWork('Reading the report for Excel…',async()=>{const d=await xpyAll(r);return ()=>{
  if(xpyPay(r)){const Q=xp(XSP),was={rows:Q.rows,per:Q.per,part:Q.part};Object.assign(Q,{rows:d.rows,per:d.period,part:d.part});try{ACT.xspxl()}finally{Object.assign(Q,was)}}
  else{const cols=xpyCols(r);offerCsv((CFG[r]||{}).ti+' '+d.period,toCsv(cols.map(c=>c[0]),d.rows.map(x=>cols.map(c=>xpyVal(x,c)))))}
  toast(d.rows.length+' employee(s) written to Excel.')}}).then(f=>f&&f(),e=>srvInfo('Not exported',[e.message]))};
{const st=document.createElement('style');st.textContent='.xpy-emp{position:relative}.xpy-sug{position:absolute;z-index:31;top:calc(100% + 4px);left:0;min-width:100%;max-height:320px;overflow:auto;background:var(--surf,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:var(--sh);padding:4px 0}.xpy-sug button{display:block;width:100%;text-align:left;padding:6px 12px;background:none;border:0;cursor:pointer;white-space:nowrap}.xpy-sug button:hover,.xpy-sug button:focus{background:rgba(99,102,241,.1)}';document.head.appendChild(st)}

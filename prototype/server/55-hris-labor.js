/* ---------- Labor Costing (the user, 04-12-2026) ----------
 * Setup: GL accounts, cost centers, the GL account of each salary item (default, or per employee type), and the split of
 * employees over cost centers in percent from a date (one by one or from an Excel upload).
 * Report: the labor cost of a month by cost center (or company, organization, location) and the payroll journal.
 * An employee without a split counts 100 % on the organization of the payroll result. Lists are paged on the server. */
const XLS='/labor_cost_setup',XLR='/labor_cost_report',XLST=['GL Account','Cost Center','GL Mapping','Allocation'],XLRT=['Labor Cost','Payroll Journal'];
L(XLS,{t:'xls',ti:'Labor Cost Setup',c:'',f:''});L(XLR,{t:'xlr',ti:'Labor Cost Report',c:'',f:''});
navAdd30(IDX['g:pay-set1']?'pay-set1':'pay-set',N('Labor Cost Setup',XLS));navAdd30('pay-ana',N('Labor Cost Report',XLR));
const xlQs=o=>Object.entries(o).filter(([,v])=>v!==''&&v!=null&&v!==false).map(([k,v])=>k+'='+encodeURIComponent(v===true?1:v)).join('&');
const xlPager=(r,P,total,limit)=>{const n=Math.max(1,Math.ceil((+total||0)/limit));return total>limit?'<div class="row" style="gap:8px;justify-content:flex-end;padding:10px 14px"><span class="mut small">Page '+P.pg+' of '+n+' · '+total+' rows</span>'+B('‹ Prev','xlpg',{sm:1,id:r+'|-1',dis:P.pg<=1})+B('Next ›','xlpg',{sm:1,id:r+'|1',dis:P.pg>=n})+'</div>':''};
const xlTabs=(r,T,cur)=>'<div class="tabs look-t" role="tablist">'+T.map(x=>'<button type="button" role="tab" aria-selected="'+(cur===x)+'" class="'+(cur===x?'on':'')+'" data-act="xltab" data-id="'+esc(r+'|'+x)+'">'+esc(x)+'</button>').join('')+'</div>';
const xlAcc=()=>(xp(XLS).s||{}).accounts||[],xlCC=()=>(xp(XLS).s||{}).cost_centers||[];
const xlTypes=()=>(DB['/tipe_karyawan']||[]).map(x=>x.kode).filter(Boolean);

/* ---------- setup ---------- */
const xlsKey=P=>P.t==='Allocation'?[P.q,P.f,P.pg].join('|'):'';
async function xlsLoad(P){const k=xlsKey(P);P.s=await sapi('GET','labor/setup');if(P.t==='Allocation')await xlsAlloc(P);P.key=k}
async function xlsAlloc(P){P.a=await sapi('GET','labor/allocations?'+xlQs({search:P.q||'',filter:P.f||'',page:P.pg||1,limit:50}))}
SRVX[XLS]=r=>{const P=xp(r);P.t=P.t||'GL Account';if(P.st==='ok'&&P.key!==xlsKey(P))P.st='';if(!xLoad(r,xlsLoad))return xWait(r,'Labor Cost Setup');const s=P.s,canA=xBtn(r,'Add'),canE=xBtn(r,'Edit');
 let body='';
 if(P.t==='GL Account')body='<div class="tbar">'+xlTabs(r,XLST,P.t)+'<div class="row" style="gap:6px">'+xStSel('xlsf',r,xlSf())+B('Add GL Account','xlacc',{sm:1,p:1,i:'plus',dis:!canA})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([['Account'],['Name'],['Type'],['Status'],['']],xStRows(s.accounts,xlSf()).map(a=>'<tr><td><b>'+esc(a.code)+'</b></td><td>'+esc(a.name)+'</td><td>'+esc(a.type)+'</td><td>'+chipFor(a.status)+'</td><td class="r">'+B('Edit','xlacc',{sm:1,id:a.id,dis:!canE})+B('Delete','xldel',{sm:1,id:'accounts|'+a.id,dis:!xBtn(r,'Delete')})+'</td></tr>'),'No GL accounts yet. Add the accounts of the payroll journal first.');
 else if(P.t==='Cost Center')body='<div class="tbar">'+xlTabs(r,XLST,P.t)+'<div class="row" style="gap:6px">'+xStSel('xlsf',r,xlSf())+B('Add Cost Center','xlcc',{sm:1,p:1,i:'plus',dis:!canA})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([['Cost Center'],['Name'],['Company'],['Status'],['']],xStRows(s.cost_centers,xlSf()).map(c=>'<tr><td><b>'+esc(c.code)+'</b></td><td>'+esc(c.name)+'</td><td>'+esc(c.company_code?(nmOf('/perusahaan',c.company_code)||c.company_code):'All')+'</td><td>'+chipFor(c.status)+'</td><td class="r">'+B('Edit','xlcc',{sm:1,id:c.id,dis:!canE})+B('Delete','xldel',{sm:1,id:'cost-centers|'+c.id,dis:!xBtn(r,'Delete')})+'</td></tr>'),'No cost centers yet.');
 else if(P.t==='GL Mapping'){const M={};s.mappings.forEach(m=>M[m.item_code+'|'+m.employee_type_code]=m);P.ed=P.ed||{};
  const acc=s.accounts.filter(a=>a.status==='Active'),opt=(v,name,key)=>'<select data-chg="xlmap" data-id="'+esc(key+'|'+name)+'" aria-label="'+esc(name)+'"'+(canE?'':' disabled')+'><option value="">-</option>'+acc.map(a=>'<option value="'+esc(a.code)+'"'+(a.code===v?' selected':'')+'>'+esc(a.code+' - '+a.name)+'</option>').join('')+'</select>';
  const rows=[];s.items.forEach(it=>{const keys=[''].concat(s.mappings.filter(m=>m.item_code===it.code&&m.employee_type_code).map(m=>m.employee_type_code)).concat(Object.keys(P.ed).filter(k=>k.startsWith(it.code+'|')&&k!==it.code+'|').map(k=>k.split('|')[1]));
   [...new Set(keys)].forEach(t=>{const key=it.code+'|'+t,m=Object.assign({debit_account:null,credit_account:null,in_journal:true},M[key]||{},P.ed[key]||{}),k=it.kind,
    dOk=k!=='Net',cOk=true;
    rows.push('<tr'+(P.ed[key]?' style="background:var(--warn-bg,#fff8e1)"':'')+'><td><b>'+esc(it.code)+'</b>'+(t?' <span class="chip">'+esc(t)+'</span>':'')+'<div class="mut small">'+esc(it.name)+'</div></td><td>'+esc(k)+'</td><td>'+esc(it.group||'')+'</td><td>'+(dOk?opt(m.debit_account,'debit_account',key):'<span class="mut">-</span>')+'</td><td>'+(cOk?opt(m.credit_account,'credit_account',key):'<span class="mut">-</span>')+'</td>'+
     '<td><input type="checkbox" data-chg="xlmap" data-id="'+esc(key+'|in_journal')+'" aria-label="In journal"'+(m.in_journal?' checked':'')+(canE?'':' disabled')+'></td></tr>')})});
  const n=Object.keys(P.ed).length;
  body='<div class="tbar">'+xlTabs(r,XLST,P.t)+'<div class="row" style="gap:6px">'+B('Per Employee Type','xlmapt',{sm:1,i:'plus',dis:!canE})+B('Save'+(n?' ('+n+')':''),'xlmapsave',{sm:1,p:1,dis:!canE||!n})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
   '<div class="banner" style="margin:10px 14px">'+ic('info',18)+'<span>Income: debit account (cost); its credit account is used when the item is a deduction on a slip (e.g. Tunjangan PPh 21 when the tax is netted). Deduction and Tax: credit account. Company BPJS (Employer): debit and credit. Net pay (NET): credit account, e.g. salary payable. An item without an account shows as "Not mapped" in the journal. Untick "In journal" to leave an item out.</span></div>'+
   xTable([['Item'],['Kind'],['Group'],['Debit Account'],['Credit Account'],['In Journal']],rows,'No salary items.')}
 else{const a=P.a||{rows:[],total:0};
  body='<div class="tbar">'+xlTabs(r,XLST,P.t)+'<div class="row" style="gap:6px">'+B('Add Split','xlal',{sm:1,p:1,i:'plus',dis:!canA})+B('Template','xlaltpl',{sm:1,i:'download'})+
   '<label class="btn sm'+(canA?'':' dis')+'" style="position:relative">'+ic('upload',14)+'Upload<input type="file" accept=".xlsx" data-chg="xlalup" style="position:absolute;width:1px;height:1px;opacity:0"'+(canA?'':' disabled')+'></label>'+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
   '<div class="tbar"><div class="row" style="gap:8px"><input data-chg="xlalq" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search"><select data-chg="xlalf" aria-label="Filter"><option value="">All active employees</option><option value="with"'+(P.f==='with'?' selected':'')+'>With a split</option><option value="without"'+(P.f==='without'?' selected':'')+'>Without a split (100 % to the organization)</option></select></div><span class="mut small">Split on '+esc(dfmt(a.date||xToday()))+'</span></div>'+
   xTable([['Employee ID'],['Name'],['Organization'],['Type'],['Cost Centers'],['Start Date'],['']],a.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td>'+esc(x.employee_type_code||'')+'</td><td>'+(x.lines.length?x.lines.map(l=>'<b>'+esc(l.cost_center)+'</b> '+esc(l.percent)+'%').join(', '):'<span class="mut">Organization 100%</span>')+(x.next_from?'<div class="mut small">New split from '+esc(dfmt(x.next_from))+'</div>':'')+'</td><td>'+esc(x.effective_from?dfmt(x.effective_from):'')+'</td><td class="r">'+
    B('History','xlalh',{sm:1,id:x.employee_id})+B('Edit','xlal',{sm:1,id:x.employee_no,dis:!canA})+'</td></tr>'),'No employees.')+xlPager(r,P,a.total,50)}
 return ph('Labor Cost Setup','GL accounts, cost centers, the GL account of each salary item and the split of employees over cost centers. Used by Labor Cost Report.')+'<section class="card" style="overflow:hidden">'+body+'</section>'};
ACT.xltab=id=>{const [r,t]=String(id).split('|');const P=xp(r);if(r===XLS&&P.t==='GL Mapping'&&Object.keys(P.ed||{}).length&&!confirm('The GL mapping has changes that are not saved. Leave them?'))return;P.t=t;P.pg=1;P.ed={};P.drill=null;if(t==='Allocation'||r===XLR)P.st='';render()};
ACT.xlpg=id=>{const [r,d]=String(id).split('|');const P=xp(r);P.pg=Math.max(1,(P.pg||1)+ +d);P.st='';render()};
Object.assign(CHG,{
 xlalq:el=>{const P=xp(XLS);P.q=el.value.trim();P.pg=1;P.st='';render()},
 xlalf:el=>{const P=xp(XLS);P.f=el.value;P.pg=1;P.st='';render()},
 xlmap:el=>{const P=xp(XLS),[it,t,f]=String(el.dataset.id).split('|'),key=it+'|'+t;P.ed=P.ed||{};P.ed[key]=Object.assign(P.ed[key]||{},{[f]:el.type==='checkbox'?el.checked:(el.value||null)});render()},
 xlalup:async el=>{const f=el.files&&el.files[0];el.value='';if(!f)return;let rows;try{rows=await xlsxRead(await f.arrayBuffer())}catch(e){toast('This file cannot be read: '+e.message);return}xlUpload(rows)}});
const xlAccSel=()=>xlAcc().map(a=>a.code).join(',');
ACT.xlacc=id=>{const a=id?xlAcc().find(x=>String(x.id)===String(id)):null;openModal({k:'pmf',t:a?'Edit GL Account '+a.code:'Add GL Account',fs:(a?'':'Account Code*#code|')+'Account Name*#name|Type*#type:sel=Expense,Liability,Receivable,Bank,Other|Status*#status:sel=Active,Inactive',vals:a?{name:a.name,type:a.type,status:a.status}:{type:'Expense',status:'Active'},act:'xlacc',id:id||'',ok:'Save'})};
PMOK.xlacc=(o,M)=>{const a=M.id?xlAcc().find(x=>String(x.id)===String(M.id)):null;xDo(XLS,'Saving…',()=>a?sapi('PUT','labor/accounts/'+a.id,{name:o.name,type:o.type,status:o.status,version:a.version}):sapi('POST','labor/accounts',{code:String(o.code||'').trim(),name:o.name,type:o.type,status:o.status}),x=>'GL account '+x.code+' saved.')};
ACT.xlcc=id=>{const c=id?xlCC().find(x=>String(x.id)===String(id)):null,co=(DB['/perusahaan']||[]).map(x=>x.kode).filter(Boolean);openModal({k:'pmf',t:c?'Edit Cost Center '+c.code:'Add Cost Center',fs:(c?'':'Cost Center Code*#code|')+'Name*#name|Company#company_code:sel=,'+co.join(',')+'|Status*#status:sel=Active,Inactive',vals:c?{name:c.name,company_code:c.company_code||'',status:c.status}:{status:'Active',company_code:''},act:'xlcc',id:id||'',ok:'Save'})};
PMOK.xlcc=(o,M)=>{const c=M.id?xlCC().find(x=>String(x.id)===String(M.id)):null;xDo(XLS,'Saving…',()=>c?sapi('PUT','labor/cost-centers/'+c.id,{name:o.name,company_code:o.company_code||null,status:o.status,version:c.version}):sapi('POST','labor/cost-centers',{code:String(o.code||'').trim(),name:o.name,company_code:o.company_code||null,status:o.status}),x=>'Cost center '+x.code+' saved.')};
ACT.xlmapt=()=>{const s=xp(XLS).s;openModal({k:'pmf',t:'GL Account per Employee Type',sub:'For this employee type the item uses its own accounts; other types use the default row.',fs:'Salary Item*#item:sel='+s.items.filter(i=>i.code!=='NET').map(i=>i.code).join(',')+'|Employee Type*#type:sel='+xlTypes().join(','),vals:{},act:'xlmapt',ok:'Add Row'})};
PMOK.xlmapt=o=>{const P=xp(XLS);P.ed=P.ed||{};P.ed[o.item+'|'+o.type]=Object.assign({in_journal:true},P.ed[o.item+'|'+o.type]||{});S.modal=null;render()};
ACT.xlmapsave=()=>{const P=xp(XLS),M={};P.s.mappings.forEach(m=>M[m.item_code+'|'+m.employee_type_code]=m);
 const rows=Object.entries(P.ed||{}).map(([k,v])=>{const [item,t]=k.split('|'),m=Object.assign({debit_account:null,credit_account:null,in_journal:true},M[k]||{},v);return {item_code:item,employee_type_code:t,debit_account:m.debit_account||null,credit_account:m.credit_account||null,in_journal:!!m.in_journal}});
 xDo(XLS,'Saving…',()=>sapi('PUT','labor/mappings',{rows}),x=>{P.ed={};return x.changed+' row(s) saved.'})};
const xlSplit=s=>String(s||'').split(/[;\n]+/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(\S+)\s*[=: ]\s*([\d.,]+)\s*%?$/);return m?{cost_center:m[1],percent:+m[2].replace(',','.')}:{bad:x}});
ACT.xlal=no=>{const a=no?((xp(XLS).a||{}).rows||[]).find(x=>x.employee_no===no):null;openModal({k:'pmf',t:'Cost Center Split',sub:'Cost center and percent, one per line or separated by ";", e.g. "CC01 60; CC02 40". Together 100 %. A split on the same date replaces the old one.',
 fs:'Employee*#emp:emp|Effective From*#eff:date|Cost Centers*#split:area',vals:{emp:no||'',eff:xToday().slice(0,8)+'01',split:a&&a.lines.length?a.lines.map(l=>l.cost_center+' '+l.percent).join('; '):''},act:'xlal',ok:'Save'})};
PMOK.xlal_v=o=>{const E={},L_=xlSplit(o.split);if(!L_.length||L_.some(x=>x.bad))E.split='Write it as "CC01 60; CC02 40".';else if(Math.abs(L_.reduce((a,x)=>a+x.percent,0)-100)>0.001)E.split='The percents make '+L_.reduce((a,x)=>a+x.percent,0)+', not 100.';return E};
PMOK.xlal=o=>{const no=xCode(xEmps(),o.emp||'')||o.emp;xDo(XLS,'Saving…',()=>sapi('POST','labor/allocations',{rows:xlSplit(o.split).map(x=>({employee_no:no,effective_from:o.eff,cost_center:x.cost_center,percent:x.percent}))}),x=>'Split of '+no+' saved'+(x.replaced?' (replaced the one of the same date)':'')+'.')};
ACT.xlalh=id=>{const x=((xp(XLS).a||{}).rows||[]).find(z=>String(z.employee_id)===String(id));srvWork('Loading…',async()=>{const L_=await sapi('GET','labor/allocations/employee/'+id);return ()=>{S.modal={k:'info',t:esc('Split History · '+(x?x.employee_no+' '+x.full_name:'')),b:xlalhTable(L_)};render()}}).then(f=>f&&f())};
const xlalhTable=L_=>xTable([['Start Date'],['Cost Centers'],['Status'],['']],L_.map(a=>'<tr><td>'+esc(dfmt(a.effective_from))+'</td><td>'+a.lines.map(l=>'<b>'+esc(l.cost_center)+'</b> '+esc(l.percent)+'%').join(', ')+'</td><td>'+chipFor(a.status)+'</td><td class="r">'+(a.status==='Active'&&xBtn(XLS,'Edit')?B('Cancel','xlalc',{sm:1,d:1,id:a.id+'|'+a.version}):'')+'</td></tr>'),'No splits yet.');
ACT.xlalc=id=>openModal({k:'confirm',t:'Cancel this split?',b:'From that date the earlier split counts again, or 100 % to the organization.',ok:'Cancel Split',act:'xlalcok',id,d:1,i:'undo'});
ACT.xlalcok=id=>{const [i,v]=String(id).split('|');xDo(XLS,'Saving…',()=>sapi('POST','labor/allocations/'+i+'/cancel',{version:+v}),()=>'The split is canceled.')};
/* a plain template as the others: titles only (no example row), dates dd-mm-yyyy; the columns stay in the same order, so a file of the
 * earlier template (dates YYYY-MM-DD) is still read (xlUpload reads both) */
ACT.xlaltpl=()=>saveXlsx('Cost Center Split Template',xlsxBuild([{name:'Upload',rows:[['Employee ID (*)','Effective From (dd-mm-yyyy) (*)','Cost Center (Code) (*)','Percent (number) (*)']],opt:{head:1,freeze:1,textCols:[0,1,2],widths:[18,28,22,18]}},
 {name:'Code list',rows:[['One row per cost center of an employee; the rows of one employee and date make one split and together 100 %. A split on the same date replaces the old one.',''],['',''],['Cost Center (Code)','Name']].concat(xlCC().filter(c=>c.status==='Active').map(c=>[c.code,c.name])),opt:{bold:[2],widths:[34,44]}}]));
/* the upload: the first sheet, a header row, then Employee ID, Effective From, Cost Center, Percent; all rows are checked by the server */
function xlUpload(rows){const day=v=>{if(v&&typeof v==='object'&&v.num!=null){const d=new Date(Date.UTC(1899,11,30)+Math.round(v.num)*86400000);return d.toISOString().slice(0,10)}const s=String(v||'').trim(),m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):s.slice(0,10)};
 const val=v=>v&&typeof v==='object'&&v.num!=null?v.num:v,out=rows.slice(1).filter(r=>r.some(c=>String(val(c)??'').trim()!=='')).map(r=>({employee_no:String(val(r[0])??'').trim(),effective_from:day(r[1]),cost_center:String(val(r[2])??'').trim(),percent:+String(val(r[3])??'').replace(',','.')}));
 if(!out.length){toast('The file has no rows under the header.');return}
 openModal({k:'confirm',t:'Upload '+out.length+' row(s)?',b:'All rows are checked first. When one is wrong, nothing is saved and the errors are shown.',ok:'Upload',act:'xlalupok',id:'',i:'upload'});XLUP=out}
let XLUP=[];
ACT.xlalupok=()=>xDo(XLS,'Uploading…',()=>sapi('POST','labor/allocations',{rows:XLUP}),x=>{XLUP=[];return x.added+' split(s) added, '+x.replaced+' replaced.'});

/* ---------- report and journal ---------- */
const XLRG=[['cost_center','Cost Center'],['company','Company'],['department','Organization'],['location','Location']];
const xlrQ=(P,more)=>xlQs(Object.assign({period:P.per,type:P.type,draft:P.draft?1:'',group:P.t==='Labor Cost'?P.group:''},more||{}));
/* a load that ends after a newer one leaves its key behind: the page then loads again (no data of another month or tab) */
const xlrKey=P=>P.t+'|'+(P.drill?P.drill.code+'|'+P.drill.source:'')+'|'+xlrQ(P,{page:P.pg});
async function xlrLoad(P){const k=xlrKey(P);await xlrLoad1(P);P.key=k}
async function xlrLoad1(P){if(P.t==='Payroll Journal')P.j=await sapi('GET','labor/journal?'+xlrQ(P,{page:P.pg,limit:100}));
 else if(P.drill)P.e=await sapi('GET','labor/report/employees?'+xlrQ(P,{code:P.drill.code,source:P.drill.source||'',page:P.pg,limit:100}));else P.d=await sapi('GET','labor/report?'+xlrQ(P,{page:P.pg,limit:100}))}
const xlrName=(g,code)=>({company:nmOf('/perusahaan',code),department:nmOf('/department',code),location:nmOf('/lokasi',code)})[g]||'';
SRVX[XLR]=r=>{const P=xp(r);P.t=P.t||'Labor Cost';P.per=P.per||(SRV.lastPer||TODAY.slice(0,7));P.type=P.type||'All';P.group=P.group||'cost_center';P.pg=P.pg||1;
 if(P.st==='ok'&&P.key!==xlrKey(P))P.st='';
 const head='<div class="tbar">'+xlTabs(r,XLRT,P.t)+'<div class="row" style="gap:8px"><input type="month" data-chg="xlrper" value="'+esc(P.per)+'" aria-label="Period"><select data-chg="xlrtype" aria-label="Payroll">'+[['All','Salary and THR'],['Salary','Salary'],['THR','THR']].map(([v,l])=>'<option value="'+v+'"'+(P.type===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
  (P.t==='Labor Cost'?'<select data-chg="xlrgrp" aria-label="Group by">'+XLRG.map(([v,l])=>'<option value="'+v+'"'+(P.group===v?' selected':'')+'>By '+l+'</option>').join('')+'</select>':'')+
  '<label class="row small" style="gap:4px"><input type="checkbox" data-chg="xlrdraft"'+(P.draft?' checked':'')+'>Include not posted</label>'+B('Export Excel','xlrexp',{sm:1,i:'download',dis:!xBtn(r,'Export')&&!(SRV.me&&SRV.me.menus===null)})+B('Reload','xagain',{sm:1,id:r})+'</div></div>';
 const title=ph('Labor Cost Report','The payroll cost of a month by cost center, and the payroll journal. Only posted payroll unless "Include not posted" is ticked. Set up accounts and splits in Labor Cost Setup.');
 if(!xLoad(r,xlrLoad))return title+'<section class="card" style="overflow:hidden">'+head+(P.st==='err'?'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err||'')+'</span></div>':'<div class="empty" role="status" style="padding:30px">Loading from the server…</div>')+'</section>';
 const runs=x=>(x.runs||[]).length?'<span class="mut small">'+x.runs.map(z=>esc(z.type+(z.code?' '+z.code:'')+' · '+z.status)).join(', ')+' · '+x.results+' payroll result(s)</span>':'<span class="mut small">No payroll for this month.</span>';
 let body='';
 if(P.t==='Payroll Journal'){const j=P.j;
  body='<div class="tbar">'+runs(j)+'<div class="row" style="gap:12px"><span>Debit <b>'+xAmt(j.debit)+'</b></span><span>Credit <b>'+xAmt(j.credit)+'</b></span>'+(j.balanced?chipFor('Balanced'):'<span class="chip c-ba">Not balanced</span>')+'</div></div>'+
   (j.unmapped.length?'<div class="banner" role="alert" style="margin:10px 14px">'+ic('alert',18)+'<span><b>Not mapped:</b> '+j.unmapped.map(u=>esc(u.item+(u.name?' '+u.name:''))+' ('+rp(+u.debit||+u.credit)+')').join(', ')+'. Set the account in Labor Cost Setup › GL Mapping.</span></div>':'')+
   xTable([['Account'],['Account Name'],['Cost Center'],['Debit',1],['Credit',1]],j.rows.map(x=>'<tr><td><b>'+esc(x.account||'-')+'</b></td><td'+(x.account?'':' class="mut"')+'>'+esc(x.account_name)+'</td><td>'+esc(x.cost_center?(x.cost_center+(x.cost_center_name?' - '+x.cost_center_name:'')):'')+'</td><td class="r">'+(+x.debit?xAmt(x.debit):'')+'</td><td class="r">'+(+x.credit?xAmt(x.credit):'')+'</td></tr>'),'No journal for this month.')+xlPager(r,P,j.count,100)}
 else if(P.drill){const e=P.e;
  body='<div class="tbar"><div class="row" style="gap:8px">'+B('‹ Back','xlrback',{sm:1})+'<b>'+esc(P.drill.code||'(empty)')+' '+esc(P.drill.name||'')+'</b>'+(P.drill.source==='Department'?' <span class="chip">Organization, no split</span>':'')+'</div><span class="mut small">'+e.count+' employee(s)</span></div>'+
   xTable([['Employee ID'],['Name'],['Organization'],['Type'],['Share',1],['Salary Cost',1],['BPJS Company',1],['Total',1],['Status']],e.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td>'+esc(x.employee_type_code||'')+'</td><td class="r">'+esc(x.percent)+'%</td><td class="r">'+xAmt(x.salary)+'</td><td class="r">'+xAmt(x.bpjs)+'</td><td class="r"><b>'+xAmt(x.total)+'</b></td><td>'+chipFor(x.status)+'</td></tr>'),'No employees.')+xlPager(r,P,e.count,100)}
 else{const d=P.d,g=(XLRG.find(x=>x[0]===d.group)||XLRG[0])[1];
  body='<div class="tbar">'+runs(d)+'<span>Total <b>'+xAmt(d.total.total)+'</b></span></div>'+
   xTable([[g],['Name'],['Employees',1]].concat(d.columns.map(c=>[esc(c),1])).concat([['Total',1]]),d.rows.map(x=>'<tr style="cursor:pointer" data-act="xlrdrill" data-id="'+esc(x.code+'|'+(x.source||''))+'"><td><b>'+esc(x.code||'(empty)')+'</b>'+(x.source==='Department'?' <span class="chip">Organization</span>':'')+'</td><td>'+esc(x.name||xlrName(d.group,x.code))+'</td><td class="r">'+x.employees+'</td>'+d.columns.map(c=>'<td class="r">'+xAmt(x.values[c])+'</td>').join('')+'<td class="r"><b>'+xAmt(x.total)+'</b></td></tr>').concat(d.rows.length?['<tr><td colspan="3"><b>Total</b></td>'+d.columns.map(c=>'<td class="r"><b>'+xAmt(d.total.values[c])+'</b></td>').join('')+'<td class="r"><b>'+xAmt(d.total.total)+'</b></td></tr>']:[]),'No labor cost for this month.')+xlPager(r,P,d.count,100)+
   (d.group==='cost_center'&&d.rows.some(x=>x.source==='Department')?'<p class="mut small" style="padding:0 14px 12px">"Organization" rows: employees without a cost center split count 100 % on their organization. Set splits in Labor Cost Setup › Allocation.</p>':'')}
 return title+'<section class="card" style="overflow:hidden">'+head+body+'</section>'};
const xlrAgain=()=>{const P=xp(XLR);P.pg=1;P.drill=null;P.st='';render()};
Object.assign(CHG,{xlrper:el=>{if(!/^\d{4}-\d\d$/.test(el.value))return;xp(XLR).per=el.value;xlrAgain()},xlrtype:el=>{xp(XLR).type=el.value;xlrAgain()},xlrgrp:el=>{xp(XLR).group=el.value;xlrAgain()},xlrdraft:el=>{xp(XLR).draft=el.checked;xlrAgain()}});
ACT.xlrdrill=id=>{const P=xp(XLR),[code,source]=String(id).split('|'),row=((P.d||{}).rows||[]).find(x=>x.code===code&&(x.source||'')===source);P.drill={code,source,name:row?(row.name||xlrName(P.group,code)):''};P.pg=1;P.st='';render()};
ACT.xlrback=()=>{const P=xp(XLR);P.drill=null;P.pg=1;P.st='';render()};
/* Export: every page from the server into one Excel file */
async function xlrAll(path){let out=null,page=1;for(;;){const d=await sapi('GET',path+'&limit=5000&page='+page);if(!out)out=d;else out.rows=out.rows.concat(d.rows);if(out.rows.length>=d.count||!d.rows.length||page>=200)return out;page++}}
ACT.xlrexp=()=>{const P=xp(XLR),per=P.per,tp=P.type==='All'?'':' '+P.type;srvWork('Preparing the Excel file…',async()=>{
 if(P.t==='Payroll Journal'){const j=await xlrAll('labor/journal?'+xlrQ(P));
  const rows=[['Payroll Journal '+per+tp],[],['Account','Account Name','Cost Center','Cost Center Name','Debit','Credit']].concat(j.rows.map(x=>[x.account,x.account_name,x.cost_center,x.cost_center_name,+x.debit,+x.credit])).concat([['Total','','','',+j.debit,+j.credit]]);
  if(j.unmapped.length)rows.push([],['Not mapped','Name','','','Debit','Credit'],...j.unmapped.map(u=>[u.item,u.name,'','',+u.debit,+u.credit]));
  saveXlsx('Payroll Journal '+per+tp,xlsxBook([{name:'Journal',rows,opt:{widths:[14,32,14,30,18,18]}}]))}
 else{const d=await xlrAll('labor/report?'+xlrQ(P)),g=(XLRG.find(x=>x[0]===d.group)||XLRG[0])[1];
  const rows=[['Labor Cost '+per+tp+' by '+g],[],[g,'Name','Source','Employees'].concat(d.columns).concat(['Total'])].concat(d.rows.map(x=>[x.code,x.name||xlrName(d.group,x.code),x.source==='Department'?'Organization (no split)':(x.source||''),x.employees].concat(d.columns.map(c=>+x.values[c])).concat([+x.total]))).concat([['Total','','',''].concat(d.columns.map(c=>+d.total.values[c])).concat([+d.total.total])]);
  saveXlsx('Labor Cost '+per+tp,xlsxBook([{name:'Labor Cost',rows,opt:{widths:[14,30,22,11].concat(d.columns.map(()=>18)).concat([18])}}]))}
 return ()=>toast('Excel file ready.')}).then(f=>f&&f(),e=>toast(e.message))};

/* Delete of a GL Account or Cost Center never used; the server refuses a used one (the user, 05-12-2026) */
ACT.xldel=id=>openModal({k:'confirm',t:'Delete this record?',b:'Only a record that was never used can be deleted. A used one is made Inactive instead.',ok:'Delete',act:'xldelok',id,d:1,i:'trash'});
ACT.xldelok=id=>{const [k,i]=String(id).split('|'),x=(k==='accounts'?xlAcc():xlCC()).find(z=>String(z.id)===i);if(!x)return;xDo(XLS,'Deleting…',()=>sapi('POST','labor/'+k+'/'+x.id+'/delete',{version:x.version}),()=>'Deleted.')};

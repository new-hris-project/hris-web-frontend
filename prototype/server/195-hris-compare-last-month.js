/* ===== Compare with Manual or Previous Payroll › Compare with: Last month in HRIS (the user, 15-12-2026) =====
   A choice of the existing Compare screen (no second screen): per company and salary item (code + name) the total of this month and
   last month, the difference and %. Open an item for the employees with the biggest difference; New and Left list who came and who
   left. Read only, from the Monthly Salary results (Processed and Posted) of the server (payroll/month-compare), only when Compare is
   clicked; the employees are paged on the server. */
{const enc=encodeURIComponent,LM='Last month in HRIS',FILE='Excel file';
 const head=P=>'payroll/month-compare?period='+P.per+(P.lco?'&company='+enc(P.lco):'');
 const emp=P=>'payroll/month-compare/employees?period='+P.per+(P.lco?'&company='+enc(P.lco):'')+(P.lit?'&item='+enc(P.lit):'')+'&show='+(P.lsh||'diff')+'&page='+(pst(XCB).pg||1)+'&limit='+pgSize(XCB);
 const src=P=>'<label class="row small" style="gap:6px">Compare with<select data-chg="lmsrc" aria-label="Compare with">'+[FILE,LM].map(k=>'<option'+(k===(P.src||FILE)?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label>';
 function view(r){const P=xp(r);P.per=P.per||(xp('/payroll_process').per||vaMon());
  const title='Compare with Manual or Previous Payroll',sub='This month vs last month in HRIS, per company and salary item. Open an item for the employees with the biggest difference.';
  const bar=d=>'<div class="card tbar" style="gap:12px;flex-wrap:wrap;margin-bottom:12px">'+src(P)+'<label class="row small" style="gap:6px">Month<input type="month" data-chg="lmper" value="'+esc(P.per)+'" aria-label="Month"></label>'+
   (d?'<label class="row small" style="gap:6px">Company<select data-chg="lmco" aria-label="Company"><option value="">All companies</option>'+d.companies.map(c=>'<option value="'+esc(c.code)+'"'+(c.code===P.lco?' selected':'')+'>'+esc(c.code+(c.name?' - '+c.name:''))+'</option>').join('')+'</select></label>':'')+
   B(P.lgo?'Compare again':'Compare','lmgo',{sm:1,p:1})+(d?'<span class="mut small">'+esc(d.period)+' vs '+esc(d.previous)+'</span>':'')+'</div>';
  if(!P.lgo)return ph(title,sub)+bar(null)+'<section class="card small" style="padding:16px 18px">Choose the month and click Compare.</section>';
  const hk=head(P);vaGet(r,P,hk,hk,'lm');
  if(!P.lm||P.lmkey!==hk&&!P.lm.items)return ph(title,sub)+bar(null)+(P.lmerr?'<div class="banner" role="alert">'+esc(P.lmerr)+'</div>':'<p class="mut" role="status">Reading the two months…</p>');
  if(P.lmerr)return ph(title,sub)+bar(null)+'<div class="banner" role="alert">'+esc(P.lmerr)+'</div>';
  const d=P.lm,busy=P.lmkey!==hk;
  const card=(l,v,act,id,on)=>'<'+(act?'button data-act="'+act+'" data-id="'+id+'" aria-pressed="'+!!on+'"':'div')+' class="card" style="padding:10px 14px;text-align:left;min-width:140px;'+(act?'cursor:pointer;':'')+(on?'outline:2px solid var(--pri,#1565c0);':'')+'"><div class="mut small">'+l+'</div><b style="font-size:18px">'+v+'</b></'+(act?'button':'div')+'>';
  const items=d.items.map(x=>'<tr'+(P.lit===x.code&&P.lsh==='diff'?' style="background:rgba(21,101,192,.08)"':'')+'><td class="mut">'+esc(x.code)+'</td><td>'+esc(x.name||nmOf('/komponen_gaji',x.code)||'')+'</td><td>'+esc(x.kind)+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.diff)+'</td><td class="r">'+vaPct(x.pct)+'</td><td class="r mut">'+x.employees_this+' / '+x.employees_last+'</td><td class="r">'+B('Employees','lmit',{sm:1,id:x.code})+'</td></tr>');
  let more='';
  if(P.lsh){const ek=emp(P);vaGet(r,P,ek,ek,'le');const e=P.le,eb=P.lekey!==ek;
   const what=P.lsh==='new'?'New this month (not paid last month)':P.lsh==='left'?'Left (paid last month, not this month)':'Item '+P.lit+(e&&e.item_name?' - '+e.item_name:'')+': biggest difference first';
   if(!e)more=P.leerr?'<div class="banner" role="alert">'+esc(P.leerr)+'</div>':'<p class="mut" role="status">Loading…</p>';
   else{const pg=pager(XCB,+e.total||0);
    more=(eb?'<p class="mut small" role="status" style="margin:6px 14px">Loading…</p>':'')+xTable([['Emp ID'],['Emp Name'],['Company'],['In'],[(P.lsh==='diff'?'This Month':'THP This Month'),1],[(P.lsh==='diff'?'Last Month':'THP Last Month'),1],['Difference',1],['%',1]],
     e.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code)+'</td><td>'+esc(x.in)+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.diff)+'</td><td class="r">'+vaPct(x.pct)+'</td></tr>'),'No employee.')+pg.html}
   more='<section class="card" style="overflow:hidden;margin-top:12px"><div class="tbar"><b style="flex:1">'+esc(what)+'</b>'+B('Close','lmx',{sm:1})+'</div>'+more+'</section>'}
  return ph(title,sub)+bar(d)+(busy?'<p class="mut small" role="status">Loading…</p>':'')+
   '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+card('Employees this month',d.employees_this)+card('Employees last month',d.employees_last)+card('New',d.new,'lmsh','new',P.lsh==='new')+card('Left',d.left,'lmsh','left',P.lsh==='left')+
   card('THP this month',vaAmt(d.thp.this))+card('THP last month',vaAmt(d.thp.last))+card('THP difference',vaAmt(d.thp.diff)+' '+vaPct(d.thp.pct))+'</div>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">Salary items</b></div>'+xTable([['Code'],['Item'],['Kind'],['This Month',1],['Last Month',1],['Difference',1],['%',1],['Employees (this / last)',1],['',1]],items,'No payroll result in these months.')+'</section>'+more}
 {const _v=SRVX[XCB];SRVX[XCB]=function(r){const P=xp(r);if(P.src===LM)return view(r);const h=_v.apply(this,arguments);
  return typeof h==='string'?h.replace('<label class="row small" style="gap:6px">Compare<select data-chg="xcbkind"',src(P)+'<label class="row small" style="gap:6px">Compare<select data-chg="xcbkind"'):h}}
 const fresh=()=>{const P=xp(XCB);P.lmkey='';P.lekey='';P.le=null;pst(XCB).pg=1;render()};
 CHG.lmsrc=el=>{const P=xp(XCB);P.src=el.value;P.lgo=0;P.st='';render()};
 CHG.lmper=el=>{if(!/^\d{4}-\d{2}$/.test(el.value))return;const P=xp(XCB);P.per=el.value;P.lgo=0;P.lm=null;P.lsh='';render()};
 CHG.lmco=el=>{xp(XCB).lco=el.value;fresh()};
 ACT.lmgo=()=>{const P=xp(XCB);P.lgo=1;P.lm=null;fresh()};
 ACT.lmit=id=>{const P=xp(XCB);P.lit=id;P.lsh='diff';P.lekey='';P.le=null;pst(XCB).pg=1;render()};
 ACT.lmsh=id=>{const P=xp(XCB);P.lsh=id;P.lit='';P.lekey='';P.le=null;pst(XCB).pg=1;render()};
 ACT.lmx=()=>{const P=xp(XCB);P.lsh='';P.lit='';render()};
}

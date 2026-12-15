/* ===== Payroll › Payroll This Month vs Last Month (the user, 15-12-2026) =====
   Per company and salary item (code + name): the total of this month and last month, the difference and %. Open an item to see
   the employees with the biggest difference; the cards New and Left list who came and who left. Read only, from the Monthly
   Salary results (Processed and Posted) of the server (payroll/month-compare); the employees are paged on the server. */
{const MC='/payroll_month_compare';
 L(MC,{t:'xml',ti:'Payroll This Month vs Last Month',c:'',f:''});LIVE.add(MC);navAdd30('pay-run',N('Payroll This Month vs Last Month',MC));
 const enc=encodeURIComponent;
 const head=P=>'payroll/month-compare?period='+P.per+(P.co?'&company='+enc(P.co):'');
 const emp=P=>'payroll/month-compare/employees?period='+P.per+(P.co?'&company='+enc(P.co):'')+(P.it?'&item='+enc(P.it):'')+'&show='+(P.sh||'diff')+'&page='+(pst(MC).pg||1)+'&limit='+pgSize(MC);
 SRVX[MC]=r=>{const P=xp(r);P.per=P.per||(xp('/payroll_process').per||vaMon());const hk=head(P);vaGet(r,P,hk,hk);
  const title='Payroll This Month vs Last Month',sub='Per company and salary item: this month, last month, the difference and %. Open an item for the employees with the biggest difference.';
  if(!P.res)return P.reserr?ph(title,sub)+'<div class="banner" role="alert">'+esc(P.reserr)+'</div>':xWait(r,title,sub);
  const d=P.res,busy=P.reskey!==hk;
  const card=(l,v,act,id,on)=>'<'+(act?'button data-act="'+act+'" data-id="'+id+'" aria-pressed="'+!!on+'"':'div')+' class="card" style="padding:10px 14px;text-align:left;min-width:140px;'+(act?'cursor:pointer;':'')+(on?'outline:2px solid var(--pri,#1565c0);':'')+'"><div class="mut small">'+l+'</div><b style="font-size:18px">'+v+'</b></'+(act?'button':'div')+'>';
  const items=d.items.map(x=>'<tr'+(P.it===x.code&&P.sh==='diff'?' style="background:rgba(21,101,192,.08)"':'')+'><td class="mut">'+esc(x.code)+'</td><td>'+esc(x.name||nmOf('/komponen_gaji',x.code)||'')+'</td><td>'+esc(x.kind)+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.diff)+'</td><td class="r">'+vaPct(x.pct)+'</td><td class="r mut">'+x.employees_this+' / '+x.employees_last+'</td><td class="r">'+B('Employees','mcit',{sm:1,id:x.code})+'</td></tr>');
  let more='';
  if(P.sh){const ek=emp(P);vaGet(r,P,ek,ek,'em');const e=P.em,eb=P.emkey!==ek;
   const what=P.sh==='new'?'New this month (not paid last month)':P.sh==='left'?'Left (paid last month, not this month)':'Item '+P.it+(e&&e.item_name?' - '+e.item_name:'')+': biggest difference first';
   if(!e)more=P.emerr?'<div class="banner" role="alert">'+esc(P.emerr)+'</div>':'<p class="mut" role="status">Loading…</p>';
   else{const pg=pager(r,+e.total||0);if(eb)pg.html=pg.html.replace('</span></span>','</span><span role="status" class="chip">Loading…</span></span>');
    more=xTable([['Emp ID'],['Emp Name'],['Company'],['In'],[(P.sh==='diff'?'This Month':'THP This Month'),1],[(P.sh==='diff'?'Last Month':'THP Last Month'),1],['Difference',1],['%',1]],
     e.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code)+'</td><td>'+chipFor(x.in==='Both'?'':x.in)+(x.in==='Both'?'<span class="mut small">Both</span>':'')+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.diff)+'</td><td class="r">'+vaPct(x.pct)+'</td></tr>'),'No employee.')+pg.html}
   more='<section class="card" style="overflow:hidden;margin-top:12px"><div class="tbar"><b style="flex:1">'+esc(what)+'</b>'+B('Close','mcx',{sm:1})+'</div>'+more+'</section>'}
  return ph(title,sub)+
   '<div class="card tbar" style="gap:12px;flex-wrap:wrap;margin-bottom:12px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="mcper" value="'+esc(P.per)+'" aria-label="Month"></label>'+
   '<label class="row small" style="gap:6px">Company<select data-chg="mcco" aria-label="Company"><option value="">All companies</option>'+d.companies.map(c=>'<option value="'+esc(c.code)+'"'+(c.code===P.co?' selected':'')+'>'+esc(c.code+(c.name?' - '+c.name:''))+'</option>').join('')+'</select></label>'+
   '<span class="mut small">'+esc(d.period)+' vs '+esc(d.previous)+'</span>'+(busy?'<span role="status" class="chip">Loading…</span>':'')+'</div>'+
   '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+card('Employees this month',d.employees_this)+card('Employees last month',d.employees_last)+card('New',d.new,'mcsh','new',P.sh==='new')+card('Left',d.left,'mcsh','left',P.sh==='left')+
   card('THP this month',vaAmt(d.thp.this))+card('THP last month',vaAmt(d.thp.last))+card('THP difference',vaAmt(d.thp.diff)+' '+vaPct(d.thp.pct))+'</div>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">Salary items</b></div>'+xTable([['Code'],['Item'],['Kind'],['This Month',1],['Last Month',1],['Difference',1],['%',1],['Employees (this / last)',1],['',1]],items,'No payroll result in these months.')+'</section>'+more};
 const fresh=()=>{const P=xp(MC);P.reskey='';P.emkey='';pst(MC).pg=1;render()};
 CHG.mcper=el=>{if(!/^\d{4}-\d{2}$/.test(el.value))return;xp(MC).per=el.value;fresh()};
 CHG.mcco=el=>{xp(MC).co=el.value;fresh()};
 ACT.mcit=id=>{const P=xp(MC);P.it=id;P.sh='diff';P.emkey='';pst(MC).pg=1;render()};
 ACT.mcsh=id=>{const P=xp(MC);P.sh=id;P.it='';P.emkey='';pst(MC).pg=1;render()};
 ACT.mcx=()=>{const P=xp(MC);P.sh='';P.it='';render()};
}

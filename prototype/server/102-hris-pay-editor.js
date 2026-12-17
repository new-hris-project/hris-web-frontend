/* ===== Monthly Salary Editor (like the Blue menu: Editor and List tabs; the user, 09-12-2026) =====
 * Tabs inside Monthly Salary, with its rights. Import Editable is Other Income & Deduction, and Salary Transfer is already
 * in Monthly Salary, so they are not here (the user).
 * Editor: the slip of one employee; the Editable items (master method Editable, not calculated by a system) can be changed.
 * Save writes the change as Other Income & Deduction records of the month (the posted records of that item are taken
 * back and one new record holds the new amount), then calculates that employee again. Only a result that is not posted.
 * List: one page of employees (25) with every item of their slip. */
const XED_R='/payroll_process',XED_DESC='Monthly Salary Editor';
const xedItem=c=>(DB['/komponen_gaji']||[]).find(x=>x.kode===c)||{};
const xedEditable=c=>{const k=xedItem(c);return k.metode==='Editable'&&!k.sistem};
const xedTabs=P=>'<div class="tabs" role="tablist" style="margin:0 0 14px">'+[['','Process'],['editor','Editor'],['list','List']].map(t=>'<button role="tab" aria-selected="'+((P.tab||'')===t[0])+'" class="'+((P.tab||'')===t[0]?'on':'')+'" data-act="xpetab" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
ACT.xpetab=id=>{const P=xp(XED_R),need=!id&&P.cand==null&&P.tab;P.tab=id;P.ed=null;P.ls=null;if(need)P.st='';render()};
const xedPager=(P,total,ps)=>{ps=ps||25;const pages=Math.max(1,Math.ceil(total/ps));return '<div class="tbar">'+B('Previous','xpepg',{sm:1,id:P.pg-1,dis:P.pg<2})+'<span class="mut small">Page '+P.pg+' of '+pages+' · '+total+' employees</span>'+B('Next','xpepg',{sm:1,id:P.pg+1,dis:P.pg>=pages})+'</div>'};
ACT.xpepg=id=>{const P=xp(XED_R);P.pg=+id;P.ed=null;P.ls=null;xAgain(XED_R)};
let xedHead=(P,run)=>'<div class="card tbar" style="margin-bottom:16px"><div class="row" style="gap:10px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month<input type="month" data-chg="xpper" data-r="'+XED_R+'" value="'+esc(P.per)+'" style="width:170px"></label>'+(run?chipFor(run.status)+'<span class="mut small">'+run.posted+' of '+run.employees+' posted</span>':'<span class="mut small">Not generated yet: generate it on the Process tab</span>')+'</div>'+
 '<div class="row" style="gap:6px"><input data-chg="xpeq" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search employee"'+(run?'':' disabled title="No payroll in this month"')+' style="max-width:260px">'+B('Reload','xagain',{sm:1,id:XED_R})+'</div></div>';
CHG.xpeq=el=>{const P=xp(XED_R);P.q=el.value.trim();P.pg=1;P.ed=null;P.ls=null;xAgain(XED_R)};

/* ---------- Editor ---------- */
function xedEditor(P,run){
 /* the main page has no employee; a search lists them: the eye only shows, the pencil edits (the user, 14-12-2026) */
 /* UAT 14-12-2026 ("clicking it shows no data"): the empty main page now says what to do */
 if(!P.q||P.ed)return P.ed?xedCard(P,run):'<div class="card empty" role="status" style="padding:24px">'+(run?'Type an employee ID or name in the box above (or choose one from the list that appears) and press Enter: the matching employees of '+esc(pfmt(P.per))+' are listed here. The eye shows the salary of an employee; Edit is in that window.':'The payroll of '+esc(pfmt(P.per))+' is not generated yet: generate it in Monthly Salary first, or choose another month.')+'</div>';
 const list=xTable([[''],['Employee ID'],['Name'],['Company'],['Take home pay',1],['Status']],P.res.rows.map(x=>'<tr'+(P.ed&&P.ed.d.employee_no===x.employee_no?' style="background:var(--sel,#eef4ff)"':'')+'><td style="white-space:nowrap"><button class="icb" data-act="xsvview" data-id="'+x.id+'" aria-label="View '+esc(x.full_name)+'" title="View">'+ic('eye',16)+'</button></td><td class="mut">'+esc(x.employee_no)+'</td><td><b style="font-weight:600">'+esc(x.full_name)+'</b></td><td>'+esc(x.company_code||'')+'</td><td class="r">'+xAmt(x.net)+'</td><td>'+chipFor(x.status)+'</td></tr>'),run?'No employee matches.':'Not generated yet.');
 return (P.ed?xedCard(P,run):'')+'<section class="card" style="overflow:hidden">'+list+xedPager(P,P.res.total,P.ps)+'</section>'}
ACT.xpeopen=(id,b)=>{const P=xp(XED_R),edit=!!(b&&b.dataset&&b.dataset.edit);srvWork('Loading…',async()=>{const d=await sapi('GET','payroll/runs/'+P.run+'/results/'+id);
  const t=await sapi('GET','transactions?with_data=1&type=%2FScreenSalaryAdjustment&employee_no='+encodeURIComponent(d.employee_no)+'&period='+P.per+'&limit=200');
  return ()=>{P.ed={id:+id,edit,d,oi:(t.rows||[]).filter(x=>x.status==='Posted'||(x.status!=='Canceled'&&(x.data||{}).deskripsi===XED_DESC)),v:{},add:''};render()}},).then(f=>f&&f(),e=>srvInfo('Not opened',[e.message]))};
function xedCard(P,run){const E=P.ed,d=E.d,open=run&&!run.is_historical&&['Processed','Posted'].includes(run.status),can=open&&d.status==='Processed'&&xBtn(XED_R,'Add'),chg=Object.keys(E.v).length;
 const amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0};
 const codes=k=>{const L=d.slip.filter(x=>k.includes(x.kind)).map(x=>x.item);Object.keys(E.v).forEach(c=>{if(!L.includes(c)&&(xedItem(c).iod==='Deduction')===k.includes('Deduction')&&k[0]!=='Employer')L.push(c)});return L};
 const part=(t,k)=>{const L=codes(k);if(!L.length)return '';return '<h3 style="font-size:14px;margin:14px 0 6px">'+t+'</h3>'+xTable([['Code'],['Item'],['Method'],['Amount',1]],L.map(c=>{const ed=can&&E.edit&&xedEditable(c)&&k[0]!=='Employer',v=c in E.v?E.v[c]:amt(c);
   return '<tr><td class="mut">'+esc(c)+'</td><td>'+esc(nmOf('/komponen_gaji',c)||c)+'</td><td class="small mut">'+esc(xedItem(c).metode||'')+'</td><td class="r">'+(ed?'<input data-money type="number" min="0" step="1" data-chg="xedv" data-id="'+esc(c)+'" value="'+esc(String(v))+'" aria-label="Amount of '+esc(c)+'" style="width:150px;text-align:right'+(c in E.v?';border-color:var(--pri,#2563eb)':'')+'">':xAmt(v))+'</td></tr>'}))};
 const left=(DB['/komponen_gaji']||[]).filter(x=>xedEditable(x.kode)&&(x.aktif||'Active')!=='Inactive'&&!d.slip.some(s=>s.item===x.kode)&&!(x.kode in E.v)
  /* a payment after leaving: only the items of the salary template of the resign month (findings A2-29, 16-12-2026) */
  &&(!Array.isArray(d.template_items)||d.template_items.includes(x.kode)));
 return '<section class="card" style="margin-bottom:16px;padding:16px">'+(typeof wipHtml==='function'?wipHtml(String(d.employee_no)).replace('class="wip full"','class="wip"')+'<div style="height:10px"></div>':'')+'<div class="row jb" style="flex-wrap:wrap;gap:8px"><div><b>'+esc(d.full_name)+'</b> <span class="mut small">'+esc(d.employee_no)+' · '+esc(d.company_code||'')+' · revision '+esc(String(d.revision||''))+'</span> '+chipFor(d.status)+'</div>'+
  '<div class="row" style="gap:6px">'+(can&&E.edit?B('Save','xedsave',{sm:1,p:1,i:'check',dis:!chg})+B('Cancel','xedcancel',{sm:1,i:'undo'}):(can?B('Edit','xededit',{sm:1,p:1,i:'edit'}):''))+B('Close','xedclose',{sm:1,i:'x'})+'</div></div>'+
  (can?(E.edit?'<div class="mut small" style="margin-top:6px">Only Editable items can be changed. Save writes them as Other Income &amp; Deduction of '+esc(P.per)+' (the posted records of a changed item are replaced) and calculates this employee again.</div>':''):'<div class="banner" style="margin-top:8px">'+ic('info',18)+'<span>'+(d.status==='Posted'?'This salary is posted. Unpost it on the Process tab to edit it.':'This month cannot be changed any more.')+'</span></div>')+
  part('Income',['Income'])+part('Deductions',['Deduction','Tax'])+part('Paid by the company',['Employer'])+
  (can&&E.edit&&left.length?'<div class="row" style="gap:6px;margin-top:10px"><select data-chg="xedadd" aria-label="Add an Editable item" style="width:auto"><option value="">+ Add an Editable item…</option>'+left.map(x=>'<option value="'+esc(x.kode)+'">'+esc(x.kode+' '+x.nama+' ('+x.iod+')')+'</option>').join('')+'</select></div>':'')+
  '<div class="row jb" style="margin-top:14px;gap:20px;justify-content:flex-end"><span>Gross '+xAmt(d.gross)+'</span><span>PPh 21 '+xAmt(d.tax)+'</span><b>Net '+xAmt(d.net)+'</b></div>'+(chg?'<div class="mut small" style="text-align:right">The totals change after Save.</div>':'')+'</section>'}
CHG.xedv=el=>{const E=xp(XED_R).ed,c=el.dataset.id,n=Math.round(+el.value||0),x=E.d.slip.find(s=>s.item===c),cur=x?+x.amount:0;if(n===cur&&x)delete E.v[c];else E.v[c]=Math.max(0,n);render()};
CHG.xedadd=el=>{const E=xp(XED_R).ed;if(el.value)E.v[el.value]=0;render()};
ACT.xedcancel=()=>{const E=xp(XED_R).ed;E.v={};E.edit=false;render()};
/* the employee is shown first; Edit opens the Editable items (the user, 14-12-2026) */
ACT.xededit=()=>{xp(XED_R).ed.edit=true;render()};
ACT.xedclose=()=>{xp(XED_R).ed=null;render()};
/* one transition of a record; returns the new view (version and status) */
const xedStep=(x,a)=>sapi('POST','transactions/'+x.id+'/'+a,{version:x.version,reason:'Changed in '+XED_DESC});
/* Save calculates this employee again and keeps the result Processed: no ungenerate (the user, 14-12-2026); a posted salary must be unposted first */
const xedRecalc=async(P,d)=>{const L=await sapi('GET','payroll/runs?type=Salary'),R=(Array.isArray(L)?L:(L.rows||L.data||[])).find(x=>+x.id===+P.run);if(!R)throw new Error('The payroll of '+P.per+' is not found.');
 await sapi('POST','payroll/runs/'+P.run+'/recalculate',{version:R.version,employees:[+d.employee_id]})};
/* open again once the page is loaded again (the user, 14-12-2026: the editor did not show the new salary) */
/* back to the main page: no employee chosen, empty search (after Save, Reload and on opening the menu) */
const xedHome=()=>{const P=xp(XED_R);P.ed=null;P.q='';P._auto=null;P.pg=1;if(typeof XECB!=='undefined')XECB[XED_R]={v:'',o:[]};xAgain(XED_R)};
const xedWhenLoaded=(f,n)=>{n=n||0;const P=xp(XED_R);if(P.st==='ok'||n>100)return f();setTimeout(()=>xedWhenLoaded(f,n+1),100)};
ACT.xedsave=()=>{const P=xp(XED_R),E=P.ed,d=E.d,amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0},bad=[];
 const plan=Object.keys(E.v).map(c=>{const mine=E.oi.filter(x=>(x.data||{}).kode_komponen_gaji===c),oi=mine.filter(x=>x.status==='Posted').reduce((s,x)=>s+(+(x.data||{}).upah||0),0),other=amt(c)-oi,want=c===((typeof pol==='function'&&pol('pay').tp_code)||'I31')?E.v[c]:E.v[c]-other; /* the uploaded performance allowance replaces the calculated one: the amount given is the amount (the user, 14-12-2026) */
   if(want<0)bad.push(c+': the amount cannot be below '+rp(other)+' (it comes from another process).');return {c,mine,want}});
 if(bad.length)return srvInfo('Not saved',bad);
 srvWork('Saving…',async()=>{const err=[];
  for(const p of plan){try{
    for(let x of p.mine){if(x.status==='Posted')x=await xedStep(x,'unpost');if(x.status==='Approved')x=await xedStep(x,'unapprove');if(x.status==='Open')await xedStep(x,'cancel')}
    if(p.want>0){let x=await sapi('POST','transactions',{type:'/ScreenSalaryAdjustment',employee_no:String(d.employee_no),request_id:srvId(),data:{periode:P.per,kode_komponen_gaji:p.c,upah:String(p.want),deskripsi:XED_DESC}});
     if(x.status==='Open')x=await xedStep(x,'approve');if(x.status==='Approved')await xedStep(x,'post')}
   }catch(e){const k=Object.keys(e.errors||{})[0];err.push(p.c+': '+(k?[].concat(e.errors[k])[0]:e.message))}}
  srvBusy('Calculating '+d.full_name+'…');
  try{await xedRecalc(P,d)}catch(e){err.push('Calculation: '+e.message)}
  const res=await sapi('GET','payroll/runs/'+P.run+'/results?limit=1&search='+encodeURIComponent(d.employee_no)).catch(()=>({rows:[]}));
  return ()=>{const row=(res.rows||[]).find(x=>x.employee_no===d.employee_no);xedHome();if(err.length)srvInfo('Some changes were not saved',err);else toast('Saved and calculated again.')}}).then(f=>f&&f())};

/* ---------- List ---------- */
function xedList(P,run){
 if(!run)return '<div class="card empty">Not generated yet.</div>';
 if(!P.ls){P.ls={wait:1};sapi('GET','payroll/runs/'+P.run+'/results?slips=1&limit=25&page='+P.pg+(P.q?'&search='+encodeURIComponent(P.q):'')).then(x=>{P.ls=x;if(S.v===XED_R||S.v==="/payroll_editor")render()},e=>{P.ls={err:e.message};render()});}
 if(P.ls.wait)return '<div class="card empty" role="status">Loading from the server…</div>';
 if(P.ls.err)return '<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.ls.err)+'</span></div>';
 const R=P.ls.rows||[],col=k=>[...new Set(R.flatMap(x=>(x.slip||[]).filter(s=>k.includes(s.kind)).map(s=>s.item)))].sort(),I=col(['Income']),D=col(['Deduction','Tax']);
 const v=(x,c)=>{const s=(x.slip||[]).find(s=>s.item===c);return s?xAmt(s.amount):'<span class="mut">-</span>'},sum=(x,k)=>(x.slip||[]).filter(s=>k.includes(s.kind)).reduce((a,s)=>a+(+s.amount||0),0);
 const th=c=>['<span title="'+esc(nmOf('/komponen_gaji',c)||c)+'">'+esc(c)+'</span>',1];
 return '<section class="card" style="overflow:hidden"><div class="tbar"><span class="mut small">Read only. Hover a code for its name. Income: '+I.length+' item(s) · Deductions: '+D.length+' item(s)</span></div>'+
  xTable([['Employee ID'],['Name']].concat(I.map(th),[['Total income',1]],D.map(th),[['Total deductions',1],['Take home pay',1],['Status']]),R.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td><b style="font-weight:600">'+esc(x.full_name)+'</b></td>'+I.map(c=>'<td class="r">'+v(x,c)+'</td>').join('')+'<td class="r"><b>'+xAmt(sum(x,['Income']))+'</b></td>'+D.map(c=>'<td class="r">'+v(x,c)+'</td>').join('')+'<td class="r"><b>'+xAmt(sum(x,['Deduction','Tax']))+'</b></td><td class="r"><b>'+xAmt(x.net)+'</b></td><td>'+chipFor(x.status)+'</td></tr>'),'No employee matches.')+xedPager(P,P.ls.total||0)+'</section>'}

/* the Monthly Salary page with its three tabs */
(()=>{const base=SRVX[XED_R];if(!base)return;
 SRVX[XED_R]=r=>{const P=xp(r);if(!P.tab){const h=base(r),i=h.indexOf('<div class="card tbar"');return i<0?h:h.slice(0,i)+xedTabs(P)+h.slice(i)}
  if(!xLoad(r,p=>xPayLoad(r,p)))return xWait(r,'Monthly Salary');const run=P.runs.find(x=>x.id===P.run);
  return ph('Monthly Salary',P.tab==='editor'?'Editor: see the salary of one employee in detail and change its Editable items.':'List: the income and deductions of every employee, per page.')+xedTabs(P)+xedHead(P,run)+(P.tab==='editor'?xedEditor(P,run):xedList(P,run))}})();
/* a new month or a new page closes the open employee and the List page */
(()=>{const m=CHG.xpper;if(m)CHG.xpper=el=>{if(el.dataset.r===XED_R){const P=xp(XED_R);P.ed=null;P.ls=null}return m(el)}})();

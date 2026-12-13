/* ---------- THR Editor (the user, 13-12-2026: "konsepnya spt Monthly Salary Editor, fungsinya mengedit THR") ----------
 * Payroll Management › THR & Bonus › THR Editor, with the rights of THR & Bonus. Choose the month and the THR run, open one
 * employee and change the amount of a THR item (T01, T04, …). Save writes it as Other Income & Deduction of the THR month: the
 * server takes that amount, also 0, in place of the THR formula (the setup does not change), then calculates this employee again
 * in the same THR run with the settings of that run. Only a result that is not posted. */
const XTE='/thr_editor',XTE_THR='/bonus_thr',XTE_DESC='THR Editor';
L(XTE,{t:'xte',ti:'THR Editor',c:'',f:''});LIVE.add(XTE);
{const path=IDX[XTE_THR],grp=path&&path[path.length-2];if(grp&&grp.k&&!grp.k.some(x=>x.r===XTE)){const n=I('THR Editor',XTE,'PP',null,'Payroll Process'),i=grp.k.findIndex(x=>x.r===XTE_THR);grp.k.splice(i<0?grp.k.length:i+1,0,n);n.top=path[0];IDX[n.r]=path.slice(0,-1).concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}}
{const _cm=canMenu;canMenu=function(r){return r===XTE?canMenu(XTE_THR):_cm.apply(this,arguments)}}
const xteThrItem=c=>{const k=xedItem(c);return k.sistem==='THR'&&k.iod!=='Deduction'};
/* first the type (THR Natal, THR Idul Fitri, THR, Bonus …: the THR runs by their code), then a period recorded for that type (the user, 13-12-2026) */
async function xteLoad(P){P.runs=await sapi('GET','payroll/runs?type=THR');P.setup=P.setup||(await sapi('GET','modules/records?collection=%2Fthr_setup&limit=200').catch(()=>({rows:[]}))).rows;const codes=[...new Set(P.runs.map(x=>x.code||''))];if(!codes.includes(P.code))P.code=codes[0]||'';
 const per=P.runs.filter(x=>(x.code||'')===P.code).map(x=>x.period);if(!per.includes(P.per))P.per=per[0]||'';
 const A=P.runs.filter(x=>x.period===P.per&&(x.code||'')===P.code);if(!A.some(x=>x.id===P.run))P.run=A.length?A[0].id:0;
 P.res=P.run&&P.q?await sapi('GET','payroll/runs/'+P.run+'/results?limit=25&page='+P.pg+(P.q?'&search='+encodeURIComponent(P.q):'')):{total:0,rows:[]}}
SRVX[XTE]=r=>{const P=xp(XTE);if(!xLoad(XTE,xteLoad))return xWait(XTE,'THR Editor');
 const A=P.runs.filter(x=>x.period===P.per&&(x.code||'')===P.code),run=A.find(x=>x.id===P.run),codes=[...new Set(P.runs.map(x=>x.code||''))],pers=[...new Set(P.runs.filter(x=>(x.code||'')===P.code).map(x=>x.period))];
 const tname=c=>{const z=(P.setup||[]).find(x=>(x.data||x).kode===c);return c+(z?' · '+((z.data||z).nama||''):'')};
 const head='<div class="card tbar" style="margin-bottom:16px"><div class="row" style="gap:10px;flex-wrap:wrap"><label class="row small" style="gap:6px">Type<select data-chg="xtecode" style="width:auto">'+(codes.length?codes.map(c=>'<option value="'+esc(c)+'"'+(c===P.code?' selected':'')+'>'+esc(tname(c))+'</option>').join(''):'<option value="">No THR or Bonus yet</option>')+'</select></label>'+
  '<label class="row small" style="gap:6px">Period<select data-chg="xteper" style="width:auto"'+(pers.length?'':' disabled')+'>'+pers.map(p=>'<option value="'+esc(p)+'"'+(p===P.per?' selected':'')+'>'+esc(pfmt(p))+'</option>').join('')+'</select></label>'+
  (run?chipFor(run.status)+'<span class="mut small">'+run.posted+' of '+run.employees+' posted</span>':'')+'</div>'+
  '<div class="row" style="gap:6px"><input data-chg="xteq" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search employee"'+(run?'':' disabled title="No THR in this month"')+' style="max-width:260px">'+B('Reload','xagain',{sm:1,id:XTE})+'</div></div>';
 if(!run)return ph('THR Editor','See the THR of one employee and change the amount of a THR item.')+head+'<div class="card empty">No THR is generated in this month.</div>';
 if(!P.q||P.ed)return ph('THR Editor','See the THR of one employee and change the amount of a THR item.')+head+(P.ed?xteCard(P,run):'<div class="card empty">Choose the employee in the Employee box.</div>');
 if(!P.ed&&P.res.rows&&P.res.rows.length===1&&P._auto!==P.q){P._auto=P.q;setTimeout(()=>ACT.xteopen(P.res.rows[0].id),0)}
 const list=xTable([[''],['Employee ID'],['Name'],['Company'],['Net',1],['Status']],(P.res.rows||[]).map(x=>'<tr'+(P.ed&&P.ed.d.employee_no===x.employee_no?' style="background:var(--sel,#eef4ff)"':'')+'><td><button class="icb" data-act="xteopen" data-id="'+x.id+'" aria-label="Edit '+esc(x.full_name)+'">'+ic('edit',16)+'</button></td><td class="mut">'+esc(x.employee_no)+'</td><td><b style="font-weight:600">'+esc(x.full_name)+'</b></td><td>'+esc(x.company_code||'')+'</td><td class="r">'+xAmt(x.net)+'</td><td>'+chipFor(x.status)+'</td></tr>'));
 const pages=Math.max(1,Math.ceil((P.res.total||0)/25));
 return ph('THR Editor','See the THR of one employee and change the amount of a THR item.')+head+(P.ed?xteCard(P,run):'<div class="card empty" style="margin-bottom:16px">Choose an employee to see and edit the THR.</div>')+
  '<section class="card" style="overflow:hidden">'+list+'<div class="tbar">'+B('Previous','xtepg',{sm:1,id:P.pg-1,dis:P.pg<2})+'<span class="mut small">Page '+P.pg+' of '+pages+' · '+(P.res.total||0)+' employees</span>'+B('Next','xtepg',{sm:1,id:P.pg+1,dis:P.pg>=pages})+'</div></section>'};
V.xte=r=>SRVX[XTE](r);
CHG.xtecode=el=>{const P=xp(XTE);P.code=el.value;P.per='';P.run=0;P.pg=1;P.ed=null;xAgain(XTE)};
CHG.xteper=el=>{const P=xp(XTE);P.per=el.value;P.run=0;P.pg=1;P.ed=null;xAgain(XTE)};
CHG.xterun=el=>{const P=xp(XTE);P.run=+el.value;P.pg=1;P.ed=null;xAgain(XTE)};
CHG.xteq=el=>{const P=xp(XTE);P.q=el.value.trim();P.pg=1;P.ed=null;xAgain(XTE)};
ACT.xtepg=id=>{const P=xp(XTE);P.pg=+id;P.ed=null;xAgain(XTE)};
ACT.xteopen=id=>{const P=xp(XTE);srvWork('Loading…',async()=>{const d=await sapi('GET','payroll/runs/'+P.run+'/results/'+id);
  const t=await sapi('GET','transactions?with_data=1&status=Posted&type=%2FScreenSalaryAdjustment&employee_no='+encodeURIComponent(d.employee_no)+'&period='+P.per+'&limit=200');
  return ()=>{P.ed={id:+id,d,oi:(t.rows||[]),v:{}};render()}}).then(f=>f&&f(),e=>srvInfo('Not opened',[e.message]))};
function xteCard(P,run){const E=P.ed,d=E.d,open=!run.is_historical&&['Processed','Posted'].includes(run.status),can=open&&d.status==='Processed'&&xBtn(XTE_THR,'Add'),chg=Object.keys(E.v).length;
 const amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0};
 const codes=k=>{const L=d.slip.filter(x=>k.includes(x.kind)).map(x=>x.item);if(k.includes('Income'))Object.keys(E.v).forEach(c=>{if(!L.includes(c))L.push(c)});return L};
 const part=(t,k)=>{const L=codes(k);if(!L.length)return '';return '<h3 style="font-size:14px;margin:14px 0 6px">'+t+'</h3>'+xTable([['Code'],['Item'],['Amount',1]],L.map(c=>{const ed=can&&k.includes('Income')&&xteThrItem(c),v=c in E.v?E.v[c]:amt(c);
   return '<tr><td class="mut">'+esc(c)+'</td><td>'+esc(nmOf('/komponen_gaji',c)||c)+'</td><td class="r">'+(ed?'<input data-money type="number" min="0" step="1" data-chg="xtev" data-id="'+esc(c)+'" value="'+esc(String(v))+'" aria-label="Amount of '+esc(c)+'" style="width:150px;text-align:right'+(c in E.v?';border-color:var(--pri,#2563eb)':'')+'">':xAmt(v))+'</td></tr>'}))};
 const left=(DB['/komponen_gaji']||[]).filter(x=>xteThrItem(x.kode)&&(x.aktif||'Active')!=='Inactive'&&!d.slip.some(s=>s.item===x.kode)&&!(x.kode in E.v));
 return '<section class="card" style="margin-bottom:16px;padding:16px"><div class="row jb" style="flex-wrap:wrap;gap:8px"><div><b>'+esc(d.full_name)+'</b> <span class="mut small">'+esc(d.employee_no)+' · '+esc(d.company_code||'')+'</span> '+chipFor(d.status)+'</div>'+
  '<div class="row" style="gap:6px">'+(can?B('Save','xtesave',{sm:1,p:1,i:'check',dis:!chg})+B('Cancel','xtecancel',{sm:1,i:'undo',dis:!chg}):'')+B('Close','xteclose',{sm:1,i:'x'})+'</div></div>'+
  (can?'<div class="mut small" style="margin-top:6px">Only THR items can be changed; 0 means no THR for that item. Save writes the amount as Other Income &amp; Deduction of '+esc(P.per)+' in place of the THR formula (the THR setup does not change) and calculates this employee again in this THR.</div>'
   :'<div class="banner" style="margin-top:8px">'+ic('info',18)+'<span>'+(d.status==='Posted'?'This THR is posted. Unpost it in THR & Bonus to edit it.':'This THR cannot be changed any more.')+'</span></div>')+
  part('THR',['Income'])+part('Deductions',['Deduction','Tax'])+
  (can&&left.length?'<div class="row" style="gap:6px;margin-top:10px"><select data-chg="xteadd" aria-label="Add a THR item" style="width:auto"><option value="">+ Add a THR item…</option>'+left.map(x=>'<option value="'+esc(x.kode)+'">'+esc(x.kode+' '+x.nama)+'</option>').join('')+'</select></div>':'')+
  '<div class="row jb" style="margin-top:14px;gap:20px;justify-content:flex-end"><span>Gross '+xAmt(d.gross)+'</span><span>PPh 21 '+xAmt(d.tax)+'</span><b>Net '+xAmt(d.net)+'</b></div>'+(chg?'<div class="mut small" style="text-align:right">The totals change after Save.</div>':'')+'</section>'}
CHG.xtev=el=>{const E=xp(XTE).ed,c=el.dataset.id,n=Math.max(0,Math.round(+el.value||0)),x=E.d.slip.find(s=>s.item===c);if(x&&n===+x.amount)delete E.v[c];else E.v[c]=n;render()};
CHG.xteadd=el=>{const E=xp(XTE).ed;if(el.value)E.v[el.value]=0;render()};
ACT.xtecancel=()=>{xp(XTE).ed.v={};render()};
ACT.xteclose=()=>{xp(XTE).ed=null;render()};
ACT.xtesave=()=>{const P=xp(XTE),E=P.ed,d=E.d,run=P.runs.find(x=>x.id===P.run);if(!run)return;
 const plan=Object.keys(E.v).map(c=>({c,mine:E.oi.filter(x=>(x.data||{}).kode_komponen_gaji===c),want:E.v[c]}));
 srvWork('Saving…',async()=>{const err=[];
  for(const p of plan){try{
    for(let x of p.mine){x=await xedStep(x,'unpost');if(x.status==='Approved')x=await xedStep(x,'unapprove');if(x.status==='Open')await xedStep(x,'cancel')}
    /* the amount replaces the THR formula, 0 included (no THR for this item) */
    let x=await sapi('POST','transactions',{type:'/ScreenSalaryAdjustment',employee_no:String(d.employee_no),request_id:srvId(),data:{nik:String(d.employee_no),periode:P.per,kode_komponen_gaji:p.c,upah:String(p.want),deskripsi:XTE_DESC}});
    if(x.status==='Open')x=await xedStep(x,'approve');if(x.status==='Approved')await xedStep(x,'post');
   }catch(e){const k=Object.keys(e.errors||{})[0];err.push(p.c+': '+(k?[].concat(e.errors[k])[0]:e.message))}}
  srvBusy('Calculating '+d.full_name+'…');
  try{const g=await sapi('POST','payroll/generate',{type:'THR',code:run.code,period:P.per,companies:[d.company_code],employees:[String(d.employee_no)]});(g.errors||[]).forEach(x=>err.push(x.message))}catch(e){err.push('Calculation: '+e.message)}
  const res=await sapi('GET','payroll/runs/'+P.run+'/results?limit=1&search='+encodeURIComponent(d.employee_no)).catch(()=>({rows:[]}));
  return ()=>{const row=(res.rows||[]).find(x=>x.employee_no===d.employee_no);P.ed=null;xAgain(XTE);if(err.length)srvInfo('Some changes were not saved',err);else toast('Saved and calculated again.');if(row)setTimeout(()=>ACT.xteopen(row.id),50)}}).then(f=>f&&f())};

/* ---------- the employee as recorded by that payroll (the user, 13-12-2026: "bukan data current tp data yg disimpan setiap proses") ----------
 * Both editors show the join date, job and place that the result of the chosen month recorded, not today's employee data. */
const xteJob=d=>{const n=(c,v)=>v?esc(v)+(nmOf(c,v)?' · '+esc(nmOf(c,v)):''):'<span class="mut">-</span>',f=[['Join Date',d.join_date?esc(dfmt?dfmt(d.join_date):d.join_date):'<span class="mut">-</span>'],['Resign Date',d.resign_date?esc(dfmt?dfmt(d.resign_date):d.resign_date):'<span class="mut">-</span>'],
 ['Company',n('/perusahaan',d.company_code)],['Organization',n('/department',d.department_code)],['Job Title',n('/posisi',d.job_title_code)],['Job Level',n('/tingkat_jabatan',d.job_level_code)],
 ['Work Location',n('/lokasi',d.location_code)],['Payroll Location',n('/lokasi',d.payroll_location_code)],['Employee Type',n('/tipe_karyawan',d.employee_type_code)]];
 return '<div class="mut small" style="margin-top:10px">As recorded by this payroll</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px 16px;margin-top:4px">'+f.map(x=>'<div class="small"><span class="mut">'+x[0]+'</span><br>'+x[1]+'</div>').join('')+'</div>'};
{const _a=xteCard;xteCard=function(P,run){return _a(P,run).replace('</div></div>','</div></div>'+xteJob(P.ed.d))}}
{const _b=xedCard;xedCard=function(P,run){return _b(P,run).replace('</div></div>','</div></div>'+xteJob(P.ed.d))}}

/* ---------- employee combo box in both editors (the user, 13-12-2026: "bukan freetext tp list atau combo box yg bs diketik") ----------
 * Typing lists the employees of the chosen period (the results of its run) as "ID · Name"; choosing one loads that employee. */
const XECB={};
const xcbBox=(r,run)=>{const c=XECB[r]||{v:'',o:[]};return '<input list="xcbl'+r.replace(/\W/g,'')+'" data-cb="'+esc(r)+'" value="'+esc(c.v)+'" placeholder="Type employee ID or name…" aria-label="Employee" autocomplete="off" style="width:320px;max-width:100%"'+(run?'':' disabled title="No payroll in this period"')+'>'+
 '<datalist id="xcbl'+r.replace(/\W/g,'')+'">'+c.o.map(x=>'<option value="'+esc(x.employee_no+' · '+x.full_name)+'"></option>').join('')+'</datalist>'};
{const sw=(h,r,run)=>String(h).replace(/<input data-chg="(xpeq|xteq)"[^>]*>/,xcbBox(r,run));
 const _x=xedHead;xedHead=function(P,run){return sw(_x.apply(this,arguments),XED_R,run)};
 const _t=SRVX[XTE];SRVX[XTE]=r=>{const P=xp(XTE);return sw(_t(r),XTE,P.runs&&P.runs.find(x=>x.id===P.run))};V.xte=r=>SRVX[XTE](r)}
document.addEventListener('input',ev=>{const el=ev.target;if(!el||!el.dataset||!el.dataset.cb)return;const r=el.dataset.cb,P=xp(r),c=XECB[r]=XECB[r]||{v:'',o:[]},v=el.value;c.v=v;
 const hit=c.o.find(x=>x.employee_no+' · '+x.full_name===v);if(hit){P.q=hit.employee_no;(r===XTE?ACT.xteopen:ACT.xpeopen)(hit.id);return}
 clearTimeout(c.t);const q=v.trim();if(q.length<2||!P.run)return;
 c.t=setTimeout(()=>sapi('GET','payroll/runs/'+P.run+'/results?limit=20&page=1&search='+encodeURIComponent(q)).then(x=>{if(c.v!==v)return;c.o=x.rows||[];
  const dl=document.getElementById('xcbl'+r.replace(/\W/g,''));if(dl)dl.innerHTML=c.o.map(y=>'<option value="'+esc(y.employee_no+' · '+y.full_name)+'"></option>').join('')},()=>{}),250)});
/* a new period or type clears the box */
['xpper','xteper','xtecode'].forEach(k=>{const _c=CHG[k];if(_c)CHG[k]=function(el){const r=k==='xpper'?XED_R:XTE;XECB[r]={v:'',o:[]};return _c.apply(this,arguments)}});

/* ===== Mass Salary Changes (the user, 11-12-2026) =====
   One SK for more than one employee with the same decision date, effective date and description. Header → employees →
   Define Amount per employee (Current / Proposed / Change / %, Income and Deduction, an input only for the items an SK may
   set). Approve and Post are for the whole SK; one letter per employee. Upload: one sheet, one row per salary item; the rows
   of one SK Number are one SK. The server keeps the SK number and the dates once (payroll/mass-salary). */
{
 const MSC='/mass_salary_change';L(MSC,{t:'msc',ti:'Mass Salary Changes',c:'',f:''});LIVE.add(MSC);
 (function(){const path=IDX[SKR];if(!path)return;const grp=path[path.length-2];if(!grp||!grp.k||grp.k.some(x=>x.r===MSC))return;const nn=N('Mass Salary Changes',MSC);
  grp.k.splice(grp.k.findIndex(x=>x.r===SKR)+1,0,nn);nn.top=path[0];IDX[MSC]=path.slice(0,-1).concat([nn]);if(typeof IDX_R!=='undefined')IDX_R[MSC]=nn})();
 /* the old button of the Individual Salary Changes list opens this module */
 ACT.salmass=()=>go(MSC);
 const P=()=>xp(MSC),HD=['Employee ID (*)','SK Number','Decision Date (dd-mm-yyyy) (*)','Effective Date (dd-mm-yyyy) (*)','Description (*)','Salary Item (Code) (*)','New Amount (number) (*)'];
 const st=s=>'<span class="chip '+({Open:'c-pr',Approved:'c-ok',Posted:'c-ok',Canceled:'c-ba'}[s]||'')+'">'+esc(s==='Open'?'In Progress':s)+'</span>';
 const pct=(a,b)=>a?((b-a)/a*100).toFixed(1).replace('.0','')+'%':(b?'new':'—');
 const chg=d=>'<span style="'+(d?'font-weight:600;color:'+(d>0?'var(--ok,#15803d)':'var(--err,#b91c1c)'):'')+'">'+(d>0?'+':'')+fmtN(d)+'</span>';
 const again=()=>{const p=P();p.st='';render()};
 /* the salary in force on the effective date (as Individual Salary Changes), then the rows of the form */
 const rowsOf=(nik,ef)=>{const ok=xSal(ef);if(ok!==true)return ok===false?null:ok;const e=empBy(nik);if(!e)return [];const x=xSalOf(nik,ef),was=e.upah;XSAL.at=ef;if(x)e.upah=+x.basic||0;
  try{const ct=tplOfEmp(e);return skRows37(e,(ct&&ct.kode)||'',ef,null)}finally{XSAL.at='';if(was===undefined)delete e.upah;else e.upah=was}};
 const wait={};const waitSal=ef=>{if(wait[ef])return;wait[ef]=setInterval(()=>{if(XSAL.d[ef]){clearInterval(wait[ef]);delete wait[ef];if(S.v===MSC)render()}},400)};

 /* ---------- list ---------- */
 const list=r=>{const p=P();if(!xLoad(r,async q=>{q.list=await sapi('GET','payroll/mass-salary')}))return xWait(r,'Mass Salary Changes','');
  const q=(p.q||'').toLowerCase(),L_=(p.list||[]).filter(x=>!q||[x.number,x.description,x.status].join(' ').toLowerCase().includes(q));
  return ph('Mass Salary Changes','One SK for more than one employee with the same decision date, effective date and description. Approve and Post are for the whole SK.',
   B('Add','mscnew',{p:1,i:'plus'})+B('Template','msctpl',{i:'dl'})+B('Upload','mscup',{i:'up'})+B('Reload','mscre',{}))+
   '<input type="file" id="mscfile" accept=".xlsx" hidden>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><div class="sin">'+ic('srch',16)+'<input data-chg="mscq" placeholder="SK number, description or status" value="'+esc(p.q||'')+'"></div><span class="mut small">'+L_.length+' SK(s)</span></div>'+
   '<div class="tw"><table><thead><tr><th style="width:1%"></th><th>SK Number</th><th>Decision Date</th><th>Effective Date</th><th>Description</th><th class="r">Employees</th><th>Status</th><th>Created by</th></tr></thead><tbody>'+
   (L_.length?L_.map(x=>'<tr><td><button class="btn sm" data-act="mscopen" data-id="'+x.id+'" title="View" aria-label="View '+esc(x.number||'')+'">'+ic('eye',16)+'</button></td><td><b>'+esc(x.number||'')+'</b></td><td>'+esc(dfmt(x.transaction_date))+'</td><td>'+esc(dfmt(x.effective_date))+'</td><td>'+esc(x.description||'')+'</td><td class="r">'+x.employees+'</td><td>'+st(x.status)+'</td><td class="small">'+esc(x.created_by_name||'')+'</td></tr>').join('')
    :'<tr><td colspan="8" class="empty">No Mass Salary Changes yet.</td></tr>')+'</tbody></table></div></section>'};

 /* ---------- Define Amount of one employee ---------- */
 const define=(E,nik,edit)=>{const e=empBy(nik)||{},ef=E.ef;if(!/^\d{4}-\d\d-\d\d$/.test(ef||''))return '<p class="mut small">Fill the Effective Date first.</p>';
  const R=rowsOf(nik,ef);if(R===null){waitSal(ef);return '<p class="mut small" role="status">Loading the salary in force on '+esc(dfmt(ef))+'…</p>'}if(typeof R==='string')return '<p class="err small">Not loaded: '+esc(R)+'</p>';
  const A=(E.amt[nik]=E.amt[nik]||{}),nv=x=>x.k in A?+A[x.k]:(x.nw!=null&&!x.edit?x.nw:x.cur);
  const head=s=>'<tr class="mscg"><td colspan="6" style="background:var(--bg2,#f3f6fb);font-weight:700">'+s+'</td></tr>';
  let tc=0,tn=0,last=null;const rows=R.map(x=>{const n=nv(x),d=n-x.cur;tc+=x.sg*x.cur;tn+=x.sg*n;const g=x.sg<0?'Deduction':'Income',h=g!==last?head(g):'';last=g;
   return h+'<tr><td><b style="font-weight:600">'+esc(x.k)+'</b> '+esc(x.n)+'</td><td title="'+esc(x.y[2])+'">'+esc(x.y[0]+' - '+x.y[1])+'</td><td class="r num">'+rp(x.cur)+'</td><td class="r">'+
    (edit&&x.edit?'<input type="number" min="0" step="1000" class="num mscn" data-n="'+esc(nik)+'" data-k="'+esc(x.k)+'" data-cur="'+x.cur+'" value="'+n+'" style="width:150px;text-align:right" aria-label="Proposed '+esc(x.n)+'">':'<span class="num" title="'+esc(x.how||'')+'">'+rp(n)+'</span>')+
    '</td><td class="r num" id="mscd_'+esc(x.k)+'">'+chg(d)+'</td><td class="r num" id="mscp_'+esc(x.k)+'">'+(d?pct(x.cur,n):'0%')+'</td></tr>'}).join('');
  return '<div class="row" style="gap:18px;flex-wrap:wrap;margin:6px 0 10px"><span><span class="mut small">Job Title</span> <b>'+esc(e.posisi||'')+'</b></span><span><span class="mut small">Organization</span> <b>'+esc(e.department||'')+'</b></span><span><span class="mut small">Salary Template</span> <b>'+esc((tplOfEmp(e)||{}).nama||'—')+'</b></span></div>'+
   '<div class="tw"><table><thead><tr><th>Salary Item</th><th>Method</th><th class="r">Current</th><th class="r">Proposed</th><th class="r">Change</th><th class="r">%</th></tr></thead><tbody>'+rows+'</tbody>'+
   '<tfoot><tr><td colspan="2"><b>Total</b> <span class="mut small">income less deductions</span></td><td class="r num"><b>'+rp(tc)+'</b></td><td class="r num"><b id="msct_n">'+rp(tn)+'</b></td><td class="r num"><b id="msct_d">'+chg(tn-tc)+'</b></td><td class="r num"><b id="msct_p">'+pct(tc,tn)+'</b></td></tr></tfoot></table></div>'+
   (edit?'<p class="mut small" style="margin:6px 0 0">Only the items that a salary decision may set have an input (Individual items and the items by criteria paid from the salary decision are set by Salary by Criteria). Schedule items change in Salary by Schedule.</p>':'')};

 /* ---------- the form ---------- */
 const form=()=>{const p=P(),E=p.ed,manual=typeof trxManual==='function'&&trxManual(SKR),cur=E.cur&&E.emps.includes(E.cur)?E.cur:E.emps[0]||'';E.cur=cur;const i=E.emps.indexOf(cur);
  const fld=(k,lab,type,req,extra)=>'<label class="lbl'+(type==='area'?' full':'')+'"><span>'+lab+(req?' *':'')+'</span>'+(type==='area'?'<textarea data-mscf="'+k+'" rows="2">'+esc(E[k]||'')+'</textarea>':'<input data-mscf="'+k+'" type="'+type+'" value="'+esc(E[k]||'')+'"'+(extra||'')+'>')+'</label>';
  const nch=nik=>Object.keys(E.amt[nik]||{}).length;
  return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="mscback">'+ic('left',16)+'Back to list</button></div>'+ph(E.id?'Edit Mass Salary Changes '+(E.number||''):'Add Mass Salary Changes','The employees of one SK share the decision date, effective date and description.')+
   (E.err?'<div class="banner" role="alert" style="margin-bottom:12px"><span>'+esc(E.err)+'</span></div>':'')+
   '<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="pch">'+ic('file',16)+' Decision</div><div class="fg">'+
   (manual?fld('number','SK Number','text',1,' maxlength="40"'):'<label class="lbl"><span>SK Number</span><input value="'+esc(E.number||'(automatic)')+'" disabled></label>')+
   fld('dd','Decision Date','date',1)+fld('ef','Effective Date','date',1)+fld('desc','Description','area',1)+'</div></section>'+
   '<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="pch">'+ic('users',16)+' Employees ('+E.emps.length+')</div>'+
   '<div class="row" style="gap:8px;margin:8px 0"><input id="mscadd" list="mscel" placeholder="Employee ID or name" style="max-width:360px" aria-label="Employee to add"><datalist id="mscel">'+activeEmps().map(e=>'<option value="'+esc(e.nik+' - '+e.nama)+'">').join('')+'</datalist>'+B('Add employee','mscaddemp',{i:'plus'})+'</div>'+
   (E.emps.length?'<div class="tw"><table><thead><tr><th style="width:1%"></th><th>Employee ID</th><th>Name</th><th>Job Title</th><th>Organization</th><th class="r">Items changed</th></tr></thead><tbody>'+E.emps.map(n=>{const e=empBy(n)||{};
    return '<tr'+(n===cur?' style="background:var(--bg2,#f3f6fb)"':'')+'><td class="nowrap"><button class="btn sm" data-act="mscpick" data-id="'+esc(n)+'" title="Define Amount" aria-label="Define Amount of '+esc(n)+'">'+ic('edit',16)+'</button> <button class="btn sm" data-act="mscdel" data-id="'+esc(n)+'" title="Remove" aria-label="Remove '+esc(n)+'">'+ic('trash',16)+'</button></td><td>'+esc(n)+'</td><td>'+esc(e.nama||'')+'</td><td>'+esc(e.posisi||'')+'</td><td>'+esc(e.department||'')+'</td><td class="r">'+nch(n)+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="mut small">Add the employees of this SK.</p>')+'</section>'+
   (cur?'<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="row jb"><div class="pch">'+ic('wallet',16)+' Define Amount</div><div class="row" style="gap:6px">'+
    '<button class="btn sm" data-act="mscstep" data-id="-1"'+(i<=0?' disabled':'')+' aria-label="Previous employee">'+ic('left',16)+'</button><select data-chg="mscsel" aria-label="Employee">'+E.emps.map(n=>'<option value="'+esc(n)+'"'+(n===cur?' selected':'')+'>'+esc(n+' - '+((empBy(n)||{}).nama||''))+'</option>').join('')+'</select>'+
    '<button class="btn sm" data-act="mscstep" data-id="1"'+(i>=E.emps.length-1?' disabled':'')+' aria-label="Next employee">'+ic('right',16)+'</button></div></div>'+define(E,cur,true)+'</section>':'')+
   '<div class="row" style="gap:8px">'+B('Save','mscsave',{p:1,i:'check'})+B('Cancel','mscback',{})+'</div>'};

 /* ---------- a saved SK ---------- */
 const detail=()=>{const p=P(),V=p.view,cur=V.employees.some(e=>e.employee_no===p.vcur)?p.vcur:(V.employees[0]||{}).employee_no;p.vcur=cur;
  const acts={Open:B('Edit','mscedit',{i:'edit'})+B('Approve','mscact',{p:1,i:'check',id:'approve'})+B('Cancel SK','mscact',{i:'x',id:'cancel'}),Approved:B('Post','mscact',{p:1,i:'check',id:'post'})+B('Unapprove','mscact',{i:'undo',id:'unapprove'}),Posted:B('Unpost','mscact',{i:'undo',id:'unpost'})}[V.status]||'';
  const E=V.employees.find(e=>e.employee_no===cur);let tc=0,tn=0;
  const rows=E?E.items.map(x=>{const m=refFind('/komponen_gaji',x.item_code)||{},a=+x.previous_amount||0,b=+x.amount||0,sg=BASIC.includes(x.item_code)?1:indSg37(x.item_code);tc+=sg*a;tn+=sg*b;
   return '<tr><td><b style="font-weight:600">'+esc(x.item_code)+'</b> '+esc(m.nama||'')+(sg<0?' <span class="chip c-ba">Deduction</span>':'')+'</td><td class="r num">'+rp(a)+'</td><td class="r num">'+rp(b)+'</td><td class="r num">'+chg(b-a)+'</td><td class="r num">'+pct(a,b)+'</td></tr>'}).join(''):'';
  return '<div class="row jb" style="margin-bottom:14px"><button class="btn" data-act="mscback">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+acts+'</div></div>'+
   ph('Mass Salary Changes '+(V.number||''),'')+
   '<section class="card" style="padding:16px 20px;margin-bottom:14px"><div class="row" style="gap:28px;flex-wrap:wrap">'+[['SK Number',V.number],['Decision Date',dfmt(V.decision_date)],['Effective Date',dfmt(V.effective_date)],['Employees',String(V.employee_count)],['Created by',V.created_by_name||'']].map(x=>'<div><div class="mut small">'+x[0]+'</div><b>'+esc(x[1]||'')+'</b></div>').join('')+'<div><div class="mut small">Status</div>'+st(V.status)+'</div></div>'+
   '<div style="margin-top:10px"><div class="mut small">Description</div>'+esc(V.description||'')+'</div>'+(V.cancel_reason?'<div class="mut small" style="margin-top:6px">Cancel reason: '+esc(V.cancel_reason)+'</div>':'')+
   (V.employee_count>V.employees.length?'<p class="mut small">'+(V.employee_count-V.employees.length)+' employee(s) of this SK are outside your data scope.</p>':'')+'</section>'+
   '<section class="card" style="padding:16px 20px;margin-bottom:14px"><div class="row jb"><div class="pch">'+ic('users',16)+' Employees and amounts</div><div class="row" style="gap:6px">'+
   '<select data-chg="mscvsel" aria-label="Employee">'+V.employees.map(e=>'<option value="'+esc(e.employee_no)+'"'+(e.employee_no===cur?' selected':'')+'>'+esc(e.employee_no+' - '+e.full_name)+'</option>').join('')+'</select>'+
   (p.ltr&&p.ltr.length?'<select data-chg="mscltr" aria-label="Letter format">'+p.ltr.map(t=>'<option value="'+t.id+'"'+(String(p.ltrId)===String(t.id)?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+B('Print letter','mscprint',{i:'dl'}):'<span class="mut small">'+(p.ltr?'No Active Salary Change letter format.':'')+'</span>')+'</div></div>'+
   '<div class="tw"><table><thead><tr><th>Salary Item</th><th class="r">Current</th><th class="r">Proposed</th><th class="r">Change</th><th class="r">%</th></tr></thead><tbody>'+rows+'</tbody><tfoot><tr><td><b>Total</b></td><td class="r num"><b>'+rp(tc)+'</b></td><td class="r num"><b>'+rp(tn)+'</b></td><td class="r num"><b>'+chg(tn-tc)+'</b></td><td class="r num"><b>'+pct(tc,tn)+'</b></td></tr></tfoot></table></div></section>'};

 SRVX[MSC]=r=>{const p=P();return p.ed?form():p.view?detail():list(r)};

 /* ---------- actions ---------- */
 const edBlank=()=>({number:'',dd:TODAY,ef:TODAY,desc:'',emps:[],amt:{},cur:'',err:''});
 const open=id=>srvWork('Loading…',async()=>{const v=await sapi('GET','payroll/mass-salary/'+id);let L_=[];try{L_=v.employees[0]?await sapi('GET','letter-templates/choices?transaction_id='+id+'&employee_no='+encodeURIComponent(v.employees[0].employee_no)):[]}catch(e){}
  return ()=>{const p=P();p.view=v;p.ed=null;p.ltr=L_;p.ltrId=(L_[0]||{}).id;render()}}).then(f=>f&&f());
 ACT.mscnew=()=>{P().ed=edBlank();render()};
 ACT.mscre=again;
 ACT.mscback=()=>{const p=P();p.ed=null;p.view=null;again()};
 ACT.mscopen=id=>open(id);
 ACT.mscedit=()=>{const p=P(),V=p.view,E=edBlank();Object.assign(E,{id:V.id,version:V.version,number:V.number,dd:V.decision_date,ef:V.effective_date,desc:V.description||''});
  V.employees.forEach(e=>{E.emps.push(e.employee_no);E.amt[e.employee_no]={};e.items.forEach(x=>{E.amt[e.employee_no][x.item_code]=+x.amount})});p.ed=E;p.view=null;render()};
 ACT.mscaddemp=()=>{const E=P().ed,el=document.getElementById('mscadd'),v=String(el&&el.value||'').trim(),nik=v.split(' - ')[0].trim();const e=empBy(nik)||activeEmps().find(x=>String(x.nama||'').toLowerCase()===v.toLowerCase());
  if(!e){E.err='Employee “'+v+'” is not found.';render();return}if(E.emps.includes(e.nik)){E.err='Employee '+e.nik+' is already in this SK.';render();return}E.err='';E.emps.push(e.nik);E.amt[e.nik]=E.amt[e.nik]||{};E.cur=e.nik;render()};
 ACT.mscdel=nik=>{const E=P().ed;E.emps=E.emps.filter(n=>n!==nik);delete E.amt[nik];if(E.cur===nik)E.cur='';render()};
 ACT.mscpick=nik=>{P().ed.cur=nik;render()};
 ACT.mscstep=d=>{const E=P().ed,i=E.emps.indexOf(E.cur)+(+d);if(E.emps[i]){E.cur=E.emps[i];render()}};
 CHG.mscsel=el=>{P().ed.cur=el.value;render()};
 CHG.mscvsel=el=>{P().vcur=el.value;render()};
 CHG.mscltr=el=>{P().ltrId=el.value};
 CHG.mscq=el=>{P().q=el.value;render()};
 ACT.mscsave=()=>{const p=P(),E=p.ed;const miss=[];if(!E.dd)miss.push('Decision Date');if(!E.ef)miss.push('Effective Date');if(!String(E.desc||'').trim())miss.push('Description');
  if(typeof trxManual==='function'&&trxManual(SKR)&&!String(E.number||'').trim())miss.push('SK Number');if(miss.length){E.err='Fill '+miss.join(', ')+'.';render();return}
  if(!E.emps.length){E.err='Add at least one employee.';render();return}const none=E.emps.filter(n=>!Object.keys(E.amt[n]||{}).length);
  if(none.length){E.err='Nothing changes for '+none.slice(0,5).join(', ')+(none.length>5?' and '+(none.length-5)+' more':'')+': fill a Proposed amount or remove the employee.';render();return}
  const body={decision_date:E.dd,effective_date:E.ef,description:String(E.desc).trim(),number:E.number||null,employees:E.emps.map(n=>({employee_no:n,items:Object.fromEntries(Object.entries(E.amt[n]).map(([k,v])=>[k,String(v)]))}))};
  srvWork('Saving on the server…',async()=>{try{const v=E.id?await sapi('PUT','payroll/mass-salary/'+E.id,Object.assign(body,{version:E.version})):await sapi('POST','payroll/mass-salary',Object.assign(body,{request_id:srvId()}));
   return ()=>{p.ed=null;p.st='';toast('Mass Salary Changes '+esc(v.number||'')+' saved: '+v.employee_count+' employee(s).');open(v.id)}}catch(x){return ()=>{E.err=x.message;render()}}}).then(f=>f&&f())};
 ACT.mscact=a=>{const p=P(),V=p.view,name={approve:'Approve',unapprove:'Unapprove',post:'Post',unpost:'Unpost',cancel:'Cancel'}[a];
  const go_=reason=>srvWork(name+'…',async()=>{try{const v=await sapi('POST','payroll/mass-salary/'+V.id+'/'+a,{version:V.version,reason:reason||null});return ()=>{p.view=v;p.st='';render();toast(esc(v.number||'')+': '+esc(v.status==='Open'?'In Progress':v.status)+'.')}}catch(x){return ()=>{toast(esc(x.message),'err')}}}).then(f=>f&&f());
  if(a==='cancel'){const r=prompt('Reason to cancel this SK');if(r&&r.trim())go_(r.trim());return}go_()};
 ACT.mscprint=()=>{const p=P(),V=p.view;if(!p.ltrId||!p.vcur)return;srvWork('Making the letter…',()=>sapi('POST','letters',{transaction_id:V.id,employee_no:String(p.vcur),template_id:+p.ltrId}).then(d=>()=>{ltrSave(d.file_name,d.content,d.mime_type);toast('Letter downloaded.')},x=>()=>toast(esc(x.message),'err'))).then(f=>f&&f())};
 /* header fields and amounts keep what is typed; Change and % follow the typing */
 document.addEventListener('input',ev=>{const t=ev.target,p=XP[MSC],E=p&&p.ed;if(!E||S.v!==MSC||!t||!t.dataset)return;
  if(t.dataset.mscf){E[t.dataset.mscf]=t.value;return}
  if(t.classList.contains('mscn')){const nik=t.dataset.n,k=t.dataset.k,cur=+t.dataset.cur||0,n=t.value===''?cur:+t.value,A=(E.amt[nik]=E.amt[nik]||{});if(n===cur)delete A[k];else A[k]=n;
   const d=n-cur,dd=document.getElementById('mscd_'+k),pp=document.getElementById('mscp_'+k);if(dd)dd.innerHTML=chg(d);if(pp)pp.textContent=d?pct(cur,n):'0%'}},true);
 document.addEventListener('change',ev=>{const t=ev.target,p=XP[MSC],E=p&&p.ed;if(E&&S.v===MSC&&t&&t.dataset&&t.dataset.mscf==='ef'){E.ef=t.value;render()}},true);

 /* ---------- Template and Upload: one sheet, one row per salary item ---------- */
 ACT.msctpl=()=>{const items=refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&(BASIC.includes(k.kode)||!xpItemOk(k.kode)));
  const codes=[['Code lists for Mass Salary Changes','',''],['One row per salary item. The rows of one SK Number are one SK: give them the same Decision Date, Effective Date and Description. SK Number empty: the rows of one Decision Date, Effective Date and Description are one SK, numbered by HRIS. Dates as dd-mm-yyyy.','',''],['','',''],['Salary Item (Code)','Code','Name']];
  items.forEach(k=>codes.push(['',k.kode,(k.nama||'')+(BASIC.includes(k.kode)?' (basic salary)':'')]));
  saveXlsx('Mass Salary Changes template',xlsxBuild([{name:'Upload',rows:[HD],opt:{head:1,freeze:1,textCols:[0,1,2,3,5],widths:[16,22,22,22,36,20,18]}},{name:'Code list',rows:codes,opt:{bold:[0,3],widths:[30,14,44]}}]))};
 ACT.mscup=()=>{const f=document.getElementById('mscfile');if(f){f.value='';f.click()}};
 const readUp=rows=>{const bad=[],G={},order=[],num=raw=>raw&&typeof raw==='object'?raw.num:+(typeof moneyPaste==='function'?moneyPaste(cellS(raw)):cellS(raw));
  if(HD.some((x,j)=>upMk(cellS((rows[0]||[])[j]))!==upMk(x)))return {fatal:'The columns do not match the template ('+HD.map(x=>upMk(x)).join(', ')+'). Download the Template again.'};
  rows.slice(1).forEach((r,i)=>{const a=Array.from(r||[]),v=j=>cellS(a[j]),rn=(r&&r.rn)||i+2;if(!a.some(x=>cellS(x)!==''))return;const p=[],dd=upDate(a[2]),d=upDate(a[3]),k=v(5).toUpperCase(),n=num(a[6]);
   if(!v(0))p.push('Employee ID is empty');else if(!empBy(v(0)))p.push('Employee '+v(0)+' is not found');if(!dd)p.push('Decision Date “'+v(2)+'” is not dd-mm-yyyy');if(!d)p.push('Effective Date “'+v(3)+'” is not dd-mm-yyyy');if(!v(4))p.push('Description is empty');
   if(!k)p.push('Salary Item is empty');else if(!BASIC.includes(k)){const e=xpItemOk(k);if(e)p.push('Salary Item '+k+' '+e)}
   if(v(6)===''||!(n>=0)||/[a-z]/i.test(v(6)))p.push('New Amount “'+v(6)+'” is not a number');
   if(p.length){bad.push('Row '+rn+': '+p.join('; '));return}
   const key=v(1)!==''?'SK|'+v(1):'D|'+dd+'|'+d+'|'+v(4);let g=G[key];if(!g){g=G[key]={sk:v(1),dd,d,desc:v(4),emps:{},rows:[],dds:{},ds:{},dsc:{}};order.push(key)}
   g.rows.push(rn);(g.dds[dd]=g.dds[dd]||[]).push(rn);(g.ds[d]=g.ds[d]||[]).push(rn);(g.dsc[v(4)]=g.dsc[v(4)]||[]).push(rn);const E=(g.emps[v(0)]=g.emps[v(0)]||{});
   if(k in E)bad.push('Row '+rn+': '+k+' of employee '+v(0)+' is entered twice in this SK');else E[k]=n});
  order.forEach(key=>{const g=G[key],who=g.sk?'SK '+g.sk:'The SK of '+dmy(g.d);
   if(Object.keys(g.dds).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different Decision Dates ('+Object.keys(g.dds).map(x=>dmy(x)+' in row '+g.dds[x].join(', ')).join('; ')+'). One SK has one Decision Date.');
   if(Object.keys(g.ds).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different Effective Dates ('+Object.keys(g.ds).map(x=>dmy(x)+' in row '+g.ds[x].join(', ')).join('; ')+'). One SK has one Effective Date.');
   if(Object.keys(g.dsc).length>1)bad.push('Rows '+g.rows.join(', ')+': '+who+' has different Descriptions (rows '+Object.values(g.dsc).map(x=>x.join(', ')).join(' / ')+'). One SK has one Description.')});
  return bad.length?{fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')}:{G,order}};
 document.addEventListener('change',async ev=>{const t=ev.target;if(!t||t.id!=='mscfile'||!t.files||!t.files[0])return;let book;
  try{book=await xlsxReadAll(await t.files[0].arrayBuffer())}catch(x){toast('The file could not be read: '+esc(x.message),'err');return}
  const rows=book.Upload||book[Object.keys(book)[0]]||[],X=readUp(rows);if(X.fatal){srvInfo('The file is not imported',[X.fatal]);return}
  const n=X.order.length;if(!confirm(n+' SK(s) with '+X.order.reduce((a,k)=>a+Object.keys(X.G[k].emps).length,0)+' employee line(s) will be saved as In Progress. Continue?'))return;
  srvWork('Saving on the server…',async()=>{const ok=[],bad=[];for(const key of X.order){const g=X.G[key];
   try{const v=await sapi('POST','payroll/mass-salary',{request_id:srvId(),number:g.sk||null,decision_date:g.dd,effective_date:g.d,description:g.desc,employees:Object.keys(g.emps).map(n=>({employee_no:n,items:Object.fromEntries(Object.entries(g.emps[n]).map(([k,a])=>[k,String(a)]))}))});ok.push(v.number)}
   catch(x){bad.push('Rows '+g.rows.join(', ')+': '+x.message)}}
   return ()=>{const p=P();p.st='';render();toast(ok.length+' SK(s) saved'+(ok.length?': '+esc(ok.join(', ')):'')+'.',bad.length?'err':undefined);if(bad.length)srvInfo('Some SKs were not saved',bad)}}).then(f=>f&&f())});
}

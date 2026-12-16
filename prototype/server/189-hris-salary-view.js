/* ===== Monthly Salary: the eye opens the Monthly Salary Editor in a pop-up (the user, 14-12-2026) =====
 * View first: Income Upah, Deduction Upah, the income of each other wage type of the month (Non Upah, IK), then the THP of each type and Total. Edit shows the Editable
 * items as fields; Save writes them as Other Income & Deduction of the month (as the Monthly Salary Editor) and calculates
 * this employee again, PPh 21 included; Salary Analysis reads the new result. One employee at a time: for many employees,
 * ungenerate them, upload the Editable items and generate again. */
const XSV={};
/* the part of an item in the month (Wage Type, the user 16-12-2026): an income item of another type of the month, else the main type */
function xsvBody(){const E=XSV.e;if(!E)return '';const d=E.d,P=xp(XED_R),run=(P.runs||[]).find(x=>x.id===P.run),edit=!!E.edit;
 const can=run&&!run.is_historical&&['Processed','Posted'].includes(run.status)&&d.status==='Processed'&&xBtn(XED_R,'Add');
 const amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0},val=c=>c in E.v?E.v[c]:amt(c);
 const isDed=c=>{const x=d.slip.find(s=>s.item===c);return x?x.kind==='Deduction'||x.kind==='Tax':xedItem(c).iod==='Deduction'};
 const all=[...new Set(d.slip.filter(x=>x.kind!=='Employer').map(x=>x.item).concat(Object.keys(E.v)))];
 const MN=wtName(wtMain()),OP=wtOtherParts(run),pOf=c=>wtPartOf(run,c);
 const G=[['Income '+MN,all.filter(c=>!isDed(c)&&pOf(c)===wtMain())],['Deduction '+MN,all.filter(isDed)]].concat(OP.map(p=>['Income '+p.name,all.filter(c=>!isDed(c)&&pOf(c)===p.code)]));
 const sum=L=>L.reduce((t,c)=>t+(+val(c)||0),0);
 const tbl=(t,L)=>'<h3 style="font-size:14px;margin:14px 0 6px">'+t+'</h3>'+(L.length?xTable([['Code'],['Item'],['Method'],['Amount',1]],L.map(c=>{const ed=edit&&xedEditable(c);
   return '<tr><td class="mut">'+esc(c)+'</td><td>'+esc(nmOf('/komponen_gaji',c)||c)+(ed?' <span class="chip" style="font-size:11px">Editable</span>':'')+'</td><td class="small mut">'+esc(xedItem(c).metode||'')+'</td><td class="r">'+(ed?'<input data-money type="number" min="0" step="1" data-chg="xsvv" data-id="'+esc(c)+'" value="'+esc(String(val(c)))+'" aria-label="Amount of '+esc(c)+'" style="width:150px;text-align:right'+(c in E.v?';border-color:var(--pri,#2563eb)':'')+'">':xAmt(val(c)))+'</td></tr>'}))+
   '<div class="row jb small" style="margin-top:4px"><span class="mut">Total '+esc(t)+'</span><b>'+xAmt(sum(L))+'</b></div>':'<div class="mut small">None.</div>');
 const thpU=sum(G[0][1])-sum(G[1][1]),thpO=G.slice(2).map(g=>sum(g[1])),chg=Object.keys(E.v).length;
 const left=edit?(DB['/komponen_gaji']||[]).filter(x=>xedEditable(x.kode)&&(x.aktif||'Active')!=='Inactive'&&!all.includes(x.kode)):[];
 const card=(t,v,b)=>'<div class="card" style="min-width:170px;padding:10px 14px'+(b?';border-color:var(--pri,#2563eb)':'')+'"><div class="mut small">'+t+'</div><b>'+xAmt(v)+'</b></div>';
 /* the information of the employee on top (the user: choosing an employee shows the employee) */
 const who=typeof wipHtml==='function'?wipHtml(String(d.employee_no)).replace('class="wip full"','class="wip"'):'';
 return who+'<div class="row jb" style="flex-wrap:wrap;gap:8px;margin-top:8px"><span class="mut small">'+esc(d.employee_no)+' · '+esc(d.company_code||'')+' · revision '+esc(String(d.revision||''))+(d.totals&&d.totals.final?' · final tax ('+esc(d.totals.final.reason)+')':'')+'</span>'+chipFor(d.status)+'</div>'+
  (edit?'<div class="mut small" style="margin-top:6px">Only Editable items can be changed. Save writes them as Other Income &amp; Deduction of '+esc(P.per)+' and calculates this employee again (PPh 21 included). For more employees: ungenerate them, upload the Editable items and generate again.</div>':
   can?'':'<div class="banner" style="margin-top:8px">'+ic('info',18)+'<span>'+(d.status==='Posted'?'This salary is posted. Unpost it to edit it.':'This month cannot be changed any more.')+'</span></div>')+
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(460px,1fr));gap:0 28px"><div>'+tbl(G[0][0],G[0][1])+'</div><div>'+tbl(G[1][0],G[1][1])+'</div></div>'+G.slice(2).map(g=>tbl(g[0],g[1])).join('')+
  (left.length?'<div class="row" style="gap:6px;margin-top:10px"><select data-chg="xsvadd" aria-label="Add an Editable item" style="width:auto"><option value="">+ Add an Editable item…</option>'+left.map(x=>'<option value="'+esc(x.kode)+'">'+esc(x.kode+' '+x.nama+' ('+x.iod+')')+'</option>').join('')+'</select></div>':'')+
  '<div class="row" style="gap:12px;margin-top:16px;flex-wrap:wrap;justify-content:flex-end">'+card('Total THP '+esc(MN),thpU)+OP.map((p,i)=>card('Total THP '+esc(p.name),thpO[i])).join('')+card('Total All',thpU+thpO.reduce((a,b)=>a+b,0),1)+'</div>'+
  (chg?'<div class="mut small" style="text-align:right;margin-top:4px">PPh 21 and the totals are calculated again on Save.</div>':'')+
  '<div class="row" style="gap:6px;justify-content:flex-end;margin-top:14px">'+(edit?B('Save','xsvsave',{p:1,i:'check',dis:!chg})+B('Cancel','xsvcancel',{i:'undo'}):(can&&!E.ro?B('Edit','xsvedit',{p:1,i:'edit'}):''))+'</div>'}
const xsvShow=()=>{const E=XSV.e;S.modal={k:'info',t:esc(E.d.full_name)+' · Monthly Salary Editor',w:Math.min(1400,Math.round(window.innerWidth*0.94)),b:xsvBody(),xsv:1};render()};
const xsvOpen=(id,ro)=>{const P=xp(XED_R);return srvWork('Loading…',async()=>{const d=await sapi('GET','payroll/runs/'+P.run+'/results/'+id);
  const t=await sapi('GET','transactions?with_data=1&type=%2FScreenSalaryAdjustment&employee_no='+encodeURIComponent(d.employee_no)+'&period='+P.per+'&limit=200');
  return ()=>{XSV.e={id:+id,d,oi:(t.rows||[]).filter(x=>x.status==='Posted'||(x.status!=='Canceled'&&(x.data||{}).deskripsi===XED_DESC)),v:{},edit:false,ro:!!ro};xsvShow()}}).then(f=>f&&f(),e=>srvInfo('Not opened',[e.message]))};
{const _x=ACT.xslip;ACT.xslip=(id,b)=>{const r=b&&b.dataset.r;if(r===XED_R&&!(XPAY[r]&&XPAY[r][0]==='THR'))return xsvOpen(id);return _x(id,b)}}
ACT.xsvedit=()=>{XSV.e.edit=true;xsvShow()};
ACT.xsvcancel=()=>{XSV.e.edit=false;XSV.e.v={};xsvShow()};
CHG.xsvv=el=>{const E=XSV.e,c=el.dataset.id,n=Math.max(0,Math.round(+el.value||0)),x=E.d.slip.find(s=>s.item===c);if(x&&n===+x.amount)delete E.v[c];else E.v[c]=n;S.modal.b=xsvBody();render()};
CHG.xsvadd=el=>{if(el.value){XSV.e.v[el.value]=0;S.modal.b=xsvBody();render()}};
ACT.xsvsave=()=>{const P=xp(XED_R),E=XSV.e,d=E.d,amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0},bad=[];
 const plan=Object.keys(E.v).map(c=>{const mine=E.oi.filter(x=>(x.data||{}).kode_komponen_gaji===c),oi=mine.filter(x=>x.status==='Posted').reduce((s,x)=>s+(+(x.data||{}).upah||0),0),other=amt(c)-oi,want=c===((typeof pol==='function'&&pol('pay').tp_code)||'I31')?E.v[c]:E.v[c]-other; /* the uploaded performance allowance replaces the calculated one: the amount given is the amount (the user, 14-12-2026) */
   if(want<0)bad.push(c+': the amount cannot be below '+rp(other)+' (it comes from another process).');return {c,mine,want}});
 if(bad.length)return srvInfo('Not saved',bad);
 S.modal=null;srvWork('Saving…',async()=>{const err=[];
  for(const p of plan){try{
    for(let x of p.mine){if(x.status==='Posted')x=await xedStep(x,'unpost');if(x.status==='Approved')x=await xedStep(x,'unapprove');if(x.status==='Open')await xedStep(x,'cancel')}
    if(p.want>0){let x=await sapi('POST','transactions',{type:'/ScreenSalaryAdjustment',employee_no:String(d.employee_no),request_id:srvId(),data:{periode:P.per,kode_komponen_gaji:p.c,upah:String(p.want),deskripsi:XED_DESC}});
     if(x.status==='Open')x=await xedStep(x,'approve');if(x.status==='Approved')await xedStep(x,'post')}
   }catch(e){const k=Object.keys(e.errors||{})[0];err.push(p.c+': '+(k?[].concat(e.errors[k])[0]:e.message))}}
  srvBusy('Calculating '+d.full_name+'…');
  try{await xedRecalc(P,d)}catch(e){err.push('Calculation: '+e.message)}
  const res=await sapi('GET','payroll/runs/'+P.run+'/results?limit=1&search='+encodeURIComponent(d.employee_no)).catch(()=>({rows:[]}));
  return ()=>{const row=(res.rows||[]).find(x=>x.employee_no===d.employee_no);xAgain(XED_R);if(err.length)srvInfo('Some changes were not saved',err);else{toast('Saved and calculated again (PPh 21 included).');if(S.v===XEDM){S.modal=null;xedHome()}else if(row)setTimeout(()=>xedWhenLoaded(()=>xsvOpen(row.id)),50)}}}).then(f=>f&&f())};

/* Monthly Salary Editor: the eye shows the salary only (no Edit); Reload and opening the menu go back to the main page (the user, 14-12-2026) */
/* the eye shows the salary; Edit is in the popup (the user, 14-12-2026) */
ACT.xsvview=id=>xsvOpen(id);
{const _o=ACT.xpeopen;ACT.xpeopen=(id,b)=>S.v===XEDM?xsvOpen(id):_o(id,b)}
{const _a=ACT.xagain;ACT.xagain=(id,b)=>{if(S.v===XEDM&&(id===XED_R||(b&&b.dataset&&b.dataset.id===XED_R)))return xedHome();return _a(id,b)}}
{let last='';const _r=render;render=function(){if(S.v===XEDM&&last!==XEDM){const P=xp(XED_R);P.ed=null;P.q='';P._auto=null;if(typeof XECB!=='undefined')XECB[XED_R]={v:'',o:[]}}last=S.v;return _r.apply(this,arguments)}}

/* ---------- one Working Information card in both editors and the popup (the user, 14-12-2026: the card and "As recorded by this payroll"
 * showed the same twice). The card keeps the look of Working Information and shows what the result of the chosen month recorded
 * (the user, 13-12-2026: the data saved by each process, not today's). ---------- */
const xedWip=(d,per)=>{const nm=(c,v)=>v?(nmOf(c,v)||v):'',it=(l,v)=>'<div><span>'+l+'</span><b>'+esc(v||'—')+'</b></div>';
 let sp='';if(d.join_date){const a=new Date(d.join_date),e=d.resign_date&&(!per||d.resign_date.slice(0,7)<=per)?new Date(d.resign_date):(per?new Date(+per.slice(0,4),+per.slice(5,7),0):new Date());
  let m=(e.getFullYear()-a.getFullYear())*12+e.getMonth()-a.getMonth()-(e.getDate()<a.getDate()?1:0);if(m<0)m=0;sp=Math.floor(m/12)+' yr '+(m%12)+' mo'}
 return '<div class="wip" aria-live="polite"><div class="wip-h">'+ic('brief',16)+'Working Information<span class="mut small" style="font-weight:500">· '+esc(d.full_name||'')+(per?' · as recorded by the payroll of '+esc(per):'')+'</span></div><div class="wip-g">'+
  it('Company',nm('/perusahaan',d.company_code))+it('Join Date',d.join_date?dfmt(d.join_date):'')+it('Termination Date',d.resign_date?dfmt(d.resign_date):'')+it('Job Title',nm('/posisi',d.job_title_code))+
  it('Job Level',d.job_level_code?d.job_level_code+(nmOf('/tingkat_jabatan',d.job_level_code)?' · '+nmOf('/tingkat_jabatan',d.job_level_code):''):'')+it('Organization',nm('/department',d.department_code))+it('Work Location',nm('/lokasi',d.location_code))+
  it('Payroll Location',nm('/lokasi',d.payroll_location_code))+it('Employment Type',nm('/tipe_karyawan',d.employee_type_code))+it('Service Period',sp)+'</div></div>'};
{const one=(h,d,per)=>{let s=String(h);const w=typeof wipHtml==='function'?wipHtml(String(d.employee_no)).replace('class="wip full"','class="wip"'):'';
  s=s.split(xteJob(d)).join('');if(w&&s.includes(w))return s.split(w).join(xedWip(d,per));return s};
 const _e=xedCard;xedCard=function(P,run){return one(_e.apply(this,arguments),P.ed.d,P.per)};
 const _t=xteCard;xteCard=function(P,run){return one(_t.apply(this,arguments),P.ed.d,P.per)};
 const _b=xsvBody;xsvBody=function(){const E=XSV.e;return E?one(_b.apply(this,arguments),E.d,xp(XED_R).per):''}}

/* ---------- Monthly Salary Editor search box: a typed ID or name lists the employees (the user, 14-12-2026: "sy ketik 2026070709 tp tidak
 * meloading"). Enter, leaving the box or an exact Employee ID shows the matching employees in the list (the eye opens one); an empty box
 * goes back to the main page. Choosing "ID · Name" from the suggestions still opens the employee. ---------- */
{const listBy=(el)=>{const r=el.dataset.cb;if(r!==XED_R)return;const P=xp(r),v=String(el.value||'').trim(),hit=(XECB[r]&&XECB[r].o||[]).find(x=>x.employee_no+' · '+x.full_name===v);
  if(hit)return;if(!v){if(P.q)xedHome();return}if(v===P.q)return;P.q=v;P.pg=1;P.ed=null;xAgain(r)};
 document.addEventListener('keydown',ev=>{const el=ev.target;if(ev.key==='Enter'&&el&&el.dataset&&el.dataset.cb){ev.preventDefault();listBy(el)}});
 document.addEventListener('change',ev=>{const el=ev.target;if(el&&el.dataset&&el.dataset.cb)listBy(el)});
 document.addEventListener('input',ev=>{const el=ev.target;if(!el||!el.dataset||el.dataset.cb!==XED_R)return;const v=el.value.trim();if(/^\d{8,}$/.test(v))setTimeout(()=>{if(el.value.trim()===v)listBy(el)},600)})}

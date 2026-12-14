/* ===== Monthly Salary: the eye opens the Monthly Salary Editor in a pop-up (the user, 14-12-2026) =====
 * View first: Income Upah, Deduction Upah, Income Non Upah, then THP Upah, THP Non Upah and Total. Edit shows the Editable
 * items as fields; Save writes them as Other Income & Deduction of the month (as the Monthly Salary Editor) and calculates
 * this employee again, PPh 21 included; Salary Analysis reads the new result. One employee at a time: for many employees,
 * ungenerate them, upload the Editable items and generate again. */
const XSV={};
const xsvNon=c=>((DB['/komponen_gaji']||[]).find(x=>x.kode===c)||{}).type==='Non Upah';
function xsvBody(){const E=XSV.e;if(!E)return '';const d=E.d,P=xp(XED_R),run=(P.runs||[]).find(x=>x.id===P.run),edit=!!E.edit;
 const can=run&&!run.is_historical&&['Processed','Posted'].includes(run.status)&&d.status==='Processed'&&xBtn(XED_R,'Add');
 const amt=c=>{const x=d.slip.find(s=>s.item===c);return x?+x.amount:0},val=c=>c in E.v?E.v[c]:amt(c);
 const isDed=c=>{const x=d.slip.find(s=>s.item===c);return x?x.kind==='Deduction'||x.kind==='Tax':xedItem(c).iod==='Deduction'};
 const all=[...new Set(d.slip.filter(x=>x.kind!=='Employer').map(x=>x.item).concat(Object.keys(E.v)))];
 const G=[['Income Upah',all.filter(c=>!isDed(c)&&!xsvNon(c))],['Deduction Upah',all.filter(isDed)],['Income Non Upah',all.filter(c=>!isDed(c)&&xsvNon(c))]];
 const sum=L=>L.reduce((t,c)=>t+(+val(c)||0),0);
 const tbl=(t,L)=>'<h3 style="font-size:14px;margin:14px 0 6px">'+t+'</h3>'+(L.length?xTable([['Code'],['Item'],['Method'],['Amount',1]],L.map(c=>{const ed=edit&&xedEditable(c);
   return '<tr><td class="mut">'+esc(c)+'</td><td>'+esc(nmOf('/komponen_gaji',c)||c)+(ed?' <span class="chip" style="font-size:11px">Editable</span>':'')+'</td><td class="small mut">'+esc(xedItem(c).metode||'')+'</td><td class="r">'+(ed?'<input data-money type="number" min="0" step="1" data-chg="xsvv" data-id="'+esc(c)+'" value="'+esc(String(val(c)))+'" aria-label="Amount of '+esc(c)+'" style="width:150px;text-align:right'+(c in E.v?';border-color:var(--pri,#2563eb)':'')+'">':xAmt(val(c)))+'</td></tr>'}))+
   '<div class="row jb small" style="margin-top:4px"><span class="mut">Total '+esc(t)+'</span><b>'+xAmt(sum(L))+'</b></div>':'<div class="mut small">None.</div>');
 const thpU=sum(G[0][1])-sum(G[1][1]),thpN=sum(G[2][1]),chg=Object.keys(E.v).length;
 const left=edit?(DB['/komponen_gaji']||[]).filter(x=>xedEditable(x.kode)&&(x.aktif||'Active')!=='Inactive'&&!all.includes(x.kode)):[];
 const card=(t,v,b)=>'<div class="card" style="min-width:170px;padding:10px 14px'+(b?';border-color:var(--pri,#2563eb)':'')+'"><div class="mut small">'+t+'</div><b>'+xAmt(v)+'</b></div>';
 /* the information of the employee on top (the user: choosing an employee shows the employee) */
 const who=typeof wipHtml==='function'?wipHtml(String(d.employee_no)).replace('class="wip full"','class="wip"'):'';
 return who+'<div class="row jb" style="flex-wrap:wrap;gap:8px;margin-top:8px"><span class="mut small">'+esc(d.employee_no)+' · '+esc(d.company_code||'')+' · revision '+esc(String(d.revision||''))+(d.totals&&d.totals.final?' · final tax ('+esc(d.totals.final.reason)+')':'')+'</span>'+chipFor(d.status)+'</div>'+
  (edit?'<div class="mut small" style="margin-top:6px">Only Editable items can be changed. Save writes them as Other Income &amp; Deduction of '+esc(P.per)+' and calculates this employee again (PPh 21 included). For more employees: ungenerate them, upload the Editable items and generate again.</div>':
   can?'':'<div class="banner" style="margin-top:8px">'+ic('info',18)+'<span>'+(d.status==='Posted'?'This salary is posted. Unpost it to edit it.':'This month cannot be changed any more.')+'</span></div>')+
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(460px,1fr));gap:0 28px"><div>'+tbl(G[0][0],G[0][1])+'</div><div>'+tbl(G[1][0],G[1][1])+'</div></div>'+tbl(G[2][0],G[2][1])+
  (left.length?'<div class="row" style="gap:6px;margin-top:10px"><select data-chg="xsvadd" aria-label="Add an Editable item" style="width:auto"><option value="">+ Add an Editable item…</option>'+left.map(x=>'<option value="'+esc(x.kode)+'">'+esc(x.kode+' '+x.nama+' ('+x.iod+')')+'</option>').join('')+'</select></div>':'')+
  '<div class="row" style="gap:12px;margin-top:16px;flex-wrap:wrap;justify-content:flex-end">'+card('Total THP Upah',thpU)+card('Total THP Non Upah',thpN)+card('Total All',thpU+thpN,1)+'</div>'+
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

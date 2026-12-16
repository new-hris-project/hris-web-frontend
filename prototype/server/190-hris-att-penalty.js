/* ===== Time Management › Attendance Penalty (the user, 14-12-2026) =====
   The deduction of an approved unpaid permission of ESS ("Izin Potong Upah"). Each row: the attendance code (the ESS attendance
   code master; re-UAT 14-12-2026: not the leave type), the salary item (a Deduction item with Calculated by another module =
   Attendance Penalty), the amount basis per day (a base item / the divisor of Payroll Policy, default 25 for every employee, or a
   fixed amount per day), active and the effective date. The payroll counts the days with the code in the cut-off period.
   Salary Items: Calculated by another module gets Attendance Penalty and Attendance Payment; THP (Yes/No) and Monthly / Daily
   (empty = as before: THP Yes; Daily only for a daily item of Attendance Payment).
   API: hris-backend AttendancePenaltyController (time/penalty-setup). */
{const APN='/attendance_penalty';
 L(APN,{t:'xml',ti:'Attendance Penalty',c:'',f:''});LIVE.add(APN);navAdd30('att-s',N('Attendance Penalty',APN));XNEW.push(APN);
 /* the salary item master: the two new choices and the two new settings */
 {const c=CFG['/komponen_gaji'];if(c){const f=c.F.find(x=>x.k==='sistem');if(f&&f.opts){['Attendance Penalty','Attendance Payment'].forEach(o=>{if(!f.opts.includes(o))f.opts.push(o)});f.arg=f.opts.join(',')}
  addF('/komponen_gaji','THP (empty = Yes)#thp:sel=Yes,No|Monthly / Daily (Daily reads the attendance)#value_type:sel=Monthly,Daily');c._D=null}}
 /* Payroll Policy › Proration & Cut-off: the divisor of the base item (re-UAT 14-12-2026: 25 for every employee, not the working days) */
 {POLDEF.pay.penalty_div=25;const pg=POLPAGES.find(x=>x.k==='pay'),t=pg&&pg.tabs.find(x=>x.l==='Proration & Cut-off');
  if(t&&!/#penalty_div/.test(t.f))t.f+='|Attendance Penalty - base item divided by (days, the same for every employee)#penalty_div:num'}
 const enc=encodeURIComponent;
 const err=e=>{const k=Object.keys(e.errors||{})[0];return k?[].concat(e.errors[k])[0]:e.message};
 const reload=()=>{xp(APN).st='';render()};
 const lbl=(list,code)=>{const i=(list||[]).find(x=>x.code===code);return code?esc(code+(i?' - '+i.name:'')):'<span class="mut">—</span>'};
 SRVX[APN]=r=>{const P=xp(r);const title='Attendance Penalty',sub='The deduction of an approved unpaid permission of ESS (Izin Potong Upah): per attendance code the salary item and the amount per day.';
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/penalty-setup')}))return xWait(r,title,sub);
  const x=P.res,ed=xBtn(r,'Edit');
  const warn=!(x.items||[]).length?'<div class="card" role="note" style="padding:10px 14px;margin-bottom:10px;font-size:13px">No salary item can be used yet. Set a Deduction item with Calculated by another module = Attendance Penalty in Salary Items first.</div>':'';
  const essw=x.ess_error||!(x.codes||[]).length?'<div class="banner" role="alert" style="margin-bottom:10px">'+ic('alert',18)+'<span>'+esc((x.ess_error||'ESS has no attendance code yet.')+' The attendance codes come from the ESS attendance code master; without them no row can be saved.')+'</span></div>':'';
  return ph(title,sub)+essw+warn+'<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">Penalty settings</b>'+(ed?B('Add','apnadd',{p:1,i:'plus'}):'')+'</div>'+
   xTable([['Attendance Code'],['Salary Item'],['Amount Basis'],['Rate per Day'],['Effective Date'],['Status'],['',1]],(x.rows||[]).map((d,i)=>'<tr><td>'+esc(d.attendance_code)+(d.attendance_name?' <span class="mut small">'+esc(d.attendance_name)+'</span>':'')+'</td><td>'+lbl(x.items,d.item_code)+'</td><td>'+esc(d.basis)+'</td><td>'+
    (d.basis===(x.bases||[])[1]?esc(rpN(d.amount)):lbl(x.base_items,d.base_item_code)+' <span class="mut small">/ '+esc(x.divisor||25)+' days</span>')+'</td><td>'+esc(dfmt(d.effective_from))+'</td><td>'+chipFor(d.active?'Active':'Inactive')+'</td><td class="r">'+(ed?B('Edit','apned',{sm:1,id:i}):'')+'</td></tr>'),
    'No penalty setting yet.')+
   '<p class="mut small" style="margin:8px 14px 12px">Days = the days with the attendance code in the cut-off period of the company (Attendance Payment), as Attendance Report shows them. Base item rate = the amount of the employee / '+esc(x.divisor||25)+' days for every employee (Payroll Policy › Proration & Cut-off). The newest row of a code and item from its effective date is used.</p></section>'};
 const open=d=>{const x=xp(APN).res;openModal({k:'apn',id:d?d.id:null,version:d?d.version:null,attendance_code:d?d.attendance_code:'',item_code:d?d.item_code:'',basis:d?d.basis:(x.bases||[])[0],
  base_item_code:d?(d.base_item_code||''):'',amount:d&&d.amount!=null?String(+d.amount):'',effective_from:d?d.effective_from:'',active:d?d.active:true,err:''})};
 ACT.apnadd=()=>open(null);
 ACT.apned=i=>{const d=(xp(APN).res.rows||[])[+i];if(d)open(d)};
 const sel=(k,list,cur,lab)=>'<select data-chg="apnv" data-k="'+k+'"><option value="">Select…</option>'+list.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
 const modal=M=>{const x=xp(APN).res,fixed=M.basis===(x.bases||[])[1];
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(600px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+(M.id?'Edit Penalty':'Add Penalty')+'</h2>'+
   '<p class="mut small" style="margin:4px 0 12px">The days of an approved unpaid permission of ESS are deducted on the salary item.</p>'+
   '<label class="lbl"><span>Attendance Code<span class="req">*</span></span>'+sel('attendance_code',(x.codes||[]).map(c=>[c.code,c.code+' - '+c.name]),M.attendance_code)+'</label>'+
   '<label class="lbl"><span>Salary Item<span class="req">*</span></span>'+sel('item_code',(x.items||[]).map(i=>[i.code,i.code+' - '+i.name]),M.item_code)+'</label>'+
   '<label class="lbl"><span>Amount Basis<span class="req">*</span></span>'+sel('basis',(x.bases||[]).map(b=>[b,b]),M.basis)+'</label>'+
   (fixed?'<label class="lbl"><span>Amount per Day<span class="req">*</span></span><input type="number" min="1" step="1" value="'+esc(M.amount)+'" data-chg="apnv" data-k="amount"></label>'
    :'<label class="lbl"><span>Base Item (amount of the employee / '+esc(x.divisor||25)+' days)<span class="req">*</span></span>'+sel('base_item_code',(x.base_items||[]).map(i=>[i.code,i.code+' - '+i.name]),M.base_item_code)+'</label>')+
   '<label class="lbl"><span>Effective Date<span class="req">*</span></span><input type="date" value="'+esc(M.effective_from)+'" data-chg="apnv" data-k="effective_from"></label>'+
   '<label class="row" style="gap:8px;margin:8px 0"><input type="checkbox" data-chg="apnv" data-k="active"'+(M.active?' checked':'')+'> Active</label>'+
   (M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','mclose',{})+B('Save','apnok',{p:1})+'</div></div></div>'};
 CHG.apnv=el=>{const M=S.modal;M[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;if(el.dataset.k==='basis')render()};
 ACT.apnok=()=>{const M=S.modal,x=xp(APN).res,fixed=M.basis===(x.bases||[])[1];
  if(!M.attendance_code||!M.item_code||!M.basis||!M.effective_from||(fixed?!M.amount:!M.base_item_code)){M.err='Fill in every field with *.';render();return}
  const body={attendance_code:M.attendance_code,item_code:M.item_code,basis:M.basis,base_item_code:fixed?null:M.base_item_code,amount:fixed?+M.amount:null,effective_from:M.effective_from,active:!!M.active};
  if(M.id){body.id=M.id;body.version=M.version}
  srvWork('Saving…',async()=>{try{await sapi('POST','time/penalty-setup',body);S.modal=null;toast('Penalty saved');reload()}catch(e){M.err=err(e);render()}})};
 const _m190=modalHtml;modalHtml=function(){const M=S.modal;return M&&M.k==='apn'?modal(M):_m190()}}

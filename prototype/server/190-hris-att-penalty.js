/* ===== Time Management › Attendance Penalty (the user, 14-12-2026) =====
   The deduction of an approved unpaid permission of ESS ("Izin Potong Upah"). Each row: the attendance code (the ESS attendance
   code master; re-UAT 14-12-2026: not the leave type), the salary item (a Deduction item with Calculated by another module =
   Attendance Penalty), the amount basis per day (a base item / the divisor of the row, A2-24, or a fixed amount per day), active and
   the effective date. Add takes many codes at once. Daily Wages Calculation counts the codes in the daily cut-off (A2-25).
   Salary Items: Calculated by another module gets Attendance Penalty and Attendance Payment; THP (Yes/No) and Monthly / Daily
   (empty = as before: THP Yes; Daily only for a daily item of Attendance Payment).
   API: hris-backend AttendancePenaltyController (time/penalty-setup). */
{const APN='/attendance_penalty';
 L(APN,{t:'xml',ti:'Attendance Penalty',c:'',f:''});LIVE.add(APN);navAdd30('att-s',N('Attendance Penalty',APN));XNEW.push(APN);
 /* the salary item master: the two new choices and the two new settings */
 {const c=CFG['/komponen_gaji'];if(c){const f=c.F.find(x=>x.k==='sistem');if(f&&f.opts){/* A5-57: Variable Allowance Rate = paid with the posted Variable Allowance Rate of the item, like the performance allowance */
  ['Attendance Penalty','Attendance Payment','Variable Allowance Rate'].forEach(o=>{if(!f.opts.includes(o))f.opts.push(o)});f.arg=f.opts.join(',')}
  addF('/komponen_gaji','THP (empty = Yes)#thp:sel=Yes,No|Monthly / Daily (Daily reads the attendance)#value_type:sel=Monthly,Daily');c._D=null}}
 /* Payroll Policy › Proration & Cut-off: the Daily cut-off of Daily Wages Calculation (findings A2-22, 16-12-2026), like the monthly one;
    empty = the monthly cut-off day. The divisor of Attendance Penalty is set per row now (A2-24). */
 {const pg=POLPAGES.find(x=>x.k==='pay'),t=pg&&pg.tabs.find(x=>x.l==='Proration & Cut-off');
  if(t&&!/#daily_cutoff/.test(t.f))t.f+='|Daily cut-off day (Daily Wages Calculation, Attendance Payment and Penalty; empty = the cut-off day above)#daily_cutoff:num'}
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
   xTable([['Attendance Code'],['Salary Item'],['Rate per Day'],['Formula'],['Effective Date'],['Status'],['',1]],(x.rows||[]).map((d,i)=>'<tr><td>'+esc(d.attendance_code)+(d.attendance_name?' <span class="mut small">'+esc(d.attendance_name)+'</span>':'')+'</td><td>'+lbl(x.items,d.item_code)+'</td><td>'+esc(d.basis)+'</td><td>'+
    (d.basis===(x.bases||[])[2]?esc(rpN(d.amount)):d.basis===(x.bases||[])[1]?lbl(x.base_items,d.base_item_code)+' <span class="mut small">/ '+esc(d.divisor||x.divisor||25)+'</span>':'<span class="mut small">the amount of '+esc(d.item_code)+' in the salary package</span>')+'</td><td>'+esc(dfmt(d.effective_from))+'</td><td>'+chipFor(d.active?'Active':'Inactive')+'</td><td class="r">'+(ed?B('Edit','apned',{sm:1,id:i}):'')+'</td></tr>'),
    'No penalty setting yet.')+
   '<p class="mut small" style="margin:8px 14px 12px">Deduction = the number of attendance codes in the daily cut-off period × the rate per day of the row, set as in Attendance Payment (the amount of the item per day, base item / its divisor, or a fixed amount). A code of an approved ESS request counts by the date of its last approval; other days by their own date. It comes into the payroll of the month only after Daily Wages Calculation. The newest row of a code and item from its effective date is used.</p></section>'};
 const open=d=>{const x=xp(APN).res;openModal({k:'apn',id:d?d.id:null,version:d?d.version:null,attendance_code:d?d.attendance_code:'',codes:new Set(),divisor:d&&d.divisor!=null?String(d.divisor):String(x.divisor||25),item_code:d?d.item_code:'',basis:d?d.basis:(x.bases||[])[1],
  base_item_code:d?(d.base_item_code||''):'',amount:d&&d.amount!=null?String(+d.amount):'',effective_from:d?d.effective_from:'',active:d?d.active:true,err:''})};
 ACT.apnadd=()=>open(null);
 ACT.apned=i=>{const d=(xp(APN).res.rows||[])[+i];if(d)open(d)};
 const sel=(k,list,cur,lab)=>'<select data-chg="apnv" data-k="'+k+'"><option value="">Select…</option>'+list.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(cur)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
 const modal=M=>{const x=xp(APN).res,fixed=M.basis===(x.bases||[])[2],own=M.basis===(x.bases||[])[0];
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(600px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+(M.id?'Edit Penalty':'Add Penalty')+'</h2>'+
   '<p class="mut small" style="margin:4px 0 12px">The days of an approved unpaid permission of ESS are deducted on the salary item.</p>'+
   (M.id?'<label class="lbl"><span>Attendance Code<span class="req">*</span></span>'+sel('attendance_code',(x.codes||[]).map(c=>[c.code,c.code+' - '+c.name]),M.attendance_code)+'</label>'
    :'<div class="lbl"><span>Attendance Codes<span class="req">*</span> <span class="mut small">(one row each, same salary item and rule)</span></span><div style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px 10px">'+
     '<label class="row" style="gap:8px;padding:2px 0;font-weight:600"><input type="checkbox" data-chg="apnall"'+((x.codes||[]).length&&M.codes.size===(x.codes||[]).length?' checked':'')+'> Select all</label>'+
     ((x.codes||[]).map(c=>'<label class="row" style="gap:8px;padding:2px 0"><input type="checkbox" data-chg="apncode" value="'+esc(c.code)+'"'+(M.codes.has(c.code)?' checked':'')+'> '+esc(c.code)+' <span class="mut small">'+esc(c.name)+'</span></label>').join('')||'<span class="mut small">No attendance code in ESS yet.</span>')+'</div></div>')+
   '<label class="lbl"><span>Salary Item<span class="req">*</span></span>'+sel('item_code',(x.items||[]).map(i=>[i.code,i.code+' - '+i.name]),M.item_code)+'</label>'+
   '<label class="lbl"><span>Rate per Day<span class="req">*</span></span>'+sel('basis',(x.bases||[]).map(b=>[b,b]),M.basis)+'</label>'+
   (own?'<p class="mut small" style="margin:-4px 0 8px">Rate per day = the amount of '+esc(M.item_code||'the salary item')+' in the salary package of the employee.</p>':fixed?'<label class="lbl"><span>Amount per Day<span class="req">*</span></span><input type="number" min="1" step="1" value="'+esc(M.amount)+'" data-chg="apnv" data-k="amount"></label>'
    :'<label class="lbl"><span>Base Item<span class="req">*</span></span>'+sel('base_item_code',(x.base_items||[]).map(i=>[i.code,i.code+' - '+i.name]),M.base_item_code)+'</label>'+
     '<label class="lbl"><span>Divided by (e.g. 25 days)<span class="req">*</span></span><input type="number" min="0.01" max="999.99" step="0.01" value="'+esc(M.divisor)+'" data-chg="apnv" data-k="divisor"></label>'+
     '<p class="mut small" style="margin:-4px 0 8px">Rate per day = '+esc(M.base_item_code||'base item')+' / '+esc(M.divisor||'?')+'</p>')+
   '<label class="lbl"><span>Effective Date<span class="req">*</span></span><input type="date" value="'+esc(M.effective_from)+'" data-chg="apnv" data-k="effective_from"></label>'+
   '<label class="row" style="gap:8px;margin:8px 0"><input type="checkbox" data-chg="apnv" data-k="active"'+(M.active?' checked':'')+'> Active</label>'+
   (M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','mclose',{})+B('Save','apnok',{p:1})+'</div></div></div>'};
 CHG.apnv=el=>{const M=S.modal;M[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;if(['basis','base_item_code','divisor','item_code'].includes(el.dataset.k))render()};
 CHG.apncode=el=>{const M=S.modal;el.checked?M.codes.add(el.value):M.codes.delete(el.value);render()};
 CHG.apnall=el=>{const M=S.modal;M.codes=new Set(el.checked?(xp(APN).res.codes||[]).map(c=>c.code):[]);render()};
 ACT.apnok=()=>{const M=S.modal,x=xp(APN).res,fixed=M.basis===(x.bases||[])[2],base=M.basis===(x.bases||[])[1];
  if((M.id?!M.attendance_code:!M.codes.size)||!M.item_code||!M.basis||!M.effective_from||(fixed&&!M.amount)||(base&&(!M.base_item_code||!(+M.divisor>0)))){M.err='Fill in every field with *.';render();return}
  const body={item_code:M.item_code,basis:M.basis,base_item_code:base?M.base_item_code:null,divisor:base?+M.divisor:null,amount:fixed?+M.amount:null,effective_from:M.effective_from,active:!!M.active};
  if(M.id){body.id=M.id;body.version=M.version;body.attendance_code=M.attendance_code}else body.attendance_codes=[...M.codes];
  srvWork('Saving…',async()=>{try{await sapi('POST','time/penalty-setup',body);const n=M.id?1:M.codes.size;S.modal=null;toast(n>1?n+' penalty rows saved':'Penalty saved');reload()}catch(e){M.err=err(e);render()}})};
 const _m190=modalHtml;modalHtml=function(){const M=S.modal;return M&&M.k==='apn'?modal(M):_m190()}}

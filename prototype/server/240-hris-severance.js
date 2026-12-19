/* ===== Severance per item (findings A4-31..A4-33, the user 17-12-2026; as Pro-Int) =====
 * Severance Item (A4-32): code, name, type Income / Deduction / Fixed Income / Fixed Deduction. A Fixed item takes its amount from
 *   another module: Annual Leave (+) the leave left, PPh-21 Severance Allowance the tax allowance (Gross Up or Mix PPh template, O-43),
 *   Annual Leave (-) the leave debt, PPh-21 Severance the severance tax, Loan the outstanding loan (employee part).
 *   Editable Value only for Income / Deduction; THP = adds to / reduces the take-home pay.
 * Severance Template (A4-33): per salary template the items with a Formula (Formula Builder: salary items of the template and the
 *   other severance items of the template), Service Period (a table of Severance Setup) and Factor (Severance or UPMK Factor of the
 *   termination reason).
 * Severance Pay Editor (A4-31): per termination the amount of each item, the totals and the take-home pay; editable items can be
 *   changed until Severance Pay Process processed the termination. The process uses these totals.
 * The server keeps every rule (Payroll/Severance.php, SeveranceController). */
{
const SI='/severance_item',ST='/severance_template',SE='/severance_editor',SP='/severance';
const SI_TYPES=['Income','Deduction','Fixed Income','Fixed Deduction'];
const SI_FIXED={'Fixed Income':['Annual Leave (+)','PPh-21 Severance Allowance'],'Fixed Deduction':['Annual Leave (-)','PPh-21 Severance','Loan']};
const SI_TAX=['PPh-21 Severance','PPh-21 Severance Allowance'];
const ST_PERIODS=['None','Severance Pay (UP)','Long Service Pay (UPMK)'];
const YN240=['editable','thp','pakai_faktor','kena_pajak'];

/* ---------- the two masters, under Termination › Setup; the editor under Termination › Activities ---------- */
MS(SI,'Severance Item','The items of the severance calculation. A Fixed item takes its amount from another module: Annual Leave (+) / (-) from the leave balance, PPh-21 Severance (Allowance) from the severance tax, Loan from Loan Administration.','Add Severance Item','Search severance item...',
 'Type#tipe|Fixed Item Name#fixed_item|Editable Value#editable|THP#thp',
 'Type*#tipe:sel='+SI_TYPES.join(',')+'|Fixed Item Name#fixed_item:sel='+SI_FIXED['Fixed Income'].concat(SI_FIXED['Fixed Deduction']).join(',')+'|Editable Value#editable:sel=Yes,No|THP#thp:sel=Yes,No',[]);
L(ST,{ti:'Severance Template',su:'Per salary template the severance items with their formula, service period and factor. Severance Pay Editor calculates each employee with the template of his salary template.',
 add:'Add Template Item',q:'Search salary template or item...',st:1,
 c:'Salary Template#kode_template|Severance Item#kode_item|Formula#formula|Service Period#service_period|Factor#pakai_faktor|Factor Type#faktor|Taxed (PPh 21)#kena_pajak|Created|Updated',
 f:'Salary Template*:ref=/template_gaji>kode_template|Severance Item*:ref='+SI+'>kode_item|Formula#formula|Service Period*#service_period:sel='+ST_PERIODS.join(',')+'|Factor#pakai_faktor:sel=Yes,No|Factor Type#faktor:sel=Severance Factor,UPMK Factor|Taxed as Severance (PPh 21)#kena_pajak:sel=Yes,No'});
L(SE,{t:'xml',ti:'Severance Pay Editor',c:'',f:''});LIVE.add(SE);
navAdd30('trm-s',N('Severance Item',SI));navAdd30('trm-s',N('Severance Template',ST));navAdd30('trm-a',N('Severance Pay Editor',SE));
XNEW.push(SI,ST,SE);

const siOf=c=>(DB[SI]||[]).find(x=>String(x.kode)===String(c))||null;
const isFixed=t=>!!SI_FIXED[t];
/* O-40 (the user, 19-12-2026): Taxed as Severance per row, only for an income item that is not a PPh 21 item (as the server) */
const noTax240=it=>!it||!['Income','Fixed Income'].includes(it.tipe)||SI_TAX.includes(it.fixed_item);
const cur240=()=>typeof drawerCur==='function'?drawerCur():{};
const up240=v=>String(v==null?'':v).trim().toUpperCase();
/* the salary items of a salary template (Salary Template Designer) */
const tplItems240=t=>{const r=refFind('/template_gaji',t)||{};return String(r.tpl_items||'').split(',').map(s=>up240(s)).filter(Boolean)};
/* the severance items already in a template, without one item */
const tplRows240=(t,not)=>(DB[ST]||[]).filter(x=>x.kode_template===t&&x.kode_item!==not&&x.aktif!=='Inactive'&&x.status!=='Inactive');

/* ---------- a formula: numbers, codes, + - * / and brackets (as Severance::parse) ---------- */
function sevParse(text){const T=String(text||'').match(/\d+(?:[.,]\d+)?|[A-Za-z][A-Za-z0-9_]*|[-+*\/()]|\S/g)||[];let i=0;const codes=[];
 if(!T.length)throw new Error('The formula is empty.');
 const atom=()=>{const x=T[i++];if(x==null)throw new Error('The formula ends too early.');if(x==='('){sum();if(T[i++]!==')')throw new Error('A bracket "(" is not closed.');return}
  if(x==='-'){atom();return}if(/^\d/.test(x))return;if(/^[A-Za-z]/.test(x)){codes.push(up240(x));return}throw new Error('"'+x+'" cannot be used in a formula: use numbers, item codes, + - * / and brackets.')};
 const prod=()=>{atom();while(T[i]==='*'||T[i]==='/'){i++;atom()}};
 const sum=()=>{prod();while(T[i]==='+'||T[i]==='-'){i++;prod()}};
 sum();if(i<T.length)throw new Error('"'+T[i]+'" is in the wrong place in the formula.');return [...new Set(codes)]}
/* the problem of a formula of a template row, or '' */
function sevFormulaErr(tpl,item,f){if(!String(f||'').trim())return '';let codes;try{codes=sevParse(f)}catch(e){return e.message}
 const sal=tplItems240(tpl).concat(['I01','GP','KG003']),rows=tplRows240(tpl,item);
 for(const c of codes){if(c===up240(item))return 'The formula of '+item+' cannot use '+item+' itself.';if(sal.includes(c))continue;
  const r=rows.find(x=>up240(x.kode_item)===c);if(r){if(SI_TAX.includes((siOf(r.kode_item)||{}).fixed_item))return c+' is the PPh 21 severance tax: a formula cannot use it.';continue}
  return '"'+c+'" is not a salary item of salary template '+tpl+' nor a severance item of this template. Add that item to the template first.'}
 return ''}

/* ---------- the form: Fixed Item Name follows the type; Yes/No fields are checkboxes; Formula has the Formula Builder ---------- */
{const _o=optsFor;optsFor=function(f,cur){const o=_o.apply(this,arguments);
 if(S.drawer&&S.drawer.r===SI&&f.k==='fixed_item'){const t=cur240().tipe;return isFixed(t)?o.filter(x=>SI_FIXED[t].includes(x[0])):[]}
 if(S.drawer&&S.drawer.r===ST&&f.k==='kode_item'){return o.map(x=>{const s=siOf(x[0]);return s?[x[0],x[0]+' · '+(s.nama||'')+' ('+(s.tipe||'')+(s.fixed_item?': '+s.fixed_item:'')+')']:x})}
 return o}}
const _inp240=inp;inp=function(f,v,err){const D=S.drawer;if(!D||(D.r!==SI&&D.r!==ST)||!f)return _inp240.apply(this,arguments);
 const c=cur240(),id='f_'+f.k,e=err?'<span class="err" id="'+id+'_e">'+err+'</span>':'';
 if(YN240.includes(f.k)){const it=siOf(c.kode_item)||{},off=(f.k==='editable'&&isFixed(c.tipe))||(f.k==='pakai_faktor'&&isFixed(it.tipe))||(f.k==='kena_pajak'&&!!c.kode_item&&noTax240(it)),on=off?false:(v===''||v==null?f.k==='kena_pajak'||f.k==='thp':v==='Yes');
  const tip={editable:'Only for an Income or Deduction item: the user may change the amount in Severance Pay Editor.',thp:'Adds to (income) or reduces (deduction) the take-home pay.',pakai_faktor:'Multiply by a factor of the termination reason (Severance Setup).',kena_pajak:'Part of the income taxed as severance (PPh 21 Severance).'}[f.k];
  return '<div class="lbl"><span>'+esc(en(f.l))+'</span><input type="hidden" id="'+id+'" name="'+f.k+'" value="'+(on?'Yes':'No')+'"><label class="row small" style="gap:8px;padding:6px 0"><input type="checkbox" class="yn240" data-k="'+f.k+'"'+(on?' checked':'')+(off?' disabled':'')+' aria-label="'+esc(en(f.l))+'"><span class="mut">'+esc(off?(f.k==='editable'?'A Fixed item takes its value from another module.':f.k==='kena_pajak'?(it.fixed_item==='PPh-21 Severance Allowance'?'The gross-up adds the tax allowance to the taxed income itself.':'Only an income item is taxed as severance.'):'A Fixed item has no factor.'):tip)+'</span></label>'+e+'</div>'}
 if(D.r===SI&&f.k==='fixed_item'&&!isFixed(c.tipe))return '<div class="lbl"><span>'+esc(en(f.l))+'</span><input type="hidden" id="'+id+'" name="fixed_item" value=""><select disabled aria-label="Fixed Item Name"><option>Only for a Fixed Income or Fixed Deduction item</option></select>'+e+'</div>';
 if(D.r===ST&&f.k==='faktor'&&c.pakai_faktor!=='Yes')return '<div class="lbl"><span>'+esc(en(f.l))+'</span><input type="hidden" id="'+id+'" name="faktor" value=""><select disabled aria-label="Factor Type"><option>Tick Factor first</option></select>'+e+'</div>';
 if(D.r===ST&&f.k==='formula'){const it=siOf(c.kode_item)||{},no=SI_TAX.concat(['Loan']).includes(it.fixed_item);
  return '<div class="lbl full"><span>Formula</span><div class="row" style="gap:8px"><input id="'+id+'" name="formula" type="text" value="'+esc(v||'')+'" style="flex:1"'+(no?' disabled placeholder="'+esc(it.fixed_item+' takes its value from another module')+'"':' placeholder="e.g. I01 or (T11+T12)*0.15"')+(err?' aria-invalid="true" aria-describedby="'+id+'_e"':'')+'>'+
   (no?'':B('Formula Builder','sevfb',{sm:1,i:'edit',dis:!c.kode_template||!c.kode_item}))+'</div><span class="mut small">'+(isFixed(it.tipe)&&!no?'Annual Leave: the monthly wage for the daily rate (empty = basic salary); the amount = days × wage / the daily wage divisor of Severance Setup.':'Salary items of the template and other severance items of this template.')+'</span>'+e+'</div>'}
 return _inp240.apply(this,arguments)};
document.addEventListener('change',e=>{const t=e.target,D=S.drawer;if(!t||!D||(D.r!==SI&&D.r!==ST))return;
 if(t.classList&&t.classList.contains('yn240')){const h=document.getElementById('f_'+t.dataset.k);if(h)h.value=t.checked?'Yes':'No';if(t.dataset.k!=='pakai_faktor')return}
 else if(!['f_tipe','f_kode_item','f_kode_template'].includes(t.id))return;
 if(document.getElementById('frm')){D.vals=Object.assign({},D.vals,readForm());render()}});
/* the same rules as the server */
const _validate240=validate;validate=function(route,vals,id){const E=_validate240.apply(this,arguments)||{};if(!vals)return E;
 if(route===SI){const k=up240(vals.kode);if(vals.kode!=null&&vals.kode!==''){if(!/^[A-Z][A-Z0-9_]{0,29}$/.test(String(vals.kode)))E.kode='The code starts with a capital letter and has only capital letters, digits and _ (at most 30), so a formula can use it.';
   else if((DB['/komponen_gaji']||[]).some(x=>up240(x.kode)===k))E.kode='This code is a Salary Item code. A formula could not tell them apart: use another code.'}
  if(isFixed(vals.tipe)){vals.editable='No';if(!SI_FIXED[vals.tipe].includes(vals.fixed_item))E.fixed_item='Choose the Fixed Item Name of a '+vals.tipe+' item.';
   else{const dup=(DB[SI]||[]).find(x=>x.fixed_item===vals.fixed_item&&String(x.id)!==String(id)&&x.aktif!=='Inactive'&&x.status!=='Inactive');if(dup)E.fixed_item=vals.fixed_item+' is already the item '+dup.kode+'. Make that item inactive first.'}}
  else vals.fixed_item=''}
 if(route===ST){const it=siOf(vals.kode_item)||{},fx=isFixed(it.tipe);
  if(fx){vals.service_period=vals.service_period||'None';vals.pakai_faktor='No';vals.faktor='';if(vals.service_period!=='None')E.service_period='A Fixed item has no service period: choose None.';if(SI_TAX.concat(['Loan']).includes(it.fixed_item))vals.formula=''}
  else if(it.kode&&!String(vals.formula||'').trim()&&it.editable!=='Yes')E.formula='Fill the formula, for example I01 or (T11+T12)*0.15. Only an editable item may be without a formula.';
  if(it.kode&&noTax240(it))vals.kena_pajak='No';
  if(vals.pakai_faktor==='Yes'&&!vals.faktor)E.faktor='Choose the factor: Severance Factor or UPMK Factor.';
  if(vals.pakai_faktor!=='Yes')vals.faktor='';
  const fe=!E.formula&&vals.kode_template&&vals.kode_item?sevFormulaErr(vals.kode_template,vals.kode_item,vals.formula):'';if(fe)E.formula=fe}
 return E};

/* ---------- Formula Builder (as Pro-Int): keys, the salary items of the template and the severance items of the template ---------- */
ACT.sevfb=()=>{const D=S.drawer;if(!D)return;if(document.getElementById('frm'))D.vals=Object.assign({},D.vals,readForm());const c=D.vals||{},tpl=c.kode_template,item=c.kode_item;
 if(!tpl||!item){toast('Choose the salary template and the severance item first.','err');return}
 const was=D.id?((rowOf(ST,D.id)||{}).formula||''):'',sal=tplItems240(tpl).filter(k=>{const r=refFind('/komponen_gaji',k);return !r||r.iod!=='Deduction'}),rows=tplRows240(tpl,item).filter(r=>!SI_TAX.includes((siOf(r.kode_item)||{}).fixed_item));
 const pick=(code,cells)=>'<tr><td><button class="btn sm" type="button" data-act="sevfbk" data-id="'+esc(code)+'">'+esc(code)+'</button></td>'+cells.map(x=>'<td>'+esc(x||'')+'</td>').join('')+'</tr>';
 const b='<div class="fg" style="grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:10px"><div><span class="mut small">Formula for</span><br><b>Severance '+esc(item)+'</b> '+esc((siOf(item)||{}).nama||'')+'</div><div><span class="mut small">Salary Template</span><br><b>'+esc(tpl)+'</b></div>'+
  '<div><span class="mut small">Current Formula</span><br><code>'+esc(was||'—')+'</code></div></div>'+
  '<label class="lbl full"><span>New Formula</span><input id="sevfbx" type="text" value="'+esc(c.formula||'')+'" aria-describedby="sevfbe"></label><span class="err" id="sevfbe" role="alert"></span>'+
  '<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0">'+['1','2','3','4','5','6','7','8','9','0','*','/','+','-','(','.',')'].map(k=>'<button class="btn sm" type="button" data-act="sevfbk" data-id="'+esc(k)+'" style="min-width:34px">'+esc(k)+'</button>').join('')+B('Clear Formula','sevfbclr',{sm:1,d:1})+'</div>'+
  '<b>Salary Item List</b><div class="tw" style="max-height:200px;overflow:auto;margin:6px 0 12px"><table><thead><tr><th>Sal. Item Code</th><th>Sal. Item Name</th><th>Method</th></tr></thead><tbody>'+
  (sal.map(k=>{const r=refFind('/komponen_gaji',k)||{};return pick(k,[r.nama,r.metode])}).join('')||'<tr><td colspan="3" class="empty">Salary template '+esc(tpl)+' has no income item.</td></tr>')+'</tbody></table></div>'+
  '<b>Severance Item List</b><div class="tw" style="max-height:200px;overflow:auto;margin:6px 0 12px"><table><thead><tr><th>Sev. Item Code</th><th>Sev. Item Name</th><th>Type</th></tr></thead><tbody>'+
  (rows.map(r=>{const s=siOf(r.kode_item)||{};return pick(r.kode_item,[s.nama,s.tipe+(s.fixed_item?': '+s.fixed_item:'')])}).join('')||'<tr><td colspan="3" class="empty">No other severance item in this template yet.</td></tr>')+'</tbody></table></div>'+
  '<div class="row" style="justify-content:flex-end;gap:8px">'+B('Confirm','sevfbok',{p:1,i:'check'})+'</div>';
 openModal({k:'info',w:760,t:'Formula Builder',b})};
ACT.sevfbk=k=>{const el=document.getElementById('sevfbx');if(!el)return;el.value+=k;el.focus()};
ACT.sevfbclr=()=>{const el=document.getElementById('sevfbx');if(el){el.value='';el.focus()}};
ACT.sevfbok=()=>{const D=S.drawer,el=document.getElementById('sevfbx');if(!D||!el)return;const v=el.value.trim(),c=D.vals||{},er=sevFormulaErr(c.kode_template,c.kode_item,v);
 if(er){const x=document.getElementById('sevfbe');if(x)x.textContent=er;return}D.vals=Object.assign({},c,{formula:v});S.modal=null;render()};

/* ---------- Severance Pay Editor ---------- */
const canEd240=()=>xBtn(SE,'Edit')||xBtn(SP,'Edit');
async function sevEdLoad(P){P.list=await sapi('GET','severance/editor');if(P.cur&&!P.list.some(x=>String(x.id)===String(P.cur)))P.cur=null;if(!P.cur&&P.list[0])P.cur=P.list[0].id;P.det=P.cur?await sapi('GET','severance/editor/'+P.cur):null}
SRVX[SE]=r=>{const P=xp(r),title='Severance Pay Editor',sub='The severance of each employee per item of the Severance Template of his salary template: original and paid amount, totals and take-home pay.';
 if(!xLoad(r,sevEdLoad))return xWait(r,title,sub);
 const q=(P.q||'').toLowerCase(),L_=(P.list||[]).filter(x=>!q||(x.employee_no+' '+x.full_name+' '+(x.number||'')).toLowerCase().includes(q));
 const left='<section class="card" style="overflow:hidden;align-self:start"><div class="tbar"><b style="flex:1">Employees</b><span class="chip">'+L_.length+'</span></div><div style="padding:8px 12px"><input type="search" data-chg="sevedq" value="'+esc(P.q||'')+'" placeholder="Search employee…" aria-label="Search employee"></div>'+
  '<div style="max-height:560px;overflow:auto">'+(L_.map(x=>'<button type="button" class="btn" data-act="sevedpick" data-id="'+x.id+'" style="display:block;width:100%;text-align:left;border-radius:0;border-width:0 0 1px 0;'+(String(x.id)===String(P.cur)?'background:var(--acc-bg,#eef2ff)':'')+'"><b style="font-weight:600">'+esc(x.full_name)+'</b><br><span class="mut small">'+esc(x.employee_no)+' · '+esc(dfmt(x.effective_date))+' · '+(x.processed?'Processed':x.error?'Not set up':'THP '+rp(x.totals.thp))+'</span></button>').join('')||'<p class="empty" style="padding:16px">No approved termination with Calculate Severance.</p>')+'</div></section>';
 return ph(title,sub,B('Severance Template','nav',{sm:1,id:ST}))+'<div style="display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:16px">'+left+'<div>'+sevEdHtml(P)+'</div></div>'};
function sevEdHtml(P){const d=P.det;if(!d)return '<div class="card empty" style="padding:40px">Choose an employee.</div>';
 const ed=canEd240()&&!d.processed,f=(l,v)=>'<div><span class="mut small">'+esc(l)+'</span><br><b style="font-weight:600">'+esc(v||'—')+'</b></div>';
 const head='<section class="card" style="padding:14px 16px;margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><b>Employee</b>'+chipFor(d.processed?'Processed':'Not processed')+'</div>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">'+f('Employee',d.employee_no+' · '+d.full_name)+f('Application No.',d.number)+f('Severance Date',dfmt(d.effective_date))+f('Job Title',d.job_title)+f('Organization',d.organization)+
  f('Termination Reason',(d.reason_code||'')+(d.reason?' · '+d.reason:''))+f('Salary Template',d.template)+f('Service',fmtN(d.years)+' yr')+f('Annual Leave Balance',fmtN(d.leave_days)+' day(s)')+'</div></section>';
 const warn=(d.error?'<div class="banner" role="alert" style="margin-bottom:14px">'+ic('alert',18)+'<span>'+esc(d.error)+' Set the items in '+'<a href="#" data-act="nav" data-id="'+ST+'">Severance Template</a>.</span></div>':'')+
  (d.processed?'<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>Severance Pay Process has processed this termination. Cancel it there to change the amounts.</span></div>':'');
 const tbl=(side,lab)=>{const R=(d.rows||[]).filter(x=>x.side===side);let thp=0,non=0;R.forEach(x=>{if(x.thp)thp+=+x.paid;else non+=+x.paid});
  return '<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar"><b>'+lab+'</b></div>'+xTable([['Severance Item'],['Calculation'],['Curr.'],['Original Amount',1],['Paid Amount',1],['THP']],
   R.map(x=>'<tr><td><b style="font-weight:600">'+esc(x.code)+'</b> · '+esc(x.name)+'<br><span class="mut small">'+esc(x.type+(x.fixed_item?': '+x.fixed_item:''))+(x.taxed?' · Taxed as Severance':'')+'</span></td><td class="small">'+esc(x.formula||'')+(x.note?'<br><span class="mut">'+esc(x.note)+'</span>':'')+'</td><td>IDR</td><td class="r">'+xAmt(x.original)+'</td><td class="r">'+
    (x.editable&&ed?'<input type="number" min="0" step="1" data-sevv="'+esc(x.code)+'" value="'+esc(x.paid)+'" aria-label="Paid amount of '+esc(x.code)+'" style="width:150px;text-align:right">':xAmt(x.paid))+'</td><td><input type="checkbox" disabled'+(x.thp?' checked':'')+' aria-label="THP"></td></tr>'),'No '+side.toLowerCase()+' item.')+
   '<div class="row" style="justify-content:flex-end;gap:24px;padding:10px 16px;border-top:1px solid var(--line,#e5e7eb)"><span>Total '+lab+' · THP <b class="num">'+rp(thp)+'</b></span><span class="mut">Non THP <span class="num">'+rp(non)+'</span></span></div></section>'};
 const t=d.totals||{},anyEd=(d.rows||[]).some(x=>x.editable);
 return head+warn+tbl('Income','Income')+tbl('Deduction','Deduction')+
  '<section class="card" style="padding:14px 16px"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px"><div><span class="mut small">Take Home Pay (THP income − THP deduction)</span><br><b style="font-size:22px" class="num">'+rp(t.thp)+'</b>'+
  '<div class="mut small">Gross '+rp(t.income)+' · PPh 21 Severance '+rp(t.tax)+'</div></div><div class="row" style="gap:8px">'+(ed&&anyEd?B('Original amounts','sevedorig',{sm:1})+B('Save','sevedsave',{p:1,i:'check'}):'')+'</div></div></section>'}
CHG.sevedq=el=>{xp(SE).q=el.value};
ACT.sevedpick=id=>{const P=xp(SE);P.cur=id;P.st='';render()};
ACT.sevedorig=()=>{document.querySelectorAll('[data-sevv]').forEach(el=>{const x=((xp(SE).det||{}).rows||[]).find(r=>r.code===el.dataset.sevv);if(x)el.value=x.original})};
ACT.sevedsave=()=>{const P=xp(SE),d=P.det;if(!d)return;const values={};document.querySelectorAll('[data-sevv]').forEach(el=>{values[el.dataset.sevv]=String(el.value).trim()});
 xDo(SE,'Saving on the server…',()=>sapi('PUT','severance/editor/'+d.id,{version:d.version,values}),()=>'The severance of '+d.employee_no+' is saved. Severance Pay Process uses it.')};
ACT.sevedgo=id=>{const P=xp(SE);P.cur=id;P.st='';go(SE)};

/* ---------- Severance Pay Process: an employee with a Severance Template is calculated per item (the editor) ---------- */
if(typeof xSevLoad==='function'){const _l240=xSevLoad;xSevLoad=async function(){await _l240.apply(this,arguments);const M={};
  try{(await sapi('GET','severance/editor')).forEach(x=>{M[String(x.id)]=x})}catch(e){}DB.sevEd=M;srvKeep('sevEd')}}
const _calc240=sevCalc;sevCalc=function(r){const x=_calc240.apply(this,arguments),e=S.v===SP&&r&&(DB.sevEd||{})[String(r.id)];
 if(e&&!e.error&&e.items){const t=e.totals;Object.assign(x,{up:+t.up||0,upmk:+t.upmk||0,uph:+t.leave||0,gross:+t.income||0,tax:+t.tax||0,net:+t.thp||0,deduction:+t.deduction||0,tpl:e.template,byItem:1})}
 return x};
if(SRVX[SP]){const _sp240=SRVX[SP];SRVX[SP]=r=>{let h=_sp240(r);if(!/class="tabs"/.test(h))return h;
 h=h.replace(/(<button[^>]*data-act="sevundo"[^>]*data-id="([^"]+)"[^>]*>)/g,(m,b,id)=>B('Editor','sevedgo',{sm:1,id})+' '+b);
 return h.replace('<div class="tabs"','<div class="banner" style="margin-bottom:14px">'+ic('info',18)+'<span>An employee whose salary template has a <a href="#" data-act="nav" data-id="'+ST+'">Severance Template</a> is calculated per item: open <a href="#" data-act="nav" data-id="'+SE+'">Severance Pay Editor</a> to see and change the items before processing. Net Paid = the take-home pay of the editor.</span></div><div class="tabs"')}}
}

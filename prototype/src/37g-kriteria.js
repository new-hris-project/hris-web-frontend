/* ===== Salary by Criteria: several criteria and an amount per combination (user request 27 Nov 2026) =====
 * Criteria is a list of ticks (Job Level, Location, Employee Type, …); the order of the ticks is the order of the
 * values. "Amount per criteria" is a table on the same form: one row per combination of values (e.g. C1 + Jakarta
 * Office) with its amount; "Fill all combinations" adds every combination that is missing.
 * Stored as kriteria = "Job Level + Location" and amounts = JSON [{v:[codes in that order], upah, id}] — the same model
 * as the database (mst_kriteria_gaji.tabel_referensi / input_referensi, mst_kriteria_gaji_detail.nilai "c1;c2" + upah,
 * api-30-payroll.js). The payroll pays the amount of the employee's combination for a component that is in the
 * employee's salary template (or for every employee without a template); an individual recurring income of the same
 * component (Recurring Income) wins. Prorate follows the header's Prorate. */
const KRIT37=[['Job Level','kode_tingkat_jabatan','/tingkat_jabatan'],['Location','kode_lokasi_fisik','/lokasi'],['Employee Type','kode_tipe_karyawan','/tipe_karyawan'],
 ['Department','kode_department','/department'],['Company','kode_perusahaan','/perusahaan'],['Position','kode_posisi','/posisi'],['Location Group','kode_lokasi_grup','/lokasi_group'],
 ['Location Type','kode_tipe_lokasi','/tipe_lokasi'],['Business Unit','kode_unit_bisnis','/unit_bisnis']];
/* older entries name the criteria in Indonesian and separate them with commas ("Tingkat Jabatan, Lokasi Fisik") */
const KRIT37A={'tingkat jabatan':'Job Level','lokasi fisik':'Location','lokasi':'Location','tipe karyawan':'Employee Type','department':'Department','departemen':'Department',
 'perusahaan':'Company','posisi':'Position','jabatan':'Position','lokasi grup':'Location Group','grup lokasi':'Location Group','tipe lokasi':'Location Type','unit bisnis':'Business Unit'};
const kgLabels=s=>String(s||'').split(/[+,]/).map(x=>x.trim()).filter(Boolean).map(x=>KRIT37A[x.toLowerCase()]||x);
const kgDefs=s=>kgLabels(s).map(l=>KRIT37.find(k=>k[0]===l)).filter(Boolean);
const kgAmounts=s=>{try{const a=JSON.parse(s||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
/* Location by of the setting (the user, 05-12-2026): the location of a criteria is the work location, or the payroll location */
const kgEmpVal=(e,k,h)=>{const pay=!!h&&h.lokasi_dasar==='Payroll Location',loc=pay?e.kode_lokasi_payroll:e.kode_lokasi_fisik;if(k==='kode_tipe_lokasi')return (refFind('/lokasi',loc)||{}).kode_tipe_lokasi||'';
 if(k==='kode_unit_bisnis'){const g=(refFind('/perusahaan',e.kode_perusahaan)||{}).kode_grup_bisnis;return (refFind('/group_bisnis',g)||{}).kode_unit_bisnis||''}
 return k==='kode_lokasi_grup'?((refFind('/lokasi',loc)||{}).kode_lokasi_grup||''):k==='kode_lokasi_fisik'?(loc||''):(e[k]||'')};
(function(){const c=CFG['/kriteria_gaji'];if(!c)return;
 const f=(c.F||[]).find(x=>x.k==='kriteria');if(f){f.type='text';f.req=true;f.l='Criteria'}
 if(!(c.F||[]).some(x=>x.k==='amounts'))c.F=c.F.concat(pform('Amount per criteria#amounts'));
 if(!(c.C||[]).some(x=>x.k==='amount_txt')){const i=(c.C||[]).findIndex(x=>x.k==='kriteria');c.C.splice(i<0?c.C.length:i+1,0,{l:'Amounts',k:'amount_txt'});c._D=null}
 const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);const n=kgAmounts(r.amounts).length;r.amount_txt=n?n+' amount'+(n>1?'s':''):'Not set'}})();
/* rows saved before this change (or loaded later) get their "Amounts" text when the list is drawn */
const _vList37g=vList;vList=function(route){if(route==='/kriteria_gaji'){const c=CFG[route];(DB[route]||[]).forEach(r=>{if(r.amount_txt==null&&c.calc)c.calc(r)})}return _vList37g.apply(this,arguments)};

/* the drawer is drawn again after a change of the ticks or rows (values kept, like readForm) */
function kgRefresh(){const D=S.drawer;if(!D)return;D.vals=readForm();render()}
function kgSync(){const h=document.getElementById('f_amounts');if(!h)return;const rows=[...document.querySelectorAll('.kgrow')].map(tr=>({v:[...tr.querySelectorAll('select')].map(s=>s.value),upah:tr.querySelector('input').value===''?'':+tr.querySelector('input').value,id:tr.dataset.id||undefined}));h.value=JSON.stringify(rows)}
function kgTick(){kgSync();const h=document.getElementById('f_kriteria');h.value=[...document.querySelectorAll('.kgck input:checked')].map(x=>x.value).join(' + ');
 /* rows keep the values of the criteria that stay */
 const old=kgDefs(h.dataset.prev||''),now=kgDefs(h.value),A=kgAmounts(document.getElementById('f_amounts').value);
 document.getElementById('f_amounts').value=JSON.stringify(A.map(r=>({v:now.map(d=>{const i=old.indexOf(d);return i<0?'':(r.v||[])[i]||''}),upah:r.upah,id:undefined})));kgRefresh()}
function kgAdd(){const A=kgAmounts(document.getElementById('f_amounts').value),n=kgDefs(document.getElementById('f_kriteria').value).length;A.push({v:Array(n).fill(''),upah:''});document.getElementById('f_amounts').value=JSON.stringify(A);kgRefresh()}
function kgDel(i){const A=kgAmounts(document.getElementById('f_amounts').value);A.splice(i,1);document.getElementById('f_amounts').value=JSON.stringify(A);kgRefresh()}
function kgFill(){const D_=kgDefs(document.getElementById('f_kriteria').value),A=kgAmounts(document.getElementById('f_amounts').value),have=new Set(A.map(r=>(r.v||[]).join(';')));
 let combos=[[]];D_.forEach(d=>{const V=refRows(d[2]).map(x=>String(x[rk(d[2])]));combos=combos.flatMap(c=>V.map(v=>c.concat(v)))});
 combos.forEach(c=>{if(!have.has(c.join(';')))A.push({v:c,upah:''})});document.getElementById('f_amounts').value=JSON.stringify(A);kgRefresh()}
const _inp37g=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!=='/kriteria_gaji'||(f.k!=='kriteria'&&f.k!=='amounts'))return _inp37g.apply(this,arguments);
 if(f.k==='kriteria'){const on=kgLabels(v);
  return '<div class="lbl" style="grid-column:1/-1"><span>Criteria <span class="req" aria-hidden="true">*</span> <span class="mut small" style="font-weight:500">— tick one or more; the amount is set per combination below</span></span>'+
   '<input type="hidden" id="f_kriteria" name="kriteria" value="'+esc(v||'')+'" data-prev="'+esc(v||'')+'"><div class="cks kgck">'+KRIT37.map(k=>'<label><input type="checkbox" value="'+esc(k[0])+'"'+(on.includes(k[0])?' checked':'')+' onchange="kgTick()"> '+esc(k[0])+'</label>').join('')+'</div>'+(err?'<span class="err">'+err+'</span>':'')+'</div>'}
 const Dk=kgDefs((D.vals&&D.vals.kriteria!=null)?D.vals.kriteria:((rowOf(D.r,D.id)||{}).kriteria||'')),A=kgAmounts(v);
 let combos=1;Dk.forEach(d=>{combos*=refRows(d[2]).length});
 const opt=(d,cur)=>{const R=refRows(d[2]);const list=R.some(x=>String(x[rk(d[2])])===String(cur))||!cur?R:[{[rk(d[2])]:cur,nama:'(not found)'}].concat(R);
  return '<select aria-label="'+esc(d[0])+'" onchange="kgSync()"><option value="">Select '+esc(d[0])+'</option>'+list.map(x=>{const k=String(x[rk(d[2])]);return '<option value="'+esc(k)+'"'+(k===String(cur)?' selected':'')+'>'+esc(k+' - '+(x.nama||''))+'</option>'}).join('')+'</select>'};
 const body=!Dk.length?'<p class="mut small" style="margin:4px 0 0">Tick at least one criterion above, then set the amount per value.</p>':
  '<div class="tw" style="max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:10px"><table><thead><tr>'+Dk.map(d=>'<th>'+esc(d[0])+'</th>').join('')+'<th class="r" style="width:180px">Amount (Rp)</th><th style="width:1%"></th></tr></thead><tbody>'+
  (A.map((r,i)=>'<tr class="kgrow"'+(r.id?' data-id="'+esc(r.id)+'"':'')+'>'+Dk.map((d,j)=>'<td>'+opt(d,(r.v||[])[j]||'')+'</td>').join('')+'<td><input data-money type="number" min="0" step="1" inputmode="numeric" value="'+esc(r.upah===''||r.upah==null?'':r.upah)+'" aria-label="Amount" onchange="kgSync()" style="text-align:right"></td>'+
   '<td><button type="button" class="icb del" aria-label="Remove row" onclick="kgSync();kgDel('+i+')">'+ic('trash',16)+'</button></td></tr>').join('')||'<tr><td colspan="'+(Dk.length+2)+'" class="empty">No amount yet. Add a row or fill all combinations.</td></tr>')+
  '</tbody></table></div><div class="row" style="gap:8px;margin-top:8px">'+B('Add row','__',{sm:1,i:'plus'}).replace('data-act="__"','onclick="kgSync();kgAdd()"')+
  (combos<=500?B('Fill all combinations ('+combos+')','__',{sm:1,i:'list'}).replace('data-act="__"','onclick="kgSync();kgFill()"'):'<span class="mut small">'+combos+' combinations: add the rows you need.</span>')+
  '<span class="mut small" style="margin-left:auto">'+A.length+' row(s)</span></div>';
 return '<div class="lbl" style="grid-column:1/-1"><span>Amount per criteria</span><input type="hidden" id="f_amounts" name="amounts" value="'+esc(v||'[]')+'">'+body+(err?'<span class="err">'+err+'</span>':'')+'</div>'};
const _validate37g=validate;validate=function(route,vals,id){const E=_validate37g.apply(this,arguments);if(route!=='/kriteria_gaji')return E;
 const Dk=kgDefs(vals.kriteria);if(!Dk.length)E.kriteria='Tick at least one criterion';
 const A=kgAmounts(vals.amounts),seen=new Set();let bad='';
 A.forEach((r,i)=>{const v=(r.v||[]);if(bad)return;if(v.length!==Dk.length||v.some(x=>!x))bad='Row '+(i+1)+': choose a value for every criterion';
  else if(r.upah===''||r.upah==null||!Number.isInteger(+r.upah)||+r.upah<0)bad='Row '+(i+1)+': the amount must be a whole number (0 or more)';
  else if(seen.has(v.join(';')))bad='Row '+(i+1)+': this combination is already in the table';seen.add(v.join(';'))});
 if(bad)E.amounts=bad;return E};

/* payroll: the amount of the employee's combination */
const _payHook37g=payHook30;payHook30=function(e,p,comp){_payHook37g.apply(this,arguments);
 const t=typeof tplOfEmp==='function'?tplOfEmp(e):null,items=t?tplItems(t):[],have=new Set(comp.map(c=>c[2]).filter(Boolean));
 (DB['/kriteria_gaji']||[]).filter(h=>h.aktif!=='Inactive'&&h.start_date&&h.start_date<=perEnd(p)&&(!h.end_date||h.end_date>=perStart(p))).forEach(h=>{
  if(have.has(h.kode)||(items.length&&!items.includes(h.kode)))return;
  const Dk=kgDefs(h.kriteria);if(!Dk.length)return;const key=Dk.map(d=>String(kgEmpVal(e,d[1]))).join(';');
  const row=kgAmounts(h.amounts).find(r=>(r.v||[]).join(';')===key);if(!row||!+row.upah)return;
  /* Prorate Yes: the share of the month that is paid (like the basic salary); No: the full amount, but only in a month
   * the employee is paid at all (a join after the cut-off moves the first pay to the next month, 30-payrule prPlan) */
  let amt=+row.upah;if(typeof prPlan==='function'){const pl=prPlan(e.tanggal_bergabung,e.tanggal_resign,p,prPol()),f=pl.now+pl.carry;amt=h.prorate==='No'?(f>0?amt:0):Math.round(amt*f)}
  if(amt){comp.push([h.komponen_gaji||nmOf('/komponen_gaji',h.kode)||h.kode,amt,h.kode]);have.add(h.kode)}})};

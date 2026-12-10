/* ===== Loan Sparepart (the user, 10-12-2026) =====
   A loan type is linked to a salary item (Loan Type › Sparepart, e.g. Loan MOP › Biaya Sparepart); the amount comes from
   Salary by Criteria (location and level). Set up per loan type, nothing is fixed:
   - Sparepart waits for SPH = Yes: nothing is paid until the SPH is returned (Loan Application › SPH Returned Date, or here);
   - Back Pay after SPH = Yes: the months that were due before are paid at once in the first open payroll month.
   This menu records, for a posted loan: SPH Returned (the spare part starts) or Extend (it goes on after the loan ends).
   The server makes the Salary by Schedule rows; Unpost removes them. */
{
const XLSP='/loan_sparepart';
addF('/tipe_pinjaman','Sparepart waits for SPH#sparepart_sph:sel=No,Yes|Back Pay after SPH#sparepart_back_pay:sel=Yes,No');
addF('/employee_loan','SPH Returned#sph_returned:sel=No,Yes|SPH Returned Date#sph_date:date');
L(XLSP,{ti:'Loan Sparepart',su:'SPH Returned or Extend of the spare part of a posted loan. The spare part item and its rules are set in Loan Type › Sparepart.',
 add:'New',q:'Search employee...',tabs:'Open|History',acts:'Approve|Cancel|Delete|Unposting',
 c:'Nik|Nama|Action#action|Date#tanggal|New End Date#extend_to|Note#keterangan|Status|Created',
 f:'Employee*:emp>nik,nama|Loan*#loan_id:sel=|Action*#action:sel=SPH Returned,Extend|Date*#tanggal:date|New End Date (Extend)#extend_to:date|Note#keterangan:area'});
navAdd30('loan',N('Loan Sparepart',XLSP));
{const g=(IDX['g:loan']||[]).slice(-1)[0],n=IDX_R[XLSP];if(g&&n){g.k=g.k.filter(x=>x!==n);const i=g.k.findIndex(x=>x.r==='/employee_loan');g.k.splice(i<0?g.k.length:i+1,0,n)}}
if(typeof XNEW!=='undefined')XNEW.push(XLSP);
/* the loans of the chosen employee come from the server (posted loans whose type has a spare part) */
const LSPH={};window.LSPH107=LSPH;
const _inp=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==XLSP||S.modal||f.k!=='loan_id')return _inp.apply(this,arguments);
 const nik=drawerCur().nik||'';let rows=null,msg='Select an employee first';
 if(nik){const h=LSPH[nik];if(h===undefined){LSPH[nik]=null;sapi('GET','transactions/hint?type='+encodeURIComponent(XLSP)+'&employee_no='+encodeURIComponent(nik))
   .then(x=>{LSPH[nik]=x.loans||[]}).catch(()=>{LSPH[nik]=[]}).then(()=>{if(S.drawer&&S.drawer.r===XLSP)render()})}
  rows=h;msg=h===null?'Reading…':h&&!h.length?'No posted loan with a spare part':'Select a loan'}
 const id='f_loan_id',o=(rows||[]).map(l=>'<option value="'+esc(l.id)+'"'+(String(l.id)===String(v)?' selected':'')+'>'+esc(l.ref+' · '+nmOf('/tipe_pinjaman',l.loan_type)+' · '+l.from+' to '+l.to+(l.waits_sph==='Yes'?' · SPH '+(l.sph_returned==='Yes'?'returned':'not returned'):''))+'</option>').join('');
 return '<label class="lbl" for="'+id+'"><span>Loan <span class="req" aria-hidden="true">*</span></span><select id="'+id+'" name="loan_id" aria-required="true"'+(err?' aria-invalid="true" aria-describedby="'+id+'_e"':'')+'><option value="">'+esc(msg)+'</option>'+o+'</select>'+(err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</label>'};
}
/* the form only offers what fits (the user, 10-12-2026): Employee = employees with a posted loan whose type has a spare part
   (from the server, within the data access); Loan = that employee's loans, chosen at once when there is only one;
   Action = SPH Returned while the loan waits for its SPH, Extend once the spare part runs */
{const XLSP='/loan_sparepart',LSPE={set:null,wait:0};
 const loadE=()=>{if(LSPE.set||LSPE.wait||!SRV.ready)return;LSPE.wait=1;sapi('GET','loans/sparepart-employees').then(a=>{LSPE.set=new Set((a||[]).map(String))}).catch(()=>{LSPE.set=new Set()}).then(()=>{LSPE.wait=0;if(S.drawer&&S.drawer.r===XLSP)render()})};
 const _el=epList;epList=function(){const L=_el.apply(this,arguments);if(!S.drawer||S.drawer.r!==XLSP||S.modal)return L;loadE();return LSPE.set?L.filter(e=>LSPE.set.has(String(e.nik))):[]};
 if(!DYN_K.includes('loan_id'))DYN_K.push('loan_id');
 const loanOf=()=>{const c=drawerCur(),rows=window.LSPH107[c.nik]||[];return rows.find(l=>String(l.id)===String(c.loan_id))||(rows.length===1?rows[0]:null)};
 const _i=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==XLSP||S.modal)return _i.apply(this,arguments);
  if(f.k==='loan_id'){const nik=drawerCur().nik||'',rows=window.LSPH107[nik];if(!v&&rows&&rows.length===1)v=rows[0].id;return _i.call(this,f,v,err)}
  if(f.k==='action'){const l=loanOf(),opts=!l?[]:(l.waits_sph==='Yes'&&l.sph_returned!=='Yes'?['SPH Returned']:['Extend']);return _i.call(this,Object.assign({},f,{opts}),opts.includes(v)?v:(opts.length===1?opts[0]:''),err)}
  if(f.k==='employee'||f.type==='emp')loadE();
  return _i.apply(this,arguments)};
 /* an employee list that is still loading, or empty */
 const _r=epRender;epRender=function(box){_r.apply(this,arguments);if(!S.drawer||S.drawer.r!==XLSP)return;const lb=box.querySelector('.ep-lb');if(lb&&!box.querySelector('.ep-o'))lb.innerHTML='<div class="ep-foot mut small">'+(LSPE.set?'No employee with a posted loan that has a spare part (Loan Type › Sparepart).':'Reading the employees with a spare part loan…')+'</div>'}}
/* Loan Type choices in Loan Code order (the user, 10-12-2026) */
{const _of=optsFor;optsFor=function(f){const o=_of.apply(this,arguments);return f&&f.type==='ref'&&f.arg==='/tipe_pinjaman'?o.slice().sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'en',{numeric:true})):o}}

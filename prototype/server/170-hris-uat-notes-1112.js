/* ===== UAT notes 11-12-2026 (Loan, New Hire stage II, Termination, PCN) ===== */

/* Loan · the Personal Data Center shows the loans of the employee from the server (a disbursed loan never showed when the
 * Loan Application list had not been opened first), and the chosen loan shows its installment schedule. */
XPDT.loan='/employee_loan';
const _pdcSection170=pdcSection;pdcSection=function(route,e,sid,edit){const html=_pdcSection170.apply(this,arguments);
 if(sid!=='loan'||!e)return html;
 const c=XPDTR['/employee_loan|'+e.nik],raw=c?c.rows.filter(r=>r.nik===e.nik):[];
 const R=secRows(secById('loan'),e.nik),sel=Math.min(pst(route).row||0,Math.max(0,R.length-1)),r=raw[sel];
 const T=TRX['/employee_loan'];
 if(!r||!T||typeof T.extra!=='function')return html;
 return html+'<div style="margin-top:16px">'+T.extra(r)+'</div>'};

/* Termination · the minimum notice between the Applied Date and the Effective Date is not checked any more (upload and manual
 * input), and a Termination Reason may name the employment types it is for (empty = every type). */
const _validate170=validate;validate=function(route,vals,id){const E=_validate170.apply(this,arguments);
 if(route==='/employee_termination'&&E&&/days notice/.test(E.tanggal_efektif||''))delete E.tanggal_efektif;return E};
addF('/__terminasi','Employment Types (codes, comma separated; empty = all types)#tipe_karyawan','kategori');

/* Termination · the four-box clearance of the first prototype was not saved by the server ("This function is not connected to
 * the server yet"): it is gone. The real clearance sheet is made when the termination is posted (Offboarding Clearance), with
 * the items and PIC of the Clearance Setup, and each item can be set back to Pending there. */
{const T=TRX['/employee_termination'];if(T){T.clearance=0;T.sum=r=>'Last working day '+dfmt(r.tanggal_kerja_terakhir||r.tanggal_efektif)+(r.status==='Posted'?' · clearance in Offboarding Clearance':'')}}

/* New Hire II · the BPJS TK template follows the location (the JKK rate of the place): set on the Location master */
addF('/lokasi','BPJS TK Template#kode_bpjs_tk:ref=/bpjs_tk','kode_kota');

/* New Hire II · Family Members (UAT 11-12-2026): no Marriage Date; Employee ID (a member who also works here fills name, gender
 * and date of birth), Marital Status from the master, Alive; Father is male, Mother female and Spouse the other gender of the
 * employee (fixed); a row with a relation is sent even without a name, so the server says what is missing. */
NEFX.splice(NEFX.indexOf('tgl_nikah'),1);NEFX.push('nik_karyawan');
const famRole170=rel=>{const r=String(relSys37(rel)||rel||'').trim().toLowerCase();return /^(spouse|wife|husband|istri|suami|pasangan)$/.test(r)?'Spouse':/^(father|ayah|bapak)$/.test(r)?'Father':/^(mother|ibu)$/.test(r)?'Mother':''};
const famSex170=(rel,me)=>{const o=famRole170(rel);return o==='Father'?'Male':o==='Mother'?'Female':o==='Spouse'?(me==='Female'?'Male':me==='Male'?'Female':''):''};
{const _fw170=famWidget;famWidget=function(v){if(!isNE())return _fw170.apply(this,arguments);const R=famRows(v),N=relNames37(),M=actNames('/status_pernikahan'),me=(readForm().jekel||'');
 const s=(i,k,o,r,dis)=>'<select data-fam="'+i+'.'+k+'" aria-label="'+k+'"'+(dis?' disabled':'')+'>'+(o.includes(String(r[k]||''))?'':'<option value=""></option>')+o.map(x=>'<option'+(String(r[k])===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
 R.forEach(r=>{const g=famSex170(r.rel,me);if(g)r.jk=g});
 return '<div class="lbl full"><span>Family Members <span class="mut small" style="font-weight:400">(every column of a row is required; the Employee ID only when the member is an active employee, and the row stays when that employee leaves)</span></span><input type="hidden" id="f_family" name="family" value="'+esc(JSON.stringify(R))+'"><div class="tw fam"><table><thead><tr><th>Relation</th><th>Employee ID</th><th>Name*</th><th>Gender*</th><th>Date of Birth*</th><th>Marital Status*</th><th>Alive*</th><th title="Additional member of the employee\'s BPJS Kesehatan">BPJS Kes (add.)*</th><th style="width:1%"></th></tr></thead><tbody>'+
  R.map((r,i)=>'<tr><td>'+s(i,'rel',N.includes(r.rel)||!r.rel?N:[r.rel].concat(N),r)+'</td><td><input data-fam="'+i+'.nik_karyawan" value="'+esc(r.nik_karyawan||'')+'" aria-label="Employee ID of the family member" list="famemp170" style="width:120px"></td><td><input data-fam="'+i+'.nama" value="'+esc(r.nama||'')+'" aria-label="Name" style="text-transform:uppercase"></td><td>'+s(i,'jk',['Male','Female'],r,!!famSex170(r.rel,me))+'</td><td><input type="date" data-fam="'+i+'.tgl" value="'+esc(r.tgl||'')+'" aria-label="Date of Birth"></td><td>'+s(i,'kawin',M,r)+'</td><td>'+s(i,'hidup',['Yes','No'],r)+'</td><td>'+s(i,'kes',['No','Yes'],r)+'</td><td><button type="button" class="icb del" data-famdel="'+i+'" aria-label="Remove family member">'+ic('trash',15)+'</button></td></tr>').join('')+
  (R.length?'':'<tr><td colspan="9" class="mut small" style="text-align:center">No family member yet.</td></tr>')+'</tbody></table></div><datalist id="famemp170">'+EMP().filter(z=>z.status==='Active').slice(0,5000).map(z=>'<option value="'+esc(z.nik)+'">'+esc(z.nama||'')+'</option>').join('')+'</datalist><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">'+N.map(n=>'<button type="button" class="btn sm" data-famadd37="'+esc(n)+'">+ '+esc(n)+'</button>').join('')+'</div></div>'}}
/* a new row is alive; another relation or another gender of the employee sets the fixed gender again; an Employee ID fills the member */
document.addEventListener('click',e=>{if(!isNE()||!e.target.closest||!e.target.closest('[data-famadd37]'))return;setTimeout(()=>{const h=document.getElementById('f_family');if(!h)return;const R=famRows(h.value),r=R[R.length-1];if(r&&!r.hidup){r.hidup='Yes';famRerender(R)}},0)});
document.addEventListener('change',e=>{const t=e.target;if(!isNE()||!t||!t.dataset)return;
 if(t.name==='jekel'&&document.getElementById('f_family')){famRerender(famSync()||[]);return}
 const k=(t.dataset.fam||'').split('.')[1];if(k!=='rel'&&k!=='nik_karyawan')return;const R=famSync()||[],r=R[+t.dataset.fam.split('.')[0]];if(!r)return;
 if(k==='nik_karyawan'&&t.value){const x=EMP().find(z=>z.nik===t.value.trim()&&z.status==='Active');if(!x){toast('Choose an active employee.','err');r.nik_karyawan='';famRerender(R);return}Object.assign(r,{nama:x.nama||r.nama,jk:x.jekel||r.jk,tgl:x.tanggal_lahir||r.tgl,hidup:'Yes'})}
 famRerender(R)});
{const _nd170=neData;neData=function(r,nh,old){const d=_nd170.apply(this,arguments),yn=v=>v===true||v==='Yes'?'Yes':v===false||v==='No'?'No':'';
 d.lists.family=neJ(r.family).filter(x=>x.rel||x.nama).map(x=>Object.assign(nePick(x,['rel','nama','jk','tgl'].concat(NEFX)),{hidup:yn(x.hidup),kes:yn(x.kes)}));return d}}

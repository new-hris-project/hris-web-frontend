/* ===== UAT notes 11-12-2026 (Loan, New Hire stage II, Termination, PCN) ===== */

/* Loan · the Personal Data Center shows the loans of the employee from the server (a disbursed loan never showed when the
 * Loan Application list had not been opened first), and the chosen loan shows its installment schedule. */
XPDT.loan='/employee_loan';
const _pdcSection170=pdcSection;pdcSection=function(route,e,sid,edit){const html=_pdcSection170.apply(this,arguments);
 if(sid!=='loan'||!e)return html;
 const c=XPDTR['/employee_loan|'+e.nik],raw=c?c.rows.filter(r=>r.nik===e.nik&&r.status==='Posted'):[];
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
/* A5-13 (19-12-2026): no longer on Location; the template comes from BPJS TK Template › Members (company + payroll location + type) */

/* New Hire II · Family Members (UAT 11-12-2026): no Marriage Date; Employee ID (a member who also works here fills name, gender
 * and date of birth), Marital Status from the master, Alive; Father is male, Mother female and Spouse the other gender of the
 * employee (fixed); a row with a relation is sent even without a name, so the server says what is missing. */
NEFX.splice(NEFX.indexOf('tgl_nikah'),1);NEFX.push('nik_karyawan');
const famRole170=rel=>{const r=String(relSys37(rel)||rel||'').trim().toLowerCase();return /^(spouse|wife|husband|istri|suami|pasangan)$/.test(r)?'Spouse':/^(father|ayah|bapak)$/.test(r)?'Father':/^(mother|ibu)$/.test(r)?'Mother':''};
const famSex170=(rel,me)=>{const o=famRole170(rel);return o==='Father'?'Male':o==='Mother'?'Female':o==='Spouse'?(me==='Female'?'Male':me==='Male'?'Female':''):''};
{const _fw170=famWidget;famWidget=function(v){if(!isNE())return _fw170.apply(this,arguments);const R=famRows(v),N=relNames37(),M=actNames('/status_pernikahan'),W=actNames('/family_work_status'),me=((document.getElementById('frm')?readForm().jekel:'')||'');
 const s=(i,k,o,r,dis)=>'<select data-fam="'+i+'.'+k+'" aria-label="'+k+'"'+(dis?' disabled':'')+'>'+(o.includes(String(r[k]||''))?'':'<option value=""></option>')+o.map(x=>'<option'+(String(r[k])===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
 R.forEach(r=>{const g=famSex170(r.rel,me);if(g)r.jk=g});
 return '<div class="lbl full"><span>Family Members <span class="mut small" style="font-weight:400">(every column of a row is required; the Employee ID only when the member is an active employee, and the row stays when that employee leaves)</span></span><input type="hidden" id="f_family" name="family" value="'+esc(JSON.stringify(R))+'"><div class="tw fam"><table><thead><tr><th>Relation</th><th>Employee ID</th><th>Name*</th><th>Gender*</th><th>Date of Birth*</th><th>Marital Status*</th><th title="Empty = Not Working. BPC counts a child who is Belum Nikah and Not Working">Employment Status</th><th>Alive*</th><th title="Additional member of the employee\'s BPJS Kesehatan">BPJS Kes (add.)*</th><th style="width:1%"></th></tr></thead><tbody>'+
  R.map((r,i)=>'<tr><td>'+s(i,'rel',N.includes(r.rel)||!r.rel?N:[r.rel].concat(N),r)+'</td><td><input data-fam="'+i+'.nik_karyawan" value="'+esc(r.nik_karyawan||'')+'" aria-label="Employee ID of the family member" list="famemp170" style="width:120px"></td><td><input data-fam="'+i+'.nama" value="'+esc(r.nama||'')+'" aria-label="Name" style="text-transform:uppercase"></td><td>'+s(i,'jk',['Male','Female'],r,!!famSex170(r.rel,me))+'</td><td><input type="date" data-fam="'+i+'.tgl" value="'+esc(r.tgl||'')+'" aria-label="Date of Birth"></td><td>'+s(i,'kawin',M,r)+'</td><td>'+s(i,'kerja',W,r)+'</td><td>'+s(i,'hidup',['Yes','No'],r)+'</td><td>'+s(i,'kes',['No','Yes'],r)+'</td><td><button type="button" class="icb del" data-famdel="'+i+'" aria-label="Remove family member">'+ic('trash',15)+'</button></td></tr>').join('')+
  (R.length?'':'<tr><td colspan="10" class="mut small" style="text-align:center">No family member yet.</td></tr>')+'</tbody></table></div><datalist id="famemp170">'+EMP().filter(z=>z.status==='Active').slice(0,5000).map(z=>'<option value="'+esc(z.nik)+'">'+esc(z.nama||'')+'</option>').join('')+'</datalist><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">'+N.map(n=>'<button type="button" class="btn sm" data-famadd37="'+esc(n)+'">+ '+esc(n)+'</button>').join('')+'</div></div>'}}
/* a new row is alive; another relation or another gender of the employee sets the fixed gender again; an Employee ID fills the member */
document.addEventListener('click',e=>{if(!isNE()||!e.target.closest||!e.target.closest('[data-famadd37]'))return;setTimeout(()=>{const h=document.getElementById('f_family');if(!h)return;const R=famRows(h.value),r=R[R.length-1];if(r&&!r.hidup){r.hidup='Yes';famRerender(R)}},0)});
document.addEventListener('change',e=>{const t=e.target;if(!isNE()||!t||!t.dataset)return;
 if(t.name==='jekel'&&document.getElementById('f_family')){famRerender(famSync()||[]);return}
 const k=(t.dataset.fam||'').split('.')[1];if(k!=='rel'&&k!=='nik_karyawan')return;const R=famSync()||[],r=R[+t.dataset.fam.split('.')[0]];if(!r)return;
 if(k==='nik_karyawan'&&t.value){const x=EMP().find(z=>z.nik===t.value.trim()&&z.status==='Active');if(!x){toast('Choose an active employee.','err');r.nik_karyawan='';famRerender(R);return}Object.assign(r,{nama:x.nama||r.nama,jk:x.jekel||r.jk,tgl:x.tanggal_lahir||r.tgl,hidup:'Yes'})}
 famRerender(R)});
{const _nd170=neData;neData=function(r,nh,old){const d=_nd170.apply(this,arguments),yn=v=>v===true||v==='Yes'?'Yes':v===false||v==='No'?'No':'';
 d.lists.family=neJ(r.family).filter(x=>x.rel||x.nama).map(x=>Object.assign(nePick(x,['rel','nama','jk','tgl'].concat(NEFX)),{hidup:yn(x.hidup),kes:yn(x.kes)}));return d}}

/* New Hire II · the choices follow Company → Payroll Location (Company Location) → Organization (Department by Location) →
 * Job Title (Job Title by Department of that location, when the policy says so). A master without rows does not limit. */
const deptsOfLoc170=loc=>[...new Set((DB['/trn_department']||[]).filter(x=>String(x.kode_lokasi)===String(loc||'')).map(x=>String(x.kode_department)))];
{const _of170=optsFor;optsFor=function(f,v){const O=_of170.apply(this,arguments);if(!f||!isNE()||!Array.isArray(O))return O;const cur=drawerCur(),keep=L=>L.length?O.filter(o=>L.includes(String(o[0]))||String(o[0])===String(v||'')):O;
 if(f.k==='kode_lokasi_payroll')return cur.kode_perusahaan?keep(locsOfCompany(cur.kode_perusahaan).map(x=>String(x[0]))):O;
 if(f.k==='kode_department')return cur.kode_lokasi_payroll?keep(deptsOfLoc170(cur.kode_lokasi_payroll)):O;
 return O}}
{const _po170=posOptsForDept;posOptsForDept=function(cur){if(!isNE()||pol('emp').jt_org!=='Yes')return _po170.apply(this,arguments);
 const T=(DB['/trn_posisi']||[]).filter(x=>String(x.kode_department)===String(cur.kode_department||'')),L_=T.filter(x=>!x.kode_lokasi||String(x.kode_lokasi)===String(cur.kode_lokasi_payroll||''));
 return [...new Set(L_.map(x=>x.kode_posisi))].map(c=>{const p=refFind('/posisi',c);return p&&p.aktif==='Inactive'?null:[c,p?p.nama:c]}).filter(Boolean)}}
/* a choice that no longer belongs to its new parent is cleared */
document.addEventListener('change',ev=>{const t=ev.target;if(!isNE()||!S.drawer||!S.drawer.vals||!t||!t.name)return;const V_=Object.assign(S.drawer.vals,readForm());let ch=0;
 if(t.name==='kode_perusahaan'&&V_.kode_lokasi_payroll){const L=locsOfCompany(t.value).map(x=>String(x[0]));if(L.length&&!L.includes(String(V_.kode_lokasi_payroll))){V_.kode_lokasi_payroll='';ch=1}}
 if((t.name==='kode_perusahaan'||t.name==='kode_lokasi_payroll')&&V_.kode_department){const D=deptsOfLoc170(V_.kode_lokasi_payroll);if(!V_.kode_lokasi_payroll||(D.length&&!D.includes(String(V_.kode_department)))){V_.kode_department='';V_.kode_posisi='';ch=1}}
 if(ch)render()},true);

/* Company Structure (UAT 11-12-2026): Company → its Payroll Locations → the Organizations of a location → the Job Titles of an
 * organization at that location. Each level is a list with Add and Remove, saved on the server (Company Location, Department
 * by Location, Job Title by Department). */
const ms170=async(fn,msg)=>{try{await fn();toast(msg)}catch(e){toast(e.message,'err')}render()};
const msAdd170=(route,data,msg)=>ms170(async()=>{await sapi('POST','masters',{collection:route,status:'Active',data});await srvLoad(route)},msg);
const msDel170=(route,id,msg)=>{const r=(DB[route]||[]).find(x=>String(x.id)===String(id));if(!r)return;ms170(async()=>{await sapi('POST','masters/'+r.id+'/delete',{version:r.__v});await srvLoad(route)},msg)};
const csTbl170=(heads,rows,empty)=>rows.length?'<div class="tw"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'<th style="width:1%"></th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>':'<p class="mut small">'+empty+'</p>';
const csAddRow170=(id,ph,opts,act)=>'<div class="row" style="gap:8px;margin-top:8px"><select id="'+id+'" aria-label="'+esc(ph)+'" style="flex:1"><option value="">'+esc(ph)+'</option>'+opts.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+' · '+esc(o[0])+'</option>').join('')+'</select>'+B('Add',act,{sm:1,i:'plus'})+'</div>';
{const _cs170=V.costruct;V.costruct=function(route){const P=pst(route);
 if(!SRV.ready||!P.co170)return _cs170.apply(this,arguments).replace(/<div class="cs-n co">([\s\S]*?)<b>([^<]*)<\/b> <span class="mut small">([^ <]+) ·/g,(m,a,n,k)=>'<div class="cs-n co">'+a+'<button class="lnk" data-act="csco170" data-id="'+k+'"><b>'+n+' ›</b></button> <span class="mut small">'+k+' ·');
 if(!P.locsel){const co=refFind('/perusahaan',P.co170)||{},R=(DB['/detail_perusahaan']||[]).filter(x=>String(x.kode_perusahaan)===String(P.co170)),used=new Set(R.map(x=>String(x.kode_lokasi))),
   opts=(DB['/lokasi']||[]).filter(l=>l.aktif!=='Inactive'&&!used.has(String(l.kode))).map(l=>[l.kode,l.nama]),nd=l=>(DB['/trn_department']||[]).filter(x=>String(x.kode_lokasi)===String(l)).length;
  return ph('Company Structure','Company → Payroll Location → Organization → Job Title.')+'<div class="row" style="margin-bottom:12px"><button class="btn sm" data-act="csback170" data-id="top">'+ic('left',14)+'Company Structure</button></div><div class="card cs-d"><h2 style="font-size:20px;font-weight:800;margin:0 0 4px">'+esc(co.nama||P.co170)+'</h2><div class="row" style="gap:6px"><span class="chip">'+esc(P.co170)+'</span><span class="chip">'+R.length+' location(s)</span></div>'+
   '<div class="cs-sec"><b>Payroll locations of this company</b> <span class="mut small">(Company Location: New Employee and PCN offer only these)</span>'+
   csTbl170(['Location','Code','Organizations'],R.map(r=>'<tr><td><button class="lnk" data-act="csloc170" data-id="'+esc(r.kode_lokasi)+'">'+esc(nmOf('/lokasi',r.kode_lokasi)||r.kode_lokasi)+' ›</button></td><td class="mut">'+esc(r.kode_lokasi)+'</td><td>'+nd(r.kode_lokasi)+'</td><td><button class="icb" data-act="csdel170" data-r="/detail_perusahaan" data-id="'+r.id+'" aria-label="Remove location">'+ic('trash',15)+'</button></td></tr>'),'No location linked yet.')+
   csAddRow170('csloc_new170','Add a location…',opts,'cslocadd170')+'</div></div>'}
 const co=refFind('/perusahaan',P.co170)||{},loc=P.locsel,ln=nmOf('/lokasi',loc)||loc,crumb='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px"><button class="btn sm" data-act="csback170" data-id="co">'+ic('left',14)+esc(co.nama||'Company')+'</button>'+(P.deptsel?'<button class="btn sm" data-act="csback170" data-id="loc">'+esc(ln)+'</button>':'')+'</div>';
 if(!P.deptsel){const R=(DB['/trn_department']||[]).filter(x=>String(x.kode_lokasi)===String(loc)),used=new Set(R.map(x=>String(x.kode_department))),
   opts=(DB['/department']||[]).filter(d=>d.aktif!=='Inactive'&&!used.has(String(d.kode))).map(d=>[d.kode,d.nama]),tit=d=>(DB['/trn_posisi']||[]).filter(x=>String(x.kode_department)===String(d)&&(!x.kode_lokasi||String(x.kode_lokasi)===String(loc))).length;
  return ph('Company Structure','Company → Payroll Location → Organization → Job Title.')+crumb+'<div class="card cs-d"><h2 style="font-size:20px;font-weight:800;margin:0 0 4px">'+esc(ln)+'</h2><div class="row" style="gap:6px"><span class="chip">'+esc(loc)+'</span><span class="chip">'+R.length+' organization(s)</span></div>'+
   '<div class="cs-sec"><b>Organizations at this location</b> <span class="mut small">(Department by Location: New Employee and PCN offer only these)</span>'+
   csTbl170(['Organization','Code','Job titles'],R.map(r=>'<tr><td><button class="lnk" data-act="csdept170" data-id="'+esc(r.kode_department)+'">'+esc(nmOf('/department',r.kode_department)||r.kode_department)+' ›</button></td><td class="mut">'+esc(r.kode_department)+'</td><td>'+tit(r.kode_department)+'</td><td><button class="icb" data-act="csdel170" data-r="/trn_department" data-id="'+r.id+'" aria-label="Remove organization">'+ic('trash',15)+'</button></td></tr>'),'No organization linked to this location yet.')+
   csAddRow170('csdept_new170','Add an organization…',opts,'csdeptadd170')+'</div></div>'}
 const dep=P.deptsel,dn=nmOf('/department',dep)||dep,R=(DB['/trn_posisi']||[]).filter(x=>String(x.kode_department)===String(dep)&&(!x.kode_lokasi||String(x.kode_lokasi)===String(loc))),used=new Set(R.map(x=>String(x.kode_posisi))),
  opts=(DB['/posisi']||[]).filter(p=>p.aktif!=='Inactive'&&!used.has(String(p.kode))).map(p=>[p.kode,p.nama]),lv=c=>{const p=refFind('/posisi',c)||{};const a=p.level_start||p.kode_tingkat_jabatan_awal||'',z=p.level_end||p.kode_tingkat_jabatan_akhir||'';return a||z?esc(a)+(z&&z!==a?' – '+esc(z):''):'<span class="mut">—</span>'};
 return ph('Company Structure','Company → Payroll Location → Organization → Job Title.')+crumb+'<div class="card cs-d"><h2 style="font-size:20px;font-weight:800;margin:0 0 4px">'+esc(dn)+'</h2><div class="row" style="gap:6px"><span class="chip">'+esc(dep)+'</span><span class="chip">at '+esc(ln)+'</span><span class="chip">'+R.length+' job title(s)</span></div>'+
  '<div class="cs-sec"><b>Job titles of this organization</b> <span class="mut small">(Job Title by Department; the job level is chosen between the level start and end of the job title)</span>'+
  csTbl170(['Job title','Code','Job levels','Location'],R.map(r=>'<tr><td>'+esc(nmOf('/posisi',r.kode_posisi)||r.nama_posisi||r.kode_posisi)+'</td><td class="mut">'+esc(r.kode_posisi)+'</td><td>'+lv(r.kode_posisi)+'</td><td>'+(r.kode_lokasi?esc(r.kode_lokasi):'<span class="mut">every location</span>')+'</td><td><button class="icb" data-act="csdel170" data-r="/trn_posisi" data-id="'+r.id+'" aria-label="Remove job title">'+ic('trash',15)+'</button></td></tr>'),'No job title linked yet.')+
  csAddRow170('cspos_new170','Add a job title…',opts,'csposadd170')+'</div></div>'}}
ACT.csloc170=k=>{const P=pst('/company_structure');P.locsel=k;P.deptsel='';render()};
ACT.csdept170=k=>{pst('/company_structure').deptsel=k;render()};
ACT.csco170=k=>{const P=pst('/company_structure');P.co170=k;P.locsel=P.deptsel='';render()};
ACT.csback170=w=>{const P=pst('/company_structure');if(w==='top')P.co170='';if(w==='top'||w==='co')P.locsel='';P.deptsel='';render()};
ACT.cslocadd170=()=>{const v=(document.getElementById('csloc_new170')||{}).value;if(!v){toast('Choose a location first.');return}msAdd170('/detail_perusahaan',{kode_perusahaan:pst('/company_structure').co170,kode_lokasi:v},'Location linked to the company.')};
ACT.csdel170=(id,b)=>msDel170(b.dataset.r,id,'Removed.');
ACT.csdeptadd170=()=>{const v=(document.getElementById('csdept_new170')||{}).value;if(!v){toast('Choose an organization first.');return}msAdd170('/trn_department',{kode_department:v,kode_lokasi:pst('/company_structure').locsel},'Organization linked to the location.')};
ACT.csposadd170=()=>{const v=(document.getElementById('cspos_new170')||{}).value,P=pst('/company_structure');if(!v){toast('Choose a job title first.');return}msAdd170('/trn_posisi',{kode_department:P.deptsel,kode_lokasi:P.locsel,kode_posisi:v},'Job title linked to the organization.')};

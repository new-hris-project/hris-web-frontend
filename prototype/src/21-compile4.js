/* ===== Compile batch 24 Nov (3): PCN form, mandatory fields, input guards, calendar, approval progress, New Employee ===== */

/* ---------- PCN Type: required changes and allowed employment types (setup HR can change) ---------- */
const PCNCH=[['after_company','Company'],['after_location','Work Location'],['after_payroll_location','Payroll Location'],['after_department','Organization'],['after','Job Title'],['after_level','Job Level'],['after_type','Employment Type']];
const PCNDEF={Promotion:{req:'after,after_level',types:''},Transfer:{req:'after_location',types:''},Demotion:{req:'after_level',types:''},Rotation:{req:'after',types:''},'Permanent Appointment':{req:'after_type',types:'PMN'}};
(function(){const c=CFG['/pcn_type'];if(!c.F.some(f=>f.k==='req_changes'))c.F=c.F.concat(pform('Required Changes#req_changes|Allowed Employment Types#emp_types'));
 c.xk=(c.xk||[]).concat(['req_changes','emp_types'])})();
function pcnTypeRow(n){return refRows('/pcn_type').find(x=>x.nama===n)||null}
function pcnRule(n){const r=pcnTypeRow(n)||{},d=PCNDEF[n]||{req:'',types:''};const req=(r.req_changes!=null&&r.req_changes!==''?r.req_changes:d.req).split(',').filter(Boolean);const types=(r.emp_types!=null?r.emp_types:d.types).split(',').filter(Boolean);return {req,types}}
function pcnSeed(){(DB['/pcn_type']||[]).forEach(r=>{const d=PCNDEF[r.nama];if(!d)return;if(r.req_changes==null)r.req_changes=d.req;if(r.emp_types==null)r.emp_types=d.types})}
function ckGroup(k,v,opts,hint){const cur=String(v||'').split(',').filter(Boolean);
 return '<div class="lbl full"><span>'+esc(k==='req_changes'?'Required Changes':'Allowed Employment Types')+'</span><input type="hidden" id="f_'+k+'" name="'+k+'" value="'+esc(cur.join(','))+'"><div class="cks ckg" data-ckg="'+k+'">'+opts.map(o=>'<label><input type="checkbox" value="'+esc(o[0])+'"'+(cur.includes(o[0])?' checked':'')+'>'+esc(o[1])+'</label>').join('')+'</div><span class="mut small">'+hint+'</span></div>'}
document.addEventListener('change',e=>{const g=e.target.closest&&e.target.closest('[data-ckg]');if(!g)return;const h=document.getElementById('f_'+g.dataset.ckg);h.value=[...g.querySelectorAll('input:checked')].map(x=>x.value).join(',')});

/* ---------- PCN form: Current vs Proposed side by side, Company → Location, Department → Job Title ---------- */
const PCN=CFG['/employee_movement'];
PCN.F=pform('Employee*:emp>nik,nama|PCN Type*#tipe_pcn:sel=Promotion,Transfer,Demotion,Rotation,Permanent Appointment|Effective Date*#tanggal_efektif:date|Work Location Start Date*#tanggal_awal_lokasi_fisik:date|Proposed Company#after_company:ref=/perusahaan|Proposed Work Location#after_location:ref=/lokasi|Proposed Payroll Location#after_payroll_location:ref=/lokasi|Proposed Organization#after_department:ref=/department|Proposed Job Title#after:ref=/posisi>after|Proposed Job Level#after_level:ref=/tingkat_jabatan|Proposed Employment Type#after_type:ref=/tipe_karyawan|Description#deskripsi:area');
PCN.sec={nik:'Employee',tipe_pcn:'Change Notice',after_company:'Proposed Changes — Current vs Proposed'};
PCN.xk=PCN.F.map(f=>f.k).filter(k=>!PCN.C.some(c=>c.k===k));
DYN_K.push('tipe_pcn','tanggal_efektif','after_company','after_location','after_payroll_location','after_department','after');
const isPCN=()=>S.drawer&&S.drawer.r==='/employee_movement'&&!S.modal;
function pcnCurrent(e,k){if(!e)return '—';return {after_company:e.nama_perusahaan,after_location:e.lokasi_fisik,after_payroll_location:nmOf('/lokasi',e.kode_lokasi_payroll)||e.kode_lokasi_payroll,after_department:e.department,after:e.posisi,after_level:(e.kode_tingkat_jabatan?e.kode_tingkat_jabatan+' · ':'')+(e.tingkat_jabatan||''),after_type:e.tipe_karyawan}[k]||'—'}
function locsOfCompany(co){const L_=(DB['/detail_perusahaan']||[]).filter(x=>x.kode_perusahaan===co).map(x=>x.kode_lokasi);return [...new Set(L_)].map(k=>[k,nmOf('/lokasi',k)||k])}
const _inp21=inp;inp=function(f,v,err){
 if(S.drawer&&S.drawer.r==='/pcn_type'&&!S.modal){
  if(f.k==='req_changes')return ckGroup('req_changes',v,PCNCH,'Ticked items must change. Company ticked = Transfer Company; not ticked = the company stays.');
  if(f.k==='emp_types')return ckGroup('emp_types',v,refRows('/tipe_karyawan').map(x=>[x.kode,x.nama]),'Employment types that may be chosen after posting; none ticked = no limit.')}
 if(isPCN()){const cur=drawerCur(),e=cur.nik?empBy(cur.nik):null,rule=pcnRule(cur.tipe_pcn);
  if(f.k==='tanggal_awal_lokasi_fisik'&&!v)v=cur.tanggal_efektif||'';
  const P=PCNCH.find(x=>x[0]===f.k);
  if(P){const req=rule.req.includes(f.k),ff=Object.assign({},f,{req});let h;
   /* the work location: any location of the data access of the user; the payroll location: a Company Location of the company (the user, 05-12-2026) */
   if(f.k==='after_location')h=rpPick(ff,v,optsFor(f,v),err,{hint:'Any location of your data access.'});
   else if(f.k==='after_payroll_location'){const co=cur.after_company||(e&&e.kode_perusahaan)||'',O=co?locsOfCompany(co):[];
    h=O.length?rpPick(ff,O.some(o=>o[0]===v)?v:'',O,err,{hint:'Company Location of '+esc(nmOf('/perusahaan',co)||co)}):rpPick(ff,v,optsFor(f,v),err,{hint:co?'No location is mapped to this company in Company Location yet, so all locations are listed.':'Choose the employee first.'})}
   else if(f.k==='after'){const dept=cur.after_department||(e&&e.kode_department)||'',O=dept?posOptsForDept({kode_department:dept,kode_lokasi_fisik:cur.after_location||(e&&e.kode_lokasi_fisik)}):[];
    h=O.length?rpPick(ff,O.some(o=>o[0]===v)?v:'',O,err,{hint:'Job titles of '+esc(nmOf('/department',dept)||dept)}):rpPick(ff,'',[],err,{lock:1,ph:dept?'No job title is mapped to this organization':'Choose the organization first'})}
   else if(f.k==='after_type'){const allowed=rule.types,cu=e&&e.kode_tipe_karyawan;
    if(!cur.tipe_pcn)h='<div class="lbl"><span>Proposed Employment Type</span><div class="mut small" style="padding:10px 0">Choose the PCN type first.</div></div>';
    else if(!allowed.length)h='<div class="lbl"><span>Proposed Employment Type</span><input type="hidden" name="after_type" value=""><div class="mut small" style="padding:10px 0">Not changed by '+esc(cur.tipe_pcn)+'.</div></div>';
    else if(!allowed.some(k=>k!==cu))h='<div class="lbl"><span>Proposed Employment Type</span><input type="hidden" name="after_type" value=""><div class="mut small" style="padding:10px 0">The employee is already '+esc(nmOf('/tipe_karyawan',cu)||cu)+'.</div></div>';
    else{const O=allowed.filter(k=>k!==cu).map(k=>[k,nmOf('/tipe_karyawan',k)||k]);h='<label class="lbl" for="f_after_type"><span>Proposed Employment Type'+(req?' <span class="req">*</span>':'')+'</span><select id="f_after_type" name="after_type"'+(err?' aria-invalid="true"':'')+'><option value="">'+(req?'Select':'No change')+'</option>'+O.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===v?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>'+(err?'<span class="err">'+err+'</span>':'')+'</label>'}}
   else h=_inp21(ff,v,err);
   const head=f.k==='after_company'?'<div class="pcmp pcmp-h full"><span>Item</span><span>Current</span><span></span><span>Proposed</span></div>':'';
   return head+'<div class="pcmp full'+(v?' chg':'')+'"><span class="pcmp-l">'+esc(P[1])+(req?' <span class="req">*</span>':'')+'</span><span class="pcmp-c">'+esc(pcnCurrent(e,f.k))+'</span><span class="pcmp-a">'+ic('arrow',16)+'</span><div class="pcmp-p">'+h+'</div></div>'}}
 return _inp21(f,v,err)};
/* Work Location Start Date follows the Effective Date */
document.addEventListener('change',e=>{const t=e.target;if(t.name!=='tanggal_efektif'||!isPCN())return;const p=window.__dtPrev||'',h=document.getElementsByName('tanggal_awal_lokasi_fisik')[0];if(h&&(!h.value||h.value===p))h.value=t.value},true);
/* changing the company or the organization clears what depends on it */
document.addEventListener('change',e=>{const t=e.target;if(!isPCN()||!S.drawer.vals)return;if(t.name==='after_company')S.drawer.vals.after_payroll_location='';if(t.name==='after_department')S.drawer.vals.after='';if(t.name==='tipe_pcn')S.drawer.vals.after_type=''},true);

const _validate21=validate;validate=function(route,vals,id){const E=_validate21(route,vals,id)||{};
 if(route==='/employee_movement'){delete E.after;const rule=pcnRule(vals.tipe_pcn),e=empBy(vals.nik);
  rule.req.forEach(k=>{if(!vals[k])E[k]=(PCNCH.find(x=>x[0]===k)||[,k])[1]+' is required for '+vals.tipe_pcn});
  if(!rule.req.length&&!PCNCH.some(x=>vals[x[0]]))E.after='Fill at least one proposed change';
  if(vals.after_type&&rule.types.length&&!rule.types.includes(vals.after_type))E.after_type=nmOf('/tipe_karyawan',vals.after_type)+' is not allowed for '+vals.tipe_pcn;
  if(e&&vals.after&&vals.after===e.kode_posisi)E.after='Same as the current job title';
  if(e&&vals.after_location&&vals.after_location===e.kode_lokasi_fisik)E.after_location='Same as the current work location';
  if(e&&vals.after_payroll_location&&vals.after_payroll_location===e.kode_lokasi_payroll)E.after_payroll_location='Same as the current payroll location';
  /* the Work Location may start before the Effective Date (the user, 10-12-2026); the server allows it too */}
 if(route==='/pcn_type'&&vals.req_changes===undefined)vals.req_changes='';
 return E};
/* posting a company change and showing it in the change table */
(function(){const c=PCN,orig=c.onPost;c.onPost=r=>{const m=orig?orig(r):'';if(r.after_company){const e=empBy(r.nik);if(e){e.kode_perusahaan=r.after_company;e.nama_perusahaan=nmOf('/perusahaan',r.after_company)}}return m}})();
const _pcnChanges21=pcnChanges;pcnChanges=function(r){const L_=_pcnChanges21(r),e=empBy(r.nik)||{};return [['Company',(r.before&&r.before.co)||e.nama_perusahaan,r.after_company?nmOf('/perusahaan',r.after_company):'',!!r.after_company]].concat(L_)};

/* ---------- Approval progress under the detail ---------- */
function approvalCard(route,r){const closed=['Canceled','Rejected'].includes(r.status),st=r.status||'Open',post=typeof tLab==='function'?tLab(route,'Posted'):'Posted';
 const steps=[['Created','Entry created',r.created_by,r.created_at,true],['Approved','Waiting for approval',r.approved_by,r.approved_at,['Approved','Posted'].includes(st)],[post,st==='Approved'?(route==='/new_employee'?'Approved — not an employee yet. Post to create the employee record.':'Approved — waiting to be posted.'):'Waiting for posting',r.posted_by,r.posted_at,st==='Posted']];
 const curIdx=closed?-1:st==='Open'?1:st==='Approved'?2:3;
 return '<div class="card apf"><div class="pch">'+ic('clip',16)+'Approval Progress</div><ol class="apf-l">'+steps.map((s,i)=>'<li class="'+(s[4]?'dn':'')+(i===curIdx?' cur':'')+'"><span class="apf-d">'+(s[4]?ic('check',13):i+1)+'</span><div><b>'+esc(s[0])+'</b><div class="mut small">'+(s[4]?esc((s[2]||'—')+' · '+dfmt(String(s[3]||'').slice(0,10))):esc(s[1]))+'</div></div></li>').join('')+
  (closed?'<li class="x"><span class="apf-d">'+ic('x',13)+'</span><div><b>'+esc(r.status==='Canceled'?'Cancelled':r.status)+'</b><div class="mut small">'+esc(r.canceled_reason||r.rejected_reason||'')+'</div></div></li>':'')+'</ol></div>'}
const _trxDetail21=trxDetail;trxDetail=function(route,r){const h=_trxDetail21(route,r);return h.slice(0,-12)+approvalCard(route,r)+'</div></div>'};

/* ---------- Personal Data Center: names still waiting to be posted ---------- */
const _pdc21=V.pdc;V.pdc=route=>{let h=_pdc21(route);const P=pst(route),q=(P.q||'').trim().toLowerCase();if(!q)return h;
 const pend=(DB['/new_employee']||[]).filter(r=>['Open','Approved'].includes(r.status)&&String(r.nama||'').toLowerCase().includes(q)).slice(0,3);
 if(!pend.length)return h;const note='<div class="sugg-n">'+pend.map(r=>'<button data-act="nependgo" data-id="'+r.id+'">'+ic('alert',14)+'<span><b>'+esc(r.nama)+'</b> is a new employee still '+(r.status==='Approved'?'<b>Approved</b>, not posted yet':'<b>In Progress</b>')+'. Open New Employee to '+(r.status==='Approved'?'post':'approve')+' it.</span></button>').join('')+'</div>';
 return h.replace(/(<div class="sugg"[^>]*>)(<div class="empty">No employee found\.<\/div>)?/,(m,a,b)=>a+(b||'')+note)};
ACT.nependgo=id=>{go('/new_employee');const P=pst('/new_employee'),r=rowOf('/new_employee',id);if(r){P.ttab=r.status;P.det=id}render()};

/* ---------- Calendar that works everywhere (the browser's own picker is blocked in some frames) ---------- */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
let CAL=null;
function calOpen(anchor,iso,pick){calClose();const base=iso&&/^\d{4}-\d\d/.test(iso)?new Date(iso+'T00:00:00'):new Date(TODAY+'T00:00:00');CAL={anchor,pick,y:base.getFullYear(),m:base.getMonth(),sel:iso||''};calDraw()}
function calClose(){const o=document.getElementById('calpop');if(o)o.remove();CAL=null}
function calDraw(){let o=document.getElementById('calpop');if(!o){o=document.createElement('div');o.id='calpop';o.setAttribute('role','dialog');o.setAttribute('aria-label','Choose a date');document.body.appendChild(o)}
 const {y,m,sel}=CAL,first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),cells=[];for(let i=0;i<start;i++)cells.push('<span></span>');
 for(let d=1;d<=days;d++){const iso=y+'-'+p2(m+1)+'-'+p2(d);cells.push('<button type="button" data-cald="'+iso+'" class="'+(iso===sel?'on ':'')+(iso===TODAY?'td':'')+'">'+d+'</button>')}
 o.innerHTML='<div class="cal-h"><button type="button" data-calm="-1" aria-label="Previous month">'+ic('left',16)+'</button><select data-caly aria-label="Month">'+MONTHS.map((n,i)=>'<option value="'+i+'"'+(i===m?' selected':'')+'>'+n+'</option>').join('')+'</select><input data-calyr type="number" value="'+y+'" aria-label="Year"><button type="button" data-calm="1" aria-label="Next month">'+ic('right',16)+'</button></div><div class="cal-w">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="cal-g">'+cells.join('')+'</div><div class="cal-f"><button type="button" data-cald="'+TODAY+'">Today</button><button type="button" data-calx>Close</button></div>';
 const r=CAL.anchor.getBoundingClientRect(),W=280,H=o.offsetHeight||320;let left=Math.min(r.left,window.innerWidth-W-8),top=r.bottom+6;if(top+H>window.innerHeight)top=Math.max(8,r.top-H-6);o.style.left=Math.max(8,left)+'px';o.style.top=top+'px'}
document.addEventListener('click',e=>{const t=e.target;
 const dc=t.closest&&t.closest('[data-dtcal],[data-sedcal]');
 if(dc){e.preventDefault();e.stopImmediatePropagation();const box=dc.closest('.dt,.sed'),hid=box.querySelector('input[type=hidden],.sed-n');
  calOpen(box,hid?hid.value:'',iso=>{if(box.classList.contains('dt')){box.querySelector('.dt-t').value=dtShow(iso);dtSet(box,iso,true)}else{seSetRange(dc.dataset.sedcal,dc.dataset.w,iso)}});return}
 if(!CAL)return;const o=document.getElementById('calpop');
 if(t.closest&&t.closest('[data-cald]')){const iso=t.closest('[data-cald]').dataset.cald,pick=CAL.pick;calClose();pick(iso);return}
 if(t.closest&&t.closest('[data-calm]')){CAL.m+=+t.closest('[data-calm]').dataset.calm;if(CAL.m<0){CAL.m=11;CAL.y--}if(CAL.m>11){CAL.m=0;CAL.y++}calDraw();return}
 if(t.closest&&t.closest('[data-calx]')){calClose();return}
 if(o&&!o.contains(t))calClose()},true);
document.addEventListener('change',e=>{if(!CAL)return;const t=e.target;if(t.matches('[data-caly]')){CAL.m=+t.value;calDraw()}if(t.matches('[data-calyr]')&&+t.value>1900){CAL.y=+t.value;calDraw()}});
document.addEventListener('keydown',e=>{if(CAL&&e.key==='Escape'){e.stopPropagation();calClose()}},true);
if(window.addEventListener)window.addEventListener('scroll',e=>{if(CAL&&!(e.target.closest&&e.target.closest('#calpop')))calDraw()},true);

/* ---------- Input guards: digits only for numbers, letters only for names ----------
 * __number is the transaction number typed with manual numbering (PCN Number and others): letters, digits and / . _ - are
 * allowed there (the server checks them), so it is not a digits field (full check 18-12-2026: "PCN/12/A" was saved as "12"). */
const DIGITS=/(^|_)(no|nomor|npwp|nik|phone|telp|hp|rekening|ktp|member|kk)(_|$)|(?<!^__)number$|^nik_manual$|_phone$/i;
const LETTERS=/^(nama|nama_rekening|emg_name|nama_lengkap|nama_kontak|atas_nama)$/i;
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#frm')||t.tagName!=='INPUT'||!['text',''].includes(t.type||'text')&&t.type!=='tel')return;const n=t.name||'';if(!n||n==='kode')return;
 // letters only for the names of people: a master (a list with a status, such as Award Type or Department) names a thing, with digits and & ( ) /
 const master=!!(CFG[((typeof S!=='undefined'&&S.drawer)||{}).r]||{}).st;
 let v=t.value,c=v;if(DIGITS.test(n)&&!LETTERS.test(n))c=v.replace(/[^\d]/g,'');else if(LETTERS.test(n)&&!master)c=v.replace(/[^A-Za-z\s.'\-,]/g,'');
 if(c!==v){const p=t.selectionStart-(v.length-c.length);t.value=c;try{t.setSelectionRange(p,p)}catch(x){}t.classList.add('guard');setTimeout(()=>t.classList.remove('guard'),600)}},true);
document.addEventListener('focusin',e=>{const t=e.target;if(t.closest&&t.closest('#frm')&&t.tagName==='INPUT'&&DIGITS.test(t.name||'')&&!LETTERS.test(t.name||''))t.setAttribute('inputmode','numeric')});

/* ---------- Mandatory fields across the HRIS: marked with a red * and checked before Save ---------- */
(function(){const RQ=/^(kode|nama|nik)$|^tanggal_(efektif|mulai|peringatan|award|pengajuan|terminasi)$/;
 Object.entries(CFG).forEach(([r,c])=>{if(!c.F||!c.F.length||c.ro)return;c.F.forEach(f=>{if(f.req)return;if(f.type==='emp'||RQ.test(f.k)||(c.st&&f.type==='ref'&&/^kode_/.test(f.k)&&c.F.indexOf(f)<4))f.req=true})})})();

/* ---------- New Employee: separate Education and Work Experience lists, salary template table, BPJS reason ---------- */
MS('/bpjs_kes_reason','BPJS Kesehatan Exemption Reason','Reasons an employee is not registered in BPJS Kesehatan through the company','Add Reason','Search reason...','','',[['BKR01','Covered by spouse or parent'],['BKR02','Already a member through another employer'],['BKR03','Foreign worker covered by own insurance'],['BKR04','Registered as independent (mandiri) member'],['BKR05','Other']]);
(function(){const g=IDX['g:bpjs-s'];if(!g)return;const grp=g[g.length-1];if(grp.k.some(x=>x.r==='/bpjs_kes_reason'))return;const n=I('BPJS Kesehatan Exemption Reason','/bpjs_kes_reason','PS');grp.k.push(n);n.top=g[0];IDX[n.r]=g.concat([n]);IDX_R[n.r]=n;LEAVES.push(n);if(typeof LIVE!=='undefined')LIVE.add(n.r)})();
(function(){const NE_=CFG['/new_employee'];
 NE_.F=NE_.F.filter(f=>!['atasan','homebase','upah','edu_level','edu_inst','edu_major','edu_year','exp_company','exp_position','exp_years'].includes(f.k));
 const at=NE_.F.findIndex(f=>f.k==='allow');NE_.F.splice(at,0,...pform('Salary Template*#salary_tpl'));
 const bi=NE_.F.findIndex(f=>f.k==='bpjs_kes');NE_.F.splice(bi+1,0,...pform('Reason not registered#bpjs_kes_reason:ref=/bpjs_kes_reason'));
 NE_.F=NE_.F.concat(pform('Education#education|Work Experience#experience'));
 NE_.sec=Object.assign({},NE_.sec);delete NE_.sec.edu_level;delete NE_.sec.upah;NE_.sec.salary_tpl='6 · Salary & Payroll';NE_.sec.education='7 · Education';NE_.sec.experience='8 · Work Experience';
 NE_.xk=NE_.F.map(f=>f.k).filter(k=>!NE_.C.some(c=>c.k===k))})();
DYN_K.push('salary_tpl','bpjs_kes','is_fresh_graduate');
const BASIC=['I01','GP','KG003'];
function tplsForCompany(co){return (DB['/template_gaji']||[]).filter(t=>t.aktif!=='Inactive'&&(!t.kode_perusahaan||t.kode_perusahaan===co))}
function jrows(v){try{const a=JSON.parse(v||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
const EDU_L=['SD','SMP','SMA/SMK','D3','D4','S1','S2','S3'];
function listWidget(k,v,cols,title,hint,addLbl){const R=jrows(v);
 return '<div class="lbl full"><span>'+esc(title)+'</span><input type="hidden" id="f_'+k+'" name="'+k+'" value="'+esc(JSON.stringify(R))+'"><div class="tw fam"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'<th style="width:1%"></th></tr></thead><tbody>'+
  (R.length?R.map((r,i)=>'<tr>'+cols.map(c=>'<td>'+cellIn(k,i,c,r[c[0]])+'</td>').join('')+'<td><button type="button" class="icb" data-lwdel="'+k+'" data-i="'+i+'" aria-label="Remove row">'+ic('trash',15)+'</button></td></tr>').join(''):'<tr><td colspan="'+(cols.length+1)+'" class="mut small" style="text-align:center">'+esc(hint)+'</td></tr>')+
  '</tbody></table></div><div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn sm" data-lwadd="'+k+'">'+ic('plus',14)+' '+esc(addLbl)+'</button></div>'+(S.drawer&&S.drawer.err&&S.drawer.err[k]?'<span class="err">'+S.drawer.err[k]+'</span>':'')+'</div>'}
function cellIn(k,i,c,v){const a=' data-lw="'+k+'" data-i="'+i+'" data-c="'+c[0]+'" aria-label="'+esc(c[1])+'"';
 if(c[2]==='sel')return '<select'+a+'><option value=""></option>'+c[3].map(o=>'<option'+(o===v?' selected':'')+'>'+o+'</option>').join('')+'</select>';
 if(c[2]==='ref'){const O=refRows(c[3]);return '<input list="dl_'+c[0]+'"'+a+' value="'+esc(v||'')+'"><datalist id="dl_'+c[0]+'">'+O.slice(0,1000).map(o=>'<option value="'+esc(o.nama)+'">').join('')+'</datalist>'}
 if(c[2]==='date')return '<input type="date"'+a+' value="'+esc(v||'')+'">';
 if(c[2]==='num')return '<input type="number" step="any"'+a+' value="'+esc(v||'')+'" style="width:90px">';
 if(c[2]==='chk')return '<input type="checkbox"'+a+(v?' checked':'')+'>';
 return '<input'+a+' value="'+esc(v||'')+'">'}
const EDU_C=[['jenjang','Level','sel',EDU_L],['inst','Institution','ref','/institusi_pendidikan'],['jurusan','Major','ref','/jurusan_pendidikan'],['mulai','Start Year','num'],['lulus','Graduation Year','num'],['terakhir','Highest','chk']];
const EXP_C=[['pers','Company'],['jab','Position'],['mulai','From','date'],['akhir','To','date'],['alasan','Reason for Leaving']];
function lwSync(k){const h=document.getElementById('f_'+k);if(!h)return [];const R=jrows(h.value);document.querySelectorAll('[data-lw="'+k+'"]').forEach(el=>{const r=R[+el.dataset.i];if(!r)return;r[el.dataset.c]=el.type==='checkbox'?el.checked:el.value});h.value=JSON.stringify(R);return R}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.lw){const R=lwSync(t.dataset.lw);if(t.dataset.c==='terakhir'&&t.checked){R.forEach((r,i)=>r.terakhir=i===+t.dataset.i);document.getElementById('f_'+t.dataset.lw).value=JSON.stringify(R);document.querySelectorAll('[data-lw="education"][data-c="terakhir"]').forEach(x=>x.checked=+x.dataset.i===+t.dataset.i)}}});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-lwadd],[data-lwdel]');if(!a)return;const k=a.dataset.lwadd||a.dataset.lwdel,R=lwSync(k);
 if(a.dataset.lwadd)R.push(k==='education'?{jenjang:'',inst:'',jurusan:'',mulai:'',lulus:'',ipk:'',terakhir:!R.length}:{pers:'',jab:'',mulai:'',akhir:'',alasan:''});else R.splice(+a.dataset.i,1);
 const st=S.drawer.vals&&S.drawer.vals.__status;S.drawer.vals=readForm();S.drawer.vals[k]=JSON.stringify(R);if(st)S.drawer.vals.__status=st;render()});
function salaryWidget(cur){const t=refFind('/template_gaji',cur.salary_tpl),items=t?tplItems(t):[];let A={};try{A=JSON.parse(cur.allow||'{}')}catch(x){}
 if(!cur.kode_perusahaan)return '<div class="lbl full"><span>Salary Components</span><div class="mut small">Choose the Company first.</div></div>';
 if(!t)return '<div class="lbl full"><span>Salary Components</span><input type="hidden" id="f_allow" name="allow" value="{}"><div class="mut small">Choose a Salary Template to load its components.</div></div>';
 const basic=items.find(k=>BASIC.includes(k))||items[0];
 return '<div class="lbl full"><span>Salary Components — '+esc(t.nama)+'</span><input type="hidden" id="f_allow" name="allow" value="'+esc(JSON.stringify(A))+'"><div class="tw fam"><table><thead><tr><th>Component</th><th>Type</th><th style="width:220px">Amount (Rp)</th></tr></thead><tbody>'+
  items.map(k=>{const kc=refFind('/komponen_gaji',k)||{};return '<tr><td><b>'+esc(kc.nama||k)+'</b>'+(k===basic?' <span class="req">*</span>':'')+'</td><td class="mut small">'+esc(kc.type||'')+'</td><td><input data-money type="number" min="0" step="any" inputmode="decimal" data-allow="'+esc(k)+'" value="'+esc(A[k]==null?'':A[k])+'" aria-label="Amount of '+esc(kc.nama||k)+'"'+(k===basic&&S.drawer&&S.drawer.err&&S.drawer.err.allow?' aria-invalid="true"':'')+'></td></tr>'}).join('')+
  '</tbody></table></div>'+(S.drawer&&S.drawer.err&&S.drawer.err.allow?'<span class="err">'+S.drawer.err.allow+'</span>':'')+'</div>'}
const _inp21b=inp;inp=function(f,v,err){
 if(isNE()){const cur=drawerCur();
  if(f.k==='salary_tpl'){const T=tplsForCompany(cur.kode_perusahaan);if(!v&&T.length===1)v=T[0].kode;
   return '<label class="lbl" for="f_salary_tpl"><span>Salary Template <span class="req">*</span></span><select id="f_salary_tpl" name="salary_tpl"'+(err?' aria-invalid="true"':'')+(cur.kode_perusahaan?'':' disabled')+'><option value="">'+(cur.kode_perusahaan?'Select':'Choose the Company first')+'</option>'+T.map(t=>'<option value="'+esc(t.kode)+'"'+(t.kode===v?' selected':'')+'>'+esc(t.nama)+(t.kode_perusahaan?'':' (all companies)')+'</option>').join('')+'</select>'+(err?'<span class="err">'+err+'</span>':'<span class="mut small">Templates of '+esc(nmOf('/perusahaan',cur.kode_perusahaan)||'the company')+'</span>')+'</label>'}
  if(f.k==='allow')return salaryWidget(Object.assign({},cur,{salary_tpl:cur.salary_tpl||((tplsForCompany(cur.kode_perusahaan).length===1)?tplsForCompany(cur.kode_perusahaan)[0].kode:'')}));
  if(f.k==='bpjs_kes_reason'){if(cur.bpjs_kes!=='No')return '';return _inp21b(Object.assign({},f,{req:true}),v,err)}
  if(f.k==='education')return listWidget('education',v,EDU_C,'Education','No education yet. Add each level (e.g. S1 and S2) and tick the highest.','Add education');
  if(f.k==='experience')return listWidget('experience',v,EXP_C,'Work Experience'+(cur.is_fresh_graduate==='Yes'?' (optional — fresh graduate)':''),cur.is_fresh_graduate==='Yes'?'Optional for a fresh graduate.':'Add every previous employer.','Add work experience');}
 return _inp21b(f,v,err)};
const _validate21b=validate;validate=function(route,vals,id){const E=_validate21b(route,vals,id)||{};
 if(route==='/new_employee'){if(!vals.salary_tpl&&vals.kode_perusahaan){const T=tplsForCompany(vals.kode_perusahaan);if(T.length===1)vals.salary_tpl=T[0].kode}
  if(!vals.salary_tpl)E.salary_tpl='Salary Template is required';
  else{const t=refFind('/template_gaji',vals.salary_tpl),items=t?tplItems(t):[],basic=items.find(k=>BASIC.includes(k))||items[0];let A={};try{A=JSON.parse(vals.allow||'{}')}catch(x){}
   /* 0 when the Employee Type allows it (Basic Salary May Be 0, e.g. Magang; the user, 12-12-2026) */
   if(basic&&!(+A[basic]>0)&&(refFind('/tipe_karyawan',vals.kode_tipe_karyawan)||{}).zero_basic==='Yes'){A[basic]=0;vals.allow=JSON.stringify(A)}
   if(basic&&!(+A[basic]>0)&&A[basic]!==0)E.allow=(nmOf('/komponen_gaji',basic)||'Basic Salary')+' is required';else vals.upah=+A[basic]||0}
  if(vals.bpjs_kes==='No'&&!vals.bpjs_kes_reason)E.bpjs_kes_reason='Choose why the employee is not registered';
  if(vals.tipe_rekrut!=='Rehire'&&vals.is_fresh_graduate!=='Yes'&&pol('emp').ne_exp!=='No'&&!jrows(vals.experience).some(r=>r.pers))E.experience='Add at least one work experience (not needed for a fresh graduate)';
  const ed=jrows(vals.education);if(ed.length&&!ed.some(r=>r.terakhir))E.education='Tick the highest education'}
 return E};
(function(){const c=CFG['/new_employee'],op=c.onPost;c.onPost=r=>{const out=op(r),e=empBy(r.nik_manual)||EMP().slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(!e)return out;const X=pmX(e.nik);
 const ed=jrows(r.education);if(ed.length)X.education=ed.map(x=>({tipe:'Formal',jenjang:x.jenjang,jurusan:x.jurusan,inst:x.inst,kota:'',lulus:x.lulus,ipk:x.ipk,hasil:'Graduated',terakhir:x.terakhir?'Yes':'No'}));
 const ex=jrows(r.experience).filter(x=>x.pers);if(ex.length)X.jobexp=ex.map(x=>({pers:x.pers,jab:x.jab,mulai:x.mulai,akhir:x.akhir,gaji_awal:'',gaji_akhir:'',alasan:x.alasan,kota:''}));
 if(r.salary_tpl){DB['/employee_template_gaji']=DB['/employee_template_gaji']||[]}
 return out}})();
/* a rehire brings the former education and work history */
document.addEventListener('change',e=>{if(!isNE()||e.target.name!=='nik_rehire'||!e.target.value)return;setTimeout(()=>{const X=pmX(e.target.value),V_=S.drawer&&S.drawer.vals;if(!V_||pol('emp').rh_edu!=='Yes')return;
 V_.education=JSON.stringify((X.education||[]).map(x=>({jenjang:x.jenjang,inst:x.inst,jurusan:x.jurusan,mulai:'',lulus:x.lulus,ipk:x.ipk,terakhir:x.terakhir==='Yes'})));
 V_.experience=JSON.stringify((X.jobexp||[]).map(x=>({pers:x.pers,jab:x.jab,mulai:x.mulai,akhir:x.akhir,alasan:x.alasan||''})));render()},0)});

/* ---------- start-up: default PCN rules once the data is loaded ---------- */
const _load21=load;load=function(){const r=_load21.apply(this,arguments);if(r)pcnSeed();return r};
const _seedAll21=seedAll;seedAll=function(){const r=_seedAll21.apply(this,arguments);pcnSeed();return r};

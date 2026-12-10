/* ===== Compile batch 24 Nov: searchable masters, friendly dates, full new-hire form, rehire, drafts ===== */

/* ---------- A. searchable picker for long master lists (> 25 rows) ---------- */
const RPOPT={};
function rpPick(f,v,opts,err,extra){const id='f_'+f.k,cur=opts.find(o=>String(o[0])===String(v));RPOPT[f.k]=opts;
 return '<label class="lbl" for="'+id+'_q"><span>'+esc(en(f.l))+(f.req?' <span class="req" aria-hidden="true">*</span>':'')+'</span>'+
  '<div class="rp" data-rp="'+f.k+'"><input type="hidden" id="'+id+'" name="'+f.k+'" value="'+esc(v==null?'':v)+'">'+
  '<div class="rp-box'+(extra&&extra.lock?' lock':'')+'">'+ic('srch',16)+'<input class="rp-q" id="'+id+'_q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="'+id+'_lb" autocomplete="off" placeholder="'+esc(extra&&extra.ph||'Type to search '+en(f.l).replace(/\*|\(.*\)/g,'').trim().toLowerCase()+'…')+'" value="'+esc(cur?cur[1]:'')+'"'+(err?' aria-invalid="true"':'')+(extra&&extra.lock?' disabled':'')+'>'+
  (v?'<button type="button" class="rp-x" data-rpclr="'+f.k+'" aria-label="Clear '+esc(en(f.l))+'">'+ic('x',14)+'</button>':'')+'</div>'+
  '<div class="rp-lb" id="'+id+'_lb" role="listbox" hidden></div></div>'+(extra&&extra.hint?'<span class="mut small">'+extra.hint+'</span>':'')+(err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</label>'}
function rpRender(box){const k=box.dataset.rp,q=box.querySelector('.rp-q'),lb=box.querySelector('.rp-lb'),O=RPOPT[k]||[],s=(q.value===q.dataset.sel?'':q.value).toLowerCase().trim(),T=s.split(/\s+/).filter(Boolean);
 const R=O.filter(o=>{const t=(o[0]+' '+o[1]).toLowerCase();return T.every(x=>t.includes(x))});box._i=Math.min(box._i||0,Math.max(0,Math.min(R.length,50)-1));
 lb.innerHTML=(R.length?R.slice(0,50).map((o,i)=>'<div class="rp-o'+(i===box._i?' on':'')+'" role="option" id="'+k+'_ro'+i+'" aria-selected="'+(i===box._i)+'" data-rpv="'+esc(o[0])+'"><div style="min-width:0"><b>'+esc(o[1])+'</b>'+(String(o[1]).includes(o[0])?'':' <span class="mut small">'+esc(o[0])+'</span>')+'</div></div>').join(''):'<div class="rp-none mut small">No match for “'+esc(q.value)+'”</div>')+
  '<div class="rp-foot mut small">'+(R.length>50?'Showing 50 of '+R.length.toLocaleString('id-ID')+' — keep typing':R.length+' option(s)')+' · ↑↓ Enter</div>';lb.hidden=false;q.setAttribute('aria-expanded','true')}
function rpClose(box){const lb=box.querySelector('.rp-lb'),q=box.querySelector('.rp-q'),h=box.querySelector('input[type=hidden]'),o=(RPOPT[box.dataset.rp]||[]).find(x=>String(x[0])===String(h.value));lb.hidden=true;q.setAttribute('aria-expanded','false');q.value=o?o[1]:'';q.dataset.sel=q.value}
function rpChoose(box,v){const h=box.querySelector('input[type=hidden]');h.value=v;rpClose(box);window.__epQuiet=true;h.dispatchEvent(new Event('change',{bubbles:true}))}
window.rpSet=(k,v)=>{const b=document.querySelector('[data-rp="'+k+'"]');if(b)rpChoose(b,v);else{const s=document.getElementById('f_'+k);if(s){s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}}};
document.addEventListener('focusin',e=>{const q=e.target;if(!q.classList||!q.classList.contains('rp-q'))return;if(window.__epQuiet){window.__epQuiet=false;q.dataset.sel=q.value;return}const b=q.closest('.rp');q.dataset.sel=q.value;q.select();b._i=0;rpRender(b)},true);
document.addEventListener('input',e=>{const q=e.target;if(q.classList&&q.classList.contains('rp-q')){const b=q.closest('.rp');b._i=0;rpRender(b)}});
document.addEventListener('keydown',e=>{const q=e.target;if(!q.classList||!q.classList.contains('rp-q'))return;const b=q.closest('.rp'),o=b.querySelectorAll('.rp-o');
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();b._i=((b._i||0)+(e.key==='ArrowDown'?1:-1)+o.length)%Math.max(1,o.length);rpRender(b)}else if(e.key==='Enter'){e.preventDefault();const x=o[b._i||0];if(x)rpChoose(b,x.dataset.rpv)}else if(e.key==='Escape'){e.stopPropagation();rpClose(b)}});
document.addEventListener('mousedown',e=>{const o=e.target.closest&&e.target.closest('[data-rpv]');if(o){e.preventDefault();rpChoose(o.closest('.rp'),o.dataset.rpv);return}
 const x=e.target.closest&&e.target.closest('[data-rpclr]');if(x){e.preventDefault();const b=x.closest('.rp');rpChoose(b,'');return}
 document.querySelectorAll('.rp').forEach(b=>{if(!b.contains(e.target)&&!b.querySelector('.rp-lb').hidden)rpClose(b)})});

/* ---------- B. friendly date entry: type 01122026 / 1/12/2026 / 1 des 2026, or pick from calendar ---------- */
const DTMON={jan:1,feb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,agt:8,aug:8,sep:9,okt:10,oct:10,nov:11,des:12,dec:12};
function dtParse(s){s=String(s||'').trim().toLowerCase();if(!s)return '';let m;
 if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))return dtOk(+m[1],+m[2],+m[3]);
 if(m=s.match(/^(\d{2})(\d{2})(\d{4})$/))return dtOk(+m[3],+m[2],+m[1]);
 if(m=s.match(/^(\d{1,2})[\/.\-\s](\d{1,2})[\/.\-\s](\d{2,4})$/))return dtOk(yy(m[3]),+m[2],+m[1]);
 if(m=s.match(/^(\d{1,2})[\s\-\/]*([a-z]{3})[a-z]*[\s\-\/]*(\d{2,4})$/)){const mo=DTMON[m[2]];if(mo)return dtOk(yy(m[3]),mo,+m[1])}return null}
const yy=y=>y.length===2?(+y>50?1900:2000)+ +y:+y;
function dtOk(y,m,d){const t=new Date(y,m-1,d);return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d?y+'-'+p2(m)+'-'+p2(d):null}
const dtShow=iso=>iso&&/^\d{4}-\d\d-\d\d$/.test(iso)?iso.slice(8,10)+'-'+iso.slice(5,7)+'-'+iso.slice(0,4):'';
function dtPick(f,v,err){const id='f_'+f.k;v=v||'';
 return '<label class="lbl" for="'+id+'"><span>'+esc(en(f.l))+(f.req?' <span class="req" aria-hidden="true">*</span>':'')+'</span><div class="dt" data-dt="'+f.k+'" data-fv="'+esc(v)+'">'+
  '<input type="hidden" name="'+f.k+'" id="'+id+'_v" value="'+esc(v)+'"><input class="dt-t" id="'+id+'" inputmode="numeric" autocomplete="off" placeholder="dd-mm-yyyy" value="'+esc(dtShow(v))+'"'+(err?' aria-invalid="true" aria-describedby="'+id+'_e"':'')+(f.req?' aria-required="true"':'')+'>'+
  '<span class="dt-h mut small" aria-live="polite">'+(v?esc(dfmt(v)):'')+'</span>'+
  '<button type="button" class="dt-today" data-dttoday="'+f.k+'">Today</button><button type="button" class="dt-cal" data-dtcal="'+f.k+'" aria-label="Open calendar">'+ic('cal',16)+'</button><input type="date" class="dt-nat" tabindex="-1" aria-hidden="true" value="'+esc(v)+'"></div>'+
  (err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</label>'}
function dtSet(box,iso,fire){const h=box.querySelector('input[type=hidden]'),t=box.querySelector('.dt-t'),hint=box.querySelector('.dt-h'),old=h.value;h.value=iso;box.querySelector('.dt-nat').value=iso;t.removeAttribute('aria-invalid');hint.textContent=iso?dfmt(iso):'';hint.classList.remove('bad');if(fire&&box.dataset.fv!==iso){window.__dtPrev=box.dataset.fv;box.dataset.fv=iso;h.dispatchEvent(new Event('change',{bubbles:true}))}}
document.addEventListener('input',e=>{const t=e.target;if(t.classList&&t.classList.contains('dt-t')){const b=t.closest('.dt'),v=dtParse(t.value);if(v===null){b.querySelector('.dt-h').textContent=t.value.length>=6?'Not a valid date':'';b.querySelector('.dt-h').classList.toggle('bad',t.value.length>=6);if(t.value.length>=6)t.setAttribute('aria-invalid','true')}else{b.querySelector('input[type=hidden]').value=v;const hn=b.querySelector('.dt-h');hn.textContent=v?dfmt(v):'';hn.classList.remove('bad');t.removeAttribute('aria-invalid')}}});
document.addEventListener('focusout',e=>{const t=e.target;if(t.classList&&t.classList.contains('dt-t')){const b=t.closest('.dt'),v=dtParse(t.value);if(v!==null){t.value=dtShow(v);dtSet(b,v,true)}}});
document.addEventListener('change',e=>{const n=e.target;if(n.classList&&n.classList.contains('dt-nat')){const b=n.closest('.dt');b.querySelector('.dt-t').value=dtShow(n.value);dtSet(b,n.value,true)}});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-dtcal]');if(c){const n=c.parentNode.querySelector('.dt-nat');try{n.showPicker()}catch(x){n.focus();n.click()}return}
 const t=e.target.closest&&e.target.closest('[data-dttoday]');if(t){const b=t.closest('.dt');b.querySelector('.dt-t').value=dtShow(TODAY);dtSet(b,TODAY,true)}});

/* ---------- C. New Employee: complete new-hire form (Blue / Crystal) ---------- */
const NE=CFG['/new_employee'];
NE.F=pform('Recruitment Type*#tipe_rekrut:sel=New Hire,Rehire|Previous Employee (Rehire)#nik_rehire:emp|Manual NIK#nik_manual|Full Name*#nama|Gender*#jekel:sel=Male,Female|Place of Birth*:ref=/kota>kode_kota|Date of Birth*#tanggal_lahir:date|Marital Status*:ref=/status_pernikahan>kode_status_pernikahan|Religion*:ref=/agama>kode_agama|Nationality*:ref=/negara>kode_negara|Ethnicity:ref=/etnis>kode_etnis|Blood Type#golongan_darah:sel=A,B,AB,O|Foreign Labour#tenaga_asing:bool'+
 '|ID Card Type#id_type:sel=KTP,Passport,KITAS|ID Card Number#no_ktp|Valid Until#ktp_valid:date|KTP Address*#ktp_address:area|NPWP#npwp'+
 '|Domicile same as KTP address#same_addr:sel=No,Yes|Domicile Address*#domicile_address:area|Self Phone Number|Work Phone Number|Personal Email:email|Work Email:email|Emergency Contact Name#emg_name|Emergency Contact Relation#emg_rel:sel=Spouse,Parent,Sibling,Child,Relative,Other|Emergency Contact Phone#emg_phone'+
 '|Family Members#family'+
 '|Company*:ref=/perusahaan>kode_perusahaan|Work Location*:ref=/lokasi>kode_lokasi_fisik|Payroll Location*:ref=/lokasi>kode_lokasi_payroll|Department*:ref=/department>kode_department|Job Title*:ref=/posisi>kode_posisi|Job Level*:ref=/tingkat_jabatan>kode_tingkat_jabatan|Employee Type*:ref=/tipe_karyawan>kode_tipe_karyawan|Join Date*#tanggal_bergabung:date|Start Date*#tanggal_awal:date|Start Contract*#kontrak_awal:date|End Contract#tanggal_akhir:date|Point of Hire (POH)#poh:ref=/kota>poh,poh_name|Homebase Location#homebase:ref=/lokasi|Direct Superior#atasan|Fresh Graduate#is_fresh_graduate:bool'+
 '|Basic Salary#upah:money|Fixed Allowances#allow|Bank:ref=/bank>kode_bank|Account Number#no_rekening|Account Holder Name#nama_rekening|PTKP Status#ptkp:sel=TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3|BPJS Kesehatan#bpjs_kes:sel=Yes,No|BPJS Ketenagakerjaan Template#bpjs_tk_tpl:ref=/bpjs_tk'+
 '|Highest Education#edu_level:sel=SD,SMP,SMA/SMK,D3,D4,S1,S2,S3|Institution#edu_inst:ref=/institusi_pendidikan>edu_inst,edu_inst_name|Major#edu_major:ref=/jurusan_pendidikan>edu_major,edu_major_name|Graduation Year#edu_year:num|Last Employer#exp_company|Last Position#exp_position|Years of Experience#exp_years:num');
NE.sec={tipe_rekrut:'1 · Personal Information',id_type:'2 · Identity Card',same_addr:'3 · Contact & Address',family:'4 · Family',kode_perusahaan:'5 · Employment',upah:'6 · Salary & Payroll',edu_level:'7 · Education & Experience'};
NE.xk=NE.F.map(f=>f.k).filter(k=>!NE.C.some(c=>c.k===k));
if(typeof DYN_K!=='undefined')DYN_K.push('tipe_rekrut','nik_rehire','kode_department','kode_lokasi_fisik','tanggal_bergabung','kode_perusahaan','kode_status_pernikahan','same_addr','family','ktp_address');
const isNE=()=>S.drawer&&S.drawer.r==='/new_employee'&&!S.modal;
const termEmps=()=>{const R=pol('emp').rh_elig==='Yes'?new Set((DB['/employee_termination']||[]).filter(t=>t.rehire==='Yes').map(t=>t.nik)):null;return EMP().filter(e=>e.status!=='Active'&&(!R||R.has(e.nik)))};
const famRows=v=>{try{return JSON.parse(v||'[]')}catch(e){return []}};
const nDeps=fam=>famRows(fam).filter(x=>x.tanggungan==='Yes').length;
function famWidget(v){const R=famRows(v);
 return '<div class="lbl full"><span>Family Members <span class="mut small" style="font-weight:400">(spouse & children are used for PTKP and BPJS)</span></span><input type="hidden" id="f_family" name="family" value="'+esc(JSON.stringify(R))+'">'+
  '<div class="tw fam"><table><thead><tr><th>Relation</th><th>Name</th><th>Gender</th><th>Date of Birth</th><th>Dependent</th><th style="width:1%"></th></tr></thead><tbody>'+
  R.map((r,i)=>'<tr><td><select data-fam="'+i+'.rel" aria-label="Relation">'+['Spouse','Child','Father','Mother','Sibling'].map(o=>'<option'+(r.rel===o?' selected':'')+'>'+o+'</option>').join('')+'</select></td><td><input data-fam="'+i+'.nama" value="'+esc(r.nama||'')+'" aria-label="Name" style="text-transform:uppercase"></td><td><select data-fam="'+i+'.jk" aria-label="Gender">'+['Male','Female'].map(o=>'<option'+(r.jk===o?' selected':'')+'>'+o+'</option>').join('')+'</select></td><td><input type="date" data-fam="'+i+'.tgl" value="'+esc(r.tgl||'')+'" aria-label="Date of birth"></td><td><select data-fam="'+i+'.tanggungan" aria-label="Dependent">'+['Yes','No'].map(o=>'<option'+(r.tanggungan===o?' selected':'')+'>'+o+'</option>').join('')+'</select></td><td><button type="button" class="icb" data-famdel="'+i+'" aria-label="Remove family member">'+ic('trash',15)+'</button></td></tr>').join('')+
  (R.length?'':'<tr><td colspan="6" class="mut small" style="text-align:center">No family member yet.</td></tr>')+'</tbody></table></div><div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn sm" data-famadd="Spouse">+ Spouse</button><button type="button" class="btn sm" data-famadd="Child">+ Child</button><button type="button" class="btn sm" data-famadd="Mother">+ Other</button></div></div>'}
function famSync(){const h=document.getElementById('f_family');if(!h)return null;const R=famRows(h.value);document.querySelectorAll('[data-fam]').forEach(el=>{const [i,k]=el.dataset.fam.split('.');if(R[+i])R[+i][k]=k==='nama'?el.value.toUpperCase():el.value});h.value=JSON.stringify(R);return R}
function famRerender(R){const st=S.drawer.vals&&S.drawer.vals.__status;S.drawer.vals=readForm();S.drawer.vals.family=JSON.stringify(R);if(st)S.drawer.vals.__status=st;render()}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-famadd]');if(a){const R=famSync()||[];R.push({rel:a.dataset.famadd,nama:'',jk:a.dataset.famadd==='Mother'?'Female':'Male',tgl:'',tanggungan:a.dataset.famadd==='Mother'?'No':'Yes'});famRerender(R);return}
 const d=e.target.closest&&e.target.closest('[data-famdel]');if(d){const R=famSync()||[];R.splice(+d.dataset.famdel,1);famRerender(R)}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.fam!==undefined)famSync()});
function allowWidget(v,cur){const e={kode_perusahaan:cur.kode_perusahaan},t=cur.kode_perusahaan?tplForCompany(cur.kode_perusahaan):null,items=t?tplItems(t).filter(k=>!/^(I01|GP)$/.test(k)):[];let A={};try{A=JSON.parse(v||'{}')}catch(x){}
 return '<div class="lbl full"><span>Salary Template & Fixed Allowances</span><input type="hidden" id="f_allow" name="allow" value="'+esc(JSON.stringify(A))+'">'+
  (!cur.kode_perusahaan?'<div class="mut small">Choose the Company first — the salary template follows the company.</div>':!t?'<div class="mut small">No salary template set up for this company. Create one in Payroll › Salary Template Designer.</div>':
   '<div class="tplbar"><span class="chip">'+esc(t.nama)+' · '+esc(t.nama_perusahaan||'All companies')+'</span><span class="mut small">'+(items.length?'Fill the fixed allowances of this template (optional).':'This template has only Basic Salary.')+'</span></div>'+
   (items.length?'<div class="algrid">'+items.map(k=>'<label class="lbl"><span>'+esc(nmOf('/komponen_gaji',k))+'</span><input data-money type="number" min="0" step="any" data-allow="'+esc(k)+'" value="'+esc(A[k]||'')+'" inputmode="decimal"></label>').join('')+'</div>':''))+'</div>'}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.allow){const h=document.getElementById('f_allow');let A={};try{A=JSON.parse(h.value||'{}')}catch(x){}const v=e.target.value;if(v==='')delete A[e.target.dataset.allow];else A[e.target.dataset.allow]=+v;h.value=JSON.stringify(A)}});
function ptkpSuggest(cur){const mar=/SP001|^K$/.test(cur.kode_status_pernikahan||'')||/^nikah$/i.test(nmOf('/status_pernikahan',cur.kode_status_pernikahan)||''),n=Math.min(3,nDeps(cur.family)-(mar?famRows(cur.family).filter(x=>x.rel==='Spouse'&&x.tanggungan==='Yes').length:0));return (mar?'K/':'TK/')+Math.max(0,n)}
function posOptsForDept(cur){const T=(DB['/trn_posisi']||[]).filter(x=>x.kode_department===cur.kode_department),byLoc=T.filter(x=>x.kode_lokasi===cur.kode_lokasi_fisik),use=byLoc.length?byLoc:T;const codes=[...new Set(use.map(x=>x.kode_posisi))];return codes.map(c=>{const p=refFind('/posisi',c);return [c,p?p.nama:c]})}
function typeWord(code){const t=refFind('/tipe_karyawan',code)||{},n=String(t.nama||'').toLowerCase();if(/probation/.test(n))return 'Probation';if(/contract|kontrak/.test(n))return 'Contract';return n?n.replace(/\b\w/g,x=>x.toUpperCase()):'Contract'}

/* inp wrapper: pickers, conditional fields and new-hire widgets */
const _inp19=inp;inp=function(f,v,err){
 if(isNE()){const cur=drawerCur();
  if(f.k==='nik_rehire'){if(cur.tipe_rekrut!=='Rehire')return '';const L=termEmps();const h=empPick(f,v||'',' id="f_nik_rehire" name="nik_rehire"',err);
   return '<div class="lbl full rh"><span>Previous Employee (Rehire) <span class="req">*</span></span>'+h.replace('Type employee ID, name, job title or company…','Type the former employee ID or name…')+'<span class="mut small">'+L.length+' former employee(s)'+(pol('emp').rh_elig==='Yes'?' marked eligible for rehire':'')+'. Personal data is copied as set in Personnel Policy › Rehire.</span>'+(err?'<span class="err">'+err+'</span>':'')+'</div>'}
  if(f.k==='family')return famWidget(v);
  if(f.k==='allow')return allowWidget(v,cur);
  if(f.k==='atasan')return '<div class="lbl"><span>Direct Superior</span>'+empPick(f,v||'',' id="f_atasan" name="atasan"')+'</div>';
  if(f.k==='nama'){const h=_inp19(f,v,err);return h.replace('<input','<input style="text-transform:uppercase" autocapitalize="characters"')}
  if(f.k==='domicile_address'&&cur.same_addr==='Yes')return '<label class="lbl full"><span>Domicile Address</span><textarea id="f_domicile_address" name="domicile_address" readonly class="ro">'+esc(cur.ktp_address||'')+'</textarea><span class="mut small">Same as KTP address</span></label>';
  if(f.k==='tanggal_awal'&&!v)v=cur.tanggal_bergabung||'';
  if(f.k==='kontrak_awal'&&!v&&typeMonths(cur.kode_tipe_karyawan))v=cur.tanggal_awal||cur.tanggal_bergabung||'';
  if(f.k==='ptkp'&&!v)v=ptkpSuggest(cur);
  if(f.k==='bpjs_kes'&&!v)v='Yes';
  if(f.k==='kode_posisi'){if(!cur.kode_department)return rpPick(f,'',[],err,{lock:1,ph:'Select a department first'});const O=posOptsForDept(cur);
   return rpPick(f,O.some(o=>o[0]===v)?v:'',O,err,{hint:O.length?O.length+' job title(s) mapped to this department':'No job title is mapped to this department yet — add it in Organization › Job Title by Department.'})}
  if(f.k==='kontrak_awal'||f.k==='tanggal_akhir'){const m=typeMonths(cur.kode_tipe_karyawan);if(!m)return '';const w=typeWord(cur.kode_tipe_karyawan);
   if(f.k==='tanggal_akhir'&&!v&&cur.kontrak_awal)v=contractEndOf(cur.kontrak_awal,m);if(f.k==='tanggal_akhir'&&!v&&!cur.kontrak_awal&&(cur.tanggal_awal||cur.tanggal_bergabung))v=contractEndOf(cur.tanggal_awal||cur.tanggal_bergabung,m);
   return dtPick(Object.assign({},f,{req:true,l:(f.k==='kontrak_awal'?'Start ':'End ')+w+(f.k==='tanggal_akhir'?' ('+m+' months)':'')}),v,err)}}
 if(f.type==='date'&&!S.modal&&S.drawer)return dtPick(f,v,err);
 if(f.type==='ref'&&!S.modal&&S.drawer){const O=optsFor(f,v);if(O.length>25)return rpPick(f,v,O,err)}
 return _inp19(f,v,err)};
const _epRender19=epRender;epRender=function(box){if(box.dataset.ep==='nik_rehire'){const s=epList;epList=termEmps;try{return _epRender19(box)}finally{epList=s}}return _epRender19(box)};
/* after the 09 wrapper re-renders on type change, date inputs inside its contract block become pickers too */
const _drawer19=drawerHtml;drawerHtml=function(){let h=_drawer19();const D=S.drawer;
 if(D&&D.r==='/new_employee'&&h.includes('id="frm"')){let i=0;h=h.replace(/<div class="fsec">([^<]*)<\/div>/g,(m,t)=>'<div class="fsec" id="nesec'+(i++)+'">'+t+'</div>');
  const nav='<nav class="nenav" aria-label="Form sections">'+Object.values(NE.sec).map((t,j)=>'<button type="button" data-nesec="'+j+'">'+esc(t)+'</button>').join('')+'<button type="button" class="rev" data-act="nereview">Review</button></nav>';
  h=h.replace('<div class="db">','<div class="db">'+nav)}
 if(D&&D.restored)h=h.replace('<div class="db">','<div class="db"><div class="banner" style="margin-bottom:12px">'+ic('undo',16)+'<span>Restored your unsaved entry from '+esc(D.restored)+'. <button class="lnk" data-act="drdiscard">Start empty instead</button></span></div>');
 if(D&&TRX[D.r]&&h.includes('id="frm"'))h=h.replace(/(<div class="df">[\s\S]*?)(<button[^>]*data-act="save")/,'$1'+B('Save as Draft','drsave',{i:'file'}).replace('<button','<button style="margin-right:auto"')+'$2');
 return h};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nesec]');if(b){const s=document.getElementById('nesec'+b.dataset.nesec);if(s)s.scrollIntoView({behavior:'smooth',block:'start'})}});
/* a list (family, identity cards, education, work experience) is kept as JSON: "[]" is empty, not filled */
const neFilled=x=>{if(x===''||x==null)return false;if(typeof x==='string'&&/^\s*\[/.test(x)){try{return JSON.parse(x).length>0}catch(e){}}return Array.isArray(x)?x.length>0:true};
/* the rule of Save (21-compile4.js): work experience is needed unless rehire, fresh graduate or the policy says No */
const neExpReq=v=>v.tipe_rekrut!=='Rehire'&&v.is_fresh_graduate!=='Yes'&&pol('emp').ne_exp!=='No';
ACT.nereview=()=>{const v=readForm();const groups=Object.entries(NE.sec),out=[];let gi=-1;NE.F.forEach(f=>{if(NE.sec[f.k]){gi++;out[gi]={t:NE.sec[f.k],ok:0,n:0,miss:[]}}if(!out[gi])return;if(['allow','nik_rehire'].includes(f.k))return;out[gi].n++;if(neFilled(v[f.k]))out[gi].ok++;else if(f.req||(f.k==='experience'&&neExpReq(v)))out[gi].miss.push(en(f.l))});
 S.drawer.vals=v;openModal({k:'info',w:560,t:'Review · '+esc(v.nama||'New Employee'),b:'<div class="nerv">'+out.map(g=>'<div class="nerv-r"><b>'+esc(g.t)+'</b><span class="chip'+(g.miss.length?' c-wa':' c-ok')+'">'+g.ok+' / '+g.n+' filled</span>'+(g.miss.length?'<div class="err small" style="width:100%">Required: '+g.miss.map(esc).join(', ')+'</div>':'')+'</div>').join('')+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">'+B('Back to form','mclose')+'</div>'})};

/* rehire: copy the former employee's data according to policy */
POLDEF.emp=Object.assign(POLDEF.emp,{rh_personal:'Yes',rh_identity:'Yes',rh_contact:'Yes',rh_family:'Yes',rh_edu:'Yes',rh_bank:'Yes',rh_tax:'No',rh_elig:'No'});
POLPAGES[0].tabs.push({l:'Rehire',f:'Copy personal data#rh_personal:sel=Yes,No|Copy identity card & address#rh_identity:sel=Yes,No|Copy contact & emergency contact#rh_contact:sel=Yes,No|Copy family members#rh_family:sel=Yes,No|Copy education & experience#rh_edu:sel=Yes,No|Copy bank account#rh_bank:sel=Yes,No|Copy PTKP & BPJS setting#rh_tax:sel=Yes,No|Only list former employees marked “Eligible for Rehire”#rh_elig:sel=Yes,No',use:'New Employee › Recruitment Type = Rehire. Employment data (company, job title, salary) is always entered new.'});
document.addEventListener('change',e=>{if(!isNE()||e.target.name!=='nik_rehire'||!e.target.value)return;const o=empBy(e.target.value)||EMP().find(x=>x.nik===e.target.value);if(!o)return;const p=pol('emp'),V=S.drawer.vals||{},X=pmX(o.nik),put=(k,v)=>{if(v!==undefined&&v!==null&&v!=='')V[k]=v};
 if(p.rh_personal==='Yes'){put('nama',o.nama);put('jekel',o.jenis_kelamin);put('tanggal_lahir',o.tanggal_lahir);put('kode_status_pernikahan',o.kode_status_pernikahan);put('kode_agama',o.kode_agama);put('kode_etnis',o.kode_etnis);put('golongan_darah',o.golongan_darah);put('kode_negara',(refRows('/negara').find(n=>n.nama===o.kewarganegaraan)||{}).kode||'INA');put('kode_kota',(refRows('/kota').find(k=>k.nama===o.tempat_lahir)||{}).kode)}
 if(p.rh_identity==='Yes'){const kt=(X.idcard||[]).find(c=>c.tipe==='KTP');put('id_type','KTP');put('no_ktp',kt&&kt.no);put('ktp_address',o.alamat_ktp);put('npwp',o.npwp)}
 if(p.rh_contact==='Yes'){put('domicile_address',o.alamat_domisili);put('self_phone_number',o.no_telp_1);put('personal_email',o.email_pribadi)}
 if(p.rh_family==='Yes')put('family',JSON.stringify((X.family||[]).map(f=>({rel:f.rel,nama:String(f.nama||'').toUpperCase(),jk:f.jk,tgl:f.tgl,tanggungan:f.tanggungan||'No'}))));
 if(p.rh_edu==='Yes'){const ed=(X.education||[]).slice(-1)[0],jx=(X.jobexp||[]).slice(-1)[0];if(ed){put('edu_level',ed.jenjang);put('edu_year',ed.lulus)}if(jx){put('exp_company',jx.pers);put('exp_position',jx.jab)}}
 if(p.rh_bank==='Yes'){const b=bankOf(o);put('kode_bank',(refRows('/bank').find(x=>x.nama===b.bank)||{}).kode);put('no_rekening',b.acc==='—'?'':b.acc);put('nama_rekening',o.nama)}
 if(p.rh_tax==='Yes'){const pt=(DB['/employee_ptkp']||[]).find(x=>x.nik===o.nik);put('ptkp',pt&&pt.mapped_ptkp_type)}
 V.nik_rehire=o.nik;V.tipe_rekrut='Rehire';S.drawer.vals=V;render();toast('Data of '+o.nama+' copied. Check it and fill in the new employment data.')});

/* validation: uppercase name, start date, NIK uniqueness, rehire */
const _validate19=validate;validate=function(route,vals,id){if(vals&&vals.nama&&['/new_employee'].includes(route))vals.nama=String(vals.nama).toUpperCase().replace(/\s+/g,' ').trim();
 if(route==='/new_employee'){if(!vals.tanggal_awal)vals.tanggal_awal=vals.tanggal_bergabung;if(vals.same_addr==='Yes')vals.domicile_address=vals.ktp_address}
 const E=_validate19(route,vals,id)||{};
 if(route==='/new_employee'){
  if(vals.tanggal_awal&&vals.tanggal_bergabung&&vals.tanggal_awal<vals.tanggal_bergabung)E.tanggal_awal='Start Date must be on or after the Join Date ('+dfmt(vals.tanggal_bergabung)+')';
  if(vals.kontrak_awal&&vals.tanggal_bergabung&&vals.kontrak_awal<vals.tanggal_bergabung)E.kontrak_awal='Start must be on or after the Join Date';
  /* a rehire without the former employee is allowed: then nothing of the old data is taken (decision of the user, 02-12-2026) */;
  const dup=nikDup(vals.nik_manual,id);if(dup)E.nik_manual=dup;
  if(vals.kode_posisi&&vals.kode_department&&posOptsForDept(vals).length&&!posOptsForDept(vals).some(o=>o[0]===vals.kode_posisi))E.kode_posisi='This job title is not mapped to the selected department'}
 return E};
function nikDup(n,id){n=String(n||'').trim();if(!n)return '';const e=EMP().find(x=>String(x.nik)===n);if(e)return 'NIK '+n+' is already used by '+e.nama+' ('+(e.status==='Active'?'Active':'Terminated')+')';
 const o=(DB['/new_employee']||[]).find(x=>String(x.nik_manual)===n&&String(x.id)!==String(id)&&!['Canceled','Rejected'].includes(x.status));return o?'NIK '+n+' is already reserved by new employee '+o.nama+' ('+(o.status==='Open'?'In Progress':o.status)+')':''}
document.addEventListener('input',e=>{if(e.target.id!=='f_nik_manual'||!isNE())return;const m=nikDup(e.target.value,S.drawer.id),lab=e.target.closest('.lbl');let s=lab.querySelector('.nikchk');if(!s){s=document.createElement('span');s.className='nikchk small';lab.appendChild(s)}s.textContent=e.target.value?(m||'✓ NIK '+e.target.value.trim()+' is available'):'';s.className='nikchk small '+(m?'err':'ok');e.target.setAttribute('aria-invalid',m?'true':'false')});

/* posting: carry everything into the employee record */
(function(){const op=NE.onPost;NE.onPost=r=>{const out=op(r),e=empBy(r.nik_manual)||EMP().slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(!e)return out;
 Object.assign(e,{nama:String(r.nama||e.nama).toUpperCase(),alamat_ktp:r.ktp_address||e.alamat_ktp,alamat_domisili:(r.same_addr==='Yes'?r.ktp_address:r.domicile_address)||e.alamat_domisili,npwp:r.npwp||e.npwp,poh:r.poh||'',poh_name:r.poh_name||'',atasan:r.atasan||'',no_telp_1:r.self_phone_number||e.no_telp_1,email_pribadi:r.personal_email||e.email_pribadi,email_kantor:r.work_email||e.email_kantor});
 if(+r.upah)e.upah=+r.upah;
 const X=pmX(e.nik);X.family=famRows(r.family).map(f=>({rel:f.rel,nama:f.nama,jk:f.jk,tmp:'',tgl:f.tgl,hidup:'Yes',kawin:'',kerja:'',pend:'',siswa:'No',tanggungan:f.tanggungan}));
 X.idcard=r.no_ktp?[{tipe:r.id_type||'KTP',no:r.no_ktp,penerbit:'',exp:r.ktp_valid||''}]:[];X.education=r.edu_level?[{tipe:'Formal',jenjang:r.edu_level,jurusan:r.edu_major_name||'',inst:r.edu_inst_name||'',kota:'',lulus:r.edu_year||'',ipk:'',hasil:'Graduated',terakhir:'Yes'}]:[];
 X.jobexp=r.exp_company?[{pers:r.exp_company,jab:r.exp_position||'',mulai:'',akhir:'',gaji_awal:'',gaji_akhir:'',alasan:'',kota:''}]:[];['training','language','exorg','skill','benefit','med','career','oattr','ostat','docs'].forEach(k=>X[k]=[]);
 if(r.emg_name)X.emergency=[{nama:r.emg_name,rel:r.emg_rel,telp:r.emg_phone}];if(r.kode_bank)X.bank=[{bank:nmOf('/bank',r.kode_bank),acc:r.no_rekening,name:r.nama_rekening||e.nama}];
 if(r.ptkp){DB['/employee_ptkp']=(DB['/employee_ptkp']||[]).filter(x=>x.nik!==e.nik);addRow('/employee_ptkp',{nik:e.nik,name:e.nama,marital:nmOf('/status_pernikahan',r.kode_status_pernikahan)+' / '+nDeps(r.family)+' dependents',start_date:e.tanggal_bergabung,mapped_ptkp_type:r.ptkp,mapping:'Matched'})}
 let A={};try{A=JSON.parse(r.allow||'{}')}catch(x){}Object.keys(A).forEach(k=>{if(+A[k])addRow('/salary_by_schedule',{nik:e.nik,nama:e.nama,kode_komponen_gaji:k,nama_komponen_gaji:nmOf('/komponen_gaji',k),upah_per_periode:+A[k],interval_per_periode:1,tanggal_awal:e.tanggal_bergabung,tanggal_akhir:'',status:'Posted'})});
 if(r.tipe_rekrut==='Rehire'&&r.nik_rehire){e.nik_lama=r.nik_rehire}
 return out}})();

/* ---------- D. Drafts + "save as draft?" when closing a filled form + autosave ---------- */
TSTAT.push(['Draft','Drafts','c-pr']);
Object.assign(IC,Object.fromEntries(Object.entries({file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'}).filter(([k])=>!IC[k])));
const _drOpenLock=/\(c\.tabs&&r\.status!=='Open'\)/;
drawerHtml=(function(prev){return function(){const D=S.drawer,r=D&&D.id?rowOf(D.r,D.id):null;if(r&&r.status==='Draft'){r.status='Open';try{return prev()}finally{r.status='Draft'}}return prev()}})(drawerHtml);
function drPut(D,v){const c=CFG[D.r];if(D.id){const r=rowOf(D.r,D.id);applyVals(c,r,v);r.status='Draft';r.updated_at=nowS()}else{const r={};applyVals(c,r,v);r.status='Draft';addRow(dsOf(D.r),r)}}
ACT.drsave=()=>{const D=S.drawer;if(!D)return;const v=readForm();delete v.__status;if(v.nama)v.nama=String(v.nama).toUpperCase();
 drPut(D,v);
 adClear(D.r);pst(D.r).ttab='Draft';S.drawer=null;S.modal=null;save();render();toast('Saved as draft. Click it in the list (status Drafts) to continue.')};
const _doSave19=doSave;doSave=function(){const D=S.drawer,r=D&&D.id?rowOf(D.r,D.id):null,wasDraft=r&&r.status==='Draft';if(wasDraft)r.status='Open';_doSave19();if(wasDraft&&S.drawer)r.status='Draft';if(D&&!S.drawer)adClear(D.r)};
const formDirty=()=>{const D=S.drawer;if(!D||!document.getElementById('frm')||D.__init==null)return false;try{return JSON.stringify(readForm())!==D.__init}catch(e){return false}};
function askClose(){const D=S.drawer,isT=!!TRX[D.r];S.modal={k:'info',w:460,t:'Leave this form?',b:'<p style="margin-top:0">You have unsaved changes in <b>'+esc(en(CFG[D.r].ti))+'</b>.</p><div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap">'+B('Keep editing','mclose')+B('Discard','drdiscard',{d:1})+(isT?B('Save as draft','drsavem',{p:1,i:'file'}):'')+'</div>',vals:readForm()};render()}
ACT.drsavem=()=>{const M=S.modal,D=S.drawer;S.modal=null;const v=M.vals;delete v.__status;if(v.nama)v.nama=String(v.nama).toUpperCase();drPut(D,v);adClear(D.r);pst(D.r).ttab='Draft';S.drawer=null;save();render();toast('Saved as draft.')};
ACT.drdiscard=()=>{const D=S.drawer;if(D)adClear(D.r);S.modal=null;S.drawer=null;render()};
const _close19=ACT.close;ACT.close=()=>{if(S.drawer&&formDirty())return askClose();_close19()};
const _closeTop19=closeTop;closeTop=function(){if(!S.modal&&S.drawer&&formDirty())return askClose();_closeTop19()};
/* autosave of a new (unsaved) entry, offered again next time */
const adKey=r=>'inf-auto'+r;const adClear=r=>{try{localStorage.removeItem(adKey(r))}catch(e){}};
let ADT=null;document.addEventListener('input',()=>{const D=S.drawer;if(!D||D.id||!document.getElementById('frm'))return;clearTimeout(ADT);ADT=setTimeout(()=>{try{localStorage.setItem(adKey(D.r),JSON.stringify({t:new Date().toLocaleString('en-GB'),v:readForm()}))}catch(e){}},600)});
const _new19=ACT.new;ACT.new=(id,b)=>{_new19(id,b);const D=S.drawer;if(!D||D.id)return;try{const s=JSON.parse(localStorage.getItem(adKey(D.r))||'null');if(s&&s.v&&Object.values(s.v).some(x=>x!==''&&x!=null)){D.vals=s.v;D.restored=s.t;render()}}catch(e){}};
const _render19=render;render=function(){_render19();const D=S.drawer;if(D&&D.__init==null&&document.getElementById('frm')&&document.getElementById('frm').elements){try{D.__init=JSON.stringify(readForm())}catch(e){}}};

/* ---------- E. Search Employee: pick expression values from the masters ---------- */
const SEMASTER={nama_perusahaan:'/perusahaan',department:'/department',posisi:'/posisi',tingkat_jabatan:'/tingkat_jabatan',tipe_karyawan:'/tipe_karyawan',lokasi_fisik:'/lokasi',lokasi_payroll:'/lokasi',agama:'/agama',etnis:'/etnis',status_pernikahan:'/status_pernikahan',kewarganegaraan:'/negara',tipe_organisasi:'/tipe_organisasi'};
function seValues(k){const M=SEMASTER[k],s=new Set();if(M)refRows(M).forEach(x=>s.add(x.nama));EMP().forEach(e=>{const v=seVal(e,k,TODAY);if(v!==''&&v!=null)s.add(String(v))});return [...s].filter(Boolean).sort((a,b)=>a.localeCompare(b))}
ACT.sepick=k=>{const P=pst('/search_employee'),c=P.attrs[k]||{},cur=new Set(String(c.ex||'').split(',').map(x=>x.trim()).filter(Boolean)),V=seValues(k),a=SEA.find(x=>x[0]===k);
 openModal({k:'info',w:560,t:'Choose '+esc(a?a[1]:k),b:'<div class="rf" style="margin-bottom:8px">'+ic('srch',14)+'<input id="sepq" placeholder="Search '+esc((a?a[1]:'').toLowerCase())+'…" autocomplete="off" aria-label="Search values" oninput="const q=this.value.toLowerCase();document.querySelectorAll(\'.sepl label\').forEach(l=>l.style.display=l.textContent.toLowerCase().includes(q)?\'\':\'none\')"></div>'+
  '<div class="row" style="gap:6px;margin-bottom:6px"><button class="btn sm" type="button" onclick="document.querySelectorAll(\'.sepl label\').forEach(l=>{if(l.style.display!==\'none\')l.querySelector(\'input\').checked=true})">Select shown</button><button class="btn sm" type="button" onclick="document.querySelectorAll(\'.sepl input\').forEach(i=>i.checked=false)">Clear</button><span class="mut small" style="margin-left:auto">'+V.length+' value(s)</span></div>'+
  '<div class="cks sepl" style="flex-direction:column;flex-wrap:nowrap;max-height:calc(100vh - 300px);min-height:140px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px">'+V.map(x=>'<label><input type="checkbox" value="'+esc(x)+'"'+(cur.has(x)?' checked':'')+'> '+esc(x)+'</label>').join('')+'</div>'+
  '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">'+B('Apply selection','sepickok',{p:1,id:k})+'</div>'});setTimeout(()=>{const q=document.getElementById('sepq');q&&q.focus()},30)};
ACT.sepickok=k=>{const P=pst('/search_employee'),sel=[...document.querySelectorAll('.sepl input:checked')].map(x=>x.value);P.attrs[k]=Object.assign(P.attrs[k]||{},{ex:sel.join(','),op:sel.length>1?'in':sel.length?'=':'all',out:1});S.modal=null;render()};
const _semp19=V.semp;V.semp=route=>{let h=_semp19(route);return h.replace(/(<input aria-label="Expression [^"]*" data-chg="sea" data-k="([^"]+)" data-f="ex"[^>]*>)/g,(m,inpH,k)=>SEA.find(a=>a[0]===k&&!a[2])?'<div class="row exw" style="gap:4px;flex-wrap:nowrap">'+inpH+'<button class="btn sm" data-act="sepick" data-id="'+k+'" aria-label="Choose values" title="Choose from list">'+ic('list',15)+'</button></div>':m)};
const _trxopen19=ACT.trxopen;ACT.trxopen=(id,b)=>{const r=rowOf(b.dataset.r,id);if(r&&r.status==='Draft')return openDrawer(b.dataset.r,id);_trxopen19(id,b)};
document.addEventListener('change',e=>{const t=e.target;if(t.name!=='tanggal_bergabung'||!isNE())return;const p=window.__dtPrev||'';['tanggal_awal','kontrak_awal'].forEach(k=>{const h=document.getElementsByName(k)[0];if(h&&(!h.value||h.value===p))h.value=t.value});if(S.drawer.vals)S.drawer.vals.tanggal_akhir=''},true);

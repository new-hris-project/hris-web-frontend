/* ===== UAT 5 (Hasil UAT5.docx, 29-11-2026) ===== */

/* ---------- UAT5-01/02: New Employee — several identity cards, each with the fields of its type; no NPWP box ----------
 * idcards = JSON list. The KTP (or the first card) is also kept in id_type / no_ktp / ktp_valid, which other screens
 * read. KTP Address is asked only when there is a KTP. NPWP is filled in PPh 21 › Employee PTKP. */
const IDF37={no:'Card Number',penerbit:'Issued By',terbit:'Issue Date',seumur:'Valid for Life',exp:'Valid Until',alamat:'KTP Address'};
const idKind37=t=>{const s=String(t||'');return /^KTP/i.test(s)?'KTP':/keluarga|family card|^KK/i.test(s)?'KK':/pas+por/i.test(s)?'PAS':/kitas|kitap|visa/i.test(s)?'KIT':/^SIM/i.test(s)?'SIM':'OTH'};
const idCols37=t=>({KTP:['no','penerbit','seumur','exp','alamat'],KK:['no','penerbit','terbit'],PAS:['no','penerbit','terbit','exp'],KIT:['no','penerbit','terbit','exp'],SIM:['no','penerbit','exp'],OTH:['no','penerbit','terbit','exp']})[idKind37(t)];
const idExp37=t=>['PAS','KIT','SIM'].includes(idKind37(t));
const idTypes37=()=>{const L_=refRows('/id_card_type').filter(x=>x.aktif!=='Inactive'&&!/npwp/i.test(x.nama)).map(x=>x.nama);return L_.length?L_:['KTP','Kartu Keluarga','Paspor']};
const idName37=t=>idTypes37().find(x=>idKind37(x)===idKind37(t)&&idKind37(t)!=='OTH')||t;
function idRows37(v,cur){let R=[];try{R=JSON.parse(v||'[]')||[]}catch(x){}if(!Array.isArray(R))R=[];cur=cur||{};
 if(!R.length&&!v)R=[{tipe:idName37(cur.id_type||'KTP'),no:cur.no_ktp||'',seumur:cur.ktp_valid?'No':'Yes',exp:cur.ktp_valid||''}];
 else if(R.length===1&&idKind37(R[0].tipe)==='KTP'&&!R[0].no&&cur.no_ktp)R[0].no=cur.no_ktp;
 const k=R.find(x=>idKind37(x.tipe)==='KTP');if(k&&k.alamat===undefined)k.alamat=cur.ktp_address||'';return R}
const idAddr37=R=>(R.find(x=>idKind37(x.tipe)==='KTP')||{}).alamat||'';
const idMain37=R=>R.find(x=>idKind37(x.tipe)==='KTP')||R[0]||{};
(function(){const c=CFG['/new_employee'];if(!c||c.F.some(f=>f.k==='idcards'))return;const i=c.F.findIndex(f=>f.k==='id_type');c.F.splice(i+1,0,...pform('Identity Cards#idcards'));c.F=c.F.filter(f=>f.k!=='npwp');
 c.F.forEach(f=>{if(['idcards','id_type','no_ktp','ktp_valid','ktp_address'].includes(f.k))f.req=false});c._D=null;if(typeof UPSKIP!=='undefined'&&!UPSKIP.includes('idcards'))UPSKIP.push('idcards')})();
const _inp37id=inp;inp=function(f,v,err){if(!(isNE()&&!S.modal))return _inp37id.apply(this,arguments);const cur=drawerCur(),R=idRows37(cur.idcards,cur);
 if(['id_type','no_ktp','ktp_valid'].includes(f.k)){const m=idMain37(R),x={id_type:m.tipe,no_ktp:m.no,ktp_valid:m.exp}[f.k];return '<input type="hidden" id="f_'+f.k+'" name="'+f.k+'" value="'+esc(x||'')+'">'}
 if(f.k==='ktp_address')return '<input type="hidden" id="f_ktp_address" name="ktp_address" value="'+esc(idAddr37(R))+'">';
 if(f.k!=='idcards')return _inp37id.apply(this,arguments);
 /* UAT New Employee (11-12-2026): the message is shown under the field that is wrong */
 const EE=(S.drawer&&S.drawer.err)||{},em=(i,k)=>{const x=EE['idcards.'+i+'.'+k]||(k==='alamat'?EE.ktp_address:'');return x?[' aria-invalid="true"','<span class="err">'+esc([].concat(x)[0])+'</span>']:['','']};
 const T=idTypes37(),fld=(r,i,k)=>{if(k==='exp'&&idKind37(r.tipe)==='KTP'&&r.seumur!=='No')return '';const e=em(i,k);if(k==='alamat')return '<label class="lbl" style="grid-column:1/-1"><span>'+IDF37[k]+' <span class="req">*</span></span><textarea data-idc="'+i+'.alamat" rows="2"'+e[0]+'>'+esc(r.alamat||'')+'</textarea>'+e[1]+'</label>';
  const a='data-idc="'+i+'.'+k+'"'+e[0],q=k==='no'||(k==='exp'&&(idExp37(r.tipe)||r.seumur==='No'));
  return '<label class="lbl"><span>'+IDF37[k]+(q?' <span class="req">*</span>':'')+'</span>'+(k==='seumur'?'<select '+a+'><option'+(r.seumur!=='No'?' selected':'')+'>Yes</option><option'+(r.seumur==='No'?' selected':'')+'>No</option></select>':'<input '+a+(k==='terbit'||k==='exp'?' type="date"':'')+(k==='no'?' inputmode="'+(idDigits37(r.tipe)?'numeric':'text')+'" maxlength="'+(idDigits37(r.tipe)||50)+'"':'')+' value="'+esc(r[k]||'')+'">')+e[1]+'</label>'};
 return '<div class="lbl full"><span>Identity Cards <span class="mut small" style="font-weight:400">(add every card, e.g. KTP and Kartu Keluarga or Paspor)</span></span><input type="hidden" id="f_idcards" name="idcards" value="'+esc(JSON.stringify(R))+'">'+
  R.map((r,i)=>'<div class="idc37"><div class="row jb" style="gap:10px;margin-bottom:8px"><label class="lbl" style="flex:1;max-width:320px"><span>Card Type</span><select data-idc="'+i+'.tipe">'+(T.includes(r.tipe)||!r.tipe?T:[r.tipe].concat(T)).map(t=>'<option'+(t===r.tipe?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><button type="button" class="icb del" data-idcdel="'+i+'" aria-label="Remove card '+(i+1)+'">'+ic('trash',16)+'</button></div><div class="idcf37">'+idCols37(r.tipe).map(k=>fld(r,i,k)).join('')+'</div></div>').join('')+
  '<div><button type="button" class="btn sm" data-idcadd="1">+ Add identity card</button></div>'+(err?'<span class="err">'+esc(err)+'</span>':'')+'</div>'};
function idSync37(){const h=document.getElementById('f_idcards');if(!h)return null;const R=idRows37(h.value);document.querySelectorAll('[data-idc]').forEach(el=>{const [i,k]=el.dataset.idc.split('.');if(R[+i])R[+i][k]=el.value});
 h.value=JSON.stringify(R);const m=idMain37(R);[['id_type',m.tipe],['no_ktp',m.no],['ktp_valid',m.exp],['ktp_address',idAddr37(R)]].forEach(x=>{const n=document.getElementById('f_'+x[0]);if(n)n.value=x[1]||''});return R}
function idDraw37(R){const m=idMain37(R),st=S.drawer.vals&&S.drawer.vals.__status;S.drawer.vals=Object.assign(readForm(),{idcards:JSON.stringify(R),id_type:m.tipe||'',no_ktp:m.no||'',ktp_valid:m.exp||'',ktp_address:idAddr37(R)});if(st)S.drawer.vals.__status=st;render()}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.idc)idSync37()},true);
document.addEventListener('change',e=>{const d=e.target.dataset&&e.target.dataset.idc;if(!d)return;const R=idSync37();if(R&&/\.(tipe|seumur)$/.test(d)){const i=+d.split('.')[0],r=R[i];
 /* UAT New Employee (11-12-2026): another card type starts the card again, all its fields empty */
 if(/\.tipe$/.test(d)){R[i]={tipe:r.tipe,no:''};if(idKind37(r.tipe)==='KTP')R[i].alamat='';const D=S.drawer;if(D&&D.err)Object.keys(D.err).forEach(k=>{if(k.indexOf('idcards.'+i+'.')===0)delete D.err[k]})}else if(r.seumur==='Yes')r.exp='';idDraw37(R)}});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-idcadd],[data-idcdel]');if(!t)return;const R=idSync37()||[];
 if(t.dataset.idcadd){const T=idTypes37(),n=T.find(x=>!R.some(r=>r.tipe===x))||T[0];R.push({tipe:n,no:''})}else R.splice(+t.dataset.idcdel,1);idDraw37(R)});
/* UAT New Employee (11-12-2026): the digits of a type come from the master Identity Card Type (0 = free); without it a KTP has 16.
 * A number has no spaces and no symbols; Issued By is letters; Valid Until is later than today and after the Issue Date.
 * The answer is one message per field: {"idcards.0.no": "..."}, shown under that field. */
const idDigits37=t=>{const m=refRows('/id_card_type').find(x=>x.nama===t||x.kode===t);return m&&m.digits!=null&&m.digits!==''?+m.digits||0:/^KTP/i.test(String(t||''))?16:0};
const today37=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
const NAME37=/^\p{L}+(?:(?:[.,'’-]\s*|\s+)\p{L}+)*[.,'’-]?$/u,ISSUER37=/^\p{L}+(?:[\s.,'’()\/-]+\p{L}+)*[.)]?$/u;
function idErrs37(R){const E={};if(!R.length){E.idcards='Add at least one identity card.';return E}const seen=new Set(),td=today37(),put=(i,k,m)=>{const q='idcards.'+i+'.'+k;if(!E[q])E[q]=m};
 R.forEach((r,i)=>{const n=String(r.no||'').trim(),dg=idDigits37(r.tipe),masked=/•/.test(n),p=String(r.penerbit||'').trim();
  if(!n)put(i,'no','Fill the card number.');else if(!masked&&dg&&!new RegExp('^\\d{'+dg+'}$').test(n))put(i,'no',r.tipe+': use exactly '+dg+' digits, without spaces or symbols.');else if(!masked&&!dg&&!/^[A-Za-z0-9]{1,50}$/.test(n))put(i,'no',r.tipe+': use letters and digits only, without spaces or symbols.');
  else if(seen.has(r.tipe+n))put(i,'no','This number is entered twice.');seen.add(r.tipe+n);
  if(p&&!ISSUER37.test(p))put(i,'penerbit','Use letters only.');
  if(idKind37(r.tipe)==='KTP'&&!String(r.alamat||'').trim())put(i,'alamat','Fill the KTP Address.');
  if(r.terbit&&r.terbit>td)put(i,'terbit','The Issue Date cannot be in the future.');
  if((idExp37(r.tipe)||r.seumur==='No')&&!r.exp)put(i,'exp','Fill Valid Until.');else if(r.exp&&r.exp<=td)put(i,'exp','Valid Until must be later than today.');else if(r.terbit&&r.exp&&r.exp<=r.terbit)put(i,'exp','Valid Until must be after the Issue Date.')});return E}
function idErr37(R){const E=idErrs37(R),k=Object.keys(E)[0];return k?[].concat(E[k])[0]:''}
const _validate37id=validate;validate=function(route,vals,id){if(route!=='/new_employee'||!vals||vals.idcards===undefined||vals.idcards==='')return _validate37id.apply(this,arguments);
 const R=idRows37(vals.idcards,vals),m=idMain37(R),ktp=R.some(x=>idKind37(x.tipe)==='KTP');Object.assign(vals,{id_type:m.tipe||'',no_ktp:m.no||'',ktp_valid:m.exp||'',ktp_address:idAddr37(R)});if(vals.same_addr==='Yes'&&ktp)vals.domicile_address=vals.ktp_address;
 const E=_validate37id.apply(this,arguments)||{};['id_type','no_ktp','ktp_valid'].forEach(k=>delete E[k]);Object.assign(E,idErrs37(R));
 delete E.ktp_address;if(!ktp){if(vals.same_addr==='Yes')E.same_addr='There is no KTP: choose No and fill the domicile address'}return E};
(function(){const c=CFG['/new_employee'],op=c.onPost;c.onPost=r=>{const out=op?op(r):undefined;if(!r.idcards)return out;const e=(r.nik_manual&&empBy(r.nik_manual))||EMP().find(x=>x.nama===r.nama&&x.tanggal_bergabung===r.tanggal_bergabung);
 if(e){const L_=idRows37(r.idcards,r).filter(x=>x.no).map(x=>({tipe:x.tipe,no:x.no,penerbit:x.penerbit||'',terbit:x.terbit||'',seumur:idKind37(x.tipe)==='KTP'&&x.seumur!=='No'?'Yes':'No',exp:x.exp||'',file:''}));if(L_.length)pmX(e.nik).idcard=L_}return out}})();

/* ---------- UAT5-03: New Employee — Work and Payroll Location list only the locations of the chosen company ---------- */
const _optsFor37loc=optsFor;optsFor=function(f,cur){const o=_optsFor37loc.apply(this,arguments);if(!['kode_lokasi_fisik','kode_lokasi_payroll'].includes(f.k)||!isNE())return o;
 const co=drawerCur().kode_perusahaan;if(!co)return [];const M=new Set(locsOfCompany(co).map(x=>String(x[0])));return M.size?o.filter(x=>M.has(String(x[0]))):o};

/* ---------- UAT5-04: "Add …" lists can be searched by typing ---------- */
const pickAdd37=(k,label,opts)=>'<div class="pickadd37">'+rpPick({k,l:label},'',opts,'',{ph:'Type to search '+label.toLowerCase()+'…'})+'</div>';

/* ---------- UAT5-05/06: job titles per organization ----------
 * A title mapped without a location applies to every location; titles mapped to the chosen location are added to
 * those (before, one location-specific title hid all general ones). The mapping is filled once from the existing
 * data: titles held by employees (active and resigned) and the organization of each title in Job Title. */
/* Personnel Policy › Job Title follows Organization: No = every active job title can be chosen (user, 02-12-2026) */
posOptsForDept=function(cur){if(pol('emp').jt_org!=='Yes')return (DB['/posisi']||[]).filter(p=>p.aktif!=='Inactive').map(p=>[p.kode,p.nama]);const T=(DB['/trn_posisi']||[]).filter(x=>x.kode_department===cur.kode_department),L_=T.filter(x=>!x.kode_lokasi||x.kode_lokasi===cur.kode_lokasi_fisik),U=L_.length?L_:T;
 return [...new Set(U.map(x=>x.kode_posisi))].map(c=>{const p=refFind('/posisi',c);return p&&p.aktif==='Inactive'?null:[c,p?p.nama:c]}).filter(Boolean)};
function orgjtSeed37(){if(DB.__orgjt37)return 0;const T=DB['/trn_posisi']=DB['/trn_posisi']||[],D=new Set((DB['/department']||[]).filter(d=>d.aktif!=='Inactive').map(d=>d.kode)),P=new Map((DB['/posisi']||[]).filter(p=>p.aktif!=='Inactive').map(p=>[p.kode,p]));
 const have=new Set(T.filter(x=>!x.kode_lokasi).map(x=>x.kode_department+'|'+x.kode_posisi));let id=T.reduce((a,x)=>Math.max(a,+x.id||0),0);
 const add=(d,p)=>{const k=d+'|'+p;if(!d||!p||have.has(k)||!D.has(d)||!P.has(p))return;have.add(k);T.push({id:++id,kode_department:d,kode_lokasi:'',kode_posisi:p,nama_posisi:P.get(p).nama,created_at:nowS(),created_by:'System'})};
 (DB['/personal_data_center']||[]).forEach(e=>add(e.kode_department,e.kode_posisi));P.forEach((p,k)=>add(p.kode_department,k));DB.__orgjt37=1;return 1}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{if(orgjtSeed37())save()}catch(x){console.error(x)}return ok}})();

/* ---------- UAT5-07: drafts are always listed; a record just saved is never hidden by the period ----------
 * The Period filter left out records without a date or outside the month, so a draft could not be found again. */
const _trxRows37dr=trxRows;trxRows=function(route){const P=pst(route),R=_trxRows37dr.apply(this,arguments);if((!P.d1&&!P.d2)||!['All','Draft',undefined].includes(P.ttab))return R;
 const a=P.d1,b=P.d2;let A;P.d1='';P.d2='';try{A=_trxRows37dr.apply(this,arguments)}finally{P.d1=a;P.d2=b}const S_=new Set(R),D_=A.filter(r=>r.status==='Draft'&&!S_.has(r));return D_.length?D_.concat(R):R};
const _doSave37dr=doSave;doSave=function(){const D=S.drawer,r=D&&D.r,isT=r&&TRX[r],before=isT?new Set((DB[r]||[]).map(x=>x.id)):null,out=_doSave37dr.apply(this,arguments);
 if(isT&&!S.drawer){const P=pst(r);let w=false;(DB[r]||[]).filter(x=>!before.has(x.id)||(D.id&&String(x.id)===String(D.id))).forEach(x=>{const v=String(TRX[r].date(x)||'').slice(0,10);if(!v)return;if(P.d1&&v<P.d1){P.d1=v;w=true}if(P.d2&&v>P.d2){P.d2=v;w=true}});if(w)render()}return out};

/* ---------- UAT New Employee (11-12-2026): Full Name and phone numbers ----------
 * Full Name: letters; one symbol (. , ' -) may follow a letter ("Muh. Andi. Budiman", not "Muh… Andi"). A phone number has
 * 10 to 15 digits. The server has the same rules (config/hris_employee.php). */
const NEPH37=['self_phone_number','work_phone_number','emg_phone'];
const _validate37nm=validate;validate=function(route,vals,id){const E=_validate37nm.apply(this,arguments)||{};if(route!=='/new_employee'||!vals)return E;
 const nm=String(vals.nama||'').trim().replace(/\s+/g,' ');if(nm&&!E.nama&&!NAME37.test(nm))E.nama="Use letters only. One symbol (. , ' -) may follow a letter, e.g. Muh. Andi. Budiman.";
 NEPH37.forEach(k=>{const v=String(vals[k]||'').trim();if(v&&!E[k]&&!/^\+?(?:[ ().-]*[0-9]){10,15}[ ().-]*$/.test(v))E[k]='Use 10 to 15 digits, with an optional + at the start.'});return E};
/* a message of a row of a list (family, education, work experience) is shown under its field too */
const NELW37={family:'fam',education:'lw',experience:'lw'};
const _render37fe=render;render=function(){_render37fe.apply(this,arguments);const D=S.drawer;if(!D||D.r!=='/new_employee'||!D.err)return;
 Object.keys(D.err).forEach(q=>{const m=/^(family|education|experience)\.(\d+)\.(\w+)$/.exec(q);if(!m)return;const c=m[3]==='mulai_th'?'mulai':m[3];
  const el=NELW37[m[1]]==='fam'?document.querySelector('[data-fam="'+m[2]+'.'+c+'"]'):document.querySelector('[data-lw="'+m[1]+'"][data-i="'+m[2]+'"][data-c="'+c+'"]');if(!el||el.dataset.errShown)return;
  el.setAttribute('aria-invalid','true');el.dataset.errShown='1';const s=document.createElement('span');s.className='err';s.textContent=[].concat(D.err[q])[0];el.insertAdjacentElement('afterend',s)})};

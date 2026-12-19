/* ===== PCN findings of UAT 09-12-2026 (port 3300). The server checks the same rules (MovementModule, PcnSchedule). =====
 * 1. the choices follow the masters: Company → Work Location (Company Detail), Organization → Job Title (Personnel Policy, default Yes)
 * 2. before → after shows "code - name" for every field; a posted PCN shows the job before the posting
 * 3. what the posting also changes (KPP, BU BPJS, templates, Salary by Criteria, Salary by Schedule) in the form and the detail
 * 5. Personnel Policy: the KPP change starts N months after the PCN month (default 2)
 * 6. a field the PCN type may not change is locked and never required
 * 7. Salary by Criteria: Follows PCN and Schedule Interval (old is_pcn, schedule_interval); the server moves the schedule items
 * 8. Edit in the PCN list for Open rows */

/* ---------- policies (5) and labels (1) ---------- */
(function(){const d=POLDEF.emp;if(d.jt_org==='No'||d.jt_org==null)d.jt_org='Yes';
 /* no "KPP change starts … months after the PCN month" (H+2) any more: the 11-12-2026 rule (pcn_kpp_close) replaced it (the user, 12-12-2026) */
 const pg=POLPAGES.find(p=>p.k==='emp');if(!pg)return;pg.tabs.forEach(t=>{if(typeof t.f!=='string')return;
  t.f=t.f.replace('Job Title follows Organization (only the job titles of Job Title by Organization)#jt_org','Choices of PCN and New Employee follow the masters (Company → Work Location by Company Detail, Organization → Job Title)#jt_org');})})();
const pcnFollow103=()=>pol('emp').jt_org!=='No';
const cn103=(c,k)=>{k=k==null?'':String(k);if(!k)return '';const n=nmOf(c,k);return n&&n!==k?k+' - '+n:k};

/* ---------- 1. choices follow the masters; a master without rows does not limit (as the server) ---------- */
posOptsForDept=function(cur){const all=()=>(DB['/posisi']||[]).filter(p=>p.aktif!=='Inactive').map(p=>[p.kode,p.nama]);if(!pcnFollow103())return all();
 const T=(DB['/trn_posisi']||[]).filter(x=>x.aktif!=='Inactive'&&String(x.kode_department)===String(cur.kode_department||''));if(!T.length)return all();
 return [...new Set(T.map(x=>x.kode_posisi))].map(c=>{const p=refFind('/posisi',c);return p&&p.aktif==='Inactive'?null:[c,p?p.nama:c]}).filter(Boolean)};
const _optsFor103=optsFor;optsFor=function(f,v){const O=_optsFor103.apply(this,arguments);if(!f||!isPCN()||!pcnFollow103()||!Array.isArray(O))return O;
 const cur=drawerCur(),e=cur.nik?empBy(cur.nik):null,keep=S_=>S_.size?O.filter(o=>S_.has(String(o[0]))||String(o[0])===String(v||'')):O;
 if(f.k==='after_location'){const co=cur.after_company||(e&&e.kode_perusahaan)||'';return co?keep(new Set(locsOfCompany(co).map(x=>String(x[0])))):O}
 return O};
/* Re-UAT 13-12-2026: the Organization choices are those of the Work Location (Department by Location, /trn_department), as the
   server (MovementModule::departmentNotAtLocation); a location without rows in that master does not limit */
const deptsAt103=loc=>new Set((DB['/trn_department']||[]).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive'&&String(x.kode_lokasi)===String(loc||'')).map(x=>String(x.kode_department)));
const _optsDep103=optsFor;optsFor=function(f,v){const O=_optsDep103.apply(this,arguments);if(!f||f.k!=='after_department'||!isPCN()||!Array.isArray(O))return O;
 const cur=drawerCur(),e=cur.nik?empBy(cur.nik):null,D_=deptsAt103(cur.after_location||(e&&e.kode_lokasi_fisik)||'');
 return D_.size?O.filter(o=>!o[0]||D_.has(String(o[0]))):O};
document.addEventListener('change',ev=>{const t=ev.target;if(!isPCN()||!S.drawer.vals||t.name!=='after_location')return;const V_=S.drawer.vals,e=V_.nik?empBy(V_.nik):null;
 const D_=deptsAt103(t.value||(e&&e.kode_lokasi_fisik)||'');if(V_.after_department&&D_.size&&!D_.has(String(V_.after_department))){V_.after_department='';const n=document.querySelector('#frm [name="after_department"]');if(n)n.value=''}},true);
/* a choice that no longer belongs to the new parent is cleared */
document.addEventListener('change',ev=>{const t=ev.target;if(!isPCN()||!S.drawer.vals||!pcnFollow103())return;const V_=S.drawer.vals,cur=drawerCur(),e=cur.nik?empBy(cur.nik):null;
 if(t.name==='after_company'&&V_.after_location){const L=locsOfCompany(t.value||(e&&e.kode_perusahaan)||'').map(x=>String(x[0]));if(L.length&&!L.includes(String(V_.after_location)))V_.after_location=''}},true);

/* ---------- 6. what the PCN type may not change ---------- */
function pcnLock103(t,k){if(!t||!t.nama)return '';const M_=pcnMay37(t);/* Data that this type changes (17-12-2026): not ticked = locked */
 if(M_){if(k==='after_company')return pcnCoRule37(t)==='Must not change'?t.nama+' may not change the company: use a PCN type for Transfer Company.':'';if(!M_.includes(k))return 'Not changed by '+t.nama+'.'}const L=String(t.r_nochange||'').split(',').filter(Boolean).filter(x=>!(x==='after_type'&&t.r_to)&&x!=='after_company'&&x!=='after_level');/* Company Rule and Job Level Rule decide those two (a stale tick is ignored, as the server) */
 if(L.includes(k)||(k==='after_company'&&pcnCoRule37(t)==='Must not change')||(k==='after_level'&&t.r_level==='No change'&&t.r_acting!=='Yes'))return k==='after_company'&&!L.includes(k)?t.nama+' may not change the company: use a PCN type for Transfer Company.':'Not changed by '+t.nama+'.';return ''}
const _pcnRule103=pcnRule;pcnRule=function(n){const r=_pcnRule103.apply(this,arguments),t=pcnT37(n),types=(r.types||[]).slice();
 /* the employment type after posting is offered also for a type without other rules (Lulus Probation) */
 if(t.r_to&&!types.includes(t.r_to))types.push(t.r_to);
 return Object.assign({},r,{types,req:(r.req||[]).filter(k=>!pcnLock103(t,k))})};
const _validate103=validate;validate=function(route,vals){const E=_validate103.apply(this,arguments)||{};if(route!==XPCN||!vals)return E;const t=pcnT37(vals.tipe_pcn);
 /* A4-12: no proposed change without a PCN Type, as the server */
 if(!String(vals.tipe_pcn||'')&&PCNCH.some(([k])=>vals[k]!=null&&String(vals[k])!==''))E.tipe_pcn='Choose the PCN Type first: the proposed changes depend on it.';
 /* the employment type after posting of the type itself is always allowed */
 if(t.r_to&&String(vals.after_type||'')===String(t.r_to)&&/may not be changed/.test(E.after_type||''))delete E.after_type;
 Object.keys(E).forEach(k=>{if(/must change|must be filled|required/i.test(E[k]||'')&&pcnLock103(t,k))delete E[k]});
 /* the form locks these fields; an upload row that fills one is refused with the same words */
 PCNCH.forEach(([k])=>{const why=vals[k]!=null&&String(vals[k])!==''&&pcnLock103(t,k);if(why&&!E[k])E[k]=why});
 /* the choices follow the masters, as the form and the server (followProblems): only what this PCN changes is checked */
 const e=vals.nik?empBy(vals.nik):null,s=k=>String(vals[k]==null?'':vals[k]);
 if(e&&pcnFollow103()){const co=s('after_company')||String(e.kode_perusahaan||''),loc=s('after_location')||String(e.kode_lokasi_fisik||''),dep=s('after_department')||String(e.kode_department||''),job=s('after')||String(e.kode_posisi||'');
  if((s('after_company')||s('after_location'))&&!E.after_location){const L=locsOfCompany(co).map(x=>String(x[0]));if(L.length&&!L.includes(loc))E.after_location='The work location '+cn103('/lokasi',loc)+' is not a location of '+cn103('/perusahaan',co)+' (Company Detail).'}
  if((s('after_department')||s('after'))&&!E.after){const T=(DB['/trn_posisi']||[]).filter(x=>x.aktif!=='Inactive'&&String(x.kode_department)===dep).map(x=>String(x.kode_posisi));if(T.length&&!T.includes(job))E.after='The job title '+cn103('/posisi',job)+' is not a job title of '+cn103('/department',dep)+' (Job Titles per Organization).'}}
 /* Re-UAT 13-12-2026: the organization is one of the work location (Department by Location), as the server */
 if(e&&(s('after_department')||s('after_location'))&&!E.after_department){const loc=s('after_location')||String(e.kode_lokasi_fisik||''),dep=s('after_department')||String(e.kode_department||''),D_=deptsAt103(loc);
  if(D_.size&&!D_.has(dep))E.after_department='The organization '+cn103('/department',dep)+' is not an organization of work location '+cn103('/lokasi',loc)+' (Department by Location)'+(s('after_department')?'.':': choose the organization at the new work location.')}
 return E};
pcnCurrent=function(e,k){if(!e)return '—';const m={after_company:['/perusahaan','kode_perusahaan'],after_location:['/lokasi','kode_lokasi_fisik'],after_payroll_location:['/lokasi','kode_lokasi_payroll'],after_department:['/department','kode_department'],after:['/posisi','kode_posisi'],after_level:['/tingkat_jabatan','kode_tingkat_jabatan'],after_type:['/tipe_karyawan','kode_tipe_karyawan']}[k];return m?cn103(m[0],e[m[1]])||'—':'—'};
const _inp103=inp;inp=function(f,v,err){if(f&&isPCN()){const P=PCNCH.find(x=>x[0]===f.k);
  /* UAT 17-12-2026 (A4-12): the proposed changes show once the PCN Type is chosen; the server refuses them without a type */
  if(P&&!String(drawerCur().tipe_pcn||'')){const hid='<input type="hidden" name="'+f.k+'" value="">';return f.k==='after_company'?'<div class="pcmp pcmp-h full"><span>Item</span><span>Current</span><span></span><span>Proposed</span></div><div class="full">'+hid+'<div class="banner">'+ic('info',16)+'<span>Choose the PCN Type first: the proposed changes show after it.</span></div></div>':hid}
  if(P){const cur=drawerCur(),why=pcnLock103(pcnT37(cur.tipe_pcn),f.k);
   if(why){const e=cur.nik?empBy(cur.nik):null,head=f.k==='after_company'?'<div class="pcmp pcmp-h full"><span>Item</span><span>Current</span><span></span><span>Proposed</span></div>':'';
    return head+'<div class="pcmp full"><span class="pcmp-l">'+esc(P[1])+'</span><span class="pcmp-c">'+esc(pcnCurrent(e,f.k))+'</span><span class="pcmp-a"></span><div class="pcmp-p"><input type="hidden" name="'+f.k+'" value=""><div class="mut small" style="padding:10px 0">'+esc(why)+'</div></div></div>'}}
  if(f.k==='deskripsi')return _inp103.apply(this,arguments)+'<div class="full" id="pcnfx103">'+pcnFxForm103()+'</div>'}
 let h=_inp103.apply(this,arguments);if(f&&f.k==='after_location'&&isPCN()&&pcnFollow103()&&typeof h==='string')h=h.replace('Any location of your data access.','Locations of the company (Company Detail); none mapped = any location.');return h};
/* the PCN Type master: each group of ticks has its own title (the "Must not change" group was titled Allowed Employment Types) */
const _ckGroup103=ckGroup;ckGroup=function(k){const h=_ckGroup103.apply(this,arguments),T={may_change:'Data that this type changes',r_nochange:'Must Not Change',r_from:'Only for Current Employment Type',emp_types:'Allowed Employment Types (after posting)'}[k];
 return T?h.replace('<span>Allowed Employment Types</span>','<span>'+T+'</span>'):h};

/* ---------- 2. before → after: code - name for every field ---------- */
pcnChanges=function(r){const e=empBy(r.nik)||{},B=r.status==='Posted'?(PFX103['i'+r.id]||{}).before:null;
 const F=[['Company','/perusahaan','after_company','company_code','kode_perusahaan'],['Work Location','/lokasi','after_location','physical_location_code','kode_lokasi_fisik'],['Payroll Location','/lokasi','after_payroll_location','payroll_location_code','kode_lokasi_payroll'],['Organization','/department','after_department','department_code','kode_department'],['Job Title','/posisi','after','job_title_code','kode_posisi'],['Job Level','/tingkat_jabatan','after_level','job_level_code','kode_tingkat_jabatan'],['Employment Type','/tipe_karyawan','after_type','employee_type_code','kode_tipe_karyawan']];
 return F.map(([l,c,f,bk,ek])=>[l,cn103(c,B?B[bk]:(r.status==='Posted'&&r[f]?'':e[ek]))||'—',r[f]?cn103(c,r[f]):'',!!r[f]])};

/* ---------- 3. what the posting also changes ---------- */
const PFX103={};
const amt103=v=>v==null||v===''?'':'Rp '+Math.round(+v).toLocaleString('id-ID');
function pcnFxHtml103(x){if(!x)return '<p class="mut small" style="margin:0">Reading what the posting also changes…</p>';if(x.err)return '<p class="mut small" style="margin:0">'+esc(x.err)+'</p>';
 const R=[];(x.memberships||[]).forEach(m=>R.push([m.label,m.from||'—',m.note==='stays'?'<span class="mut small">No change</span>':'<b>'+esc(m.to)+'</b>',m.date?dfmt(m.date):'']));
 (x.criteria||[]).forEach(c=>R.push(['Salary by Criteria · '+c.name,c.from==null?'':amt103(c.from),'<b>'+esc(c.to==null?'changes':amt103(c.to))+'</b>'+(c.note?'<div class="mut small">'+esc(c.note)+'</div>':''),c.date?dfmt(c.date):'']));
 const S_=x.schedule||{};(S_.close||[]).forEach(s=>R.push(['Salary by Schedule · '+s.name,(s.amount==null?'':amt103(s.amount)+' ')+'every '+s.every+' month(s)','<b>Ends '+esc(dfmt(s.to))+'</b>','']));
 (S_.cancel||[]).forEach(s=>R.push(['Salary by Schedule · '+s.name,(s.amount==null?'':amt103(s.amount)+' ')+'every '+s.every+' month(s) from '+dfmt(s.from),'<b>Canceled</b>','']));
 /* UAT 14-12-2026: the repeating row of a Non Upah item (a wage type after Upah: Non Upah, IK) starts one month earlier (the server plans it so) */
 const nu103=c=>wtOther(c);
 (S_.add||[]).forEach(s=>{const once=+s.every===1&&s.from===s.until;R.push(['Salary by Schedule · '+s.name,'—','<b>'+esc((s.amount==null?'':amt103(s.amount)+' ')+(once?'once':'every '+s.every+' month(s)'))+'</b>'+(!once&&nu103(s.code)&&(S_.add||[]).some(z=>z.code===s.code&&+z.every===1&&z.from===z.until)?'<div class="mut small">(Non Upah: one month earlier, paid on the 1st of the next month)</div>':''),s.from?dfmt(s.from):''])});
 const W=(x.warnings||[]).map(w=>'<div class="banner" style="margin-top:8px">'+ic('info',16)+'<span>'+esc(w)+'</span></div>').join('');
 if(!R.length)return '<p class="mut small" style="margin:0">'+(x.posted?'This posting changed no KPP or BU BPJS.':'Nothing else changes: no KPP, BU BPJS, Salary by Criteria or Salary by Schedule change.')+'</p>'+W;
 return '<div class="tw"><table><thead><tr><th>'+(x.posted?'Changed by this posting':'Also changed when posted')+'</th><th>Now</th><th>After posting</th><th>From</th></tr></thead><tbody>'+R.map(r=>'<tr class="chg"><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+r[2]+'</td><td>'+esc(r[3])+'</td></tr>').join('')+'</tbody></table></div>'+W}
const fxFields103=['tipe_pcn','tanggal_efektif','tanggal_awal_lokasi_fisik','after_company','after_location','after_payroll_location','after_department','after','after_level','after_type'];
/* UAT 14-12-2026: the preview follows every PCN field that feeds it (not only the location), and only the answer of the current
 * inputs is shown: a late answer of an older request is kept in the cache but never overwrites the newer preview. */
let fxKey103='';
function pcnFxForm103(cur0){const cur=cur0||drawerCur();if(!SRV.ready||!cur.nik||!cur.tipe_pcn){fxKey103='';return ''}const d={};fxFields103.forEach(k=>d[k]=cur[k]==null?'':String(cur[k]));
 if(!fxFields103.slice(3).some(k=>d[k])){fxKey103='';return ''}const key='f'+cur.nik+JSON.stringify(d);fxKey103=key;
 if(!(key in PFX103)){PFX103[key]=null;sapi('POST','transactions/effects',{type:XPCN,employee_no:String(cur.nik),data:d}).then(x=>x,e=>({err:e.message})).then(x=>{PFX103[key]=x;if(key!==fxKey103)return;const el=document.getElementById('pcnfx103');if(el&&isPCN())el.innerHTML=pcnFxBox103(PFX103[key])})}
 return pcnFxBox103(PFX103[key])}
let fxT103=0;
function pcnFxRefresh103(ev){const t=ev.target;if(!t||!t.name||!fxFields103.includes(t.name)||!t.closest||!t.closest('#frm')||!isPCN()||!S.drawer)return;
 clearTimeout(fxT103);fxT103=setTimeout(()=>{const el=document.getElementById('pcnfx103');if(!el||!isPCN()||!S.drawer)return;let f={};try{f=readForm()}catch(_){}
  el.innerHTML=pcnFxForm103(Object.assign({},drawerCur(),f))},350)}
document.addEventListener('change',pcnFxRefresh103);document.addEventListener('input',pcnFxRefresh103);
const pcnFxBox103=x=>'<div class="card" style="padding:12px 14px;margin-top:4px"><div class="pch">'+ic('info',16)+' What the posting also changes</div>'+pcnFxHtml103(x)+'</div>';
function pcnFxLoad103(r){const k='i'+r.id+'|'+(r.__v||'')+'|'+r.status;if(k in PFX103)return PFX103[k];PFX103[k]=null;
 sapi('POST','transactions/effects',{type:XPCN,id:+r.id}).then(x=>x,e=>({err:e.message})).then(x=>{PFX103[k]=x;PFX103['i'+r.id]=x;const el=document.getElementById('pcnfxd103');if(el){if(r.status==='Posted'&&x&&x.before)render();else el.innerHTML=pcnFxHtml103(x)}});return null}
const _trxDetail103=trxDetail;trxDetail=function(route,r){if(route===XPCN&&r&&r.id&&SRV.ready&&!['Canceled','Rejected'].includes(r.status))pcnFxLoad103(r);let h=_trxDetail103.apply(this,arguments);
 if(route!==XPCN||typeof h!=='string'||!r)return h;
 /* UAT 17-12-2026 (A4-15): the Work Location Start Date next to the Effective Date */
 const wl=r.tanggal_awal_lokasi_fisik||r.tanggal_efektif;if(wl)h=h.replace(/(Effective: <b style="color:var\(--ink\)">[^<]*<\/b><\/span>)/,'$1<span class="mut small">Work Location Start Date: <b style="color:var(--ink)">'+esc(dfmt(wl))+'</b></span>');
 if(['Canceled','Rejected'].includes(r.status))return h;const x=PFX103['i'+r.id+'|'+(r.__v||'')+'|'+r.status];
 return h+'<section class="card" style="padding:16px;margin-top:12px"><div class="pch">'+ic('info',16)+(r.status==='Posted'?' Changed by this posting':' What approving and posting also changes')+'</div><div id="pcnfxd103">'+pcnFxHtml103(x)+'</div></section>'};

/* ---------- 8. Edit in the list for Open rows ---------- */
const _vtrx103=V.trx;V.trx=route=>{let h=_vtrx103(route);if(typeof h!=='string')return h;
 if(route===XPCN&&pst(route).det==null)h=h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/employee_movement" data-id="(\d+)">[\s\S]*?)<td>(<svg[\s\S]*?<\/svg>)<\/td><\/tr>/g,(m,a,id,arrow)=>{const r=rowOf(XPCN,id);
  return a+'<td style="white-space:nowrap">'+(r&&r.status==='Open'?'<button class="btn sm" data-act="trxedit" data-id="'+id+'" data-r="'+XPCN+'" type="button">'+ic('edit',14)+' Edit</button> ':'')+arrow+'</td></tr>'});
 return h};

/* ---------- 7. Salary by Criteria: Follows PCN and Schedule Interval (old is_pcn and schedule_interval). The "Paid from Salary
 * Decision" choice had the id of Start Date (kgs), so Save wrote the start date into it: it has its own id now. ---------- */
const _kgHead103=kgHeadModal37;kgHeadModal37=function(r){const out=_kgHead103.apply(this,arguments);if(!S.modal||typeof S.modal.b!=='string')return out;
 const pc=(r&&r.pcn)||'',ji=(r&&r.jadwal_interval)||'';
 S.modal.b=S.modal.b.replace('<label class="lbl" for="kgs">Paid from Salary Decision<select id="kgs">','<label class="lbl" for="kgsk">Paid from Salary Decision<select id="kgsk">')
  .replace('<label class="lbl" for="kgp">','<label class="lbl" for="kgpcn">Follows PCN<select id="kgpcn">'+[['','Not set (yes, unless a Loan Type pays it)'],['Yes','Yes'],['No','No']].map(o=>'<option value="'+o[0]+'"'+(pc===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select><span class="mut small">Yes: a posted PCN gives the new job and place the amount of these criteria</span></label>'+
   '<label class="lbl" for="kgjint">Schedule Interval (months, first;every)<input id="kgjint" value="'+esc(ji)+'" placeholder="e.g. 36;24"><span class="mut small">For Paid by Schedule: a new schedule is paid once, again after "first" months, then every "every" months</span></label><label class="lbl" for="kgp">');
 render();return out};
const _kgsave103=ACT.kgsave;ACT.kgsave=function(id){const v=k=>(document.getElementById(k)||{}).value,ds=v('kgsk'),pc=v('kgpcn'),ji=String(v('kgjint')||'').trim(),code=id?(kgRow(id)||{}).kode:v('kgi'),sd=v('kgs');
 if(ji&&!/^\d{1,3}(;\d{1,3})?$/.test(ji)){S.modal.err='Schedule Interval: months as first;every, e.g. 36;24.';render();return}
 const before=new Set((DB[KG]||[]).map(x=>x.id)),out=_kgsave103.apply(this,arguments);if(S.modal)return out;
 const r=id?kgRow(id):(DB[KG]||[]).find(x=>!before.has(x.id)&&x.kode===code&&x.start_date===sd);
 if(r&&ds!=null){r.dari_sk=ds;r.pcn=pc||'';r.jadwal_interval=ji;save()}return out};

/* ---------- the job level is one of the job title (the user, 17-12-2026), as the server (JobLevelRange::titleLevels) ----------
 * Job Title › Job Level Start..End in the order of the Job Level codes; only one of them = that level; neither = the single Job
 * Level of the title; none = no limit. The Job Level choices of the PCN are those of the proposed (or current) job title. */
function pcnTitleLv103(pos){const p=pos?refFind('/posisi',pos):null;if(!p)return null;let a=String(p.level_start||'').trim(),z=String(p.level_end||'').trim();
 if(!a&&!z){const o=String(p.kode_tingkat_jabatan||'').trim();return o?[o]:null}a=a||z;z=z||a;const L_=lvlCodes37(),i=L_.indexOf(a),j=L_.indexOf(z);
 return i<0||j<0?[...new Set([a,z])]:L_.slice(Math.min(i,j),Math.max(i,j)+1)}
function pcnTitleLvWhy103(pos,lv){const R=pcnTitleLv103(pos);if(!R||!lv||R.includes(String(lv)))return '';return 'Job level '+lv+' is not a level of job title '+pos+': choose '+(R.length===1?R[0]:R[0]+' to '+R[R.length-1])+' (Job Title › Job Level Start to End).'}
const _optsLv103=optsFor;optsFor=function(f,v){const O=_optsLv103.apply(this,arguments);if(!f||f.k!=='after_level'||!isPCN()||!Array.isArray(O))return O;
 const cur=drawerCur(),e=cur.nik?empBy(cur.nik):null,R=pcnTitleLv103(cur.after||(e&&e.kode_posisi)||'');return R?O.filter(o=>!o[0]||R.includes(String(o[0]))):O};
/* a level that is not one of the new job title is cleared */
document.addEventListener('change',ev=>{const t=ev.target;if(!isPCN()||!S.drawer||!S.drawer.vals||t.name!=='after')return;const V_=S.drawer.vals,R=pcnTitleLv103(t.value);
 if(V_.after_level&&R&&!R.includes(String(V_.after_level)))V_.after_level=''},true);
/* every new PCN ends with a level of the job title (the user, 17-12-2026): also when this PCN changes neither; the level is corrected in this PCN */
const _validateLv103=validate;validate=function(route,vals){const E=_validateLv103.apply(this,arguments)||{};if(route!==XPCN||!vals||!vals.nik||E.after_level)return E;
 const e=empBy(vals.nik),ti=String(vals.after||''),lv=String(vals.after_level||'');if(!e)return E;
 const why=pcnTitleLvWhy103(ti||e.kode_posisi||'',lv||e.kode_tingkat_jabatan||'');if(why)E.after_level=why+(!lv&&pcnLock103(pcnT37(vals.tipe_pcn),'after_level')?' Correct the job level first with a PCN type that changes the job level.':' Correct the job level in this PCN.');return E};

/* ===== UAT 4 (Hasil UAT4.docx, 28-11-2026) ===== */

/* UAT4-12: New Hire "Next" was blocked by "Previous Employee (Rehire)", which an earlier rule made required for every
 * employee field although it is only asked for a Rehire (19-compile2 checks it then). */
(function(){const c=CFG['/new_employee'];if(!c)return;['nik_rehire','atasan'].forEach(k=>{const f=c.F.find(x=>x.k===k);if(f)f.req=false})})();

/* ---------- UAT4-16/17/18: PCN Type rules ----------
 * Each company names its own PCN types; every rule is optional (Free = no check). The system checks them when a PCN is
 * saved: level / golongan direction, Acting counts as promotion, company must / must not change, items that must not
 * change, current employment type allowed, employment type set automatically, contract extension (start fixed,
 * length → end). New Hire is a system type (New Employee module only) and is not offered in PCN. The "Job Title"
 * required by the migrated types is cleared, and a job title can be chosen even when none is mapped to the organization. */
const PT='/pcn_type',PCN_LV=['Free','Higher level','Higher golongan','Lower level','Lower golongan','No change'],PCN_CO=['Must change','May change','Must not change'];
/* PCN Type › Data that this type changes (the user, 17-12-2026), as the server (MovementModule::mayChange): ticked = may change, not ticked = locked;
   the employment type also when the type gives one after posting or has Allowed Employment Types; null = a type saved before the list (old rules) */
const pcnMay37=t=>{if(!t||t.may_change==null)return null;const L=String(t.may_change).split(',').map(x=>x.trim()).filter(Boolean);const to=String(t.r_to||'').trim();if((to&&String(t.r_from||'').trim()!==to)||String(t.emp_types||'').trim())L.push('after_type');return [...new Set(L)]};
/* the company (MovementModule::companyRule): Company ticked = it must change (Transfer Company); not ticked = it stays */
const pcnCoRule37=t=>(pcnMay37(t)||String((t&&t.req_changes)||'').split(',').map(x=>x.trim())).includes('after_company')?'Must change':'Must not change';
(function(){const c=CFG[PT];if(!c||c.F.some(f=>f.k==='r_level'))return;
 /* one list instead of Required Changes (the user, 17-12-2026) */
 const ri=c.F.findIndex(f=>f.k==='req_changes');c.F=c.F.filter(f=>f.k!=='req_changes');c.F.splice(ri<0?c.F.length:ri,0,...pform('Data that this type changes#may_change'));c.xk=(c.xk||[]).concat(['may_change']);
 c.F=c.F.concat(pform('Job Level Rule#r_level:sel='+PCN_LV.join(',')+'|Change to Acting also counts#r_acting:sel=No,Yes|Only for current employment type#r_from|Employment type after posting#r_to:ref=/tipe_karyawan|Contract extension#r_contract:sel=No,Yes|System type (not offered in PCN)#r_system:sel=No,Yes'));
 c.F.forEach(f=>{if(/^r_/.test(f.k))f.req=false});c._D=null;
 const ci=c.C.findIndex(x=>/created/i.test(x.l));c.C.splice(ci<0?c.C.length:ci,0,{l:'Rules',k:'rules_txt'});
 const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);r.rules_txt=pcnRuleTxt37(r)}})();
function pcnRuleTxt37(r){const o=[];if(r.r_system==='Yes')o.push('System type');if(r.r_level&&r.r_level!=='Free')o.push('Level: '+r.r_level+(r.r_acting==='Yes'?' or Acting':''));o.push(pcnCoRule37(r)==='Must change'?'Company must change':'Company stays');const my37=pcnMay37(r);if(my37){const ch=my37.filter(k=>k!=='after_company');o.push(ch.length?'Changes: '+ch.map(k=>(PCNCH.find(x=>x[0]===k)||[,k])[1]).join(', '):'Changes no data')}
 const nc37=String(r.r_nochange||'').split(',').filter(k=>k&&k!=='after_company'&&k!=='after_level');if(nc37.length)o.push('No change: '+nc37.map(k=>(PCNCH.find(x=>x[0]===k)||[,k])[1]).join(', '));if(r.r_from)o.push('Only for '+String(r.r_from).split(',').map(k=>nmOf('/tipe_karyawan',k)||k).join(' / '));
 if(r.r_to)o.push('Becomes '+(nmOf('/tipe_karyawan',r.r_to)||r.r_to));if(r.r_contract==='Yes')o.push('Contract extension');return o.join(' · ')||'Free'}
const pcnT37=n=>{const A=DB[PT]||[];return A.find(t=>t.kode===n)||A.find(t=>t.nama===n)||{}};
const _inp37pt=inp;inp=function(f,v,err){if(S.drawer&&S.drawer.r===PT&&!S.modal){
  if(f.k==='may_change')return ckGroup('may_change',v==null?'':v,PCNCH,'Ticked = may change in this PCN; not ticked = locked. Company ticked = the company must change.');
  if(f.k==='r_nochange')return ckGroup('r_nochange',v,PCNCH.filter(x=>x[0]!=='after_company'&&x[0]!=='after_level'),'Items that may not be changed by this PCN type (company and job level have their own rules).');
  if(f.k==='r_from')return ckGroup('r_from',v,refRows('/tipe_karyawan').map(x=>[x.kode,x.nama]),'Only employees with a ticked type can get this PCN; none ticked = everyone.')}
 return _inp37pt.apply(this,arguments)};
/* PCN Type simplified (the user, 17-12-2026): one short sentence under each rule */
const PCN_HINT37={r_level:'How the job level must move with this PCN.',r_acting:'Yes = a change to Acting also meets the Job Level Rule.'};
const _inp37hint=inp;inp=function(f,v,err){const h=_inp37hint.apply(this,arguments);if(!(S.drawer&&S.drawer.r===PT&&!S.modal&&f&&PCN_HINT37[f.k])||typeof h!=='string')return h;
 return h.replace(/<\/label>$/,'<span class="mut small">'+esc(PCN_HINT37[f.k])+'</span></label>')};
/* defaults for the migrated types (once); the user can change or clear every rule */
function pcnSeed37(){if(DB.__pcnrule37)return 0;const D={'New Hire':{r_system:'Yes'},'Demotion':{r_level:'Lower level'},'Demotion with Transfer Company':{r_level:'Lower level',r_company:'Must change'},
  'Lulus Probation':{r_from:'PRB',r_to:'PMN'},'Perpanjangan Kontrak':{r_from:'CON',r_to:'CON',r_contract:'Yes'},'Promotion':{r_level:'Higher golongan',r_acting:'Yes'},
  'Promotion with Transfer Company':{r_level:'Higher golongan',r_acting:'Yes',r_company:'Must change'},'Mutasi':{r_level:'No change',r_company:'Must not change'},'Mutasi with Transfer Company':{r_level:'No change',r_company:'Must change'}};
 (DB[PT]||[]).forEach(t=>{if(t.req_changes==='after')t.req_changes='';if(t.nama==='Lulus Probation'||t.nama==='Perpanjangan Kontrak')t.emp_types='';const d=D[t.nama];if(d)Object.keys(d).forEach(k=>{if(!t[k])t[k]=d[k]});if(CFG[PT].calc)CFG[PT].calc(t)});DB.__pcnrule37=1;return 1}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{if(pcnSeed37())save()}catch(x){console.error(x)}return ok}})();
/* PCN form: no system types in the list */
const _optsFor37pt=optsFor;optsFor=function(f,cur){const o=_optsFor37pt.apply(this,arguments);if(f.k==='tipe_pcn')return o.filter(x=>x[0]===cur||pcnT37(x[0]).r_system!=='Yes');return o};
/* contract extension fields */
(function(){const c=CFG['/employee_movement'];if(!c||c.F.some(f=>f.k==='kontrak_bulan'))return;const i=c.F.findIndex(f=>f.k==='deskripsi');
 c.F.splice(i<0?c.F.length:i,0,...pform('Contract Start#kontrak_mulai:date|Extension (months)#kontrak_bulan:num|Contract End#kontrak_selesai:date'));c.F.forEach(f=>{if(/^kontrak_/.test(f.k))f.req=false});c._D=null})();
/* job levels from low to high, by code (A1, A2 … B1 …), whatever the order they were entered in */
const lvlCodes37=()=>(DB['/tingkat_jabatan']||[]).filter(x=>x.aktif!=='Inactive').map(x=>String(x.kode)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const lvlRank37=k=>lvlCodes37().indexOf(k);
/* a contract extension starts on the PCN effective date (the user, 03-12-2026) */
const ctrStart37=(e,ef)=>(pol('emp').pcn_contract_start==='No'&&e&&e.kontrak_akhir)?dAdd(e.kontrak_akhir,1):(ef||TODAY)/* Policy PCN: No = the day after the current contract (the user, 09-12-2026) */;
const _inp37pc=inp;inp=function(f,v,err){const isP=S.drawer&&S.drawer.r==='/employee_movement'&&!S.modal;
 if(isP&&/^kontrak_/.test(f.k)){const cur=drawerCur(),t=pcnT37(cur.tipe_pcn);
  if(t.r_contract!=='Yes')return '<input type="hidden" name="'+f.k+'" value="">';const e=cur.nik&&empBy(cur.nik),st=ctrStart37(e,cur.tanggal_efektif),n=+cur.kontrak_bulan||0,end=n?dAdd(mAdd(st,n),-1):'';
  if(f.k==='kontrak_mulai')return '<div class="lbl"><span>Contract Start <span class="mut small" style="font-weight:500">(from the current contract, not editable)</span></span><input type="hidden" name="kontrak_mulai" value="'+esc(st)+'"><b style="padding:10px 0">'+esc(dfmt(st))+'</b></div>';
  if(f.k==='kontrak_selesai')return '<div class="lbl"><span>Contract End <span class="mut small" style="font-weight:500">(automatic)</span></span><input type="hidden" name="kontrak_selesai" value="'+esc(end)+'"><b style="padding:10px 0">'+(end?esc(dfmt(end)):'<span class="mut">fill the extension</span>')+'</b></div>';
  return '<label class="lbl" for="f_kontrak_bulan"><span>Extension (months) <span class="req">*</span></span><input id="f_kontrak_bulan" name="kontrak_bulan" type="number" min="1" step="1" value="'+esc(v||'')+'"'+(err?' aria-invalid="true"':'')+'>'+(err?'<span class="err">'+esc(err)+'</span>':'')+'</label>'}
 if(isP&&f.k==='after'){const h=_inp37pc.apply(this,arguments);if(!/No job title is mapped to this organization/.test(h))return h;
  const cur=drawerCur(),P=PCNCH.find(x=>x[0]==='after'),req=pcnRule(cur.tipe_pcn).req.includes('after'),ff=Object.assign({},f,{req}),O=refRows('/posisi').filter(x=>x.aktif!=='Inactive').map(x=>[x.kode,x.nama]),e=cur.nik&&empBy(cur.nik);
  const pick=rpPick(ff,O.some(o=>o[0]===v)?v:'',O,err,{hint:'No job title is mapped to this organization yet, so all job titles are listed.'});
  return '<div class="pcmp full'+(v?' chg':'')+'"><span class="pcmp-l">'+esc(P[1])+(req?' <span class="req">*</span>':'')+'</span><span class="pcmp-c">'+esc(pcnCurrent(e,'after'))+'</span><span class="pcmp-a">'+ic('arrow',16)+'</span><div class="pcmp-p">'+pick+'</div></div>'}
 return _inp37pc.apply(this,arguments)};
if(typeof DYN_K!=='undefined')DYN_K.push('kontrak_bulan');
/* rules checked on save */
const _validate37pc=validate;validate=function(route,vals,id){const E=_validate37pc.apply(this,arguments)||{};if(route!=='/employee_movement'||!vals)return E;
 if(E.kontrak_bulan&&(vals.kontrak_bulan===''||vals.kontrak_bulan==null))delete E.kontrak_bulan; const t=pcnT37(vals.tipe_pcn),e=empBy(vals.nik);if(!e||!vals.tipe_pcn)return E;const nm=vals.tipe_pcn;
 if(t.r_system==='Yes')E.tipe_pcn=nm+' is a system type, used by New Employee only.';
 if(t.r_to&&!vals.after_type&&t.r_to!==e.kode_tipe_karyawan)vals.after_type=t.r_to;
 if(E.after_type&&t.r_to&&vals.after_type===t.r_to)delete E.after_type;
 if(t.r_from){const F=String(t.r_from).split(',');if(!F.includes(e.kode_tipe_karyawan))E.tipe_pcn=nm+' is only for '+F.map(k=>nmOf('/tipe_karyawan',k)||k).join(' / ')+' employees; '+e.nama+' is '+(e.tipe_karyawan||e.kode_tipe_karyawan)+'.'}
 const L0=e.kode_tingkat_jabatan,L1=vals.after_level||L0,g0=golOf({kode_tingkat_jabatan:L0}),g1=golOf({kode_tingkat_jabatan:L1}),r0=lvlRank37(L0),r1=lvlRank37(L1),act=vals.after_type==='ACT'||/acting/i.test(nmOf('/tipe_karyawan',vals.after_type)||'');
 const lv=t.r_level||'Free';let okL=true,why='';
 if(lv==='Higher level'){okL=r1>r0;why='a higher job level'}else if(lv==='Higher golongan'){okL=g1>g0;why='a higher golongan (now '+g0+')'}else if(lv==='Lower level'){okL=r1<r0&&r1>=0;why='a lower job level'}else if(lv==='Lower golongan'){okL=g1<g0;why='a lower golongan (now '+g0+')'}else if(lv==='No change'){okL=!vals.after_level||vals.after_level===L0;why='no job level change'}
 if(!okL&&!(t.r_acting==='Yes'&&act))E.after_level=nm+' needs '+why+(t.r_acting==='Yes'?', or a change to Acting':'')+'.';
 const co=pcnCoRule37(t);if(co==='Must change'&&(!vals.after_company||vals.after_company===e.kode_perusahaan))E.after_company=nm+' needs another company.';if(co==='Must not change'&&vals.after_company&&vals.after_company!==e.kode_perusahaan)E.after_company=nm+' may not change the company: use a PCN type for Transfer Company.';
 String(t.r_nochange||'').split(',').filter(k=>k&&k!=='after_company'&&k!=='after_level').forEach(k=>{if(vals[k])E[k]=(PCNCH.find(x=>x[0]===k)||[,k])[1]+' may not be changed by '+nm+'.'});
 if(t.r_contract==='Yes'){if(!(+vals.kontrak_bulan>0))E.kontrak_bulan='Fill the extension in months.';else{vals.kontrak_mulai=ctrStart37(e,vals.tanggal_efektif);vals.kontrak_selesai=dAdd(mAdd(vals.kontrak_mulai,+vals.kontrak_bulan),-1)}}
 if(E.after==='Fill at least one proposed change'&&(t.r_contract==='Yes'||t.r_to))delete E.after;
 return E};
/* posting a contract extension updates the employee's contract */
(function(){const c=CFG['/employee_movement'],op=c&&c.onPost;if(!c||c.__ctr37)return;c.__ctr37=1;c.onPost=r=>{const out=op?op(r):undefined;if(r.kontrak_selesai){const e=empBy(r.nik);if(e){e.kontrak_awal=r.kontrak_mulai;e.kontrak_akhir=r.kontrak_selesai;e.updated_at=nowS()}}return out}})();

/* a type with its own rules uses its own "must fill" list, even when empty (the old built-in defaults required Job Title for Promotion) */
const _pcnRule37=pcnRule;pcnRule=function(n){const t=pcnT37(n);if(pcnMay37(t)){const types=String(t.emp_types||'').split(',').filter(Boolean);if(t.r_to&&!types.includes(t.r_to))types.push(t.r_to);return {req:pcnCoRule37(t)==='Must change'?['after_company']:[],types}}if(t&&t.r_level!=null){const req=String(t.req_changes||'').split(',').filter(Boolean),types=String(t.emp_types||'').split(',').filter(Boolean);if(t.r_to&&!types.includes(t.r_to))types.push(t.r_to);return {req,types}}return _pcnRule37.apply(this,arguments)};

/* ---------- UAT4 quick items ---------- */
/* UAT4-13: "Manual Form" → "Input New Hire" */
(function(){const c=CFG['/new_employee'];if(c)c.add='Input New Hire'})();
/* UAT4-19 / UAT4-37: menus not used → removed from the sidebar (data kept) */
function navDrop37(r){const p=IDX[r],n=IDX_R[r];if(!p||!n)return;p.slice(0,-1).forEach(g=>{if(g.k)g.k=g.k.filter(x=>x!==n)});n.hid=1}
['/temporary_employee','/tp_ik_rate'].forEach(navDrop37);
/* UAT4-30: Termination Reason without "BPJS TK Non-Active reason" (the BPJS TK report keeps its own default per reason) */
(function(){const c=CFG['/__terminasi'];if(!c)return;c.F=c.F.filter(f=>f.k!=='bpjs_na');c.C=c.C.filter(x=>x.k!=='bpjs_na');c._D=null})();
/* UAT4-10: in Personal Data Center the Employee ID opens the preview too */
const _vpdc37n=V.pdc;V.pdc=function(route){const h=_vpdc37n.apply(this,arguments);return h.replace(/<td class="num">([^<]+)<\/td><td><button class="lnk" data-act="pdcopen" data-r="([^"]+)" data-id="([^"]+)"/g,(m,nik,r,id)=>'<td class="num"><button class="lnk" data-act="pdcopen" data-r="'+r+'" data-id="'+id+'" style="font-weight:600" title="Preview '+nik+'">'+nik+'</button></td><td><button class="lnk" data-act="pdcopen" data-r="'+r+'" data-id="'+id+'"')};
/* UAT4-11: New Hire date of birth — under 18 years gets a warning (saving is still allowed) */
const ageAt37=(dob,at)=>{if(!dob)return null;const a=new Date(dob+'T00:00:00'),b=new Date((at||TODAY)+'T00:00:00');let y=b.getFullYear()-a.getFullYear();if(b.getMonth()<a.getMonth()||(b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()))y--;return y};
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('change',e=>{const n=e.target;if(!S.drawer||S.drawer.r!=='/new_employee'||n.name!=='tanggal_lahir'||!n.value)return;
 const fm=document.getElementById('frm'),jd=fm&&fm.elements.tanggal_bergabung&&fm.elements.tanggal_bergabung.value,age=ageAt37(n.value,jd||TODAY);if(age==null||age>=18)return;
 S.drawer.vals=Object.assign({},S.drawer.vals||{},readForm());S.modal={k:'info',w:440,t:'Age under 18 years',b:'<p style="margin-top:0">The date of birth <b>'+esc(dfmt(n.value))+'</b> makes the employee <b>'+(age<0?'not born yet':age+' year(s) old')+'</b>'+(jd?' on the join date':'')+'. The minimum age is 18 years.</p><p class="mut small">Check the date. You can still continue and save if it is correct.</p>'};render()});

/* ---------- UAT4-14: transaction lists show every record, status flag at the far right, Status filter top right ----------
 * The In Progress / Approved / Posted / Drafts cards are gone. "All" is the default; the filter picks one status.
 * Bulk actions also work under "All": each action only changes records that are in the right status. */
const _vtrx37st=V.trx;V.trx=route=>{const P=pst(route);if(P.det==null&&!P.mass&&(P.ttab===undefined||P.__st37!==1)){P.ttab=P.ttab===undefined||P.__st37!==1?'All':P.ttab;P.__st37=1}
 let h=_vtrx37st(route);if(P.det!=null||P.mass)return h;
 const i=h.indexOf('<div class="pipe">'),j=h.indexOf('<div class="card" style="overflow:hidden;margin-top:16px">',i);if(i>=0&&j>i)h=h.slice(0,i)+h.slice(j);
 const T_=TRX[route],inP=r=>{const v=String(T_.date(r)||'').slice(0,10);return r.status==='Draft'||(!P.d1&&!P.d2)||(v&&(!P.d1||v>=P.d1)&&(!P.d2||v<=P.d2))},all=(DB[route]||[]).filter(inP),opts=[['All','All statuses']].concat(TSTAT.map(x=>[x[0],x[0]==='Open'?tLab(route,'In Progress'):x[0]==='Posted'?tLab(route,'Posted'):x[1]])).filter(o=>o[0]==='All'||all.some(r=>inTab(r,o[0]))||o[0]===P.ttab);
 const sel='<label class="row small" style="gap:6px;margin-left:auto"><b>Status</b><select data-chg="trxst" data-r="'+route+'" aria-label="Status filter" data-keep style="width:auto;height:36px">'+opts.map(o=>'<option value="'+o[0]+'"'+((P.ttab||'All')===o[0]?' selected':'')+'>'+esc(o[1])+' ('+all.filter(r=>inTab(r,o[0])).length+')</option>').join('')+'</select></label>';
 h=h.replace(/<span style="flex:1"><\/span><span class="mut small">Choose the status in the steps below[^<]*<\/span>/,sel);if(!h.includes('data-chg="trxst"'))h=h.replace('<div class="card" style="overflow:hidden;margin-top:16px">','<div class="row" style="margin:0 0 10px">'+sel+'</div><div class="card" style="overflow:hidden;margin-top:16px">');
 /* status flag as the last column */
 if(typeof document!=='undefined'&&document.createElement){const T=document.createElement('template');T.innerHTML=h;T.content.querySelectorAll('.card table').forEach(tb=>{const hs=[...tb.querySelectorAll('thead th')],si=hs.findIndex(x=>/^status$/i.test(x.textContent.trim()));if(si<0)return;const ci=hs.findIndex(x=>/^created$/i.test(x.textContent.trim()));if(ci<si)return;
   tb.querySelectorAll('tr').forEach(tr=>{const c=[...tr.children];if(c.length<=ci)return;c[ci].after(c[si])})});h=T.innerHTML}
 return h};
CHG.trxst=el=>{const P=pst(el.dataset.r);P.ttab=el.value;P.pg=1;P.sel=new Set();P.__st37=1;render()};
/* after saving a new record the list keeps showing every status */
const _doSave37st=doSave;doSave=function(){const D=S.drawer,r=D&&D.r;const out=_doSave37st.apply(this,arguments);if(r&&TRX[r]&&!S.drawer){const P=pst(r);if(P.ttab==='Open'||P.ttab==='Draft')P.ttab='All'}return out};

/* ---------- UAT4-08: Setup groups of every module in smaller, named groups ---------- */
function navSplit37(oldRoute,parts){const p=IDX[oldRoute];if(!p||p.length<3)return;const mod=p[0],old=p[p.length-2],i=mod.k.indexOf(old);if(i<0)return;
 const take=r=>{const n=IDX_R[r];if(!n)return null;(IDX[r]||[]).slice(0,-1).forEach(g=>{if(g.k)g.k=g.k.filter(x=>x!==n)});return n};
 const NG=parts.map(([l,R],j)=>({g:old.g+'-'+(j+1),l,k:R.map(take).filter(Boolean)})),rest=old.k.filter(x=>!x.k&&!x.hid);if(rest.length)NG[NG.length-1].k=NG[NG.length-1].k.concat(rest);
 mod.k.splice(i,1,...NG.filter(g=>g.k.length));delete IDX['g:'+old.g];
 (function walk(list,path){list.forEach(n=>{if(n.sec)return;if(!n.k){n.top=path[0]||n;IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;return}IDX['g:'+n.g]=path.concat([n]);walk(n.k,path.concat([n]))})})(NG,[mod])}
navSplit37('/policy_personnel',[['Setup · Policy & Types',['/policy_personnel','/pcn_type','/tipe_karyawan','/award_type','/discipline_setup']],['Setup · Personal Data Masters',['/id_card_type','/jenjang_pendidikan','/other_status_type','/other_attribute_type','/family_relation']]]);
navSplit37('/policy_pph',[['Setup · Policy & Rates',['/policy_pph','/ptkp','/pph_pajak','/pph_ter','/biaya_jabatan','/pph_pesangon']],['Setup · Template & Tax Office',['/pph_template','/komponen_pph','/kpp','/npwp_perusahaan']]]);
navSplit37('/policy_bpjs',[['Setup · Policy',['/policy_bpjs']],['Setup · BPJS Kesehatan',['/bpjs_kesehatan','/npp_bpjs_kes','/bpjs_kes_reason']],['Setup · BPJS Ketenagakerjaan',['/bpjs_tk','/npp_bpjs_tk']]]);

/* ---------- UAT4-07: menu groups (Employee Data, Status Changes, Setup …) are collapsible sub-menus ----------
 * Only the group of the open page is expanded; a click on a group header opens or closes it; searching opens all. */
S.sgOpen=S.sgOpen||{};
sbLeaves=function(n,hit){let h='';const q=(S.rq||'').trim(),loose=n.k.filter(x=>!x.k&&hit(x));if(loose.length)h+=loose.map(x=>railLeaf(x)).join('');
 n.k.filter(x=>x.k).forEach(g=>{const L=[];(function f(z,pre){z.forEach(x=>{if(x.k)f(x.k,x.l);else if(hit(x))L.push([x,pre])})})(g.k,'');if(!L.length)return;
  const cur=L.some(x=>x[0].r===S.v),st=S.sgOpen[g.g],open=q?true:st===undefined?cur:st;
  h+='<button class="sbg sbgt'+(open?' open':'')+(cur?' cur':'')+'" data-act="sgtog" data-id="'+esc(g.g)+'" aria-expanded="'+open+'"><span>'+esc(g.l)+'</span><span class="sbgn">'+L.length+'</span>'+ic('chev',12)+'</button>'+(open?L.map(x=>railLeaf(x[0],x[1])).join(''):'')});return h};
ACT.sgtog=id=>{const g=IDX['g:'+id],n=g&&g[g.length-1];let cur=false;if(n)(function f(z){z.forEach(x=>{if(x.k)f(x.k);else if(x.r===S.v)cur=true})})(n.k);const st=S.sgOpen[id];S.sgOpen[id]=!(st===undefined?cur:st);render()};

/* UAT4-42: Expand all / Collapse all in the group bar */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.g-all');if(!b)return;const bar=b.closest('.g-bar'),T=bar&&bar.nextElementSibling&&bar.nextElementSibling.querySelector('table.g-t');if(!T)return;const GO=S.gOpen37||(S.gOpen37={}),on=b.dataset.v==='1';
 T.querySelectorAll('tr.g-grp').forEach(g=>{if(g.dataset.gv)GO[g.dataset.gv]=on});render()});
/* a grouped list shows all its rows (groups start collapsed), so every group shows its full count */
const _pgSize37g=pgSize;pgSize=function(route){const P=S.P&&S.P[route],G=P&&P.__grid;if(G&&Object.values(G).some(x=>x&&x.g&&x.g.length))return 100000;return _pgSize37g.apply(this,arguments)};

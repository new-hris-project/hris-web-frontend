/* ===== Compile batch 24 Nov (3): family, zoom in dialogs, policy save/lock/log, master code & delete rules, Yes/No,
   org tree expand/collapse, SO revise, company links, Blue-style Company / Location / Organization / Job design ===== */

/* ---------- 1. Family: add / edit / delete from Personal Data Center, date of death ---------- */
(function(){const s=secById('family');if(!s||/tgl_wafat/.test(s.f))return;s.f=s.f.replace('Alive#hidup:bool','Still Living#hidup:bool|Date of Death#tgl_wafat:date');s.F=pform(s.f);s.G=s.cols.split(',').map(k=>s.F.find(f=>f.k===k))})();
const _pdcSection22=pdcSection;pdcSection=function(route,e,sid,edit){return _pdcSection22(route,e,sid,edit||(route==='/personal_data_center'&&sid==='family'))};
PMOK.pdcrec_v=(o,M)=>{const E={};if(M.ctx&&M.ctx.sid==='family'){if(!o.hidup)o.hidup='Yes';if(o.hidup==='No'&&!o.tgl_wafat)E.tgl_wafat='Enter the date of death';else if(o.tgl_wafat&&o.tgl_wafat>TODAY)E.tgl_wafat='Date of death cannot be in the future';else if(o.tgl_wafat&&o.tgl&&o.tgl_wafat<o.tgl)E.tgl_wafat='Date of death is before the birth date';if(o.hidup==='Yes')o.tgl_wafat=''}return E};
function famDeathToggle(){const h=document.getElementById('f_hidup'),d=document.getElementById('f_tgl_wafat');if(!h||!d||!S.modal||S.modal.act!=='pdcrec')return;const lb=d.closest?d.closest('label,.lbl,.fld'):null;if(lb&&lb.style)lb.style.display=h.value==='No'?'':'none'}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='f_hidup')famDeathToggle()});

/* ---------- 5. Yes/No fields: only Yes or No, default No ---------- */
const YN_DEFYES=['hidup','aktif','still_living'];
const _inp22=inp;inp=function(f,v,err){
 const yn=f&&(f.type==='bool'||(f.type==='sel'&&f.opts&&f.opts.length===2&&f.opts.slice().sort().join()==='No,Yes'));
 if(!yn)return _inp22.apply(this,arguments);
 const dv=(v===''||v==null)?(YN_DEFYES.includes(f.k)?'Yes':'No'):v;
 return _inp22.call(this,f,dv,err).replace(/<option value="">[^<]*<\/option>/,'')};

/* ---------- 2. Zoom also in drawers and dialogs; Ctrl + / Ctrl − / Ctrl 0 ---------- */
const zmBox=cls=>'<div class="zm zm-s '+cls+'" role="group" aria-label="Zoom"><button data-act="zoom" data-id="-1" aria-label="Zoom out" title="Zoom out (Ctrl −)">−</button><button data-act="zoom" data-id="0" aria-label="Reset zoom" title="Reset zoom (Ctrl 0)">'+Math.round(ZOOM*100)+'%</button><button data-act="zoom" data-id="1" aria-label="Zoom in" title="Zoom in (Ctrl +)">+</button></div>';
const _render22z=render;render=function(){_render22z();const ov=document.getElementById('ov');if(!ov||!ov.querySelectorAll)return;
 ov.querySelectorAll('.drw,.md').forEach(p=>{if(p.style)p.style.zoom=ZOOM===1?'':String(ZOOM)});
 const dh=ov.querySelector('.drw .dh');if(dh&&!dh.querySelector('.zm')){const x=dh.querySelector('[data-act="close"]');if(x)x.insertAdjacentHTML('beforebegin',zmBox('zm-d'))}
 const mh=ov.querySelector('.md .mh');if(mh&&!mh.querySelector('.zm'))mh.insertAdjacentHTML('afterbegin',zmBox('zm-m'));
 famDeathToggle()};
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;if(e.key==='='||e.key==='+'){e.preventDefault();ACT.zoom('1')}else if(e.key==='-'||e.key==='_'){e.preventDefault();ACT.zoom('-1')}else if(e.key==='0'){e.preventDefault();ACT.zoom('0')}},true);

/* ---------- 6. Masters: code read-only on edit; delete refused when the record is used ---------- */
const LOCKF={'/perusahaan':['kode','nama'],'/tipe_karyawan':'*'};
const ONLYF={'/tipe_karyawan':['bulan']};
const isMaster=c=>c&&c.F&&c.F.some(f=>f.k==='kode')&&!c.tabs&&!c.ttabs&&!c.pdc;
const _render22m=render;render=function(){_render22m();const D=S.drawer;if(!D||!D.id||!D.r)return;const c=CFG[D.r];if(!isMaster(c)&&!ONLYF[D.r])return;
 const fm=document.getElementById('frm');if(!fm||!fm.elements)return;
 const lock=k=>{const el=fm.elements[k];if(!el||el.dataset&&el.dataset.lk)return;if(el.tagName==='SELECT'){el.disabled=true}else{el.readOnly=true}if(el.classList)el.classList.add('lk');if(el.dataset)el.dataset.lk='1';el.title='Cannot be changed after the record is created';
  const lb=el.closest&&el.closest('label');if(lb&&lb.classList)lb.classList.add('lkw');if(lb&&!lb.querySelector('.lkn'))lb.insertAdjacentHTML('beforeend','<span class="lkn">'+ic('key',12)+'Locked — cannot be changed after creation</span>')};
 if(ONLYF[D.r]){c.F.forEach(f=>{if(!ONLYF[D.r].includes(f.k))lock(f.k)});if(fm.elements.__status)lock('__status')}
 else{lock('kode');(LOCKF[D.r]||[]).forEach(lock)}};
/* disabled selects are still read by readForm (it reads .value), so nothing else changes on save */
let REFIX=null;
function refIndex(){if(REFIX)return REFIX;REFIX={};Object.keys(CFG).forEach(x=>{(CFG[x].F||[]).forEach(f=>{if(f.type==='ref'&&f.arg){(REFIX[f.arg]=REFIX[f.arg]||new Set()).add(f.k)}})});
 Object.keys(RESOLVE||{}).forEach(k=>{const t=RESOLVE[k][0];(REFIX[t]=REFIX[t]||new Set()).add(k)});
 (REFIX['/department']=REFIX['/department']||new Set()).add('parent_code');return REFIX}
const USEDNAME={'/personal_data_center':'Employees'};
function usageOf(route,code){const keys=[...(refIndex()[route]||[])].concat(['kode_'+route.slice(1)]);const out=[],seen=new Set();
 const scan=(label,rows)=>{if(!Array.isArray(rows)||seen.has(rows))return;seen.add(rows);const n=rows.filter(r=>r&&keys.some(k=>r[k]!==undefined&&String(r[k])===String(code))).length;if(n)out.push([label,n])};
 scan('Employees',EMP());
 Object.keys(DB).forEach(ds=>{if(ds===dsOf(route)||!Array.isArray(DB[ds]))return;const r=Object.keys(CFG).find(x=>dsOf(x)===ds);scan(USEDNAME[ds]||(r?en(CFG[r].ti):ds.replace(/^\//,'').replace(/_/g,' ')),DB[ds])});
 return out}
const _del22=ACT.del;ACT.del=(id,b)=>{const r=b.dataset.r||(S.drawer||{}).r,row=rowOf(r,id);
 if(row&&row.kode!=null&&isMaster(CFG[r])){const u=usageOf(r,row.kode);if(u.length){const k=row.aktif!==undefined?'aktif':'status';
  openModal({k:'confirm',t:'This data is in use',b:'<b>'+esc(row.kode)+' – '+esc(row.nama||'')+'</b> cannot be deleted because it is used in: <ul class="usel">'+u.slice(0,8).map(x=>'<li>'+esc(x[0])+' <span class="mut">('+x[1]+' record'+(x[1]>1?'s':'')+')</span></li>').join('')+'</ul>'+(row[k]==='Inactive'?'It is already inactive.':'You can set it to <b>Inactive</b> instead, so it can no longer be chosen for new data.'),ok:row[k]==='Inactive'?'OK':'Set Inactive',act:row[k]==='Inactive'?'mclose':'inact22',i:'key',id,r});return}}
 return _del22(id,b)};
ACT.inact22=(id,b)=>{const r=b.dataset.r,row=rowOf(r,id);if(!row)return;row[row.aktif!==undefined?'aktif':row.status!==undefined?'status':'aktif']='Inactive';row.updated_at=nowS();row.updated_by=meName();S.modal=null;S.drawer=null;save();render();toast(esc(row.nama||row.kode)+' set to Inactive.')};

/* ---------- 3. Policy: changes apply only on Save, unsaved warning, locked when in use, change log ---------- */
const POLUSE={'emp.empid':()=>EMP().length,'emp.pcn':()=>(DB['/employee_movement']||[]).length,'emp.vio':()=>(DB['/violation_entry']||[]).length,'emp.awd':()=>(DB['/award_entry']||[]).length,'trm.trm':()=>(DB['/employee_termination']||[]).length,'lv.lv':()=>(DB['/leave_application']||[]).length,'loan.loan':()=>(DB['/loan_application']||[]).length};
function polUsed(k,key){const c=(DB.policy&&DB.policy.cnt)||{};const n=Object.keys(c).filter(x=>x===k+'.'+key||x.indexOf(k+'.'+key+'.')===0).reduce((a,x)=>a+c[x],0);return n+(POLUSE[k+'.'+key]?POLUSE[k+'.'+key]():0)}
const polDirty=r=>{const P=pst(r);return !!(P.ndraft&&Object.keys(P.ndraft).length)||!!P.fdirty};
function polLog(k,page,tab,ch){DB.policyLog=DB.policyLog||[];DB.policyLog.unshift({k,page,tab,at:nowS(),by:meName(),ch});DB.policyLog=DB.policyLog.slice(0,200)}
const _vpol22=V.policy;V.policy=route=>{const P_=POLPAGES.find(x=>x.r===route),P=pst(route),p=pol(P_.k),t=P_.tabs[(P.ptab||1)-1];
 /* show the draft numbering values without storing them */
 const bk={};if(P.ndraft)Object.keys(P.ndraft).forEach(key=>{const n=polNum(P_.k,key);bk[key]=JSON.stringify(n);Object.assign(n,P.ndraft[key])});
 let h;try{h=_vpol22(route)}finally{Object.keys(bk).forEach(key=>{const n=polNum(P_.k,key);Object.keys(n).forEach(x=>delete n[x]);Object.assign(n,JSON.parse(bk[key]))})}
 /* lock numbering already in use */
 if(t&&t.num&&(P.ptab||0)>0){t.num.forEach(n=>{const u=polUsed(P_.k,n[0]);if(!u)return;
   const re=new RegExp('(<(?:input|select)[^>]*data-k="'+n[0]+'" data-f="(?:fmt|method|reset)"[^>]*?)(\\s?disabled)?(>)','g');h=h.replace(re,'$1 disabled title="In use: '+u+' number(s) already issued"$3');
   h=h.replace('<b style="font-weight:600">'+esc(n[1])+'</b>','<b style="font-weight:600">'+esc(n[1])+'</b><div class="pl-lock">'+ic('key',12)+'Locked — '+u+' number(s) already issued. Only digits can be increased.</div>')});
  const dirty=P.ndraft&&Object.keys(P.ndraft).length;
  h=h.replace(/<p class="mut small" style="padding:0 16px 14px;margin:0">Changes are saved immediately[^<]*<\/p>/,'<div class="row pl-act"><span class="mut small">'+(dirty?'<span class="pl-dirty">'+ic('alert',14)+'Unsaved changes</span>':'Changes take effect only after you click Save, and apply to new records only.')+'</span><span style="flex:1"></span>'+B('Discard','polndis',{i:'undo',r:route,dis:!dirty})+B('Save Numbering','polnsave',{p:1,i:'check',r:route,dis:!dirty})+'</div>')}
 if(P.fdirty)h=h.replace('<span class="mut small">Used by:','<span class="pl-dirty">'+ic('alert',14)+'Unsaved changes</span><span class="mut small">Used by:');
 /* change log */
 const L_=(DB.policyLog||[]).filter(x=>x.k===P_.k).slice(0,15);
 h+='<section class="card pl-log"><div class="tbar"><b>Change log</b><span class="mut small">Who changed what and when</span></div>'+(L_.length?'<div class="tw"><table><thead><tr><th>Date & time</th><th>Changed by</th><th>Tab</th><th>Change</th></tr></thead><tbody>'+L_.map(x=>'<tr><td class="num">'+esc(x.at)+'</td><td>'+esc(x.by)+'</td><td>'+esc(x.tab)+'</td><td class="small">'+x.ch.map(c=>'<div><b style="font-weight:600">'+esc(c[0])+'</b>: <span class="mut">'+esc(String(c[1]))+'</span> → '+esc(String(c[2]))+'</div>').join('')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="empty">No change yet. Default settings are in use.</p>')+'</section>';
 return h};
CHG.poln=el=>{const r=el.dataset.r,P_=POLPAGES.find(x=>x.r===r),P=pst(r),key=el.dataset.k,f=el.dataset.f,cur=polNum(P_.k,key);let v=el.value;
 if(f==='dig'){v=Math.max(1,Math.min(10,+v||4));if(polUsed(P_.k,key)&&v<+cur.dig){toast('Digits can only be increased while numbers are in use.');v=+cur.dig}}if(f==='fmt')v=v.slice(0,20);
 P.ndraft=P.ndraft||{};P.ndraft[key]=Object.assign({},P.ndraft[key]||{},{[f]:v});if(Object.keys(P.ndraft[key]).every(x=>String(P.ndraft[key][x])===String(cur[x])))delete P.ndraft[key];render()};
ACT.polndis=(id,b)=>{pst(b.dataset.r).ndraft=null;render();toast('Changes discarded.')};
ACT.polnsave=(id,b)=>{const r=b.dataset.r,P_=POLPAGES.find(x=>x.r===r),P=pst(r),p=pol(P_.k),t=P_.tabs[(P.ptab||1)-1],ch=[];if(!P.ndraft)return;
 Object.keys(P.ndraft).forEach(key=>{const n=polNum(P_.k,key),lab=(t.num.find(x=>x[0]===key)||[key,key])[1];Object.keys(P.ndraft[key]).forEach(f=>{ch.push([lab+' · '+({fmt:'Format',dig:'Digits',reset:'Reset',method:'Method'})[f],n[f],P.ndraft[key][f]]);n[f]=P.ndraft[key][f]});if(p.num&&p.num[key])p.num[key]=n;else p[key]=n});
 p.updated_at=nowS();p.updated_by=meName();if(ch.length)polLog(P_.k,P_.t,t.l,ch);P.ndraft=null;save();render();toast(P_.t+' numbering saved.')};
function polMarkDirty(e){const f=e.target&&e.target.closest&&e.target.closest('#polf');if(!f)return;const r=S.v,P=pst(r);if(P.fdirty)return;const P_=POLPAGES.find(x=>x.r===r);if(!P_)return;const t=P_.tabs[(P.ptab||1)-1],o={};
 pform(t.f==='DYN'?pphFields():t.f).forEach(x=>{const el=document.getElementById('f_'+x.k);if(el)o[x.k]=el.value});const fid=e.target.id,pos=e.target.selectionStart;P.vals=Object.assign({},P.vals||{},o);P.fdirty=true;render();
 const n=document.getElementById(fid);if(n&&n.focus){n.focus();try{if(pos!=null)n.setSelectionRange(pos,pos)}catch(x){}}}
document.addEventListener('input',polMarkDirty);document.addEventListener('change',polMarkDirty);
const _polsave22=ACT.polsave;ACT.polsave=(id,b)=>{const r=(b&&b.dataset.r)||S.v,P_=POLPAGES.find(x=>x.r===r),P=pst(r),t=P_.tabs[(P.ptab||1)-1],F=pform(t.f==='DYN'?pphFields():t.f),before=JSON.parse(JSON.stringify(pol(P_.k)));
 _polsave22(id,b);if(P.err)return;const after=pol(P_.k),ch=F.filter(f=>String(before[f.k])!==String(after[f.k])).map(f=>[f.l,before[f.k],after[f.k]]);if(ch.length){polLog(P_.k,P_.t,t.l,ch);save()}P.fdirty=false;render()};
ACT.poldef=(id,b)=>{const r=b.dataset.r,P_=POLPAGES.find(x=>x.r===r),P=pst(r),t=P_.tabs[(P.ptab||1)-1],F=pform(t.f==='DYN'?pphFields():t.f),o={};F.forEach(f=>o[f.k]=POLDEF[P_.k][f.k]);P.vals=o;P.err=null;P.fdirty=true;render();toast('Default values loaded. Click Save Policy to apply them.')};
/* leaving a policy page with unsaved changes */
function polGuard(next){const r=S.v;if(!POLPAGES.some(x=>x.r===r)||!polDirty(r))return false;
 openModal({k:'confirm',t:'Leave without saving?',b:'You have unsaved changes on <b>'+esc(POLPAGES.find(x=>x.r===r).t)+'</b>. If you leave now they will be lost.',ok:'Leave without saving',act:'polleave',d:1,i:'out',id:JSON.stringify(next)});return true}
ACT.polleave=id=>{const n=JSON.parse(id),P=pst(S.v);P.ndraft=null;P.fdirty=false;P.vals=null;P.err=null;S.modal=null;if(n.go)_go22(n.go);else if(n.tab!=null){P.ptab=n.tab;render()}};
const _go22=go;go=function(r){if(r!==S.v&&polGuard({go:r}))return;return _go22(r)};
const _poltab22=ACT.poltab;ACT.poltab=(id,b)=>{if(polGuard({tab:+id}))return;_poltab22(id,b)};
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('beforeunload',e=>{if(POLPAGES.some(x=>x.r===S.v)&&polDirty(S.v)){e.preventDefault();e.returnValue=''}});

/* ---------- 7. Organization Structure: Expand all / Collapse all, every organization reachable ---------- */
V.org=route=>{const P=pst(route),Dp=(DB['/department']||[]).filter(d=>d.aktif!=='Inactive'),A=activeEmps(),q=(P.q||'').toLowerCase(),has=new Set(Dp.map(d=>d.kode));
 const isRoot=d=>!d.parent_code||!has.has(d.parent_code)||d.parent_code===d.kode;
 let roots=Dp.filter(isRoot);if(P.par)roots=Dp.filter(d=>d.kode===P.par);
 if(!P.open)P.open=[];
 const depth=+(P.lvl||0);
 const posOf=k=>(DB['/trn_posisi']||[]).filter(t=>t.kode_department===k);
 const holders=(dk,pk)=>A.filter(e=>e.kode_department===dk&&e.kode_posisi===pk);
 const kidsOf=k=>Dp.filter(x=>x.parent_code===k&&x.kode!==k);
 const memo={};const match=d=>{if(!q)return true;if(memo[d.kode]!=null)return memo[d.kode];memo[d.kode]=false;const m=d.nama.toLowerCase().includes(q)||String(d.kode).includes(q)||posOf(d.kode).some(p=>String(p.nama_posisi).toLowerCase().includes(q)||holders(d.kode,p.kode_posisi).some(e=>(e.nama+e.nik).toLowerCase().includes(q)))||kidsOf(d.kode).some(match);memo[d.kode]=m;return m};
 const node=(d,lv)=>{if(!match(d))return '';const kids=kidsOf(d.kode),op=(P.open.includes(d.kode)||!!q)&&(!depth||lv<depth),ps=posOf(d.kode),n=A.filter(e=>e.kode_department===d.kode).length;
  return '<div><div class="row" style="flex-wrap:nowrap;gap:4px"><button class="icb" data-act="otog" data-id="'+esc(d.kode)+'" aria-expanded="'+op+'" aria-label="'+(op?'Collapse':'Expand')+' '+esc(d.nama)+'"'+(!kids.length&&!ps.length?' style="visibility:hidden"':'')+'>'+ic(op?'down':'right',16)+'</button><div class="tn" style="cursor:default"><span class="chip c-pr" style="width:30px;height:30px;border-radius:8px;padding:0;justify-content:center">'+ic('org',15)+'</span><span style="flex:1"><b style="font-weight:600">'+esc(d.nama)+'</b><span class="mut" style="font-size:12px;display:block">'+esc(d.kode)+' · '+esc(d.nama_tipe_organisasi||'')+(d.kode_org_level?' · Level '+esc(d.kode_org_level):'')+(kids.length?' · '+kids.length+' sub-organization'+(kids.length>1?'s':''):'')+'</span></span><span class="chip">'+n+' employees</span></div></div>'+
  (op?'<div class="tkids">'+ps.map(p=>{const H=holders(d.kode,p.kode_posisi),pos=POS.find(x=>x[0]===p.kode_posisi),g=pos?GRADE[pos[3]]:'';return '<div class="tn" style="cursor:default;background:#FBFBFD"><span class="chip" style="min-width:28px;justify-content:center">'+g+'</span><span style="flex:1"><b style="font-weight:600">'+esc(p.nama_posisi)+'</b><span class="mut" style="font-size:12px;display:block">'+(H.length?H.map(e=>'<button class="lnk" style="font-size:12px;font-weight:500" data-act="openemp" data-id="'+e.nik+'">'+esc(e.nama)+' ('+e.nik+')</button>').join(', '):'Vacant')+'</span></span></div>'}).join('')+kids.map(k=>node(k,lv+1)).join('')+'</div>':'')+'</div>'};
 const opt='<select data-chg="opar" aria-label="Organization parent" style="width:auto;max-width:260px"><option value="">Parent: All organizations</option>'+Dp.filter(d=>kidsOf(d.kode).length).sort((a,b)=>a.nama.localeCompare(b.nama)).map(d=>'<option value="'+esc(d.kode)+'"'+(P.par===d.kode?' selected':'')+'>'+esc(d.nama)+'</option>').join('')+'</select><select data-chg="olvl" aria-label="Levels shown" style="width:auto"><option value="">Levels: All</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'"'+(depth===n?' selected':'')+'>'+n+' level'+(n>1?'s':'')+'</option>').join('')+'</select>';
 return ph('Organization Structure','',B('Collapse all','onone',{i:'right'})+B('Expand all','oall',{i:'down'}))+'<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q||'')+'" placeholder="Search organization / position / employee..." aria-label="Search position or employee"></label>'+opt+'<span class="mut small">The letter before each position is its position grade group</span></div><div class="tree" style="padding:16px">'+(roots.map(d=>node(d,0)).join('')||'<p class="empty">No organization.</p>')+'</div></section>'};
ACT.oall=()=>{pst('/organization_structure').open=(DB['/department']||[]).map(d=>d.kode);render();toast('All organizations expanded.')};
ACT.onone=()=>{pst('/organization_structure').open=[];render()};
ACT.otog=id=>{const P=pst('/organization_structure');P.open=P.open||[];P.open=P.open.includes(id)?P.open.filter(x=>x!==id):P.open.concat(id);render()};
CHG.opar=el=>{pst('/organization_structure').par=el.value;render()};
CHG.olvl=el=>{pst('/organization_structure').lvl=el.value;render()};

/* ---------- 8. SO Setup: Revise an active / submitted SO into a new Draft version ---------- */
const soVer=s=>+(String(s.version).match(/v(\d+)$/)||[0,1])[1];
const _vso22=V.so;V.so=route=>{soInit();const P=pst(route);DB.so.forEach(s=>{if(!s.status)s.status='Active'});let h=_vso22(route);
 if(P.soid){const s=DB.so.find(x=>x.id===P.soid);if(!s)return h;const hist=DB.so.filter(x=>x.kode_department===s.kode_department).sort((a,b)=>soVer(b)-soVer(a)),dr=hist.find(x=>x.status==='Draft'&&x.id!==s.id);
  let extra='';if(s.status==='Submitted')extra+=B('Approve','soappr',{p:1,i:'check'});if(s.status!=='Draft'&&s.status!=='History')extra+=B(dr?'Open Draft '+dr.version.replace(/^.*-/,''):'Revise','sorev',{i:'edit'});
  h=h.replace('<span class="sr-x"></span>','').replace(/(data-act="sob"[^>]*>[\s\S]*?<\/button>)/,'$1'+extra);
  const bar='<div class="sovh">'+ic('clip',14)+'<span>Versions:</span>'+hist.map(x=>'<button class="chip'+(x.id===s.id?' c-pr':'')+'" data-act="sosel" data-id="'+x.id+'">'+esc(x.version)+' · '+esc(x.status)+'</button>').join('')+'</div>';
  h=h.replace('<section class="card"',bar+'<section class="card"');
  if(s.status==='Draft'&&s.from)h=h.replace('<section class="card"','<div class="banner" style="margin-bottom:12px">'+ic('info',18)+'<span>Revision of <b>'+esc(s.from)+'</b>. Change the budget or add positions, then Submit. When it is approved it becomes the active SO and '+esc(s.from)+' is kept as history.</span></div><section class="card"')}
 return h};
ACT.sorev=()=>{const s=DB.so.find(x=>x.id===pst('/so_setup').soid);const ex=DB.so.find(x=>x.kode_department===s.kode_department&&x.status==='Draft');if(ex){pst('/so_setup').soid=ex.id;render();return}
 const mx=Math.max(...DB.so.filter(x=>x.kode_department===s.kode_department).map(soVer)),id=Math.max(...DB.so.map(x=>x.id))+1;
 const n={id,kode_department:s.kode_department,department:s.department,version:String(s.version).replace(/v\d+$/,'v'+(mx+1)),status:'Draft',from:s.version,created_at:nowS(),created_by:meName(),pos:s.pos.map(p=>Object.assign({},p,{changed:false}))};
 DB.so.push(n);pst('/so_setup').soid=id;save();render();toast('Draft '+n.version+' created from '+s.version+'. Budgets can now be changed.')};
ACT.soappr=()=>{const s=DB.so.find(x=>x.id===pst('/so_setup').soid);DB.so.filter(x=>x.kode_department===s.kode_department&&x.id!==s.id&&x.status==='Active').forEach(x=>x.status='History');s.status='Active';s.approved_at=nowS();s.approved_by=meName();save();render();toast(s.version+' approved and now active.')};
/* list: show the newest version per department, older ones through the version bar */
const _soList22=V.so;V.so=route=>{const P=pst(route);if(P.soid)return _soList22(route);const all=DB.so||[];soInit();const keep=DB.so;
 const latest={};DB.so.forEach(s=>{const c=latest[s.kode_department];const rank=x=>(x.status==='Draft'?3:x.status==='Submitted'?2:x.status==='Active'?1:0)*1000+soVer(x);if(!c||rank(s)>rank(c))latest[s.kode_department]=s});
 DB.so=Object.values(latest).sort((a,b)=>keep.indexOf(a)-keep.indexOf(b));let h;try{h=_soList22(route)}finally{DB.so=keep}return h};

/* ---------- 9. Company Structure: BPJS and PTK lines open their setup filtered to the company ---------- */
const _vcos22=V.costruct;V.costruct=route=>{let h=_vcos22(route);const P=pst('/company_structure'),cur=refFind('/perusahaan',P.cosel);if(!cur)return h;
 const lk=(r,l)=>'<button class="lnk small" data-act="colink" data-id="'+r+'">'+l+' '+ic('arrow',12)+'</button>';
 h=h.replace('<b>BPJS registration</b>','<div class="row jb"><b>BPJS registration</b><span class="row" style="gap:12px">'+lk('/npp_bpjs_kes','BPJS Kesehatan')+lk('/npp_bpjs_tk','BPJS TK')+'</span></div>');
 h=h.replace('<b>PTK approval rule</b>','<div class="row jb"><b>PTK approval rule</b>'+lk('/ptk_rule','Open rule')+'</div>');return h};
ACT.colink=id=>{const cur=refFind('/perusahaan',pst('/company_structure').cosel);if(!cur)return;const P=pst(id);P.q=id==='/ptk_rule'?cur.nama:cur.kode;P.page=0;go(id);toast('Showing '+cur.nama+' only. Clear the search to see all companies.')};

/* ---------- 10–11. Blue concept: Company Design, Location Master, Organization Design, Job Level, Job Title Design ---------- */
/* new masters from Blue */
MS('/org_level','Organization Level','Levels of the organization structure. Level 0 is the top.','Add Level','Search level...','','',[['0','Board of Directors'],['1','Division'],['2','Department'],['3','Section'],['4','Unit']]);
MS('/org_group','Organization Group','Groups organizations for reporting. One organization can be in one group only.','Add Organization Group','Search group...','','',[['HO','Head Office'],['EST','Estate'],['MIL','Mill'],['DS','Downstream']]);
MS('/org_add_group','Organization Additional Group','Extra grouping of organizations (optional).','Add Additional Group','Search group...','','',[['CC','Cost Center'],['PC','Profit Center']]);
MS('/jl_group','Job Level Group','Groups job levels for reporting. One job level can be in one group only. PTK Order ranks the groups for PTK (A lowest).','Add Job Level Group','Search group...','PTK Order#urutan_ptk','PTK Order#urutan_ptk:sel=A,B,C,D,E,F,G,H,J',[['NS','Non Staff'],['STF','Staff'],['MGR','Manager'],['EXE','Executive']]);
MS('/building','Building','Buildings at each location.','Add Building','Search building...','Location#kode_lokasi','Location#kode_lokasi:ref=/lokasi|Address#alamat:area',[]);
MS('/room','Room','Rooms per building, used as the work room of an organization.','Add Room','Search room...','Building#kode_building|Phone#telp|Floor Space (m²)#luas','Building*#kode_building:ref=/building|Phone#telp|Floor Space (m²)#luas:num',[]);
L('/org_room',{ti:'Organization Room / Building',su:'Which room each organization works in.',add:'Assign Organization',q:'Search organization...',c:'Organization#kode_department|Room#kode_room|Created|Updated',f:'Organization*#kode_department:ref=/department|Room*#kode_room:ref=/room'});
L('/indirect_command',{ti:'Indirect Command',su:'Job titles that also report to another job title (indirect line).',add:'Add Indirect Line',q:'Search job title...',c:'Job Title#kode_posisi|Indirect Superior#kode_posisi_atasan|Created|Updated',f:'Job Title*#kode_posisi:ref=/posisi|Reports indirectly to*#kode_posisi_atasan:ref=/posisi'});
['/org_level','/org_group','/org_add_group','/jl_group','/building','/room','/org_room','/indirect_command'].forEach(r=>LIVE.add(r));
/* Blue fields on existing masters (additive) */
function addF(r,spec,after){const c=CFG[r];if(!c)return;const nf=pform(spec).filter(f=>!c.F.some(x=>x.k===f.k));const i=after?c.F.findIndex(f=>f.k===after):-1;if(i<0)c.F.push(...nf);else c.F.splice(i+1,0,...nf)}
addF('/perusahaan','NPWP#npwp|Address#alamat:area|City#kode_kota:ref=/kota|Zip Code#kodepos|Phone#telp|Facsimile#fax|E-mail#email:email|Director#direktur:emp','nama');
addF('/lokasi','State / Province#provinsi|Country#negara','kode_kota');
addF('/lokasi_group','Description#keterangan:area');
addF('/department','Organization Level*#kode_org_level:ref=/org_level|Organization Parent#parent_code:ref=/department|Organization Group#kode_org_group:ref=/org_group|Org. Additional Group#kode_org_add_group:ref=/org_add_group|Initiator#initiator:emp|Description#keterangan:area','nama');
addF('/tingkat_jabatan','Job Level Group#kode_jl_group:ref=/jl_group|Lower Point#lower_point:num|Upper Point#upper_point:num|Mid Point#mid_point:num','nama');
addF('/posisi','Job Title Alias#alias|Organization#kode_department:ref=/department|Point#point:num|Initiator#initiator:emp|Description#keterangan:area','kode_tingkat_jabatan');
CFG['/department'].sec=Object.assign({},CFG['/department'].sec||{},{kode_org_level:'Structure',initiator:'Other'});
/* seed the new Blue tables and the level of existing organizations (from the tree depth) */
const NEW22=['/org_level','/org_group','/org_add_group','/jl_group','/building','/room','/org_room','/indirect_command'];
function seed22(){NEW22.forEach(r=>{if(!DB[r]){const c=CFG[r];DB[r]=(c.seed||[]).map((a,i)=>toRow(c,a,i))}});orgLvlSeed()}
const _load22=load;load=function(){const r=_load22.apply(this,arguments);if(r)seed22();return r};
const _seedAll22=seedAll;seedAll=function(){const r=_seedAll22.apply(this,arguments);seed22();return r};
function orgLvlSeed(){const D=DB['/department']||[];if(D.some(d=>d.kode_org_level))return;const by={};D.forEach(d=>by[d.kode]=d);const dep=d=>{let n=0,x=d;const seen=new Set();while(x&&x.parent_code&&by[x.parent_code]&&!seen.has(x.kode)){seen.add(x.kode);x=by[x.parent_code];n++}return n};D.forEach(d=>{d.kode_org_level=String(Math.min(4,dep(d)))})}
/* Blue code length rules (new records) */
const CODEMAX={'/perusahaan':[10],'/lokasi':[15],'/lokasi_group':[10],'/building':[10],'/room':[10],'/org_level':[5,'num'],'/department':[15],'/org_group':[3],'/tingkat_jabatan':[10],'/jl_group':[5],'/posisi':[10]};
const _validate22=validate;validate=function(route,vals,id){const E=_validate22.apply(this,arguments);const m=CODEMAX[route];
 if(m&&!id&&vals.kode&&!E.kode){if(String(vals.kode).length>m[0])E.kode='Code must be at most '+m[0]+' characters';else if(m[1]==='num'&&!/^\d+$/.test(vals.kode))E.kode='Level code must be a number'}
 if(route==='/department'&&vals.parent_code&&vals.parent_code===vals.kode)E.parent_code='An organization cannot be its own parent';
 if(route==='/tingkat_jabatan'&&vals.lower_point!==''&&vals.upper_point!==''&&vals.lower_point!=null&&vals.upper_point!=null&&+vals.upper_point<+vals.lower_point)E.upper_point='Upper point must be at least the lower point';
 return E};
LOCKF['/department']=['kode','kode_org_level','initiator'];LOCKF['/posisi']=['kode','initiator','keterangan'];LOCKF['/org_group']=['kode'];LOCKF['/jl_group']=['kode'];
/* mid point fills itself */
document.addEventListener('input',e=>{const id=e.target&&e.target.id;if(id!=='f_lower_point'&&id!=='f_upper_point')return;const a=+((document.getElementById('f_lower_point')||{}).value||0),b=+((document.getElementById('f_upper_point')||{}).value||0),m=document.getElementById('f_mid_point');if(m&&(a||b))m.value=Math.round((a+b)/2*100)/100});
const _render22p=render;render=function(){_render22p();const m=document.getElementById('f_mid_point');if(m&&S.drawer&&S.drawer.r==='/tingkat_jabatan'){m.readOnly=true;if(m.classList)m.classList.add('lk')}};

/* workspace page in the Blue layout: Tasks and Display on the left, the work on the right */
const BWS={
 '/company_design':{t:'Company Design',d:'Define companies and see the company list. Company code and name cannot be changed after creation.',tasks:[['Company','/perusahaan'],['Business Group','/group_bisnis'],['Business Unit','/unit_bisnis'],['Company Location','/detail_perusahaan']],disp:[['Company List','colist'],['Company Structure','/company_structure']]},
 '/location_master':{t:'Location Master',d:'Location, location group, building and room. Codes cannot be changed after creation; a location can be deleted only if it is not used.',tasks:[['Location','/lokasi'],['Location Group','/lokasi_group'],['Location Type','/tipe_lokasi'],['Building','/building'],['Room','/room']],disp:[['Location List','loclist'],['Location Group List','lglist'],['Building & Room List','brlist']]},
 '/organization_design':{t:'Organization Design',d:'Define organization levels, organizations, organization groups and rooms; deactivate and re-activate organizations; see the structure.',tasks:[['Level','/org_level'],['Organization','/department'],['Organization Group','ogdetail'],['Organization (Room/Building)','/org_room'],['Organization by Location','/trn_department'],['Organization Type','/tipe_organisasi'],['Non-Activate / Re-Activate','orgact']],disp:[['Organization List','orglist'],['Organization Tree & Chart','/organization_structure'],['Employee','orgemp'],['Organization Without Employee','orgnoemp']]},
 '/job_level_design':{t:'Job Level',d:'Define job levels and job level groups, deactivate or re-activate job levels and see employees per job level.',tasks:[['Job Level','/tingkat_jabatan'],['Job Level Group','jlgdetail'],['Non-Activate / Re-Activate','jlact']],disp:[['Employee','jlemp']]},
 '/job_title_design':{t:'Job Title Design',d:'Define job titles with their job description & specification, indirect command, and see employees per job title.',tasks:[['Job Title','/posisi'],['Job Title by Organization','/trn_posisi'],['Indirect Command','/indirect_command'],['Non-Activate / Re-Activate','jtact']],disp:[['Employee List','jtemp'],['Job Title Without Employee','jtnoemp']]}};
Object.keys(BWS).forEach(r=>{L(r,{t:'bws',ti:BWS[r].t,c:'',f:''});LIVE.add(r)});
const bwsKey=(r,it)=>it[1];
const BWV={};
V.bws=route=>{const W=BWS[route],P=pst(route),all=W.tasks.concat(W.disp),cur=all.find(x=>x[1]===P.bt)||W.tasks[0];P.bt=cur[1];
 const item=x=>'<button class="bws-i'+(x[1]===cur[1]?' on':'')+'" data-act="bwsgo" data-r="'+route+'" data-id="'+esc(x[1])+'"'+(x[1]===cur[1]?' aria-current="page"':'')+'>'+esc(x[0])+(x[1][0]==='/'&&CFG[x[1]]&&CFG[x[1]].t==='list'?'<span class="n">'+(DB[dsOf(x[1])]||[]).length+'</span>':'')+'</button>';
 let body;const k=cur[1];
 if(k[0]==='/'){const c=CFG[k];body=!c?'<div class="card empty">Not available.</div>':c.t==='list'?vList(k):(V[c.t]?V[c.t](k):'')}else body=(BWV[k]?BWV[k](route):'<div class="card empty">Coming soon.</div>');
 return ph(W.t,W.d)+'<div class="bws"><nav class="card bws-n" aria-label="'+esc(W.t)+' tasks"><div class="bws-h">Tasks</div>'+W.tasks.map(item).join('')+'<div class="bws-h">Display</div>'+W.disp.map(item).join('')+'</nav><div class="bws-b">'+body+'</div></div>'};
ACT.bwsgo=(id,b)=>{pst(b.dataset.r).bt=id;S.drawer=null;render()};
const tbl=(head,rows,empty)=>'<div class="tw"><table><thead><tr>'+head.map(h=>'<th'+(Array.isArray(h)&&h[1]?' class="r"':'')+'>'+esc(Array.isArray(h)?h[0]:h)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.join(''):'<tr><td colspan="'+head.length+'" class="empty">'+esc(empty||'No data.')+'</td></tr>')+'</tbody></table></div>';
const card=(t,sub,inner,act)=>'<section class="card" style="overflow:hidden"><div class="tbar"><div><b>'+esc(t)+'</b>'+(sub?'<div class="mut small">'+esc(sub)+'</div>':'')+'</div>'+(act||'')+'</div>'+inner+'</section>';
const bq=(route,key,ph_)=>'<label class="sin">'+ic('srch',16)+'<input data-bq="'+route+'|'+key+'" value="'+esc(pst(route)['q_'+key]||'')+'" placeholder="'+esc(ph_)+'" aria-label="'+esc(ph_)+'"></label>';
document.addEventListener('input',e=>{const a=e.target&&e.target.dataset&&e.target.dataset.bq;if(!a)return;const [r,k]=a.split('|');pst(r)['q_'+k]=e.target.value;render();const n=document.querySelector('[data-bq="'+a+'"]');if(n&&n.focus){n.focus();n.setSelectionRange(n.value.length,n.value.length)}});
const qf=(route,key)=>(pst(route)['q_'+key]||'').toLowerCase();
const empCnt=()=>{const m={};activeEmps().forEach(e=>{m['d'+e.kode_department]=(m['d'+e.kode_department]||0)+1;m['p'+e.kode_posisi]=(m['p'+e.kode_posisi]||0)+1;m['l'+e.kode_tingkat_jabatan]=(m['l'+e.kode_tingkat_jabatan]||0)+1;m['c'+e.kode_perusahaan]=(m['c'+e.kode_perusahaan]||0)+1});return m};
const lim=a=>a.slice(0,300);
/* Company list */
BWV.colist=route=>{const q=qf(route,'co'),M=empCnt(),R=refRows('/perusahaan').filter(c=>!q||(c.kode+' '+c.nama+' '+(c.npwp||'')).toLowerCase().includes(q));
 return card('Company List',R.length+' companies',tbl(['Code','Company','Business Group','NPWP','City','Phone','Director','Locations',['Employees',1]],lim(R).map(c=>'<tr><td class="mut">'+esc(c.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/perusahaan" data-id="'+c.id+'">'+esc(c.nama)+'</button></td><td>'+esc(c.nama_grup_bisnis||nmOf('/group_bisnis',c.kode_grup_bisnis)||'')+'</td><td>'+esc(c.npwp||'—')+'</td><td>'+esc(nmOf('/kota',c.kode_kota)||'—')+'</td><td>'+esc(c.telp||'—')+'</td><td>'+esc(c.direktur?empName(c.direktur):'—')+'</td><td>'+(DB['/detail_perusahaan']||[]).filter(x=>x.kode_perusahaan===c.kode).length+'</td><td class="r num">'+(M['c'+c.kode]||0)+'</td></tr>')),bq(route,'co','Search company...'))};
ACT.bwsedit=(id,b)=>openDrawer(b.dataset.r,+id);
/* Location lists */
BWV.loclist=route=>{const q=qf(route,'lo'),R=refRows('/lokasi').filter(l=>!q||(l.kode+' '+l.nama+' '+(l.nama_kota||'')).toLowerCase().includes(q)),CL={};(DB['/detail_perusahaan']||[]).forEach(x=>(CL[x.kode_lokasi]=CL[x.kode_lokasi]||[]).push(x.nama_perusahaan||x.kode_perusahaan));
 return card('Location List',R.length+' locations',tbl(['Code','Location','Group','Type','City','State','Country','Companies'],lim(R).map(l=>'<tr><td class="mut">'+esc(l.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/lokasi" data-id="'+l.id+'">'+esc(l.nama)+'</button></td><td>'+esc(l.nama_lokasi_grup||'')+'</td><td>'+esc(l.nama_tipe_lokasi||'')+'</td><td>'+esc(l.nama_kota||'')+'</td><td>'+esc(l.provinsi||'—')+'</td><td>'+esc(l.negara||'—')+'</td><td class="small">'+esc((CL[l.kode]||[]).join(', ')||'—')+'</td></tr>')),bq(route,'lo','Search location...'))};
/* Location Group List: a table like the Company List (the user, 15-12-2026: the long line of location names looked odd) */
BWV.lglist=route=>{const q=qf(route,'lg'),L_=refRows('/lokasi'),G=refRows('/lokasi_group').filter(g=>!q||(g.kode+' '+g.nama).toLowerCase().includes(q));
 return card('Location Group List',G.length+' location groups',tbl(['Code','Location Group','Location Types',['Locations',1]],lim(G).map(g=>{const ls=L_.filter(l=>l.kode_lokasi_grup===g.kode),ty=[...new Set(ls.map(l=>l.nama_tipe_lokasi).filter(Boolean))];return '<tr><td class="mut">'+esc(g.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/lokasi_group" data-id="'+g.id+'">'+esc(g.nama)+'</button></td><td class="small">'+esc(ty.join(', ')||'—')+'</td><td class="r num">'+ls.length+'</td></tr>'})),bq(route,'lg','Search location group...'))};
BWV.brlist=route=>{const Bd=refRows('/building'),Rm=refRows('/room'),OR=DB['/org_room']||[];
 return card('Building & Room List','Rooms per building and the organizations working there',Bd.length?Bd.map(b=>{const rs=Rm.filter(r=>r.kode_building===b.kode);return '<div class="bws-grp"><div class="row jb"><b>'+esc(b.nama)+' <span class="mut small">'+esc(b.kode)+' · '+esc(nmOf('/lokasi',b.kode_lokasi)||'')+'</span></b><span class="chip">'+rs.length+' room(s)</span></div>'+(rs.length?tbl(['Room','Phone',['Floor space',1],'Organizations'],rs.map(r=>'<tr><td>'+esc(r.kode+' – '+r.nama)+'</td><td>'+esc(r.telp||'—')+'</td><td class="r num">'+esc(r.luas||'—')+'</td><td class="small">'+esc(OR.filter(o=>o.kode_room===r.kode).map(o=>nmOf('/department',o.kode_department)).join(', ')||'—')+'</td></tr>')):'<p class="mut small">No room yet.</p>')+'</div>'}).join(''):'<p class="empty">No building yet. Add one in Tasks › Building.</p>')};
/* Organization group detail: assign organizations (one group per organization) */
function grpDetail(route,key,grpRoute,itemRoute,field,title,itemLabel){const P=pst(route),G=refRows(grpRoute),g=G.find(x=>x.kode===P[key])||G[0];if(g)P[key]=g.kode;const I=refRows(itemRoute),inG=g?I.filter(x=>x[field]===g.kode):[];
 return '<div class="pgrid" style="grid-template-columns:minmax(220px,300px) minmax(0,1fr)"><section class="card bws-gl"><div class="tbar"><b>Groups</b>'+B('Add','new',{sm:1,i:'plus',r:grpRoute})+'</div>'+G.map(x=>'<button class="bws-i'+(g&&x.kode===g.kode?' on':'')+'" data-act="bwsgrp" data-r="'+route+'" data-k="'+key+'" data-id="'+esc(x.kode)+'">'+esc(x.nama)+'<span class="n">'+I.filter(y=>y[field]===x.kode).length+'</span></button>').join('')+'</section>'+
  (g?card(g.nama+' ('+g.kode+')',title,'<div class="row" style="gap:8px;padding:12px 16px"><select id="bg_add" aria-label="'+esc(itemLabel)+' to add" style="flex:1"><option value="">Add '+esc(itemLabel.toLowerCase())+'…</option>'+I.filter(x=>x.aktif!=='Inactive'&&!x[field]).sort((a,b)=>String(a.nama).localeCompare(b.nama)).slice(0,500).map(x=>'<option value="'+esc(x.kode)+'">'+esc(x.nama)+' · '+esc(x.kode)+'</option>').join('')+'</select>'+B('Add','bgadd',{p:1,sm:1,i:'plus',r:itemRoute,id:field+'|'+g.kode})+'</div>'+tbl([itemLabel,'Code',''],inG.map(x=>'<tr><td>'+esc(x.nama)+'</td><td class="mut">'+esc(x.kode)+'</td><td style="width:1%"><button class="icb" data-act="bgrm" data-r="'+itemRoute+'" data-id="'+field+'|'+esc(x.kode)+'" aria-label="Remove '+esc(x.nama)+'">'+ic('trash',16)+'</button></td></tr>'),'No '+itemLabel.toLowerCase()+' in this group yet.'),B('Edit group','bwsedit',{sm:1,i:'edit',r:grpRoute,id:g.id})):'<div class="card empty">Add a group first.</div>')+'</div>'}
ACT.bwsgrp=(id,b)=>{pst(b.dataset.r)[b.dataset.k]=id;render()};
ACT.bgadd=(id,b)=>{const v=(document.getElementById('bg_add')||{}).value;if(!v){toast('Choose one first.');return}const [f,g]=id.split('|'),x=refFind(b.dataset.r,v);if(!x)return;if(x[f]){toast('Already in another group. One item can be in one group only.');return}x[f]=g;x.updated_at=nowS();x.updated_by=meName();save();render();toast(x.nama+' added.')};
ACT.bgrm=(id,b)=>{const [f,k]=id.split('|'),x=refFind(b.dataset.r,k);if(!x)return;x[f]='';save();render();toast(x.nama+' removed from the group.')};
BWV.ogdetail=route=>grpDetail(route,'og','/org_group','/department','kode_org_group','Organizations in this group (one organization belongs to one group)','Organization');
BWV.jlgdetail=route=>grpDetail(route,'jg','/jl_group','/tingkat_jabatan','kode_jl_group','Job levels in this group (one job level belongs to one group)','Job Level');
/* Non-activate / Re-activate (Blue rules) */
function actPage(route,src,cntKey,label,moveField){const P=pst(route),q=qf(route,src),M=empCnt(),all=refRows(src);const on=(P.acttab||'Active')==='Active';
 const R=all.filter(x=>(on?x.aktif!=='Inactive':x.aktif==='Inactive')&&(!q||(x.kode+' '+x.nama).toLowerCase().includes(q)));
 const seg='<div class="seg sm"><button class="'+(on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Active">Active</button><button class="'+(!on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Inactive">Inactive</button></div>';
 const hist=(DB.statusHist||[]).filter(h=>h.r===src).slice(0,10);
 return card(on?'Non-Activate '+label:'Re-Activate '+label,on?label+'s with employees can be deactivated'+(src==='/department'?' (sub-organizations follow). Active employees are moved to another '+label.toLowerCase()+' first.':'. Active employees are moved to another '+label.toLowerCase()+' first.')+' A '+label.toLowerCase()+' that was never used should be deleted instead.':(src==='/department'?'The parent organization must be active before a sub-organization can be re-activated.':'Choose a '+label.toLowerCase()+' to activate again.'),
  '<div class="tbar" style="border-top:1px solid var(--line)">'+seg+bq(route,src,'Search '+label.toLowerCase()+'...')+'</div>'+tbl(['Code',label,['Active employees',1],''],lim(R).map(x=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc(x.nama)+(x.parent_code?'<div class="mut small">Parent: '+esc(nmOf('/department',x.parent_code)||x.parent_code)+'</div>':'')+'</td><td class="r num">'+(M[cntKey+x.kode]||0)+'</td><td style="width:1%;white-space:nowrap">'+(on?B('Non-Activate','deact',{sm:1,d:1,r:src,id:x.kode}):B('Re-Activate','react',{sm:1,p:1,r:src,id:x.kode}))+'</td></tr>'),'Nothing to show.'))+
  card('Status history','Created, deactivated and re-activated',tbl(['Date','Code','Name','Change','By','Note'],hist.map(h=>'<tr><td class="num">'+esc(h.at)+'</td><td class="mut">'+esc(h.kode)+'</td><td>'+esc(h.nama)+'</td><td>'+chipFor(h.to)+'</td><td>'+esc(h.by)+'</td><td class="small">'+esc(h.note||'')+'</td></tr>'),'No status change yet.'))}
ACT.actab=(id,b)=>{pst(b.dataset.r).acttab=id;render()};
const ACTMAP={'/department':['d','kode_department','department','Organization'],'/tingkat_jabatan':['l','kode_tingkat_jabatan','tingkat_jabatan','Job Level'],'/posisi':['p','kode_posisi','posisi','Job Title']};
function subTree(k){const D=DB['/department']||[],out=[k];for(let i=0;i<out.length;i++)D.forEach(d=>{if(d.parent_code===out[i]&&!out.includes(d.kode))out.push(d.kode)});return out}
function stHist(r,x,to,note){DB.statusHist=DB.statusHist||[];DB.statusHist.unshift({r,kode:x.kode,nama:x.nama,to,at:nowS(),by:meName(),note:note||''})}
ACT.deact=(id,b)=>{const r=b.dataset.r,x=refFind(r,id),m=ACTMAP[r];if(!x)return;const codes=r==='/department'?subTree(id):[id],ever=EMP().filter(e=>codes.includes(e[m[1]])),act=ever.filter(e=>e.status==='Active');
 if(!ever.length){openModal({k:'confirm',t:'Delete instead',b:esc(x.nama)+' has never had employees, so it is deleted rather than deactivated (Blue rule). Delete it from Tasks › '+esc(m[3])+'.',ok:'OK',act:'mclose',i:'check'});return}
 const opts=refRows(r).filter(y=>y.aktif!=='Inactive'&&!codes.includes(y.kode)).sort((a,b)=>String(a.nama).localeCompare(b.nama)).map(y=>[y.kode,y.nama+' · '+y.kode]);
 openModal({k:'confirm',t:'Non-Activate '+esc(x.nama)+'?',b:(codes.length>1?(codes.length-1)+' sub-organization(s) will also be deactivated. ':'')+(act.length?'<b>'+act.length+' active employee(s)</b> will be moved with a posted mass change to the '+esc(m[3].toLowerCase())+' you choose below.':'No active employee is affected.'),input:act.length?'Move active employees to':null,sel:act.length?opts:null,ok:'Non-Activate',act:'deactok',d:1,i:'key',id,r})};
ACT.deactok=(id,b)=>{const r=b.dataset.r,x=refFind(r,id),m=ACTMAP[r],codes=r==='/department'?subTree(id):[id],act=EMP().filter(e=>codes.includes(e[m[1]])&&e.status==='Active'),to=(document.getElementById('cfin')||{}).value;
 if(act.length&&!to){toast('Choose where the active employees move to.');return}const tgt=to?refFind(r,to):null;
 act.forEach(e=>{const from=e[m[2]];e[m[1]]=tgt.kode;e[m[2]]=tgt.nama;const X=pmX(e.nik);(X.career=X.career||[]).unshift({tgl:TODAY,tipe:'Mass change (deactivation)',dari:from,ke:tgt.nama,no:'MC/'+TODAY.slice(0,4)+'/'+pad((DB.statusHist||[]).length+1),st:'Posted'})});
 codes.forEach(k=>{const y=refFind(r,k);if(y&&y.aktif!=='Inactive'){y.aktif='Inactive';y.updated_at=nowS();y.updated_by=meName();stHist(r,y,'Inactive',act.length&&k===id?act.length+' employee(s) moved to '+tgt.nama:(k!==id?'Follows parent '+x.nama:''))}});
 S.modal=null;save();render();toast(x.nama+' deactivated'+(act.length?', '+act.length+' employee(s) moved':'')+'.')};
ACT.react=(id,b)=>{const r=b.dataset.r,x=refFind(r,id);if(!x)return;if(r==='/department'&&x.parent_code){const p=refFind('/department',x.parent_code);if(p&&p.aktif==='Inactive'){toast('Re-activate the parent '+p.nama+' first.');return}}
 x.aktif='Active';x.updated_at=nowS();x.updated_by=meName();stHist(r,x,'Active',r==='/department'?'Sub-organizations stay inactive until re-activated one by one':'');save();render();toast(x.nama+' is active again.')};
BWV.orgact=route=>actPage(route,'/department','d','Organization');
BWV.jlact=route=>actPage(route,'/tingkat_jabatan','l','Job Level');
BWV.jtact=route=>actPage(route,'/posisi','p','Job Title');
/* Organization displays */
BWV.orglist=route=>{const q=qf(route,'ol'),M=empCnt(),R=refRows('/department').filter(d=>d.aktif!=='Inactive'&&M['d'+d.kode]&&(!q||(d.kode+' '+d.nama).toLowerCase().includes(q)));
 return card('Organization List','Active organizations that have employees · '+R.length,tbl(['Code','Organization','Level','Parent','Group','Type',['Employees',1]],lim(R).map(d=>'<tr><td class="mut">'+esc(d.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/department" data-id="'+d.id+'">'+esc(d.nama)+'</button></td><td>'+esc(nmOf('/org_level',d.kode_org_level)||d.kode_org_level||'—')+'</td><td>'+esc(nmOf('/department',d.parent_code)||'—')+'</td><td>'+esc(nmOf('/org_group',d.kode_org_group)||'—')+'</td><td>'+esc(d.nama_tipe_organisasi||'')+'</td><td class="r num">'+M['d'+d.kode]+'</td></tr>')),bq(route,'ol','Search organization...'))};
BWV.orgnoemp=route=>{const q=qf(route,'on'),M=empCnt(),R=refRows('/department').filter(d=>d.aktif!=='Inactive'&&!M['d'+d.kode]&&(!q||(d.kode+' '+d.nama).toLowerCase().includes(q)));
 return card('Organization Without Employee','Active organizations with no employee · '+R.length,tbl(['Code','Organization','Parent','Type'],lim(R).map(d=>'<tr><td class="mut">'+esc(d.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/department" data-id="'+d.id+'">'+esc(d.nama)+'</button></td><td>'+esc(nmOf('/department',d.parent_code)||'—')+'</td><td>'+esc(d.nama_tipe_organisasi||'')+'</td></tr>')),bq(route,'on','Search organization...'))};
function empBy3(route,key,src,field,label){const P=pst(route),q=qf(route,key),st=P['st_'+key]||'Existing',opts=refRows(src).filter(x=>x.aktif!=='Inactive').sort((a,b)=>String(a.nama).localeCompare(b.nama));const sel=P['s_'+key]||'';
 const E=EMP().filter(e=>(!sel||e[field]===sel)&&(st==='All'||(st==='Existing'?e.status==='Active':e.status!=='Active'))&&(!q||(e.nik+' '+e.nama).toLowerCase().includes(q)));
 const top='<div class="tbar" style="border-top:1px solid var(--line);flex-wrap:wrap;gap:8px"><select data-chg="bsel" data-r="'+route+'" data-k="s_'+key+'" aria-label="'+esc(label)+'" style="width:auto;max-width:300px"><option value="">'+esc(label)+': All</option>'+opts.map(o=>'<option value="'+esc(o.kode)+'"'+(o.kode===sel?' selected':'')+'>'+esc(o.nama)+' · '+esc(o.kode)+'</option>').join('')+'</select><div class="seg sm">'+['All','Existing','Terminated'].map(s=>'<button class="'+(s===st?'on':'')+'" data-act="bst" data-r="'+route+'" data-k="st_'+key+'" data-id="'+s+'">'+(s==='Existing'?'Existing Employee':s==='Terminated'?'Terminated Employee':s)+'</button>').join('')+'</div>'+bq(route,key,'Search employee...')+'</div>';
 return card('Employee by '+label,E.length+' employee(s)',top+tbl(['Employee ID','Name','Organization','Job Title','Job Level','Status'],lim(E).map(e=>'<tr><td class="mut">'+esc(e.nik)+'</td><td><button class="lnk" data-act="openemp" data-id="'+esc(e.nik)+'">'+esc(e.nama)+'</button></td><td>'+esc(e.department||'')+'</td><td>'+esc(e.posisi||'')+'</td><td>'+esc(e.kode_tingkat_jabatan||'')+'</td><td>'+chipFor(e.status)+'</td></tr>'),'No employee.'))}
CHG.bsel=el=>{pst(el.dataset.r)[el.dataset.k]=el.value;render()};
ACT.bst=(id,b)=>{pst(b.dataset.r)[b.dataset.k]=id;render()};
BWV.orgemp=route=>empBy3(route,'oe','/department','kode_department','Organization');
BWV.jlemp=route=>empBy3(route,'le','/tingkat_jabatan','kode_tingkat_jabatan','Job Level');
BWV.jtemp=route=>empBy3(route,'te','/posisi','kode_posisi','Job Title');
BWV.jtnoemp=route=>{const q=qf(route,'tn'),M=empCnt(),R=refRows('/posisi').filter(p=>p.aktif!=='Inactive'&&!M['p'+p.kode]&&(!q||(p.kode+' '+p.nama).toLowerCase().includes(q)));
 return card('Job Title Without Employee','Active job titles with no employee · '+R.length,tbl(['Code','Job Title','Job Level','Organization'],lim(R).map(p=>'<tr><td class="mut">'+esc(p.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/posisi" data-id="'+p.id+'">'+esc(p.nama)+'</button></td><td>'+esc(p.kode_tingkat_jabatan||'—')+'</td><td>'+esc(nmOf('/department',p.kode_department)||'—')+'</td></tr>')),bq(route,'tn','Search job title...'))};
/* a list shown inside a workspace keeps the workspace title as the page title */
const _ph22=ph;ph=function(t,d,act){if(CFG[S.v]&&CFG[S.v].t==='bws'&&t!==BWS[S.v].t)return '<div class="ph bws-ph"><div><h2>'+esc(t)+'</h2>'+(d?'<p>'+esc(d)+'</p>':'')+'</div>'+(act?'<div class="row">'+act+'</div>':'')+'</div>';return _ph22.apply(this,arguments)};
/* closing a drawer opened from a workspace stays on the workspace */

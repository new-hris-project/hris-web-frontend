/* ===== Compile batch 25 Nov: user group delete, trustee drafts with Save/Discard, employee picker & e-mail,
   Administrator View, zoom by mouse / pinch for page and forms separately, upload fixes ===== */

/* ---------- 1. Zoom: page and open form zoom separately; Ctrl + wheel / pinch; remembered per user ---------- */
const ZSTEPS=[.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.5,1.75,2];
const zKey=k=>'inf-'+k+'-'+(typeof CURU!=='undefined'&&CURU?CURU:'x');
let OZOOM=1;function zLoad(){try{ZOOM=+localStorage.getItem(zKey('zoom'))||+localStorage.getItem('inf-zoom')||1;OZOOM=+localStorage.getItem(zKey('ozoom'))||1}catch(e){}}zLoad();
const zStep=(z,d)=>{if(+d===0)return 1;let i=ZSTEPS.findIndex(s=>s>=z-0.001);if(i<0)i=ZSTEPS.length-1;if(ZSTEPS[i]!==z&&d<0)i++;return ZSTEPS[Math.max(0,Math.min(ZSTEPS.length-1,i+(+d>0?1:-1)))]};
const ovOpen=()=>!!(S.drawer||S.modal);
ACT.zoom=(id,b)=>{const inOv=b&&b.closest?!!b.closest('#ov'):ovOpen()&&!b;if(inOv){OZOOM=zStep(OZOOM,id);try{localStorage.setItem(zKey('ozoom'),OZOOM)}catch(e){}}else{ZOOM=zStep(ZOOM,id);try{localStorage.setItem(zKey('zoom'),ZOOM)}catch(e){}}render()};
const _render27z=render;render=function(){_render27z();const ov=document.getElementById('ov');if(!ov||!ov.querySelectorAll)return;
 ov.querySelectorAll('.drw,.md').forEach(p=>{if(p.style){p.style.zoom=OZOOM===1?'':String(OZOOM);if(p.style.setProperty)p.style.setProperty('--oz',String(OZOOM))}});
 ov.querySelectorAll('.zm button[data-id="0"]').forEach(x=>{x.textContent=Math.round(OZOOM*100)+'%';x.title='Form zoom — click to reset (Ctrl 0)'});
 document.querySelectorAll('#top .zm button[data-id="0"],.tb .zm button[data-id="0"]').forEach(x=>{if(!x.closest('#ov')){x.textContent=Math.round(ZOOM*100)+'%';x.title='Page zoom — click to reset'}})};
let zAcc=0,zT=0;
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();zAcc+=e.deltaY;const now=Date.now();if(Math.abs(zAcc)<40&&now-zT<250)return;zT=now;const d=zAcc<0?1:-1;zAcc=0;
 const inOv=!!(e.target&&e.target.closest&&e.target.closest('#ov .drw,#ov .md'));if(inOv){OZOOM=zStep(OZOOM,d);try{localStorage.setItem(zKey('ozoom'),OZOOM)}catch(x){}}else{ZOOM=zStep(ZOOM,d);try{localStorage.setItem(zKey('zoom'),ZOOM)}catch(x){}}render()},{passive:false});
/* keyboard: with a form open the form zooms, otherwise the page */
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const k=e.key;if(!['=','+','-','_','0'].includes(k))return;e.preventDefault();e.stopImmediatePropagation();ACT.zoom(k==='0'?'0':(k==='-'||k==='_')?'-1':'1')},true);
const _login27=SUB.login;SUB.login=ACT.login=function(){const r=_login27.apply(this,arguments);if(S.auth){zLoad();render()}return r};

/* ---------- 2. User Group: Delete, code locked when editing ---------- */
const _ugGrp27=UGV.grp;UGV.grp=P=>_ugGrp27(P).replace(/(<button class="icb" data-act="umgedit" data-id="([^"]+)"[^>]*>[\s\S]*?<\/button>)/g,(m,a,k)=>a+'<button class="icb" data-act="umgdel" data-id="'+k+'" aria-label="Delete user group '+esc(k)+'" title="Delete">'+ic('trash',16)+'</button>');
ACT.umgdel=id=>{const g=umGroup(id),U=DB.um.users.filter(u=>u.group===id),adm=DB.um.groups.filter(x=>x.type==='Administrator'&&x.status!=='Inactive');
 if(g.type==='Administrator'&&adm.length<=1){openModal({k:'confirm',t:'Cannot delete',b:'<b>'+esc(g.nama)+'</b> is the only Administrator group. Keep at least one Administrator group so someone can manage users.',ok:'OK',act:'mclose',i:'key'});return}
 if(U.length){openModal({k:'confirm',t:'User group in use',b:'<b>'+esc(g.nama)+'</b> cannot be deleted. It is used by '+U.length+' user(s): '+U.slice(0,6).map(u=>'<b>'+esc(u.uid)+'</b>').join(', ')+(U.length>6?' …':'')+'.<br><br>Move these users to another group first, or set this group to <b>Inactive</b> so it can no longer be assigned.',ok:g.status==='Inactive'?'OK':'Set Inactive',act:g.status==='Inactive'?'mclose':'umginact',i:'key',id});return}
 openModal({k:'confirm',t:'Delete user group?',b:'Delete <b>'+esc(g.nama)+'</b> ('+esc(g.kode)+') with its company, menu and data trustee? This cannot be undone.',ok:'Delete',act:'umgdelok',d:1,i:'trash',id})};
ACT.umginact=id=>{const g=umGroup(id);g.status='Inactive';umLog(g.kode,'Status','Active','Inactive');S.modal=null;save();render();toast(g.nama+' set to Inactive.')};
ACT.umgdelok=id=>{const g=umGroup(id);DB.um.groups=DB.um.groups.filter(x=>x.kode!==id);umLog(id,'Deleted',g.nama,'');const P=pst('/user_manager');if(P.g===id)P.g=null;S.modal=null;save();render();toast('User group '+g.nama+' deleted.')};
const _render27g=render;render=function(){_render27g();const M=S.modal;if(!M||M.k!=='pmf')return;
 if(M.act==='umg'&&M.ctx&&M.ctx.k){const k=document.getElementById('f_kode');if(k&&!k.readOnly){k.readOnly=true;k.classList.add('lk');k.title='Code cannot be changed'}}
 if(M.act==='umu'){const a=document.getElementById('f_adminView');if(a&&!a.parentNode.querySelector('.um-help'))a.insertAdjacentHTML('afterend','<span class="um-help mut small">Which user groups this user can manage in User Manager: <b>Own Group</b> = only their own group and its users; <b>All Group</b> = every group and user.</span>');
  if(M.ctx&&M.ctx.uid){const u=document.getElementById('f_uid');if(u){u.readOnly=true;u.classList.add('lk')}}}};
DB.um&&(DB.um.log=DB.um.log||[]);
function umLog(target,what,from,to){DB.um.log=DB.um.log||[];DB.um.log.unshift({at:nowS(),by:curU().uid,target,what,from:String(from==null?'':from),to:String(to==null?'':to)});DB.um.log=DB.um.log.slice(0,500)}

/* ---------- 3. Trustee changes are a draft until Save ---------- */
const UMP=()=>pst('/user_manager');
let UMSW=false;
const _save27=save;save=function(){if(UMSW)return;return _save27.apply(this,arguments)};
function umSwapRun(kind,key,fn){const P=UMP(),store=kind==='g'?(P.dg=P.dg||{}):(P.du=P.du||{}),arr=kind==='g'?DB.um.groups:DB.um.users,idx=arr.findIndex(x=>(kind==='g'?x.kode:x.uid)===key);if(idx<0)return fn();
 if(!store[key])store[key]=JSON.parse(JSON.stringify(arr[idx]));const orig=arr[idx];arr[idx]=store[key];UMSW=true;
 try{fn()}finally{arr[idx]=orig;UMSW=false}if(JSON.stringify(store[key])===JSON.stringify(orig))delete store[key];render()}
const umDirty=()=>{const P=UMP();return Object.keys(P.dg||{}).length+Object.keys(P.du||{}).length>0};
const GMUT={umcrit:['c',el=>el.dataset.id.split('|')[0]],umcore:['c',el=>el.dataset.id],umco:['c',()=>UMP().g],umdt:['c',()=>UMP().g],umcoall:['a',()=>UMP().g],umconone:['a',()=>UMP().g],umtog:['a',()=>UMP().g],umbtn:['a',()=>UMP().g]};
Object.keys(GMUT).forEach(k=>{const [t,kf]=GMUT[k];if(t==='c'){const o=CHG[k];CHG[k]=el=>umSwapRun('g',kf(el),()=>o(el))}else{const o=ACT[k];ACT[k]=(id,b)=>umSwapRun('g',kf(),()=>o(id,b))}});
['umxadd','umxrel','umxrel2','umxunrel','umxdadd','umxdel'].forEach(k=>{const o=ACT[k];ACT[k]=(id,b)=>umSwapRun('u',UMP().xu,()=>o(id,b))});
/* show drafts while drawing, plus the save bar and the change log */
const _vum27=V.um;V.um=route=>{const P=UMP(),G=DB.um.groups,U=DB.um.users,u=curU(),own=!isAdm(u)&&u.adminView!=='All Group';
 const g0=G,u0=U;DB.um.groups=G.map(g=>(P.dg||{})[g.kode]||g);DB.um.users=U.map(x=>(P.du||{})[x.uid]||x);
 if(own){DB.um.groups=DB.um.groups.filter(g=>g.kode===u.group);DB.um.users=DB.um.users.filter(x=>x.group===u.group)}
 let h;try{h=_vum27(route)}finally{DB.um.groups=g0;DB.um.users=u0}
 const t=P.t||'ug',dg=Object.keys(P.dg||{}),du=Object.keys(P.du||{});
 if(dg.length||du.length){const names=dg.map(k=>(umGroup(k)||{nama:k}).nama).concat(du.map(k=>'user '+k));
  h=h.replace('<div class="bws-b">','<div class="bws-b"><div class="um-dirty" role="status">'+ic('alert',16)+'<span><b>Unsaved changes</b> — '+esc(names.join(', '))+'. Changes take effect only after Save.</span><span style="flex:1"></span>'+B('Discard','umdisc',{sm:1,i:'undo'})+B('Save','umsave',{sm:1,p:1,i:'check'})+'</div>')}
 if(own)h=h.replace('<div class="bws-b">','<div class="bws-b"><div class="banner" style="margin:0">'+ic('info',16)+'<span>Administrator View: <b>Own Group</b> — you see and manage only <b>'+esc((umGroup(u.group)||{}).nama||'')+'</b> and its users.</span></div>');
 if(t==='ug'||t==='ex'){const key=t==='ug'?P.g:P.xu,L_=(DB.um.log||[]).filter(x=>x.target===key).slice(0,12);
  h=h.replace(/<\/div><\/div>$/,'<section class="card um-log"><div class="tbar"><b>Change log</b><span class="mut small">'+esc(key||'')+'</span></div>'+(L_.length?'<div class="tw"><table><thead><tr><th>Date & time</th><th>By</th><th>Change</th><th>From</th><th>To</th></tr></thead><tbody>'+L_.map(x=>'<tr><td class="num">'+esc(x.at)+'</td><td>'+esc(x.by)+'</td><td>'+esc(x.what)+'</td><td class="mut small">'+esc(x.from)+'</td><td class="small">'+esc(x.to)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="empty">No change saved yet.</p>')+'</section></div></div>')}
 return h};
function umDiff(a,b){const out=[];const cmp=(lab,x,y)=>{const sx=JSON.stringify(x),sy=JSON.stringify(y);if(sx!==sy)out.push([lab,x,y])};
 if(a.kode!=null){cmp('Data trustee criteria',a.crit,b.crit);cmp('Core',a.core,b.core);const ca=a.companies||[],cb=b.companies||[];if(JSON.stringify(ca)!==JSON.stringify(cb))out.push(['Company trustee','−'+ca.filter(x=>!cb.includes(x)).join(','),'+'+cb.filter(x=>!ca.includes(x)).join(',')]);
  const ma=a.menus||{},mb=b.menus||{},add=Object.keys(mb).filter(r=>!ma[r]),rem=Object.keys(ma).filter(r=>!mb[r]),btn=Object.keys(mb).filter(r=>ma[r]&&JSON.stringify(ma[r])!==JSON.stringify(mb[r]));
  if(add.length||rem.length||btn.length)out.push(['Menu trustee',(rem.length?'removed '+rem.length+' menu(s)':'')+(btn.length?' buttons changed on '+btn.length:''),add.length?'added '+add.length+' menu(s)':'']);
  ['loc','jl','org'].forEach(k=>{const x=(a.data||{})[k]||[],y=(b.data||{})[k]||[];if(JSON.stringify(x)!==JSON.stringify(y))out.push(['Data trustee · '+k,'−'+x.filter(z=>!y.includes(z)).join(','),'+'+y.filter(z=>!x.includes(z)).join(',')])})}
 else{cmp('Exceptional menu',a.exMenu,b.exMenu);cmp('Released menu',a.exMenuRel,b.exMenuRel);cmp('Exceptional data',a.exData&&{add:a.exData.add,rem:a.exData.rem},b.exData&&{add:b.exData.add,rem:b.exData.rem})}
 return out.map(x=>[x[0],typeof x[1]==='object'?JSON.stringify(x[1]):x[1],typeof x[2]==='object'?JSON.stringify(x[2]):x[2]])}
ACT.umsave=()=>{const P=UMP();Object.keys(P.dg||{}).forEach(k=>{const i=DB.um.groups.findIndex(g=>g.kode===k);if(i<0)return;umDiff(DB.um.groups[i],P.dg[k]).forEach(d=>umLog(k,d[0],d[1],d[2]));DB.um.groups[i]=P.dg[k]});
 Object.keys(P.du||{}).forEach(k=>{const i=DB.um.users.findIndex(u=>u.uid===k);if(i<0)return;umDiff(DB.um.users[i],P.du[k]).forEach(d=>umLog(k,d[0],d[1],d[2]));DB.um.users[i]=P.du[k]});P.dg={};P.du={};save();render();toast('Trustee changes saved.')};
ACT.umdisc=()=>{const P=UMP();P.dg={};P.du={};render();toast('Changes discarded.')};
/* leaving with unsaved changes */
function umGuard(next){if(!umDirty())return false;openModal({k:'confirm',t:'Unsaved changes',b:'You changed trustee settings without saving. Save them first, or discard them and continue.',ok:'Discard and continue',act:'umleave',d:1,i:'alert',id:JSON.stringify(next)});return true}
ACT.umleave=id=>{const n=JSON.parse(id),P=UMP();P.dg={};P.du={};S.modal=null;if(n.go)_go27(n.go);else if(n.set){Object.assign(P,n.set);render()}};
const _go27=go;go=function(r){if(S.v==='/user_manager'&&r!==S.v&&umGuard({go:r}))return;return _go27(r)};
const _umt27=ACT.umt;ACT.umt=id=>{if(umGuard({set:{t:id}}))return;_umt27(id)};
const _umseg27=ACT.umseg;ACT.umseg=(id,b)=>{if(['ugt','ext','ust'].includes(b.dataset.k)&&umGuard({set:{[b.dataset.k]:id}}))return;_umseg27(id,b)};
const _umg27=CHG.umg;CHG.umg=el=>{if(umGuard({set:{g:el.value}})){el.value=UMP().g;return}_umg27(el)};
const _umgs27=ACT.umgs;ACT.umgs=id=>{const P=UMP(),G=DB.um.groups,i=G.findIndex(g=>g.kode===P.g)+ +id;if(G[i]&&umGuard({set:{g:G[i].kode}}))return;_umgs27(id)};
const _umu27=CHG.umu;CHG.umu=el=>{if(el.dataset.k==='xu'&&umGuard({set:{xu:el.value}})){el.value=UMP().xu;return}_umu27(el)};
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('beforeunload',e=>{if(S.v==='/user_manager'&&umDirty()){e.preventDefault();e.returnValue=''}});
/* group edits through the form are logged too */
const _umgok27=PMOK.umg;PMOK.umg=(o,M)=>{const g=M.ctx.k?JSON.parse(JSON.stringify(umGroup(M.ctx.k))):null;_umgok27(o,M);if(g)['nama','type','trustee','status'].forEach(k=>{if(String(g[k])!==String(o[k]))umLog(g.kode,k,g[k],o[k])});else umLog(o.kode,'Created','',o.nama);save()};

/* ---------- 4. Add / Edit User: searchable employee, name and e-mail from the employee ---------- */
const umEmpUsed=nik=>DB.um.users.find(u=>u.nik===nik);
function umEmpCard(e){return e?'<div class="um-ecard"><b>'+esc(e.nik+' – '+e.nama)+'</b><span>'+esc([e.posisi,e.department,e.nama_perusahaan].filter(Boolean).join(' · '))+'</span><span>'+chipFor(e.status)+(e.email_kantor?' <span class="mut">'+esc(e.email_kantor)+'</span>':' <span class="err" style="display:inline">No Work Email in Personal Data Center</span>')+'</span></div>':''}
const _inp27=inp;inp=function(f,v,err){const M=S.modal;
 if(M&&M.k==='pmf'&&M.act==='umu'){
  if(f.k==='nik'){const e=v?empAny(v):null;return '<div class="lbl um-ep"><span>Employee</span><input type="hidden" id="f_nik" name="nik" value="'+esc(v||'')+'"><div class="ep-split"><div><span class="mut small ep-cap">Employee ID</span><div class="sin um-epi">'+ic('srch',16)+'<input id="umeq" autocomplete="off" placeholder="Type Employee ID or name…" value="'+esc(e&&e.nik?e.nik:'')+'" aria-label="Search employee" aria-controls="umel" aria-autocomplete="list"></div><div id="umel" class="um-el" role="listbox" hidden></div></div><div><span class="mut small ep-cap">Employee Name</span><input class="ep-nm" id="umenm" readonly tabindex="-1" aria-label="Employee Name" placeholder="—" value="'+esc(e&&e.nik?e.nama:'')+'"></div></div><div id="umec">'+umEmpCard(e&&e.nik?e:null)+'</div>'+(err?'<span class="err" role="alert">'+esc(err)+'</span>':'')+'<span class="mut small">Leave empty for a user without an employee (e.g. a service account).</span></div>'}
  if(f.k==='email'){const nik=(M.vals||{}).nik,e=nik?empAny(nik):null;if(e&&e.nik)return '<label class="lbl" for="f_email"><span>Email</span><input id="f_email" name="email" type="email" value="'+esc(e.email_kantor||'')+'" readonly class="lk" title="Taken from the employee\'s Work Email"><span class="mut small">From Work Email (Personal Data Center › Contact)</span>'+(err?'<span class="err" role="alert">'+esc(err)+'</span>':'')+'</label>'}}
 return _inp27.apply(this,arguments)};
const UF27=()=>'User ID*#uid|Name*#nama|Employee#nik|User Group*#group:sel='+DB.um.groups.filter(g=>g.status!=='Inactive').map(g=>g.kode).join(',')+'|Administrator View#adminView:sel=Own Group,All Group|Email#email:email';
ACT.umuadd=()=>openModal({k:'pmf',t:'Add User',sub:'The first password is '+DEMO_PWD+'; the user can change it after signing in.',fs:UF27(),act:'umu',ctx:{},vals:{adminView:'Own Group'},w:680});
ACT.umuedit=id=>{const u=umUser(id);openModal({k:'pmf',t:'Edit User',sub:esc(u.uid),fs:UF27(),act:'umu',ctx:{uid:id},vals:Object.assign({},u),w:680})};
function umSearch(q){q=String(q||'').toLowerCase().trim();const A=(DB['/personal_data_center']||[]).filter(e=>e.status==='Active');const hits=q?A.filter(e=>(e.nik+' '+e.nama).toLowerCase().includes(q)):A;return {hits:hits.slice(0,20),n:hits.length}}
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='umeq')return;const {hits,n}=umSearch(e.target.value),L=document.getElementById('umel'),me=(S.modal&&S.modal.ctx&&S.modal.ctx.uid)||'';if(!L)return;
 L.hidden=false;L.innerHTML=hits.length?hits.map(x=>{const u=umEmpUsed(x.nik),dis=u&&u.uid!==me;return '<button type="button" role="option" class="um-eo'+(dis?' dis':'')+'" data-umpick="'+esc(x.nik)+'"'+(dis?' disabled':'')+'><b>'+esc(x.nik)+' · '+esc(x.nama)+'</b><span>'+esc([x.posisi,x.nama_perusahaan].filter(Boolean).join(' · '))+(dis?' — already user '+esc(u.uid):'')+'</span></button>'}).join('')+(n>20?'<p class="mut small" style="padding:6px 10px;margin:0">'+n+' matches — type more to narrow down</p>':''):'<p class="mut small" style="padding:8px 10px;margin:0">No active employee found.</p>';
 if(!e.target.value){document.getElementById('f_nik').value='';document.getElementById('umec').innerHTML='';const em=document.getElementById('f_email');if(em){em.readOnly=false;em.classList.remove('lk')}}});
document.addEventListener('focusin',e=>{if(e.target&&e.target.id==='umeq'){e.target.select&&e.target.select();e.target.dispatchEvent(new Event('input',{bubbles:true}))}});
document.addEventListener('mousedown',e=>{const b=e.target.closest&&e.target.closest('[data-umpick]');if(!b){if(!(e.target.closest&&e.target.closest('#umel,#umeq'))){const L=document.getElementById('umel');if(L)L.hidden=true}return}e.preventDefault();if(b.disabled)return;
 const x=empAny(b.dataset.umpick),h=document.getElementById('f_nik'),q=document.getElementById('umeq'),nm=document.getElementById('f_nama'),em=document.getElementById('f_email');h.value=x.nik;q.value=x.nik;{const n=document.getElementById('umenm');if(n)n.value=x.nama||''}
 if(nm&&(!nm.value||nm.dataset.auto==='1')){nm.value=x.nama;nm.dataset.auto='1'}if(em){em.value=x.email_kantor||'';em.readOnly=true;em.classList.add('lk')}document.getElementById('umec').innerHTML=umEmpCard(x);document.getElementById('umel').hidden=true});
document.addEventListener('keydown',e=>{if(e.target&&e.target.id==='umeq'&&e.key==='Enter'){e.preventDefault();const f=document.querySelector('#umel .um-eo:not(.dis)');if(f)f.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}))}else if(e.target&&e.target.id==='umeq'&&e.key==='Escape'){const L=document.getElementById('umel');if(L)L.hidden=true}});
const _umuv27=PMOK.umu_v;PMOK.umu_v=(o,M)=>{const E=_umuv27(o,M);if(o.nik){const e=empAny(o.nik);if(!e.nik)E.nik='Employee not found';else if(e.status!=='Active')E.nik='Employee is not active';else if(!e.email_kantor)E.nik='This employee has no Work Email. Fill it in Personal Data Center › Contact first.';else{o.email=e.email_kantor;delete E.email}}else if(!o.email)E.email='Email is required for a user without an employee';return E};
const _umuok27=PMOK.umu;PMOK.umu=(o,M)=>{if(o.nik)o.email=empAny(o.nik).email_kantor||o.email;const before=M.ctx.uid?JSON.parse(JSON.stringify(umUser(M.ctx.uid))):null;_umuok27(o,M);if(before)['nama','nik','group','adminView','email'].forEach(k=>{if(String(before[k]||'')!==String(o[k]||''))umLog(before.uid,k,before[k],o[k])});else umLog(o.uid,'Created','',o.group);save()};
/* the user's e-mail follows the employee's Work Email */
const _pdccon27=PMOK.pdccon;PMOK.pdccon=(o,M)=>{_pdccon27(o,M);const e=empAny(M.ctx.nik);(DB.um&&DB.um.users||[]).filter(u=>u.nik===e.nik).forEach(u=>{if(u.email!==e.email_kantor){u.email=e.email_kantor||'';save()}})};
/* Administrator View: Own Group users manage only their own group */
const umOwnOnly=()=>{const u=curU();return !isAdm(u)&&u.adminView!=='All Group'};
['umgadd'].forEach(k=>{const o=ACT[k];ACT[k]=(id,b)=>{if(umOwnOnly()){toast('Administrator View is Own Group: you cannot add user groups.');return}o(id,b)}});
['umgdel','umgedit'].forEach(k=>{const o=ACT[k];ACT[k]=(id,b)=>{if(umOwnOnly()&&id!==curU().group){toast('Administrator View is Own Group.');return}o(id,b)}});
const _umuvo27=PMOK.umu_v;PMOK.umu_v=(o,M)=>{const E=_umuvo27(o,M);if(umOwnOnly()&&o.group!==curU().group)E.group='You can only manage users of your own group';return E};

/* ---------- 5. Upload: every template marks mandatory columns with *, rows saved in the right table ---------- */
(function(){const c=CFG['/pph_income_master'];if(c&&(!c.F||!c.F.length)){c.F=pform('Employee*#nik:emp|Month (mm-yyyy)*#bulan|Gross Income*#penghasilan_bruto:money|PPh 21 Withheld*#pph_21:money|Reason#reason')}})();
const _upCheck27=upCheck;upCheck=function(route,rows){const c=CFG[route];
 /* month columns: mm-yyyy → yyyy-mm */
 const F=upCols(c),mi=F.findIndex(f=>f.k==='bulan'||f.k==='periode_bulan');let bad=[];
 if(mi>=0)rows=rows.map((r,i)=>{if(i===0)return r;const v=cellS(r[mi]);const m=v.match(/^(\d{2})-(\d{4})$/);const a=r.slice();if(v&&!m){bad.push([i+1,upHead(F[mi]).replace(UPMK,''),'“'+v+'” is not mm-yyyy']);a[mi]=''}else if(m)a[mi]=m[2]+'-'+m[1];return a});
 const R=_upCheck27(route,rows);if(R.fatal)return R;
 if(bad.length)R.errs=R.errs.filter(e=>!bad.some(b=>b[0]===e[0]&&b[1]===e[1])).concat(bad).sort((x,y)=>x[0]-y[0]);
 /* status of uploaded rows */
 R.ok.forEach(o=>{if(c.st&&c.stv&&!o.status)o.status=String(c.stv).split(',')[0]});return R};
/* after import: open the list on its first page so the new rows are visible */
const _impgo27=ACT.impgo;ACT.impgo=()=>{const r=S.modal&&S.modal.r;_impgo27();if(r){const P=pst(r);P.page=0;P.q='';render()}};

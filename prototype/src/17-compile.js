/* ===== Compile batch (review comments 23 Nov) ===== */

/* ---------- 1. Employee picker: type-to-search, works for thousands of employees, used by every employee field ---------- */
function epList(){return activeEmps()}
function epText(e){return e?e.nama+' · '+e.nik:''}
function epFind(q,lim){q=String(q||'').toLowerCase().trim();const T=q.split(/\s+/).filter(Boolean),R=[];
 for(const e of epList()){const s=(e.nik+' '+e.nama+' '+(e.posisi||'')+' '+(e.department||'')+' '+(e.nama_perusahaan||'')+' '+(e.kode_perusahaan||'')+' '+(e.lokasi_fisik||'')).toLowerCase();
  if(T.every(t=>s.includes(t))){R.push(e)}}
 /* the user, 15-12-2026 (typed "sant", saw a whole company): when the ID or the name matches, only those; job title,
    department, company or location count only when no ID or name matches */
 const own=R.filter(e=>{const n=(e.nik+' '+e.nama).toLowerCase();return T.every(t=>n.includes(t))});if(own.length)R.splice(0,R.length,...own);
 /* active employees first (the user, 15-12-2026) */
 R.sort((a,b)=>(a.status==='Active'?0:1)-(b.status==='Active'?0:1));
 return {n:R.length,rows:R.slice(0,lim||8)}}
function empPick(f,v,a,err){const e=v?empBy(v):null,id='f_'+f.k;
 return '<div class="ep" data-ep="'+f.k+'"><input type="hidden"'+a+' value="'+esc(v)+'">'+
  '<div class="ep-box">'+ic('srch',16)+'<input class="ep-q" id="'+id+'_q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="'+id+'_lb" autocomplete="off" placeholder="Type employee ID, name, job title or company…" value="'+esc(epText(e))+'"'+(err?' aria-invalid="true"':'')+'>'+
  (v?'<button type="button" class="ep-x" data-epclr="'+f.k+'" aria-label="Clear employee">'+ic('x',14)+'</button>':'')+'</div>'+
  '<div class="ep-lb" id="'+id+'_lb" role="listbox" hidden></div></div>'}
function epRender(box){const q=box.querySelector('.ep-q'),lb=box.querySelector('.ep-lb'),r=epFind(q.value===q.dataset.sel?'':q.value,8);box._i=Math.min(box._i||0,Math.max(0,r.rows.length-1));
 lb.innerHTML=(r.rows.length?r.rows.map((e,i)=>'<div class="ep-o'+(i===box._i?' on':'')+'" role="option" id="'+box.dataset.ep+'_o'+i+'" aria-selected="'+(i===box._i)+'" data-epnik="'+esc(e.nik)+'"><div class="ep-av">'+esc(e.nama.split(' ').map(w=>w[0]).slice(0,2).join(''))+'</div><div style="min-width:0"><b>'+esc(e.nama)+'</b> <span class="mut">· '+esc(e.nik)+'</span><div class="mut small ep-sub">'+esc(e.posisi||'')+' · '+esc(e.department||'')+' · '+esc(e.nama_perusahaan||'')+'</div></div></div>').join(''):'<div class="ep-none mut small">No employee matches “'+esc(q.value)+'”</div>')+
  '<div class="ep-foot mut small">'+(r.n>r.rows.length?'Showing '+r.rows.length+' of '+r.n.toLocaleString('id-ID')+' — keep typing to narrow down':r.n.toLocaleString('id-ID')+' match(es)')+' · ↑↓ to move, Enter to choose</div>';
 lb.hidden=false;q.setAttribute('aria-expanded','true');const on=lb.querySelector('.ep-o.on');q.setAttribute('aria-activedescendant',on?on.id:'')}
function epClose(box){const lb=box.querySelector('.ep-lb'),q=box.querySelector('.ep-q');lb.hidden=true;q.setAttribute('aria-expanded','false');const h=box.querySelector('input[type=hidden]'),e=h.value?empBy(h.value):null;q.value=epText(e);q.dataset.sel=q.value}
function epChoose(box,nik){const h=box.querySelector('input[type=hidden]');h.value=nik;epClose(box);window.__epQuiet=true;h.dispatchEvent(new Event('change',{bubbles:true}))}
window.epSet=(k,nik)=>{const box=document.querySelector('[data-ep="'+k+'"]');if(box)epChoose(box,nik)};
window.epSetIdx=(k,i)=>{const e=epList()[i-1]||epList()[0];window.epSet(k,e.nik)};
document.addEventListener('focusin',e=>{const q=e.target;if(!q.classList||!q.classList.contains('ep-q'))return;if(window.__epQuiet){window.__epQuiet=false;if(q.id==='f___ps_q')q.value='';else{q.dataset.sel=q.value}return}const box=q.closest('.ep');q.dataset.sel=q.value;q.select();box._i=0;epRender(box)});
document.addEventListener('input',e=>{const q=e.target;if(!q.classList||!q.classList.contains('ep-q'))return;const box=q.closest('.ep');box._i=0;epRender(box)});
document.addEventListener('keydown',e=>{const q=e.target;if(!q.classList||!q.classList.contains('ep-q'))return;const box=q.closest('.ep'),o=box.querySelectorAll('.ep-o');
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();box._i=((box._i||0)+(e.key==='ArrowDown'?1:-1)+o.length)%Math.max(1,o.length);epRender(box)}
 else if(e.key==='Enter'){e.preventDefault();const x=o[box._i||0];if(x)epChoose(box,x.dataset.epnik)}
 else if(e.key==='Escape'){e.stopPropagation();epClose(box)}});
document.addEventListener('mousedown',e=>{const o=e.target.closest&&e.target.closest('.ep-o');if(o){e.preventDefault();epChoose(o.closest('.ep'),o.dataset.epnik);return}
 const x=e.target.closest&&e.target.closest('[data-epclr]');if(x){e.preventDefault();const box=x.closest('.ep');box.querySelector('input[type=hidden]').value='';box.querySelector('.ep-q').value='';box.querySelector('input[type=hidden]').dispatchEvent(new Event('change',{bubbles:true}));return}
 document.querySelectorAll('.ep').forEach(b=>{if(!b.contains(e.target)&&!b.querySelector('.ep-lb').hidden)epClose(b)})});
const _inp8=inp;inp=function(f,v,err){if(f.type!=='emp')return _inp8(f,v,err);
 /* the Working Information panel is added by the earlier wrapper: render it through that wrapper, then swap the select for the picker */
 const h=_inp8(f,v,err),id='f_'+f.k,a=' id="'+id+'" name="'+f.k+'"'+(f.req?' aria-required="true"':'');
 return h.replace(/<select[^>]*id="f_[^"]*"[\s\S]*?<\/select>/,empPick(f,v==null?'':v,a,err))};

/* ---------- 2. Period from – to on every list (Blue concept) ---------- */
const PER_KEYS=['tanggal_efektif','effective_date','tanggal_peringatan','tanggal_mulai','tanggal_awal','tanggal_pengajuan','tanggal_bergabung','tanggal_pengangkatan','tanggal_award','tanggal','periode','period','start_date','tanggal_periode','date'];
Object.keys(CFG).forEach(r=>{const c=CFG[r];if(c.t!=='list'||c.period)return;const k=PER_KEYS.find(k=>c.C.some(x=>x.k===k));if(k)c.period=k});
function perFilter(c,route,P){if(!c.period)return '';const lab=(c.C.find(x=>x.k===c.period)||{}).l||'Date';
 return '<div class="perft" role="group" aria-label="Period"><span class="mut small">'+esc(en(lab))+'</span><input type="month" data-chg="fper" data-r="'+route+'" value="'+(P.f.__per||'')+'" aria-label="From period"><span class="mut small">to</span><input type="month" data-chg="fper2" data-r="'+route+'" value="'+(P.f.__per2||'')+'" aria-label="To period">'+
  ((P.f.__per||P.f.__per2)?'<button class="btn sm g" data-act="perclr" data-r="'+route+'">All</button>':'')+'</div>'}
function perApply(c,P,R){if(!c.period||!(P.f.__per||P.f.__per2))return R;const a=P.f.__per||'0000-00',b=P.f.__per2||'9999-99';
 return R.filter(r=>{const v=String(r[c.period]||'').slice(0,7);return v&&v>=a&&v<=b})}

/* ---------- 3. Grouped setups: one menu, sub-pages as tabs ---------- */
const SEGS=[
 {k:'co',items:[['/company_structure','Structure'],['/perusahaan','Companies'],['/group_bisnis','Business Groups'],['/unit_bisnis','Business Units'],['/detail_perusahaan','Company Locations']]},
 {k:'loc',items:[['/location_setup','Overview'],['/lokasi','Locations'],['/lokasi_group','Location Groups'],['/tipe_lokasi','Location Types']]},
 {k:'dis',items:[['/discipline_setup','Disciplinary Setup'],['/tingkat_peringatan','Violation Level'],['/pelanggaran','Violation Master']]}];
const segOf=r=>SEGS.find(g=>g.items.some(x=>x[0]===r));
function segHtml(r){const g=segOf(r);if(!g)return '';return '<div class="tabs segt" role="tablist">'+g.items.map(([rt,l])=>'<button role="tab" aria-selected="'+(rt===r)+'" class="'+(rt===r?'on':'')+'" data-act="nav" data-id="'+rt+'">'+esc(l)+'<span class="n">'+(rt.match(/structure|setup/)?'':(DB[dsOf(rt)]||[]).length)+'</span></button>').join('')+'</div>'}
let SEGDONE=false;const _page9=page;page=function(){SEGDONE=false;return _page9()};
const _ph9=ph;ph=function(){let h=_ph9.apply(null,arguments);if(!SEGDONE&&segOf(S.v)&&h.includes('<h1')){SEGDONE=true;h+=segHtml(S.v)}return h};
/* hidden sub-pages keep the parent menu highlighted */
const SEGPARENT={};SEGS.forEach(g=>g.items.slice(1).forEach(x=>SEGPARENT[x[0]]=g.items[0][0]));

/* titles that explain themselves */
Object.assign(CFG['/pelanggaran'],{ti:'Violation Type',su:'Step 1 — what the employee did wrong (e.g. absent without notice).'});
Object.assign(CFG['/tingkat_peringatan'],{ti:'Warning Letter (SP)',su:'Step 2 — the letters that can be issued: level (severity) and how many months each letter stays valid.'});
Object.assign(CFG['/tingkat_pelanggaran'],{ti:'Sanction Matrix',su:'Step 3 — per business group, which warning letters apply to each violation type (escalation SP1 → SP2 → SP3).'});
Object.assign(CFG['/ptk_rule'],{ti:'PTK Approval Rule',su:'Approval rule for manpower requests (PTK) per company: how many people approve, from which job level group up, and the lowest group that may request. An approver is above the requester, one person per level; I and J neither request nor approve. No approver in the structure = the PTK is approved at once.'});
CFG['/detail_perusahaan'].ti='Company Location';

L('/company_structure',{t:'costruct',ti:'Company Structure',c:'',f:''});
L('/location_setup',{t:'locset',ti:'Location Setup',c:'',f:''});
L('/discipline_setup',{t:'disset',ti:'Disciplinary Setup',c:'',f:''});
L('/severance_setup',{t:'sevset',ti:'Severance Setup',c:'',f:''});

V.costruct=route=>{const P=pst(route),q=(P.q||'').toLowerCase(),CO=DB['/perusahaan']||[],UB=DB['/unit_bisnis']||[],GB=DB['/group_bisnis']||[];
 const emp={};activeEmps().forEach(e=>emp[e.kode_perusahaan]=(emp[e.kode_perusahaan]||0)+1);
 const match=c=>!q||(c.kode+' '+c.nama+' '+(c.nama_grup_bisnis||'')).toLowerCase().includes(q);
 if(!P.cosel)P.cosel=(CO.find(c=>emp[c.kode])||CO[0]||{}).kode;const cur=refFind('/perusahaan',P.cosel);
 const tree=UB.map(u=>{const gs=GB.filter(g=>g.kode_unit_bisnis===u.kode).map(g=>{const cs=CO.filter(c=>c.kode_unit_bisnis===u.kode&&c.kode_grup_bisnis===g.kode&&match(c));return cs.length?'<div class="cs-g">'+ic('building',14)+'<b>'+esc(g.nama)+'</b><span class="mut small">'+esc(g.kode)+' · '+cs.length+'</span></div>'+cs.map(c=>'<button class="cs-c'+(c.kode===P.cosel?' on':'')+'" data-act="cosel" data-id="'+esc(c.kode)+'"><span>'+esc(c.nama)+'</span><span class="mut small">'+esc(c.kode)+(emp[c.kode]?' · '+emp[c.kode]+' emp':'')+'</span></button>').join(''):''}).join('');
  return gs?'<div class="cs-u"><div class="cs-uh">'+ic('org',15)+esc(u.nama)+'<span class="chip">'+esc(u.kode)+'</span></div>'+gs+'</div>':''}).join('');
 let det='<div class="card" style="padding:24px"><p class="mut">Select a company.</p></div>';
 if(cur){const locs=(DB['/detail_perusahaan']||[]).filter(x=>x.kode_perusahaan===cur.kode),nk=(DB['/npp_bpjs_kes']||[]).filter(x=>x.kode_perusahaan===cur.kode),nt=(DB['/npp_bpjs_tk']||[]).filter(x=>x.kode_perusahaan===cur.kode),pr=refFind('/ptk_rule',cur.kode);
  const used=new Set(locs.map(x=>x.kode_lokasi));
  det='<div class="card cs-d"><div class="row jb" style="align-items:flex-start;gap:12px"><div><div class="mut small">'+esc(cur.nama_unit_bisnis||cur.kode_unit_bisnis||'')+' › '+esc(cur.nama_grup_bisnis||'')+'</div><h2 style="font-size:20px;font-weight:800;margin:4px 0">'+esc(cur.nama)+'</h2><div class="row" style="gap:6px"><span class="chip">'+esc(cur.kode)+'</span>'+chipFor(cur.aktif||'Active')+'<span class="chip">'+(emp[cur.kode]||0)+' active employees</span></div></div>'+B('Edit company','open',{r:'/perusahaan',id:cur.id,i:'edit',sm:1})+'</div>'+
   '<div class="cs-sec"><div class="row jb"><b>Locations of this company</b><span class="mut small">'+locs.length+' location(s)</span></div>'+
   (locs.length?'<div class="tw"><table><thead><tr><th>Location</th><th>Code</th><th style="width:1%"></th></tr></thead><tbody>'+locs.map(l=>'<tr><td>'+esc(l.nama_lokasi||nmOf('/lokasi',l.kode_lokasi))+'</td><td class="mut">'+esc(l.kode_lokasi)+'</td><td><button class="icb" data-act="coloc_rm" data-id="'+l.id+'" aria-label="Remove location">'+ic('trash',15)+'</button></td></tr>').join('')+'</tbody></table></div>':'<p class="mut small">No location linked yet.</p>')+
   '<div class="row" style="gap:8px;margin-top:8px"><select id="coloc_new" aria-label="Location to add" style="flex:1"><option value="">Add a location…</option>'+(DB['/lokasi']||[]).filter(l=>!used.has(l.kode)&&l.aktif!=='Inactive').map(l=>'<option value="'+esc(l.kode)+'">'+esc(l.nama)+' · '+esc(l.kode)+' ('+esc(l.nama_kota||'')+')</option>').join('')+'</select>'+B('Add','coloc_add',{sm:1,i:'plus'})+'</div></div>'+
   '<div class="cs-sec"><b>BPJS registration</b><div class="kv2"><div><span class="mut small">BPJS Kesehatan (BU)</span><div>'+(nk.map(x=>esc(x.kode)).join(', ')||'<span class="mut">—</span>')+'</div></div><div><span class="mut small">BPJS TK (NPP)</span><div>'+(nt.map(x=>esc(x.kode)).join(', ')||'<span class="mut">—</span>')+'</div></div></div></div>'+
   '<div class="cs-sec"><b>PTK approval rule</b><div class="mut small" style="margin-top:4px">'+(pr?pr.approvers_needed+' approver(s), '+'from group '+esc(pr.lowest_approver_group||'G')+' up, lowest requester '+esc(pr.lowest_requester_group):'Not set')+'</div></div></div>'}
 return ph('Company Structure','Business Unit → Business Group → Company → Locations in one place. Pick a company to see and manage its locations.',B('Add Company','new',{r:'/perusahaan',i:'plus',p:1}))+
  '<div class="pgrid" style="grid-template-columns:minmax(280px,380px) minmax(0,1fr)"><div class="card cs-t"><div class="rf" style="margin:12px">'+ic('srch',14)+'<input id="csq" placeholder="Search company…" value="'+esc(P.q||'')+'" aria-label="Search company" autocomplete="off"></div><div class="cs-tree">'+(tree||'<p class="mut small" style="padding:12px">No company matches.</p>')+'</div></div>'+det+'</div>'};
ACT.cosel=id=>{pst('/company_structure').cosel=id;render()};
ACT.coloc_rm=id=>{DB['/detail_perusahaan']=DB['/detail_perusahaan'].filter(x=>String(x.id)!==String(id));save();render();toast('Location removed from company.')};
ACT.coloc_add=()=>{const v=document.getElementById('coloc_new').value;if(!v){toast('Choose a location first.');return}const co=refFind('/perusahaan',pst('/company_structure').cosel),l=refFind('/lokasi',v);addRow('/detail_perusahaan',{kode_perusahaan:co.kode,nama_perusahaan:co.nama,kode_lokasi:l.kode,nama_lokasi:l.nama});save();render();toast(l.nama+' linked to '+co.nama+'.')};
document.addEventListener('input',e=>{if(e.target.id==='csq'){pst('/company_structure').q=e.target.value;render();const n=document.getElementById('csq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}});

V.locset=route=>{const P=pst(route),G=DB['/lokasi_group']||[],LOC=DB['/lokasi']||[],T=DB['/tipe_lokasi']||[],ft=P.ft||'';
 const emp={};activeEmps().forEach(e=>emp[e.kode_lokasi_fisik]=(emp[e.kode_lokasi_fisik]||0)+1);
 const groups=G.concat([{kode:'',nama:'No group'}]).map(g=>{const ls=LOC.filter(l=>(l.kode_lokasi_grup||'')===g.kode&&(!ft||l.kode_tipe_lokasi===ft));if(!ls.length)return '';
  return '<div class="card ls-g"><div class="mgh">'+esc(g.nama)+(g.kode?' <span class="mut small">'+esc(g.kode)+'</span>':'')+'<span class="chip" style="margin-left:auto">'+ls.length+'</span></div><div class="ls-l">'+ls.map(l=>'<button class="ls-i" data-act="open" data-r="/lokasi" data-id="'+l.id+'"><b>'+esc(l.nama)+'</b><span class="mut small">'+esc(l.kode)+' · '+esc(l.nama_tipe_lokasi||l.kode_tipe_lokasi||'')+' · '+esc(l.nama_kota||'')+(emp[l.kode]?' · '+emp[l.kode]+' emp':'')+'</span></button>').join('')+'</div></div>'}).join('');
 return ph('Location Setup','All work locations grouped by Location Group. Use the tabs to maintain locations, groups and types.',B('Add Location','new',{r:'/lokasi',i:'plus',p:1}))+
  '<div class="row" style="gap:8px;margin-bottom:12px"><span class="mut small">Type</span><button class="btn sm'+(ft?'':' p')+'" data-act="locft" data-id="">All ('+LOC.length+')</button>'+T.map(t=>'<button class="btn sm'+(ft===t.kode?' p':'')+'" data-act="locft" data-id="'+esc(t.kode)+'">'+esc(t.nama)+' ('+LOC.filter(l=>l.kode_tipe_lokasi===t.kode).length+')</button>').join('')+'</div><div class="mgrid">'+groups+'</div>'};
ACT.locft=id=>{pst('/location_setup').ft=id;render()};

/* Disciplinary setup: one overview + matrix */
const spLv=k=>+((refFind('/tingkat_peringatan',k)||{}).level)||0;
V.disset=route=>{const VT=(DB['/pelanggaran']||[]).filter(v=>v.aktif!=='Inactive'),SP=(DB['/tingkat_peringatan']||[]).slice().sort((a,b)=>a.level-b.level),M=DB['/tingkat_pelanggaran']||[],GB=DB['/group_bisnis']||[];
 const gs=[...new Set(M.map(m=>m.business_group_code))].concat(pst(route).extra||[]).filter((v,i,a)=>v&&a.indexOf(v)===i);
 const cell=(v,g)=>{const ls=M.filter(m=>m.violation_code===v&&m.business_group_code===g&&m.aktif!=='Inactive').sort((a,b)=>spLv(a.warning_level_code)-spLv(b.warning_level_code));
  return '<button class="dm-c" data-act="dmedit" data-id="'+esc(v+'|'+g)+'" aria-label="Edit sanction for '+esc(v)+' in '+esc(g)+'">'+(ls.length?ls.map(x=>'<span class="chip sp">'+esc(x.warning_level_code)+'</span>').join('<span class="mut">→</span>'):'<span class="mut small">+ set</span>')+'</button>'};
 return ph('Disciplinary Setup','How violations lead to warning letters — set up in three simple steps.')+
  '<div class="dsteps"><div class="card ds"><span class="dsn">1</span><b>Violation Types</b><p class="mut small">What was done wrong. '+VT.length+' active types.</p>'+B('Manage','nav',{id:'/pelanggaran',sm:1})+'</div><div class="dsa">→</div><div class="card ds"><span class="dsn">2</span><b>Warning Letters (SP)</b><p class="mut small">'+SP.map(s=>esc(s.kode)+' = level '+s.level+', valid '+s.period_month+' month(s)').join(' · ')+'</p>'+B('Manage','nav',{id:'/tingkat_peringatan',sm:1})+'</div><div class="dsa">→</div><div class="card ds"><span class="dsn">3</span><b>Sanction Matrix</b><p class="mut small">Per business group, the letter sequence for each violation. Click a cell to change it.</p></div></div>'+
  '<div class="card" style="overflow:hidden"><div class="tbar"><b>Sanction Matrix</b><div class="row" style="gap:8px"><select id="dm_addg" aria-label="Add business group column"><option value="">Add business group…</option>'+GB.filter(g=>!gs.includes(g.kode)).map(g=>'<option value="'+esc(g.kode)+'">'+esc(g.nama)+'</option>').join('')+'</select>'+B('Add column','dmaddg',{sm:1,i:'plus'})+'</div></div>'+
  '<div class="tw"><table class="dm"><thead><tr><th>Violation Type</th>'+gs.map(g=>'<th>'+esc((refFind('/group_bisnis',g)||{}).nama||g)+'</th>').join('')+'</tr></thead><tbody>'+VT.map(v=>'<tr><td><b style="font-weight:600">'+esc(v.nama)+'</b><div class="mut small">'+esc(v.kode)+(v.deskripsi?' · '+esc(v.deskripsi):'')+'</div></td>'+gs.map(g=>'<td>'+cell(v.kode,g)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>'};
ACT.dmaddg=()=>{const v=document.getElementById('dm_addg').value;if(!v)return;const P=pst('/discipline_setup');P.extra=(P.extra||[]).concat([v]);render()};
ACT.dmedit=id=>{const [v,g]=id.split('|'),M=DB['/tingkat_pelanggaran']||[],SP=(DB['/tingkat_peringatan']||[]).slice().sort((a,b)=>a.level-b.level),on=new Set(M.filter(m=>m.violation_code===v&&m.business_group_code===g&&m.aktif!=='Inactive').map(m=>m.warning_level_code));
 openModal({k:'info',w:520,t:'Sanction · '+esc(nmOf('/pelanggaran',v)),b:'<p class="mut small" style="margin-top:0">Business group: <b>'+esc(nmOf('/group_bisnis',g))+'</b>. Tick the warning letters that can be issued for this violation; they escalate in level order.</p><div class="cks" style="flex-direction:column">'+SP.map(s=>'<label><input type="checkbox" class="dmck" value="'+esc(s.kode)+'"'+(on.has(s.kode)?' checked':'')+'> '+esc(s.kode)+' · '+esc(s.nama)+' <span class="mut small">(level '+s.level+', valid '+s.period_month+' mo)</span></label>').join('')+'</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px">'+B('Cancel','mclose')+B('Save','dmsave',{p:1,id:id})+'</div>'})};
ACT.dmsave=id=>{const [v,g]=id.split('|'),sel=[...document.querySelectorAll('.dmck:checked')].map(x=>x.value);
 DB['/tingkat_pelanggaran']=(DB['/tingkat_pelanggaran']||[]).filter(m=>!(m.violation_code===v&&m.business_group_code===g));
 sel.forEach(k=>addRow('/tingkat_pelanggaran',{business_group_code:g,business_group:nmOf('/group_bisnis',g),violation_code:v,violation:nmOf('/pelanggaran',v),warning_level_code:k,warning_level:nmOf('/tingkat_peringatan',k),aktif:'Active'}));
 S.modal=null;save();render();toast('Sanction matrix updated.')};

/* violation entry follows the sanction matrix */
const _validate9=validate;validate=function(route,vals,id){const E=_validate9(route,vals,id)||{};
 if(route==='/trn_pelanggaran'&&vals.nik&&vals.kode_pelanggaran&&vals.kode_peringatan){const e=empBy(vals.nik)||{},co=refFind('/perusahaan',e.kode_perusahaan)||{},g=co.kode_grup_bisnis,M=(DB['/tingkat_pelanggaran']||[]).filter(m=>m.business_group_code===g&&m.violation_code===vals.kode_pelanggaran&&m.aktif!=='Inactive');
  if(M.length&&!M.some(m=>m.warning_level_code===vals.kode_peringatan))E.kode_peringatan='Not allowed by the Sanction Matrix for '+(co.nama_grup_bisnis||g)+': use '+M.map(m=>m.warning_level_code).join(' / ')}
 if(route==='/employee_template_gaji'&&vals.template_code){const t=refFind('/template_gaji',vals.template_code)||{},e=empBy(vals.nik)||{};if(t.kode_perusahaan&&e.kode_perusahaan&&t.kode_perusahaan!==e.kode_perusahaan)E.template_code='This template belongs to '+(t.nama_perusahaan||t.kode_perusahaan)+'; the employee works at '+(e.nama_perusahaan||e.kode_perusahaan)}
 return E};

/* ---------- 4. Job Title profile: Job Description & Job Specification (used in recruitment) ---------- */
(function(){const c=CFG['/posisi'];
 c.F=c.F.concat(pform('Job Level#kode_tingkat_jabatan:ref=/tingkat_jabatan>kode_tingkat_jabatan,nama_tingkat_jabatan|Job Purpose#jd_purpose:area|Key Responsibilities#jd_resp:area|Authority & Reporting Line#jd_auth:area|Minimum Education#js_edu:sel=SMA/SMK,D3,D4,S1,S2,S3|Major#js_major:ref=/jurusan_pendidikan>js_major,js_major_name|Minimum Experience (years)#js_exp:num|Competencies & Skills#js_skill:area|Certification / License#js_cert|Age Range#js_age|Gender#js_gender:sel=Any,Male,Female'));
 c.C.splice(2,0,{l:'Job Level',k:'nama_tingkat_jabatan'},{l:'Job Profile',k:'jp_status'});c.dk=c.C.map(x=>x.k).filter(k=>!AUTOK.includes(k));
 const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);const n=['jd_purpose','jd_resp','js_edu','js_exp','js_skill'].filter(k=>r[k]!==''&&r[k]!=null).length;r.jp_status=n===5?'Complete':n?'Partial':'Not set'};
 c.rowx=((c.rowx?c.rowx+'|':'')+'Job Profile')})();
function jobProfileHtml(p){if(!p)return '<p class="mut">Job title not found in the master.</p>';const v=x=>x!==''&&x!=null?esc(x):'<span class="mut">—</span>',ml=x=>x?esc(x).replace(/\n/g,'<br>'):'<span class="mut">— not filled yet</span>';
 return '<div class="jp"><div class="row" style="gap:6px;margin-bottom:10px"><span class="chip">'+esc(p.kode)+'</span><span class="chip">'+esc(p.nama_tingkat_jabatan||'Job level not set')+'</span></div>'+
  '<h3>Job Description</h3><dl class="kv"><dt>Job Purpose</dt><dd>'+ml(p.jd_purpose)+'</dd><dt>Key Responsibilities</dt><dd>'+ml(p.jd_resp)+'</dd><dt>Authority & Reporting</dt><dd>'+ml(p.jd_auth)+'</dd></dl>'+
  '<h3>Job Specification</h3><dl class="kv"><dt>Minimum Education</dt><dd>'+v(p.js_edu)+(p.js_major_name?' · '+esc(p.js_major_name):'')+'</dd><dt>Minimum Experience</dt><dd>'+(p.js_exp!==''&&p.js_exp!=null?esc(p.js_exp)+' year(s)':'<span class="mut">—</span>')+'</dd><dt>Competencies & Skills</dt><dd>'+ml(p.js_skill)+'</dd><dt>Certification / License</dt><dd>'+v(p.js_cert)+'</dd><dt>Age Range</dt><dd>'+v(p.js_age)+'</dd><dt>Gender</dt><dd>'+v(p.js_gender||'Any')+'</dd></dl></div>'}
const posByName=n=>(DB['/posisi']||[]).find(x=>x.nama===n||x.kode===n);
ROWX['Job Profile']=(r,row)=>{const p=r==='/posisi'?row:posByName(row.position||row.posisi||row.applied_position);openModal({k:'info',w:680,t:'Job Profile · '+esc(p?p.nama:(row.position||'')),b:jobProfileHtml(p)+(p?'<div class="row" style="justify-content:flex-end;margin-top:12px">'+B('Edit job profile','jpedit',{id:p.id,i:'edit',sm:1})+'</div>':'')})};
['/recruitment_employee_request','/recruitment_job_vacancy'].forEach(r=>{const c=CFG[r];if(c)c.rowx=((c.rowx?c.rowx+'|':'')+'Job Profile')});

/* ---------- 5. Severance setup (PP 35/2021 concept from Blue/Crystal) ---------- */
const SEV_DEF={up:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]],upmk:[[3,2],[6,3],[9,4],[12,5],[15,6],[18,7],[21,8],[24,10]],uphDiv:25,uph:'Yes',base:'Basic salary',tax:'PPh Pesangon master'};
const sevT=()=>{DB.sevTab=DB.sevTab||JSON.parse(JSON.stringify(SEV_DEF));return DB.sevTab};
const tierOf=(T,y)=>{let m=0;T.forEach(([from,mo])=>{if(y>=from)m=+mo});return m};
function sevWage(e){const t=sevT();let w=+e.upah||0;if(t.base==='Basic + fixed allowances'){(DB['/salary_by_schedule']||[]).filter(s=>s.nik===e.nik&&s.status==='Posted'&&(!s.tanggal_akhir||s.tanggal_akhir>=TODAY)&&(+s.interval_per_periode||1)===1).forEach(s=>{const k=refFind('/komponen_gaji',s.kode_komponen_gaji);if(!k||k.iod!=='Deduction')w+=+s.upah_per_periode||0})}return w}
function sevTaxM(g){const R=(DB['/pph_pesangon']||[]).slice().sort((a,b)=>a.pendapatan_mulai-b.pendapatan_mulai);if(sevT().tax!=='PPh Pesangon master'||!R.length)return sevTax(g);let t=0;R.forEach(b=>{const hi=+b.pendapatan_akhir||Infinity,lo=+b.pendapatan_mulai>0?+b.pendapatan_mulai-1:0;if(g>lo)t+=(Math.min(g,hi)-lo)*b.persentase/100});return Math.round(t)}
sevCalc=function(r){const e=empBy(r.nik)||{},R=refFind('/__terminasi',r.kode_terminasi)||{},t=sevT(),w=sevWage(e),y=pmMonths(e.tanggal_bergabung,r.tanggal_efektif)/12,f=+R.faktor||0;
 const up=Math.round(w*tierOf(t.up,y)*f),upmk=R.upmk==='Yes'?w*tierOf(t.upmk,y):0,b=(DB.leaveBal||[]).find(x=>x.nik===r.nik&&x.tahun===+String(r.tanggal_efektif).slice(0,4)),lv=t.uph==='Yes'&&b?Math.max(0,b.ent-b.taken):0,uph=Math.round(w/(+t.uphDiv||25)*lv),gross=up+upmk+uph,tax=sevTaxM(up+upmk);
 return {nik:r.nik,nama:r.nama_lengkap,reason:r.nama_terminasi,ef:r.tanggal_efektif,years:y,wage:w,up,upmk,lv,uph,gross,tax,net:gross-tax}};
V.sevset=route=>{const t=sevT(),TR=DB['/__terminasi']||[];
 const tbl=(k,lab,unit)=>'<div class="card ss-c"><div class="tbar"><b>'+lab+'</b>'+B('Add row','ssrow',{sm:1,i:'plus',id:k})+'</div><div class="tw"><table><thead><tr><th>Service from (years)</th><th class="r">'+unit+'</th><th style="width:1%"></th></tr></thead><tbody>'+t[k].map((x,i)=>'<tr><td><input type="number" min="0" step="1" data-ss="'+k+'.'+i+'.0" value="'+x[0]+'" aria-label="Service from years" style="width:110px"></td><td class="r"><input type="number" min="0" step="0.5" data-ss="'+k+'.'+i+'.1" value="'+x[1]+'" aria-label="Months of wage" style="width:110px;text-align:right"></td><td><button class="icb" data-act="ssdel" data-id="'+k+'.'+i+'" aria-label="Delete row">'+ic('trash',15)+'</button></td></tr>').join('')+'</tbody></table></div></div>';
 return ph('Severance Setup','Rules used by the Severance Pay Process — change them here, no programmer needed.',B('Save setup','sssave',{p:1,i:'check'}))+
  '<div class="grid g2" style="gap:16px">'+tbl('up','1 · Severance Pay (Uang Pesangon)','Months of wage')+tbl('upmk','2 · Long Service Pay (UPMK)','Months of wage')+'</div>'+
  '<div class="card ss-c" style="margin-top:16px"><div class="tbar"><b>3 · Wage basis, leave compensation & tax</b></div><div class="fg" style="padding:16px;grid-template-columns:repeat(4,1fr)">'+
   '<label class="lbl">Wage basis<select id="ss_base">'+['Basic salary','Basic + fixed allowances'].map(o=>'<option'+(t.base===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+
   '<label class="lbl">Pay unused annual leave (UPH)<select id="ss_uph">'+['Yes','No'].map(o=>'<option'+(t.uph===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+
   '<label class="lbl">Daily wage divisor<input id="ss_div" type="number" min="1" value="'+t.uphDiv+'"></label>'+
   '<label class="lbl">Severance tax<select id="ss_tax">'+['PPh Pesangon master','Statutory brackets'].map(o=>'<option'+(t.tax===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label></div></div>'+
  '<div class="card ss-c" style="margin-top:16px;overflow:hidden"><div class="tbar"><b>4 · Factor per termination reason</b><span class="mut small">Severance = wage × months (table 1) × factor; UPMK only when ticked</span></div><div class="tw"><table><thead><tr><th>Code</th><th>Termination Reason</th><th class="r">Severance factor (×)</th><th>Pay UPMK</th></tr></thead><tbody>'+
   TR.map((r,i)=>'<tr><td class="mut">'+esc(r.kode)+'</td><td>'+esc(r.nama)+'</td><td class="r"><input type="number" min="0" step="0.25" data-ssf="'+r.id+'" value="'+(r.faktor==null?0:r.faktor)+'" aria-label="Factor for '+esc(r.nama)+'" style="width:100px;text-align:right"></td><td><input type="checkbox" data-ssu="'+r.id+'"'+(r.upmk==='Yes'?' checked':'')+' aria-label="UPMK for '+esc(r.nama)+'"></td></tr>').join('')+'</tbody></table></div></div>'};
function ssRead(){const t=sevT();document.querySelectorAll('[data-ss]').forEach(el=>{const [k,i,j]=el.dataset.ss.split('.');t[k][+i][+j]=+el.value||0});
 const g=id=>document.getElementById(id);if(g('ss_base')){t.base=g('ss_base').value;t.uph=g('ss_uph').value;t.uphDiv=+g('ss_div').value||25;t.tax=g('ss_tax').value}
 document.querySelectorAll('[data-ssf]').forEach(el=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===el.dataset.ssf);if(r)r.faktor=+el.value||0});
 document.querySelectorAll('[data-ssu]').forEach(el=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===el.dataset.ssu);if(r)r.upmk=el.checked?'Yes':'No'})}
ACT.ssrow=k=>{ssRead();const t=sevT(),last=t[k][t[k].length-1]||[0,0];t[k].push([last[0]+3,last[1]+1]);render()};
ACT.ssdel=id=>{ssRead();const [k,i]=id.split('.');sevT()[k].splice(+i,1);render()};
ACT.sssave=()=>{ssRead();['up','upmk'].forEach(k=>sevT()[k].sort((a,b)=>a[0]-b[0]));save();render();toast('Severance setup saved. The Severance Pay Process now uses these rules.')};

/* ---------- 6. Payroll process: all companies in my access, all or selected employees (Blue) ---------- */
const myCos=()=>{const u=(DB.users||[]).find(x=>x.nik===(S.auth&&S.auth.nik))||{};return (u.companies&&u.companies.length?u.companies:refRows('/perusahaan').map(x=>x.kode))};
const _coList9=coList;coList=function(cos,M){if(!M||!['prgenok','tgenok'].includes(M.act))return _coList9(cos);const P=M.scope||(M.scope={co:'all',emp:'all',niks:[]}),mine=myCos(),n=activeEmps().filter(e=>mine.includes(e.kode_perusahaan)).length;
 return '<fieldset class="pscope"><legend>Companies</legend><label><input type="radio" name="ps_co" value="all"'+(P.co==='all'?' checked':'')+' data-chg="psco"> All companies in my access <span class="mut small">('+mine.length+' companies · '+n+' active employees)</span></label><label><input type="radio" name="ps_co" value="sel"'+(P.co==='sel'?' checked':'')+' data-chg="psco"> Selected companies</label>'+(P.co==='sel'?_coList9(cos.filter(c=>mine.includes(c[0]))):'')+'</fieldset>'+
  '<fieldset class="pscope"><legend>Employees</legend><label><input type="radio" name="ps_emp" value="all"'+(P.emp==='all'?' checked':'')+' data-chg="psemp"> All employees</label><label><input type="radio" name="ps_emp" value="sel"'+(P.emp==='sel'?' checked':'')+' data-chg="psemp"> Selected employees only <span class="mut small">(e.g. re-process one person)</span></label>'+
  (P.emp==='sel'?'<div class="epm">'+P.niks.map(k=>{const e=empBy(k)||{};return '<span class="chip epc">'+esc(e.nama||k)+' · '+esc(k)+'<button type="button" data-act="psrm" data-id="'+esc(k)+'" aria-label="Remove '+esc(e.nama||k)+'">×</button></span>'}).join('')+'</div>'+empPick({k:'__ps',l:'Employee'},'',' id="f___ps" name="__ps"'):'')+'</fieldset>'};
CHG.psco=el=>{S.modal.scope.co=el.value};CHG.psemp=el=>{S.modal.scope.emp=el.value};
ACT.psrm=id=>{const P=S.modal.scope;P.niks=P.niks.filter(x=>x!==id);render()};
document.addEventListener('change',e=>{if(e.target.id==='f___ps'&&S.modal&&S.modal.scope){const v=e.target.value;if(v&&!S.modal.scope.niks.includes(v))S.modal.scope.niks.push(v);window.__epQuiet=true;render();const q=document.getElementById('f___ps_q');if(q){window.__epQuiet=true;q.focus()}}});
function psRead(){const P=S.modal.scope,mine=myCos();const cos=P.co==='all'?mine:[...document.querySelectorAll('[data-co]:checked')].map(x=>x.dataset.co);
 if(!cos.length){S.modal.err='Select at least one company.';render();return null}if(P.emp==='sel'&&!P.niks.length){S.modal.err='Pick at least one employee.';render();return null}return {cos,niks:P.emp==='sel'?P.niks.slice():null}}
const _genPayroll9=genPayroll;genPayroll=function(p,cos,niks){if(!niks)return _genPayroll9(p,cos);let run=runOf(p);
 if(!run){run={period:p,status:'Processed',companies:cos,paid:'',rows:[]};DB.payruns.push(run)}
 niks.forEach(k=>{const e=empBy(k);if(!e||!eligible(e,p)||!cos.includes(e.kode_perusahaan))return;const i=run.rows.findIndex(x=>x.nik===k);if(i>=0&&run.rows[i].is_posted==='Yes')return;const row=payRow(e,p,calcPay(e,p));if(i>=0)run.rows[i]=row;else run.rows.push(row)});
 run.companies=[...new Set((run.companies||[]).concat(cos))];return Object.assign({},run,{rows:run.rows.filter(x=>niks.includes(x.nik))})};
ACT.prgenok=()=>{const s=psRead();if(!s)return;const p=pst('/payroll_process').per,r=genPayroll(p,s.cos,s.niks);S.modal=null;save();render();toast('Payroll '+pfmt(p)+' '+(s.niks?'re-processed for '+r.rows.length+' selected employee(s).':'generated for '+r.rows.length+' employees.'))};
const _genThr9=genThr;genThr=function(p,g,m,cos,niks){if(!niks)return _genThr9(p,g,m,cos);const prev=((DB.thr||[]).find(r=>r.period===p)||{rows:[]}).rows,r=_genThr9(p,g,m,cos),mine=r.rows.filter(x=>niks.includes(x.nik)&&!prev.some(y=>y.nik===x.nik&&y.is_posted==='Yes'));r.rows=prev.filter(x=>!mine.some(y=>y.nik===x.nik)).concat(mine);return {rows:mine}};
ACT.tgenok=()=>{const s=psRead();if(!s)return;const g=$('#thrg').value,m=+$('#thrm').value||1,p=pst('/bonus_thr').per,r=genThr(p,g,m,s.cos,s.niks);S.modal=null;save();render();toast(g+' generated for '+r.rows.length+' employees.')};

/* ---------- 7. Salary template per company ---------- */
(function(){const c=CFG['/template_gaji'];
 c.F=c.F.concat(pform('Company (blank = all companies)#kode_perusahaan:ref=/perusahaan>kode_perusahaan,nama_perusahaan|Salary Items#tpl_items'));
 c.C.splice(2,0,{l:'Company',k:'nama_perusahaan'},{l:'Salary Items',k:'tpl_items_txt'});c.dk=c.C.map(x=>x.k).filter(k=>!AUTOK.includes(k));
 const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);if(!r.kode_perusahaan)r.nama_perusahaan='All companies';r.tpl_items_txt=String(r.tpl_items||'').split(',').filter(Boolean).map(k=>nmOf('/komponen_gaji',k)).join(', ')}})();
const tplItems=t=>String((t&&t.tpl_items)||'').split(',').filter(Boolean);
function tplForCompany(co){const T=(DB['/template_gaji']||[]).filter(t=>t.aktif!=='Inactive');return T.find(t=>t.kode_perusahaan===co)||T.find(t=>!t.kode_perusahaan)||null}
function tplOfEmp(e){const m=curRow('/employee_template_gaji',e.nik);const t=m&&refFind('/template_gaji',m.template_code);return t&&(!t.kode_perusahaan||t.kode_perusahaan===e.kode_perusahaan)?t:tplForCompany(e.kode_perusahaan)}
const _inp9=inp;inp=function(f,v,err){
 if(f.k==='tpl_items'){const on=new Set(String(v||'').split(',').filter(Boolean)),K=(DB['/komponen_gaji']||[]).filter(k=>k.aktif!=='Inactive'&&k.iod==='Income');
  return '<div class="lbl" style="grid-column:1/-1"><span>Salary Items in this template</span><input type="hidden" id="f_tpl_items" name="tpl_items" value="'+esc(v||'')+'"><div class="cks tplk">'+K.map(k=>'<label><input type="checkbox" value="'+esc(k.kode)+'"'+(on.has(k.kode)?' checked':'')+' onchange="const h=document.getElementById(\'f_tpl_items\');h.value=[...document.querySelectorAll(\'.tplk input:checked\')].map(x=>x.value).join(\',\')"> '+esc(k.nama)+' <span class="mut small">'+esc(k.kode)+'</span></label>').join('')+'</div></div>'}
 let h=_inp9(f,v,err);
 if(f.type==='emp'&&v&&S.drawer&&S.drawer.r==='/trn_personal_salary'&&!S.modal){const e=empBy(v),t=e&&tplOfEmp(e);
  h+='<div class="wip tplp"><div class="tbar" style="padding:0 0 8px"><b>Salary Template</b>'+(t?'<span class="chip">'+esc(t.nama)+' · '+esc(t.nama_perusahaan||'All companies')+'</span>':'')+'</div>'+
   (t?'<div class="tw"><table><thead><tr><th>Salary Item</th><th class="r">Current amount</th></tr></thead><tbody><tr><td>Basic Salary</td><td class="r num">'+rp(e.upah)+'</td></tr>'+tplItems(t).filter(k=>!/^(I01|GP)$/.test(k)).map(k=>{const s=(DB['/salary_by_schedule']||[]).find(x=>x.nik===e.nik&&x.kode_komponen_gaji===k&&x.status==='Posted');return '<tr><td>'+esc(nmOf('/komponen_gaji',k))+'</td><td class="r num">'+(s?rp(s.upah_per_periode):'<span class="mut">—</span>')+'</td></tr>'}).join('')+'</tbody></table></div><p class="mut small" style="margin:6px 0 0">Template is chosen from the employee\'s company ('+esc(e.nama_perusahaan||'')+'). Change it in Salary Template Designer.</p>':'<p class="mut small">No salary template set up for '+esc(e.nama_perusahaan||'this company')+'. Create one in Salary Template Designer.</p>')+'</div>'}
 return h};
/* new employees get the salary template of their company */
(function(){const c=CFG['/new_employee'],op=c.onPost;c.onPost=r=>{const out=op(r);const e=empBy(r.nik_manual||r.nik)||EMP()[EMP().length-1];if(e&&!(DB['/employee_template_gaji']||[]).some(x=>x.nik===e.nik)){const t=tplForCompany(e.kode_perusahaan);if(t)addRow('/employee_template_gaji',{nik:e.nik,nama:e.nama,tanggal_bergabung:e.tanggal_bergabung,template_code:t.kode,salary_template:t.nama,effective_date:e.tanggal_bergabung})}return out}})();

/* ---------- defaults for existing data ---------- */
function compileInit(){(DB['/posisi']||[]).forEach(p=>{if(!p.jp_status)CFG['/posisi'].calc(p)});(DB['/template_gaji']||[]).forEach(t=>{if(t.tpl_items==null)t.tpl_items='I01';CFG['/template_gaji'].calc(t)});sevT()}
const _seedAll9=seedAll;seedAll=function(){_seedAll9();compileInit()};
const _load9=load;load=function(){const ok=_load9();if(ok)compileInit();return ok};

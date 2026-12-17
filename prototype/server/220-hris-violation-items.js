/* ===== Violation findings A2 (16-12-2026) =====
 * 1. Violation detail: the Employee ID and the TP Deduction Start; Personal Data Center › Violation shows the TP Deduction Start.
 * 2. Violation Level › Deducted Salary Items: one or more income items of the Salary Item master that the deduction % lowers (some
 *    companies cut the basic salary, others allowance A + B). None checked = the performance allowance of Payroll Policy (as before).
 *    The server checks the same (ViolationModule::checkLevel) and the payroll uses the items (Engine::warningCut).
 * 3. Disciplinary Setup › Add opens the list of the violations not yet in the level, several can be checked at once. */
{
const VL220='/tingkat_peringatan';
const list220=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean);
const income220=()=>refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&k.iod!=='Deduction').sort((a,b)=>String(a.kode).localeCompare(String(b.kode)));
const itemName220=k=>((refFind('/komponen_gaji',k)||{}).nama)||'';
const itemsTxt220=v=>{const L=list220(v);return L.length?L.map(k=>k+(itemName220(k)?' '+itemName220(k):'')).join(', '):'the performance allowance (Payroll Policy)'};
const month220=m=>/^\d{4}-\d\d$/.test(String(m||''))?(typeof perLabel==='function'?perLabel(m):m):'';

/* 2. the field of Violation Level: checkboxes of the income items, kept as comma separated codes */
(function(){const c=CFG[VL220];if(!c||c.F.some(f=>f.k==='potongan_items'))return;
 addF(VL220,'Deducted Salary Items#potongan_items',c.F.some(f=>f.k==='potongan_tp')?'potongan_tp':undefined);
 const i=(c.C||[]).findIndex(x=>/created/i.test(x.l));(c.C||[]).splice(i<0?c.C.length:i,0,{l:'Deducted Salary Items',k:'potongan_items'});c._D=null})();
const _inp220=inp;inp=function(f,v,err){
 if(!(f&&f.k==='potongan_items'&&S.drawer&&S.drawer.r===VL220))return _inp220.apply(this,arguments);
 const on=new Set(list220(v)),L=income220();
 return '<div class="lbl full"><span>Deducted Salary Items</span><input type="hidden" id="f_potongan_items" name="potongan_items" value="'+esc([...on].join(','))+'">'+
  '<div class="vi220" role="group" aria-label="Deducted Salary Items" style="max-height:220px;overflow:auto;border:1px solid var(--line,#e5e7eb);border-radius:8px;padding:6px 10px">'+
  (L.length?L.map(k=>'<label class="row small" style="gap:8px;padding:3px 0"><input type="checkbox" class="vi220c" value="'+esc(k.kode)+'"'+(on.has(k.kode)?' checked':'')+'><span><b style="font-weight:600">'+esc(k.kode)+'</b> · '+esc(k.nama||'')+'</span></label>').join(''):'<p class="mut small" style="margin:6px 0">No income item in Salary Item.</p>')+
  '</div><span class="mut small">Allowance Deduction (%) is taken from each checked item in the deduction months. None checked = the performance allowance of Payroll Policy.</span>'+(err?'<span class="err">'+esc(err)+'</span>':'')+'</div>'};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('vi220c'))return;const h=document.getElementById('f_potongan_items');
 if(h)h.value=[...document.querySelectorAll('.vi220c:checked')].map(x=>x.value).join(',')});
const _validate220=validate;validate=function(route,vals,id){const E=_validate220.apply(this,arguments)||{};
 if(route===VL220&&vals&&list220(vals.potongan_items).length){const ded=list220(vals.potongan_items).find(k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction');
  if(ded)E.potongan_items=ded+' is a deduction item: choose income items only.';
  else if(!(+vals.potongan_tp>0))E.potongan_items='Fill Allowance Deduction (%) first: the deducted salary items use that percentage.'}
 return E};

/* Disciplinary Setup: the deduction names its items; Add = a list of the violations not yet in the level */
const _disset220=V.disset;V.disset=function(route){let h=_disset220.apply(this,arguments);const P=pst('/discipline_setup'),sel=P.dlv,L=refFind(VL220,sel)||{};
 if(+L.potongan_tp)h=h.replace('allowance deduction '+L.potongan_tp+'%','allowance deduction '+L.potongan_tp+'% of '+esc(itemsTxt220(L.potongan_items)));
 if(sel){const mine=vioOfLevel37(sel),cand=refRows('/pelanggaran').filter(v=>v.aktif!=='Inactive'&&!mine.includes(v.kode));
  const old='<div class="row" style="gap:8px;margin-bottom:10px">'+pickAdd37('dsadd','Violation to add',cand.map(v=>[v.kode,v.nama+' ('+v.kode+')']))+B('Add','dsadd37',{sm:1,p:1,i:'plus'})+'</div>';
  h=h.replace(old,'<div class="row" style="gap:8px;margin-bottom:10px;align-items:center">'+B('Add','dsadd37',{sm:1,p:1,i:'plus',dis:!cand.length})+'<span class="mut small">'+(cand.length?cand.length+' violation(s) of Violation Master can be added to this level.':'Every active violation of Violation Master is in this level.')+'</span></div>')}
 return h};
ACT.dsadd37=function(){const P=pst('/discipline_setup'),sel=P.dlv;if(!sel){toast('Choose a violation level first.','err');return}
 const mine=vioOfLevel37(sel),cand=refRows('/pelanggaran').filter(v=>v.aktif!=='Inactive'&&!mine.includes(v.kode)).sort((a,b)=>String(a.nama||'').localeCompare(String(b.nama||'')));
 if(!cand.length){toast('Every active violation is already in this level.','err');return}
 const b='<p class="mut small" style="margin:6px 0 10px">Check one or more violations of Violation Master.</p>'+
  '<div class="row" style="gap:10px;margin-bottom:8px;align-items:center;flex-wrap:wrap"><input id="dsq220" type="search" placeholder="Search violation…" aria-label="Search violation" style="flex:1;min-width:160px"><label class="row small" style="gap:6px"><input type="checkbox" id="dsall220"> All shown</label></div>'+
  '<div id="dsl220" style="max-height:320px;overflow:auto;border:1px solid var(--line,#e5e7eb);border-radius:8px;padding:6px 10px">'+
  cand.map(v=>'<label class="row small ds220" data-q="'+esc((v.nama+' '+v.kode).toLowerCase())+'" style="gap:8px;padding:4px 0"><input type="checkbox" class="dsv220" value="'+esc(v.kode)+'"><span><b style="font-weight:600">'+esc(v.nama||v.kode)+'</b> <span class="mut">('+esc(v.kode)+')</span></span></label>').join('')+
  '</div><div class="mut small" id="dsn220" style="margin-top:6px">0 of '+cand.length+' selected</div>';
 openModal({k:'confirm',t:'Add violations to '+esc(nmOf(VL220,sel)||sel),b,ok:'Add',act:'dsaddok220',i:'plus',w:640})};
const dsCount220=()=>{const n=document.getElementById('dsn220');if(n)n.textContent=document.querySelectorAll('.dsv220:checked').length+' of '+document.querySelectorAll('.dsv220').length+' selected'};
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='dsq220')return;const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.ds220').forEach(l=>{l.style.display=!q||l.dataset.q.includes(q)?'':'none'})});
document.addEventListener('change',e=>{const t=e.target;if(!t)return;
 if(t.id==='dsall220'){document.querySelectorAll('.ds220').forEach(l=>{if(l.style.display!=='none')l.querySelector('.dsv220').checked=t.checked});dsCount220()}
 else if(t.classList&&t.classList.contains('dsv220'))dsCount220()});
ACT.dsaddok220=function(){const P=pst('/discipline_setup'),sel=P.dlv,K=[...document.querySelectorAll('.dsv220:checked')].map(x=>x.value);
 if(!K.length){toast('Choose one or more violations.','err');return}
 DB[VLM]=DB[VLM]||[];let id=DB[VLM].reduce((a,x)=>Math.max(a,+x.id||0),0);
 /* the same level and violation removed before: made active again (level + violation is the key of the link) */
 K.forEach(k=>{const old=DB[VLM].find(x=>x.warning_level_code===sel&&x.violation_code===k);if(old)old.aktif='Active';else DB[VLM].push({id:++id,warning_level_code:sel,violation_code:k,created_at:nowS(),created_by:meName()});
  audit({action:'Create',route:'/discipline_setup',record:sel+' '+k})});
 S.modal=null;save();render();toast(K.length+' violation(s) added to '+(nmOf(VL220,sel)||sel)+'.')};

/* 1. Violation detail: Employee ID and TP Deduction Start; the employee panel names the Employee ID */
(function(){const T=typeof TRX!=='undefined'&&TRX['/trn_pelanggaran'];if(!T||T.__a2)return;T.__a2=1;const ch=T.changes;
 T.changes=r=>{const R=ch(r).slice(),i=R.findIndex(x=>x[0]==='Warning End');R.splice(i<0?R.length:i+1,0,['TP Deduction Start','',month220(r.periode_potongan)||'—',1]);return [['Employee ID','',r.nik||'—',1]].concat(R)}})();
const _wip220=wipHtml;wipHtml=function(nik,title){const h=_wip220.apply(this,arguments);const e=S.v==='/trn_pelanggaran'&&h&&empBy(nik);
 return e?h.replace('· '+esc(e.nama)+'</span>','· '+esc(e.nama)+' · '+esc(nik)+'</span>'):h};

/* 1. Personal Data Center › Violation: TP Deduction Start */
(function(){const s=typeof secById==='function'&&secById('violation');if(!s||(s.F||[]).some(f=>f.k==='potongan'))return;
 const f={l:'TP Deduction Start',req:false,type:'text',arg:'',map:[],k:'potongan'},i=(s.F||[]).findIndex(x=>x.k==='akhir');if(s.F)s.F.splice(i<0?s.F.length:i+1,0,f);
 s.f=String(s.f||'').replace('Expired Date#akhir:date','Expired Date#akhir:date|TP Deduction Start#potongan');s.cols=String(s.cols||'').replace('akhir','akhir,potongan')})();
const _secRows220=secRows;secRows=function(s,nik){const R=_secRows220.apply(this,arguments);if(!s||s.id!=='violation'||!Array.isArray(R))return R;
 const c=SRV.ready&&typeof XPDTR!=='undefined'?XPDTR['/trn_pelanggaran|'+nik]:null,src=(c?c.rows:(DB['/trn_pelanggaran']||[])).filter(r=>r.nik===nik);
 return src.length===R.length?R.map((r,i)=>Object.assign({},r,{potongan:month220(src[i].periode_potongan)})):R};
}

/* ---------- UAT4-20/21: Disciplinary Setup and Violation transaction ----------
 * Violation Level (Teguran 1–3, Surat Peringatan 1–3 …) and Violation Master (the list of violations). Each level has
 * its own list of violations; one violation can be in several levels. A violation transaction chooses the level
 * first, then a violation of that level, the incident date, the issue date, the end date (issue date + the level's
 * period) and a description. */
const VLM='/vio_level_map';
/* a link made Inactive (removed on the server port) is not a violation of the level any more (QA, 08-12-2026) */
/* C-05 (19-12-2026): the migrated links of the old sanction matrix (/tingkat_pelanggaran, per business group) count per level too,
 * as long as Disciplinary Setup has no link of that level and violation (the server reads the same: ViolationModule::violationsOf) */
const vioLinks37=()=>{const V=DB[VLM]||[],known=new Set(V.map(x=>x.warning_level_code+'|'+x.violation_code)),out=V.filter(x=>x.aktif!=='Inactive').map(x=>({warning_level_code:x.warning_level_code,violation_code:x.violation_code}));
 (DB['/tingkat_pelanggaran']||[]).forEach(m=>{const k=m.warning_level_code+'|'+m.violation_code;if(m.aktif!=='Inactive'&&!known.has(k)){known.add(k);out.push({warning_level_code:m.warning_level_code,violation_code:m.violation_code,old:1})}});return out};
const vioOfLevel37=lv=>vioLinks37().filter(x=>x.warning_level_code===lv).map(x=>x.violation_code);
(function(){const c=CFG['/tingkat_peringatan'];if(c){c.F=c.F.filter(f=>f.k!=='kode_pelanggaran');c.C=c.C.filter(x=>!/pelanggaran/i.test(x.k||''));c.ti='Violation Level';c._D=null;
  const f=c.F.find(x=>x.k==='period_month');if(f)f.l='Valid for (months, from the issue date)'}
 if(CFG['/pelanggaran'])CFG['/pelanggaran'].ti='Violation Master';
 const n1=IDX_R['/pelanggaran'],n2=IDX_R['/tingkat_peringatan'];if(n1)n1.l='Violation Master';if(n2)n2.l='Violation Level'})();
V.disset=route=>{const P=pst(route),tab=P.dtab||'lvl',seg='<div class="seg" style="margin-bottom:12px">'+[['lvl','Violation Level'],['vio','Violation Master']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-act="dstab37" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
 const head=ph('Disciplinary Setup','Violation levels and the violations of each level. One violation can be in several levels.');
 if(tab==='vio')return head+seg+vList('/pelanggaran');
 const Lv=refRows('/tingkat_peringatan').slice().sort((a,b)=>(+a.level||0)-(+b.level||0)),sel=P.dlv&&Lv.some(l=>l.kode===P.dlv)?P.dlv:(Lv[0]||{}).kode;P.dlv=sel;const L=refFind('/tingkat_peringatan',sel)||{};
 const mine=vioOfLevel37(sel),cand=refRows('/pelanggaran').filter(v=>v.aktif!=='Inactive'&&!mine.includes(v.kode));
 const left='<div class="oj-l"><div class="row jb" style="margin-bottom:8px"><b>Violation Level</b>'+B('New','dsnewlv37',{sm:1,i:'plus'})+'</div><div class="oj-list">'+Lv.map(l=>'<button class="oj-i'+(l.kode===sel?' on':'')+'" data-act="dslv37" data-id="'+esc(l.kode)+'"><span>'+esc(l.nama)+'</span><span class="mut small">'+vioOfLevel37(l.kode).length+'</span></button>').join('')+'</div></div>';
 const right=sel?'<div class="oj-r"><div class="tbar" style="padding:0 0 10px;flex-wrap:wrap;gap:8px"><div><b>'+esc(L.nama||'')+'</b><div class="mut small">'+esc(L.kode)+' · level '+esc(L.level||'—')+' · valid '+esc(L.period_month||'—')+' month(s)'+(+L.potongan_tp?' · allowance deduction '+L.potongan_tp+'%':'')+'</div></div>'+B('Edit level','bwsedit',{sm:1,i:'edit',id:L.id,r:'/tingkat_peringatan'})+'</div>'+
  '<div class="row" style="gap:8px;margin-bottom:10px">'+pickAdd37('dsadd','Violation to add',cand.map(v=>[v.kode,v.nama+' ('+v.kode+')']))+B('Add','dsadd37',{sm:1,p:1,i:'plus'})+'</div>'+
  tbl(['Violation','Code','Also in level',''],mine.map(k=>{const also=vioLinks37().filter(x=>x.violation_code===k&&x.warning_level_code!==sel).map(x=>nmOf('/tingkat_peringatan',x.warning_level_code)||x.warning_level_code);
   return '<tr><td><b style="font-weight:600">'+esc(nmOf('/pelanggaran',k)||k)+'</b></td><td class="mut">'+esc(k)+'</td><td class="mut small">'+esc(also.join(', ')||'—')+'</td><td><button class="icb del" data-act="dsdel37" data-id="'+esc(k)+'" aria-label="Remove '+esc(k)+'">'+ic('trash',15)+'</button></td></tr>'}),'No violation in this level yet. Add one above.')+'</div>':'<p class="empty">No violation level yet. Click New.</p>';
 return head+seg+'<section class="card" style="overflow:hidden"><div class="oj">'+left+right+'</div></section>'};
ACT.dstab37=id=>{pst('/discipline_setup').dtab=id;render()};ACT.dslv37=id=>{pst('/discipline_setup').dlv=id;render()};ACT.dsnewlv37=()=>openDrawer('/tingkat_peringatan');
ACT.dsadd37=()=>{const P=pst('/discipline_setup'),k=($('#f_dsadd')||{}).value;if(!k){toast('Choose a violation.','err');return}DB[VLM]=DB[VLM]||[];const id=DB[VLM].reduce((a,x)=>Math.max(a,+x.id||0),0)+1;
 /* the same level and violation removed before: made active again (level + violation is the key of the link) */
 const old=DB[VLM].find(x=>x.warning_level_code===P.dlv&&x.violation_code===k);if(old)old.aktif='Active';else DB[VLM].push({id,warning_level_code:P.dlv,violation_code:k,created_at:nowS(),created_by:meName()});audit({action:'Create',route:'/discipline_setup',record:P.dlv+' '+k});save();render();toast((nmOf('/pelanggaran',k)||k)+' added to '+(nmOf('/tingkat_peringatan',P.dlv)||P.dlv)+'.')};
ACT.dsdel37=k=>{const P=pst('/discipline_setup');DB[VLM]=(DB[VLM]||[]).filter(x=>!(x.warning_level_code===P.dlv&&x.violation_code===k));(DB['/tingkat_pelanggaran']||[]).forEach(m=>{if(m.warning_level_code===P.dlv&&m.violation_code===k)m.aktif='Inactive'});audit({action:'Delete',route:'/discipline_setup',record:P.dlv+' '+k});save();render();toast('Violation removed from the level.')};
/* Violation transaction: level first, then a violation of that level; dates; description */
(function(){const c=CFG['/trn_pelanggaran'];if(!c||c.__vio37)return;c.__vio37=1;const by=k=>c.F.find(f=>f.k===k);const order=['nik','kode_peringatan','kode_pelanggaran','tanggal_peringatan','tanggal_mulai','tanggal_akhir','catatan'];
 const L={kode_peringatan:'Violation Level',kode_pelanggaran:'Violation',tanggal_peringatan:'Incident Date',tanggal_mulai:'Issue Date',tanggal_akhir:'End Date (automatic)',catatan:'Description'};
 c.F=order.map(by).filter(Boolean).concat(c.F.filter(f=>!order.includes(f.k)));c.F.forEach(f=>{if(L[f.k])f.l=L[f.k]});c._D=null;
 (c.C||[]).forEach(x=>{if(x.k==='tanggal_peringatan')x.l='Incident Date';if(x.k==='tanggal_mulai')x.l='Issue Date';if(x.k==='tanggal_akhir')x.l='End Date'})})();
if(typeof DYN_K!=='undefined')DYN_K.push('kode_peringatan');
const _inp37vio=inp;inp=function(f,v,err){let h=_inp37vio.apply(this,arguments);
 if(f.k==='kode_pelanggaran'&&S.drawer&&S.drawer.r==='/trn_pelanggaran'&&!S.modal){const cur=drawerCur(),lv=cur.kode_peringatan,ok=lv?vioOfLevel37(lv):null;
  if(!lv){return '<div class="lbl"><span>Violation <span class="req">*</span></span><input type="hidden" name="kode_pelanggaran" value=""><div class="mut small" style="padding:10px 0">Choose the Violation Level first.</div></div>'}
  if(ok&&ok.length){if(typeof RPOPT!=='undefined'&&RPOPT[f.k])RPOPT[f.k]=RPOPT[f.k].filter(o=>ok.includes(String(o[0])));h=h.replace(/<option value="([^"]*)"[^>]*>[\s\S]*?<\/option>/g,(m,k)=>k&&!ok.includes(k)?'':m);h+='<span class="mut small">'+ok.length+' violation(s) of '+esc(nmOf('/tingkat_peringatan',lv)||lv)+'</span>'}
  else h+='<span class="mut small">No violation list for this level yet (Disciplinary Setup), so all violations are listed.</span>'}
 return h};
const _validate37vio=validate;validate=function(route,vals,id){const E=_validate37vio.apply(this,arguments)||{};if(route==='/trn_pelanggaran'&&vals&&vals.kode_peringatan&&vals.kode_pelanggaran){const ok=vioOfLevel37(vals.kode_peringatan);if(ok.length&&!ok.includes(vals.kode_pelanggaran))E.kode_pelanggaran='This violation is not in '+(nmOf('/tingkat_peringatan',vals.kode_peringatan)||vals.kode_peringatan)+'.'}
 if(route==='/trn_pelanggaran'&&vals&&vals.tanggal_peringatan&&vals.tanggal_mulai&&vals.tanggal_mulai<vals.tanggal_peringatan)E.tanggal_mulai='The issue date is before the incident date.';return E};
/* the old per-business-group Sanction Matrix no longer limits the level (replaced by the violations per level) */
const _validate37sm=validate;validate=function(route,vals,id){const E=_validate37sm.apply(this,arguments)||{};if(route==='/trn_pelanggaran'&&E.kode_peringatan&&/Sanction Matrix/.test(E.kode_peringatan))delete E.kode_peringatan;return E};

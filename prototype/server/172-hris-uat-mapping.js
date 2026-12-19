/* ===== UAT 11-12-2026: combination mapping and PPh 21 template members (the user) =====
   1. KPP, NPP BPJS TK and BU BPJS Kesehatan: every combination row may tick Company, Work Location, Payroll Location and
      Job Level (none ticked = any). The row that matches the most ticked lists wins; a BU BPJS also belongs to its company.
      Settings kppMem / nppTkMem / nppKesMem: {kpp|npp, co, loc (work location), ploc (payroll location), lvl}.
   2. PPh 21 Template › Members: the companies that use the template (one template may serve several companies). New
      Employee and PCN take the template of the company; another template for one employee is a C&B Diary exception. */
{
 const ck172=(t,k,i,R,on,ed,chg)=>'<div class="lbl"><span>'+t+' <span class="mut small">(none ticked = any)</span></span><div class="cks" style="max-height:180px;overflow:auto">'+
  R.map(x=>'<label><input type="checkbox" data-chg="'+chg+'" data-i="'+i+'" data-k="'+k+'" value="'+esc(x[0])+'"'+(on.includes(x[0])?' checked':'')+(ed?'':' disabled')+'> '+esc(x[1])+'</label>').join('')+'</div></div>';
 const LOC172=()=>refRows('/lokasi').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);

 /* ---- KPP Master › Members: the payroll location next to the work location ---- */
 const _k=V.kpp37;
 if(_k)V.kpp37=function(route){let h=_k.apply(this,arguments);const P=pst(route);if((P.kt||'mst')!=='mem'||typeof h!=='string')return h;
  const M=Array.isArray(DB.kppMem)?DB.kppMem:[],ed=h.includes('data-act="kpm59del"')||h.includes('data-act="kpm59add"');
  h=h.replace(/<div class="lbl"><span>Location (<span class="mut small">\(none ticked = any\)<\/span><\/span><div class="cks"[^>]*>)(<label><input type="checkbox" data-chg="kpm59" data-i="(\d+)" data-k="loc")/g,
   (all,mid,first)=>'<div class="lbl"><span>Work Location '+mid+first);
  return h.replace(/(<div class="lbl"><span>Job Level <span class="mut small">\(none ticked = any\)<\/span><\/span><div class="cks"[^>]*><label><input type="checkbox" data-chg="kpm59" data-i="(\d+)")/g,
   (all,grp,i)=>ck172('Payroll Location','ploc',i,LOC172(),(M[+i]||{}).ploc||[],ed,'kpm59')+grp)};

 /* ---- NPP BPJS TK / BU BPJS Kesehatan › Members: several combinations of the four lists per BU ---- */
 const NM={'/npp_bpjs_tk':'nppTkMem','/npp_bpjs_kes':'nppKesMem'};
 const rows172=k=>DB[k]=Array.isArray(DB[k])?DB[k]:[];
 const card172=r=>{const key=NM[r],P=pst(r),B_=refRows(r).filter(x=>(x.aktif||x.status||'Active')==='Active');if(!B_.length)return '';
  const sel=B_.some(x=>x.kode===P.nmk)?P.nmk:B_[0].kode;P.nmk=sel;const ed=canBtn(r,'Edit'),bu=B_.find(x=>x.kode===sel)||{},M=rows172(key);
  const mine=M.map((m,i)=>[m,i]).filter(([m])=>m.npp===sel);
  /* U-05 (18-12-2026): 5 combinations a page; a BU with 24 combinations drew 10,000 check boxes (1.3 MB) on every drawing */
  if(P.nmpgk!==sel){P.nmpgk=sel;P.nmpg=1}const pages=Math.max(1,Math.ceil(mine.length/NMPER172));P.nmpg=Math.min(Math.max(1,+P.nmpg||1),pages);const at=(P.nmpg-1)*NMPER172;
  const pgr=pages>1?'<div class="row" style="gap:8px;align-items:center">'+B('Previous','nm172pg',{sm:1,i:'left',id:r+'|'+(P.nmpg-1),dis:P.nmpg<=1})+'<span class="small">Combinations '+(at+1)+'-'+Math.min(mine.length,at+NMPER172)+' of '+mine.length+'</span>'+B('Next','nm172pg',{sm:1,i:'right',id:r+'|'+(P.nmpg+1),dis:P.nmpg>=pages})+'</div>':'';
  const CO=refRows('/perusahaan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]),LO=LOC172(),LV=refRows('/tingkat_jabatan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);
  const one=([m,i],n)=>'<div class="card" style="padding:12px 16px;display:grid;gap:12px"><div class="row jb"><b>Combination '+(n+1)+'</b>'+(ed?B('Remove','nm172del',{sm:1,i:'trash',id:i}):'')+'</div>'+
   ck172('Company','co',i,CO,m.co||[],ed,'nm172')+ck172('Work Location','loc',i,LO,m.loc||[],ed,'nm172')+ck172('Payroll Location','ploc',i,LO,m.ploc||[],ed,'nm172')+ck172('Job Level','lvl',i,LV,m.lvl||[],ed,'nm172')+'</div>';
  return '<div style="margin-top:16px">'+card('Members of '+esc(bu.nama||sel),mine.length+' combination(s) · company of the BU: '+esc(bu.kode_perusahaan||'—')+' · an employee of that company belongs to the BU of the combination that matches the most ticked lists',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+pgr+(mine.length?mine.slice(at,at+NMPER172).map((x,n)=>one(x,at+n)).join(''):'<div class="mut">No combination yet.</div>')+pgr+
   (ed?'<div class="row" style="gap:8px">'+B('Add combination','nm172add',{sm:1,i:'plus',id:r})+B('Save combinations','nm172save',{sm:1,p:1,i:'check'})+'</div>':'')+'</div>',
   '<label class="row small" style="gap:6px"><b>BU</b><select data-chg="nmsel" data-r="'+r+'" data-keep>'+B_.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label>')+'</div>'};
 let NM172='';
 CHG.nm172=el=>{const m=rows172(NM[NM172]||'')[+el.dataset.i];if(!m)return;const s=new Set(m[el.dataset.k]||[]);el.checked?s.add(el.value):s.delete(el.value);m[el.dataset.k]=[...s]};
 const NMPER172=5;
 ACT.nm172pg=id=>{const k=id.lastIndexOf('|');pst(id.slice(0,k)).nmpg=+id.slice(k+1);render()};
 ACT.nm172add=r=>{rows172(NM[r]).push({npp:pst(r).nmk,co:[],loc:[],ploc:[],lvl:[]});pst(r).nmpg=1e6;render()};
 ACT.nm172del=id=>{const M=rows172(NM[NM172]);M.splice(+id,1);render()};
 ACT.nm172save=()=>{save();render()};
 /* 59 puts its own card (one location and level list per BU) under the list in SRVX and puts SRVX back after each use, so the
    card is swapped in page(): the outer call (SRVX set) gets the card of the four lists, the inner call of 59 is passed on */
 const _pg=page;page=function(){const h=_pg.apply(this,arguments),r=S.v;if(typeof h!=='string')return h;
  if(NM[r]&&SRVX[r]){NM172=r;const a=h.lastIndexOf('<div style="margin-top:16px">');return a>=0&&h.indexOf('data-chg="nmsel"',a)>0?h.slice(0,a)+card172(r):h}
  if(r===PT&&!S.drawer&&h.includes('</'))return h+'<div style="margin-top:16px">'+pt172Body(r)+'</div>';
  return h};

 /* ---- PPh 21 Template › Members ---- */
 const PT='/pph_template',ptKey=t=>t.kode||t.nama,ptList=t=>String((t&&t.companies)||'').split(',').map(s=>s.trim()).filter(Boolean);
 const pt172Body=route=>{const P=pst(route),T=(DB[PT]||[]).filter(t=>(t.aktif||t.status||'Active')!=='Inactive');if(!T.length)return '<div class="mut">No PPh 21 template yet.</div>';
  const sel=T.some(t=>ptKey(t)===P.pmk)?P.pmk:ptKey(T[0]);P.pmk=sel;const t=T.find(x=>ptKey(x)===sel);
  if(!P.pmv||P.pmv.k!==sel)P.pmv={k:sel,list:ptList(t)};const ed=canBtn(PT,'Edit');
  const other={};T.forEach(x=>{if(ptKey(x)!==sel)ptList(x).forEach(c=>{(other[c]=other[c]||[]).push(ptKey(x))})});
  const pick='<label class="row small" style="gap:6px"><b>Template</b><select data-chg="pm172sel" data-keep>'+T.map(x=>'<option value="'+esc(ptKey(x))+'"'+(ptKey(x)===sel?' selected':'')+'>'+esc(ptKey(x)+' · '+(x.nama||''))+'</option>').join('')+'</select></label>';
  const rows=refRows('/perusahaan').map(c=>'<label><input type="checkbox" data-chg="pm172" value="'+esc(c.kode)+'"'+(P.pmv.list.includes(c.kode)?' checked':'')+(ed?'':' disabled')+'> '+esc(c.kode+' · '+(c.nama||''))+
   (other[c.kode]?' <span class="mut small">(also in '+esc(other[c.kode].join(', '))+')</span>':'')+'</label>').join('');
  return card('Members of '+esc((t&&t.nama)||sel),P.pmv.list.length+' company(ies) · New Employee and PCN take the template of the company; an employee who does not use it gets a C&B Diary exception (PPh 21 Template)',
   '<div style="padding:12px 16px;display:grid;gap:12px"><div class="cks" style="max-height:320px;overflow:auto">'+rows+'</div>'+(ed?'<div>'+B('Save members','pm172save',{sm:1,p:1,i:'check'})+'</div>':'')+'</div>',pick)};
 CHG.pm172sel=el=>{const P=pst(PT);P.pmk=el.value;P.pmv=null;render()};
 CHG.pm172=el=>{const P=pst(PT);if(!P.pmv)return;const s=new Set(P.pmv.list);el.checked?s.add(el.value):s.delete(el.value);P.pmv.list=[...s]};
 ACT.pm172save=()=>{const P=pst(PT),old=(DB[PT]||[]).find(x=>ptKey(x)===(P.pmv&&P.pmv.k));if(!old)return;
  const twice=(DB[PT]||[]).filter(x=>x!==old&&(x.aktif||x.status||'Active')!=='Inactive').flatMap(x=>ptList(x).filter(c=>P.pmv.list.includes(c)).map(c=>c+' ('+ptKey(x)+')'));
  if(twice.length){toast('A company can be in one template only: '+twice.join(', ')+'. Untick it there first.','err');return}
  const r=Object.assign({},old,{companies:P.pmv.list.join(',')});
  srvWork('Saving on the server…',async()=>{let x;try{x=await srvSend(PT,r,old,srvId())}catch(e){return ()=>toast(e.message||'Could not save.','err')}
   if(!srvPut(PT,x))await srvLoad(PT);return ()=>{P.pmv=null;render();toast('Members saved.')}}).then(f=>f&&f())};

 /* ---- C&B Diary: the exception type "PPh 21 Template" takes a template of the master (the old name PPh Template stays readable) ---- */
 if(typeof X140OV!=="undefined")X140OV["PPh 21 Template"]="/pph_template";

 /* ---- New Employee: the PPh 21 template follows the company ---- */
 {const c=typeof NEW!=='undefined'&&CFG[NEW];if(c)c.F.forEach(f=>{if(f.k==='nh_pph'){f.l='PPh 21 Template (of the company: PPh 21 Template › Members)';f.req=false}})}
}

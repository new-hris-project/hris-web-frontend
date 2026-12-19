/* ---------- Registered / Not Registered (the user, 10-12-2026) ----------
 * BPJS TK Membership, BPJS Kesehatan Membership and PPh-21 Employee Define (PTKP, PPh Template, KPP) have two tabs:
 * Registered and Not Registered (active employees only). Add shows in the employee field only the active employees who
 * are not registered in that module yet. */

/* the employee field of a form lists only the employees the form allows (S.modal.epOnly: a Set of employee IDs) */
{const _epList=epList;epList=function(){const M=S.modal,L=_epList.apply(this,arguments);return M&&M.epOnly?L.filter(e=>M.epOnly.has(e.nik)):L}}

const xRegTabs=(id,act,tab,nReg,nNot)=>'<div class="tabs" role="tablist" style="margin-bottom:12px">'+[['reg','Registered',nReg],['not','Not Registered',nNot]].map(t=>'<button role="tab" aria-selected="'+(tab===t[0])+'" class="'+(tab===t[0]?'on':'')+'" data-act="'+act+'" data-id="'+esc(id+'|'+t[0])+'">'+t[1]+'<span class="n">'+t[2]+'</span></button>').join('')+'</div>';

/* BPJS TK / BPJS Kesehatan Membership: Registered = member in force today; Not Registered = active employee without it */
Object.keys(XMB).forEach(r=>{const _v=SRVX[r];
 SRVX[r]=p=>{const P=xp(p),tab=P.rt||'reg';P.ms=tab==='reg'?'Yes':'not';if(tab==='not')P.es='Active';
  const h=_v(p);if(!P.cur)return h;
  const act=(DB[SRVPDC]||[]).filter(e=>e.status==='Active'),reg=act.filter(e=>P.cur[e.nik]&&P.cur[e.nik].is_member==='Yes').length;
  return h.replace(/<label class="row small" style="gap:6px">Status<select data-chg="xmbms"[\s\S]*?<\/select><\/label>/,'')
   .replace(/<label class="row small" style="gap:6px">Employee<select data-chg="xmbst"[\s\S]*?<\/select><\/label>/,m=>tab==='not'?'':m)
   .replace('<section class="card" style="overflow:hidden">',()=>xRegTabs(p,'xregtab',tab,reg,act.length-reg)+'<section class="card" style="overflow:hidden">')}});
ACT.xregtab=id=>{const [r,t]=String(id).split('|'),P=xp(r);P.rt=t;P.pg=1;render()};
/* Add: only the active employees without any membership record of this kind */
{const _add=ACT.xmbadd;ACT.xmbadd=function(r){const P=xp(r),cur=P.cur||{};_add.apply(this,arguments);
  if(S.modal)S.modal.epOnly=new Set((DB[SRVPDC]||[]).filter(e=>e.status==='Active'&&!cur[e.nik]).map(e=>e.nik));render()}}

/* PPh-21 Employee Define: Registered = PTKP, PPh Template and KPP all filled; Not Registered = active employee missing one */
{const _v=SRVX[XED];
 SRVX[XED]=r=>{const P=xp(r),tab=P.rt||'reg';P.et=tab==='reg'?'all':tab==='nm'?'nm':'nd';if(tab!=='reg')P.es='Active';
  const cur=P.cur;if(!cur)return _v(r);
  const full=e=>['PTKP','PPH_TEMPLATE','KPP'].every(k=>(cur[k]||{})[e.nik]);
  /* the Registered tab lists only the employees with all three */
  /* O-11 (19-12-2026): a third tab NPWP Missing (KTP as NPWP = No without an NPWP) */
  const nmS=new Set((P.nm||[]).map(x=>String(x.employee_no)));
  const all=DB[SRVPDC];let h;if(tab==='reg'){DB[SRVPDC]=(all||[]).filter(full);try{h=_v(r)}finally{DB[SRVPDC]=all}}else h=_v(r);
  const act=(all||[]).filter(e=>e.status==='Active'),reg=act.filter(full).length;
  return h.replace(/<div class="row" style="gap:6px;margin-bottom:14px">[\s\S]*?data-act="xedrel"[^>]*>[\s\S]*?<\/button><\/div>/,()=>xRegTabs(XED,'xedrt',tab,reg,act.length-reg).replace(/<\/div>$/,'<button role="tab" aria-selected="'+(tab==='nm')+'" class="'+(tab==='nm'?'on':'')+'" data-act="xedrt" data-id="'+esc(XED+'|nm')+'">NPWP Missing<span class="n">'+act.filter(e=>nmS.has(String(e.nik))).length+'</span></button></div>'))
   .replace(/<label class="row small" style="gap:6px">Employee<select data-chg="xedst">[\s\S]*?<\/select><\/label>/,m=>tab!=='reg'?'':m)
   .replace('<label class="row small" style="gap:6px">Company<select data-chg="xedco">',m=>B('Add','xedadd',{sm:1,p:1,i:'plus'})+m)}
 ACT.xedrt=id=>{const t=String(id).split('|')[1],P=xp(XED);P.rt=t;P.pg=1;render()};
 /* Add: the employee field lists the active employees who miss the PTKP, PPh Template or KPP; the form of a click on the row follows */
 ACT.xedadd=()=>{const cur=xp(XED).cur||{},miss=e=>['PTKP','PPH_TEMPLATE','KPP'].some(k=>!(cur[k]||{})[e.nik]);
  openModal({k:'pmf',t:'Add · PPh-21 Employee Define',fs:'Employee*#emp:emp',vals:{},act:'xedaddpick',ok:'Next',i:'check',epOnly:new Set((DB[SRVPDC]||[]).filter(e=>e.status==='Active'&&miss(e)).map(e=>e.nik))})};
 PMOK.xedaddpick=(o,M)=>{const e=o.emp&&empBy(o.emp);if(!e){M.err={emp:'Choose an employee.'};M.vals=o;render();return}ACT.xedopen(e.nik)}}

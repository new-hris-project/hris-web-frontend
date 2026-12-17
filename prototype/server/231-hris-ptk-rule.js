/* ===== Recruitment › Configuration › PTK Rule: a rule can be added (the user, 17-12-2026) =====
   The old HRIS had one rule per company from the start, so the screen only had Edit and Reset. HRIS makes no rule for a new
   company: without one a PTK uses the fallback of api-ess and the portal (2 approvers, 2 levels, group E). One rule per company:
   Add offers the active companies that have no rule yet, and the company of a rule cannot be changed afterwards. */
const PTKR='/ptk_rule',PTKRDEF={approvers_needed:1,levels_above_requester:1,lowest_requester_group:'E'};
XNOADD.splice(XNOADD.indexOf(PTKR),1);XSYNC.push(PTKR);
{const c=CFG[PTKR],isDef=r=>Object.keys(PTKRDEF).every(k=>String(r[k])===String(PTKRDEF[k]));c.noadd=0;c.add='Add PTK Rule';c.key='kode';
 c.F=[{k:'kode',l:'Company',type:'ref',arg:'/perusahaan',map:['kode','perusahaan'],req:true}].concat(c.F.filter(f=>f.k!=='kode'&&f.k!=='is_default'));
 /* Default? = the values Reset gives; worked out, not typed */
 c.calc=r=>{r.is_default=isDef(r)?'Yes':'No'};
 const of0=optsFor;optsFor=function(f,cur){const o=of0.apply(this,arguments),D=S.drawer;if(!f||!D||D.r!==PTKR||f.k!=='kode')return o;
  if(D.id){const r=rowOf(PTKR,D.id)||{};return [[r.kode,r.perusahaan||r.kode]]}
  const used=new Set((DB[PTKR]||[]).map(r=>String(r.kode))),on=new Set(refRows('/perusahaan').filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>String(x.kode)));
  return o.filter(x=>on.has(String(x[0]))&&!used.has(String(x[0])))};
 const va0=validate;validate=function(route,v){const E=va0.apply(this,arguments);
  if(route===PTKR)[['approvers_needed','Approvers Needed'],['levels_above_requester','Levels Above Requester']].forEach(([k,l])=>{if(!E[k]&&!(Number.isInteger(+v[k])&&+v[k]>=1&&+v[k]<=9))E[k]=l+' must be a whole number from 1 to 9'});return E};
 /* Reset showed "reset to default" but the server kept the old values */
 ROWX['Reset PTK Rule']=(r,row)=>openModal({k:'confirm',t:'Reset PTK Rule?',b:esc(row.perusahaan)+': 1 approver, 1 level above the requester, lowest requester group E.',ok:'Reset',act:'ptkrreset',id:row.id});
 ACT.ptkrreset=()=>{const row=rowOf(PTKR,(S.modal||{}).id);S.modal=null;if(!row){render();return}Object.assign(row,PTKRDEF,{is_default:'Yes'});save();render()}}
/* searched on the screen: the server does not store the company name of a new rule */
{const on0=xmOn;xmOn=function(r){return r===PTKR?false:on0.apply(this,arguments)}}

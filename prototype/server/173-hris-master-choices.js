/* Choices that come from the masters, not from a fixed list (the user, 11-12-2026: "cek seluruh form harus sesuai dengan tabel master").
 * Report: docs/audit-hardcoded-choices.md.
 * A. Personal Data Center > Family: Marital Status offers the names of the master Status Pernikahan (the server only takes those;
 *    "Married" / "Not Married" were refused). A value that is no longer in the master stays selectable on its own row.
 * B. (see E: PTK Order follows the job levels) */
(function(){
 if(typeof secSpec==='function'&&typeof optList==='function'){
  const _secSpec173=secSpec;
  secSpec=function(sid,v){const s=_secSpec173.apply(this,arguments);if(sid!=='family'||typeof s!=='string')return s;
   const names=actNames('/status_pernikahan');if(!names.length)return s;
   return s.replace(/(#kawin:sel=)[^|>]*/,(m,a)=>a+optList(names,(v||{}).kawin))};
 }
})();

/* C. New masters (the user, 11-12-2026: "perlu"): Bank Account Type, Blood Type, Family Employment Status, Education Result,
 *    Language, Language Proficiency Level, Skill Group, Skill Grade. Each is a master screen under Personal Data Masters,
 *    and the forms offer its active values. */
(function(){
 const M173=[['/bank_account_type','Bank Account Type','Kinds of salary account. TAB needs a bank and an account number; CASH is paid in cash.',[['TAB','Savings (TAB)'],['CASH','Cash']]],
  ['/golongan_darah','Blood Type','Blood types offered in the employee and new employee forms.',[['A','A'],['B','B'],['AB','AB'],['O','O']]],
  ['/family_work_status','Family Employment Status','Employment status of a family member.',[['WRK','Working'],['NWRK','Not Working']]],
  ['/education_result','Education Result','Result of an education record.',[['GRAD','Graduated'],['NGRAD','Not Graduated']]],
  ['/language','Language','Languages of the Language list of Personal Data Center.',[['EN','English'],['ZH','Mandarin'],['JA','Japanese'],['AR','Arabic'],['NL','Dutch'],['KO','Korean'],['DE','German']]],
  ['/language_level','Language Proficiency Level','Reading, writing and speaking levels.',[['EXC','Excellent'],['GOOD','Good'],['FAIR','Fair'],['POOR','Poor']]],
  ['/skill_group','Skill Group','Groups of the Skill list of Personal Data Center.',[['TECH','Technical'],['LANG','Language'],['SPORT','Sport'],['ART','Art'],['LEAD','Leadership']]],
  ['/skill_grade','Skill Grade','Grades of a skill.',[['A','A'],['B','B'],['C','C'],['D','D']]]];
 M173.forEach(([r,t,su,seed])=>{if(!CFG[r])MS(r,t,su,'Add '+t,'Search '+t.toLowerCase()+'...','','',seed);if(typeof LIVE!=='undefined')LIVE.add(r)});
 const g=IDX['/id_card_type'],grp=g&&g[g.length-2];
 if(grp&&grp.k)M173.forEach(([r,t])=>{if(grp.k.some(x=>x.r===r))return;const n=I(t,r,'HM');grp.k.push(n);n.top=g[0];IDX[r]=g.slice(0,-1).concat([n]);IDX_R[r]=n;LEAVES.push(n)});
 const kodes=r=>refRows(r).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>x.kode).filter(Boolean);
 // the account type keeps its code (TAB / CASH), the other fields keep the master name
 optsFrom37('/employee_bank_account','tipe_akun',()=>kodes('/bank_account_type'));
 optsFrom37('/new_employee','nh_acc',()=>kodes('/bank_account_type'));
 ['/personal_data_center','/new_employee'].forEach(r=>optsFrom37(r,'golongan_darah',()=>actNames('/golongan_darah')));
 const swap=(s,k,route,v)=>{const n=actNames(route);return n.length?s.replace(new RegExp('(#'+k+':sel=)[^|>]*'),(m,a)=>a+optList(n,(v||{})[k])):s};
 const _secSpec173c=secSpec;
 secSpec=function(sid,v){let s=_secSpec173c.apply(this,arguments);
  if(!s&&['language','skill'].includes(sid))s=(secById(sid)||{}).f||null;if(typeof s!=='string')return s;
  // the migrated rows have Yes for working (the server takes it as Working; the user, 12-12-2026)
  if(sid==='family')s=swap(s,'kerja','/family_work_status',v&&/^(yes|1)$/i.test(String(v.kerja||''))?Object.assign({},v,{kerja:'Working'}):v);
  if(sid==='education')s=swap(s,'hasil','/education_result',v);
  if(sid==='language'){s=swap(s,'bahasa','/language',v);['baca','tulis','bicara'].forEach(k=>{s=swap(s,k,'/language_level',v)})}
  if(sid==='skill'){s=swap(s,'grup','/skill_group',v);s=swap(s,'grade','/skill_grade',v)}
  return s};
})();

/* D. THR Setup: the base of the additional item is a salary item of the master (empty = the performance allowance item of the
 *    Payroll Settings), not the words "Tunjangan Prestasi" in code (the user, 11-12-2026: "jgn hardcode ya. Settingan boleh"). */
(function(){const c=CFG['/thr_setup'],f=c&&(c.F||[]).find(x=>x.k==='add_basis'&&x.type==='sel');if(f)f.opts=['Salary item','Basic salary','Basic salary + fixed allowances']})();

/* E. PTK order (the user, 12-12-2026: "ikut rentang Job Title"): not typed any more. A Job Level Group ranks by the lowest point
 *    of its job levels; a job title takes the groups of the job levels between its level start and level end. The server sends
 *    the same as ptk_order / level_groups (JobLevelRange). */
(function(){
 // as JobLevelRange: by points; only when no level has points, by the codes in natural order. A level without points keeps its
 // group (lo null): it is outside the order but can still be the start or end of a job title range (12-12-2026)
 const lv=()=>{const o={},num=v=>v!==''&&v!=null&&!isNaN(+v),R=refRows('/tingkat_jabatan').filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive'&&x.kode_jl_group),pts=R.some(x=>num(x.lower_point));
  R.slice().sort((a,b)=>String(a.kode).localeCompare(String(b.kode),undefined,{numeric:true,sensitivity:'base'})).forEach((x,i)=>{const lo=pts?(num(x.lower_point)?+x.lower_point:null):i;o[x.kode]={g:x.kode_jl_group,lo,hi:lo!==null&&pts&&num(x.upper_point)?+x.upper_point:lo}});return o};
 window.ptkOrder173=()=>{const m={},loose=new Set();Object.values(lv()).forEach(l=>{if(l.lo===null)loose.add(l.g);else m[l.g]=Math.min(m[l.g]??Infinity,l.lo)});
  return Object.keys(m).sort((a,b)=>m[a]-m[b]).concat([...loose].filter(g=>!(g in m)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})))};
 window.titleGroups173=(s,e)=>{const L=lv(),a=L[s],b=L[e||s],ord=ptkOrder173();let g=[a,b].filter(Boolean).map(l=>l.g);
  if(a&&b&&a.lo!==null&&b.lo!==null){const lo=Math.min(a.lo,b.lo),hi=Math.max(a.hi,b.hi);g=g.concat(Object.values(L).filter(l=>l.lo!==null&&l.lo>=lo&&l.lo<=hi).map(l=>l.g))}
  return [...new Set(g)].sort((x,y)=>ord.indexOf(x)-ord.indexOf(y))};
 const c=CFG['/jl_group'];
 if(c){c.F=(c.F||[]).filter(f=>f.k!=='urutan_ptk');c.C=(c.C||[]).filter(f=>f.k!=='urutan_ptk');c.dk=(c.dk||[]).filter(k=>k!=='urutan_ptk');
  c.su='Groups job levels for reporting. One job level can be in one group only. The PTK order follows the job levels: a group ranks by the lowest point of its job levels, and a job title takes the groups between its level start and level end.'}
 // PTK Rule: the lowest requester group is chosen from the groups in PTK order
 optsFrom37('/ptk_rule','lowest_requester_group',()=>{const act=new Set(refRows('/jl_group').filter(g=>g.aktif!=='Inactive'&&g.status!=='Inactive').map(g=>g.kode)),o=ptkOrder173().filter(g=>act.has(g));return o.concat([...act].filter(g=>!o.includes(g)).sort())});
})();

/* F. Data that does not match the master is shown, not passed over (parent session for the user, 12-12-2026):
 *    PTK Rule rows whose Lowest Requester Group is not an active Job Level Group get a warning on the screen; saving such a
 *    value is refused by the server (ref /jl_group). */
(function(){const c=CFG['/ptk_rule'];if(!c)return;const base=c.su||'';
 Object.defineProperty(c,'su',{configurable:true,enumerable:true,set(){},get(){try{
  const act=new Set(refRows('/jl_group').filter(g=>g.aktif!=='Inactive'&&g.status!=='Inactive').map(g=>String(g.kode)));
  const bad=refRows('/ptk_rule').filter(r=>r.lowest_requester_group&&!act.has(String(r.lowest_requester_group)));if(!bad.length||!act.size)return base;
  const vals=[...new Set(bad.map(r=>r.lowest_requester_group))].join(', ');
  return (base?base+' ':'')+'⚠ '+bad.length+' rule(s) have a Lowest Requester Group that is not in the master Job Level Group ('+vals+'): the data does not match the master; choose a group of the master when you edit them.'}catch(e){return base}}});
})();

/* PPh TER: TER Category is a choice of the three TER tables (the values of the rows), not a typed code (UI crawl 13-12-2026). */
(function(){const c=CFG['/pph_ter'],f=c&&(c.F||[]).find(x=>x.k==='kode_ter');if(f&&f.type!=='sel'){f.type='sel';f.arg='TER A,TER B,TER C';f.opts=['TER A','TER B','TER C'];f.map=[]}})();

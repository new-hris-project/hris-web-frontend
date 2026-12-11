/* Choices that come from the masters, not from a fixed list (the user, 11-12-2026: "cek seluruh form harus sesuai dengan tabel master").
 * Report: docs/audit-hardcoded-choices.md.
 * A. Personal Data Center > Family: Marital Status offers the names of the master Status Pernikahan (the server only takes those;
 *    "Married" / "Not Married" were refused). A value that is no longer in the master stays selectable on its own row.
 * B. Job Level Category: PTK Order is the rank A to J; "I" was missing. */
(function(){
 if(typeof secSpec==='function'&&typeof optList==='function'){
  const _secSpec173=secSpec;
  secSpec=function(sid,v){const s=_secSpec173.apply(this,arguments);if(sid!=='family'||typeof s!=='string')return s;
   const names=actNames('/status_pernikahan');if(!names.length)return s;
   return s.replace(/(#kawin:sel=)[^|>]*/,(m,a)=>a+optList(names,(v||{}).kawin))};
 }
 const c=CFG['/jl_group'],f=c&&(c.F||[]).find(x=>x.k==='urutan_ptk'&&x.type==='sel');
 if(f)f.opts='ABCDEFGHIJ'.split('');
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
  if(sid==='family')s=swap(s,'kerja','/family_work_status',v);
  if(sid==='education')s=swap(s,'hasil','/education_result',v);
  if(sid==='language'){s=swap(s,'bahasa','/language',v);['baca','tulis','bicara'].forEach(k=>{s=swap(s,k,'/language_level',v)})}
  if(sid==='skill'){s=swap(s,'grup','/skill_group',v);s=swap(s,'grade','/skill_grade',v)}
  return s};
})();

/* D. THR Setup: the base of the additional item is a salary item of the master (empty = the performance allowance item of the
 *    Payroll Settings), not the words "Tunjangan Prestasi" in code (the user, 11-12-2026: "jgn hardcode ya. Settingan boleh"). */
(function(){const c=CFG['/thr_setup'],f=c&&(c.F||[]).find(x=>x.k==='add_basis'&&x.type==='sel');if(f)f.opts=['Salary item','Basic salary','Basic salary + fixed allowances']})();

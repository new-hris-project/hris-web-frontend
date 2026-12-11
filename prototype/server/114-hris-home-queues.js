/* ===== Home To-do: the queues of the modules on the ESS and portal data (the user, 11-12-2026; QA E18, B50) =====
   The To-do of the server counts only HRIS transactions. These rows come from the same calls as the screens, so the numbers match:
   - Medical Process: claims approved by the superior, waiting for OM (button Approve of Medical Process)
   - Accommodation & Transport: trips to book, with a new offer to make, ready to issue, a supplier follow-up or a reschedule (menu A&T)
   - C&B Approval: C&B proposals waiting for VP HR (button Approve of C&B Approval)
   - Recruitment Process: candidates waiting on me (recruiter, recruitment manager, payroll), the "Waiting on me" tab of the list
   A call the user may not make, or one that fails, gives no row: Home never shows an error for it. */
{const Q={st:'',rows:[]};
 window.xHomeQueue=()=>{if(Q.st===''){Q.st='wait';xHomeQueueLoad().then(rows=>{Q.rows=rows;Q.st='ok';if(S.v==='/dashboard'&&!S.modal)render()})}return Q.rows};
 async function xHomeQueueLoad(){const out=[],add=(m,r,n,txt,tab)=>{if(n>0)out.push({m,r,n,txt:txt.replace('(s)',n===1?'':'s'),tab})},soft=p=>p.catch(()=>{}),jobs=[];
  const MP='/ess_medical_claim',OM='/ess_transport_accommodation',CA='/recruitment_cnb_approval',RP='/recruitment_process';
  if(canMenu(MP)&&xBtn(MP,'Approve'))jobs.push(soft(medApi('GET','medical_claim_list?status=waiting_om&page=1&limit=1').then(j=>add('Medical Process',MP,+((j.summary||{}).waiting_om)||0,'claim(s) waiting for OM'))));
  if(canMenu(OM))jobs.push(soft(btApi('GET','trn_dinas?page=1&limit=1&status=Approved').then(j=>{const q=(j.summary||{}).queues||{};
   const n=['needs_booking','needs_new_offer','ready_to_issue','supplier_follow_up','reschedule_to_process'].reduce((a,k)=>a+(+q[k]||0),0);
   add('Accommodation & Transport',OM,n,[['needs_booking','to book'],['needs_new_offer','new offer'],['ready_to_issue','to issue'],['supplier_follow_up','supplier follow-up'],['reschedule_to_process','reschedule']].filter(([k])=>+q[k]).map(([k,l])=>q[k]+' '+l).join(' · '))})));
  if(typeof recCan==='function'&&recCan('recruitment_cnb_approval.approve'))jobs.push(soft(rpApi('GET','cnb-approvals?status=submitted').then(j=>{if(j.boleh_memutuskan!==false)add('C&B Approval',CA,+((j.jumlah||{}).submitted)||0,'proposal(s) waiting for your approval')})));
  if(canMenu(RP)&&typeof RPROC!=='undefined'&&RPROC.onMe)jobs.push(soft((async()=>{let pg=1,last=1,n=0;
   do{const j=await rpApi('GET','candidates?page='+pg+'&per_page=100&with_waiting=1');
    (j.data||[]).forEach(c=>{if(c.status_rekrutmen!=='in_process')return;if(RPROC.cnbOnly()&&!RPROC.cur(c).some(s=>s==='offering'||s==='onboarding'))return;
     if((c.waiting_on||[]).some(w=>RPROC.onMe(c,w)))n++});last=(j.meta||{}).last_page||1;pg++}while(pg<=last&&pg<=20);
   add('Recruitment Process',RP,n,'candidate(s) waiting on me','mine')})()));
  await Promise.all(jobs);return out}
 /* Home is read again: so are the queues */
 const _load114=xHomeLoad;xHomeLoad=function(){Q.st='';Q.rows=[];return _load114.apply(this,arguments)};
 ACT.goqueue=id=>{const [r,tab]=String(id).split('|');if(tab){const P=xp(r);P.tab=tab}go(r)}}

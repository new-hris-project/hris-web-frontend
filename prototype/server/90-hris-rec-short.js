/* ===== Recruitment: Shortlist, made like the old recruitment app (the user, 09-12-2026) =====
   screen_shortlist.dart: the CVs a recruiter confirmed at Screening wait here for the Recruitment Asst. Manager / Manager, who approves
   1 to batch_max of one PTK and sends them to users (email + MSS), or sends one back. Spec: recruitment-parity/specs/spec-shortlist.md */
{const R='/recruitment_shortlist',enc=encodeURIComponent;RECTODO.delete(R);
 const st=()=>{const P=xp(R);if(!P.tab){P.tab='waiting';P.sel=[];P.q='';P.bmax=3;P.umax=10}return P};
 const canAp=()=>recCan('recruitment_shortlist.approve');
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],p2=n=>String(n).padStart(2,'0');
 const rD=v=>{if(!v)return '-';const d=new Date(String(v).replace(' ','T'));return isNaN(d)?String(v):p2(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()+', '+p2(d.getHours())+':'+p2(d.getMinutes())};
 const ini=n=>(String(n||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase())||'?';
 const AV=[['#DBEAFE','#1D4ED8'],['#FFEDD5','#C2410C'],['#CCFBF1','#0F766E'],['#EDE9FE','#6D28D9'],['#FCE7F3','#BE185D']];
 const av=(c,sz)=>{const [b,f]=AV[(+c.review_id||0)%5];sz=sz||44;return '<span style="flex:none;width:'+sz+'px;height:'+sz+'px;border-radius:50%;display:grid;place-items:center;background:'+b+';color:'+f+';font-weight:700;font-size:'+Math.round(sz*.32)+'px">'+esc(ini(c.nama))+'</span>'};
 const lastJob=c=>[c.posisi_terakhir,c.perusahaan_terakhir].filter(x=>x!=null).join(' · ');
 const exp=c=>{if(c.is_fresh_graduate===true)return 'Fresh graduate';const n=parseFloat(c.tahun_pengalaman);if(isNaN(n))return '';const t=n===Math.round(n)?String(n):n.toFixed(1);return t+(n===1?' yr':' yrs')};
 const prof=c=>[c.pendidikan_terakhir,exp(c),c.domisili].filter(x=>x!=null&&x!=='').join(' · ');
 const role=r=>r==='requester'?'PTK creator':(r||'approver')==='approver'?'PTK approver':'User';
 const slaC=r=>r<0?'#DC2626':r<=7?'#D97706':'#2563EB',slaT=r=>r<0?'#B91C1C':r<=7?'#B45309':'#64748B';
 const pill=(t,fg,bg)=>'<span style="display:inline-block;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600;color:'+fg+';background:'+bg+'">'+esc(t)+'</span>';
 {const s=document.createElement('style');s.textContent=
  '.shl-wrap{display:grid;grid-template-columns:320px 1fr;gap:20px;align-items:start}@media(max-width:980px){.shl-wrap{grid-template-columns:1fr}}'+
  '.shl-kpi{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:12px 20px 12px 16px}.shl-kpi i{width:40px;height:40px;border-radius:10px;background:#DBEAFE;color:#1D4ED8;display:grid;place-items:center;font-style:normal}.shl-kpi b{display:block;font-size:22px;color:#0F172A}.shl-kpi span{font-size:12px;color:#475569}'+
  '.shl-eb{font-size:12px;font-weight:600;letter-spacing:.4px;color:#475569}.shl-tile{display:block;width:100%;text-align:left;font:inherit;cursor:pointer;border-radius:14px;padding:14px 16px;margin-bottom:10px;background:#F8FAFC;border:1px solid #E5E7EB}.shl-tile.on{background:#fff;border:2px solid #2563EB}'+
  '.shl-cnt{min-width:24px;height:24px;border-radius:999px;display:inline-grid;place-items:center;color:#fff;font-size:12px;font-weight:700;padding:0 6px}.shl-bar{height:6px;border-radius:999px;background:#E2E8F0;overflow:hidden;margin-top:4px}.shl-bar>span{display:block;height:100%}'+
  '.shl-card{background:#fff;border:1px solid #E5E7EB;border-radius:18px;padding:22px 24px}.shl-pl{display:inline-block;background:#F1F5F9;border:1px solid #E5E7EB;border-radius:999px;padding:5px 10px;font-size:12px;color:#0F172A;margin:0 6px 6px 0}'+
  '.shl-batch{margin-top:18px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:14px;padding:14px 16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}.shl-seg{display:inline-block;width:26px;height:6px;border-radius:3px;margin-right:4px;transition:background .18s}'+
  '.shl-chip{display:inline-flex;gap:8px;align-items:center;background:#fff;border:1px solid #BFDBFE;border-radius:999px;padding:3px 10px 3px 3px;box-shadow:0 2px 6px rgba(37,99,235,.1);margin:0 8px 6px 0;font-size:13px;font-weight:600}.shl-chip button{all:unset;cursor:pointer;color:#64748B}'+
  '.shl-list{container-type:inline-size;background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;margin-top:16px}.shl-lh{display:flex;justify-content:space-between;background:#F8FAFC;padding:12px 20px}'+
  '.shl-row{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr) auto;gap:20px;padding:16px 20px 16px 16px;border-bottom:1px solid #F1F5F9;border-left:4px solid transparent}.shl-row.on{background:#EFF6FF;border-left-color:#2563EB}.shl-row.dim{opacity:.6}@container (max-width:760px){.shl-row{grid-template-columns:1fr;gap:12px}}'+
  '.shl-notes{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.55;color:#0F172A;white-space:pre-wrap}'+
  '.shl-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.shl-facts>div{background:#F8FAFC;border-radius:10px;padding:10px 12px}.shl-facts span{display:block;font-size:11px;color:#64748B}.shl-facts b{font-size:13px;color:#0F172A}'+
  '.shl-msg{height:100%;background:#F8FAFC;border-radius:12px;display:grid;place-items:center;text-align:center;color:#64748B;font-size:13px}';
  document.head.appendChild(s)}

 /* ---------- loading ---------- */
 let seqW=0,seqS=0;
 const qs=P=>P.q?'?search='+enc(P.q):'';
 const loadW=()=>{const P=st(),me=++seqW;P.lw=true;return rpApi('GET','shortlist'+qs(P)).then(j=>{if(me!==seqW)return;P.groups=j.data||[];P.total=j.total||0;P.bmax=+j.batch_max||3;P.umax=+j.users_max||10;
   if(!P.groups.some(g=>g.kode===P.ptk)){P.ptk=(P.groups[0]||{}).kode||null;P.sel=[]}const g=P.groups.find(x=>x.kode===P.ptk),ids=new Set(((g||{}).candidates||[]).map(c=>c.review_id));P.sel=P.sel.filter(i=>ids.has(i))},
  e=>{if(me===seqW)toast(esc(e.message),'err')}).finally(()=>{if(me===seqW){P.lw=false;P.st='ok';if(S.v===R)render()}})};
 const loadS=()=>{const P=st(),me=++seqS;return rpApi('GET','shortlist/history'+qs(P)).then(j=>{if(me!==seqS)return;P.hist=j.data||[];P.stot=j.total||0;P.swait=j.waiting||0;
   if(!P.hist.some(g=>g.kode===P.sptk))P.sptk=(P.hist[0]||{}).kode||null},e=>{if(me===seqS)toast(esc(e.message),'err')}).finally(()=>{if(me===seqS&&S.v===R)render()})};

 /* ---------- page ---------- */
 const tile=(g,on,act)=>{const s=g.sla,r=s?+s.remaining:0,frac=s&&+s.sla>0?Math.max(0,Math.min(1,+s.days/+s.sla)):0;
  return '<button type="button" class="shl-tile'+(on?' on':'')+'" data-act="'+act+'" data-id="'+esc(g.kode)+'"><div style="display:flex;align-items:center"><span style="font-size:12px;font-weight:600;color:#1D4ED8;flex:1">'+esc(g.kode)+'</span><span class="shl-cnt" style="background:'+(on?'#2563EB':'#64748B')+'">'+(g.candidates||[]).length+'</span></div>'+
   '<div style="font-size:15px;font-weight:600;color:#0F172A;margin-top:6px">'+esc(g.posisi||'-')+'</div><div style="font-size:12px;color:#475569;margin-top:2px">'+esc([g.department,g.lokasi].filter(x=>x!=null).join(' · '))+'</div>'+
   (s?'<div style="font-size:11px;color:'+slaT(r)+';margin-top:10px">SLA '+esc(s.days+' of '+s.sla+' days · '+(r<0?(-r)+' over':r+' left'))+'</div><div class="shl-bar"><span style="width:'+Math.round(frac*100)+'%;background:'+slaC(r)+'"></span></div>':'<div style="font-size:11px;color:#64748B;margin-top:10px">No SLA clock</div>')+'</button>'};
 const ptkCard=(g,batch)=>{const P=st(),seats=g.jumlah_kebutuhan==null?'':g.jumlah_kebutuhan==1?'1 seat':g.jumlah_kebutuhan+' seats';
  return '<div class="shl-card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px 16px"><div><div style="font-size:12px;font-weight:600;color:#1D4ED8">'+esc([g.kode,g.department].filter(x=>x!=null).join(' · '))+'</div>'+
   '<div style="font-size:21px;font-weight:700;color:#0F172A;margin-top:4px">'+esc(g.posisi||'-')+'</div><div style="font-size:13px;color:#475569;margin-top:4px">'+esc([g.lokasi,seats].filter(x=>x!=null&&x!=='').join(' · '))+'</div></div>'+
   '<div style="max-width:460px;text-align:right"><div style="font-size:12px;color:#475569;margin-bottom:6px">PTK creator &amp; approvers (suggested users)</div>'+((g.users||[]).length?g.users.map(u=>'<span class="shl-pl">'+esc(role(u.peran)+' · '+(u.nama||u.nik))+'</span>').join(''):'<span class="shl-pl">No PTK user</span>')+'</div></div>'+
   (batch?batchBar(g):'')+'</div>'};
 const batchBar=g=>{const P=st(),n=P.sel.length,mx=P.bmax,full=n>=mx,ca=canAp(),cs=(g.candidates||[]);
  let seg='';for(let i=0;i<mx;i++)seg+='<span class="shl-seg" style="background:'+(i<n?(full?'#16A34A':'#2563EB'):'#BFDBFE')+'"></span>';
  return '<div class="shl-batch"><div style="display:flex;gap:12px;align-items:center"><span style="width:44px;height:44px;border-radius:12px;display:grid;place-items:center;'+(n?'background:#2563EB;color:#fff':'background:#fff;border:1px solid #BFDBFE;color:#1D4ED8')+'">'+ic('send',20)+'</span>'+
   '<div><b style="font-size:14.5px;color:#0F172A">Batch to send</b><div style="margin-top:6px;display:flex;align-items:center">'+seg+'<span style="margin-left:4px;font-size:12px;font-weight:600;color:'+(full?'#15803D':'#475569')+'">'+n+' / '+mx+(full?' · full':'')+'</span></div></div></div>'+
   '<span style="width:1px;height:40px;background:#BFDBFE;margin:0 4px"></span><div style="flex:1;min-width:200px">'+
   (!n?'<span style="font-size:12.5px;line-height:1.45;color:#64748B">'+(ca?'Tick up to '+mx+' candidates below. Each PTK user gets one email with all their CVs.':'Only the Recruitment Asst. Manager / Manager approves.')+'</span>':
    P.sel.map(id=>{const c=cs.find(x=>x.review_id===id)||{review_id:id};return '<span class="shl-chip">'+av(c,28)+'<span style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(c.nama||'-')+'</span>'+(ca?'<button type="button" title="Remove from batch" aria-label="Remove from batch" data-act="sltog" data-id="'+id+'">✕</button>':'')+'</span>'}).join(''))+'</div>'+
   (ca?B(n?'Approve & send ('+n+')':'Approve & send','slap',{p:1,i:'send',dis:!n}).replace('<button','<button style="background:#16A34A;border-color:#16A34A"'):'')+'</div>'};
 const info=(c,sent)=>'<div style="display:flex;gap:14px;align-items:flex-start">'+av(c)+'<div style="min-width:0"><div style="font-size:15px;font-weight:600;color:#0F172A">'+esc(c.nama||'-')+'</div>'+
  (lastJob(c)?'<div style="font-size:13px;color:#475569">'+esc(lastJob(c))+'</div>':'')+(prof(c)?'<div style="font-size:12px;color:#475569">'+esc(prof(c))+'</div>':'')+
  '<div style="font-size:12px;color:#64748B">Confirmed by '+esc(c.confirmed_by_nama||'-')+(sent?'':' · '+esc(rD(c.confirmed_at)))+'</div></div></div>';
 const row=c=>{const P=st(),ca=canAp(),on=P.sel.includes(c.review_id),ok=ca&&(on||P.sel.length<P.bmax);
  return '<div class="shl-row'+(on?' on':'')+(ca&&!ok?' dim':'')+'"><div style="display:flex;gap:8px;align-items:flex-start">'+(ca?'<input type="checkbox" style="width:20px;height:20px;margin-top:12px;accent-color:#2563EB" aria-label="Add to batch" data-act="sltog" data-id="'+c.review_id+'"'+(on?' checked':'')+(ok?'':' disabled')+'>':'')+info(c)+'</div>'+
   '<div style="display:flex;gap:10px"><span title="Internal screening notes" style="color:#B45309">'+ic('lock',15)+'</span><div class="shl-notes">'+esc(c.catatan_screening||'-')+'</div></div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start">'+B('Review','slrev',{sm:1,i:'eye',id:'w|'+c.review_id})+(c.has_profile_form?B('Profile Form','slpf',{sm:1,i:'clip',id:c.review_id}):'')+
   (ca?B('Send back','slback',{sm:1,i:'undo',id:c.review_id}).replace('<button','<button style="color:#B91C1C"'):'')+'</div></div>'};
 const sentRow=c=>{const S_={approved:['Approved','#15803D','#DCFCE7'],rejected:['Rejected','#B91C1C','#FEE2E2'],cancelled:['Cancelled','#475569','#F1F5F9']}[c.status]||['Waiting for a user','#B45309','#FFFBEB'];
  return '<div class="shl-row" style="padding:16px 20px">'+info(c,1)+'<div><div style="font-size:12.5px;font-weight:600;color:#475569">Sent '+esc(rD(c.sent_at))+(c.sent_by_nama!=null?' by '+esc(c.sent_by_nama):'')+'</div>'+
   (c.users||[]).map(u=>'<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span style="color:'+(u.keputusan==='approved'?'#16A34A':u.keputusan==='rejected'?'#DC2626':'#94A3B8')+'">'+(u.keputusan==='approved'?'✔':u.keputusan==='rejected'?'✖':ic('clock',14))+'</span>'+
    '<span style="font-size:13px;color:#0F172A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(u.nama||u.nik)+'</span><span style="font-size:12px;color:#64748B">'+esc(role(u.peran)+(u.diputuskan_at?' · '+rD(u.diputuskan_at):''))+'</span></div>').join('')+
   (c.status==='rejected'&&c.alasan!=null?'<div style="font-size:12.5px;color:#B91C1C;margin-top:6px">Reason: '+esc(c.alasan)+'</div>':'')+(c.catatan_manager!=null?'<div style="font-size:12px;color:#64748B;margin-top:4px">Note: '+esc(c.catatan_manager)+'</div>':'')+'</div>'+
   '<div style="text-align:right">'+pill(S_[0],S_[1],S_[2])+(c.diputuskan_by_nama!=null&&c.status!=='pending'?'<div style="font-size:12px;color:#64748B;margin-top:4px">by '+esc(c.diputuskan_by_nama)+'</div>':'')+
   '<div style="margin-top:10px;display:flex;gap:6px;justify-content:flex-end">'+B('Review','slrev',{sm:1,i:'eye',id:'s|'+c.review_id})+(c.has_profile_form?B('Profile Form','slpf',{sm:1,i:'clip',id:c.review_id}):'')+'</div></div></div>'};
 const empty=t=>'<div style="background:#fff;border:1px solid #E5E7EB;border-radius:16px;padding:48px 24px;text-align:center;color:#64748B;font-size:12px"><div style="color:#94A3B8;margin-bottom:8px">'+ic('info',36)+'</div>'+esc(t)+'</div>';
 RPX[R]=r=>{const P=st();if(!P.st){P.st='load';loadW();loadS()}
  const W=P.tab==='waiting',list=W?P.groups||[]:P.hist||[],cur=list.find(g=>g.kode===(W?P.ptk:P.sptk));
  const head='<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-bottom:16px"><div style="flex:1;min-width:280px"><h1 style="font-size:22px;font-weight:700;color:#1E293B;margin:0">Shortlist</h1><p style="font-size:12.5px;color:#64748B;margin:4px 0 0">Review the candidates recruiters confirmed at screening. Approve up to '+P.bmax+' of one PTK at a time, and their CVs go to the users you pick in one email.</p></div>'+
   '<div class="shl-kpi"><i>'+ic('users',20)+'</i><div><b>'+(P.total||0)+'</b><span>waiting approval</span></div></div><div class="shl-kpi"><i>'+ic('clock',20)+'</i><div><b>'+(P.swait||0)+'</b><span>waiting for a user</span></div></div></div>';
  if(P.st==='load'&&P.lw&&!(P.groups||[]).length)return head+'<div class="card empty" role="status">Loading from the server…</div>';
  const tabs=recTabs(P.tab,[['waiting','Waiting approval',P.total||0],['sent','Sent to users',P.stot||0]],'sltab');
  const left='<div><div style="display:flex;padding:0 4px"><span class="shl-eb" style="flex:1">PTK QUEUE</span><span style="font-size:12px;color:#64748B">'+(W?'oldest first':'active PTKs · latest sent first')+'</span></div>'+
   '<form data-sub="slq" style="display:flex;gap:6px;margin:10px 0"><input name="q" type="search" placeholder="Search PTK or candidate" value="'+esc(P.q||'')+'" aria-label="Search PTK or candidate" style="flex:1;height:40px;border-radius:10px">'+(P.q?B('×','slqx',{sm:1}):'')+'</form>'+
   (list.length?list.map(g=>tile(g,g.kode===(W?P.ptk:P.sptk),W?'slptk':'slsptk')).join(''):'<p style="text-align:center;color:#64748B;font-size:13px;padding:24px 0">'+(W?'No PTK is waiting.':'No CV sent for an active PTK.')+'</p>')+'</div>';
  let right;
  if(W)right=!cur?empty('Nothing waiting. Candidates appear here once a recruiter confirms them at screening.'):ptkCard(cur,true)+'<div class="shl-list"><div class="shl-lh"><span class="shl-eb">CANDIDATES · '+(cur.candidates||[]).length+'</span><span class="shl-eb">Screening notes are internal</span></div>'+(cur.candidates||[]).map(row).join('')+'</div>';
  else{const pend=cur?(cur.candidates||[]).filter(c=>c.status==='pending').length:0;
   right=!cur?empty('No CV has been sent to users for an active PTK yet.'):ptkCard(cur,false)+'<div class="shl-list"><div class="shl-lh"><span class="shl-eb">SENT TO USERS · '+(cur.candidates||[]).length+'</span><span class="shl-eb">'+(pend?pend+' waiting for a user':'All decided')+'</span></div>'+(cur.candidates||[]).map(sentRow).join('')+'</div>'}
  return head+tabs+'<div class="shl-wrap">'+left+'<div>'+right+'</div></div>'};
 ACT.sltab=t=>{const P=st();if(P.tab===t)return;P.tab=t;render();(t==='sent'?loadS:loadW)()};
 SUB.slq=()=>{const P=st(),i=document.querySelector('form[data-sub="slq"] [name=q]');P.q=String(i?i.value:'').trim();loadW();loadS()};
 ACT.slqx=()=>{const P=st();P.q='';loadW();loadS()};
 ACT.slptk=k=>{const P=st();if(P.ptk===k)return;P.ptk=k;P.sel=[];render()};
 ACT.slsptk=k=>{st().sptk=k;render()};
 const curG=()=>{const P=st();return (P.groups||[]).find(g=>g.kode===P.ptk)};
 const cand=(id,sent)=>{const P=st(),L=sent?P.hist||[]:P.groups||[];for(const g of L){const c=(g.candidates||[]).find(x=>String(x.review_id)===String(id));if(c)return c}return null};
 ACT.sltog=id=>{const P=st();id=+id;if(P.sel.includes(id))P.sel=P.sel.filter(x=>x!==id);else if(P.sel.length<P.bmax)P.sel.push(id);render()};

 /* ---------- Approve & send (5.1) ---------- */
 let AP=null;
 ACT.slap=()=>{const P=st(),g=curG();if(!g||!P.sel.length)return;AP={g,ids:P.sel.slice(),users:(g.users||[]).map(u=>({nik:String(u.nik),nama:u.nama,peran:u.peran})),err:''};S.modal={k:'slap'};render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='slap'||!AP)return _m();const d=AP,P=st(),n=d.ids.length,cv=n===1?'1 CV':n+' CVs';
   const cs=d.ids.map(id=>(d.g.candidates||[]).find(c=>c.review_id===id)||{review_id:id});
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(600px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:20px;font-weight:700;margin:0">Send '+n+(n===1?' CV':' CVs')+' to users</h2><p style="font-size:13px;color:#475569;margin:4px 0 14px">'+esc(d.g.kode+' · '+(d.g.posisi||'-'))+'</p>'+
    cs.map(c=>'<div style="display:flex;gap:10px;align-items:center;border:1px solid #E5E7EB;border-radius:10px;padding:10px 12px;margin-bottom:8px">'+av(c,30)+'<span style="flex:1;font-size:14px">'+esc(c.nama||'-')+'</span><span style="font-size:12px;color:'+(c.has_cv?'#64748B':'#B91C1C')+'">'+(c.has_cv?'CV attached':'No CV on file')+'</span></div>').join('')+
    '<div style="background:#EFF6FF;border:1px solid '+(d.err?'#DC2626':'#BFDBFE')+';border-radius:12px;padding:12px 12px 10px 14px;margin-top:6px"><div style="display:flex;align-items:center"><b style="font-size:12.5px;color:#1E3A8A;flex:1">Send to</b>'+B('Add user','slapadd',{sm:1,i:'plus',dis:d.busy||d.users.length>=P.umax})+'</div>'+
    (d.users.length?d.users.map(u=>'<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="color:#1D4ED8">'+ic('users',14)+'</span><span style="flex:1;font-size:13px;color:#0F172A">'+esc(u.nama||u.nik)+'</span><span style="font-size:12px;color:#64748B">'+esc(role(u.peran))+'</span><button type="button" class="btn sm" title="Remove" aria-label="Remove" data-act="slaprm" data-id="'+esc(u.nik)+'"'+(d.busy?' disabled':'')+'>✕</button></div>').join(''):
     '<p style="font-size:13px;margin:6px 0;color:'+(d.err?'#B91C1C':'#64748B')+'">'+esc(d.err||'No user yet. Add who should review the CV.')+'</p>')+
    '<p style="font-size:12px;line-height:1.4;color:#475569;margin:8px 0 0">Each user gets one email with the '+cv+' attached and an MSS notification. The first of them to approve or reject decides. They are also suggested as the users of the interview.</p></div></div>'+
    '<div class="mf">'+B('Cancel','slapx',{dis:d.busy})+B(d.busy?'Sending…':'Approve & send','slapgo',{p:1,i:'send',dis:d.busy}).replace('<button','<button style="background:#16A34A;border-color:#16A34A"')+'</div></div></div>'}}
 ACT.slapx=()=>{if(AP&&AP.busy)return;AP=null;S.modal=null;render()};
 ACT.slaprm=n=>{if(AP&&!AP.busy){AP.users=AP.users.filter(u=>u.nik!==n);render()}};
 ACT.slapadd=()=>{const d=AP;if(!d)return;const have=new Set(d.users.map(u=>u.nik));
  recPick({t:'Send the CV to',search:async q=>(await recLook.employees(q.trim())).filter(r=>!have.has(r[0])),done:(nik,l)=>{if(AP!==d)return;d.users.push({nik,nama:String(l).replace(/\s*\([^)]*\)\s*$/,''),peran:'user'});d.err='';render()}})};
 ACT.slapgo=()=>{const d=AP;if(!d||d.busy)return;if(!d.users.length){d.err='Pick at least one user to send the CV to';render();return}
  d.busy=true;render();(async()=>{try{const j=await rpApi('POST','shortlist/approve',{review_ids:d.ids,users:d.users.map(u=>u.nik)});if(AP!==d)return;AP=null;S.modal=null;st().sel=[];st().sptk=d.g.kode;toast('<b>Success</b> '+esc(j.message||''));await Promise.all([loadW(),loadS()])}
   catch(e){if(AP===d){d.busy=false;toast(esc(e.message),'err');render()}}})()};

 /* ---------- Send back (5.2) ---------- */
 ACT.slback=id=>{const c=cand(id);if(!c)return;RV=null;
  recForm({t:'Send back '+(c.nama||'-')+'?',sub:'The candidate returns to the recruiter at Screening. The recruiter can revise the notes and confirm again, or fail the candidate.',ok:'Send back',w:600,
   F:[{k:'alasan',l:'Reason',t:'area',rows:4,max:1000,req:1,w:1,ph:'What should the recruiter check or change?',chk:v=>String(v.alasan||'').trim().length<5?'Write the reason (at least 5 characters)':''}],
   go:b=>rpApi('POST','shortlist/'+c.review_id+'/send-back',{alasan:String(b.alasan).trim()}),after:()=>{const P=st();P.sel=P.sel.filter(x=>x!==c.review_id);loadW()}})};

 /* ---------- Profile Form (5.4) ---------- */
 ACT.slpf=id=>{const c=cand(id)||cand(id,1);if(!c)return;window.recProfileForm(c.nama,()=>rpApi('GET','shortlist/'+c.review_id+'/profile-form').then(j=>j.data,e=>{toast(esc(e.message),'err');return null}))};

 /* ---------- Review panel (5.3) ---------- */
 let RV=null;
 ACT.slrev=v=>{const [w,id]=v.split('|'),c=cand(id,w==='s');if(!c)return;RV={c,ro:w==='s',cv:c.has_cv?'load':'none'};S.modal={k:'slrev'};render();const me=RV;
  if(c.has_cv)fetch('/hris-api/recruitment-portal/shortlist/'+c.review_id+'/cv',{credentials:'same-origin',cache:'no-store',redirect:'error'}).then(async r=>{const b=await r.blob();if(!r.ok||!b.size||!/pdf/i.test(b.type))throw 0;return b})
   .then(b=>{if(RV!==me)return;me.url=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));me.cv='ok';render()},()=>{if(RV===me){me.cv='err';render()}})};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='slrev'||!RV)return _m();const d=RV,c=d.c,P=st(),on=P.sel.includes(c.review_id),full=P.sel.length>=P.bmax;
   const msg=(t,spin)=>'<div class="shl-msg"><div>'+(spin?'<div class="spin" style="margin:0 auto 8px"></div>':'<div style="margin-bottom:8px">'+ic('clip',36)+'</div>')+esc(t)+'</div></div>';
   const cv=d.cv==='none'?msg('This candidate has no CV on file.'):d.cv==='load'?msg('Loading CV…',1):d.cv==='err'?msg('The CV could not be loaded.'):
    '<div style="display:flex;flex-direction:column;height:100%"><div style="display:flex;align-items:center;margin-bottom:6px"><b style="font-size:13px;flex:1">CV</b>'+B('Open in new tab','slcvopen',{sm:1,i:'out'})+'</div><div style="flex:1;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden"><iframe title="CV" src="'+esc(d.url)+'" style="width:100%;height:100%;border:0"></iframe></div></div>';
   const foot=d.ro?'':canAp()?'<div style="display:flex;justify-content:flex-end;gap:10px;padding:14px 24px;border-top:1px solid #E2E8F0">'+B('Send back','slback',{i:'undo',id:c.review_id}).replace('<button','<button style="color:#B91C1C"')+
    (on?B('Remove from batch','slrevtog',{i:'x'}):full?B('Batch is full ('+P.bmax+')','slrevtog',{dis:1}):B('Add to batch','slrevtog',{p:1,i:'plus'}))+'</div>':
    '<div style="padding:14px 24px;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B">Only the Recruitment Asst. Manager / Manager approves or sends back.</div>';
   return '<div class="ov r" style="background:rgba(15,23,42,.45)"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(760px,100%);display:flex;flex-direction:column;padding:0">'+
    '<div style="display:flex;gap:14px;align-items:center;padding:20px 18px 16px 24px;border-bottom:1px solid #E2E8F0">'+av(c,52)+'<div style="flex:1;min-width:0"><h2 id="mdt" style="font-size:19px;font-weight:700;margin:0;color:#0F172A">'+esc(c.nama||'-')+'</h2>'+(lastJob(c)?'<div style="font-size:13px;color:#475569">'+esc(lastJob(c))+'</div>':'')+'</div>'+
    '<button type="button" class="btn sm" title="Close" aria-label="Close" data-act="slrevx">✕</button></div>'+
    '<div style="flex:1;overflow:auto;padding:24px"><div class="shl-facts"><div><span>Education</span><b>'+esc(c.pendidikan_terakhir||'-')+'</b></div><div><span>Experience</span><b>'+esc(exp(c)||'-')+'</b></div><div><span>Domicile</span><b>'+esc(c.domisili||'-')+'</b></div></div>'+
    '<div style="margin-top:18px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:14px 16px"><div style="font-size:12px;font-weight:600;color:#92400E">Screening notes · by '+esc((c.confirmed_by_nama||'-')+', '+rD(c.confirmed_at))+'</div>'+
    '<div style="font-size:14px;line-height:1.7;color:#0F172A;white-space:pre-wrap;user-select:text;margin:8px 0">'+esc(c.catatan_screening||'-')+'</div><div style="font-size:12px;color:#92400E">Internal. Not shown to PTK users and not sent by email.</div></div>'+
    '<div style="height:560px;margin-top:18px">'+cv+'</div></div>'+foot+'</aside></div>'}}
 const closeRv=()=>{if(RV&&RV.url)URL.revokeObjectURL(RV.url);RV=null};
 ACT.slrevx=()=>{closeRv();S.modal=null;render()};
 ACT.slrevtog=()=>{if(!RV)return;const id=RV.c.review_id;ACT.sltog(id)};
 ACT.slcvopen=()=>{if(RV&&RV.url)window.open(RV.url,'_blank')};
 {const _b=ACT.slback;ACT.slback=id=>{if(RV){closeRv();S.modal=null}_b(id)}}
}

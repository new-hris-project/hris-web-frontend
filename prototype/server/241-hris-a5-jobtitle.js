/* ===== HRIS AI 5 (19-12-2026): Job Title Design and Job Level Design =====
 * A5-04 Job Titles per Organization: Remove deletes a link that was never used; a used link is made Inactive (Inactive /
 *       Re-Activate buttons). Inactive links are no choice of the PCN or New Employee (the server takes only Active ones).
 * A5-05 the Add button with nothing chosen opens the list of job titles instead of an error.
 * A5-15 / A5-16 Job Title form without Job Level, Point, MPP, Description, Employee ID and Name; lists show Level Start and End.
 * A5-18 Non-Activate / Re-Activate: the Inactive tab lists the inactive records (it was always empty).
 * A5-20 Non-Activate of a Job Level or a Job Title is saved on the server, only when no active employee has it (the user:
 *       no automatic move; HR moves them by PCN first). A5-19 one Order per job level instead of the points. The server
 *       refuses Inactive while an active employee still has it (MasterInactive). */
{const A5R=['/posisi','/tingkat_jabatan'],A5F={'/posisi':['kode_posisi','after','Job Title'],'/tingkat_jabatan':['kode_tingkat_jabatan','after_level','Job Level']};
 const a5Err=e=>{const k=Object.keys((e&&e.errors)||{})[0];return k?[].concat(e.errors[k])[0]:(e&&e.message)||'Error'};
 const a5Step=(x,a)=>sapi('POST','transactions/'+x.id+'/'+a,{version:x.version});

 /* ---------- A5-15 / A5-16: Job Title form and lists ---------- */
 (function(){const c=CFG['/posisi'];if(!c)return;const OUT=['kode_tingkat_jabatan','nama_tingkat_jabatan','point','mpp','initiator','keterangan'];
  c.F=(c.F||[]).filter(f=>!OUT.includes(f.k));if(c.C)c.C=c.C.filter(x=>!OUT.includes(x.k));if(c.dk)c.dk=c.dk.filter(k=>!OUT.includes(k));c._D=null})();
 BWV.jtnoemp=route=>{const q=qf(route,'tn'),M=empCnt(),R=refRows('/posisi').filter(p=>p.aktif!=='Inactive'&&!M['p'+p.kode]&&(!q||(p.kode+' '+p.nama).toLowerCase().includes(q)));
  return card('Job Title Without Employee','Active job titles with no employee · '+R.length,tbl(['Code','Job Title','Job Level Start','Job Level End','Organization'],lim(R).map(p=>'<tr><td class="mut">'+esc(p.kode)+'</td><td><button class="lnk" data-act="bwsedit" data-r="/posisi" data-id="'+p.id+'">'+esc(p.nama)+'</button></td><td>'+esc(lvlName37(p.level_start))+'</td><td>'+esc(lvlName37(p.level_end))+'</td><td>'+esc(nmOf('/department',p.kode_department)||'—')+'</td></tr>')),bq(route,'tn','Search job title...'))};

 /* ---------- A5-04 / A5-05: Job Titles per Organization ---------- */
 const _orgjt=BWV.orgjt;
 BWV.orgjt=route=>{if(typeof SRV==='undefined'||!SRV.ready)return _orgjt(route);
  const P=pst(route),q=qf(route,'oj'),D=refRows('/department').filter(d=>d.aktif!=='Inactive'),T=DB['/trn_posisi']||[];const sel=P.oj&&refFind('/department',P.oj)?P.oj:(D[0]||{}).kode;P.oj=sel;
  const on=x=>x.aktif!=='Inactive',cnt=d=>new Set(T.filter(x=>on(x)&&x.kode_department===d.kode).map(x=>x.kode_posisi)).size;
  const mineAll=[...new Set(T.filter(x=>x.kode_department===sel).map(x=>x.kode_posisi))],act=k=>T.some(x=>x.kode_department===sel&&x.kode_posisi===k&&on(x));
  const mine=mineAll.filter(act),cand=refRows('/posisi').filter(p=>p.aktif!=='Inactive'&&!mine.includes(p.kode));
  const left='<div class="oj-l">'+bq(route,'oj','Search organization…')+'<div class="oj-list">'+lim(D.filter(d=>!q||(d.kode+' '+d.nama).toLowerCase().includes(q))).map(d=>'<button class="oj-i'+(d.kode===sel?' on':'')+'" data-act="ojsel37" data-r="'+route+'" data-id="'+esc(d.kode)+'"><span>'+esc(d.nama)+'</span><span class="mut small">'+cnt(d)+'</span></button>').join('')+'</div></div>';
  const row=k=>{const a=act(k),also=new Set(T.filter(x=>on(x)&&x.kode_posisi===k&&x.kode_department!==sel).map(x=>x.kode_department)).size;
   return '<tr><td><b style="font-weight:600">'+esc(nmOf('/posisi',k)||k)+'</b></td><td class="mut">'+esc(k)+'</td><td>'+chipFor(a?'Active':'Inactive')+'</td><td class="mut small">'+(also?also+' other organization(s)':'—')+'</td><td class="r num">'+(activeEmps().filter(e=>e.kode_posisi===k&&e.kode_department===sel).length)+'</td>'+
    '<td style="white-space:nowrap">'+(a?B('Inactive','ojoff241',{sm:1,r:route,id:k}):B('Re-Activate','ojon241',{sm:1,p:1,r:route,id:k}))+' <button class="icb del" data-act="ojdel37" data-r="'+route+'" data-id="'+esc(k)+'" aria-label="Delete '+esc(k)+'" title="Delete (only a link that was never used)">'+ic('trash',15)+'</button></td></tr>'};
  const right='<div class="oj-r"><div class="tbar" style="padding:0 0 10px"><b>'+esc(nmOf('/department',sel)||'')+'</b><span class="mut small">'+mine.length+' active job title(s)'+(mineAll.length>mine.length?' · '+(mineAll.length-mine.length)+' inactive':'')+'</span></div>'+
   '<div class="row" style="gap:8px;margin-bottom:10px">'+pickAdd37('ojadd','Job title to add',cand.map(p=>[p.kode,p.nama+' ('+p.kode+')']))+B('Add','ojadd37',{sm:1,p:1,i:'plus',r:route})+'</div>'+
   '<p class="mut small" style="margin:0 0 8px">'+cand.length.toLocaleString('id-ID')+' job title(s) can be added: type a name or code, or click the box to see the list.</p>'+
   tbl(['Job Title','Code','Status','Also in',['Employees',1],''],mineAll.sort((a,b)=>act(b)-act(a)).map(row),'No job title in this organization yet.')+'</div>';
  return card('Job Titles per Organization','choose an organization, then add, make inactive or delete its job titles','<div class="oj">'+left+right+'</div>')};
 const ojRows=(P,k)=>(DB['/trn_posisi']||[]).filter(x=>x.kode_department===P.oj&&x.kode_posisi===k);
 const ojSave=(msg,work)=>srvWork('Saving on the server…',async()=>{const bad=[];await work(bad);await srvLoad('/trn_posisi');return ()=>{render();if(bad.length)srvInfo('Not saved',bad);else toast(msg)}}).then(f=>f&&f());
 const ojStat=(P,k,st,msg)=>ojSave(msg,async bad=>{for(const x of ojRows(P,k).filter(x=>(x.aktif==='Inactive')!==(st==='Inactive'))){try{await srvSend('/trn_posisi',Object.assign({},x,{aktif:st,status:st}),x)}catch(e){bad.push(a5Err(e))}}});
 const _ojadd=ACT.ojadd37;
 ACT.ojadd37=function(id,b){const P=pst(b.dataset.r),k=($('#f_ojadd')||{}).value;
  if(!k){const q=$('#f_ojadd_q');if(q){q.focus();const box=q.closest('.rp');if(box){box._i=0;rpRender(box)}}toast('Choose a job title in the list, then Add.');return}
  if(typeof SRV==='undefined'||!SRV.ready)return _ojadd.apply(this,arguments);
  const old=ojRows(P,k);if(old.length)return ojStat(P,k,'Active',(nmOf('/posisi',k)||k)+' is active again in the organization.');
  ojSave((nmOf('/posisi',k)||k)+' added.',async bad=>{try{await sapi('POST','masters',{collection:'/trn_posisi',status:'Active',data:{kode_department:P.oj,kode_lokasi:'',kode_posisi:k}})}catch(e){bad.push(a5Err(e))}})};
 const _ojdel=ACT.ojdel37;
 ACT.ojdel37=function(id,b){if(typeof SRV==='undefined'||!SRV.ready)return _ojdel.apply(this,arguments);const P=pst(b.dataset.r),R=ojRows(P,id);if(!R.length)return;
  ojSave('Job title removed from the organization.',async bad=>{for(const x of R){try{await sapi('POST','masters/'+x.id+'/delete',{version:x.__v})}catch(e){bad.push(e&&e.status===409?(nmOf('/posisi',id)||id)+': '+a5Err(e)+' Use the Inactive button.':a5Err(e))}}})};
 ACT.ojoff241=(id,b)=>ojStat(pst(b.dataset.r),id,'Inactive',(nmOf('/posisi',id)||id)+' is inactive in the organization.');
 ACT.ojon241=(id,b)=>ojStat(pst(b.dataset.r),id,'Active',(nmOf('/posisi',id)||id)+' is active again in the organization.');

 /* ---------- A5-18 / A5-20: Non-Activate / Re-Activate of Job Level and Job Title ---------- */
 const _actPage=actPage;
 actPage=function(route,src,cntKey,label){if(!A5R.includes(src))return _actPage.apply(this,arguments);
  const P=pst(route),q=qf(route,src),M=empCnt(),on=(P.acttab||'Active')==='Active';
  const R=(DB[src]||[]).filter(x=>x&&x.kode&&(on?x.aktif!=='Inactive':x.aktif==='Inactive')&&(!q||(x.kode+' '+x.nama).toLowerCase().includes(q)));
  const seg='<div class="seg sm"><button class="'+(on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Active">Active</button><button class="'+(!on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Inactive">Inactive</button></div>';
  const hist=(DB.statusHist||[]).filter(h=>h.r===src).slice(0,10);
  return card(on?'Non-Activate '+label:'Re-Activate '+label,on?'A '+label.toLowerCase()+' can be deactivated only when no active employee has it: move them by PCN first. '+R.length+' active.':R.length+' inactive '+label.toLowerCase()+'(s). Choose one to activate again.',
   '<div class="tbar" style="border-top:1px solid var(--line)">'+seg+bq(route,src,'Search '+label.toLowerCase()+'...')+'</div>'+tbl(['Code',label,['Active employees',1],''],lim(R).map(x=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc(x.nama)+'</td><td class="r num">'+(M[cntKey+x.kode]||0)+'</td><td style="width:1%;white-space:nowrap">'+(on?B('Non-Activate','deact',{sm:1,d:1,r:src,id:x.kode}):B('Re-Activate','react',{sm:1,p:1,r:src,id:x.kode}))+'</td></tr>'),'Nothing to show.'))+
   card('Status history','Changes made on this computer; every change is also in the Audit Trail',tbl(['Date','Code','Name','Change','By','Note'],hist.map(h=>'<tr><td class="num">'+esc(h.at)+'</td><td class="mut">'+esc(h.kode)+'</td><td>'+esc(h.nama)+'</td><td>'+chipFor(h.to)+'</td><td>'+esc(h.by)+'</td><td class="small">'+esc(h.note||'')+'</td></tr>'),'No status change yet.'))};
 /* A5-20 (the user, 19-12-2026): no automatic move. Non-Activate only when no active employee has it; else move them by PCN first */
 const _deact=ACT.deact,_react=ACT.react,_deactok=ACT.deactok,a5Status=async(r,x,st)=>{await srvSend(r,Object.assign({},x,{aktif:st,status:st}),x)};
 const a5Act=(r,id)=>EMP().filter(e=>e&&e[A5F[r][0]]===id&&e.status==='Active').length;
 ACT.deact=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _deact.apply(this,arguments);
  const x=refFind(r,id)||(DB[r]||[]).find(y=>y.kode===id);if(!x)return;const n=a5Act(r,id),l=A5F[r][2].toLowerCase();
  if(n){srvInfo('Cannot Non-Activate '+x.nama,[n+' active employee(s) still have this '+l+'. Move them by PCN first, then deactivate it.']);return}
  openModal({k:'confirm',t:'Non-Activate '+esc(x.nama)+'?',b:'No active employee has this '+l+'. It becomes Inactive and is no choice any more.',ok:'Non-Activate',act:'deactok',d:1,i:'key',id,r})};
 ACT.deactok=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _deactok.apply(this,arguments);
  const x=refFind(r,id)||(DB[r]||[]).find(y=>y.kode===id);if(!x)return;S.modal=null;
  srvWork('Saving on the server…',async()=>{let err='';try{await a5Status(r,x,'Inactive')}catch(e){err=a5Err(e)}await srvLoad(r);if(!err)stHist(r,x,'Inactive','');
   return ()=>{render();if(err)srvInfo('Not saved',[err]);else toast(x.nama+' is Inactive.')}}).then(g=>g&&g())};
 ACT.react=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _react.apply(this,arguments);
  const x=(DB[r]||[]).find(y=>y.kode===id);if(!x)return;
  srvWork('Saving on the server…',async()=>{let err='';try{await a5Status(r,x,'Active')}catch(e){err=a5Err(e)}await srvLoad(r);if(!err)stHist(r,x,'Active','');
   return ()=>{render();if(err)srvInfo('Not saved',[err]);else toast(x.nama+' is active again.')}}).then(g=>g&&g())};

 /* ---------- A5-19 (the user, 19-12-2026): one Order per job level replaces Lower / Upper / Mid point ---------- */
 (function(){const c=CFG['/tingkat_jabatan'];if(!c)return;const OUT=['lower_point','upper_point','mid_point'];
  c.F=(c.F||[]).filter(f=>!OUT.includes(f.k));if(!c.F.some(f=>f.k==='urutan'))c.F=c.F.concat(pform('Order (1 = lowest level)#urutan:num'));
  if(c.C){c.C=c.C.filter(x=>!OUT.includes(x.k));if(!c.C.some(x=>x.k==='urutan'))c.C.push({l:'Order',k:'urutan'})}if(c.dk)c.dk=c.dk.filter(k=>!OUT.includes(k));c._D=null})();
 const _val241=validate;validate=function(route,vals){const E=_val241.apply(this,arguments)||{};
  if(route==='/tingkat_jabatan'&&vals&&vals.urutan!==''&&vals.urutan!=null){const v=+vals.urutan;if(!Number.isInteger(v)||v<1)E.urutan='The Order is a whole number from 1 (1 = lowest level).'}return E};
 /* the PTK order and the groups of a job title as JobLevelRange: by the Order; the old points only while no level has an Order */
 {const num=v=>v!==''&&v!=null&&!isNaN(+v);
  const lv=()=>{const o={},R=refRows('/tingkat_jabatan').filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive'&&x.kode_jl_group),ord=R.some(x=>num(x.urutan)),pts=!ord&&R.some(x=>num(x.lower_point));
   R.slice().sort((a,b)=>String(a.kode).localeCompare(String(b.kode),undefined,{numeric:true,sensitivity:'base'})).forEach((x,i)=>{const lo=ord?(num(x.urutan)?+x.urutan:null):pts?(num(x.lower_point)?+x.lower_point:null):i;o[x.kode]={g:x.kode_jl_group,lo,hi:lo!==null&&pts&&num(x.upper_point)?+x.upper_point:lo}});return o};
  window.ptkOrder173=()=>{const m={},loose=new Set();Object.values(lv()).forEach(l=>{if(l.lo===null)loose.add(l.g);else m[l.g]=Math.min(m[l.g]??Infinity,l.lo)});
   return Object.keys(m).sort((a,b)=>m[a]-m[b]).concat([...loose].filter(g=>!(g in m)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})))};
  window.titleGroups173=(s,e)=>{const L=lv(),a=L[s],b=L[e||s],ord=ptkOrder173();let g=[a,b].filter(Boolean).map(l=>l.g);
   if(a&&b&&a.lo!==null&&b.lo!==null){const lo=Math.min(a.lo,b.lo),hi=Math.max(a.hi,b.hi);g=g.concat(Object.values(L).filter(l=>l.lo!==null&&l.lo>=lo&&l.lo<=hi).map(l=>l.g))}
   return [...new Set(g)].sort((x,y)=>ord.indexOf(x)-ord.indexOf(y))};
  if(CFG['/jl_group'])CFG['/jl_group'].su='Groups job levels for reporting. One job level can be in one group only. The PTK order follows the job levels: a group ranks by the lowest Order of its job levels, and a job title takes the groups between its level start and level end.'}
}

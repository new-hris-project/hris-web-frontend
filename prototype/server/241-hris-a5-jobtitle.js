/* ===== HRIS AI 5 (19-12-2026): Job Title Design and Job Level Design =====
 * A5-04 Job Titles per Organization: Remove deletes a link that was never used; a used link is made Inactive (Inactive /
 *       Re-Activate buttons). Inactive links are no choice of the PCN or New Employee (the server takes only Active ones).
 * A5-05 the Add button with nothing chosen opens the list of job titles instead of an error.
 * A5-15 / A5-16 Job Title form without Job Level, Point, MPP, Description, Employee ID and Name; lists show Level Start and End.
 * A5-18 Non-Activate / Re-Activate: the Inactive tab lists the inactive records (it was always empty).
 * A5-20 Non-Activate of a Job Level or a Job Title is saved on the server: the active employees are moved first with one
 *       posted PCN each (PCN type and effective date chosen in the dialog), then the record becomes Inactive. The server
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
  return card(on?'Non-Activate '+label:'Re-Activate '+label,on?'Active employees of a '+label.toLowerCase()+' are moved first with a posted PCN each; then it becomes Inactive. '+R.length+' active.':R.length+' inactive '+label.toLowerCase()+'(s). Choose one to activate again.',
   '<div class="tbar" style="border-top:1px solid var(--line)">'+seg+bq(route,src,'Search '+label.toLowerCase()+'...')+'</div>'+tbl(['Code',label,['Active employees',1],''],lim(R).map(x=>'<tr><td class="mut">'+esc(x.kode)+'</td><td>'+esc(x.nama)+'</td><td class="r num">'+(M[cntKey+x.kode]||0)+'</td><td style="width:1%;white-space:nowrap">'+(on?B('Non-Activate','deact',{sm:1,d:1,r:src,id:x.kode}):B('Re-Activate','react',{sm:1,p:1,r:src,id:x.kode}))+'</td></tr>'),'Nothing to show.'))+
   card('Status history','Changes made on this computer; every change is also in the Audit Trail',tbl(['Date','Code','Name','Change','By','Note'],hist.map(h=>'<tr><td class="num">'+esc(h.at)+'</td><td class="mut">'+esc(h.kode)+'</td><td>'+esc(h.nama)+'</td><td>'+chipFor(h.to)+'</td><td>'+esc(h.by)+'</td><td class="small">'+esc(h.note||'')+'</td></tr>'),'No status change yet.'))};
 /* the PCN types that may change the field: active, not a system type, the company stays */
 const a5Types=r=>refRows('/pcn_type').filter(t=>t.aktif!=='Inactive'&&t.r_system!=='Yes'&&t.r_company!=='Must change'&&String(t.may_change||'').split(',').includes(A5F[r][1]));
 const a5Date=t=>{if(t&&t.r_day==='First day of the month'){const d=new Date(TODAY+'T00:00:00');d.setMonth(d.getMonth()+1,1);return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-01'}return TODAY};
 const _deact=ACT.deact,_react=ACT.react;
 ACT.deact=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _deact.apply(this,arguments);
  const x=refFind(r,id)||(DB[r]||[]).find(y=>y.kode===id);if(!x)return;const f=A5F[r],act=EMP().filter(e=>e&&e[f[0]]===id&&e.status==='Active');
  if(!act.length){openModal({k:'confirm',t:'Non-Activate '+esc(x.nama)+'?',b:'No active employee has this '+f[2].toLowerCase()+'. It becomes Inactive and is no choice any more.',ok:'Non-Activate',act:'deactok',d:1,i:'key',id,r});return}
  const opts=(DB[r]||[]).filter(y=>y.aktif!=='Inactive'&&y.kode!==id).sort((a,c)=>String(a.nama).localeCompare(String(c.nama))).map(y=>[y.kode,y.nama+' · '+y.kode]),T=a5Types(r);
  const body='<b>'+act.length+' active employee(s)</b> have this '+f[2].toLowerCase()+'. Each gets a posted PCN to the '+f[2].toLowerCase()+' you choose; then '+esc(x.nama)+' becomes Inactive. A PCN that breaks a rule (for example the job title is not a job title of the organization) is listed and nothing more is changed for that employee.'+
   '<div style="display:grid;gap:10px;margin-top:12px">'+rpPick({k:'a5to',l:'Move active employees to',req:1},'',opts)+
   '<label class="lbl" for="a5type"><span>PCN Type <span class="req">*</span></span><select id="a5type" data-chg="a5type">'+(T.length?'':'<option value="">No PCN type may change the '+f[2].toLowerCase()+'</option>')+T.map(t=>'<option value="'+esc(t.kode)+'">'+esc(t.nama+' · '+t.kode)+'</option>').join('')+'</select></label>'+
   '<label class="lbl" for="a5date"><span>Effective Date <span class="req">*</span></span><input type="date" id="a5date" value="'+a5Date(T[0])+'"></label></div>';
  openModal({k:'confirm',t:'Non-Activate '+esc(x.nama)+'?',b:body,ok:'Move and Non-Activate',act:'deactok',d:1,i:'key',id,r})};
 CHG.a5type=el=>{const t=refFind('/pcn_type',el.value),d=document.getElementById('a5date');if(d)d.value=a5Date(t)};
 const _deactok=ACT.deactok,a5Status=async(r,x,st)=>{await srvSend(r,Object.assign({},x,{aktif:st,status:st}),x)};
 ACT.deactok=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _deactok.apply(this,arguments);
  const x=refFind(r,id)||(DB[r]||[]).find(y=>y.kode===id),f=A5F[r],act=EMP().filter(e=>e&&e[f[0]]===id&&e.status==='Active');if(!x)return;
  const to=(document.getElementById('f_a5to')||{}).value,tp=(document.getElementById('a5type')||{}).value,dt=(document.getElementById('a5date')||{}).value;
  if(act.length&&(!to||!tp||!dt)){toast(!to?'Choose where the active employees move to.':!tp?'Choose the PCN type.':'Choose the effective date.','err');return}
  const tgt=to?(DB[r]||[]).find(y=>y.kode===to):null,flds=Object.keys(((SRV.types||{})['/employee_movement']||{}).fields||{});S.modal=null;
  srvWork('Moving '+act.length+' employee(s)…',async()=>{const bad=[];let moved=0;
   for(const e of act){try{const data={};flds.forEach(k=>{data[k]=''});Object.assign(data,{tipe_pcn:tp,tanggal_efektif:dt,[f[1]]:to,deskripsi:'Non-Activate of '+f[2]+' '+x.kode+' '+x.nama});
     let t=await sapi('POST','transactions',{type:'/employee_movement',employee_no:String(e.nik),request_id:srvId(),data});
     if(t.status==='Open')t=await a5Step(t,'approve');if(t.status==='Approved')t=await a5Step(t,'post');moved++}
    catch(er){bad.push(e.nik+': '+a5Err(er))}
    srvBusy('Moving employees… '+(moved+bad.length)+' of '+act.length)}
   let done=false;if(!bad.length){try{await a5Status(r,x,'Inactive');done=true}catch(er){bad.push(a5Err(er))}}
   await srvLoad(r);try{await srvEmps();srvKeep(SRVPDC)}catch(er){}
   if(done)stHist(r,x,'Inactive',act.length?moved+' employee(s) moved to '+(tgt?tgt.nama:to)+' with PCN '+tp+' effective '+dt:'');
   return ()=>{render();if(bad.length)srvInfo(moved+' of '+act.length+' employee(s) moved; '+x.nama+(done?' is Inactive.':' stays Active.'),bad);else toast(x.nama+' is Inactive'+(moved?', '+moved+' employee(s) moved with a PCN':'')+'.')}}).then(g=>g&&g())};
 ACT.react=function(id,b){const r=b.dataset.r;if(!A5R.includes(r)||typeof SRV==='undefined'||!SRV.ready)return _react.apply(this,arguments);
  const x=(DB[r]||[]).find(y=>y.kode===id);if(!x)return;
  srvWork('Saving on the server…',async()=>{let err='';try{await a5Status(r,x,'Active')}catch(e){err=a5Err(e)}await srvLoad(r);if(!err)stHist(r,x,'Active','');
   return ()=>{render();if(err)srvInfo('Not saved',[err]);else toast(x.nama+' is active again.')}}).then(g=>g&&g())};
}

/* ===== Organization Structure and SO Setup: the concept of the old HRIS app (slots), the look of the new HRIS (the user, 10-12-2026) =====
   Old app: lib/modules/organization/struktur_organisasi (screen_so_view, screen_so_setup, screen_so_structure, dialog_form_so_detail,
   dialog_mpp, dialog_remove_people). The data stay in the old tables (mst_struktur_organisasi[_detail], trn_struktur_organisasi), which
   the recruitment portal and MSS read: HRIS calls the old SOController through /hris-api/organization/ (OrganizationController).
   API: GET list_department?page&limit&text, GET struktur_organisasi[?id&type=draft|id_so_detail], POST change_request {id_so,id,change_so|
   change_people}, POST submit_draft/{id}, GET trn_posisi?text&aktif=1 (position picker), GET employees?search (employee picker).
   Rights: /organization_structure view; /so_setup view + Add (new position) / Edit (edit position, add employee) / Delete (remove employee)
   / Post (submit draft). The level group of a slot must lie in the job level range of its position (checked by the server). */
{const OS='/organization_structure',SS='/so_setup',enc=encodeURIComponent;
 [OS,SS].forEach(r=>LIVE.add(r));
 const orgApi=(m,p,b)=>legacyApi('organization',m,p,b);
 const can=b=>canMenu(SS)&&xBtn(SS,b);
 const int=v=>parseInt(v,10)||0;
 const live=p=>(p||[]).filter(x=>x.nik&&!x.vacant);
 /* everyone recorded in a slot, an inactive holder too (the one to remove first): as the old app (hasPeople) */
 const held=p=>(p||[]).filter(x=>x.nik);
 const chip=(t,c)=>'<span class="chip '+(c||'')+'"><i></i>'+esc(t)+'</span>';
 const stChip=s=>chip(s||'-',/approved/i.test(s)?'c-in':/open/i.test(s)?'c-warn':'');
 const errBox=m=>m?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(m)+'</div>':'';
 const nameOf=d=>d.alias||d.nama_posisi||'-';
 const tb=(H,R,e)=>xTable(H,R.map(r=>'<tr>'+r.map((c,i)=>'<td'+(H[i]&&H[i][1]?' class="r"':'')+'>'+c+'</td>').join('')+'</tr>'),e);

 /* the slots as a tree: children by parent, ordered by layer then horizontal (as the old chart) */
 const tree=list=>{const ids=new Set(list.map(d=>String(d.id))),kids={},roots=[];
  const ord=(a,b)=>int(a.layer)-int(b.layer)||int(a.horizontal)-int(b.horizontal)||nameOf(a).localeCompare(nameOf(b));
  list.forEach(d=>{const p=d.id_parent!=null&&ids.has(String(d.id_parent))?String(d.id_parent):null;if(p)(kids[p]=kids[p]||[]).push(d);else roots.push(d)});
  Object.values(kids).forEach(a=>a.sort(ord));roots.sort(ord);return {roots,kids}};
 /* all slots under one (to keep a slot from becoming the child of its own child) */
 const below=(list,id)=>{const out=new Set([String(id)]);let more=true;while(more){more=false;list.forEach(d=>{if(!out.has(String(d.id))&&out.has(String(d.id_parent))){out.add(String(d.id));more=true}})}return out};

 /* one slot card: name, level group, budget / actual / vacant, the people (vacant seat, inactive holder, warning) */
 const card=(d,menu)=>{const ppl=d.people||[],act=live(ppl).length,bud=int(d.budget),vac=Math.max(0,bud-act);
  const who=ppl.length?ppl.map(p=>p.nama_lengkap
    ?'<div class="org-p'+(p.vacant?' off':'')+(p.changed?' chg':'')+'"><b>'+esc(p.nama_lengkap)+'</b> <span class="mut">'+esc(p.nik||'')+'</span>'+(p.vacant?' '+chip('Inactive, needs a replacement','c-out'):'')+
      (p.warning?'<div class="org-w">'+esc(p.warning).replace(/\n/g,'<br>')+'</div>':'')+'</div>'
    :'<div class="org-p off"><span class="mut">Vacant seat</span></div>').join(''):'<div class="org-p off"><span class="mut">No employee in this position</span></div>';
  return '<div class="org-c'+(d.is_coordinated?' coord':'')+(d.changed?' chg':'')+'"><div class="org-h"><span class="org-g" title="Level group">'+esc(d.kode_group_tingkat_posisi||'-')+'</span>'+mapTag106(d)+
   '<div style="flex:1;min-width:0"><b>'+esc(nameOf(d))+'</b>'+(d.alias&&d.nama_posisi&&d.alias!==d.nama_posisi?'<div class="mut small">'+esc(d.nama_posisi)+'</div>':'')+
   '<div class="mut small">Layer '+esc(d.layer||'-')+(d.is_coordinated?' · coordinated (dashed line)':'')+(d.changed?' · changed in draft':'')+'</div></div>'+
   '<div class="org-n"><span title="Budget">'+bud+'</span>/<span title="Actual">'+act+'</span>'+(vac?' '+chip(vac+' vacant','c-warn'):'')+'</div>'+(menu||'')+'</div>'+who+'</div>'};
 const branch=(T,d,menu,open)=>{const k=T.kids[String(d.id)]||[];
  return '<li>'+card(d,menu&&menu(d))+(k.length?'<ul class="org-t">'+k.map(x=>branch(T,x,menu,open)).join('')+'</ul>':'')+'</li>'};
 /* the old API may send the chosen slot twice (as the head and in the list): one card per slot */
 /* a slot whose position has no job title in the master is kept and marked (needs_mapping from the server, 12-12-2026) */
const mapTag106=d=>d&&d.needs_mapping?(typeof btPill==='function'?btPill('Needs mapping','amber','The position of this slot has no job title in the master: map it to a job title'):'<span class="mut small" title="The position of this slot has no job title in the master"> · needs mapping</span>'):'';
const chart=(list,menu)=>{const seen=new Set();list=list.filter(d=>!seen.has(String(d.id))&&seen.add(String(d.id)));if(!list.length)return '<div class="card empty">No position in this structure yet.</div>';const T=tree(list);
  return '<ul class="org-t org-root">'+T.roots.map(d=>branch(T,d,menu)).join('')+'</ul>'};

 /* Manpower Planning (dialog_mpp): budget, actual and vacant per level group, this year and last year */
 let MPP=null;
 const mppTable=(rows,year)=>{const t={b:0,a:0,v:0};const R=(rows||[]).map(x=>{const b=int(x.budget),a=int(x.actual),v=Math.max(0,b-a);t.b+=b;t.a+=a;t.v+=v;
   return [esc(x.kode_group_tingkat_posisi||'-'),b,a,v]});
  return '<div class="pf-gt" style="margin-top:10px">Year '+esc(year||'-')+'</div>'+(R.length?tb([['Level'],['Budget',1],['Actual',1],['Vacant',1]],R.concat([['<b>Total</b>','<b>'+t.b+'</b>','<b>'+t.a+'</b>','<b>'+t.v+'</b>']])):'<p class="mut">No data</p>')};
 {const _m=modalHtml;modalHtml=function(){if(!S.modal||S.modal.k!=='orgmpp'||!MPP)return _m();const s=MPP;
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%)"><div class="mh"><h2 id="mdt" style="font-size:18px;margin:0">Manpower Planning</h2>'+
    '<p class="mut small" style="margin:2px 0 6px">'+esc(s.nama||'')+' · summary per level group</p>'+mppTable(s.mpp,s.mpp_year)+mppTable(s.mpp_last,s.mpp_last_year)+'</div><div class="mf">'+B('Close','orgmppx')+'</div></div></div>'}}
 ACT.orgmpp=k=>{const V=xp(OS),sel=(V.all||[]).find(d=>String(d.id)===String(V.sel));MPP=k==='view'?V.chart&&Object.assign({},V.chart,{nama:V.chart.nama||(sel?nameOf(sel)+' and the positions below it':'')}):xp(SS).data;if(MPP){S.modal={k:'orgmpp'};render()}};
 ACT.orgmppx=()=>{MPP=null;S.modal=null;render()};

 /* ---------- Organization Structure (screen_so_view): every position on the left, the chart of the chosen one on the right ---------- */
 const viewLoad=()=>{const P=xp(OS);P.busy=1;render();return orgApi('GET','struktur_organisasi').then(j=>{P.all=(j.data&&j.data.detail)||[];P.err=''},e=>{P.err=e.message;P.all=P.all||[]}).then(()=>{P.busy=0;if(S.v===OS)render()})};
 ACT.orgvsel=id=>{const P=xp(OS);if(P.sel===id&&!P.cerr)return;P.sel=id;P.chart=null;P.cerr='';P.cbusy=1;const me=id;render();
  orgApi('GET','struktur_organisasi?id_so_detail='+enc(id)).then(j=>{if(P.sel===me){P.chart=j.data||null;P.cerr=''}},e=>{if(P.sel===me)P.cerr=e.message}).then(()=>{if(P.sel===me){P.cbusy=0;if(S.v===OS)render()}})};
 ACT.orgvclr=()=>{const P=xp(OS);P.sel=null;P.chart=null;render()};
 ACT.orgvref=()=>viewLoad();
 RECINP.orgvq=el=>{const P=xp(OS);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim().toLowerCase();render()},250)};
 const viewPage=()=>{const P=xp(OS);if(P.sel&&typeof P.sel==='object')P.sel=null;   /* xp() starts sel as {} (ticked rows): no position chosen yet */
  if(P.all===undefined&&!P.busy)viewLoad();
  const L=(P.all||[]).filter(d=>!P.q||(nameOf(d)+' '+(d.nama_posisi||'')+' '+(d.people||[]).map(p=>p.nama_lengkap+' '+p.nik).join(' ')).toLowerCase().includes(P.q));
  const left='<div class="card" style="padding:12px"><input type="search" placeholder="Search position or employee" value="'+esc(P.q||'')+'" data-recinp="orgvq" aria-label="Search" style="width:100%;margin-bottom:8px">'+
   (P.busy&&!P.all?'<p class="mut">Loading…</p>':'<div class="org-list">'+(L.length?L.map(d=>{const a=live(d.people).length,b=int(d.budget);
    return '<button type="button" class="org-li'+(P.sel===String(d.id)?' on':'')+'" data-act="orgvsel" data-id="'+esc(String(d.id))+'"><span class="org-g">'+esc(d.kode_group_tingkat_posisi||'-')+'</span><span style="flex:1;min-width:0;text-align:left"><b>'+esc(nameOf(d))+'</b>'+mapTag106(d)+
     '<span class="mut small" style="display:block">'+esc(live(d.people).map(p=>p.nama_lengkap).join(', ')||'Vacant')+'</span></span><span class="mut small">'+a+'/'+b+'</span></button>'}).join(''):'<p class="mut">No position found.</p>')+'</div>')+'</div>';
  const C=P.chart,right=!P.sel?'<div class="card empty">Choose a position to see it with the positions below it.</div>':
   '<div class="card" style="padding:14px"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><b>'+esc(C&&C.nama?C.nama:(((P.all||[]).find(d=>String(d.id)===String(P.sel))||{}).alias||((P.all||[]).find(d=>String(d.id)===String(P.sel))||{}).nama_posisi||''))+'</b><div class="row" style="gap:6px">'+
   (C?B('MPP','orgmpp',{sm:1,id:'view'}):'')+B('Close','orgvclr',{sm:1})+'</div></div>'+errBox(P.cerr)+(P.cbusy?'<p class="mut">Loading…</p>':C?chart(C.detail||[]):'')+'</div>';
  return '<div class="ph"><div><h1>Organization Structure</h1><p class="mut">Company organization structure by position</p></div><div class="row" style="gap:6px">'+B('Org Chart','orgfull',{sm:1,p:1,i:'org',dis:P.sel?!((P.chart||{}).detail||[]).length:!(P.all||[]).length})+B('Reload','orgvref',{sm:1,i:'refresh'})+'</div></div>'+
   errBox(P.err)+'<div class="org-2">'+left+right+'</div>'};

 /* ---------- Org Chart, full screen (the user, 18-12-2026): the chosen position with the positions below it, or the whole structure when
    none is chosen, from the data already on the page. Drawn outside #root, so a render of the page keeps it. A position with neither a
    superior nor a subordinate in this structure is listed under the chart, not left out. ---------- */
 let FC=null;const FW=224,FG=20,FV=48;
 const fcCard=(d,n)=>{const ppl=d.people||[],act=live(ppl).length,bud=int(d.budget),vac=Math.max(0,bud-act),who=held(ppl);
  return '<div class="ofc-c'+(d.is_coordinated?' coord':'')+(act?'':' nobody')+'" data-fc="'+esc(String(d.id))+'"><div class="ofc-h"><span class="org-g" title="Level group">'+esc(d.kode_group_tingkat_posisi||'-')+'</span><div style="flex:1;min-width:0"><b>'+esc(nameOf(d))+'</b>'+
   '<div class="mut small" title="Employees in this position of the budget">'+act+' of '+bud+' filled</div></div></div>'+
   who.map(p=>'<div class="ofc-p">'+esc(p.nama_lengkap||'-')+' <span class="mut">'+esc(p.nik)+'</span>'+(p.vacant?' '+chip('Inactive','c-out'):'')+'</div>').join('')+
   (vac?'<div class="ofc-p">'+chip(vac+' vacant','c-warn')+'</div>':'')+
   (n?'<button type="button" class="ofc-t" data-fct="'+esc(String(d.id))+'" aria-expanded="'+!FC.shut.has(String(d.id))+'" title="Show or hide the positions below">'+(FC.shut.has(String(d.id))?'+ '+n:'−')+'</button>':'')+'</div>'};
 const fcBelow=id=>(FC.T.kids[id]||[]).reduce((a,x)=>a+1+fcBelow(String(x.id)),0);
 const fcDraw=()=>{const f=FC,box=f.el.querySelector('.ofc-in'),show=[],kids=d=>f.shut.has(String(d.id))?[]:f.T.kids[String(d.id)]||[];
  const walk=(d,lv)=>{show.push([d,lv]);kids(d).forEach(x=>walk(x,lv+1))};f.trees.forEach(d=>walk(d,0));
  box.innerHTML='<svg class="ofc-l" aria-hidden="true"></svg>'+show.map(([d])=>fcCard(d,fcBelow(String(d.id)))).join('')+
   (f.loose.length?(f.trees.length?'<div class="ofc-lt">Positions without a superior or a position below them in this structure ('+f.loose.length+')</div>':'')+f.loose.map(d=>fcCard(d,0)).join(''):'');
  const el={},hi=[],pos={};box.querySelectorAll('[data-fc]').forEach(e=>{el[e.dataset.fc]=e});
  show.forEach(([d,lv])=>{hi[lv]=Math.max(hi[lv]||0,el[d.id].offsetHeight)});
  const top=hi.map((h,i)=>hi.slice(0,i).reduce((a,b)=>a+b+FV,0));let x=0;
  /* a parent stands in the middle of its first and last child; the last row takes the next free column */
  const put=(d,lv)=>{const k=kids(d);let c;if(k.length){const cs=k.map(q=>put(q,lv+1));c=(cs[0]+cs[cs.length-1])/2}else{c=x+FW/2;x+=FW+FG}pos[d.id]=[c,top[lv]];return c};
  f.trees.forEach((d,i)=>{if(i)x+=FG*2;put(d,0)});
  let W=Math.max(0,x-FG),H=hi.length?top[hi.length-1]+hi[hi.length-1]:0;
  if(f.loose.length){const n=Math.max(1,Math.min(f.loose.length,Math.max(6,Math.floor((W+FG)/(FW+FG))))),lt=box.querySelector('.ofc-lt');let y=H;
   if(lt){y+=FV;lt.style.top=y+'px';y+=34}
   for(let i=0;i<f.loose.length;i+=n){const R=f.loose.slice(i,i+n);R.forEach((d,j)=>{pos[d.id]=[j*(FW+FG)+FW/2,y]});y+=Math.max(...R.map(d=>el[d.id].offsetHeight))+FG}
   W=Math.max(W,n*(FW+FG)-FG);H=y-FG}
  Object.keys(pos).forEach(id=>{el[id].style.left=(pos[id][0]-FW/2)+'px';el[id].style.top=pos[id][1]+'px'});
  const sv=box.querySelector('svg');sv.setAttribute('width',W);sv.setAttribute('height',H);
  sv.innerHTML=show.map(([d,lv])=>kids(d).map(k=>{const [a,b]=pos[d.id],[c,e]=pos[k.id],m=e-FV/2;
   return '<path d="M'+a+' '+(b+el[d.id].offsetHeight)+'V'+m+'H'+c+'V'+e+'"'+(k.is_coordinated?' stroke-dasharray="5 4"':'')+'/>'}).join('')).join('');
  f.W=W;f.H=H;f.pos=pos;box.style.width=W+'px';box.style.height=H+'px'};
 const FP=32;
 /* zoom about a point of the window (the middle when none is given) */
 const fcZoom=(z,px,py)=>{const f=FC,w=f.el.querySelector('.ofc-w'),b=f.el.querySelector('.ofc-in'),s=f.el.querySelector('.ofc-s');z=Math.min(2,Math.max(.1,z));
  if(px==null){px=w.clientWidth/2;py=w.clientHeight/2}const o=f.z||z,gx=(w.scrollLeft+px-(f.ox||FP))/o,gy=(w.scrollTop+py-FP)/o;f.z=z;
  f.ox=Math.max(FP,(w.clientWidth-f.W*z)/2);s.style.width=Math.max(w.clientWidth,f.W*z+FP*2)+'px';s.style.height=Math.max(w.clientHeight,f.H*z+FP*2)+'px';
  b.style.left=f.ox+'px';b.style.top=FP+'px';b.style.transform='scale('+z+')';w.scrollLeft=gx*z+f.ox-px;w.scrollTop=gy*z+FP-py;
  f.el.querySelector('.ofc-z').textContent=Math.round(z*100)+'%'};
 const fcFit=min=>{const f=FC,w=f.el.querySelector('.ofc-w');fcZoom(Math.max(min||.1,Math.min(1,(w.clientWidth-FP*2)/f.W,(w.clientHeight-FP*2)/f.H)));
  const r=f.trees[0];w.scrollTop=0;w.scrollLeft=r?f.pos[r.id][0]*f.z+f.ox-w.clientWidth/2:0};
 const fcShut=id=>{const f=FC,w=f.el.querySelector('.ofc-w'),p=f.pos[id],sx=p[0]*f.z+f.ox-w.scrollLeft,sy=p[1]*f.z-w.scrollTop;   /* the clicked card stays under the pointer */
  f.shut.has(id)?f.shut.delete(id):f.shut.add(id);fcDraw();fcZoom(f.z);const q=f.pos[id];w.scrollLeft=q[0]*f.z+f.ox-sx;w.scrollTop=q[1]*f.z-sy;
  const b=[...f.el.querySelectorAll('[data-fct]')].find(x=>x.dataset.fct===id);if(b)b.focus({preventScroll:true})};
 const fcKey=e=>{if(!FC)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fcClose()}
  else if(e.key==='Tab'){const L=[...FC.el.querySelectorAll('button')],i=L.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===L.length-1||i<0){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}};
 const fcSize=()=>{if(FC)fcZoom(FC.z)};
 const fcFs=()=>{if(!FC)return;if(document.fullscreenElement===FC.el){FC.fs=1;fcFit(.5)}else if(FC.fs)fcClose()};   /* Esc in the browser's full screen: one press closes the chart */
 const fcClose=()=>{const f=FC;if(!f)return;FC=null;document.removeEventListener('keydown',fcKey,true);document.removeEventListener('fullscreenchange',fcFs);window.removeEventListener('resize',fcSize);
  if(document.fullscreenElement===f.el)document.exitFullscreen().catch(()=>{});f.el.remove();document.body.style.overflow=f.ov;const b=document.querySelector('[data-act="orgfull"]');if(b)b.focus()};
 ACT.orgfull=()=>{const P=xp(OS),one=!!P.sel,seen=new Set(),L=((one?P.chart&&P.chart.detail:P.all)||[]).filter(d=>!seen.has(String(d.id))&&seen.add(String(d.id)));if(FC||!L.length)return;
  const T=tree(L),sel=one&&(P.all||[]).find(d=>String(d.id)===String(P.sel)),trees=T.roots.filter(d=>T.kids[String(d.id)]||(sel&&String(d.id)===String(sel.id)));
  FC={T,trees,loose:T.roots.filter(d=>!trees.includes(d)),shut:new Set(),ov:document.body.style.overflow};
  const e=FC.el=document.createElement('div');e.className='ofc';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','Org Chart');
  const b=(k,t,l)=>'<button type="button" class="btn sm" data-fcb="'+k+'"'+(l?' aria-label="'+l+'" title="'+l+'"':'')+'>'+t+'</button>';
  e.innerHTML='<div class="ofc-b"><div style="flex:1;min-width:0"><b>'+esc(sel?nameOf(sel):'Whole organization')+'</b><div class="mut small">Org Chart · '+L.length+' position'+(L.length>1?'s':'')+'</div></div>'+
   (trees.some(d=>T.kids[String(d.id)])?b('shut','Collapse all')+b('open','Expand all'):'')+b('out','−','Zoom out')+'<span class="ofc-z" aria-live="polite"></span>'+b('in','+','Zoom in')+b('fit','Fit','Show the whole chart')+b('x',ic('x',16)+'Close')+'</div>'+
   '<div class="ofc-w"><div class="ofc-s"><div class="ofc-in"></div></div></div>';
  document.body.appendChild(e);document.body.style.overflow='hidden';fcDraw();fcFit(.5);
  e.addEventListener('click',ev=>{const t=ev.target.closest('[data-fct]'),k=ev.target.closest('[data-fcb]');ev.stopPropagation();if(t)return fcShut(t.dataset.fct);if(!k)return;const a=k.dataset.fcb;
   if(a==='x')fcClose();else if(a==='in')fcZoom(FC.z*1.2);else if(a==='out')fcZoom(FC.z/1.2);else if(a==='fit')fcFit();
   else{FC.shut=new Set(a==='shut'?Object.keys(T.kids):[]);fcDraw();fcFit(.5)}});
  const w=e.querySelector('.ofc-w');let g=null;
  w.addEventListener('wheel',ev=>{if(!ev.ctrlKey&&!ev.metaKey)return;ev.preventDefault();const r=w.getBoundingClientRect();fcZoom(FC.z*Math.exp(-ev.deltaY*.005),ev.clientX-r.left,ev.clientY-r.top)},{passive:false});
  w.addEventListener('pointerdown',ev=>{if(ev.button||ev.pointerType!=='mouse'||ev.target.closest('button'))return;g=[ev.clientX,ev.clientY,w.scrollLeft,w.scrollTop];w.setPointerCapture(ev.pointerId);w.classList.add('drag')});
  w.addEventListener('pointermove',ev=>{if(g){w.scrollLeft=g[2]-ev.clientX+g[0];w.scrollTop=g[3]-ev.clientY+g[1]}});
  ['pointerup','pointercancel'].forEach(n=>w.addEventListener(n,()=>{g=null;w.classList.remove('drag')}));
  document.addEventListener('keydown',fcKey,true);document.addEventListener('fullscreenchange',fcFs);window.addEventListener('resize',fcSize);
  e.querySelector('[data-fcb="x"]').focus();
  if(e.requestFullscreen)e.requestFullscreen().catch(()=>{})};   /* refused: the chart still fills the window */
 {const _r=render;render=function(){const x=_r.apply(this,arguments);if(FC&&!S.auth)fcClose();return x}}   /* signed out: nothing stays on the screen */

 /* ---------- SO Setup (screen_so_setup): the structures, each with its final and its draft (change request) ---------- */
 const listLoad=()=>{const P=xp(SS),me=P.tok=(P.tok||0)+1;P.busy=1;render();   /* only the answer of the last search counts */
  return orgApi('GET','list_department?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):'')).then(j=>{if(P.tok===me){P.res=j;P.err=''}},e=>{if(P.tok===me){P.err=e.message;P.res=P.res||{data:[]}}}).then(()=>{if(P.tok===me){P.busy=0;if(S.v===SS)render()}})};
 RECINP.orgsq=el=>{const P=xp(SS);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;listLoad()},400)};
 ACT.orgspg=pg=>{xp(SS).pg=+pg;listLoad()};
 ACT.orgsopen=id=>{const [so,mode]=id.split('|'),P=xp(SS);P.cur={id:+so,draft:mode==='draft'};P.data=null;P.edit=false;detLoad()};
 ACT.orgsback=()=>{const P=xp(SS);P.cur=null;P.data=null;listLoad()};
 const detLoad=()=>{const P=xp(SS),c=P.cur;if(!c)return;P.dbusy=1;render();
  return orgApi('GET','struktur_organisasi?id='+c.id+(c.draft?'&type=draft':'')).then(j=>{if(P.cur===c){P.data=j.data||null;P.derr=''}},e=>{if(P.cur===c)P.derr=e.message}).then(()=>{if(P.cur===c){P.dbusy=0;if(S.v===SS)render()}})};
 const listPage=()=>{const P=xp(SS);if(!P.res&&!P.busy)listLoad();const R=(P.res&&P.res.data)||[],pg=+(P.res&&P.res.current_page)||1,pages=Math.max(1,+(P.res&&P.res.total_page)||1);
  const rows=R.map(d=>[esc(d.nama||'-'),esc(d.version||'-'),stChip(d.status),'<div class="row" style="gap:6px;justify-content:flex-end">'+B('SO Final','orgsopen',{sm:1,id:d.id+'|final'})+B('Change Request','orgsopen',{sm:1,p:1,id:d.id+'|draft'})+'</div>']);
  return '<div class="ph"><div><h1>SO Setup</h1><p class="mut">Manage organization structure per department</p></div></div>'+errBox(P.err)+
   '<div class="card" style="padding:12px"><input type="search" placeholder="Search structure" value="'+esc(P.q||'')+'" data-recinp="orgsq" aria-label="Search" style="min-width:260px;margin-bottom:10px">'+
   (P.busy&&!P.res?'<p class="mut">Loading…</p>':tb([['Structure'],['Version'],['Status'],['']],rows,'No structure found.'))+
   '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px;align-items:center">'+(pg>1?B('Previous','orgspg',{sm:1,id:String(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','orgspg',{sm:1,id:String(pg+1)}):'')+'</div></div>'};

 /* a change of the draft (POST change_request), then the draft again */
 const change=(body,msg)=>{const P=xp(SS),d=P.data;return orgApi('POST','change_request',Object.assign({id_so:d.id,id:/open/i.test(d.status||'')&&d.id_cr?d.id_cr:undefined},body)).then(j=>{toast(j.message||msg);return detLoad().then(()=>j)})};
 const editable=d=>d&&(/open/i.test(d.status||'')||/approved/i.test(d.status||''));
 const slotMenu=d=>{const items=[];if(can('Add'))items.push(B('Add child','orgschild',{sm:1,id:String(d.id),i:'plus'}));if(can('Edit'))items.push(B('Edit','orgsedit',{sm:1,id:String(d.id),i:'edit'}),B('Add employee','orgsppl',{sm:1,id:String(d.id)}));
  if(can('Delete')&&held(d.people).length)items.push(B('Remove employee','orgsrm',{sm:1,d:1,id:String(d.id)}));return items.length?'<div class="org-m">'+items.join('')+'</div>':''};
 const detPage=()=>{const P=xp(SS),c=P.cur,d=P.data,canEdit=c.draft&&editable(d),canSubmit=c.draft&&d&&/open/i.test(d.status||'');
  const btns=(d?B('MPP','orgmpp',{sm:1,id:'setup'}):'')+(c.draft?B('SO Final','orgsopen',{sm:1,id:c.id+'|final'}):B('Change Request','orgsopen',{sm:1,id:c.id+'|draft'}))+
   (canEdit&&(can('Add')||can('Edit')||can('Delete'))?B(P.edit?'Done':'Setup Structure','orgsedt',{sm:1,p:!P.edit}):'')+(canEdit&&P.edit&&can('Add')?B('Add position','orgschild',{sm:1,id:'',i:'plus'}):'')+
   (canSubmit&&can('Post')?B('Submit Draft','orgssub',{sm:1,p:1}):'')+B('Back','orgsback',{sm:1});
  const note=c.draft&&d&&!editable(d)?'<div class="note" style="margin-bottom:10px">This draft is '+esc(d.status||'')+' and cannot be changed now.</div>':c.draft?'<p class="mut small" style="margin:0 0 10px">Changes go to the draft (change request) and apply to the structure after Submit Draft.</p>':'';
  return '<div class="ph"><div><h1>'+esc(d?d.nama:'SO Setup')+'</h1><p class="mut">'+(c.draft?'Change request (draft)':'SO Final')+(d&&d.status?' · '+esc(d.status):'')+'</p></div><div class="row" style="gap:6px;flex-wrap:wrap">'+btns+'</div></div>'+
   errBox(P.derr)+note+(P.dbusy&&!d?'<div class="card empty">Loading…</div>':d?'<div class="card" style="padding:14px;overflow:auto">'+chart(d.detail||[],c.draft&&P.edit&&canEdit?slotMenu:null)+'</div>':'')};
 ACT.orgsedt=()=>{const P=xp(SS);P.edit=!P.edit;render()};
 ACT.orgssub=()=>recAsk({t:'Submit Draft',ok:'Submit',msg:'Apply the draft to the structure of <b>'+esc(xp(SS).data.nama||'')+'</b>? The recruitment portal and MSS use it right away.',
  go:()=>srvWork('Submitting…',async()=>{const P=xp(SS);try{const j=await orgApi('POST','submit_draft/'+P.data.id);toast(j.message||'Draft submitted');P.edit=false;await detLoad()}catch(e){toast(e.message,'err')}})});

 /* the form of a position (dialog_form_so_detail): position or alias, level group, parent, budget, layer, coordinated */
 /* the level groups of a slot: the job level range of the job title of its position (the user, 12-12-2026); the server sends them
    with the position (level_groups); without a range every active group of the master Job Level Group */
 const LG106={};
 const slotGroups=(v,item)=>{const id=String((v||{}).id_trn_posisi||''),g=LG106[id]||(item&&String(item.kode_posisi)===id?item.level_groups:null);
  if(g&&g.length)return g;return refRows('/jl_group').filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>x.kode).filter(Boolean).sort()};
 const slotForm=(item,parent)=>{const P=xp(SS),all=(P.data&&P.data.detail)||[],isNew=!item;
  const excl=item?below(all,item.id):new Set(),opts=all.filter(x=>!excl.has(String(x.id)));
  const lab=x=>nameOf(x)+' ('+(x.kode_group_tingkat_posisi||'-')+')';
  const d=item?{id_trn_posisi:item.kode_posisi||'',alias:item.alias&&(!item.kode_posisi||item.alias!==item.nama_posisi)?item.alias:'',kode_group_tingkat_jabatan:item.kode_group_tingkat_posisi||'',id_parent:item.id_parent||'',
    budget:item.budget,layer:item.layer,is_coordinated:!!item.is_coordinated}:{id_parent:parent?String(parent.id):'',budget:1,layer:parent?int(parent.layer)+1:1,is_coordinated:false};
  recForm({t:isNew?'Add Position':'Edit Position',sub:(P.data&&P.data.nama)||'',w:620,d,
   lab:item&&item.kode_posisi?{id_trn_posisi:item.nama_posisi||String(item.kode_posisi)}:{},
   F:[{k:'id_trn_posisi',l:'Position',t:'pick',w:1,pick:{search:async q=>{const j=await orgApi('GET','trn_posisi?page=1&limit=20&aktif=1'+(q?'&text='+enc(q):''));
      (j.data||[]).forEach(x=>{LG106[String(x.id)]=x.level_groups||[]});
      return (j.data||[]).map(x=>[String(x.id),(x.nama_posisi||'-')+' · '+(x.nama_department||x.kode_department||'no department')+' · ID '+x.id])}},
      req:1,msg:'Select a position',clr:['kode_group_tingkat_jabatan']},   /* the database keeps a position for every slot: the alias is only the name shown */
    {k:'alias',l:'Position alias (optional, the name shown instead of the position)',max:100,w:1},
    {k:'kode_group_tingkat_jabatan',l:'Level group (from the job level range of the job title)',t:'sel',req:1,opts:v=>slotGroups(v,item).map(x=>[x,x]),msg:'Level is required'},
    {k:'id_parent',l:'Parent',t:'sel',req:all.length>0&&!(item&&!item.id_parent),opts:()=>opts.map(x=>[String(x.id),lab(x)]),msg:'Parent is required'},
    {k:'budget',l:'Budget',t:'int',req:1,msg:'Budget is required'},
    {k:'layer',l:'Layer',t:'int',req:1,msg:'Layer is required',chk:v=>{const p=all.find(x=>String(x.id)===String(v.id_parent));return p&&int(v.layer)<=int(p.layer)?'Layer must be more than the layer of the parent ('+p.layer+')':''}},
    {k:'is_coordinated',l:'Coordinated (dashed line)',t:'tog'}],
   go:b=>change({change_so:{type_cr:'so_detail',type:isNew?'Create':'Update',id:item?String(item.id):null,id_trn_posisi:b.id_trn_posisi?int(b.id_trn_posisi):null,
     alias:b.alias||null,kode_group_tingkat_jabatan:b.kode_group_tingkat_jabatan,id_parent:b.id_parent||null,budget:b.budget,is_coordinated:!!b.is_coordinated,layer:b.layer,
     horizontal:item?item.horizontal:null}},isNew?'The new position is saved in the draft':'The change is saved in the draft').then(j=>Object.assign({silent:1},j)),
   after:()=>render()});};
 const slot=id=>((xp(SS).data||{}).detail||[]).find(x=>String(x.id)===String(id));
 ACT.orgschild=id=>slotForm(null,id?slot(id):null);
 ACT.orgsedit=id=>{const d=slot(id);if(d)slotForm(d)};
 ACT.orgsppl=id=>{const d=slot(id);if(!d)return;
  recPick({t:'Add employee · '+nameOf(d),search:async q=>{if(String(q||'').trim().length<2)return [];const j=await orgApi('GET','employees?search='+enc(q.trim()));return (j.data||[]).map(x=>[String(x.nik),(x.nama||'-')+' ('+x.nik+')'])},
   done:nik=>srvWork('Saving…',async()=>{try{await change({change_people:{type_cr:'trn_people',type:'Create',id_so_detail:String(d.id),nik}},'The employee is added to the draft')}catch(e){toast(e.message,'err')}})})};
 /* Remove Employee (dialog_remove_people): one holder at a time */
 let RM=null;
 {const _m=modalHtml;modalHtml=function(){if(!S.modal||S.modal.k!=='orgrm'||!RM)return _m();const d=RM;
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(520px,100%)"><div class="mh"><h2 id="mdt" style="font-size:18px;margin:0">Remove Employee</h2><p class="mut small" style="margin:2px 0 10px">'+esc(nameOf(d))+'</p>'+
    (held(d.people).length?held(d.people).map(p=>'<div class="row" style="justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--line,#e5e7eb)"><span><b>'+esc(p.nama_lengkap)+'</b> <span class="mut">'+esc(p.nik)+'</span>'+(p.vacant?' '+chip('Inactive','c-out'):'')+'</span>'+
     B('Remove','orgsrmgo',{sm:1,d:1,id:String(p.id)+'|'+String(p.nik)})+'</div>').join(''):'<p class="mut">No employee in this position</p>')+'</div><div class="mf">'+B('Close','orgsrmx')+'</div></div></div>'}}
 ACT.orgsrm=id=>{RM=slot(id);if(RM){S.modal={k:'orgrm'};render()}};
 ACT.orgsrmx=()=>{RM=null;S.modal=null;render()};
 ACT.orgsrmgo=v=>{const [id,nik]=v.split('|'),d=RM;if(!d)return;
  srvWork('Saving…',async()=>{try{await change({change_people:{type_cr:'trn_people',type:'Delete',id_so_detail:String(d.id),id,nik}},'The employee is removed in the draft');RM=slot(d.id)||null;if(!RM||!held(RM.people).length){RM=null;S.modal=null}render()}catch(e){toast(e.message,'err')}})};

 /* the pages of the two menus (before the view-only page of 44 and the setting page of 45) */
 const PAGES={[OS]:viewPage,[SS]:()=>xp(SS).cur?detPage():listPage()};
 const _page106=page;page=function(){const r=S.v;if(PAGES[r]&&SRV.ready&&S.auth&&canMenu(r))return PAGES[r]();return _page106.apply(this,arguments)};

 const css=document.createElement('style');css.textContent=
  '.org-2{display:grid;grid-template-columns:minmax(240px,340px) 1fr;gap:14px;align-items:start}@media(max-width:900px){.org-2{grid-template-columns:1fr}}'+
  '.org-list{max-height:70vh;overflow:auto;display:flex;flex-direction:column;gap:4px}.org-li{display:flex;gap:8px;align-items:center;width:100%;padding:8px;border:1px solid transparent;border-radius:8px;background:none;cursor:pointer;font:inherit}'+
  '.org-li:hover{background:#f1f5f9}.org-li.on{background:#eef2ff;border-color:#c7d2fe}'+
  '.org-g{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:6px;background:#eef2ff;color:#3730a3;font-weight:700;font-size:12px}'+
  '.org-t{list-style:none;margin:0;padding-left:22px;border-left:1px solid #e2e8f0}.org-t.org-root{padding-left:0;border-left:0}.org-t>li{margin:8px 0}'+
  '.org-c{border:1px solid #e2e8f0;border-radius:10px;padding:10px;background:#fff;max-width:640px}.org-c.coord{border-style:dashed}.org-c.chg{border-color:#f59e0b;background:#fffbeb}'+
  '.org-h{display:flex;gap:10px;align-items:flex-start}.org-n{font-weight:600;white-space:nowrap;font-size:13px}.org-p{font-size:12.5px;padding:4px 0 0 36px}.org-p.off{opacity:.75}.org-p.chg b{color:#b45309}'+
  '.ofc{position:fixed;inset:0;z-index:9000;background:#f6f7fb;display:flex;flex-direction:column}.ofc-b{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:10px 16px;background:#fff;border-bottom:1px solid var(--line,#e6e8f0)}.ofc-z{min-width:44px;text-align:center;font-size:12.5px}'+
  '.ofc-w{flex:1;min-height:0;overflow:auto;cursor:grab}.ofc-w.drag{cursor:grabbing;user-select:none}.ofc-s{position:relative}.ofc-in{position:absolute;transform-origin:0 0}.ofc-l{position:absolute;left:0;top:0;overflow:visible}.ofc-l path{fill:none;stroke:#94a3b8;stroke-width:1.5}'+
  '.ofc-c{position:absolute;width:'+FW+'px;box-sizing:border-box;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:10px 10px 12px;font-size:13px;box-shadow:0 1px 2px rgba(16,24,40,.06)}.ofc-c.coord{border-style:dashed}.ofc-c.nobody{background:#fffbeb;border-color:#fcd34d}'+
  '.ofc-h{display:flex;gap:8px;align-items:flex-start;overflow-wrap:anywhere}.ofc-p{font-size:12.5px;margin-top:6px;overflow-wrap:anywhere}.ofc-t{position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);min-width:24px;height:22px;padding:0 7px;border:1px solid #94a3b8;border-radius:11px;background:#fff;font:600 12px/1 inherit;font-family:inherit;cursor:pointer}.ofc-t:hover{background:#eef2ff}'+
  '.ofc-lt{position:absolute;left:0;white-space:nowrap;font-weight:600}'+
  '.org-w{color:#b91c1c;font-size:11.5px}.org-m{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:260px}';
 document.head.appendChild(css);
}

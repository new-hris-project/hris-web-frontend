/* ===== HRIS AI 5 (19-12-2026): Organization, Company Group, Company, Company Location and Location masters =====
 * A5-01 Organization form without Employee (initiator) and Org. Additional Group; an organization without a level may get one.
 * A5-02 / A5-09 / A5-10 every field of the detail of Organization, Business Group and Company is a column of the list and of
 *       the Excel download (the list, the detail view and the Excel use the same columns).
 * A5-03 Parent Code and Parent Organization filled in the list.
 * A5-07 Non-Activate / Re-Activate of an organization is saved on the server (sub-organizations follow; refused while active
 *       employees are in it); the Inactive tab shows the inactive organizations; the status history comes from the server.
 * A5-06 Organization by Location, A5-11 Company Location (Delete and Inactive), A5-12 mapping screens in the style of the
 *       old app (a header with the chosen record, ◀ ▶ to step through, then its members below).
 * A5-14 Location: State / Province and Country are not typed; they follow the city (Master City). The server sets them too
 *       (OrgDesign::derive). */
{
const A5={};
const esc5=v=>esc(v==null?'':String(v));
const nm5=(r,k)=>k?(nmOf(r,k)||''):'';
const cn5=(r,k)=>k?(k+(nm5(r,k)?' - '+nm5(r,k):'')):'';

/* ---------- A5-01: Organization form ---------- */
{const c=CFG['/department'];if(c&&c.F){c.F=c.F.filter(f=>f.k!=='kode_org_add_group'&&f.k!=='initiator');c._D=null}
 if(typeof LOCKF!=='undefined'&&LOCKF['/department'])LOCKF['/department']=LOCKF['/department'].filter(k=>k!=='initiator');
 /* the level is locked after creation, but a migrated organization without a level gets one (it is required) */
 const _r=render;render=function(){_r.apply(this,arguments);const D=S.drawer;if(!D||D.r!=='/department'||!D.id)return;const fm=document.getElementById('frm');if(!fm||!fm.elements)return;
  const el=fm.elements.kode_org_level;if(el&&!el.value&&el.dataset&&el.dataset.lk){el.disabled=false;el.readOnly=false;el.classList.remove('lk');delete el.dataset.lk;el.title='';
   const lb=el.closest&&el.closest('label');if(lb){lb.classList.remove('lkw');const n=lb.querySelector('.lkn');if(n)n.textContent='Not set yet: choose the level once; it is locked after that.'}}}}

/* ---------- A5-02 / A5-03 / A5-09 / A5-10: all fields in the list and the Excel ---------- */
const SKIP5=new Set(['kode','nama','logo']);
const ALL5={'/department':1,'/group_bisnis':1,'/perusahaan':1};
/* the shown value of every field: a reference as code - name, an employee as ID - name */
const show5=(route,r)=>{const c=CFG[route];if(!c||!r)return r;(c.F||[]).forEach(f=>{if(SKIP5.has(f.k))return;const v=r[f.k];
  if(route==='/department'&&f.k==='parent_code'){r.x5_pc=v||'';r.x5_pn=nm5('/department',v);return}
  r['x5_'+f.k]=v==null||v===''?'':f.type==='ref'&&f.arg?cn5(f.arg,v):f.type==='emp'?(v+(typeof empName==='function'&&empName(v)&&empName(v)!==v?' - '+empName(v):'')):String(v)});return r};
const _sn5=srvNames;srvNames=function(route,r){const out=_sn5.apply(this,arguments);return ALL5[route]?show5(route,out||r):out};
const cols5=route=>{const c=CFG[route];if(!c)return;const keep=k=>(c.C||[]).find(x=>x.k===k);const C=[{l:'Code',k:'kode'},{l:'Name',k:'nama'}];
 (c.F||[]).forEach(f=>{if(SKIP5.has(f.k))return;if(route==='/department'&&f.k==='parent_code'){C.push({l:'Parent Code',k:'x5_pc'},{l:'Parent Organization',k:'x5_pn'});return}
  C.push({l:String(f.l||f.k).replace(/\*$/,''),k:'x5_'+f.k})});
 {const sk=srvStat(c);C.push(keep(sk)||{l:'Status',k:sk})}
 C.push(keep('created_at')||{l:'Created',k:'created_at'},keep('updated_at')||{l:'Updated',k:'updated_at'});c.C=C;c._D=null};
/* the server sorts by the field itself (x5_k shows field k) */
{const _q5=xmQuery;xmQuery=function(r){const s=_q5.apply(this,arguments);return ALL5[r]?s.replace(/sort=([^&]*)/,(m,a)=>'sort='+encodeURIComponent(decodeURIComponent(a).replace(/x5_p[cn]\b/g,'parent_code').replace(/x5_/g,''))):s}}
Object.keys(ALL5).forEach(cols5);
/* the rows that came before this file (start bundle) get their shown values too */
Object.keys(ALL5).forEach(r=>(DB[r]||[]).forEach(x=>show5(r,x)));
A5.show=show5;

/* ---------- A5-07: Non-Activate / Re-Activate of an organization, on the server ---------- */
const ORG='/department',HIST5={at:0,busy:0};
const hist5=()=>{if(!SRV.ready||HIST5.busy||Date.now()-HIST5.at<20000)return;HIST5.busy=1;
 sapi('GET','masters/status-history?collection='+encodeURIComponent(ORG)).then(L=>{DB.statusHist=(DB.statusHist||[]).filter(h=>h.r!==ORG).concat((L||[]).map(h=>Object.assign({r:ORG},h)));
  HIST5.at=Date.now()}).catch(e=>console.error('status history',e)).then(()=>{HIST5.busy=0;if(S.v==='/organization_design')render()})};
const subTree5=k=>{const D=DB[ORG]||[],out=[k];for(let i=0;i<out.length;i++)D.forEach(d=>{if(d.parent_code===out[i]&&!out.includes(d.kode))out.push(d.kode)});return out};
const orgAll5=()=>(DB[ORG]||[]).filter(x=>x.kode);
const actEmps5=codes=>(DB[SRVPDC]||[]).filter(e=>e.status==='Active'&&codes.includes(e.kode_department));
const _act5=actPage;actPage=function(route,src,cntKey,label){if(src!==ORG||!SRV.ready)return _act5.apply(this,arguments);hist5();
 const P=pst(route),q=qf(route,src),M=empCnt(),on=(P.acttab||'Active')==='Active';
 const R=orgAll5().filter(x=>(on?x.aktif!=='Inactive':x.aktif==='Inactive')&&(!q||(x.kode+' '+x.nama).toLowerCase().includes(q)));
 const seg='<div class="seg sm"><button class="'+(on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Active">Active</button><button class="'+(!on?'on':'')+'" data-act="actab" data-r="'+route+'" data-id="Inactive">Inactive</button></div>';
 const may=xBtn(route,'Edit'),hist=(DB.statusHist||[]).filter(h=>h.r===ORG).slice(0,20);
 return card(on?'Non-Activate Organization':'Re-Activate Organization',on?'Sub-organizations follow their parent. An organization with active employees (in it or below it) is deactivated after they are moved with a PCN. An organization that was never used can be deleted instead.':'The parent organization must be active before a sub-organization can be re-activated.',
  '<div class="tbar" style="border-top:1px solid var(--line)">'+seg+bq(route,src,'Search organization...')+'</div>'+tbl(['Code','Organization','Parent',['Active employees',1],''],lim(R).map(x=>'<tr><td class="mut">'+esc5(x.kode)+'</td><td>'+esc5(x.nama)+'</td><td class="small">'+esc5(cn5(ORG,x.parent_code)||'—')+'</td><td class="r num">'+(M['d'+x.kode]||0)+'</td><td style="width:1%;white-space:nowrap">'+(!may?'':on?B('Non-Activate','deact5',{sm:1,d:1,r:route,id:x.kode}):B('Re-Activate','react5',{sm:1,p:1,r:route,id:x.kode}))+'</td></tr>'),on?'No active organization found.':'No inactive organization found.'))+
  card('Status history','Non-Activate and Re-Activate, newest first (from the server)',tbl(['Date','Code','Name','Change','By','Note'],hist.map(h=>'<tr><td class="num">'+esc5(h.at)+'</td><td class="mut">'+esc5(h.kode)+'</td><td>'+esc5(h.nama)+'</td><td>'+chipFor(h.to)+'</td><td>'+esc5(h.by)+'</td><td class="small">'+esc5(h.note)+'</td></tr>'),'No status change yet.'))};
const orgPut5=(x,status,note,done)=>srvWork(status==='Inactive'?'Deactivating…':'Re-activating…',async()=>{let j;
  try{j=await sapi('PUT','masters/'+x.id,{version:x.__v,status,data:{},note:note||''})}catch(e){const m=[].concat((e.errors||{}).status||[])[0]||e.message;return ()=>srvInfo(status==='Inactive'?'Not deactivated':'Not re-activated',[m])}
  await srvLoad(ORG);HIST5.at=0;hist5();return ()=>{S.modal=null;render();toast(done(j||{}))}}).then(f=>f&&f());
ACT.deact5=(id,b)=>{const x=(DB[ORG]||[]).find(y=>y.kode===id);if(!x)return;const codes=subTree5(id),act=actEmps5(codes),subs=codes.slice(1).filter(k=>{const y=(DB[ORG]||[]).find(z=>z.kode===k);return y&&y.aktif!=='Inactive'}).length;
 if(act.length){openModal({k:'confirm',t:'Move the employees first',b:'<b>'+act.length+' active employee(s)</b> are in '+esc5(x.nama)+(codes.length>1?' or in an organization below it':'')+'. Move them to another organization with a PCN (Employee Movement), then Non-Activate it.',ok:'OK',act:'mclose',i:'check'});return}
 openModal({k:'confirm',t:'Non-Activate '+esc5(x.nama)+'?',b:(subs?subs+' active sub-organization(s) will also be deactivated. ':'')+'No active employee is affected.',input:'Note (optional)',ok:'Non-Activate',act:'deactok5',d:1,i:'key',id})};
ACT.deactok5=id=>{const x=(DB[ORG]||[]).find(y=>y.kode===id);if(!x)return;orgPut5(x,'Inactive',(document.getElementById('cfin')||{}).value,j=>x.nama+' deactivated'+(j.followed?' with '+j.followed+' sub-organization(s)':'')+'.')};
ACT.react5=(id,b)=>{const x=(DB[ORG]||[]).find(y=>y.kode===id);if(!x)return;const p=x.parent_code&&(DB[ORG]||[]).find(y=>y.kode===x.parent_code);
 if(p&&p.aktif==='Inactive'){toast('Re-activate the parent '+p.nama+' first.','err');return}
 openModal({k:'confirm',t:'Re-Activate '+esc5(x.nama)+'?',b:'Its sub-organizations stay inactive until each is re-activated.',input:'Note (optional)',ok:'Re-Activate',act:'reactok5',i:'check',id})};
ACT.reactok5=id=>{const x=(DB[ORG]||[]).find(y=>y.kode===id);if(!x)return;orgPut5(x,'Active',(document.getElementById('cfin')||{}).value,()=>x.nama+' is active again.')};

/* ---------- A5-12: mapping screen (old app style: the chosen record on top, its members below) ----------
   M: {key, title, sub, head (master of the header), headLbl, child (master of the members), childLbl,
       map: mapping master (pk = field of the header, ck = field of the member) | field: the member's own field that holds the header,
       cols: [[label, row => html]] extra member columns} */
const MAPS5={};
const ms5=k=>pst('/__map5_'+k);
const heads5=M=>(DB[M.head]||[]).filter(x=>x.kode&&x.aktif!=='Inactive').sort((a,b)=>String(a.kode).localeCompare(String(b.kode)));
const members5=(M,h)=>M.map?(DB[M.map]||[]).filter(x=>String(x[M.pk])===String(h)):(DB[M.child]||[]).filter(x=>String(x[M.field])===String(h));
const childOf5=(M,x)=>M.map?(DB[M.child]||[]).find(y=>String(y.kode)===String(x[M.ck])):x;
const stOf5=(M,x)=>M.map?(x.status||x.aktif||'Active'):(x.aktif||'Active');
function mapPage5(route,M){const P=ms5(M.key),H=heads5(M);if(!P.h||!H.some(x=>x.kode===P.h))P.h=(H[0]||{}).kode||'';const i=H.findIndex(x=>x.kode===P.h),h=H[i]||{};
 const st=P.st||'Active',q=(P.q||'').toLowerCase(),may=b=>xBtn(route,b);
 const all=members5(M,P.h),L=all.filter(x=>(st==='All'||stOf5(M,x)===st)).filter(x=>{if(!q)return true;const c=childOf5(M,x)||{};return (String(c.kode||x[M.ck]||'')+' '+(c.nama||'')).toLowerCase().includes(q)});
 const used=new Set(all.map(x=>String(M.map?x[M.ck]:x.kode))),cand=(DB[M.child]||[]).filter(c=>c.kode&&c.aktif!=='Inactive'&&!used.has(String(c.kode))).map(c=>[c.kode,c.kode+' - '+(c.nama||'')]);
 const sel=new Set(P.sel||[]);P.sel=[...sel].filter(id=>all.some(x=>String(x.id)===id));
 const nav=(d,lab,dis)=>'<button class="icb" data-act="map5nav" data-r="'+M.key+'" data-id="'+d+'" aria-label="'+lab+'"'+(dis?' disabled':'')+'>'+ic(d<0?'left':'right',16)+'</button>';
 const head='<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar" style="background:var(--ps)"><b>'+esc5(M.headLbl)+'</b><span class="mut small">'+(i+1)+' of '+H.length+'</span></div>'+
  '<div style="display:grid;grid-template-columns:minmax(120px,200px) minmax(0,1fr) auto;gap:10px;align-items:end;padding:12px 16px">'+
  '<label class="lbl"><span>'+esc5(M.headLbl)+' Code</span><input readonly class="lk" value="'+esc5(h.kode)+'" aria-label="'+esc5(M.headLbl)+' code"></label>'+
  '<label class="lbl"><span>'+esc5(M.headLbl)+' Name</span><input readonly class="lk" value="'+esc5(h.nama)+'" aria-label="'+esc5(M.headLbl)+' name"></label>'+
  '<div class="row" style="gap:6px">'+nav(-1,'Previous '+M.headLbl,i<=0)+nav(1,'Next '+M.headLbl,i>=H.length-1)+'</div></div>'+
  '<div class="row" style="gap:8px;padding:0 16px 12px;align-items:end">'+pickAdd37('map5h_'+M.key,'Find '+M.headLbl.toLowerCase(),H.map(x=>[x.kode,x.kode+' - '+(x.nama||'')]))+B('Open','map5go',{sm:1,r:M.key,i:'srch'})+'</div></section>';
 const segB=['Active','Inactive','All'].map(s=>'<button class="'+(st===s?'on':'')+'" data-act="map5st" data-r="'+M.key+'" data-id="'+s+'">'+s+'</button>').join('');
 const bulk=M.map&&sel.size?'<span class="chip">'+sel.size+' selected</span>'+(may('Edit')?B('Make Inactive','map5bulk',{sm:1,r:M.key,id:'Inactive'})+B('Make Active','map5bulk',{sm:1,r:M.key,id:'Active'}):'')+(may('Delete')?B('Delete','map5bulk',{sm:1,d:1,r:M.key,id:'Delete',i:'trash'}):''):'';
 const add=may(M.map?'Add':'Edit')&&h.kode?'<div class="row" style="gap:8px;align-items:end">'+pickAdd37('map5a_'+M.key,M.childLbl+' to add',cand)+B(M.map?'Add':'Move here','map5add',{sm:1,p:1,i:'plus',r:M.key})+'</div>':'';
 const rows=L.map(x=>{const c=childOf5(M,x)||{},s=stOf5(M,x),id=String(x.id);
  return '<tr>'+(M.map?'<td style="width:1%"><input type="checkbox" data-act="map5ck" data-r="'+M.key+'" data-id="'+esc5(id)+'"'+(sel.has(id)?' checked':'')+' aria-label="Select '+esc5(c.kode||x[M.ck])+'"></td>':'')+
   '<td class="mut">'+esc5(c.kode||x[M.ck])+'</td><td>'+esc5(c.nama||'')+'</td>'+(M.cols||[]).map(k=>'<td>'+k[1](c,x)+'</td>').join('')+'<td>'+chipFor(s)+'</td><td class="num small">'+esc5(x.created_at||'')+'</td>'+
   (M.map?'<td style="width:1%;white-space:nowrap">'+(may('Edit')?B(s==='Inactive'?'Make Active':'Make Inactive','map5one',{sm:1,r:M.key,id:id+'|'+(s==='Inactive'?'Active':'Inactive')}):'')+
    (may('Delete')?'<button class="icb del" data-act="map5one" data-r="'+M.key+'" data-id="'+esc5(id)+'|Delete" aria-label="Delete '+esc5(c.kode||x[M.ck])+'">'+ic('trash',15)+'</button>':'')+'</td>':'')+'</tr>'});
 const head2=(M.map?['']:[]).concat(['Code',M.childLbl]).concat((M.cols||[]).map(k=>k[0])).concat(['Status','Created']).concat(M.map?['']:[]);
 const list='<section class="card" style="overflow:hidden"><div class="tbar" style="background:var(--ps)"><div><b>'+esc5(M.title)+'</b><div class="mut small">'+esc5(M.sub)+'</div></div><span class="mut small">'+all.length+' in total</span></div>'+
  '<div class="tbar" style="flex-wrap:wrap;gap:8px"><div class="seg sm">'+segB+'</div><label class="sin">'+ic('srch',16)+'<input data-map5q="'+M.key+'" value="'+esc5(P.q||'')+'" placeholder="Search '+esc5(M.childLbl.toLowerCase())+'…" aria-label="Search"></label>'+bulk+'<span style="flex:1"></span>'+add+'</div>'+
  tbl(head2,rows,h.kode?'No '+M.childLbl.toLowerCase()+' '+(st==='All'?'':st.toLowerCase()+' ')+'for this '+M.headLbl.toLowerCase()+'.':'No '+M.headLbl.toLowerCase()+' yet.')+'</section>';
 return head+list}
const M5=k=>MAPS5[k];
ACT.map5nav=(d,b)=>{const M=M5(b.dataset.r),P=ms5(M.key),H=heads5(M),i=H.findIndex(x=>x.kode===P.h),n=H[Math.max(0,Math.min(H.length-1,i+(+d)))];if(n){P.h=n.kode;P.sel=[];render()}};
ACT.map5go=(id,b)=>{const M=M5(b.dataset.r),v=(document.getElementById('f_map5h_'+M.key)||{}).value;if(!v){toast('Choose a '+M.headLbl.toLowerCase()+' first.');return}const P=ms5(M.key);P.h=v;P.sel=[];render()};
ACT.map5st=(s,b)=>{const P=ms5(b.dataset.r);P.st=s;P.sel=[];render()};
ACT.map5ck=(id,b)=>{const P=ms5(b.dataset.r),s=new Set(P.sel||[]);if(s.has(id))s.delete(id);else s.add(id);P.sel=[...s];render()};
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.map5q)return;const P=ms5(t.dataset.map5q);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=t.value;render();const el=document.querySelector('[data-map5q="'+t.dataset.map5q+'"]');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},250)});
const run5=(M,msg,jobs,ok)=>srvWork(msg,async()=>{const err=[];for(const j of jobs){try{await j()}catch(e){err.push([].concat((e.errors||{}).status||[])[0]||e.message)}}
  await srvLoad(M.map||M.child);return ()=>{ms5(M.key).sel=[];render();if(err.length)srvInfo('Not everything was saved',[...new Set(err)]);else toast(ok)}}).then(f=>f&&f());
ACT.map5add=(id,b)=>{const M=M5(b.dataset.r),P=ms5(M.key),v=(document.getElementById('f_map5a_'+M.key)||{}).value;if(!v){toast('Choose a '+M.childLbl.toLowerCase()+' first.');return}
 if(M.map)run5(M,'Adding…',[()=>sapi('POST','masters',{collection:M.map,status:'Active',data:{[M.pk]:P.h,[M.ck]:v}})],(nm5(M.child,v)||v)+' added.');
 else{const c=(DB[M.child]||[]).find(x=>x.kode===v);if(!c)return;run5(M,'Saving…',[()=>sapi('PUT','masters/'+c.id,{version:c.__v,status:c.aktif==='Inactive'?'Inactive':'Active',data:{[M.field]:P.h}})],(c.nama||v)+' moved to '+(nm5(M.head,P.h)||P.h)+'.')}};
const job5=(M,x,what)=>what==='Delete'?()=>sapi('POST','masters/'+x.id+'/delete',{version:x.__v}):()=>sapi('PUT','masters/'+x.id,{version:x.__v,status:what,data:{}});
const ask5=(M,L,what)=>{if(!L.length)return;if(what!=='Delete'){run5(M,'Saving…',L.map(x=>job5(M,x,what)),L.length+' made '+what.toLowerCase()+'.');return}
 A5.pend={M,L};openModal({k:'confirm',t:'Delete '+L.length+' mapping(s)?',b:'A mapping that active employees use is not deleted; make it Inactive later instead.',ok:'Delete',act:'map5delok',d:1,i:'trash'})};
ACT.map5delok=()=>{const p=A5.pend;A5.pend=null;S.modal=null;if(p)run5(p.M,'Deleting…',p.L.map(x=>job5(p.M,x,'Delete')),p.L.length+' deleted.')};
ACT.map5one=(id,b)=>{const M=M5(b.dataset.r),[x_,what]=String(id).split('|'),x=(DB[M.map]||[]).find(y=>String(y.id)===x_);if(x)ask5(M,[x],what)};
ACT.map5bulk=(what,b)=>{const M=M5(b.dataset.r),s=new Set(ms5(M.key).sel||[]);ask5(M,(DB[M.map]||[]).filter(x=>s.has(String(x.id))&&(what==='Delete'||stOf5(M,x)!==what)),what)};
A5.map=(M)=>{MAPS5[M.key]=M;BWV[M.key]=route=>mapPage5(route,M)};

const city5=c=>esc5(nm5('/kota',c.kode_kota)||c.kode_kota||'');
A5.map({key:'coloc5',title:'Company Location',sub:'Payroll locations allowed for this company (New Employee accepts only these). One location can belong to several companies.',head:'/perusahaan',headLbl:'Company',child:'/lokasi',childLbl:'Location',
 map:'/detail_perusahaan',pk:'kode_perusahaan',ck:'kode_lokasi',cols:[['City',city5],['Location Group',c=>esc5(nm5('/lokasi_group',c.kode_lokasi_grup))],['Location Type',c=>esc5(nm5('/tipe_lokasi',c.kode_tipe_lokasi))]]});
A5.map({key:'orgloc5',title:'Organization by Location',sub:'Locations where this organization works (old HRIS trn_department). PCN offers the organizations of the work location.',head:'/department',headLbl:'Organization',child:'/lokasi',childLbl:'Location',
 map:'/trn_department',pk:'kode_department',ck:'kode_lokasi',cols:[['City',city5],['Location Group',c=>esc5(nm5('/lokasi_group',c.kode_lokasi_grup))]]});
A5.map({key:'bgmem5',title:'Group Member',sub:'Companies of this business group. "Move here" changes the business group of a company.',head:'/group_bisnis',headLbl:'Business Group',child:'/perusahaan',childLbl:'Company',field:'kode_grup_bisnis',
 cols:[['Business Unit',c=>esc5(cn5('/unit_bisnis',c.kode_unit_bisnis))],['Address',c=>esc5(c.alamat||'')],['City',city5]]});
{const W=BWS['/company_design'];if(W){W.tasks=W.tasks.map(t=>t[1]==='/detail_perusahaan'?['Company Location','coloc5']:t);const i=W.tasks.findIndex(t=>t[1]==='/group_bisnis');if(!W.tasks.some(t=>t[1]==='bgmem5'))W.tasks.splice(i<0?W.tasks.length:i+1,0,['Business Group Member','bgmem5'])}}
{const W=BWS['/organization_design'];if(W&&!W.tasks.some(t=>t[1]==='orgloc5')){const i=W.tasks.findIndex(t=>t[1]==='/department');W.tasks.splice(i<0?W.tasks.length:i+1,0,['Organization by Location','orgloc5'])}}

/* ---------- A5-14: Location State / Province and Country follow the city ---------- */
const place5=city=>{const k=refFind('/kota',city)||(DB['/kota']||[]).find(x=>x.kode===city)||{},p=(DB['/provinsi']||[]).find(x=>x.kode===k.kode_provinsi)||{};
 return {prov:p.nama||'',land:nm5('/negara',p.kode_negara)||p.nama_negara||''}};
const fix5=()=>{const D=S.drawer;if(!D||D.r!=='/lokasi')return;const fm=document.getElementById('frm');if(!fm||!fm.elements)return;const c=fm.elements.kode_kota,pv=fm.elements.provinsi,ng=fm.elements.negara;if(!pv&&!ng)return;
 const x=place5(c?c.value:'');[[pv,x.prov,'State / Province'],[ng,x.land,'Country']].forEach(([el,v,l])=>{if(!el)return;el.readOnly=true;el.tabIndex=-1;el.classList.add('lk');el.value=v;el.title=l+' comes from the city (Master City)';
  const lb=el.closest&&el.closest('label');if(lb&&!lb.querySelector('.lkn5'))lb.insertAdjacentHTML('beforeend','<span class="lkn lkn5">From the city (Master City)</span>')})};
{const _r=render;render=function(){_r.apply(this,arguments);fix5()}}
['change','click','input'].forEach(ev=>document.addEventListener(ev,e=>{if(S.drawer&&S.drawer.r==='/lokasi'&&e.target&&e.target.closest&&e.target.closest('#frm'))setTimeout(fix5,0)}));
if(typeof window!=='undefined')window.A5=A5;
}

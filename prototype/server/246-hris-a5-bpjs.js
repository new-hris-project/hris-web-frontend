/* ===== BPJS Kesehatan / BPJS TK Membership findings A5-41, A5-43 (the user 19-12-2026) =====
   A5-41: in Add, the Template and the BU (Provider) / NPP fill themselves from the mapping (Template members and BU members) as
   soon as the employee is chosen, not only on Save; a value typed by hand is kept.
   A5-43: the choices of Reason when not a member (BPJS Kesehatan), Template and BU / NPP show "code - description", not the code only. */
{
 const XMBK=['xmbadd','xmbsave'];
 const isMb=Mo=>Mo&&Mo.k==='pmf'&&XMBK.includes(Mo.act)&&Mo.ctx&&XMB[Mo.ctx.r];
 /* A5-43: every option of the code lists gets its name */
 const named=Mo=>{const M=XMB[Mo.ctx.r];[['code',M.tpl],['registration_code',M.bu],['reason_code',M.reason]].forEach(([k,c])=>{if(!c)return;const el=document.getElementById('f_'+k);if(!el||el.tagName!=='SELECT')return;
  [...el.options].forEach(o=>{if(o.value&&o.textContent===o.value)o.textContent=xMbNm(c,o.value)})})};
 /* A5-41: the mapping of the chosen employee fills an empty (or still automatic) Template and BU */
 const fill=Mo=>{if(Mo.act!=='xmbadd')return;const el=document.getElementById('f_emp'),nik=el&&el.value;if(!nik||Mo.ctx.mapFor===nik)return;const e=empBy(nik);if(!e)return;
  Mo.ctx.mapFor=nik;const M=XMB[Mo.ctx.r];
  xMbMap(M,e).then(m=>{if(S.modal!==Mo||Mo.ctx.mapFor!==nik)return;Mo.ctx.map=m;const auto=Mo.ctx.auto||(Mo.ctx.auto={});
   [['code',m.code],['registration_code',m.registration_code]].forEach(([k,v])=>{const f=document.getElementById('f_'+k);if(!f)return;const cur=f.value;
    if(k==='registration_code'){const mem=document.getElementById('f_is_member');if(mem&&mem.value==='No')return}
    if(v&&(cur===''||cur===auto[k])){f.value=v;auto[k]=v;Mo.vals=Object.assign(Mo.vals||{},{emp:nik,[k]:v});f.dispatchEvent(new Event('change',{bubbles:true}))}});
   const sub=document.querySelector('#mdt + p');if(sub)sub.innerHTML=xMbSub(M,m)+(m.code||m.registration_code?' Filled from the mapping of '+esc(e.nik)+'; you can change them.':'')})};
 const _r=render;render=function(){const x=_r.apply(this,arguments);const Mo=S.modal;if(isMb(Mo)){named(Mo);fill(Mo)}return x};
 document.addEventListener('change',ev=>{const Mo=S.modal,t=ev.target;if(!isMb(Mo)||!t||!t.closest||!t.closest('#pmff'))return;if(t.id==='f_emp'||t.name==='emp')setTimeout(()=>fill(Mo),0)},true);
}
/* A5-40: the Excel of BPJS Premium also has, per employee, the BU / NPP and the Template of BPJS TK and BPJS Kesehatan, the job
   attributes, the BPJS TK and BPJS Kesehatan member numbers and the number of additional family members of BPJS Kesehatan.
   The memberships are those in force on the last day of the month (the last one also when it ended earlier that month). */
{
 const _bpexp=ACT.bpexp;
 ACT.bpexp=()=>{const p=pst('/bpjs_premium').per;if(!p||typeof SRV==='undefined'||!SRV.ready)return _bpexp();
  const end=new Date(+p.slice(0,4),+p.slice(5,7),0),day=p+'-'+String(end.getDate()).padStart(2,'0');
  srvWork('Preparing the Excel…',async()=>{let A={},F={};try{[A,F]=await Promise.all([sapi('GET','employees/assignments?kinds=BPJS_EMPLOYMENT,BPJS_HEALTH&latest=1&date='+day),sapi('GET','employees/bpjs-family-counts').catch(()=>({}))])}
   catch(x){return ()=>toast(esc(x.message),'err')}
   const tk=A.BPJS_EMPLOYMENT||{},kes=A.BPJS_HEALTH||{},nm=(c,k)=>k?xMbNm(c,k):'';
   const H=['Employee ID','Name','Company','Work Location','Payroll Location','Organization','Job Title','Job Level','Employment Type','NPP BPJS TK','BPJS TK Template','No BPJS TK',
    'BU BPJS Kesehatan','BPJS Kesehatan Template','No BPJS Kesehatan','Additional Family BPJS Kesehatan','Wage Base','JKK','JKM','JHT Company','JHT Employee','JP Company','JP Employee','Kesehatan Company','Kesehatan Employee'];
   const R=bpjsRows(p).map(x=>{const e=empBy(x.nik)||{},t=tk[x.nik]||{},k=kes[x.nik]||{};
    return [x.nik,x.nama,e.kode_perusahaan||'',e.kode_lokasi_fisik||'',e.kode_lokasi_payroll||'',e.department||'',e.posisi||'',e.tingkat_jabatan||e.kode_tingkat_jabatan||'',e.tipe_karyawan||'',
     nm('/npp_bpjs_tk',t.registration_code),nm('/bpjs_tk',t.code),t.member_no||'',nm('/npp_bpjs_kes',k.registration_code),nm('/bpjs_kesehatan',k.code),k.member_no||'',(F||{})[x.nik]||0,
     x.base,x.jkk,x.jkm,x.jhtC,x.jhtE,x.jpC,x.jpE,x.kesC,x.kesE]});
   return ()=>offerCsv('Rincian Iuran BPJS '+p,toCsv(H,R),{text:['Employee ID','No BPJS TK','No BPJS Kesehatan','NPP BPJS TK','BU BPJS Kesehatan']})}).then(f=>f&&f())};
}
/* A5-46 / A5-41 / A5-13: BPJS TK Template › Members (company + payroll location + employment type) and BPJS Kesehatan Template ›
   Members (company + job level), as the old mst_bpjs_tk_detail / mst_bpjs_kes_detail. New Employee and the Membership form take the
   template of the combination that matches (server: BpjsTemplates); an empty list = any. One combination has one template. */
{
 const TM={'/bpjs_tk':{key:'bpjsTkTplMem',cols:[['co','Company','/perusahaan'],['loc','Payroll Location','/lokasi'],['typ','Employment Type','/tipe_karyawan']]},
  '/bpjs_kesehatan':{key:'bpjsKesTplMem',cols:[['co','Company','/perusahaan'],['lvl','Job Level','/tingkat_jabatan']]}};
 Object.keys(TM).forEach(r=>{XSET[r]=(XSET[r]||[]).concat(TM[r].key)});
 const rows=k=>DB[k]=Array.isArray(DB[k])?DB[k]:[];
 const act=c=>refRows(c).filter(x=>(x.aktif||x.status||'Active')==='Active');
 const nms=(c,L)=>L&&L.length?L.map(k=>esc(k+' · '+(nmOf(c,k)||''))).join(', '):'<span class="mut">any</span>';
 const card246=r=>{const N=TM[r],P=pst(r),T=act(r);if(!T.length)return '';
  const sel=T.some(x=>x.kode===P.tm246)?P.tm246:T[0].kode;P.tm246=sel;const ed=canBtn(r,'Edit'),M=rows(N.key),mine=M.map((m,i)=>[m,i]).filter(([m])=>m.tpl===sel);
  const q=(P.tq246||'').toLowerCase(),pg=Math.max(0,P.tp246||0),hit=mine.filter(([m])=>!q||N.cols.some(([k,,c])=>(m[k]||[]).some(x=>(x+' '+(nmOf(c,x)||'')).toLowerCase().includes(q)))),
   per=25,top=Math.min(pg,Math.max(0,Math.ceil(hit.length/per)-1)),shown=hit.slice(top*per,top*per+per);
  const tbl='<div class="tblw"><table class="tbl"><thead><tr>'+N.cols.map(c=>'<th>'+c[1]+'</th>').join('')+(ed?'<th></th>':'')+'</tr></thead><tbody>'+
   (shown.length?shown.map(([m,i])=>'<tr>'+N.cols.map(([k,,c])=>'<td>'+nms(c,m[k])+'</td>').join('')+(ed?'<td>'+B('Remove','tm246del',{sm:1,i:'trash',id:r+'|'+i})+'</td>':'')+'</tr>').join('')
    :'<tr><td colspan="'+(N.cols.length+1)+'" class="mut">No combination yet. Without combinations of any template the old default stays.</td></tr>')+'</tbody></table></div>'+
   (hit.length>per?'<div class="row small" style="gap:8px;margin-top:6px">'+B('Previous','tm246pg',{sm:1,id:r+'|'+(top-1)})+'<span>Page '+(top+1)+' of '+Math.ceil(hit.length/per)+' · '+hit.length+' combination(s)</span>'+B('Next','tm246pg',{sm:1,id:r+'|'+(top+1)})+'</div>':'');
  const add=ed?'<div>'+B('Add Member','tm246add',{sm:1,p:1,i:'plus',id:r})+'</div>':'';
  const pick='<label class="row small" style="gap:6px"><b>Template</b><select data-chg="tm246sel" data-r="'+r+'" data-keep>'+T.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+(x.nama?' · '+x.nama:''))+'</option>').join('')+'</select></label>';
  return '<div style="margin-top:16px">'+card('Members of '+esc(nmOf(r,sel)||sel),mine.length+' combination(s) · the template of an employee is the one whose combination matches '+N.cols.map(c=>c[1].toLowerCase()).join(', '),
   '<div style="padding:12px 16px;display:grid;gap:12px"><input type="search" placeholder="Search code or name" value="'+esc(P.tq246||'')+'" data-chg="tm246q" data-r="'+r+'" style="max-width:280px">'+tbl+add+'</div>',pick)+'</div>'};
 CHG.tm246sel=el=>{const P=pst(el.dataset.r);P.tm246=el.value;P.tp246=0;render()};
 CHG.tm246q=el=>{const P=pst(el.dataset.r);P.tq246=el.value;P.tp246=0;render()};
 ACT.tm246pg=id=>{const [r,n]=String(id).split('|');pst(r).tp246=Math.max(0,+n||0);render()};
 ACT.tm246del=id=>{const [r,i]=String(id).split('|');if(!TM[r])return;rows(TM[r].key).splice(+i,1);save();render()};
 /* A5-46: Add Member with the shared 3-step picker (MPICK, A5-22) */
 ACT.tm246add=r=>{const N=TM[r],tpl=pst(r).tm246;if(typeof MPICK==='undefined'){toast('The member picker is not loaded.');return}
  const st={co:{k:'co',l:'Company',rows:()=>MPICK.co(),any:true},loc:{k:'loc',l:'Payroll Location',rows:s=>MPICK.loc(s.co),any:true},typ:{k:'typ',l:'Employment Type',rows:()=>MPICK.typ(),any:true},lvl:{k:'lvl',l:'Job Level',rows:()=>MPICK.lvl(),any:true}};
  MPICK.open({t:'Add Member · '+tpl,sub:'Choose the combination step by step; a step left empty means any.',steps:N.cols.map(([k])=>st[k]),
   done:sel=>{const m={tpl};N.cols.forEach(([k])=>m[k]=sel[k]||[]);if(N.cols.every(([k])=>!m[k].length)){toast('Choose at least one code.');return}rows(N.key).push(m);save();render()}})};
 Object.keys(TM).forEach(r=>{const own=SRVX[r];const me=p=>{const st=xSetLoad(p);if(st==='wait')return srvWait(p);if(st==='err')return ph(srvName(p),'')+'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>';
  let h;if(own)h=own(p);else{delete SRVX[p];try{h=page(p)}finally{SRVX[p]=me}}return h+card246(p)+(window.wb246?window.wb246(p):'')};SRVX[r]=me});
}
/* A5-44 (the user 19-12-2026, corrected): BPJS Kesehatan Membership: Reason only for Member = No, and required then (the field is
   cleared and locked for Member = Yes); an End of Membership, typed here or set by a termination, needs no reason. Member No may
   stay empty, with a warning when Member = Yes. The server refuses the same (EmployeeRecordController). */
{
 const isMb=Mo=>Mo&&Mo.k==='pmf'&&['xmbadd','xmbsave'].includes(Mo.act)&&Mo.ctx&&XMB[Mo.ctx.r];
 const note=(id,cls,txt)=>{const f=document.getElementById(id),lab=f&&(f.closest('label')||f.parentElement);if(!lab)return;let n=lab.querySelector('.'+cls);
  if(!txt){if(n)n.remove();return}if(!n){n=document.createElement('span');n.className=cls+' small';n.style.cssText='display:block;margin-top:4px';lab.appendChild(n)}n.textContent=txt};
 const hint=Mo=>{const M=XMB[Mo.ctx.r],v=id=>{const f=document.getElementById(id);return f?String(f.value||''):''};
  const no=v('f_is_member')==='No',rs=document.getElementById('f_reason_code');
  if(M.reason&&rs){if(!no&&rs.value!==''){rs.value='';rs.dispatchEvent(new Event('change',{bubbles:true}))}rs.disabled=!no}
  if(M.reason)note('f_reason_code','a544r',no?'Required: why the employee is not registered.':'Only for Member = No.');
  note('f_member_no','a544m',!no&&v('f_member_no')===''?'Warning: no Member No yet. It can be filled later.':'')};
 const _r=render;render=function(){const x=_r.apply(this,arguments);const Mo=S.modal;if(isMb(Mo))hint(Mo);return x};
 ['change','input'].forEach(ev=>document.addEventListener(ev,e=>{const Mo=S.modal,t=e.target;if(isMb(Mo)&&t&&t.closest&&t.closest('#pmff'))hint(Mo)},true));
}
/* A5-42 / A5-47 (the user 19-12-2026): BU BPJS Kesehatan / NPP BPJS TK › Members as a list per BU (as A5-22/23): one row per
   combination with Company, Work Location, Payroll Location and Job Level as "code - name" (empty = any), a search, pages of
   25, Remove, and Add Member with the shared 3-step picker (MPICK). Replaces the card of check boxes of 172. The settings
   nppKesMem / nppTkMem and the server checks do not change. */
{
 const NM={'/npp_bpjs_tk':{key:'nppTkMem',steps:()=>[{k:'co',l:'Company',rows:()=>MPICK.co(),any:true},{k:'loc',l:'Work Location',rows:s=>MPICK.loc(s.co),any:true},{k:'lvl',l:'Job Level',rows:()=>MPICK.lvl(),any:true}]},
  '/npp_bpjs_kes':{key:'nppKesMem',steps:()=>[{k:'co',l:'Company',rows:()=>MPICK.co(),any:true},{k:'lvl',l:'Job Level',rows:()=>MPICK.lvl(),any:true}]}};
 const rows=k=>DB[k]=Array.isArray(DB[k])?DB[k]:[];
 const COLS=[['co','Company','/perusahaan'],['loc','Work Location','/lokasi'],['ploc','Payroll Location','/lokasi'],['lvl','Job Level','/tingkat_jabatan']];
 const txt=(c,L)=>!L||!L.length?'<span class="mut">any</span>':L.slice(0,6).map(k=>esc(k+' - '+(nmOf(c,k)||''))).join('<br>')+(L.length>6?'<br><span class="mut small">+'+(L.length-6)+' more</span>':'');
 const list=r=>{const N=NM[r],P=pst(r),q0=(P.bq246||'').toLowerCase(),B_=refRows(r).filter(x=>(x.aktif||x.status||'Active')==='Active').filter(x=>!q0||(x.kode+' '+(x.nama||'')+' '+(x.kode_perusahaan||'')).toLowerCase().includes(q0));
  const sel=B_.some(x=>x.kode===P.nmk)?P.nmk:(B_[0]||{}).kode;P.nmk=sel;const bu=B_.find(x=>x.kode===sel)||{},ed=canBtn(r,'Edit'),M=rows(N.key);
  const mine=M.map((m,i)=>[m,i]).filter(([m])=>sel&&m.npp===sel),q=(P.mq246||'').toLowerCase(),hit=mine.filter(([m])=>!q||COLS.some(([k,,c])=>(m[k]||[]).some(x=>(x+' '+(nmOf(c,x)||'')).toLowerCase().includes(q))));
  const per=25,pages=Math.max(1,Math.ceil(hit.length/per)),pg=Math.min(Math.max(1,+P.mp246||1),pages),shown=hit.slice((pg-1)*per,pg*per);
  const head='<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search BU or company" value="'+esc(P.bq246||'')+'" data-chg="bq246" data-r="'+r+'" style="max-width:220px">'+
   '<select data-chg="nmsel" data-r="'+r+'" data-keep>'+B_.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||'')+' · '+(x.kode_perusahaan||''))+'</option>').join('')+'</select>'+
   '<input type="search" placeholder="Search in the members" value="'+esc(P.mq246||'')+'" data-chg="mq246" data-r="'+r+'" style="max-width:220px">'+(ed&&sel?B('Add Member','mb246add',{sm:1,p:1,i:'plus',id:r}):'')+'</div>';
  const tbl='<div class="tblw"><table class="tbl"><thead><tr><th>#</th>'+COLS.map(c=>'<th>'+c[1]+'</th>').join('')+(ed?'<th></th>':'')+'</tr></thead><tbody>'+
   (shown.length?shown.map(([m,i],n)=>'<tr><td>'+((pg-1)*per+n+1)+'</td>'+COLS.map(([k,,c])=>'<td>'+txt(c,m[k])+'</td>').join('')+(ed?'<td>'+B('Remove','mb246del',{sm:1,i:'trash',id:r+'|'+i})+'</td>':'')+'</tr>').join('')
    :'<tr><td colspan="6" class="mut">'+(sel?'No member yet.':'No BU found.')+'</td></tr>')+'</tbody></table></div>';
  const pgr=pages>1?'<div class="row small" style="gap:8px;align-items:center">'+B('Previous','mp246',{sm:1,id:r+'|'+(pg-1),dis:pg<=1})+'<span>Page '+pg+' of '+pages+' · '+hit.length+' row(s)</span>'+B('Next','mp246',{sm:1,id:r+'|'+(pg+1),dis:pg>=pages})+'</div>':'';
  return '<div style="margin-top:16px">'+card('Members of '+esc(bu.nama||sel||'—'),mine.length+' combination(s) · company of the BU: '+esc(bu.kode_perusahaan||'—')+' · an employee belongs to the BU whose row matches the most filled columns (empty = any)',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+head+tbl+pgr+'</div>')+'</div>'};
 CHG.bq246=el=>{const P=pst(el.dataset.r);P.bq246=el.value;P.mp246=1;render()};
 CHG.mq246=el=>{const P=pst(el.dataset.r);P.mq246=el.value;P.mp246=1;render()};
 ACT.mp246=id=>{const [r,n]=String(id).split('|');pst(r).mp246=+n||1;render()};
 ACT.mb246del=id=>{const [r,i]=String(id).split('|');if(!NM[r])return;rows(NM[r].key).splice(+i,1);save();render()};
 ACT.mb246add=r=>{const N=NM[r],npp=pst(r).nmk,bu=refRows(r).find(x=>x.kode===npp)||{};if(typeof MPICK==='undefined'){toast('The member picker is not loaded.');return}
  MPICK.open({t:'Add Member · '+(bu.nama||npp),sub:'Choose the combination step by step; a step left empty means any.',steps:N.steps(),pre:{co:bu.kode_perusahaan?[bu.kode_perusahaan]:[]},
   done:s=>{const m={npp,co:s.co||[],loc:s.loc||[],ploc:[],lvl:s.lvl||[]};if(r==='/npp_bpjs_kes')delete m.loc;rows(N.key).push(m);pst(r).mp246=1e6;save();render()}})};
 /* swap the card of 172 (check boxes) for the list; 172 swaps 59's card inside page() the same way */
 const _pg=page;page=function(){const h=_pg.apply(this,arguments),r=S.v;if(typeof h!=='string'||!NM[r]||!SRVX[r])return h;
  const at=h.search(/data-act="nm172add"|data-chg="nm172"|data-chg="nmsel"/);if(at<0)return h;const a=h.lastIndexOf('<div style="margin-top:16px">',at);if(a<0)return h;
  const b=h.indexOf('<div style="margin-top:16px">',at);return h.slice(0,a)+list(r)+(b>0?h.slice(b):'')};
}
/* A5-46 formula (the user 19-12-2026, option a): BPJS TK Template › Wage Base = per salary template the salary items of the BPJS TK
   wage base (old mst_bpjs_tk_formula, e.g. I01+I07), from a month after the last processed salary payroll (migrated rows: 2027-01).
   No row = the BPJS base flags of the salary items, as before. Server: BpjsTemplates::checkFormula, Engine::bpjs. */
{
 const R='/bpjs_tk',K='bpjsTkFormula';XSET[R]=(XSET[R]||[]).concat(K);
 const rows=()=>DB[K]=Array.isArray(DB[K])?DB[K]:[];
 const act=c=>refRows(c).filter(x=>(x.aktif||x.status||'Active')==='Active');
 const nm=(c,k)=>esc(k+(nmOf(c,k)?' · '+nmOf(c,k):''));
 const wbCard=r=>{if(XSETV.st[r]!=='ok')return '';const P=pst(r),tpl=P.tm246;if(!tpl)return '';const ed=canBtn(r,'Edit');
  const mine=rows().map((m,i)=>[m,i]).filter(([m])=>m.tpl===tpl).sort((a,b)=>(a[0].sal+a[0].from).localeCompare(b[0].sal+b[0].from));
  const tbl='<div class="tblwrap"><table class="tbl"><thead><tr><th>Salary Template</th><th>Salary Items of the Wage Base</th><th>From</th>'+(ed?'<th></th>':'')+'</tr></thead><tbody>'+
   (mine.length?mine.map(([m,i])=>'<tr><td>'+nm('/template_gaji',m.sal)+'</td><td>'+(m.items||[]).map(c=>nm('/komponen_gaji',c)).join(', ')+'</td><td>'+esc(m.from||'')+'</td>'+
    (ed?'<td>'+B('Remove','wb246del',{sm:1,i:'trash',id:i})+'</td>':'')+'</tr>').join(''):'<tr><td colspan="4" class="mut">No row: the wage base takes the salary items whose BPJS Base is Yes.</td></tr>')+'</tbody></table></div>';
  const inc=act('/komponen_gaji').filter(x=>(x.iod||'Income')==='Income');
  const add=ed?'<div class="card" style="padding:12px 16px;display:grid;gap:10px"><b>Add row</b><div class="row" style="gap:12px;flex-wrap:wrap">'+
   '<label class="lbl"><span>Salary Template</span><select id="wb246sal"><option value="">Choose…</option>'+act('/template_gaji').map(x=>'<option value="'+esc(x.kode)+'">'+nm('/template_gaji',x.kode)+'</option>').join('')+'</select></label>'+
   '<label class="lbl"><span>From (payroll month)</span><input type="month" id="wb246from"></label></div>'+
   '<div class="lbl"><span>Salary Items</span><div style="max-height:180px;overflow:auto;border:1px solid var(--line,#ddd);border-radius:8px;padding:6px 10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:2px 12px">'+
   inc.map(x=>'<label class="small"><input type="checkbox" class="wb246it" value="'+esc(x.kode)+'"'+(x.kode==='I01'?' checked':'')+'> '+nm('/komponen_gaji',x.kode)+'</label>').join('')+'</div></div>'+
   '<div>'+B('Add and save','wb246add',{sm:1,p:1,i:'plus'})+'</div></div>':'';
  return '<div style="margin-top:16px">'+card('Wage Base of '+esc(tpl),'BPJS TK (JHT, JKK, JKM, JP) wage base per salary template; a processed or migrated month is not calculated again',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+tbl+add+'</div>')+'</div>'};
 ACT.wb246del=i=>{rows().splice(+i,1);save();render()};
 ACT.wb246add=()=>{const sal=(document.getElementById('wb246sal')||{}).value||'',from=(document.getElementById('wb246from')||{}).value||'',
   items=[...document.querySelectorAll('.wb246it:checked')].map(x=>x.value);
  if(!sal){toast('Choose the salary template.');return}if(!from){toast('Choose the From month.');return}if(!items.length){toast('Choose at least one salary item.');return}
  rows().push({tpl:pst(R).tm246,sal,items,from});save();render()};
 window.wb246=p=>p===R?wbCard(p):'';
}

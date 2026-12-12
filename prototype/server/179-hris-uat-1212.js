/* ===== The user's answers of 12-12-2026 =====
   1. Loan Type › Allowed Locations / Allowed Job Levels: a loan type may be limited to work locations and job levels (empty =
      any). The server refuses a loan of an employee outside them at save and upload (LoanModule::problems).
   2. Business Group › BPC rules: the leave travel allowance counts the living family members when the Payroll Policy says
      "Employee and living family (Business Group)": spouse (Yes/No), parents (No/Yes), maximum children and the age limit of a
      child in years (empty = no limit).
   3. Salary Template › Members: rows of company, work location and employment type (none ticked = any; the row that matches
      the most ticked lists wins). New Employee takes the template of the row (setting salTplMem). */
{
 const ck179=(t,k,i,R,on,ed,chg)=>'<div class="lbl"><span>'+t+' <span class="mut small">(none ticked = any)</span></span><div class="cks" style="max-height:180px;overflow:auto">'+
  R.map(x=>'<label><input type="checkbox" data-chg="'+chg+'" data-i="'+i+'" data-k="'+k+'" value="'+esc(x[0])+'"'+(on.includes(x[0])?' checked':'')+(ed?'':' disabled')+'> '+esc(x[1])+'</label>').join('')+'</div></div>';
 const opts=r=>refRows(r).filter(x=>(x.aktif||x.status||'Active')!=='Inactive').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);
 const list=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean);

 /* ---- 2. Business Group: the BPC rules in the form ---- */
 {const c=CFG['/group_bisnis'];if(c&&!c.F.some(f=>f.k==='bpc_spouse'))c.F.push(...pform('BPC spouse counted#bpc_spouse:sel=Yes,No|BPC parents counted#bpc_parents:sel=No,Yes|BPC maximum children (empty = no limit)#bpc_child_max:num|BPC child counts below this age in years (empty = no limit)#bpc_child_age:num'))}

 /* ---- 1. Loan Type › Allowed Locations / Job Levels (card under the list) ---- */
 const LT='/tipe_pinjaman',ltKey=t=>t.kode;
 const lt179=route=>{const P=pst(route),T=(DB[LT]||[]).filter(t=>(t.aktif||t.status||'Active')!=='Inactive');if(!T.length)return '';
  const sel=T.some(t=>ltKey(t)===P.ltk)?P.ltk:ltKey(T[0]);P.ltk=sel;const t=T.find(x=>ltKey(x)===sel)||{},ed=canBtn(LT,'Edit');
  if(!P.ltv||P.ltv.k!==sel)P.ltv={k:sel,loc:list(t.allowed_locations),lvl:list(t.allowed_levels)};
  const pick='<label class="row small" style="gap:6px"><b>Loan Type</b><select data-chg="lt179sel" data-keep>'+T.map(x=>'<option value="'+esc(ltKey(x))+'"'+(ltKey(x)===sel?' selected':'')+'>'+esc(ltKey(x)+' · '+(x.nama||''))+'</option>').join('')+'</select></label>';
  return '<div style="margin-top:16px">'+card('Who may take '+esc(t.nama||sel),(P.ltv.loc.length?P.ltv.loc.length+' location(s)':'any location')+' · '+(P.ltv.lvl.length?P.ltv.lvl.length+' job level(s)':'any job level')+' · a loan of an employee outside them is refused at save and upload',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+ck179('Allowed Work Locations','loc',0,opts('/lokasi'),P.ltv.loc,ed,'lt179')+ck179('Allowed Job Levels','lvl',0,opts('/tingkat_jabatan'),P.ltv.lvl,ed,'lt179')+
   (ed?'<div>'+B('Save','lt179save',{sm:1,p:1,i:'check'})+'</div>':'')+'</div>',pick)+'</div>'};
 CHG.lt179sel=el=>{const P=pst(LT);P.ltk=el.value;P.ltv=null;render()};
 CHG.lt179=el=>{const P=pst(LT);if(!P.ltv)return;const s=new Set(P.ltv[el.dataset.k]);el.checked?s.add(el.value):s.delete(el.value);P.ltv[el.dataset.k]=[...s]};
 ACT.lt179save=()=>{const P=pst(LT),old=(DB[LT]||[]).find(x=>ltKey(x)===(P.ltv&&P.ltv.k));if(!old)return;
  const r=Object.assign({},old,{allowed_locations:P.ltv.loc.join(','),allowed_levels:P.ltv.lvl.join(',')});
  srvWork('Saving on the server…',async()=>{let x;try{x=await srvSend(LT,r,old,srvId())}catch(e){return ()=>toast(e.message||'Could not save.','err')}
   if(!srvPut(LT,x))await srvLoad(LT);return ()=>{P.ltv=null;render();toast('Saved.')}}).then(f=>f&&f())};

 /* ---- 3. Salary Template › Members ---- */
 const ST='/template_gaji',KEY='salTplMem';XSET[ST]=[KEY];
 const rows=()=>DB[KEY]=Array.isArray(DB[KEY])?DB[KEY]:[];
 const st179=r=>{const P=pst(r),T=(DB[ST]||[]).filter(x=>(x.aktif||x.status||'Active')!=='Inactive');if(!T.length)return '';
  const sel=T.some(x=>x.kode===P.stk)?P.stk:T[0].kode;P.stk=sel;const ed=canBtn(r,'Edit'),t=T.find(x=>x.kode===sel)||{},M=rows();
  const mine=M.map((m,i)=>[m,i]).filter(([m])=>m.tpl===sel),CO=opts('/perusahaan'),LO=opts('/lokasi'),TY=opts('/tipe_karyawan');
  const one=([m,i],n)=>'<div class="card" style="padding:12px 16px;display:grid;gap:12px"><div class="row jb"><b>Combination '+(n+1)+'</b>'+(ed?B('Remove','st179del',{sm:1,i:'trash',id:i}):'')+'</div>'+
   ck179('Company','co',i,CO,m.co||[],ed,'st179')+ck179('Work Location','loc',i,LO,m.loc||[],ed,'st179')+ck179('Employment Type','typ',i,TY,m.typ||[],ed,'st179')+'</div>';
  return '<div style="margin-top:16px">'+card('Members of '+esc(t.nama||sel),mine.length+' combination(s) · New Employee takes the template of the combination that matches the most ticked lists; with no combination at all the template is chosen by hand',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+(mine.length?mine.map(one).join(''):'<div class="mut">No combination yet.</div>')+
   (ed?'<div class="row" style="gap:8px">'+B('Add combination','st179add',{sm:1,i:'plus',id:r})+B('Save combinations','st179save',{sm:1,p:1,i:'check'})+'</div>':'')+'</div>',
   '<label class="row small" style="gap:6px"><b>Template</b><select data-chg="st179sel" data-r="'+r+'" data-keep>'+T.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label>')+'</div>'};
 CHG.st179sel=el=>{pst(el.dataset.r).stk=el.value;render()};
 CHG.st179=el=>{const m=rows()[+el.dataset.i];if(!m)return;const s=new Set(m[el.dataset.k]||[]);el.checked?s.add(el.value):s.delete(el.value);m[el.dataset.k]=[...s]};
 ACT.st179add=r=>{rows().push({tpl:pst(r).stk,co:[],loc:[],typ:[]});render()};
 ACT.st179del=id=>{rows().splice(+id,1);render()};
 ACT.st179save=()=>{save();render()};

 /* the list pages keep their own screen; the cards come below them (Salary Template reads its setting first) */
 [[LT,lt179],[ST,st179]].forEach(([r,cardOf])=>{const own=SRVX[r];const me=p=>{
   if(p===ST){const st=xSetLoad(p);if(st==='wait')return srvWait(p);if(st==='err')return ph(srvName(p),'')+'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>'}
   let h;if(own)h=own(p);else{delete SRVX[p];try{h=page(p)}finally{SRVX[p]=me}}return typeof h==='string'&&!S.drawer?h+cardOf(p):h};SRVX[r]=me});

 /* New Employee: the salary template follows the members when they are set */
 {const c=typeof NEW!=='undefined'&&CFG[NEW];if(c)c.F.forEach(f=>{if(f.k==='salary_tpl')f.l='Salary Template (from Salary Template › Members when set)'})}
}

/* ---------- Individual Salary Changes upload: one header and its detail lines (the user, 12-12-2026: "1 ISC ada 1 header dan
 * ada detail") ----------
 * Sheet "Header": No, Employee ID, SK Number, Effective Date, Description - one row per salary change.
 * Sheet "Detail": No (of the header), Salary Item, New Amount - one row per item. The basic salary is a line with the basic item.
 * The lines are turned into the rows the one-sheet reader of 140 checks, so the checks and the saving stay the same; a change
 * is still saved as one transaction with its items. */
{const HH=['No (*)','Employee ID (*)','SK Number','Effective Date (dd-mm-yyyy) (*)','Description'],DH=['No (*)','Salary Item (Code) (*)','New Amount (number) (*)'];
 const _t=upTemplate;upTemplate=function(route){if(route!==SKR)return _t.apply(this,arguments);const xb=xlsxBuild;
  xlsxBuild=function(sheets){const cl=sheets.find(x=>x.name==='Code list'),o=(sheets[0]||{}).opt||{};
   const out=[{name:'Header',rows:[HH],opt:Object.assign({},o,{head:1,freeze:1,textCols:[0,1,2,3],widths:[8,16,22,22,40]})},{name:'Detail',rows:[DH],opt:Object.assign({},o,{head:1,freeze:1,textCols:[0,1],widths:[8,22,20]})}];
   if(cl){const rows=cl.rows.slice();rows[1]=['Sheet Header: one row per salary change (No, Employee ID, SK Number, Effective Date, Description). Sheet Detail: one row per salary item with the No of its header. SK Number empty: numbered by HRIS. Dates as dd-mm-yyyy.','',''];out.push(Object.assign({},cl,{rows}))}
   return xb.call(this,out)};
  try{return _t.apply(this,arguments)}finally{xlsxBuild=xb}};
 const _r=rvList;rvList=function(route,rows,book){if(route!==SKR||!book)return _r.apply(this,arguments);
  const name=n=>Object.keys(book).find(s=>s.trim().toLowerCase()===n),hs=name('header'),ds=name('detail');if(!hs||!ds)return _r.apply(this,arguments);
  const H=book[hs]||[],D=book[ds]||[];
  if(upMk(cellS((H[0]||[])[0]))!==upMk(HH[0])||upMk(cellS((H[0]||[])[1]))!==upMk(HH[1])||upMk(cellS((D[0]||[])[1]))!==upMk(DH[1]))return {fatal:'The columns do not match the template (Header: '+HH.map(upMk).join(', ')+'; Detail: '+DH.map(upMk).join(', ')+'). Download the Template again.'};
  const bad=[],head={},used={};
  H.slice(1).forEach((r,i)=>{const a=Array.from(r||[]),rn=(r&&r.rn)||i+2;if(!a.some(x=>cellS(x)!==''))return;const no=cellS(a[0]);
   if(!no){bad.push('Header row '+rn+': No is empty');return}if(head[no]){bad.push('Header row '+rn+': No '+no+' is used twice (row '+head[no].rn+')');return}head[no]={a,rn}});
  const syn=[X140SKH];syn[0].rn=1;
  D.slice(1).forEach((r,i)=>{const a=Array.from(r||[]),rn=(r&&r.rn)||i+2;if(!a.some(x=>cellS(x)!==''))return;const no=cellS(a[0]),h=head[no];
   if(!h){bad.push('Detail row '+rn+': No “'+no+'” is not in the Header sheet');return}used[no]=1;
   const row=[h.a[1],h.a[2],h.a[3],h.a[4],a[1],a[2]];row.rn=rn;syn.push(row)});
  Object.keys(head).forEach(no=>{if(!used[no])bad.push('Header row '+head[no].rn+': No '+no+' has no line in the Detail sheet')});
  if(bad.length)return {fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')};
  const bk={};bk[hs]=syn;const R=_r.call(this,route,syn,bk);if(R&&R.fatal)R.fatal=R.fatal.replace(/\bRows? (\d)/g,'Detail row $1');
  if(R&&R.rev&&R.rev.sheets)R.rev.sheets=[{s:hs,n:Object.keys(head).length},{s:ds,n:syn.length-1}];return R}}

/* ===== The user's answers of 12-12-2026 =====
   1. Loan Type › Members: work locations and job levels added one by one (none = any). The server refuses a loan of an employee outside them at save and upload (LoanModule::problems).
   2. Business Group › BPC rules: the leave travel allowance counts the living family members when the Payroll Policy says
      "Employee and living family (Business Group)": spouse (Yes/No), parents (No/Yes), maximum children and the age limit of a
      child in years (empty = no limit).
   3. Salary Template › Members tab: every template chooses its combination (Company, Work Location, Employment Type); a
      member row gives one code of each; the row that matches the most parts wins. New Employee takes it (setting salTplMem). */
{
 const opts=r=>refRows(r).filter(x=>(x.aktif||x.status||'Active')!=='Inactive').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);
 const list=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean);

 /* ---- 2. Business Group: the BPC rules in the form ---- */
 {const c=CFG['/group_bisnis'];if(c&&!c.F.some(f=>f.k==='bpc_spouse'))c.F.push(...pform('BPC spouse counted#bpc_spouse:sel=Yes,No|BPC parents counted#bpc_parents:sel=No,Yes|BPC maximum children (empty = no limit)#bpc_child_max:num|BPC child counts up to this age in years (empty = no limit)#bpc_child_age:num|BPC children only unmarried and not working#bpc_child_single:sel=No,Yes|BPC female employee counted alone#bpc_female_alone:sel=No,Yes|BPC maximum persons incl. the employee (empty = no limit)#bpc_max_persons:num|BPC provinces on another island for this group (e.g. BALI=JAWA)#bpc_island_map'))}

 /* ---- 1. Loan Type › Allowed Locations / Job Levels: members added one by one (the user, 12-12-2026: "konsep spt loan
    member"); no member = any ---- */
 const LT='/tipe_pinjaman',ltKey=t=>t.kode;
 const mem179=(t,k,R,on,ed)=>{const nm=c=>(R.find(x=>x[0]===c)||[c,c])[1],free=R.filter(x=>!on.includes(x[0]));
  return '<div><div class="row jb" style="margin-bottom:6px"><b>'+t+'</b><span class="mut small">'+(on.length?on.length+' member(s)':'no member = any')+'</span></div>'+
   '<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>Code · Name</th>'+(ed?'<th style="width:90px"></th>':'')+'</tr></thead><tbody>'+
   (on.length?on.map((c,i)=>'<tr><td>'+esc(nm(c))+'</td>'+(ed?'<td>'+B('Remove','lt179del',{sm:1,i:'trash',id:k+':'+i})+'</td>':'')+'</tr>').join(''):'<tr><td class="mut"'+(ed?' colspan="2"':'')+'>Any '+t.toLowerCase()+'</td></tr>')+'</tbody></table></div>'+
   (ed&&free.length?'<div class="row" style="gap:8px;margin-top:8px"><select id="lt179s_'+k+'" aria-label="'+t+' to add" style="max-width:360px">'+free.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select>'+B('Add','lt179add',{sm:1,i:'plus',id:k})+'</div>':'')+'</div>'};
 const lt179=route=>{const P=pst(route),T=(DB[LT]||[]).filter(t=>(t.aktif||t.status||'Active')!=='Inactive');if(!T.length)return '';
  const sel=T.some(t=>ltKey(t)===P.ltk)?P.ltk:ltKey(T[0]);P.ltk=sel;const t=T.find(x=>ltKey(x)===sel)||{},ed=canBtn(LT,'Edit');
  if(!P.ltv||P.ltv.k!==sel)P.ltv={k:sel,loc:list(t.allowed_locations),lvl:list(t.allowed_levels)};
  const pick='<label class="row small" style="gap:6px"><b>Loan Type</b><select data-chg="lt179sel" data-keep>'+T.map(x=>'<option value="'+esc(ltKey(x))+'"'+(ltKey(x)===sel?' selected':'')+'>'+esc(ltKey(x)+' · '+(x.nama||''))+'</option>').join('')+'</select></label>';
  return '<div style="margin-top:16px">'+card('Members of '+esc(t.nama||sel),(P.ltv.loc.length?P.ltv.loc.length+' location(s)':'any location')+' · '+(P.ltv.lvl.length?P.ltv.lvl.length+' job level(s)':'any job level')+' · a loan of an employee outside them is refused at save and upload',
   '<div style="padding:12px 16px;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">'+mem179('Work Location','loc',opts('/lokasi'),P.ltv.loc,ed)+mem179('Job Level','lvl',opts('/tingkat_jabatan'),P.ltv.lvl,ed)+'</div>'+
   (ed?'<div style="padding:0 16px 12px">'+B('Save members','lt179save',{sm:1,p:1,i:'check'})+'</div>':''),pick)+'</div>'};
 CHG.lt179sel=el=>{const P=pst(LT);P.ltk=el.value;P.ltv=null;render()};
 ACT.lt179add=k=>{const P=pst(LT),el=document.getElementById('lt179s_'+k);if(!P.ltv||!el||!el.value)return;if(!P.ltv[k].includes(el.value))P.ltv[k].push(el.value);render()};
 ACT.lt179del=id=>{const P=pst(LT),[k,i]=String(id).split(':');if(P.ltv&&P.ltv[k]){P.ltv[k].splice(+i,1);render()}};
 ACT.lt179save=()=>{const P=pst(LT),old=(DB[LT]||[]).find(x=>ltKey(x)===(P.ltv&&P.ltv.k));if(!old)return;
  const r=Object.assign({},old,{allowed_locations:P.ltv.loc.join(','),allowed_levels:P.ltv.lvl.join(',')});
  srvWork('Saving on the server…',async()=>{let x;try{x=await srvSend(LT,r,old,srvId())}catch(e){return ()=>toast(e.message||'Could not save.','err')}
   if(!srvPut(LT,x))await srvLoad(LT);return ()=>{P.ltv=null;render();toast('Saved.')}}).then(f=>f&&f())};

 /* ---- 3. Salary Template › Members: a tab next to the templates (the user, 12-12-2026). Every template chooses its
    combination when it is made (Member Combination, e.g. Company + Work Location); its members are rows with one code of
    each part of that combination and an optional Valid From. The server checks the rows (Membership::checkSalaryMembers). ---- */
 const ST='/template_gaji',KEY='salTplMem',DIMS=[['Company','co','/perusahaan'],['Work Location','loc','/lokasi'],['Employment Type','typ','/tipe_karyawan']];
 const COMBI=['Company','Company + Work Location','Company + Employment Type','Company + Work Location + Employment Type','Work Location','Work Location + Employment Type','Employment Type'];
 XSET[ST]=[KEY];
 {const c=CFG[ST];if(c&&!c.F.some(f=>f.k==='mem_dims'))c.F.push(...pform('Member Combination (for the Members tab)#mem_dims:sel='+COMBI.join(',')))}
 const rows=()=>DB[KEY]=Array.isArray(DB[KEY])?DB[KEY]:[];
 const dimsOf=t=>String((t&&t.mem_dims)||'').split('+').map(s=>s.trim()).filter(Boolean).map(l=>DIMS.find(d=>d[0]===l)).filter(Boolean);
 const st179=r=>{const P=pst(r),T=(DB[ST]||[]).filter(x=>(x.aktif||x.status||'Active')!=='Inactive');if(!T.length)return '<div class="mut">No salary template yet.</div>';
  const sel=T.some(x=>x.kode===P.stk)?P.stk:T[0].kode;P.stk=sel;const ed=canBtn(r,'Edit'),t=T.find(x=>x.kode===sel)||{},D=dimsOf(t),M=rows();
  const mine=M.map((m,i)=>[m,i]).filter(([m])=>m.tpl===sel),O={};DIMS.forEach(d=>O[d[1]]=opts(d[2]));
  const nm=(k,c)=>(O[k].find(x=>x[0]===c)||[c,c])[1];
  const pick='<label class="row small" style="gap:6px"><b>Template</b><select data-chg="st179sel" data-r="'+r+'" data-keep>'+T.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===sel?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label>';
  if(!D.length)return card('Members of '+esc(t.nama||sel),'No member combination yet','<div class="banner" style="margin:12px 16px">Choose the Member Combination of this template first (Edit the template in the Salary Template tab), e.g. Company or Company + Work Location.</div>',pick);
  const body='<div class="tw"><table><thead><tr><th style="width:50px">No</th>'+D.map(d=>'<th>'+d[0]+'</th>').join('')+'<th style="width:160px">Valid From</th>'+(ed?'<th style="width:90px"></th>':'')+'</tr></thead><tbody>'+
   (mine.length?mine.map(([m,i],n)=>'<tr><td>'+(n+1)+'</td>'+D.map(d=>'<td>'+esc(nm(d[1],(m[d[1]]||[])[0]||''))+'</td>').join('')+'<td>'+(m.from?dmy(m.from):'<span class="mut">always</span>')+'</td>'+(ed?'<td>'+B('Remove','st179del',{sm:1,i:'trash',id:i})+'</td>':'')+'</tr>').join('')
    :'<tr><td colspan="'+(D.length+2+(ed?1:0))+'" class="mut">No member yet.</td></tr>')+'</tbody></table></div>';
  const add=ed?'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;padding:12px 16px">'+D.map(d=>'<label class="lbl" style="min-width:200px"><span>'+d[0]+'</span><select id="st179_'+d[1]+'">'+O[d[1]].map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select></label>').join('')+
   '<label class="lbl"><span>Valid From (empty = always)</span><input type="date" id="st179_from"></label>'+B('Add member','st179add',{sm:1,i:'plus',id:r})+B('Save members','st179save',{sm:1,p:1,i:'check'})+'</div>':'';
  return card('Members of '+esc(t.nama||sel),'Combination: '+esc(t.mem_dims)+' · '+mine.length+' member(s) · New Employee takes the template of the member in force on the join date that matches the most parts; with no member in force the template is chosen by hand',body+add,pick)};
 const stTabs=P=>'<div class="tabs" role="tablist" style="margin:0 0 16px">'+[['tpl','Salary Template'],['mem','Members']].map(x=>'<button role="tab" aria-selected="'+((P.stTab||'tpl')===x[0])+'" class="'+((P.stTab||'tpl')===x[0]?'on':'')+'" data-act="st179tab" data-id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
 const afterPh=(h,ins)=>{const i=h.indexOf('<div class="ph">');if(i<0)return ins+h;let d=0,j=i;const re=/<\/?div\b/g;re.lastIndex=i;let m;while((m=re.exec(h))){d+=m[0]==='<div'?1:-1;if(!d){j=h.indexOf('>',m.index)+1;break}}return h.slice(0,j)+ins+h.slice(j)};
 CHG.st179sel=el=>{pst(el.dataset.r).stk=el.value;render()};
 ACT.st179tab=id=>{pst(ST).stTab=id;render()};
 ACT.st179add=r=>{const P=pst(r),t=(DB[ST]||[]).find(x=>x.kode===P.stk),D=dimsOf(t);if(!D.length)return;const m={tpl:P.stk,co:[],loc:[],typ:[]};
  D.forEach(d=>{const el=document.getElementById('st179_'+d[1]);if(el&&el.value)m[d[1]]=[el.value]});const f=(document.getElementById('st179_from')||{}).value;if(f)m.from=f;
  const key=x=>JSON.stringify([x.co||[],x.loc||[],x.typ||[],x.from||'']);if(rows().some(x=>key(x)===key(m))){toast('This combination and Valid From is already a member'+(rows().find(x=>key(x)===key(m)).tpl!==m.tpl?' of another template':'')+'.','err');return}
  rows().push(m);render()};
 ACT.st179del=id=>{rows().splice(+id,1);render()};
 ACT.st179save=()=>{save();render()};

 /* the list pages keep their own screen; Loan Type gets the member card below it, Salary Template the Members tab */
 [[LT,lt179],[ST,st179]].forEach(([r,cardOf])=>{const own=SRVX[r];const me=p=>{
   if(p===ST){const st=xSetLoad(p);if(st==='wait')return srvWait(p);if(st==='err')return ph(srvName(p),'')+'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>'}
   if(p===ST&&!S.drawer&&pst(p).stTab==='mem')return ph(srvName(p),'Members of each salary template, by the combination the template chose')+stTabs(pst(p))+st179(p);
   let h;if(own)h=own(p);else{delete SRVX[p];try{h=page(p)}finally{SRVX[p]=me}}
   if(typeof h!=='string'||S.drawer)return h;return p===ST?afterPh(h,stTabs(pst(p))):h+cardOf(p)};SRVX[r]=me});

 /* New Employee: the salary template follows the members when they are set */
 {const c=typeof NEW!=='undefined'&&CFG[NEW];if(c)c.F.forEach(f=>{if(f.k==='salary_tpl')f.l='Salary Template (from Salary Template › Members when set)'})}
}

/* ---------- Individual Salary Changes upload: one header and its detail lines (the user, 12-12-2026: "1 ISC ada 1 header dan
 * ada detail") ----------
 * Sheet "Header": No, Employee ID, SK Number, Effective Date, Description - one row per salary change.
 * Sheet "Detail": No (of the header), Salary Item, New Amount - one row per item. The basic salary is a line with the basic item.
 * The lines are turned into the rows the one-sheet reader of 140 checks, so the checks and the saving stay the same; a change
 * is still saved as one transaction with its items. */
{const HH=['No (*)','Employee ID (*)','SK Number','Effective Date (dd-mm-yyyy) (*)','Description','New Salary Template (Code)'],DH=['No (*)','Salary Item (Code) (*)','New Amount (number) (*)'];
 const _t=upTemplate;upTemplate=function(route){if(route!==SKR)return _t.apply(this,arguments);const xb=xlsxBuild;
  xlsxBuild=function(sheets){const cl=sheets.find(x=>x.name==='Code list'),o=(sheets[0]||{}).opt||{};
   const out=[{name:'Header',rows:[HH],opt:Object.assign({},o,{head:1,freeze:1,textCols:[0,1,2,3,5],widths:[8,16,22,22,40,26]})},{name:'Detail',rows:[DH],opt:Object.assign({},o,{head:1,freeze:1,textCols:[0,1],widths:[8,22,20]})}];
   if(cl){const rows=cl.rows.slice();rows[1]=['Sheet Header: one row per salary change (No, Employee ID, SK Number, Effective Date, Description, New Salary Template: empty = the template stays). Sheet Detail: one row per salary item with the No of its header. SK Number empty: numbered by HRIS. Dates as dd-mm-yyyy.','',''];out.push(Object.assign({},cl,{rows}))}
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
   const row=[h.a[1],h.a[2],h.a[3],h.a[4],a[1],a[2],h.a[5]];row.rn=rn;syn.push(row)});
  Object.keys(head).forEach(no=>{if(!used[no])bad.push('Header row '+head[no].rn+': No '+no+' has no line in the Detail sheet')});
  if(bad.length)return {fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')};
  const bk={};bk[hs]=syn;const R=_r.call(this,route,syn,bk);if(R&&R.fatal)R.fatal=R.fatal.replace(/\bRows? (\d)/g,'Detail row $1');
  if(R&&R.rev&&R.rev.sheets)R.rev.sheets=[{s:hs,n:Object.keys(head).length},{s:ds,n:syn.length-1}];return R}}

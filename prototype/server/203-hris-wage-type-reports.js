/* ---------- Payroll reports per wage type (the user, 16-12-2026; layout of "Rekap Payroll.xlsx") ----------
 * Payroll Management › Report: Employee Movement (+ EM Recap), Fund Request (Permintaan Dana) and Payroll Recap & Detail
 * (one menu, tabs Recap | Detail with the same filters; the user, 16-12-2026), each with a Type = a wage type of Monthly Salary (from the master). They replace "Rekap & Detail Upah /
 * Non Upah" (/rpt_upah, /rpt_nonupah and /rpt_wage_detail open Payroll Recap & Detail with that type / tab). Filters: Month, Type, Business Group, Region (of the
 * payroll location), Company and Payroll Location (multi-select, nothing ticked = all). The server makes the report of the
 * whole filter (reports/wage-type, reports/employee-movement) and gives one page; Excel and PDF read every page. */
{const EM='/rpt_employee_movement',FUND='/rpt_fund_request',REK='/rpt_wage_recap',XWT=[EM,FUND,REK],OLDR={'/rpt_upah':'Upah','/rpt_nonupah':'Non Upah','/rpt_wage_detail':''};
 const TI={[EM]:'Employee Movement',[FUND]:'Fund Request (Permintaan Dana)',[REK]:'Payroll Recap & Detail'};
 const SUB={[EM]:'Employees whose payment of the chosen salary items differs from last month, per company, with the Action of the posted transactions and the check that their differences make the change of the company.',
  [FUND]:'Per company: headcount (HC), income (INC) and take home pay (THP) of the type, last month against this month, from the posted payroll.',
  [REK]:'Posted payroll of the type per company and payroll location (Recap) or per employee (Detail). The columns are the Salary Item Groups of the type, in their Report Order.'};
 const SZ=[25,50,100],WS={},ws=r=>WS[r]||(WS[r]={}),enc=encodeURIComponent;let OPEN='';
 /* the menus: the four reports take the place of the two old ones in Payroll Management › Report */
 (function(){const p=IDX['/rpt_upah'];const grp=p&&p.length>1?p[p.length-2]:IDX['g:pay-rpt']&&IDX['g:pay-rpt'][1];if(!grp||!grp.k)return;
  let at=grp.k.findIndex(n=>n.r==='/rpt_upah');if(at<0)at=grp.k.length;grp.k=grp.k.filter(n=>!OLDR[n.r]);at=Math.min(at,grp.k.length);
  const top=p?p[0]:IDX['g:pay-rpt'][0];
  [EM,FUND,REK].forEach((r,i)=>{L(r,{t:'xwt',ti:TI[r],c:'',f:''});const n=I(TI[r],r,'RP');n.top=top;grp.k.splice(at+i,0,n);IDX[r]=(p?p.slice(0,-1):[top,grp]).concat([n]);IDX_R[r]=n;LEAVES.push(n);LIVE.add(r)});
  RCAT.forEach(c=>{const i=c.items.findIndex(x=>x[1]==='/rpt_upah');if(i<0)return;c.items=c.items.filter(x=>!OLDR[x[1]]);
   c.items.splice(i,0,[TI[EM],EM,'Who caused the change of Basic Salary and Biaya Lokasi (or other items) from last month, per company.',1],[TI[FUND],FUND,'HC, INC and THP per company of a wage type, last month and this month.',1],
    [TI[REK],REK,'A wage type (Upah, Non Upah, IK …) per company and payroll location (Recap) or per employee (Detail), columns by Salary Item Group.',1])})})();
 V.xwt=()=>ph(TI[S.v]||'Report','')+'<div class="card empty">This report is made on the server.</div>';
 /* ---- state, meta and loading ---- */
 const isEM=r=>r===EM;
 function meta(r){const W=ws(r);if(W.meta||W.mbusy)return;W.mbusy=1;W.err='';
  sapi('GET',isEM(r)?'reports/employee-movement?meta=1':'reports/wage-type?menu='+enc(r)+'&meta=1').then(m=>{W.meta=m;const P=pst(r);if(!P.per||!m.periods.includes(P.per))P.per=m.period;
   if(m.types){const want=P.typeName;const t=want?m.types.find(x=>x.nama===want||x.kode===want):null;if(t)P.typ=t.kode;if(!P.typ||!m.types.some(x=>x.kode===P.typ))P.typ=(m.types[0]||{}).kode||'';P.typeName=''}
   if(isEM(r)&&!P.items)P.items=(m.default_items||[]).slice()},e=>{W.err=e.message}).then(()=>{W.mbusy=0;if(S.v===r)render()})}
 const L2=a=>(a||[]).join(',');
 function q(r){const P=pst(r);return {per:P.per||'',typ:P.typ||'',grp:L2(P.grp),reg:L2(P.reg),co:L2(P.co),loc:L2(P.loc),items:L2(P.items),tab:P.tab||(isEM(r)?'detail':'rekap'),q:P.wq||'',sort:P.ws||'group',dir:P.wd||'asc',page:+P.pg||1,size:SZ.includes(+P.ps)?+P.ps:25}}
 const url=(r,Q,more)=>(isEM(r)?'reports/employee-movement?items='+enc(Q.items)+'&tab='+Q.tab:'reports/wage-type?menu='+enc(r)+'&tab='+Q.tab+'&type='+enc(Q.typ)+(r===REK?'&sort='+Q.sort+'&dir='+Q.dir:''))+'&period='+Q.per+'&grp='+enc(Q.grp)+'&reg='+enc(Q.reg)+'&co='+enc(Q.co)+'&loc='+enc(Q.loc)+'&q='+enc(Q.q)+'&page='+Q.page+'&size='+Q.size+(more||'');
 function xwtLoad(r){const W=ws(r),Q=q(r),key=JSON.stringify(Q);if(W.key===key)return;W.key=key;W.busy=1;W.err='';
  sapi('GET',url(r,Q)).then(d=>{if(W.key!==key)return;W.busy=0;W.d=d;if(d.page&&d.page!==Q.page){pst(r).pg=d.page;W.key=JSON.stringify(q(r))}},e=>{if(W.key===key){W.busy=0;W.err=e.message}}).then(()=>{if(S.v===r)render()})}
 /* every page of what the screen shows (Excel, PDF): Recap & Detail read the search as typed on the open tab (qby), in the chosen order (the user, 16-12-2026) */
 async function all(r,tab){const more='&export=1'+(r===REK?'&qby='+q(r).tab:''),Q=Object.assign(q(r),{page:1,size:2000},tab?{tab}:{});const d=await sapi('GET',url(r,Q,more));if(!d.pages)return d;const rows=d.rows.slice();
  while(Q.page<d.pages){Q.page++;rows.push(...(await sapi('GET',url(r,Q,more))).rows)}return Object.assign({},d,{rows})}
 /* ---- labels ---- */
 const typeOf=(M,k)=>(M.types||[]).find(t=>t.kode===k)||{kode:k,nama:k};
 const nameOf=(L,k)=>((L||[]).find(x=>x.kode===k)||{}).nama||k;
 /* the words after the title: the chosen business groups (codes) and regions (names), as "REKAP UPAH FR Riau" */
 const scopeText=(M,P)=>[(P.grp||[]).join(' + '),(P.reg||[]).map(k=>nameOf(M.regions,k)).join(' + ')].filter(Boolean).join(' ');
 const sigName=(M,P)=>{const n=typeOf(M,P.typ).nama;return n==='Upah'?'Rekap & Detail Upah':n==='Non Upah'?'Rekap & Detail Non Upah':'All Reports'};
 const titleOf=(r,M,P,tab)=>{const t=typeOf(M,P.typ),code=String(t.kode||'').toUpperCase();
  return (r===REK?((tab||P.tab||'rekap')==='detail'?'DETAIL ':'REKAP ')+code:r===FUND?'Rekap THP '+t.nama:'Laporan Employee Movement '+perLabel(P.per))+(scopeText(M,P)?' '+scopeText(M,P):'')};
 /* ---- filters ---- */
 function filters(r,P,M){const ms=(k,lab,allTxt,opts,plural)=>xMulti({k,lab,all:allTxt,opts,sel:P[k]||[],open:OPEN===r+'|'+k,plural,chg:'xwtms',clr:'xwtclr',attr:' data-r="'+r+'"',q:1});
  const cos=M.companies.filter(c=>!(P.grp||[]).length||P.grp.includes(c.grp)),locs=M.locations.filter(l=>!(P.reg||[]).length||P.reg.includes(l.reg));
  return ms('grp','Business Group','All business groups',M.business.map(g=>[g.kode,g.kode+' - '+g.nama]),'business groups')+
   ms('reg','Region','All regions',M.regions.map(g=>[g.kode,g.nama]),'regions')+
   ms('co','Company','All companies',cos.map(c=>[c.kode,c.kode+' - '+c.nama]),'companies')+
   ms('loc','Payroll Location','All payroll locations',locs.map(c=>[c.kode,c.kode+' - '+c.nama]),'locations')}
 /* drop chosen companies / locations that are no longer in the chosen groups / regions */
 function trim(r,P){const M=ws(r).meta;if(!M)return;if((P.grp||[]).length&&(P.co||[]).length){const ok=new Set(M.companies.filter(c=>P.grp.includes(c.grp)).map(c=>c.kode));P.co=P.co.filter(c=>ok.has(c))}
  if((P.reg||[]).length&&(P.loc||[]).length){const ok=new Set(M.locations.filter(l=>P.reg.includes(l.reg)).map(l=>l.kode));P.loc=P.loc.filter(c=>ok.has(c))}}
 const itemOpts=M=>M.item_groups.map(g=>['g:'+g.kode,'Group '+g.kode+' - '+g.nama]).concat(M.items.map(i=>['i:'+i.kode,i.kode+' - '+i.nama]));
 function xwtPager(r,d){const b=(l,p,dis)=>B(l,'xwtpg',{sm:1,id:p,r,dis});
  return '<div class="tbar" style="justify-content:flex-end;gap:8px;flex-wrap:wrap"><label class="row small mut" style="gap:6px">Rows per page<select data-chg="xwtf" data-r="'+r+'" data-k="ps" style="width:auto">'+SZ.map(n=>'<option'+(n===d.size?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="mut small">Page '+d.page+' of '+d.pages+' · '+d.total+' row(s)</span>'+b('First',1,d.page<=1)+b('Previous',d.page-1,d.page<=1)+b('Next',d.page+1,d.page>=d.pages)+b('Last',d.pages,d.page>=d.pages)+'</div>'}
 const sel=(r,k,opts,lab,val)=>'<select data-chg="xwtf" data-r="'+r+'" data-k="'+k+'" aria-label="'+lab+'" style="width:auto;max-width:260px">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(val)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
 const tot=(l,v,span,cls)=>'<tr class="'+(cls||'sub')+'"><td></td><td colspan="'+span+'"><b>'+esc(l)+'</b></td>'+v.map(x=>'<td class="r num"><b>'+rpN(x)+'</b></td>').join('')+'</tr>';
 /* ---- Recap / Detail (the rows have the form of reports/wage: xwBody of 200-hris-wage-paged.js draws them) ---- */
 function recapCard(r,d,M,P,pg){const H=xwHead(d),nc=upRptHead(d).reduce((a,h)=>a+h.sub.length,0),span=d.tab==='rekap'?1:5;
  return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(titleOf(r,M,P,d.tab)+' · '+perLabel(d.period))+'</b><span class="mut small">'+(d.matched!==d.employees?d.matched+' of ':'')+d.employees+' employee(s)</span></div><div class="tw"><table class="sa-t up-t">'+hd2Html(H)+'<tbody>'+
   (xwBody(d,true)||'<tr><td colspan="'+(H.length+nc)+'" class="mut">'+(d.employees?'No row matches the search.':'No posted payroll of this type in this month.')+'</td></tr>')+'</tbody>'+(d.matched?'<tfoot>'+tot('TOTAL ALL',d.totals,span,'tot')+'</tfoot>':'')+'</table></div>'+(pg||'')+sigHtml(sigName(M,P),'')+'</section>'}
 /* ---- Fund Request ---- */
 const FH=d=>['No','Comp Code','Company Name',{l:perLabel(d.last),sub:['HC','INC','THP']},{l:perLabel(d.period),sub:['HC','INC','THP']},{l:'Selisih',sub:['HC','INC','THP']}];
 const fundNums=x=>x.bl.concat(x.bi,x.d);
 function fundCard(r,d,M,P){const body=d.rows.map(x=>x.kind==='sec'?'<tr class="grp"><td colspan="12"><b>'+esc(x.label)+'</b></td></tr>':x.kind==='co'?'<tr><td>'+x.no+'</td><td>'+esc(x.co)+'</td><td>'+esc(x.coName)+'</td>'+fundNums(x).map(nCell).join('')+'</tr>':tot(x.label,fundNums(x),2,x.kind==='gtot'?'tot':'sub')).join('');
  return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(titleOf(r,M,P)+' · '+perLabel(d.period))+'</b><span class="mut small">'+d.rows.filter(x=>x.kind==='co').length+' company row(s)</span></div><div class="tw"><table class="sa-t up-t">'+hd2Html(FH(d))+'<tbody>'+
   (body||'<tr><td colspan="12" class="mut">No posted payroll of this type in these months.</td></tr>')+'</tbody>'+(d.rows.length?'<tfoot>'+tot('Total All',fundNums(d.total),2,'tot')+'</tfoot>':'')+'</table></div>'+sigHtml('All Reports','')+'</section>'}
 /* ---- Employee Movement ---- */
 const EMH=d=>['No','NIK','Nama','Join Date','Eff. Date',{l:'Level',sub:['Old','New']},{l:'PT',sub:['Old','New']},{l:'Lokasi',sub:['Old','New']},'Action'].concat(d.columns.map(c=>({l:c.label,sub:['Old','New','Selisih']})),['Keterangan']);
 const emAmt=(o,n,dd)=>o.flatMap((v,i)=>[o[i],n[i],dd[i]]);
 function emCheck(s,nc){const rest=s.rest.some(v=>Math.abs(v)>=0.01);
  return '<tr class="sub"><td></td><td colspan="9"><span class="small">Company total, all employees: last month / this month / change</span></td>'+emAmt(s.bl,s.bi,s.change).map(nCell).join('')+'<td></td></tr>'+
   '<tr class="sub"><td></td><td colspan="9"><span class="small">'+(rest?'<b>Not explained by the rows</b>':'Check: the differences of the rows make the change of the company')+'</span></td>'+(rest?s.rest.flatMap(v=>['','',v]).map(v=>v===''?'<td></td>':nCell(v)).join(''):'<td colspan="'+3*nc+'" class="small">OK</td>')+'<td></td></tr>'}
 function emBody(d){const nc=d.columns.length;let h='';
  d.rows.forEach(x=>{if(x.newC)h+='<tr class="grp"><td colspan="'+(11+3*nc)+'"><b>'+esc(x.co+' - '+x.coName)+(x.empty?'':'')+'</b></td></tr>';
   if(!x.empty)h+='<tr><td>'+x.i+'</td><td>'+esc(x.nik)+'</td><td>'+esc(x.nama)+'</td><td>'+dmy31(x.join)+'</td><td>'+dmy31(x.eff)+'</td><td>'+esc(x.lvl[0])+'</td><td>'+esc(x.lvl[1])+'</td><td>'+esc(x.pt[0])+'</td><td>'+esc(x.pt[1])+'</td><td>'+esc(x.loc[0])+'</td><td>'+esc(x.loc[1])+'</td><td>'+esc(x.action)+'</td>'+emAmt(x.old,x.new,x.diff).map(nCell).join('')+'<td class="small">'+esc(x.note)+'</td></tr>';
   const s=x.subC;if(s&&x.empty)h+=emCheck(s,nc).replace(/colspan="9"/g,'colspan="11"').replace('Company total, all employees','No employee with a difference. Company total, all employees');
   else if(s)h+='<tr class="sub"><td></td><td colspan="11"><b>Total '+esc(x.coName)+' ('+s.n+' employee(s))</b></td>'+emAmt(s.rowsOld,s.rowsNew,s.rowsDiff).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'<td></td></tr>'+emCheck(s,nc).replace(/colspan="9"/g,'colspan="11"')});return h}
 function emCard(r,d,M,P,pg){const H=EMH(d),nc=d.columns.length,T=d.total;
  const foot='<tr class="tot"><td></td><td colspan="11"><b>Grand total of the rows</b></td>'+T.rowsDiff.flatMap(v=>['','',v]).map(v=>v===''?'<td></td>':'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'<td></td></tr>'+
   '<tr class="tot"><td></td><td colspan="11"><b>All companies: last month / this month / change</b></td>'+emAmt(T.bl,T.bi,T.change).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'<td></td></tr>';
  return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(titleOf(r,M,P))+'</b><span class="mut small">'+d.employees+' employee row(s) · '+perLabel(d.last)+' → '+perLabel(d.period)+'</span></div><div class="tw"><table class="sa-t up-t">'+hd2Html(H)+'<tbody>'+
   (emBody(d)||'<tr><td colspan="'+(H.length+3*nc)+'" class="mut">No posted payroll in these months.</td></tr>')+'</tbody><tfoot>'+foot+'</tfoot></table></div>'+(pg||'')+'</section>'}
 function emRecapCard(r,d,M,P){const nc=d.columns.length,H=['Company','Action','Employees'].concat(d.columns.map(c=>c.label+' Selisih'));let h='';
  d.companies.forEach(c=>{h+='<tr class="grp"><td colspan="'+(3+nc)+'"><b>'+esc(c.co+' - '+c.coName)+'</b></td></tr>';
   c.actions.forEach(a=>{h+='<tr><td></td><td>'+esc(a.action)+'</td><td class="r num">'+a.n+'</td>'+a.diff.map(nCell).join('')+'</tr>'});
   h+='<tr class="sub"><td></td><td><b>Total</b></td><td class="r num"><b>'+c.n+'</b></td>'+c.rowsDiff.map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr>'+
    '<tr class="sub"><td></td><td class="small">Change of the company</td><td></td>'+c.change.map(nCell).join('')+'</tr>'+(c.rest.some(v=>Math.abs(v)>=0.01)?'<tr class="sub"><td></td><td class="small"><b>Not explained</b></td><td></td>'+c.rest.map(nCell).join('')+'</tr>':'')});
  const n=d.companies.reduce((s,c)=>s+c.n,0);
  return '<section class="card" style="overflow:hidden"><div class="tbar"><b>EM Recap · '+esc(titleOf(r,M,P))+'</b><span class="mut small">'+n+' employee row(s)</span></div><div class="tw"><table class="sa-t up-t"><thead><tr>'+H.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+
   (h||'<tr><td colspan="'+(3+nc)+'" class="mut">No posted payroll in these months.</td></tr>')+'</tbody><tfoot><tr class="tot"><td colspan="2"><b>TOTAL ALL</b></td><td class="r num"><b>'+n+'</b></td>'+d.total.rowsDiff.map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr></tfoot></table></div></section>'}
 /* ---- the screen ---- */
 function view(r){const P=pst(r),W=ws(r),title=TI[r];meta(r);
  if(!W.meta)return ph(title,SUB[r])+(W.err?'<div class="banner" role="alert">'+esc(W.err)+'</div>'+B('Try again','xwtagain',{r}):'<div class="card empty" role="status">Loading the filters…</div>');
  const M=W.meta,pers=M.periods.length?M.periods:[P.per];
  const em=isEM(r),tab=P.tab||(em?'detail':'rekap');
  const bar='<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap"><label class="row small" style="gap:6px">Month'+sel(r,'per',pers.map(p=>[p,perLabel(p)]),'Month',P.per)+'</label>'+
   (em?xMulti({k:'items',lab:'Salary items',all:'Choose salary items',opts:itemOpts(M),sel:P.items||[],open:OPEN===r+'|items',plural:'items / groups',chg:'xwtms',clr:'xwtclr',attr:' data-r="'+r+'"',q:1})
    :'<label class="row small" style="gap:6px">Type'+sel(r,'typ',M.types.map(t=>[t.kode,t.nama]),'Type',P.typ)+'</label>')+filters(r,P,M)+
   (r===REK?'<div class="seg" role="tablist"><button class="'+(tab==='rekap'?'on':'')+'" data-act="xwttab" data-id="rekap" data-r="'+r+'">Recap</button><button class="'+(tab==='detail'?'on':'')+'" data-act="xwttab" data-id="detail" data-r="'+r+'">Detail</button></div>':'')+
   (em?'<div class="seg" role="tablist"><button class="'+(tab==='detail'?'on':'')+'" data-act="xwttab" data-id="detail" data-r="'+r+'">Employee Movement</button><button class="'+(tab==='recap'?'on':'')+'" data-act="xwttab" data-id="recap" data-r="'+r+'">EM Recap</button></div>':'')+
   (r===FUND||(em&&tab==='recap')?'':'<input type="search" data-chg="xwtf" data-r="'+r+'" data-k="wq" value="'+esc(P.wq||'')+'" placeholder="'+(r===REK&&tab==='rekap'?'Search company or location…':'Search Employee ID or name…')+'" aria-label="Search" style="width:220px">')+
   /* the order works inside the groups: the subtotals per company and location stay */
   (r===REK?sel(r,'ws',tab==='rekap'?[['group','Order: company and location'],['nik','Order: location code'],['nama','Order: location name'],['thp','Order: THP']]:[['group','Order: company and location'],['nik','Order: Employee ID'],['nama','Order: name'],['thp','Order: THP']],'Order',P.ws||'group')+sel(r,'wd',[['asc','Ascending'],['desc','Descending']],'Direction',P.wd||'asc'):'')+
   B('View','xwtview',{p:1,r,i:'search',dis:em&&!(P.items||[]).length})+'<span style="flex:1"></span>'+B(r===REK?'Excel (Recap + Detail)':'Excel','xwtxl',{i:'dl',r,dis:!P.view||!W.d})+(em?'':B('PDF','xwtpdf',{i:'file',r,dis:!P.view||!W.d}))+'</div>';
  let body;if(!P.view)body='<div class="card empty" role="status">'+(em?'Choose the month, the salary items and the filters, then press View.':'Choose the month, the type and the filters, then press View.')+'</div>';
  else{xwtLoad(r);const d=W.d;if(W.err)body='<div class="banner" role="alert">'+esc(W.err)+'</div>';else if(!d)body='<div class="card empty" role="status">Reading the report from the server…</div>';
   else body=(W.busy?'<div class="mut small" role="status" style="margin-bottom:6px">Reading…</div>':'')+(d.untyped?rpNote(d.untyped+' payroll result(s) have amounts of salary items without a wage type; they are in no report type.'):'')+
    (r===FUND?fundCard(r,d,M,P):em?(d.tab==='recap'?emRecapCard(r,d,M,P):emCard(r,d,M,P,xwtPager(r,d))):recapCard(r,d,M,P,xwtPager(r,d)))}
  return ph(title,SUB[r])+bar+body}
 const toRek=o=>{const P=pst(REK),t=OLDR[o];if(t){P.typeName=t;const M=ws(REK).meta;if(M){const x=M.types.find(y=>y.nama===t||y.kode===t);if(x)P.typ=x.kode}}P.tab=o==='/rpt_wage_detail'?'detail':'rekap'};
 const _page=page;page=function(){const r=S.v;if(SRV.me&&SRV.ready){if(r in OLDR){setTimeout(()=>{toRek(r);go(REK)},0);return ph(TI[REK],'')+'<div class="card empty" role="status">Opening '+esc(TI[REK])+'…</div>'}
  if(XWT.includes(r)){if(typeof xClear==='function')xClear();return view(r)}}return _page.apply(this,arguments)};
 const _go=go;go=function(r){if(r in OLDR){toRek(r);r=REK;arguments[0]=r}
  if(XWT.includes(r)&&r!==S.v){const W=ws(r);W.d=null;W.key='';W.err='';pst(r).view=0}return _go.apply(this,arguments)};
 /* ---- events ---- */
 const again=r=>{const P=pst(r);P.pg=1;P.view=0;ws(r).d=null;ws(r).key=''};
 CHG.xwtf=el=>{const r=el.dataset.r,P=pst(r),k=el.dataset.k;P[k]=el.value;P.pg=1;if(k==='per'||k==='typ')again(r);render()};
 CHG.xwtms=el=>{const r=el.dataset.r,P=pst(r),k=el.dataset.k,s=new Set(P[k]||[]);el.checked?s.add(el.value):s.delete(el.value);P[k]=[...s];trim(r,P);OPEN=r+'|'+k;again(r);render()};
 ACT.xwtclr=(id,b)=>{const r=b.dataset.r,P=pst(r);P[b.dataset.k]=[];trim(r,P);OPEN=r+'|'+b.dataset.k;again(r);render()};
 document.addEventListener('click',e=>{if(OPEN&&!(e.target.closest&&e.target.closest('.xea-ms'))){OPEN='';document.querySelectorAll('.xea-ms[open]').forEach(d=>d.open=false)}},true);
 ACT.xwtview=(id,b)=>{const r=b.dataset.r,P=pst(r),el=document.querySelector('input[data-chg="xwtf"][data-k="wq"]');if(el)P.wq=el.value;P.view=1;ws(r).key='';render()};
 ACT.xwtagain=(id,b)=>{const W=ws(b.dataset.r);W.err='';W.meta=null;render()};
 ACT.xwttab=(id,b)=>{const P=pst(b.dataset.r);P.tab=id;P.pg=1;ws(b.dataset.r).d=null;ws(b.dataset.r).key='';render()};
 ACT.xwtpg=(id,b)=>{pst(b.dataset.r).pg=+id||1;render()};
 /* ---- Excel in the layout of "Rekap Payroll.xlsx" ---- */
 const hd=v=>({v,s:XS.hd}),num=v=>v.map(x=>({v:x,s:XS.numtot})),head=(M,P,title,month)=>[['','','',hd('Group'),(P.grp||[]).join(', ')||'All'],['','','',hd('Region'),(P.reg||[]).map(k=>nameOf(M.regions,k)).join(', ')||'All'],[],['','','',xlTitle(title)[0]],['','','',month],[]];
 function recapXl(r,d,M,P){const Hh=xwHead(d),[a1,a2,m]=hd2Xl(Hh,7),R=head(M,P,titleOf(r,M,P,d.tab),perLabel(d.period)).concat([a1,a2]),rk=d.tab==='rekap',pad=rk?[]:['','','',''];
  d.rows.forEach(x=>{if(x.newC)R.push([x.ci,{v:'Company Code + Name: '+x.co+' - '+x.coName,s:XS.hd}]);
   if(rk){R.push([x.li,x.loc+' - '+x.locName].concat(x.line.map(xN)));if(x.subC)R.push(['',{v:'TOTAL',s:XS.tot}].concat(num(x.subC)));return}
   if(x.newL)R.push([x.li,{v:'Location Code + Name: '+x.loc+' - '+x.locName,s:XS.hd}]);
   R.push([x.i,xT(x.nik),x.nama,x.lvl,xD(x.join),xD(x.end)].concat(x.line.map(xN)));if(x.subL)R.push(['',{v:'Total '+x.locName,s:XS.tot},...pad].concat(num(x.subL)));if(x.subC)R.push(['',{v:'Total '+x.coName,s:XS.tot},...pad].concat(num(x.subC)))});
  R.push(['',{v:rk?'TOTAL ALL':('TOTAL '+scopeText(M,P)).trim(),s:XS.tot},...pad].concat(num(d.totals)));
  const nc=upRptHead(d).reduce((a,h)=>a+h.sub.length,0),off=rk?2:6,code=String(typeOf(M,P.typ).kode).toUpperCase();
  return {name:((rk?'Rekap ':'Detail ')+code).slice(0,31),rows:R.concat(sigRows(sigName(M,P),'',[1,off+Math.floor(nc/2)-2,off+nc-2])),opt:{merges:m,freezeRow:8,freezeCol:rk?2:3,widths:(rk?[6,34]:[6,14,28,10,12,12]).concat(Array(nc).fill(15))}}}
 function fundXl(r,d,M,P){const [a1,a2,m]=hd2Xl(FH(d),7),R=[['','',hd('Group'),(P.grp||[]).join(', ')||'All'],['','',hd('Region'),(P.reg||[]).map(k=>nameOf(M.regions,k)).join(', ')||'All'],[],['','','','','',xlTitle(titleOf(r,M,P))[0]],['','','','','',perLabel(d.period)],[]].concat([a1,a2]);
  d.rows.forEach(x=>{if(x.kind==='sec')R.push(['',{v:x.label,s:XS.hd}]);else if(x.kind==='co')R.push([x.no,x.co,x.coName].concat(fundNums(x).map(xN)));else R.push(['',{v:x.label,s:XS.tot},''].concat(num(fundNums(x))))});
  R.push(['',{v:'Total All',s:XS.tot},''].concat(num(fundNums(d.total))));
  return {name:('Permintaan Dana '+String(typeOf(M,P.typ).kode).toUpperCase()).slice(0,31),rows:R.concat(sigRows('All Reports','',[0,5,9])),opt:{merges:m,freezeRow:8,widths:[6,10,36].concat(Array(9).fill(16))}}}
 function emXl(r,d,M,P){const nc=d.columns.length,[a1,a2,m]=hd2Xl(EMH(d),9),R=[[],[],[],['','',xlTitle(titleOf(r,M,P))[0]],[],['','',hd('Group'),(P.grp||[]).join(', ')||'All','',perLabel(d.period)],['','',hd('Region'),(P.reg||[]).map(k=>nameOf(M.regions,k)).join(', ')||'All'],[]].concat([a1,a2]);
  const blank=Array(11).fill('');
  d.rows.forEach(x=>{if(x.newC)R.push([{v:x.co+' - '+x.coName,s:XS.hd}]);
   if(!x.empty)R.push([x.i,xT(x.nik),x.nama,xD(x.join),xD(x.eff),x.lvl[0],x.lvl[1],x.pt[0],x.pt[1],x.loc[0],x.loc[1],x.action].concat(emAmt(x.old,x.new,x.diff).map(xN),[x.note]));
   const s=x.subC;if(s){R.push([{v:'Total '+x.coName,s:XS.tot}].concat(blank,num(emAmt(s.rowsOld,s.rowsNew,s.rowsDiff))));
    R.push([{v:'Company total (all employees): last month / this month / change',s:XS.tot}].concat(blank,num(emAmt(s.bl,s.bi,s.change))));
    R.push([{v:'Not explained by the rows',s:XS.tot}].concat(blank,num(s.rest.flatMap(v=>[0,0,v]))))}});
  R.push([{v:'All companies: last month / this month / change',s:XS.tot}].concat(blank,num(emAmt(d.total.bl,d.total.bi,d.total.change))));
  return {name:'Employee Movement',rows:R,opt:{merges:m,freezeRow:10,freezeCol:3,widths:[6,14,28,12,12,10,10,8,8,12,12,26].concat(Array(3*nc).fill(15),[30])}}}
 function emRecapXl(d){const nc=d.columns.length,R=[[hd('Company'),hd('Action'),hd('Employees')].concat(d.columns.map(c=>hd(c.label+' Selisih')))];
  d.companies.forEach(c=>{R.push([{v:c.co+' - '+c.coName,s:XS.hd}]);c.actions.forEach(a=>R.push(['',a.action,a.n].concat(a.diff.map(xN))));R.push(['',{v:'Total',s:XS.tot},{v:c.n,s:XS.numtot}].concat(num(c.rowsDiff)));
   R.push(['','Change of the company',''].concat(c.change.map(xN)));R.push(['','Not explained',''].concat(c.rest.map(xN)))});
  R.push([{v:'TOTAL ALL',s:XS.tot},'',{v:d.companies.reduce((s,c)=>s+c.n,0),s:XS.numtot}].concat(num(d.total.rowsDiff)));
  return {name:'EM Recap',rows:R,opt:{freezeRow:1,widths:[40,36,12].concat(Array(nc).fill(18))}}}
 ACT.xwtxl=(id,b)=>{const r=b.dataset.r,P=pst(r),M=ws(r).meta;
  srvWork('Reading the report for Excel…',async()=>{let sheets,n;
   if(isEM(r)){const d=await all(r,'detail'),c=await all(r,'recap');sheets=[emXl(r,d,M,P),emRecapXl(c)];n=d.employees}
   else if(r===FUND){const d=await all(r);sheets=[fundXl(r,d,M,P)];n=d.rows.filter(x=>x.kind==='co').length}
   else{const a=await all(r,'rekap'),d=await all(r,'detail');sheets=[recapXl(r,a,M,P),recapXl(r,d,M,P)];n=d.rows.length}
   saveXlsx(TI[r].replace(/\s*\(.*\)/,'')+' '+(isEM(r)?'':String(typeOf(M,P.typ).kode).toUpperCase()+' ')+P.per,xlsxBook(sheets));return ()=>toast(n+' row(s) written to Excel.')}).then(f=>f&&f(),e=>srvInfo('Not exported',[e.message]))};
 ACT.xwtpdf=(id,b)=>{const r=b.dataset.r;openModal({k:'pmf',t:'PDF '+TI[r],sub:'The print window opens: choose "Save as PDF" there. The paper below is sent to the printer; check it is the same in the print window.',
  fs:'Paper*#paper:sel=F4,A4,Legal,Letter|Orientation*#ori:sel=Landscape,Portrait'+(r===REK?'|Content*#what:sel=Recap,Detail,Recap + Detail':''),vals:{paper:'F4',ori:'Landscape',what:pst(r).tab==='detail'?'Detail':'Recap'},act:'xwtpdfgo',ctx:{r},ok:'Make PDF',i:'file'})};
 PMOK.xwtpdfgo=(o,Mo)=>{const r=Mo.ctx.r,P=pst(r),M=ws(r).meta;S.modal=null;render();
  srvWork('Reading the report for the PDF…',async()=>{let html='';if(r===FUND)html='<div class="rp-page">'+fundCard(r,await all(r),M,P)+'</div>';else for(const t of o.what==='Recap + Detail'?['rekap','detail']:[o.what==='Detail'?'detail':'rekap'])html+='<div class="rp-page">'+recapCard(r,await all(r,t),M,P,'')+'</div>';return ()=>{
   let st=document.getElementById('xpaper');if(!st){st=document.createElement('style');st.id='xpaper';document.head.appendChild(st)}
   st.textContent='@media print{@page{size:'+XPAPER[o.paper]+' '+o.ori.toLowerCase()+';margin:8mm}#rptprint table{font-size:7pt;border-collapse:collapse}#rptprint th,#rptprint td{padding:2px 4px}#rptprint thead{display:table-header-group}#rptprint .tw{overflow:visible}}';rptPrint(html)}}).then(f=>f&&f(),e=>srvInfo('No PDF',[e.message]))};
}

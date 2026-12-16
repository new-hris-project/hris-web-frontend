/* ---------- Rekap & Detail Upah / Non Upah, one page at a time from the server (the user, 15-12-2026) ----------
 * The screens read every employee of the month into the browser (a few MB a month) and were slow. Now the filters come
 * first and nothing is read before View; the server makes the report of the whole filter (reports/wage) and gives one
 * page (25, 50 or 100 rows), the search, the order, the subtotals of the groups and the total line of the whole filter.
 * Excel and PDF read every page of the filter from the server. The numbers are those of the screens before. */
const XWG=['/rpt_upah','/rpt_nonupah'],XWGS=[25,50,100],XW={};
const xwKind=r=>r==='/rpt_nonupah'?'Non Upah':'Upah',xwRep=r=>r==='/rpt_nonupah'?'Rekap & Detail Non Upah':'Rekap & Detail Upah';
const xwS=r=>XW[r]||(XW[r]={});
function xwQ(r){const P=pst(r);P.tab=P.tab||'rekap';return {per:P.per||'',cat:P.cat||'',tab:P.tab,q:P.wq||'',sort:P.ws||'group',dir:P.wd||'asc',page:+P.pg||1,size:XWGS.includes(+P.wps)?+P.wps:25}}
const xwUrl=(r,q,more)=>'reports/wage?menu='+encodeURIComponent(r)+'&period='+q.per+'&cat='+encodeURIComponent(q.cat)+'&tab='+q.tab+'&q='+encodeURIComponent(q.q)+'&sort='+q.sort+'&dir='+q.dir+'&page='+q.page+'&size='+q.size+(more||'');
function xwMeta(r){const W=xwS(r);if(W.meta||W.mbusy)return;W.mbusy=1;sapi('GET','reports/wage?menu='+encodeURIComponent(r)+'&meta=1').then(m=>{W.meta=m;const P=pst(r);if(!P.per||!m.periods.includes(P.per))P.per=m.period},e=>{W.err=e.message}).then(()=>{W.mbusy=0;if(S.v===r)render()})}
function xwLoad(r){const W=xwS(r),q=xwQ(r),key=JSON.stringify(q);if(W.key===key)return;W.key=key;W.busy=1;W.err='';const t0=performance.now();
 sapi('GET',xwUrl(r,q)).then(d=>{if(W.key!==key)return;W.busy=0;W.d=d;W.ms=Math.round(performance.now()-t0);const P=pst(r);if(d.page!==q.page){P.pg=d.page;W.key=JSON.stringify(xwQ(r))}},e=>{if(W.key===key){W.busy=0;W.err=e.message}})
  .then(()=>{if(S.v===r)render()})}
/* every page of what the screen shows (Excel and PDF): the search as typed on the open tab (qby), in the chosen order with the
 * subtotals of the groups (the user, 16-12-2026) */
async function xwAll(r,tab){const by=xwQ(r).tab,q=Object.assign(xwQ(r),{tab,size:2000,page:1}),qb='&qby='+by;let d=await sapi('GET',xwUrl(r,q,'&export=1'+qb));const rows=d.rows.slice();
 while(q.page<d.pages){q.page++;const n=await sapi('GET',xwUrl(r,q,'&export=1'+qb));rows.push(...n.rows)}return Object.assign({},d,{rows})}
const xwLine=v=>v.map(nCell).join('');
const xwTot=(l,v,span,cls)=>'<tr class="'+(cls||'sub')+'"><td></td><td colspan="'+span+'"><b>'+esc(l)+'</b></td>'+v.map(x=>'<td class="r num"><b>'+rpN(x)+'</b></td>').join('')+'</tr>';
/* the rows of a table body: group headers where a company or location starts (continued at the top of a page), subtotals where it ends */
function xwBody(d,grouped){const rk=d.tab==='rekap',nc=upRptHead(d).reduce((a,h)=>a+h.sub.length,0),span=rk?1:5;let h='',pc=null,pl=null;
 d.rows.forEach((x,k)=>{if(grouped&&x.co!==pc){h+='<tr class="grp"><td>'+x.ci+'</td><td colspan="'+(span+nc)+'"><b>Company Code + Name: '+esc(x.co+' - '+x.coName)+(x.newC?'':' (continued)')+'</b></td></tr>';pc=x.co;pl=null}
  if(rk){h+='<tr><td>'+(grouped?x.li:k+1+(d.page-1)*d.size)+'</td><td>'+esc((grouped?'':x.co+' · ')+x.loc+' - '+x.locName)+'</td>'+xwLine(x.line)+'</tr>';if(x.subC)h+=xwTot('TOTAL',x.subC,1);return}
  if(grouped&&x.loc!==pl){h+='<tr class="grp"><td></td><td colspan="'+(5+nc)+'">Location Code + Name: '+esc(x.loc+' - '+x.locName)+(x.newL?'':' (continued)')+'</td></tr>';pl=x.loc}
  h+='<tr><td>'+(grouped?x.i:k+1+(d.page-1)*d.size)+'</td><td>'+esc(x.nik)+'</td><td>'+esc(x.nama)+'</td><td>'+esc(x.lvl)+'</td><td>'+dmy31(x.join)+'</td><td>'+dmy31(x.end)+'</td>'+xwLine(x.line)+'</tr>';
  if(x.subL)h+=xwTot('Total '+x.locName,x.subL,5);if(x.subC)h+=xwTot('TOTAL '+x.co+' - '+x.coName,x.subC,5)});return h}
const xwHead=d=>(d.tab==='rekap'?['No.','Location Code + Name']:['No.','Employee ID','Employee Name','Job Level Code','Join Date','End Date']).concat(upRptHead(d));
/* the card of the report (screen and PDF) */
function xwCard(r,d,P,grouped,pagerHtml){const kind=xwKind(r),lab=kind==='Upah'?'UPAH':'NU',H=xwHead(d),nc=upRptHead(d).reduce((a,h)=>a+h.sub.length,0),span=d.tab==='rekap'?1:5;
 const t=(d.tab==='rekap'?'REKAP ':'DETAIL ')+lab+' '+catLabel(d.cat)+' · '+perLabel(d.period);
 return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(t)+'</b><span class="mut small">'+(d.matched!==d.employees?d.matched+' of ':'')+d.employees+' employee(s)</span></div><div class="tw"><table class="sa-t up-t">'+hd2Html(H)+'<tbody>'+
  (xwBody(d,grouped)||'<tr><td colspan="'+(H.length+nc)+'" class="mut">'+(d.employees?'No row matches the search.':'No posted payroll for this month.')+'</td></tr>')+'</tbody>'+(d.matched?'<tfoot>'+xwTot('TOTAL ALL',d.totals,span,'tot')+'</tfoot>':'')+'</table></div>'+(pagerHtml||'')+sigHtml(xwRep(r),P.cat)+'</section>'}
function xwPager(r,d){const b=(l,p,dis)=>B(l,'xwpg',{sm:1,id:p,r,dis});
 return '<div class="tbar" style="justify-content:flex-end;gap:8px;flex-wrap:wrap"><label class="row small mut" style="gap:6px">Rows per page<select data-chg="xwf" data-r="'+r+'" data-k="wps" style="width:auto">'+XWGS.map(n=>'<option'+(n===d.size?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
  '<span class="mut small">Page '+d.page+' of '+d.pages+' · '+d.total+' row(s)</span>'+b('First',1,d.page<=1)+b('Previous',d.page-1,d.page<=1)+b('Next',d.page+1,d.page>=d.pages)+b('Last',d.pages,d.page>=d.pages)+'</div>'}
function xwView(r){const kind=xwKind(r),P=pst(r),W=xwS(r),title=xwRep(r);P.tab=P.tab||'rekap';
 const sub=(kind==='Upah'?'Wage components (Upah)':'Non-wage components (Non Upah)')+' of posted payroll per company and payroll location. The columns are the salary components of type "'+kind+'" (Salary Component › Type) with an amount in the month.';
 xwMeta(r);if(!W.meta)return ph(title,sub)+(W.err?'<div class="banner" role="alert">'+esc(W.err)+'</div>'+B('Try again','xwagain',{r}):'<div class="card empty" role="status">Loading the months…</div>');
 const M=W.meta,rk=P.tab==='rekap',sel=(k,opts,lab)=>'<select data-chg="xwf" data-r="'+r+'" data-k="'+k+'" aria-label="'+lab+'" style="width:auto;max-width:260px">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(P[k]||'')===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
 const sorts=rk?[['group','Order: company and location'],['nik','Order: location code'],['nama','Order: location name'],['thp','Order: THP']]:[['group','Order: company and location'],['nik','Order: Employee ID'],['nama','Order: name'],['thp','Order: THP']];
 const bar=rpBar(r,P,sel('per',(M.periods.length?M.periods:[P.per]).map(p=>[p,perLabel(p)]),'Period')+sel('cat',[['','Category: All']].concat(M.cats.map(c=>[c.kode,c.nama])),'Category')+
  '<div class="seg" role="tablist"><button class="'+(rk?'on':'')+'" data-act="xwtab" data-id="rekap" data-r="'+r+'">Rekap</button><button class="'+(rk?'':'on')+'" data-act="xwtab" data-id="detail" data-r="'+r+'">Detail</button></div>'+
  '<input type="search" data-chg="xwf" data-r="'+r+'" data-k="wq" value="'+esc(P.wq||'')+'" placeholder="'+(rk?'Search company or location…':'Search Employee ID or name…')+'" aria-label="Search" style="width:220px">'+
  sel('ws',sorts,'Order')+sel('wd',[['asc','Ascending'],['desc','Descending']],'Direction')+B('View','xwview',{p:1,r,i:'search'}),
  B('Excel (Rekap + Detail)','xwxl',{i:'dl',r,dis:!P.wview||!W.d})+B('PDF','xwpdf',{i:'file',r,dis:!P.wview||!W.d}));
 let body;if(!P.wview)body='<div class="card empty" role="status">Choose the month and the category, then press View.</div>';
 else{xwLoad(r);const d=W.d;if(W.err)body='<div class="banner" role="alert">'+esc(W.err)+'</div>';
  else if(!d)body='<div class="card empty" role="status">Reading the report from the server…</div>';
  else body=(W.busy?'<div class="mut small" role="status" style="margin-bottom:6px">Reading…</div>':'')+(d.inc.length||!d.employees?'':rpNote('No salary component of type "'+kind+'" has an amount in this month.'))+xwCard(r,d,P,true,xwPager(r,d))}
 return ph(title,sub)+bar+body}
const _page200=page;page=function(){const r=S.v;if(SRV.me&&SRV.ready&&XWG.includes(r)){if(typeof xClear==='function')xClear();return xwView(r)}return _page200.apply(this,arguments)};
/* opened again: the filters stay, the report is read again only after View */
const _go200=go;go=function(r){if(XWG.includes(r)&&r!==S.v){const W=xwS(r);W.d=null;W.key='';W.err='';pst(r).wview=0}return _go200.apply(this,arguments)};
CHG.xwf=el=>{const P=pst(el.dataset.r);P[el.dataset.k]=el.value;P.pg=1;render()};
ACT.xwview=(id,b)=>{const r=b.dataset.r,P=pst(r),el=document.querySelector('input[data-chg="xwf"][data-k="wq"]');if(el)P.wq=el.value;P.wview=1;xwS(r).key='';render()};
ACT.xwagain=(id,b)=>{const W=xwS(b.dataset.r);W.err='';W.meta=null;render()};
ACT.xwtab=(id,b)=>{const P=pst(b.dataset.r);P.tab=id;P.pg=1;render()};
ACT.xwpg=(id,b)=>{pst(b.dataset.r).pg=+id||1;render()};
/* Excel: the same two sheets as before, with every row of the filter read page by page from the server */
ACT.xwxl=(id,b)=>{const r=b.dataset.r,P=pst(r),kind=xwKind(r),lab=kind==='Upah'?'UPAH':'NU',rep=xwRep(r);
 srvWork('Reading the report for Excel…',async()=>{const R=await xwAll(r,'rekap'),Dt=await xwAll(r,'detail'),cat=R.cat;
  const head=t=>[['','','',{v:'Group',s:XS.hd},cat&&cat.grp||'All'],['','','',{v:'Region',s:XS.hd},cat&&cat.reg?(refFind('/lokasi_group',cat.reg)||{}).nama||cat.reg:'All'],[],['','','',xlTitle(t+' '+catLabel(cat))[0]],['','','',perLabel(R.period)],[]];
  const num=v=>v.map(x=>({v:x,s:XS.numtot}));
  const Hr=xwHead(R),[a1,a2,m1]=hd2Xl(Hr,7),R1=head('REKAP '+lab).concat([a1,a2]);
  R.rows.forEach(x=>{if(x.newC)R1.push([x.ci,{v:'Company Code + Name: '+x.co+' - '+x.coName,s:XS.hd}]);R1.push([x.li,x.loc+' - '+x.locName].concat(x.line.map(xN)));if(x.subC)R1.push(['',{v:'TOTAL',s:XS.tot}].concat(num(x.subC)))});
  R1.push(['',{v:'TOTAL ALL',s:XS.tot}].concat(num(R.totals)));
  const Hd=xwHead(Dt),[b1,b2,m2]=hd2Xl(Hd,7),R2=head('DETAIL '+lab).concat([b1,b2]);
  Dt.rows.forEach(x=>{if(x.newC)R2.push([x.ci,{v:'Company Code + Name: '+x.co+' - '+x.coName,s:XS.hd}]);if(x.newL)R2.push([x.li,{v:'Location Code + Name: '+x.loc+' - '+x.locName,s:XS.hd}]);
   R2.push([x.i,xT(x.nik),x.nama,x.lvl,xD(x.join),xD(x.end)].concat(x.line.map(xN)));if(x.subL)R2.push(['',{v:'Total '+x.locName,s:XS.tot},'','','',''].concat(num(x.subL)));if(x.subC)R2.push(['',{v:'TOTAL '+x.co+' - '+x.coName,s:XS.tot},'','','',''].concat(num(x.subC)))});
  R2.push(['',{v:'TOTAL ALL',s:XS.tot},'','','',''].concat(num(Dt.totals)));
  const nc=upRptHead(R).reduce((a,h)=>a+h.sub.length,0),nd=upRptHead(Dt).reduce((a,h)=>a+h.sub.length,0);
  saveXlsx((kind==='Upah'?'Rekap_Detail_Upah_':'Rekap_Detail_Non_Upah_')+R.period,xlsxBook([{name:'Rekap '+(kind==='Upah'?'Upah':'NU'),rows:R1.concat(sigRows(rep,P.cat,[1,Math.floor(nc/2),nc])),opt:{merges:m1,freezeRow:8,freezeCol:2,widths:[6,34].concat(Array(nc).fill(15))}},
   {name:'Detail '+(kind==='Upah'?'Upah':'NU'),rows:R2.concat(sigRows(rep,P.cat,[1,Math.floor(nd/2)+4,nd+4])),opt:{merges:m2,freezeRow:8,freezeCol:3,widths:[6,14,28,10,12,12].concat(Array(nd).fill(15))}}]));
  return ()=>toast(Dt.rows.length+' employee(s) written to Excel.')}).then(f=>f&&f(),e=>srvInfo('Not exported',[e.message]))};
/* PDF: Rekap and/or Detail of the whole filter on a chosen paper (41-hris-payroll.js) */
ACT.xwpdf=(id,b)=>{const r=b.dataset.r,P=pst(r);openModal({k:'pmf',t:'PDF '+xwRep(r),sub:'The print window opens: choose "Save as PDF" there. The paper below is sent to the printer; check it is the same in the print window.',
 fs:'Paper*#paper:sel=F4,A4,Legal,Letter|Orientation*#ori:sel=Landscape,Portrait|Content*#what:sel=Rekap,Detail,Rekap + Detail',vals:{paper:'F4',ori:'Landscape',what:P.tab==='detail'?'Detail':'Rekap'},act:'xwpdfgo',ctx:{r},ok:'Make PDF',i:'file'})};
PMOK.xwpdfgo=(o,M)=>{const r=M.ctx.r,P=pst(r);S.modal=null;render();const tabs=o.what==='Rekap + Detail'?['rekap','detail']:[o.what.toLowerCase()];
 srvWork('Reading the report for the PDF…',async()=>{let html='';for(const t of tabs){const d=await xwAll(r,t);html+='<div class="rp-page">'+xwCard(r,d,P,true,'')+'</div>'}return ()=>{
  let st=document.getElementById('xpaper');if(!st){st=document.createElement('style');st.id='xpaper';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:'+XPAPER[o.paper]+' '+o.ori.toLowerCase()+';margin:8mm}#rptprint table{font-size:7pt;border-collapse:collapse}#rptprint th,#rptprint td{padding:2px 4px}#rptprint thead{display:table-header-group}#rptprint .tw{overflow:visible}}';rptPrint(html)}}).then(f=>f&&f(),e=>srvInfo('No PDF',[e.message]))};

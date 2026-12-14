/* ===== Server paging of the transaction lists (the user, 07-12-2026) =====
 * A transaction list (PCN, salary decision, leave, loan, warning, new employee, ...) reads only the page that is shown:
 * page, rows per page, status, period, date range and search go to the server, which answers that page, the total and
 * the number of each status. Changing the page or a filter reads the server again (with "Loading…"). Export reads every
 * record of the filter when it is clicked. Only a filter on a value inside the record (Type) still reads the whole
 * filtered list, because the content of a record is encrypted and the database cannot filter it.
 * Analysis: docs/ANALISA-PAGINATION.md */
const XP2={},XPT={},XPE={};
/* the filter of a read that the server refused (e.g. too many rows per page): shown as an error, not read again until it changes */
/* the status "Drafts" is not a status of the server: the drafts are read from drafts?route= (48-hris-paging.js) */
const xpOn=r=>!!(SRV.types[r]&&SRV.ready&&S.auth)&&(()=>{const P=pst(r);return !P.typ&&P.det==null&&!P.mass&&(P.ttab||'Todo')!=='Draft'})();
const xpEnd=p=>{const [y,m]=p.split('-').map(Number);return p+'-'+String(new Date(y,m,0).getDate()).padStart(2,'0')};
/* the filter of the screen as a query of the server (without the page) */
function xpQuery(r){const P=pst(r),[tab,d1,d2]=xPKey(r).split('|'),st=(XPST[tab]||['']).filter(Boolean).join(',');let a=d1,b=d2;
 if(P.per&&/^\d{4}-\d\d$/.test(P.per)){const f=P.per+'-01',t=xpEnd(P.per);a=a&&a>f?a:f;b=b&&b<t?b:t}
 const q=(P.q||'').trim();return (st?'&status='+st:'')+(q?'&search='+encodeURIComponent(q):'')+(a?'&date_from='+a:'')+(b?'&date_to='+b:'')}
const xpKey2=r=>{const P=pst(r);return [xpQuery(r),P.pg||1,pgSize(r)].join('#')};
const xpPath=(r,q)=>r===NEW?'new-employees?with_data=1'+q:'transactions?with_data=1&type='+encodeURIComponent(r)+q;
const xpRow=(r,x)=>r===NEW?neRow(x):srvTrx(r,x);
/* the keys are those of the request: a filter restored while it ran (the period after a reload) reads again (13-12-2026) */
async function xpFetch(r){const P=pst(r),key=xpKey2(r),k1=xPKey(r),ps=pgSize(r);let pg=P.pg||1;
 let d=await sapi('GET',xpPath(r,xpQuery(r)+'&counts=1&page='+pg+'&limit='+ps));
 /* a page after the last one (the list became shorter): the last page */
 const last=Math.max(1,Math.ceil((+d.total||0)/ps));if(pg>last){P.pg=pg=last;d=await sapi('GET',xpPath(r,xpQuery(r)+'&counts=1&page='+pg+'&limit='+ps))}
 DB[r]=(d.rows||[]).map(x=>xpRow(r,x));srvKeep(r);XP2[r]={key,total:+d.total||0,counts:d.counts||{}};XPKEY[r]=k1;if(r===SKR||r===NEW)XSAL.d={};return key}
const _srvLoad75=srvLoad;srvLoad=async function(route){if(!xpOn(route))return _srvLoad75.apply(this,arguments);if(SRV.wait[route])return SRV.wait[route];
 return SRV.wait[route]=(async()=>{try{await xpFetch(route);delete SRV.err[route];delete XPE[route]}catch(e){SRV.err[route]=e.message;XPE[route]=xpKey2(route)}
  finally{SRV.loaded[route]=1;SRV.lastLoad[route]=Date.now();delete SRV.wait[route]}})()};
/* the filter changed: read the page again (typing in the search waits a moment), the old rows stay until then */
function xpNeed(r){if(!xpOn(r)||!SRV.loaded[r]||SRV.wait[r])return;const x=XP2[r];if(x&&x.key===xpKey2(r))return;if(XPE[r]===xpKey2(r))return;
 clearTimeout(XPT[r]);XPT[r]=setTimeout(()=>{if(S.v!==r)return;srvLoad(r).then(()=>{if(S.v===r)render()})},x?250:0)}
const _page75=page;page=function(){const r=S.v;
 /* the list was read whole before (Type filter, or before this file): read it as a page first */
 /* not after an error of the server: that read again on every render, without end */
 if(xpOn(r)&&SRV.loaded[r]&&!XP2[r]&&!SRV.wait[r]&&!SRV.err[r]){srvLoad(r).then(()=>{if(S.v===r)render()});return srvWait(r)}
 /* from a page to the whole list (Type filter): the whole filtered list is read once */
 if(SRV.types[r]&&SRV.ready&&S.auth&&!xpOn(r)&&XP2[r]&&!SRV.wait[r]&&pst(r).det==null){delete XP2[r];SRV.loaded[r]=0}
 xpNeed(r);const h=_page75.apply(this,arguments);if(!xpOn(r)||typeof h!=='string'||!XP2[r])return h;
 /* the number of each status, from the server */
 const c=XP2[r].counts||{},n=k=>+(c[k]||0),N={Todo:n('Open')+n('Approved'),All:Object.keys(c).reduce((a,k)=>a+n(k),0),Open:n('Open'),Approved:n('Approved'),Posted:n('Posted'),Closed:n('Canceled')};
 return h.replace(/(<select data-chg="trxst"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,o,b)=>a+o.replace(/<option value="(\w+)"([^>]*)>([^<]*?)(?:\s*\([\d.,]+\))?<\/option>/g,(m2,k,at,l)=>'<option value="'+k+'"'+at+'>'+l+(k in N?' ('+N[k].toLocaleString('id-ID')+')':'')+'</option>')+b)};
/* the rows of the page are already filtered by the server: the screen does not filter them again by search and period */
const _trxRows75=trxRows;trxRows=function(route){if(!xpOn(route))return _trxRows75.apply(this,arguments);const P=pst(route),q=P.q,per=P.per;P.q='';P.per='';
 try{return _trxRows75.apply(this,arguments)}finally{P.q=q;P.per=per}};
/* the list shows the page of the server, with the pager of the server's total */
function xpPager(r){const P=pst(r),x=XP2[r]||{total:0},tot=x.total,pz=pgSize(r),pages=Math.max(1,Math.ceil(tot/pz)),cur=Math.min(P.pg||1,pages),s0=(cur-1)*pz,er=!SRV.wait[r]&&XPE[r]===xpKey2(r)?SRV.err[r]:'',busy=!er&&(!!SRV.wait[r]||x.key!==xpKey2(r));
 let b='<button data-act="trxpg" data-r="'+esc(r)+'" data-id="'+(cur-1)+'" aria-label="Previous page"'+(cur<=1?' disabled':'')+'>‹</button>';
 for(let i=1;i<=pages;i++){if(pages>7&&i>1&&i<pages&&Math.abs(i-cur)>1){if(i===2||i===pages-1)b+='<span style="padding:0 4px">…</span>';continue}
  b+='<button class="'+(i===cur?'on':'')+'" data-act="trxpg" data-r="'+esc(r)+'" data-id="'+i+'"'+(i===cur?' aria-current="page"':'')+'>'+i+'</button>'}
 b+='<button data-act="trxpg" data-r="'+esc(r)+'" data-id="'+(cur+1)+'" aria-label="Next page"'+(cur>=pages?' disabled':'')+'>›</button>';
 return '<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel(r)+'<span>'+(tot?'Showing '+(s0+1).toLocaleString('id-ID')+'–'+Math.min(s0+pz,tot).toLocaleString('id-ID')+' of '+tot.toLocaleString('id-ID'):'0 data')+'</span>'+
  (busy?'<span role="status" class="chip">Loading…</span>':'')+(er?'<span class="chip" role="alert">'+esc(er)+'</span>':'')+'</span><div class="pb">'+b+'</div></div>'}
const _vtrx75=V.trx;V.trx=route=>{if(!xpOn(route)||!XP2[route])return _vtrx75(route);const P=pst(route),real=P.pg||1;P.pg=1;let h;try{h=_vtrx75(route)}finally{P.pg=real}
 if(typeof h!=='string'||h.indexOf('<tbody>')<0)return h;const i=h.lastIndexOf('<div class="pg">');
 if(i>=0){const e=h.indexOf('</div></div>',h.indexOf('<div class="pb">',i));if(e>0)return h.slice(0,i)+xpPager(route)+h.slice(e+12)}
 const t=h.lastIndexOf('</tbody></table></div>');return t<0?h:h.slice(0,t+22)+xpPager(route)+h.slice(t+22)};
/* a page button or rows per page: read that page */
ACT.trxpg=(id,b)=>{const r=b.dataset.r,P=pst(r);P.pg=Math.max(1,+id||1);render()};
/* Export: every record of the filter, read when it is clicked */
const _trxexp75=ACT.trxexp;ACT.trxexp=async(id,b)=>{const r=b.dataset.r;if(!xpOn(r))return _trxexp75(id,b);
 await srvWork('Reading every record of the filter…',async()=>{const page=DB[r],all=(await srvAll(xpPath(r,xpQuery(r)))).map(x=>xpRow(r,x)),P=pst(r);
  DB[r]=all;XP2[r].all=1;try{const q=P.q,per=P.per;P.q='';P.per='';try{_trxexp75(id,b)}finally{P.q=q;P.per=per}}finally{DB[r]=page;delete XP2[r].all;srvKeep(r)}})};

/* ===== Personal Data Center: the list reads only its page (the user, 07-12-2026) =====
 * The filters of the screen hold names (company, organization, job title, location, employment type): they are sent as
 * the codes of those names. The short employee list of the start stays for the choice lists of every screen. */
const XE={},XEK={nama_perusahaan:['kode_perusahaan','company_code'],department:['kode_department','department_code'],posisi:['kode_posisi','job_title_code'],
 lokasi_fisik:['kode_lokasi_fisik','physical_location_code'],tipe_karyawan:['kode_tipe_karyawan','employee_type_code'],kode_tingkat_jabatan:['kode_tingkat_jabatan','job_level_code']};
const xeOn=()=>!!(SRV.ready&&S.auth&&S.v===SRVPDC&&!pst(SRVPDC).open);
function xeQuery(){const F=pst(SRVPDC).pf||{};let q='';
 Object.keys(XEK).forEach(k=>{const v=F[k],vals=Array.isArray(v)?v:(v?[v]:[]);if(!vals.length)return;const [ck,api]=XEK[k];
  const codes=k==='kode_tingkat_jabatan'?vals:[...new Set((DB[SRVPDC]||[]).filter(e=>vals.includes(e[k])).map(e=>e[ck]).filter(Boolean))];
  q+='&'+api+'='+encodeURIComponent(codes.length?codes.join(','):'-')});
 const st=F.status;if(st&&(!Array.isArray(st)||st.length))q+='&status='+encodeURIComponent([].concat(st).join(','));return q}
const xeKey=()=>{const P=pst(SRVPDC);return [xeQuery(),P.pg||1,pgSize(SRVPDC)].join('#')};
async function xeFetch(){const P=pst(SRVPDC),key=xeKey(),ps=pgSize(SRVPDC);let pg=P.pg||1;XE.busy=key;
 try{let d=await sapi('GET','employees?page='+pg+'&limit='+ps+xeQuery());const last=Math.max(1,Math.ceil((+d.total||0)/ps));
  if(pg>last){P.pg=pg=last;d=await sapi('GET','employees?page='+pg+'&limit='+ps+xeQuery())}
  XE.rows=(d.rows||[]).map(x=>{const e=srvEmp(x),N=d.names||{};['perusahaan:company_code:nama_perusahaan','department:department_code:department','posisi:job_title_code:posisi','lokasi:physical_location_code:lokasi_fisik','tipe_karyawan:employee_type_code:tipe_karyawan']
   .forEach(t=>{const [c,f,k]=t.split(':');if(!e[k])e[k]=((N['/'+c]||{})[x[f]])||''});return e});XE.total=+d.total||0;XE.key=xeKey();delete XE.err;delete XE.ekey}
 catch(e){XE.err=e.message;XE.ekey=key}finally{XE.busy=null}}
let XET=0;
const _vpdc75=V.pdc;V.pdc=route=>{if(!xeOn()||route!==SRVPDC)return _vpdc75(route);
 if(XE.key!==xeKey()&&!XE.busy&&XE.ekey!==xeKey()){clearTimeout(XET);XET=setTimeout(()=>{if(xeOn())xeFetch().then(()=>{if(xeOn())render()})},XE.rows?150:0)}
 /* before the first page arrives the list of the start is shown */
 if(!XE.rows)return _vpdc75(route);
 const P=pst(SRVPDC),real=P.pg||1,keep=pdcList20;P.pg=1;pdcList20=()=>XE.rows.slice();let h;try{h=_vpdc75(route)}finally{pdcList20=keep;P.pg=real}
 if(typeof h!=='string')return h;const tot=XE.total||0;
 h=h.replace(/(<b style="color:var\(--ink\)">)\d+(<\/b> employee)s?/,(m,a,b)=>a+tot.toLocaleString('id-ID')+b+(tot===1?'':'s'));
 const pz=pgSize(route),pages=Math.max(1,Math.ceil(tot/pz)),cur=Math.min(real,pages),s0=(cur-1)*pz,busy=!!XE.busy||(XE.key!==xeKey()&&XE.ekey!==xeKey());
 let b='<button data-act="pg" data-r="'+esc(route)+'" data-id="'+(cur-1)+'" aria-label="Previous page"'+(cur<=1?' disabled':'')+'>‹</button>';
 for(let i=1;i<=pages;i++){if(pages>7&&i>1&&i<pages&&Math.abs(i-cur)>1){if(i===2||i===pages-1)b+='<span style="padding:0 4px">…</span>';continue}
  b+='<button class="'+(i===cur?'on':'')+'" data-act="pg" data-r="'+esc(route)+'" data-id="'+i+'"'+(i===cur?' aria-current="page"':'')+'>'+i+'</button>'}
 b+='<button data-act="pg" data-r="'+esc(route)+'" data-id="'+(cur+1)+'" aria-label="Next page"'+(cur>=pages?' disabled':'')+'>›</button>';
 const pgH='<div class="pg"><span class="row" style="gap:14px">'+pgSel(route)+'<span>'+(tot?'Showing '+(s0+1).toLocaleString('id-ID')+'–'+Math.min(s0+pz,tot).toLocaleString('id-ID')+' of '+tot.toLocaleString('id-ID'):'0 data')+'</span>'+
  (busy?'<span role="status" class="chip">Loading…</span>':'')+(XE.err&&XE.ekey===xeKey()?'<span class="chip" role="alert">'+esc(XE.err)+'</span>':'')+'</span><div class="pb">'+b+'</div></div>';
 const i=h.lastIndexOf('<div class="pg">');if(i<0)return h;const e=h.indexOf('</div></div>',h.indexOf('<div class="pb">',i));return e<0?h:h.slice(0,i)+pgH+h.slice(e+12)};

/* ===== Sorting a page: the sort of the column headers goes to the server =====
 * A column the server cannot sort (a value inside an encrypted record, e.g. Type, Summary) sorts the rows of the page. */
const xsParam=(st,map)=>{if(!st)return '';const L=(st.g||[]).map(l=>[l,1]).concat(st.s?[[st.s,st.d||1]]:[]);
 const out=L.map(([l,d])=>map[l]?map[l]+':'+(d<0?'desc':'asc'):'').filter(Boolean);return out.length?'&sort='+encodeURIComponent(out.join(',')):''};
const XS_PDC={'Employee ID':'employee_no','Employee Name':'full_name','Join Date':'join_date','Termination Date':'resign_date','Employment Type':'employee_type_code','Job Level':'job_level_code',
 'Job Title':'job_title_code','Organization':'department_code','Location':'physical_location_code','Company':'company_code','Status':'employment_status'};
const xsTrx=r=>{const G=pst(r).__grid||{},st=Object.keys(G).filter(k=>k!=='vl'&&k!=='pdc').map(k=>G[k]).find(x=>x&&(x.s||(x.g||[]).length));
 const T=TRX[r]||{};return xsParam(st,{'No.':'number','Employee':'full_name','Status':'status','Created':'created_at','Created by / date':'created_at','Effective':'transaction_date',[T.dl||'Date']:'transaction_date'})};
{const q0=xpQuery;xpQuery=r=>q0(r)+xsTrx(r)}
{const q0=xeQuery;xeQuery=()=>q0()+xsParam(gridSt(SRVPDC,'pdc'),XS_PDC)}

/* ===== Master lists (menu lists): the list reads only its page =====
 * The whole master stays in the browser for the choice lists of every screen; the list itself shows the page of the
 * server, with its search (code, name and the values of the record), status, sort and total. A list with tabs or a filter
 * on a field keeps the rows of the browser. */
const XM={},XMT={};
function xmOn(r){if(!(SRV.ready&&S.auth&&S.v===r&&r!==SRVPDC&&!SRV.types[r]&&SRV.cols[r]&&SRV.cols[r].full))return false;const c=CFG[r];if(!c||c.t!=='list')return false;
 if(c.tabs||c.ttabs||c.stabs||c.ptabs||c.tabs1||c.tabs2)return false;const P=pst(r);if(P.det!=null)return false;
 if(fltDefs(c).some(d=>P.f[d.k])||(c.advf&&P.adv&&Object.values(P.adv).some(Boolean))||(c.period&&(P.f.__per||P.f.__per2)))return false;
 if(c.st&&P.f.__st&&!['Active','Inactive'].includes(P.f.__st))return false;return true}
function xmQuery(r){const c=CFG[r],P=pst(r),q=(P.q||'').trim(),st=c.st?P.f.__st||'':'';const cols=dcols(c),map={};
 cols.forEach(x=>{map[x.l]=map[en(x.l)]=x.k==='aktif'||x.k==='status'?'status':x.k==='kode'?'record_key':x.k});
 return (q?'&search='+encodeURIComponent(q):'')+(st?'&status='+st:'')+xsParam(gridSt(r,'vl'),map)}
const xmKey=r=>{const P=pst(r);return [xmQuery(r),P.pg||1,pgSize(r)].join('#')};
async function xmFetch(r){const P=pst(r),ps=pgSize(r);let pg=P.pg||1;const path=p=>'masters?collection='+encodeURIComponent(r)+'&page='+p+'&limit='+ps+xmQuery(r);XM[r]=XM[r]||{};XM[r].busy=1;
 try{let d=await sapi('GET',path(pg));const last=Math.max(1,Math.ceil((+d.total||0)/ps));if(pg>last){P.pg=pg=last;d=await sapi('GET',path(pg))}
  XM[r].rows=(d.rows||[]).map((x,i)=>srvNames(r,srvMaster(r,x,i)));XM[r].total=+d.total||0;XM[r].key=xmKey(r);delete XM[r].err;delete XM[r].ekey}
 catch(e){XM[r].err=e.message;XM[r].ekey=xmKey(r)}finally{XM[r].busy=0}}
/* after a change the master is read again: the page too */
const _srvLoad75m=srvLoad;srvLoad=async function(route){const out=await _srvLoad75m.apply(this,arguments);if(XM[route])XM[route].key='';return out};
const _rowsOf75=rowsOf;rowsOf=function(route){if(xmOn(route)&&XM[route]&&XM[route].rows){const c=CFG[route],P=pst(route),keep=DB[dsOf(route)],q=P.q,st=P.f.__st;
  /* the page is filtered and sorted by the server: the screen only keeps its own columns */
  DB[dsOf(route)]=XM[route].rows;P.q='';P.f.__st='';try{return _rowsOf75.apply(this,arguments)}finally{DB[dsOf(route)]=keep;P.q=q;P.f.__st=st}}
 return _rowsOf75.apply(this,arguments)};
const _pager75=pager;pager=function(route,total){if(!(xmOn(route)&&XM[route]&&XM[route].rows))return _pager75.apply(this,arguments);
 const x=XM[route],P=pst(route),n=pgSize(route),tot=x.total,pages=Math.max(1,Math.ceil(tot/n)),cur=Math.min(P.pg||1,pages),busy=!!x.busy||(x.key!==xmKey(route)&&x.ekey!==xmKey(route));
 let b='<button data-act="pg" data-r="'+route+'" data-id="'+(cur-1)+'" aria-label="Previous page"'+(cur<=1?' disabled':'')+'>‹</button>';
 for(let i=1;i<=pages;i++){if(pages>7&&i>1&&i<pages&&Math.abs(i-cur)>1){if(i===2||i===pages-1)b+='<span style="padding:0 4px">…</span>';continue}
  b+='<button class="'+(i===cur?'on':'')+'" data-act="pg" data-r="'+route+'" data-id="'+i+'"'+(i===cur?' aria-current="page"':'')+'>'+i+'</button>'}
 b+='<button data-act="pg" data-r="'+route+'" data-id="'+(cur+1)+'" aria-label="Next page"'+(cur>=pages?' disabled':'')+'>›</button>';
 return {s:0,n,html:'<div class="pg"><span class="row" style="gap:14px">'+pgSel(route)+'<span>Page '+cur+' of '+pages+' · '+tot.toLocaleString('id-ID')+' data</span>'+
  (busy?'<span role="status" class="chip">Loading…</span>':'')+(x.err&&x.ekey===xmKey(route)?'<span class="chip" role="alert">'+esc(x.err)+'</span>':'')+'</span><div class="pb">'+b+'</div></div>'}};
const _vList75=vList;vList=function(route){if(xmOn(route)){const x=XM[route];if(!x||(x.key!==xmKey(route)&&!x.busy&&x.ekey!==xmKey(route))){clearTimeout(XMT[route]);
  XMT[route]=setTimeout(()=>{if(xmOn(route))xmFetch(route).then(()=>{if(S.v===route)render()})},x&&x.rows?200:0)}}
 return _vList75.apply(this,arguments)};

/* ===== Module lists (Medical, Business Trip, Recruitment, ...): the list reads only its page of 50 =====
 * The search finds the employee (ID or name): the fields of a module record are private and encrypted on the server.
 * A module without an employee (contract letter, candidates): the server searches inside the opened fields. */
{const XMP={};let pageOf=null;
 const _xLoad75=xLoad;xLoad=function(r,work){if(r!==pageOf)return _xLoad75.apply(this,arguments);const P=xp(r),lp=P.__lp||1,q=P.__q||'';
  return _xLoad75(r,async p=>{const d=await sapi('GET','modules/records?collection='+encodeURIComponent(r)+(p.f?'&status='+encodeURIComponent(p.f):'')+'&page='+lp+'&limit=50'+(q?'&search='+encodeURIComponent(q):''));
   p.rows=d.rows||[];XMP[r]={total:+d.total||0,key:[p.f||'',q,lp].join('#')}})};
 const _xModule75=xModule;xModule=function(r){if(!SRV.ready)return _xModule75.apply(this,arguments);const P=xp(r),key=[P.f||'',P.q||'',P.lp||1].join('#');
  /* another page, status or search: read again */
  if(P.st==='ok'&&XMP[r]&&XMP[r].key!==key)P.st='';
  const lp=P.lp||1,q=P.q;pageOf=r;P.__lp=lp;P.__q=q||'';P.lp=1;P.q='';let h;try{h=_xModule75.apply(this,arguments)}finally{pageOf=null;P.lp=lp;P.q=q}
  if(typeof h!=='string'||!XMP[r]||P.st!=='ok')return h;
  h=h.replace(/(<input id="xmq"[^>]*value=")[^"]*"/,(m,a)=>a+esc(q||'')+'"');
  const n=Math.max(1,Math.ceil(XMP[r].total/50)),pg=Math.min(lp,n),bar='<div class="tbar">'+B('Previous','xmpg',{sm:1,r,id:pg-1,dis:pg<2})+'<span class="mut small">Page '+pg+' of '+n+' · '+XMP[r].total.toLocaleString('id-ID')+' data</span>'+B('Next','xmpg',{sm:1,r,id:pg+1,dis:pg>=n})+'</div>';
  const i=h.lastIndexOf('<div class="tbar"><button class="btn sm" data-act="xmpg"');return i>=0?h.slice(0,h.lastIndexOf('</section>')).slice(0,i)+bar+'</section>':h.replace(/<\/section>$/,bar+'</section>')}}

/* ===== Offboarding Clearance and Exit Interview: the list reads only its page ===== */
{let obOf=null;const XOP={};
 const _xl=xLoad;xLoad=function(r,work){if(r!==obOf)return _xl.apply(this,arguments);const P=xp(r),pg=pst(r).pg||1,ps=pgSize(r),q=P.__q||'';
  return _xl(r,async p=>{const d=await sapi('GET','modules/records?collection='+encodeURIComponent(r)+(p.f?'&status='+encodeURIComponent(p.f):'')+'&page='+pg+'&limit='+ps+(q?'&search='+encodeURIComponent(q):''));
   p.rows=d.rows||[];XOP[r]={total:+d.total||0,key:[p.f||'',q,pg,ps].join('#')}})};
 const _ob=xObPage;xObPage=function(r){if(![XOB,XEI].includes(r)||!SRV.ready)return _ob.apply(this,arguments);const P=xp(r),Q=pst(r),pg=Q.pg||1,ps=pgSize(r),q=P.q||'',key=[P.f||'',q,pg,ps].join('#');
  if(P.st==='ok'&&XOP[r]&&XOP[r].key!==key)P.st='';obOf=r;P.__q=q;P.q='';Q.pg=1;let h;try{h=_ob.apply(this,arguments)}finally{obOf=null;P.q=q;Q.pg=pg}
  if(typeof h!=='string'||!XOP[r]||P.st!=='ok')return h;h=h.replace(/(data-chg="xobq"[^>]*value=")[^"]*"/,(m,a)=>a+esc(q)+'"');
  const tot=XOP[r].total,pages=Math.max(1,Math.ceil(tot/ps)),cur=Math.min(pg,pages);
  let b='<button data-act="pg" data-r="'+r+'" data-id="'+(cur-1)+'" aria-label="Previous page"'+(cur<=1?' disabled':'')+'>‹</button>';
  for(let i=1;i<=pages;i++){if(pages>7&&i>1&&i<pages&&Math.abs(i-cur)>1){if(i===2||i===pages-1)b+='<span style="padding:0 4px">…</span>';continue}b+='<button class="'+(i===cur?'on':'')+'" data-act="pg" data-r="'+r+'" data-id="'+i+'">'+i+'</button>'}
  b+='<button data-act="pg" data-r="'+r+'" data-id="'+(cur+1)+'" aria-label="Next page"'+(cur>=pages?' disabled':'')+'>›</button>';
  const bar='<div class="pg"><span class="row" style="gap:14px">'+pgSel(r)+'<span>Page '+cur+' of '+pages+' · '+tot.toLocaleString('id-ID')+' data</span></span><div class="pb">'+b+'</div></div>';
  const i=h.indexOf('<div class="pg">');if(i<0)return h;const e=h.indexOf('</div></div>',h.indexOf('<div class="pb">',i));return e<0?h:h.slice(0,i)+bar+h.slice(e+12)}}

/* ===== Generate Leave and Medical Generate: the balances are read one page of 50 at a time (search on the employee) ===== */
{const XB={},PATH={'/generate_cuti':/^leave\/balances\?/,'/generate_medical':/^medical\/balances\?/};let balOf=null;
 const _sapi=sapi;sapi=async function(method,path){const r=balOf;if(!r||method!=='GET'||!PATH[r].test(path))return _sapi.apply(this,arguments);const P=xp(r),pg=P.__bpg||1,q=P.__bq||'';
  const d=await _sapi('GET',path+'&page='+pg+'&limit=50'+(q?'&search='+encodeURIComponent(q):''));XB[r]={total:+d.total||0,key:[P.y,q,pg].join('#')};return d.rows||[]};
 Object.keys(PATH).forEach(r=>{const _v=SRVX[r];if(!_v)return;SRVX[r]=function(route){const P=xp(r),q=P.q||'',pg=P.__bpg||1,key=[P.y,q,pg].join('#');
  if(P.st==='ok'&&XB[r]&&XB[r].key!==key)P.st='';balOf=r;P.__bq=q;P.q='';let h;try{h=_v.apply(this,arguments)}finally{balOf=null;P.q=q}
  if(typeof h!=='string'||!XB[r]||P.st!=='ok')return h;h=h.replace(/(<input id="xmq"[^>]*value=")[^"]*"/,(m,a)=>a+esc(q)+'"').replace(/<div class="tbar mut small">The first 500 of [\s\S]*?<\/div>/,'');
  const n=Math.max(1,Math.ceil(XB[r].total/50)),cur=Math.min(pg,n),bar='<div class="tbar">'+B('Previous','xbpg',{sm:1,r,id:cur-1,dis:cur<2})+'<span class="mut small">Page '+cur+' of '+n+' · '+XB[r].total.toLocaleString('id-ID')+' data</span>'+B('Next','xbpg',{sm:1,r,id:cur+1,dis:cur>=n})+'</div>';
  const i=h.indexOf('</table></div>',h.indexOf('id="xmq"'));return i<0?h:h.slice(0,i+14)+bar+h.slice(i+14)}});
 ACT.xbpg=(id,b)=>{const P=xp(b.dataset.r);P.__bpg=Math.max(1,+id||1);render()};
 /* a new search or year starts at page 1 */
 const _xmq=CHG.xmq;CHG.xmq=el=>{_xmq(el);if(PATH[el.dataset.r])xp(el.dataset.r).__bpg=1};
 const _xy=CHG.xyear;CHG.xyear=el=>{if(PATH[el.dataset.r])xp(el.dataset.r).__bpg=1;_xy(el)}}

/* ===== Personal Data Change: one page of 50 per status, with a search (request no., employee) ===== */
{const XD={};let on=false;
 const _sapi=sapi;sapi=async function(method,path){if(!on||method!=='GET'||path!=='data-changes')return _sapi.apply(this,arguments);const P=xp(XPDR),pg=P.__dpg||1,q=P.__dq||'';
  const d=await _sapi('GET','data-changes?page='+pg+'&limit=50'+(P.t&&P.t!=='All'?'&status='+P.t:'')+(q?'&search='+encodeURIComponent(q):''));XD.total=+d.total||0;XD.counts=d.counts||{};XD.key=[P.t,q,pg].join('#');return d.rows||[]};
 const _v=SRVX[XPDR];SRVX[XPDR]=function(r){const P=xp(r),q=P.__dq||'',pg=P.__dpg||1;P.t=P.t||'Open';if(P.st==='ok'&&XD.key!==[P.t,q,pg].join('#'))P.st='';
  on=true;let h;try{h=_v.apply(this,arguments)}finally{on=false}if(typeof h!=='string'||P.st!=='ok'||XD.key===undefined)return h;
  const c=XD.counts,N=k=>k==='All'?Object.values(c).reduce((a,x)=>a+ +x,0):+(c[k]||0);
  h=h.replace(/(data-act="xpdrt" data-id="(\w+)"[^>]*>[\s\S]*?)(\w+) \(\d+\)(<\/button>)/g,(m,a,k,l,e)=>a+l+' ('+N(k).toLocaleString('id-ID')+')'+e).replace(/ All \((\d+)\)<\/button>/,' this page ($1)</button>');
  h=h.replace('<div class="tbar"><div class="row" style="gap:6px">','<div class="tbar"><div class="row" style="gap:6px"><input id="xpdq" data-chg="xpdq" value="'+esc(q)+'" placeholder="Search no. or employee, then Enter" aria-label="Search" style="max-width:240px">');
  const n=Math.max(1,Math.ceil(XD.total/50)),cur=Math.min(pg,n),bar='<div class="tbar">'+B('Previous','xdpg',{sm:1,id:cur-1,dis:cur<2})+'<span class="mut small">Page '+cur+' of '+n+' · '+XD.total.toLocaleString('id-ID')+' data</span>'+B('Next','xdpg',{sm:1,id:cur+1,dis:cur>=n})+'</div>';
  const i=h.lastIndexOf('</section>');return i<0?h:h.slice(0,i)+bar+h.slice(i)};
 ACT.xdpg=id=>{xp(XPDR).__dpg=Math.max(1,+id||1);render()};
 CHG.xpdq=el=>{const P=xp(XPDR);P.__dq=el.value.trim();P.__dpg=1;render()};
 const _t=ACT.xpdrt;ACT.xpdrt=(id,b)=>{xp(XPDR).__dpg=1;return _t(id,b)}}

/* ---------- 9. Recruitment Process / Dashboard: only the candidates the board shows (pool), filtered on the server (07-12-2026) ---------- */
xRecLoad=async function(){const C='/recruitment_candidate_database',pool=S.v==='/recruitment_process'?'In Process':'In Process,Applicants';
 for(const c of XREC){if(!XMOD[c]){DB[c]=[];continue}const L_=await srvAll('modules/records?collection='+encodeURIComponent(c)+(c===C?'&'+encodeURIComponent('where[pool]')+'='+encodeURIComponent(pool):''));XRECV[c]={};
  DB[c]=L_.map(x=>{XRECV[c][x.id]=x;return Object.assign({id:x.id,nik:x.employee_no||'',status:x.status,created_at:srvTime(x.created_at)},x.data)});srvKeep(c)}};

/* ---------- 10. Accommodation & Transport: only the trips of the open tab (Approved or Closed), by status on the server (07-12-2026) ---------- */
xAccLoad=async function(){const t=pst(XACC).tab||0,L_=await srvAll('modules/records?collection='+encodeURIComponent(XTRIP)+'&status='+(t===0?'Approved':'Closed'));XACCV.r={};
 DB[XTRIP]=L_.map(x=>{XACCV.r[x.id]=x;const d=x.data;return Object.assign({},d,{id:x.id,no:'TRIP/'+String(x.created_at||'').slice(0,4)+'/'+String(x.id).padStart(4,'0'),nik:x.employee_no||'',nama:x.full_name||'',
  status:x.status==='Approved'?'Approved by Manager':x.status,origin:nmOf('/kota',d.origin)||d.origin,destination:nmOf('/kota',d.destination)||d.destination,transport:d.transport||'Not booked',hotel:d.hotel||'Not booked'})});srvKeep(XTRIP)};
(()=>{const f=SRVX[XACC];SRVX[XACC]=r=>{const P=xp(r),t=pst(r).tab||0;if(P.st&&P.__t!==t)P.st='';P.__t=t;return f(r)}})();

/* ---------- 11. Business Trip Purchase Report: only the purchases of the period (purchase date), filtered on the server (07-12-2026) ---------- */
(()=>{const f=SRVX[XPR],_xl=xLoad;
 xLoad=function(r,work){if(r!==XPR)return _xl.apply(this,arguments);const P=xp(r);
  return _xl.call(this,r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent('/ess_dinas_purchase')+'&'+encodeURIComponent('where[purchase_date]')+'='+encodeURIComponent((P.a||'')+'..'+(P.b||'')))})};
 SRVX[XPR]=r=>{const P=xp(r),k=(P.a||'')+'|'+(P.b||'');if(P.st&&P.__k!==undefined&&P.__k!==k)P.st='';const out=f(r);P.__k=(P.a||'')+'|'+(P.b||'');return out}})();

/* ===== The counts and total of a transaction list are read again after a change (test 08-12-2026) =====
 * After Approve or Post from the open record, the list showed "To process (1)" and "Showing 1–1 of 1" over an empty table:
 * the page of the server was kept because its filter key did not change. Any saved change of a transaction or new
 * employee now marks the pages as old, so the list reads its page, counts and total again when it is shown. */
const _sapi75c=sapi;sapi=async function(method,path){const d=await _sapi75c.apply(this,arguments);
 if(method!=='GET'&&/^(transactions|new-employees)(\/|$|\?)/.test(String(path)))Object.keys(XP2).forEach(r=>{XP2[r].key=''});return d};

/* Personal Data Center opens with the Active employees, sorted by Employee ID (the user, 14-12-2026); Clear filters keeps Active */
{const def=()=>{const P=pst(SRVPDC);if(!P.pf)P.pf={status:'Active'};const G=gridSt(SRVPDC,'pdc');if(!P.__xdef){P.__xdef=1;if(!G.s&&!(G.g||[]).length){G.s='Employee ID';G.d=1}}};
 const q0=xeQuery;xeQuery=()=>{def();return q0()};
 const v0=V.pdc;V.pdc=route=>{if(route===SRVPDC)def();return v0(route)};
 const c0=ACT.pdcfclr;ACT.pdcfclr=(id,b)=>{const r=c0(id,b);if(b&&b.dataset.r===SRVPDC){pst(SRVPDC).pf={status:'Active'};render()}return r}}

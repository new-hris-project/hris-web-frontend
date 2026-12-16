/* ===== Status filter without "To process" (the user, 13-12-2026: "To process itu sptnya tdk berguna") =====
 * A transaction list opens on "All statuses"; the other choices stay (In Progress, Approved, Posted, Cancelled / Rejected,
 * Drafts). Whatever still sets "To process" (Home To-do, after an upload or a save) shows "All statuses" instead. The period
 * still filters every choice; Home To-do clears the period itself. */
let stAll181=r=>{if(!SRV.types[r])return;const P=pst(r);P.__todo37=1;if(!P.ttab||P.ttab==='Todo')P.ttab='All'};
const _page181=page;page=function(){if(S.v)stAll181(S.v);const h=_page181.apply(this,arguments);
 return typeof h==='string'?h.replace(/<option value="Todo"[^>]*>[^<]*<\/option>/g,''):h};
/* before the paged loader is ready (the first open after a reload), "All statuses" would read every record of the years
 * (24,000 PCN: the page stayed on "Loading data"); that first read takes In Progress only, and the paged read of All
 * statuses follows as soon as the server is ready */
const _srvLoad181=srvLoad;srvLoad=async function(route){const P=SRV.types[route]?pst(route):null;
 if(!P||P.ttab!=='All'||xpOn(route))return _srvLoad181.apply(this,arguments);
 /* a Type filter (the list is read whole, filtered by period): the read takes every status, not In Progress only. Before
  * 16-12-2026 it took In Progress only and no paged read followed, so "All statuses (3)" showed "No record" */
 if(SRV.ready&&S.auth&&P.typ&&P.det==null&&!P.mass)return _srvLoad181.apply(this,arguments);
 P.ttab='Open';try{return await _srvLoad181.apply(this,arguments)}finally{P.ttab='All';XPKEY[route]='';if(XP2[route])XP2[route].key=''}};
/* ===== A list shows nothing until View is clicked (the user, 13-12-2026: "jgn tampilkan apa2 kecuali diklik view. terapkan disemua
 * form") =====
 * Every transaction list opens empty and reads nothing from the server; View reads the chosen period and status. Opening the list
 * again (from the menu or another list) asks for View again. A list opened by code that shows its own work (Home To-do, after an
 * upload or a save: they set "To process") reads at once. Drafts are read at once too. */
const vw181=r=>{const P=pst(r);return !!P.__viewed||(P.ttab||'All')==='Draft'};
const _stAll181b=stAll181;stAll181=r=>{if(SRV.types[r]&&pst(r).ttab==='Todo')pst(r).__viewed=1;_stAll181b(r)};
const _srvLoad181b=srvLoad;srvLoad=async function(route){if(!SRV.types[route]||vw181(route))return _srvLoad181b.apply(this,arguments);
 stAll181(route);if(vw181(route))return _srvLoad181b.apply(this,arguments);
 DB[route]=[];SRV.loaded[route]=1;delete SRV.err[route];XPKEY[route]=xPKey(route);if(typeof xpKey2==='function')XP2[route]={key:xpKey2(route),total:0,counts:{}}};
const _view181=ACT.trxdview;ACT.trxdview=(id,b)=>{const r=b.dataset.r,P=pst(r);P.__viewed=1;XPKEY[r]='';if(XP2[r])XP2[r].key='';_view181(id,b);
 if(!SRV.wait[r])srvLoad(r).then(()=>{if(S.v===r)render()})};
const _go181=go;go=function(r){if(r!==S.v&&SRV.types[r]){const P=pst(r);if(P.ttab!=='Todo')delete P.__viewed}return _go181.apply(this,arguments)};
const _page181b=page;page=function(){const h=_page181b.apply(this,arguments),r=S.v;if(typeof h!=='string'||!SRV.types[r]||vw181(r))return h;
 return h.replace('<span class="mut small">by transaction date</span>','<span class="mut small">by transaction date</span><b class="small" style="color:var(--warn,#b45309)">Choose the period and status, then click View.</b>')};
/* with a Type filter the whole list of the period is on the page: the number of each status counts those rows, of that type
 * (16-12-2026: the numbers of the server ignored the Type, e.g. "All statuses (43)" next to one record) */
const _page181c=page;page=function(){const h=_page181c.apply(this,arguments),r=S.v,P=SRV.types[r]?pst(r):null;
 if(typeof h!=='string'||!P||!P.typ||P.det!=null||P.mass||!SRV.loaded[r]||SRV.wait[r]||!TRX[r]||(P.ttab||'All')==='Draft')return h;
 const T=TRX[r],R=(DB[r]||[]).filter(x=>T.type(x)===P.typ),n=k=>R.filter(x=>inTab(x,k)).length,N={All:R.length,Todo:n('Open')+n('Approved'),Open:n('Open'),Approved:n('Approved'),Posted:n('Posted'),Closed:n('Closed')};
 return h.replace(/(<select data-chg="trxst"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,o,b)=>a+o.replace(/<option value="(\w+)"([^>]*)>([^<]*?)(?:\s*\([\d.,]+\))?<\/option>/g,(m2,k,at,l)=>'<option value="'+k+'"'+at+'>'+l+(k in N?' ('+N[k].toLocaleString('id-ID')+')':'')+'</option>')+b)};

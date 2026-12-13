/* ===== Status filter without "To process" (the user, 13-12-2026: "To process itu sptnya tdk berguna") =====
 * A transaction list opens on "All statuses"; the other choices stay (In Progress, Approved, Posted, Cancelled / Rejected,
 * Drafts). Whatever still sets "To process" (Home To-do, after an upload or a save) shows "All statuses" instead. The period
 * still filters every choice; Home To-do clears the period itself. */
const stAll181=r=>{if(!SRV.types[r])return;const P=pst(r);P.__todo37=1;if(!P.ttab||P.ttab==='Todo')P.ttab='All'};
const _page181=page;page=function(){if(S.v)stAll181(S.v);const h=_page181.apply(this,arguments);
 return typeof h==='string'?h.replace(/<option value="Todo"[^>]*>[^<]*<\/option>/g,''):h};
/* before the paged loader is ready (the first open after a reload), "All statuses" would read every record of the years
 * (24,000 PCN: the page stayed on "Loading data"); that first read takes In Progress only, and the paged read of All
 * statuses follows as soon as the server is ready */
const _srvLoad181=srvLoad;srvLoad=async function(route){const P=SRV.types[route]?pst(route):null;
 if(!P||P.ttab!=='All'||xpOn(route))return _srvLoad181.apply(this,arguments);
 P.ttab='Open';try{return await _srvLoad181.apply(this,arguments)}finally{P.ttab='All';XPKEY[route]='';if(XP2[route])XP2[route].key=''}};
/* a typed period applies at once (the user, 13-12-2026: the dates showed 01-12 to 31-12 but the list still had All statuses
 * (23,996) until View was clicked); a From after To waits for View, which says what is wrong */
const _trxd181=CHG.trxd;CHG.trxd=el=>{_trxd181(el);const P=pst(el.dataset.r),nv=k=>P['_'+k]!==undefined?P['_'+k]:P[k],a=nv('d1'),z=nv('d2');
 if(/^\d{4}-\d\d-\d\d$/.test(a||'')&&/^\d{4}-\d\d-\d\d$/.test(z||'')&&a<=z&&(a!==P.d1||z!==P.d2))ACT.trxdview(null,el)};

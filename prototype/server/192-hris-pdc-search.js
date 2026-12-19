/* ===== Personal Data Center: nothing is read until Search (the user, 15-12-2026) =====
 * Every filter starts at All (no more Active by default: a resigned employee could not be opened). The list is read from the
 * server only after Search, or Enter in the search box (employee ID or name). Choosing a suggestion opens that employee,
 * whatever the filters say. */
{const R_=SRVPDC,P_=()=>pst(R_);
 const init=()=>{const P=P_();if(!P.__all15){P.__all15=1;P.pf={};P.go=0;P.qa=''}if(!P.pf)P.pf={};return P};
 /* the server list: only after Search, with the typed text */
 const f0=xeFetch;xeFetch=async function(){if(!P_().go){XE.key=xeKey();return}return f0.apply(this,arguments)};
 const q0=xeQuery;xeQuery=function(){const P=init(),qa=String(P.qa||'').trim();return q0.apply(this,arguments)+(qa?'&search='+encodeURIComponent(qa):'')};
 /* the employee that is opened is always in the list, also when the filters would leave it out */
 const l0=pdcList20;pdcList20=pdcList=function(P){const L_=l0.apply(this,arguments);if(P&&P.open&&P.nik&&!L_.some(e=>e.nik===P.nik)){const e=empAny(P.nik);if(e&&e.nik)return L_.concat([e])}return L_};
 const go_=()=>{const P=P_(),i=document.getElementById('pdcq');if(i)P.q=i.value;P.qa=String(P.q||'').trim();P.go=1;P.open=false;P.pg=1;P.nik=null;delete XE.key;render()};
 ACT.pdcgo=()=>go_();
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='pdcq'){e.preventDefault();e.stopPropagation();go_()}},true);
 const c0=ACT.pdcfclr;ACT.pdcfclr=function(id,b){const r=c0.apply(this,arguments);if(b&&b.dataset.r===R_){const P=P_();P.pf={};P.go=0;P.q='';P.qa='';P.open=false;delete XE.rows;delete XE.key;render()}return r};
 const cutSugg=h=>{const a=h.indexOf('<div class="sugg"');if(a<0)return h;let e=h.indexOf('</div>',a);if(h.startsWith('<div class="empty">',h.indexOf('>',a)+1))e=h.indexOf('</div>',e+6);return e<0?h:h.slice(0,a)+h.slice(e+6)};
 const v0=V.pdc;V.pdc=function(route){if(route!==R_)return v0.apply(this,arguments);const P=init();
  let h;if(!P.open&&!P.go){const keep=pdcList20,rows=XE.rows;pdcList20=()=>[];delete XE.rows;try{h=v0.apply(this,arguments)}finally{pdcList20=keep;if(rows)XE.rows=rows}}
  else h=v0.apply(this,arguments);
  if(typeof h!=='string')return h;
  /* after Enter or Search the list shows the result: the suggestions of the typed text are closed */
  if(P.go&&!P.open&&String(P.q||'').trim()===String(P.qa||''))h=cutSugg(h);
  const btn=B('Search','pdcgo',{sm:1,p:1,i:'srch',r:R_});
  /* U-36 (the user, 19-12-2026): the Search button sits right of the search box, on one line */
  if(!document.getElementById('pdcst36')){const st=document.createElement('style');st.id='pdcst36';st.textContent='.ph .row:has(>.pdc-s){flex-wrap:nowrap;align-items:center;gap:8px;align-self:flex-end}.ph .row>.pdc-s{order:1;width:360px;margin:0}.ph .row>[data-act=pdcgo]{order:2;flex:none}';document.head.appendChild(st)}
  h=h.replace(/(<button[^>]*data-act="pdcfclr")/,btn+' $1');if(!h.includes('data-act="pdcgo"'))h=h.replace('<div class="sbox pdc-s">',btn+'<div class="sbox pdc-s">');
  if(!P.open&&!P.go)h=h.replace('No employee matches the filters.','Choose the filters, or type an employee ID or name, then click <b>Search</b> (or press Enter). Nothing is read before Search.').replace(/(<b style="color:var\(--ink\)">)0(<\/b> employees?)/,'$1–$2');
  return h}}
/* Data Center buttons of other screens (Terminated Employee, contracts, org chart): open the profile of that employee, not
   the empty search (the user, 15-12-2026) */
{const o0=ACT.openemp;ACT.openemp=function(id){const P=pst(SRVPDC);if(!P.__all15){P.__all15=1;P.pf={};P.go=0;P.qa=''}
 const r=o0.apply(this,arguments);const Q=pst(SRVPDC);Q.nik=id;Q.open=true;Q.row=0;render();window.scrollTo(0,0);return r}}

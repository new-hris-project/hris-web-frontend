/* ---------- Salary Analysis: opens on Detail; Summary reads nothing until a period From–To is chosen and Load is clicked ----------
   (the user, 09-12-2026: the Summary read every month from January, which was heavy). The Summary of the payroll draws only
   the payroll runs of the chosen range; the months are read when Load is clicked. */
{const SAR='/salary_analysis',_v=V.salan;
 const pers=()=>[...new Set((DB.payruns||[]).map(r=>r.period))].sort();
 const opt=(L,v)=>L.map(p=>'<option value="'+p+'"'+(p===v?' selected':'')+'>'+esc(pfmt(p))+'</option>').join('');
 V.salan=route=>{const P=pst(route);P.sav=P.sav||'det';
  if((P.sak||'pay')!=='pay'||P.sav!=='sum')return _v(route);
  const L=pers(),last=L[L.length-1]||'';if(!L.includes(P.sf))P.sf=last;if(!L.includes(P.st))P.st=last;if(P.sf>P.st){const t=P.sf;P.sf=P.st;P.st=t}
  const go=P.sgo===P.sf+'|'+P.st,all=DB.payruns,yr=P.yr;
  DB.payruns=go?(all||[]).filter(r=>r.period>=P.sf&&r.period<=P.st):[];P.yr='';let h;
  try{h=_v(route)}finally{DB.payruns=all;P.yr=yr;if(typeof srvKeep==='function')srvKeep('payruns')}
  const pick='<label class="row small" style="gap:6px">From<select data-chg="saf" data-k="sf" style="height:36px" aria-label="From">'+opt(L,P.sf)+'</select></label>'+
   '<label class="row small" style="gap:6px">To<select data-chg="saf" data-k="st" style="height:36px" aria-label="To">'+opt(L,P.st)+'</select></label>'+B('Load','saload',{p:1,dis:!L.length});
  h=h.replace(/<label class="row small" style="gap:6px">Year<select[\s\S]*?<\/select><\/label>/,pick);
  return go?h:h.replace(/No posted payroll for [^<]*\./,'Choose the period From and To, then click Load.')};
 ACT.saload=()=>{const P=pst(SAR);P.sgo=P.sf+'|'+P.st;render()};
 /* a new choice of From or To waits for Load again */
 const _saf=CHG.saf;CHG.saf=el=>{_saf(el);if(el.dataset.k==='sf'||el.dataset.k==='st')render()}}

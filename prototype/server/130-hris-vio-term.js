/* ===== Findings 11-12-2026: Termination and Violation in the Personal Data Center, Violation levels =====
 * 1. Terminated Employee tab: only for an employee who is terminated (a posted termination: resign date or termination code).
 *    Termination List and Termination Detail (the layout of the old HRIS), read from the server for that one employee.
 * 2. Violation tab: the server lets the Personal Data Center read the records of one employee; Canceled ones are left out.
 * 3. Violation Level: while a warning letter is in its period, the next one must have a higher level (the server checks it on
 *    save, approve and post; the form shows the active letter and offers only the higher levels). */
{
const XTRM='/employee_termination',XVIO='/trn_pelanggaran';
/* Re-UAT 13-12-2026: a termination In Progress or Approved shows the tab too; every termination except Canceled / Rejected
   (trmRows130 reads Open, Approved and Posted only) */
const isTerm130=(e,nik)=>!!(e&&(e.tanggal_resign||e.kode_terminasi))||!!(nik&&SRV.ready&&((trmRows130(nik)||{}).rows||[]).length);
if(!PGRP.some(g=>g[0]==='termination'))PGRP.push(['termination','Terminated Employee']);
/* the old Termination section of Employment (37j, it read the browser data only) moves to this group */
{const s=secById('term');if(s){s.g='termination';s.l='Termination Application'}else SEC.push({g:'termination',id:'term',l:'Termination Application'})}
/* the group shows only for a terminated employee or one with a termination In Progress / Approved (Re-UAT 13-12-2026) */
const _prof130=pdcProfile;pdcProfile=function(route,nik){const e=empBy(nik);if(isTerm130(e,nik))return _prof130.apply(this,arguments);
 const P=pst(route),i=PGRP.findIndex(g=>g[0]==='termination'),g=PGRP.splice(i,1)[0];if(P.grp==='termination')P.grp='profile';
 try{return _prof130.apply(this,arguments)}finally{PGRP.splice(i,0,g)}};

/* the terminations of one employee (not canceled), read again after 20 seconds */
const TRM={},TRMW={};
function trmRows130(nik){const c=TRM[nik];
 if((!c||Date.now()-c.t>20000)&&!TRMW[nik]&&SRV.ready){TRMW[nik]=srvAll('transactions?with_data=1&status=Open,Approved,Posted&type='+encodeURIComponent(XTRM)+'&employee_no='+encodeURIComponent(nik))
  .then(L=>{TRM[nik]={t:Date.now(),rows:L.map(x=>Object.assign(srvTrx(XTRM,x),{__no:x.number||'',__cr:x.created_at||'',__bpjs:x.bpjs||null}))}}).catch(x=>{TRM[nik]={t:Date.now(),rows:[],err:x.message}})
  .finally(()=>{delete TRMW[nik];if(S.v===SRVPDC)render()})}
 return c||null}
const yn130=v=>v==='Yes'?'<span style="color:#15803d" aria-label="yes">✓ yes</span>':'<span style="color:#b91c1c" aria-label="no">✗ no</span>';
const stl130=s=>s==='Open'?'In Progress':s;
function trmDetail130(e,r,i,n,route){const d=x=>x?esc(dfmt(String(x).slice(0,10))):'',rs=k=>r[k]?esc(r[k]+' - '+(nmOf('/__terminasi',r[k])||'')):'',
  row=(l,v)=>'<tr><th scope="row" style="width:40%;text-align:left;font-weight:600;padding:9px 14px;border-bottom:1px solid var(--line,#e5e7eb)">'+esc(l)+'</th><td style="padding:9px 14px;word-break:break-word;border-bottom:1px solid var(--line,#e5e7eb)">'+(v===''||v==null?'<span class="mut">—</span>':v)+'</td></tr>',tb=L=>'<table style="width:100%;border-collapse:collapse"><tbody>'+L.map(x=>row(x[0],x[1])).join('')+'</tbody></table>';
 /* BPJS and tax: the records of the BPJS modules and PPh-21 Employee Define (a posted termination ends them on its effective date) */
 const bp=(k,w)=>{const m=(r.__bpjs||{})[k];return !m?'<span class="mut">No record</span>':(w||'Membership')+' ended: '+yn130(m.ended?'Yes':'No')+(m.end?' <span class="mut">· '+d(m.end)+'</span>':'')};
 const left=[['Application No.',esc(r.__no||'')],['Applied Date',d(r.tanggal_pengajuan)],['Effective Date',d(r.tanggal_efektif)],['Last Working Date',d(r.tanggal_kerja_terakhir)],
   ['Internal Reason',rs('kode_terminasi')],['External Reason',rs('alasan_eksternal')||rs('kode_terminasi')],['Description',esc(r.deskripsi||'')],['BPJS Ketenagakerjaan',bp('employment')],['Initiator',esc(r.created_by||'')],['Status',chipFor(stl130(r.status))]];
 const right=[['BPJS Kesehatan',bp('health')],['PTKP',bp('ptkp','Record')],['KPP',bp('kpp','Record')],['PPh Template',bp('pph_template','Record')],['Proportional Payroll',yn130(r.proporsional_payroll)],['Severance Process',yn130(r.hitung_pesangon)+(r.hitung_pesangon==='Yes'&&r.bayar_pesangon?' <span class="mut">· via '+esc(r.bayar_pesangon)+'</span>':'')],
   ['Rehiring',yn130(r.rehire)],['Service Period',esc(svcTxt(e.tanggal_bergabung,r.tanggal_efektif||e.tanggal_resign||TODAY))],['Approved',r.approved_at?d(r.approved_at)+(r.approved_by?' · '+esc(r.approved_by):''):''],
   ['Posted',r.posted_at?d(r.posted_at)+(r.posted_by?' · '+esc(r.posted_by):''):''],['Cancel Reason',esc(r.canceled_reason||'')]];
 return '<div class="card" style="overflow:hidden"><div class="tbar"><b>Termination Detail</b><div class="row" style="gap:6px">'+
  '<button class="icb bd" data-act="pdctm" data-r="'+route+'" data-id="'+(i-1)+'" aria-label="Previous termination"'+(i<=0?' disabled':'')+'>'+ic('left',16)+'</button><span class="small mut">'+(i+1)+' of '+n+'</span>'+
  '<button class="icb bd" data-act="pdctm" data-r="'+route+'" data-id="'+(i+1)+'" aria-label="Next termination"'+(i>=n-1?' disabled':'')+'>'+ic('right',16)+'</button>'+
  B('Open in Employee Termination','goto',{sm:1,i:'srch',id:XTRM})+'</div></div><div class="grid g2" style="gap:0">'+tb(left)+tb(right)+'</div></div>'}
function pdcTerm130(route,e){const P=pst(route),c=trmRows130(e.nik);
 if(!c)return '<div class="card" style="padding:16px"><span class="mut" role="status">Loading the termination from the server…</span></div>';
 const R=c.rows,view=P.tmv||'detail';let i=+P.tmi;if(!(i>=0&&i<R.length)){i=R.findIndex(r=>r.status==='Posted');if(i<0)i=0}
 const sub='<div class="tabs sc" role="tablist" aria-label="Termination">'+[['list','Termination List'],['detail','Termination Detail']].map(t=>'<button role="tab" aria-selected="'+(t[0]===view)+'" class="'+(t[0]===view?'on':'')+'" data-act="pdctmv" data-r="'+route+'" data-id="'+t[0]+'">'+t[1]+(t[0]==='list'?'<span class="n">'+R.length+'</span>':'')+'</button>').join('')+'</div>';
 const err=c.err?'<div class="banner" role="alert" style="margin-bottom:12px">'+esc(c.err)+'</div>':'';
 if(!R.length)return '<div class="card ptabs">'+sub+'</div><div style="margin-top:12px">'+err+'<div class="card empty">No termination record in Employee Termination'+(e.tanggal_resign?' (termination date '+esc(dfmt(e.tanggal_resign))+' comes from the employee data)':'')+'.</div></div>';
 if(view==='list')return '<div class="card ptabs">'+sub+'</div><div style="margin-top:12px">'+err+'<div class="card" style="overflow:hidden"><div class="tw"><table><thead><tr><th>Application No.</th><th>Applied Date</th><th>Effective Date</th><th>Last Working Date</th><th>Internal Reason</th><th>Initiator</th><th>Status</th></tr></thead><tbody>'+
  R.map((r,k)=>'<tr class="clk'+(k===i?' sel':'')+'" data-act="pdctm" data-r="'+route+'" data-id="'+k+'"><td>'+esc(r.__no||'—')+'</td><td>'+esc(dfmt(r.tanggal_pengajuan||''))+'</td><td>'+esc(dfmt(r.tanggal_efektif||''))+'</td><td>'+esc(dfmt(r.tanggal_kerja_terakhir||''))+'</td><td>'+esc((r.kode_terminasi||'')+' - '+(nmOf('/__terminasi',r.kode_terminasi)||''))+'</td><td>'+esc(r.created_by||'—')+'</td><td>'+chipFor(stl130(r.status))+'</td></tr>').join('')+'</tbody></table></div></div></div>';
 return '<div class="card ptabs">'+sub+'</div><div style="margin-top:12px">'+err+trmDetail130(e,R[i],i,R.length,route)+'</div>'}
const _sec130=pdcSection;pdcSection=function(route,e,sid){return sid==='term'&&e?pdcTerm130(route,e):_sec130.apply(this,arguments)};
ACT.pdctmv=(id,b)=>{const P=pst(b.dataset.r);P.tmv=id;render()};
ACT.pdctm=(id,b)=>{const P=pst(b.dataset.r);P.tmi=+id;P.tmv='detail';render()};
const _go130=go;go=function(r){if(r===SRVPDC){Object.keys(TRM).forEach(k=>delete TRM[k]);const P=pst(SRVPDC);delete P.tmi}return _go130.apply(this,arguments)};
const _nav130=ACT.pdcnav,_step130=ACT.pdcstep;
ACT.pdcnav=function(id,b){delete pst(b.dataset.r).tmi;return _nav130.apply(this,arguments)};ACT.pdcstep=function(id,b){delete pst(b.dataset.r).tmi;return _step130.apply(this,arguments)};

/* ===== 3. Violation Level goes up while a warning letter is active ===== */
const VH={};
const rank130=c=>{const w=refFind('/tingkat_peringatan',c),n=w&&w.level;return n===''||n==null||isNaN(+n)?null:+n};
function vioActive130(cur,id){const h=VH[cur.nik];if(!h||!h.rows)return null;const d=cur.tanggal_mulai||TODAY;
 return h.rows.filter(w=>String(w.id)!==String(id||'')&&w.rank!=null&&w.start<=d&&w.end&&w.end>=d).sort((a,b)=>b.rank-a.rank)[0]||null}
function vioHint130(nik){if(!nik||!SRV.ready)return;const h=VH[nik];if(h&&(h.wait||Date.now()-h.t<20000))return;
 VH[nik]={wait:1,rows:h&&h.rows};sapi('GET','transactions/hint?type='+encodeURIComponent(XVIO)+'&employee_no='+encodeURIComponent(nik))
  .then(x=>{VH[nik]={t:Date.now(),rows:x.active||[],tpm:x.tp_months||[]}}).catch(()=>{VH[nik]={t:Date.now(),rows:[]}}).then(()=>{if(S.drawer&&S.drawer.r===XVIO)render()})}
const _inp130=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==XVIO||S.modal||f.k!=='kode_peringatan')return _inp130.apply(this,arguments);
 const cur=drawerCur();vioHint130(cur.nik);const top=cur.nik?vioActive130(cur,D.id):null;let h=_inp130.apply(this,arguments);if(!top)return h;
 h=h.replace(/<option value="([^"]*)"[^>]*>[\s\S]*?<\/option>/g,(m,k)=>{const r=k?rank130(k):null;return k&&r!=null&&r<=top.rank&&k!==v?'':m});if(typeof RPOPT!=='undefined'&&RPOPT[f.k])RPOPT[f.k]=RPOPT[f.k].filter(o=>{const r=rank130(String(o[0]));return r==null||r>top.rank||String(o[0])===String(v)});
 const note='<span class="mut small" role="note" style="display:block;margin-top:4px">'+esc(top.name)+' ('+esc(top.number||'without number')+') is active until '+esc(dfmt(top.end))+': the next violation needs a higher level.</span>',m=h.match(/<\/(label|div)>\s*$/);return m?h.slice(0,m.index)+note+h.slice(m.index):h+note};
const _val130=validate;validate=function(route,vals,id){const E=_val130.apply(this,arguments)||{};if(route!==XVIO||!vals||!vals.nik||!vals.kode_peringatan)return E;
 const top=vioActive130(vals,id),r=rank130(vals.kode_peringatan);if(top&&r!=null&&r<=top.rank)E.kode_peringatan=top.name+' ('+(top.number||'without number')+') is active until '+dfmt(top.end)+': choose a higher level.';return E};
/* Violation and Award tabs of the Personal Data Center: a record that is not approved yet reads In Progress, as in the list */
{const _sr130=secRows;secRows=function(s){const R=_sr130.apply(this,arguments);return s&&['violation','award'].includes(s.id)&&Array.isArray(R)?R.map(r=>r.st==='Open'?Object.assign({},r,{st:'In Progress'}):r):R}}
/* Re-UAT 13-12-2026: the Last Working Date of a termination fills itself from the Effective Date while it is empty (or still the
   date it took from the previous Effective Date); the server takes the effective date when it is not given */
document.addEventListener('change',e=>{const h=e.target;if(!h||h.name!=='tanggal_efektif'||!S.drawer||S.drawer.r!=='/employee_termination'||!h.closest||!h.closest('#frm'))return;
 const b=document.querySelector('#frm .dt[data-dt="tanggal_kerja_terakhir"]'),v=String(h.value||'');if(!b||!/^\d{4}-\d\d-\d\d$/.test(v))return;
 const lw=b.querySelector('input[type=hidden]'),cur=String(lw.value||'');if(cur!==''&&cur!==String(window.__dtPrev||''))return;
 b.querySelector('.dt-t').value=dtShow(v);dtSet(b,v,false);b.dataset.fv=v;if(S.drawer.vals)S.drawer.vals.tanggal_kerja_terakhir=v});
/* the user, 13-12-2026: a level that lowers the performance allowance (TP) needs the first month of the deduction, only the running
   payroll month or the month after (the server checks it too); a saved month stays a choice of its own record */
{const cutTp=c=>{const w=c&&refFind('/tingkat_peringatan',c);return !!w&&+w.potongan_tp>0};
 const _inp=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==XVIO||S.modal||f.k!=='periode_potongan')return _inp.apply(this,arguments);
  const cur=drawerCur();vioHint130(cur.nik);const h=cur.nik&&VH[cur.nik],t=(h&&h.tpm)||[];let o=t.filter(Boolean);
  /* Payroll Policy TP Deduction Start = no limit: the running month and the 35 months after it */
  if(t[0]&&t[1]==null){o=[];for(let i=0;i<36;i++)o.push(mAdd(t[0]+'-01',i).slice(0,7))}if(v&&!o.includes(v))o.unshift(v);
  const html=_inp.call(this,Object.assign({},f,{type:'sel',opts:o}),v,err),
   note='<span class="mut small" role="note" style="display:block;margin-top:4px">'+(cutTp(cur.kode_peringatan)?'Required: this level lowers the performance allowance. '+(t[0]&&t[1]==null?'From the running payroll month ('+t[0]+').':'Only the running payroll month or the next one.'):'Only for a level that lowers the performance allowance.')+'</span>',m=html.match(/<\/(label|div)>\s*$/);
  return m?html.slice(0,m.index)+note+html.slice(m.index):html+note};
 const _val=validate;validate=function(route,vals,id){const E=_val.apply(this,arguments)||{};if(route!==XVIO||!vals)return E;
  if(cutTp(vals.kode_peringatan)&&!vals.periode_potongan)E.periode_potongan='Choose the first month of the TP deduction.';return E}}
} /* closes the block opened at the top: the TP Deduction Start part below uses XVIO, VH, vioHint130 (13-12-2026 pentest/QA: it sat outside the block, so every drawer form threw "XVIO is not defined") */

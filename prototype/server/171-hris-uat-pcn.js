/* ===== PCN · UAT notes 11-12-2026. The server checks the same rules (MovementModule::problems on save, approve and post). ===== */

/* 1. A search box cut its own border: the input inside it (min-height 34px) was taller than the box. Every search box (.sin)
 *    of HRIS uses this style. */
(function(){const s=document.createElement('style');s.textContent='.sin input{min-height:0!important;height:calc(100% - 2px)!important;background:transparent!important}';document.head.appendChild(s)})();

/* 2. Manual PCN Number: required, letters and digits (also / . _ -), at most Personnel Policy › PCN Number maximum length (default 25) */
(function(){const d=POLDEF.emp;if(d.pcn_no_len==null)d.pcn_no_len=25;if(DB.policy&&DB.policy.emp&&DB.policy.emp.pcn_no_len==null)DB.policy.emp.pcn_no_len=25;
 const pg=POLPAGES.find(p=>p.k==='emp');if(!pg)return;const t=pg.tabs.find(t=>typeof t.f==='string'&&t.f.includes('#pcn_lim:'));
 if(t&&!t.f.includes('#pcn_no_len'))t.f+='|PCN Number maximum length with manual numbering (default 25)#pcn_no_len:num'})();
const pcnNoMax171=()=>{const n=Math.round(+((pol('emp')||{}).pcn_no_len));return n>0?Math.min(40,n):25};
{const _d171=drawerHtml;drawerHtml=function(){let h=_d171.apply(this,arguments);const D=S.drawer;
  if(!D||D.id||D.r!==XPCN||typeof h!=='string'||!trxManual(XPCN))return h;
  h=h.replace('<span>Number *</span><input id="f___number" name="__number" maxlength="40"','<span>PCN Number <span class="req">*</span></span><input id="f___number" name="__number" maxlength="'+pcnNoMax171()+'" required aria-required="true"');
  /* a refusal of the server comes back as "number" */
  const e=D.err&&!D.err.__number&&D.err.number;if(e)h=h.replace('placeholder="Manual numbering (Personnel Policy)"></label>','placeholder="Manual numbering (Personnel Policy)" aria-invalid="true"></label><div class="err small">'+e+'</div>');
  return h}}
const _validate171=validate;validate=function(route,vals,id){const E=_validate171.apply(this,arguments)||{};if(route!==XPCN||!vals)return E;
 if(!id&&S.drawer&&!S.drawer.id&&trxManual(XPCN)){const n=String(vals.__number||'').trim(),m=pcnNoMax171();
  if(!n)E.__number='Enter the PCN Number: the numbering of PCN is Manual (Personnel Policy).';
  else if(!/^[A-Za-z0-9\/._-]+$/.test(n))E.__number='Use letters and digits (and / . _ -) only.';
  else if(n.length>m)E.__number='The PCN Number has at most '+m+' characters (Personnel Policy).'}
 /* 8. the work location may be any location of the business group; the payroll location is a location of the company */
 const e=vals.nik?empBy(vals.nik):null,s=k=>String(vals[k]==null?'':vals[k]);
 if(e&&pcnFollow103()){const co=s('after_company')||String(e.kode_perusahaan||''),loc=s('after_location')||String(e.kode_lokasi_fisik||'');
  if(/Company Detail/.test(E.after_location||''))delete E.after_location;
  if(s('after_company')||s('after_location')){const L=groupLocs171(co);if(L.length&&!L.includes(loc))E.after_location='The work location '+cn103('/lokasi',loc)+' is not a location of the business group of '+cn103('/perusahaan',co)+' (Company Detail).'}}
 return E};

/* 3. the PCN Type says on which day it may start and whether it may be in a closed payroll month */
addF('/pcn_type','Effective Date (Any day / First day of the month)#r_day:sel=Any day,First day of the month|Closed Payroll Month (Default = only a type that makes the employee permanent)#r_closed:sel=Default,Allowed,Not allowed','r_contract');

/* 8. Work Location: the locations of every company of the Business Group of the (new) company; Payroll Location: the locations of the company */
function groupLocs171(co){const P=DB['/perusahaan']||[],me=P.find(x=>String(x.kode)===String(co)),g=me&&me.kode_grup_bisnis?String(me.kode_grup_bisnis):'';
 const C=g?P.filter(x=>String(x.kode_grup_bisnis||'')===g).map(x=>String(x.kode)):[];if(!C.includes(String(co)))C.push(String(co));
 return [...new Set(C.flatMap(c=>locsOfCompany(c).map(x=>String(x[0]))))]}
const _optsFor171=optsFor;optsFor=function(f,v){if(!f||!isPCN()||!pcnFollow103()||(f.k!=='after_location'&&f.k!=='after_payroll_location'))return _optsFor171.apply(this,arguments);
 const O=_optsFor103.apply(this,arguments);if(!Array.isArray(O))return O;
 const cur=drawerCur(),e=cur.nik?empBy(cur.nik):null,co=String(cur.after_company||(e&&e.kode_perusahaan)||''),keep=S_=>S_.size?O.filter(o=>S_.has(String(o[0]))||String(o[0])===String(v||'')):O;
 if(!co)return O;if(f.k==='after_location')return keep(new Set(groupLocs171(co)));if(f.k==='after_payroll_location')return keep(new Set(locsOfCompany(co).map(x=>String(x[0]))));return O};

/* 6. Upload: several PCNs of one employee are saved in the order of their effective dates (the server checks each against the one before) */
const pcnDay171=v=>{if(v&&typeof v==='object'&&v.num!=null)v=v.num;if(typeof v==='number')return new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10);
 const t=String(v==null?'':v).trim();let m=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');m=t.match(/^(\d{4})-(\d\d)-(\d\d)/);return m?m[0]:'9999'};
{const _imp171=ACT.impgo;ACT.impgo=function(){const M=S.modal;
  try{if(M&&M.r===XPCN&&M.sh&&!M.att){const s=Object.keys(M.sh)[0],X=rvMeta(M,s),F=upCols(CFG[XPCN]),f=F.find(x=>x.k==='tanggal_efektif'),ci=f?X.H.map(upMk).indexOf(upMk(upHead(f))):-1;
   if(ci>=0&&X.hi>=0){const A=M.sh[s],head=A.slice(0,X.hi+1),rows=A.slice(X.hi+1);
    M.sh[s]=head.concat(rows.map((r,i)=>[r,i]).sort((a,b)=>pcnDay171(a[0][ci]).localeCompare(pcnDay171(b[0][ci]))||a[1]-b[1]).map(x=>x[0]))}}}catch(e){}
  return _imp171.apply(this,arguments)}}

/* Scheduled PCN (the user, 12-12-2026): a PCN posted before its effective date changes the employee only on that date (the server
 * applies it then: hris:pcn-apply-due, the first request of the day, Payroll Generate and the reports). Until then it shows
 * "Scheduled (effective dd-mm-yyyy)" in the list and the detail. */
const pcnToday171=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pcnSched171=r=>!!r&&r.status==='Posted'&&String(r.tanggal_efektif||'').slice(0,10)>pcnToday171();
const pcnSchedChip171=r=>'<span class="chip c-wa" title="Posted. The employee changes on the effective date."><i></i>Scheduled (effective '+esc(dfmt(r.tanggal_efektif))+')</span>';
{const _v171=V.trx;V.trx=route=>{let h=_v171(route);if(route!==XPCN||typeof h!=='string')return h;const pc=tChip('Posted',XPCN);
  return h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/employee_movement" data-id="(\d+)">)([\s\S]*?<\/tr>)/g,(m,a,id,rest)=>{const r=rowOf(XPCN,id);return pcnSched171(r)?a+rest.replace(pc,pcnSchedChip171(r)):m})}}
{const _td171=trxDetail;trxDetail=function(route,r){let h=_td171.apply(this,arguments);if(route!==XPCN||typeof h!=='string'||!pcnSched171(r))return h;
  return h.replace(tChip('Posted',XPCN),pcnSchedChip171(r)).replace('<div class="card pfh">','<div class="banner" style="margin-bottom:12px">'+ic('info',18)+'<span>This PCN is posted and scheduled: the employee data (company, job, location, level, KPP, BPJS) changes on '+esc(dfmt(r.tanggal_efektif))+'. Until then reports and payroll show the current data. Unpost removes the schedule.</span></div><div class="card pfh">')}}

/* Scheduled PCN limit (the user, 12-12-2026): a PCN may be saved and posted at most N days before its effective date.
 * Personnel Policy › PCN, default 30; the server refuses a later date (MovementModule::dateProblems). */
(function(){const d=POLDEF.emp;if(d.pcn_ahead_days==null)d.pcn_ahead_days=30;if(DB.policy&&DB.policy.emp&&DB.policy.emp.pcn_ahead_days==null)DB.policy.emp.pcn_ahead_days=30;
 const pg=POLPAGES.find(p=>p.k==='emp');if(!pg)return;const t=pg.tabs.find(t=>typeof t.f==='string'&&t.f.includes('#pcn_lim:'));
 if(t&&!t.f.includes('#pcn_ahead_days'))t.f+='|Post a PCN at most this many days before its effective date (default 30)#pcn_ahead_days:num'})();

/* U-28 (full check 18-12-2026): From - To of the PCN list reads "Effective or entry date" (default), "Effective date" or "Entry date".
 * A PCN entered in December for 1 January was only in the January list, because its transaction date is its effective date.
 * The server filters (transactions?date_by=either|effective|entry, TransactionController::dateRange) and keeps the paging; every
 * other list stays on its transaction date. A migrated PCN (is_historical) counts by its effective date only. Like From - To, a new choice applies when View is clicked. */
const PCNDBY171=[['either','Effective or entry date'],['effective','Effective date'],['entry','Entry date']];
const pcnDby171=()=>{const v=pst(XPCN).dby;return PCNDBY171.some(o=>o[0]===v)?v:'either'};
{const _v=V.trx;V.trx=route=>{const h=_v(route);if(route!==XPCN||typeof h!=='string')return h;const P=pst(route),cur=P._dby!==undefined?P._dby:pcnDby171();
  let hint='';try{if(SRV.types[route]&&typeof vw181==='function'&&!vw181(route))hint='<b class="small" style="color:var(--warn,#b45309)">Choose the period and status, then click View.</b>'}catch(e){}
  return h.replace('<span class="mut small">by transaction date</span>','<label class="row small" style="gap:6px"><span class="mut">by</span><select data-chg="pcndby" data-r="'+XPCN+'" aria-label="Date of the period" title="Effective date of the PCN, the day it was entered, or either">'
   +PCNDBY171.map(o=>'<option value="'+o[0]+'"'+(o[0]===cur?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+hint)}}
CHG.pcndby=el=>{pst(el.dataset.r)._dby=el.value};
{const _vw=ACT.trxdview;ACT.trxdview=function(id,b){const P=pst(b.dataset.r);if(b.dataset.r===XPCN&&P._dby!==undefined){P.dby=P._dby;delete P._dby}return _vw.apply(this,arguments)}}
/* the page of the server (75) and the whole list / the status counts (48) ask with the same date choice */
{const _q=xpQuery;xpQuery=function(r){const q=_q.apply(this,arguments);return r===XPCN&&/date_(from|to)=/.test(q)?q+'&date_by='+pcnDby171():q}}
{const _s=sapi;sapi=function(m,u){const a=[...arguments];if(m==='GET'&&S.v===XPCN&&typeof u==='string'&&/^transactions\?/.test(u)&&u.includes('type='+encodeURIComponent(XPCN))&&/[?&]date_(from|to)=/.test(u)&&!/[?&]date_by=/.test(u))a[1]=u+'&date_by='+pcnDby171();return _s.apply(this,a)}}
/* the rows on the page are checked by the same date (the list filter of 36-uat.js reads only the effective date) */
{const _tr=trxRows;trxRows=function(route){const P=pst(route),d1=P.d1,d2=P.d2,by=route===XPCN?pcnDby171():'effective';if(by==='effective'||(!d1&&!d2))return _tr.apply(this,arguments);
  P.d1='';P.d2='';let R;try{R=_tr.apply(this,arguments)}finally{P.d1=d1;P.d2=d2}
  const inR=v=>{v=String(v||'').slice(0,10);return !!v&&(!d1||v>=d1)&&(!d2||v<=d2)};
  return R.filter(r=>(!r.__hist&&inR(r.created_at))||(by==='either'&&inR(r.tanggal_efektif)))}}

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
  try{if(M&&M.r===XPCN&&M.sh&&!M.att){const s=Object.keys(M.sh)[0],X=rvMeta(M,s),F=upCols(CFG[XPCN]),f=F.find(x=>x.k==='tanggal_efektif'),ci=f?X.H.indexOf(upHead(f)):-1;
   if(ci>=0&&X.hi>=0){const A=M.sh[s],head=A.slice(0,X.hi+1),rows=A.slice(X.hi+1);
    M.sh[s]=head.concat(rows.map((r,i)=>[r,i]).sort((a,b)=>pcnDay171(a[0][ci]).localeCompare(pcnDay171(b[0][ci]))||a[1]-b[1]).map(x=>x[0]))}}}catch(e){}
  return _imp171.apply(this,arguments)}}

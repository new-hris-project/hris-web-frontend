/* ===== 30 Payroll rules from "Payroll - 20261125.xlsx":
   1. Tunjangan Prestasi (TP) & Insentif Kinerja (IK): monthly rate per employee (+5 / 0 / -5 %), warning-letter deduction,
      join on/after the cut-off day is paid next month, true-up in December or the termination month (paid = Σ normal − Σ paid).
   2. Proration of salary and recurring allowances: calendar days, join on/after the cut-off day → paid next month together with that month.
   3. BPC (Bantuan Perjalanan Cuti): months outside the Point of Hire, paid in January for the previous year; first payment waits
      until the employee has the minimum service (months carried over); returning to the PoH resets the count; rate of the last location. ===== */
Object.assign(POLDEF.pay,{cutoff:16,pr_comp:'Basic salary and recurring allowances',tp_code:'I31',ik_code:'I30',tp_settle:'December and termination month',sp_scope:'Warning month only',sp_start:'By the cut-off day',sp_tp_start:'Running payroll month or the next',sp_apply:'Both items',bpc_code:'I15',bpc_month:1,bpc_min:12,bpc_reset:'Yes',bpc_persons:'Employee only',bpc_resign:'No',rapel_code:'I07'});
(function(){const pg=POLPAGES.find(x=>x.k==='pay');if(!pg||pg.tabs.some(t=>t.l==='Performance Allowance'))return;
 pg.d='Proration and cut-off, Performance Allowance, BPC, rounding, payment date, SK numbering and posting for payroll.';
 pg.tabs.splice(1,0,
  {l:'Proration & Cut-off',f:'Cut-off day (joiners on or after this day are paid next month)#cutoff:num|Components prorated for joiners and leavers#pr_comp:sel=Basic salary only,Basic salary and recurring allowances|Back pay (rapel) salary item (New Hire and backdated Individual Salary Changes)#rapel_code:ref=/komponen_gaji',use:'Monthly Salary — joiners and leavers (calendar days: days worked ÷ days in month); back pay (rapel)'},
  {l:'Performance Allowance',f:'Performance allowance salary item#tp_code|Second performance allowance salary item (optional)#ik_code|True-up month (paid = Σ normal − Σ paid)#tp_settle:sel=December and termination month,Termination month only|Warning letter deduction period#sp_scope:sel=Warning month only,Whole warning period|First month of the warning letter deduction (By the cut-off day = issued on or after that day counts from the next month)#sp_start:sel=By the cut-off day,Month of the issue date|TP Deduction Start of a violation (the month chosen on the violation)#sp_tp_start:sel=Running payroll month or the next,From the running payroll month (no limit)|Warning letter deduction applies to#sp_apply:sel=Both items,First item only',use:'Monthly Salary — monthly rate from Performance Allowance Rate (Exceptions), deduction % from Warning Level'},
  {l:'Leave Travel Allowance',f:'Leave travel allowance salary item#bpc_code|Payment month (1–12)#bpc_month:num|Minimum service at payment (months)#bpc_min:num|Reset the count when the employee returns to the PoH#bpc_reset:sel=Yes,No|Persons counted#bpc_persons:sel=Employee only,Employee and dependents (PTKP),Employee and living family (Business Group)|Pay employees who resigned before the payment#bpc_resign:sel=No,Yes',use:'Monthly Salary (payment month) — rate from Leave Travel Allowance Rate, months from Work Location History and Point of Hire'})})();

/* ---------- small date helpers ---------- */
const PRD={p2:n=>String(n).padStart(2,'0'),dim:p=>new Date(+p.slice(0,4),+p.slice(5,7),0).getDate(),day:d=>+String(d).slice(8,10),
 add:(p,n)=>{let y=+p.slice(0,4),m=+p.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')},
 last:p=>p+'-'+String(new Date(+p.slice(0,4),+p.slice(5,7),0).getDate()).padStart(2,'0'),
 month:v=>{v=String(v||'').trim();let m=v.match(/^(\d{4})-(\d{2})/);if(m)return m[1]+'-'+m[2];m=v.match(/^(\d{1,2})[-/](\d{4})$/);return m&&+m[1]>=1&&+m[1]<=12?m[2]+'-'+m[1].padStart(2,'0'):''},
 mmyy:v=>{const m=PRD.month(v);return m?m.slice(5)+'-'+m.slice(0,4):String(v||'')}};
/* the first month of the deduction of a warning letter: issued on or after the cut-off day = the next month (decided on 1 December 2026, as in Blue) */
function spFrom37(date,o){o=o||prPol();const m=String(date||'').slice(0,7);return m&&o.spCut&&PRD.day(date)>=o.cutoff?PRD.add(m,1):m}
const prPol=()=>{const p=pol('pay');return {spCut:p.sp_start!=='Month of the issue date',cutoff:Math.min(31,Math.max(1,+p.cutoff||16)),basis:p.prorate,none:/^None/.test(p.prorate||''),allow:p.pr_comp!=='Basic salary only',tp:p.tp_code||'I31',ik:p.ik_code||'I30',settleDec:p.tp_settle!=='Termination month only',spWhole:p.sp_scope==='Whole warning period',spIK:p.sp_apply!=='First item only',bpc:p.bpc_code||'I15',bpcMonth:Math.min(12,Math.max(1,+p.bpc_month||1)),bpcMin:+p.bpc_min>=0?+p.bpc_min:12,reset:p.bpc_reset!=='No',dep:p.bpc_persons==='Employee and dependents (PTKP)',payResigned:p.bpc_resign==='Yes'}};

/* share of month p worked (join..resign inclusive), calendar days or working days */
function prOwn(join,res,p,basis){const s=p+'-01',l=PRD.last(p);if(!join||join>l||(res&&res<s))return 0;const a=join>s?join:s,b=res&&res<l?res:l;if(b<a)return 0;
 if(basis==='Working days')return workDays(a,b)/Math.max(1,workDays(s,l));return (dDiff(a,b)+1)/(dDiff(s,l)+1)}
/* join on/after the cut-off day (and not leaving that month) → nothing paid that month, paid next month */
const prDefer=(join,res,p,cut)=>!!join&&join.slice(0,7)===p&&PRD.day(join)>=cut&&!(res&&res.slice(0,7)===p);
function prPlan(join,res,p,o){o=o||prPol();if(o.none)return {now:prOwn(join,res,p,'Calendar days')>0?1:0,carry:0,deferred:false};
 const deferred=prDefer(join,res,p,o.cutoff),prev=PRD.add(p,-1);return {now:deferred?0:prOwn(join,res,p,o.basis),carry:prDefer(join,res,prev,o.cutoff)?prOwn(join,res,prev,o.basis):0,deferred}}

/* ---------- TP / IK series for one year ----------
   o: {year, join, res, base(p)→amount, rate(p)→%, sp(p)→deduction %, cutoff, basis, settleDec}
   normal = base × share worked × (1 − SP%) ; paid = (normal + carry from a deferred join month) × (1 + rate%) ;
   true-up month (December / resign month): paid = Σ normal − Σ paid before it. */
function tpSeries(o){const out=[];let sN=0,sP=0,carry=0;const resM=o.res?o.res.slice(0,7):'';
 const prevDec=(o.year-1)+'-12';if(prDefer(o.join,o.res,prevDec,o.cutoff))carry=(o.base(prevDec)||0)*prOwn(o.join,o.res,prevDec,o.basis)*(1-(o.sp(prevDec)||0)/100);
 for(let mo=1;mo<=12;mo++){const p=o.year+'-'+PRD.p2(mo);if(resM&&p>resM)break;const share=prOwn(o.join,o.res,p,o.basis),base=o.base(p)||0,sp=Math.max(0,Math.min(100,o.sp(p)||0)),rate=o.rate(p)||0;
  const normal=base*share*(1-sp/100);let paid=0,note='';
  if(!share&&!carry){out.push({p,share,base,sp,rate,normal:0,paid:0,note:''});continue}
  if(prDefer(o.join,o.res,p,o.cutoff)){note='Joined on/after day '+o.cutoff+' → paid next month';carry=normal;sN+=normal;out.push({p,share,base,sp,rate,normal,paid:0,note});continue}
  sN+=normal;const settle=(o.settleDec&&mo===12)||p===resM;
  if(settle){paid=sN-sP;note=p===resM?'Termination month: Σ normal − Σ paid':'December true-up: Σ normal − Σ paid'}
  else{paid=(normal+carry)*(1+rate/100);note=(carry?'Incl. last month (deferred join) · ':'')+(rate?'Rate '+(rate>0?'+':'')+rate+'%':'')}
  if(sp)note=(note?note+' · ':'')+'Warning letter −'+sp+'%';
  carry=0;sP+=paid;out.push({p,share,base,sp,rate,normal,paid,note})}
 return out}

/* ---------- BPC ----------
   o: {join, res, poh, tl:[{from,loc,city,grp,name}], year (service year), cutoff, min, reset, payMonth, rate(loc)→amount, persons, payResigned}
   A month counts when, on the day before the cut-off day, the employee works outside the PoH (province or city). */
function bpcCalc(o){if(!o.join||!o.poh)return {months:0,amount:0,status:o.poh?'Not employed':'No PoH',svc:0,loc:null,rate:0,trail:[]};
 const T=(o.tl||[]).slice().sort((a,b)=>a.from<b.from?-1:1),at=d=>{let r=null;T.forEach(t=>{if(t.from<=d)r=t});return r},chk=PRD.p2(Math.max(1,o.cutoff-1));
 let cnt=0,last=null,p=o.join.slice(0,7),trail=[],res=null;const end=o.year+'-12';
 while(p<=end){const d=p+'-'+chk,emp=o.join<=d&&(!o.res||o.res>=d),l=emp?at(d):null,out=pohAway37(o.poh,l);
  if(out){cnt++;last=l}else if(emp&&o.reset&&cnt){if(p.slice(0,4)===String(o.year))trail.push(perLabel(p)+': back at PoH — count reset ('+cnt+' month(s) dropped)');cnt=0;last=null}
  if(p.slice(0,4)===String(o.year)&&out)trail.push(perLabel(p)+': '+(l.name||l.loc));
  if(p.slice(5)==='12'){const pay=(+p.slice(0,4)+1)+'-'+PRD.p2(o.payMonth)+'-01',svc=monthsBetween(o.join,pay),y=+p.slice(0,4);
   if(y===o.year){const gone=o.res&&o.res<pay&&!o.payResigned,ok=svc>=o.min&&cnt>0&&!gone,rate=last?o.rate(last,pay):0;
    res={months:cnt,svc,loc:last,rate,persons:o.persons||1,pay,amount:ok?cnt/12*rate*(o.persons||1):0,status:!cnt?'No months outside PoH':gone?'Resigned before payment':svc<o.min?'Carried to next year (service '+svc+' < '+o.min+' months)':'Paid',trail}}
   else if(svc>=o.min)cnt=0}
  p=PRD.add(p,1)}
 return res||{months:0,amount:0,status:'Not employed',svc:0,loc:null,rate:0,trail}}

/* ---------- data adapters ---------- */
const LOCH='/employee_location_history';
function locInfo(code){const l=refFind('/lokasi',code)||{};return {loc:code,name:l.nama||code,city:l.kode_kota||'',grp:l.kode_lokasi_grup||''}}
function locTimeline(e){const H=(DB[LOCH]||[]).filter(h=>h.nik===e.nik&&h.tanggal_mulai).map(h=>Object.assign(locInfo(h.kode_lokasi_fisik),{from:h.tanggal_mulai,src:h.sumber||'History'}));
 (DB['/employee_movement']||[]).filter(m=>m.nik===e.nik&&m.status==='Posted'&&m.after_location).forEach(m=>{const f=m.tanggal_awal_lokasi_fisik||m.tanggal_efektif;if(f&&!H.some(h=>h.from===f))H.push(Object.assign(locInfo(m.after_location),{from:f,src:'PCN'}))});
 if(!H.length&&e.kode_lokasi_fisik)H.push(Object.assign(locInfo(e.kode_lokasi_fisik),{from:e.tanggal_bergabung||'2000-01-01',src:'Current location'}));
 return H.sort((a,b)=>a.from<b.from?-1:1)}
function pohName(e){if(!e.poh)return '';const k=refFind('/kota',e.poh)||refFind('/provinsi',e.poh);return (k&&k.nama)||e.poh_name||e.poh}
function bpcRate(l,pay,poh){const R=(DB['/bpc_rate']||[]).filter(r=>r.aktif!=='Inactive'&&r.kode_lokasi_grup===l.grp&&(!r.tanggal_efektif||r.tanggal_efektif<=pay)&&(!r.poh||r.poh===poh));
 R.sort((a,b)=>((b.poh?1:0)-(a.poh?1:0))||((b.tanggal_efektif||'')<(a.tanggal_efektif||'')?-1:1));return R.length?+R[0].nominal||0:0}
function bpcPersons(e,o){if(!o.dep)return 1;const s=String(ptkpOf(e.nik)||'TK/0'),m=s.match(/^(TK|K)\/(\d)/);return m?1+(m[1]==='K'?1:0)+(+m[2]):1}
function bpcFor(e,year){const o=prPol();return bpcCalc({join:e.tanggal_bergabung,res:e.tanggal_resign,poh:e.poh,tl:locTimeline(e),year,cutoff:o.cutoff,min:o.bpcMin,reset:o.reset,payMonth:o.bpcMonth,rate:(l,pay)=>bpcRate(l,pay,e.poh),persons:bpcPersons(e,o),payResigned:o.payResigned})}
function schedAmt(nik,code,p){const s=(DB['/salary_by_schedule']||[]).filter(s=>s.nik===nik&&s.kode_komponen_gaji===code&&s.status==='Posted'&&s.tanggal_awal<=PRD.last(p)&&(!s.tanggal_akhir||s.tanggal_akhir>=p+'-01'));return s.length?+s[s.length-1].upah_per_periode||0:0}
function tpRateOf(nik,p,k){const r=(DB['/tp_ik_rate']||[]).find(x=>x.nik===nik&&PRD.month(x.bulan)===p);return r?+r[k]||0:0}
function spDed(nik,p,o){let pct=0;(DB['/trn_pelanggaran']||[]).filter(v=>v.nik===nik&&v.status==='Posted'&&v.tanggal_mulai).forEach(v=>{const a=v.tanggal_mulai.slice(0,7),b=(v.tanggal_akhir||v.tanggal_mulai).slice(0,7);if(o.spWhole?(p>=a&&p<=b):p===a){const w=refFind('/tingkat_peringatan',v.kode_peringatan);pct=Math.max(pct,w?+w.potongan_tp||0:0)}});return pct}
function tpFor(e,code,year){const o=prPol(),ik=code===o.ik;return tpSeries({year,join:e.tanggal_bergabung,res:e.tanggal_resign,base:p=>schedAmt(e.nik,code,p),rate:p=>tpRateOf(e.nik,p,ik?'ik_rate':'tp_rate'),sp:p=>ik&&!o.spIK?0:spDed(e.nik,p,o),cutoff:o.cutoff,basis:o.none?'Calendar days':o.basis,settleDec:o.settleDec})}

/* ---------- payroll hooks (called by calcPay) ---------- */
function payBasic30(e,p){const o=prPol(),pl=prPlan(e.tanggal_bergabung,e.tanggal_resign,p,o);return Math.round((+e.upah||0)*(pl.now+pl.carry))}
function payHook30(e,p,comp){const o=prPol(),pl=prPlan(e.tanggal_bergabung,e.tanggal_resign,p,o),y=+p.slice(0,4);
 for(let i=comp.length-1;i>=0;i--){const c=comp[i],code=c[2];if(!code)continue;
  if(code===o.tp||code===o.ik){const row=tpFor(e,code,y).find(r=>r.p===p);c[1]=Math.round(row?row.paid:0);if(!c[1])comp.splice(i,1);continue}
  if(code===o.bpc){comp.splice(i,1);continue}
  const k=refFind('/komponen_gaji',code);if(o.allow&&k&&k.iod!=='Deduction'){c[1]=Math.round(c[1]*(pl.now+pl.carry));if(!c[1])comp.splice(i,1)}}
 if(+p.slice(5,7)===o.bpcMonth){const b=bpcFor(e,y-1);if(b.amount>0)comp.push([nmOf('/komponen_gaji',o.bpc)||'B. Perjalanan Cuti',Math.round(b.amount),o.bpc])}}
const _calcPay30=calcPay;calcPay=function(e,p){const x=_calcPay30(e,p),pl=prPlan(e.tanggal_bergabung,e.tanggal_resign,p);x.prorate=Math.round((pl.now+pl.carry)*10000)/10000;x.pr=pl;return x};

/* ---------- masters ---------- */
L('/tp_ik_rate',{ti:'Performance Allowance Rate (Exceptions)',su:'Monthly performance rate per employee for Tunjangan Prestasi and Insentif Kinerja (e.g. 5, 0, -5). No row = 0%.',add:'Add',q:'Search employee...',btn:'Template|Upload',
 c:'Nik|Nama|Month#bulan|TP Rate (%)#tp_rate|IK Rate (%)#ik_rate|Created|Updated',f:'Employee*:emp>nik,nama|Month (mm-yyyy)*#bulan|TP Rate (%)*#tp_rate:num|IK Rate (%)*#ik_rate:num',fmtx:{bulan:PRD.mmyy}});
L('/bpc_rate',{ti:'Leave Travel Allowance Rate',su:'Bantuan Perjalanan Cuti per person for a full year, by work location group. A row with a PoH city applies only to that PoH.',add:'Add',q:'Search location group...',btn:'Template|Upload',st:1,
 c:'Location Group#kode_lokasi_grup|Nama Lokasi Grup|PoH City#poh|Amount per Person#nominal|Effective Date#tanggal_efektif|Created|Updated',f:'Location Group*:ref=/lokasi_group>kode_lokasi_grup,nama_lokasi_grup|PoH City (optional)#poh:ref=/kota|Amount per Person (full year)*#nominal:money|Effective Date*#tanggal_efektif:date'});
L(LOCH,{ti:'Work Location History',su:'Where each employee worked and since when — used for BPC. Posted PCNs with a new location are added automatically.',add:'Add',q:'Search employee...',btn:'Template|Upload',
 c:'Nik|Nama|Work Location#kode_lokasi_fisik|Nama Lokasi|Start Date#tanggal_mulai|Source#sumber|Created|Updated',f:'Employee*:emp>nik,nama|Work Location*:ref=/lokasi>kode_lokasi_fisik,nama_lokasi|Start Date*#tanggal_mulai:date|Source#sumber'});
['/tp_ik_rate','/bpc_rate',LOCH].forEach(r=>LIVE.add(r));
(function(){const c=CFG['/tingkat_peringatan'];if(!c||c.F.some(f=>f.k==='potongan_tp'))return;c.F=c.F.concat(pform('Allowance Deduction (%)#potongan_tp:num'));const i=c.C.findIndex(x=>/created/i.test(x.l));c.C.splice(i<0?c.C.length:i,0,{l:'Allowance Deduction (%)',k:'potongan_tp'})})();
const _validate30=validate;validate=function(route,vals,id){if(vals&&['/tp_ik_rate','/pph_income_master'].includes(route)&&vals.bulan){const m=PRD.month(vals.bulan);if(m)vals.bulan=m}
 const E=_validate30.apply(this,arguments)||{};
 if(vals&&(route==='/tp_ik_rate'||route==='/pph_income_master')&&vals.bulan&&!/^\d{4}-\d{2}$/.test(vals.bulan))E.bulan='Use mm-yyyy, e.g. 11-2026';
 if(vals&&route==='/tp_ik_rate'){['tp_rate','ik_rate'].forEach(k=>{if(vals[k]!==''&&vals[k]!=null&&(isNaN(+vals[k])||+vals[k]<-100||+vals[k]>100))E[k]='Between -100 and 100'});
  if(vals.nik&&vals.bulan&&(DB['/tp_ik_rate']||[]).some(r=>r.nik===vals.nik&&PRD.month(r.bulan)===vals.bulan&&String(r.id)!==String(id)))E.bulan='This employee already has a rate for this month'}
 if(vals&&route==='/tingkat_peringatan'&&vals.potongan_tp!==''&&vals.potongan_tp!=null&&(isNaN(+vals.potongan_tp)||+vals.potongan_tp<0||+vals.potongan_tp>100))E.potongan_tp='Between 0 and 100';
 return E};
const _fieldVal30=fieldVal;fieldVal=function(f,r){const v=_fieldVal30.apply(this,arguments);return f&&f.k==='bulan'&&/^\d{4}-\d{2}$/.test(String(v||''))?PRD.mmyy(v):v};

/* ---------- nav ---------- */
function navAdd30(g,n,top){const path=IDX['g:'+g];if(!path)return;const grp=path[path.length-1];if(grp.k.some(x=>x.r===n.r))return;top?grp.k.unshift(n):grp.k.push(n);n.top=path[0];IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}
navAdd30('pay-set',I('Performance Allowance Rate (Exceptions)','/tp_ik_rate','PS','Salary'));navAdd30('pay-set',I('Leave Travel Allowance Rate','/bpc_rate','PS','Salary'));
navAdd30('emp-c',I('Work Location History',LOCH,'HO'));
L('/payroll_rule_check',{t:'prchk',ti:'Performance Allowance, Prorate & Leave Travel Check',c:'',f:''});LIVE.add('/payroll_rule_check');navAdd30('pay-ana',N('Performance Allowance, Prorate & Leave Travel Check','/payroll_rule_check'),1);

/* ---------- PDC: PoH + location history ---------- */
function locHistHtml(e){const T=locTimeline(e);if(!T.length)return '';return '<div class="pch" style="margin-top:16px">'+ic('map',16)+'Work location history</div><div class="tw"><table class="sa-t"><thead><tr><th>Since</th><th>Work location</th><th>City</th><th>Outside PoH</th><th>Source</th></tr></thead><tbody>'+
 T.map(t=>'<tr><td>'+dfmt(t.from)+'</td><td>'+esc(t.name)+'</td><td>'+esc(nmOf('/kota',t.city)||t.city)+'</td><td>'+(e.poh?(pohAway37(e.poh,t)?'Yes':'No'):'<span class="mut small">PoH not set</span>')+'</td><td class="mut small">'+esc(t.src)+'</td></tr>').join('')+'</tbody></table></div>'}

/* ---------- Excel cases from "Payroll - 20261125.xlsx" (expected = Excel result) ---------- */
const XR=(a)=>p=>a[+p.slice(5,7)-1]||0;
const PRCASES={
 tp:[{n:'TP 1',t:'New joiner before the 16th (joined 03-11-2025)',o:{year:2025,join:'2025-11-03',res:'',base:()=>1e6,rate:XR([0,0,0,0,0,0,0,0,0,0,5,0]),sp:()=>0},exp:{'2025-11':[933333.333333333,980000],'2025-12':[1000000,953333.333333333]}},
  {n:'TP 2',t:'New joiner on/after the 16th (joined 18-10-2025)',o:{year:2025,join:'2025-10-18',res:'',base:()=>1e6,rate:XR([0,0,0,0,0,0,0,0,0,0,5,0]),sp:()=>0},exp:{'2025-10':[451612.903225806,0],'2025-11':[1000000,1524193.5483871],'2025-12':[1000000,927419.35483871]}},
  {n:'TP 3',t:'Joined before the 16th and resigned (03-10-2025 → 07-12-2025)',o:{year:2025,join:'2025-10-03',res:'2025-12-07',base:()=>1e6,rate:XR([0,0,0,0,0,0,0,0,0,0,5,0]),sp:()=>0},exp:{'2025-10':[935483.870967742,935483.870967742],'2025-11':[1000000,1050000],'2025-12':[225806.451612903,175806.451612903]}},
  {n:'TP 4',t:'Joined last year, resigns this year (03-10-2024 → 07-12-2025)',o:{year:2025,join:'2024-10-03',res:'2025-12-07',base:()=>1e6,rate:XR([0,-5,5,0,0,-5,5,0,-5,0,0,5]),sp:()=>0},exp:{}},
  {n:'TP 5',t:'As TP 4, with warning letter 1 (−50%) in February',o:{year:2025,join:'2024-10-03',res:'2025-12-07',base:()=>1e6,rate:XR([0,-5,5,0,0,-5,5,0,-5,0,0,5]),sp:p=>p==='2025-02'?50:0},exp:{}}],
 pr:[{n:'Prorate 1',t:'New joiner before the 16th (SK 03-02-2026), salary 3.000.000',join:'2026-02-03',res:'',sal:3e6,exp:{'2026-02':2785714.28571429}},
  {n:'Prorate 2',t:'New joiner on/after the 16th (SK 17-02-2026) — paid in March',join:'2026-02-17',res:'',sal:3e6,exp:{'2026-02':0,'2026-03':4285714.28571429}},
  {n:'Prorate 3',t:'Joined before the 16th and terminated (04-02-2026 → 27-02-2026)',join:'2026-02-04',res:'2026-02-27',sal:3e6,exp:{'2026-02':2571428.57142857}}],
 bpc:[{n:'BPC 1',t:'Paid in the following year: joined 01-11-2024 in Kalimantan, PoH Jakarta',join:'2024-11-01',tl:[['2024-11-01','KAL']],exp:[14,4666666.66666667]},
  {n:'BPC 2',t:'Moved outside the PoH mid-year (16-06-2025)',join:'2015-01-05',tl:[['2015-01-05','JKT'],['2025-06-16','KAL']],exp:[6,2000000]},
  {n:'BPC 3',t:'Moved twice outside the PoH (Kalimantan 01-01-2025, Sulawesi 01-08-2025)',join:'2015-01-05',tl:[['2015-01-05','JKT'],['2025-01-01','KAL'],['2025-08-01','SUL']],exp:[12,6000000]},
  {n:'BPC 4',t:'Back to the PoH (01-04-2025), then out again (01-08-2025)',join:'2015-01-05',tl:[['2015-01-05','JKT'],['2025-01-01','KAL'],['2025-04-01','JKT'],['2025-08-01','KAL']],exp:[5,1666666.66666667]}]};
(function(){const a=[1e6,1e6,1e6,1e6,1e6,1e6,1e6,1e6,1e6,1e6,1e6,225806.451612903],b=[1e6,95e4,105e4,1e6,1e6,95e4,105e4,1e6,95e4,1e6,1e6,275806.451612903],c=a.slice(),d=[1e6,475e3,105e4,1e6,1e6,95e4,105e4,1e6,95e4,1e6,1e6,250806.451612903];c[1]=5e5;
 for(let i=0;i<12;i++){const p='2025-'+PRD.p2(i+1);PRCASES.tp[3].exp[p]=[a[i],b[i]];PRCASES.tp[4].exp[p]=[c[i],d[i]]}})();
const PRLOC={JKT:{loc:'JKT',name:'Jakarta (PoH)',city:'JAKA',grp:'CORP'},KAL:{loc:'KAL',name:'Kalimantan',city:'KETAPANG',grp:'KALBAR'},SUL:{loc:'SUL',name:'Sulawesi',city:'MAKASSAR',grp:'SUMSEL'}};
function prCaseRun(){const o={cutoff:16,basis:'Calendar days'},R=[];const dif=(a,b)=>Math.abs(Math.round(a*100)-Math.round(b*100))/100;
 PRCASES.tp.forEach(c=>{const s=tpSeries(Object.assign({cutoff:16,basis:'Calendar days',settleDec:true},c.o));const rows=Object.keys(c.exp).map(p=>{const r=s.find(x=>x.p===p)||{normal:0,paid:0,note:''};return {p,normal:r.normal,paid:r.paid,rate:r.rate,sp:r.sp,note:r.note,en:c.exp[p][0],ep:c.exp[p][1],d:dif(r.normal,c.exp[p][0])+dif(r.paid,c.exp[p][1])}});R.push({k:'tp',c,rows})});
 PRCASES.pr.forEach(c=>{const rows=Object.keys(c.exp).map(p=>{const pl=prPlan(c.join,c.res,p,o),v=c.sal*(pl.now+pl.carry);return {p,share:pl.now,carry:pl.carry,paid:v,ep:c.exp[p],d:dif(v,c.exp[p]),note:pl.deferred?'Joined on/after day 16 → paid next month':pl.carry?'Last month (deferred) + this month':''}});R.push({k:'pr',c,rows})});
 PRCASES.bpc.forEach(c=>{const r=bpcCalc({join:c.join,res:'',poh:'JAKA',tl:c.tl.map(([f,k])=>Object.assign({from:f},PRLOC[k])),year:2025,cutoff:16,min:12,reset:true,payMonth:1,rate:l=>l.grp==='SUMSEL'?6e6:l.grp==='KALBAR'?4e6:0,persons:1});R.push({k:'bpc',c,r,d:Math.abs(r.months-c.exp[0])+dif(r.amount,c.exp[1])})});
 return R}

/* ---------- check page ---------- */
const rpX=v=>rpN(Math.round(v));
function prEmpSel(P){const E=EMP();if(!E.some(e=>e.nik===P.nik))P.nik=(E.find(e=>schedAmt(e.nik,prPol().tp,PERIOD))||E[0]||{}).nik;return '<select data-chg="prchk" data-k="nik" aria-label="Employee" style="width:auto;max-width:320px">'+E.map(e=>'<option value="'+e.nik+'"'+(e.nik===P.nik?' selected':'')+'>'+esc(e.nik+' · '+e.nama)+'</option>').join('')+'</select>'}
V.prchk=route=>{const P=pst(route);P.tab=P.tab||'Excel cases';P.y=+P.y||+PERIOD.slice(0,4);const T=['Excel cases','Employee','BPC list'],o=prPol();
 const tabs='<div class="tabs" role="tablist" style="margin-bottom:16px">'+T.map(x=>'<button role="tab" aria-selected="'+(x===P.tab)+'" class="'+(x===P.tab?'on':'')+'" data-act="prtab" data-id="'+x+'">'+x+'</button>').join('')+'</div>';
 const rules='<section class="card" style="padding:14px 16px"><b>Active rules</b> <span class="mut small">(Payroll Policy)</span><ul class="small" style="margin:8px 0 0 18px;line-height:1.7"><li>Cut-off day <b>'+o.cutoff+'</b>: joiners on or after this day are paid next month, together with that month.</li><li>Proration: <b>'+esc(o.none?'None (full month)':o.basis)+'</b>, '+(o.allow?'basic salary and recurring allowances':'basic salary only')+'.</li><li>TP ('+esc(o.tp)+') and IK ('+esc(o.ik)+'): normal × (1 + monthly rate); warning letter deducts the normal amount ('+(o.spWhole?'whole warning period':'warning month only')+', '+(o.spIK?'Both items':'First item only')+'); '+(o.settleDec?'December and the termination month':'the termination month')+' pay Σ normal − Σ paid.</li><li>BPC ('+esc(o.bpc)+'): months outside the PoH ÷ 12 × rate of the last location'+(o.dep?' × persons (employee + dependents)':'')+', paid in '+MONTHS_EN[o.bpcMonth-1]+' for the previous year; minimum service '+o.bpcMin+' months, otherwise carried over'+(o.reset?'; back at the PoH resets the count':'')+'.</li></ul></section>';
 let body='';
 if(P.tab==='Excel cases'){const R=prCaseRun(),bad=R.filter(x=>(x.d!=null?x.d:x.rows.reduce((a,r)=>a+r.d,0))>0.01).length;
  body='<div class="card tbar" style="gap:10px;margin-bottom:16px"><b>'+(bad?bad+' case(s) differ from the Excel':'All '+R.length+' Excel cases match')+'</b><span class="mut small">Cases from “Payroll - 20261125.xlsx”, computed with the payroll engine. Difference = system − Excel.</span><span style="flex:1"></span><button class="btn" data-act="prxl">'+ic('download',15)+'Export Excel</button></div><div style="display:flex;flex-direction:column;gap:16px">'+
  R.map(x=>{const head='<div class="tbar"><b>'+esc(x.c.n)+'</b><span class="mut small">'+esc(x.c.t)+'</span></div>';
   if(x.k==='tp')return '<section class="card" style="overflow:hidden">'+head+'<div class="tw"><table class="sa-t"><thead><tr><th>Month</th><th class="r">Rate %</th><th class="r">SP %</th><th class="r">TP normal</th><th class="r">Excel normal</th><th class="r">TP paid</th><th class="r">Excel paid</th><th class="r">Diff</th><th>Rule</th></tr></thead><tbody>'+x.rows.map(r=>'<tr><td>'+perLabel(r.p)+'</td><td class="r">'+(r.rate||0)+'</td><td class="r">'+(r.sp||0)+'</td><td class="r num">'+rpX(r.normal)+'</td><td class="r num mut">'+rpX(r.en)+'</td><td class="r num"><b>'+rpX(r.paid)+'</b></td><td class="r num mut">'+rpX(r.ep)+'</td><td class="r num">'+(r.d>0.01?'<b style="color:var(--err,#b42318)">'+rpX(r.d)+'</b>':'0')+'</td><td class="mut small">'+esc(r.note)+'</td></tr>').join('')+'<tr class="sa-tot"><td>Total</td><td></td><td></td><td class="r num">'+rpX(x.rows.reduce((a,r)=>a+r.normal,0))+'</td><td></td><td class="r num">'+rpX(x.rows.reduce((a,r)=>a+r.paid,0))+'</td><td></td><td></td><td class="mut small">Σ paid = Σ normal</td></tr></tbody></table></div></section>';
   if(x.k==='pr')return '<section class="card" style="overflow:hidden">'+head+'<div class="tw"><table class="sa-t"><thead><tr><th>Payroll month</th><th class="r">Share this month</th><th class="r">Share last month</th><th class="r">Salary paid</th><th class="r">Excel</th><th class="r">Diff</th><th>Rule</th></tr></thead><tbody>'+x.rows.map(r=>'<tr><td>'+perLabel(r.p)+'</td><td class="r">'+(Math.round(r.share*10000)/100)+'%</td><td class="r">'+(Math.round(r.carry*10000)/100)+'%</td><td class="r num"><b>'+rpX(r.paid)+'</b></td><td class="r num mut">'+rpX(r.ep)+'</td><td class="r num">'+(r.d>0.01?'<b style="color:var(--err,#b42318)">'+rpX(r.d)+'</b>':'0')+'</td><td class="mut small">'+esc(r.note)+'</td></tr>').join('')+'</tbody></table></div></section>';
   return '<section class="card" style="overflow:hidden">'+head+'<div class="tw"><table class="sa-t"><thead><tr><th class="r">Months</th><th class="r">Excel months</th><th>Last location</th><th class="r">Rate / person</th><th class="r">BPC Jan 2026</th><th class="r">Excel</th><th class="r">Diff</th><th>Status</th></tr></thead><tbody><tr><td class="r"><b>'+x.r.months+'</b></td><td class="r mut">'+x.c.exp[0]+'</td><td>'+esc(x.r.loc?x.r.loc.name:'-')+'</td><td class="r num">'+rpX(x.r.rate)+'</td><td class="r num"><b>'+rpX(x.r.amount)+'</b></td><td class="r num mut">'+rpX(x.c.exp[1])+'</td><td class="r num">'+(x.d>0.01?'<b style="color:var(--err,#b42318)">'+rpX(x.d)+'</b>':'0')+'</td><td class="small">'+esc(x.r.status)+'</td></tr></tbody></table></div><p class="mut small" style="margin:0;padding:8px 16px 12px">'+esc(x.r.trail.join(' · '))+'</p></section>'}).join('')+'</div>'}
 else if(P.tab==='Employee'){const sel=prEmpSel(P),e=empBy(P.nik);if(!e)return ph('Performance Allowance, Prorate & Leave Travel Check','')+tabs+'<p class="mut">No employee.</p>';
  const ys='<label class="small">Year <select data-chg="prchk" data-k="y" style="width:auto">'+[P.y-1,P.y,P.y+1].map(y=>'<option'+(y===P.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>';
  const tpT=(code,lbl)=>{const s=tpFor(e,code,P.y);if(!s.some(r=>r.base))return '<section class="card" style="padding:14px 16px"><b>'+lbl+'</b> <span class="mut small">No posted Salary by Schedule or SK for component '+esc(code)+' in '+P.y+'.</span></section>';
   return '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+lbl+' · '+esc(code)+'</b><span class="mut small">Amount from SK (Individual Salary Changes), rate from Performance Allowance Rate (Exceptions), deduction from Violation (Posted)</span></div><div class="tw"><table class="sa-t"><thead><tr><th>Month</th><th class="r">Amount</th><th class="r">Days share</th><th class="r">SP %</th><th class="r">Normal</th><th class="r">Rate %</th><th class="r">Paid</th><th>Rule</th></tr></thead><tbody>'+s.map(r=>'<tr><td>'+perLabel(r.p)+'</td><td class="r num">'+rpX(r.base)+'</td><td class="r">'+(Math.round(r.share*10000)/100)+'%</td><td class="r">'+(r.sp||0)+'</td><td class="r num">'+rpX(r.normal)+'</td><td class="r">'+(r.rate||0)+'</td><td class="r num"><b>'+rpX(r.paid)+'</b></td><td class="mut small">'+esc(r.note)+'</td></tr>').join('')+'<tr class="sa-tot"><td>Total</td><td></td><td></td><td></td><td class="r num">'+rpX(s.reduce((a,r)=>a+r.normal,0))+'</td><td></td><td class="r num">'+rpX(s.reduce((a,r)=>a+r.paid,0))+'</td><td></td></tr></tbody></table></div></section>'};
  const pm=[];for(let m=1;m<=12;m++){const p=P.y+'-'+PRD.p2(m),pl=prPlan(e.tanggal_bergabung,e.tanggal_resign,p,o);if(pl.now!==1||pl.carry)pm.push([p,pl])}
  const prT='<section class="card" style="overflow:hidden"><div class="tbar"><b>Salary proration '+P.y+'</b><span class="mut small">Joined '+dfmt(e.tanggal_bergabung)+(e.tanggal_resign?' · Resign '+dfmt(e.tanggal_resign):'')+' · Basic salary '+rpN(e.upah)+'</span></div>'+(pm.length?'<div class="tw"><table class="sa-t"><thead><tr><th>Month</th><th class="r">Share this month</th><th class="r">Share last month</th><th class="r">Basic salary paid</th><th>Rule</th></tr></thead><tbody>'+pm.map(([p,pl])=>'<tr><td>'+perLabel(p)+'</td><td class="r">'+(Math.round(pl.now*10000)/100)+'%</td><td class="r">'+(Math.round(pl.carry*10000)/100)+'%</td><td class="r num"><b>'+rpX(e.upah*(pl.now+pl.carry))+'</b></td><td class="mut small">'+(pl.deferred?'Joined on/after day '+o.cutoff+' → paid next month':pl.carry?'Last month (deferred) + this month':pl.now===0?'Not employed':'Prorated')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="mut small" style="padding:0 16px 12px;margin:0">Full months in '+P.y+' — no proration.</p>')+'</section>';
  const b=bpcFor(e,P.y);const bT='<section class="card" style="overflow:hidden"><div class="tbar"><b>BPC for '+P.y+' (paid '+MONTHS_EN[o.bpcMonth-1]+' '+(P.y+1)+')</b><span class="mut small">PoH: '+esc(pohName(e)||'not set')+'</span></div><div class="tw"><table class="sa-t"><tbody><tr><td>Months outside the PoH</td><td class="r"><b>'+b.months+'</b></td></tr><tr><td>Service at payment (months)</td><td class="r">'+b.svc+'</td></tr><tr><td>Last location outside the PoH</td><td class="r">'+esc(b.loc?b.loc.name+' ('+(nmOf('/lokasi_group',b.loc.grp)||b.loc.grp)+')':'-')+'</td></tr><tr><td>Rate per person (full year)</td><td class="r num">'+rpX(b.rate||0)+'</td></tr><tr><td>Persons</td><td class="r">'+(b.persons||1)+'</td></tr><tr class="sa-tot"><td>BPC = '+b.months+' ÷ 12 × '+rpX(b.rate||0)+(b.persons>1?' × '+b.persons:'')+'</td><td class="r num">'+rpX(b.amount)+'</td></tr></tbody></table></div><p class="small" style="margin:0;padding:8px 16px 12px"><b>'+esc(b.status)+'</b>'+(b.trail.length?' <span class="mut">· '+esc(b.trail.join(' · '))+'</span>':'')+'</p></section>';
  body='<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap">'+sel+ys+'</div><div style="display:flex;flex-direction:column;gap:16px">'+tpT(o.tp,'Tunjangan Prestasi')+tpT(o.ik,'Insentif Kinerja')+prT+bT+locHistHtmlCard(e)+'</div>'}
 else{const L_=bpcList(P.y);const tot=L_.reduce((a,r)=>a+r.b.amount,0);
  const ys='<label class="small">Service year <select data-chg="prchk" data-k="y" style="width:auto">'+[P.y-2,P.y-1,P.y].map(y=>'<option'+(y===P.y?' selected':'')+'>'+y+'</option>').join('')+'</select></label>';
  body='<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap">'+ys+'<span class="mut small">Paid in '+MONTHS_EN[o.bpcMonth-1]+' '+(P.y+1)+' payroll · '+L_.filter(r=>r.b.amount>0).length+' employee(s) · total '+rpN(Math.round(tot))+'</span><span style="flex:1"></span><button class="btn" data-act="prbxl">'+ic('download',15)+'Export Excel</button></div><section class="card" style="overflow:hidden"><div class="tw"><table class="sa-t"><thead><tr><th>Employee</th><th>PoH</th><th>Last location outside PoH</th><th class="r">Months</th><th class="r">Service</th><th class="r">Rate / person</th><th class="r">Persons</th><th class="r">BPC</th><th>Status</th></tr></thead><tbody>'+
   (L_.length?L_.map(r=>'<tr><td>'+esc(r.e.nik+' · '+r.e.nama)+'</td><td>'+esc(pohName(r.e)||'-')+'</td><td>'+esc(r.b.loc?r.b.loc.name:'-')+'</td><td class="r">'+r.b.months+'</td><td class="r">'+r.b.svc+'</td><td class="r num">'+rpX(r.b.rate||0)+'</td><td class="r">'+(r.b.persons||1)+'</td><td class="r num"><b>'+rpX(r.b.amount)+'</b></td><td class="small">'+esc(r.b.status)+'</td></tr>').join(''):'<tr><td colspan="9" class="mut">No employee worked outside the PoH in '+P.y+'.</td></tr>')+'</tbody></table></div></section><p class="mut small" style="margin-top:10px">Employees whose work location city is the PoH city all year are not listed. Set the PoH on the employee (New Employee form) and keep Work Location History up to date.</p>'}
 return ph('Performance Allowance, Prorate & Leave Travel Check','Shows how the payroll engine pays Tunjangan Prestasi, Insentif Kinerja, prorated salary and BPC, and checks it against the cases in the Excel you sent.')+tabs+(P.tab==='Excel cases'?rules+'<div style="height:16px"></div>':'')+body};
function locHistHtmlCard(e){const h=locHistHtml(e);return h?'<section class="card" style="padding:4px 16px 14px">'+h+'</section>':''}
function bpcList(y){return EMP().map(e=>({e,b:bpcFor(e,y)})).filter(r=>r.e.poh&&(r.b.months>0||/Carried/.test(r.b.status)))}
ACT.prtab=id=>{pst('/payroll_rule_check').tab=id;render()};
CHG.prchk=el=>{const P=pst('/payroll_rule_check');P[el.dataset.k]=el.dataset.k==='y'?+el.value:el.value;render()};
ACT.prxl=()=>{const R=prCaseRun(),rows=[['Case','Description','Month','System normal','Excel normal','System paid','Excel paid','Difference','Rule']];
 R.forEach(x=>{if(x.k==='tp')x.rows.forEach(r=>rows.push([x.c.n,x.c.t,perLabel(r.p),Math.round(r.normal*100)/100,Math.round(r.en*100)/100,Math.round(r.paid*100)/100,Math.round(r.ep*100)/100,Math.round(r.d*100)/100,r.note]));
  else if(x.k==='pr')x.rows.forEach(r=>rows.push([x.c.n,x.c.t,perLabel(r.p),'','',Math.round(r.paid*100)/100,Math.round(r.ep*100)/100,Math.round(r.d*100)/100,r.note]));
  else rows.push([x.c.n,x.c.t,'Jan 2026','Months '+x.r.months,'Months '+x.c.exp[0],Math.round(x.r.amount*100)/100,Math.round(x.c.exp[1]*100)/100,Math.round(x.d*100)/100,x.r.status])});
 saveXlsx('TP IK Prorate BPC check',xlsxBuild([{name:'Check',rows,opt:{head:1,freeze:1,widths:[12,58,12,16,16,16,16,12,48]}}]));audit&&audit({action:'Export',route:'/payroll_rule_check',record:'Excel cases check',detail:R.length+' cases'})};
ACT.prbxl=()=>{const P=pst('/payroll_rule_check'),L_=bpcList(P.y),rows=[['Employee ID','Name','PoH','Last location outside PoH','Location group','Months','Service at payment','Rate per person','Persons','BPC','Status']].concat(L_.map(r=>[r.e.nik,r.e.nama,pohName(r.e),r.b.loc?r.b.loc.name:'',r.b.loc?r.b.loc.grp:'',r.b.months,r.b.svc,r.b.rate||0,r.b.persons||1,Math.round(r.b.amount),r.b.status]));
 saveXlsx('BPC '+P.y,xlsxBuild([{name:'BPC '+P.y,rows,opt:{head:1,freeze:1,textCols:[0],widths:[14,26,14,26,14,9,12,16,9,16,40]}}]));audit&&audit({action:'Export',route:'/payroll_rule_check',record:'BPC list '+P.y,detail:L_.length+' employee(s)'})};

/* ---------- demo data (fictitious) ---------- */
function prSeed(){const E=EMP();if(!E||!E.length)return;const nx=r=>(DB[r]||[]).reduce((a,x)=>Math.max(a,+x.id||0),0)+1,by=n=>E.find(e=>e.nama===n),now=nowS();
E.forEach(e=>{if(e.poh)return;const l=locInfo(e.kode_lokasi_fisik);e.poh=['FAJAR NUGROHO','CONTOH NAMA 107','LINA MARLINA','CONTOH NAMA 4'].includes(e.nama)?'JAKA':(l.city||'JAKA');e.poh_name=pohName(e)});
 if(!(DB[LOCH]||[]).length){DB[LOCH]=[];const add=(e,loc,d,src)=>DB[LOCH].push({id:nx(LOCH),nik:e.nik,nama:e.nama,kode_lokasi_fisik:loc,nama_lokasi:locInfo(loc).name,tanggal_mulai:d,sumber:src||'Migration',created_at:now,created_by:'Migration'});
  E.forEach(e=>{const f=by('FAJAR NUGROHO'),li=by('LINA MARLINA');if(e===f){add(e,'OF01-01',e.tanggal_bergabung);add(e,e.kode_lokasi_fisik,'2026-06-16','PCN')}else if(e===li){add(e,e.kode_lokasi_fisik,e.tanggal_bergabung);add(e,'OF01-01','2026-04-01','PCN');add(e,e.kode_lokasi_fisik,'2026-08-01','PCN')}else add(e,e.kode_lokasi_fisik,e.tanggal_bergabung)})}
 if(!(DB['/bpc_rate']||[]).length){DB['/bpc_rate']=[];[['KALBAR',4e6],['KALTIM',4e6],['NUNUK',45e5],['RIAU',3e6],['SUMSEL',6e6],['SORONG',75e5],['MRAUKE',75e5],['BLTNG',35e5],['SUMUT',35e5],['CORP',3e6]].forEach(([g,v])=>DB['/bpc_rate'].push({id:nx('/bpc_rate'),kode_lokasi_grup:g,nama_lokasi_grup:nmOf('/lokasi_group',g),poh:'',nominal:v,tanggal_efektif:'2024-01-01',aktif:'Active',created_at:now,created_by:'Migration'}))}
 (DB['/tingkat_peringatan']||[]).forEach(w=>{if(w.potongan_tp===undefined)w.potongan_tp=w.kode==='P1'||/ 1$/.test(w.nama||'')?50:''});
 const S_=DB['/salary_by_schedule']=DB['/salary_by_schedule']||[];
 if(!S_.some(s=>s.kode_komponen_gaji==='I31')){const tp=nmOf('/komponen_gaji','I31')||'Tunjangan Prestasi',ik=nmOf('/komponen_gaji','I30')||'Insentif Kinerja';let n=S_.length;
  [['DEWI LESTARI',1e6,75e4],['CONTOH NAMA 105',1e6,5e5],['CONTOH NAMA 106',8e5,5e5],['FAJAR NUGROHO',15e5,1e6],['ILHAM KURNIAWAN',8e5,5e5],['YUNI ASTUTI',1e6,5e5],['CONTOH NAMA 4',8e5,5e5],['LARAS AYUNINGTYAS',1e6,75e4]].forEach(([nm,a,b])=>{const e=by(nm);if(!e)return;const st=e.tanggal_bergabung>'2026-01-01'?e.tanggal_bergabung:'2026-01-01';
   [['I31',tp,a],['I30',ik,b]].forEach(([k,kn,v])=>S_.push({id:nx('/salary_by_schedule'),nomor:'SBS/2026/'+pad(++n),nik:e.nik,nama_lengkap:e.nama,kode_komponen_gaji:k,nama_komponen_gaji:kn,tanggal_awal:st,tanggal_akhir:'2026-12-31',interval_per_periode:1,upah_per_periode:v,tanggal_eliminasi:'',eliminated_reason:'',status:'Posted',aktif:'Active',created_at:now,created_by:'Migration',posted_at:now,posted_by:'Migration'}))})}
 if(!(DB['/tp_ik_rate']||[]).length){DB['/tp_ik_rate']=[];const TPR=[0,-5,5,0,0,-5,5,0,-5,0,5],IKR=[5,0,0,-5,5,0,0,5,0,-5,0];
  ['DEWI LESTARI','CONTOH NAMA 105','CONTOH NAMA 106','FAJAR NUGROHO','ILHAM KURNIAWAN','YUNI ASTUTI','CONTOH NAMA 4','LARAS AYUNINGTYAS'].forEach((nm,j)=>{const e=by(nm);if(!e)return;for(let m=1;m<=11;m++){const p='2026-'+PRD.p2(m);if(p<e.tanggal_bergabung.slice(0,7)||(e.tanggal_resign&&p>e.tanggal_resign.slice(0,7)))continue;
   DB['/tp_ik_rate'].push({id:nx('/tp_ik_rate'),nik:e.nik,nama:e.nama,bulan:p,tp_rate:TPR[(m-1+j)%11],ik_rate:IKR[(m-1+j)%11],created_at:now,created_by:'Migration'})}})}}
/* recompute demo payroll runs so posted months follow the new rules */
function prRegen(){(DB.payruns||[]).forEach(run=>run.rows.forEach(x=>{const e=empBy(x.nik);if(!e)return;const c=calcPay(e,run.period);x.calc=c;x.upah=c.basic}))}
const _load30=load;load=function(){const r=_load30.apply(this,arguments);if(r&&!DB.__prule1){prSeed();prRegen();DB.__prule1=1;save()}return r};
const _seedAll30=seedAll;seedAll=function(){const r=_seedAll30.apply(this,arguments);prSeed();prRegen();DB.__prule1=1;return r};

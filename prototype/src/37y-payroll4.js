/* ===== UAT4 payroll setup (31, 32, 33, 36, 38) ===== */

/* UAT4-32/33: generic names. Saved policy values of the old names are moved once. */
(function(){const p=DB&&DB.policy&&DB.policy.pay;if(!p)return;const M={sp_apply:{'TP and IK':'Both items','TP only':'First item only'},tp_rate_base:{'TP of the month (prorated)':'Amount of the month (prorated)','Full monthly TP':'Full monthly amount'},tp_method:{'Year-balanced (TP Calculation)':'Year-balanced'}};
 Object.keys(M).forEach(k=>{if(M[k][p[k]])p[k]=M[k][p[k]]})})();
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok){const p=DB.policy&&DB.policy.pay;if(p){const M={sp_apply:{'TP and IK':'Both items','TP only':'First item only'},tp_rate_base:{'TP of the month (prorated)':'Amount of the month (prorated)','Full monthly TP':'Full monthly amount'},tp_method:{'Year-balanced (TP Calculation)':'Year-balanced'}};Object.keys(M).forEach(k=>{if(M[k][p[k]])p[k]=M[k][p[k]]})}}return ok}})();
(function(){const pg=POLPAGES.find(x=>x.k==='pay');if(!pg)return;const a=pg.tabs.find(t=>t.l==='Performance Allowance'),b=pg.tabs.find(t=>t.l==='Leave Travel Allowance');
 if(a)a.use='A salary item whose amount is set per employee (Individual Salary Changes) and paid every month as amount × (1 + monthly %). The monthly % is set per year and Business Group in Performance Allowance Rate; a posted warning letter reduces it by the deduction % of its Violation Level. Used by Monthly Salary.';
 if(b)b.use='A salary item paid once a year for the months an employee worked away from the home base (Point of Hire). Amount per person from Leave Travel Allowance Rate (home area × work area), optionally × dependents. Months from Work Location History. Used by Monthly Salary in the payment month.';
 pg.d='Proration and cut-off, performance allowance, leave travel allowance, rounding, payment date, SK numbering and posting for payroll.'})();

/* UAT4-36: annual rate per Business Group; any year can be created; sorted by year */
const tpItemName37=k=>nmOf('/komponen_gaji',prPol()[k])||(k==='tp'?'Item 1':'Item 2');
ACT.tpanew=()=>{const cur=+TODAY.slice(0,4),G=refRows('/group_bisnis');
 S.modal={k:'info',t:'Add Performance Allowance rate',w:520,b:'<p class="mut small" style="margin:0 0 12px">A Draft with all months 0% for one year and one Business Group. Set the rates, then Post.</p><div class="fg" style="grid-template-columns:1fr 2fr;gap:12px">'+
  '<label class="lbl" for="tpay">Year<input id="tpay" type="number" min="2000" max="2100" step="1" value="'+cur+'"></label><label class="lbl" for="tpas">Business Group<select id="tpas">'+G.map(g=>'<option value="Business Group|'+esc(g.kode)+'">'+esc(g.kode+' — '+g.nama)+'</option>').join('')+'</select></label></div>'+
  '<div class="row" style="justify-content:flex-end;margin-top:14px">'+B('Add','tpanewok',{p:1,i:'plus'})+'</div>'};render()};
const _vtpann37y=V.tpann;V.tpann=function(route){let h=_vtpann37y.apply(this,arguments);const a=esc(tpItemName37('tp')),b=esc(tpItemName37('ik'));
 return h.replace(/<td><b>TP<\/b><\/td>/g,'<td><b>'+a+'</b></td>').replace(/<td><b>IK<\/b><\/td>/g,'<td><b>'+b+'</b></td>').replace(/Monthly rate of Tunjangan Prestasi \(TP\) and Insentif Kinerja \(IK\), set per year for all employees, a Business Unit, a Business Group or a Company\./,'Monthly % of the performance allowance items ('+a+', '+b+'), set per year and Business Group.').replace(/Year-balanced \(as in TP Calculation\): month paid = TP × \(1 \+ rate\)/,'Year-balanced: month paid = amount × (1 + rate)').replace(/the year adds up to the normal TP/,'the year adds up to the normal amount')};

/* UAT4-31: severance is set per termination reason in Severance Setup, not in Termination Reason */
const SEVK37=[['sev_ok','Pays severance','yn'],['faktor','Severance factor (× table)','num'],['upmk','Includes Long Service Pay (UPMK)','yn'],['faktor_upmk','UPMK factor (×)','num'],['uang_pisah','Separation pay (months of wage)','num'],['dasar_hukum','Legal basis','text']];
(function(){const c=CFG['/__terminasi'];if(!c)return;const K=SEVK37.map(x=>x[0]);c.F=c.F.filter(f=>!K.includes(f.k));c.C=c.C.filter(x=>!K.includes(x.k));c._D=null;
 c.su='Why employees leave. Whether a reason pays severance, and how much, is set in Severance Setup.'})();
const _vsev37y=V.sevset;V.sevset=function(route){const h=_vsev37y.apply(this,arguments),R=refRows('/__terminasi');
 const cell=(r,k)=>{const d=SEVK37.find(x=>x[0]===k),v=r[k]==null?'':r[k];if(d[2]==='yn')return '<td><select data-chg="sevrsn" data-id="'+r.id+'" data-k="'+k+'" aria-label="'+esc(d[1])+'"><option'+(v!=='Yes'?' selected':'')+'>No</option><option'+(v==='Yes'?' selected':'')+'>Yes</option></select></td>';
  return '<td'+(d[2]==='num'?' class="r"':'')+'><input data-chg="sevrsn" data-id="'+r.id+'" data-k="'+k+'" '+(d[2]==='num'?'type="number" step="0.25" min="0" style="width:90px;text-align:right"':'style="width:200px"')+' value="'+esc(v)+'" aria-label="'+esc(d[1])+'"></td>'};
 const sec='<div class="card ss-c" style="margin-top:16px;overflow:hidden"><div class="tbar"><b>4 · Severance per termination reason</b><span class="mut small">only reasons with “Pays severance = Yes” get severance</span></div><div class="tw"><table><thead><tr><th>Termination Reason</th>'+SEVK37.map(x=>'<th'+(x[2]==='num'?' class="r"':'')+'>'+esc(x[1])+'</th>').join('')+'</tr></thead><tbody>'+
  R.map(r=>'<tr><td><b style="font-weight:600">'+esc(r.nama)+'</b> <span class="mut small">'+esc(r.kode)+'</span></td>'+SEVK37.map(x=>cell(r,x[0])).join('')+'</tr>').join('')+'</tbody></table></div></div>';
 return h+(pst(route).__ed||typeof lockCtl37!=='function'?sec:lockCtl37(sec))};
CHG.sevrsn=el=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===el.dataset.id);if(!r)return;const d=SEVK37.find(x=>x[0]===el.dataset.k);r[el.dataset.k]=d&&d[2]==='num'?(el.value===''?'':+el.value):el.value;r.updated_at=nowS();r.updated_by=meName()};
if(typeof LOCK37!=='undefined'){LOCK37.sevset.hide=LOCK37.sevset.hide||[];LOCK37.sevset.snap=()=>JSON.stringify({t:sevT(),r:DB['/__terminasi']||[]});LOCK37.sevset.back=s=>{const o=JSON.parse(s);DB.sevTab=o.t;DB['/__terminasi']=o.r}}

/* UAT4-33/38: Leave Travel Allowance rate = home area (Point of Hire) × work area (physical work location).
 * Areas are made of provinces (or cities, Payroll Policy › Leave Travel Allowance › Area basis). */
Object.assign(POLDEF.pay,{bpc_basis:'Province'});
(function(){const pg=POLPAGES.find(x=>x.k==='pay'),t=pg&&pg.tabs.find(x=>x.l==='Leave Travel Allowance');if(t&&!/bpc_basis/.test(t.f))t.f='Area basis (home vs work location)#bpc_basis:sel=Province,City|'+t.f})();
const LTA='/bpc_rate';
const ltaBasis=()=>pol('pay').bpc_basis==='City'?'City':'Province';
const ltaAreas=()=>DB.ltaArea=DB.ltaArea||[];const ltaMx=()=>DB.ltaMx=DB.ltaMx||[];
const provOfCity37=c=>{const k=refFind('/kota',c);return k?k.kode_provinsi:''};
const areaOf37=city=>{if(!city)return null;const key=ltaBasis()==='City'?city:pohProvOf37(city);return ltaAreas().find(a=>(a.members||[]).includes(key))||null};
function ltaSeed37(){if(DB.__lta37)return 0;const A=ltaAreas();if(!A.length){const P=(...k)=>k.filter(x=>refFind('/provinsi',x));
  [['JAWA','Jawa',P('DKI','BANTEN','JABAR','JATENG','DIY','JATIM')],['SUMATERA','Sumatera',P('ACEH','SUMUT','SUMBAR','RIAU','KEPRI','JAMBI','BENGKULU','SUMSEL','BABEL','LAMPUNG')],['KALIMANTAN','Kalimantan',P('KALBAR','KALTENG','KALSEL','KALTIM','KALUT')],
   ['SULAWESI','Sulawesi',P('SULUT','GORONTALO','SULTENG','SULBAR','SULSEL','SULTRA')],['NTTNTB','NTT / NTB',P('NTB','NTT')],['IRJA','Irian Jaya',P('IRJA','PABAR','PAPUASEL','PAPUATENG')]].forEach(([kode,nama,members],i)=>A.push({id:i+1,kode,nama,members}));
  const ord=['JAWA','SUMATERA','KALIMANTAN','SULAWESI','NTTNTB','IRJA'],V_=[[2250000,4000000,4000000,5000000,5000000,11000000],[4000000,0,0,0,0,13000000],[4500000,0,0,0,0,12000000],[5000000,0,0,0,0,8000000],[5000000,0,0,0,0,13000000],[11000000,14000000,12000000,8000000,13000000,2000000]];
  const M=ltaMx();V_.forEach((row,i)=>row.forEach((v,j)=>{if(v)M.push({from:ord[i],to:ord[j],amt:v,eff:'2024-01-01'})}))}DB.__lta37=1;return 1}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{if(ltaSeed37())save()}catch(x){console.error(x)}return ok}})();
/* g: the business group of the rows (the user, 12-12-2026: BPC rules per Business Group); rows without a group are for every group */
const ltaAmt37=(from,to,d,g)=>{const R=ltaMx().filter(x=>x.from===from&&x.to===to&&(!x.eff||x.eff<=d)&&(x.grp||'')===(g||'')).sort((a,b)=>String(b.eff).localeCompare(String(a.eff)));return R.length?+R[0].amt||0:null};
const _bpcRate37y=bpcRate;bpcRate=function(l,pay,poh){if(ltaMx().length){const h=areaOf37(poh),w=areaOf37(l&&l.city);if(h&&w){const v=ltaAmt37(h.kode,w.kode,pay);if(v!=null)return v}}return _bpcRate37y.apply(this,arguments)};
(function(){const c=CFG[LTA];if(!c)return;c.t='lta37';c.ti='Leave Travel Allowance Rate'})();
V.lta37=route=>{const A=ltaAreas(),P=pst(route),grp=P.ltaGrp||'',eff=P.ltaEff||(ltaMx().map(x=>x.eff).sort().pop()||TODAY.slice(0,4)+'-01-01'),b=ltaBasis();
 const head=ph('Leave Travel Allowance Rate','Amount per person for a full year, by home area (Point of Hire) and work area (physical work location). Areas are made of '+(b==='City'?'cities':'provinces')+' (Payroll Policy › Leave Travel Allowance › Area basis). Empty cell = not paid.');
 const memName=k=>b==='City'?(nmOf('/kota',k)||k):(nmOf('/provinsi',k)||k);
 const areas='<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>Areas</b><span class="mut small">'+A.length+' area(s) · each '+(b==='City'?'city':'province')+' in one area</span>'+B('Add Area','ltaaddarea',{sm:1,i:'plus'})+'</div><div class="tw"><table><thead><tr><th>Code</th><th>Area</th><th>'+(b==='City'?'Cities':'Provinces')+'</th><th style="width:1%"></th></tr></thead><tbody>'+
  (A.map(a=>'<tr><td class="mut">'+esc(a.kode)+'</td><td><b style="font-weight:600">'+esc(a.nama)+'</b></td><td class="small">'+esc((a.members||[]).map(memName).join(', ')||'—')+'</td><td style="white-space:nowrap"><button class="icb" data-act="ltaedarea" data-id="'+esc(a.kode)+'" aria-label="Edit '+esc(a.nama)+'">'+ic('edit',15)+'</button><button class="icb del" data-act="ltadelarea" data-id="'+esc(a.kode)+'" aria-label="Delete '+esc(a.nama)+'">'+ic('trash',15)+'</button></td></tr>').join('')||'<tr><td colspan="4" class="empty">No area yet.</td></tr>')+'</tbody></table></div></section>';
 const cell=(f,t)=>{const v=ltaAmt37(f.kode,t.kode,eff,grp);return '<td class="r"><input data-money type="number" min="0" step="1000" data-chg="ltaset" data-f="'+esc(f.kode)+'" data-t="'+esc(t.kode)+'" value="'+(v==null?'':v)+'" style="width:120px;text-align:right" aria-label="'+esc(f.nama+' to '+t.nama)+'"></td>'};
 const mx='<section class="card" style="overflow:hidden"><div class="tbar"><b>Rate per person (full year)</b><label class="row small" style="gap:6px">Business Group<select data-chg="ltagrp" data-keep><option value="">All groups (no own rates)</option>'+refRows('/group_bisnis').map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===grp?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label><label class="row small" style="gap:6px">Effective from<input type="date" data-chg="ltaeff" data-keep value="'+esc(eff)+'" style="width:160px"></label></div><div class="tw"><table class="lta-t"><thead><tr><th>Home area (PoH) ↓ · Work area →</th>'+A.map(a=>'<th class="r">'+esc(a.nama)+'</th>').join('')+'</tr></thead><tbody>'+
  A.map(f=>'<tr><td><b style="font-weight:600">'+esc(f.nama)+'</b></td>'+A.map(t=>cell(f,t)).join('')+'</tr>').join('')+'</tbody></table></div><p class="mut small" style="padding:0 16px 12px">A changed amount is kept from the Effective from date; earlier years keep the amounts that were valid then.</p></section>';
 return head+areas+mx};
CHG.ltaeff=el=>{pst(LTA).ltaEff=el.value;render()};
CHG.ltagrp=el=>{pst(LTA).ltaGrp=el.value;render()};
CHG.ltaset=el=>{const eff=pst(LTA).ltaEff||(ltaMx().map(x=>x.eff).sort().pop()||TODAY.slice(0,4)+'-01-01'),M=ltaMx(),f=el.dataset.f,t=el.dataset.t,v=el.value===''?null:+el.value,g=pst(LTA).ltaGrp||'',G=g?{grp:g}:{};
 const i=M.findIndex(x=>x.from===f&&x.to===t&&x.eff===eff&&(x.grp||'')===g);if(v==null){if(i>=0)M.splice(i,1);else M.push(Object.assign({from:f,to:t,amt:0,eff},G))}else if(i>=0)M[i].amt=v;else M.push(Object.assign({from:f,to:t,amt:v,eff},G))};
const ltaAreaModal37=a=>{const b=ltaBasis(),L_=b==='City'?refRows('/kota'):refRows('/provinsi').filter(p=>!p.kode_negara||p.kode_negara==='INA'||p.kode_negara==='ID'),used=new Set(ltaAreas().filter(x=>!a||x.kode!==a.kode).flatMap(x=>x.members||[])),on=new Set(a?a.members||[]:[]);
 S.modal={k:'info',t:a?'Edit Area':'New Area',w:620,b:'<div class="fg" style="grid-template-columns:1fr 2fr;gap:12px"><label class="lbl" for="ltak">Code<input id="ltak" value="'+esc(a?a.kode:'')+'"'+(a?' disabled':'')+'></label><label class="lbl" for="ltan">Area Name<input id="ltan" value="'+esc(a?a.nama:'')+'"></label></div>'+
  '<div class="lbl" style="margin-top:12px"><span>'+(b==='City'?'Cities':'Provinces')+' in this area</span><div class="cks ltam" style="max-height:260px;overflow:auto">'+L_.filter(x=>!used.has(x.kode)).map(x=>'<label><input type="checkbox" value="'+esc(x.kode)+'"'+(on.has(x.kode)?' checked':'')+'> '+esc(x.nama)+'</label>').join('')+'</div></div>'+
  '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">'+B('Cancel','mclose')+B('Save','ltasavearea',{p:1,i:'check',id:a?a.kode:''})+'</div>'};render()};
ACT.ltaaddarea=()=>ltaAreaModal37(null);ACT.ltaedarea=k=>ltaAreaModal37(ltaAreas().find(a=>a.kode===k));
ACT.ltasavearea=id=>{const A=ltaAreas(),n=(($('#ltan')||{}).value||'').trim(),k=id||(($('#ltak')||{}).value||'').trim().toUpperCase(),mem=[...document.querySelectorAll('.ltam input:checked')].map(x=>x.value);
 if(!k||!n){toast('Fill the code and the area name.','err');return}if(!id&&A.some(a=>a.kode===k)){toast('Code '+k+' already exists.','err');return}
 const a=A.find(x=>x.kode===k);if(a){a.nama=n;a.members=mem}else A.push({id:A.reduce((m,x)=>Math.max(m,+x.id||0),0)+1,kode:k,nama:n,members:mem});S.modal=null;save();render()};
ACT.ltadelarea=k=>{DB.ltaArea=ltaAreas().filter(a=>a.kode!==k);DB.ltaMx=ltaMx().filter(x=>x.from!==k&&x.to!==k);save();render();toast('Area deleted.')};
if(typeof LOCK37!=='undefined'){LOCK37.lta37={hide:['ltaaddarea','ltaedarea','ltadelarea'],save:[],snap:()=>JSON.stringify({a:ltaAreas(),m:ltaMx()}),back:s=>{const o=JSON.parse(s);DB.ltaArea=o.a;DB.ltaMx=o.m}};lockWrap37('lta37')}

/* ---------- Individual salary items live in Salary Changes (SK), not in Recurring Income ----------
 * Individual items (component method "Individual", plus Tunjangan Prestasi / IK) are set per employee on a posted SK
 * (sk_items = {code: amount}, only the items that SK changes). The amount in force for a period is the one of the latest
 * posted SK effective on or before the period end. Recurring Income keeps the uploadable items only. */
const SKR='/trn_personal_salary';
function indCodes37(){const o=prPol(),S_=new Set();(DB['/komponen_gaji']||[]).forEach(k=>{if(/^individual$/i.test(k.metode||'')&&!BASIC.includes(k.kode)&&k.kode!=='I52')S_.add(k.kode)});[o.tp,o.ik].forEach(c=>{if(c&&refFind('/komponen_gaji',c))S_.add(c)});return S_}
const isInd37=c=>indCodes37().has(c);
const isCrit37=c=>/criteria/i.test((refFind('/komponen_gaji',c)||{}).metode||'');
const noBasic37=r=>r.upah_baru===''||r.upah_baru==null;
function skItems37(r){if(!r||!r.sk_items)return {};if(typeof r.sk_items==='object')return r.sk_items;try{const o=JSON.parse(r.sk_items);delete o._nik;return o}catch(x){return {}}}
let IND37C=null;
function indIdx37(){const A=DB[SKR]||[];if(IND37C&&IND37C.a===A&&IND37C.n===A.length)return IND37C.m;const m=new Map();
 A.filter(r=>r.status==='Posted'&&r.sk_items).forEach(r=>{const it=skItems37(r);if(!Object.keys(it).length)return;if(!m.has(r.nik))m.set(r.nik,[]);m.get(r.nik).push({ef:String(r.tanggal_efektif||''),id:+r.id||0,it})});
 m.forEach(L_=>L_.sort((a,b)=>a.ef.localeCompare(b.ef)||a.id-b.id));IND37C={a:A,n:A.length,m};return m}
const indReset37=()=>{IND37C=null};
/* individual items can be deductions: entered as a positive amount, deducted from the salary */
const indDed37=k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction',indSg37=k=>indDed37(k)?-1:1;
const endOf37=p=>String(p).length>7?String(p):perEnd(p);
function indAmt37(nik,code,p){const L_=indIdx37().get(nik);if(!L_)return null;const end=endOf37(p);let v=null;for(const x of L_){if(x.ef>end)break;if(code in x.it)v=+x.it[code]||0}return v}
function indAll37(nik,p){const L_=indIdx37().get(nik),o={};if(!L_)return o;const end=endOf37(p);for(const x of L_){if(x.ef>end)break;Object.assign(o,x.it)}Object.keys(o).forEach(k=>{o[k]=+o[k]||0;if(!o[k])delete o[k]});return o}
function indBefore37(nik,d,exId){const o={};(indIdx37().get(nik)||[]).forEach(x=>{if(x.ef<=d&&x.id!==+exId)Object.assign(o,x.it)});return o}
const _save37ind=save;save=function(){indReset37();return _save37ind.apply(this,arguments)};
const _render37ind=render;render=function(){indReset37();return _render37ind.apply(this,arguments)};
const _trxDo37ind=trxDo;trxDo=function(){indReset37();try{return _trxDo37ind.apply(this,arguments)}finally{indReset37()}};

/* engine: SK items replace schedule rows of individual codes */
const _payHook37ind=payHook30;payHook30=function(e,p,comp){const I=indCodes37();for(let i=comp.length-1;i>=0;i--)if(comp[i][2]&&I.has(comp[i][2]))comp.splice(i,1);
 const A=indAll37(e.nik,p);Object.keys(A).forEach(k=>{if(I.has(k))comp.push([nmOf('/komponen_gaji',k)||k,indSg37(k)*A[k],k])});return _payHook37ind.apply(this,arguments)};
const _schedAmt37ind=schedAmt;schedAmt=function(nik,code,p){if(isInd37(code)){const v=indAmt37(nik,code,p);if(v!=null)return v}return _schedAmt37ind.apply(this,arguments)};
const _recurOf37ind=recurOf;recurOf=function(nik,p){const I=indCodes37(),R=_recurOf37ind.apply(this,arguments).filter(s=>!I.has(s.kode_komponen_gaji)),A=indAll37(nik,p);
 Object.keys(A).forEach(k=>R.push({nik,kode_komponen_gaji:k,nama_komponen_gaji:nmOf('/komponen_gaji',k)||k,upah_per_periode:indSg37(k)*A[k],interval_per_periode:1,status:'Posted',sumber:'SK'}));return R};
const _sevWage37ind=sevWage;sevWage=function(e){let w=_sevWage37ind.apply(this,arguments);if(sevT().base==='Basic + fixed allowances'){const A=indAll37(e.nik,TODAY);Object.keys(A).forEach(k=>{if(!indDed37(k))w+=A[k]})}return w};

/* move posted individual schedules into posted SKs (one SK per employee and start date), then remove the schedules */
function indMigrate37(onlyNik){const I=indCodes37(),S_=DB['/salary_by_schedule']||[],mv=S_.filter(s=>s.status==='Posted'&&I.has(s.kode_komponen_gaji)&&(!onlyNik||s.nik===onlyNik));if(!mv.length)return 0;
 const G=new Map();
 const add=(s,d,k,v)=>{const key=s.nik+'|'+d;if(!G.has(key))G.set(key,{nik:s.nik,ef:d,it:{},mig:false,src:new Set()});const g=G.get(key);g.it[k]=v;if(s.created_by==='Migration'||s.sumber)g.mig=true;else g.src.add(s.nomor||('RI/'+s.id))};
 mv.forEach(s=>{add(s,s.tanggal_awal,s.kode_komponen_gaji,+s.upah_per_periode||0);
  if(s.tanggal_akhir){const d=new Date(s.tanggal_akhir+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);const nx=d.toISOString().slice(0,10);if(!mv.some(z=>z.nik===s.nik&&z.kode_komponen_gaji===s.kode_komponen_gaji&&z.tanggal_awal===nx))add(s,nx,s.kode_komponen_gaji,0)}});
 const A=DB[SKR]=DB[SKR]||[];let id=A.reduce((a,x)=>Math.max(a,+x.id||0),0);
 [...G.values()].sort((a,b)=>a.ef.localeCompare(b.ef)).forEach(g=>{const e=empBy(g.nik)||{};id++;
  A.push({id,no_surat:(g.mig?'MIG/SK/':'SK/')+g.ef.slice(0,4)+'/'+pad(id),nik:g.nik,nama:e.nama||'',nama_jabatan:e.posisi||'',kode_tingkat_jabatan:e.kode_tingkat_jabatan||'',tanggal_efektif:g.ef,upah_baru:'',sk_items:JSON.stringify(g.it),
   deskripsi:g.mig?'Individual salary items moved from Recurring Income (migration)':'Individual salary items moved from Recurring Income '+[...g.src].join(', '),tipe_sk:g.mig?'Migration':'Individual',status:'Posted',posted_at:nowS(),posted_by:'System',created_at:nowS(),created_by:'System'})});
 const gone=new Set(mv);DB['/salary_by_schedule']=S_.filter(s=>!gone.has(s));indReset37();return mv.length}
function indSetup37(){const o=prPol();let n=0;[o.tp,o.ik].forEach(c=>{const k=refFind('/komponen_gaji',c);if(k&&!/^individual$/i.test(k.metode||'')){k.metode='Individual';k.updated_at=nowS();n++}});return n+indMigrate37()}
const _load37ind=load;load=function(){const ok=_load37ind.apply(this,arguments);if(ok)try{if(indSetup37())save()}catch(x){console.error(x)}return ok};

/* New Hire: individual items of the salary package become a posted SK at the join date */
(function(){const c=CFG['/new_employee'];if(!c||c.__ind37)return;c.__ind37=1;const op=c.onPost;c.onPost=r=>{const out=op?op(r):undefined;
 const e=(r.nik_manual&&empBy(r.nik_manual))||EMP().find(x=>x.nama===r.nama&&x.tanggal_bergabung===r.tanggal_bergabung);if(e)indMigrate37(e.nik);return out}})();

/* SK form: Basic Salary optional, plus the individual salary items of the employee's template */
(function(){const c=CFG[SKR];if(!c||c.F.some(f=>f.k==='sk_items'))return;const u=c.F.find(f=>f.k==='upah_baru');if(u){u.req=false;u.l='New Basic Salary (blank = unchanged)'}
 const i=c.F.findIndex(f=>f.k==='upah_baru');c.F.splice(i+1,0,...pform('Individual Salary Items#sk_items:area'));c._D=null;
 const ci=c.C.findIndex(x=>/tanggal efektif/i.test(x.l));c.C.splice(ci<0?c.C.length:ci+1,0,{l:'Salary Items',k:'sk_items_txt'});
 const calc0=c.calc;c.calc=r=>{if(calc0)calc0(r);const it=skItems37(r);r.sk_items_txt=Object.keys(it).map(k=>(nmOf('/komponen_gaji',k)||k)+' '+fmtN(+it[k]||0)).join(', ')}})();
function skItemList37(e){const t=tplOfEmp(e),I=indCodes37(),L_=(t?tplItems(t):[]).filter(k=>I.has(k));
 Object.keys(indAll37(e.nik,'9999-12-31')).forEach(k=>{if(!L_.includes(k))L_.push(k)});[...I].forEach(k=>{if(!L_.includes(k))L_.push(k)});return L_}
const _inp37ind=inp;inp=function(f,v,err){
 if(f.k==='sk_items'&&S.drawer&&S.drawer.r===SKR){const vals=S.drawer.vals||{},r=S.drawer.id?rowOf(SKR,S.drawer.id):null,nik=vals.nik||(r&&r.nik),e=nik&&empBy(nik);
  let A={};try{A=JSON.parse(v||'{}')}catch(x){}if(A._nik&&A._nik!==nik)A={};delete A._nik;
  if(!e)return '<div class="lbl" style="grid-column:1/-1"><span>Individual Salary Items</span><input type="hidden" id="f_sk_items" name="sk_items" value=""><p class="mut small" style="margin:4px 0 0">Choose the employee first.</p></div>';
  const ef=vals.tanggal_efektif||(r&&r.tanggal_efektif)||TODAY,P_=indBefore37(nik,ef,r&&r.id),nj=esc(JSON.stringify(nik));
  const rows=skItemList37(e).map(k=>'<tr><td>'+esc(nmOf('/komponen_gaji',k)||k)+' <span class="mut small">'+esc(k)+'</span></td><td class="r num">'+(P_[k]!=null?rp(+P_[k]):'<span class="mut">—</span>')+'</td>'+
   '<td class="r"><input data-money class="num skit" data-k="'+esc(k)+'" type="number" min="0" step="1000" style="width:160px;text-align:right" placeholder="unchanged" aria-label="New '+esc(nmOf('/komponen_gaji',k)||k)+'" value="'+(k in A?esc(String(A[k])):'')+'" '+
   'oninput="const h=document.getElementById(\'f_sk_items\'),o={_nik:'+nj+'};document.querySelectorAll(\'.skit\').forEach(x=>{if(x.value!==\'\')o[x.dataset.k]=+x.value});h.value=JSON.stringify(o)"></td></tr>').join('');
  return '<div class="lbl" style="grid-column:1/-1"><span>Individual Salary Items</span><input type="hidden" id="f_sk_items" name="sk_items" value="'+esc(JSON.stringify(Object.assign({_nik:nik},A)))+'">'+
   '<div class="tw"><table><thead><tr><th>Salary Item</th><th class="r">In force before '+esc(dfmt(ef))+'</th><th class="r">New amount</th></tr></thead><tbody>'+(rows||'<tr><td colspan="3" class="mut">No individual items.</td></tr>')+'</tbody></table></div>'+
   '<p class="mut small" style="margin:6px 0 0">Fill only the items this SK changes: blank keeps the amount in force, 0 stops the item. Tunjangan Prestasi is the base amount; the monthly payment still follows the TP % setting. Items by criteria are set in Salary by Criteria and uploadable items in Salary by Schedule.</p>'+(err?'<p class="err small">'+esc(err)+'</p>':'')+'</div>'}
 let h=_inp37ind(f,v,err);
 if(f.type==='emp'&&S.drawer&&S.drawer.r===SKR){const i=h.indexOf('<div class="wip tplp">');if(i>=0)h=h.slice(0,i)}
 if(f.k==='kode_komponen_gaji'&&S.drawer&&S.drawer.r==='/salary_by_schedule'){const no=k=>k&&(isInd37(k)||isCrit37(k)||BASIC.includes(k));h=h.replace(/<option value="([^"]*)"[^>]*>[\s\S]*?<\/option>/g,(m,k)=>no(k)?'':m);if(typeof RPOPT!=='undefined'&&RPOPT[f.k])RPOPT[f.k]=RPOPT[f.k].filter(o=>!no(String(o[0])))}
 return h};
const _validate37ind=validate;validate=function(route,vals,id){const E=_validate37ind.apply(this,arguments)||{};
 if(route===SKR&&vals){let A={};try{A=JSON.parse(vals.sk_items||'{}')}catch(x){}delete A._nik;vals.sk_items=Object.keys(A).length?JSON.stringify(A):'';
  if(noBasic37(vals)&&!vals.sk_items)E.upah_baru='Fill the new basic salary or at least one salary item.'}
 if(route==='/salary_by_schedule'&&vals&&vals.kode_komponen_gaji){const k=vals.kode_komponen_gaji;
  if(isInd37(k))E.kode_komponen_gaji='Individual item: set it through Individual Salary Changes (SK).';else if(isCrit37(k))E.kode_komponen_gaji='Item by criteria: set it in Salary by Criteria.';else if(BASIC.includes(k))E.kode_komponen_gaji='Basic salary is set through Individual Salary Changes (SK).'}
 return E};
/* SK posting: basic only when filled; detail and summary show the item changes */
(function(){const c=CFG[SKR],T=TRX[SKR];if(!c||!T||T.__ind37)return;T.__ind37=1;const op=c.onPost,ch=T.changes,su=T.sum,pre=T.pre;
 c.onPost=r=>{indReset37();if(noBasic37(r))return 'Salary items of '+(r.nama||r.nik)+' are in force from '+dfmt(r.tanggal_efektif)+'.';return op?op(r):undefined};
 T.pre=r=>{if(pre)pre(r);r.sk_items_lama=JSON.stringify(indBefore37(r.nik,r.tanggal_efektif,r.id))};
 const before=r=>{if(r.status==='Posted'&&r.sk_items_lama)try{return JSON.parse(r.sk_items_lama)}catch(x){}return indBefore37(r.nik,r.tanggal_efektif,r.id)};
 T.changes=r=>{const base=ch(r),nb=noBasic37(r),head=nb?[]:base.slice(0,1),rest=base.slice(1),it=skItems37(r),B_=before(r);
  return head.concat(Object.keys(it).map(k=>[nmOf('/komponen_gaji',k)||k,B_[k]!=null?rp(+B_[k]):'—',rp(+it[k]||0),true])).concat(rest)};
 T.sum=r=>{const it=skItems37(r),K=Object.keys(it),s=K.length?K.map(k=>(nmOf('/komponen_gaji',k)||k)+' '+rp(+it[k]||0)).join(', '):'';return noBasic37(r)?s:su(r)+(s?' · '+s:'')};
 T.type=r=>r.tipe_sk==='Migration'?'Migration':r.batch?'Mass Change':'Individual';
 T.postNote='Posting puts the new basic salary and salary items in force from the effective date and records them in Salary History.';
 c.su='Salary decision letters (SK) per employee: basic salary and individual salary items (Tunjangan Prestasi, Biaya Hidup, Lembur Lumpsum …). A posted SK is in force from its effective date.'})();
CFG['/salary_by_schedule'].su='Uploadable items paid every N months within a date range. Individual items go through Individual Salary Changes (SK), items by criteria through Salary by Criteria.';
/* PDC Salary History: item-only SKs carry the basic salary in force; migration SKs are not decisions */
const _secRows37ind=secRows;secRows=function(s,nik){const R=_secRows37ind.apply(this,arguments);if(s.id!=='salary')return R;
 const mig=new Set((DB[SKR]||[]).filter(x=>x.nik===nik&&x.tipe_sk==='Migration').map(x=>x.no_surat)),out=R.filter(x=>!mig.has(x.no));
 let g=null;out.slice().sort((a,b)=>String(a.efektif).localeCompare(String(b.efektif))).forEach(x=>{if(x.gaji===''||x.gaji==null){x.gaji=g;if(x.tipe==='Individual')x.tipe='Salary items'}else g=x.gaji});
 out.forEach((x,i)=>{x.st=i===0?'Current':'Not Active'});return out};
/* PDC salary package: Tunjangan Prestasi / IK show the base amount of the SK, not the paid (rate-adjusted) amount */
const tpFix37=(P_,e,p)=>{const o=prPol(),T=[o.tp,o.ik];return P_.filter(c=>!T.includes(c[0])).concat(tpCur37(e,p))};
const _curPack37ind=curPack37;curPack37=function(e){return tpFix37(_curPack37ind.apply(this,arguments),e,tpPer37(e))};
const _packAt37ind=packAt37;packAt37=function(e,r,isCur){const o=_packAt37ind.apply(this,arguments);if(isCur||!o||!o.pack)return o;o.pack=tpFix37(o.pack,e,String(r.efektif||'').slice(0,7)||PERIOD);return o};

/* ---------- Recurring Income: no system-calculated items; Tunjangan Prestasi uploadable for foreign workers (TKA) ----------
 * Foreign workers' TP is uploaded every month through Salary by Schedule: the uploaded amount is paid as is for that month
 * (no TP %, no prorate). The current TP amount stays in the SK (Salary History, THR basis). */
const SYS37=['I52','I56','I59','I15','D03','D04','D05','D06','D07','D08','T01','T04'];
const isTka37=nik=>{const e=empBy(nik);return !!e&&e.tenaga_asing==='Yes'};
function riBlock37(code,nik){if(!code)return '';if(SYS37.includes(code))return 'Calculated by the system: not entered in Salary by Schedule.';
 if(code===prPol().tp&&nik&&isTka37(nik))return '';
 if(code===prPol().tp)return 'Tunjangan Prestasi through Salary by Schedule is only for foreign workers (TKA). Set it through Individual Salary Changes (SK).';
 if(isInd37(code))return 'Individual item: set it through Individual Salary Changes (SK).';if(isCrit37(code))return 'Item by criteria: set it in Salary by Criteria.';
 if(BASIC.includes(code))return 'Basic salary is set through Individual Salary Changes (SK).';return ''}
const _inp37ri=inp;inp=function(f,v,err){let h=_inp37ri.apply(this,arguments);
 if(f.k==='kode_komponen_gaji'&&S.drawer&&S.drawer.r==='/salary_by_schedule'){const r=S.drawer.id?rowOf('/salary_by_schedule',S.drawer.id):null,nik=(S.drawer.vals||{}).nik||(r&&r.nik),tp=prPol().tp;
  const all=refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive').map(k=>[k.kode,refLabel('/komponen_gaji',k)]),keep=all.filter(o=>!riBlock37(String(o[0]),nik));
  if(typeof RPOPT!=='undefined'&&RPOPT[f.k])RPOPT[f.k]=keep;
  h=h.replace(/<option value="([^"]*)"[^>]*>[\s\S]*?<\/option>/g,(m,k)=>k&&riBlock37(k,nik)?'':m);
  if(nik&&isTka37(nik))h+='<p class="mut small" style="grid-column:1/-1;margin:-4px 0 0">Foreign worker (TKA): Tunjangan Prestasi may be entered in Salary by Schedule; the amount is paid as is for each period it covers.</p>'}
 return h};
const _validate37ri=validate;validate=function(route,vals,id){const E=_validate37ri.apply(this,arguments)||{};
 if(route==='/salary_by_schedule'&&vals&&vals.kode_komponen_gaji){const m=riBlock37(vals.kode_komponen_gaji,vals.nik);if(m)E.kode_komponen_gaji=m;else if(E.kode_komponen_gaji&&/Individual Salary Changes/.test(E.kode_komponen_gaji))delete E.kode_komponen_gaji}
 return E};
/* the one-time move to SK leaves foreign workers' uploaded TP in Recurring Income */
const _indMigrate37tka=indMigrate37;indMigrate37=function(onlyNik){const tp=prPol().tp,S_=DB['/salary_by_schedule']||[],keep=S_.filter(s=>s.kode_komponen_gaji===tp&&isTka37(s.nik)&&s.created_by!=='Migration'&&!s.sumber);
 if(!keep.length)return _indMigrate37tka.apply(this,arguments);const k=new Set(keep);DB['/salary_by_schedule']=S_.filter(s=>!k.has(s));try{return _indMigrate37tka.apply(this,arguments)}finally{DB['/salary_by_schedule']=(DB['/salary_by_schedule']||[]).concat(keep)}};
/* payroll: an uploaded TP for the period replaces the calculated TP of a foreign worker */
function tpUp37(nik,p){const tp=prPol().tp,R=(DB['/salary_by_schedule']||[]).filter(s=>s.nik===nik&&s.kode_komponen_gaji===tp&&s.status==='Posted'&&s.tanggal_awal<=perEnd(p)&&(!s.tanggal_akhir||s.tanggal_akhir>=perStart(p))&&monthsBetween(s.tanggal_awal,p)%(+s.interval_per_periode||1)===0);
 return R.length?R.reduce((a,s)=>a+(+s.upah_per_periode||0),0):null}
const _payHook37tka=payHook30;payHook30=function(e,p,comp){const up=e&&e.tenaga_asing==='Yes'?tpUp37(e.nik,p):null;const out=_payHook37tka.apply(this,arguments);
 if(up!=null){const tp=prPol().tp;for(let i=comp.length-1;i>=0;i--)if(comp[i][2]===tp)comp.splice(i,1);if(up)comp.push([nmOf('/komponen_gaji',tp)||'Tunjangan Prestasi',up,tp])}return out};
const _schedAmt37tka=schedAmt;schedAmt=function(nik,code,p){if(code===prPol().tp&&isTka37(nik)&&indAmt37(nik,code,p)==null)return 0;return _schedAmt37tka.apply(this,arguments)};

/* foreign workers (TKA): the employee field tenaga_asing (server: employees.is_foreign_worker, set in the employee data or by citizenship
 * when uploaded); no list of names in the code (the user, 08-12-2026) */

/* ---------- transaction lists: the Period filter refreshes the list; Recurring Income shows items running in the period ---------- */
/* From / To are only applied when View is clicked */
CHG.trxd=el=>{const P=pst(el.dataset.r),k='_'+el.dataset.k,v=el.value.trim();if(!v){P[k]='';return}const m=v.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!m){toast('Use dd-mm-yyyy','err');return}P[k]=m[3]+'-'+m[2]+'-'+m[1]};
ACT.trxdview=(id,b)=>{const P=pst(b.dataset.r),nv=k=>P['_'+k]!==undefined?P['_'+k]:P[k],a=nv('d1'),z=nv('d2');if(a&&z&&a>z){toast('From date is after To date.','err');return}
 P.d1=a||'';P.d2=z||'';delete P._d1;delete P._d2;P.pg=1;render()};
const _trxdclr37=ACT.trxdclr;ACT.trxdclr=(id,b)=>{const P=pst(b.dataset.r);delete P._d1;delete P._d2;return _trxdclr37(id,b)};
const _vtrx37view=V.trx;V.trx=route=>{let h=_vtrx37view(route);const P=pst(route);if(P.det!=null||P.mass)return h;
 ['d1','d2'].forEach(k=>{if(P['_'+k]!==undefined)h=h.replace(new RegExp('(data-k="'+k+'" data-r="'+route.replace(/[/]/g,'\\/')+'" value=")[^"]*'),'$1'+dmy31(P['_'+k]||''))});
 h=h.replace(/(data-k="d2"[^>]*><\/label>)/,'$1'+B('View','trxdview',{sm:1,p:1,i:'srch',r:route}));return h};
const _trxRows37ri=trxRows;trxRows=function(route){if(route!=='/salary_by_schedule')return _trxRows37ri.apply(this,arguments);const P=pst(route),d1=P.d1,d2=P.d2;if(!d1&&!d2)return _trxRows37ri.apply(this,arguments);
 P.d1='';P.d2='';let R;try{R=_trxRows37ri.apply(this,arguments)}finally{P.d1=d1;P.d2=d2}
 return R.filter(s=>{const a=String(s.tanggal_awal||'').slice(0,10),b=String(s.tanggal_akhir||'').slice(0,10);return (!d2||!a||a<=d2)&&(!d1||!b||b>=d1)})};
const _vtrx37ri=V.trx;V.trx=route=>{const P=pst(route);if(P.ttab===undefined&&['/salary_by_schedule',SKR].includes(route)&&P.det==null){const A=DB[route]||[];P.ttab=A.some(r=>inTab(r,'Open'))?'Open':'Posted'}return _vtrx37ri(route)};
(function(){const c=CFG['/salary_by_schedule'];if(c)c.period='tanggal_awal'})();

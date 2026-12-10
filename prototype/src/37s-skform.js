/* ---------- Individual Salary Changes form as in Blue (1041250000 Payroll - Individual Salary Changes) ----------
 * Add → employee, effective date, New Salary Template (default = current), then the salary items side by side:
 * Current Salary (read only) · New Salary · Difference (Rp and %). Only Individual items (Basic Salary, Tunjangan
 * Prestasi, Biaya Hidup …) can be typed; items by criteria follow the employee's current location / golongan in
 * Salary by Criteria and schedule items show the amount running in Salary by Schedule (changed in their own menu). */
(function(){if(TRX[SKR])TRX[SKR].addL='Add'})();
function critAt37(e,code,d){const h=(DB['/kriteria_gaji']||[]).find(x=>x.kode===code&&x.aktif!=='Inactive'&&x.start_date&&x.start_date<=d&&(!x.end_date||x.end_date>=d));if(!h)return null;
 const Dk=kgDefs(h.kriteria),ee=Object.assign({},e,{kode_gol:typeof golOf==='function'?golOf(e):e.kode_gol}),key=Dk.map(dd=>String(kgEmpVal(ee,dd[1],h))).join(';');
 const A=typeof kgAmountsAt==='function'?kgAmountsAt(h,d.slice(0,7)):kgAmounts(h.amounts),row=A.find(x=>(x.v||[]).join(';')===key);
 return {amt:row?+row.upah||0:0,how:Dk.map((dd,i)=>dd[0]+' '+key.split(';')[i]).join(' · ')}}
const schedAt37=(nik,code,d)=>(DB[SBS]||[]).filter(s=>s.nik===nik&&s.kode_komponen_gaji===code&&s.status==='Posted'&&s.tanggal_awal<=d&&(!s.tanggal_akhir||s.tanggal_akhir>=d)).reduce((a,s)=>a+(+s.upah_per_periode||0),0);
/* the rows of the table for employee e, new template code nt, effective date ef */
function skRows37(e,nt,ef,exId){const ct=tplOfEmp(e),T=refFind(TPL,nt)||ct,inT=(t,k)=>!!t&&tplItems(t).includes(k);
 const codes=[];const add=k=>{if(!codes.includes(k))codes.push(k)};
 [ct,T].forEach(t=>t&&tplItems(t).forEach(add));const I=indBefore37(e.nik,ef,exId);Object.keys(I).forEach(add);indCodes37().forEach(k=>{if(indDed37(k))add(k)});
 (DB[SBS]||[]).filter(s=>s.nik===e.nik&&s.status==='Posted'&&s.tanggal_awal<=ef&&(!s.tanggal_akhir||s.tanggal_akhir>=ef)).forEach(s=>add(s.kode_komponen_gaji));
 const basic=codes.find(k=>BASIC.includes(k))||'I01';if(!codes.includes(basic))codes.unshift(basic);
 const R=[];codes.forEach(k=>{const m=refFind('/komponen_gaji',k);if(!m)return;const y=tplType37(k);if(m.iod==='Deduction'&&y[0]!=='I')return;if(!['I','C','S'].includes(y[0]))return;
  let cur=0,how='',nw=null;if(BASIC.includes(k))cur=+e.upah||0;else if(y[0]==='I')cur=+(I[k]||0);else if(y[0]==='C'){const c=critAt37(e,k,ef);cur=c?c.amt:0;how=c?c.how:'no Salary by Criteria setting';if(typeof critNew37==='function'){const c2=critNew37(e,k,ef);if(c2){nw=c2.amt;how=c2.how}}}else{cur=schedAt37(e.nik,k,ef);how='Salary by Schedule'}
  if(!cur&&!nw&&y[0]!=='I'&&!inT(T,k))return;
  R.push({k,n:m.nama||k,sg:indSg37(k),y,cur,nw,how,inCur:inT(ct,k),inNew:inT(T,k),edit:y[0]==='I'})});
 const ord={I:0,C:1,S:2};R.sort((a,b)=>(BASIC.includes(b.k)-BASIC.includes(a.k))||b.sg-a.sg||ord[a.y[0]]-ord[b.y[0]]||a.k.localeCompare(b.k));return R}
const _inp37sk=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==SKR)return _inp37sk.apply(this,arguments);
 const r=D.id?rowOf(SKR,D.id):null,vals=D.vals||{},nik=vals.nik||(r&&r.nik),e=nik&&empBy(nik);
 if(f.k==='upah_baru')return '<input type="hidden" id="f_upah_baru" name="upah_baru" value="'+esc(v==null?'':v)+'">';
 if(f.k==='salary_tpl'){const cur=e&&tplOfEmp(e),sel=v||(cur&&cur.kode)||'',L_=tplsForCompany();if(cur&&!L_.some(t=>t.kode===cur.kode))L_.unshift(cur);
  return '<label class="lbl" for="f_salary_tpl"><span>New Salary Template'+(e?' <span class="mut small" style="font-weight:500">· current: '+esc(cur?cur.nama:'none')+'</span>':'')+'</span><select id="f_salary_tpl" name="salary_tpl"'+(e?'':' disabled')+'>'+(cur?'':'<option value="">Choose salary template</option>')+L_.map(t=>'<option value="'+esc(t.kode)+'"'+(sel===t.kode?' selected':'')+'>'+esc(t.nama)+'</option>').join('')+'</select>'+(err?'<span class="err">'+esc(err)+'</span>':'')+'</label>'}
 if(f.k!=='sk_items')return _inp37sk.apply(this,arguments);
 if(!e)return '<div class="lbl" style="grid-column:1/-1"><span>Salary Items</span><input type="hidden" id="f_sk_items" name="sk_items" value=""><p class="mut small" style="margin:4px 0 0">Choose the employee first.</p></div>';
 let A={};try{A=JSON.parse(v||'{}')}catch(x){}if(A._nik&&A._nik!==nik)A={};delete A._nik;
 const ef=vals.tanggal_efektif||(r&&r.tanggal_efektif)||TODAY,ct=tplOfEmp(e),nt=vals.salary_tpl||(r&&r.salary_tpl)||(ct&&ct.kode)||'',R=skRows37(e,nt,ef,r&&r.id),ub=vals.upah_baru!=null&&vals.upah_baru!==''?+vals.upah_baru:(r&&r.upah_baru!==''&&r.upah_baru!=null?+r.upah_baru:null);
 const nv=x=>BASIC.includes(x.k)?(ub!=null?ub:x.cur):x.edit?(x.k in A?+A[x.k]:x.cur):(x.nw!=null?x.nw:x.cur);
 const pct=(a,b)=>a?((b-a)/a*100).toFixed(1).replace('.0','')+'%':(b?'new':'—');
 const tc=R.reduce((s,x)=>s+x.sg*x.cur,0),tn=R.reduce((s,x)=>s+x.sg*nv(x),0);
 const rows=R.map(x=>{const n=nv(x),d=n-x.cur;return '<tr data-sg="'+x.sg+'"><td><b style="font-weight:600">'+esc(x.k)+'</b> '+esc(x.n)+(x.sg<0?' <span class="chip c-ba">Deduction</span>':'')+(x.inNew?'':' <span class="chip c-warn" title="Not in the new salary template"><i></i>not in template</span>')+'</td><td title="'+esc(x.y[2])+'">'+esc(x.y[0]+' - '+x.y[1])+'</td><td class="r num">'+rp(x.cur)+'</td>'+
  '<td class="r">'+(x.edit?'<input data-money type="number" min="0" step="1000" class="num skn" data-k="'+esc(x.k)+'" data-cur="'+x.cur+'" data-basic="'+(BASIC.includes(x.k)?1:0)+'" value="'+n+'" style="width:150px;text-align:right" aria-label="New '+esc(x.n)+'" oninput="skCalc37()">':'<span class="num" title="'+esc(x.how)+'">'+rp(n)+'</span><div class="mut small">'+esc(x.how||x.y[2])+'</div>')+'</td>'+
  '<td class="r num" id="skd_'+esc(x.k)+'"'+(d?' style="font-weight:600;color:'+(d>0?'var(--ok,#15803d)':'var(--err,#b91c1c)')+'"':'')+'>'+(d?(d>0?'+':'')+fmtN(d):'0')+'</td><td class="r num" id="skp_'+esc(x.k)+'">'+(d?pct(x.cur,n):'0%')+'</td></tr>'}).join('');
 return '<div class="lbl" style="grid-column:1/-1"><span>Salary Items <span class="mut small" style="font-weight:500">— effective '+esc(dfmt(ef))+'</span></span>'+
  '<input type="hidden" id="f_sk_items" name="sk_items" value="'+esc(JSON.stringify(Object.assign({_nik:nik},A)))+'" data-nik="'+esc(nik)+'">'+
  '<div class="tw"><table class="sk37"><thead><tr><th>Salary Item</th><th>Type</th><th class="r">Current Salary<div class="mut small" style="font-weight:500;text-transform:none">'+esc(ct?ct.nama:'no template')+'</div></th><th class="r">New Salary<div class="mut small" style="font-weight:500;text-transform:none">'+esc(nmOf(TPL,nt)||nt||'—')+'</div></th><th class="r">Increment (Rp)</th><th class="r">%</th></tr></thead><tbody>'+rows+'</tbody>'+
  '<tfoot><tr><td colspan="2"><b>Total</b></td><td class="r num"><b>'+rp(tc)+'</b></td><td class="r num"><b id="skt_n">'+rp(tn)+'</b></td><td class="r num"><b id="skt_d">'+((tn-tc)>0?'+':'')+fmtN(tn-tc)+'</b></td><td class="r num"><b id="skt_p">'+pct(tc,tn)+'</b></td></tr></tfoot></table></div>'+
  '<p class="mut small" style="margin:6px 0 0">Only Individual items (I) can be filled here, also Individual deductions: fill a positive amount; it is deducted every month until an SK changes it to 0. The total is income less deductions. By Criteria (C): Current Salary reads the job before the effective date, New Salary the job from the effective date (after a PCN of that date), in Salary by Criteria; Schedule (S) items are changed in Salary by Schedule.</p>'+(err?'<p class="err small">'+esc(err)+'</p>':'')+'</div>'};
/* live increment and the hidden values saved with the SK */
function skCalc37(){const h=document.getElementById('f_sk_items'),ub=document.getElementById('f_upah_baru');if(!h)return;const o={_nik:h.dataset.nik};let tc=0,tn=0;
 document.querySelectorAll('.sk37 tbody tr').forEach(tr=>{const sg=tr.dataset.sg==='-1'?-1:1,c=tr.children[2],cur=+(String(c.textContent).replace(/[^\d-]/g,''))||0,i=tr.querySelector('.skn');let n=cur;
  if(i){n=i.value===''?cur:+i.value;if(i.dataset.basic==='1'){if(ub)ub.value=n!==cur?String(n):''}else if(n!==cur)o[i.dataset.k]=n;
   const k=i.dataset.k,d=n-cur,dd=document.getElementById('skd_'+k),pp=document.getElementById('skp_'+k);if(dd){dd.textContent=(d>0?'+':'')+fmtN(d);dd.style.color=d>0?'var(--ok,#15803d)':d<0?'var(--err,#b91c1c)':'';dd.style.fontWeight=d?'600':''}if(pp)pp.textContent=d?(cur?((d/cur*100).toFixed(1).replace('.0','')+'%'):'new'):'0%'}
  else n=+(String(tr.children[3].querySelector('.num').textContent).replace(/[^\d-]/g,''))||0;tc+=sg*cur;tn+=sg*n});
 h.value=JSON.stringify(o);const t=document.getElementById('skt_n'),d=document.getElementById('skt_d'),p=document.getElementById('skt_p');if(t)t.textContent=rp(tn);if(d)d.textContent=(tn-tc>0?'+':'')+fmtN(tn-tc);if(p)p.textContent=tc?(((tn-tc)/tc*100).toFixed(1).replace('.0','')+'%'):'—'}
if(typeof window!=='undefined')window.skCalc37=skCalc37;
/* new template or effective date → redraw the table */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('change',e=>{const n=e.target;if(!S.drawer||S.drawer.r!==SKR||!['salary_tpl','tanggal_efektif'].includes(n.name))return;const st=S.drawer.vals&&S.drawer.vals.__status;S.drawer.vals=readForm();if(st&&!S.drawer.vals.__status)S.drawer.vals.__status=st;render()});
/* the chosen template equal to the current one is no change */
const _validate37sk=validate;validate=function(route,vals,id){if(route===SKR&&vals&&vals.salary_tpl&&vals.nik){const e=empBy(vals.nik),c=e&&tplOfEmp(e);if(c&&c.kode===vals.salary_tpl)vals.salary_tpl=''}
 const E=_validate37sk.apply(this,arguments)||{};if(route===SKR&&E.upah_baru&&/at least one/.test(E.upah_baru)){delete E.upah_baru;E.sk_items='Nothing changes: change the template or at least one amount.'}return E};
/* field order as in Blue: employee, effective date, description, then new salary template and the salary items */
(function(){const c=CFG[SKR];if(!c)return;const mv=['upah_baru','salary_tpl','sk_items'],keep=c.F.filter(f=>!mv.includes(f.k)),end=mv.map(k=>c.F.find(f=>f.k===k)).filter(Boolean);c.F=keep.concat(end);c._D=null})();

/* ===== 37n · Salary by Criteria like Blue + Golongan + Tunjangan Acting (28 Nov 2026)
 * 1. Criterion "Golongan" = grade of the job level (first letter of the job level code: C1, C2 … → C).
 * 2. Tunjangan Acting (I03) by criteria: Employment Type ACTING + Golongan C 1.500.000, D 2.500.000, E 3.000.000,
 *    F 5.000.000, G 10.000.000, from 1 November 2026 (the recurring income I03 ends on 31 October 2026).
 * 3. Salary by Criteria screen: list → New (salary item, criteria, dates) → Save → back to the list; click a salary
 *    item → detail: tick the values of each criterion, write the amount, Add; amounts are saved at once. ===== */
const KG='/kriteria_gaji';

/* ---------- 1. Golongan ---------- */
MS('/golongan','Golongan (Job Level Grade)','Grade of the job level: the first letter of the job level code (C1, C2 … → C).','Add Golongan','Search golongan...','','',[]);
const golOf=e=>String((e&&e.kode_tingkat_jabatan)||'').charAt(0).toUpperCase();
function golSeed(){const R=DB['/golongan']||(DB['/golongan']=[]);const have=new Set(R.map(r=>r.kode));let id=R.reduce((a,r)=>Math.max(a,+r.id||0),0);
 [...new Set(refRows('/tingkat_jabatan').map(t=>golOf({kode_tingkat_jabatan:t.kode})).filter(Boolean))].sort().forEach(g=>{if(!have.has(g))R.push({id:++id,kode:g,nama:'Golongan '+g,aktif:'Active',created_at:nowS(),created_by:'System'})})}
if(!KRIT37.some(k=>k[1]==='kode_gol'))KRIT37.push(['Golongan','kode_gol','/golongan']);KRIT37A.golongan='Golongan';KRIT37A.gol='Golongan';
/* the employee carries its golongan when the payroll and the new hire salary look up the criteria */
const _calcPay37n=calcPay;calcPay=function(e,p){if(e)e.kode_gol=golOf(e);return _calcPay37n.apply(this,arguments)};
const _critAmt37n=critAmt37;critAmt37=function(cur,code,date){return _critAmt37n.call(this,Object.assign({},cur,{kode_gol:golOf(cur)}),code,date)};
const kgVal37=(e,k,h)=>k==='kode_gol'?golOf(e):kgEmpVal(e,k,h);

/* ---------- 2. Tunjangan Acting by criteria ---------- */
function acting37Seed(){const R=DB[KG]||(DB[KG]=[]);if(R.some(r=>r.kode==='I03'))return;const act=(refRows('/tipe_karyawan').find(t=>/acting/i.test(t.nama||''))||{}).kode;if(!act||!refFind('/komponen_gaji','I03'))return;
 const id=R.reduce((a,r)=>Math.max(a,+r.id||0),0)+1;
 R.push({id,kode:'I03',komponen_gaji:nmOf('/komponen_gaji','I03'),start_date:'2026-11-01',end_date:'',kriteria:'Employee Type + Golongan',prorate:'Yes',aktif:'Active',
  amounts:JSON.stringify([['C',1500000],['D',2500000],['E',3000000],['F',5000000],['G',10000000]].map(([g,a],i)=>({v:[act,g],upah:a,id:i+1}))),created_at:nowS(),created_by:'System'});
 const k=refFind('/komponen_gaji','I03');if(k)k.metode='Items by Criteria';
 (DB['/salary_by_schedule']||[]).forEach(s=>{if(s.kode_komponen_gaji==='I03'&&(!s.tanggal_akhir||s.tanggal_akhir>'2026-10-31')){s.tanggal_akhir='2026-10-31';s.eliminated_reason='Replaced by Salary by Criteria (Acting) from 01-11-2026';s.updated_at=nowS()}});
 if(CFG[KG]&&CFG[KG].calc)R.forEach(r=>CFG[KG].calc(r))}

/* ---------- 3. Screen ---------- */
CFG[KG].t='kg37';
const kgRow=id=>(DB[KG]||[]).find(r=>String(r.id)===String(id));
const kgValName37=(d,v)=>{const x=refRows(d[2]).find(z=>String(z[rk(d[2])])===String(v));return x?(x[rn(d[2])]||x.nama||''):''};
const kgCount37=(h)=>{const Dk=kgDefs(h.kriteria),m={};activeEmps().forEach(e=>{const k=Dk.map(d=>String(kgVal37(e,d[1],h))).join(';');m[k]=(m[k]||0)+1});return m};
V.kg37=route=>{const P=pst(route);if(P.kgid&&kgRow(P.kgid))return kgDetail37(route,kgRow(P.kgid));P.kgid=null;
 const q=(P.q||'').toLowerCase(),R=(DB[KG]||[]).filter(r=>!q||(r.kode+' '+r.komponen_gaji+' '+r.kriteria).toLowerCase().includes(q)).sort((a,b)=>String(a.kode).localeCompare(String(b.kode))||String(b.start_date).localeCompare(String(a.start_date)));
 return ph('Salary by Criteria','Salary items whose amount follows the employee\'s attributes (location, job level, golongan, employment type …). New → choose the salary item and the criteria → Save; then open the item to set the amounts.',B('New','kgnew',{p:1,i:'plus'}))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q||'')+'" placeholder="Search salary item or criteria…" aria-label="Search"></label><span class="mut small">'+R.length+' setting(s) · click a row to set the amounts</span></div>'+
  '<div class="tw"><table><thead><tr><th>Salary Item</th><th>Criteria</th><th>Start Date</th><th>End Date</th><th>Prorate</th><th class="r">Amounts</th><th>Status</th></tr></thead><tbody>'+
  (R.map(r=>'<tr class="clk" data-act="kgopen" data-id="'+r.id+'"><td><b style="font-weight:600">'+esc(r.kode)+'</b> · '+esc(r.komponen_gaji||nmOf('/komponen_gaji',r.kode)||'')+'</td><td>'+esc(kgLabels(r.kriteria).join(' + '))+'</td><td>'+dfmt(r.start_date)+'</td><td>'+(r.end_date?dfmt(r.end_date):'<span class="mut">—</span>')+'</td><td>'+esc(r.prorate||'')+'</td><td class="r num">'+kgAmounts(r.amounts).length+'</td><td>'+chipFor(r.aktif||'Active')+'</td></tr>').join('')||'<tr><td colspan="7" class="empty">No salary by criteria yet. Click New.</td></tr>')+
  '</tbody></table></div></section>'};
ACT.kgopen=id=>{const P=pst(KG);P.kgid=id;P.kgsel={};P.pg=1;render();window.scrollTo(0,0)};
ACT.kgback=()=>{const P=pst(KG);P.kgid=null;render()};
/* New / Edit: salary item, criteria (max 4), dates, prorate, status */
function kgHeadModal37(r){const items=refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&(/criteria/i.test(k.metode||'')||(r&&k.kode===r.kode))),on=kgLabels(r?r.kriteria:''),locked=r&&kgAmounts(r.amounts).length;
 S.modal={k:'info',t:r?'Edit Salary by Criteria':'New Salary by Criteria',w:640,b:'<div class="fg" style="grid-template-columns:1fr 1fr;gap:12px">'+
  '<label class="lbl full" for="kgi">Salary Item<span class="req"> *</span><select id="kgi"'+(r?' disabled':'')+'><option value="">Select salary item</option>'+items.map(k=>'<option value="'+esc(k.kode)+'"'+(r&&r.kode===k.kode?' selected':'')+'>'+esc(k.kode+' - '+k.nama)+'</option>').join('')+'</select>'+(items.length?'':'<span class="mut small">No salary item with method Items by Criteria. Set the method in Payroll › Setup › Salary Item.</span>')+'</label>'+
  '<div class="lbl full"><span>Criteria (max. 4)<span class="req"> *</span>'+(locked?' <span class="mut small">— amounts exist: delete them to change the criteria</span>':'')+'</span><div class="cks">'+KRIT37.map(k=>'<label><input type="checkbox" data-kgc="'+esc(k[0])+'"'+(on.includes(k[0])?' checked':'')+(locked?' disabled':'')+'> '+esc(k[0])+'</label>').join('')+'<label title="A condition, not a column: only an employee whose point of hire is not the work location gets it"><input type="checkbox" data-kgc="POH ≠ Location"'+(on.some(x=>/^poh\s*(≠|!=|<>)/i.test(x))?' checked':'')+(locked?' disabled':'')+'> POH ≠ Location (condition)</label></div></div>'+
  '<label class="lbl" for="kgs">Start Date<span class="req"> *</span><input type="date" id="kgs" value="'+esc(r?r.start_date:PERIOD+'-01')+'"></label><label class="lbl" for="kge">End Date<input type="date" id="kge" value="'+esc(r&&r.end_date||'')+'"></label>'+
  '<label class="lbl" for="kgl">Location by (for Location and Location Group)<select id="kgl">'+['Work Location','Payroll Location'].map(v=>'<option'+(((r&&r.lokasi_dasar)||'Work Location')===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
  '<label class="lbl" for="kgj">Paid by Salary by Schedule<select id="kgj">'+['No','Yes'].map(v=>'<option'+(((r&&r.jadwal)||'No')===v?' selected':'')+'>'+v+'</option>').join('')+'</select><span class="mut small">Yes: the criteria only say who may get it; the amount comes from Salary by Schedule</span></label>'+
  '<label class="lbl" for="kgs">Paid from Salary Decision<select id="kgs">'+['No','Yes'].map(v=>'<option'+(((r&&r.dari_sk)||'No')===v?' selected':'')+'>'+v+'</option>').join('')+'</select><span class="mut small">Yes: only the amount in the latest salary decision is paid; not in it or 0 = not paid</span></label>'+
  '<label class="lbl" for="kgp">Prorate (join / leave in the month)<select id="kgp">'+['Yes','No'].map(v=>'<option'+((r?r.prorate:'Yes')===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label><label class="lbl" for="kga">Status<select id="kga">'+['Active','Inactive'].map(v=>'<option'+((r?r.aktif:'Active')===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+
  (S.modal&&S.modal.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(S.modal.err)+'</div>':'')+
  '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px">'+B('Cancel','mclose')+B('Save','kgsave',{p:1,i:'check',id:r?r.id:''})+'</div>'};render()}
ACT.kgnew=()=>kgHeadModal37(null);ACT.kgedit=id=>kgHeadModal37(kgRow(id));
ACT.kgsave=id=>{const r=id?kgRow(id):null,code=r?r.kode:($('#kgi')||{}).value,crit=r&&kgAmounts(r.amounts).length?kgLabels(r.kriteria):[...document.querySelectorAll('[data-kgc]:checked')].map(x=>x.dataset.kgc),sd=($('#kgs')||{}).value,ed=($('#kge')||{}).value;
 const err=!code?'Choose the salary item.':!crit.length?'Tick at least one criterion.':crit.filter(x=>!/^POH/i.test(x)).length>4?'At most 4 criteria (POH ≠ Location not counted).':!sd?'Fill the start date.':ed&&ed<sd?'End date is before the start date.':
  (DB[KG]||[]).some(x=>x!==r&&x.kode===code&&x.aktif!=='Inactive'&&x.start_date===sd)?'This salary item already has a setting starting on that date.':'';
 if(err){S.modal.err=err;const keep=S.modal;kgHeadModal37(r);S.modal.err=err;return render()}
 const lb=($('#kgl')||{}).value||'Work Location',jd=($('#kgj')||{}).value||'No',ds=($('#kgs')||{}).value||'No';
 if(r){Object.assign(r,{kriteria:crit.join(' + '),lokasi_dasar:lb,jadwal:jd,dari_sk:ds,start_date:sd,end_date:ed,prorate:$('#kgp').value,aktif:$('#kga').value,updated_at:nowS(),updated_by:meName()})}
 else{const R=DB[KG]||(DB[KG]=[]),nid=R.reduce((a,x)=>Math.max(a,+x.id||0),0)+1;R.push({id:nid,kode:code,komponen_gaji:nmOf('/komponen_gaji',code),kriteria:crit.join(' + '),lokasi_dasar:lb,jadwal:jd,dari_sk:ds,start_date:sd,end_date:ed,prorate:$('#kgp').value,aktif:$('#kga').value,amounts:'[]',created_at:nowS(),created_by:meName()})}
 if(CFG[KG].calc)(DB[KG]||[]).forEach(x=>CFG[KG].calc(x));audit({action:r?'Update':'Create',route:KG,record:code+' '+crit.join(' + '),detail:'Start '+sd});S.modal=null;save();render();toast(r?'Saved.':'Saved. Click '+code+' in the list to set the amounts.')};
ACT.kgdel=id=>{const r=kgRow(id);if(!r)return;S.modal={k:'confirm',t:'Delete '+r.kode+'?',b:'The setting and its '+kgAmounts(r.amounts).length+' amount(s) are deleted. Posted payroll is not changed.',ok:'Delete',act:'kgdelok',id:r.id,d:1,i:'trash'};render()};
ACT.kgdelok=id=>{DB[KG]=(DB[KG]||[]).filter(x=>String(x.id)!==String(id));pst(KG).kgid=null;S.modal=null;audit({action:'Delete',route:KG,record:'Salary by Criteria '+id});save();render();toast('Deleted.')};
/* detail: tick values of each criterion, write the amount, Add (all combinations of the ticked values) */
function kgDetail37(route,r){const P=pst(route),Dk=kgDefs(r.kriteria),A=kgAmounts(r.amounts),sel=P.kgsel||(P.kgsel={}),cnt=kgCount37(r),fq=(P.kgq||'').toLowerCase();
 const pick=(d,i)=>{const s=new Set(sel[i]||[]),R=refRows(d[2]).filter(x=>x.aktif!=='Inactive'),q=((P.kgf||{})[i]||'').toLowerCase(),L_=R.filter(x=>!q||(String(x[rk(d[2])])+' '+(x[rn(d[2])]||'')).toLowerCase().includes(q));
  return '<div class="kg-pick"><div class="row jb" style="margin-bottom:6px"><b>'+esc(d[0])+'</b><span class="mut small">'+s.size+' selected</span></div><input class="kg-f" data-kgf="'+i+'" value="'+esc((P.kgf||{})[i]||'')+'" placeholder="Search '+esc(d[0].toLowerCase())+'…" aria-label="Search '+esc(d[0])+'">'+
   '<div class="kg-l"><label class="kg-o"><input type="checkbox" data-chg="kgall" data-id="'+i+'"'+(L_.length&&L_.every(x=>s.has(String(x[rk(d[2])])))?' checked':'')+'> <b>All shown</b></label>'+L_.map(x=>{const v=String(x[rk(d[2])]);return '<label class="kg-o"><input type="checkbox" data-chg="kgpick" data-id="'+i+'" value="'+esc(v)+'"'+(s.has(v)?' checked':'')+'> '+esc(v+' - '+(x[rn(d[2])]||''))+'</label>'}).join('')+'</div></div>'};
 const n=Dk.reduce((a,d,i)=>a*((sel[i]||[]).length),1),R=A.map((x,i)=>Object.assign({i},x)).filter(x=>!fq||(x.v||[]).some((v,j)=>(v+' '+kgValName37(Dk[j],v)).toLowerCase().includes(fq))).sort((a,b)=>(a.v||[]).join(';').localeCompare((b.v||[]).join(';'),'en',{numeric:true}));
 const pg=pager(route,R.length),miss=activeEmps().filter(e=>!A.some(x=>(x.v||[]).join(';')===Dk.map(d=>String(kgVal37(e,d[1],r))).join(';'))).length;
 return '<div class="row jb" style="margin-bottom:14px;gap:10px;flex-wrap:wrap"><button class="btn" data-act="kgback">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+B('Edit','kgedit',{i:'edit',id:r.id})+B('Delete','kgdel',{d:1,i:'trash',id:r.id})+'</div></div>'+
  '<section class="card" style="padding:16px 20px;margin-bottom:16px"><div class="row" style="gap:28px;flex-wrap:wrap"><div><div class="mut small">Salary Item</div><b style="font-size:16px">'+esc(r.kode+' · '+(r.komponen_gaji||''))+'</b></div><div><div class="mut small">Criteria</div><b>'+esc(kgLabels(r.kriteria).join(' + '))+'</b></div>'+(Dk.some(d=>/^Location/.test(d[0]))?'<div><div class="mut small">Location by</div><b>'+esc(r.lokasi_dasar||'Work Location')+'</b></div>':'')+'<div><div class="mut small">Period</div><b>'+dfmt(r.start_date)+' – '+(r.end_date?dfmt(r.end_date):'open')+'</b></div><div><div class="mut small">Prorate</div><b>'+esc(r.prorate||'')+'</b></div><div><div class="mut small">Status</div>'+chipFor(r.aktif||'Active')+'</div></div></section>'+
  '<section class="card" style="padding:16px 20px;margin-bottom:16px"><div class="pch">'+ic('plus',16)+'Add amounts <span class="mut small" style="font-weight:500">— tick one or more values per criterion; the amount is set for every combination (an existing combination is updated)</span></div>'+
  '<div class="kg-grid" style="grid-template-columns:repeat('+Dk.length+',minmax(0,1fr))">'+Dk.map(pick).join('')+'</div>'+
  '<div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap"><label class="lbl" for="kgamt" style="flex-direction:row;align-items:center;gap:8px">Amount (Rp)<input data-money type="number" id="kgamt" min="0" step="1" style="width:180px;text-align:right" value="'+esc(P.kgamt||'')+'"></label>'+B('Add '+(n?n+' combination(s)':''),'kgaddrows',{p:1,i:'plus',id:r.id,dis:!n})+B('Clear ticks','kgclr',{sm:1})+'</div></section>'+
  '<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input class="kg-q" value="'+esc(P.kgq||'')+'" placeholder="Search value…" aria-label="Search value"></label><span class="mut small">'+A.length+' amount(s) · '+(miss?'<b>'+(activeEmps().length-miss)+'</b> active employee(s) match a combination; the other '+miss+' get no '+esc(r.kode):'every active employee matches a combination')+' · changes are saved at once</span></div>'+
  '<div class="tw"><table class="nogrid"><thead><tr>'+Dk.map(d=>'<th>'+esc(d[0])+'</th>').join('')+'<th class="r" style="width:200px">Amount (Rp)</th><th class="r">Employees</th><th style="width:1%"></th></tr></thead><tbody>'+
  (R.slice(pg.s,pg.s+pg.n).map(x=>'<tr>'+Dk.map((d,j)=>'<td><b style="font-weight:600">'+esc((x.v||[])[j]||'')+'</b> <span class="mut small">'+esc(kgValName37(d,(x.v||[])[j]))+'</span></td>').join('')+
   '<td class="r"><input data-money type="number" min="0" step="1" data-chg="kgamtrow" data-id="'+r.id+'" data-k="'+x.i+'" value="'+esc(x.upah)+'" style="width:170px;text-align:right" aria-label="Amount"></td><td class="r num">'+(cnt[(x.v||[]).join(';')]||0)+'</td><td><button class="icb del" data-act="kgrowdel" data-id="'+r.id+'|'+x.i+'" aria-label="Delete amount">'+ic('trash',16)+'</button></td></tr>').join('')||'<tr><td colspan="'+(Dk.length+3)+'" class="empty">No amount yet: tick the values above, write the amount and click Add.</td></tr>')+
  '</tbody></table></div>'+pg.html+'</section>'}
CHG.kgpick=el=>{const P=pst(KG),s=new Set((P.kgsel||(P.kgsel={}))[el.dataset.id]||[]);el.checked?s.add(el.value):s.delete(el.value);P.kgsel[el.dataset.id]=[...s];const a=$('#kgamt');if(a)P.kgamt=a.value};
CHG.kgall=el=>{const P=pst(KG),r=kgRow(P.kgid),d=kgDefs(r.kriteria)[+el.dataset.id],q=((P.kgf||{})[el.dataset.id]||'').toLowerCase(),s=new Set((P.kgsel||(P.kgsel={}))[el.dataset.id]||[]);
 refRows(d[2]).filter(x=>x.aktif!=='Inactive'&&(!q||(String(x[rk(d[2])])+' '+(x[rn(d[2])]||'')).toLowerCase().includes(q))).forEach(x=>{const v=String(x[rk(d[2])]);el.checked?s.add(v):s.delete(v)});P.kgsel[el.dataset.id]=[...s];const a=$('#kgamt');if(a)P.kgamt=a.value};
ACT.kgclr=()=>{const P=pst(KG);P.kgsel={};render()};
ACT.kgaddrows=id=>{const r=kgRow(id),P=pst(KG),amt=($('#kgamt')||{}).value;if(!r)return;if(amt===''||!Number.isInteger(+amt)||+amt<0){toast('Write the amount (a whole number, 0 or more).','err');return}
 const Dk=kgDefs(r.kriteria),A=kgAmounts(r.amounts);let combos=[[]];Dk.forEach((d,i)=>{combos=combos.flatMap(c=>(P.kgsel[i]||[]).map(v=>c.concat(v)))});let add=0,upd=0,nid=A.reduce((a,x)=>Math.max(a,+x.id||0),0);
 combos.forEach(c=>{const k=c.join(';'),x=A.find(z=>(z.v||[]).join(';')===k);if(x){x.upah=+amt;upd++}else{A.push({v:c,upah:+amt,id:++nid});add++}});
 r.amounts=JSON.stringify(A);r.updated_at=nowS();r.updated_by=meName();if(CFG[KG].calc)CFG[KG].calc(r);P.kgsel={};P.kgamt='';audit({action:'Update',route:KG,record:r.kode+' amounts',detail:add+' added, '+upd+' updated, '+amt});save();render();toast(add+' added'+(upd?', '+upd+' updated':'')+' — saved.')};
CHG.kgamtrow=el=>{const r=kgRow(el.dataset.id);if(!r)return;const v=el.value;if(v===''||!Number.isInteger(+v)||+v<0){toast('The amount must be a whole number (0 or more).','err');return}const A=kgAmounts(r.amounts),x=A[+el.dataset.k];if(!x)return;x.upah=+v;r.amounts=JSON.stringify(A);r.updated_at=nowS();save()};
ACT.kgrowdel=id=>{const [rid,i]=id.split('|'),r=kgRow(rid);if(!r)return;const A=kgAmounts(r.amounts);A.splice(+i,1);r.amounts=JSON.stringify(A);r.updated_at=nowS();if(CFG[KG].calc)CFG[KG].calc(r);save();render();toast('Amount deleted.')};
/* search boxes inside the detail keep the focus */
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.classList)return;const P=pst(KG);
 if(t.classList.contains('kg-f')){(P.kgf||(P.kgf={}))[t.dataset.kgf]=t.value;const a=$('#kgamt');if(a)P.kgamt=a.value;render();const n=document.querySelector('.kg-f[data-kgf="'+t.dataset.kgf+'"]');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}
 else if(t.classList.contains('kg-q')){P.kgq=t.value;P.pg=1;render();const n=document.querySelector('.kg-q');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}});

/* ---------- 4. Like Blue "Allowance › Location / By Job Level" (1043450000 Payroll - Allowance) ----------
 * The detail shows every value of the first criterion as a group and, under it, every combination of the other
 * criteria with its Amount to type in (empty = not given). A change applies from the Revision Date: the old amount
 * gets an end date and is kept in History, the payroll of earlier months keeps using it. Employees lists who gets it. */
const kgKey=v=>(v||[]).join(';');
const kgRevOf=(r,P)=>{const d=(P||pst(KG)).kgrev||PERIOD+'-01';return r&&r.start_date>d?r.start_date:d};
const kgHist=r=>{try{return JSON.parse(r.hist||'[]')}catch(e){return []}};
const kgDay=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
/* write one amount (upah '' = remove) from the revision date */
function kgSetAmt(r,v,upah,rev){const A=kgAmounts(r.amounts),H=kgHist(r),k=kgKey(v),i=A.findIndex(x=>kgKey(x.v)===k),x=A[i],start=r.start_date||'2000-01-01';
 const close=old=>{const from=old.from||start;if(rev>from)H.push({k,v:old.v,upah:old.upah,from,to:kgDay(rev,-1),by:meName(),at:nowS()})};
 if(upah===''){if(x){close(x);A.splice(i,1)}}
 else if(x){if(+x.upah!==+upah){close(x);x.upah=+upah;x.from=rev>start?rev:''}}
 else{const id=A.reduce((a,z)=>Math.max(a,+z.id||0),0)+1;A.push({v,upah:+upah,id,from:rev>start?rev:''})}
 r.amounts=JSON.stringify(A);r.hist=JSON.stringify(H);r.updated_at=nowS();r.updated_by=meName();if(CFG[KG].calc)CFG[KG].calc(r)}
/* the amounts valid in month p (current from their date, older ones from History) */
function kgAmountsAt(r,p){const s=perStart(p),e=perEnd(p),out=[],have=new Set();
 kgAmounts(r.amounts).forEach(x=>{if(!x.from||x.from<=e){out.push(x);have.add(kgKey(x.v))}});
 kgHist(r).filter(h=>!have.has(h.k)&&h.from<=e&&h.to>=s).sort((a,b)=>String(b.from).localeCompare(a.from)).forEach(h=>{if(!have.has(h.k)){out.push({v:h.v,upah:h.upah});have.add(h.k)}});return out}
const _payHook37n=payHook30;payHook30=function(e,p,comp){const R=(DB[KG]||[]).filter(r=>r.hist||kgAmounts(r.amounts).some(x=>x.from)),keep=R.map(r=>r.amounts);
 R.forEach(r=>{r.amounts=JSON.stringify(kgAmountsAt(r,p))});try{return _payHook37n.apply(this,arguments)}finally{R.forEach((r,i)=>{r.amounts=keep[i]})}};
kgDetail37=function(route,r){const P=pst(route),Dk=kgDefs(r.kriteria),A=kgAmounts(r.amounts),tab=P.kgtab||'amt',rev=kgRevOf(r,P),cnt=kgCount37(r),am=new Map(A.map(x=>[kgKey(x.v),x]));
 const vals=d=>refRows(d[2]).filter(x=>x.aktif!=='Inactive').map(x=>[String(x[rk(d[2])]),x[rn(d[2])]||x.nama||'']);
 const head='<div class="row jb" style="margin-bottom:14px;gap:10px;flex-wrap:wrap"><button class="btn" data-act="kgback">'+ic('left',16)+'Back to list</button><div class="row" style="gap:8px">'+B('Edit','kgedit',{i:'edit',id:r.id})+B('Delete','kgdel',{d:1,i:'trash',id:r.id})+'</div></div>'+
  '<section class="card" style="padding:16px 20px;margin-bottom:16px"><div class="row" style="gap:28px;flex-wrap:wrap;align-items:flex-end"><div><div class="mut small">Salary Item</div><b style="font-size:16px">'+esc(r.kode+' · '+(r.komponen_gaji||''))+'</b></div><div><div class="mut small">Criteria</div><b>'+esc(kgLabels(r.kriteria).join(' + '))+'</b></div>'+(Dk.some(d=>/^Location/.test(d[0]))?'<div><div class="mut small">Location by</div><b>'+esc(r.lokasi_dasar||'Work Location')+'</b></div>':'')+'<div><div class="mut small">Period</div><b>'+dfmt(r.start_date)+' – '+(r.end_date?dfmt(r.end_date):'open')+'</b></div><div><div class="mut small">Prorate</div><b>'+esc(r.prorate||'')+'</b></div><div><div class="mut small">Status</div>'+chipFor(r.aktif||'Active')+'</div>'+
  '<label class="lbl" style="margin-left:auto">Revision Date<input type="date" data-chg="kgrev" value="'+esc(rev)+'" style="width:170px" title="A changed amount applies from this date; the old amount is kept in History"></label></div></section>'+
  '<div class="seg" style="margin-bottom:12px">'+[['amt','Amount'],['hist','History ('+kgHist(r).length+')'],['emp','Employees']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-act="kgtab" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
 if(tab==='hist'){const H=kgHist(r).sort((a,b)=>a.k.localeCompare(b.k)||String(a.from).localeCompare(b.from));
  return head+'<section class="card" style="overflow:hidden"><div class="tw"><table><thead><tr>'+Dk.map(d=>'<th>'+esc(d[0])+'</th>').join('')+'<th>Start Date</th><th>End Date</th><th class="r">Amount</th><th>Changed by</th></tr></thead><tbody>'+
   A.map(x=>'<tr>'+Dk.map((d,j)=>'<td>'+esc((x.v||[])[j]||'')+' <span class="mut small">'+esc(kgValName37(d,(x.v||[])[j]))+'</span></td>').join('')+'<td>'+dfmt(x.from||r.start_date)+'</td><td><span class="chip c-ok"><i></i>current</span></td><td class="r num">'+rp(x.upah)+'</td><td class="mut small">'+esc(r.updated_by||r.created_by||'')+'</td></tr>').join('')+
   H.map(h=>'<tr class="mut">'+Dk.map((d,j)=>'<td>'+esc((h.v||[])[j]||'')+'</td>').join('')+'<td>'+dfmt(h.from)+'</td><td>'+dfmt(h.to)+'</td><td class="r num">'+rp(h.upah)+'</td><td class="small">'+esc((h.by||'')+' · '+(h.at||''))+'</td></tr>').join('')+'</tbody></table></div></section>'}
 if(tab==='emp'){const L_=activeEmps().map(e=>{const k=Dk.map(d=>String(kgVal37(e,d[1],r))).join(';'),x=am.get(k);return x?{e,k,x}:null}).filter(Boolean).sort((a,b)=>a.k.localeCompare(b.k)||String(a.e.nama).localeCompare(b.e.nama));
  return head+'<section class="card" style="overflow:hidden"><div class="tbar"><b>Employees who get '+esc(r.kode)+'</b><span class="mut small">'+L_.length+' active employee(s), amounts valid today</span></div><div class="tw"><table><thead><tr>'+Dk.map(d=>'<th>'+esc(d[0])+'</th>').join('')+'<th>Employee ID</th><th>Name</th><th>Job Level</th><th>Location</th><th>Company</th><th class="r">Amount</th></tr></thead><tbody>'+
   (L_.map(z=>'<tr>'+Dk.map((d,j)=>'<td>'+esc(z.k.split(';')[j])+'</td>').join('')+'<td class="mut">'+esc(z.e.nik)+'</td><td>'+esc(z.e.nama)+'</td><td>'+esc(z.e.kode_tingkat_jabatan||'')+'</td><td>'+esc(z.e.lokasi_fisik||'')+'</td><td>'+esc(z.e.kode_perusahaan||'')+'</td><td class="r num">'+rp(z.x.upah)+'</td></tr>').join('')||'<tr><td colspan="'+(Dk.length+6)+'" class="empty">No active employee matches an amount.</td></tr>')+'</tbody></table></div></section>'}
 /* Amount: only the records entered by the user (no default rows); one input row adds a record */
 const q=(P.kgq||'').toLowerCase(),nw=P.kgnew||(P.kgnew={});
 const R=A.map((x,i)=>Object.assign({i},x)).filter(x=>!q||(x.v||[]).some((v,j)=>(v+' '+kgValName37(Dk[j],v)).toLowerCase().includes(q))).sort((a,b)=>kgKey(a.v).localeCompare(kgKey(b.v),'en',{numeric:true}));
 const sel=(d,i)=>'<select data-chg="kgnv" data-id="'+i+'" aria-label="'+esc(d[0])+'"><option value="">Select '+esc(d[0])+'</option>'+vals(d).map(v=>'<option value="'+esc(v[0])+'"'+(nw[i]===v[0]?' selected':'')+'>'+esc(v[0]+' - '+v[1])+'</option>').join('')+'</select>';
 const addRow='<tr class="kg-new"><td>'+ic('plus',14)+'</td>'+Dk.map((d,i)=>'<td>'+sel(d,i)+'</td>').join('')+'<td class="r"><input data-money type="number" id="kgnewamt" min="0" step="1" value="'+esc(nw.amt||'')+'" placeholder="Amount" style="width:160px;text-align:right" aria-label="Amount"></td><td colspan="2">'+B('Add','kgadd1',{sm:1,p:1,i:'plus',id:r.id})+'</td></tr>';
 let body='',grp=null;R.forEach(x=>{const k=kgKey(x.v),g=(x.v||[])[0];
  if(Dk.length>1&&g!==grp){grp=g;const G=R.filter(z=>(z.v||[])[0]===g);body+='<tr class="kg-g"><td></td><td colspan="'+Dk.length+'"><b>'+esc(Dk[0][0])+': '+esc(g)+'</b> <span class="mut">'+esc(kgValName37(Dk[0],g))+'</span> <span class="chip">'+G.length+'</span></td><td class="r num"><b>'+rp(G.reduce((a,z)=>a+(+z.upah||0),0))+'</b></td><td class="r num"><b>'+G.reduce((a,z)=>a+(cnt[kgKey(z.v)]||0),0)+'</b></td><td></td></tr>'}
  body+='<tr><td></td>'+Dk.map((d,j)=>'<td><b style="font-weight:600">'+esc((x.v||[])[j]||'')+'</b> <span class="mut small">'+esc(kgValName37(d,(x.v||[])[j]))+'</span></td>').join('')+
   (P.kged===r.id+'|'+k?'<td class="r"><input data-money type="number" min="0" step="1" id="kgedamt" value="'+esc(x.upah)+'" style="width:160px;text-align:right" aria-label="New amount '+esc(k)+'"><div class="mut small">from '+dfmt(kgRevOf(r,P))+' (Revision Date)</div></td><td class="r num">'+(cnt[k]||0)+'</td><td style="white-space:nowrap">'+B('Save','kgedok',{sm:1,p:1,i:'check',id:r.id+'|'+k})+B('Cancel','kgedx',{sm:1})+'</td></tr>'
   :'<td class="r num"><b>'+rp(x.upah)+'</b>'+(x.from?'<div class="mut small">from '+dfmt(x.from)+'</div>':'')+'</td><td class="r num">'+(cnt[k]||0)+'</td><td style="white-space:nowrap"><button class="icb" data-act="kged" data-id="'+r.id+'|'+esc(k)+'" aria-label="Edit amount" title="Edit amount">'+ic('edit',16)+'</button><button class="icb del" data-act="kgrowdel" data-id="'+r.id+'|'+x.i+'" aria-label="Delete record" title="Delete record (to change the '+esc(Dk.map(d=>d[0].toLowerCase()).join(' / '))+', delete and add again)">'+ic('trash',16)+'</button></td></tr>')});
 return head+'<section class="card" style="overflow:hidden"><div class="tbar"><label class="sin">'+ic('srch',16)+'<input class="kg-q" value="'+esc(P.kgq||'')+'" placeholder="Search '+esc(Dk.map(d=>d[0].toLowerCase()).join(' / '))+'…" aria-label="Search"></label><span class="mut small">'+A.length+' record(s) · add a record in the first row; a changed amount is saved at once from the Revision Date</span></div>'+
  '<div class="tw"><table class="nogrid kg-t"><thead><tr><th style="width:1%"></th>'+Dk.map(d=>'<th>'+esc(d[0])+'</th>').join('')+'<th class="r" style="width:190px">Amount (Rp)</th><th class="r">Employees</th><th style="width:1%"></th></tr></thead><tbody>'+addRow+(body||'<tr><td colspan="'+(Dk.length+4)+'" class="empty">No record yet: choose the values in the first row, write the amount and click Add.</td></tr>')+'</tbody></table></div></section>'+
  '<details class="card" style="padding:12px 18px;margin-top:16px"'+(Object.keys(P.kgsel||{}).length?' open':'')+'><summary style="cursor:pointer;font-weight:600">Add many records at once</summary>'+kgBulk37(route,r)+'</details>'};
CHG.kgnv=el=>{const n=pst(KG).kgnew||(pst(KG).kgnew={});n[el.dataset.id]=el.value;const a=$('#kgnewamt');if(a)n.amt=a.value};
ACT.kgadd1=id=>{const r=kgRow(id),P=pst(KG),n=P.kgnew||{},Dk=kgDefs(r.kriteria),v=Dk.map((d,i)=>n[i]||''),amt=($('#kgnewamt')||{}).value;
 if(v.some(x=>!x)){toast('Choose a value for every criterion.','err');return}if(amt===''||!Number.isInteger(+amt)||+amt<0){toast('Write the amount (a whole number, 0 or more).','err');return}
 const ex=kgAmounts(r.amounts).find(x=>kgKey(x.v)===kgKey(v)),rev=kgRevOf(r,P);kgSetAmt(r,v,+amt,rev);P.kgnew={};audit({action:'Update',route:KG,record:r.kode+' '+kgKey(v),detail:(ex?'Updated ':'Added ')+amt+' from '+rev});save();render();toast(ex?'Record updated.':'Record added.')};
/* the tick tool of the previous version, kept to fill many combinations with one amount */
function kgBulk37(route,r){const P=pst(route),Dk=kgDefs(r.kriteria),sel=P.kgsel||(P.kgsel={});
 const pick=(d,i)=>{const s=new Set(sel[i]||[]),R=refRows(d[2]).filter(x=>x.aktif!=='Inactive'),q=((P.kgf||{})[i]||'').toLowerCase(),L_=R.filter(x=>!q||(String(x[rk(d[2])])+' '+(x[rn(d[2])]||'')).toLowerCase().includes(q));
  return '<div class="kg-pick"><div class="row jb" style="margin-bottom:6px"><b>'+esc(d[0])+'</b><span class="mut small">'+s.size+' selected</span></div><input class="kg-f" data-kgf="'+i+'" value="'+esc((P.kgf||{})[i]||'')+'" placeholder="Search '+esc(d[0].toLowerCase())+'…" aria-label="Search '+esc(d[0])+'">'+
   '<div class="kg-l"><label class="kg-o"><input type="checkbox" data-chg="kgall" data-id="'+i+'"'+(L_.length&&L_.every(x=>s.has(String(x[rk(d[2])])))?' checked':'')+'> <b>All shown</b></label>'+L_.map(x=>{const v=String(x[rk(d[2])]);return '<label class="kg-o"><input type="checkbox" data-chg="kgpick" data-id="'+i+'" value="'+esc(v)+'"'+(s.has(v)?' checked':'')+'> '+esc(v+' - '+(x[rn(d[2])]||''))+'</label>'}).join('')+'</div></div>'};
 const n=Dk.reduce((a,d,i)=>a*((sel[i]||[]).length),1);
 return '<p class="mut small" style="margin:8px 0">Tick values per criterion, write one amount and click Add: it is set for every combination (from the Revision Date).</p><div class="kg-grid" style="grid-template-columns:repeat('+Dk.length+',minmax(0,1fr))">'+Dk.map(pick).join('')+'</div>'+
  '<div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap"><label class="lbl" for="kgamt" style="flex-direction:row;align-items:center;gap:8px">Amount (Rp)<input data-money type="number" id="kgamt" min="0" step="1" style="width:180px;text-align:right" value="'+esc(P.kgamt||'')+'"></label>'+B('Add '+(n?n+' combination(s)':''),'kgaddrows',{p:1,i:'plus',id:r.id,dis:!n})+B('Clear ticks','kgclr',{sm:1})+'</div>'}
ACT.kgaddrows=id=>{const r=kgRow(id),P=pst(KG),amt=($('#kgamt')||{}).value;if(!r)return;if(amt===''||!Number.isInteger(+amt)||+amt<0){toast('Write the amount (a whole number, 0 or more).','err');return}
 const Dk=kgDefs(r.kriteria),rev=kgRevOf(r,P);let combos=[[]];Dk.forEach((d,i)=>{combos=combos.flatMap(c=>(P.kgsel[i]||[]).map(v=>c.concat(v)))});const have=new Set(kgAmounts(r.amounts).map(x=>kgKey(x.v))),add=combos.filter(c=>!have.has(kgKey(c)));add.forEach(c=>kgSetAmt(r,c,+amt,rev));
 P.kgsel={};P.kgamt='';audit({action:'Update',route:KG,record:r.kode+' amounts',detail:add.length+' record(s) added = '+amt+' from '+rev});save();render();toast(add.length+' record(s) added'+(combos.length-add.length?'; '+(combos.length-add.length)+' already exist (change them with Edit)':'')+'.')};
CHG.kgcell=el=>{const r=kgRow(el.dataset.id),P=pst(KG);if(!r)return;const v=el.value.trim();if(v!==''&&(!Number.isInteger(+v)||+v<0)){toast('The amount must be a whole number (0 or more).','err');return}
 const rev=kgRevOf(r,P);if(rev<r.start_date){toast('The Revision Date is before the start date of this setting.','err');return}kgSetAmt(r,el.dataset.k.split(';'),v,rev);save()};
CHG.kgrev=el=>{pst(KG).kgrev=el.value||PERIOD+'-01'};CHG.kgonly=el=>{pst(KG).kgonly=el.checked};
ACT.kgtab=id=>{pst(KG).kgtab=id;render()};
ACT.kgtog=(id,b)=>{const P=pst(KG),o=P.kgopen||(P.kgopen={});o[id]=b.getAttribute('aria-expanded')!=='true';render()};
ACT.kgexp=id=>{const P=pst(KG),r=kgRow(P.kgid);if(!r)return;const d=kgDefs(r.kriteria)[0];P.kgopen={};refRows(d[2]).forEach(x=>{P.kgopen[String(x[rk(d[2])])]=id==='1'});render()};
ACT.kgrowdel=id=>{const [rid,i]=id.split('|'),r=kgRow(rid);if(!r)return;const x=kgAmounts(r.amounts)[+i];if(x)kgSetAmt(r,x.v,'',kgRevOf(r));save();render();toast('Amount removed.')};
/* Acting golongan D: 2.500.000 (as paid in October 2026) */
function acting37Fix(){const h=(DB[KG]||[]).find(r=>r.kode==='I03'&&r.created_by==='System');if(!h||h.updated_by)return;const A=kgAmounts(h.amounts);let ch=false;A.forEach(x=>{if((x.v||[])[1]==='D'&&+x.upah===2000000){x.upah=2500000;ch=true}});if(ch)h.amounts=JSON.stringify(A)}

/* ---------- seeds ---------- */
const _load37n=load;load=function(){const r=_load37n.apply(this,arguments);try{if(r){golSeed();if(DB.__s37n!==1){acting37Seed();DB.__s37n=1}acting37Fix();save()}}catch(e){console.error(e)}return r};
if(typeof uatPkgApply==='function'){const _ua37n=uatPkgApply;uatPkgApply=function(){const r=_ua37n.apply(this,arguments);try{golSeed();acting37Seed();DB.__s37n=1;save()}catch(e){console.error(e)}return r}}

/* ---------- records are read only: Edit per row changes the amount; the criteria values are changed by Delete + Add ---------- */
ACT.kged=id=>{pst(KG).kged=id;render();setTimeout(()=>{const i=document.getElementById('kgedamt');if(i){i.focus();i.select()}},0)};
ACT.kgedx=()=>{pst(KG).kged=null;render()};
ACT.kgedok=id=>{const P=pst(KG),p=id.indexOf('|'),r=kgRow(id.slice(0,p)),k=id.slice(p+1),v=(($('#kgedamt')||{}).value||'').trim();if(!r)return;
 if(v===''||!Number.isInteger(+v)||+v<0){toast('The amount must be a whole number (0 or more).','err');return}
 const x=kgAmounts(r.amounts).find(z=>kgKey(z.v)===k),rev=kgRevOf(r,P);P.kged=null;if(!x||+x.upah===+v){render();return}
 kgSetAmt(r,k.split(';'),+v,rev);audit({action:'Update',route:KG,record:r.kode+' '+k,detail:rp(x.upah)+' → '+rp(+v)+' from '+rev});save();render();toast('Amount saved from '+dfmt(rev)+'.')};
ACT.kgrowdel=id=>{const [rid,i]=id.split('|'),r=kgRow(rid);if(!r)return;const x=kgAmounts(r.amounts)[+i];if(!x)return;
 S.modal={k:'confirm',t:'Delete this record?',b:esc(kgDefs(r.kriteria).map((d,j)=>d[0]+' '+((x.v||[])[j]||'')).join(' · '))+' · '+rp(x.upah)+'. It ends on the day before the Revision Date ('+dfmt(kgRevOf(r))+') and stays in History. To use another value, add a new record.',ok:'Delete',act:'kgrowdelok',id,d:1,i:'trash'};render()};
ACT.kgrowdelok=id=>{const [rid,i]=id.split('|'),r=kgRow(rid);S.modal=null;if(!r)return render();const x=kgAmounts(r.amounts)[+i];if(x){kgSetAmt(r,x.v,'',kgRevOf(r));audit({action:'Delete',route:KG,record:r.kode+' '+kgKey(x.v),detail:'Ended '+kgRevOf(r)})}save();render();toast('Record deleted.')};
/* the add row only adds new records: an existing combination is changed with Edit */
const _kgadd137=ACT.kgadd1;ACT.kgadd1=id=>{const r=kgRow(id),n=pst(KG).kgnew||{};if(r){const v=kgDefs(r.kriteria).map((d,i)=>n[i]||'');if(v.every(Boolean)&&kgAmounts(r.amounts).some(x=>kgKey(x.v)===kgKey(v))){toast('This record already exists — use Edit on its row to change the amount.','err');return}}return _kgadd137(id)};

/* ---------- Salary History (PDC): Tunjangan Prestasi / Insentif Kinerja current in the salary package ----------
 * TP is method Editable and the paid amount moves with the monthly rate, so the package (fixed items of the payroll)
 * left it out. The package shows the current TP / IK of the employee (Recurring Income, = "I31 Current"). */
function tpCur37(e,p){const o=prPol(),out=[];[o.tp,o.ik].forEach(code=>{if(!code)return;const v=schedAmt(e.nik,code,p);if(v)out.push([code,nmOf('/komponen_gaji',code)||code,v])});return out}
const tpPer37=e=>{const last=(DB.payruns||[]).filter(r=>r.rows&&r.rows.some(z=>z.nik===e.nik)).map(r=>r.period).sort().pop();return e.tanggal_resign&&e.tanggal_resign<perStart(PERIOD)&&last?last:PERIOD};
const _curPack37n=curPack37;curPack37=function(e){const P_=_curPack37n.apply(this,arguments),have=new Set(P_.map(c=>c[0]));tpCur37(e,tpPer37(e)).forEach(c=>{if(!have.has(c[0]))P_.push(c)});return P_};
const _packAt37n=packAt37;packAt37=function(e,r,isCur){const o=_packAt37n.apply(this,arguments);if(isCur||!o||!o.pack)return o;const p=String(r.efektif||'').slice(0,7)||PERIOD,have=new Set(o.pack.map(c=>c[0]));tpCur37(e,p).forEach(c=>{if(!have.has(c[0]))o.pack.push(c)});return o};

/* PDC › PPh 21: without the "Where it is maintained" card */
const _pdcTax37n=pdcTax37;pdcTax37=function(e){let h=_pdcTax37n.apply(this,arguments);const i=h.indexOf('Where it is maintained');if(i<0)return h;const s=h.lastIndexOf('<div class="card pc">',i);if(s<0)return h;
 return h.slice(0,s).replace('class="grid g2 pcards37"','class="grid pcards37" style="max-width:760px"')+'</div>'};

/* ---------- PDC › Job History: job level code with the name ----------
 * Older records keep the job level name only: the latest record takes the employee's code, the others the code
 * whose name is unique (several codes can share one name, e.g. F1–F3). */
function jhLvl37(e,R,r){if(r.lvl_code)return r.lvl_code;const last=R.slice().sort((a,b)=>String(b.efektif).localeCompare(String(a.efektif)))[0];if(r===last&&e.kode_tingkat_jabatan)return e.kode_tingkat_jabatan;
 const M=refRows('/tingkat_jabatan').filter(t=>t.nama===r.lvl);return M.length===1?M[0].kode:''}
const _pdcJobh37n=pdcJobh37;pdcJobh37=function(route,e){const R=secRows(secById('jobh'),e.nik),keep=R.map(r=>r.lvl);
 R.forEach(r=>{const c=jhLvl37(e,R,r);if(c&&r.lvl&&!String(r.lvl).startsWith(c+' '))r.lvl=c+' - '+r.lvl;else if(c&&!r.lvl)r.lvl=c});
 try{return _pdcJobh37n.apply(this,arguments).replace(/<span class="jh-m">/g,'<span class="jh-m">')}finally{R.forEach((r,i)=>{r.lvl=keep[i]})}};

/* ---------- PDC: employee photo (upload in the profile header; resized to 256 px) ---------- */
const PHOTO='/employee_photo';
const photoOf=nik=>{const p=(DB[PHOTO]||[]).find(x=>x.nik===nik);return p&&p.data||''};
const _pdcProfile37p=pdcProfile;pdcProfile=function(route,nik){let h=_pdcProfile37p.apply(this,arguments);const e=empBy(nik);if(!e)return h;const ph_=photoOf(nik);
 if(e.kode_tingkat_jabatan&&e.tingkat_jabatan)h=h.replace('Level: '+esc(e.tingkat_jabatan),'Level: '+esc(e.kode_tingkat_jabatan+' - '+e.tingkat_jabatan));
 return h.replace(/<div class="av xl" aria-hidden="true">([^<]*)<\/div>/,(m,ini)=>'<div class="pav37">'+(ph_?'<img src="'+ph_+'" alt="Photo of '+esc(e.nama)+'" class="av xl pimg37">':'<div class="av xl" aria-hidden="true">'+ini+'</div>')+
  '<label class="pav-b" title="'+(ph_?'Change photo':'Upload photo')+'">'+ic(ph_?'edit':'plus',14)+'<span class="sr-only">'+(ph_?'Change photo':'Upload photo')+'</span><input type="file" accept="image/*" data-photo="'+esc(nik)+'" hidden></label>'+
  (ph_?'<button type="button" class="pav-x" data-act="photodel" data-id="'+esc(nik)+'" title="Remove photo" aria-label="Remove photo">×</button>':'')+'</div>')};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.photo)return;const f=t.files&&t.files[0],nik=t.dataset.photo;if(!f)return;
 if(!/^image\//.test(f.type)){toast('Choose an image file (JPG, PNG).','err');return}if(f.size>10*1024*1024){toast('The image is larger than 10 MB.','err');return}
 const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const S_=256,c=document.createElement('canvas');c.width=S_;c.height=S_;const g=c.getContext('2d'),s=Math.min(im.width,im.height);
  g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,S_,S_);const data=c.toDataURL('image/jpeg',0.82),R=DB[PHOTO]||(DB[PHOTO]=[]),x=R.find(z=>z.nik===nik);
  if(x){x.data=data;x.updated_at=nowS();x.updated_by=meName()}else R.push({id:R.reduce((a,z)=>Math.max(a,+z.id||0),0)+1,nik,data,created_at:nowS(),created_by:meName()});
  audit({action:'Update',route:'/personal_data_center',record:nik+' '+(empBy(nik)||{}).nama,detail:'Photo uploaded'});save();render();toast('Photo saved.')};im.onerror=()=>toast('This image cannot be read.','err');im.src=rd.result};rd.readAsDataURL(f)});
ACT.photodel=nik=>{DB[PHOTO]=(DB[PHOTO]||[]).filter(x=>x.nik!==nik);audit({action:'Delete',route:'/personal_data_center',record:nik,detail:'Photo removed'});save();render();toast('Photo removed.')};
/* the photo also in the employee list of the PDC */
const _vpdc37p=V.pdc;V.pdc=route=>{let h=_vpdc37p(route);return h.replace(/<button class="lnk" data-act="pdcopen" data-r="([^"]*)" data-id="([^"]*)" style="font-weight:600;text-align:left">/g,(m,r,nik)=>{const p=photoOf(nik);return (p?'<img src="'+p+'" alt="" class="av sm pimg37" style="width:26px;height:26px;margin-right:8px;vertical-align:middle">':'')+m})};

/* ---------- New Hire salary: the basic salary goes to the employee's basic salary, not to Recurring Income ----------
 * (the basic salary was saved from the job title default and the typed amount became a recurring I01 too, paid twice);
 * items by criteria are never recurring income; the other items (e.g. I31 Tunjangan Prestasi = TP current) are. */
(function(){const c=CFG['/new_employee'];if(!c||c.__basic37n)return;c.__basic37n=1;const op=c.onPost;c.onPost=r=>{const out=op?op(r):undefined;
 const e=(r.nik_manual&&empBy(r.nik_manual))||EMP().find(x=>x.nama===r.nama&&x.tanggal_bergabung===r.tanggal_bergabung);if(!e)return out;let A={};try{A=JSON.parse(r.allow||'{}')}catch(x){}
 const t=refFind('/template_gaji',r.salary_tpl),items=t?tplItems(t):[],basic=items.find(k=>BASIC.includes(k))||BASIC.find(k=>k in A);
 const crit=k=>/criteria/i.test((refFind('/komponen_gaji',k)||{}).metode||'');
 DB['/salary_by_schedule']=(DB['/salary_by_schedule']||[]).filter(s=>!(s.nik===e.nik&&s.tanggal_awal===e.tanggal_bergabung&&(s.kode_komponen_gaji===basic||crit(s.kode_komponen_gaji))));
 if(basic&&+A[basic]){e.upah=+A[basic];const X=pmX(e.nik);(X.salary||[]).forEach(s=>{if(s.st==='Current'&&s.efektif===e.tanggal_bergabung)s.gaji=e.upah})}
 return out}})();

/* ---------- Recurring Income: no Number field ---------- */
(function(){const c=CFG['/salary_by_schedule'];if(!c)return;c.F=(c.F||[]).filter(f=>f.k!=='nomor');c.C=(c.C||[]).filter(x=>x.k!=='nomor');c._D=null;
 if(typeof TRX!=='undefined'&&TRX['/salary_by_schedule'])TRX['/salary_by_schedule'].no=r=>'RI/'+String(r.tanggal_awal||'').slice(0,4)+'/'+pad(r.id)})();

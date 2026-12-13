/* ===== UAT 1 findings (Hasil UAT1.docx, 27 Nov 2026) =====
 * 1. Payroll period follows the data: the open period is the month after the last paid run (Monthly Salary, reports and
 *    every period filter default to it), no longer a fixed November.
 * 2. Rows per page 10 / 25 / 50 / 100 / 250 on every list (default 25; pager in 04-engine).
 * 3. A menu opened from the sidebar, search, favourites or recent starts fresh (filters and pages reset); a menu item
 *    opens in a new tab with Ctrl/⌘-click, middle click or right click › Open in new tab (the screen is kept in the URL).
 * 4. Zoom: no percentage shown; dialogs without a form have no zoom buttons.
 * 5. Personal Data Center: Other Attributes, Other Status and the Background sections can be added and edited; Job History
 *    as a timeline with periods (detail on the right after a click); Salary History shows the salary template, the
 *    current package and per payroll month every component paid (Basic Salary paid vs Basic Salary Current) and the gross;
 *    PPh 21 from the tax profile; BPJS TK and Kesehatan under Benefits & Leave › Membership; Termination for a leaver.
 * 6. Termination Reason: External Reason Name, Internal Category and Description (Raw Data report, PDC).
 * 7. Company Location is the list of locations allowed per company: New Employee and PCN refuse a location that is not
 *    mapped to the company; a location can belong to several companies.
 * 8. Severance (UU No. 27 Tahun 2026 Pelindungan Ketenagakerjaan): UPMK factor and separation pay per reason.
 * 9. Period From / To filters: calendar button and the open payroll period as default.
 * 10. UAT package: only the migration data stays (demo setup lists cleared), Company Location from the employees'
 *    company + location, termination records for leavers, no input of the month to process. */

/* ---------- 1. open payroll period ---------- */
const nextMon37j=p=>{const [y,m]=String(p).split('-').map(Number);return m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')};
function openPer(){const R=(DB.payruns||[]).filter(r=>r&&r.period).slice().sort((a,b)=>a.period.localeCompare(b.period));
 if(!R.length)return DB.__openPer||PERIOD;const l=R[R.length-1];return /paid|closed/i.test(l.status||'')?nextMon37j(l.period):l.period}
function syncPeriod(){try{if(DB&&(DB.__openPer||(DB.payruns||[]).length))PERIOD=openPer()}catch(e){}}
const _load37j=load;load=function(){const r=_load37j.apply(this,arguments);syncPeriod();return r};
const _seedAll37j=seedAll;seedAll=function(){const r=_seedAll37j.apply(this,arguments);syncPeriod();return r};

/* ---------- 2. rows per page ---------- */
CHG.pgsz=el=>{const P=pst(el.dataset.r);P.ps=+el.value||25;P.pg=1};

/* ---------- 3. menus start fresh; open in a new tab ---------- */
const navFresh=r=>{if(!r||r===S.v)return;Object.keys(S.P).forEach(k=>{if(k===r||k.startsWith(r+'#'))delete S.P[k]})};
['nav','cmdgo','railgo','favgo','navtab'].forEach(k=>{const f=ACT[k];if(!f)return;ACT[k]=function(id,b){if(typeof id==='string'&&id[0]==='/')navFresh(id);return f.apply(this,arguments)}});
const NAVACT=new Set(['nav','cmdgo','railgo','favgo','navtab','goto']);
const navRouteOf=el=>{const b=el&&el.closest&&el.closest('[data-act]');if(!b||!NAVACT.has(b.dataset.act))return null;const r=b.dataset.id;return r&&r[0]==='/'&&(CFG[r]||IDX[r])?r:null};
const tabUrl=r=>location.pathname+location.search+'#'+r;
const NEXT_BR=(()=>{try{return typeof window!=='undefined'&&!!window.HRIS_NEXT}catch(e){return false}})();
if(!NEXT_BR){
 /* boot on the screen named in the URL (a menu opened in a new tab) */
 try{const h=decodeURIComponent(location.hash||'').replace(/^#/,'');if(h&&h[0]==='/'&&(CFG[h]||IDX[h]))S.v=h}catch(e){}
 window.addEventListener('hashchange',()=>{const r=decodeURIComponent(location.hash||'').replace(/^#/,'');if(r&&r[0]==='/'&&r!==S.v&&(CFG[r]||IDX[r])){navFresh(r);go(r)}});
}
document.addEventListener('click',e=>{if(!(e.ctrlKey||e.metaKey||e.shiftKey))return;const r=navRouteOf(e.target);if(!r)return;e.preventDefault();e.stopPropagation();window.open(tabUrl(r),e.shiftKey?'_blank':'_blank',e.shiftKey?'noopener,width=1400,height=900':'noopener')},true);
document.addEventListener('auxclick',e=>{if(e.button!==1)return;const r=navRouteOf(e.target);if(!r)return;e.preventDefault();window.open(tabUrl(r),'_blank','noopener')},true);
document.addEventListener('mousedown',e=>{if(e.button===1&&navRouteOf(e.target))e.preventDefault()},true);
let ctxEl=null;const ctxClose=()=>{if(ctxEl){ctxEl.remove();ctxEl=null}};
document.addEventListener('contextmenu',e=>{const r=navRouteOf(e.target);ctxClose();if(!r)return;e.preventDefault();
 ctxEl=document.createElement('div');ctxEl.className='ctxm';ctxEl.setAttribute('role','menu');
 ctxEl.innerHTML='<button role="menuitem" data-cx="here">Open</button><button role="menuitem" data-cx="tab">Open in new tab</button><button role="menuitem" data-cx="win">Open in new window</button>';
 ctxEl.style.left=Math.min(e.clientX,window.innerWidth-200)+'px';ctxEl.style.top=Math.min(e.clientY,window.innerHeight-130)+'px';document.body.appendChild(ctxEl);
 ctxEl.addEventListener('click',x=>{const k=x.target&&x.target.dataset&&x.target.dataset.cx;if(!k)return;ctxClose();if(k==='here'){navFresh(r);go(r)}else window.open(tabUrl(r),'_blank',k==='win'?'noopener,width=1400,height=900':'noopener')});
 const f=ctxEl.querySelector('button');f&&f.focus()},true);
document.addEventListener('click',e=>{if(ctxEl&&!ctxEl.contains(e.target))ctxClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')ctxClose()});
window.addEventListener('scroll',ctxClose,true);

/* ---------- 4 + 9 + 1: after every render ---------- */
const _render37j=render;render=function(){syncPeriod();const x=_render37j.apply(this,arguments);
 try{if(!NEXT_BR&&S.auth&&S.v){const h=decodeURIComponent(location.hash||'').replace(/^#/,'');if(h!==S.v)history.replaceState(null,'','#'+S.v)}}catch(e){}
 try{const ov=document.getElementById('ov');if(ov&&ov.querySelectorAll)ov.querySelectorAll('.md').forEach(md=>{if(!md.querySelector('input:not([type=hidden]),select,textarea,table'))md.querySelectorAll('.zm').forEach(z=>z.remove())})}catch(e){}
 try{dateRangePickers()}catch(e){}
 return x};
/* calendar button next to every dd-mm-yyyy filter (the form date fields have their own) */
function dateRangePickers(){if(!document.querySelectorAll)return;document.querySelectorAll('input[placeholder="dd-mm-yyyy"]:not(.dt-t)').forEach(inp=>{if(inp.dataset.pk)return;inp.dataset.pk='1';/* a field that has its own calendar button gets no second one (Temuan 1, 03-12-2026) */const nx=inp.nextElementSibling;if(nx&&(nx.tagName==='BUTTON'||nx.type==='date'||/cal/.test(nx.className||'')))return;
 const w=document.createElement('span');w.className='dpk';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
 const nat=document.createElement('input');nat.type='date';nat.className='dpk-n';nat.tabIndex=-1;nat.setAttribute('aria-hidden','true');
 const btn=document.createElement('button');btn.type='button';btn.className='dpk-b';btn.setAttribute('aria-label','Open calendar');btn.innerHTML=ic('cal',15);
 w.appendChild(btn);w.appendChild(nat);
 btn.addEventListener('click',()=>{const m=String(inp.value||'').match(/^(\d{2})-(\d{2})-(\d{4})$/);nat.value=m?m[3]+'-'+m[2]+'-'+m[1]:'';try{nat.showPicker()}catch(e){nat.focus();nat.click()}});
 nat.addEventListener('change',()=>{if(!nat.value)return;inp.value=nat.value.split('-').reverse().join('-');inp.dispatchEvent(new Event('change',{bubbles:true}))})})}
/* default period of the From / To filters = the open payroll period */
/* default From / To = the month of the system date (UAT4-22) */
const perRange=()=>{const p=TODAY.slice(0,7),last=new Date(+p.slice(0,4),+p.slice(5,7),0).getDate();return [p+'-01',p+'-'+String(last).padStart(2,'0')]};
const _vtrx37j=V.trx;if(_vtrx37j)V.trx=route=>{const P=pst(route);if(P.d1===undefined&&P.d2===undefined){const [a,b]=perRange();P.d1=a;P.d2=b}return _vtrx37j(route)};
['bptk','rmemod'].forEach(k=>{const f=CHG[k];if(!f)return});
(function(){const wrapAB=(view)=>{const f=V[view];if(!f)return;V[view]=route=>{const P=pst(route);if(P.a===undefined&&P.b===undefined&&P.__ab!==1){const [a,b]=perRange();P.a=a;P.b=b;P.__ab=1}return f(route)}};
 Object.keys(V).forEach(k=>{const src=String(V[k]);if(/data-chg="(bptk|rmemod)" data-k="a"/.test(src))wrapAB(k)})})();

/* ---------- 5. Personal Data Center ---------- */
const PDC_EDIT=['oattr','ostat','education','training','language','skill','exorg','jobexp'];
(function(){const t=secById('tax');if(t)t.l='PPh 21';
 if(!secById('member'))SEC.splice(SEC.indexOf(t)+1,0,{g:'benefits',id:'member',l:'Membership'});
 if(!secById('term'))SEC.push({g:'employment',id:'term',l:'Termination'})})();
const kv37=r=>'<dl class="kv">'+r.map(x=>'<dt>'+esc(x[0])+'</dt><dd>'+(x[1]===''||x[1]==null?'<span class="mut">—</span>':esc(x[1]))+'</dd>').join('')+'</dl>';
const rowOf37=(route,nik)=>curRow(route,nik);
function pdcTax37(e){const pt=rowOf37('/employee_ptkp',e.nik),tp=rowOf37('/employee_template_pph',e.nik),kp=rowOf37('/employee_kpp',e.nik);
 const tplN=tp.mapped_pph_template||tp.pph_template||tp.template||'',T=(DB['/pph_template']||[]).find(x=>x.nama===tplN||x.kode===tplN)||{},kppC=kp.mapped_kpp||'';
 const dep=(pmX(e.nik).family||[]).filter(f=>f.tanggungan==='Yes').length;
 return '<div class="grid g2 pcards37"><div class="card pc"><div class="pch">'+ic('wallet',16)+'PPh 21</div>'+kv37([['PTKP',pt.mapped_ptkp_type||''],['Tax dependents',dep],['PPh Template',tplN],['Tax Method',T.metode||''],['KPP',kppC?(kppC+(nmOf('/kpp',kppC)?' · '+nmOf('/kpp',kppC):'')):''],['NPWP',e.npwp||kp.npwp||''],['NPWP Address',e.alamat_npwp||''],['NPWP Date',dfmt(e.npwp_date||kp.npwp_date||'')],['Effective Date',dfmt(pt.effective_date||pt.start_date||tp.start_date||'')],['Foreign Labour',e.tenaga_asing||'No']])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('book',16)+'Where it is maintained</div><p class="small" style="margin:0 0 8px">PTKP, PPh Template and KPP: <b>PPh 21 › Employee PTKP / PPh Template / KPP</b>. NPWP: <b>Personal Data Change</b>.</p><p class="small mut" style="margin:0">BPJS Ketenagakerjaan and BPJS Kesehatan are under <b>Membership</b>.</p></div></div>'}
function pdcMember37(e){const tk=rowOf37('/employee_bpjs_tk',e.nik),ks=rowOf37('/employee_bpjs_kesehatan',e.nik);
 const T=(DB['/bpjs_tk']||[]).find(x=>x.kode===tk.mapped_bpjs_tk)||{},K=(DB['/bpjs_kesehatan']||[]).find(x=>x.kode===ks.mapped_bpjs_kesehatan_template)||{},pc=v=>v===''||v==null?'':(+v).toLocaleString('id-ID',{maximumFractionDigits:2})+'%';
 const cov=(pmX(e.nik).family||[]).filter(f=>f.kes==='Yes'||f.bpjs==='Yes'||f.bpjs_kes==='Yes').length;
 const st=m=>m==='Inactive'?'Not a member':'Member';
 return '<div class="grid g2 pcards37"><div class="card pc"><div class="pch">'+ic('shield',16)+'BPJS Ketenagakerjaan</div>'+kv37([['Membership',st(tk.membership)],['KPJ / Member No.',tk.member_no||''],['Membership Date',dfmt(tk.membership_date||'')],['End of Membership',dfmt(tk.end_of_membership||'')],['BPJS TK Template',tk.mapped_bpjs_tk||''],['NPP',(n=>n?(n+((DB['/npp_bpjs_tk']||[]).find(x=>x.kode===n)||{nama:''}).nama.replace(/^(.)/,' · $1')):'')(tk.mapped_npp||tk.npp||'')],
   ['JKK',pc(T.jkk)],['JKM',pc(T.jk)],['JHT Company / Employee',T.jht_p!=null?pc(T.jht_p)+' / '+pc(T.jht_tk):''],['JP Company / Employee',T.jp_p!=null?pc(T.jp_p)+' / '+pc(T.jp_tk):''],['JP wage cap',T.maks_gaji_jp?rp(T.maks_gaji_jp):'']])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('heart',16)+'BPJS Kesehatan</div>'+kv37([['Membership',st(ks.membership)],['Member No.',ks.member_no||''],['Membership Date',dfmt(ks.membership_date||'')],['End of Membership',dfmt(ks.end_of_membership||'')],['BPJS Kesehatan Template',ks.mapped_bpjs_kesehatan_template?(ks.mapped_bpjs_kesehatan_template+(K.nama?' · '+K.nama:'')):''],['BU BPJS Kesehatan',ks.bu||''],
   ['Basis',K.tipe_bpjs||''],['Company / Employee',K.perusahaan!=null?pc(K.perusahaan)+' / '+pc(K.karyawan):''],['Maximum wage',K.premi_maks?rp(+K.premi_maks>=1e9?12000000:K.premi_maks):''],['Covered family',cov+' person(s)']])+'</div></div>'+
  '<p class="mut small" style="margin-top:12px">Maintained in BPJS (Social Security) › Membership: BPJS TK Member and BPJS Kesehatan Member.</p>'}
function termOf37(e){const t=termRow(e);const code=(t&&t.kode_terminasi)||e.kode_terminasi||'',R=refFind('/__terminasi',code)||{};return {t:t||{},code,R}}
function pdcTerm37(e){if(!e.tanggal_resign&&e.status!=='Inactive')return '<div class="card empty">'+esc(e.nama)+' is active — no termination.</div>';
 const {t,code,R}=termOf37(e),ext=refFind('/__terminasi',t.alasan_eksternal)||{};
 let sev=null;try{if(R.kode)sev=sevCalc({nik:e.nik,nama_lengkap:e.nama,kode_terminasi:code,nama_terminasi:R.nama,tanggal_efektif:t.tanggal_efektif||e.tanggal_resign})}catch(x){}
 return '<div class="grid g2 pcards37"><div class="card pc"><div class="pch">'+ic('out',16)+'Termination Information</div>'+kv37([['Termination Date',dfmt(t.tanggal_efektif||e.tanggal_resign)],['Last Working Date',dfmt(t.tanggal_kerja_terakhir||e.tanggal_resign)],['Internal Reason',code?(code+' · '+(R.nama||t.nama_terminasi||'')):''],['External Reason',ext.nama||R.nama_eksternal||R.nama||''],['Internal Category',R.kategori||''],['Description',t.deskripsi||R.deskripsi||''],['Service Period',svcTxt(e.tanggal_bergabung,e.tanggal_resign||TODAY)],['Eligible for Rehire',R.rehire_ok||''],['Document No.',t.nomor||''],['Source',t.created_by==='Migration'||!t.id?'Migration (E01 Employee)':'Regular Termination ('+(t.status||'')+')']])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('wallet',16)+'Severance (UU 27/2026)</div>'+(sev?kv37([['Severance Eligible',R.sev_ok||''],['Wage basis',rp(sev.wage)],['Service (years)',(Math.round(sev.years*100)/100).toLocaleString('id-ID')],['Severance Pay (UP)',rp(sev.up)],['Long Service Pay (UPMK)',rp(sev.upmk)],['Separation Pay',rp(sev.pisah||0)],['Leave compensation (UPH)',rp(sev.uph)],['Gross',rp(sev.gross)],['Tax',rp(sev.tax)],['Net',rp(sev.net)]])+'<p class="mut small" style="margin:10px 0 0">Estimate from Severance Setup; the paid amount is in Severance Pay Process.</p>':'<p class="mut small">No termination reason, so no severance estimate.</p>')+'</div></div>'}
/* Job History: timeline with periods, detail after a click */
function pdcJobh37(route,e){const P=pst(route),R=secRows(secById('jobh'),e.nik),key=P.jhk&&P.jhk.split('|'),sel=key&&key[0]===e.nik?+key[1]:-1,cur=R[sel];
 /* the end of a row: the day before the next row (USER DECISION F, 13-12-2026; jobhRows of src/09-pm.js) */
 const per=i=>{const from=R[i].efektif,to=R[i].akhir!==undefined?R[i].akhir:(i>0?mAddDays37(R[i-1].efektif,-1):(e.tanggal_resign||''));return dfmt(from)+' – '+(to?dfmt(to):'Present')};
 const items=R.map((r,i)=>'<button class="jh-i'+(i===sel?' on':'')+'" data-act="jhsel" data-r="'+route+'" data-id="'+esc(e.nik)+'|'+i+'" aria-pressed="'+(i===sel)+'"><span class="jh-d" aria-hidden="true"></span><span class="jh-b"><span class="jh-p">'+esc(per(i))+(i===0&&!e.tanggal_resign?' <span class="chip c-ok">Current</span>':'')+'</span><b>'+esc(r.jab||'—')+'</b><span class="mut small">'+esc([r.tipe,r.pt,r.lvl,r.org,r.lok].filter(Boolean).join(' · '))+'</span>'+(r.etper?'<span class="mut small">'+esc(r.etper)+'</span>':'')+'</span></button>').join('');
 const S_=secById('jobh');
 const det=cur?'<div class="card pdet"><div class="pch">'+ic('clip',16)+'Detail</div><p class="mut small" style="margin:-4px 0 10px">'+esc(per(sel))+'</p><dl class="kv">'+S_.F.map(f=>'<dt>'+esc(f.l)+'</dt><dd>'+fmtv(f,cur[f.k])+'</dd>').join('')+'</dl></div>':'<div class="card pdet empty">Click a job history on the left to see its detail.</div>';
 return '<div class="pgrid"><div class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:10px"><b>Job History</b><span class="chip">'+R.length+'</span></div><span class="mut small">Maintained in <button class="lnk" data-act="goto" data-id="/employee_movement">Personnel Change (PCN)</button></span></div>'+
  (R.length?'<div class="jh">'+items+'</div>':'<div class="empty">No job history yet.</div>')+'</div>'+det+'</div>'}
const mAddDays37=(iso,n)=>{const d=new Date(iso+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
ACT.jhsel=(id,b)=>{const P=pst(b.dataset.r);P.jhk=P.jhk===id?'':id;render()};
/* Salary History: template, current package and every payroll month */
function salTpl37(nik){const r=rowOf37('/employee_template_gaji',nik);const c=r.salary_template||r.mapped_template_gaji||r.kode_template_gaji||'';return c?(c+(nmOf('/template_gaji',c)&&nmOf('/template_gaji',c)!==c?' · '+nmOf('/template_gaji',c):'')):''}
function curPack37(e){const out=[['I01','Basic Salary',+e.upah||0]];let x=null;
 /* a leaver: the package of the last payroll month; otherwise the calculation of the open period */
 const last=(DB.payruns||[]).filter(r=>r.rows&&r.rows.some(z=>z.nik===e.nik)).sort((a,b)=>b.period.localeCompare(a.period))[0];
 if(e.tanggal_resign&&e.tanggal_resign<perStart(PERIOD)&&last){x=last.rows.find(z=>z.nik===e.nik).calc||null;if(x&&x.cur&&+x.cur.I01)out[0][2]=+x.cur.I01}
 else try{x=calcPay(e,PERIOD)}catch(err){}
 const fixed=c=>{const k=refFind('/komponen_gaji',c)||{};return k.iod!=='Deduction'&&!/editable/i.test(k.metode||'')};
 if(x)(x.comp||[]).forEach(c=>{if(+c[1]>0&&c[2]&&fixed(c[2]))out.push([c[2],c[0],+c[1]])});
 else recurOf(e.nik,PERIOD).forEach(s=>out.push([s.kode_komponen_gaji,s.nama_komponen_gaji,+s.upah_per_periode||0]));
 const M=new Map();out.forEach(([k,n,v])=>{const m=M.get(k)||[k,n,0];m[2]+=v;M.set(k,m)});return [...M.values()]}
function pdcSalary37(route,e){const runs=(DB.payruns||[]).filter(r=>r.rows&&r.rows.some(x=>x.nik===e.nik)).sort((a,b)=>b.period.localeCompare(a.period));
 const pack=curPack37(e),gross=pack.reduce((a,c)=>a+c[2],0);
 const mon=runs.map(r=>{const x=r.rows.find(z=>z.nik===e.nik),c=x.calc||{},m={I01:+c.basic||0};(c.comp||[]).forEach(z=>{if(+z[1]>0&&z[2])m[z[2]]=(m[z[2]]||0)+ +z[1]});return {p:r.period,st:r.status,m,cur:(c.cur&&+c.cur.I01)||null,gross:+c.gross||0}});
 const codes=[...new Set(mon.flatMap(x=>Object.keys(x.m)).filter(k=>k!=='I01'))].sort();const kn=k=>(refFind('/komponen_gaji',k)||{}).nama||k;
 const money=v=>v?'<td class="r num">'+esc((+v).toLocaleString('id-ID'))+'</td>':'<td class="r mut">—</td>';
 const dec=secRows(secById('salary'),e.nik),S_=secById('salary');
 return '<div><section class="card" style="padding:18px 20px;max-width:760px"><div class="pch">'+ic('wallet',16)+'Current salary package</div>'+kv37([['Salary Template',salTpl37(e.nik)],['Period',pfmt(PERIOD)]])+
  '<div class="tw" style="margin-top:12px"><table><thead><tr><th>Code</th><th>Salary Component</th><th class="r">Amount / month</th></tr></thead><tbody>'+pack.map(c=>'<tr><td class="mut">'+esc(c[0])+'</td><td>'+esc(c[0]==='I01'?'Basic Salary Current':kn(c[0])||c[1])+'</td>'+money(c[2])+'</tr>').join('')+'<tr class="tot"><td></td><td><b>Total gross</b></td><td class="r num"><b>'+esc(gross.toLocaleString('id-ID'))+'</b></td></tr></tbody></table></div>'+
  '<p class="mut small" style="margin:10px 0 0">Basic Salary Current = the salary of the offering / salary template. Fixed allowances from Salary by Criteria and recurring income; monthly inputs (overtime, adjustments) are not part of the package.</p></section>'+
  '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><div class="row" style="gap:10px"><b>Salary per payroll month</b><span class="chip">'+mon.length+'</span></div><span class="mut small">Basic Salary = paid in the month (prorate or back pay included) · Basic Salary Current = monthly salary of the template</span></div>'+
  (mon.length?'<div class="tw"><table class="sal37"><thead><tr><th>Period</th><th>Status</th><th class="r">Basic Salary</th><th class="r">Basic Salary Current</th>'+codes.map(k=>'<th class="r" title="'+esc(kn(k))+'">'+esc(k)+'<br><span class="mut small" style="font-weight:500">'+esc(kn(k))+'</span></th>').join('')+'<th class="r">Gross</th></tr></thead><tbody>'+
   mon.map(x=>'<tr><td><b style="font-weight:600">'+esc(pfmt(x.p))+'</b></td><td>'+chipFor(x.st)+'</td>'+money(x.m.I01)+money(x.cur||+e.upah||0)+codes.map(k=>money(x.m[k])).join('')+'<td class="r num"><b>'+esc(x.gross.toLocaleString('id-ID'))+'</b></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No payroll processed for this employee yet.</div>')+'</section>'+'<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>Salary changes (decisions)</b><span class="chip">'+dec.length+'</span></div><div class="tw"><table><thead><tr>'+S_.G.map(f=>'<th'+(['money','num'].includes(f.type)?' class="r"':'')+'>'+esc(f.l)+'</th>').join('')+'</tr></thead><tbody>'+(dec.length?dec.map(r=>'<tr>'+S_.G.map(f=>'<td'+(['money','num'].includes(f.type)?' class="r num"':'')+'>'+(f.k==='st'?chipFor(r[f.k]):fmtv(f,r[f.k]))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+S_.G.length+'" class="empty">No salary decision yet.</td></tr>')+'</tbody></table></div></section></div>'}
const _pdcSection37j=pdcSection;pdcSection=function(route,e,sid,edit){
 if(sid==='tax')return pdcTax37(e);if(sid==='member')return pdcMember37(e);if(sid==='term')return pdcTerm37(e);
 if(sid==='jobh')return pdcJobh37(route,e);if(sid==='salary')return pdcSalary37(route,e);
 return _pdcSection37j(route,e,sid,edit||(route==='/personal_data_center'&&PDC_EDIT.includes(sid)))};
/* the Termination tab only for a leaver */
const _pdcProfile37j=pdcProfile;pdcProfile=function(route,nik,edit){let h=_pdcProfile37j.apply(this,arguments);const e=empBy(nik);
 if(e&&!e.tanggal_resign&&e.status!=='Inactive')h=h.replace(/<button role="tab"[^>]*data-act="pdcsec"[^>]*data-id="term">Termination<\/button>/,'');return h};

/* ---------- 6. Termination Reason: external name, internal category, description ---------- */
addF('/__terminasi','External Reason Name#nama_eksternal|Internal Category#kategori:sel=Voluntary,Involuntary,End of Contract,Retirement,Death,Other|Description#deskripsi:area|UPMK Factor (×)#faktor_upmk:num|Separation Pay (months of wage)#uang_pisah:num|Legal Basis#dasar_hukum');
(function(){const c=CFG['/__terminasi'];if(c&&!(c.C||[]).some(x=>x.k==='kategori')){const i=(c.C||[]).findIndex(x=>/created/i.test(x.l));c.C.splice(i<0?c.C.length:i,0,{l:'External Reason Name',k:'nama_eksternal'},{l:'Internal Category',k:'kategori'},{l:'UPMK Factor',k:'faktor_upmk'},{l:'Separation Pay',k:'uang_pisah'});c._D=null}})();
(function(){const t=SESTD&&SESTD.find(x=>x.id==='raw');if(!t)return;const base=t.rows;t.rows=e=>base(e).map(r=>{const {t:T,code,R}=termOf37(e);if(!code)return r;const ext=refFind('/__terminasi',T.alasan_eksternal)||{};
 r[5]=R.nama||T.nama_terminasi||'';r[6]=ext.nama||R.nama_eksternal||R.nama||'';r[7]=T.deskripsi||R.deskripsi||'';r[8]=(R.kategori||'').toUpperCase();return r})})();

/* ---------- 7. Company Location: allowed locations per company ---------- */
(function(){const c=CFG['/detail_perusahaan'];if(c){c.add='Add Location to Company';c.noadd=0;c.su='Payroll locations allowed per company: New Employee accepts only a payroll location of the company. The work location may be any location (the user, 05-12-2026). One location can belong to several companies.'}})();
const coLocs=co=>(DB['/detail_perusahaan']||[]).filter(x=>x.kode_perusahaan===co).map(x=>x.kode_lokasi);
const locOk=(co,loc)=>{if(!co||!loc)return true;const L_=coLocs(co);return !L_.length||L_.includes(loc)};
const locMsg=(co,loc)=>(nmOf('/lokasi',loc)||loc)+' is not a location of '+(nmOf('/perusahaan',co)||co)+' (Company Location)';
const _validate37j=validate;validate=function(route,vals,id){const E=_validate37j.apply(this,arguments);
 if(route==='/detail_perusahaan'&&vals.kode_perusahaan&&vals.kode_lokasi&&(DB['/detail_perusahaan']||[]).some(r=>String(r.id)!==String(id)&&r.kode_perusahaan===vals.kode_perusahaan&&r.kode_lokasi===vals.kode_lokasi))E.kode_lokasi='This location is already mapped to the company';
 /* only the payroll location follows Company Location; the work location may be any location (the user, 05-12-2026) */
 if(route==='/new_employee'){['kode_lokasi_payroll'].forEach(k=>{if(vals[k]&&!locOk(vals.kode_perusahaan,vals[k]))E[k]=locMsg(vals.kode_perusahaan,vals[k])})}
 return E};

/* ---------- 8. Severance: UU No. 27 Tahun 2026 ---------- */
/* per reason: [pesangon factor, UPMK factor, separation pay months, category, external name, legal basis] */
const SEV27={SUPER:[0,0,1,'Voluntary','Resign','Pasal 242'],DISPO:[2,2,0,'Involuntary','Long illness / permanent disability','Pasal 246'],KBR:[0,0,1,'Involuntary','Absent 5 working days (mangkir)','Pasal 243'],
 FAM:[0,0,1,'Voluntary','Resign','Pasal 242'],SICK:[0,0,1,'Voluntary','Resign','Pasal 242'],OTHER:[0,0,1,'Voluntary','Resign','Pasal 242'],ENVIR:[0,0,1,'Voluntary','Resign','Pasal 242'],STUDY:[0,0,1,'Voluntary','Resign','Pasal 242'],
 RESIG:[0,0,1,'Voluntary','Resign','Pasal 242'],KARIR:[0,0,1,'Voluntary','Resign','Pasal 242'],PENSI:[2,1,0,'Retirement','Retirement','Pasal 247'],CONE:[0,0,0,'End of Contract','End of contract (PKWT compensation)','Pasal 88'],
 INDIS:[1,1,0,'Involuntary','Violation after warning letters','Pasal 244'],DEATH:[2,1,0,'Death','Death','Pasal 249'],PHK:[1,1,0,'Involuntary','Dismissal','Pasal 232'],PHKEF:[1,1,0,'Involuntary','Dismissal (efficiency)','Pasal 237 / minimum 1×'],
 CRIMI:[0,0,1,'Involuntary','Detained / criminal case','Pasal 245(3)'],PROB:[0,0,0,'Involuntary','Did not pass probation','—'],TCOM:[0,0,0,'Other','Transfer to another company','—'],PASS:[0,0,0,'Other','Passed training','—'],FAIL:[0,0,0,'Involuntary','Did not pass training','—'],DEM:[0,0,0,'Other','Demotion','—'],
 RSG:[0,0,1,'Voluntary','Resign','Pasal 242'],HK:[0,0,0,'End of Contract','End of contract','Pasal 88'],PNS:[2,1,0,'Retirement','Retirement','Pasal 247'],MD:[2,1,0,'Death','Death','Pasal 249'],PLG:[1,1,0,'Involuntary','Serious violation','Pasal 244']};
function sev27Seed(force){(DB['/__terminasi']||[]).forEach(r=>{const d=SEV27[r.kode];if(!d)return;if(force||r.faktor_upmk==null||r.faktor_upmk===''){r.faktor=d[0];r.faktor_upmk=d[1];r.upmk=d[1]>0?'Yes':'No';r.uang_pisah=d[2];r.sev_ok=d[0]>0||d[1]>0?'Yes':'No';r.dasar_hukum='UU 27/2026 '+d[5]}
  if(!r.kategori)r.kategori=d[3];if(!r.nama_eksternal)r.nama_eksternal=d[4]});
 const t=sevT();t.law='UU No. 27 Tahun 2026 (Pelindungan Ketenagakerjaan), diundangkan 28 Okt 2026';t.up=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]];t.upmk=[[3,2],[6,3],[9,4],[12,5],[15,6],[18,7],[21,8],[24,10]]}
const _sevCalc37j=sevCalc;sevCalc=function(r){const x=_sevCalc37j.apply(this,arguments),R=refFind('/__terminasi',r.kode_terminasi)||{},t=sevT();
 if(R.faktor_upmk!=null&&R.faktor_upmk!==''){x.upmk=Math.round(x.wage*tierOf(t.upmk,x.years)*(+R.faktor_upmk||0))}
 x.pisah=Math.round(x.wage*(+R.uang_pisah||0));x.gross=x.up+x.upmk+x.uph+x.pisah;x.tax=sevTaxM(x.up+x.upmk);x.net=x.gross-x.tax;return x};
const _sevset37j=V.sevset;V.sevset=route=>{let h=_sevset37j(route);const t=sevT();
 h=h.replace('Rules used by the Severance Pay Process — change them here, no programmer needed.','Rules used by the Severance Pay Process — change them here, no programmer needed. Legal basis: '+esc(t.law||'PP 35/2021')+'.');
 /* reason table: UPMK factor and separation pay next to the severance factor */
 h=h.replace(/<th>Pay UPMK<\/th>/,'<th class="r">UPMK factor (×)</th><th class="r">Separation pay (months)</th><th>Internal Category</th><th>Legal basis</th>');
 h=h.replace(/<td><input type="checkbox" data-ssu="([^"]+)"[^>]*><\/td>/g,(m,id)=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===id)||{};
  return '<td class="r"><input type="number" min="0" step="0.25" data-ssk="'+id+'" value="'+(r.faktor_upmk==null||r.faktor_upmk===''?(r.upmk==='Yes'?1:0):r.faktor_upmk)+'" aria-label="UPMK factor" style="width:90px;text-align:right"></td><td class="r"><input type="number" min="0" step="0.5" data-ssp="'+id+'" value="'+(+r.uang_pisah||0)+'" aria-label="Separation pay months" style="width:90px;text-align:right"></td><td>'+esc(r.kategori||'')+'</td><td class="mut small">'+esc(r.dasar_hukum||'')+'</td>'});
 h=h.replace('Severance = wage × months (table 1) × factor; UPMK only when ticked','Severance = wage × months (table 1) × factor · UPMK = wage × months (table 2) × UPMK factor · separation pay = wage × months');
 return h+'<p class="mut small" style="margin-top:12px">UU 27/2026: pesangon minimum 1× (no 0.5×) for employer-side reasons; resign, absence and detention get leave compensation (UPH) and separation pay (min. 1 month when not set in the PKB). Check the factors against the official text and the implementing PP.</p>'};
const _sssave37j=ACT.sssave;ACT.sssave=function(){document.querySelectorAll('[data-ssk]').forEach(el=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===el.dataset.ssk);if(r){r.faktor_upmk=+el.value||0;r.upmk=r.faktor_upmk>0?'Yes':'No'}});
 document.querySelectorAll('[data-ssp]').forEach(el=>{const r=(DB['/__terminasi']||[]).find(x=>String(x.id)===el.dataset.ssp);if(r)r.uang_pisah=+el.value||0});return _sssave37j.apply(this,arguments)};

/* ---------- 10. UAT package: migration data only ---------- */
const DEMO_LISTS=['/trn_department','/ptk_rule','/trn_posisi','/tingkat_pelanggaran','/org_group','/org_add_group','/report_signatory','/pa_rating','/detail_perusahaan'];
function uat1Data(){const now=nowS();
 Object.keys(DB).forEach(k=>{if(!Array.isArray(DB[k]))return;if(DEMO_LISTS.includes(k)||k.startsWith('/recruitment_config/')||k.startsWith('/ess_'))DB[k]=DB[k].filter(r=>r&&r.created_by==='Migration')});
 /* Company Location from the employees (work, payroll and homebase location) and the work location history */
 const pairs=new Map(),add=(co,loc)=>{if(co&&loc&&refFind('/lokasi',loc)&&!pairs.has(co+'|'+loc))pairs.set(co+'|'+loc,[co,loc])};
 EMP().forEach(e=>{add(e.kode_perusahaan,e.kode_lokasi_fisik);add(e.kode_perusahaan,e.kode_lokasi_payroll)});
 (DB['/employee_location_history']||[]).forEach(h=>{const e=empBy(h.nik);if(e)add(e.kode_perusahaan,h.kode_lokasi||h.kode_lokasi_fisik)});
 DB['/detail_perusahaan']=[...pairs.values()].sort((a,b)=>(a[0]+a[1]).localeCompare(b[0]+b[1])).map(([co,loc],i)=>({id:i+1,kode_perusahaan:co,nama_perusahaan:nmOf('/perusahaan',co)||co,kode_lokasi:loc,nama_lokasi:nmOf('/lokasi',loc)||loc,created_at:now,created_by:'Migration'}));
 /* termination reasons per UU 27/2026 and one posted termination per leaver */
 sev27Seed(true);
 DB['/employee_termination']=EMP().filter(e=>e.tanggal_resign).map((e,i)=>{const R=refFind('/__terminasi',e.kode_terminasi)||{};return {id:i+1,nik:e.nik,nama_lengkap:e.nama,tanggal_pengajuan:e.tanggal_resign,kode_terminasi:e.kode_terminasi||'',nama_terminasi:R.nama||'',alasan_eksternal:'',
  tanggal_efektif:e.tanggal_resign,tanggal_kerja_terakhir:e.tanggal_resign,proporsional_payroll:'Yes',hitung_pesangon:R.sev_ok==='Yes'?'Yes':'No',bayar_pesangon:'Severance Process',rehire:R.rehire_ok||'',deskripsi:'',status:'Posted',created_at:now,created_by:'Migration'}});
 /* no input of the month to process (the user uploads it) */
 DB['/ScreenSalaryAdjustment']=(DB['/ScreenSalaryAdjustment']||[]).filter(r=>r.created_by!=='Migration');
 syncPeriod()}
if(typeof uatPkgApply==='function'){const _uatPkgApply37j=uatPkgApply;uatPkgApply=function(){const r=_uatPkgApply37j.apply(this,arguments);try{uat1Data();save()}catch(e){console.error('uat1',e)}return r}}
/* existing databases: termination fields once */
const _load37j2=load;load=function(){const r=_load37j2.apply(this,arguments);if(r&&!DB.__s37j){try{sev27Seed(false)}catch(e){}DB.__s37j=1;save()}return r};

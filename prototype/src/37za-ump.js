/* ---------- UAT4-40: UMR → UMPR (minimum wage) per year ----------
 * Input per year: one row per city with the amount and the start date; the end date is optional and is filled
 * automatically with the day before the next start date of the same city. Pressing ↓ in the last row adds a row
 * (as in Blue). Displays: Per Year and Per City. */
const UMPR='/umr';
(function(){const c=CFG[UMPR];if(!c)return;c.t='ump37';c.ti='Minimum Wage (UMP)';const n=IDX_R[UMPR];if(n)n.l='Minimum Wage (UMP)'})();
const umpRows37=()=>DB[UMPR]=DB[UMPR]||[];
const umpYear37=r=>+(r.tahun||String(r.start_date||'').slice(0,4))||0;
function umpEnds37(){const R=umpRows37().filter(r=>r.aktif!=='Inactive'),by={};R.forEach(r=>{(by[r.kode_kota]=by[r.kode_kota]||[]).push(r)});
 Object.values(by).forEach(L_=>{L_.sort((a,b)=>String(a.start_date).localeCompare(String(b.start_date)));L_.forEach((r,i)=>{const nx=L_[i+1];if(nx&&nx.start_date&&(!r.end_date||r.__autoEnd)){r.end_date=dAdd(nx.start_date,-1);r.__autoEnd=1}if(!r.tahun&&r.start_date)r.tahun=+r.start_date.slice(0,4)})})}
/* the payroll keeps using umrOf (latest start date on or before the period); an end date before the period now stops a row */
const _umrOf37=umrOf;umrOf=function(e,p){const l=refFind('/lokasi',e.kode_lokasi_payroll)||{},city=l.kode_kota||'',s=perStart(p),R=umpRows37().filter(u=>u.aktif!=='Inactive'&&u.kode_kota===city&&(!u.start_date||u.start_date<=perEnd(p))&&(!u.end_date||u.end_date>=s)).sort((a,b)=>String(b.start_date).localeCompare(String(a.start_date)));return R.length?+R[0].upah||0:_umrOf37.apply(this,arguments)};
V.ump37=route=>{const P=pst(route),tab=P.umt||'year',R=umpRows37().filter(r=>r.aktif!=='Inactive'),yrs=[...new Set(R.map(umpYear37).concat([+TODAY.slice(0,4)]))].sort((a,b)=>b-a),y=+P.umy||yrs[0];P.umy=y;
 const seg='<div class="seg" style="margin-bottom:12px">'+[['year','Per Year'],['city','Per City']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-act="umt37" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
 const head=ph('Minimum Wage (UMP)','Provincial / city minimum wage per year. Fill one row per city with the amount and the start date; the end date is filled when a newer row of the same city starts.');
 if(tab==='city'){const C=[...new Set(R.map(r=>r.kode_kota))];return head+seg+C.map(c=>{const L_=R.filter(r=>r.kode_kota===c).sort((a,b)=>String(b.start_date).localeCompare(String(a.start_date)));
   return card(nmOf('/kota',c)||c,L_.length+' row(s)',tbl(['Year','UMP',['Start',0],'End'],L_.map(r=>'<tr><td>'+umpYear37(r)+'</td><td class="num"><b>'+rp(r.upah)+'</b></td><td>'+dfmt(r.start_date)+'</td><td>'+(r.end_date?dfmt(r.end_date):'<span class="mut">open</span>')+'</td></tr>')))}).join('<div style="height:12px"></div>')||'<p class="empty">No UMP yet.</p>'}
 const L_=R.filter(r=>umpYear37(r)===y).sort((a,b)=>String(nmOf('/kota',a.kode_kota)).localeCompare(String(nmOf('/kota',b.kode_kota)))),K=refRows('/kota').filter(k=>k.aktif!=='Inactive');
 const cityOpts=v=>'<option value="">Choose city…</option>'+K.map(k=>'<option value="'+esc(k.kode)+'"'+(v===k.kode?' selected':'')+'>'+esc(k.nama+(k.nama_provinsi?' · '+k.nama_provinsi:''))+'</option>').join('');
 const row=(r,i,last)=>'<tr class="ump-r"><td><select data-chg="umpset" data-id="'+(r?r.id:'new')+'" data-k="kode_kota" aria-label="City">'+cityOpts(r?r.kode_kota:'')+'</select></td><td class="r"><input data-money type="number" min="0" step="1" data-chg="umpset" data-id="'+(r?r.id:'new')+'" data-k="upah" value="'+esc(r?r.upah:'')+'" style="width:150px;text-align:right" aria-label="UMP amount"'+(last?' data-umplast="1"':'')+'></td>'+
  '<td><input type="date" data-chg="umpset" data-id="'+(r?r.id:'new')+'" data-k="start_date" value="'+esc(r?r.start_date:y+'-01-01')+'" aria-label="Start date"'+(last?' data-umplast="1"':'')+'></td><td>'+(r&&r.end_date?dfmt(r.end_date)+(r.__autoEnd?' <span class="mut small">auto</span>':''):'<span class="mut">open</span>')+'</td><td>'+(r?'<button class="icb del" data-act="umpdel37" data-id="'+r.id+'" aria-label="Delete row">'+ic('trash',15)+'</button>':'')+'</td></tr>';
 const ysel='<label class="row small" style="gap:6px"><b>Year</b><select data-chg="umy37" data-keep>'+yrs.map(v=>'<option'+(v===y?' selected':'')+'>'+v+'</option>').join('')+'</select></label><label class="row small" style="gap:6px">New year<input type="number" min="2000" max="2100" data-chg="umyn37" data-keep style="width:90px" placeholder="'+(yrs[0]+1)+'"></label>';
 return head+seg+card('UMP '+y,L_.length+' cit'+(L_.length===1?'y':'ies')+' · press ↓ in the last row to add a row','<div class="tw"><table class="ump-t"><thead><tr><th>City</th><th class="r">UMP (Rp)</th><th>Start Date</th><th>End Date</th><th style="width:1%"></th></tr></thead><tbody>'+L_.map((r,i)=>row(r,i,false)).join('')+(P.umpNew?row(null,0,true):'')+'</tbody></table></div>'+(P.umpNew?'':'<div style="padding:8px 16px">'+B('Add row','umpadd37',{sm:1,i:'plus'})+'</div>'),ysel)};
ACT.umt37=id=>{pst(UMPR).umt=id;render()};CHG.umy37=el=>{pst(UMPR).umy=+el.value;pst(UMPR).umpNew=false;render()};CHG.umyn37=el=>{const v=+el.value;if(v>=2000&&v<=2100){pst(UMPR).umy=v;pst(UMPR).umpNew=true;render()}};
ACT.umpadd37=()=>{pst(UMPR).umpNew=true;render();setTimeout(()=>{const s=document.querySelector('.ump-t tr:last-child select');if(s)s.focus()},0)};
CHG.umpset=el=>{const P=pst(UMPR),id=el.dataset.id,k=el.dataset.k;let r=id==='new'?null:umpRows37().find(x=>String(x.id)===id);
 if(!r){const tr=el.closest('tr'),v=(kk)=>{const n=tr.querySelector('[data-k="'+kk+'"]');return n?n.value:''},city=v('kode_kota'),amt=v('upah'),st=v('start_date');if(!city||amt===''||!st)return;
  r=addRow(UMPR,{kode_kota:city,nama_kota:nmOf('/kota',city),upah:+amt,start_date:st,tahun:+st.slice(0,4)||P.umy,aktif:'Active'});P.umpNew=false}
 else{r[k]=k==='upah'?+el.value:el.value;if(k==='kode_kota')r.nama_kota=nmOf('/kota',el.value);if(k==='start_date')r.tahun=+String(el.value).slice(0,4)||r.tahun;r.updated_at=nowS();r.updated_by=meName()}
 umpEnds37();render()};
ACT.umpdel37=id=>{DB[UMPR]=umpRows37().filter(x=>String(x.id)!==String(id));umpRows37().forEach(r=>{if(r.__autoEnd){r.end_date='';delete r.__autoEnd}});umpEnds37();render();toast('Row deleted.')};
/* ↓ in the last row adds a new row */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'||S.v!==UMPR)return;const t=e.target;if(!t.closest||!t.closest('.ump-t'))return;const tr=t.closest('tr');if(tr!==tr.parentNode.lastElementChild)return;e.preventDefault();if(!pst(UMPR).umpNew)ACT.umpadd37()});
if(typeof LOCK37!=='undefined'){LOCK37.ump37={hide:['umpadd37','umpdel37'],save:[],snap:()=>JSON.stringify(umpRows37()),back:s=>{DB[UMPR]=JSON.parse(s)}};lockWrap37('ump37')}
(function(){const L0=load;load=function(){const ok=L0.apply(this,arguments);if(ok)try{umpEnds37()}catch(x){}return ok}})();

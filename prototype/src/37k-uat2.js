/* ===== 37k · UAT 2 findings (27 Nov 2026)
 * 1. Every list table: thin column lines, resize a column, sort (A–Z / Z–A), drag a column to move it, drag a column
 *    to the group bar to group the rows. Lists of a menu sort and group all their data, not only the page shown.
 * 2. Search Employee: opening a saved template goes to the Result.
 * 3. Thin line between tabs.
 * 4. PDC: PPh 21 and Membership in their own tab group; Salary History shows the records, the package after a click;
 *    leave balances in the Leave tab; Training can be entered; NPWP date from the NPWP identity card.
 * 5. Monthly Salary / THR: cancel the transfer and cancel the payment.
 * 6. Reports: Upah / Non Upah columns from the salary component type, NPP and BU from the employee's BPJS, report
 *    categories from the migration data.
 * 7. Data: demo rows still left in the local data are removed (once), without touching processed payroll. ===== */

/* ---------- 1. Grid ---------- */
const GRID_LS='inf-grid';let GRIDL={};try{GRIDL=JSON.parse(localStorage.getItem(GRID_LS)||'{}')||{}}catch(e){GRIDL={}}
const gridSave=()=>{try{localStorage.setItem(GRID_LS,JSON.stringify(GRIDL))}catch(e){}};
const gridSt=(route,k)=>{const P=pst(route),G=P.__grid||(P.__grid={});return G[k]||(G[k]={s:'',d:1,g:[]})};
/* compare two cell values: numbers, dates (dd-mm-yyyy, 01 Aug 2025, ISO), then text */
const MON_I={jan:1,feb:2,mar:3,apr:4,may:5,mei:5,jun:6,jul:7,aug:8,agu:8,sep:9,oct:10,okt:10,nov:11,dec:12,des:12};
function gKey(v){if(v==null)return '';if(typeof v==='number')return v;let t=String(v).trim();if(!t||t==='—'||t==='-')return '';
 let m=t.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(m)return m[3]+m[2]+m[1];
 m=t.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/);if(m&&MON_I[m[2].toLowerCase()])return m[3]+String(MON_I[m[2].toLowerCase()]).padStart(2,'0')+m[1].padStart(2,'0');
 if(/^\d{4}-\d{2}-\d{2}/.test(t))return t.slice(0,10).replace(/-/g,'');
 if(/^-?(Rp\s?)?[\d.,]+$/.test(t)&&/\d/.test(t)&&!/^0\d/.test(t)){const n=+t.replace(/Rp\s?/,'').replace(/[.,](?=\d{3}(\D|$))/g,'').replace(',','.');if(!isNaN(n))return n}
 return t.toLowerCase()}
function gCmp(a,b){const x=gKey(a),y=gKey(b);if(x===''&&y!=='')return 1;if(y===''&&x!=='')return -1;if(typeof x==='number'&&typeof y==='number')return x-y;return String(x).localeCompare(String(y),'id',{numeric:true})}
/* data lists: sort and group all rows (the page only shows a slice) */
function gridRows(route,gk,rows,get){const st=gridSt(route,gk),keys=(st.g||[]).map(l=>[l,1]).concat(st.s?[[st.s,st.d||1]]:[]);if(!keys.length)return rows;
 const R=rows.map((r,i)=>[r,i]);R.sort((A,B)=>{for(const [l,d] of keys){const c=gCmp(get(A[0],l),get(B[0],l));if(c)return c*d}return A[1]-B[1]});return R.map(x=>x[0])}
/* generic menu lists (vList) */
const _rowsOf37k=rowsOf;rowsOf=function(route){const R=_rowsOf37k.apply(this,arguments),c=CFG[route];if(!c||!R||!R.length)return R;
 const cols=dcols(c);return gridRows(route,'vl',R,(r,l)=>{const col=cols.find(x=>x.l===l||en(x.l)===l);return col?r[col.k]:''})};
const _vList37k=vList;vList=function(route){return _vList37k.apply(this,arguments).replace('<div class="tw"><table>','<div class="tw"><table data-gk="vl">')};
/* Personal Data Center list */
const PDC_GCOL={'Employee ID':e=>e.nik,'Employee Name':e=>e.nama,'Join Date':e=>e.tanggal_bergabung,'Termination Date':e=>e.tanggal_resign,'Employment Type':e=>e.tipe_karyawan,'Job Level':e=>e.kode_tingkat_jabatan||e.tingkat_jabatan,'Job Title':e=>e.posisi,'Organization':e=>e.department,'Location':e=>e.lokasi_fisik,'Company':e=>e.nama_perusahaan,'Status':e=>e.status};
const _pdcList37k=pdcList20;pdcList20=pdcList=function(P){const L_=_pdcList37k.apply(this,arguments);return gridRows('/personal_data_center','pdc',L_,(e,l)=>(PDC_GCOL[l]||(()=>''))(e))};
const _vpdc37k=V.pdc;V.pdc=route=>_vpdc37k(route).replace('<section class="card" style="overflow:hidden;margin-top:16px"><div class="tw"><table>','<section class="card" style="overflow:hidden;margin-top:16px"><div class="tw"><table data-gk="pdc">');

const gLab=th=>{const c=th.cloneNode(true);c.querySelectorAll('.g-rz').forEach(x=>x.remove());const i=c.querySelector('input[type=checkbox]');return i?'#sel':(c.textContent||'').replace(/\s+/g,' ').trim()};
const gPlain=tr=>!tr.classList.contains('tot')&&!tr.classList.contains('grp')&&!tr.classList.contains('sub')&&!tr.classList.contains('g-grp');
function gridTables(){const host=document.querySelector('main')||document.body;return [...host.querySelectorAll('.tw > table')].filter(t=>{if(t.closest('.md,.drw,.ctxm,#rptprint')||t.classList.contains('nogrid')||t.classList.contains('sa-t')||t.classList.contains('sal37'))return false;
 const h=t.tHead;if(!h||h.rows.length!==1||!t.tBodies[0])return false;if([...h.rows[0].cells].some(c=>c.colSpan>1||c.rowSpan>1))return false;
 if(t.tBodies[0].querySelector('input:not([type=checkbox]),select,textarea'))return false;return true})}
function gridEnhance(){if(!S||!S.v)return;const seen={};gridTables().forEach(T=>{
 const H=[...T.tHead.rows[0].cells],labs=H.map(gLab);if(labs.length<2)return;
 const gk=T.dataset.gk||'',sig=labs.join('¦'),K=S.v+'|'+(gk||sig),n=(seen[K]=(seen[K]||0)+1);const key=n>1?K+'#'+n:K;
 T.dataset.gkey=key;T.classList.add('g-t');const lay=GRIDL[key]||{},st=gridSt(S.v,gk||sig+(n>1?'#'+n:''));
 /* order */
 const ids=labs.map((l,i)=>labs.indexOf(l)===i?l:l+'~'+i);
 if(lay.o&&lay.o.length){const ord=lay.o.filter(l=>ids.includes(l)),rest=ids.filter(l=>!ord.includes(l));const fin=[];ids.forEach(l=>{if(l==='#sel'){fin.push(l)}});ord.concat(rest).forEach(l=>{if(!fin.includes(l))fin.push(l)});
  const perm=fin.map(l=>ids.indexOf(l));if(perm.some((p,i)=>p!==i)){[T.tHead.rows[0],...T.tBodies[0].rows].forEach(tr=>{const C=[...tr.cells];if(C.length!==ids.length)return;perm.forEach(i=>tr.appendChild(C[i]))});
   if(T.tFoot)[...T.tFoot.rows].forEach(tr=>{const C=[...tr.cells];if(C.length===ids.length)perm.forEach(i=>tr.appendChild(C[i]))})}}
 const H2=[...T.tHead.rows[0].cells],L2=H2.map(gLab),I2=L2.map((l,i)=>L2.indexOf(l)===i?l:l+'~'+i);
 /* widths */
 if(lay.w&&Object.keys(lay.w).length){let sum=0;H2.forEach((th,i)=>{const w=+lay.w[I2[i]]||Math.max(60,th.offsetWidth||120);th.style.width=w+'px';sum+=w});T.style.tableLayout='fixed';T.style.width=sum+'px';T.style.minWidth='100%';T.classList.add('g-fix')}
 H2.forEach((th,i)=>{th.dataset.gid=I2[i];th.classList.add('g-h');if(I2[i]!=='#sel'){th.draggable=true;th.classList.add('g-s');th.title=th.title||'Click to sort · drag to move or to group'}
  if(st.s===I2[i])th.classList.add(st.d<0?'g-desc':'g-asc');if(!th.querySelector('.g-rz')){const z=document.createElement('span');z.className='g-rz';z.setAttribute('aria-hidden','true');th.appendChild(z)}});
 /* page-only tables: sort and group the rows shown */
 const body=T.tBodies[0],rows=[...body.rows],plain=rows.filter(r=>r.cells.length===H2.length&&gPlain(r));
 const idx=l=>I2.indexOf(l);
 if(!gk&&plain.length>1&&plain.length===rows.filter(r=>!r.classList.contains('tot')).length){const keys=(st.g||[]).filter(l=>idx(l)>=0).map(l=>[idx(l),1]).concat(st.s&&idx(st.s)>=0?[[idx(st.s),st.d||1]]:[]);
  if(keys.length){const tot=rows.filter(r=>r.classList.contains('tot'));const S_=plain.map((r,i)=>[r,i]).sort((A,B)=>{for(const [c,d] of keys){const x=gCmp(A[0].cells[c].textContent,B[0].cells[c].textContent);if(x)return x*d}return A[1]-B[1]});S_.forEach(([r])=>body.appendChild(r));tot.forEach(r=>body.appendChild(r))}}
 /* group header rows */
 const gl=(st.g||[]).filter(l=>idx(l)>=0);
 if(gl.length&&plain.length){let prev=null;const cur=[...body.rows].filter(r=>r.cells.length===H2.length&&gPlain(r));
  const cnt={};cur.forEach(r=>{const v=gl.map(l=>r.cells[idx(l)].textContent.trim()).join(' › ');cnt[v]=(cnt[v]||0)+1});
  /* UAT4-42: groups start collapsed with their count; an opened group stays open */
  const GO=S.gOpen37||(S.gOpen37={});let op=false;
  cur.forEach(r=>{const v=gl.map(l=>r.cells[idx(l)].textContent.trim()).join(' › ');if(v!==prev){op=!!GO[key+'|'+v];const g=document.createElement('tr');g.className='g-grp';g.dataset.gv=key+'|'+v;const td=document.createElement('td');td.colSpan=H2.length;
   td.innerHTML='<button type="button" class="g-tg" aria-expanded="'+op+'">'+(op?'▾':'▸')+'</button><span class="mut small">'+esc(gl.map(l=>l.replace(/~\d+$/,'')).join(' › '))+':</span> <b>'+esc(v||'(empty)')+'</b> <span class="chip">'+cnt[v]+'</span>';g.appendChild(td);body.insertBefore(g,r);prev=v}if(!op)r.style.display='none'})}
 /* group bar */
 const tw=T.parentElement;if(tw&&!(tw.previousElementSibling&&tw.previousElementSibling.classList.contains('g-bar'))){const bar=document.createElement('div');bar.className='g-bar';bar.dataset.gkey=key;
  bar.innerHTML=(gl.length?gl.map(l=>'<span class="g-chip">'+esc(l.replace(/~\d+$/,''))+'<button type="button" class="g-x" data-gl="'+esc(l)+'" aria-label="Remove grouping by '+esc(l)+'">×</button></span>').join('<span class="mut">›</span>'):'<span class="mut small">Drag a column header here to group by that column</span>')+
   '<span style="flex:1"></span>'+(gl.length?'<button type="button" class="lnk small g-all" data-v="1">Expand all</button><button type="button" class="lnk small g-all" data-v="0">Collapse all</button>':'')+(st.s||gl.length||lay.o||lay.w?'<button type="button" class="lnk small g-reset">Reset columns</button>':'');tw.parentElement.insertBefore(bar,tw)}
 T.__g={route:S.v,gk:gk||sig+(n>1?'#'+n:''),key,data:!!gk}})}
const gTable=el=>{const T=el&&el.closest&&el.closest('table.g-t');return T&&T.__g?T:null};
function gSet(T,fn){const g=T.__g,st=gridSt(g.route,g.gk);fn(st);if(g.data){const P=pst(g.route);P.pg=1}render()}
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('.g-x,.g-reset,.g-tg');
 if(x&&x.classList.contains('g-tg')){const tr=x.closest('tr');const open=x.getAttribute('aria-expanded')!=='false';if(tr.dataset.gv){const GO=S.gOpen37||(S.gOpen37={});GO[tr.dataset.gv]=!open}x.setAttribute('aria-expanded',String(!open));x.textContent=open?'▸':'▾';let n=tr.nextElementSibling;while(n&&!n.classList.contains('g-grp')){n.style.display=open?'none':'';n=n.nextElementSibling}return}
 if(x){const bar=x.closest('.g-bar'),T=bar&&bar.nextElementSibling&&bar.nextElementSibling.querySelector('table.g-t');if(!T||!T.__g)return;
  if(x.classList.contains('g-reset')){delete GRIDL[T.__g.key];gridSave();gSet(T,st=>{st.s='';st.d=1;st.g=[]});return}
  gSet(T,st=>{st.g=(st.g||[]).filter(l=>l!==x.dataset.gl)});return}
 const th=e.target.closest&&e.target.closest('th.g-s');if(!th||e.target.closest('input,button,a,select,.g-rz'))return;if(th.__rz){th.__rz=0;return}
 const T=gTable(th);if(!T)return;const id=th.dataset.gid;gSet(T,st=>{if(st.s!==id){st.s=id;st.d=1}else if(st.d===1)st.d=-1;else{st.s='';st.d=1}})});
/* resize */
let G_RZ=null;
document.addEventListener('mousedown',e=>{const z=e.target.closest&&e.target.closest('.g-rz');if(!z)return;const th=z.parentElement,T=gTable(th);if(!T)return;e.preventDefault();e.stopPropagation();
 const H=[...T.tHead.rows[0].cells];if(!T.classList.contains('g-fix')){let sum=0;H.forEach(h=>{const w=h.offsetWidth;h.style.width=w+'px';sum+=w});T.style.tableLayout='fixed';T.style.width=sum+'px';T.style.minWidth='100%';T.classList.add('g-fix')}
 G_RZ={T,th,x:e.clientX,w:th.offsetWidth,tw:T.offsetWidth};document.body.classList.add('g-rzing')},true);
document.addEventListener('mousemove',e=>{if(!G_RZ)return;const w=Math.max(48,G_RZ.w+e.clientX-G_RZ.x);G_RZ.th.style.width=w+'px';G_RZ.T.style.width=(G_RZ.tw+w-G_RZ.w)+'px'});
document.addEventListener('mouseup',()=>{if(!G_RZ)return;const {T,th}=G_RZ;G_RZ=null;document.body.classList.remove('g-rzing');th.__rz=1;setTimeout(()=>{th.__rz=0},0);
 const key=T.__g.key,lay=GRIDL[key]||(GRIDL[key]={});lay.w={};[...T.tHead.rows[0].cells].forEach(h=>{lay.w[h.dataset.gid]=Math.round(h.getBoundingClientRect().width)});gridSave()});
/* move and group by drag and drop */
let G_DR=null;
document.addEventListener('dragstart',e=>{const th=e.target.closest&&e.target.closest('th.g-s');if(!th)return;const T=gTable(th);if(!T)return;G_DR={T,id:th.dataset.gid};try{e.dataTransfer.setData('text/plain',th.dataset.gid);e.dataTransfer.effectAllowed='move'}catch(x){}th.classList.add('g-drag')});
document.addEventListener('dragend',()=>{document.querySelectorAll('.g-drag,.g-over,.g-bar.on').forEach(x=>x.classList.remove('g-drag','g-over','on'));G_DR=null});
document.addEventListener('dragover',e=>{if(!G_DR)return;const th=e.target.closest&&e.target.closest('th.g-h'),bar=e.target.closest&&e.target.closest('.g-bar');
 if(th&&gTable(th)===G_DR.T&&th.dataset.gid!=='#sel'){e.preventDefault();document.querySelectorAll('.g-over').forEach(x=>x.classList.remove('g-over'));th.classList.add('g-over')}
 else if(bar&&bar.dataset.gkey===G_DR.T.__g.key){e.preventDefault();bar.classList.add('on')}});
document.addEventListener('drop',e=>{if(!G_DR)return;const D=G_DR;G_DR=null;const th=e.target.closest&&e.target.closest('th.g-h'),bar=e.target.closest&&e.target.closest('.g-bar');
 if(bar&&bar.dataset.gkey===D.T.__g.key){e.preventDefault();gSet(D.T,st=>{st.g=(st.g||[]).filter(l=>l!==D.id).concat([D.id]).slice(-3)});return}
 if(th&&gTable(th)===D.T&&th.dataset.gid!==D.id){e.preventDefault();const T=D.T,ids=[...T.tHead.rows[0].cells].map(h=>h.dataset.gid),o=ids.filter(l=>l!==D.id),at=o.indexOf(th.dataset.gid);
  const from=ids.indexOf(D.id),to=ids.indexOf(th.dataset.gid);o.splice(from<to?at+1:at,0,D.id);const lay=GRIDL[T.__g.key]||(GRIDL[T.__g.key]={});lay.o=o;gridSave();render()}});

/* ---------- 2. Search Employee: a saved template opens on the Result ---------- */
const _setplopen37k=ACT.setplopen;ACT.setplopen=function(){const v=($('#se_tpl')||{}).value||'';try{_setplopen37k.apply(this,arguments)}catch(err){console.error(err);toast('The template could not be opened: '+(err&&err.message||err),'err');return}
 if(v&&!v.startsWith('std:')){const P=pst('/search_employee');P.stab=1;const r=pst('/search_employee#res');r.pg=1;render()}};

/* ---------- 4. Personal Data Center ---------- */
(function(){if(!PGRP.some(g=>g[0]==='tax')){const i=PGRP.findIndex(g=>g[0]==='benefits');PGRP.splice(i<0?PGRP.length:i,0,['tax','PPh 21 & Membership'])}
 ['tax','member'].forEach(id=>{const s=secById(id);if(s)s.g='tax'});
 const t=secById('training');if(t)delete t.ro})();
/* leave balances of the migration / Generate Leave Balance in the Leave tab */
function leaveRows37(nik){return (DB.leaveBal||[]).filter(b=>b.nik===nik).sort((a,b)=>+b.tahun-+a.tahun).map(b=>{const ent=+b.ent||0,carry=+b.carry||0,taken=+b.taken||0,adj=+b.adj||0;
 return {per:String(b.tahun),mulai:b.mulai||(b.tahun+'-01-01'),exp:b.exp||'',hak:ent-carry-adj,tambah:carry+adj,hutang:+b.hutang||0,pakai:taken,bayar:+b.bayar||0,hangus:+b.hangus||0,sisa:ent-taken-(+b.hangus||0)-(+b.bayar||0),__bal:1}})}
function leaveSync37(nik){const X=DB.__x&&DB.__x[nik];if(!X)return;X.leave=leaveRows37(nik).concat((X.leave||[]).filter(r=>!r.__bal&&!(DB.leaveBal||[]).some(b=>b.nik===nik&&String(b.tahun)===String(r.per))))}
/* NPWP date = issued date of the NPWP identity card */
const npwpDate37=nik=>{const X=pmX(nik),c=(X.idcard||[]).find(x=>/npwp/i.test(String(x.tipe||'')));return c?(c.terbit||c.tgl||''):''};
const _pdcTax37k=pdcTax37;pdcTax37=function(e){let h=_pdcTax37k(e);const d=npwpDate37(e.nik),c=(pmX(e.nik).idcard||[]).find(x=>/npwp/i.test(String(x.tipe||'')));
 if(c&&!e.npwp)h=h.replace(/<dt>NPWP<\/dt><dd>[\s\S]*?<\/dd>/,'<dt>NPWP</dt><dd>'+esc(c.no||'')+'</dd>');
 h=h.replace(/<dt>NPWP Date<\/dt><dd>[\s\S]*?<\/dd>/,'<dt>NPWP Date</dt><dd>'+(d?esc(dfmt(d)):'<span class="mut">— (add an NPWP card with its issued date in Profile › Identity Card)</span>')+'</dd>');return h};
/* Salary History: the records only; the package shows after a click on a record */
function packAt37(e,r,isCur){if(isCur)return curPack37(e);const p=String(r.efektif||'').slice(0,7),run=(DB.payruns||[]).filter(x=>x.period>=p&&x.rows&&x.rows.some(z=>z.nik===e.nik)).sort((a,b)=>a.period.localeCompare(b.period))[0];
 const out=[['I01','Basic Salary',+r.gaji||0]];if(run){const c=run.rows.find(z=>z.nik===e.nik).calc||{},fixed=k=>{const m=refFind('/komponen_gaji',k)||{};return m.iod!=='Deduction'&&!/editable/i.test(m.metode||'')};(c.comp||[]).forEach(z=>{if(+z[1]>0&&z[2]&&fixed(z[2]))out.push([z[2],z[0],+z[1]])})}
 const M=new Map();out.forEach(([k,n,v])=>{const m=M.get(k)||[k,n,0];m[2]+=v;M.set(k,m)});return {pack:[...M.values()],run:run&&run.period}}
/* every individual item of the salary decision shows (the user, 07-12-2026: "Semua yg sifatnya individual hrs dimunculkan"):
   items of the decision that the package does not have yet — income in the package, deductions in their own list */
function skInd37(e,r,pack){const have=new Set(pack.map(c=>c[0])),src=(DB['/trn_personal_salary']||[]).filter(x=>x.nik===e.nik&&x.status==='Posted'),
  x=src.find(x=>x.no_surat===r.no)||(r.st==='Current'?src.slice().sort((a,b)=>String(a.tanggal_efektif).localeCompare(String(b.tanggal_efektif))).pop():null),inc=[],ded=[];
 if(!x)return {inc,ded};let it=x.sk_items;try{it=typeof it==='string'?(it?JSON.parse(it):{}):(it||{})}catch(err){it={}}
 Object.keys(it).sort().forEach(k=>{if(k==='_nik'||k==='I01'||have.has(k))return;const v=Math.abs(+it[k]||0);if(!v)return;const m=refFind('/komponen_gaji',k)||{};
  (m.iod==='Deduction'||/^D/.test(k)&&m.iod!=='Income'?ded:inc).push([k,m.nama||k,v])});return {inc,ded}}
pdcSalary37=function(route,e){const P=pst(route),S_=secById('salary'),dec=secRows(S_,e.nik),key=P.salk&&P.salk.split('|'),sel=key&&key[0]===e.nik?+key[1]:-1;
 const kn=k=>(refFind('/komponen_gaji',k)||{}).nama||k,cols=S_.G.filter(f=>f.k!=='gaji');
 const pk=i=>{const r=dec[i],isCur=r.st==='Current',o=isCur?{pack:curPack37(e),run:null}:packAt37(e,r,false),ind=skInd37(e,r,o.pack);o.pack=o.pack.concat(ind.inc);const gross=o.pack.reduce((a,c)=>a+c[2],0),dsum=ind.ded.reduce((a,c)=>a+c[2],0);
  return '<tr class="sal-x"><td colspan="'+(cols.length+1)+'"><div class="sal-p"><div class="pch">'+ic('wallet',16)+(isCur?'Current salary package':'Salary package of this record')+'</div>'+kv37([['Salary Template',r.tpl||salTpl37(e.nik)],['Effective Date',dfmt(r.efektif||'')]].concat(isCur?[]:[['Source',o.run?'Payroll '+pfmt(o.run):'Salary decision']]))+
   '<table class="sal-pt"><thead><tr><th>Code</th><th>Salary Component</th><th class="r">Amount / month</th></tr></thead><tbody>'+o.pack.map(c=>'<tr><td class="mut">'+esc(c[0])+'</td><td>'+esc(c[0]==='I01'?(isCur?'Basic Salary Current':'Basic Salary'):kn(c[0])||c[1])+'</td><td class="r num">'+esc((+c[2]).toLocaleString('id-ID'))+'</td></tr>').join('')+
   '<tr class="tot"><td></td><td><b>Total gross</b></td><td class="r num"><b>'+esc(gross.toLocaleString('id-ID'))+'</b></td></tr>'+
   (ind.ded.length?'<tr><td colspan="3" class="mut small" style="padding-top:10px"><b>Deductions (individual)</b></td></tr>'+ind.ded.map(c=>'<tr><td class="mut">'+esc(c[0])+'</td><td>'+esc(kn(c[0])||c[1])+'</td><td class="r num">-'+esc((+c[2]).toLocaleString('id-ID'))+'</td></tr>').join('')+
   '<tr class="tot"><td></td><td><b>Total deductions</b></td><td class="r num"><b>-'+esc(dsum.toLocaleString('id-ID'))+'</b></td></tr>':'')+'</tbody></table>'+
   (isCur?'<p class="mut small" style="margin:8px 0 0">Basic Salary Current = salary of the offering / salary template. Fixed allowances come from Salary by Criteria and recurring income; monthly inputs are not part of the package.</p>':'')+'</div></td></tr>'};
 return '<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:10px"><b>Salary History</b><span class="chip">'+dec.length+'</span></div><span class="mut small">'+ic('lock',13)+' Amounts are hidden — click a record to show its salary package</span></div>'+
  '<div class="tw"><table class="nogrid sal-h"><thead><tr><th style="width:36px"></th>'+cols.map(f=>'<th'+(['money','num'].includes(f.type)?' class="r"':'')+'>'+esc(f.l)+'</th>').join('')+'</tr></thead><tbody>'+
  (dec.length?dec.map((r,i)=>'<tr class="clk'+(i===sel?' sel':'')+'" data-act="salsel" data-r="'+route+'" data-id="'+esc(e.nik)+'|'+i+'" aria-expanded="'+(i===sel)+'"><td class="mut">'+(i===sel?'▾':'▸')+'</td>'+cols.map(f=>'<td>'+(f.k==='st'?chipFor(r[f.k]):fmtv(f,r[f.k]))+'</td>').join('')+'</tr>'+(i===sel?pk(i):'')).join(''):'<tr><td colspan="'+(cols.length+1)+'" class="empty">No salary record yet.</td></tr>')+
  '</tbody></table></div></section>'};
ACT.salsel=(id,b)=>{const P=pst(b.dataset.r);P.salk=P.salk===id?'':id;render()};
const _pdcSection37k=pdcSection;pdcSection=function(route,e,sid){if(sid==='leave'&&e)leaveSync37(e.nik);return _pdcSection37k.apply(this,arguments)};
const _pdcProfile37k=pdcProfile;pdcProfile=function(route,nik){if(nik)leaveSync37(nik);return _pdcProfile37k.apply(this,arguments)};

/* ---------- 5. Cancel transfer / cancel payment (Monthly Salary and Bonus / THR) ---------- */
const _cockpit37k=cockpit;cockpit=function(o){let h=_cockpit37k.apply(this,arguments);const route=o.route,P=pst(route),run=o.run(P.per);if(!run)return h;const paid=run.status==='Paid';
 const add=(step,btn)=>{h=h.replace(new RegExp('(<b>'+step+'</b><div class="mut small">[^<]*</div>)'),'$1<div style="margin-top:8px">'+btn+'</div>')};
 if(run.transfer&&!paid)add('Transfer',B('Cancel Transfer','paytrfx',{sm:1,i:'undo',r:route}));
 if(paid)add('Payment',B('Cancel Payment','paypayx',{sm:1,i:'undo',r:route}));return h};
ACT.paytrfx=(id,b)=>{const r=b.dataset.r;S.modal={k:'confirm',t:'Cancel transfer?',b:'The bank distribution of '+esc(pfmt(pst(r).per))+' is cancelled. After that the results can be unposted and processed again.',ok:'Cancel Transfer',act:'paytrfxok',d:1,i:'undo',r};render()};
ACT.paytrfxok=(id,b)=>{const r=b.dataset.r,run=runFor(r);S.modal=null;if(!run)return render();run.transfer='';if(typeof TRF!=='undefined'){try{delete TRF[(r==='/bonus_thr'?'thr:':'')+run.period];if(typeof trfSave==='function')trfSave()}catch(e){}}
 audit({action:'Update',route:r,record:(r==='/bonus_thr'?'Bonus/THR ':'Payroll ')+run.period,detail:'Transfer cancelled'});save();render();toast('Transfer cancelled. You can now unpost the results.')};
ACT.paypayx=(id,b)=>{const r=b.dataset.r;S.modal={k:'confirm',t:'Cancel payment?',b:'The payment of '+esc(pfmt(pst(r).per))+' is cancelled and the month goes back to Posted. Cancel the transfer next if the results must be changed.',ok:'Cancel Payment',act:'paypayxok',d:1,i:'undo',r};render()};
ACT.paypayxok=(id,b)=>{const r=b.dataset.r,run=runFor(r);S.modal=null;if(!run)return render();run.status='Posted';run.paid='';audit({action:'Update',route:r,record:(r==='/bonus_thr'?'Bonus/THR ':'Payroll ')+run.period,detail:'Payment cancelled'});save();render();toast('Payment cancelled.')};

/* ---------- 6. Reports ---------- */
/* Upah / Non Upah: one column per salary component of that type (Salary Component › Type), when the components have a type */
/* the kind of an item from its Wage Type (code of the master, the user 16-12-2026): Upah for the main type and THR & Bonus types, Non Upah for
 * every other type of the Monthly Salary (Non Upah, IK), as before the master */
const upKind37=t=>!t?'':typeof wtCode!=='function'?t:!wtCode(t)?t:wtIsOtherValue(t)?'Non Upah':'Upah';
const compTyped37=()=>refRows('/komponen_gaji').some(k=>upKind37(k.type)==='Upah'||upKind37(k.type)==='Non Upah');
const _upRptCols37k=upRptCols;upRptCols=function(kind){if(!compTyped37())return _upRptCols37k.apply(this,arguments);
 const K=refRows('/komponen_gaji').filter(k=>upKind37(k.type)===kind).sort((a,b)=>(a.kode==='I01'?-1:b.kode==='I01'?1:String(a.kode).localeCompare(String(b.kode),'en',{numeric:true}))),m=k=>({kode:k.kode,nama:k.nama});
 return {inc:K.filter(k=>k.iod!=='Deduction').map(m),ded:kind==='Upah'?K.filter(k=>k.iod==='Deduction').map(m):[]}};
const _upVals37k=upVals;upVals=function(x,kind){if(!compTyped37())return _upVals37k.apply(this,arguments);const L_=payLines(x),ty=c=>upKind37((refFind('/komponen_gaji',c)||{}).type||''),v={},o={oi:0,od:0};
 L_.inc.forEach(l=>{const t=ty(l.code);if(t===kind)v[l.code]=(v[l.code]||0)+l.amt;else if(kind==='Upah'&&!t)o.oi+=l.amt});
 L_.ded.forEach(l=>{const t=ty(l.code);if(t===kind)v[l.code]=(v[l.code]||0)+(kind==='Upah'?l.amt:-l.amt);else if(kind==='Upah'&&!t)o.od+=l.amt});return Object.assign(v,o)};
/* columns without any amount in the month are left out */
const _upData37k=upData;upData=function(P,kind){const D=_upData37k.apply(this,arguments);if(!compTyped37())return D;const used=c=>D.all.some(r=>+r.v[c[0]]);
 D.inc=D.inc.filter(used);D.ded=D.ded.filter(used);if(!D.inc.length&&D.all.length)D.inc=[['I01','I01 - '+((refFind('/komponen_gaji','I01')||{}).nama||'Basic Salary')]];
 const tI=v=>D.inc.reduce((a,c)=>a+(+v[c[0]]||0),0),tD=v=>D.ded.reduce((a,c)=>a+(+v[c[0]]||0),0);D.all.forEach(r=>{r.ti=tI(r.v);r.td=tD(r.v);r.thp=r.ti-r.td});return D};
const _rupah37k=V.rupah,_rnu37k=V.rnu;
V.rupah=route=>_rupah37k(route).replace(/The columns are the Salary Component Groups marked "Upah" in Salary Component Group › Payroll Report Column\./,compTyped37()?'The columns are the salary components of type "Upah" (Salary Component › Type) with an amount in the month.':'$&');
V.rnu=route=>_rnu37k(route).replace(/The columns are the Salary Component Groups marked "Non Upah" in Salary Component Group › Payroll Report Column\./,compTyped37()?'The columns are the salary components of type "Non Upah" (Salary Component › Type) with an amount in the month.':'$&');

/* ---------- 7. Data clean-up (once per browser data) and report categories from the migration ---------- */
function uat2Data(){const E=new Set(EMP().map(e=>e.nik)),mig=DB.__uat&&DB.__uat.by==='Migration';if(!mig)return;
 /* demo rows of employees that are not in the migration */
 DB.medBal=(DB.medBal||[]).filter(m=>E.has(m.nik));DB.att=(DB.att||[]).filter(a=>E.has(a.nik));
 if(DB['/log_generate_medical'])DB['/log_generate_medical']=DB['/log_generate_medical'].filter(x=>x.created_by==='Migration');
 /* demo search templates, the demo KPP move */
 DB.__tpl=(DB.__tpl||[]).filter(t=>!['CONTRACT Expiry Watch','Headcount by Organization & Service'].includes(t.name));
 DB['/employee_kpp']=(DB['/employee_kpp']||[]).filter(x=>x.created_by==='Migration'||(x.created_by!=='System'));
 /* report categories: business group × region (× Non Staff) of the migration */
 const RC=DB['/report_category']||[];if(!RC.length||RC.every(c=>c.created_by==='System'&&/^FR/.test(c.kode))){const out=[],now=nowS();let id=1;
  const add=(kode,nama,grp,reg,jlg)=>out.push({id:id++,kode,nama,grp,reg,jlg,aktif:'Active',created_at:now,created_by:'Migration'});
  const G=(DB['/group_bisnis']||[]).filter(g=>g.aktif!=='Inactive'),LG=(DB['/lokasi_group']||[]).filter(g=>g.aktif!=='Inactive'),NS=(DB['/jl_group']||[]).find(j=>j.kode==='NS');
  G.forEach(g=>{add(g.kode,g.nama,g.kode,'','');LG.forEach(l=>{add(g.kode+'-'+l.kode,g.nama+' '+l.nama,g.kode,l.kode,'');if(NS)add(g.kode+'-'+l.kode+'-NS',g.nama+' '+l.nama+' - '+NS.nama,g.kode,l.kode,NS.kode)})});
  DB['/report_category']=out}
 (DB.payruns||[]).forEach(r=>{if(r.status==='Paid'&&!r.transfer)r.transfer=r.paid||''})}
const _load37k=load;load=function(){const r=_load37k.apply(this,arguments);try{if(r&&DB.__uat&&DB.__s37k!==DB.__uat.pkgVer){uat2Data();DB.__s37k=DB.__uat.pkgVer;save()}}catch(e){console.error(e)}return r};
if(typeof uatPkgApply==='function'){const _ua37k=uatPkgApply;uatPkgApply=function(){const r=_ua37k.apply(this,arguments);try{uat2Data();DB.__s37k=DB.__uat&&DB.__uat.pkgVer;save()}catch(e){console.error(e)}return r}}

/* ---------- Audit Trail: From / To default to the open payroll period ---------- */
const _vaudit37k=V.audit;if(_vaudit37k)V.audit=route=>{const P=pst(route);if(P.from===undefined&&P.to===undefined){const [a,b]=perRange();P.from=a;P.to=b}return _vaudit37k(route)};

/* ---------- 8. Payroll rules as in Blue / Crystal (found in the October 2026 comparison) ----------
 * a. Option: TP / IK monthly rate as a % of the prorated TP (default, per "Payroll Calculation TP IK BPC Prorate.xlsx") or of the full
 *    TP × 30/31 − 8.500.000), not a % of the prorated TP.
 * b. A joiner on/after the cut-off day who also leaves in that month is paid the next month (Blue pays such an employee
 *    in the following payroll); the TP of that month is settled then. */
Object.assign(POLDEF.pay,{tp_rate_base:'Amount of the month (prorated)',defer_leave:'Paid next month'});
(function(){const pg=POLPAGES.find(x=>x.k==='pay');if(!pg)return;const t=pg.tabs.find(x=>x.l==='Performance Allowance'),c=pg.tabs.find(x=>x.l==='Proration & Cut-off');
 if(t&&!/tp_rate_base/.test(t.f))t.f+='|Monthly rate is a % of#tp_rate_base:sel=Amount of the month (prorated),Full monthly amount';
 if(c&&!/defer_leave/.test(c.f))c.f+='|Joiner on/after the cut-off day who leaves in the same month#defer_leave:sel=Paid next month,Paid in that month'})();
const payX37=()=>{const p=pol('pay');return {rateFull:p.tp_rate_base==='Full monthly amount',deferLeave:p.defer_leave!=='Paid in that month'}};
const prDefer37=(join,res,p,cut,X)=>!!join&&join.slice(0,7)===p&&PRD.day(join)>=cut&&((X||payX37()).deferLeave||!(res&&res.slice(0,7)===p));
prPlan=function(join,res,p,o){o=o||prPol();if(o.none)return {now:prOwn(join,res,p,'Calendar days')>0?1:0,carry:0,deferred:false};
 const X=payX37(),deferred=prDefer37(join,res,p,o.cutoff,X),prev=PRD.add(p,-1);return {now:deferred?0:prOwn(join,res,p,o.basis),carry:prDefer37(join,res,prev,o.cutoff,X)?prOwn(join,res,prev,o.basis):0,deferred}};
tpSeries=function(o){const X=payX37(),df=p=>prDefer37(o.join,o.res,p,o.cutoff,X),out=[];let sN=0,sP=0,carry=0;const resM=o.res?o.res.slice(0,7):'',endM=resM&&df(resM)?PRD.add(resM,1):resM;
 const prevDec=(o.year-1)+'-12';if(df(prevDec))carry=(o.base(prevDec)||0)*prOwn(o.join,o.res,prevDec,o.basis)*(1-(o.sp(prevDec)||0)/100);
 for(let mo=1;mo<=12;mo++){const p=o.year+'-'+PRD.p2(mo);if(endM&&p>endM)break;const share=prOwn(o.join,o.res,p,o.basis),base=o.base(p)||(carry&&p===endM?o.base(resM)||0:0),sp=Math.max(0,Math.min(100,o.sp(p)||0)),rate=o.rate(p)||0;
  const normal=base*share*(1-sp/100);let paid=0,note='';
  if(!share&&!carry){out.push({p,share,base,sp,rate,normal:0,paid:0,note:''});continue}
  if(df(p)){note='Joined on/after day '+o.cutoff+' → paid next month';carry=normal;sN+=normal;out.push({p,share,base,sp,rate,normal,paid:0,note});continue}
  sN+=normal;const settle=(o.settleDec&&mo===12)||p===endM;
  if(settle){paid=sN-sP;note=p===endM?(p===resM?'Termination month: Σ normal − Σ paid':'Joined and left after the cut-off: paid this month'):'December true-up: Σ normal − Σ paid'}
  else{paid=X.rateFull?normal+carry+base*rate/100:(normal+carry)*(1+rate/100);note=(carry?'Incl. last month (deferred join) · ':'')+(rate?'Rate '+(rate>0?'+':'')+rate+'%'+(X.rateFull?' of the full TP':''):'')}
  if(sp)note=(note?note+' · ':'')+'Warning letter −'+sp+'%';
  carry=0;sP+=paid;out.push({p,share,base,sp,rate,normal,paid,note})}
 return out};
/* monthly TP / IK rates of employees who left are still needed for their true-up: the upload accepts them */
const UP_INACTIVE_OK=new Set(['/tp_ik_rate']);
/* such a leaver is in the payroll of the next month */
const _eligible37k=eligible;eligible=function(e,p){if(_eligible37k(e,p))return true;if(!e.tanggal_resign||e.tanggal_resign>=perStart(p)||!e.tanggal_bergabung)return false;return prPlan(e.tanggal_bergabung,e.tanggal_resign,p).carry>0};

/* no BPJS in a month the employee no longer works (paid after leaving, e.g. a deferred joiner who left) */
let CALCP37=null;const _calcPay37k=calcPay;calcPay=function(e,p){const o=CALCP37;CALCP37=p;try{return _calcPay37k.apply(this,arguments)}finally{CALCP37=o}};
const _bpjsTplOf37k=bpjsTplOf;bpjsTplOf=function(e){const T=_bpjsTplOf37k.apply(this,arguments);if(CALCP37&&e&&e.tanggal_resign&&e.tanggal_resign<perStart(CALCP37)){T.tkMember=false;T.kesMember=false}return T};

/* ---------- render: grid after every render ---------- */
const _render37k=render;render=function(){const r=_render37k.apply(this,arguments);try{gridEnhance()}catch(e){console.error(e)}return r};

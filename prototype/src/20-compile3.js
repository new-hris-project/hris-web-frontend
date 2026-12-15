/* ===== Compile batch 24 Nov (2): PDC header & job level codes, Search Employee codes/date ranges, dialogs ===== */

/* ---------- dialogs: close (×) at the top, no Close button at the bottom, never taller than the screen ---------- */
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-mx]');if(x){S.modal=null;render()}});
const mX='<button class="icb mx" data-mx="1" aria-label="Close" title="Close">'+ic('x',18)+'</button>';
const _render20=render;render=function(){_render20();const ov=document.getElementById('ov');if(!ov||!S.modal)return;const md=ov.querySelector('.md');if(!md||md.querySelector('.mx'))return;
 const mh=md.querySelector('.mh');if(mh)mh.insertAdjacentHTML('afterbegin',mX);
 const mf=md.querySelector('.mf');if(mf){const only=mf.querySelectorAll('button');if(only.length===1&&only[0].dataset.act==='mclose')mf.remove();else mf.querySelectorAll('[data-act="mclose"]').forEach(b=>{if(/^(Cancel|Close)$/i.test(b.textContent.trim()))b.remove()})}};

/* ---------- Personal Data Center: search next to Export Profile, no Search Employee button, Job Level by code (multi) ---------- */
const PDCF20=[['nama_perusahaan','Company'],['department','Organization'],['kode_tingkat_jabatan','Job Level'],['posisi','Job Title'],['lokasi_fisik','Location'],['tipe_karyawan','Employment Type'],['status','Status']];
function pdcList20(P){const F=P.pf||(P.pf={status:''});return EMP().filter(e=>PDCF20.every(x=>{const v=F[x[0]];if(Array.isArray(v))return !v.length||v.includes(e[x[0]]);return !v||e[x[0]]===v}))}
pdcList=pdcList20;
V.pdc=route=>{const P=pst(route),L_=pdcList20(P);if(!L_.some(e=>e.nik===P.nik))P.nik=(L_[0]||{}).nik;const idx=L_.findIndex(e=>e.nik===P.nik),F=P.pf,q=(P.q||'').toLowerCase();
 const T_=q.split(/[\s.,;]+/).filter(Boolean),sugAll=T_.length?(()=>{/* the user, 15-12-2026 ("ini msh ngasal"): the ID or the name only (job title, location and company only when nothing matches), the Status filter, active first, then a word that starts with the text */const st=(P.pf||{}).status,okSt=e=>!st||(st==='Active'?e.status==='Active':e.status!=='Active'||e.status===st),txt=(e,all)=>((e.nik+' '+e.nama)+(all?' '+(e.posisi||'')+' '+(e.lokasi_fisik||'')+' '+(e.nama_perusahaan||''):'')).toLowerCase().replace(/[.,;]/g,' '),E=EMP().filter(e=>e&&e.nik&&okSt(e));let L=E.filter(e=>T_.every(w=>txt(e,0).includes(w)));if(!L.length)L=E.filter(e=>T_.every(w=>txt(e,1).includes(w)));const W=e=>String(e.nama||'').toLowerCase().split(/\s+/),rk=e=>(e.status==='Active'?0:2)+(T_.every(w=>String(e.nik).startsWith(w)||W(e).some(x=>x.startsWith(w)))?0:1);return L.map(e=>[e,rk(e)]).sort((a,b)=>a[1]-b[1]||String(a[0].nama).localeCompare(String(b[0].nama))).map(x=>x[0])})():[],sug=sugAll.slice(0,20);
 const search='<div class="sbox pdc-s"><div class="sin">'+ic('srch',16)+'<input id="pdcq" data-r="'+route+'" placeholder="Find employee by ID, name or job title…" value="'+esc(P.q||'')+'" autocomplete="off" aria-label="Find employee"></div>'+
  (sug.length?'<div class="sugg" role="listbox">'+sug.map(e=>'<button role="option" data-act="pdcnav" data-r="'+route+'" data-id="'+e.nik+'">'+(typeof esRow==="function"?esRow(e):esc(e.nama))+'</button>').join('')+(sugAll.length>sug.length?'<p class="mut small" style="margin:0;padding:6px 10px">'+sugAll.length.toLocaleString('id-ID')+' matches. Press Enter or Search to list them all.</p>':'')+'</div>':q?'<div class="sugg"><div class="empty">No employee found.</div></div>':'')+'</div>';
 const jl=Array.isArray(F.kode_tingkat_jabatan)?F.kode_tingkat_jabatan:(F.kode_tingkat_jabatan?[F.kode_tingkat_jabatan]:[]);
 const codes=[...new Set(EMP().map(e=>e.kode_tingkat_jabatan))].filter(Boolean).sort();
 const jlName=k=>nmOf('/tingkat_jabatan',k)||'';
 const jlBox='<div class="msel'+(P.jlOpen?' open':'')+'"><span>Job Level</span><button type="button" class="msel-b" data-act="pdcjl" data-r="'+route+'" aria-expanded="'+!!P.jlOpen+'">'+(jl.length?esc(jl.join(', ')):'All')+ic('down',14)+'</button>'+
  (P.jlOpen?'<div class="msel-p" role="listbox" aria-multiselectable="true"><div class="row" style="gap:6px;margin-bottom:6px"><button class="btn sm" data-act="pdcjlall" data-r="'+route+'">All levels</button><button class="btn sm" data-act="pdcjlok" data-r="'+route+'" style="margin-left:auto">Done</button></div>'+
   codes.map(c=>'<label title="'+esc(jlName(c))+'"><input type="checkbox" data-chg="pdcjlc" data-r="'+route+'" value="'+esc(c)+'"'+(jl.includes(c)?' checked':'')+'><b>'+esc(c)+'</b><small class="mut">'+esc(jlName(c))+'</small></label>').join('')+'</div>':'')+'</div>';
 return ph('Personal Data Center','Complete employee profile — display only. Data is updated through Search Employee and the transaction menus.',search+B('Export Profile','pdcexp',{i:'dl',id:P.nik||''}))+
  '<div class="card pnav"><div class="pnav-r"><div class="pflt">'+PDCF20.map(x=>{if(x[0]==='kode_tingkat_jabatan')return jlBox;const o=[...new Set(EMP().map(e=>e[x[0]]))].filter(Boolean).sort();return '<label><span>'+x[1]+'</span><select data-chg="pdcf" data-r="'+route+'" data-k="'+x[0]+'"><option value="">All</option>'+o.map(v=>'<option'+(F[x[0]]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}).join('')+
  (Object.values(F).some(v=>Array.isArray(v)?v.length:v)?'<button class="lnk small" data-act="pdcfclr" data-r="'+route+'">Clear filters</button>':'')+'</div>'+
  '<div class="row" style="gap:8px"><button class="icb bd" data-act="pdcstep" data-r="'+route+'" data-id="-1" aria-label="Previous employee"'+(idx<=0?' disabled':'')+'>'+ic('left',18)+'</button><span class="small mut" style="min-width:74px;text-align:center"><b style="color:var(--ink)">'+(idx+1)+'</b> of '+L_.length+'</span><button class="icb bd" data-act="pdcstep" data-r="'+route+'" data-id="1" aria-label="Next employee"'+(idx>=L_.length-1?' disabled':'')+'>'+ic('right',18)+'</button></div></div></div>'+
  (P.nik?pdcProfile(route,P.nik,false):'<div class="card empty" style="margin-top:16px">No employee matches the filters.</div>')};
ACT.pdcjl=(id,b)=>{const P=pst(b.dataset.r);P.jlOpen=!P.jlOpen;render()};
ACT.pdcjlok=(id,b)=>{pst(b.dataset.r).jlOpen=false;render()};
ACT.pdcjlall=(id,b)=>{const P=pst(b.dataset.r);P.pf.kode_tingkat_jabatan=[];render()};
CHG.pdcjlc=el=>{const P=pst(el.dataset.r),cur=Array.isArray(P.pf.kode_tingkat_jabatan)?P.pf.kode_tingkat_jabatan:[];P.pf.kode_tingkat_jabatan=el.checked?[...new Set(cur.concat(el.value))]:cur.filter(x=>x!==el.value);P.nik=null};
document.addEventListener('mousedown',e=>{const o=document.querySelector('.msel.open');if(o&&!o.contains(e.target)){const P=pst('/personal_data_center');P.jlOpen=false;render()}});

/* ---------- Search Employee: Job Level shown and picked as code ---------- */
const _seVal20=seVal;seVal=function(e,k,d){if(k==='tingkat_jabatan')return e.kode_tingkat_jabatan||e.tingkat_jabatan||'';return _seVal20(e,k,d)};
const _seValues20=seValues;seValues=function(k){if(k==='tingkat_jabatan'){const s=new Set(refRows('/tingkat_jabatan').map(x=>x.kode));EMP().forEach(e=>e.kode_tingkat_jabatan&&s.add(e.kode_tingkat_jabatan));return [...s].filter(Boolean).sort()}return _seValues20(k)};

/* ---------- Search Employee: dates picked as From – To (dd-mm-yyyy) ---------- */
const dmy=iso=>iso&&/^\d{4}-\d\d-\d\d/.test(iso)?iso.slice(8,10)+'-'+iso.slice(5,7)+'-'+iso.slice(0,4):'';
function seRange(c){const op=c.op||'all',L_=String(c.ex||'').split(',');if(op==='between')return [L_[0]||'',L_[1]||''];if(op==='>='||op==='>')return [L_[0]||'',''];if(op==='<='||op==='<')return ['',L_[0]||''];if(op==='=')return [L_[0]||'',L_[0]||''];return ['','']}
function seDateBox(k,which,v,label){return '<span class="sed"><input class="sed-t" data-sed="'+k+'" data-w="'+which+'" placeholder="dd-mm-yyyy" value="'+esc(dmy(v))+'" aria-label="'+esc(label)+'" inputmode="numeric"><button type="button" class="icb sed-c" data-sedcal="'+k+'" data-w="'+which+'" aria-label="Open calendar for '+esc(label)+'">'+ic('cal',15)+'</button><input type="date" class="sed-n" data-sedn="'+k+'" data-w="'+which+'" value="'+esc(v||'')+'" tabindex="-1" aria-hidden="true"></span>'}
const _semp20=V.semp;V.semp=route=>{let h=_semp20(route);const P=pst(route);if(P.prof||P.stab!==0)return h;
 SEA.filter(a=>a[2]==='d').forEach(a=>{const c=P.attrs[a[0]]||{},op=c.op||'all';if(['is null','is not null'].includes(op))return;const [f,t]=seRange(c);
  const re=new RegExp('<input aria-label="Expression '+a[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"[^>]*>');
  h=h.replace(re,'<div class="sedr">'+seDateBox(a[0],'f',f,a[1]+' from')+'<span class="mut small">to</span>'+seDateBox(a[0],'t',t,a[1]+' to')+'</div>')});
 return h};
function seSetRange(k,which,iso){const P=pst('/search_employee');const c=P.attrs[k]=P.attrs[k]||{};let [f,t]=seRange(c);if(which==='f')f=iso;else t=iso;
 if(f&&t){c.op='between';c.ex=f+','+t}else if(f){c.op='>=';c.ex=f}else if(t){c.op='<=';c.ex=t}else{c.op='all';c.ex=''}render()}
const parseDmy=s=>{s=String(s||'').trim();if(!s)return '';const m=s.match(/^(\d{1,2})[-/.\s]?(\d{1,2})[-/.\s]?(\d{4})$/);if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1]);return d.getDate()===+m[1]&&d.getMonth()===+m[2]-1?m[3]+'-'+p2(+m[2])+'-'+p2(+m[1]):null};
document.addEventListener('change',e=>{const t=e.target;if(t.classList&&t.classList.contains('sed-t')){const iso=parseDmy(t.value);if(iso===null){t.setAttribute('aria-invalid','true');toast('Use dd-mm-yyyy, e.g. 01-12-2026');return}seSetRange(t.dataset.sed,t.dataset.w,iso)}
 if(t.classList&&t.classList.contains('sed-n'))seSetRange(t.dataset.sedn,t.dataset.w,t.value)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sedcal]');if(b){const n=b.parentNode.querySelector('.sed-n');try{n.showPicker()}catch(x){n.focus()}}});

/* ---------- value picker of Search Employee: fits the screen ---------- */
const _sepick20=ACT.sepick;ACT.sepick=k=>{_sepick20(k);if(S.modal)S.modal.w=560};

/* ---------- PDC: Job Level lists the whole Job Level table; Job Title is a type-to-search, A–Z list ---------- */
const _pdc20=V.pdc;
V.pdc=route=>{const P=pst(route);let h=_pdc20(route);
 // Job Level: every code of the Job Level table
 const all=refRows('/tingkat_jabatan').map(x=>x.kode).filter(Boolean).sort();
 if(P.jlOpen){const jl=Array.isArray(P.pf.kode_tingkat_jabatan)?P.pf.kode_tingkat_jabatan:[];
  const list=all.map(c=>'<label title="'+esc(nmOf('/tingkat_jabatan',c)||'')+'"><input type="checkbox" data-chg="pdcjlc" data-r="'+route+'" value="'+esc(c)+'"'+(jl.includes(c)?' checked':'')+'><b>'+esc(c)+'</b><small class="mut">'+esc(nmOf('/tingkat_jabatan',c)||'')+'</small></label>').join('');
  h=h.replace(/(<div class="msel-p"[^>]*>.*?Done<\/button><\/div>)[\s\S]*?(<\/div><\/div><label>)/,'$1'+list+'$2')}
 // Job Title: searchable
 const cur=P.pf.posisi||'',titles=[...new Set(refRows('/posisi').map(x=>x.nama).concat(EMP().map(e=>e.posisi)))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
 const q=(P.jtQ||'').toLowerCase(),hits=q?titles.filter(t=>t.toLowerCase().includes(q)):titles;
 const box='<div class="msel ssel'+(P.jtOpen?' open':'')+'"><span>Job Title</span><button type="button" class="msel-b" data-act="pdcjt" data-r="'+route+'" aria-expanded="'+!!P.jtOpen+'">'+esc(cur||'All')+ic('down',14)+'</button>'+
  (P.jtOpen?'<div class="msel-p"><div class="sin" style="margin-bottom:6px">'+ic('srch',14)+'<input id="pdcjtq" data-r="'+route+'" placeholder="Type a job title…" value="'+esc(P.jtQ||'')+'" autocomplete="off" aria-label="Search job title"></div>'+
   '<button class="ssel-o'+(cur?'':' on')+'" data-act="pdcjtset" data-r="'+route+'" data-id="">All job titles</button>'+
   hits.slice(0,80).map(t=>'<button class="ssel-o'+(t===cur?' on':'')+'" data-act="pdcjtset" data-r="'+route+'" data-id="'+esc(t)+'">'+esc(t)+'</button>').join('')+
   '<div class="mut small" style="padding:6px 8px">'+(hits.length>80?'Showing 80 of '+hits.length+' — keep typing':hits.length+' job title(s)')+'</div></div>':'')+'</div>';
 h=h.replace(/<label><span>Job Title<\/span><select[\s\S]*?<\/select><\/label>/,box);
 return h};
ACT.pdcjt=(id,b)=>{const P=pst(b.dataset.r);P.jtOpen=!P.jtOpen;P.jtQ='';render();setTimeout(()=>{const i=document.getElementById('pdcjtq');i&&i.focus()},0)};
ACT.pdcjtset=(id,b)=>{const P=pst(b.dataset.r);P.pf.posisi=id||'';P.jtOpen=false;P.nik=null;render()};
document.addEventListener('input',e=>{if(e.target.id==='pdcjtq'){const P=pst(e.target.dataset.r);P.jtQ=e.target.value;render();const i=document.getElementById('pdcjtq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}});
document.addEventListener('mousedown',e=>{const o=document.querySelector('.ssel.open');if(o&&!o.contains(e.target)){pst('/personal_data_center').jtOpen=false;render()}});

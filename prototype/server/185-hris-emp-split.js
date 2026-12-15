/* ---------- Employee fields: search by ID or name, shown as two fields once chosen (the user, 13-12-2026) ----------
   "ketika sudah dipilih, ketika ditampilkan tlg dipisah": the search box keeps the Employee ID, a read-only Employee Name sits
   beside it. A field "...:emp=all" lists former employees too (e.g. Mantan Pegawai). */
epText=e=>e?String(e.nik):'';
{const _all=()=>EMP().filter(e=>e&&e.nik),_act=epList;
 const _rend=epRender;epRender=function(box){const all=box.dataset.epall==='1';if(all)epList=_all;try{return _rend.apply(this,arguments)}finally{epList=_act}};
 const _pick=empPick;empPick=function(f,v,a,err){const e=v?empBy(v):null,id='f_'+f.k,all=f&&f.arg==='all';
  let h=_pick.apply(this,arguments);if(all)h=h.replace('<div class="ep" ','<div class="ep" data-epall="1" ');
  return '<div class="ep-split"><div><span class="mut small ep-cap">Employee ID</span>'+h+'</div>'+
   '<div><span class="mut small ep-cap">Employee Name</span><input class="ep-nm" id="'+id+'_nm" readonly tabindex="-1" aria-label="Employee Name" placeholder="—" value="'+esc(e?e.nama:'')+'"></div></div>'};
 const nm=box=>{const s=box&&box.closest('.ep-split');if(!s)return;const h=box.querySelector('input[type=hidden]'),e=h&&h.value?empBy(h.value):null,n=s.querySelector('.ep-nm');if(n)n.value=e?e.nama:''};
 const _close=epClose;epClose=function(box){const r=_close.apply(this,arguments);nm(box);return r};
 document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('.ep');if(b)nm(b)},true);
 const st=document.createElement('style');st.textContent='.ep-split{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.ep-split>div{flex:1 1 200px;min-width:0}.ep-split>div:last-child{flex-grow:1.6}.ep-cap{display:block;margin:0 0 4px}.ep-nm{width:100%;background:var(--bg,#f6f7f9)!important;color:inherit}';document.head.appendChild(st)}
/* the user, 15-12-2026 "lbh rapi": in a form of two or three columns the Employee field takes two columns, so Employee ID and
   Employee Name sit side by side under one caption row (the star moves to Employee ID); one column keeps them stacked */
{const fit=()=>{document.querySelectorAll('.fg>.lbl:not(.full)').forEach(l=>{const s=l.querySelector(':scope>.ep-split');if(!s)return;
   const n=getComputedStyle(l.parentElement).gridTemplateColumns.split(' ').filter(Boolean).length,w=n>=2;l.classList.toggle('ep-wide',w);
   const cap=s.querySelector('.ep-cap'),req=l.querySelector(':scope>span:first-child .req');if(cap&&req&&!cap.querySelector('.req'))cap.insertAdjacentHTML('beforeend',' <span class="req" aria-hidden="true">*</span>')})};
 let q=0;const later=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;fit()})};
 new MutationObserver(later).observe(document.body,{childList:true,subtree:true});addEventListener('resize',later);
 const st=document.createElement('style');st.textContent='.ep-wide{grid-column:span 2}.ep-wide>span:first-child{display:none}.lbl:not(.ep-wide) .ep-cap .req{display:none}.ep-wide .ep-cap{color:inherit;font-size:inherit;font-weight:inherit;margin:0 0 6px}';document.head.appendChild(st)}
/* Job Profile › Edit job profile: closes the profile and opens the position in edit mode (the user, 15-12-2026: no response) */
ACT.jpedit=id=>{S.modal=null;if(!S.drawer||S.drawer.r!=='/posisi'||String(S.drawer.id)!==String(id))openDrawer('/posisi',+id);ACT.dedit()};

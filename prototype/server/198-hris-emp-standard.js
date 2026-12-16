/* ---------- One employee field on every form (the user, 15-12-2026) ----------
 * "Masih ada form yg saya pilih employee ID belum menampilkan informasi karyawan ... Saya harus zoom in baru muncul. Kemudian
 * tampilannya standard ya seperti gambar kedua. Untuk seluruh form."
 * The standard: Employee ID (search with a clear x) + a read-only Employee Name beside it (185-hris-emp-split.js), then the
 * Present Status card of the chosen employee (wipHtml). The card shows at once after the employee is chosen.
 * 1. Root cause of the late card: the employee search of 191 takes the browser list off a text field (list -> data-eslist),
 *    so the card of 105 no longer found that field until the page was drawn again (a zoom or resize redraws the page).
 *    The card now also follows a field whose list was taken over.
 * 2. The server forms (xForm: C&B Diary, the modules of the server, Bank Account, User Management, ...) showed one wide
 *    "Employee" text box with a list of "ID - NAME": it is now the standard picker; it sends the Employee ID as before.
 *    A form that edits a record of one employee shows that employee as Employee ID + Employee Name + the card.
 * 3. The card has one title on every form: Present Status. */

/* 1. the card follows a field whose browser list was taken over by the employee search */
xeiFields=function(){const L=[];document.querySelectorAll('.ep input[type=hidden]').forEach(h=>L.push([h,h.closest('.ep')]));
 document.querySelectorAll('input[list],input[data-eslist]').forEach(i=>{const dl=document.getElementById(i.getAttribute('list')||i.dataset.eslist),o=dl&&dl.querySelector('option');if(o&&(/^\d{4,}\s+-\s/.test(o.value)||/^\d{6,}$/.test(o.value)&&empBy(o.value)))L.push([i,i])});return L};
['change','input'].forEach(t=>document.addEventListener(t,e=>{const el=e.target;if(el&&el.tagName==='INPUT'&&el.dataset&&el.dataset.eslist&&!el.getAttribute('list'))xeiScan()},true));

/* 3. one title */
{const _w=wipHtml;wipHtml=function(nik,title){return _w.call(this,nik,!title||title==='Working Information'?'Present Status':title)}}

/* 2. the server forms */
const x198Emp=(f,v)=>{try{return xCode(xList(f),v)}catch(_){return String(v||'')}};
const x198Ro=e=>'<div class="ep-split x198-ro"><div><span class="mut small ep-cap">Employee ID</span><input readonly tabindex="-1" aria-label="Employee ID" value="'+esc(e.nik)+'"></div>'+
 '<div><span class="mut small ep-cap">Employee Name</span><input class="ep-nm" readonly tabindex="-1" aria-label="Employee Name" value="'+esc(e.nama||'')+'"></div></div>';
{const _f=xFormHtml;xFormHtml=function(){const o=XFM.on;let h=_f.apply(this,arguments);if(!o||!o.fields||typeof h!=='string')return h;let pick=false;
 Object.keys(o.fields).forEach(k=>{const f=o.fields[k];if(!f||f.type!=='emp'||f.grid)return;
  const re=new RegExp('<input id="(xf_\\d+)" data-xf="'+k.replace(/[^\w]/g,'\\$&')+'"([^>]*)>\\s*<datalist id="\\1_l">[\\s\\S]*?<\\/datalist>');
  h=h.replace(re,(m,id,rest)=>{pick=true;const nik=x198Emp(f,o.v[k]),bad=/aria-invalid="true"/.test(rest);
   let p=empPick({k:id,arg:f.active==='all'?'all':''},nik,' id="'+id+'" data-xf="'+esc(k)+'"',bad);
   if(f.active==='recent')p=p.replace('<div class="ep" ','<div class="ep" data-epsrc="recent" ');return p})});
 /* a record of one employee that is edited: the note "ID - NAME" becomes the standard read-only employee + card */
 if(!pick){const m=/^(\d{4,})\s+-\s/.exec(String(o.note||'')),e=m&&empBy(m[1]);
  if(e)h=h.replace(/<div class="banner" style="margin-bottom:14px"><span>[^<]*<\/span><\/div>/,'<div class="fg x198-e" style="margin-bottom:14px"><div class="lbl ep-wide">'+x198Ro(e)+'</div></div>'+(/class="wip/.test(h)?'':wipHtml(e.nik).replace('class="wip full"','class="wip"').replace(/^<div /,'<div style="margin-bottom:14px" ')))}
 return h}}
/* "recent": the active employees and those who left since the first day of the previous month (xEmps) */
{const _r=epRender;epRender=function(box){if(box.dataset.epsrc!=='recent')return _r.apply(this,arguments);const s=epList,ok=new Set(xEmps('recent').map(x=>String(x[0])));
 epList=()=>EMP().filter(e=>e&&ok.has(String(e.nik)));try{return _r.apply(this,arguments)}finally{epList=s}}}
/* the value of the picker goes into the form (the hidden field has no input event) */
document.addEventListener('change',e=>{const el=e.target,k=el&&el.dataset&&el.dataset.xf;if(k&&XFM.on&&el.type==='hidden'&&el.closest('.ep'))XFM.on.v[k]=el.value},true);
{const st=document.createElement('style');st.textContent='.x198-ro input{width:100%;background:var(--bg,#f6f7f9)!important;color:inherit}.x198-e .ep-cap{margin:0 0 4px}';document.head.appendChild(st)}
/* 4. a pop-up that asks for one employee from a list (Assign Employee of SO Setup, Re-generate Employee, Assign Recruiter,
      Add User): the standard picker too; the hidden field keeps the id the pop-up reads (cfin) */
{const _m=modalHtml;modalHtml=function(){const M=S.modal;let h=_m.apply(this,arguments);
 if(!M||M.k!=='confirm'||!M.sel||!M.sel.length||typeof h!=='string'||!M.sel.slice(0,3).every(o=>o&&empBy(String(o[0]))))return h;
 const ok=new Set(M.sel.map(o=>String(o[0])));M.epOnly198=ok;
 return h.replace(/<label class="lbl" for="cfin"([^>]*)>([\s\S]*?)<select id="cfin">[\s\S]*?<\/select><\/label>/,(m,st,cap)=>'<div class="fg" style="grid-template-columns:1fr;margin-top:12px"><div class="lbl"><span>'+cap+'</span>'+empPick({k:'cfin_p'},'',' id="cfin"')+'</div></div>')}}
/* the list of that picker is the list of the pop-up (e.g. Add User: employees without a user yet) */
{const _r=epRender;epRender=function(box){const M=S.modal;if(box.dataset.ep!=='cfin_p'||!M||!M.epOnly198)return _r.apply(this,arguments);const s=epList,ok=M.epOnly198;
 epList=()=>EMP().filter(e=>e&&ok.has(String(e.nik)));try{return _r.apply(this,arguments)}finally{epList=s}}}
/* 5. the two employee boxes of their own pages (the user, 15-12-2026: the standard on all forms):
      Mass Salary Changes "Employee to add" (still adds the employee to the SK list with Add employee) and
      PPh-21 Income Master "New record" (the employee is chosen first, its card shows, then Open record opens it).
      Only the employee box changes: the hidden field keeps the id the page reads (mscadd), the other fields stay. */
const X198M={msc:'',xim:''};
const x198One=(cap,k,id,v)=>{const w=document.createElement('div');w.className='fg x198-one';w.innerHTML='<div class="lbl"><span>'+cap+'</span>'+empPick({k},v||'',' id="'+id+'"')+'</div>';return w};
function x198Swap(){
 const a=document.querySelector('input#mscadd[list]');
 if(a){const dl=document.getElementById(a.getAttribute('list')),row=a.parentElement;a.replaceWith(x198One('Employee to add','mscadd_p','mscadd',X198M.msc&&empBy(X198M.msc)?X198M.msc:''));if(dl)dl.remove();if(row)row.style.alignItems='flex-start';xeiScan()}
 const b=document.querySelector('input[data-chg="ximemp"]');
 if(b){const lab=b.closest('label')||b,dl=document.getElementById(b.getAttribute('list')||'ximl');X198M.ximOk=new Set(dl?[...dl.options].map(o=>String(o.value)):[]);if(dl)dl.remove();
  const w=x198One('Employee *','ximemp_p','x198xim',X198M.ximOk.has(X198M.xim)?X198M.xim:'');lab.replaceWith(w);
  w.insertAdjacentHTML('afterend',B('Open record','x198xgo',{p:1,sm:1,i:'check'}));if(w.parentElement)w.parentElement.style.alignItems='flex-start';xeiScan()}}
{const _r=render;render=function(){const out=_r.apply(this,arguments);try{x198Swap()}catch(_){}return out}}
document.addEventListener('change',e=>{const el=e.target;if(!el||el.type!=='hidden')return;if(el.id==='mscadd')X198M.msc=el.value;else if(el.id==='x198xim')X198M.xim=el.value},true);
{const _a=ACT.mscaddemp;if(_a)ACT.mscaddemp=function(){X198M.msc='';return _a.apply(this,arguments)}}
ACT.x198xgo=()=>{const v=(document.getElementById('x198xim')||{}).value||'';if(!v){toast('Choose the employee first.','err');return}X198M.xim='';CHG.ximemp({value:v})};
/* the list of the PPh-21 Income Master box: the active employees who worked in the chosen year (the list of the page) */
{const _r=epRender;epRender=function(box){if(box.dataset.ep!=='ximemp_p'||!X198M.ximOk||!X198M.ximOk.size)return _r.apply(this,arguments);const s=epList,ok=X198M.ximOk;
 epList=()=>EMP().filter(e=>e&&ok.has(String(e.nik)));try{return _r.apply(this,arguments)}finally{epList=s}}}
{const st=document.createElement('style');st.textContent='.x198-one{grid-template-columns:minmax(0,1fr)!important;flex:1 1 520px;max-width:760px;margin:0}';document.head.appendChild(st)}
/* 6. a pop-up that edits or shows the record of one employee (Employee PTKP, Employee PPh Template, BPJS memberships:
      title "ID - NAME"): the standard read-only Employee ID + Employee Name and the Present Status card under the title */
{const _m=modalHtml;modalHtml=function(){const M=S.modal;let h=_m.apply(this,arguments);
 if(!M||!['pmf','info'].includes(M.k)||typeof h!=='string'||/class="wip|class="ep"/.test(h))return h;
 const m=/(?:^|· )(\d{6,}) - /.exec(String(M.t||'')),e=m&&empBy(m[1]);if(!e)return h;
 return h.replace('</h2>','</h2><div class="fg x198-e" style="grid-template-columns:1fr;margin:12px 0 0"><div class="lbl">'+x198Ro(e)+'</div></div>'+wipHtml(e.nik).replace('class="wip full"','class="wip"').replace(/^<div /,'<div style="margin:10px 0 0" '))}}
